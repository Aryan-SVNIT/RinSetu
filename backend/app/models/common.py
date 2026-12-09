"""Keys, lender-scoped references and SQLite storage conventions."""
from datetime import UTC, datetime
from uuid import uuid4

from sqlalchemy import CheckConstraint, ForeignKey, ForeignKeyConstraint, String, UniqueConstraint
from sqlalchemy.engine import Dialect
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.types import TypeDecorator


class UTCInstant(TypeDecorator[datetime]):
    """Fixed-width UTC text sorts chronologically on SQLite."""
    impl = String(27)
    cache_ok = True

    def process_bind_param(self, value: datetime | None, dialect: Dialect) -> str | None:
        if value is None:
            return None
        if value.utcoffset() is None:
            raise ValueError("A timezone-aware timestamp is required")
        return value.astimezone(UTC).isoformat(timespec="microseconds").replace("+00:00", "Z")

    def process_result_value(self, value: str | None, dialect: Dialect) -> datetime | None:
        return datetime.fromisoformat(value) if value is not None else None


class Identity:
    id: Mapped[str] = mapped_column(primary_key=True, default=lambda: str(uuid4()))


class LenderOwned(Identity):
    lender_id: Mapped[str] = mapped_column(ForeignKey("lenders.id", ondelete="RESTRICT"))


def lender_key() -> UniqueConstraint:
    # SQLite requires the exact column pair referenced by a composite foreign key.
    return UniqueConstraint("lender_id", "id")


def lender_ref(column: str, table: str) -> ForeignKeyConstraint:
    return ForeignKeyConstraint(
        ["lender_id", column], [f"{table}.lender_id", f"{table}.id"], ondelete="RESTRICT"
    )


def integer_minimum(column: str, minimum: int = 0) -> CheckConstraint:
    # SQLite's integer affinity alone accepts fractional numbers.
    return CheckConstraint(
        f"typeof({column}) = 'integer' AND {column} >= {minimum}", name=f"ck_{column}_minimum"
    )
