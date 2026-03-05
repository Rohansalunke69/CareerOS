"""
CareerOS — Profile API Routes
Public profile viewing + user profile data
"""
from __future__ import annotations

from fastapi import APIRouter

from app.core.dependencies import CurrentUser, DbSession
from app.core.exceptions import NotFoundException
from app.repositories.user_repo import UserRepository
from app.repositories.post_repo import PostRepository

router = APIRouter(prefix="/profile", tags=["Profile"])


@router.get("/{user_id}")
async def get_profile(user_id: int, db: DbSession, current_user: CurrentUser):
    """Get any user's public profile with their posts and follow status."""
    user_repo = UserRepository(db)
    user = await user_repo.get_by_id(user_id)
    if not user:
        raise NotFoundException("User")

    post_repo = PostRepository(db)
    posts = await post_repo.get_user_posts(user_id, limit=10)
    follower_count = await post_repo.get_follower_count(user_id)
    following_count = await post_repo.get_following_count(user_id)
    is_following = await post_repo.is_following(current_user.id, user_id) if current_user.id != user_id else False

    # Enrich posts with like/save status
    post_ids = [p.id for p in posts]
    liked_ids = await post_repo.get_liked_post_ids(current_user.id, post_ids)
    saved_ids = await post_repo.get_saved_post_ids(current_user.id, post_ids)

    return {
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "roles": user.active_roles,
            "is_recruiter": user.is_recruiter,
            "is_mentor": user.is_mentor,
            "avatar_url": user.avatar_url,
            "headline": user.headline,
            "bio": user.bio,
            "location": user.location,
            "skills": user.skills or [],
            "experience": user.experience or [],
            "education": user.education or [],
            "social_links": user.social_links,
            "years_of_experience": user.years_of_experience,
        },
        "stats": {
            "followers": follower_count,
            "following": following_count,
            "posts": len(posts),
        },
        "is_following": is_following,
        "posts": [
            {
                "id": p.id,
                "author_id": p.author_id,
                "author_name": p.author.full_name if p.author else None,
                "author_roles": p.author.active_roles if p.author else [],
                "content": p.content,
                "post_type": p.post_type,
                "category": p.category,
                "media": p.media,
                "like_count": p.like_count,
                "comment_count": p.comment_count,
                "share_count": p.share_count,
                "save_count": p.save_count,
                "is_liked": p.id in liked_ids,
                "is_saved": p.id in saved_ids,
                "created_at": p.created_at.isoformat(),
            }
            for p in posts
        ],
    }
