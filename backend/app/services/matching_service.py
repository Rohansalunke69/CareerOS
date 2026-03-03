"""
CareerOS — Job Matching Engine
Calculates match scores between user profiles and job listings.
"""
from __future__ import annotations

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.match import MatchHistory
from app.repositories.job_repo import JobRepository
from app.repositories.resume_repo import ResumeRepository
from app.schemas.job import JobMatchResult, JobPublic


# Weights for scoring components
SKILL_WEIGHT = 0.55
EXPERIENCE_WEIGHT = 0.25
LOCATION_WEIGHT = 0.20

# Experience mapping (years)
EXPERIENCE_MAP = {
    "0-1": (0, 1),
    "1-3": (1, 3),
    "3-5": (3, 5),
    "5-8": (5, 8),
    "8+": (8, 30),
}


class MatchingService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.job_repo = JobRepository(db)
        self.resume_repo = ResumeRepository(db)

    async def compute_matches(self, user_id: int, user_skills: list[str], user_experience: int, user_location: str) -> list[JobMatchResult]:
        """Compute match scores for all active jobs against a user's profile."""
        jobs = await self.job_repo.list_active(limit=100)
        results = []

        for job in jobs:
            match_result = self._calculate_match(
                job=job,
                user_skills=[s.lower() for s in user_skills],
                user_experience=user_experience,
                user_location=user_location.lower() if user_location else "",
            )
            results.append(match_result)

            # Persist match history
            history = MatchHistory(
                user_id=user_id,
                job_id=job.id,
                overall_score=match_result.overall_score,
                skill_score=match_result.skill_score,
                experience_score=match_result.experience_score,
                location_score=match_result.location_score,
                breakdown={
                    "matched_skills": match_result.matched_skills,
                    "missing_skills": match_result.missing_skills,
                },
            )
            self.db.add(history)

        await self.db.flush()

        # Sort by overall score descending
        results.sort(key=lambda r: r.overall_score, reverse=True)
        return results

    def _calculate_match(self, job, user_skills: list[str], user_experience: int, user_location: str) -> JobMatchResult:
        # ── Skill Score ──
        required = [s.lower() for s in (job.required_skills or [])]
        preferred = [s.lower() for s in (job.preferred_skills or [])]
        all_job_skills = required + preferred

        matched = [s for s in all_job_skills if s in user_skills]
        missing = [s for s in required if s not in user_skills]

        if all_job_skills:
            # Required skills count more (weight 2x)
            required_matched = len([s for s in required if s in user_skills])
            preferred_matched = len([s for s in preferred if s in user_skills])
            total_weight = len(required) * 2 + len(preferred)
            skill_score = ((required_matched * 2 + preferred_matched) / max(total_weight, 1)) * 100
        else:
            skill_score = 50  # No skills specified = neutral

        # ── Experience Score ──
        exp_range = EXPERIENCE_MAP.get(job.experience_level.value if hasattr(job.experience_level, 'value') else job.experience_level, (0, 30))
        exp_min, exp_max = exp_range

        if exp_min <= user_experience <= exp_max:
            experience_score = 100
        elif user_experience > exp_max:
            overshoot = user_experience - exp_max
            experience_score = max(100 - (overshoot * 10), 40)  # Overqualified penalty
        else:
            undershoot = exp_min - user_experience
            experience_score = max(100 - (undershoot * 20), 20)  # Underqualified penalty

        # ── Location Score ──
        job_location = job.location.lower() if job.location else ""

        if "remote" in job_location:
            location_score = 100  # Remote jobs match everyone
        elif user_location and user_location in job_location:
            location_score = 100
        elif user_location and any(word in job_location for word in user_location.split()):
            location_score = 75
        else:
            location_score = 40  # Location mismatch

        # ── Overall Score (weighted) ──
        overall = (
            skill_score * SKILL_WEIGHT
            + experience_score * EXPERIENCE_WEIGHT
            + location_score * LOCATION_WEIGHT
        )

        return JobMatchResult(
            job=JobPublic.model_validate(job),
            overall_score=round(overall, 1),
            skill_score=round(skill_score, 1),
            experience_score=round(experience_score, 1),
            location_score=round(location_score, 1),
            matched_skills=[s.title() for s in matched],
            missing_skills=[s.title() for s in missing],
        )
