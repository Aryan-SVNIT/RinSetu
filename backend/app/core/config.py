"""Resolve settings relative to backend/, regardless of the launch directory."""
import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import dotenv_values
from pydantic import HttpUrl, ValidationError
from sqlalchemy.engine import URL, make_url
from sqlalchemy.exc import ArgumentError

BACKEND_DIR = Path(__file__).resolve().parents[2]


@dataclass(frozen=True)
class Settings:
    app_name: str
    environment: str
    database_url: URL
    cors_origins: tuple[str, ...]
    enable_demo_api: bool = False


def load_settings(directory: Path = BACKEND_DIR) -> Settings:
    values = {**dotenv_values(directory / ".env"), **os.environ}
    environment = values.get("APP_ENV", "development")
    if environment not in {"development", "test", "production"}:
        raise ValueError("APP_ENV must be development, test or production")

    raw = values.get("DATABASE_URL")
    if raw is None and environment == "development":
        raw = "sqlite:///./data/rinsetu.db"
    try:
        url = make_url(raw or "")
    except (ArgumentError, ValueError):
        raise ValueError("DATABASE_URL must be a valid SQLite file URL") from None
    if (url.drivername not in {"sqlite", "sqlite+pysqlite"} or not url.database
            or url.host or url.username or url.password or url.port or url.query
            or url.database == ":memory:" or url.database.startswith("file:")):
        raise ValueError("DATABASE_URL must name a SQLite file using sqlite:///")
    url = url.set(database=str((directory / url.database).resolve()))

    default_origins = "http://localhost:5173,http://127.0.0.1:5173" if environment == "development" else ""
    origins = []
    for value in (values.get("CORS_ORIGINS", default_origins) or "").split(","):
        if not value.strip():
            continue
        try:
            origin = HttpUrl(value.strip())
        except ValidationError:
            raise ValueError("CORS_ORIGINS must contain HTTP(S) origins") from None
        if origin.username or origin.password or origin.path != "/" or origin.query or origin.fragment:
            raise ValueError("CORS origins must contain only scheme, host and optional port")
        origins.append(str(origin).rstrip("/"))
    flag = (values.get("ENABLE_DEMO_API") or "false").strip().lower()
    if flag not in {"true", "false"}:
        raise ValueError("ENABLE_DEMO_API must be true or false")
    enabled = flag == "true" and values.get("APP_ENV") in {"development", "test"}
    return Settings(values.get("APP_NAME") or "RinSetu (ऋणसेतु)", environment, url, tuple(origins), enabled)
