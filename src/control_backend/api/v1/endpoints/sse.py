from fastapi import APIRouter, Request

router = APIRouter()


# TODO: implement
@router.get("/sse")
async def sse(request: Request):
    """
    Placeholder for future Server-Sent Events endpoint.
    """
    pass
