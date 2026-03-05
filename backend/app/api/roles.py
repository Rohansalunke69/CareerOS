"""
CareerOS — Roles API Routes
Activate/deactivate recruiter and mentor roles.
"""
from __future__ import annotations

from fastapi import APIRouter

from app.core.dependencies import CurrentUser, DbSession
from app.core.exceptions import BadRequestException
from app.repositories.user_repo import UserRepository
from app.repositories.mentor_repo import MentorRepository
from app.schemas.auth import UserPublic

router = APIRouter(prefix="/roles", tags=["Role Management"])


@router.get("/my-roles")
async def get_my_roles(current_user: CurrentUser):
    """Get the current user's active roles."""
    return {
        "roles": current_user.active_roles,
        "is_recruiter": current_user.is_recruiter,
        "is_mentor": current_user.is_mentor,
        "is_admin": current_user.is_admin,
    }


@router.post("/activate-recruiter", response_model=UserPublic)
async def activate_recruiter(db: DbSession, current_user: CurrentUser):
    """Activate recruiter mode for the current user."""
    if current_user.is_recruiter:
        raise BadRequestException("Recruiter mode is already active")

    repo = UserRepository(db)
    updated = await repo.update(current_user, is_recruiter=True)
    return UserPublic.model_validate(updated)


@router.post("/deactivate-recruiter", response_model=UserPublic)
async def deactivate_recruiter(db: DbSession, current_user: CurrentUser):
    """Deactivate recruiter mode for the current user."""
    repo = UserRepository(db)
    updated = await repo.update(current_user, is_recruiter=False)
    return UserPublic.model_validate(updated)


@router.post("/activate-mentor", response_model=UserPublic)
async def activate_mentor(db: DbSession, current_user: CurrentUser):
    """Activate mentor mode and create a mentor profile if it doesn't exist."""
    if current_user.is_mentor:
        raise BadRequestException("Mentor mode is already active")

    repo = UserRepository(db)
    updated = await repo.update(current_user, is_mentor=True)

    # Create a blank mentor profile if none exists
    mentor_repo = MentorRepository(db)
    existing_profile = await mentor_repo.get_profile_by_user(current_user.id)
    if not existing_profile:
        await mentor_repo.create_profile(
            user_id=current_user.id,
            headline=f"{current_user.full_name} — Mentor",
            expertise=[],
            hourly_rate=0,
        )

    return UserPublic.model_validate(updated)


@router.post("/deactivate-mentor", response_model=UserPublic)
async def deactivate_mentor(db: DbSession, current_user: CurrentUser):
    """Deactivate mentor mode for the current user."""
    repo = UserRepository(db)
    updated = await repo.update(current_user, is_mentor=False)
    return UserPublic.model_validate(updated)
