import json

import zmq
import zmq.asyncio as azmq

from control_backend.agents import BaseAgent
from control_backend.core.agent_system import InternalMessage
from control_backend.core.config import settings
from control_backend.schemas.ri_message import SpeechCommand


class RobotSpeechAgent(BaseAgent):
    subsocket: zmq.Socket
    pubsocket: zmq.Socket
    address = ""
    bind = False

    def __init__(
        self,
        name: str,
        address=settings.zmq_settings.ri_command_address,
        bind=False,
    ):
        super().__init__(name)
        self.address = address
        self.bind = bind

    async def setup(self):
        """
        Setup the robot speech command agent
        """
        self.logger.info("Setting up %s", self.name)

        context = azmq.Context.instance()

        # To the robot
        self.pubsocket = context.socket(zmq.PUB)
        if self.bind:  # TODO: Should this ever be the case?
            self.pubsocket.bind(self.address)
        else:
            self.pubsocket.connect(self.address)

        # Receive internal topics regarding commands
        self.subsocket = context.socket(zmq.SUB)
        self.subsocket.connect(settings.zmq_settings.internal_sub_address)
        self.subsocket.setsockopt(zmq.SUBSCRIBE, b"command")

        await self.add_background_task(self._zmq_command_loop())

        self.logger.info("Finished setting up %s", self.name)

    async def stop(self):
        if self.subsocket:
            self.subsocket.close()
        if self.pubsocket:
            self.pubsocket.close()
        await super().stop()

    async def handle_message(self, msg: InternalMessage):
        """
        Handle commands received from other Python agents.
        """
        try:
            speech_command = SpeechCommand.model_validate_json(msg.body)
            await self.pubsocket.send_json(speech_command.model_dump())
        except Exception:
            self.logger.exception("Error processing internal message.")

    async def _zmq_command_loop(self):
        """
        Handle commands from the UI.
        """
        while self._running:
            try:
                _, body = await self.subsocket.recv_multipart()

                body = json.loads(body)
                message = SpeechCommand.model_validate(body)

                await self.pubsocket.send_json(message.model_dump())
            except Exception:
                self.logger.exception("Error processing ZMQ message.")
