"""Cross-check the public development API against independent SQLite queries."""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import load_settings


@pytest.mark.parametrize(("end", "until"), [
    ("2026-11-30", "2026-11-30T18:30:00.000000Z"),
    ("2026-12-08", "2026-12-08T18:30:00.000000Z"),
])
def test_cohort_reconciles_to_sql(client: TestClient, db: Session, end: str, until: str) -> None:
    result = client.get("/api/dashboard/summary", params={"start_date": "2026-11-01", "end_date": end})
    assert result.status_code == 200
    summary = result.json()
    # Aggregate each obligation once, even when it has multiple payment attempts.
    opening, paid = db.execute(text("""
        SELECT COALESCE(SUM(e.opening_overdue_paise), 0), COALESCE(SUM((
            SELECT COALESCE(SUM(p.amount_paise), 0) FROM payments p
            WHERE p.episode_id = e.id AND p.status = 'confirmed' AND p.synthetic = 1
              AND p.verified_at < :until
        )), 0) FROM episodes e WHERE e.lender_id = 'demo-02d-lender'
          AND e.intake_at >= '2026-10-31T18:30:00.000000Z' AND e.intake_at < :until
    """), {"until": until}).one()
    assert summary["original_assigned_overdue_paise"] == opening
    assert summary["confirmed_recovered_paise"] == paid
    assert summary["remaining_overdue_paise"] == opening - paid
    assert sum(b["outstanding_paise"] for b in summary["ageing"]) == opening - paid
    assert summary["recovery_rate_pct"] == round(100 * paid / opening, 2)


@pytest.mark.usefixtures("database")
def test_seed_stores_every_monetary_field_as_integer(db: Session) -> None:
    types = db.scalars(text("""
        SELECT typeof(principal_paise) FROM loan_accounts UNION SELECT typeof(emi_paise) FROM loan_accounts
        UNION SELECT typeof(opening_overdue_paise) FROM episodes
        UNION SELECT typeof(amount_paise) FROM payments UNION SELECT typeof(amount_paise) FROM promises
    """)).all()
    assert types == ["integer"]


def test_frontend_origin_and_empty_page(client: TestClient) -> None:
    origin = {"Origin": "http://127.0.0.1:5173"}
    health = client.get("/api/health", headers=origin)
    assert health.json() == {"status": "ok"}
    assert health.headers["access-control-allow-origin"] == origin["Origin"]
    result = client.get("/api/cases?q=no-such-demo-case", headers=origin)
    assert result.headers["access-control-allow-origin"] == origin["Origin"]
    assert result.json() == {"items": [], "page": 1, "page_size": 25, "total": 0}
    other = client.get("/api/health", headers={"Origin": "http://example.invalid"})
    assert "access-control-allow-origin" not in other.headers


@pytest.mark.usefixtures("migrated_settings")
def test_explicit_demo_opt_in(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("ENABLE_DEMO_API", "false")
    assert not load_settings().enable_demo_api
    monkeypatch.setenv("ENABLE_DEMO_API", "true")
    monkeypatch.setenv("APP_ENV", "production")
    assert not load_settings().enable_demo_api


def test_duplicate_primary_key_rolls_back(db: Session) -> None:
    insert = text("INSERT INTO lenders (id, code, name, active) VALUES ('test-id', :code, 'Fictional lender', 1)")
    db.execute(insert, {"code": "TEST-FIRST"})
    with pytest.raises(IntegrityError):
        db.execute(insert, {"code": "TEST-SECOND"})
    db.rollback()
    assert db.scalar(text("SELECT COUNT(*) FROM lenders")) == 0
