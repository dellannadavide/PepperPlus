from pydantic import BaseModel


class Norm(BaseModel):
    id: str
    label: str
    norm: str


class Goal(BaseModel):
    id: str
    label: str
    description: str
    achieved: bool


class KeywordTrigger(BaseModel):
    id: str
    keyword: str


class Trigger(BaseModel):
    id: str
    label: str
    type: str
    keywords: list[KeywordTrigger]


class Phase(BaseModel):
    id: str
    label: str
    norms: list[Norm]
    goals: list[Goal]
    triggers: list[Trigger]


class Program(BaseModel):
    phases: list[Phase]
