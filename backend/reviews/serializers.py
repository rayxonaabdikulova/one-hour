from rest_framework import serializers
from accounts.serializers import UserSummarySerializer
from .models import Report, Review


class ReviewSerializer(serializers.ModelSerializer):
    reviewer_detail = UserSummarySerializer(source="reviewer", read_only=True)
    reviewee_detail = UserSummarySerializer(source="reviewee", read_only=True)
    offer_title = serializers.CharField(source="exchange.request.offer.title", read_only=True)

    class Meta:
        model = Review
        fields = (
            "id",
            "exchange",
            "offer_title",
            "reviewer",
            "reviewer_detail",
            "reviewee",
            "reviewee_detail",
            "rating",
            "comment",
            "created_at",
        )
        read_only_fields = ("reviewer", "reviewee", "created_at")


class ReportSerializer(serializers.ModelSerializer):
    reporter_detail = UserSummarySerializer(source="reporter", read_only=True)
    reported_user_detail = UserSummarySerializer(source="reported_user", read_only=True)
    offer_title = serializers.SerializerMethodField()

    class Meta:
        model = Report
        fields = (
            "id",
            "reporter",
            "reporter_detail",
            "reported_user",
            "reported_user_detail",
            "offer",
            "offer_title",
            "reason",
            "status",
            "created_at",
        )
        read_only_fields = ("reporter", "status", "created_at")

    def get_offer_title(self, obj):
        return obj.offer.title if obj.offer else None
