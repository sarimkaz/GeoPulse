from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

_BACKEND = Path(__file__).resolve().parent
_ENV_FILES = (_BACKEND.parent / ".env", _BACKEND / ".env")  # later file wins


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=_ENV_FILES, extra="ignore")

    DATABASE_URL: str
    OPENAI_API_KEY: str
    OPENAI_MODEL: str = "gpt-4o-mini"
    FRONTEND_ORIGINS: str = "http://localhost:5173"
    INGEST_INTERVAL_MIN: int = 20
    INGEST_ON_STARTUP: bool = True
    GDELT_TIMESPAN: str = "24h"


settings = Settings()