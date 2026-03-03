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


@router.get("/me", response_model=list[ApplicationPublic])
async def my_applications(db: DbSession, current_user: CurrentUser):
    service = ApplicationService(db)
    return await service.get_user_applications(current_user.id)


@router.patch("/{application_id}/status", response_model=ApplicationPublic)
async def update_application_status(
    application_id: int,
    data: ApplicationStatusUpdate,
    db: DbSession,
    current_user: User = Depends(require_role(UserRole.RECRUITER, UserRole.ADMIN)),
):
    service = ApplicationService(db)
    return await service.update_status(application_id, current_user.id, data)


@router.get("/job/{job_id}", response_model=list[ApplicationPublic])
async def get_job_applications(
    job_id: int,
    db: DbSession,
    current_user: User = Depends(require_role(UserRole.RECRUITER, UserRole.ADMIN)),
):
    service = ApplicationService(db)
    return await service.get_job_applications(job_id, current_user.id)
