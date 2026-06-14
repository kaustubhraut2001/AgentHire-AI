import requests
from typing import Optional
from utils.config import get_settings
from utils.logger import app_logger

settings = get_settings()


class OllamaClient:
    def __init__(self):
        self.base_url = settings.OLLAMA_BASE_URL
        self.default_model = settings.DEFAULT_MODEL
        self.fallback_models = settings.get_fallback_models()

    def _generate(self, model: str, prompt: str, system: str = None) -> Optional[str]:
        payload = {
            "model": model,
            "prompt": prompt,
            "stream": False,
            "options": {"temperature": 0.3, "top_p": 0.9},
        }
        if system:
            payload["system"] = system

        try:
            response = requests.post(
                f"{self.base_url}/api/generate",
                json=payload,
                timeout=120,
            )
            response.raise_for_status()
            return response.json().get("response", "").strip()
        except requests.exceptions.RequestException as e:
            app_logger.error(f"Ollama request failed for model {model}: {e}")
            return None

    def generate(self, prompt: str, system: str = None, model: str = None) -> str:
        target_model = model or self.default_model
        models_to_try = [target_model] + [m for m in self.fallback_models if m != target_model]

        for m in models_to_try:
            app_logger.info(f"Trying Ollama model: {m}")
            result = self._generate(m, prompt, system)
            if result:
                return result
            app_logger.warning(f"Model {m} failed, trying next...")

        raise RuntimeError("All Ollama models failed. Is Ollama running?")

    def list_models(self) -> list:
        try:
            response = requests.get(f"{self.base_url}/api/tags", timeout=10)
            response.raise_for_status()
            return [m["name"] for m in response.json().get("models", [])]
        except Exception as e:
            app_logger.error(f"Failed to list Ollama models: {e}")
            return []

    def health_check(self) -> bool:
        try:
            response = requests.get(f"{self.base_url}/api/tags", timeout=5)
            return response.status_code == 200
        except Exception:
            return False


ollama_client = OllamaClient()
