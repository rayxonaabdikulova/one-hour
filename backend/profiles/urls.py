from django.urls import path
from .views import LocationListView, MyAvatarUploadView, MyProfileView

urlpatterns = [
    path("locations/", LocationListView.as_view(), name="location-list"),
    path("me/", MyProfileView.as_view(), name="my-profile"),
    path("me/avatar/", MyAvatarUploadView.as_view(), name="my-avatar-upload"),
]
