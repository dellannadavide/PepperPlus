# External imports
import contextlib
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging
import zmq

# Internal imports
from control_backend.agents.test_agent import TestAgent
from control_backend.agents.ri_communication_agent import RICommunicationAgent
from control_backend.api.v1.router import api_router
from control_backend.core.config import settings
from control_backend.core.zmq_context import context

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)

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
    logger.info(settings.agent_settings.ri_communication_agent_name + '@' + settings.agent_settings.host)
    logger.info(settings.agent_settings.ri_communication_agent_name)
    ri_communication_agent = RICommunicationAgent(settings.agent_settings.ri_communication_agent_name + '@' + settings.agent_settings.host, 
                                                  settings.agent_settings.ri_communication_agent_name, 
                                                  address="tcp://*:5555", bind=True)
    await ri_communication_agent.start()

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
