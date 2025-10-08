from pydantic import BaseModel
from pydantic_settings import BaseSettings, SettingsConfigDict

class ZMQSettings(BaseModel):
    internal_comm_address: str = "tcp://localhost:5560"

class Settings(BaseSettings):
    app_title: str = "PepperPlus"
    
    ui_url: str = "http://localhost:5173"

    zmq_settings: ZMQSettings = ZMQSettings()
    
    model_config = SettingsConfigDict(env_file=".env")
    
settings = Settings()
