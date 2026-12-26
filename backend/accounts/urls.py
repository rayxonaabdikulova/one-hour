from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    AdminDashboardStatsView,
    AdminUserActionView,
    AdminUserListView,
    ChangePasswordView,
    EmailVerifyConfirmView,
    EmailVerifyRequestView,
    LoginView,
    MeView,
    PasswordResetConfirmView,
    PasswordResetRequestView,
    PublicStatsView,
    PublicUserDetailView,
    RegisterView,
)

urlpatterns = [
    path("register/", RegisterView.as_view(), name="auth-register"),
    path("login/", LoginView.as_view(), name="auth-login"),
    path("refresh/", TokenRefreshView.as_view(), name="auth-refresh"),
    path("me/", MeView.as_view(), name="auth-me"),
    path("verify-email/request/", EmailVerifyRequestView.as_view(), name="email-verify-request"),
    path("verify-email/confirm/", EmailVerifyConfirmView.as_view(), name="email-verify-confirm"),
    path("password-reset/request/", PasswordResetRequestView.as_view(), name="password-reset-request"),
    path("password-reset/confirm/", PasswordResetConfirmView.as_view(), name="password-reset-confirm"),
    path("change-password/", ChangePasswordView.as_view(), name="change-password"),
    path("stats/", PublicStatsView.as_view(), name="public-stats"),
    path("users/<int:pk>/", PublicUserDetailView.as_view(), name="public-user-detail"),
    path("admin/stats/", AdminDashboardStatsView.as_view(), name="admin-stats"),
    path("admin/users/", AdminUserListView.as_view(), name="admin-users"),
    path("admin/users/<int:pk>/action/", AdminUserActionView.as_view(), name="admin-user-action"),
]
