"""
CareerOS — Mentors API Routes
"""
from __future__ import annotations

from fastapi import APIRouter, Depends

from app.core.dependencies import CurrentUser, DbSession, require_role
from app.core.exceptions import BadRequestException, NotFoundException
from app.models.user import User, UserRole
from app.repositories.mentor_repo import MentorRepository
from app.schemas.mentor import (
    AvailabilitySlotCreate,
    BookingCreate,
    BookingPublic,
    MentorProfileCreate,
    MentorProfilePublic,
)

router = APIRouter(prefix="/mentors", tags=["Mentors"])


@router.get("", response_model=list[MentorProfilePublic])
async def list_mentors(db: DbSession):
    repo = MentorRepository(db)
    profiles = await repo.list_verified()
    results = []
    for p in profiles:
        data = MentorProfilePublic.model_validate(p)
        data.user_name = p.user.full_name if p.user else None
        results.append(data)
    return results


@router.post("/profile", response_model=MentorProfilePublic, status_code=201)
async def create_mentor_profile(
    data: MentorProfileCreate,
    db: DbSession,
    current_user: User = Depends(require_role(UserRole.MENTOR, UserRole.ADMIN)),
):
    repo = MentorRepository(db)
    existing = await repo.get_profile_by_user(current_user.id)
    if existing:
        raise BadRequestException("Mentor profile already exists")

    profile = await repo.create_profile(user_id=current_user.id, **data.model_dump())
    return MentorProfilePublic.model_validate(profile)


@router.post("/availability", status_code=201)
async def add_availability_slot(
    data: AvailabilitySlotCreate,
    db: DbSession,
    current_user: User = Depends(require_role(UserRole.MENTOR, UserRole.ADMIN)),
):
    repo = MentorRepository(db)
    profile = await repo.get_profile_by_user(current_user.id)
    if not profile:
        raise NotFoundException("Mentor profile")

    await repo.add_slot(mentor_id=profile.id, **data.model_dump())
    return {"message": "Availability slot added"}


@router.post("/book", response_model=BookingPublic, status_code=201)
async def book_session(data: BookingCreate, db: DbSession, current_user: CurrentUser):
    repo = MentorRepository(db)
    profile = await repo.get_profile_by_id(data.mentor_id)
    if not profile:
        raise NotFoundException("Mentor")

    amount = (data.duration_minutes / 60) * profile.hourly_rate
    commission = amount * profile.commission_rate

    booking = await repo.create_booking(
        mentor_id=data.mentor_id,
        user_id=current_user.id,
        scheduled_at=data.scheduled_at,
        duration_minutes=data.duration_minutes,
        amount=round(amount, 2),
        commission=round(commission, 2),
        notes=data.notes,
    )
    return BookingPublic.model_validate(booking)


@router.get("/bookings/me", response_model=list[BookingPublic])
async def my_bookings(db: DbSession, current_user: CurrentUser):
    repo = MentorRepository(db)
    bookings = await repo.get_user_bookings(current_user.id)
    return [BookingPublic.model_validate(b) for b in bookings]


@router.get("/dashboard")
async def mentor_dashboard(
    db: DbSession,
    current_user: User = Depends(require_role(UserRole.MENTOR, UserRole.ADMIN)),
):
    """Mentor dashboard: stats + recent bookings."""
    repo = MentorRepository(db)
    profile = await repo.get_profile_by_user(current_user.id)
    if not profile:
        return {"stats": {"total_sessions": 0, "total_earnings": 0, "rating": 0, "pending_sessions": 0, "total_bookings": 0}, "recent_bookings": []}

    stats = await repo.get_mentor_stats(profile)
    bookings = await repo.get_mentor_bookings(profile.id)
    recent = [BookingPublic.model_validate(b) for b in bookings[:10]]
    return {"stats": stats, "recent_bookings": recent}


@router.get("/bookings/mentor", response_model=list[BookingPublic])
async def mentor_bookings(
    db: DbSession,
    current_user: User = Depends(require_role(UserRole.MENTOR, UserRole.ADMIN)),
):
    """All bookings where the current user is the mentor."""
    repo = MentorRepository(db)
    profile = await repo.get_profile_by_user(current_user.id)
    if not profile:
        return []
    bookings = await repo.get_mentor_bookings(profile.id)
    return [BookingPublic.model_validate(b) for b in bookings]

