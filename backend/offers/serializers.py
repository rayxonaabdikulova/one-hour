from rest_framework import serializers
from accounts.serializers import UserSummarySerializer
from profiles.serializers import LocationSerializer
from skills.serializers import CategorySerializer
from .models import Offer


class OfferSerializer(serializers.ModelSerializer):
    user_detail = UserSummarySerializer(source="user", read_only=True)
    category_detail = CategorySerializer(source="category", read_only=True)
    location_detail = LocationSerializer(source="location", read_only=True)
    credits = serializers.SerializerMethodField()

    class Meta:
        model = Offer
        fields = (
            "id",
            "user",
            "user_detail",
            "category",
            "category_detail",
            "location",
            "location_detail",
            "title",
            "description",
            "duration_minutes",
            "credits",
            "service_mode",
            "available_times",
            "status",
            "created_at",
        )
        read_only_fields = ("user", "created_at")

    def get_credits(self, obj):
        return round(obj.duration_minutes / 60, 2)
