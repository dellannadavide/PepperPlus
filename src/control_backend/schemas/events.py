from pydantic import BaseModel


class ButtonPressedEvent(BaseModel):
    type: str
    context: str
