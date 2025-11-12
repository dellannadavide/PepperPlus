from control_backend.agents.base import BaseAgent

from .behaviours.bdi_text_belief_behaviour import BDITextBeliefBehaviour


class BDITextBeliefAgent(BaseAgent):
    async def setup(self):
        self.add_behaviour(BDITextBeliefBehaviour())
