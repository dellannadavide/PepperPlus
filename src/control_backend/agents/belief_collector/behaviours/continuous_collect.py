import json
import logging
from json import JSONDecodeError

from spade.behaviour import CyclicBehaviour
from spade.agent import Message
from control_backend.core.config import settings

class ContinuousBeliefCollector(CyclicBehaviour):
    """
    Continuously collects beliefs/emotions from extractor agents:
    Then we send a unified belief packet to the BDI agent.
    """
    logger = logging.getLogger(__name__)

    async def run(self):
        msg = await self.receive()
        await self._process_message(msg)


    async def _process_message(self, msg: Message):
        sender_node = msg.sender.node

        # Parse JSON payload
        try:
            payload = json.loads(msg.body)
        except JSONDecodeError as e:
            self.logger.warning(
                "Failed to parse JSON from %s. Body=%r Error=%s",
                sender_node, msg.body, e
            )
            return

        msg_type = payload.get("type")

        # Prefer explicit 'type' field
        if msg_type == "belief_extraction_text" or sender_node == "belief_text_agent_mock":
            self.logger.debug("Message routed to _handle_belief_text (sender=%s)", sender_node)
            await self._handle_belief_text(payload, sender_node)
        #This is not implemented yet, but we keep the structure for future use
        elif msg_type == "emotion_extraction_text" or sender_node == "emo_text_agent_mock": 
            self.logger.debug("Message routed to _handle_emo_text (sender=%s)", sender_node)
            await self._handle_emo_text(payload, sender_node)
        else:
            self.logger.warning(
                "Unrecognized message (sender=%s, type=%r). Ignoring.",
                sender_node, msg_type
            )


    async def _handle_belief_text(self, payload: dict, origin: str):
        """
        Expected payload:
         {
            "type": "belief_extraction_text",
            "beliefs": {"user_said": ["hello"","Can you help me?","stop talking to me","No","Pepper do a dance"]}

        }

        """
        beliefs = payload.get("beliefs", {})

        if not beliefs:
            self.logger.debug("Received empty beliefs set.")
            return

        self.logger.debug("Forwarding %d beliefs.", len(beliefs))
        for belief_name, belief_list in beliefs.items():
            for belief in belief_list:
                self.logger.debug("  - %s %s", belief_name,str(belief))

        await self._send_beliefs_to_bdi(beliefs, origin=origin)
    
    

    async def _handle_emo_text(self, payload: dict, origin: str):
        """TODO: implement (after we have emotional recogntion)"""
        pass


    async def _send_beliefs_to_bdi(self, beliefs: list[str], origin: str | None = None):
        """
        Sends a unified belief packet to the BDI agent.
        """
        if not beliefs:
            return

        to_jid = f"{settings.agent_settings.bdi_core_agent_name}@{settings.agent_settings.host}"

        msg = Message(to=to_jid, sender=self.agent.jid, thread="beliefs")
        msg.body = json.dumps(beliefs)


        await self.send(msg)
        self.logger.info("Sent %d belief(s) to BDI core.", len(beliefs))
