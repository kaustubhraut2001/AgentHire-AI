from pydantic_settings import BaseSettings
from functools import lru_cache
from typing import List


class Settings(BaseSettings):
    # Database
    DATABASE_URL: str = "postgresql://agenthire:agenthire123@localhost:5432/agenthire_db"

    # JWT
    SECRET_KEY: str = "change-me-in-production-use-long-random-string"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours

    # Ollama
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    DEFAULT_MODEL: str = "qwen3"
    FALLBACK_MODELS: str = "llama3,deepseek-r1"

    # File upload
    UPLOAD_DIR: str = "./uploads"
    MAX_UPLOAD_SIZE_MB: int = 10

    # App
    LOG_LEVEL: str = "INFO"
    ENVIRONMENT: str = "development"
    APP_NAME: str = "AgentHire AI"
    API_VERSION: str = "v1"

    class Config:
        env_file = ".env"
        case_sensitive = True

    def get_fallback_models(self) -> List[str]:
        return [m.strip() for m in self.FALLBACK_MODELS.split(",")]


@lru_cache()
def get_settings() -> Settings:
    return Settings()
