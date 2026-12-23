import time

from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from admin_dashboard.media_drm_service import verify_stream_signature
from admin_dashboard.models import AdminSecurityConfig, MediaDrmPolicy, MediaSyncJob
from audit.models import AuditEvent

User = get_user_model()


class MediaDrmAdminTests(TestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            email="media-admin@endoora.test",
            password="StrongPassword!123",
            role="administrator",
            is_staff=True,
            is_superuser=True,
        )
        self.learner = User.objects.create_user(
            email="learner-drm@endoora.test",
            password="StrongPassword!123",
            role="learner",
        )
        self.pin = "246810"
        cfg = AdminSecurityConfig.get_instance()
        cfg.set_pin(self.pin)

        self.client = APIClient()
        self.client.force_authenticate(user=self.admin)

    def test_overview_and_allowlisted_dry_run(self):
        overview_resp = self.client.get("/api/admin/media-drm/overview/")
        self.assertEqual(overview_resp.status_code, 200)
        data = overview_resp.json()["data"]
        self.assertIn("s3_config", data)
        self.assertGreaterEqual(len(data["presets"]), 5)

        # Reject path traversal / unknown preset
        bad_resp = self.client.post(
            "/api/admin/media-drm/sync/dry-run/",
            {"preset": "../../etc/passwd"},
            format="json",
        )
        self.assertEqual(bad_resp.status_code, 400)

        # Allowlisted preset dry-run succeeds and persists MediaSyncJob
        ok_resp = self.client.post(
            "/api/admin/media-drm/sync/dry-run/",
            {"preset": "audio", "acl": "public-read"},
            format="json",
        )
        self.assertEqual(ok_resp.status_code, 200)
        job_id = ok_resp.json()["data"]["job_id"]
        self.assertTrue(MediaSyncJob.objects.filter(pk=job_id, dry_run=True, status="completed").exists())

    def test_live_sync_requires_pin_and_health_probe(self):
        no_pin = self.client.post(
            "/api/admin/media-drm/sync/execute/",
            {"preset": "audio"},
            format="json",
        )
        self.assertEqual(no_pin.status_code, 403)

        with_pin = self.client.post(
            "/api/admin/media-drm/sync/execute/",
            {"preset": "audio", "pin": self.pin},
            format="json",
        )
        self.assertIn(with_pin.status_code, (200, 202))
        self.assertTrue(AuditEvent.objects.filter(target_model="MediaSyncJob").exists())

        probe_resp = self.client.post("/api/admin/media-drm/health-probe/", {}, format="json")
        self.assertEqual(probe_resp.status_code, 200)
        probe_data = probe_resp.json()["data"]
        self.assertEqual(len(probe_data["tiers"]), 3)
        self.assertGreaterEqual(probe_data["health_score"], 0)

    def test_drm_policy_pin_gates_and_public_endpoint(self):
        # Watermark tweak allowed without PIN
        resp = self.client.post(
            "/api/admin/media-drm/policy/",
            {
                "watermark_mode": "floating_jump",
                "watermark_opacity": 0.25,
                "watermark_jump_interval_sec": 8,
                "watermark_fields": ["name", "phone", "timestamp"],
            },
            format="json",
        )
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.json()["data"]["watermark_mode"], "floating_jump")

        # Toggling kill-switch requires PIN
        ks_no_pin = self.client.post(
            "/api/admin/media-drm/policy/",
            {"drm_kill_switch": True},
            format="json",
        )
        self.assertEqual(ks_no_pin.status_code, 403)

        ks_with_pin = self.client.post(
            "/api/admin/media-drm/policy/",
            {"drm_kill_switch": True, "signed_urls_required": True, "pin": self.pin},
            format="json",
        )
        self.assertEqual(ks_with_pin.status_code, 200)
        self.assertTrue(MediaDrmPolicy.get_instance().drm_kill_switch)

        # Public read endpoint reflects policy
        anon = APIClient()
        pub_resp = anon.get("/api/admin/media-drm/policy/public/")
        self.assertEqual(pub_resp.status_code, 200)
        self.assertTrue(pub_resp.json()["data"]["drm_kill_switch"])
        self.assertEqual(pub_resp.json()["data"]["watermark_mode"], "floating_jump")

    def test_hmac_stream_url_signing_and_verification(self):
        learner_client = APIClient()
        learner_client.force_authenticate(user=self.learner)
        resp = learner_client.post(
            "/api/admin/media-drm/sign-url/",
            {"series": "speakout", "level": "a1", "file": "unit1.mp4", "ttl_seconds": 300},
            format="json",
        )
        self.assertEqual(resp.status_code, 200)
        signed = resp.json()["data"]
        ok, _ = verify_stream_signature(
            series=signed["series"],
            level=signed["level"],
            file_name=signed["file"],
            uid=signed["uid"],
            exp=signed["exp"],
            sig=signed["sig"],
        )
        self.assertTrue(ok)

        # Tampered file rejected
        bad_file, _ = verify_stream_signature(
            series=signed["series"],
            level=signed["level"],
            file_name="unit2.mp4",
            uid=signed["uid"],
            exp=signed["exp"],
            sig=signed["sig"],
        )
        self.assertFalse(bad_file)

        # Expired token rejected
        expired, _ = verify_stream_signature(
            series=signed["series"],
            level=signed["level"],
            file_name=signed["file"],
            uid=signed["uid"],
            exp=int(time.time()) - 10,
            sig=signed["sig"],
        )
        self.assertFalse(expired)
