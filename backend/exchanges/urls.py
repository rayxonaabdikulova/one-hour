from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import ExchangeViewSet

router = DefaultRouter()
router.register("", ExchangeViewSet, basename="exchanges")

urlpatterns = [
    path("", include(router.urls)),
]
