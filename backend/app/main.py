"""
CareerOS Backend — Main Application Entry Point
Production-grade FastAPI application with CORS, lifecycle management, and route registration.
"""
from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import ORJSONResponse

from app.core.config import settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifecycle — startup and shutdown hooks."""
    # Startup
    from app.core.database import engine, Base
    import app.models  # Import all models so Base.metadata knows about them

    # Create tables in dev mode (use Alembic in production)
    if settings.DEBUG:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)

    yield

    # Shutdown
    from app.core.database import engine
    await engine.dispose()


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.APP_NAME,
        description="AI Career Intelligence Platform — Production API",
        version="1.0.0",
        docs_url="/docs" if settings.DEBUG else None,
        redoc_url="/redoc" if settings.DEBUG else None,
        default_response_class=ORJSONResponse,
        lifespan=lifespan,
    )

    # CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.BACKEND_CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Register API routers
    from app.api.auth import router as auth_router
    from app.api.resumes import router as resume_router
    from app.api.jobs import router as jobs_router
    from app.api.applications import router as applications_router
    from app.api.mentors import router as mentors_router
    from app.api.analytics import router as analytics_router
    from app.api.messages import router as messages_router
    from app.api.feed import router as feed_router
    from app.api.profile import router as profile_router
    from app.api.roles import router as roles_router

    prefix = settings.API_PREFIX
    app.include_router(auth_router, prefix=prefix)
    app.include_router(resume_router, prefix=prefix)
    app.include_router(jobs_router, prefix=prefix)
    app.include_router(applications_router, prefix=prefix)
    app.include_router(mentors_router, prefix=prefix)
    app.include_router(analytics_router, prefix=prefix)
    app.include_router(messages_router, prefix=prefix)
    app.include_router(feed_router, prefix=prefix)
    app.include_router(profile_router, prefix=prefix)
    app.include_router(roles_router, prefix=prefix)

    # Health check
    @app.get("/health", tags=["System"])
    async def health_check():
        return {"status": "healthy", "service": settings.APP_NAME, "version": "1.0.0"}

    return app


app = create_app()
