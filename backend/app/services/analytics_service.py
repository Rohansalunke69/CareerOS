"""
CareerOS — Analytics Service
Career score calculation and market demand signals.
"""
from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.analytics import CareerAnalytics
from app.models.application import Application
from app.models.match import MatchHistory
from app.repositories.resume_repo import ResumeRepository
from app.schemas.analytics import AnalyticsResponse, CareerDashboard


class AnalyticsService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.resume_repo = ResumeRepository(db)

    async def compute_dashboard(self, user_id: int) -> AnalyticsResponse:
        # Get active resume for ATS score
        resume = await self.resume_repo.get_active_resume(user_id)
        ats_score = resume.ats_score if resume and resume.ats_score else 0

        # Count matches
        result = await self.db.execute(
            select(MatchHistory).where(MatchHistory.user_id == user_id)
        )
        matches = list(result.scalars().all())
        total_matches = len(matches)

        # Calculate career score (weighted composite)
        skill_component = ats_score * 0.35
        match_component = min(total_matches * 3, 30)  # Cap at 30 points
        activity_component = 15  # Base activity score (would be computed from real activity)

        # Get application count for engagement bonus
        app_result = await self.db.execute(
            select(Application).where(Application.user_id == user_id)
        )
        applications = list(app_result.scalars().all())
        engagement_component = min(len(applications) * 5, 20)

        career_score = round(skill_component + match_component + activity_component + engagement_component, 1)
        career_score = min(career_score, 100)

        # Percentile estimation (mock but structured)
        percentile = round(min(career_score * 0.9, 99), 1)

        # Estimated salary (based on skills + experience)
        base_salary = 800000  # 8 LPA base
        skill_bonus = ats_score * 5000  # Each ATS point = 5K
        match_bonus = total_matches * 10000
        estimated_salary = base_salary + skill_bonus + match_bonus

        # Market demand signal
        market_demand = "High" if total_matches > 5 else "Medium" if total_matches > 2 else "Low"

        # Score history (last 12 data points for sparkline)
        score_history = self._generate_score_history(career_score)

        # Upsert analytics record
        existing = await self.db.execute(
            select(CareerAnalytics).where(CareerAnalytics.user_id == user_id)
        )
        analytics = existing.scalar_one_or_none()

        if analytics:
            analytics.career_score = career_score
            analytics.percentile = percentile
            analytics.ats_score = ats_score
            analytics.total_matches = total_matches
            analytics.estimated_salary = estimated_salary
            analytics.market_demand = market_demand
            analytics.score_history = {"data": score_history}
        else:
            analytics = CareerAnalytics(
                user_id=user_id,
                career_score=career_score,
                percentile=percentile,
                ats_score=ats_score,
                total_matches=total_matches,
                estimated_salary=estimated_salary,
                market_demand=market_demand,
                demand_location="Mumbai & Remote",
                score_history={"data": score_history},
                streak_days=0,
            )
            self.db.add(analytics)
        await self.db.flush()

        dashboard = CareerDashboard(
            career_score=career_score,
            percentile=percentile,
            ats_score=ats_score,
            total_matches=total_matches,
            estimated_salary=estimated_salary,
            market_demand=market_demand,
            demand_location="Mumbai & Remote",
            score_history=score_history,
            streak_days=analytics.streak_days,
            computed_at=analytics.computed_at,
        )

        return AnalyticsResponse(dashboard=dashboard)

    @staticmethod
    def _generate_score_history(current_score: float) -> list[float]:
        """Generate plausible historical scores leading to the current score."""
        import random
        random.seed(42)  # Deterministic for consistency
        history = []
        score = max(current_score - 35, 10)
        for i in range(12):
            delta = (current_score - score) / max(12 - i, 1) + random.uniform(-2, 4)
            score = min(score + delta, current_score + 2)
            history.append(round(max(score, 5), 1))
        history[-1] = current_score
        return history
