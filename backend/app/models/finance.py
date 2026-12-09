"""Payment verification records and dated promises to pay."""
from datetime import date, datetime

from sqlalchemy import BigInteger, Boolean, CheckConstraint, Index, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base
from app.models.common import LenderOwned, UTCInstant, integer_minimum, lender_key, lender_ref


class Payment(LenderOwned, Base):
    __tablename__ = "payments"
    __table_args__ = (
        lender_key(), lender_ref("episode_id", "episodes"), integer_minimum("amount_paise", 1),
        UniqueConstraint("lender_id", "request_key"), UniqueConstraint("lender_id", "provider", "provider_tx_ref"),
        CheckConstraint("currency = 'INR'", name="ck_payment_currency"),
        CheckConstraint("(status IN ('pending','failed') AND verified_at IS NULL) OR "
                        "(status = 'confirmed' AND verified_at IS NOT NULL AND verified_at >= initiated_at "
                        "AND provider_tx_ref IS NOT NULL AND length(trim(provider_tx_ref)) > 0)", name="ck_payment_state"),
        Index("ix_payment_episode_verified", "episode_id", "verified_at"),
    )

    episode_id: Mapped[str]
    amount_paise: Mapped[int] = mapped_column(BigInteger)
    currency: Mapped[str] = mapped_column(default="INR")
    status: Mapped[str]
    provider: Mapped[str]
    provider_tx_ref: Mapped[str | None]
    request_key: Mapped[str]
    initiated_at: Mapped[datetime] = mapped_column(UTCInstant)
    verified_at: Mapped[datetime | None] = mapped_column(UTCInstant)
    synthetic: Mapped[bool] = mapped_column(Boolean(create_constraint=True))


class PromiseToPay(LenderOwned, Base):
    __tablename__ = "promises"
    __table_args__ = (
        lender_key(), lender_ref("episode_id", "episodes"), lender_ref("owner_id", "users"),
        integer_minimum("amount_paise", 1),
        CheckConstraint("status IN ('upcoming','fulfilled','broken','cancelled')", name="ck_promise_status"),
        CheckConstraint("status_at >= created_at", name="ck_promise_time"),
        Index("ix_promise_episode_due", "episode_id", "due_on"), Index("ix_promise_owner_status", "owner_id", "status"),
    )

    episode_id: Mapped[str]
    owner_id: Mapped[str]
    amount_paise: Mapped[int] = mapped_column(BigInteger)
    due_on: Mapped[date]
    created_at: Mapped[datetime] = mapped_column(UTCInstant)
    status: Mapped[str]
    status_at: Mapped[datetime] = mapped_column(UTCInstant)
