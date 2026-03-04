"""
CareerOS — Applications API Routes
"""
from __future__ import annotations

from fastapi import APIRouter, Depends

from app.core.dependencies import CurrentUser, DbSession, require_role
from app.models.user import User, UserRole
from app.schemas.application import ApplicationPublic, ApplicationStatusUpdate, ApplyRequest
from app.services.application_service import ApplicationService

router = APIRouter(prefix="/applications", tags=["Applications"])


@router.post("", response_model=ApplicationPublic, status_code=201)
async def apply_to_job(data: ApplyRequest, db: DbSession, current_user: CurrentUser):
    service = ApplicationService(db)
    return await service.apply(current_user.id, data)


@router.get("/me")
async def my_applications(db: DbSession, current_user: CurrentUser):
    service = ApplicationService(db)
    apps = await service.get_user_applications(current_user.id)

    # Enrich with job title and company for display
    from app.models.job import Job
    from sqlalchemy import select
    results = []
    for app in apps:
        job_result = await db.execute(
            select(Job).where(Job.id == app.job_id)
        )
        job = job_result.scalar_one_or_none()
        app_dict = app.model_dump()
        app_dict["job_title"] = job.title if job else f"Job #{app.job_id}"
        app_dict["job_company"] = job.company if job else ""
        results.append(app_dict)
    return results


@router.patch("/{application_id}/status", response_model=ApplicationPublic)
async def update_application_status(
    application_id: int,
    data: ApplicationStatusUpdate,
    db: DbSession,
    current_user: User = Depends(require_role(UserRole.RECRUITER, UserRole.ADMIN)),
):
    service = ApplicationService(db)
    return await service.update_status(application_id, current_user.id, data)


@router.get("/job/{job_id}")
async def get_job_applications(
    job_id: int,
    db: DbSession,
    current_user: User = Depends(require_role(UserRole.RECRUITER, UserRole.ADMIN)),
):
    service = ApplicationService(db)
    apps = await service.get_job_applications(job_id, current_user.id)

    # Enrich with applicant info for the recruiter UI
    from app.models.user import User as UserModel
    from sqlalchemy import select
    results = []
    for app in apps:
        user_result = await db.execute(
            select(UserModel).where(UserModel.id == app.user_id)
        )
        user = user_result.scalar_one_or_none()
        app_dict = app.model_dump()
        app_dict["applicant_name"] = user.full_name if user else f"Applicant #{app.user_id}"
        app_dict["applicant_email"] = user.email if user else ""
        results.append(app_dict)
    return results
