import json
from django.contrib.auth.models import AnonymousUser
from allauth.account.models import EmailAddress
from django.contrib.auth import get_user_model
from django.core import mail
from django.core.cache import cache
from django.test.utils import override_settings
# from django.db import IntegrityError, transaction
from django.test import Client, SimpleTestCase, TestCase
from rest_framework.test import APIRequestFactory
from core.permissions import IsAdminUser
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework.exceptions import (
    APIException,
    NotFound,
    PermissionDenied,
    ValidationError,
)
from rest_framework.views import APIView

from common.exceptions import custom_exception_handler
from .models import UserProfile


class CustomExceptionHandlerTests(SimpleTestCase):
    def setUp(self):
        self.context = {"view": APIView()}

    def test_validation_error(self):
        response = custom_exception_handler(
            ValidationError({"email": ["Invalid email address."]}),
            self.context,
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data["success"], False)
        self.assertEqual(response.data["message"], "Validation failed.")
        self.assertIn("email", response.data["errors"])

    def test_permission_denied(self):
        response = custom_exception_handler(
            PermissionDenied(),
            self.context,
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(response.data["success"], False)
        self.assertEqual(
            response.data["message"],
            "You do not have permission to perform this action.",
        )

    def test_not_found(self):
        response = custom_exception_handler(
            NotFound(),
            self.context,
        )

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(response.data["success"], False)
        self.assertEqual(
            response.data["message"],
            "The requested resource was not found.",
        )

    def test_other_api_exception_preserves_status(self):
        exception = APIException("Service temporarily unavailable.")
        exception.status_code = status.HTTP_503_SERVICE_UNAVAILABLE

        response = custom_exception_handler(exception, self.context)

        self.assertEqual(
            response.status_code,
            status.HTTP_503_SERVICE_UNAVAILABLE,
        )
        self.assertEqual(response.data["success"], False)
        self.assertEqual(
            response.data["message"],
            "The request could not be completed.",
        )

    def test_unexpected_exception_hides_internal_details(self):
        exception = RuntimeError("Sensitive internal database details")

        response = custom_exception_handler(exception, self.context)

        self.assertEqual(
            response.status_code,
            status.HTTP_500_INTERNAL_SERVER_ERROR,
        )
        self.assertEqual(response.data["success"], False)
        self.assertEqual(
            response.data["message"],
            "An unexpected server error occurred.",
        )
        self.assertNotIn(
            "Sensitive internal database details",
            str(response.data),
        )


class CoreModelTests(TestCase):
    def create_user(self, username):
        return get_user_model().objects.create_user(
            username=username,
            email=f"{username}@example.com",
            password="TestPassword123!",
        )

    def test_user_profile_is_created_automatically(self):
        user = self.create_user("profile_user")

        self.assertTrue(
            UserProfile.objects.filter(user=user).exists()
        )

    # def test_team_creation_creates_owner_membership(self):
    #     owner = self.create_user("team_owner")

    #     team = create_team(
    #         name="Test Team",
    #         created_by=owner,
    #     )

    #     membership = TeamMembership.objects.get(
    #         team=team,
    #         user=owner,
    #     )

    #     self.assertEqual(
    #         membership.role,
    #         TeamMembership.Role.TEAM_ADMIN,
    #     )
    #     self.assertEqual(
    #         membership.status,
    #         TeamMembership.Status.ACTIVE,
    #     )

    # def test_updating_team_does_not_duplicate_owner_membership(self):
    #     owner = self.create_user("team_update_owner")

    #     team = create_team(
    #         name="Original Team",
    #         created_by=owner,
    #     )

    #     team.name = "Updated Team"
    #     team.save()

    #     self.assertEqual(
    #         TeamMembership.objects.filter(
    #             team=team,
    #             user=owner,
    #         ).count(),
    #         1,
    #     )

    # def test_duplicate_team_membership_is_rejected(self):
    #     owner = self.create_user("duplicate_owner")

    #     team = create_team(
    #         name="Duplicate Test Team",
    #         created_by=owner,
    #     )

    #     with self.assertRaises(IntegrityError):
    #         with transaction.atomic():
    #             TeamMembership.objects.create(
    #                 team=team,
    #                 user=owner,
    #                 role=TeamMembership.Role.TEAM_MEMBER,
    #                 status=TeamMembership.Status.ACTIVE,
    #             )

    # def test_user_cannot_submit_multiple_reviewer_applications(self):
    #     user = self.create_user("reviewer_applicant")

    #     ReviewerApplication.objects.create(
    #         user=user,
    #         expertise="Document translation",
    #     )

    #     with self.assertRaises(IntegrityError):
    #         with transaction.atomic():
    #             ReviewerApplication.objects.create(
    #                 user=user,
    #                 expertise="Another application",
    #             )


class UserProfileAPITests(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(
            username="profile_api_user",
            email="profile_api_user@example.com",
            password="TestPassword123!",
        )
        self.client = APIClient()
        self.url = "/api/users/me/"

    def test_anonymous_user_cannot_access_profile(self):
        response = self.client.get(self.url)

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN,
        )

    def test_authenticated_user_can_view_own_profile(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.get(self.url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["display_name"], "")
        self.assertEqual(response.data["preferred_language"], "en")
        self.assertEqual(response.data["username"], self.user.username)
        self.assertEqual(response.data["email"], self.user.email)
        self.assertNotIn("is_staff", response.data)

    def test_authenticated_user_can_update_own_profile(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            self.url,
            {
                "display_name": "Test User",
                "phone_number": "9876543210",
                "preferred_language": "hi",
                "timezone": "Asia/Kolkata",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.user.profile.refresh_from_db()
        self.assertEqual(self.user.profile.display_name, "Test User")
        self.assertEqual(self.user.profile.phone_number, "9876543210")
        self.assertEqual(self.user.profile.preferred_language, "hi")

    def test_account_identity_fields_are_read_only(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            self.url,
            {
                "username": "changed_username",
                "email": "changed@example.com",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.user.refresh_from_db()
        self.assertEqual(self.user.username, "profile_api_user")
        self.assertEqual(self.user.email, "profile_api_user@example.com")

    def test_profile_update_ignores_unknown_fields(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            self.url,
            {"is_staff": True},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )
        self.assertFalse(self.user.is_staff)



@override_settings(EMAIL_BACKEND='django.core.mail.backends.locmem.EmailBackend')
class EmailChangeAPITests(TestCase):
    def setUp(self):
        cache.clear()
        self.old_email = "email_old@example.com"
        self.new_email = "email_new@example.com"

        self.user = get_user_model().objects.create_user(
            username="email_change_user",
            email=self.old_email,
            password="TestPassword123!",
        )

        EmailAddress.objects.create(
            user=self.user,
            email=self.old_email,
            verified=True,
            primary=True,
        )

        self.client = Client(HTTP_HOST="localhost")
        self.client.force_login(self.user)
        mail.outbox.clear()

        self.url = "/_allauth/browser/v1/account/email"

    def test_email_change_keeps_old_email_primary_until_verification(self):
        response = self.client.post(
            self.url,
            data=json.dumps({"email": self.new_email}),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 200)

        self.user.refresh_from_db()
        self.assertEqual(self.user.email, self.old_email)

        old_address = EmailAddress.objects.get(
            user=self.user,
            email=self.old_email,
        )
        new_address = EmailAddress.objects.get(
            user=self.user,
            email=self.new_email,
        )

        self.assertTrue(old_address.verified)
        self.assertTrue(old_address.primary)
        self.assertFalse(new_address.verified)
        self.assertFalse(new_address.primary)

    def test_email_change_sends_verification_email(self):
        response = self.client.post(
            self.url,
            data=json.dumps({"email": self.new_email}),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertTrue(
            any(self.new_email in message.to for message in mail.outbox),
            msg=(
                f"Response: {response.content!r}; "
                f"Captured emails: {len(mail.outbox)}"
            ),
        )
@override_settings(
    EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend"
)
class AuthenticationAPITests(TestCase):
    def setUp(self):
        cache.clear()
        self.url_signup = "/_allauth/browser/v1/auth/signup"
        self.url_login = "/_allauth/browser/v1/auth/login"
        self.password = "TestPassword123!"
        self.client = Client(HTTP_HOST="localhost")

    def post_json(self, url, payload):
        return self.client.post(
            url,
            data=json.dumps(payload),
            content_type="application/json",
        )

    def test_signup_creates_user_with_pending_email_verification(self):
        response = self.post_json(
            self.url_signup,
            {
                "username": "signup_test_user",
                "email": "signup_test@example.com",
                "password": self.password,
            },
        )

        self.assertEqual(response.status_code, 401)
        self.assertFalse(response.json()["meta"]["is_authenticated"])
        self.assertIn(
            "verify_email",
            [flow["id"] for flow in response.json()["data"]["flows"]],
        )

        user = get_user_model().objects.get(
            username="signup_test_user"
        )
        self.assertTrue(user.is_active)

        email_address = EmailAddress.objects.get(user=user)
        self.assertEqual(email_address.email, "signup_test@example.com")
        self.assertTrue(email_address.primary)
        self.assertFalse(email_address.verified)
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)


    def test_signup_rejects_duplicate_email(self):
        existing_user = get_user_model().objects.create_user(
            username="existing_signup_user",
            email="duplicate_signup@example.com",
            password=self.password,
        )

        EmailAddress.objects.create(
            user=existing_user,
            email=existing_user.email,
            verified=True,
            primary=True,
        )

        response = self.post_json(
            self.url_signup,
            {
                "username": "new_signup_user",
                "email": "duplicate_signup@example.com",
                "password": self.password,
            },
        )

        self.assertEqual(response.status_code, 401)
        self.assertFalse(response.json()["meta"]["is_authenticated"])

        self.assertEqual(
            [flow["id"] for flow in response.json()["data"]["flows"]],
            ["login", "signup", "verify_email"],
        )

        self.assertFalse(
            get_user_model().objects.filter(
                username="new_signup_user"
            ).exists()
        )

        existing_user.refresh_from_db()
        self.assertEqual(
            existing_user.email,
            "duplicate_signup@example.com",
        )

    def test_verified_user_can_login_with_email(self):
        user = get_user_model().objects.create_user(
            username="login_test_user",
            email="login_test@example.com",
            password=self.password,
        )
        EmailAddress.objects.create(
            user=user,
            email=user.email,
            verified=True,
            primary=True,
        )

        response = self.post_json(
            self.url_login,
            {
                "email": user.email,
                "password": self.password,
            },
        )

        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json()["meta"]["is_authenticated"])
        self.assertEqual(
            response.json()["data"]["user"]["email"],
            user.email,
        )

    def test_unverified_user_cannot_login(self):
        user = get_user_model().objects.create_user(
            username="unverified_login_user",
            email="unverified_login@example.com",
            password=self.password,
        )
        EmailAddress.objects.create(
            user=user,
            email=user.email,
            verified=False,
            primary=True,
        )

        response = self.post_json(
            self.url_login,
            {
                "email": user.email,
                "password": self.password,
            },
        )

        self.assertEqual(response.status_code, 401)
        self.assertFalse(response.json()["meta"]["is_authenticated"])
        self.assertIn(
            "verify_email",
            [flow["id"] for flow in response.json()["data"]["flows"]],
        )

    def test_login_rejects_incorrect_password(self):
        user = get_user_model().objects.create_user(
            username="wrong_password_user",
            email="wrong_password@example.com",
            password=self.password,
        )
        EmailAddress.objects.create(
            user=user,
            email=user.email,
            verified=True,
            primary=True,
        )

        response = self.post_json(
            self.url_login,
            {
                "email": user.email,
                "password": "WrongPassword123!",
            },
        )

        self.assertEqual(response.status_code, 400)



import re


@override_settings(
    EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend"
)
class PasswordResetAPITests(TestCase):
    def setUp(self):
        cache.clear()
        mail.outbox.clear()

        self.old_password = "OldPassword123!"
        self.new_password = "NewPassword123!"

        self.user = get_user_model().objects.create_user(
            username="password_reset_user",
            email="password_reset@example.com",
            password=self.old_password,
        )

        EmailAddress.objects.create(
            user=self.user,
            email=self.user.email,
            verified=True,
            primary=True,
        )

        self.client = Client(HTTP_HOST="localhost")
        self.request_url = (
            "/_allauth/browser/v1/auth/password/request"
        )
        self.reset_url = (
            "/_allauth/browser/v1/auth/password/reset"
        )

    def post_json(self, url, payload):
        return self.client.post(
            url,
            data=json.dumps(payload),
            content_type="application/json",
        )

    def request_reset_key(self):
        response = self.post_json(
            self.request_url,
            {"email": self.user.email},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(mail.outbox), 1)

        match = re.search(
            r"/account/password/reset/key/([^\s/]+)",
            mail.outbox[0].body,
        )

        self.assertIsNotNone(match, "Reset key not found in email.")

        return match.group(1)

    def test_password_reset_request_sends_email(self):
        response = self.post_json(
            self.request_url,
            {"email": self.user.email},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(mail.outbox), 1)
        self.assertIn(self.user.email, mail.outbox[0].to)

    def test_password_reset_changes_password_and_requires_login(self):
        reset_key = self.request_reset_key()

        response = self.post_json(
            self.reset_url,
            {
                "key": reset_key,
                "password": self.new_password,
            },
        )

        self.assertEqual(response.status_code, 401)

        self.user.refresh_from_db()

        self.assertFalse(self.user.check_password(self.old_password))
        self.assertTrue(self.user.check_password(self.new_password))

        login_response = self.post_json(
            "/_allauth/browser/v1/auth/login",
            {
                "email": self.user.email,
                "password": self.new_password,
            },
        )

        self.assertEqual(login_response.status_code, 200)
        self.assertTrue(
            login_response.json()["meta"]["is_authenticated"]
        )

    def test_password_reset_rejects_invalid_key(self):
        response = self.post_json(
            self.reset_url,
            {
                "key": "invalid-reset-key",
                "password": self.new_password,
            },
        )

        self.assertEqual(response.status_code, 400)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password(self.old_password))
class SessionLogoutAPITests(TestCase):
    def setUp(self):
        self.password = "SessionPassword123!"

        self.user = get_user_model().objects.create_user(
            username="session_logout_user",
            email="session_logout@example.com",
            password=self.password,
        )

        EmailAddress.objects.create(
            user=self.user,
            email=self.user.email,
            verified=True,
            primary=True,
        )

        self.client = Client(HTTP_HOST="localhost")
        self.session_url = "/_allauth/browser/v1/auth/session"

    def test_logout_invalidates_authenticated_session(self):
        login_response = self.client.post(
            "/_allauth/browser/v1/auth/login",
            data=json.dumps({
                "email": self.user.email,
                "password": self.password,
            }),
            content_type="application/json",
        )

        self.assertEqual(login_response.status_code, 200)
        self.assertTrue(
            login_response.json()["meta"]["is_authenticated"]
        )

        before_logout = self.client.get(self.session_url)

        self.assertEqual(before_logout.status_code, 200)
        self.assertTrue(
            before_logout.json()["meta"]["is_authenticated"]
        )

        logout_response = self.client.delete(self.session_url)

        self.assertEqual(logout_response.status_code, 401)
        self.assertFalse(
            logout_response.json()["meta"]["is_authenticated"]
        )

        after_logout = self.client.get(self.session_url)

        self.assertEqual(after_logout.status_code, 401)
        self.assertFalse(
            after_logout.json()["meta"]["is_authenticated"]
        )

class IsAdminUserPermissionTests(TestCase):
    def setUp(self):
        self.factory = APIRequestFactory()
        self.permission = IsAdminUser()

    def test_guest_is_denied(self):
        request = self.factory.get("/api/admin/")
        request.user = AnonymousUser()

        self.assertFalse(
            self.permission.has_permission(request, None)
        )

    def test_normal_user_is_denied(self):
        user = get_user_model().objects.create_user(
            username="permission_normal_user",
            password="TempPassword123!",
        )

        request = self.factory.get("/api/admin/")
        request.user = user

        self.assertFalse(
            self.permission.has_permission(request, None)
        )

    def test_staff_only_user_is_denied(self):
        user = get_user_model().objects.create_user(
            username="permission_staff_user",
            password="TempPassword123!",
            is_staff=True,
        )

        request = self.factory.get("/api/admin/")
        request.user = user

        self.assertFalse(
            self.permission.has_permission(request, None)
        )

    def test_superuser_admin_is_allowed(self):
        user = get_user_model().objects.create_superuser(
            username="permission_admin_user",
            email="permission_admin@example.com",
            password="TempPassword123!",
        )

        request = self.factory.get("/api/admin/")
        request.user = user

        self.assertTrue(
            self.permission.has_permission(request, None)
        )



class AdminCheckAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.url = "/api/admin/check/"

    def test_guest_cannot_access_admin_endpoint(self):
        response = self.client.get(self.url)

        self.assertEqual(response.status_code, 403)

    def test_normal_user_cannot_access_admin_endpoint(self):
        user = get_user_model().objects.create_user(
            username="admin_api_test_user",
            password="TempPassword123!",
        )

        self.client.force_authenticate(user=user)
        response = self.client.get(self.url)

        self.assertEqual(response.status_code, 403)

    def test_staff_only_user_cannot_access_admin_endpoint(self):
        user = get_user_model().objects.create_user(
            username="admin_api_test_staff",
            password="TempPassword123!",
            is_staff=True,
        )

        self.client.force_authenticate(user=user)
        response = self.client.get(self.url)

        self.assertEqual(response.status_code, 403)

    def test_superuser_admin_can_access_admin_endpoint(self):
        user = get_user_model().objects.create_superuser(
            username="admin_api_test_superuser",
            email="admin_api_test_superuser@example.com",
            password="TempPassword123!",
        )

        self.client.force_authenticate(user=user)
        response = self.client.get(self.url)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["status"], "success")
        self.assertEqual(
            response.data["admin"],
            "admin_api_test_superuser",
        )


class AdminUserManagementAPITests(TestCase):
    def setUp(self):
        User = get_user_model()

        self.admin = User.objects.create_superuser(
            username="management_admin",
            email="admin@example.com",
            password="AdminPassword123!",
        )
        self.user = User.objects.create_user(
            username="regular_user",
            email="user@example.com",
            password="UserPassword123!",
            first_name="Regular",
            last_name="User",
        )

        self.client = APIClient()
        self.list_url = "/api/admin/users/"

    def test_anonymous_user_cannot_list_users(self):
        response = self.client.get(self.list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN,
        )

    def test_regular_user_cannot_list_users(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.get(self.list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN,
        )

    def test_admin_can_list_regular_users(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.get(self.list_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(
            response.data["results"][0]["username"],
            "regular_user",
        )

    def test_admin_accounts_are_excluded_from_list(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.get(self.list_url)

        usernames = [
            item["username"]
            for item in response.data["results"]
        ]

        self.assertNotIn("management_admin", usernames)

    def test_admin_can_search_users(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.get(
            self.list_url,
            {"search": "regular"},
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)

    def test_admin_can_filter_inactive_users(self):
        self.user.is_active = False
        self.user.save(update_fields=["is_active"])

        self.client.force_authenticate(user=self.admin)

        response = self.client.get(
            self.list_url,
            {"status": "inactive"},
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)

    def test_admin_can_view_user_details(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.get(
            f"{self.list_url}{self.user.pk}/"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["username"], "regular_user")

    def test_admin_can_deactivate_regular_user(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.patch(
            f"{self.list_url}{self.user.pk}/",
            {"is_active": False},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.user.refresh_from_db()
        self.assertFalse(self.user.is_active)

    def test_admin_cannot_change_user_admin_privileges(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.patch(
            f"{self.list_url}{self.user.pk}/",
            {"is_staff": True, "is_superuser": True},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.user.refresh_from_db()
        self.assertFalse(self.user.is_staff)
        self.assertFalse(self.user.is_superuser)

    def test_admin_cannot_access_another_admin_through_user_detail(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.get(
            f"{self.list_url}{self.admin.pk}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )
