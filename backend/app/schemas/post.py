"""
CareerOS — Social Feed Schemas
"""
from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, Field


class CreatePostRequest(BaseModel):
    content: str = Field(..., min_length=1, max_length=5000)
    post_type: str = Field(default="text")  # text, image, video, link
    category: str = Field(default="general")  # hiring, project, advice, achievement, question, general
    media: list[dict] | None = None  # [{type, url, thumbnail}]


class CreateCommentRequest(BaseModel):
    content: str = Field(..., min_length=1, max_length=2000)
    parent_id: int | None = None


class PostAuthor(BaseModel):
    id: int
    full_name: str
    roles: list = []

    class Config:
        from_attributes = True


class CommentPublic(BaseModel):
    id: int
    post_id: int
    author_id: int
    author_name: str | None = None
    author_role: list | None = []
    parent_id: int | None = None
    content: str
    like_count: int = 0
    created_at: datetime

    class Config:
        from_attributes = True


class PostPublic(BaseModel):
    id: int
    author_id: int
    author_name: str | None = None
    author_role: list | None = []
    content: str
    post_type: str = "text"
    category: str = "general"
    media: list[dict] | None = None
    like_count: int = 0
    comment_count: int = 0
    share_count: int = 0
    save_count: int = 0
    is_liked: bool = False
    is_saved: bool = False
    created_at: datetime

    class Config:
        from_attributes = True
