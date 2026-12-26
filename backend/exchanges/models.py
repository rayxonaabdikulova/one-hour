from django.conf import settings
from django.db import models
from help_requests.models import HelpRequest


class Exchange(models.Model):
    class Status(models.TextChoices):
        IN_PROGRESS = "in_progress", "In Progress"
        COMPLETED = "completed", "Completed"
        DISPUTED = "disputed", "Disputed"
        CANCELLED = "cancelled", "Cancelled"

    request = models.OneToOneField(
        HelpRequest,
        on_delete=models.CASCADE,
        related_name="exchange",
    )
    provider = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="provided_exchanges",
    )
    receiver = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="received_exchanges",
    )
    actual_minutes = models.PositiveIntegerField(default=60)
    provider_confirmed = models.BooleanField(default=False)
    receiver_confirmed = models.BooleanField(default=False)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.IN_PROGRESS,
    )
    completed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "exchanges"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Exchange #{self.id} ({self.status})"
