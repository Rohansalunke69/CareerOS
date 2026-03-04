"""
CareerOS — Messages API Routes
"""
from __future__ import annotations

from fastapi import APIRouter

from app.core.dependencies import CurrentUser, DbSession
from app.schemas.message import SendMessageRequest, StartConversationRequest
from app.services.message_service import MessageService

router = APIRouter(prefix="/messages", tags=["Messages"])


@router.get("/conversations")
async def list_conversations(db: DbSession, current_user: CurrentUser):
    service = MessageService(db)
    return await service.get_conversations(current_user.id)


@router.post("/conversations")
async def start_conversation(data: StartConversationRequest, db: DbSession, current_user: CurrentUser):
    service = MessageService(db)
    return await service.start_conversation(current_user.id, data.participant_id, data.message)


@router.get("/conversations/{conv_id}")
async def get_messages(conv_id: int, db: DbSession, current_user: CurrentUser):
    service = MessageService(db)
    return await service.get_messages(conv_id, current_user.id)


@router.post("/conversations/{conv_id}")
async def send_message(conv_id: int, data: SendMessageRequest, db: DbSession, current_user: CurrentUser):
    service = MessageService(db)
    return await service.send_message(conv_id, current_user.id, data.content)


@router.patch("/conversations/{conv_id}/read")
async def mark_read(conv_id: int, db: DbSession, current_user: CurrentUser):
    service = MessageService(db)
    return await service.mark_read(conv_id, current_user.id)
