from tarot_ai.interpreter import TarotInterpreter
from tarot_ai.types import CardContext


def fake_generate(prompt: str) -> str:
    """Показывает полученный промпт и возвращает пробный ответ."""
    print("Полученный запрос:")
    print(prompt)
    return "Это пробное толкование от заглушки."


def main() -> None:
    question = "На что мне обратить внимание в учёбе?"
    cards = [
        CardContext(
            name="Шут",
            is_reversed=True,
            meaning="Необдуманность, лишний риск",
        ),
    ]

    interpreter = TarotInterpreter(fake_generate)
    interpretation = interpreter.interpret(question, cards)

    print()
    print("Толкование:")
    print(interpretation)


if __name__ == "__main__":
    main()