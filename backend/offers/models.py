from django.conf import settings
from django.db import models
from profiles.models import Location
from skills.models import Category


class Offer(models.Model):
    class ServiceMode(models.TextChoices):
        ONLINE = "online", "Online"
        OFFLINE = "offline", "Offline"
        BOTH = "both", "Online & Offline"

    class Status(models.TextChoices):
        ACTIVE = "active", "Active"
        PAUSED = "paused", "Paused"
        CLOSED = "closed", "Closed"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="offers",
    )
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="offers",
    )
    location = models.ForeignKey(
        Location,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="offers",
    )
    title = models.CharField(max_length=200)
    description = models.TextField()
    duration_minutes = models.PositiveIntegerField(default=60)
    service_mode = models.CharField(
        max_length=20,
        choices=ServiceMode.choices,
        default=ServiceMode.BOTH,
    )
    available_times = models.CharField(max_length=255, blank=True, default="")
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.ACTIVE,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "offers"
        ordering = ["-created_at"]

    def __str__(self):
        return self.title
