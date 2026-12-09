"""Install the Phase 02D fixture with python -m app.seed.seed_demo."""
import json
import sys
from collections import defaultdict
from itertools import chain
from pathlib import Path
from typing import Any

from sqlalchemy import Connection, Table, select
from sqlalchemy.dialects.sqlite import insert
from sqlalchemy.exc import IntegrityError, OperationalError

from app.core.config import Settings, load_settings
from app.database.base import Base
from app.database.connection import build_engine
from app.models import Lender
from app.seed.fixtures import REFERENCE_DATE, organization, portfolio


type Row = dict[str, Any]


class SeedError(ValueError):
    """An actionable seed error that is safe to print."""


def read_rows(connection: Connection, table: Table, ids: list[str]) -> list[Row]:
    query = select(table).where(table.c.id.in_(ids))
    return [dict(row) for row in connection.execute(query).mappings()]


def install(connection: Connection) -> tuple[int, dict[str, list[Row]]]:
    planned: dict[str, list[Row]] = defaultdict(list)
    for record in chain(organization(), portfolio()):
        table = record.__table__
        planned[table.name].append({column.name: getattr(record, column.name) for column in table.columns})

    # Start with a write so concurrent seed commands serialize before inspecting existing fixtures.
    lenders = Lender.__table__
    claim = insert(lenders).values(planned["lenders"][0]).on_conflict_do_nothing(index_elements=["id"])
    inserted = connection.execute(claim).rowcount
    persisted = {}
    for table in Base.metadata.sorted_tables:
        if table.name not in planned:
            continue
        expected = planned[table.name]
        ids = [row["id"] for row in expected]
        existing = {row["id"]: row for row in read_rows(connection, table, ids)}
        missing = []
        for row in expected:
            if row["id"] not in existing:
                missing.append(row)
            elif existing[row["id"]] != row:
                raise SeedError(f"Existing {table.name} row differs from fixture {row['id']}. Transaction rolled back.")
        if missing:
            connection.execute(table.insert(), missing)
            inserted += len(missing)
        persisted[table.name] = read_rows(connection, table, ids) if missing else list(existing.values())
    return inserted, persisted


def summarize(rows: dict[str, list[Row]]) -> Row:
    episodes = rows["episodes"]
    opening = sum(row["opening_overdue_paise"] for row in episodes)
    recovered = sum(row["amount_paise"] for row in rows["payments"] if row["status"] == "confirmed")
    # The fixture has one episode per case and at most one assessment per episode.
    assessments = {row["episode_id"]: row["category"] for row in rows["risk_assessments"]}
    risk = dict.fromkeys(("low", "medium", "high", "unassessed"), 0)
    for episode in episodes:
        if episode["resolved_at"] is None:
            risk[assessments.get(episode["id"], "unassessed")] += 1
    return {
        "reference_date": REFERENCE_DATE.isoformat(),
        "borrowers": len(rows["borrowers"]), "loan_accounts": len(rows["loan_accounts"]),
        "recovery_cases": len(rows["recovery_cases"]), "agents": len(rows["agent_profiles"]),
        "payments": len(rows["payments"]), "promises": len(rows["promises"]),
        "original_assigned_overdue_paise": opening, "confirmed_recovered_paise": recovered,
        "remaining_paise": opening - recovered, "active_case_risk": risk,
    }


def seed_demo(settings: Settings) -> Row:
    if settings.environment not in {"development", "test"}:
        raise SeedError("Seeding is available only in development or test.")
    database = Path(settings.database_url.database)
    if not database.is_file():
        raise SeedError(f"Database missing at {database}. Run python -m alembic upgrade head first.")
    engine = build_engine(settings.database_url)
    try:
        with engine.begin() as connection:
            inserted, rows = install(connection)
            return {"database": str(database), "inserted_rows": inserted, **summarize(rows)}
    except IntegrityError as exc:
        raise SeedError("A database constraint conflicts with the fixture. Transaction rolled back.") from exc
    except OperationalError as exc:
        if "no such table" in str(exc.orig):
            raise SeedError("Foundation schema missing. Run python -m alembic upgrade head first.") from exc
        raise SeedError(f"SQLite could not seed {database}: {exc.orig}") from exc
    finally:
        engine.dispose()


if __name__ == "__main__":
    try:
        print(json.dumps(seed_demo(load_settings()), indent=2))
    except ValueError as error:
        print(error, file=sys.stderr)
        sys.exit(1)
