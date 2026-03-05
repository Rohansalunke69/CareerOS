"""
CareerOS — Social Feed API Routes
"""
from __future__ import annotations

from fastapi import APIRouter, Depends, Query

from app.core.dependencies import CurrentUser, DbSession
from app.core.exceptions import ForbiddenException, NotFoundException
from app.repositories.post_repo import PostRepository
from app.schemas.post import CreatePostRequest, CreateCommentRequest, PostPublic, CommentPublic

router = APIRouter(prefix="/feed", tags=["Feed"])


def _enrich_post(post, is_liked: bool = False, is_saved: bool = False) -> PostPublic:
    """Convert a Post ORM object to PostPublic with author info."""
    return PostPublic(
        id=post.id,
        author_id=post.author_id,
        author_name=post.author.full_name if post.author else None,
        author_role=post.author.active_roles if post.author else [],
        content=post.content,
        post_type=post.post_type,
        category=post.category,
        media=post.media,
        like_count=post.like_count,
        comment_count=post.comment_count,
        share_count=post.share_count,
        save_count=post.save_count,
        is_liked=is_liked,
        is_saved=is_saved,
        created_at=post.created_at,
    )


def _enrich_comment(comment) -> CommentPublic:
    return CommentPublic(
        id=comment.id,
        post_id=comment.post_id,
        author_id=comment.author_id,
        author_name=comment.author.full_name if comment.author else None,
        author_role=comment.author.active_roles if comment.author else [],
        parent_id=comment.parent_id,
        content=comment.content,
        like_count=comment.like_count,
        created_at=comment.created_at,
    )


@router.get("", response_model=list[PostPublic])
async def get_feed(
    db: DbSession,
    current_user: CurrentUser,
    limit: int = Query(default=20, le=50),
    offset: int = Query(default=0, ge=0),
):
    """Get the social feed — newest first."""
    repo = PostRepository(db)
    posts = await repo.get_feed_posts(limit=limit, offset=offset)
    if not posts:
        return []

    post_ids = [p.id for p in posts]
    liked_ids = await repo.get_liked_post_ids(current_user.id, post_ids)
    saved_ids = await repo.get_saved_post_ids(current_user.id, post_ids)

    return [_enrich_post(p, is_liked=p.id in liked_ids, is_saved=p.id in saved_ids) for p in posts]


@router.post("/posts", response_model=PostPublic, status_code=201)
async def create_post(data: CreatePostRequest, db: DbSession, current_user: CurrentUser):
    """Create a new post."""
    repo = PostRepository(db)
    post = await repo.create_post(
        author_id=current_user.id,
        content=data.content,
        post_type=data.post_type,
        category=data.category,
        media=data.media,
    )
    return _enrich_post(post)


@router.delete("/posts/{post_id}", status_code=204)
async def delete_post(post_id: int, db: DbSession, current_user: CurrentUser):
    """Delete own post."""
    repo = PostRepository(db)
    post = await repo.get_post_by_id(post_id)
    if not post:
        raise NotFoundException("Post")
    if post.author_id != current_user.id:
        raise ForbiddenException("You can only delete your own posts")
    await repo.delete_post(post_id)
    return None


@router.post("/posts/{post_id}/like")
async def toggle_like(post_id: int, db: DbSession, current_user: CurrentUser):
    """Like or unlike a post."""
    repo = PostRepository(db)
    post = await repo.get_post_by_id(post_id)
    if not post:
        raise NotFoundException("Post")
    liked = await repo.like_post(post_id, current_user.id)
    return {"liked": liked, "like_count": post.like_count}


@router.post("/posts/{post_id}/save")
async def toggle_save(post_id: int, db: DbSession, current_user: CurrentUser):
    """Save or unsave a post."""
    repo = PostRepository(db)
    post = await repo.get_post_by_id(post_id)
    if not post:
        raise NotFoundException("Post")
    saved = await repo.save_post(post_id, current_user.id)
    return {"saved": saved, "save_count": post.save_count}


@router.get("/posts/{post_id}/comments", response_model=list[CommentPublic])
async def get_comments(post_id: int, db: DbSession, current_user: CurrentUser):
    """Get comments for a post."""
    repo = PostRepository(db)
    comments = await repo.get_comments(post_id)
    return [_enrich_comment(c) for c in comments]


@router.post("/posts/{post_id}/comments", response_model=CommentPublic, status_code=201)
async def add_comment(post_id: int, data: CreateCommentRequest, db: DbSession, current_user: CurrentUser):
    """Add a comment to a post."""
    repo = PostRepository(db)
    post = await repo.get_post_by_id(post_id)
    if not post:
        raise NotFoundException("Post")
    comment = await repo.create_comment(
        post_id=post_id,
        author_id=current_user.id,
        content=data.content,
        parent_id=data.parent_id,
    )
    return _enrich_comment(comment)


@router.post("/follow/{user_id}")
async def toggle_follow(user_id: int, db: DbSession, current_user: CurrentUser):
    """Follow or unfollow a user."""
    if user_id == current_user.id:
        raise ForbiddenException("Cannot follow yourself")
    repo = PostRepository(db)
    following = await repo.toggle_follow(current_user.id, user_id)
    return {"following": following}


@router.get("/user/{user_id}", response_model=list[PostPublic])
async def get_user_posts(
    user_id: int,
    db: DbSession,
    current_user: CurrentUser,
    limit: int = Query(default=20, le=50),
    offset: int = Query(default=0, ge=0),
):
    """Get posts by a specific user."""
    repo = PostRepository(db)
    posts = await repo.get_user_posts(user_id, limit=limit, offset=offset)
    if not posts:
        return []

    post_ids = [p.id for p in posts]
    liked_ids = await repo.get_liked_post_ids(current_user.id, post_ids)
    saved_ids = await repo.get_saved_post_ids(current_user.id, post_ids)

    return [_enrich_post(p, is_liked=p.id in liked_ids, is_saved=p.id in saved_ids) for p in posts]
