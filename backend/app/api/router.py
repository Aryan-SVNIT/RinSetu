"""Local-only GET routes for the synthetic Phase 02D portfolio."""
from ipaddress import ip_address
from typing import Annotated

from fastapi import APIRouter, Depends, FastAPI, Query, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.api.queries import AgentQuery, AsOf, CaseQuery, Cohort, SummaryQuery
from app.database.connection import get_session
from app.schemas.portfolio import AgentRow, BorrowerDetail, CaseDetail, CaseRow, Page, Summary
from app.seed.fixtures import REFERENCE_DATE
from app.services.portfolio import borrower_detail, case_detail, case_list, paginate
from app.services.reports import agent_rows, dashboard


class ErrorBody(BaseModel):
    code: str
    message: str


class ErrorResponse(BaseModel):
    error: ErrorBody


class MissingRecord(Exception):
    pass


def error(status: int, code: str, message: str) -> JSONResponse:
    return JSONResponse(status_code=status, content={"error": {"code": code, "message": message}})


def local_request(request: Request) -> None:
    try:
        local_peer = request.client is not None and ip_address(request.client.host).is_loopback
    except ValueError:
        local_peer = False
    if not local_peer or request.url.hostname not in {"localhost", "127.0.0.1", "::1"}:
        raise MissingRecord()


DB = Annotated[Session, Depends(get_session)]
router = APIRouter(prefix="/api", tags=["Synthetic development portfolio"], dependencies=[Depends(local_request)],
                   responses={code: {"model": ErrorResponse} for code in (404, 422, 500, 503)})


@router.get("/cases")
def cases(session: DB, query: Annotated[CaseQuery, Query()]) -> Page[CaseRow]:
    """Filter and page masked cases at the selected end-of-day cutoff."""
    return case_list(session, query)


@router.get("/cases/{case_id}")
def case(session: DB, case_id: str, query: Annotated[AsOf, Query()]) -> CaseDetail:
    """Read the latest visible episode and its chronological synthetic activity."""
    result = case_detail(session, case_id, query.as_of or REFERENCE_DATE)
    if result is None:
        raise MissingRecord()
    return result


@router.get("/borrowers/{borrower_id}")
def borrower(session: DB, borrower_id: str, query: Annotated[AsOf, Query()]) -> BorrowerDetail:
    """Read one masked demo borrower and account summaries."""
    result = borrower_detail(session, borrower_id, query.as_of or REFERENCE_DATE)
    if result is None:
        raise MissingRecord()
    return result


@router.get("/agents")
def agents(session: DB, query: Annotated[AgentQuery, Query()]) -> Page[AgentRow]:
    """Page the demo roster with dated workload, visits and attributed receipts."""
    return paginate(agent_rows(session, query, branch=query.branch_id), query.page, query.page_size)


@router.get("/agents/{agent_id}")
def agent(session: DB, agent_id: str, query: Annotated[Cohort, Query()]) -> AgentRow:
    """Read one demo agent's capacity and cohort activity."""
    rows = agent_rows(session, query, agent_id=agent_id)
    if not rows:
        raise MissingRecord()
    return rows[0]


@router.get("/dashboard/summary")
def summary(session: DB, query: Annotated[SummaryQuery, Query()]) -> Summary:
    """Reconcile intake and confirmed receipts for the same cohort in integer INR paise."""
    return dashboard(session, query)


def install_routes(app: FastAPI) -> None:
    app.include_router(router)

    @app.exception_handler(MissingRecord)
    async def missing(request: Request, exc: MissingRecord) -> JSONResponse:
        return error(404, "not_found", "Record not found.")

    @app.exception_handler(RequestValidationError)
    async def invalid(request: Request, exc: RequestValidationError) -> JSONResponse:
        return error(422, "invalid_query", "Invalid query parameters. Check the documented ranges and combinations.")

    @app.exception_handler(SQLAlchemyError)
    async def unavailable(request: Request, exc: SQLAlchemyError) -> JSONResponse:
        return error(503, "dependency_unavailable", "Database unavailable.")

    @app.exception_handler(Exception)
    async def unexpected(request: Request, exc: Exception) -> JSONResponse:
        return error(500, "internal_error", "Unable to complete the request.")
