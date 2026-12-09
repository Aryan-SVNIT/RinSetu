"""Exercise the CLI against migrated disposable databases only."""
import json
import os
import sqlite3
import subprocess
import sys
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
from datetime import date
from pathlib import Path

import pytest

from app.core.config import BACKEND_DIR, Settings
from app.seed.fixtures import REFERENCE_DATE


@pytest.fixture
def database(migrated_settings: Settings) -> Path:
    return Path(migrated_settings.database_url.database)


def run_cli(**overrides: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        [sys.executable, "-m", "app.seed.seed_demo"], cwd=BACKEND_DIR,
        env={**os.environ, **overrides}, capture_output=True, text=True,
    )


def snapshot(db: sqlite3.Connection) -> str:
    return "\n".join(db.iterdump())


def test_repeat_and_concurrent_runs(database: Path) -> None:
    with closing(sqlite3.connect(database)) as db, db:
        db.execute("INSERT INTO lenders VALUES ('OTHER', 'Unrelated test lender', 1, 'other')")
    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(lambda _: run_cli(), range(2)))
    for result in results:
        assert result.returncode == 0, result.stderr
    reports = [json.loads(result.stdout) for result in results]
    inserted = sorted(report.pop("inserted_rows") for report in reports)
    assert inserted[0] == 0 and inserted[1] > 0 and reports[0] == reports[1]
    with closing(sqlite3.connect(database)) as db, db:
        before = snapshot(db)
        assert db.execute("SELECT name FROM lenders WHERE id='other'").fetchone()[0] == "Unrelated test lender"
    again = run_cli()
    assert again.returncode == 0 and json.loads(again.stdout)["inserted_rows"] == 0
    with closing(sqlite3.connect(database)) as db, db:
        assert snapshot(db) == before


def test_conflict_rolls_back_partial_install(database: Path) -> None:
    result = run_cli()
    assert result.returncode == 0, result.stderr
    with closing(sqlite3.connect(database)) as db, db:
        db.execute("UPDATE promises SET amount_paise=1 WHERE id='demo-02d-promise-000'")
        db.execute("DELETE FROM risk_assessments")
        db.execute("DELETE FROM assignments")
    result = run_cli()
    assert result.returncode != 0 and "differs from fixture" in result.stderr
    with closing(sqlite3.connect(database)) as db, db:
        assert db.execute("SELECT COUNT(*) FROM assignments").fetchone()[0] == 0
        assert db.execute("SELECT amount_paise FROM promises WHERE id='demo-02d-promise-000'").fetchone()[0] == 1


def test_production_and_missing_database_refused(database: Path) -> None:
    missing = database.with_name("missing.db")
    result = run_cli(APP_ENV="production")
    assert result.returncode != 0 and "development or test" in result.stderr
    result = run_cli(DATABASE_URL="sqlite:///" + missing.as_posix())
    assert result.returncode != 0 and "alembic upgrade head" in result.stderr and not missing.exists()
    with closing(sqlite3.connect(database)) as db, db:
        assert db.execute("SELECT COUNT(*) FROM lenders").fetchone()[0] == 0


def test_scenarios_and_report(database: Path) -> None:
    result = run_cli()
    assert result.returncode == 0, result.stderr
    report = json.loads(result.stdout)
    assert (report["borrowers"], report["loan_accounts"], report["recovery_cases"], report["agents"]) == (100, 120, 108, 12)
    with closing(sqlite3.connect(database)) as db, db:
        db.row_factory = sqlite3.Row
        assert list(db.execute("PRAGMA foreign_key_check")) == []
        assert db.execute("SELECT COUNT(DISTINCT loan_id) FROM recovery_cases").fetchone()[0] == 108
        assert db.execute("SELECT COUNT(DISTINCT city), COUNT(DISTINCT state) FROM borrowers").fetchone()[:] == (6, 2)
        assert db.execute("SELECT COUNT(*) FROM branches").fetchone()[0] == 3
        assert dict(db.execute("SELECT role, COUNT(*) FROM users GROUP BY role")) == {
            "agent": 12, "manager_l1": 1, "manager_l2": 3, "executive": 1,
        }
        assert db.execute("SELECT COUNT(*) FROM borrowers WHERE contact_ref NOT LIKE 'demo-02d-contact-%'").fetchone()[0] == 0
        assert db.execute("SELECT COUNT(*) FROM risk_assessments WHERE synthetic != 1").fetchone()[0] == 0
        episodes = db.execute("""
            SELECT e.*, COALESCE((SELECT SUM(p.amount_paise) FROM payments p WHERE p.episode_id=e.id
                AND p.status='confirmed'), 0) AS paid,
                COALESCE(r.category, 'unassessed') AS risk
            FROM episodes e LEFT JOIN risk_assessments r ON r.episode_id=e.id
        """).fetchall()
        ageing, balances, active_risk = set(), set(), Counter()
        for row in episodes:
            outstanding = row["opening_overdue_paise"] - row["paid"]
            assert outstanding >= 0 and (outstanding == 0) == (row["resolved_at"] is not None)
            balances.add("paid" if outstanding == 0 else "partial" if row["paid"] else "unpaid")
            if outstanding:
                days = (REFERENCE_DATE - date.fromisoformat(row["overdue_since"])).days
                ageing.add(sum(days > boundary for boundary in (30, 60, 90)))
                active_risk[row["risk"]] += 1
        assert ageing == {0, 1, 2, 3} and balances == {"paid", "partial", "unpaid"}
        assert len(active_risk) == 4 and active_risk == report["active_case_risk"]
        opening = sum(row["opening_overdue_paise"] for row in episodes)
        paid = sum(row["paid"] for row in episodes)
        assert (opening, paid, opening - paid) == tuple(report[k] for k in
            ("original_assigned_overdue_paise", "confirmed_recovered_paise", "remaining_paise"))
        payments = db.execute("SELECT * FROM payments").fetchall()
        assert len(payments) == report["payments"] and len({p["provider_tx_ref"] for p in payments}) == len(payments)
        assert {p["status"] for p in payments} == {"pending", "failed", "confirmed"}
        assert all(p["synthetic"] and bool(p["verified_at"]) == (p["status"] == "confirmed") for p in payments)
        promises = db.execute("""SELECT pr.*, (SELECT COALESCE(SUM(amount_paise),0) FROM payments p
            WHERE p.episode_id=pr.episode_id AND p.status='confirmed' AND p.verified_at BETWEEN
            pr.created_at AND pr.status_at) AS paid FROM promises pr""").fetchall()
        assert len(promises) == report["promises"]
        assert {p["status"] for p in promises} == {"upcoming", "broken", "cancelled", "fulfilled"}
        for p in promises:
            if p["status"] == "upcoming":
                assert date.fromisoformat(p["due_on"]) > REFERENCE_DATE
            elif p["status"] == "fulfilled":
                assert p["paid"] >= p["amount_paise"] and p["status_at"][:10] <= p["due_on"]
            elif p["status"] == "broken":
                assert p["status_at"][:10] > p["due_on"] and p["paid"] == 0
        workloads = dict(db.execute("SELECT agent_id, COUNT(*) FROM assignments WHERE ended_at IS NULL GROUP BY agent_id"))
        assert len(workloads) == 12 and len(set(workloads.values())) > 1
        assert 0 < sum(workloads.values()) < sum(active_risk.values())
        assert db.execute("""SELECT COUNT(*) FROM assignments a JOIN episodes e USING(case_id)
            WHERE e.resolved_at IS NOT NULL AND a.ended_at IS NULL""").fetchone()[0] == 0
        assert db.execute("""SELECT COUNT(*) FROM assignments a JOIN assignments b ON a.case_id=b.case_id
            AND a.id < b.id WHERE a.started_at < COALESCE(b.ended_at,'Z')
            AND b.started_at < COALESCE(a.ended_at,'Z')""").fetchone()[0] == 0
        assert db.execute("""SELECT COUNT(*) FROM assignments a JOIN assignments b ON a.case_id=b.case_id
            AND a.ended_at=b.started_at AND a.agent_id != b.agent_id""").fetchone()[0] > 0
        visits = db.execute("""SELECT v.id FROM field_visits v JOIN episodes e ON e.id=v.episode_id
            JOIN assignments a ON a.case_id=e.case_id AND a.agent_id=v.agent_id
            JOIN borrower_notes n ON n.visit_id=v.id WHERE a.started_at<=v.occurred_at
            AND (a.ended_at IS NULL OR a.ended_at>v.occurred_at)""").fetchall()
        assert len(visits) == db.execute("SELECT COUNT(*) FROM field_visits").fetchone()[0] > 0
