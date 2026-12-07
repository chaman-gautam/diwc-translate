from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.generics import RetrieveUpdateAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from .permissions import IsAdminUser
from .serializers import UserProfileSerializer
from .serializers import (
    UserProfileSerializer,
    AdminUserListSerializer,
    AdminUserDetailSerializer,
)
from django.contrib.auth import get_user_model
from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework.generics import ListAPIView, RetrieveUpdateAPIView
@api_view(["GET"])
@permission_classes([AllowAny])
def health_check(request):
    return Response(
        {
            "status": "healthy",
            "service": "document-translation-api",
            "message": "Django REST Framework is working correctly.",
        },
        status=status.HTTP_200_OK,
    )


class CurrentUserProfileView(RetrieveUpdateAPIView):
    serializer_class = UserProfileSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ["get", "patch", "head", "options"]

    def get_object(self):
        return self.request.user.profile

@api_view(["GET"])
@permission_classes([IsAdminUser])
def admin_check(request):
    return Response(
        {
            "status": "success",
            "message": "Admin access verified.",
            "admin": request.user.username,
        },
        status=status.HTTP_200_OK,
    )


User = get_user_model()


class AdminUserListView(ListAPIView):
    serializer_class = AdminUserListSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        queryset = User.objects.filter(
            is_staff=False,
            is_superuser=False,
        ).order_by("-date_joined")

        search = self.request.query_params.get("search", "").strip()

        if search:
            queryset = queryset.filter(
                Q(username__icontains=search)
                | Q(email__icontains=search)
                | Q(first_name__icontains=search)
                | Q(last_name__icontains=search)
            )

        status_filter = self.request.query_params.get("status", "").lower()

        if status_filter == "active":
            queryset = queryset.filter(is_active=True)
        elif status_filter == "inactive":
            queryset = queryset.filter(is_active=False)

        return queryset


class AdminUserDetailView(RetrieveUpdateAPIView):
    serializer_class = AdminUserDetailSerializer
    permission_classes = [IsAdminUser]
    http_method_names = ["get", "patch", "head", "options"]

    def get_queryset(self):
        return User.objects.filter(
            is_staff=False,
            is_superuser=False,
        )

    def get_object(self):
        return get_object_or_404(
            self.get_queryset(),
            pk=self.kwargs["pk"],
        )