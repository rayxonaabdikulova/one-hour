from django.conf import settings
from django.db import models


class Location(models.Model):
    region = models.CharField(max_length=120, default="Toshkent shahri")
    district = models.CharField(max_length=120)
    neighborhood = models.CharField(max_length=150, blank=True, default="")
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)

    class Meta:
        db_table = "locations"
        ordering = ["district", "neighborhood"]

    def __str__(self):
        if self.neighborhood:
            return f"{self.district}, {self.neighborhood}"
        return f"{self.region}, {self.district}"


class Profile(models.Model):
    class Language(models.TextChoices):
        UZ = "uz", "O'zbekcha"
        RU = "ru", "Русский"
        EN = "en", "English"

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="profile",
    )
    full_name = models.CharField(max_length=150)
    bio = models.TextField(blank=True, default="")
    avatar = models.CharField(max_length=500, blank=True, default="")
    location = models.ForeignKey(
        Location,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="profiles",
    )
    preferred_language = models.CharField(
        max_length=5,
        choices=Language.choices,
        default=Language.UZ,
    )
    is_verified = models.BooleanField(default=False)

    class Meta:
        db_table = "profiles"

    def __str__(self):
        return self.full_name or self.user.email
