from django.conf import settings
from django.db import models
from exchanges.models import Exchange


class TimeWallet(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="wallet",
    )
    balance_minutes = models.IntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "time_wallets"

    def __str__(self):
        return f"{self.user.email}: {self.balance_minutes} min"


class Transaction(models.Model):
    class TransactionType(models.TextChoices):
        EXCHANGE = "exchange", "Exchange"
        STARTER_BONUS = "starter_bonus", "Starter Bonus"
        GIFT = "gift", "Gift"
        SPONSORSHIP = "sponsorship", "Sponsorship"
        ADJUSTMENT = "adjustment", "Adjustment"

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        COMPLETED = "completed", "Completed"
        FAILED = "failed", "Failed"
        DISPUTED = "disputed", "Disputed"

    from_wallet = models.ForeignKey(
        TimeWallet,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="outgoing_transactions",
    )
    to_wallet = models.ForeignKey(
        TimeWallet,
        on_delete=models.PROTECT,
        related_name="incoming_transactions",
    )
    exchange = models.ForeignKey(
        Exchange,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="transactions",
    )
    amount_minutes = models.PositiveIntegerField()
    transaction_type = models.CharField(
        max_length=25,
        choices=TransactionType.choices,
        default=TransactionType.EXCHANGE,
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.COMPLETED,
    )
    idempotency_key = models.CharField(max_length=120, unique=True)
    note = models.CharField(max_length=255, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "transactions"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Tx #{self.id} ({self.transaction_type}: {self.amount_minutes}m)"
