"""
CareerOS — Jobs API Routes
"""
from __future__ import annotations

from fastapi import APIRouter, Depends, Query

from app.core.dependencies import CurrentUser, DbSession, require_role
from app.models.user import User, UserRole
from app.repositories.job_repo import JobRepository
from app.schemas.job import JobCreate, JobFilter, JobMatchResult, JobPublic, JobUpdate
from app.services.matching_service import MatchingService

router = APIRouter(prefix="/jobs", tags=["Jobs"])


@router.get("", response_model=list[JobPublic])
async def list_jobs(
    db: DbSession,
    job_type: str | None = None,
    location: str | None = None,
    experience_level: str | None = None,
    search: str | None = None,
    limit: int = Query(default=50, le=100),
    offset: int = Query(default=0, ge=0),
):
    repo = JobRepository(db)
    jobs = await repo.list_active(
        job_type=job_type,
        location=location,
        experience_level=experience_level,
        search=search,
        limit=limit,
        offset=offset,
    )
    return [JobPublic.model_validate(j) for j in jobs]


@router.post("", response_model=JobPublic, status_code=201)
async def create_job(
    data: JobCreate,
    db: DbSession,
    current_user: User = Depends(require_role(UserRole.RECRUITER, UserRole.ADMIN)),
):
    repo = JobRepository(db)
    job = await repo.create(recruiter_id=current_user.id, **data.model_dump())
    return JobPublic.model_validate(job)


# ── Recruiter-specific endpoints (MUST be before /{job_id}) ──

@router.get("/recruiter/me")
async def recruiter_my_jobs(
    db: DbSession,
    current_user: User = Depends(require_role(UserRole.RECRUITER, UserRole.ADMIN)),
):
    """List all jobs posted by the current recruiter, with applicant counts."""
    repo = JobRepository(db)
    jobs = await repo.get_recruiter_jobs(current_user.id)
    results = []
    for j in jobs:
        applicant_count = len(j.applications) if j.applications else 0
        results.append({
            **JobPublic.model_validate(j).model_dump(),
            "applicant_count": applicant_count,
        })
    return results


@router.get("/recruiter/stats")
async def recruiter_stats(
    db: DbSession,
    current_user: User = Depends(require_role(UserRole.RECRUITER, UserRole.ADMIN)),
):
    """Aggregated recruitment stats for the current recruiter."""
    repo = JobRepository(db)
    jobs = await repo.get_recruiter_jobs(current_user.id)

    total_jobs = len(jobs)
    active_jobs = sum(1 for j in jobs if j.is_active)
    total_applicants = sum(len(j.applications) for j in jobs if j.applications)

    # Count interviews (applications with status == interview or offered)
    interviews = 0
    for j in jobs:
        if j.applications:
            for app in j.applications:
                if app.status.value in ("interview", "offered"):
                    interviews += 1

    return {
        "total_jobs": total_jobs,
        "active_jobs": active_jobs,
        "total_applicants": total_applicants,
        "interviews": interviews,
    }


@router.get("/{job_id}", response_model=JobPublic)
async def get_job(job_id: int, db: DbSession):
    repo = JobRepository(db)
    job = await repo.get_by_id(job_id)
    if not job:
        from app.core.exceptions import NotFoundException
        raise NotFoundException("Job")
    return JobPublic.model_validate(job)


@router.patch("/{job_id}", response_model=JobPublic)
async def update_job(
    job_id: int,
    data: JobUpdate,
    db: DbSession,
    current_user: User = Depends(require_role(UserRole.RECRUITER, UserRole.ADMIN)),
):
    repo = JobRepository(db)
    job = await repo.get_by_id(job_id)
    if not job or job.recruiter_id != current_user.id:
        from app.core.exceptions import ForbiddenException
        raise ForbiddenException("Not authorized to edit this job")
    updated = await repo.update(job, **data.model_dump(exclude_unset=True))
    return JobPublic.model_validate(updated)


@router.get("/match/me", response_model=list[JobMatchResult])
async def get_my_matches(db: DbSession, current_user: CurrentUser):
    """Get job matches computed against the current user's profile."""
    from app.repositories.resume_repo import ResumeRepository
    resume_repo = ResumeRepository(db)
    resume = await resume_repo.get_active_resume(current_user.id)

    user_skills = []
    if resume and resume.parsed_skills:
        user_skills = [s["name"] for s in resume.parsed_skills]

    service = MatchingService(db)
    return await service.compute_matches(
        user_id=current_user.id,
        user_skills=user_skills or ["React", "JavaScript", "TypeScript"],
        user_experience=current_user.years_of_experience,
        user_location=current_user.location or "Mumbai",
    )
