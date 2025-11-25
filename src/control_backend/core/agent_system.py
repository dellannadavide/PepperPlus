import asyncio
import logging
from abc import ABC, abstractmethod
from asyncio import Task
from collections.abc import Coroutine

import zmq
import zmq.asyncio as azmq

from control_backend.core.config import settings
from control_backend.schemas.internal_message import InternalMessage

# Central directory to resolve agent names to instances
_agent_directory: dict[str, "BaseAgent"] = {}


class AgentDirectory:
    """
    Helper class to keep track of which agents are registered.
    Used for handling message routing.
    """

    @staticmethod
    def register(name: str, agent: "BaseAgent"):
        _agent_directory[name] = agent

    @staticmethod
    def get(name: str) -> "BaseAgent | None":
        return _agent_directory.get(name)


class BaseAgent(ABC):
    """
    Abstract base class for all agents. To make a new agent, inherit from
    `control_backend.agents.BaseAgent`, not this class. That ensures that a
    logger is present with the correct name pattern.

    When subclassing, the `setup()` method needs to be overwritten. To handle
    messages from other agents, overwrite the `handle_message()` method. To
    send messages to other agents, use the `send()` method. To add custom
    behaviors/tasks to the agent, use the `add_background_task()` method.
    """

    logger: logging.Logger

    def __init__(self, name: str):
        self.name = name
        self.inbox: asyncio.Queue[InternalMessage] = asyncio.Queue()
        self._tasks: set[asyncio.Task] = set()
        self._running = False

        # Register immediately
        AgentDirectory.register(name, self)

    @abstractmethod
    async def setup(self):
        """Overwrite this to initialize resources."""
        pass

    async def start(self):
        """Starts the agent and its loops."""
        self.logger.info(f"Starting agent {self.name}")
        self._running = True

        context = azmq.Context.instance()

        # Setup the internal publishing socket
        self._internal_pub_socket = context.socket(zmq.PUB)
        self._internal_pub_socket.connect(settings.zmq_settings.internal_pub_address)

        # Setup the internal receiving socket
        self._internal_sub_socket = context.socket(zmq.SUB)
        self._internal_sub_socket.connect(settings.zmq_settings.internal_sub_address)
        self._internal_sub_socket.subscribe(f"internal/{self.name}")

        await self.setup()

        # Start processing inbox and ZMQ messages
        self.add_behavior(self._process_inbox())
        self.add_behavior(self._receive_internal_zmq_loop())

    async def stop(self):
        """Stops the agent."""
        self._running = False
        for task in self._tasks:
            task.cancel()
        self.logger.info(f"Agent {self.name} stopped")

    async def send(self, message: InternalMessage):
        """
        Sends a message to another agent.
        """
        target = AgentDirectory.get(message.to)
        if target:
            await target.inbox.put(message)
            self.logger.debug(f"Sent message {message.body} to {message.to} via regular inbox.")
        else:
            # Apparently target agent is on a different process, send via ZMQ
            topic = f"internal/{message.to}".encode()
            body = message.model_dump_json().encode()
            await self._internal_pub_socket.send_multipart([topic, body])
            self.logger.debug(f"Sent message {message.body} to {message.to} via ZMQ.")

    async def _process_inbox(self):
        """Default loop: equivalent to a CyclicBehaviour receiving messages."""
        while self._running:
            msg = await self.inbox.get()
            self.logger.debug(f"Received message from {msg.sender}.")
            await self.handle_message(msg)

    async def _receive_internal_zmq_loop(self):
        """
        Listens for internal messages sent from agents on another process via ZMQ
        and puts them into the normal inbox.
        """
        while self._running:
            try:
                _, body = await self._internal_sub_socket.recv_multipart()

                msg = InternalMessage.model_validate_json(body)

                await self.inbox.put(msg)
            except asyncio.CancelledError:
                break
            except Exception:
                self.logger.exception("Could not process ZMQ message.")

    async def handle_message(self, msg: InternalMessage):
        """Override this to handle incoming messages."""
        raise NotImplementedError

    def add_behavior(self, coro: Coroutine) -> Task:
        """
        Helper to add a behavior to the agent. To add asynchronous behavior to an agent, define
        an `async` function and add it to the task list by calling :func:`add_behavior`
        with it. This should happen in the :func:`setup` method of the agent. For an example, see:
        :func:`~control_backend.agents.bdi.BDICoreAgent`.
        """
        task = asyncio.create_task(coro)
        self._tasks.add(task)
        task.add_done_callback(self._tasks.discard)
        return task
