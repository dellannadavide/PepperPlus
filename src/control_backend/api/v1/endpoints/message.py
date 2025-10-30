import logging

import zmq
from fastapi import APIRouter, Request
from zmq.asyncio import Context

from control_backend.core.config import settings
from control_backend.schemas.message import Message

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/message", status_code=202)
async def receive_message(message: Message, request: Request):
    logger.info("Received message: %s", message.message)

    topic = b"message"
    body = message.model_dump_json().encode("utf-8")

    pub_socket = Context.instance().socket(zmq.PUB)
    pub_socket.bind(settings.zmq_settings.internal_pub_address)
    await pub_socket.send_multipart([topic, body])

    return {"status": "Message received"}
