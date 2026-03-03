"""
CareerOS — Analytics Schemas
"""
from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel


class CareerDashboard(BaseModel):
    career_score: float
    percentile: float | None = None
    ats_score: float | None = None
    total_matches: int = 0
    estimated_salary: float | None = None
    market_demand: str | None = None
    demand_location: str | None = None
    score_history: list[float] | None = None
    streak_days: int = 0
    computed_at: datetime | None = None

    class Config:
        from_attributes = True


class AnalyticsResponse(BaseModel):
    dashboard: CareerDashboard
    recent_activity: list[dict] | None = None
    skill_rankings: list[dict] | None = None
