"""
CareerOS — Application Repository
"""
from __future__ import annotations

from sqlalchemy import select, desc
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.application import Application, ApplicationEvent


class ApplicationRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, **kwargs) -> Application:
        app = Application(**kwargs)
        self.db.add(app)
        await self.db.flush()
        await self.db.refresh(app)
        return app

    async def get_by_id(self, app_id: int) -> Application | None:
        result = await self.db.execute(select(Application).where(Application.id == app_id))
        return result.scalar_one_or_none()

    async def get_user_applications(self, user_id: int) -> list[Application]:
        result = await self.db.execute(
            select(Application).where(Application.user_id == user_id).order_by(desc(Application.created_at))
        )
        return list(result.scalars().all())

    async def get_job_applications(self, job_id: int) -> list[Application]:
        result = await self.db.execute(
            select(Application).where(Application.job_id == job_id).order_by(desc(Application.created_at))
        )
        return list(result.scalars().all())

    async def exists(self, user_id: int, job_id: int) -> bool:
        result = await self.db.execute(
            select(Application.id).where(Application.user_id == user_id, Application.job_id == job_id).limit(1)
        )
        return result.scalar_one_or_none() is not None

    async def update(self, application: Application, **kwargs) -> Application:
        for key, value in kwargs.items():
            if value is not None and hasattr(application, key):
                setattr(application, key, value)
        await self.db.flush()
        await self.db.refresh(application)
        return application

    async def add_event(self, application_id: int, event_type: str, description: str, actor_id: int | None = None, metadata: dict | None = None) -> ApplicationEvent:
        event = ApplicationEvent(
            application_id=application_id,
            event_type=event_type,
            description=description,
            actor_id=actor_id,
            metadata_json=metadata,
        )
        self.db.add(event)
        await self.db.flush()
        return event
