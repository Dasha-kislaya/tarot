from django.urls import path
from .views import card_list, create_reading, reading_detail

urlpatterns = [
    path('cards/', card_list, name='card-list'),
    path('readings/', create_reading, name='reading-create'),
    path('readings/<int:reading_id>/', reading_detail, name='reading-detail'),
]