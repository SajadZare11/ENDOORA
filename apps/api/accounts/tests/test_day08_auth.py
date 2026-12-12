from django.test import override_settings
from django.conf import settings
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import ConsentRecord, OneTimeCode, User
from accounts.services import issue_otp


class Day08RegistrationTests(APITestCase):
    def csrf(self):
        response = self.client.get(
            "/api/auth/csrf/"
        )
        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )
        return response.data["csrf_token"]

    def test_learner_can_register(self):
        token = self.csrf()

        response = self.client.post(
            "/api/auth/register/",
            {
                "email": "newlearner@example.com",
                "password": "Strong-Day8-Pass-234!",
                "role": "learner",
                "preferred_locale": "fa",
                "accept_terms": True,
                "accept_privacy": True,
            },
            format="json",
            HTTP_X_CSRFTOKEN=token,
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        user = User.objects.get(
            email="newlearner@example.com"
        )

        self.assertEqual(
            user.role,
            User.Role.LEARNER,
        )

        self.assertTrue(
            user.check_password(
                "Strong-Day8-Pass-234!"
            )
        )

        self.assertEqual(
            user.consent_records.count(),
            2,
        )
        self.assertSetEqual(
            set(
                user.consent_records.values_list(
                    "version",
                    flat=True,
                )
            ),
            {
                settings.ENDOORA_TERMS_VERSION,
                settings.ENDOORA_PRIVACY_VERSION,
            },
        )

    def test_registration_cannot_create_admin(self):
        token = self.csrf()

        response = self.client.post(
            "/api/auth/register/",
            {
                "email": "badrole@example.com",
                "password": "Strong-Day8-Pass-234!",
                "role": "administrator",
                "preferred_locale": "fa",
                "accept_terms": True,
                "accept_privacy": True,
            },
            format="json",
            HTTP_X_CSRFTOKEN=token,
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertFalse(
            User.objects.filter(
                email="badrole@example.com"
            ).exists()
        )

    def test_registration_requires_explicit_consents(self):
        token = self.csrf()

        response = self.client.post(
            "/api/auth/register/",
            {
                "email": "nonsense@example.com",
                "password": "Strong-Day8-Pass-234!",
                "role": "learner",
                "preferred_locale": "fa",
                "accept_terms": False,
                "accept_privacy": True,
            },
            format="json",
            HTTP_X_CSRFTOKEN=token,
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertFalse(
            User.objects.filter(
                email="nonsense@example.com"
            ).exists()
        )

    def test_registration_validation_error_is_bilingual(self):
        token = self.csrf()

        response = self.client.post(
            "/api/auth/register/",
            {
                "email": "not-an-email",
                "password": "short",
                "role": "learner",
                "preferred_locale": "fa",
                "accept_terms": True,
                "accept_privacy": True,
            },
            format="json",
            HTTP_X_CSRFTOKEN=token,
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertEqual(
            response.data["code"],
            "registration_validation_failed",
        )
        self.assertTrue(response.data["message_fa"])
        self.assertTrue(response.data["message_en"])


@override_settings(
    DEBUG=True,
    ENDOORA_OTP_PROVIDER="mock",
)
class Day08PasswordResetTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="reset@example.com",
            password="Old-Password-123!",
            role=User.Role.LEARNER,
        )

    def csrf(self):
        response = self.client.get(
            "/api/auth/csrf/"
        )
        return response.data["csrf_token"]

    def test_password_reset_changes_password(self):
        _record, code = issue_otp(
            self.user.email,
            OneTimeCode.Purpose.PASSWORD_RESET,
        )

        self.assertIsNotNone(code)

        token = self.csrf()

        response = self.client.post(
            "/api/auth/password-reset/confirm/",
            {
                "identifier": self.user.email,
                "code": code,
                "new_password": "New-Password-987!",
            },
            format="json",
            HTTP_X_CSRFTOKEN=token,
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.user.refresh_from_db()

        self.assertTrue(
            self.user.check_password(
                "New-Password-987!"
            )
        )

    def test_password_policy_retry_preserves_code_and_success_consumes_it(self):
        record, code = issue_otp(self.user.email, OneTimeCode.Purpose.PASSWORD_RESET)
        url = "/api/auth/password-reset/confirm/"
        payload = {"identifier": self.user.email, "code": code, "new_password": "123456789012"}
        response = self.client.post(url, payload, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data["code"], "password_policy_failed")
        record.refresh_from_db()
        self.assertIsNone(record.consumed_at)
        payload["new_password"] = "Corrected-Password-783!"
        self.assertEqual(self.client.post(url, payload, format="json").status_code, 200)
        record.refresh_from_db()
        self.assertIsNotNone(record.consumed_at)
        self.assertEqual(self.client.post(url, payload, format="json").status_code, 400)

    def test_wrong_code_attempt_is_counted_during_reset(self):
        record, code = issue_otp(self.user.email, OneTimeCode.Purpose.PASSWORD_RESET)
        bad_code = "000000" if code != "000000" else "111111"
        response = self.client.post("/api/auth/password-reset/confirm/", {
            "identifier": self.user.email, "code": bad_code, "new_password": "Replacement-927!"
        }, format="json")
        self.assertEqual(response.status_code, 400)
        record.refresh_from_db()
        self.assertEqual(record.attempts, 1)
        self.assertIsNone(record.consumed_at)

    def test_password_reset_rejects_bad_code(self):
        token = self.csrf()

        response = self.client.post(
            "/api/auth/password-reset/confirm/",
            {
                "identifier": self.user.email,
                "code": "000000",
                "new_password": "New-Password-987!",
            },
            format="json",
            HTTP_X_CSRFTOKEN=token,
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.user.refresh_from_db()

        self.assertTrue(
            self.user.check_password(
                "Old-Password-123!"
            )
        )
