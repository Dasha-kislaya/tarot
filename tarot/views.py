import random

from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Card, DrawnCard, Reading
from .serializers import (
    CardSerializer,
    ReadingCreateSerializer,
    ReadingSerializer,
)


@api_view(["GET"])
def card_list(request):
    cards = Card.objects.order_by("id")
    serializer = CardSerializer(cards, many=True)
    return Response(serializer.data)


@api_view(["POST"])
@transaction.atomic
def create_reading(request):
    input_serializer = ReadingCreateSerializer(data=request.data)
    input_serializer.is_valid(raise_exception=True)
    card_count = input_serializer.validated_data["card_count"]
    cards = list(Card.objects.all())
    if len(cards) < card_count:
        return Response(
            {
                "error": "Недостаточно карт в базе",
                "requested": card_count,
                "available": len(cards),
            },
            status=status.HTTP_400_BAD_REQUEST,
        )
    selected_cards = random.sample(cards, card_count)
    reading = Reading.objects.create(
        question=input_serializer.validated_data["question"]
    )
    for position, card in enumerate(selected_cards, start=1):
        DrawnCard.objects.create(
            reading=reading,
            card=card,
            position=position,
            is_reversed=random.choice([True, False]),
        )
    output_serializer = ReadingSerializer(reading)
    return Response(output_serializer.data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
def reading_detail(request, reading_id):
    reading = get_object_or_404(
        Reading.objects.prefetch_related("drawn_cards__card"),
        id=reading_id,
    )
    serializer = ReadingSerializer(reading)
    return Response(serializer.data)
