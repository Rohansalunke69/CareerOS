"""
CareerOS — Mentor Schemas
"""
from __future__ import annotations

from datetime import datetime, time

from pydantic import BaseModel, Field


class MentorProfileCreate(BaseModel):
    headline: str = Field(..., max_length=255)
    expertise: list[str]
    hourly_rate: float = Field(ge=0)
    currency: str = "INR"


class MentorProfilePublic(BaseModel):
    id: int
    user_id: int
    user_name: str | None = None
    headline: str
    expertise: list[str]
    hourly_rate: float
    currency: str
    rating: float
    total_sessions: int
    is_verified: bool

    class Config:
        from_attributes = True


class AvailabilitySlotCreate(BaseModel):
    day_of_week: int = Field(ge=0, le=6)
    start_time: time
    end_time: time


class BookingCreate(BaseModel):
    mentor_id: int
    scheduled_at: datetime
    duration_minutes: int = Field(default=30, ge=15, le=120)
    notes: str | None = None


class BookingPublic(BaseModel):
    id: int
    mentor_id: int
    user_id: int
    scheduled_at: datetime
    duration_minutes: int
    status: str
    amount: float
    notes: str | None = None
    created_at: datetime

    class Config:
        from_attributes = True
