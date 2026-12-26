from rest_framework import serializers
from .models import TimeWallet, Transaction


class TransactionSerializer(serializers.ModelSerializer):
    from_user_name = serializers.SerializerMethodField()
    from_user_email = serializers.SerializerMethodField()
    to_user_name = serializers.SerializerMethodField()
    to_user_email = serializers.SerializerMethodField()
    direction = serializers.SerializerMethodField()
    amount_credits = serializers.SerializerMethodField()

    class Meta:
        model = Transaction
        fields = (
            "id",
            "from_wallet",
            "to_wallet",
            "from_user_name",
            "from_user_email",
            "to_user_name",
            "to_user_email",
            "exchange",
            "amount_minutes",
            "amount_credits",
            "transaction_type",
            "status",
            "idempotency_key",
            "note",
            "direction",
            "created_at",
        )

    def get_from_user_name(self, obj):
        if not obj.from_wallet:
            return "BIR SOAT Tizim / Homiylik fondi"
        u = obj.from_wallet.user
        return getattr(getattr(u, "profile", None), "full_name", u.email)

    def get_from_user_email(self, obj):
        return obj.from_wallet.user.email if obj.from_wallet else None

    def get_to_user_name(self, obj):
        u = obj.to_wallet.user
        return getattr(getattr(u, "profile", None), "full_name", u.email)

    def get_to_user_email(self, obj):
        return obj.to_wallet.user.email

    def get_direction(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return "neutral"
        if obj.to_wallet.user_id == request.user.id:
            return "in"
        if obj.from_wallet and obj.from_wallet.user_id == request.user.id:
            return "out"
        return "neutral"

    def get_amount_credits(self, obj):
        return round(obj.amount_minutes / 60, 2)


class TimeWalletSerializer(serializers.ModelSerializer):
    balance_credits = serializers.SerializerMethodField()

    class Meta:
        model = TimeWallet
        fields = ("id", "balance_minutes", "balance_credits", "updated_at")

    def get_balance_credits(self, obj):
        return round(obj.balance_minutes / 60, 2)
