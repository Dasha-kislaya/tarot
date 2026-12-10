from .types import CardContext

def build_prompt(question: str, cards: list[CardContext]) -> str:
    """Собирает инструкцию для модели и данные расклада в один текст."""
    lines = [
        "Составь связное толкование расклада Таро на русском языке.",
        "Свяжи значения карт с вопросом пользователя.",
        "Используй только перечисленные карты и их указанные значения.",
        "Представь толкование как возможный взгляд на ситуацию.",
        "",
        f"Вопрос пользователя: {question}",
        "",
        "Карты расклада:",
    ]

    for number, card in enumerate(cards, start=1):
        orientation = "перевёрнутая" if card.is_reversed else "прямая"
        lines.extend([
            f"{number}. {card.name}",
            f"   Ориентация: {orientation}",
            f"   Значение: {card.meaning}",
        ])

    return "\n".join(lines)