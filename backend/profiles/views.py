import os
import uuid
from django.conf import settings
from django.core.files.storage import default_storage
from django.db.models import Count, Q
from rest_framework import generics, permissions, status
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Location, Profile
from .serializers import LocationSerializer, ProfileSerializer

ALLOWED_AVATAR_EXTS = {".jpg", ".jpeg", ".png", ".webp"}
MAX_AVATAR_BYTES = 3 * 1024 * 1024  # 3 MB


class LocationListView(generics.ListAPIView):
    serializer_class = LocationSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return Location.objects.annotate(
            offers_count=Count("offers", filter=Q(offers__status="active"))
        ).order_by("district", "neighborhood")


class MyProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = ProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        profile, _ = Profile.objects.get_or_create(
            user=self.request.user,
            defaults={"full_name": self.request.user.email.split("@")[0]},
        )
        return profile


class MyAvatarUploadView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        file_obj = request.FILES.get("avatar")
        if not file_obj:
            return Response({"detail": "Rasm faylini tanlang."}, status=status.HTTP_400_BAD_REQUEST)
        if file_obj.size > MAX_AVATAR_BYTES:
            return Response({"detail": "Rasm hajmi 3 MB dan oshmasligi kerak."}, status=status.HTTP_400_BAD_REQUEST)

        ext = os.path.splitext(file_obj.name)[1].lower()
        if ext not in ALLOWED_AVATAR_EXTS:
            return Response({"detail": "Faqat JPG, PNG yoki WEBP rasm yuklash mumkin."}, status=status.HTTP_400_BAD_REQUEST)

        filename = f"avatars/user_{request.user.id}_{uuid.uuid4().hex[:10]}{ext}"
        saved_path = default_storage.save(filename, file_obj)
        media_url = request.build_absolute_uri(f"{settings.MEDIA_URL}{saved_path}")

        profile, _ = Profile.objects.get_or_create(
            user=request.user,
            defaults={"full_name": request.user.email.split("@")[0]},
        )
        profile.avatar = media_url
        profile.save(update_fields=["avatar"])
        return Response(ProfileSerializer(profile).data)
