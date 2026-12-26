from django.db.models import Count, Q
from rest_framework import generics, permissions, status, viewsets
from rest_framework.response import Response

from accounts.permissions import IsAdminOrModerator
from .models import Category, Skill, UserSkill
from .serializers import CategorySerializer, SkillSerializer, UserSkillSerializer


class CategoryListCreateView(generics.ListCreateAPIView):
    serializer_class = CategorySerializer

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsAdminOrModerator()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        return Category.objects.annotate(
            offers_count=Count("offers", filter=Q(offers__status="active"))
        ).order_by("id")


class SkillListView(generics.ListAPIView):
    serializer_class = SkillSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = Skill.objects.select_related("category").all()
        category_id = self.request.query_params.get("category")
        if category_id:
            qs = qs.filter(category_id=category_id)
        return qs


class MySkillViewSet(viewsets.ModelViewSet):
    serializer_class = UserSkillSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return UserSkill.objects.filter(user=self.request.user).select_related("skill__category")

    def create(self, request, *args, **kwargs):
        skill_id = request.data.get("skill")
        proficiency = request.data.get("proficiency", UserSkill.Proficiency.INTERMEDIATE)
        if not skill_id:
            return Response({"detail": "Ko'nikmani tanlang."}, status=status.HTTP_400_BAD_REQUEST)
        obj, created = UserSkill.objects.update_or_create(
            user=request.user,
            skill_id=skill_id,
            defaults={"proficiency": proficiency},
        )
        return Response(
            UserSkillSerializer(obj).data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )
