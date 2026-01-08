import json

import zmq
from zmq.asyncio import Context

from control_backend.agents import BaseAgent
from control_backend.core.agent_system import InternalMessage
from control_backend.core.config import settings
from control_backend.schemas.ri_message import (
    GestureCommand,
    PauseCommand,
    RIEndpoint,
    SpeechCommand,
)


class UserInterruptAgent(BaseAgent):
    """
    User Interrupt Agent.

    This agent receives button_pressed events from the external HTTP API
    (via ZMQ) and uses the associated context to trigger one of the following actions:

    - Send a prioritized message to the `RobotSpeechAgent`
    - Send a prioritized gesture to the `RobotGestureAgent`
    - Send a belief override to the `BDIProgramManager`in order to activate a
        trigger/conditional norm or complete a goal.

    Prioritized actions clear the current RI queue before inserting the new item,
    ensuring they are executed immediately after Pepper's current action has been fulfilled.

    :ivar sub_socket: The ZMQ SUB socket used to receive user intterupts.
    """

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.sub_socket = None

    async def _receive_button_event(self):
        """
        The behaviour of the UserInterruptAgent.
        Continuous loop that receives button_pressed events from the button_pressed HTTP endpoint.
        These events contain a type and a context.

        These are the different types and contexts:
        - type: "speech", context: string that the robot has to say.
        - type: "gesture", context: single gesture name that the robot has to perform.
        - type: "override", context: belief_id that overrides the goal/trigger/conditional norm.
        """
        while True:
            topic, body = await self.sub_socket.recv_multipart()

            try:
                event_data = json.loads(body)
                event_type = event_data.get("type")  # e.g., "speech", "gesture"
                event_context = event_data.get("context")  # e.g., "Hello, I am Pepper!"
            except json.JSONDecodeError:
                self.logger.error("Received invalid JSON payload on topic %s", topic)
                continue

            if event_type == "speech":
                await self._send_to_speech_agent(event_context)
                self.logger.info(
                    "Forwarded button press (speech) with context '%s' to RobotSpeechAgent.",
                    event_context,
                )
            elif event_type == "gesture":
                await self._send_to_gesture_agent(event_context)
                self.logger.info(
                    "Forwarded button press (gesture) with context '%s' to RobotGestureAgent.",
                    event_context,
                )
            elif event_type == "override":
                await self._send_to_program_manager(event_context)
                self.logger.info(
                    "Forwarded button press (override) with context '%s' to BDIProgramManager.",
                    event_context,
                )
            elif event_type == "pause":
                self.logger.debug(
                    "Received pause/resume button press with context '%s'.", event_context
                )
                await self._send_pause_command(event_context)
                if event_context:
                    self.logger.info("Sent pause command.")
                else:
                    self.logger.info("Sent resume command.")

            elif event_type in ["next_phase", "reset_phase", "reset_experiment"]:
                await self._send_experiment_control_to_bdi_core(event_type)

            else:
                self.logger.warning(
                    "Received button press with unknown type '%s' (context: '%s').",
                    event_type,
                    event_context,
                )

    async def _send_experiment_control_to_bdi_core(self, type):
        """
        method to send experiment control buttons to bdi core.

        :param type: the type of control button we should send to the bdi core.
        """
        # Switch which thread we should send to bdi core
        thread = ""
        match type:
            case "next_phase":
                thread = "force_next_phase"
            case "reset_phase":
                thread = "reset_current_phase"
            case "reset_experiment":
                thread = "reset_experiment"
            case _:
                self.logger.warning(
                    "Received unknown experiment control type '%s' to send to BDI Core.",
                    type,
                )

        out_msg = InternalMessage(
            to=settings.agent_settings.bdi_core_name,
            sender=self.name,
            thread=thread,
            body="",
        )
        self.logger.debug("Sending experiment control '%s' to BDI Core.", thread)
        await self.send(out_msg)

    async def _send_to_speech_agent(self, text_to_say: str):
        """
        method to send prioritized speech command to RobotSpeechAgent.

        :param text_to_say: The string that the robot has to say.
        """
        cmd = SpeechCommand(data=text_to_say, is_priority=True)
        out_msg = InternalMessage(
            to=settings.agent_settings.robot_speech_name,
            sender=self.name,
            body=cmd.model_dump_json(),
        )
        await self.send(out_msg)

    async def _send_to_gesture_agent(self, single_gesture_name: str):
        """
        method to send prioritized gesture command to RobotGestureAgent.

        :param single_gesture_name: The gesture tag that the robot has to perform.
        """
        # the endpoint is set to always be GESTURE_SINGLE for user interrupts
        cmd = GestureCommand(
            endpoint=RIEndpoint.GESTURE_SINGLE, data=single_gesture_name, is_priority=True
        )
        out_msg = InternalMessage(
            to=settings.agent_settings.robot_gesture_name,
            sender=self.name,
            body=cmd.model_dump_json(),
        )
        await self.send(out_msg)

    async def _send_to_program_manager(self, belief_id: str):
        """
        Send a button_override belief to the BDIProgramManager.

        :param belief_id: The belief_id that overrides the goal/trigger/conditional norm.
        this id can belong to a basic belief or an inferred belief.
        See also: https://utrechtuniversity.youtrack.cloud/articles/N25B-A-27/UI-components
        """
        data = {"belief": belief_id}
        message = InternalMessage(
            to=settings.agent_settings.bdi_program_manager_name,
            sender=self.name,
            body=json.dumps(data),
            thread="belief_override_id",
        )
        await self.send(message)
        self.logger.info(
            "Sent button_override belief with id '%s' to Program manager.",
            belief_id,
        )

    async def _send_pause_command(self, pause):
        """
        Send a pause command to the Robot Interface via the RI Communication Agent.
        Send a pause command to the other internal agents; for now just VAD agent.
        """
        cmd = PauseCommand(data=pause)
        message = InternalMessage(
            to=settings.agent_settings.ri_communication_name,
            sender=self.name,
            body=cmd.model_dump_json(),
        )
        await self.send(message)

        if pause == "true":
            # Send pause to VAD agent
            vad_message = InternalMessage(
                to=settings.agent_settings.vad_name,
                sender=self.name,
                body="PAUSE",
            )
            await self.send(vad_message)
            self.logger.info("Sent pause command to VAD Agent and RI Communication Agent.")
        else:
            # Send resume to VAD agent
            vad_message = InternalMessage(
                to=settings.agent_settings.vad_name,
                sender=self.name,
                body="RESUME",
            )
            await self.send(vad_message)
            self.logger.info("Sent resume command to VAD Agent and RI Communication Agent.")

    async def setup(self):
        """
        Initialize the agent.

        Connects the internal ZMQ SUB socket and subscribes to the 'button_pressed' topic.
        Starts the background behavior to receive the user interrupts.
        """
        context = Context.instance()

        self.sub_socket = context.socket(zmq.SUB)
        self.sub_socket.connect(settings.zmq_settings.internal_sub_address)
        self.sub_socket.subscribe("button_pressed")

        self.add_behavior(self._receive_button_event())
