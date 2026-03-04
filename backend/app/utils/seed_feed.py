"""
CareerOS — Seed Feed Data
Creates sample posts, follows, likes, and comments for the social feed.
"""
from __future__ import annotations

import asyncio
import sys
import os
from datetime import datetime, timezone, timedelta

# Ensure project root is on sys.path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..'))

from sqlalchemy import select
from app.core.database import async_session_factory
from app.models.user import User
from app.models.post import Post, PostLike, Comment, Follow


SAMPLE_POSTS = [
    {
        "role": "user",  # Arjun Mehta (job seeker)
        "content": "🚀 Just finished building a real-time chat feature using WebSockets and React! The trickiest part was handling reconnection gracefully when the network drops. If anyone's interested, I documented my approach in a blog post.\n\n#webdev #react #websockets",
        "category": "project",
    },
    {
        "role": "recruiter",  # Priya Sharma (recruiter)
        "content": "🔥 We're hiring! Looking for Senior Frontend Engineers to join our team at Flipkart.\n\nRequirements:\n• 3+ years React/Next.js\n• Strong TypeScript skills\n• Experience with design systems\n\nCompetitive salary + ESOPs. DM me or apply through the Jobs section!",
        "category": "hiring",
    },
    {
        "role": "mentor",  # Ananya Desai (mentor)
        "content": "💡 Career Advice for Junior Developers:\n\n1. Don't chase frameworks — master fundamentals first\n2. Build projects that solve real problems\n3. Write about what you learn (blogs, documentation)\n4. Contribute to open source — even small fixes count\n5. Find a mentor who's 2-3 years ahead, not 10\n\nThe #1 mistake I see: optimizing for salary before building skills. Play the long game.",
        "category": "advice",
    },
    {
        "role": "user",
        "content": "🏆 Just received my first job offer as a Software Engineer! After 6 months of grinding DSA, building projects, and getting rejected 23 times — it finally happened.\n\nSalary: ₹12 LPA at a Series B startup\n\nTo everyone still applying — keep going. Every rejection teaches you something. The right opportunity will come.",
        "category": "achievement",
    },
    {
        "role": "recruiter",
        "content": "❓ Question for developers: When you're evaluating a job offer, what matters most to you beyond salary?\n\nI've been hearing different things and want to understand what candidates truly prioritize in 2026.\n\nPoll-style: Drop a number in comments\n1. Remote work flexibility\n2. Tech stack / engineering culture\n3. Growth opportunities\n4. Work-life balance\n5. Company mission",
        "category": "question",
    },
    {
        "role": "mentor",
        "content": "📊 Hot take: Most \"Full Stack Developer\" job descriptions are actually looking for a frontend developer who can write API endpoints.\n\nTrue full-stack engineering requires deep knowledge of:\n- Database design & optimization\n- Infrastructure & DevOps\n- Security best practices\n- System design & architecture\n\nDon't undersell yourself. Know your actual strengths and own them.",
        "category": "advice",
    },
    {
        "role": "user",
        "content": "Just completed the AWS Solutions Architect certification! 🎉\n\nStudy plan that worked for me:\n- Week 1-2: Stephane Maarek's course\n- Week 3: Practice exams (aim for 80%+)\n- Week 4: Hands-on labs in free tier\n\nFeel free to DM me if you need study resources!",
        "category": "achievement",
    },
    {
        "role": "recruiter",
        "content": "💼 Excited to announce: We're opening a new engineering hub in Bangalore!\n\nHiring across all levels:\n• Software Engineers (L3-L5)\n• Engineering Managers\n• DevOps Engineers\n• Data Scientists\n\n50+ positions open. Competitive pay, hybrid model, great culture. Check the Jobs page for details!",
        "category": "hiring",
    },
]

SAMPLE_COMMENTS = [
    {"post_idx": 0, "role": "mentor", "content": "Great work! WebSocket reconnection is one of those things that seems simple but has a lot of edge cases. Have you tried exponential backoff?"},
    {"post_idx": 0, "role": "recruiter", "content": "Impressive project! We're looking for engineers with real-time experience. Would you be open to a chat?"},
    {"post_idx": 2, "role": "user", "content": "This is exactly what I needed to hear. I've been chasing the latest framework every month. Time to go back to fundamentals 💪"},
    {"post_idx": 3, "role": "mentor", "content": "Congratulations! 🎉 23 rejections is tough but you made it. This resilience will serve you well throughout your career."},
    {"post_idx": 3, "role": "recruiter", "content": "Amazing! Welcome to the industry. The hardest part is getting that first offer."},
    {"post_idx": 4, "role": "user", "content": "2 — Tech stack and engineering culture. I want to work with modern tools and smart people who care about code quality."},
    {"post_idx": 4, "role": "mentor", "content": "4 for me. After burning out early in my career, work-life balance is non-negotiable. Everything else can be learned on the job."},
    {"post_idx": 6, "role": "recruiter", "content": "AWS certs are highly valued. This is a great investment in your career!"},
]


async def seed_feed():
    async with async_session_factory() as session:
        async with session.begin():
            # Get users by role
            result = await session.execute(select(User))
            users = list(result.scalars().all())

            user_by_role: dict[str, User] = {}
            for u in users:
                role = u.role.value if hasattr(u.role, 'value') else str(u.role)
                if role not in user_by_role:
                    user_by_role[role] = u

            if not user_by_role:
                print("❌ No users found. Run the main seed script first.")
                return

            print(f"Found users: {', '.join(f'{r}={u.full_name}' for r, u in user_by_role.items())}")

            # Check if feed already seeded
            existing = await session.execute(select(Post).limit(1))
            if existing.scalar_one_or_none():
                print("⚠️  Feed already seeded. Skipping.")
                return

            # Create posts
            created_posts = []
            for i, p in enumerate(SAMPLE_POSTS):
                author = user_by_role.get(p["role"])
                if not author:
                    continue
                post = Post(
                    author_id=author.id,
                    content=p["content"],
                    post_type="text",
                    category=p["category"],
                    media=[],
                    created_at=datetime.now(timezone.utc) - timedelta(hours=len(SAMPLE_POSTS) - i),
                )
                session.add(post)
                created_posts.append(post)

            await session.flush()
            print(f"✅ Created {len(created_posts)} posts")

            # Create follows (everyone follows everyone)
            follow_count = 0
            user_list = list(user_by_role.values())
            for u1 in user_list:
                for u2 in user_list:
                    if u1.id != u2.id:
                        session.add(Follow(follower_id=u1.id, following_id=u2.id))
                        follow_count += 1
            await session.flush()
            print(f"✅ Created {follow_count} follows")

            # Create likes (random)
            like_count = 0
            for i, post in enumerate(created_posts):
                # Each post gets likes from 1-3 users
                likers = user_list[:min(len(user_list), (i % 3) + 1)]
                for liker in likers:
                    if liker.id != post.author_id:
                        session.add(PostLike(post_id=post.id, user_id=liker.id))
                        post.like_count += 1
                        like_count += 1
            await session.flush()
            print(f"✅ Created {like_count} likes")

            # Create comments
            comment_count = 0
            for c in SAMPLE_COMMENTS:
                author = user_by_role.get(c["role"])
                if not author or c["post_idx"] >= len(created_posts):
                    continue
                post = created_posts[c["post_idx"]]
                comment = Comment(
                    post_id=post.id,
                    author_id=author.id,
                    content=c["content"],
                )
                session.add(comment)
                post.comment_count += 1
                comment_count += 1
            await session.flush()
            print(f"✅ Created {comment_count} comments")

    print("\n🎉 Feed seeded successfully!")


if __name__ == "__main__":
    asyncio.run(seed_feed())
