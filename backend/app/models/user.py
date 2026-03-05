"""
CareerOS — User Model (Unified Role System)
Users can activate multiple roles: recruiter, mentor, admin — all within the same account.
"""
from __future__ import annotations

import enum
from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, Enum, Integer, String, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


# Keep enum for backward compatibility during migration; will be removed later
class UserRole(str, enum.Enum):
    USER = "user"
    RECRUITER = "recruiter"
    MENTOR = "mentor"
    ADMIN = "admin"


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    full_name: Mapped[str] = mapped_column(String(150), nullable=False)

    # ── Unified Role Flags ──────────────────────────────
    # Every user is a base user. They can activate additional roles.
    is_recruiter: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_mentor: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_admin: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    # ── Profile Fields ──────────────────────────────────
    avatar_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    phone: Mapped[str | None] = mapped_column(String(20), nullable=True)
    location: Mapped[str | None] = mapped_column(String(150), nullable=True)
    bio: Mapped[str | None] = mapped_column(Text, nullable=True)
    headline: Mapped[str | None] = mapped_column(String(250), nullable=True)
    skills: Mapped[dict | None] = mapped_column(JSONB, default=list, nullable=True)
    experience: Mapped[dict | None] = mapped_column(JSONB, default=list, nullable=True)
    education: Mapped[dict | None] = mapped_column(JSONB, default=list, nullable=True)
    social_links: Mapped[dict | None] = mapped_column(JSONB, nullable=True)  # {linkedin, github, twitter, website}
    years_of_experience: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Relationships
    resumes = relationship("Resume", back_populates="user", lazy="selectin")
    applications = relationship("Application", back_populates="user", lazy="selectin")
    mentor_profile = relationship("MentorProfile", back_populates="user", uselist=False, lazy="selectin")

    @property
    def active_roles(self) -> list[str]:
        """Return list of active roles for this user."""
        roles = ["user"]
        if self.is_recruiter:
            roles.append("recruiter")
        if self.is_mentor:
            roles.append("mentor")
        if self.is_admin:
            roles.append("admin")
        return roles

    def __repr__(self) -> str:
        return f"<User id={self.id} email={self.email} roles={self.active_roles}>"
