from rest_framework import permissions


class IsPlatformAdmin(permissions.BasePermission):
    """Only the platform administrator can manage BIR SOAT."""

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and user.is_active
            and user.role == "admin"
        )


# Backward-compatible name used across the API.
IsAdminOrModerator = IsPlatformAdmin
