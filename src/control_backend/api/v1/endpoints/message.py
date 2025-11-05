import logging

from fastapi import APIRouter, Request

from control_backend.schemas.message import Message

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/message", status_code=202)
async def receive_message(message: Message, request: Request):
    logger.info("Received message: %s", message.message)

    topic = b"message"
    body = message.model_dump_json().encode("utf-8")

    pub_socket = request.app.state.endpoints_pub_socket
    await pub_socket.send_multipart([topic, body])

    return {"status": "Message received"}
