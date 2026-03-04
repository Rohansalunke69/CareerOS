"""
CareerOS — Resume Service
Upload handling, parsing dispatch, and analysis retrieval.
"""
from __future__ import annotations

import os
import uuid
from pathlib import Path

from fastapi import UploadFile
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.exceptions import BadRequestException, FileTooLargeException, NotFoundException
from app.models.resume import ResumeStatus
from app.repositories.resume_repo import ResumeRepository
from app.schemas.resume import ResumeAnalysis, ResumeListItem, ResumeUploadResponse


ALLOWED_EXTENSIONS = {".pdf", ".docx"}


class ResumeService:
    def __init__(self, db: AsyncSession):
        self.repo = ResumeRepository(db)

    async def upload(self, user_id: int, file: UploadFile) -> ResumeUploadResponse:
        # Validate extension
        ext = Path(file.filename).suffix.lower()
        if ext not in ALLOWED_EXTENSIONS:
            raise BadRequestException(f"Unsupported file type: {ext}. Allowed: {', '.join(ALLOWED_EXTENSIONS)}")

        # Read and validate size
        content = await file.read()
        if len(content) > settings.MAX_UPLOAD_SIZE_BYTES:
            raise FileTooLargeException(settings.MAX_UPLOAD_SIZE_MB)

        # Save file to disk
        upload_dir = settings.upload_path / str(user_id)
        upload_dir.mkdir(parents=True, exist_ok=True)
        unique_name = f"{uuid.uuid4().hex}{ext}"
        file_path = upload_dir / unique_name

        with open(file_path, "wb") as f:
            f.write(content)

        # Deactivate previous versions
        await self.repo.deactivate_previous(user_id)
        next_version = await self.repo.get_next_version(user_id)

        # Create DB record
        resume = await self.repo.create(
            user_id=user_id,
            version=next_version,
            file_name=file.filename,
            file_path=str(file_path),
            file_size=len(content),
            status=ResumeStatus.UPLOADED,
            is_active=True,
        )

        # In dev mode, parse synchronously (no Celery worker needed).
        # In production, dispatch to background Celery worker.
        if settings.DEBUG:
            await self._parse_synchronously(resume)
        else:
            try:
                from app.tasks.resume_tasks import parse_resume_task
                parse_resume_task.delay(resume.id)
            except Exception:
                # Celery broker unavailable — fallback to sync
                await self._parse_synchronously(resume)

        return ResumeUploadResponse(
            id=resume.id,
            version=resume.version,
            file_name=resume.file_name,
            status=resume.status.value,
        )

    async def get_analysis(self, user_id: int, resume_id: int | None = None) -> ResumeAnalysis:
        if resume_id:
            resume = await self.repo.get_by_id(resume_id)
        else:
            resume = await self.repo.get_active_resume(user_id)

        if not resume or resume.user_id != user_id:
            raise NotFoundException("Resume")

        return ResumeAnalysis(
            id=resume.id,
            version=resume.version,
            file_name=resume.file_name,
            status=resume.status.value,
            ats_score=resume.ats_score,
            parsed_skills=resume.parsed_skills,
            parsed_experience=resume.parsed_experience,
            parsed_education=resume.parsed_education,
            parsed_summary=resume.parsed_summary,
            section_scores=resume.section_scores,
            improvements=resume.improvements,
            created_at=resume.created_at,
        )

    async def list_versions(self, user_id: int) -> list[ResumeListItem]:
        resumes = await self.repo.get_user_resumes(user_id)
        return [ResumeListItem.model_validate(r) for r in resumes]

    async def _parse_synchronously(self, resume) -> None:
        """Fallback parser when Celery is unavailable (dev mode)."""
        from app.utils.resume_parser import parse_resume_file
        try:
            result = parse_resume_file(resume.file_path)
            await self.repo.update(
                resume,
                status=ResumeStatus.PARSED,
                ats_score=result["ats_score"],
                parsed_skills=result["skills"],
                parsed_experience=result["experience"],
                parsed_education=result["education"],
                parsed_summary=result["summary"],
                section_scores=result["section_scores"],
                improvements=result["improvements"],
            )
        except Exception as e:
            print(f"[ResumeService] Sync parsing failed for resume {resume.id}: {e}")
            await self.repo.update(resume, status=ResumeStatus.FAILED)
