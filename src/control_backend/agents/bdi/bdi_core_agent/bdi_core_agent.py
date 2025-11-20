import asyncio
import json
from collections.abc import Iterable

import agentspeak
import agentspeak.runtime
import agentspeak.stdlib

from control_backend.agents.base import BaseAgent
from control_backend.core.agent_system import InternalMessage
from control_backend.core.config import settings
from control_backend.schemas.ri_message import SpeechCommand


class BDICoreAgent(BaseAgent):
    def __init__(self, name: str, asl: str):
        super().__init__(name)
        self.asl_file = asl
        self.env = agentspeak.runtime.Environment()
        self.bdi_agent = None
        self.actions = agentspeak.stdlib.actions

    async def setup(self) -> None:
        self.logger.debug("Setup started.")

        self._add_custom_actions()

        await self._load_asl()

        # Start the BDI cycle loop
        await self.add_background_task(self._bdi_loop())
        self.logger.debug("Setup complete.")

    async def _load_asl(self):
        try:
            with open(self.asl_file) as source:
                self.bdi_agent = self.env.build_agent(source, self.actions)
        except FileNotFoundError:
            self.logger.warning(f"Could not find the specified ASL file at {self.asl_file}.")
            self.bdi_agent = agentspeak.runtime.Agent(self.env, self.name)

    async def _bdi_loop(self):
        """Runs the AgentSpeak BDI loop."""
        while self._running:
            assert self.bdi_agent is not None
            self.bdi_agent.step()
            await asyncio.sleep(0.01)

    async def handle_message(self, msg: InternalMessage):
        """
        Route incoming messages (Beliefs or LLM responses).
        """
        sender = msg.sender

        match sender:
            case settings.agent_settings.bdi_belief_collector_name:
                self.logger.debug("Processing message from belief collector.")
                try:
                    if msg.thread == "beliefs":
                        beliefs = json.loads(msg.body)
                        self._add_beliefs(beliefs)
                except Exception as e:
                    self.logger.error(f"Error processing belief: {e}")
            case settings.agent_settings.llm_name:
                content = msg.body
                self.logger.info("Received LLM response: %s", content)

                # Forward to Robot Speech Agent
                cmd = SpeechCommand(data=content)
                out_msg = InternalMessage(
                    to=settings.agent_settings.robot_speech_name,
                    sender=self.name,
                    body=cmd.model_dump_json(),
                )
                await self.send(out_msg)

    # TODO: test way of adding beliefs
    def _add_beliefs(self, beliefs: dict[str, list[str]]):
        if not beliefs:
            return

        for belief_name, args in beliefs.items():
            self._add_belief(belief_name, args)

            if belief_name == "user_said":
                self._add_belief("new_message")

    def _add_belief(self, belief_name: str, arguments: Iterable[str] = []):
        args = (agentspeak.Literal(arg) for arg in arguments)
        literal_belief = agentspeak.Literal(belief_name, args)

        assert self.bdi_agent is not None

        self.bdi_agent.call(
            agentspeak.Trigger.addition,
            agentspeak.GoalType.belief,
            literal_belief,
            agentspeak.runtime.Intention(),
        )
        self.logger.debug(f"Added belief {belief_name}({','.join(arguments)})")

    def _add_custom_actions(self) -> None:
        """Add any custom actions here."""

        @self.actions.add(".reply", 1)
        def _reply(agent, term, intention):
            """
            Sends text to the LLM.
            """
            message_text = agentspeak.grounded(term.args[0], intention.scope)

            asyncio.create_task(self._send_to_llm(str(message_text)))
            yield

    async def _send_to_llm(self, text: str):
        """
        Sends a text query to the LLM agent asynchronously.
        """
        msg = InternalMessage(to=settings.agent_settings.llm_name, sender=self.name, body=text)
        await self.send(msg)
        self.logger.info("Message sent to LLM agent: %s", text)
