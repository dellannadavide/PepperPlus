from control_backend.agents.base import BaseAgent

from .behaviours.continuous_collect import ContinuousBeliefCollector


class BeliefCollectorAgent(BaseAgent):
    async def setup(self):
        self.logger.info("BeliefCollectorAgent starting (%s)", self.jid)
        # Attach the continuous collector behaviour (listens and forwards to BDI)
        self.add_behaviour(ContinuousBeliefCollector())
        self.logger.info("BeliefCollectorAgent ready.")
