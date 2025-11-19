from control_backend.agents.base import BaseAgent

from .behaviours.text_belief_extractor_behaviour import TextBeliefExtractorBehaviour


class TextBeliefExtractorAgent(BaseAgent):
    async def setup(self):
        self.add_behaviour(TextBeliefExtractorBehaviour())
