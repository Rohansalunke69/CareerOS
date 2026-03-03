"""
CareerOS — Resume Schemas
"""
from __future__ import annotations

from datetime import datetime
from typing import Any

from pydantic import BaseModel


class ResumeUploadResponse(BaseModel):
    id: int
    version: int
    file_name: str
    status: str
    message: str = "Resume uploaded. Parsing in progress..."

    class Config:
        from_attributes = True


class ParsedSkill(BaseModel):
    name: str
    proficiency: int
    category: str


class SectionScore(BaseModel):
    name: str
    score: int
    status: str


class Improvement(BaseModel):
    impact: str
    suggestion: str
    category: str


class ResumeAnalysis(BaseModel):
    id: int
    version: int
    file_name: str
    status: str
    ats_score: float | None = None
    parsed_skills: list[ParsedSkill] | None = None
    parsed_experience: list[dict[str, Any]] | None = None
    parsed_education: list[dict[str, Any]] | None = None
    parsed_summary: str | None = None
    section_scores: list[SectionScore] | None = None
    improvements: list[Improvement] | None = None
    created_at: datetime

    class Config:
        from_attributes = True


class ResumeListItem(BaseModel):
    id: int
    version: int
    file_name: str
    status: str
    ats_score: float | None = None
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True
