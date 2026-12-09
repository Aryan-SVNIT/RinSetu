import sqlite3
from collections.abc import Iterator

from fastapi import Request
from sqlalchemy import create_engine, event
from sqlalchemy.engine import Engine, URL
from sqlalchemy.orm import Session
from sqlalchemy.pool import ConnectionPoolEntry


def build_engine(url: URL) -> Engine:
    engine = create_engine(url, connect_args={"check_same_thread": False, "autocommit": False})

    @event.listens_for(engine, "connect")
    def enable_foreign_keys(connection: sqlite3.Connection, record: ConnectionPoolEntry) -> None:
        # SQLite ignores this PRAGMA inside an open transaction.
        connection.autocommit = True
        try:
            connection.execute("PRAGMA foreign_keys=ON").close()
        finally:
            connection.autocommit = False

    return engine


def get_session(request: Request) -> Iterator[Session]:
    with request.app.state.session_factory() as session:
        try:
            yield session
        except Exception:
            session.rollback()
            raise
