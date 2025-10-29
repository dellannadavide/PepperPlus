import asyncio
import logging

import agentspeak
import spade_bdi.bdi
from spade_bdi.bdi import BDIAgent

from control_backend.agents.bdi.behaviours.belief_setter import BeliefSetterBehaviour


class BDICoreAgent(BDIAgent):
    """
    This is the Brain agent that does the belief inference with AgentSpeak.
    This is a continous process that happens automatically in the background.
    This class contains all the actions that can be called from AgentSpeak plans.
    """

    logger = logging.getLogger("BDI Core")

    async def setup(self):
        belief_setter = BeliefSetterBehaviour()
        self.add_behaviour(belief_setter)

    def add_custom_actions(self, actions):
        @actions.add(".reply", 1)
        def _reply(agent, term, intention):
            message = agentspeak.grounded(term.args[0], intention.scope)
            self.logger.info(f"Replying to message: {message}")
            reply = self._send_to_llm(message)
            self.logger.info(f"Received reply: {reply}")

            yield

    def _send_to_llm(self, message) -> str:
        """TODO: implement"""
        return f"This is a reply to {message}"


async def main():
    bdi = BDICoreAgent("test_agent@localhost", "test_agent", "src/control_backend/agents/bdi/rules.asl")
    await bdi.start()
    bdi.bdi.set_belief("test", "one", "two")
    print(bdi.bdi.get_beliefs())

if __name__ == "__main__":
    asyncio.run(main())