"""Risk observations, assignment history, visits, notes and audit records."""
from datetime import datetime

from sqlalchemy import JSON, Boolean, CheckConstraint, ForeignKeyConstraint, Index, UniqueConstraint, text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.common import LenderOwned, UTCInstant, lender_key, lender_ref
from app.models.organization import AgentProfile, User
from app.models.portfolio import RecoveryCase


class RiskAssessment(LenderOwned, Base):
    __tablename__ = "risk_assessments"
    __table_args__ = (
        lender_key(), lender_ref("episode_id", "episodes"),
        CheckConstraint("typeof(score) = 'integer' AND score BETWEEN 0 AND 100", name="ck_risk_score"),
        CheckConstraint("category IN ('low','medium','high')", name="ck_risk_category"),
        CheckConstraint("json_type(reasons) = 'array'", name="ck_risk_reasons"),
        Index("ix_risk_latest", "episode_id", "assessed_at", "id"),
    )

    episode_id: Mapped[str]
    assessed_at: Mapped[datetime] = mapped_column(UTCInstant)
    score: Mapped[int]
    category: Mapped[str]
    reasons: Mapped[list[str]] = mapped_column(JSON)
    method_version: Mapped[str]
    synthetic: Mapped[bool] = mapped_column(Boolean(create_constraint=True))


class CaseAssignment(LenderOwned, Base):
    __tablename__ = "assignments"
    __table_args__ = (
        lender_key(), lender_ref("case_id", "recovery_cases"), lender_ref("agent_id", "agent_profiles"),
        lender_ref("assigned_by", "users"),
        CheckConstraint("ended_at >= started_at", name="ck_assignment_time"),
        Index("uq_assignment_active_case", "case_id", unique=True, sqlite_where=text("ended_at IS NULL")),
        Index("ix_assignment_agent_start", "agent_id", "started_at"),
    )

    case_id: Mapped[str] = mapped_column(index=True)
    agent_id: Mapped[str] = mapped_column()
    assigned_by: Mapped[str] = mapped_column(index=True)
    started_at: Mapped[datetime] = mapped_column(UTCInstant)
    ended_at: Mapped[datetime | None] = mapped_column(UTCInstant)
    reason_code: Mapped[str]
    case: Mapped[RecoveryCase] = relationship(back_populates="assignments", foreign_keys=[case_id])
    agent: Mapped[AgentProfile] = relationship(back_populates="assignments", foreign_keys=[agent_id])


class FieldVisit(LenderOwned, Base):
    __tablename__ = "field_visits"
    __table_args__ = (
        lender_key(), lender_ref("episode_id", "episodes"), lender_ref("agent_id", "agent_profiles"),
        UniqueConstraint("agent_id", "offline_id"), UniqueConstraint("episode_id", "id"),
        CheckConstraint("(latitude IS NULL) = (longitude IS NULL)", name="ck_visit_coordinate_pair"),
        CheckConstraint("latitude BETWEEN -90 AND 90 AND longitude BETWEEN -180 AND 180", name="ck_visit_coordinates"),
        CheckConstraint("accuracy_m IS NULL OR (typeof(accuracy_m) IN ('integer','real') AND accuracy_m >= 0)", name="ck_accuracy"),
        Index("ix_visit_episode_time", "episode_id", "occurred_at"),
    )

    episode_id: Mapped[str]
    agent_id: Mapped[str] = mapped_column()
    occurred_at: Mapped[datetime] = mapped_column(UTCInstant)
    received_at: Mapped[datetime] = mapped_column(UTCInstant)
    latitude: Mapped[float | None]
    longitude: Mapped[float | None]
    accuracy_m: Mapped[float | None]
    outcome_code: Mapped[str]
    offline_id: Mapped[str | None]
    agent: Mapped[AgentProfile] = relationship(foreign_keys=[agent_id])


class BorrowerNote(LenderOwned, Base):
    __tablename__ = "borrower_notes"
    __table_args__ = (
        lender_key(), lender_ref("episode_id", "episodes"), lender_ref("author_id", "users"),
        ForeignKeyConstraint(["episode_id", "visit_id"], ["field_visits.episode_id", "field_visits.id"], ondelete="RESTRICT"),
        UniqueConstraint("author_id", "offline_id"),
        CheckConstraint("capture_method IN ('typed','voice_transcript')", name="ck_note_method"),
    )

    episode_id: Mapped[str] = mapped_column(index=True)
    author_id: Mapped[str] = mapped_column()
    visit_id: Mapped[str | None] = mapped_column(index=True)
    captured_at: Mapped[datetime] = mapped_column(UTCInstant)
    statement: Mapped[str]
    language: Mapped[str]
    capture_method: Mapped[str]
    offline_id: Mapped[str | None]
    author: Mapped[User] = relationship(foreign_keys=[author_id])
    visit: Mapped[FieldVisit | None] = relationship(foreign_keys=[visit_id])


class AuditLog(LenderOwned, Base):
    __tablename__ = "audit_logs"
    __table_args__ = (
        lender_key(), lender_ref("case_id", "recovery_cases"), lender_ref("actor_id", "users"),
        CheckConstraint("(actor_kind = 'user' AND actor_id IS NOT NULL) OR "
                        "(actor_kind = 'system' AND actor_id IS NULL)", name="ck_audit_actor"),
        CheckConstraint("json_type(safe_details) = 'object'", name="ck_audit_details"),
        Index("ix_audit_case_time", "case_id", "occurred_at"), Index("ix_audit_request", "lender_id", "request_ref"),
    )

    case_id: Mapped[str | None] = mapped_column()
    actor_id: Mapped[str | None] = mapped_column(index=True)
    actor_kind: Mapped[str]
    action: Mapped[str]
    occurred_at: Mapped[datetime] = mapped_column(UTCInstant)
    target_type: Mapped[str]
    target_id: Mapped[str]
    request_ref: Mapped[str | None]
    safe_details: Mapped[dict[str, object]] = mapped_column(JSON)
    case: Mapped[RecoveryCase | None] = relationship(back_populates="audit_logs", foreign_keys=[case_id])
