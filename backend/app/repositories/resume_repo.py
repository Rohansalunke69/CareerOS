"""
CareerOS — Resume Repository
"""
from __future__ import annotations

from sqlalchemy import select, desc
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.resume import Resume


class ResumeRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, **kwargs) -> Resume:
        resume = Resume(**kwargs)
        self.db.add(resume)
        await self.db.flush()
        await self.db.refresh(resume)
        return resume

    async def get_by_id(self, resume_id: int) -> Resume | None:
        result = await self.db.execute(select(Resume).where(Resume.id == resume_id))
        return result.scalar_one_or_none()

    async def get_user_resumes(self, user_id: int) -> list[Resume]:
        result = await self.db.execute(
            select(Resume)
            .where(Resume.user_id == user_id)
            .order_by(desc(Resume.created_at))
        )
        return list(result.scalars().all())

    async def get_active_resume(self, user_id: int) -> Resume | None:
        result = await self.db.execute(
            select(Resume)
            .where(Resume.user_id == user_id, Resume.is_active == True)
            .order_by(desc(Resume.version))
            .limit(1)
        )
        return result.scalar_one_or_none()

    async def get_next_version(self, user_id: int) -> int:
        result = await self.db.execute(
            select(Resume.version)
            .where(Resume.user_id == user_id)
            .order_by(desc(Resume.version))
            .limit(1)
        )
        current = result.scalar_one_or_none()
        return (current or 0) + 1

    async def deactivate_previous(self, user_id: int) -> None:
        result = await self.db.execute(
            select(Resume).where(Resume.user_id == user_id, Resume.is_active == True)
        )
        for resume in result.scalars().all():
            resume.is_active = False
        await self.db.flush()

    async def update(self, resume: Resume, **kwargs) -> Resume:
        for key, value in kwargs.items():
            if value is not None and hasattr(resume, key):
                setattr(resume, key, value)
        await self.db.flush()
        await self.db.refresh(resume)
        return resume
