"""Case snapshots for the small, reserved synthetic lender portfolio."""
from dataclasses import dataclass
from datetime import date, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload, selectinload

from app.api.queries import CaseQuery, midnight
from app.models import AgentProfile, Borrower, CaseAssignment, Episode, LoanAccount, RecoveryCase, RiskAssessment
from app.schemas.portfolio import (
    Account, Activity, Agent, Assessment, BorrowerDetail, CaseDetail, CaseRow, LoanTerms,
    Page, PaymentItem, PromiseItem,
)
from app.seed.fixtures import LENDER_ID


def masked_name(name: str) -> str:
    return " ".join(word[0] + "••" for word in name.split()) or "••"


def masked_ref(ref: str) -> str:
    return "•••• " + ref[-4:] if len(ref) > 4 else "••••"


def assignment_at(history: list[CaseAssignment], instant: datetime) -> CaseAssignment | None:
    return next((a for a in history if a.started_at <= instant and (a.ended_at is None or instant < a.ended_at)), None)


@dataclass
class Snapshot:
    episode: Episode
    row: CaseRow
    assessment: RiskAssessment | None
    recovered: int
    until: datetime


def snapshots(session: Session, day: date, *, start: date | None = None, case_id: str | None = None,
              borrower_id: str | None = None, branch_id: str | None = None,
              promises: bool = False, visits: bool = False) -> list[Snapshot]:
    until = midnight(day + timedelta(days=1))
    case = joinedload(Episode.case)
    stmt = (select(Episode).join(Episode.case).join(RecoveryCase.loan)
            .where(Episode.lender_id == LENDER_ID, Episode.intake_at < until)
            .options(case.joinedload(RecoveryCase.loan).joinedload(LoanAccount.borrower),
                     case.selectinload(RecoveryCase.assignments).joinedload(CaseAssignment.agent).joinedload(AgentProfile.user),
                     selectinload(Episode.payments), selectinload(Episode.assessments)))
    if start:
        stmt = stmt.where(Episode.intake_at >= midnight(start))
    if case_id is not None:
        stmt = stmt.where(Episode.case_id == case_id)
    if borrower_id is not None:
        stmt = stmt.where(LoanAccount.borrower_id == borrower_id)
    if branch_id is not None:
        stmt = stmt.where(LoanAccount.branch_id == branch_id)
    if promises:
        stmt = stmt.options(selectinload(Episode.promises))
    if visits:
        stmt = stmt.options(selectinload(Episode.visits))
    result = []
    for ep in session.scalars(stmt.order_by(Episode.intake_at, Episode.id)):
        loan = ep.case.loan
        active = ep.resolved_at is None or ep.resolved_at >= until
        recovered = sum(p.amount_paise for p in ep.payments if p.synthetic and p.status == "confirmed"
                        and p.verified_at is not None and p.verified_at < until)
        risk = max((r for r in ep.assessments if r.synthetic and r.assessed_at < until),
                   key=lambda r: (r.assessed_at, r.id), default=None)
        current = assignment_at(ep.case.assignments, until - timedelta(microseconds=1)) if active else None
        row = CaseRow(case_id=ep.case_id, episode_id=ep.id, borrower_id=loan.borrower_id,
                      masked_borrower_name=masked_name(loan.borrower.name), masked_account_ref=masked_ref(loan.account_ref),
                      dpd=max(0, (day - ep.overdue_since).days) if active else 0,
                      outstanding_paise=ep.opening_overdue_paise - recovered, risk=risk.category if risk else "unassessed",
                      status="active" if active else "resolved",
                      agent=Agent(agent_id=current.agent_id, display_name=current.agent.user.display_name) if current else None)
        result.append(Snapshot(ep, row, risk, recovered, until))
    return result


def paginate[T](items: list[T], page: int, size: int) -> Page[T]:
    offset = (page - 1) * size
    return Page(items=items[offset:offset + size], page=page, page_size=size, total=len(items))


def case_list(session: Session, query: CaseQuery) -> Page[CaseRow]:
    history = snapshots(session, query.day, start=query.start_date)
    latest = {s.row.case_id: s.row for s in history}
    items = list(latest.values())
    if query.q:
        term = query.q.casefold()
        items = [r for r in items if term in r.case_id.casefold() or term in r.masked_borrower_name.casefold()]
    if query.risk:
        items = [r for r in items if r.risk == query.risk]
    if query.status:
        items = [r for r in items if r.status == query.status]
    if query.min_dpd is not None:
        items = [r for r in items if r.dpd >= query.min_dpd]
    if query.max_dpd is not None:
        items = [r for r in items if r.dpd <= query.max_dpd]
    if query.agent_id is not None:
        items = [r for r in items if r.agent and r.agent.agent_id == query.agent_id]
    if query.unassigned is not None:
        items = [r for r in items if (r.agent is None) == query.unassigned]
    items.sort(key=lambda r: r.case_id)
    items.sort(key=lambda r: getattr(r, query.sort), reverse=query.direction == "desc")
    return paginate(items, query.page, query.page_size)


def case_detail(session: Session, case_id: str, day: date) -> CaseDetail | None:
    history = snapshots(session, day, case_id=case_id, visits=True, promises=True)
    if not history:
        return None
    snap = history[-1]
    ep, until = snap.episode, snap.until
    payments = []
    events = [(ep.intake_at, ep.id, "intake", "Episode opened")]
    for p in sorted(ep.payments, key=lambda p: (p.initiated_at, p.id)):
        if not p.synthetic or p.initiated_at >= until:
            continue
        verified = p.verified_at if p.verified_at and p.verified_at < until else None
        status = "pending" if p.status == "confirmed" and verified is None else p.status
        payments.append(PaymentItem(payment_id=p.id, amount_paise=p.amount_paise, status=status,
                                    initiated_at=p.initiated_at, verified_at=verified, synthetic=True))
        events.append((p.initiated_at, p.id, "payment", "Payment attempt recorded"))
        if verified:
            events.append((verified, p.id, "confirmation", "Synthetic payment confirmed"))
    promises = []
    for p in sorted(ep.promises, key=lambda p: (p.created_at, p.id)):
        if p.created_at < until:
            promises.append(PromiseItem(promise_id=p.id, amount_paise=p.amount_paise, due_on=p.due_on,
                                        status=p.status if p.status_at < until else "upcoming"))
            events.append((p.created_at, p.id, "promise", "Promise recorded"))
    events.extend((v.occurred_at, v.id, "visit", "Field visit recorded") for v in ep.visits
                  if v.occurred_at < until and v.received_at < until)
    if ep.resolved_at and ep.resolved_at < until:
        events.append((ep.resolved_at, ep.id, "resolution", "Episode resolved"))
    return CaseDetail(**snap.row.model_dump(), as_of=day,
                      loan=LoanTerms(loan_type=ep.case.loan.loan_type, emi_paise=ep.case.loan.emi_paise,
                                     missed_emis=ep.missed_emis, overdue_since=ep.overdue_since),
                      opening_overdue_paise=ep.opening_overdue_paise, confirmed_recovered_paise=snap.recovered,
                      assessment=Assessment.model_validate(snap.assessment, from_attributes=True) if snap.assessment else None,
                      payments=payments, promises=promises,
                      activity=[Activity(at=t, kind=k, display_text=label) for t, _, k, label in sorted(events)])


def borrower_detail(session: Session, borrower_id: str, day: date) -> BorrowerDetail | None:
    until = midnight(day + timedelta(days=1))
    borrower = session.scalar(select(Borrower).where(Borrower.lender_id == LENDER_ID, Borrower.id == borrower_id,
                                                     Borrower.created_at < until))
    if borrower is None:
        return None
    latest = {s.episode.case.loan_id: s.row for s in snapshots(session, day, borrower_id=borrower_id)}
    loans = session.scalars(select(LoanAccount).where(LoanAccount.lender_id == LENDER_ID,
        LoanAccount.borrower_id == borrower_id, LoanAccount.created_at < until).order_by(LoanAccount.id))
    accounts = []
    for loan in loans:
        row = latest.get(loan.id)
        accounts.append(Account(loan_id=loan.id, masked_account_ref=masked_ref(loan.account_ref), loan_type=loan.loan_type,
                                case_id=row.case_id if row else None, outstanding_paise=row.outstanding_paise if row else None))
    return BorrowerDetail(borrower_id=borrower_id, masked_display_name=masked_name(borrower.name), accounts=accounts)
