"""Exercise the opt-in API through FastAPI using disposable SQLite databases."""
from contextlib import closing
from dataclasses import replace
from pathlib import Path
import sqlite3
from tempfile import TemporaryDirectory

import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient

from app.core.config import BACKEND_DIR, Settings, load_settings
from app.main import create_app


def local_client(settings: Settings, host: str = "localhost", peer: str = "127.0.0.1") -> TestClient:
    return TestClient(create_app(settings), base_url=f"http://{host}", client=(peer, 51000),
                      raise_server_exceptions=False)


def test_discovery_and_access_controls(database: Settings, client: TestClient) -> None:
    expected = {"/api/cases", "/api/cases/{case_id}", "/api/borrowers/{borrower_id}",
                "/api/agents", "/api/agents/{agent_id}", "/api/dashboard/summary"}
    paths = client.get("/openapi.json").json()["paths"]
    assert all(set(paths[path]) == {"get"} for path in expected)
    assert all(client.get(path).status_code == 200 for path in ("/docs", "/redoc"))
    assert client.post("/api/cases").status_code == 405
    for config in [replace(database, enable_demo_api=False), replace(database, environment="production")]:
        with local_client(config) as disabled:
            assert disabled.get("/api/health").json() == {"status": "ok"}
            assert disabled.get("/api/cases").status_code == 404
            assert not expected.intersection(disabled.get("/openapi.json").json()["paths"])
    for host, peer in [("localhost", "192.0.2.7"), ("unknown.invalid", "127.0.0.1")]:
        with local_client(database, host, peer) as remote:
            assert remote.get("/api/cases").status_code == 404


def test_pagination_search_filters_and_sort(client: TestClient) -> None:
    def cases(**params):
        response = client.get("/api/cases", params=params)
        assert response.status_code == 200, response.text
        return response.json()
    first = cases(page_size=4)
    assert first["page"] == 1 and first["total"] == 108 and len(first["items"]) == 4
    assert first["items"][-1]["case_id"] < cases(page=2, page_size=4)["items"][0]["case_id"]
    assert cases(page=9999)["items"] == []
    row = first["items"][0]
    assert cases(q=row["case_id"].upper())["items"] == [row]
    assert cases(q=row["masked_borrower_name"])["total"] > 0
    assert cases(q="Fictional Borrower")["total"] == 0
    assert cases(risk="high", unassigned="true", status="active")["total"] == 3
    filtered = cases(status="active", min_dpd=31, max_dpd=60, sort="outstanding_paise", direction="desc", page_size=100)
    assert filtered["total"] == 27
    assert all(31 <= r["dpd"] <= 60 for r in filtered["items"])
    assert filtered["items"] == sorted(filtered["items"], key=lambda r: (-r["outstanding_paise"], r["case_id"]))
    assert cases(status="resolved")["total"] == 18
    assert all(r["agent"]["agent_id"] == "demo-02d-profile-000"
               for r in cases(agent_id="demo-02d-profile-000")["items"])


@pytest.mark.parametrize("query", [
    "page=0", "page_size=101", "sort=private", "direction=unknown", "status=no", "risk=no",
    "min_dpd=10&max_dpd=2", "agent_id=demo&unassigned=true", "start_date=2026-12-01",
    "end_date=2026-12-01&start_date=2026-12-02", "as_of=2027-01-01",
    "start_date=2026-12-01&end_date=2026-12-08&as_of=2026-12-04", "unexpected=secret",
    "as_of=1796688000", "as_of=2026-12-08T00:00:00",
])
def test_invalid_query(client: TestClient, query: str) -> None:
    response = client.get("/api/cases?" + query)
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "invalid_query"
    assert "secret" not in response.text


def test_detail_masking_and_historical_payments(client: TestClient) -> None:
    path = "/api/cases/demo-02d-case-000"
    assert client.get(path, params={"as_of": "2026-12-01"}).status_code == 404
    interim = client.get(path, params={"as_of": "2026-12-05"}).json()
    assert interim["status"] == "active" and interim["confirmed_recovered_paise"] == 0
    assert interim["payments"][0]["status"] == "pending" and interim["payments"][0]["verified_at"] is None
    assert interim["promises"][0]["status"] == "upcoming"
    final = client.get(path).json()
    assert final["status"] == "resolved" and final["outstanding_paise"] == 0
    assert final["payments"][0]["verified_at"].endswith("Z") and final["promises"][0]["status"] == "fulfilled"
    assert final["assessment"]["synthetic"]
    assert [a["at"] for a in final["activity"]] == sorted(a["at"] for a in final["activity"])
    detail = client.get("/api/cases/demo-02d-case-005")
    assert {p["status"] for p in detail.json()["payments"]} == {"confirmed", "pending"}
    assert any(a["kind"] == "visit" for a in detail.json()["activity"])
    borrower = client.get("/api/borrowers/demo-02d-borrower-019")
    assert len(borrower.json()["accounts"]) == 2
    assert any(a["case_id"] is None and a["outstanding_paise"] is None for a in borrower.json()["accounts"])
    for token in ("Fictional Borrower", "DEMO-000", "demo-02d-contact", "latitude", "longitude",
                  "provider_tx_ref", "request_key", "statement", "safe_details", "lender_id"):
        assert token not in detail.text + borrower.text
    for path in ("/api/cases/missing", "/api/agents/missing", "/api/borrowers/missing"):
        result = client.get(path)
        assert result.status_code == 404 and result.json()["error"]["code"] == "not_found"


def test_reporting_cohorts_and_agents(client: TestClient) -> None:
    summary = client.get("/api/dashboard/summary").json()
    assert (summary["original_assigned_overdue_paise"], summary["confirmed_recovered_paise"],
            summary["remaining_overdue_paise"], summary["recovery_rate_pct"]) == (85575000, 20492500, 65082500, 23.95)
    assert summary["cost_per_recovery_paise"] is None
    assert sum(x["outstanding_paise"] for x in summary["ageing"]) == summary["remaining_overdue_paise"]
    assert sum(x["case_count"] for x in summary["risks"]) == summary["active_case_count"] == 90
    assert summary["promises"] == dict.fromkeys(["upcoming", "fulfilled", "broken", "cancelled"], 18)
    branch_totals = [client.get(f"/api/dashboard/summary?branch_id=demo-02d-branch-{i:03}").json() for i in range(3)]
    assert sum(x["confirmed_recovered_paise"] for x in branch_totals) == summary["confirmed_recovered_paise"]
    team = client.get("/api/agents").json()
    assert team["total"] == 12 and sum(a["completed_visit_count"] for a in team["items"]) == 62
    assert sum(a["active_assignment_count"] for a in team["items"]) == 77
    member = team["items"][0]
    assert client.get("/api/agents/" + member["agent_id"]).json() == member
    assert member["available_slots"] == member["capacity_cases"] - member["active_assignment_count"]
    assert client.get("/api/agents?branch_id=demo-02d-branch-000").json()["total"] == 4
    dates = {"start_date": "2026-12-08", "end_date": "2026-12-08"}
    empty = client.get("/api/dashboard/summary", params=dates).json()
    assert empty["recovery_rate_pct"] == empty["remaining_overdue_paise"] == 0
    assert client.get("/api/cases", params=dates).json()["total"] == 0
    narrowed = client.get("/api/agents/" + member["agent_id"], params=dates).json()
    assert narrowed["completed_visit_count"] == narrowed["confirmed_recovered_paise"] == 0
    assert narrowed["active_assignment_count"] == member["active_assignment_count"]


def test_empty_schema_and_unavailable_database(database: Settings, monkeypatch: pytest.MonkeyPatch) -> None:
    with TemporaryDirectory(prefix="rinsetu-empty-") as directory:
        path = Path(directory) / "empty.db"
        monkeypatch.setenv("DATABASE_URL", "sqlite:///" + path.as_posix())
        command.upgrade(Config(str(BACKEND_DIR / "alembic.ini")), "head")
        with closing(sqlite3.connect(path)) as db, db:
            db.execute("INSERT INTO lenders (id,code,name,active) VALUES ('other','OTHER','Other lender',1)")
            db.execute("""INSERT INTO borrowers (id,lender_id,borrower_ref,name,created_at)
                VALUES ('foreign-borrower','other','B','Private record','2026-01-01T00:00:00.000000Z')""")
        with local_client(load_settings()) as empty:
            assert empty.get("/api/cases").json()["total"] == empty.get("/api/agents").json()["total"] == 0
            assert empty.get("/api/dashboard/summary").json()["active_case_count"] == 0
            assert empty.get("/api/borrowers/foreign-borrower").status_code == 404
        missing = database.database_url.set(database=str(path.parent / "missing" / "db.sqlite"))
        with local_client(replace(database, database_url=missing)) as broken:
            result = broken.get("/api/cases")
            assert result.status_code == 503
            assert result.json() == {"error": {"code": "dependency_unavailable", "message": "Database unavailable."}}
            assert broken.get("/api/health").status_code == 200


def test_agent_receipt_attribution(database: Settings, client: TestClient) -> None:
    with closing(sqlite3.connect(database.database_url.database)) as db:
        expected = dict(db.execute("""
            SELECT a.agent_id, SUM(p.amount_paise)
            FROM payments p JOIN episodes e ON e.id = p.episode_id
            JOIN assignments a ON a.case_id = e.case_id AND a.started_at <= p.verified_at
                AND (a.ended_at IS NULL OR p.verified_at < a.ended_at)
            WHERE p.synthetic = 1 AND p.status = 'confirmed' GROUP BY a.agent_id
        """))
    actual = client.get("/api/agents").json()["items"]
    assert all(a["confirmed_recovered_paise"] == expected.get(a["agent_id"], 0) for a in actual)


def test_unexpected_error_is_sanitized(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    def fail(*args):
        raise RuntimeError("private diagnostic")

    monkeypatch.setattr("app.api.router.dashboard", fail)
    result = client.get("/api/dashboard/summary")
    assert result.status_code == 500
    assert result.json() == {"error": {"code": "internal_error", "message": "Unable to complete the request."}}
