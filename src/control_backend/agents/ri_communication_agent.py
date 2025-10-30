import asyncio
import json
import logging
from spade.agent import Agent
from spade.behaviour import CyclicBehaviour
import zmq
import zmq.asyncio


from control_backend.core.config import settings
from control_backend.core.zmq_context import context
from control_backend.schemas.ri_message import RIMessage
from control_backend.agents.ri_command_agent import RICommandAgent


logger = logging.getLogger(__name__)


class RICommunicationAgent(Agent):
    _pub_socket: zmq.asyncio.Socket 
    req_socket: zmq.asyncio.Socket | None
    _address = ""
    _bind = True
    connected = False

    def __init__(
        self,
        jid: str,
        password: str,
        pub_socket: zmq.asyncio.Socket,
        port: int = 5222,
        verify_security: bool = False,
        address="tcp://localhost:0000",
        bind=False,
        
    ):
        super().__init__(jid, password, port, verify_security)
        self._address = address
        self._bind = bind
        self.req_socket = None
        self._pub_socket = pub_socket

    class ListenBehaviour(CyclicBehaviour):
        async def run(self):
            """
            Run the listening (ping) loop indefinetely.
            """
            assert self.agent is not None

            # We need to listen and sent pings.
            message = {"endpoint": "ping", "data": {"id": "e.g. some reference id"}}
            seconds_to_wait_total = 1.0
            try:
                await asyncio.wait_for(
                    self.agent.req_socket.send_json(message), timeout=seconds_to_wait_total / 2
                )
            except TimeoutError as e:
                logger.debug(
                    f"Waited too long to send message - we probably dont have any receivers... but let's check!"
                )

            # Wait up to three seconds for a reply:)
            try:
                logger.debug(f"waiting for message for {seconds_to_wait_total / 2} seconds.")
                message = await asyncio.wait_for(
                    self.agent.req_socket.recv_json(), timeout=seconds_to_wait_total / 2
                )

            # We didnt get a reply :(
            except TimeoutError as e:
                logger.info(f"No ping back retrieved in {seconds_to_wait_total/2} seconds totalling {seconds_to_wait_total} of time, killing myself (or maybe just laying low).")
                # TODO: Send event to UI letting know that we've lost connection
                topic = b"ping"
                data = json.dumps(False).encode()
                self.agent._pub_socket.send_multipart([topic, data])
                await self.agent.setup()

            except Exception as e:
                logger.debug(f"Differennt exception: {e}")

            logger.debug('Received message "%s"', message)
            if "endpoint" not in message:
                logger.error("No received endpoint in message, excepted ping endpoint.")
                return

            # See what endpoint we received
            match message["endpoint"]:
                case "ping":
                    topic = b"ping"
                    data = json.dumps(True).encode()
                    await self.agent._pub_socket.send_multipart([topic, data])
                    await asyncio.sleep(1)
                case _:
                    logger.info(
                        "Received message with topic different than ping, while ping expected."
                    )


    async def setup_req_socket(self, force = False):
        """
        Sets up request socket for communication agent.
        """
        if self.req_socket is None or force:
            self.req_socket = context.socket(zmq.REQ)
            if self._bind:
                self.req_socket.bind(self._address)
            else:
                self.req_socket.connect(self._address)

        
    async def setup(self, max_retries: int = 5):
        """
        Try to setup the communication agent, we have 5 retries in case we dont have a response yet.
        """
        logger.info("Setting up %s", self.jid)

        # Bind request socket
        await self.setup_req_socket()
        
        retries = 0
        # Let's try a certain amount of times before failing connection
        while retries < max_retries:

            # Make sure the socket is properly setup.
            if self.req_socket is None:
                continue
            
            # Send our message and receive one back:)
            message = {"endpoint": "negotiate/ports", "data": {}}
            await self.req_socket.send_json(message)

            try:
                received_message = await asyncio.wait_for(self.req_socket.recv_json(), timeout=20.0)

            except asyncio.TimeoutError:
                logger.warning(
                    "No connection established in 20 seconds (attempt %d/%d)",
                    retries + 1,
                    max_retries,
                )
                retries += 1
                continue

            except Exception as e:
                logger.error("Unexpected error during negotiation: %s", e)
                retries += 1
                continue

            # Validate endpoint
            endpoint = received_message.get("endpoint")
            if endpoint != "negotiate/ports":
                # TODO: Should this send a message back?
                logger.error(
                    "Invalid endpoint '%s' received (attempt %d/%d)",
                    endpoint,
                    retries + 1,
                    max_retries,
                )
                retries += 1
                continue

            # At this point, we have a valid response
            try:
                for port_data in received_message["data"]:
                    id = port_data["id"]
                    port = port_data["port"]
                    bind = port_data["bind"]

                    if not bind:
                        addr = f"tcp://localhost:{port}"
                    else:
                        addr = f"tcp://*:{port}"

                    match id:
                        case "main":
                            if addr != self._address:
                                if not bind:
                                    self.req_socket.connect(addr)
                                else:
                                    self.req_socket.bind(addr)
                        case "actuation":
                            ri_commands_agent = RICommandAgent(
                                settings.agent_settings.ri_command_agent_name
                                + "@"
                                + settings.agent_settings.host,
                                settings.agent_settings.ri_command_agent_name,
                                address=addr,
                                bind=bind,
                            )
                            await ri_commands_agent.start()
                        case _:
                            logger.warning("Unhandled negotiation id: %s", id)

            except Exception as e:
                logger.error("Error unpacking negotiation data: %s", e)
                retries += 1
                continue

            # setup succeeded
            break

        else:
            logger.error("Failed to set up RICommunicationAgent after %d retries", max_retries)
            return

        # Set up ping behaviour
        listen_behaviour = self.ListenBehaviour()
        self.add_behaviour(listen_behaviour)

        # TODO: Let UI know that we're connected >:)
        topic = b"ping"
        data = json.dumps(True).encode()
        await self._pub_socket.send_multipart([topic, data])
        self.connected = True
        logger.info("Finished setting up %s", self.jid)
