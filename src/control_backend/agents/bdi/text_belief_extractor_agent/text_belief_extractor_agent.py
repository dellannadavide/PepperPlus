import json

from control_backend.agents.base import BaseAgent
from control_backend.core.agent_system import InternalMessage
from control_backend.core.config import settings


class TextBeliefExtractorAgent(BaseAgent):
    async def setup(self):
        self.logger.info("Settting up %s.", self.name)
        # Setup LLM belief context if needed (currently demo is just passthrough)
        self.beliefs = {"mood": ["X"], "car": ["Y"]}

    async def handle_message(self, msg: InternalMessage):
        sender = msg.sender
        if sender == settings.agent_settings.transcription_name:
            self.logger.debug("Received text from transcriber: %s", msg.body)
            await self._process_transcription_demo(msg.body)
        else:
            self.logger.info("Discarding message from %s", sender)

    async def _process_transcription_demo(self, txt: str):
        """
        Demo version to process the transcription input to beliefs.
        """
        # For demo, just wrapping user text as user_said belief
        belief = {"beliefs": {"user_said": [txt]}, "type": "belief_extraction_text"}
        payload = json.dumps(belief)

        belief_msg = InternalMessage(
            to=settings.agent_settings.bdi_belief_collector_name,
            sender=self.name,
            body=payload,
            thread="beliefs",
        )

        await self.send(belief_msg)
        self.logger.info("Sent %d beliefs to the belief collector.", len(belief["beliefs"]))
