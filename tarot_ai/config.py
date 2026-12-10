import os


class ModelConfig:
    def __init__(self, url: str, api_key: str) -> None:
        self.url = url
        self.api_key = api_key

    @classmethod
    def from_env(cls) -> "ModelConfig":
        url = os.environ.get("TAROT_AI_URL", "").strip()
        api_key = os.environ.get("TAROT_AI_API_KEY", "").strip()

        if not url:
            raise ValueError("Укажи переменную TAROT_AI_URL.")
        if not api_key:
            raise ValueError("Укажи переменную TAROT_AI_API_KEY.")

        return cls(url=url, api_key=api_key)