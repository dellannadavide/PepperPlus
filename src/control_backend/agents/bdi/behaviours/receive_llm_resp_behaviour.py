import logging

from spade.behaviour import CyclicBehaviour
from spade.message import Message

from control_backend.core.config import settings
from control_backend.schemas.ri_message import SpeechCommand


class ReceiveLLMResponseBehaviour(CyclicBehaviour):
    """
    Adds behavior to receive responses from the LLM Agent.
    """

    logger = logging.getLogger("BDI/LLM Receiver")

    async def run(self):
        t = settings.llm_settings.llm_response_rcv_timeout
        msg = await self.receive(timeout=t)
        if not msg:
            return

        sender = msg.sender.node
        match sender:
            case settings.agent_settings.llm_agent_name:
                content = msg.body
                self.logger.info("Received LLM response: %s", content)

                speech_command = SpeechCommand(data=content)

                message = Message(
                    to=settings.agent_settings.ri_command_agent_name
                    + "@"
                    + settings.agent_settings.host,
                    sender=self.agent.jid,
                    body=speech_command.model_dump_json(),
                )

                self.logger.debug("Sending message: %s", message)

                await self.send(message)
            case _:
                self.logger.debug("Not from the llm, discarding message")
                pass
