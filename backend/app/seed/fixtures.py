"""Deterministic synthetic portfolio as of 8 December 2026 in India."""
from collections.abc import Iterator
from datetime import UTC, date, datetime, timedelta

from app.database.base import Base
from app.models import (
    AgentProfile, AuditLog, Borrower, BorrowerNote, Branch, CaseAssignment, Episode,
    FieldVisit, Lender, LoanAccount, Payment, PromiseToPay, RecoveryCase, RiskAssessment, User,
)

LENDER_ID = "demo-02d-lender"
REFERENCE_DATE = date(2026, 12, 8)
MORNING = datetime(2026, 12, 8, 4, tzinfo=UTC)
DAY = timedelta(days=1)
ORIGIN = datetime(2026, 1, 1, tzinfo=UTC)
# Each branch serves two cities. Visit coordinates are coarse fictional locations.
REGIONS = (
    ("Jaipur", "Ajmer", "Rajasthan", 26.8, 75.7),
    ("Kota", "Sawai Madhopur", "Rajasthan", 25.2, 75.8),
    ("Indore", "Ujjain", "Madhya Pradesh", 22.7, 75.8),
)


def key(kind: str, index: int) -> str:
    return f"demo-02d-{kind}-{index:03d}"


def staff(role: str, n: int, branch: int | None, manager: str | None) -> User:
    ref = key(role, n)
    return User(id=ref, lender_id=LENDER_ID, staff_ref=ref, display_name=f"Demo {role} {n + 1:02d}",
                role=role, branch_id=key("branch", branch) if branch is not None else None,
                manager_id=manager, active=True)


def organization() -> Iterator[Base]:
    yield Lender(id=LENDER_ID, code="RINSETU-DEMO-02D", name="RinSetu Fictional Lender", active=True)
    yield staff("executive", 0, None, None)
    yield staff("manager_l1", 0, None, key("executive", 0))
    for b, (city, _, state, _, _) in enumerate(REGIONS):
        yield Branch(id=key("branch", b), lender_id=LENDER_ID, code=f"DEMO-B{b}",
                     name=f"Demo {city} Branch", city=city, state=state, active=True)
        yield staff("manager_l2", b, b, key("manager_l1", 0))
        for slot in range(4):
            agent = b * 4 + slot
            yield staff("agent", agent, b, key("manager_l2", b))
            yield AgentProfile(id=key("profile", agent), lender_id=LENDER_ID, user_id=key("agent", agent),
                               capacity=15 + slot)


def portfolio() -> Iterator[Base]:
    for i in range(100):
        city, satellite, state, _, _ = REGIONS[i % 3]
        yield Borrower(id=key("borrower", i), lender_id=LENDER_ID, borrower_ref=key("customer", i),
                       name=f"Fictional Borrower {i + 1:03d}", contact_ref=key("contact", i),
                       city=city if i % 2 == 0 else satellite, state=state, created_at=ORIGIN)

    for i in range(120):
        borrower = i % 100
        branch = borrower % 3
        emi = (1850 + 125 * (i % 23)) * 100
        yield LoanAccount(id=key("loan", i), lender_id=LENDER_ID, account_ref=f"DEMO-{i + 1:06d}",
                          borrower_id=key("borrower", borrower), branch_id=key("branch", branch),
                          loan_type=("personal", "vehicle", "education")[i % 3],
                          principal_paise=emi * (24 + i % 12), emi_paise=emi, currency="INR", created_at=ORIGIN)
        if i < 108:
            yield from case_history(i, branch, emi)


def case_history(i: int, branch: int, emi: int) -> Iterator[Base]:
    case = key("case", i)
    episode = key("episode", i)
    intake = MORNING - (6 + i % 12) * DAY
    dpd = (20, 43, 76, 112)[i % 4] + i % 5
    missed = 1 + dpd // 30
    opening = emi * missed
    settled = i % 6 == 0
    receipt_time = intake + 4 * DAY
    assigned = i % 7 != 0
    channel = "undecided" if not assigned else ("digital" if i % 3 == 0 else "field")
    case_fields = {"lender_id": LENDER_ID, "case_id": case}
    episode_fields = {"lender_id": LENDER_ID, "episode_id": episode}
    yield RecoveryCase(id=case, lender_id=LENDER_ID, loan_id=key("loan", i), opened_at=intake,
                       updated_at=receipt_time if settled else intake, channel=channel)
    yield Episode(id=episode, **case_fields, overdue_since=REFERENCE_DATE - dpd * DAY, intake_at=intake,
                  opening_overdue_paise=opening, missed_emis=missed,
                  next_followup_on=None if settled else REFERENCE_DATE + ((i % 8) - 2) * DAY,
                  resolved_at=receipt_time if settled else None)
    yield AuditLog(id=key("intake-log", i), **case_fields, actor_kind="system", action="demo_case_opened",
                   occurred_at=intake, target_type="episode", target_id=episode, safe_details={"source": "fixture"})

    band = (i // 3) % 4
    if band < 3:
        category, score = (("low", 21), ("medium", 53), ("high", 81))[band]
        yield RiskAssessment(id=key("risk", i), **episode_fields, assessed_at=intake, score=score,
                             category=category, method_version="demo-fixture-v1", synthetic=True,
                             reasons=[f"Illustrative {category}-risk scenario"])

    agent = branch * 4 + (i // 3 + i // 8) % 4
    owner = key("manager_l2", branch)
    if assigned:
        owner = key("agent", agent)
        start = intake
        if i % 5 == 0:
            start = intake + DAY
            prior = branch * 4 + (agent + 1) % 4
            yield CaseAssignment(id=key("prior-assignment", i), **case_fields, agent_id=key("profile", prior),
                                 assigned_by=key("manager_l2", branch), started_at=intake, ended_at=start,
                                 reason_code="demo_initial")
        yield CaseAssignment(id=key("assignment", i), **case_fields, agent_id=key("profile", agent),
                             assigned_by=key("manager_l2", branch), started_at=start,
                             ended_at=receipt_time if settled else None, reason_code="demo_worklist")
        if channel == "field":
            visit_at = intake + 2 * DAY
            _, _, _, lat, lon = REGIONS[branch]
            yield FieldVisit(id=key("visit", i), **episode_fields, agent_id=key("profile", agent),
                            occurred_at=visit_at, received_at=visit_at + timedelta(minutes=5),
                            latitude=lat, longitude=lon, accuracy_m=1000, outcome_code="demo_contact",
                            offline_id=key("visit-event", i))
            yield BorrowerNote(id=key("note", i), **episode_fields, visit_id=key("visit", i), author_id=owner,
                               captured_at=visit_at, statement="Fictional participant discussed a follow-up.",
                               language="en", capture_method="typed")
    yield from financial_history(i, episode, owner, opening, intake)


def financial_history(i: int, episode: str, owner: str, opening: int, intake: datetime) -> Iterator[Base]:
    scenario = i % 6
    fields = {"lender_id": LENDER_ID, "episode_id": episode}
    statuses = (("confirmed",), ("confirmed",), ("pending",), ("failed",), (), ("confirmed", "pending"))
    for status in statuses[scenario]:
        initiated = intake + (5 if scenario == 5 and status == "pending" else 3) * DAY
        yield Payment(id=key(f"payment-{status}", i), **fields,
                      amount_paise=opening if scenario == 0 else opening // 4, currency="INR",
                      status=status, provider="demo-fixture", provider_tx_ref=key(f"tx-{status}", i),
                      request_key=key(f"request-{status}", i), initiated_at=initiated, synthetic=True,
                      verified_at=intake + 4 * DAY if status == "confirmed" else None)

    if scenario < 4:
        status = ("fulfilled", "upcoming", "broken", "cancelled")[scenario]
        created = intake + 2 * DAY
        due = REFERENCE_DATE + 3 * DAY if status == "upcoming" else (intake + 4 * DAY).date()
        status_at = {"fulfilled": intake + 4 * DAY, "upcoming": created,
                     "broken": intake + 5 * DAY, "cancelled": intake + 3 * DAY}[status]
        yield PromiseToPay(id=key("promise", i), **fields, owner_id=owner, amount_paise=opening // 2,
                           due_on=due, created_at=created, status=status, status_at=status_at)
