# RinSetu backend progress

## Phase 02A · design and proposal complete, 8 December 2026

The approved work added three documentation files to the existing main checkout with uncommitted frontend work. No application code, dependency, database, migration, seed data or Git history was changed. Backend developer ownership and the target backend branch should be coordinated before implementation.

| File | Outcome |
|---|---|
| [DATABASE_DESIGN.md](DATABASE_DESIGN.md) | Logical schema, ER diagram and dictionary for 15 candidate foundation tables and 5 deferred tables; lifecycle, lender isolation, deletion policy, types, constraints, reporting and migration trade-offs. |
| [API_CONTRACT.md](API_CONTRACT.md) | Existing health behavior, seven proposed development endpoints, candidate later integrations, masked response types and frontend conversion examples. Draft for joint review. |
| BACKEND_PROGRESS.md | Phase record, actual verification and open coordination items. |

### Environment and verification

- Project virtual environment: Python 3.14.6, FastAPI 0.165.2, Pydantic 2.14.4, Uvicorn 0.56.0 and HTTPX 0.28.1. SQLAlchemy, Alembic and pytest were absent; they are future implementation dependencies.
- The existing server on localhost:8000 returned HTTP 200 with {"status":"ok"}. Also started a fresh Uvicorn instance on an ephemeral loopback port, asserted the status and JSON over HTTP, and shut down that instance.
- In backend/, ran `.\.venv\Scripts\python.exe -B -m unittest discover -s tests -v`. One test passed. The installed Starlette test client reports its existing HTTPX deprecation warning.
- Compared the Mermaid entity names with the dictionary: all 20 matched. Verified the contract catalogues all eight health/read methods in scope. Initial documentation checker included a Markdown column header; the corrected check passed. Diagram rendering was not tested. No DB constraints or proposed endpoints have been executed.
- Manual design trace: two loans for one borrower; repeated intake of one loan; reassignment; duplicate confirmation; partial and full settlement; reopening under the same authoritative case. The future DB/service tests should exercise these paths with concurrent writes and rollback.

### Run the existing backend

From backend/ with the existing environment, use `.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload` on Windows or `.venv/bin/python -m uvicorn app.main:app --reload` on Linux/macOS. Open /docs or request /api/health on http://127.0.0.1:8000. On Linux/macOS run the test using `.venv/bin/python -B -m unittest discover -s tests -v`. Verification above ran on Windows.

### Pending

- Review the draft with the frontend developer: ID/masking conventions, episode cutoff, units, status mapping, disputed balances, attribution, history limits and safe scopes. Record sign-off before treating the interface as agreed. No frontend changes or external messages.
- 02B: database connection/configuration, sessions, SQLite foreign keys, Alembic scaffolding and a separate DB health check, pending approval.
- 02C–02F: models/migrations, synthetic seeding, development read APIs, isolated integration tests and backend handover. Authentication and real financial/AI workflows remain later work.


## Phase 02B · database connection and configuration complete, 9 December 2026

Implemented synchronous SQLAlchemy 2.1.10 sessions and an Alembic 1.20.1 environment with empty shared metadata. No application tables or revisions exist. Kept the changes in the current main checkout; the frontend and shared root ignore file were untouched.

| Backend files | Purpose |
|---|---|
| app/core/config.py, .env.example | Resolve and validate environment settings, origins and the backend-relative file URL. |
| app/database/connection.py, base.py | Construct the engine, enforce foreign keys per connection, scope sessions to requests and expose shared ORM metadata. |
| app/main.py | Application factory, CORS, engine disposal and both health routes. |
| alembic.ini, migrations/env.py, script.py.mako, versions/.gitkeep | Migration configuration, online/offline setup, revision template and tracked empty revision directory. |
| .gitignore, data/.gitkeep | Ignore SQLite files, sidecars and test artifacts; retain the default parent directory. |
| requirements.txt, README.md | Pinned direct dependencies, setup commands, operating notes and pure-Python Windows installation. |
| tests/test_database.py | Tests for configuration precedence/validation, DB health/failure, isolated sessions, transaction cleanup and Alembic commands. |

**Verification on Windows.** 11 tests passed including the original process-health test. A separate live Uvicorn process using a temporary DB returned 200 and the expected JSON at both endpoints. TestClient verified a DB failure gives sanitized 503 while process health remains 200. Two simultaneous connections enforced foreign keys, uncommitted work was rolled back, and sessions returned both connections to the pool. Alembic heads, upgrade head, current and check passed from a different working directory against a disposable DB. Pip reported no broken requirements. backend/data contained only .gitkeep after verification.

**Environment notes.** The restricted package index initially returned no distributions. Windows Application Control blocked the optional native SQLAlchemy module from the downloaded wheel. Installing the same release as pure Python resolved that issue. The previous HTTPX/Starlette TestClient deprecation warning remains. Linux/macOS commands are documented but were not executed.

**Frontend coordination.** Existing process-health JSON and default CORS origins are preserved. The API contract status now records the implemented DB probe and its previously proposed error code. Share the optional diagnostic with the frontend teammate; no external message or joint approval was recorded.

**Next:** 02C models and reviewed migrations, pending separate approval. Real financial operations and authentication are still deferred.