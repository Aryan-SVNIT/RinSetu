"""Validated query parameters shared by the development reads."""
from datetime import UTC, date, datetime, time, timedelta, timezone
from typing import Annotated, Literal

from pydantic import BaseModel, BeforeValidator, ConfigDict, Field, model_validator

from app.schemas.portfolio import CaseStatus, Risk
from app.seed.fixtures import ORIGIN, REFERENCE_DATE

DEFAULT_START = date(2026, 11, 1)
INDIA = timezone(timedelta(hours=5, minutes=30))

def calendar_date(value: object) -> date:
    if isinstance(value, date) and not isinstance(value, datetime):
        return value
    if isinstance(value, str) and len(value) == 10:
        parsed = date.fromisoformat(value)
        if parsed.isoformat() == value:
            return parsed
    raise ValueError("Expected a YYYY-MM-DD calendar date.")


type DateParam = Annotated[date, BeforeValidator(calendar_date), Field(ge=ORIGIN.date(), le=REFERENCE_DATE)]


def midnight(value: date) -> datetime:
    return datetime.combine(value, time.min, INDIA).astimezone(UTC)


class QueryModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class AsOf(QueryModel):
    as_of: DateParam | None = Field(None, description="Inclusive Indian reporting date for the demo snapshot.")


class DateRange(QueryModel):
    start_date: DateParam | None = Field(None, description="First episode intake date, inclusive in India.")
    end_date: DateParam | None = Field(None, description="Last intake date and reporting cutoff, inclusive in India.")

    @model_validator(mode="after")
    def paired_dates(self):
        if (self.start_date is None) != (self.end_date is None):
            raise ValueError("Provide both cohort dates.")
        if self.start_date and self.start_date > self.end_date:
            raise ValueError("Invalid cohort date order.")
        return self


class Cohort(DateRange, AsOf):
    @model_validator(mode="after")
    def matching_cutoff(self):
        if self.end_date and self.as_of and self.end_date != self.as_of:
            raise ValueError("as_of must match end_date.")
        return self

    @property
    def day(self) -> date:
        return self.end_date or self.as_of or REFERENCE_DATE


class Pagination(QueryModel):
    page: int = Field(1, ge=1, description="One-based page number.")
    page_size: int = Field(25, ge=1, le=100)


class CaseQuery(Cohort, Pagination):
    q: str | None = Field(None, max_length=80, description="Substring of a case ID or masked display name.")
    risk: Risk | None = None
    status: CaseStatus | None = None
    min_dpd: int | None = Field(None, ge=0)
    max_dpd: int | None = Field(None, ge=0)
    agent_id: str | None = None
    unassigned: bool | None = None
    sort: Literal["case_id", "dpd", "outstanding_paise"] = "case_id"
    direction: Literal["asc", "desc"] = "asc"

    @model_validator(mode="after")
    def compatible_filters(self):
        if self.min_dpd is not None and self.max_dpd is not None and self.min_dpd > self.max_dpd:
            raise ValueError("min_dpd must be at most max_dpd.")
        if self.agent_id is not None and self.unassigned:
            raise ValueError("agent_id conflicts with unassigned=true.")
        return self


class AgentQuery(Cohort, Pagination):
    branch_id: str | None = None


class SummaryQuery(DateRange):
    branch_id: str | None = None
