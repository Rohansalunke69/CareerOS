"""
CareerOS — Application Schemas
"""
from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel


class ApplyRequest(BaseModel):
    job_id: int
    resume_id: int | None = None
    cover_letter: str | None = None


class ApplicationPublic(BaseModel):
    id: int
    user_id: int
    job_id: int
    resume_id: int | None = None
    status: str
    cover_letter: str | None = None
    match_score: float | None = None
    match_breakdown: dict | None = None
    recruiter_notes: str | None = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ApplicationStatusUpdate(BaseModel):
    status: str
    recruiter_notes: str | None = None


class ApplicationEventPublic(BaseModel):
    id: int
    event_type: str
    description: str
    actor_id: int | None = None
    created_at: datetime

    class Config:
        from_attributes = True
