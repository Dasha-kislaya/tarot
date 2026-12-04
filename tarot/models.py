from django.db import models


class Card(models.Model):
    name = models.CharField(max_length=100)
    arcana_type = models.CharField(max_length=10)
    suit = models.CharField(max_length=20, blank=True)
    rank = models.CharField(max_length=20)
    upright_meaning = models.TextField()
    reversed_meaning = models.TextField()
    image_url = models.URLField(blank=True)

    def __str__(self):
        return self.name


class Reading(models.Model):
    question = models.TextField()
    interpretation = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.question[:50]} ({self.created_at:%Y-%m-%d})"


class DrawnCard(models.Model):
    reading = models.ForeignKey(
        Reading,
        on_delete=models.CASCADE,
        related_name="drawn_cards",
    )
    card = models.ForeignKey(
        Card,
        on_delete=models.PROTECT,
        related_name="draws",
    )
    position = models.PositiveSmallIntegerField()
    is_reversed = models.BooleanField(default=False)

    class Meta:
        ordering = ["position"]
        constraints = [
            models.UniqueConstraint(
                fields=["reading", "position"],
                name="unique_reading_position",
            ),
            models.UniqueConstraint(
                fields=["reading", "card"],
                name="unique_card_per_reading",
            ),
            models.CheckConstraint(
                condition=models.Q(position__gte=1),
                name="drawn_card_position_gte_1",
            ),
        ]

    def __str__(self):
        return f"{self.reading_id}: {self.card} ({self.position})"
