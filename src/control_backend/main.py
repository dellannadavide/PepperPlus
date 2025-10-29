# Standard library imports

# External imports
import contextlib
import logging

import zmq
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Internal imports
from control_backend.agents.ri_communication_agent import RICommunicationAgent
from control_backend.agents.bdi.bdi_core import BDICoreAgent
from control_backend.agents.vad_agent import VADAgent
from control_backend.agents.llm.llm import LLMAgent
from control_backend.api.v1.router import api_router
from control_backend.core.config import settings
from control_backend.core.zmq_context import context


# Agents
from control_backend.agents.bdi.bdi_core import BDICoreAgent
from control_backend.agents.belief_collector.belief_collector import BeliefCollectorAgent
from control_backend.agents.mock_agents.emo_text_mock import EmoTextAgent
from control_backend.agents.mock_agents.belief_text_mock import BeliefTextAgent

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.DEBUG)


@contextlib.asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("%s starting up.", app.title)

    # Initiate sockets
    internal_comm_socket = context.socket(zmq.PUB)
    internal_comm_address = settings.zmq_settings.internal_comm_address
    internal_comm_socket.bind(internal_comm_address)
    app.state.internal_comm_socket = internal_comm_socket
    logger.info("Internal publishing socket bound to %s", internal_comm_socket)


    # Initiate agents
    bdi_core = BDICoreAgent(
        settings.agent_settings.bdi_core_agent_name + '@' + settings.agent_settings.host,
        settings.agent_settings.bdi_core_agent_name,
        "src/control_backend/agents/bdi/rules.asl"
    )
    
    belief_collector = BeliefCollectorAgent(
        settings.agent_settings.belief_collector_agent_name + '@' + settings.agent_settings.host,
        settings.agent_settings.belief_collector_agent_name
    )
    belief_text_mock = BeliefTextAgent(
        settings.agent_settings.belief_text_agent_mock_name + '@' + settings.agent_settings.host,
        settings.agent_settings.belief_text_agent_mock_name
    )


    ri_communication_agent = RICommunicationAgent(
    settings.agent_settings.ri_communication_agent_name + "@" + settings.agent_settings.host,
    settings.agent_settings.ri_communication_agent_name,
    address="tcp://*:5555",
    bind=True,
    )

    llm_agent = LLMAgent(settings.agent_settings.llm_agent_name + '@' + settings.agent_settings.host,
                        settings.agent_settings.llm_agent_name)

    
    _temp_vad_agent = VADAgent("tcp://localhost:5558", False)

    await bdi_core.start()
    await belief_collector.start()
    await belief_text_mock.start()
    await ri_communication_agent.start()
    await llm_agent.start()
    await bdi_core.start()
    await _temp_vad_agent.start()

    yield

    logger.info("%s shutting down.", app.title)


# if __name__ == "__main__":
app = FastAPI(title=settings.app_title, lifespan=lifespan)

# This middleware allows other origins to communicate with us
app.add_middleware(
    CORSMiddleware,  # https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS
    allow_origins=[settings.ui_url],  # address of our UI application
    allow_methods=["*"],  # GET, POST, etc.
)

app.include_router(api_router, prefix="")  # TODO: make prefix /api/v1


@app.get("/")
async def root():
    return {"status": "ok"}