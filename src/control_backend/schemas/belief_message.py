from pydantic import BaseModel


class BeliefMessage(BaseModel):
    beliefs: dict[str, list[str]]
