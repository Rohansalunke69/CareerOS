"""
CareerOS — Analytics API Routes
"""
from __future__ import annotations

from fastapi import APIRouter

from app.core.dependencies import CurrentUser, DbSession
from app.schemas.analytics import AnalyticsResponse
from app.services.analytics_service import AnalyticsService

router = APIRouter(prefix="/analytics", tags=["Career Analytics"])


@router.get("/dashboard", response_model=AnalyticsResponse)
async def get_dashboard(db: DbSession, current_user: CurrentUser):
    service = AnalyticsService(db)
    return await service.compute_dashboard(current_user.id)
