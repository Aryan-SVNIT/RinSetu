"""Lender, branch and staff identities."""
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, CheckConstraint, Index, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.common import Identity, LenderOwned, lender_key, lender_ref

if TYPE_CHECKING:
    from app.models.activity import CaseAssignment


class Lender(Identity, Base):
    __tablename__ = "lenders"

    code: Mapped[str] = mapped_column(unique=True)
    name: Mapped[str]
    active: Mapped[bool] = mapped_column(Boolean(create_constraint=True), default=True)


class Branch(LenderOwned, Base):
    __tablename__ = "branches"
    __table_args__ = (
        lender_key(), UniqueConstraint("lender_id", "code"), Index("ix_branches_region", "state", "city"),
    )

    code: Mapped[str]
    name: Mapped[str]
    city: Mapped[str]
    state: Mapped[str]
    active: Mapped[bool] = mapped_column(Boolean(create_constraint=True), default=True)


class User(LenderOwned, Base):
    __tablename__ = "users"
    __table_args__ = (
        lender_key(), lender_ref("branch_id", "branches"), lender_ref("manager_id", "users"),
        UniqueConstraint("lender_id", "staff_ref"),
        CheckConstraint("role IN ('agent','manager_l2','manager_l1','executive')", name="ck_user_role"),
        CheckConstraint("role NOT IN ('agent','manager_l2') OR branch_id IS NOT NULL", name="ck_branch_scope"),
        CheckConstraint("manager_id != id", name="ck_manager_not_self"),
    )

    staff_ref: Mapped[str]
    display_name: Mapped[str]
    role: Mapped[str]
    branch_id: Mapped[str | None] = mapped_column(index=True)
    manager_id: Mapped[str | None] = mapped_column(index=True)
    active: Mapped[bool] = mapped_column(Boolean(create_constraint=True), default=True)
    branch: Mapped[Branch | None] = relationship(foreign_keys=[branch_id])
    manager: Mapped["User | None"] = relationship(remote_side="User.id", foreign_keys=[manager_id])


class AgentProfile(LenderOwned, Base):
    __tablename__ = "agent_profiles"
    __table_args__ = (
        lender_key(), lender_ref("user_id", "users"),
        CheckConstraint("capacity IS NULL OR (typeof(capacity) = 'integer' AND capacity >= 0)", name="ck_capacity"),
    )

    user_id: Mapped[str] = mapped_column(unique=True)
    capacity: Mapped[int | None]
    user: Mapped[User] = relationship(foreign_keys=[user_id])
    assignments: Mapped[list["CaseAssignment"]] = relationship(
        back_populates="agent", foreign_keys="CaseAssignment.agent_id", passive_deletes="all"
    )
