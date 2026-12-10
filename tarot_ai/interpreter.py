from collections.abc import Callable

from .prompts import build_prompt
from .types import CardContext


class TarotInterpreter:
    def __init__(self, generate_text: Callable[[str], str]) -> None:
        self._generate_text = generate_text

    def interpret(self, question: str, cards: list[CardContext]) -> str:
        question = question.strip()
        if not question:
            raise ValueError("Вопрос не может быть пустым.")
        if not cards:
            raise ValueError("В раскладе должна быть хотя бы одна карта.")

        for card in cards:
            if not card.name.strip() or not card.meaning.strip():
                raise ValueError("У каждой карты должны быть название и значение.")
            if not isinstance(card.is_reversed, bool):
                raise ValueError("Положение карты должно быть True или False.")

        prompt = build_prompt(question, cards)
        return self._generate_text(prompt)