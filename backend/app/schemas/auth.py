"""
CareerOS — Auth Schemas (Unified Role System)
"""
from __future__ import annotations

from pydantic import BaseModel, EmailStr, Field


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    full_name: str = Field(..., min_length=2, max_length=150)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserPublic


class RefreshRequest(BaseModel):
    refresh_token: str


class UserPublic(BaseModel):
    id: int
    email: str
    full_name: str
    is_recruiter: bool = False
    is_mentor: bool = False
    is_admin: bool = False
    avatar_url: str | None = None
    location: str | None = None
    bio: str | None = None
    headline: str | None = None
    skills: list | None = None
    experience: list | None = None
    education: list | None = None
    social_links: dict | None = None
    years_of_experience: int = 0
    is_active: bool = True

    class Config:
        from_attributes = True


class UserUpdate(BaseModel):
    full_name: str | None = None
    phone: str | None = None
    location: str | None = None
    bio: str | None = None
    headline: str | None = None
    skills: list | None = None
    experience: list | None = None
    education: list | None = None
    social_links: dict | None = None
    years_of_experience: int | None = None
    avatar_url: str | None = None


# Fix forward reference
TokenResponse.model_rebuild()
