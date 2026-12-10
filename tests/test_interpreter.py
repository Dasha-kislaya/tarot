import unittest
from unittest.mock import Mock

from tarot_ai.interpreter import TarotInterpreter
from tarot_ai.prompts import build_prompt
from tarot_ai.types import CardContext


class TarotInterpreterTests(unittest.TestCase):
    def setUp(self) -> None:
        self.generate_text = Mock(return_value="Пробное толкование.")
        self.interpreter = TarotInterpreter(self.generate_text)
        self.card = CardContext(
            name="Шут",
            is_reversed=True,
            meaning="Необдуманность, лишний риск",
        )

    def test_sends_prompt_and_returns_interpretation(self) -> None:
        question = "На что мне обратить внимание в учёбе?"
        result = self.interpreter.interpret(question, [self.card])

        self.assertEqual(result, "Пробное толкование.")
        self.generate_text.assert_called_once_with(build_prompt(question, [self.card]))

    def test_rejects_blank_question_before_generation(self) -> None:
        with self.assertRaises(ValueError):
            self.interpreter.interpret("   ", [self.card])

        self.generate_text.assert_not_called()

    def test_rejects_empty_spread_before_generation(self) -> None:
        with self.assertRaises(ValueError):
            self.interpreter.interpret("На что обратить внимание?", [])

        self.generate_text.assert_not_called()
