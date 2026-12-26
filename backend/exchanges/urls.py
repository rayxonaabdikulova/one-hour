from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import AdminDisputeListView, AdminDisputeResolveView, ExchangeViewSet

router = DefaultRouter()
router.register("", ExchangeViewSet, basename="exchanges")

urlpatterns = [
    path("admin/disputes/", AdminDisputeListView.as_view(), name="admin-dispute-list"),
    path("admin/disputes/<int:pk>/resolve/", AdminDisputeResolveView.as_view(), name="admin-dispute-resolve"),
    path("", include(router.urls)),
]
