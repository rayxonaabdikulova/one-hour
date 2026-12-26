from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import CategoryListCreateView, MySkillViewSet, SkillListView

router = DefaultRouter()
router.register("my", MySkillViewSet, basename="my-skills")

urlpatterns = [
    path("categories/", CategoryListCreateView.as_view(), name="category-list"),
    path("list/", SkillListView.as_view(), name="skill-list"),
    path("", include(router.urls)),
]
