class CardContext:
    """Данные одной выпавшей карты для генерации толкования."""

    def __init__(self, name: str, is_reversed: bool, meaning: str) -> None:
        self.name = name
        self.is_reversed = is_reversed
        self.meaning = meaning