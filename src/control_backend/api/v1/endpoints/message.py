from fastapi import APIRouter, Request
import logging

from control_backend.schemas.message import Message

logger = logging.getLogger(__name__)

router = APIRouter()

# TODO: implement
@router.post("/message")
async def receive_message(message: Message, request: Request):
    logger.info("Received message: %s", message.message)
