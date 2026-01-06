import zmq
from pydantic import ValidationError
from zmq.asyncio import Context

from control_backend.agents import BaseAgent
from control_backend.agents.bdi.agentspeak_generator import AgentSpeakGenerator
from control_backend.core.config import settings
from control_backend.schemas.internal_message import InternalMessage
from control_backend.schemas.program import Program


class BDIProgramManager(BaseAgent):
    """
    BDI Program Manager Agent.

    This agent is responsible for receiving high-level programs (sequences of instructions/goals)
    from the external HTTP API (via ZMQ) and translating them into core beliefs (norms and goals)
    for the BDI Core Agent. In the future, it will be responsible for determining when goals are
    met, and passing on new norms and goals accordingly.

    :ivar sub_socket: The ZMQ SUB socket used to receive program updates.
    """

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.sub_socket = None

    async def _create_agentspeak_and_send_to_bdi(self, program: Program):
        """
        Convert a received program into BDI beliefs and send them to the BDI Core Agent.

        Currently, it takes the **first phase** of the program and extracts:
        -   **Norms**: Constraints or rules the agent must follow.
        -   **Goals**: Objectives the agent must achieve.

        These are sent as a ``BeliefMessage`` with ``replace=True``, meaning they will
        overwrite any existing norms/goals of the same name in the BDI agent.

        :param program: The program object received from the API.
        """
        asg = AgentSpeakGenerator()

        asl_str = asg.generate(program)

        file_name = "src/control_backend/agents/bdi/agentspeak.asl"

        with open(file_name, "w") as f:
            f.write(asl_str)

        msg = InternalMessage(
            sender=self.name,
            to=settings.agent_settings.bdi_core_name,
            body=file_name,
            thread="new_program",
        )

        await self.send(msg)

    async def _receive_programs(self):
        """
        Continuous loop that receives program updates from the HTTP endpoint.

        It listens to the ``program`` topic on the internal ZMQ SUB socket.
        When a program is received, it is validated and forwarded to BDI via :meth:`_send_to_bdi`.
        """
        while True:
            topic, body = await self.sub_socket.recv_multipart()

            try:
                program = Program.model_validate_json(body)
            except ValidationError:
                self.logger.exception("Received an invalid program.")
                continue

            await self._create_agentspeak_and_send_to_bdi(program)

    async def setup(self):
        """
        Initialize the agent.

        Connects the internal ZMQ SUB socket and subscribes to the 'program' topic.
        Starts the background behavior to receive programs.
        """
        context = Context.instance()

        self.sub_socket = context.socket(zmq.SUB)
        self.sub_socket.connect(settings.zmq_settings.internal_sub_address)
        self.sub_socket.subscribe("program")

        self.add_behavior(self._receive_programs())
