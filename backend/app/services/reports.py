"""Derive dashboard and staff metrics from the same dated case snapshots."""
from collections import Counter
from decimal import Decimal, ROUND_HALF_UP

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.api.queries import DEFAULT_START, Cohort, SummaryQuery, midnight
from app.models import AgentProfile, User
from app.schemas.portfolio import AgentRow, AgeingBucket, PromiseCounts, RiskCount, Summary, Workload
from app.seed.fixtures import LENDER_ID, REFERENCE_DATE
from app.services.portfolio import assignment_at, snapshots


def roster(session: Session, branch: str | None = None, agent_id: str | None = None) -> list[AgentProfile]:
    stmt = (select(AgentProfile).join(AgentProfile.user)
            .where(AgentProfile.lender_id == LENDER_ID, User.active.is_(True))
            .options(joinedload(AgentProfile.user).joinedload(User.branch))
            .order_by(User.display_name, AgentProfile.id))
    if branch is not None:
        stmt = stmt.where(User.branch_id == branch)
    if agent_id is not None:
        stmt = stmt.where(AgentProfile.id == agent_id)
    return list(session.scalars(stmt))


def agent_rows(session: Session, query: Cohort, branch: str | None = None, agent_id: str | None = None) -> list[AgentRow]:
    people = roster(session, branch, agent_id)
    if not people:
        return []
    active, visits, receipts = Counter(), Counter(), Counter()
    start = midnight(query.start_date) if query.start_date else None
    for s in snapshots(session, query.day, visits=True):
        ep = s.episode
        if s.row.agent:
            active[s.row.agent.agent_id] += 1
        if start and ep.intake_at < start:
            continue
        visits.update(v.agent_id for v in ep.visits if v.occurred_at < s.until and v.received_at < s.until)
        for p in ep.payments:
            if p.synthetic and p.status == "confirmed" and p.verified_at and p.verified_at < s.until:
                assigned = assignment_at(ep.case.assignments, p.verified_at)
                if assigned:
                    receipts[assigned.agent_id] += p.amount_paise
    return [AgentRow(agent_id=a.id, display_name=a.user.display_name, branch_id=a.user.branch_id,
                     branch_name=a.user.branch.name, active_assignment_count=active[a.id],
                     completed_visit_count=visits[a.id], confirmed_recovered_paise=receipts[a.id],
                     capacity_cases=a.capacity, available_slots=None if a.capacity is None else max(0, a.capacity-active[a.id]))
            for a in people]


def ageing_bucket(days: int) -> str:
    if days <= 30:
        return "1-30"
    if days <= 60:
        return "31-60"
    if days <= 90:
        return "61-90"
    return "91+"


def dashboard(session: Session, query: SummaryQuery) -> Summary:
    start, end = query.start_date or DEFAULT_START, query.end_date or REFERENCE_DATE
    cohort = snapshots(session, end, start=start, branch_id=query.branch_id, promises=True)
    original = sum(s.episode.opening_overdue_paise for s in cohort)
    recovered = sum(s.recovered for s in cohort)
    rate = Decimal(recovered * 100) / original if original else Decimal(0)
    risks = dict.fromkeys(("low", "medium", "high", "unassessed"), 0)
    promises = dict.fromkeys(("upcoming", "fulfilled", "broken", "cancelled"), 0)
    buckets = {key: AgeingBucket(bucket=key) for key in ("1-30", "31-60", "61-90", "91+")}
    workloads = Counter()
    unassigned_high = 0
    for s in cohort:
        for promise in s.episode.promises:
            if promise.created_at < s.until:
                promises[promise.status if promise.status_at < s.until else "upcoming"] += 1
        row = s.row
        if row.status == "active":
            risks[row.risk] += 1
            bucket = buckets[ageing_bucket(row.dpd)]
            bucket.case_count += 1
            bucket.outstanding_paise += row.outstanding_paise
            if row.agent:
                workloads[row.agent.agent_id] += 1
            elif row.risk == "high":
                unassigned_high += 1
    return Summary(start_date=start, end_date=end, original_assigned_overdue_paise=original,
                   confirmed_recovered_paise=recovered, remaining_overdue_paise=original-recovered,
                   active_case_count=sum(risks.values()), unassigned_high_risk_case_count=unassigned_high,
                   recovery_rate_pct=float(rate.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)),
                   risks=[RiskCount(category=k, case_count=n) for k, n in risks.items()],
                   ageing=list(buckets.values()), promises=PromiseCounts(**promises),
                   agent_workload=[Workload(agent_id=a.id, display_name=a.user.display_name, active_cohort_cases=workloads[a.id])
                                   for a in roster(session, query.branch_id)])
