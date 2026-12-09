from pathlib import Path
from collections.abc import Iterator
import os
import subprocess
import sys
from tempfile import TemporaryDirectory

import pytest
from fastapi import FastAPI, Request
from fastapi.testclient import TestClient
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import BACKEND_DIR, load_settings
from app.database.connection import get_session
from app.main import create_app


@pytest.fixture
def test_dir() -> Iterator[Path]:
    """Keep each test independent of pytest's shared Windows temp directory."""
    with TemporaryDirectory(prefix="rinsetu-test-") as directory:
        yield Path(directory)


@pytest.fixture
def application(test_dir: Path, monkeypatch: pytest.MonkeyPatch) -> FastAPI:
    monkeypatch.setenv("APP_ENV", "test")
    monkeypatch.setenv("DATABASE_URL", "sqlite:///test.db")
    monkeypatch.setenv("CORS_ORIGINS", "http://localhost:5173")
    return create_app(load_settings(test_dir))


def test_health_and_cors(application: FastAPI, test_dir: Path) -> None:
    with TestClient(application) as client:
        assert client.get("/api/health").json() == {"status": "ok"}
        assert not (test_dir / "test.db").exists()
        result = client.get("/api/health/db", headers={"Origin": "http://localhost:5173"})
        assert result.status_code == 200
        assert result.json() == {"status": "ok"}
        assert result.headers["access-control-allow-origin"] == "http://localhost:5173"
        assert (test_dir / "test.db").is_file()


def test_unavailable_database(test_dir: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("DATABASE_URL", "sqlite:///absent/path.db")
    with TestClient(create_app(load_settings(test_dir))) as client:
        result = client.get("/api/health/db")
        assert result.status_code == 503
        assert result.json() == {"error": {"code": "dependency_unavailable", "message": "Database unavailable."}}
        assert client.get("/api/health").status_code == 200


def test_connections_and_session_lifecycle(application: FastAPI) -> None:
    request = Request({"type": "http", "app": application})
    with TestClient(application):
        with application.state.session_factory() as setup:
            setup.execute(text("CREATE TABLE parent (id INTEGER PRIMARY KEY)"))
            setup.execute(text("CREATE TABLE child (pid INTEGER REFERENCES parent(id))"))
            setup.commit()

        first = get_session(request)
        second = get_session(request)
        a, b = next(first), next(second)
        assert a is not b
        engine = a.get_bind()
        assert a.scalar(text("PRAGMA foreign_keys")) == 1
        assert b.scalar(text("PRAGMA foreign_keys")) == 1
        assert engine.pool.checkedout() == 2
        second.close()
        a.execute(text("INSERT INTO parent VALUES (1)"))
        with pytest.raises(IntegrityError):
            try:
                a.execute(text("INSERT INTO child VALUES (2)"))
            except IntegrityError as error:
                first.throw(error)
        assert engine.pool.checkedout() == 0
        normal: Iterator[Session] = get_session(request)
        session = next(normal)
        assert session.scalar(text("SELECT count(*) FROM parent")) == 0
        session.execute(text("INSERT INTO parent VALUES (3)"))
        with pytest.raises(StopIteration):
            next(normal)
        assert engine.pool.checkedout() == 0
        with application.state.session_factory() as verify:
            assert verify.scalar(text("SELECT count(*) FROM parent")) == 0


def test_settings_precedence_and_paths(test_dir: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    for key in ("APP_NAME", "APP_ENV", "DATABASE_URL", "CORS_ORIGINS"):
        monkeypatch.delenv(key, raising=False)
    (test_dir / ".env").write_text("APP_NAME=From file\nDATABASE_URL=sqlite:///example.db\n", encoding="utf-8")
    assert load_settings(test_dir).app_name == "From file"
    monkeypatch.setenv("APP_NAME", "Override")
    settings = load_settings(test_dir)
    assert settings.app_name == "Override"
    assert Path(settings.database_url.database) == test_dir / "example.db"
    assert set(settings.cors_origins) == {"http://localhost:5173", "http://127.0.0.1:5173"}


@pytest.mark.parametrize(("key", "value"), [
    ("DATABASE_URL", "invalid"), ("DATABASE_URL", "sqlite://"),
    ("CORS_ORIGINS", "http://example.org/path"), ("APP_ENV", "typo"),
])
def test_invalid_config(key: str, value: str, test_dir: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv(key, value)
    with pytest.raises(ValueError):
        load_settings(test_dir)


def test_production_requires_explicit_db(test_dir: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("APP_ENV", "production")
    monkeypatch.delenv("DATABASE_URL", raising=False)
    monkeypatch.delenv("CORS_ORIGINS", raising=False)
    with pytest.raises(ValueError):
        load_settings(test_dir)
    monkeypatch.setenv("DATABASE_URL", "sqlite:///explicit.db")
    assert load_settings(test_dir).cors_origins == ()


def test_alembic_cli_outside_backend(test_dir: Path) -> None:
    database = test_dir / "migrations.db"
    env = {**os.environ, "APP_ENV": "test", "DATABASE_URL": "sqlite:///" + database.as_posix()}
    for args in (["heads"], ["upgrade", "head"], ["current"], ["check"]):
        subprocess.run(
            [sys.executable, "-m", "alembic", "-c", str(BACKEND_DIR / "alembic.ini"), *args],
            cwd=test_dir, env=env, check=True, capture_output=True, text=True,
        )
    assert database.is_file()
