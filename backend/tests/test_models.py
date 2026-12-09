"""Exercise the shipped Alembic revision on disposable SQLite files."""
from collections.abc import Iterator
from datetime import UTC, date, datetime, timedelta, timezone
from pathlib import Path
from tempfile import TemporaryDirectory

import pytest
from alembic import command
from alembic.config import Config
from sqlalchemy import inspect, select, text
from sqlalchemy.exc import IntegrityError, StatementError
from sqlalchemy.orm import Session

from app.core.config import BACKEND_DIR, load_settings
from app.database.base import Base
from app.database.connection import build_engine
from app.models import (
    AgentProfile, AuditLog, Borrower, BorrowerNote, Branch, CaseAssignment, Episode,
    FieldVisit, Lender, LoanAccount, Payment, PromiseToPay, RecoveryCase, RiskAssessment, User,
)

NOW = datetime(2026, 12, 9, 10, tzinfo=timezone(timedelta(hours=5, minutes=30)))
TODAY = date(2026, 12, 9)


@pytest.fixture
def db(monkeypatch: pytest.MonkeyPatch) -> Iterator[Session]:
    with TemporaryDirectory(prefix="rinsetu-model-") as directory:
        path = Path(directory) / "schema.db"
        monkeypatch.setenv("APP_ENV", "test")
        monkeypatch.setenv("DATABASE_URL", "sqlite:///" + path.as_posix())
        command.upgrade(Config(str(BACKEND_DIR / "alembic.ini")), "head")
        engine = build_engine(load_settings().database_url)
        try:
            with Session(engine) as session:
                yield session
        finally:
            engine.dispose()


def loan(reference: str) -> LoanAccount:
    return LoanAccount(lender_id="l", account_ref=reference, borrower_id="b", branch_id="br",
                       loan_type="demo", principal_paise=10000, emi_paise=1000, created_at=NOW)


def episode(start: date) -> Episode:
    return Episode(lender_id="l", case_id="c", overdue_since=start, intake_at=NOW,
                   opening_overdue_paise=3000, missed_emis=3)


@pytest.fixture
def portfolio(db: Session) -> Session:
    db.add(Lender(id="l", code="DEMO", name="Demo lender"))
    db.flush()
    db.add_all([
        Branch(id="br", lender_id="l", code="DEMO", name="Demo branch", city="Demo city", state="Demo state"),
        Borrower(id="b", lender_id="l", borrower_ref="B01", name="Demo borrower", created_at=NOW),
    ])
    db.flush()
    account = loan("00001")
    account.id = "loan"
    db.add_all([account, User(id="u", lender_id="l", staff_ref="S1", display_name="Demo agent",
                              branch_id="br", role="agent")])
    db.flush()
    db.add_all([
        AgentProfile(id="agent", lender_id="l", user_id="u", capacity=4),
        RecoveryCase(id="c", lender_id="l", loan_id="loan", opened_at=NOW, updated_at=NOW),
    ])
    db.flush()
    first = episode(TODAY)
    first.id = "e"
    db.add(first)
    db.commit()
    return db


def test_borrower_loans_case_and_utc_round_trip(portfolio: Session) -> None:
    portfolio.add(loan("00002"))
    portfolio.commit()
    borrower = portfolio.get_one(Borrower, "b")
    assert borrower.name == "Demo borrower"
    first, second = sorted(borrower.loans, key=lambda item: item.account_ref)
    assert first.recovery_case.loan is first
    assert second.recovery_case is None
    intake = first.recovery_case.episodes[0]
    assert intake.opening_overdue_paise == 3000 and intake.assessments == []
    assert intake.intake_at == NOW and intake.intake_at.tzinfo is UTC
    assert portfolio.scalar(text("SELECT intake_at FROM episodes")) == "2026-12-09T04:30:00.000000Z"


def test_naive_timestamp_rejected(portfolio: Session) -> None:
    portfolio.get_one(Borrower, "b").created_at = NOW.replace(tzinfo=None)
    with pytest.raises(StatementError, match="timezone-aware"):
        portfolio.flush()


def test_duplicate_case_rolls_back_whole_transaction(portfolio: Session) -> None:
    portfolio.add(loan("rollback"))
    portfolio.flush()
    portfolio.add(RecoveryCase(lender_id="l", loan_id="loan", opened_at=NOW, updated_at=NOW))
    with pytest.raises(IntegrityError, match="UNIQUE"):
        portfolio.commit()
    portfolio.rollback()
    assert portfolio.scalars(select(LoanAccount.account_ref)).all() == ["00001"]
    assert portfolio.scalars(select(RecoveryCase.id)).all() == ["c"]


@pytest.mark.parametrize("borrower_id", ["missing", "b"])
def test_foreign_keys_reject_missing_or_cross_lender_parent(portfolio: Session, borrower_id: str) -> None:
    portfolio.add(Lender(id="other", code="OTHER", name="Other demo lender"))
    portfolio.flush()
    portfolio.add(Branch(id="other-br", lender_id="other", code="DEMO", name="Demo", city="Demo", state="Demo"))
    portfolio.flush()
    account = loan("00001")
    account.lender_id, account.branch_id, account.borrower_id = "other", "other-br", borrower_id
    portfolio.add(account)
    with pytest.raises(IntegrityError, match="FOREIGN KEY"):
        portfolio.flush()


@pytest.mark.parametrize("amount", [-1, 1.25])
def test_invalid_paise(portfolio: Session, amount: float) -> None:
    account = loan("bad")
    account.emi_paise = amount
    portfolio.add(account)
    with pytest.raises(IntegrityError, match="ck_emi_paise_minimum"):
        portfolio.flush()


@pytest.mark.parametrize("score", [-1, 101, 9.5])
def test_invalid_risk_score(portfolio: Session, score: float) -> None:
    portfolio.add(RiskAssessment(lender_id="l", episode_id="e", assessed_at=NOW, score=score,
                                 category="low", reasons=["demo"], method_version="test", synthetic=True))
    with pytest.raises(IntegrityError, match="ck_risk_score"):
        portfolio.flush()


def test_one_open_episode_and_stable_case(portfolio: Session) -> None:
    later = TODAY + timedelta(days=31)
    portfolio.add(episode(later))
    with pytest.raises(IntegrityError, match="UNIQUE"):
        portfolio.flush()
    portfolio.rollback()
    portfolio.get_one(Episode, "e").resolved_at = NOW
    portfolio.flush()
    next_episode = episode(later)
    next_episode.intake_at = NOW + timedelta(days=31)
    portfolio.add(next_episode)
    portfolio.commit()
    assert len(portfolio.get_one(RecoveryCase, "c").episodes) == 2


def assignment(start: datetime) -> CaseAssignment:
    return CaseAssignment(lender_id="l", case_id="c", agent_id="agent", assigned_by="u",
                          started_at=start, reason_code="demo")


def test_one_current_assignment_with_history(portfolio: Session) -> None:
    first = assignment(NOW)
    portfolio.add(first)
    portfolio.commit()
    later = NOW + timedelta(days=1)
    portfolio.add(assignment(later))
    with pytest.raises(IntegrityError, match="UNIQUE"):
        portfolio.flush()
    portfolio.rollback()
    first.ended_at = later
    portfolio.flush()
    invalid = assignment(later)
    invalid.agent_id = "missing-agent"
    portfolio.add(invalid)
    with pytest.raises(IntegrityError, match="FOREIGN KEY"):
        portfolio.flush()
    portfolio.rollback()
    assert first.ended_at is None
    first.ended_at = later
    portfolio.flush()
    portfolio.add(assignment(later))
    portfolio.commit()
    history = portfolio.get_one(AgentProfile, "agent").assignments
    assert len(history) == 2 and sum(row.ended_at is None for row in history) == 1
    assert all(row.case.id == "c" for row in history)


def payment(key: str) -> Payment:
    return Payment(lender_id="l", episode_id="e", amount_paise=50, status="confirmed",
                   initiated_at=NOW, verified_at=NOW, provider="demo", provider_tx_ref="tx1",
                   request_key=key, synthetic=True)


def test_verified_payment_and_replay_guards(portfolio: Session) -> None:
    invalid = payment("p")
    invalid.verified_at = None
    portfolio.add(invalid)
    with pytest.raises(IntegrityError, match="ck_payment_state"):
        portfolio.flush()
    portfolio.rollback()
    portfolio.add(payment("p"))
    portfolio.commit()
    for key, reference in [("p", "different"), ("new", "tx1")]:
        replay = payment(key)
        replay.provider_tx_ref = reference
        portfolio.add(replay)
        with pytest.raises(IntegrityError, match="UNIQUE"):
            portfolio.flush()
        portfolio.rollback()
    assert portfolio.get_one(Episode, "e").payments[0].amount_paise == 50


def test_episode_activity_and_retained_history(portfolio: Session) -> None:
    visit = FieldVisit(id="v", lender_id="l", episode_id="e", agent_id="agent", occurred_at=NOW,
                      received_at=NOW, outcome_code="demo")
    portfolio.add(visit)
    portfolio.flush()
    portfolio.add_all([
        BorrowerNote(lender_id="l", episode_id="e", visit_id="v", author_id="u", captured_at=NOW,
                     statement="Synthetic note", language="en", capture_method="typed"),
        RiskAssessment(lender_id="l", episode_id="e", assessed_at=NOW, score=100, category="high",
                       reasons=["Synthetic reason"], method_version="fixture", synthetic=True),
        PromiseToPay(lender_id="l", episode_id="e", owner_id="u", amount_paise=100, due_on=TODAY,
                     created_at=NOW, status="upcoming", status_at=NOW),
        AuditLog(lender_id="l", case_id="c", actor_id="u", actor_kind="user", action="demo",
                 occurred_at=NOW, target_type="case", target_id="c", safe_details={}),
    ])
    portfolio.commit()
    recorded = portfolio.get_one(Episode, "e")
    assert recorded.notes[0].visit is recorded.visits[0]
    assert recorded.notes[0].author is visit.agent.user
    assert recorded.assessments[0].reasons == ["Synthetic reason"]
    assert recorded.promises[0].due_on == TODAY
    assert recorded.case.audit_logs[0].actor_id == "u"
    portfolio.delete(recorded.case)
    with pytest.raises(IntegrityError, match="FOREIGN KEY"):
        portfolio.flush()
    portfolio.rollback()
    for sql in ["UPDATE audit_logs SET action = 'changed'", "DELETE FROM audit_logs",
                "INSERT OR REPLACE INTO audit_logs SELECT * FROM audit_logs",
                "UPDATE episodes SET opening_overdue_paise = 1"]:
        with pytest.raises(IntegrityError):
            portfolio.execute(text(sql))
        portfolio.rollback()


def test_initial_migration_round_trip(portfolio: Session) -> None:
    # A self-referencing staff hierarchy exercises downgrade on a populated database.
    manager = User(id="m", lender_id="l", staff_ref="M", display_name="Demo manager", role="manager_l1")
    portfolio.add(manager)
    portfolio.flush()
    portfolio.get_one(User, "u").manager = manager
    portfolio.commit()
    engine = portfolio.get_bind()
    config = Config(str(BACKEND_DIR / "alembic.ini"))
    command.downgrade(config, "base")
    assert inspect(engine).get_table_names() == ["alembic_version"]
    command.upgrade(config, "head")
    assert set(inspect(engine).get_table_names()) == set(Base.metadata.tables) | {"alembic_version"}
    command.check(config)
