from re import L
from pydantic import BaseModel
from pydantic_settings import BaseSettings, SettingsConfigDict

class ZMQSettings(BaseModel):
    internal_comm_address: str = "tcp://localhost:5560"

class AgentSettings(BaseModel):
    host: str = "localhost"
    bdi_core_agent_name: str = "bdi_core"
    belief_collector_agent_name: str = "belief_collector"
    test_agent_name: str = "test_agent"
    #mock agents for belief collector
    emo_text_agent_mock_name: str = "emo_text_agent_mock"
    belief_text_agent_mock_name: str = "belief_text_agent_mock"

class Settings(BaseSettings):
    app_title: str = "PepperPlus"

    ui_url: str = "http://localhost:5173"

    zmq_settings: ZMQSettings = ZMQSettings()

    agent_settings: AgentSettings = AgentSettings()
    
    model_config = SettingsConfigDict(env_file=".env")
    
settings = Settings()
