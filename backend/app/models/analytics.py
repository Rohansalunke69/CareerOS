"""
CareerOS — Career Analytics Model
"""
from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class CareerAnalytics(Base):
    __tablename__ = "career_analytics"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    career_score: Mapped[float] = mapped_column(Float, default=0, nullable=False)
    percentile: Mapped[float | None] = mapped_column(Float, nullable=True)
    ats_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    total_matches: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    estimated_salary: Mapped[float | None] = mapped_column(Float, nullable=True)
    market_demand: Mapped[str | None] = mapped_column(String(50), nullable=True)
    demand_location: Mapped[str | None] = mapped_column(String(150), nullable=True)
    score_history: Mapped[dict | None] = mapped_column(JSONB, nullable=True)  # array of historical scores
    skill_rankings: Mapped[dict | None] = mapped_column(JSONB, nullable=True)
    streak_days: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    computed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False
    )

    user = relationship("User")

    def __repr__(self) -> str:
        return f"<Analytics user={self.user_id} score={self.career_score}>"
