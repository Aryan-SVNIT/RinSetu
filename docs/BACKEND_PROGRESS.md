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

## Phase 02C · foundation schema complete, 9 December 2026

The four checkpoints cover lender and staff identity, borrowers and loans, cases and delinquency episodes, and operational history. The first Alembic upgrade builds 15 tables. An episode keeps one opening obligation and its related receipts together when a loan becomes overdue again. A partial unique index reserves the active assignment for one agent while preserving reassignment history. A future reassignment service should close and flush the prior assignment, insert its replacement and commit both changes together. A failed replacement should roll back the whole transaction.

| Files under backend/ | Purpose |
|---|---|
| app/database/base.py, app/models/__init__.py, migrations/env.py | Share one model registry, expose the mapped classes and load them for migration comparison. |
| app/models/common.py | Define opaque IDs, lender-scoped foreign keys, UTC conversion and integer checks. |
| app/models/organization.py | Map lenders, branches, users and agent profiles. |
| app/models/portfolio.py | Map borrowers, loan accounts, recovery cases and episodes. |
| app/models/activity.py | Map assessments, assignments, visits, notes and audit events. |
| app/models/finance.py | Map dated promises and payment records with verification and duplicate-reference constraints. |
| migrations/versions/02c_0001_foundation_schema.py | Create the reviewed tables, constraints, indexes and history triggers. Drop tables in dependency order on downgrade. |
| tests/test_models.py | Exercise ORM reads and database constraints against migrations, including failure, transaction rollback and downgrade/reapplication. |
| README.md | Give migration, inspection and disposable-test commands. |

The [database design](DATABASE_DESIGN.md) records actual constraints, relationship loading, and service-level rules still to implement. The root progress file records phase completion.

**Verification on Windows with SQLite.** The 11 baseline tests passed. All 26 tests passed after implementation with the pytest cache plugin disabled. Coverage includes multi-loan borrowers, stable case identity, episode reopening, relationship retrieval, aware UTC round trips, duplicate cases, missing and cross-lender references, invalid paise and risk scores, active assignment uniqueness, payment verification fields, duplicate receipts, retained history and transaction rollback. A disposable database with synthetic rows and a staff reporting hierarchy passed downgrade to base, re-upgrade and Alembic metadata comparison. The fresh local development database reported `02c_0001 (head)`, 15 empty application tables and zero foreign-key violations. Alembic reported no pending upgrade operations.

**Limitations and coordination.** Starlette still warns about HTTPX in TestClient. This execution environment also reported a pytest cache write warning on the baseline run. Linux/macOS and PostgreSQL were not exercised. The API contract and frontend require no integration changes for this schema. The frontend portfolio continues to use demo fixtures. Phase 02D synthetic seeding is pending approval.

## Phase 02D · synthetic development portfolio, 9 December 2026

The fixed snapshot covers 8 December 2026 in India. One fictional lender operates three branches across two states, serving six cities. The dataset includes 12 agents, four managers, one executive, 100 borrowers, 120 loans and 108 cases. There are 81 illustrative risk assessments, 110 assignment history rows, 62 fictional visits with corresponding notes, 108 intake audit events, 108 payment attempts and 72 promises. Database queries found four to nine current assignments per agent.

| File | Purpose |
|---|---|
| backend/app/seed/__init__.py | Identify the explicit seed package. |
| backend/app/seed/fixtures.py | Construct fixed identities, geography, cases, assignments and dated financial scenarios. |
| backend/app/seed/seed_demo.py | Install and compare fixture rows in one transaction and report counts and totals from the stored records. |
| backend/tests/test_seed_demo.py | Exercise the actual CLI on migrated disposable databases, including concurrent runs, conflicts, production refusal and independent scenario checks. |
| backend/README.md | Provide platform commands, manual lookup and metric definitions. |
| docs/DATABASE_DESIGN.md, docs/BACKEND_PROGRESS.md, PROGRESS.md | Record the implemented seed command, verification evidence and next phase. |

**Actual Windows verification.** The full backend suite passed 30 tests with the pytest cache plugin disabled. Starlette emitted its existing HTTPX deprecation warning. The first local development run inserted 1,072 rows and the second inserted zero with the same report. Direct SQLite inspection found zero foreign-key violations. Alembic reported no pending schema operations. Isolated tests checked a full database snapshot across reruns, simultaneous invocations, preservation of an unrelated lender, rollback on a changed fixture, all four active ageing bands and risk categories, financial reconciliation per episode, promise timing, assignment intervals and visit ownership.

**Reconciliation.** Original overdue was 85,575,000 paise. The 54 confirmed synthetic payments recovered 20,492,500 paise. The remaining balance was 65,082,500 paise. The 36 pending and 18 failed attempts contributed zero recovery. Eighteen cases settled in full. The active risk counts were 18 low, 27 medium, 18 high and 27 unassessed.

**Integration boundary.** The seed is available through the local CLI. The frontend's existing demo and API contract are unchanged. Coordinate IDs, reference dates, reporting cohorts and conversion from paise when implementing 02E. Windows and SQLite were verified. Phase 02E development read APIs await approval.

## Phase 02E · local development read APIs, 9 December 2026

Implemented case list and detail, borrower detail, agent list and detail, and dashboard summary on the existing SQLite schema. Case snapshots use end-of-day Indian cutoffs. The default dashboard window is 1 November through 8 December 2026 to cover every seeded intake. Workload describes all current assignments at the cutoff. Activity and receipts on the agent routes can be restricted to the selected intake cohort. An agent receives credit only when an assignment covers the verification instant. Role scopes remain proposals for Phase 03.

| Files under backend/ | Purpose |
|---|---|
| app/api/queries.py | Validate date windows, query combinations, pagination and sort choices. |
| app/api/router.py | Register the six GET routes, enforce local access and return safe errors. |
| app/schemas/portfolio.py | Define typed public projections, list envelopes, UTC instants and JSON-safe monetary amounts. |
| app/services/portfolio.py | Build case snapshots, mask identity, resolve dated activity and project borrower accounts. |
| app/services/reports.py | Derive agent attribution, workload, balances, risk, ageing and promise counts. |
| app/core/config.py, app/main.py, .env.example | Enable routes only with explicit development or test configuration and an opt-in flag. |
| tests/test_read_api.py | Exercise HTTP behavior, calculations, access controls, errors and historical visibility on disposable databases. |
| README.md | Provide startup, inspection, testing and HTTP learning notes. |

The [API contract](API_CONTRACT.md) describes the implemented interface and future scopes. The database design and root progress record now link to the interface. Frontend integration and joint sign-off remain pending. The frontend continues using its own fixtures. Convert paise to rupees and percentage points to a ratio for its existing formatters.

**Verification on Windows.** All 52 backend tests passed with the pytest cache plugin disabled. Starlette emitted the existing HTTPX deprecation warning. A fresh Uvicorn server on a temporary loopback port returned HTTP 200 for all six read routes, both health endpoints, Swagger, ReDoc and OpenAPI. The dashboard returned 85,575,000 paise original overdue, 20,492,500 recovered, 65,082,500 remaining and a 23.95% recovery rate. Tests checked invalid input, sorting, filtering, missing and cross-lender objects, masking, assignment-at-verification totals against independent SQL, empty cohorts, empty demo data, and sanitized 500 and 503 errors.

**Limits.** List filtering and pagination operate on batched snapshots of the small synthetic portfolio. Case detail includes the full history of its selected fixture episode. Larger volumes require database pagination and bounded histories. Authentication, public deployment and LAN access are outside this phase. Linux/macOS and PostgreSQL were not tested. Next is Phase 02F integration verification and handover, pending approval.

## Phase 02F · testing and integration handover complete, 9 December 2026

| Files | Purpose |
|---|---|
| backend/tests/conftest.py | Function-scoped migrated SQLite file, synthetic dataset, engine, session, test application, dependency override and loopback API client. |
| backend/tests/test_handover.py | Cross-check historical and current API money totals using independent SQL, validate integer storage, primary-key rollback, CORS, empty pages and demo opt-in. |
| backend/tests/test_models.py, test_read_api.py, test_seed_demo.py | Reuse the shared fixtures while preserving checks for real sessions, alternate environments and CLI failures. |
| docs/BACKEND_HANDOVER.md | Windows and Linux/macOS setup, endpoint examples, actual browser response, frontend mapping, review findings and Phase 03 prerequisites. |
| backend/README.md, docs/API_CONTRACT.md, docs/DATABASE_DESIGN.md, PROGRESS.md and this file | Link the handover and record verified behavior and outstanding integration work. |

**Results.** The full backend suite passed 58 tests in 27.29 seconds with the pytest cache plugin disabled. Starlette emitted the existing HTTPX TestClient deprecation warning. All 11 frontend tests, ESLint, TypeScript and the Vite production build passed. Pip reported no broken requirements. A fresh migration followed by Alembic comparison reported no pending changes. The first CLI-equivalent seed installation inserted 1,072 rows and its repeat inserted zero. The automated suite also ran the real seed CLI concurrently and on repeat.

**Live integration.** Temporary loopback Uvicorn and Vite servers used a disposable database. Both health endpoints, all six business reads, Swagger, ReDoc and OpenAPI returned 200. Headless Chrome showed the loading and checking states with delayed requests, then Connected. A browser fetch returned the expected masked case. Chrome showed Disconnected after stopping the temporary API, and the frontend showed its unknown-case empty state. One combined delay-and-block reload check timed out; an independent blocked-request run and the server-shutdown run both verified Disconnected. The application source and user-run services were untouched.

**Review.** Case pages at sizes 1 and 100 both issued four SELECTs, while case detail, borrower detail, agent routes and summary each used six on the demo. SQLite used indexes for the inspected intake and payment lookup shapes. The [handover](BACKEND_HANDOVER.md) records query-volume limits, safe output projections, guarded deletion, credential/environment review, access logging considerations and deferred access controls. No dependency changes. Verification covered Windows, SQLite and Chrome; frontend owner sign-off remains pending. Phase 03 awaits approval.
