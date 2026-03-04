"""
CareerOS — Message Repository
"""
from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import select, desc, or_, and_, func, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.message import Conversation, Message


class MessageRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_or_create_conversation(self, user_1_id: int, user_2_id: int) -> tuple[Conversation, bool]:
        """Get existing conversation or create a new one. Returns (conversation, was_created)."""
        # Always store with smaller ID first for unique constraint
        p1, p2 = min(user_1_id, user_2_id), max(user_1_id, user_2_id)

        result = await self.db.execute(
            select(Conversation).where(
                Conversation.participant_1_id == p1,
                Conversation.participant_2_id == p2,
            )
        )
        conv = result.scalar_one_or_none()

        if conv:
            return conv, False

        conv = Conversation(participant_1_id=p1, participant_2_id=p2)
        self.db.add(conv)
        await self.db.flush()
        await self.db.refresh(conv)
        return conv, True

    async def get_conversation_by_id(self, conv_id: int) -> Conversation | None:
        result = await self.db.execute(select(Conversation).where(Conversation.id == conv_id))
        return result.scalar_one_or_none()

    async def get_user_conversations(self, user_id: int) -> list[Conversation]:
        result = await self.db.execute(
            select(Conversation)
            .where(
                or_(
                    Conversation.participant_1_id == user_id,
                    Conversation.participant_2_id == user_id,
                )
            )
            .order_by(desc(Conversation.last_message_at))
        )
        return list(result.scalars().all())

    async def get_messages(self, conv_id: int, limit: int = 50) -> list[Message]:
        result = await self.db.execute(
            select(Message)
            .where(Message.conversation_id == conv_id)
            .order_by(Message.created_at)
            .limit(limit)
        )
        return list(result.scalars().all())

    async def create_message(self, conversation_id: int, sender_id: int, content: str) -> Message:
        now = datetime.now(timezone.utc)

        msg = Message(
            conversation_id=conversation_id,
            sender_id=sender_id,
            content=content,
        )
        self.db.add(msg)

        # Update conversation last_message_at
        conv = await self.get_conversation_by_id(conversation_id)
        if conv:
            conv.last_message_at = now

        await self.db.flush()
        await self.db.refresh(msg)
        return msg

    async def mark_as_read(self, conv_id: int, reader_id: int) -> int:
        """Mark all messages in a conversation as read (except those sent by reader). Returns count updated."""
        result = await self.db.execute(
            update(Message)
            .where(
                Message.conversation_id == conv_id,
                Message.sender_id != reader_id,
                Message.is_read == False,
            )
            .values(is_read=True)
        )
        await self.db.flush()
        return result.rowcount

    async def get_unread_count(self, conv_id: int, user_id: int) -> int:
        """Count unread messages in a conversation for a user."""
        result = await self.db.execute(
            select(func.count(Message.id)).where(
                Message.conversation_id == conv_id,
                Message.sender_id != user_id,
                Message.is_read == False,
            )
        )
        return result.scalar() or 0

    async def get_last_message(self, conv_id: int) -> Message | None:
        result = await self.db.execute(
            select(Message)
            .where(Message.conversation_id == conv_id)
            .order_by(desc(Message.created_at))
            .limit(1)
        )
        return result.scalar_one_or_none()
