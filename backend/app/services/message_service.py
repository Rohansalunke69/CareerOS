"""
CareerOS — Message Service
"""
from __future__ import annotations

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ForbiddenException, NotFoundException
from app.repositories.message_repo import MessageRepository
from app.schemas.message import ConversationPublic, MessagePublic


class MessageService:
    def __init__(self, db: AsyncSession):
        self.repo = MessageRepository(db)

    async def get_conversations(self, user_id: int) -> list[ConversationPublic]:
        convs = await self.repo.get_user_conversations(user_id)
        results = []

        for conv in convs:
            # Determine which participant is the "other" user
            if conv.participant_1_id == user_id:
                other = conv.participant_2
            else:
                other = conv.participant_1

            # Get last message and unread count
            last_msg = await self.repo.get_last_message(conv.id)
            unread = await self.repo.get_unread_count(conv.id, user_id)

            results.append(ConversationPublic(
                id=conv.id,
                other_user_id=other.id,
                other_user_name=other.full_name,
                other_user_role=other.role.value if other.role else None,
                other_user_avatar=None,
                other_user_online=False,
                last_message=last_msg.content if last_msg else None,
                last_message_at=last_msg.created_at if last_msg else conv.created_at,
                unread_count=unread,
            ))

        return results

    async def get_messages(self, conv_id: int, user_id: int) -> list[MessagePublic]:
        conv = await self.repo.get_conversation_by_id(conv_id)
        if not conv:
            raise NotFoundException("Conversation")

        # Permission check
        if user_id not in (conv.participant_1_id, conv.participant_2_id):
            raise ForbiddenException("You are not part of this conversation")

        messages = await self.repo.get_messages(conv_id)
        return [
            MessagePublic(
                id=m.id,
                conversation_id=m.conversation_id,
                sender_id=m.sender_id,
                sender_name=m.sender.full_name if m.sender else None,
                content=m.content,
                is_read=m.is_read,
                created_at=m.created_at,
            )
            for m in messages
        ]

    async def send_message(self, conv_id: int, sender_id: int, content: str) -> MessagePublic:
        conv = await self.repo.get_conversation_by_id(conv_id)
        if not conv:
            raise NotFoundException("Conversation")

        if sender_id not in (conv.participant_1_id, conv.participant_2_id):
            raise ForbiddenException("You are not part of this conversation")

        msg = await self.repo.create_message(conv_id, sender_id, content)
        return MessagePublic(
            id=msg.id,
            conversation_id=msg.conversation_id,
            sender_id=msg.sender_id,
            sender_name=msg.sender.full_name if msg.sender else None,
            content=msg.content,
            is_read=msg.is_read,
            created_at=msg.created_at,
        )

    async def start_conversation(self, user_id: int, other_user_id: int, initial_message: str) -> dict:
        conv, _ = await self.repo.get_or_create_conversation(user_id, other_user_id)
        msg = await self.repo.create_message(conv.id, user_id, initial_message)
        return {"conversation_id": conv.id, "message_id": msg.id}

    async def mark_read(self, conv_id: int, user_id: int) -> dict:
        conv = await self.repo.get_conversation_by_id(conv_id)
        if not conv:
            raise NotFoundException("Conversation")

        if user_id not in (conv.participant_1_id, conv.participant_2_id):
            raise ForbiddenException("You are not part of this conversation")

        count = await self.repo.mark_as_read(conv_id, user_id)
        return {"marked_read": count}
