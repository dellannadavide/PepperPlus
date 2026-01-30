"""
This program has been developed by students from the bachelor Computer Science at Utrecht
University within the Software Project course.
© Copyright Utrecht University (Department of Information and Computing Sciences)
"""

from pydantic import BaseModel


class Message(BaseModel):
    """
    A simple generic message wrapper, typically used for simple API responses.
    """

    message: str
