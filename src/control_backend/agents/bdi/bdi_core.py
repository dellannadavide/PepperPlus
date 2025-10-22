import logging

import agentspeak
from spade_bdi.bdi import BDIAgent

from control_backend.agents.bdi.behaviours.belief_setter import BeliefSetter

class BDICoreAgent(BDIAgent):
    """
    This is the Brain agent that does the belief inference with AgentSpeak. 
    This is a continous process that happens automatically in the background.
    This class contains all the actions that can be called from AgentSpeak plans.
    It has the BeliefSetter behaviour.
    """
    logger = logging.getLogger("BDI Core")

    async def setup(self):
        belief_setter = BeliefSetter()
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


