from pydantic import BaseModel


class InternalMessage(BaseModel):
    """
    Represents a message to an agent.
    """

    to: str
    sender: str
    body: str
    thread: str | None = None
