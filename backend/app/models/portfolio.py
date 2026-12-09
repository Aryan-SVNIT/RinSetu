"""Borrowers, loans, recovery cases and delinquency episodes."""
from datetime import date, datetime
from typing import TYPE_CHECKING

from sqlalchemy import BigInteger, CheckConstraint, Index, UniqueConstraint, text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.common import LenderOwned, UTCInstant, integer_minimum, lender_key, lender_ref
from app.models.organization import Branch

if TYPE_CHECKING:
    from app.models.activity import AuditLog, BorrowerNote, CaseAssignment, FieldVisit, RiskAssessment
    from app.models.finance import Payment, PromiseToPay


class Borrower(LenderOwned, Base):
    __tablename__ = "borrowers"
    __table_args__ = (
        lender_key(), UniqueConstraint("lender_id", "borrower_ref"),
        CheckConstraint("length(pin_code) = 6 AND pin_code NOT GLOB '*[^0-9]*'", name="ck_pin"),
    )

    borrower_ref: Mapped[str]
    name: Mapped[str]
    contact_ref: Mapped[str | None]
    city: Mapped[str | None]
    state: Mapped[str | None]
    pin_code: Mapped[str | None]
    created_at: Mapped[datetime] = mapped_column(UTCInstant)
    loans: Mapped[list["LoanAccount"]] = relationship(
        back_populates="borrower", foreign_keys="LoanAccount.borrower_id", passive_deletes="all"
    )


class LoanAccount(LenderOwned, Base):
    __tablename__ = "loan_accounts"
    __table_args__ = (
        lender_key(), lender_ref("borrower_id", "borrowers"), lender_ref("branch_id", "branches"),
        UniqueConstraint("lender_id", "account_ref"), integer_minimum("principal_paise"), integer_minimum("emi_paise"),
        CheckConstraint("currency = 'INR'", name="ck_loan_currency"),
    )

    account_ref: Mapped[str]
    borrower_id: Mapped[str] = mapped_column(index=True)
    branch_id: Mapped[str] = mapped_column(index=True)
    loan_type: Mapped[str]
    principal_paise: Mapped[int] = mapped_column(BigInteger)
    emi_paise: Mapped[int] = mapped_column(BigInteger)
    currency: Mapped[str] = mapped_column(default="INR")
    created_at: Mapped[datetime] = mapped_column(UTCInstant)
    borrower: Mapped[Borrower] = relationship(back_populates="loans", foreign_keys=[borrower_id])
    branch: Mapped[Branch] = relationship(foreign_keys=[branch_id])
    recovery_case: Mapped["RecoveryCase | None"] = relationship(
        back_populates="loan", foreign_keys="RecoveryCase.loan_id", passive_deletes="all"
    )


class RecoveryCase(LenderOwned, Base):
    __tablename__ = "recovery_cases"
    __table_args__ = (
        lender_key(), lender_ref("loan_id", "loan_accounts"),
        CheckConstraint("channel IN ('undecided','field','digital')", name="ck_case_channel"),
        CheckConstraint("updated_at >= opened_at", name="ck_case_time"),
    )

    loan_id: Mapped[str] = mapped_column(unique=True)
    opened_at: Mapped[datetime] = mapped_column(UTCInstant)
    updated_at: Mapped[datetime] = mapped_column(UTCInstant)
    channel: Mapped[str] = mapped_column(default="undecided")
    loan: Mapped[LoanAccount] = relationship(back_populates="recovery_case", foreign_keys=[loan_id])
    episodes: Mapped[list["Episode"]] = relationship(
        back_populates="case", foreign_keys="Episode.case_id", passive_deletes="all"
    )
    assignments: Mapped[list["CaseAssignment"]] = relationship(
        back_populates="case", foreign_keys="CaseAssignment.case_id", passive_deletes="all"
    )
    audit_logs: Mapped[list["AuditLog"]] = relationship(
        back_populates="case", foreign_keys="AuditLog.case_id", passive_deletes="all"
    )


class Episode(LenderOwned, Base):
    __tablename__ = "episodes"
    __table_args__ = (
        lender_key(), lender_ref("case_id", "recovery_cases"), UniqueConstraint("case_id", "overdue_since"),
        Index("uq_episode_open_case", "case_id", unique=True, sqlite_where=text("resolved_at IS NULL")),
        Index("ix_episode_intake", "lender_id", "intake_at"),
        integer_minimum("opening_overdue_paise", 1), integer_minimum("missed_emis"),
        CheckConstraint("resolved_at >= intake_at", name="ck_episode_time"),
    )

    case_id: Mapped[str] = mapped_column()
    overdue_since: Mapped[date]
    intake_at: Mapped[datetime] = mapped_column(UTCInstant)
    opening_overdue_paise: Mapped[int] = mapped_column(BigInteger)
    missed_emis: Mapped[int]
    next_followup_on: Mapped[date | None]
    resolved_at: Mapped[datetime | None] = mapped_column(UTCInstant)
    case: Mapped[RecoveryCase] = relationship(back_populates="episodes", foreign_keys=[case_id])
    assessments: Mapped[list["RiskAssessment"]] = relationship(foreign_keys="RiskAssessment.episode_id", passive_deletes="all")
    visits: Mapped[list["FieldVisit"]] = relationship(foreign_keys="FieldVisit.episode_id", passive_deletes="all")
    notes: Mapped[list["BorrowerNote"]] = relationship(foreign_keys="BorrowerNote.episode_id", passive_deletes="all")
    payments: Mapped[list["Payment"]] = relationship(foreign_keys="Payment.episode_id", passive_deletes="all")
    promises: Mapped[list["PromiseToPay"]] = relationship(foreign_keys="PromiseToPay.episode_id", passive_deletes="all")
