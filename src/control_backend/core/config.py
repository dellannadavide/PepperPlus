from pydantic import BaseModel
from pydantic_settings import BaseSettings, SettingsConfigDict


class ZMQSettings(BaseModel):
    internal_pub_address: str = "tcp://localhost:5560"
    internal_sub_address: str = "tcp://localhost:5561"


class AgentSettings(BaseModel):
    host: str = "localhost"
    bdi_core_agent_agent_name: str = "bdi_core_agent"
    bdi_belief_collector_agent_name: str = "bdi_belief_collector_agent"
    bdi_text_belief_agent_name: str = "bdi_text_belief_agent"
    per_vad_agent_name: str = "per_vad_agent"
    llm_agent_name: str = "llm_agent"
    test_agent_name: str = "test_agent"
    per_transcription_agent_name: str = "per_transcription_agent"

    com_ri_agent_name: str = "com_ri_agent"
    act_speech_agent_name: str = "act_speech_agent"


class LLMSettings(BaseModel):
    local_llm_url: str = "http://localhost:1234/v1/chat/completions"
    local_llm_model: str = "openai/gpt-oss-20b"


class Settings(BaseSettings):
    app_title: str = "PepperPlus"

    ui_url: str = "http://localhost:5173"

    zmq_settings: ZMQSettings = ZMQSettings()

    agent_settings: AgentSettings = AgentSettings()

    llm_settings: LLMSettings = LLMSettings()

    model_config = SettingsConfigDict(env_file=".env")


settings = Settings()
