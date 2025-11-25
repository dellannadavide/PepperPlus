from pydantic import BaseModel


class LLMPromptMessage(BaseModel):
    text: str
    norms: list[str]
    goals: list[str]
