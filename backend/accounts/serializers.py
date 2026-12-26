from django.contrib.auth import get_user_model
from django.db import transaction
from django.db.models import Avg, Count, Q
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken

from profiles.models import Location, Profile
from profiles.serializers import ProfileSerializer
from skills.serializers import UserSkillSerializer
from wallet.services import ensure_wallet, grant_starter_bonus

User = get_user_model()


class UserSummarySerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()
    avatar = serializers.SerializerMethodField()
    is_verified = serializers.SerializerMethodField()
    location_label = serializers.SerializerMethodField()
    rating_avg = serializers.SerializerMethodField()
    reviews_count = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = (
            "id",
            "role",
            "full_name",
            "avatar",
            "is_verified",
            "location_label",
            "rating_avg",
            "reviews_count",
        )

    def get_full_name(self, obj):
        p = getattr(obj, "profile", None)
        return p.full_name if p and p.full_name else obj.email.split("@")[0]

    def get_avatar(self, obj):
        p = getattr(obj, "profile", None)
        return p.avatar if p else ""

    def get_is_verified(self, obj):
        p = getattr(obj, "profile", None)
        return bool(p.is_verified) if p else False

    def get_location_label(self, obj):
        p = getattr(obj, "profile", None)
        if p and p.location:
            return str(p.location)
        return "Toshkent shahri"

    def get_rating_avg(self, obj):
        agg = obj.received_reviews.aggregate(avg=Avg("rating"))
        return round(agg["avg"], 1) if agg["avg"] else 0.0

    def get_reviews_count(self, obj):
        return obj.received_reviews.count()


class UserDetailSerializer(serializers.ModelSerializer):
    profile = ProfileSerializer(read_only=True)
    skills = UserSkillSerializer(source="user_skills", many=True, read_only=True)
    balance_minutes = serializers.SerializerMethodField()
    balance_credits = serializers.SerializerMethodField()
    rating_avg = serializers.SerializerMethodField()
    reviews_count = serializers.SerializerMethodField()
    completed_exchanges_count = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = (
            "id",
            "email",
            "phone",
            "role",
            "is_email_verified",
            "is_active",
            "created_at",
            "profile",
            "skills",
            "balance_minutes",
            "balance_credits",
            "rating_avg",
            "reviews_count",
            "completed_exchanges_count",
        )

    def get_balance_minutes(self, obj):
        wallet = ensure_wallet(obj)
        return wallet.balance_minutes

    def get_balance_credits(self, obj):
        wallet = ensure_wallet(obj)
        return round(wallet.balance_minutes / 60, 2)

    def get_rating_avg(self, obj):
        agg = obj.received_reviews.aggregate(avg=Avg("rating"))
        return round(agg["avg"], 1) if agg["avg"] else 0.0

    def get_reviews_count(self, obj):
        return obj.received_reviews.count()

    def get_completed_exchanges_count(self, obj):
        return (
            obj.provided_exchanges.filter(status="completed").count()
            + obj.received_exchanges.filter(status="completed").count()
        )


class PublicUserDetailSerializer(serializers.ModelSerializer):
    profile = ProfileSerializer(read_only=True)
    skills = UserSkillSerializer(source="user_skills", many=True, read_only=True)
    rating_avg = serializers.SerializerMethodField()
    reviews_count = serializers.SerializerMethodField()
    completed_exchanges_count = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = (
            "id",
            "role",
            "profile",
            "skills",
            "rating_avg",
            "reviews_count",
            "completed_exchanges_count",
        )

    def get_rating_avg(self, obj):
        agg = obj.received_reviews.aggregate(avg=Avg("rating"))
        return round(agg["avg"], 1) if agg["avg"] else 0.0

    def get_reviews_count(self, obj):
        return obj.received_reviews.count()

    def get_completed_exchanges_count(self, obj):
        return (
            obj.provided_exchanges.filter(status="completed").count()
            + obj.received_exchanges.filter(status="completed").count()
        )


class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=20)
    password = serializers.CharField(write_only=True, min_length=8)
    full_name = serializers.CharField(max_length=150)
    location_id = serializers.IntegerField(required=False, allow_null=True)
    preferred_language = serializers.ChoiceField(choices=["uz", "ru", "en"], default="uz")
    is_adult_confirmed = serializers.BooleanField(default=True)

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("Bu email allaqachon ro'yxatdan o'tgan.")
        return value.lower()

    def validate_phone(self, value):
        cleaned = value.strip()
        if User.objects.filter(phone=cleaned).exists():
            raise serializers.ValidationError("Bu telefon raqami allaqachon ro'yxatdan o'tgan.")
        return cleaned

    def validate_is_adult_confirmed(self, value):
        if not value:
            raise serializers.ValidationError("Mustaqil foydalanuvchi 18 yoshdan katta bo'lishi kerak.")
        return value

    @transaction.atomic
    def create(self, validated_data):
        location_id = validated_data.pop("location_id", None)
        full_name = validated_data.pop("full_name")
        preferred_language = validated_data.pop("preferred_language", "uz")
        validated_data.pop("is_adult_confirmed", None)

        user = User.objects.create_user(
            email=validated_data["email"],
            phone=validated_data["phone"],
            password=validated_data["password"],
            role=User.Role.USER,
            is_staff=False,
            is_superuser=False,
        )

        location = Location.objects.filter(pk=location_id).first() if location_id else Location.objects.first()
        Profile.objects.create(
            user=user,
            full_name=full_name,
            location=location,
            preferred_language=preferred_language,
        )
        grant_starter_bonus(user)
        return user


class LoginSerializer(serializers.Serializer):
    identifier = serializers.CharField(help_text="Email or phone number")
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        identifier = attrs.get("identifier", "").strip()
        password = attrs.get("password", "")

        user = User.objects.filter(Q(email__iexact=identifier) | Q(phone=identifier)).first()
        if not user or not user.check_password(password):
            raise serializers.ValidationError("Email/telefon yoki parol noto'g'ri.")
        if not user.is_active:
            raise serializers.ValidationError("Hisob vaqtincha bloklangan. Administratorga murojaat qiling.")

        refresh = RefreshToken.for_user(user)
        return {
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "user": UserDetailSerializer(user).data,
        }
