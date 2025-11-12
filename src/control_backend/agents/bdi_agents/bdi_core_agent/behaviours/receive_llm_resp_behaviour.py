from spade.behaviour import CyclicBehaviour
from spade.message import Message

from control_backend.core.config import settings
from control_backend.schemas.ri_message import SpeechCommand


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

                speech_command = SpeechCommand(data=content)

                message = Message(
                    to=settings.agent_settings.act_speech_agent_name
                    + "@"
                    + settings.agent_settings.host,
                    sender=self.agent.jid,
                    body=speech_command.model_dump_json(),
                )

                self.agent.logger.debug("Sending message: %s", message)

                await self.send(message)
            case _:
                self.agent.logger.debug("Discarding message from %s", sender)
                pass
