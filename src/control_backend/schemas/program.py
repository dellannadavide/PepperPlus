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


class TriggerKeyword(BaseModel):
    id: str
    keyword: str


class KeywordTrigger(BaseModel):
    id: str
    label: str
    type: str
    keywords: list[TriggerKeyword]


class Phase(BaseModel):
    id: str
    label: str
    norms: list[Norm]
    goals: list[Goal]
    triggers: list[KeywordTrigger]


class Program(BaseModel):
    phases: list[Phase]
