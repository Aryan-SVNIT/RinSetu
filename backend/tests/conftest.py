"""Shared fixtures for isolated model, financial and HTTP integration tests."""
from collections.abc import Iterator
from pathlib import Path
from tempfile import TemporaryDirectory

import pytest
from alembic import command
from alembic.config import Config
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session

from app.core.config import BACKEND_DIR, Settings, load_settings
from app.database.connection import build_engine, get_session
from app.main import create_app
from app.seed.seed_demo import seed_demo


@pytest.fixture
def migrated_settings(monkeypatch: pytest.MonkeyPatch) -> Iterator[Settings]:
    # Independent of pytest's shared Windows temporary-directory root.
    with TemporaryDirectory(prefix="rinsetu-phase02-") as directory:
        path = Path(directory) / "test.db"
        monkeypatch.setenv("APP_ENV", "test")
        monkeypatch.setenv("ENABLE_DEMO_API", "true")
        monkeypatch.setenv("DATABASE_URL", "sqlite:///" + path.as_posix())
        monkeypatch.setenv("CORS_ORIGINS", "http://127.0.0.1:5173,http://localhost:5173")
        command.upgrade(Config(str(BACKEND_DIR / "alembic.ini")), "head")
        yield load_settings()


@pytest.fixture
def database(migrated_settings: Settings) -> Settings:
    """The standard synthetic portfolio, newly installed for this test."""
    seed_demo(migrated_settings)
    return migrated_settings


@pytest.fixture
def test_engine(migrated_settings: Settings) -> Iterator[Engine]:
    engine = build_engine(migrated_settings.database_url)
    try:
        yield engine
    finally:
        engine.dispose()


@pytest.fixture
def db(test_engine: Engine) -> Iterator[Session]:
    with Session(test_engine) as session:
        yield session


@pytest.fixture
def test_app(database: Settings, test_engine: Engine) -> Iterator[FastAPI]:
    app = create_app(database)

    def test_session() -> Iterator[Session]:
        with Session(test_engine) as session:
            yield session

    app.dependency_overrides[get_session] = test_session
    try:
        yield app
    finally:
        app.dependency_overrides.pop(get_session)


@pytest.fixture
def client(test_app: FastAPI) -> Iterator[TestClient]:
    with TestClient(test_app, base_url="http://localhost", client=("127.0.0.1", 51000),
                    raise_server_exceptions=False) as reader:
        yield reader
