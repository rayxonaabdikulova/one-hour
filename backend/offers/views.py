from django.db.models import Q
from rest_framework import permissions, status, viewsets
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from .models import Offer
from .serializers import OfferSerializer


class OfferViewSet(viewsets.ModelViewSet):
    serializer_class = OfferSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        qs = (
            Offer.objects.select_related(
                "user__profile__location",
                "category",
                "location",
            )
            .all()
        )
        params = self.request.query_params

        mine = params.get("mine")
        user_id = params.get("user")
        is_admin = bool(
            self.request.user.is_authenticated and self.request.user.role == "admin"
        )
        include_all = params.get("all") == "1" and is_admin

        if mine == "1" and self.request.user.is_authenticated:
            qs = qs.filter(user=self.request.user)
        elif user_id:
            qs = qs.filter(user_id=user_id, status=Offer.Status.ACTIVE)
        elif not include_all:
            status_filter = params.get("status", Offer.Status.ACTIVE)
            if status_filter:
                qs = qs.filter(status=status_filter)

        category = params.get("category")
        if category:
            qs = qs.filter(category_id=category)

        location = params.get("location")
        if location:
            qs = qs.filter(location_id=location)

        district = params.get("district")
        if district:
            qs = qs.filter(location__district__icontains=district)

        service_mode = params.get("service_mode")
        if service_mode in ("online", "offline", "both"):
            if service_mode == "online":
                qs = qs.filter(service_mode__in=["online", "both"])
            elif service_mode == "offline":
                qs = qs.filter(service_mode__in=["offline", "both"])
            else:
                qs = qs.filter(service_mode="both")

        search = params.get("search")
        if search:
            qs = qs.filter(
                Q(title__icontains=search)
                | Q(description__icontains=search)
                | Q(user__profile__full_name__icontains=search)
                | Q(category__name_uz__icontains=search)
                | Q(category__name_ru__icontains=search)
                | Q(category__name_en__icontains=search)
            )

        ordering = params.get("ordering", "-created_at")
        if ordering in ("-created_at", "created_at", "duration_minutes", "-duration_minutes"):
            qs = qs.order_by(ordering)

        return qs

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def _check_owner_or_admin(self, instance):
        user = self.request.user
        is_admin = user.is_authenticated and user.role == "admin"
        if instance.user_id != user.id and not is_admin:
            raise PermissionDenied("Faqat e'lon egasi yoki administrator o'zgartira oladi.")

    def perform_update(self, serializer):
        self._check_owner_or_admin(self.get_object())
        serializer.save()

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        self._check_owner_or_admin(instance)
        return super().destroy(request, *args, **kwargs)
