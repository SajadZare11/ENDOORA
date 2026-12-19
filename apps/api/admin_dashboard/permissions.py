from __future__ import annotations

from rest_framework.permissions import BasePermission


class IsOperationsAdmin(BasePermission):
    def has_permission(self, request, view):
        user = request.user
        return user.is_authenticated and user.is_active and (
            user.is_superuser or (user.is_staff and user.role == "administrator")
        )


class IsSiteEditor(IsOperationsAdmin):
    def has_permission(self, request, view):
        user = request.user
        return super().has_permission(request, view) or (
            user.is_authenticated and user.is_active and user.is_staff and user.role == "editor"
        )
