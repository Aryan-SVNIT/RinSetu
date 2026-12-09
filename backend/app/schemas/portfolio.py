"""Public JSON projections for the synthetic portfolio."""
from datetime import date
from typing import Annotated, Literal

from pydantic import AwareDatetime, BaseModel, Field

type Money = Annotated[int, Field(ge=0, le=2**53 - 1)]
type Count = Annotated[int, Field(ge=0)]
type Risk = Literal["low", "medium", "high", "unassessed"]
type CaseStatus = Literal["active", "resolved"]
type PromiseStatus = Literal["upcoming", "fulfilled", "broken", "cancelled"]


class Page[T](BaseModel):
    items: list[T]
    page: int
    page_size: int
    total: Count


class Agent(BaseModel):
    agent_id: str
    display_name: str


class CaseRow(BaseModel):
    case_id: str
    borrower_id: str
    masked_borrower_name: str
    masked_account_ref: str
    episode_id: str
    dpd: Count
    outstanding_paise: Money
    currency: Literal["INR"] = "INR"
    risk: Risk
    status: CaseStatus
    agent: Agent | None


class LoanTerms(BaseModel):
    loan_type: str
    emi_paise: Money
    missed_emis: Count
    overdue_since: date


class Assessment(BaseModel):
    score: Annotated[int, Field(ge=0, le=100)]
    category: Literal["low", "medium", "high"]
    reasons: list[str]
    assessed_at: AwareDatetime
    method_version: str
    synthetic: Literal[True]


class PaymentItem(BaseModel):
    payment_id: str
    amount_paise: Money
    status: Literal["pending", "failed", "confirmed"]
    initiated_at: AwareDatetime
    verified_at: AwareDatetime | None
    synthetic: Literal[True]


class PromiseItem(BaseModel):
    promise_id: str
    amount_paise: Money
    due_on: date
    status: PromiseStatus


class Activity(BaseModel):
    at: AwareDatetime
    kind: str
    display_text: str


class CaseDetail(CaseRow):
    as_of: date
    loan: LoanTerms
    opening_overdue_paise: Money
    confirmed_recovered_paise: Money
    assessment: Assessment | None
    payments: list[PaymentItem]
    promises: list[PromiseItem]
    activity: list[Activity]


class Account(BaseModel):
    loan_id: str
    masked_account_ref: str
    loan_type: str
    case_id: str | None
    outstanding_paise: Money | None


class BorrowerDetail(BaseModel):
    borrower_id: str
    masked_display_name: str
    accounts: list[Account]


class AgentRow(Agent):
    branch_id: str
    branch_name: str
    active_assignment_count: Count
    completed_visit_count: Count
    confirmed_recovered_paise: Money
    capacity_cases: Count | None
    available_slots: Count | None


class RiskCount(BaseModel):
    category: Risk
    case_count: Count


class AgeingBucket(BaseModel):
    bucket: Literal["1-30", "31-60", "61-90", "91+"]
    case_count: Count = 0
    outstanding_paise: Money = 0


class PromiseCounts(BaseModel):
    upcoming: Count
    fulfilled: Count
    broken: Count
    cancelled: Count


class Workload(Agent):
    active_cohort_cases: Count


class Summary(BaseModel):
    start_date: date
    end_date: date
    timezone: Literal["Asia/Kolkata"] = "Asia/Kolkata"
    currency: Literal["INR"] = "INR"
    synthetic: Literal[True] = True
    original_assigned_overdue_paise: Money
    confirmed_recovered_paise: Money
    remaining_overdue_paise: Money
    active_case_count: Count
    unassigned_high_risk_case_count: Count
    recovery_rate_pct: float
    cost_per_recovery_paise: Money | None = None
    risks: list[RiskCount]
    ageing: list[AgeingBucket]
    promises: PromiseCounts
    agent_workload: list[Workload]
