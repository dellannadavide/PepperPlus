from pydantic import BaseModel


class Norm(BaseModel):
    id: str
    name: str
    value: str


class Goal(BaseModel):
    id: str
    name: str
    description: str
    achieved: bool


class Trigger(BaseModel):
    id: str
    label: str
    type: str
    value: list[str]


class PhaseData(BaseModel):
    norms: list[Norm]
    goals: list[Goal]
    triggers: list[Trigger]


class Phase(BaseModel):
    id: str
    name: str
    nextPhaseId: str
    phaseData: PhaseData


class Program(BaseModel):
    phases: list[Phase]
