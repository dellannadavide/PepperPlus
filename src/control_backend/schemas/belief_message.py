from pydantic import BaseModel


class Belief(BaseModel):
    name: str
    arguments: list[str]
    replace: bool = False


class BeliefMessage(BaseModel):
    beliefs: list[Belief]
