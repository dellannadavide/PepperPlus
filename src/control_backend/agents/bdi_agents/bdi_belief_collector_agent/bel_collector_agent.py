from control_backend.agents.base import BaseAgent

from .behaviours.bel_collector_behaviour import BelCollectorBehaviour


class BDIBeliefCollectorAgent(BaseAgent):
    async def setup(self):
        self.logger.info("BDIBeliefCollectorAgent starting (%s)", self.jid)
        # Attach the continuous collector behaviour (listens and forwards to BDI)
        self.add_behaviour(BelCollectorBehaviour())
        self.logger.info("BDIBeliefCollectorAgent ready.")
