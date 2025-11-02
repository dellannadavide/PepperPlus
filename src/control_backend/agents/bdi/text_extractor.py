from spade.agent import Agent

from .behaviours.text_belief_extractor import BeliefFromText


class TBeliefExtractorAgent(Agent):
    async def setup(self):
        self.add_behaviour(BeliefFromText())