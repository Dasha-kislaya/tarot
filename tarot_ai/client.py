import json
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from .config import ModelConfig


class KimiError(RuntimeError):
    """Ошибка подключения к Kimi или обработки её ответа."""


def generate_with_kimi(prompt: str) -> str:
    try:
        config = ModelConfig.from_env()
    except ValueError as error:
        raise KimiError(str(error)) from error

    payload = {
        "model": "kimi-k3",
        "messages": [{"role": "user", "content": prompt}],
        "reasoning_effort": "low",
        "stream": False,
        "max_completion_tokens": 2048,
    }

    request = Request(
        config.url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {config.api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )

    try:
        with urlopen(request, timeout=30) as response:
            data = json.load(response)
        text = data["choices"][0]["message"]["content"]
    except HTTPError as error:
        raise KimiError(f"Kimi вернула HTTP {error.code}.") from error
    except (URLError, TimeoutError) as error:
        raise KimiError("Не удалось получить ответ от Kimi.") from error
    except (ValueError, KeyError, IndexError, TypeError) as error:
        raise KimiError("Ответ Kimi имеет неожиданный формат.") from error

    if not isinstance(text, str) or not text.strip():
        raise KimiError("Kimi вернула пустой текст.")

    return text.strip()
