from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import HelpRequestViewSet

router = DefaultRouter()
router.register("", HelpRequestViewSet, basename="help-requests")

urlpatterns = [
    path("", include(router.urls)),
]
