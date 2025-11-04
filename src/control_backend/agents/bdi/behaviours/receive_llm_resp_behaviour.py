from spade.behaviour import CyclicBehaviour

from control_backend.core.config import settings


class ReceiveLLMResponseBehaviour(CyclicBehaviour):
    """
    Adds behavior to receive responses from the LLM Agent.
    """

    async def run(self):
        msg = await self.receive()

        sender = msg.sender.node
        match sender:
            case settings.agent_settings.llm_agent_name:
                content = msg.body
                self.agent.logger.info("Received LLM response: %s", content)
                # Here the BDI can pass the message back as a response
            case _:
                self.agent.logger.debug("Discarding message from %s", sender)
                pass
