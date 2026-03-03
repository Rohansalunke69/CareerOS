"""
CareerOS — Job Repository
"""
from __future__ import annotations

from typing import Optional

from sqlalchemy import select, desc, func, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.job import Job


class JobRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, **kwargs) -> Job:
        job = Job(**kwargs)
        self.db.add(job)
        await self.db.flush()
        await self.db.refresh(job)
        return job

    async def get_by_id(self, job_id: int) -> Job | None:
        result = await self.db.execute(select(Job).where(Job.id == job_id))
        return result.scalar_one_or_none()

    async def list_active(
        self,
        job_type: Optional[str] = None,
        location: Optional[str] = None,
        experience_level: Optional[str] = None,
        skills: Optional[list[str]] = None,
        search: Optional[str] = None,
        limit: int = 50,
        offset: int = 0,
    ) -> list[Job]:
        query = select(Job).where(Job.is_active == True)

        if job_type:
            query = query.where(Job.job_type == job_type)
        if location:
            query = query.where(Job.location.ilike(f"%{location}%"))
        if experience_level:
            query = query.where(Job.experience_level == experience_level)
        if skills:
            query = query.where(Job.required_skills.overlap(skills))
        if search:
            query = query.where(
                or_(
                    Job.title.ilike(f"%{search}%"),
                    Job.company.ilike(f"%{search}%"),
                    Job.description.ilike(f"%{search}%"),
                )
            )

        query = query.order_by(desc(Job.created_at)).limit(limit).offset(offset)
        result = await self.db.execute(query)
        return list(result.scalars().all())

    async def get_recruiter_jobs(self, recruiter_id: int) -> list[Job]:
        result = await self.db.execute(
            select(Job).where(Job.recruiter_id == recruiter_id).order_by(desc(Job.created_at))
        )
        return list(result.scalars().all())

    async def update(self, job: Job, **kwargs) -> Job:
        for key, value in kwargs.items():
            if value is not None and hasattr(job, key):
                setattr(job, key, value)
        await self.db.flush()
        await self.db.refresh(job)
        return job

    async def count_active(self) -> int:
        result = await self.db.execute(select(func.count(Job.id)).where(Job.is_active == True))
        return result.scalar_one()
