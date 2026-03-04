"""
CareerOS — Post/Feed Repository
"""
from __future__ import annotations

from sqlalchemy import select, desc, delete, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.post import Post, PostLike, Comment, PostSave, Follow


class PostRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    # ── Posts ──────────────────────────────────────────────

    async def create_post(self, author_id: int, content: str, post_type: str = "text",
                          category: str = "general", media: list | None = None) -> Post:
        post = Post(author_id=author_id, content=content, post_type=post_type,
                    category=category, media=media or [])
        self.db.add(post)
        await self.db.flush()
        await self.db.refresh(post, ["author"])
        return post

    async def get_post_by_id(self, post_id: int) -> Post | None:
        result = await self.db.execute(select(Post).where(Post.id == post_id))
        return result.scalar_one_or_none()

    async def delete_post(self, post_id: int) -> None:
        await self.db.execute(delete(Post).where(Post.id == post_id))

    async def get_feed_posts(self, limit: int = 20, offset: int = 0) -> list[Post]:
        """Public feed — all posts, newest first."""
        result = await self.db.execute(
            select(Post).order_by(desc(Post.created_at)).limit(limit).offset(offset)
        )
        return list(result.scalars().all())

    async def get_user_posts(self, user_id: int, limit: int = 20, offset: int = 0) -> list[Post]:
        result = await self.db.execute(
            select(Post).where(Post.author_id == user_id)
            .order_by(desc(Post.created_at)).limit(limit).offset(offset)
        )
        return list(result.scalars().all())

    async def count_posts(self) -> int:
        result = await self.db.execute(select(func.count(Post.id)))
        return result.scalar() or 0

    # ── Likes ─────────────────────────────────────────────

    async def is_liked(self, post_id: int, user_id: int) -> bool:
        result = await self.db.execute(
            select(PostLike.id).where(PostLike.post_id == post_id, PostLike.user_id == user_id)
        )
        return result.scalar_one_or_none() is not None

    async def like_post(self, post_id: int, user_id: int) -> bool:
        """Toggle like. Returns True if liked, False if unliked."""
        existing = await self.db.execute(
            select(PostLike).where(PostLike.post_id == post_id, PostLike.user_id == user_id)
        )
        like = existing.scalar_one_or_none()
        if like:
            await self.db.delete(like)
            await self.db.execute(
                select(Post).where(Post.id == post_id)  # just for reference
            )
            post = await self.get_post_by_id(post_id)
            if post:
                post.like_count = max(0, post.like_count - 1)
            return False
        else:
            self.db.add(PostLike(post_id=post_id, user_id=user_id))
            post = await self.get_post_by_id(post_id)
            if post:
                post.like_count += 1
            return True

    # ── Saves ─────────────────────────────────────────────

    async def is_saved(self, post_id: int, user_id: int) -> bool:
        result = await self.db.execute(
            select(PostSave.id).where(PostSave.post_id == post_id, PostSave.user_id == user_id)
        )
        return result.scalar_one_or_none() is not None

    async def save_post(self, post_id: int, user_id: int) -> bool:
        """Toggle save. Returns True if saved, False if unsaved."""
        existing = await self.db.execute(
            select(PostSave).where(PostSave.post_id == post_id, PostSave.user_id == user_id)
        )
        save = existing.scalar_one_or_none()
        if save:
            await self.db.delete(save)
            post = await self.get_post_by_id(post_id)
            if post:
                post.save_count = max(0, post.save_count - 1)
            return False
        else:
            self.db.add(PostSave(post_id=post_id, user_id=user_id))
            post = await self.get_post_by_id(post_id)
            if post:
                post.save_count += 1
            return True

    # ── Comments ──────────────────────────────────────────

    async def create_comment(self, post_id: int, author_id: int, content: str,
                             parent_id: int | None = None) -> Comment:
        comment = Comment(post_id=post_id, author_id=author_id, content=content, parent_id=parent_id)
        self.db.add(comment)
        # Increment post comment count
        post = await self.get_post_by_id(post_id)
        if post:
            post.comment_count += 1
        await self.db.flush()
        await self.db.refresh(comment, ["author"])
        return comment

    async def get_comments(self, post_id: int, limit: int = 50) -> list[Comment]:
        result = await self.db.execute(
            select(Comment).where(Comment.post_id == post_id)
            .order_by(Comment.created_at).limit(limit)
        )
        return list(result.scalars().all())

    # ── Follows ───────────────────────────────────────────

    async def is_following(self, follower_id: int, following_id: int) -> bool:
        result = await self.db.execute(
            select(Follow.id).where(Follow.follower_id == follower_id, Follow.following_id == following_id)
        )
        return result.scalar_one_or_none() is not None

    async def toggle_follow(self, follower_id: int, following_id: int) -> bool:
        """Toggle follow. Returns True if now following, False if unfollowed."""
        existing = await self.db.execute(
            select(Follow).where(Follow.follower_id == follower_id, Follow.following_id == following_id)
        )
        follow = existing.scalar_one_or_none()
        if follow:
            await self.db.delete(follow)
            return False
        else:
            self.db.add(Follow(follower_id=follower_id, following_id=following_id))
            return True

    async def get_follower_count(self, user_id: int) -> int:
        result = await self.db.execute(
            select(func.count(Follow.id)).where(Follow.following_id == user_id)
        )
        return result.scalar() or 0

    async def get_following_count(self, user_id: int) -> int:
        result = await self.db.execute(
            select(func.count(Follow.id)).where(Follow.follower_id == user_id)
        )
        return result.scalar() or 0

    # ── Bulk checks (for enriching feed) ──────────────────

    async def get_liked_post_ids(self, user_id: int, post_ids: list[int]) -> set[int]:
        if not post_ids:
            return set()
        result = await self.db.execute(
            select(PostLike.post_id).where(PostLike.user_id == user_id, PostLike.post_id.in_(post_ids))
        )
        return set(result.scalars().all())

    async def get_saved_post_ids(self, user_id: int, post_ids: list[int]) -> set[int]:
        if not post_ids:
            return set()
        result = await self.db.execute(
            select(PostSave.post_id).where(PostSave.user_id == user_id, PostSave.post_id.in_(post_ids))
        )
        return set(result.scalars().all())
