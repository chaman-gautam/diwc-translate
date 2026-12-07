from rest_framework import serializers

from .models import UserProfile


class UserProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        source="user.username",
        read_only=True,
    )
    email = serializers.EmailField(
        source="user.email",
        read_only=True,
    )
    first_name = serializers.CharField(
        source="user.first_name",
        read_only=True,
    )
    last_name = serializers.CharField(
        source="user.last_name",
        read_only=True,
    )

    class Meta:
        model = UserProfile
        fields = (
            "username",
            "email",
            "first_name",
            "last_name",
            "display_name",
            "phone_number",
            "preferred_language",
            "timezone",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "username",
            "email",
            "first_name",
            "last_name",
            "created_at",
            "updated_at",
        )




from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import UserProfile


User = get_user_model()


class AdminUserListSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = (
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "is_active",
            "date_joined",
            "last_login",
        )
        read_only_fields = fields


class AdminUserDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = (
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "is_active",
            "date_joined",
            "last_login",
        )
        read_only_fields = (
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "date_joined",
            "last_login",
        )

    def validate(self, attrs):
        forbidden_fields = {"is_staff", "is_superuser"}
        submitted_fields = forbidden_fields.intersection(
            self.initial_data.keys()
        )

        if submitted_fields:
            raise serializers.ValidationError({
                field: "This field cannot be modified through User Management."
                for field in submitted_fields
            })

        return attrs
