from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import Settings, load_settings
from app.database.connection import build_engine, get_session


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or load_settings()
    engine = build_engine(settings.database_url)

    @asynccontextmanager
    async def lifespan(application: FastAPI) -> AsyncIterator[None]:
        try:
            yield
        finally:
            engine.dispose()

    application = FastAPI(title=settings.app_name, lifespan=lifespan)
    application.state.session_factory = sessionmaker(engine)
    application.add_middleware(CORSMiddleware, allow_origins=list(settings.cors_origins), allow_methods=["GET"])

    @application.get("/api/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    @application.get("/api/health/db", response_model=dict[str, str], responses={503: {"description": "Database unavailable"}})
    def database_health(session: Annotated[Session, Depends(get_session)]) -> dict[str, str] | JSONResponse:
        try:
            session.execute(text("SELECT 1")).scalar_one()
        except SQLAlchemyError:
            return JSONResponse(status_code=503, content={"error": {
                "code": "dependency_unavailable", "message": "Database unavailable."
            }})
        return {"status": "ok"}

    if settings.enable_demo_api and settings.environment in {"development", "test"}:
        from app.api.router import install_routes

        install_routes(application)
    return application


app = create_app()
