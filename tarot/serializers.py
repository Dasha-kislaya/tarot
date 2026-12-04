from rest_framework import serializers

from .models import Card, DrawnCard, Reading


class CardSerializer(serializers.ModelSerializer):
    class Meta:
        model = Card
        fields = [
            "id",
            "name",
            "arcana_type",
            "suit",
            "rank",
            "upright_meaning",
            "reversed_meaning",
            "image_url",
        ]


class DrawnCardSerializer(serializers.ModelSerializer):
    card = CardSerializer(read_only=True)

    class Meta:
        model = DrawnCard
        fields = ['id', 'position', 'is_reversed', 'card']


class ReadingSerializer(serializers.ModelSerializer):
    drawn_cards = DrawnCardSerializer(many=True, read_only=True)

    class Meta:
        model = Reading
        fields = ['id', 'question', 'interpretation', 'created_at', 'drawn_cards']


class ReadingCreateSerializer(serializers.Serializer):
    question = serializers.CharField(allow_blank=False, max_length=1000)
    card_count = serializers.IntegerField(min_value=1, max_value=5, default=3)
