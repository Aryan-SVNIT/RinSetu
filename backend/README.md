# RinSetu backend · Phase 02C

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
