"""
CareerOS — Seed messaging data only (incremental)
Run: python -m app.utils.seed_messages
"""
from __future__ import annotations

import asyncio
from datetime import datetime, timedelta, timezone

from sqlalchemy import select

from app.core.database import async_session_factory, engine, Base
from app.models import *  # noqa: F403
from app.models.message import Conversation, Message
from app.models.user import User


async def seed_messages():
    # Create any missing tables (conversations, messages)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with async_session_factory() as db:
        # Check if conversations already exist
        existing = await db.execute(select(Conversation).limit(1))
        if existing.scalar_one_or_none():
            print("⚠️  Conversations already exist. Skipping.")
            return

        # Fetch existing users
        arjun_result = await db.execute(select(User).where(User.email == "arjun@example.com"))
        arjun = arjun_result.scalar_one_or_none()

        recruiter_result = await db.execute(select(User).where(User.email == "recruiter@technova.com"))
        recruiter = recruiter_result.scalar_one_or_none()

        mentor_result = await db.execute(select(User).where(User.email == "mentor@example.com"))
        mentor = mentor_result.scalar_one_or_none()

        if not arjun or not recruiter or not mentor:
            print("❌ Required users not found. Run the main seed first.")
            return

        now = datetime.now(timezone.utc)

        # Conversation 1: Arjun ↔ Priya (Recruiter)
        conv1 = Conversation(
            participant_1_id=min(arjun.id, recruiter.id),
            participant_2_id=max(arjun.id, recruiter.id),
            last_message_at=now,
        )
        db.add(conv1)
        await db.flush()

        conv1_msgs = [
            Message(conversation_id=conv1.id, sender_id=recruiter.id, content="Hi Arjun! We reviewed your profile and would love to discuss the Senior Frontend Developer role at TechNova.", is_read=True, created_at=now - timedelta(hours=5)),
            Message(conversation_id=conv1.id, sender_id=arjun.id, content="Hi Priya! Thank you for reaching out. I'm very interested in the role. What are the next steps?", is_read=True, created_at=now - timedelta(hours=4, minutes=45)),
            Message(conversation_id=conv1.id, sender_id=recruiter.id, content="Great! We'd like to schedule a technical interview. Would next Tuesday at 2 PM work for you?", is_read=True, created_at=now - timedelta(hours=3)),
            Message(conversation_id=conv1.id, sender_id=arjun.id, content="Tuesday at 2 PM works perfectly. Should I prepare anything specific?", is_read=True, created_at=now - timedelta(hours=2, minutes=30)),
            Message(conversation_id=conv1.id, sender_id=recruiter.id, content="Focus on React, system design, and data structures. We'll also discuss your past projects. Good luck! 🚀", is_read=False, created_at=now - timedelta(hours=1)),
        ]
        db.add_all(conv1_msgs)

        # Conversation 2: Arjun ↔ Ananya (Mentor)
        conv2 = Conversation(
            participant_1_id=min(arjun.id, mentor.id),
            participant_2_id=max(arjun.id, mentor.id),
            last_message_at=now - timedelta(hours=2),
        )
        db.add(conv2)
        await db.flush()

        conv2_msgs = [
            Message(conversation_id=conv2.id, sender_id=mentor.id, content="Hi Arjun! How is the system design prep going?", is_read=True, created_at=now - timedelta(days=1, hours=3)),
            Message(conversation_id=conv2.id, sender_id=arjun.id, content="Hi Ananya! Going well. I finished the URL shortener and rate limiter designs. Working on notification systems now.", is_read=True, created_at=now - timedelta(days=1, hours=2, minutes=45)),
            Message(conversation_id=conv2.id, sender_id=mentor.id, content="That's excellent progress! The notification system is a great topic — it comes up frequently in L5+ interviews.", is_read=True, created_at=now - timedelta(days=1, hours=2, minutes=30)),
            Message(conversation_id=conv2.id, sender_id=mentor.id, content="Great progress on the system design prep! Let me send you some resources for the notification system design.", is_read=True, created_at=now - timedelta(days=1, hours=2)),
            Message(conversation_id=conv2.id, sender_id=arjun.id, content="That would be amazing, thank you! 🙏", is_read=True, created_at=now - timedelta(days=1, hours=1, minutes=50)),
        ]
        db.add_all(conv2_msgs)

        await db.commit()
        print("✅ Messaging data seeded!")
        print("   Conversation 1: Arjun ↔ Priya (5 messages)")
        print("   Conversation 2: Arjun ↔ Ananya (5 messages)")


if __name__ == "__main__":
    asyncio.run(seed_messages())
