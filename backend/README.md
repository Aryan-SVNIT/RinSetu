# RinSetu backend · Phase 02

The [Phase 02 handover](../docs/BACKEND_HANDOVER.md) covers fresh setup, an actual browser response, frontend field mapping, isolated tests and Phase 03 prerequisites.

Use Python 3.14 to match the tested environment. From backend/, install pinned direct dependencies and start the development server. The environment file is optional with the default local settings.

**Windows PowerShell**

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
# Optional first-time configuration if .env does not already exist
Copy-Item -NoClobber .env.example .env
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

**Linux/macOS**

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
cp -n .env.example .env
.venv/bin/python -m uvicorn app.main:app --reload
```

On a Windows host where Application Control reports that SQLAlchemy's optional native accelerator cannot load, install the same version as pure Python in the project virtual environment:

```powershell
$env:DISABLE_SQLALCHEMY_CEXT='1'
.\.venv\Scripts\python.exe -m pip install --no-binary SQLAlchemy --no-deps --force-reinstall SQLAlchemy==2.1.10
```

## Settings

Process variables override backend/.env, which overrides development defaults. Restart the app after changing configuration. The app and Alembic use the same loader.

| Variable | Meaning |
| --- | --- |
| APP_NAME | FastAPI title; defaults to RinSetu (ऋणसेतु). |
| APP_ENV | development (default), test, or production. Test and production require explicit DATABASE_URL and default to no cross-origin access. These settings do not provide authentication. |
| ENABLE_DEMO_API | Defaults to false. Enable alongside an explicit development or test APP_ENV to register the six local synthetic read routes. |
| DATABASE_URL | Plain SQLite file URL. Default sqlite:///./data/rinsetu.db resolves under backend/ from any working directory. An absolute file URL is also accepted. Create the parent directory for custom paths. SQLite opens or creates the file on first connection. PostgreSQL support is deferred. |
| CORS_ORIGINS | Comma-separated HTTP(S) origins. Localhost and 127.0.0.1 on port 5173 are both allowed in development by default. Empty disables cross-origin access. |

## Database lifecycle

The engine manages connections and their pool. A session is one request's unit of work. FastAPI obtains one from the session factory, yields it to the handler and closes it on exit. The dependency rolls back on an escaping exception; session close also releases any uncommitted transaction. Future write services must commit explicitly after all related changes succeed. Every SQLite connection enables foreign keys before beginning transactional work. Application shutdown disposes the engine.

## Diagnostics, migrations and tests

Open http://127.0.0.1:8000/api/health for process health or http://127.0.0.1:8000/api/health/db for connectivity. Both return HTTP 200 and `{"status":"ok"}` on success. The DB probe executes SELECT 1. Database unavailability returns HTTP 503 with error.code dependency_unavailable. The frontend can continue using its original endpoint.

From backend/, run the following using the virtual environment's Python (Windows: .\.venv\Scripts\python.exe; Linux/macOS: .venv/bin/python):

```sh
python -m pytest -q
python -m alembic heads
python -m alembic current
python -m alembic upgrade head
python -m alembic check
```

Outside backend/, pass `-c /absolute/path/to/backend/alembic.ini` before the Alembic command. Revision `02c_0001` creates 15 foundation tables. Apply it with `upgrade head`, verify `current` prints `02c_0001 (head)`, then run `check` to compare the development schema with the ORM. The health probe checks connectivity only. The application starts independently of schema installation.

To inspect the default development database from backend/, run the virtual environment's Python with `-m sqlite3 data/rinsetu.db`. Enter `SELECT name FROM sqlite_schema WHERE type = 'table' ORDER BY name;` to list the tables and `PRAGMA foreign_key_check;` to check referential integrity. An empty result from the second query means SQLite found zero violations. Run `python -m pytest -q tests/test_models.py` to exercise synthetic inserts, rejected writes and downgrade/reapplication on disposable databases. The initial downgrade removes all foundation tables and their contents.

## Seed the fictional portfolio

From `backend/` on Windows, run:

```powershell
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m app.seed.seed_demo
.\.venv\Scripts\python.exe -m pytest -q
```

On Linux/macOS, use:

```sh
.venv/bin/python -m alembic upgrade head
.venv/bin/python -m app.seed.seed_demo
.venv/bin/python -m pytest -q
```

The command prints the configured database path and a JSON report. It accepts development and test environments. The reference date is 8 December 2026, end of day in India. IDs, timestamps, scenarios and amounts are fixed. All people and visits are fictional. Contact references are internal labels and coordinates are coarse illustrative points. Risk scores and confirmed payments are explicitly marked synthetic.

Run the same seed command twice. On a fresh migrated database the first run inserts 1,072 records. The second reports `"inserted_rows": 0`. Each run compares existing fixture rows and inserts any missing ones in one transaction. A conflicting ID or edited fixture causes rollback. For a fresh independent copy, point `DATABASE_URL` to a new SQLite file under an existing directory, apply the migration, and run the seed command there. Seeding runs independently of server startup.

### Reading the report

- Inventory counts the stored fixture rows of each named type. The portfolio has 100 borrowers, 120 loans and 108 eligible cases. The other 12 loans have no recovery case.
- Original assigned overdue sums each fixture episode's opening balance once, including episodes awaiting an agent. The cohort includes all fixture intakes through the reference date.
- Confirmed recovered sums the fixture's confirmed payments. Remaining equals opening minus confirmed recovered. All report amounts use integer paise. For this snapshot, 85,575,000 minus 20,492,500 equals 65,082,500 paise.
- Risk counts cover the 90 active cases. Each has one open episode and at most one assessment. An absent assessment counts as unassessed. There are 18 low, 27 medium, 18 high and 27 unassessed cases. The other 18 cases are fully settled.
- Current agent workload comes from open assignments, completed visits from visit rows, and historical responsibility from assignment intervals. The fixture stores the underlying events. The frontend continues to display its own demo until a later API integration.

For a manual lookup, open the SQLite shell as described above and run:

```sql
SELECT loan_id, channel FROM recovery_cases WHERE id = 'demo-02d-case-005';
SELECT status, amount_paise FROM payments
WHERE episode_id = 'demo-02d-episode-005' ORDER BY initiated_at;
```

This example has both a confirmed partial payment and a pending attempt.

## Run the local development API

Use the migrated, seeded development database above. From `backend/` on Windows PowerShell:

```powershell
$env:APP_ENV = 'development'
$env:ENABLE_DEMO_API = 'true'
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --no-proxy-headers
```

On Linux/macOS:

```sh
APP_ENV=development ENABLE_DEMO_API=true .venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --no-proxy-headers
```

Open [Swagger UI](http://127.0.0.1:8000/docs) and try `GET /api/cases` with `risk=high`, `status=active`, and `unassigned=true`. Expect three records in the unmodified seed. Use an item's case ID in the detail route. Open [dashboard summary](http://127.0.0.1:8000/api/dashboard/summary) to verify the 23.95% recovery rate. ReDoc is at `/redoc` and machine-readable OpenAPI at `/openapi.json`. Run `python -m pytest -q tests/test_read_api.py` with the virtual environment to exercise the endpoints on disposable databases.

The flag defaults to false. Restart after changing it. The business routes require a loopback peer and local Host header. Use a local synthetic database dedicated to development. CORS controls browser access to responses. Authentication and authorization are planned for Phase 03. Keep this server local and separate from reverse proxies or public tunnels.

### Reading the API code

A path parameter identifies an object, as in `/api/cases/{case_id}`. Query parameters select a slice, for example `/api/cases?page=2&page_size=10`. The response includes the total matching count before pagination. FastAPI validates the request against typed parameters and injects a request-scoped database session through `Depends(get_session)`. SQLAlchemy models describe stored rows. Pydantic response schemas select and validate the public fields.

GET reads data. POST usually creates a resource, PUT replaces it, PATCH updates selected fields, and DELETE removes it. Phase 02E provides GETs only. A valid read returns 200, a missing record returns 404, an invalid query returns 422, a database failure returns 503, and an unexpected failure returns 500. The [API contract](../docs/API_CONTRACT.md) gives response types, date handling and masking conventions.
