from rest_framework import serializers
from accounts.serializers import UserSummarySerializer
from offers.serializers import OfferSerializer
from .models import HelpRequest


class HelpRequestSerializer(serializers.ModelSerializer):
    offer_detail = OfferSerializer(source="offer", read_only=True)
    requester_detail = UserSummarySerializer(source="requester", read_only=True)
    provider_detail = UserSummarySerializer(source="provider", read_only=True)
    exchange_id = serializers.SerializerMethodField()

    class Meta:
        model = HelpRequest
        fields = (
            "id",
            "offer",
            "offer_detail",
            "requester",
            "requester_detail",
            "provider",
            "provider_detail",
            "scheduled_at",
            "status",
            "message",
            "exchange_id",
            "created_at",
        )
        read_only_fields = ("requester", "provider", "status", "created_at")

    def get_exchange_id(self, obj):
        ex = getattr(obj, "exchange", None)
        return ex.id if ex else None
