"""
CareerOS — Models Package
Import all models here so Alembic and SQLAlchemy can discover them.
"""
from app.models.user import User, UserRole
from app.models.resume import Resume, ResumeStatus
from app.models.job import Job, JobType, ExperienceLevel
from app.models.application import Application, ApplicationStatus, ApplicationEvent
from app.models.match import MatchHistory
from app.models.mentor import MentorProfile, AvailabilitySlot, Booking, BookingStatus
from app.models.analytics import CareerAnalytics
from app.models.message import Conversation, Message
from app.models.post import Post, PostLike, Comment, PostSave, Follow
from app.models.interview import Interview, InterviewStatus
from app.models.notification import Notification

__all__ = [
    "User", "UserRole",
    "Resume", "ResumeStatus",
    "Job", "JobType", "ExperienceLevel",
    "Application", "ApplicationStatus", "ApplicationEvent",
    "MatchHistory",
    "MentorProfile", "AvailabilitySlot", "Booking", "BookingStatus",
    "CareerAnalytics",
    "Conversation", "Message",
    "Post", "PostLike", "Comment", "PostSave", "Follow",
    "Interview", "InterviewStatus",
    "Notification",
]
