from django.conf import settings
from django.db import models


class Category(models.Model):
    name_uz = models.CharField(max_length=120)
    name_ru = models.CharField(max_length=120)
    name_en = models.CharField(max_length=120)
    icon = models.CharField(max_length=50, blank=True, default="sparkles")

    class Meta:
        db_table = "categories"
        ordering = ["id"]

    def __str__(self):
        return self.name_uz


class Skill(models.Model):
    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name="skills",
    )
    name_uz = models.CharField(max_length=120)
    name_ru = models.CharField(max_length=120)
    name_en = models.CharField(max_length=120)

    class Meta:
        db_table = "skills"
        ordering = ["category", "id"]

    def __str__(self):
        return self.name_uz


class UserSkill(models.Model):
    class Proficiency(models.TextChoices):
        BEGINNER = "beginner", "Beginner"
        INTERMEDIATE = "intermediate", "Intermediate"
        EXPERT = "expert", "Expert"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="user_skills",
    )
    skill = models.ForeignKey(
        Skill,
        on_delete=models.CASCADE,
        related_name="user_skills",
    )
    proficiency = models.CharField(
        max_length=20,
        choices=Proficiency.choices,
        default=Proficiency.INTERMEDIATE,
    )

    class Meta:
        db_table = "user_skills"
        unique_together = ("user", "skill")

    def __str__(self):
        return f"{self.user.email} - {self.skill.name_uz}"
