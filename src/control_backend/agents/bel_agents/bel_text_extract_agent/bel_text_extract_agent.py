from control_backend.agents.base import BaseAgent

from .behaviours.text_belief_extractor import BeliefFromText


class BelTextExtractAgent(BaseAgent):
    async def setup(self):
        self.add_behaviour(BeliefFromText())
