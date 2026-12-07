
from django.urls import path

from . import views

urlpatterns = [
    path("health/", views.health_check, name="health-check"),
    path(
        "users/me/",
        views.CurrentUserProfileView.as_view(),
        name="current-user-profile",
    ),
    path(
        "admin/check/",
        views.admin_check,
        name="admin-check",
    ),
    path(
        "admin/users/",
        views.AdminUserListView.as_view(),
        name="admin-user-list",
    ),
    path(
        "admin/users/<int:pk>/",
        views.AdminUserDetailView.as_view(),
        name="admin-user-detail",
    ),
]
