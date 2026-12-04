from django.contrib import admin

from .models import Card, DrawnCard, Reading

admin.site.register(Card)
admin.site.register(Reading)
admin.site.register(DrawnCard)
