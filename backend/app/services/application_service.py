"""
CareerOS — Application Service
"""
from __future__ import annotations

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import BadRequestException, ForbiddenException, NotFoundException
from app.models.application import ApplicationStatus
from app.repositories.application_repo import ApplicationRepository
from app.repositories.job_repo import JobRepository
from app.schemas.application import ApplicationPublic, ApplicationStatusUpdate, ApplyRequest


class ApplicationService:
    def __init__(self, db: AsyncSession):
        self.app_repo = ApplicationRepository(db)
        self.job_repo = JobRepository(db)

    async def apply(self, user_id: int, data: ApplyRequest) -> ApplicationPublic:
        # Verify job exists
        job = await self.job_repo.get_by_id(data.job_id)
        if not job or not job.is_active:
            raise NotFoundException("Job")

        # Check for duplicate application
        if await self.app_repo.exists(user_id, data.job_id):
            raise BadRequestException("You have already applied to this job")

        application = await self.app_repo.create(
            user_id=user_id,
            job_id=data.job_id,
            resume_id=data.resume_id,
            cover_letter=data.cover_letter,
            status=ApplicationStatus.APPLIED,
        )

        await self.app_repo.add_event(
            application_id=application.id,
            event_type="applied",
            description=f"Applied to {job.title} at {job.company}",
            actor_id=user_id,
        )

        return ApplicationPublic.model_validate(application)

    async def get_user_applications(self, user_id: int) -> list[ApplicationPublic]:
        apps = await self.app_repo.get_user_applications(user_id)
        return [ApplicationPublic.model_validate(a) for a in apps]

    async def update_status(self, application_id: int, recruiter_id: int, data: ApplicationStatusUpdate) -> ApplicationPublic:
        application = await self.app_repo.get_by_id(application_id)
        if not application:
            raise NotFoundException("Application")

        # Verify recruiter owns the job
        job = await self.job_repo.get_by_id(application.job_id)
        if not job or job.recruiter_id != recruiter_id:
            raise ForbiddenException("You don't own this job listing")

        new_status = ApplicationStatus(data.status)
        old_status = application.status

        application = await self.app_repo.update(
            application,
            status=new_status,
            recruiter_notes=data.recruiter_notes,
        )

        await self.app_repo.add_event(
            application_id=application.id,
            event_type="status_change",
            description=f"Status changed from {old_status.value} to {new_status.value}",
            actor_id=recruiter_id,
            metadata={"from": old_status.value, "to": new_status.value},
        )

        return ApplicationPublic.model_validate(application)

    async def get_job_applications(self, job_id: int, recruiter_id: int) -> list[ApplicationPublic]:
        job = await self.job_repo.get_by_id(job_id)
        if not job or job.recruiter_id != recruiter_id:
            raise ForbiddenException("You don't own this job listing")

        apps = await self.app_repo.get_job_applications(job_id)
        return [ApplicationPublic.model_validate(a) for a in apps]
