from .interpreter import TarotInterpreter
from .types import CardContext


def interpret_django_reading(reading, interpreter: TarotInterpreter) -> str:
    cards = []
    drawn_cards = reading.drawn_cards.select_related("card").order_by("position")

    for drawn in drawn_cards:
        card = drawn.card
        meaning = (
            card.reversed_meaning
            if drawn.is_reversed
            else card.upright_meaning
        )
        cards.append(
            CardContext(
                name=card.name,
                is_reversed=drawn.is_reversed,
                meaning=meaning,
            )
        )

    return interpreter.interpret(reading.question, cards)