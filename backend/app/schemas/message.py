"""
CareerOS — Message Schemas
"""
from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel


class SendMessageRequest(BaseModel):
    content: str


class StartConversationRequest(BaseModel):
    participant_id: int
    message: str


class MessagePublic(BaseModel):
    id: int
    conversation_id: int
    sender_id: int
    sender_name: str | None = None
    content: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True


class ConversationPublic(BaseModel):
    id: int
    other_user_id: int
    other_user_name: str
    other_user_role: str | None = None
    other_user_avatar: str | None = None
    other_user_online: bool = False
    last_message: str | None = None
    last_message_at: datetime | None = None
    unread_count: int = 0
