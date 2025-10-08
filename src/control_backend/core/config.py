from pydantic import HttpUrl
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    app_title: str = "PepperPlus"
    
    ui_url: HttpUrl = "http://locahost:5173"
    
    model_config = SettingsConfigDict(env_file=".env")
    
settings = Settings()