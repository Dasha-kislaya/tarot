from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Card, DrawnCard, Reading


class CardAPITests(APITestCase):
    def test_empty_card_list(self):
        response = self.client.get(reverse("card-list"))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, [])

    def test_card_list_contains_saved_card(self):
        card = create_card("The Fool", "0")

        response = self.client.get(reverse("card-list"))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data[0]["id"], card.id)
        self.assertEqual(response.data[0]["name"], "The Fool")

    def test_allowed_frontend_origin_receives_cors_header(self):
        response = self.client.get(
            reverse("card-list"),
            HTTP_ORIGIN="http://localhost:5173",
        )

        self.assertEqual(
            response["Access-Control-Allow-Origin"],
            "http://localhost:5173",
        )


class ReadingAPITests(APITestCase):
    def setUp(self):
        self.cards = [
            create_card("The Fool", "0"),
            create_card("The Magician", "1"),
            create_card("The High Priestess", "2"),
        ]

    def test_create_reading_saves_unique_cards(self):
        response = self.client.post(
            reverse("reading-create"),
            {"question": "What should I focus on?", "card_count": 3},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Reading.objects.count(), 1)
        self.assertEqual(DrawnCard.objects.count(), 3)
        self.assertEqual(len(response.data["drawn_cards"]), 3)
        self.assertEqual(
            {item["position"] for item in response.data["drawn_cards"]},
            {1, 2, 3},
        )
        self.assertEqual(
            len({item["card"]["id"] for item in response.data["drawn_cards"]}),
            3,
        )

    def test_create_reading_uses_default_card_count(self):
        response = self.client.post(
            reverse("reading-create"),
            {"question": "What should I focus on?"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(len(response.data["drawn_cards"]), 3)

    def test_create_reading_rejects_blank_question(self):
        response = self.client.post(
            reverse("reading-create"),
            {"question": "", "card_count": 1},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(Reading.objects.count(), 0)

    def test_create_reading_rejects_insufficient_cards(self):
        response = self.client.post(
            reverse("reading-create"),
            {"question": "What should I focus on?", "card_count": 5},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data["available"], 3)
        self.assertEqual(response.data["requested"], 5)
        self.assertEqual(Reading.objects.count(), 0)

    def test_reading_detail_returns_saved_reading(self):
        created = self.client.post(
            reverse("reading-create"),
            {"question": "What should I focus on?", "card_count": 1},
            format="json",
        )

        response = self.client.get(
            reverse("reading-detail", args=[created.data["id"]]),
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["question"], "What should I focus on?")
        self.assertEqual(len(response.data["drawn_cards"]), 1)

    def test_reading_detail_returns_404_for_missing_reading(self):
        response = self.client.get(reverse("reading-detail", args=[999999]))

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)


def create_card(name, rank):
    return Card.objects.create(
        name=name,
        arcana_type="major",
        rank=rank,
        upright_meaning="Upright test meaning",
        reversed_meaning="Reversed test meaning",
    )
