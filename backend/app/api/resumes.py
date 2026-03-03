"""
CareerOS — Resume API Routes
"""
from __future__ import annotations

from fastapi import APIRouter, UploadFile, File

from app.core.dependencies import CurrentUser, DbSession
from app.schemas.resume import ResumeAnalysis, ResumeListItem, ResumeUploadResponse
from app.services.resume_service import ResumeService

router = APIRouter(prefix="/resumes", tags=["Resume Intelligence"])


@router.post("/upload", response_model=ResumeUploadResponse, status_code=201)
async def upload_resume(
    db: DbSession,
    current_user: CurrentUser,
    file: UploadFile = File(...),
):
    service = ResumeService(db)
    return await service.upload(current_user.id, file)


@router.get("/analysis", response_model=ResumeAnalysis)
async def get_analysis(db: DbSession, current_user: CurrentUser, resume_id: int | None = None):
    service = ResumeService(db)
    return await service.get_analysis(current_user.id, resume_id)


@router.get("/versions", response_model=list[ResumeListItem])
async def list_versions(db: DbSession, current_user: CurrentUser):
    service = ResumeService(db)
    return await service.list_versions(current_user.id)
