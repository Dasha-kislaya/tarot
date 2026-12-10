import unittest

from tarot_ai.prompts import build_prompt
from tarot_ai.types import CardContext


class BuildPromptTests(unittest.TestCase):
    def test_includes_user_question(self) -> None:
        question = "На чём мне стоит сосредоточиться?"
        card = CardContext(
            name="Шут",
            is_reversed=False,
            meaning="Новое начало",
        )

        prompt = build_prompt(question, [card])

        self.assertIn(f"Вопрос пользователя: {question}", prompt)

    def test_formats_cards_in_original_order(self) -> None:
        cards = [
            CardContext(
                name="Умеренность",
                is_reversed=False,
                meaning="Баланс и постепенность",
            ),
            CardContext(
                name="Шут",
                is_reversed=True,
                meaning="Необдуманность, лишний риск",
            ),
        ]

        prompt = build_prompt("На что обратить внимание?", cards)

        self.assertIn(
            "1. Умеренность\n"
            "   Ориентация: прямая\n"
            "   Значение: Баланс и постепенность\n"
            "2. Шут\n"
            "   Ориентация: перевёрнутая\n"
            "   Значение: Необдуманность, лишний риск",
            prompt,
        )