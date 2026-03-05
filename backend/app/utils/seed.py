"""
CareerOS — Database Seeder
Seeds the database with sample data matching the frontend's hardcoded values.
Run: python -m app.utils.seed
"""
from __future__ import annotations

import asyncio

from app.core.database import async_session_factory, engine, Base
from app.core.security import hash_password
from app.models import *  # noqa: F403


async def seed():
    # Drop and recreate all tables (dev only — migration in production)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)

    async with async_session_factory() as db:
        # ── Users ───────────────────────────────────────────
        user = User(
            email="arjun@example.com",
            hashed_password=hash_password("password123"),
            full_name="Arjun Mehta",
            location="Mumbai",
            years_of_experience=3,
            bio="Frontend developer passionate about building great user experiences.",
        )
        recruiter = User(
            email="recruiter@technova.com",
            hashed_password=hash_password("password123"),
            full_name="Priya Sharma",
            is_recruiter=True,
            location="Mumbai",
        )
        mentor_user = User(
            email="mentor@example.com",
            hashed_password=hash_password("password123"),
            full_name="Ananya Desai",
            is_mentor=True,
            location="Bengaluru",
            years_of_experience=8,
        )
        admin = User(
            email="admin@careeros.ai",
            hashed_password=hash_password("admin1234"),
            full_name="Admin User",
            is_admin=True,
        )
        db.add_all([user, recruiter, mentor_user, admin])
        await db.flush()

        # ── Jobs ────────────────────────────────────────────
        jobs_data = [
            dict(recruiter_id=recruiter.id, title="Senior Frontend Developer", company="TechNova", description="We are looking for a Senior Frontend Developer to join our team. You will work on cutting-edge React applications, collaborate with designers and backend engineers, and help build products that impact millions.", location="Mumbai", job_type=JobType.FULL_TIME, experience_level=ExperienceLevel.SENIOR, salary_min=1800000, salary_max=2400000, required_skills=["React", "TypeScript", "Next.js"], preferred_skills=["GraphQL", "Testing"], logo_char="T", brand_color="#4f5dd4"),
            dict(recruiter_id=recruiter.id, title="Product Designer", company="InnovaSoft", description="Join InnovaSoft as a Product Designer. Design user-centric interfaces, create design systems, and collaborate cross-functionally.", location="Pune", job_type=JobType.FULL_TIME, experience_level=ExperienceLevel.MID, salary_min=1400000, salary_max=2000000, required_skills=["Figma", "UI/UX", "React"], logo_char="I", brand_color="#10b981"),
            dict(recruiter_id=recruiter.id, title="Full Stack Developer", company="CloudNet Systems", description="Build and scale cloud-native applications. Work with React, Node.js, and PostgreSQL in a distributed team.", location="Remote", job_type=JobType.REMOTE, experience_level=ExperienceLevel.MID, salary_min=2000000, salary_max=2800000, required_skills=["React", "Node.js", "PostgreSQL"], preferred_skills=["Docker", "AWS"], logo_char="C", brand_color="#f5a623"),
            dict(recruiter_id=recruiter.id, title="SDE Intern", company="GlobalLogic", description="Internship opportunity for aspiring software developers. Learn and grow with experienced mentors.", location="Bengaluru", job_type=JobType.INTERNSHIP, experience_level=ExperienceLevel.INTERN, salary_min=480000, salary_max=480000, required_skills=["JavaScript", "Python", "DSA"], logo_char="G", brand_color="#a78bfa"),
            dict(recruiter_id=recruiter.id, title="React Developer", company="Startup Hub", description="Build the next generation of web applications using React and modern tooling.", location="Hyderabad", job_type=JobType.FULL_TIME, experience_level=ExperienceLevel.JUNIOR, salary_min=1200000, salary_max=1600000, required_skills=["React", "Redux", "CSS"], logo_char="S", brand_color="#ef4444"),
            dict(recruiter_id=recruiter.id, title="Backend Engineer", company="DataSoft", description="Design and implement scalable backend services using Python and cloud infrastructure.", location="Delhi NCR", job_type=JobType.HYBRID, experience_level=ExperienceLevel.MID, salary_min=1600000, salary_max=2200000, required_skills=["Node.js", "Python", "AWS"], logo_char="D", brand_color="#0ea5e9"),
            dict(recruiter_id=recruiter.id, title="DevOps Engineer", company="InfraCloud", description="Build and maintain CI/CD pipelines, manage Kubernetes clusters, and automate infrastructure.", location="Remote", job_type=JobType.REMOTE, experience_level=ExperienceLevel.SENIOR, salary_min=2200000, salary_max=3000000, required_skills=["Docker", "Kubernetes", "AWS"], logo_char="I", brand_color="#f97316"),
            dict(recruiter_id=recruiter.id, title="ML Engineer", company="AI Labs", description="Build and deploy machine learning models at scale. Work with TensorFlow, PyTorch, and MLOps tools.", location="Bengaluru", job_type=JobType.FULL_TIME, experience_level=ExperienceLevel.SENIOR, salary_min=2500000, salary_max=3500000, required_skills=["Python", "TensorFlow", "MLOps"], logo_char="A", brand_color="#8b5cf6"),
        ]
        for jd in jobs_data:
            db.add(Job(**jd))
        await db.flush()

        # ── Mentor Profile ──────────────────────────────────
        mentor_profile = MentorProfile(
            user_id=mentor_user.id,
            headline="Senior Engineer & Career Coach — Ex-Google",
            expertise=["System Design", "React", "Career Strategy", "Interview Prep"],
            hourly_rate=2000,
            currency="INR",
            rating=4.9,
            total_sessions=127,
            is_verified=True,
        )
        db.add(mentor_profile)
        await db.flush()

        # ── Analytics (seed for Arjun) ──────────────────────
        analytics = CareerAnalytics(
            user_id=user.id,
            career_score=76,
            percentile=75,
            ats_score=82,
            total_matches=12,
            estimated_salary=1280000,
            market_demand="High",
            demand_location="Mumbai & Remote",
            score_history={"data": [42, 48, 51, 55, 58, 54, 60, 63, 68, 72, 70, 76]},
            streak_days=18,
        )
        db.add(analytics)

        # ── Conversations & Messages ────────────────────────
        from app.models.message import Conversation, Message
        from datetime import timedelta

        now = analytics.computed_at or user.created_at

        # Conversation 1: Arjun ↔ Priya (Recruiter)
        conv1 = Conversation(
            participant_1_id=min(user.id, recruiter.id),
            participant_2_id=max(user.id, recruiter.id),
            last_message_at=now,
        )
        db.add(conv1)
        await db.flush()

        conv1_messages = [
            Message(conversation_id=conv1.id, sender_id=recruiter.id, content="Hi Arjun! We reviewed your profile and would love to discuss the Senior Frontend Developer role at TechNova.", is_read=True, created_at=now - timedelta(hours=5)),
            Message(conversation_id=conv1.id, sender_id=user.id, content="Hi Priya! Thank you for reaching out. I'm very interested in the role. What are the next steps?", is_read=True, created_at=now - timedelta(hours=4, minutes=45)),
            Message(conversation_id=conv1.id, sender_id=recruiter.id, content="Great! We'd like to schedule a technical interview. Would next Tuesday at 2 PM work for you?", is_read=True, created_at=now - timedelta(hours=3)),
            Message(conversation_id=conv1.id, sender_id=user.id, content="Tuesday at 2 PM works perfectly. Should I prepare anything specific?", is_read=True, created_at=now - timedelta(hours=2, minutes=30)),
            Message(conversation_id=conv1.id, sender_id=recruiter.id, content="Focus on React, system design, and data structures. We'll also discuss your past projects. Good luck! 🚀", is_read=False, created_at=now - timedelta(hours=1)),
        ]
        db.add_all(conv1_messages)

        # Conversation 2: Arjun ↔ Ananya (Mentor)
        conv2 = Conversation(
            participant_1_id=min(user.id, mentor_user.id),
            participant_2_id=max(user.id, mentor_user.id),
            last_message_at=now - timedelta(hours=2),
        )
        db.add(conv2)
        await db.flush()

        conv2_messages = [
            Message(conversation_id=conv2.id, sender_id=mentor_user.id, content="Hi Arjun! How is the system design prep going?", is_read=True, created_at=now - timedelta(days=1, hours=3)),
            Message(conversation_id=conv2.id, sender_id=user.id, content="Hi Ananya! Going well. I finished the URL shortener and rate limiter designs. Working on notification systems now.", is_read=True, created_at=now - timedelta(days=1, hours=2, minutes=45)),
            Message(conversation_id=conv2.id, sender_id=mentor_user.id, content="That's excellent progress! The notification system is a great topic — it comes up frequently in L5+ interviews.", is_read=True, created_at=now - timedelta(days=1, hours=2, minutes=30)),
            Message(conversation_id=conv2.id, sender_id=mentor_user.id, content="Great progress on the system design prep! Let me send you some resources for the notification system design.", is_read=True, created_at=now - timedelta(days=1, hours=2)),
            Message(conversation_id=conv2.id, sender_id=user.id, content="That would be amazing, thank you! 🙏", is_read=True, created_at=now - timedelta(days=1, hours=1, minutes=50)),
        ]
        db.add_all(conv2_messages)

        await db.commit()
        print("✅ Database seeded successfully!")
        print(f"   User: arjun@example.com / password123")
        print(f"   Recruiter: recruiter@technova.com / password123")
        print(f"   Mentor: mentor@example.com / password123")
        print(f"   Admin: admin@careeros.ai / admin1234")
        print(f"   Jobs: {len(jobs_data)} jobs created")


if __name__ == "__main__":
    asyncio.run(seed())
