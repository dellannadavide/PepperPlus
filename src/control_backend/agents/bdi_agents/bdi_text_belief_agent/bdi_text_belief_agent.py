from control_backend.agents.base import BaseAgent

from .behaviours.text_belief_extractor import BeliefFromText


class BDITextBeliefAgent(BaseAgent):
    async def setup(self):
        self.add_behaviour(BeliefFromText())
