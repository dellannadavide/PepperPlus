# Standard library imports

# External imports
import contextlib
import logging
import threading

import zmq
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from zmq.asyncio import Context

from control_backend.agents.bdi.bdi_core import BDICoreAgent
from control_backend.agents.bdi.text_extractor import TBeliefExtractor
from control_backend.agents.belief_collector.belief_collector import BeliefCollectorAgent
from control_backend.agents.llm.llm import LLMAgent
from control_backend.agents.ri_communication_agent import RICommunicationAgent
from control_backend.agents.vad_agent import VADAgent
from control_backend.api.v1.router import api_router
from control_backend.core.config import settings

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.DEBUG)


def setup_sockets():
    context = Context.instance()

    internal_pub_socket = context.socket(zmq.XPUB)
    internal_pub_socket.bind(settings.zmq_settings.internal_sub_address)
    logger.debug("Internal publishing socket bound to %s", internal_pub_socket)

    internal_sub_socket = context.socket(zmq.XSUB)
    internal_sub_socket.bind(settings.zmq_settings.internal_pub_address)
    logger.debug("Internal subscribing socket bound to %s", internal_sub_socket)
    try:
        zmq.proxy(internal_sub_socket, internal_pub_socket)
    except zmq.ZMQError:
        logger.warning("Error while handling PUB/SUB proxy. Closing sockets.")
    finally:
        internal_pub_socket.close()
        internal_sub_socket.close()


@contextlib.asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("%s starting up.", app.title)

    # Initiate sockets
    proxy_thread = threading.Thread(target=setup_sockets)
    proxy_thread.daemon = True
    proxy_thread.start()

    context = Context.instance()

    endpoints_pub_socket = context.socket(zmq.PUB)
    endpoints_pub_socket.connect(settings.zmq_settings.internal_pub_address)
    app.state.endpoints_pub_socket = endpoints_pub_socket

    # Initiate agents
    ri_communication_agent = RICommunicationAgent(
        settings.agent_settings.ri_communication_agent_name + "@" + settings.agent_settings.host,
        settings.agent_settings.ri_communication_agent_name,
        address=settings.zmq_settings.ri_communication_address,
        bind=True,
    )
    await ri_communication_agent.start()

    llm_agent = LLMAgent(
        settings.agent_settings.llm_agent_name + "@" + settings.agent_settings.host,
        settings.agent_settings.llm_agent_name,
    )
    await llm_agent.start()

    bdi_core = BDICoreAgent(
        settings.agent_settings.bdi_core_agent_name + "@" + settings.agent_settings.host,
        settings.agent_settings.bdi_core_agent_name,
        "src/control_backend/agents/bdi/rules.asl",
    )
    await bdi_core.start()

    belief_collector = BeliefCollectorAgent(
        settings.agent_settings.belief_collector_agent_name + "@" + settings.agent_settings.host,
        settings.agent_settings.belief_collector_agent_name,
    )
    await belief_collector.start()

    text_belief_extractor = TBeliefExtractor(
        settings.agent_settings.text_belief_extractor_agent_name
        + "@"
        + settings.agent_settings.host,
        settings.agent_settings.text_belief_extractor_agent_name,
    )
    await text_belief_extractor.start()

    _temp_vad_agent = VADAgent(settings.zmq_settings.vad_agent_address, False)
    await _temp_vad_agent.start()
    logger.info("VAD agent started, now making ready...")
    await _temp_vad_agent.streaming_behaviour.reset()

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
