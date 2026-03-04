"""
CareerOS — Mentor Repository
"""
from __future__ import annotations

from sqlalchemy import select, desc
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.mentor import MentorProfile, AvailabilitySlot, Booking


class MentorRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_profile(self, **kwargs) -> MentorProfile:
        profile = MentorProfile(**kwargs)
        self.db.add(profile)
        await self.db.flush()
        await self.db.refresh(profile)
        return profile

    async def get_profile_by_user(self, user_id: int) -> MentorProfile | None:
        result = await self.db.execute(select(MentorProfile).where(MentorProfile.user_id == user_id))
        return result.scalar_one_or_none()

    async def get_profile_by_id(self, profile_id: int) -> MentorProfile | None:
        result = await self.db.execute(select(MentorProfile).where(MentorProfile.id == profile_id))
        return result.scalar_one_or_none()

    async def list_verified(self, limit: int = 20) -> list[MentorProfile]:
        result = await self.db.execute(
            select(MentorProfile)
            .options(selectinload(MentorProfile.user))
            .where(MentorProfile.is_verified == True)
            .order_by(desc(MentorProfile.rating))
            .limit(limit)
        )
        return list(result.scalars().all())

    async def add_slot(self, **kwargs) -> AvailabilitySlot:
        slot = AvailabilitySlot(**kwargs)
        self.db.add(slot)
        await self.db.flush()
        return slot

    async def get_slots(self, mentor_id: int) -> list[AvailabilitySlot]:
        result = await self.db.execute(
            select(AvailabilitySlot).where(AvailabilitySlot.mentor_id == mentor_id, AvailabilitySlot.is_available == True)
        )
        return list(result.scalars().all())

    async def create_booking(self, **kwargs) -> Booking:
        booking = Booking(**kwargs)
        self.db.add(booking)
        await self.db.flush()
        await self.db.refresh(booking)
        return booking

    async def get_user_bookings(self, user_id: int) -> list[Booking]:
        result = await self.db.execute(
            select(Booking).where(Booking.user_id == user_id).order_by(desc(Booking.scheduled_at))
        )
        return list(result.scalars().all())

    async def get_mentor_bookings(self, mentor_profile_id: int) -> list[Booking]:
        """Bookings where this mentor is the provider."""
        result = await self.db.execute(
            select(Booking)
            .where(Booking.mentor_id == mentor_profile_id)
            .order_by(desc(Booking.scheduled_at))
        )
        return list(result.scalars().all())

    async def get_mentor_stats(self, mentor_profile: MentorProfile) -> dict:
        """Dashboard stats for a mentor."""
        bookings = await self.get_mentor_bookings(mentor_profile.id)
        pending = [b for b in bookings if b.status.value == "pending"]
        completed = [b for b in bookings if b.status.value == "completed"]
        return {
            "total_sessions": mentor_profile.total_sessions or len(completed),
            "total_earnings": round(mentor_profile.total_earnings or sum(b.amount - b.commission for b in completed), 2),
            "rating": mentor_profile.rating,
            "pending_sessions": len(pending),
            "total_bookings": len(bookings),
        }

