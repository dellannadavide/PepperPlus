# Standard library imports
import asyncio
import json

# External imports
import contextlib
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging
from spade.agent import Agent, Message
from spade.behaviour import OneShotBehaviour
import zmq

# Internal imports
from control_backend.agents.bdi.bdi_core import BDICoreAgent
from control_backend.agents.bdi.text_extractor import TBeliefExtractor
from control_backend.agents.bdi.test_agent import SenderAgent
from control_backend.api.v1.router import api_router
from control_backend.core.config import AgentSettings, settings
from control_backend.core.zmq_context import context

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
    bdi_core = BDICoreAgent(settings.agent_settings.bdi_core_agent_name + '@' + settings.agent_settings.host, "pohpu7-huqsyH-qutduk", "src/control_backend/agents/bdi/rules.asl")
    await bdi_core.start()
    text_belief_extractor = TBeliefExtractor(settings.agent_settings.text_belief_extractor_agent_name + '@' + settings.agent_settings.host, "pohpu7-huqsyH-qutduk")
    await text_belief_extractor.start()
    test_agent = SenderAgent(settings.agent_settings.test_agent_name + '@' + settings.agent_settings.host, "pohpu7-huqsyH-qutduk")
    await test_agent.start()
    
    yield
    
    logger.info("%s shutting down.", app.title)

# if __name__ == "__main__":
app = FastAPI(title=settings.app_title, lifespan=lifespan)

# This middleware allows other origins to communicate with us
app.add_middleware(
    CORSMiddleware, # https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS
    allow_origins=[settings.ui_url], # address of our UI application
    allow_methods=["*"], # GET, POST, etc.
)

app.include_router(api_router, prefix="") # TODO: make prefix /api/v1

@app.get("/")
async def root():
    return {"status": "ok"}
