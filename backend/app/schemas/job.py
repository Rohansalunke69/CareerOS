"""
CareerOS — Job Schemas
"""
from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, Field


class JobCreate(BaseModel):
    title: str = Field(..., max_length=255)
    company: str = Field(..., max_length=255)
    description: str
    location: str = Field(..., max_length=150)
    job_type: str
    experience_level: str
    salary_min: float | None = None
    salary_max: float | None = None
    salary_currency: str = "INR"
    required_skills: list[str]
    preferred_skills: list[str] | None = None
    logo_char: str | None = None
    brand_color: str | None = None


class JobUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    location: str | None = None
    job_type: str | None = None
    experience_level: str | None = None
    salary_min: float | None = None
    salary_max: float | None = None
    required_skills: list[str] | None = None
    preferred_skills: list[str] | None = None
    is_active: bool | None = None


class JobPublic(BaseModel):
    id: int
    title: str
    company: str
    description: str
    location: str
    job_type: str
    experience_level: str
    salary_min: float | None = None
    salary_max: float | None = None
    salary_currency: str
    salary_display: str
    required_skills: list[str]
    preferred_skills: list[str] | None = None
    logo_char: str | None = None
    brand_color: str | None = None
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class JobMatchResult(BaseModel):
    job: JobPublic
    overall_score: float
    skill_score: float
    experience_score: float
    location_score: float
    matched_skills: list[str]
    missing_skills: list[str]


class JobFilter(BaseModel):
    job_type: str | None = None
    location: str | None = None
    experience_level: str | None = None
    skills: list[str] | None = None
    search: str | None = None
    min_salary: float | None = None
