from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    # MongoDB
    mongo_url: str = "mongodb://localhost:27017"
    mongo_db_name: str = "uiux_agent"

    # JWT
    jwt_secret: str = "change-me-to-a-random-secret"
    jwt_algorithm: str = "HS256"
    jwt_expiry_hours: int = 24

    # CMU LiteLLM gateway (per-user API key from profile; not shared across accounts)
    litellm_base_url: str = "https://ai-gateway.andrew.cmu.edu/"
    litellm_api_key: str = ""  # optional dev-only fallback; chat uses per-user keys
    litellm_default_model: str = "claude-sonnet-4-20250514-v1:0"

    # OpenRouter (OpenAI-compatible API)
    openrouter_api_base_url: str = "https://openrouter.ai/api/v1"
    openrouter_default_model: str = "openrouter/auto"

    # Backend
    backend_host: str = "0.0.0.0"
    backend_port: int = 8000

    # Comma-separated origins for CORS (include your Render/Railway frontend URL in production)
    cors_origins: str = "http://localhost:5173,http://localhost:3000"

    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8",
    }


@lru_cache()
def get_settings() -> Settings:
    return Settings()
