# RinSetu backend handover

Phase 02 provides a local FastAPI service, one SQLite migration and a repeatable fictional portfolio. The frontend's live health indicator works with this service today. The case, borrower, agent and dashboard reads are available for the frontend developer to connect. The existing React portfolio views still load their bundled demo.

## Start from a fresh checkout

Use Python 3.14. From the repository root on **Windows PowerShell**:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
$env:APP_ENV = 'development'
$env:ENABLE_DEMO_API = 'true'
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m app.seed.seed_demo
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --no-proxy-headers
```

On **Linux/macOS**:

```sh
cd backend
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
export APP_ENV=development ENABLE_DEMO_API=true
.venv/bin/python -m alembic upgrade head
.venv/bin/python -m app.seed.seed_demo
.venv/bin/python -m pytest -q
.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --no-proxy-headers
```

On an existing installation, use the project virtual environment. Run `python -m alembic current` with that interpreter to see `02c_0001 (head)`. A fresh seed reports 1,072 inserted rows and an immediate repeat reports zero. It runs in one transaction and reports conflicts if fixture rows were edited. The [backend README](../backend/README.md) includes the Windows Application Control workaround.

| Setting | Local setup |
|---|---|
| `APP_ENV`, `ENABLE_DEMO_API` | Explicitly set development and true for portfolio reads. The test environment also supports the opt-in. Health is available independently. |
| `DATABASE_URL` | Development defaults to `sqlite:///./data/rinsetu.db`, relative to backend/. Use an existing parent directory. Test and production configurations require an explicit URL. |
| `CORS_ORIGINS` | Development allows `http://127.0.0.1:5173` and `http://localhost:5173`. For another local frontend port, set its exact origin and restart FastAPI. |
| `APP_NAME` | Optional FastAPI title. |
| `VITE_API_BASE_URL` | Public frontend setting in `frontend/.env.local`. Default `http://127.0.0.1:8000`. Supply the origin without `/api` and restart Vite. |

Backend process variables override `backend/.env`. Bind to loopback and use `--no-proxy-headers`. In a second terminal, run `npm ci` and `npm run dev -- --host 127.0.0.1` from `frontend/` (use `npm.cmd` as needed on Windows). Open the [React dashboard](http://127.0.0.1:5173/dashboard) and [Swagger UI](http://127.0.0.1:8000/docs). [ReDoc](http://127.0.0.1:8000/redoc) and [OpenAPI JSON](http://127.0.0.1:8000/openapi.json) describe the running configuration.

## Endpoints and examples

All eight endpoints use GET. Business reads return the reserved synthetic lender's data.

| Path | Frontend use |
|---|---|
| `/api/health` | Process health. HTTP 200 with `{"status":"ok"}` powers the connection badge. |
| `/api/health/db` | SQLite connectivity. Schema and seed verification use Alembic and the seed command. |
| `/api/cases` | Masked rows, search, filtering, sorting and pagination. |
| `/api/cases/{case_id}` | Latest visible episode, balance, risk provenance, payments, promises and dated activity. |
| `/api/borrowers/{borrower_id}` | One masked borrower and account summaries. |
| `/api/agents` | Paginated team roster with visit, workload and recovery metrics. |
| `/api/agents/{agent_id}` | One agent's capacity, available slots and dated activity. |
| `/api/dashboard/summary` | Cohort totals, risk, ageing, promises and agent workload. |

Try `GET /api/cases?q=demo-02d-case-005`. The browser integration check returned this row in the list envelope:

```json
{
  "items": [{
    "case_id": "demo-02d-case-005",
    "borrower_id": "demo-02d-borrower-005",
    "masked_borrower_name": "F•• B•• 0••",
    "masked_account_ref": "•••• 0006",
    "episode_id": "demo-02d-episode-005",
    "dpd": 43,
    "outstanding_paise": 371250,
    "currency": "INR",
    "risk": "medium",
    "status": "active",
    "agent": {"agent_id": "demo-02d-profile-009", "display_name": "Demo agent 10"}
  }],
  "page": 1, "page_size": 25, "total": 1
}
```

Use the returned IDs for detail requests. Pages start at 1, default to 25 rows and allow up to 100. An empty result or a page beyond the last page returns HTTP 200 with `items: []` and the total number of matching rows before pagination. `GET /api/cases/missing` returns HTTP 404 with `{"error":{"code":"not_found","message":"Record not found."}}` when the demo API is enabled. Invalid filters return 422, database failures return 503, and unexpected errors return 500. Detect HTTP failure before reading success fields. When routes are disabled they are absent from OpenAPI and FastAPI returns its ordinary route-level 404.

## Connect the frontend

1. Keep the origin in the service layer. Check loading, successful empty results, and errors independently. The existing demo loader has a retry state. A failed API read should surface an error; silently substituting the public fixture would show a different cohort.
2. Monetary fields ending in `_paise` are integer INR paise. Pass `outstanding_paise / 100` to `formatINR`. The example balance renders as ₹3,712.50 in monetary terms (the current formatter suppresses a trailing zero). Pass `recovery_rate_pct / 100` to `formatPercent`. Its one-decimal display can round 23.95% to 24%. Preserve null cost as unavailable.
3. Use YYYY-MM-DD for calendar dates and UTC timestamps ending in Z for events. The reporting day ends at the next midnight in Asia/Kolkata. The default dashboard window is 1 November through 8 December 2026. To compare views, send the same cohort dates to lists and dashboard. The frontend's December fixture has different IDs and balances. Resolve links using IDs from the same source.
4. Risk and ageing describe active cases. Confirmed receipts reduce the balance. Pending and failed attempts remain visible in history. Payments without an effective agent assignment still count in the portfolio total. The contract covers nullable assessments, unassigned cases, cancelled promises and cases without a known account balance. Agree the UI mappings for those states before switching screens.

The browser check exercised Checking, Connected and Disconnected on the actual dashboard, the demo loading state and the unknown-case empty state. A separate fetch from that Vite origin read the local case endpoint successfully. Teammate sign-off and live business-screen integration are pending. See the [full API contract](API_CONTRACT.md).

## Verification and operational limits

- **Isolation.** Pytest creates a fresh temporary SQLite file for each shared-fixture test, sets the test environment, and applies the real Alembic revision. Tests request either an empty schema or the deterministic portfolio. The shared API client overrides FastAPI's session dependency with a fresh session per request against that test engine. Tests for startup and dependency failures also exercise the original dependency. Cleanup removes the override, closes sessions, disposes engines and removes the temporary directory.
- **Financial checks.** Independent SQL reconciles two reporting cutoffs to the API, including the Indian end-of-day boundary. The suite checks the SQLite storage type of all five money columns, partial and full payments, duplicate IDs, rollback, empty cohorts, and migration downgrade/reapplication on disposable data. The full fixture reconciles to 85,575,000 paise original, 20,492,500 confirmed and 65,082,500 remaining.
- **Security review.** Business reads require an explicit opt-in, a local peer and a local Host header. CORS is a browser control. Route inputs use bound SQLAlchemy expressions and allowlisted sort fields. Public schemas mask identifiers and exclude note text, precise GPS, contact and provider references. The seed constructs fictional records locally. A source and Git review found no embedded credentials or tracked database or private environment file. API responses sanitize failures. Server and proxy access logs can retain paths, query strings or diagnostics; production needs a redaction and retention policy.
- **Data retention.** Foreign keys use restrictive deletion, audit rows have mutation guards, and the seed compares existing records and rolls back on conflict. The initial migration downgrade drops the foundation tables. Test rollback only on disposable files.
- **Performance.** On the 108-case fixture, a one-row case page and a 100-row page each issued four SELECTs. Detail, agent and summary reads measured six each. Snapshot batching avoids per-row queries on this dataset, but filtering, sorting and pagination still materialize the eligible portfolio. SQLite query plans used the existing lender/intake and episode/verification indexes for those lookup shapes. Before increasing volume, push pagination and aggregates into SQL, bound detail histories, and measure realistic traffic. The read and report services both interpret confirmed-payment and promise cutoffs; keep their reconciliation tests together when evolving those rules.
- **Dependencies.** The pinned backend requirements passed `pip check`. HTTPX and pytest support testing; the existing Starlette TestClient emits an HTTPX deprecation warning. Verification used Windows, SQLite and desktop Chrome. Linux/macOS commands are provided for teammates. PostgreSQL, production load, an external vulnerability audit and cross-browser testing were outside this run.

**Phase 03 prerequisites.** Agree identity and session handling, map the four roles to permissions, enforce lender/branch/assignment scope server-side on every object and list, and test permitted and denied reads. Define credential handling, log redaction and operational access before introducing real data. Authentication, live gateway verification, automatic scoring/allocation, communications and live GPS tracking remain future work. Phase 02 stores synthetic examples for these workflows.
