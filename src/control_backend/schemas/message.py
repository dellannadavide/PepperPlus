from pydantic import BaseModel


class Message(BaseModel):
    """
    A simple generic message wrapper, typically used for simple API responses.
    """

    message: str
