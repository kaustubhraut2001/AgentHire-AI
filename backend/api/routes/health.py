from fastapi import APIRouter
from utils.ollama_client import ollama_client

router = APIRouter(prefix="/health", tags=["Health"])


@router.get("/")
def health_check():
    """Basic health check."""
    return {"status": "healthy", "service": "AgentHire AI"}


@router.get("/ollama")
def ollama_health():
    """Check if Ollama is running and list available models."""
    is_up = ollama_client.health_check()
    models = ollama_client.list_models() if is_up else []
    return {
        "ollama_running": is_up,
        "available_models": models,
        "default_model": ollama_client.default_model,
    }
