from rest_framework import serializers
from accounts.serializers import UserSummarySerializer
from .models import Exchange


class ExchangeSerializer(serializers.ModelSerializer):
    provider_detail = UserSummarySerializer(source="provider", read_only=True)
    receiver_detail = UserSummarySerializer(source="receiver", read_only=True)
    offer_title = serializers.CharField(source="request.offer.title", read_only=True)
    offer_id = serializers.IntegerField(source="request.offer_id", read_only=True)
    scheduled_at = serializers.DateTimeField(source="request.scheduled_at", read_only=True)
    actual_credits = serializers.SerializerMethodField()
    has_my_review = serializers.SerializerMethodField()

    class Meta:
        model = Exchange
        fields = (
            "id",
            "request",
            "offer_id",
            "offer_title",
            "scheduled_at",
            "provider",
            "provider_detail",
            "receiver",
            "receiver_detail",
            "actual_minutes",
            "actual_credits",
            "provider_confirmed",
            "receiver_confirmed",
            "status",
            "completed_at",
            "created_at",
            "has_my_review",
        )

    def get_actual_credits(self, obj):
        return round(obj.actual_minutes / 60, 2)

    def get_has_my_review(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return False
        return obj.reviews.filter(reviewer=request.user).exists()
