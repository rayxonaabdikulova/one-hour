from rest_framework import serializers
from .models import Category, Skill, UserSkill


class CategorySerializer(serializers.ModelSerializer):
    offers_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Category
        fields = ("id", "name_uz", "name_ru", "name_en", "icon", "offers_count")


class SkillSerializer(serializers.ModelSerializer):
    category_name_uz = serializers.CharField(source="category.name_uz", read_only=True)
    category_name_ru = serializers.CharField(source="category.name_ru", read_only=True)
    category_name_en = serializers.CharField(source="category.name_en", read_only=True)

    class Meta:
        model = Skill
        fields = (
            "id",
            "category",
            "category_name_uz",
            "category_name_ru",
            "category_name_en",
            "name_uz",
            "name_ru",
            "name_en",
        )


class UserSkillSerializer(serializers.ModelSerializer):
    skill_detail = SkillSerializer(source="skill", read_only=True)

    class Meta:
        model = UserSkill
        fields = ("id", "skill", "skill_detail", "proficiency")
