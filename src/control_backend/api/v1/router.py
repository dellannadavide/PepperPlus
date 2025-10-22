from fastapi.routing import APIRouter

from control_backend.api.v1.endpoints import message, sse, sse_ping

api_router = APIRouter()

api_router.include_router(
    message.router,
    tags=["Messages"]
)

api_router.include_router(
    sse.router,
    tags=["SSE"]
)

api_router.include_router(
    sse_ping.router,
    tags=["SSE_ping"]
)
