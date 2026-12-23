from __future__ import annotations
import json
import socket
from unittest.mock import patch
from django.test import TestCase, RequestFactory
from django.urls import reverse
from rest_framework.test import APIClient
from accounts.models import User
from security.middleware import SecurityHeadersMiddleware, InputSanitizationMiddleware, IPRateLimitMiddleware
from security.throttles import RoleBasedThrottle, BurstProtectionThrottle
from security.validators import sanitize_text_input, validate_no_injection, validate_content_length
from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.http import HttpResponse

class SecurityTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.learner = User.objects.create_user(email="learner@example.com", password="password", role="learner")
        self.admin = User.objects.create_user(email="admin@example.com", password="password", role="administrator", is_staff=True)
        self.factory = RequestFactory()
        
        # Reset IP Rate Limit Store & shared cache
        cache.clear()
        IPRateLimitMiddleware._records = {}

    def test_security_headers_present(self):
        middleware = SecurityHeadersMiddleware(lambda req: HttpResponse("OK"))
        request = self.factory.get("/")
        response = middleware(request)
        
        self.assertEqual(response["X-Content-Type-Options"], "nosniff")
        self.assertEqual(response["X-Frame-Options"], "DENY")
        self.assertEqual(response["X-XSS-Protection"], "1; mode=block")
        self.assertEqual(response["Referrer-Policy"], "strict-origin-when-cross-origin")
        self.assertEqual(response["Permissions-Policy"], "camera=(self), microphone=(self), geolocation=()")
        self.assertIn("default-src 'self'", response.get("Content-Security-Policy-Report-Only", response.get("Content-Security-Policy", "")))

    def test_xss_payload_blocked(self):
        middleware = InputSanitizationMiddleware(lambda req: HttpResponse("OK"))
        request = self.factory.post(
            "/api/test/", 
            data='{"text": "<script>alert(1)</script>"}', 
            content_type="application/json"
        )
        response = middleware(request)
        
        self.assertEqual(response.status_code, 400)
        self.assertIn("DANGEROUS_INPUT_DETECTED", response.content.decode('utf-8'))

    def test_sql_injection_blocked(self):
        middleware = InputSanitizationMiddleware(lambda req: HttpResponse("OK"))
        request = self.factory.post(
            "/api/test/", 
            data="text='; DROP TABLE users; --", 
            content_type="application/x-www-form-urlencoded"
        )
        response = middleware(request)
        
        self.assertEqual(response.status_code, 400)

    def test_clean_input_allowed(self):
        middleware = InputSanitizationMiddleware(lambda req: HttpResponse("OK"))
        request = self.factory.post(
            "/api/test/", 
            data='{"text": "Hello world"}', 
            content_type="application/json"
        )
        response = middleware(request)
        
        self.assertEqual(response.status_code, 200)

    def test_ip_rate_limit_returns_429(self):
        middleware = IPRateLimitMiddleware(lambda req: HttpResponse("OK"))
        middleware.limit = 2
        
        request = self.factory.get("/")
        request.META["REMOTE_ADDR"] = "127.0.0.1"
        
        middleware(request)
        middleware(request)
        
        response = middleware(request)
        
        self.assertEqual(response.status_code, 429)
        self.assertIn("IP_RATE_LIMIT_EXCEEDED", response.content.decode('utf-8'))
        self.assertTrue(response.has_header("Retry-After"))

    def test_role_based_throttle_rates(self):
        throttle = RoleBasedThrottle()
        
        request = self.factory.get("/")
        request.user = self.learner
        
        throttle.allow_request(request, None)
        self.assertEqual(throttle.rate, "60/minute")
        
        request.user = self.admin
        throttle.allow_request(request, None)
        self.assertEqual(throttle.rate, "500/minute")

    def test_burst_protection_throttle(self):
        throttle = BurstProtectionThrottle()
        self.assertEqual(throttle.scope, "burst_protection")
        self.assertEqual(throttle.rate, "10/second")
        
        request = self.factory.get("/")
        request.user = self.learner
        key = throttle.get_cache_key(request, None)
        self.assertTrue(key.startswith("throttle_burst_protection_"))

    def test_security_audit_requires_admin(self):
        self.client.force_authenticate(user=self.learner)
        response = self.client.get(reverse("security-audit"))
        self.assertEqual(response.status_code, 403)
        
        self.client.force_authenticate(user=self.admin)
        response = self.client.get(reverse("security-audit"))
        self.assertEqual(response.status_code, 200)
        self.assertIn("throttle_config", response.json())

    def test_security_health_public(self):
        response = self.client.get(reverse("security-health"))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "operational")

    def test_input_validators(self):
        # test sanitize_text_input
        dirty = "hello <script>bad()</script> world javascript:alert(1) onclick=foo"
        clean = sanitize_text_input(dirty)
        self.assertNotIn("<script>", clean)
        self.assertNotIn("javascript:", clean)
        self.assertNotIn("onclick=", clean)
        
        # test validate_no_injection
        with self.assertRaises(ValidationError):
            validate_no_injection("SELECT * FROM users; DROP TABLE users; --")
            
        validate_no_injection("Normal text")
        
        # test validate_content_length
        with self.assertRaises(ValidationError):
            validate_content_length("a" * 100, max_bytes=50)
            
        validate_content_length("a", max_bytes=50)

    def test_admin_django_path_exempt_from_sanitization(self):
        middleware = InputSanitizationMiddleware(lambda req: HttpResponse("OK"))
        request = self.factory.post(
            "/admin/users/", 
            data='{"text": "<script>alert(1)</script>"}', 
            content_type="application/json"
        )
        response = middleware(request)
        
        self.assertEqual(response.status_code, 200)

from django.core.management import call_command
from io import StringIO
from security.services.pen_test_runner import PenTestRunner

class PenTestRunnerTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.learner = User.objects.create_user(email="learner_pt@example.com", password="password", role="learner")
        self.admin = User.objects.create_user(email="admin_pt@example.com", password="password", role="administrator", is_staff=True)
        self.runner = PenTestRunner()
        # A local test double for the validator only. No system resolver lookup,
        # container host mapping or network connection is involved in this test.
        resolver = patch("security.validators.socket", spec=socket)
        self.dns = resolver.start()
        self.addCleanup(resolver.stop)
        self.dns.gaierror = socket.gaierror
        self.dns.gethostbyname.side_effect = {
            "127.0.0.1": "127.0.0.1",
            "169.254.169.254": "169.254.169.254",
            "example.com": "93.184.216.34",
        }.__getitem__

    def test_unavailable_dns_does_not_pass_url_validation(self):
        from security.validators import validate_external_url
        self.dns.gethostbyname.side_effect = socket.gaierror("offline")
        self.assertFalse(validate_external_url("https://example.com"))
        self.assertEqual(self.runner._probe_a10_ssrf_protection()["status"], "FAIL")

    def test_pen_test_runner_all_probes_pass(self):
        report = self.runner.run_full_scan()
        self.assertEqual(report['score'], 100)
        self.assertEqual(report['passed_count'], 10)
        self.assertEqual(report['failed_count'], 0)
        self.assertEqual(report['status'], 'PASS')
        self.assertEqual(report['certification'], 'SEC-003 Certified')
        self.assertEqual(report['total_probes'], 10)

    def test_probe_access_control(self):
        result = self.runner._probe_a01_broken_access_control()
        self.assertEqual(result['status'], 'PASS')

    def test_probe_injection_defense(self):
        result = self.runner._probe_a03_injection_defense()
        self.assertEqual(result['status'], 'PASS')

    def test_probe_audit_immutability(self):
        result = self.runner._probe_a09_security_logging()
        self.assertEqual(result['status'], 'PASS')

    def test_probe_ssrf_protection(self):
        result = self.runner._probe_a10_ssrf_protection()
        self.assertEqual(result['status'], 'PASS')

    def test_security_scanner_status_endpoint_requires_admin(self):
        self.client.force_authenticate(user=self.learner)
        response = self.client.get(reverse('security-scanner-status'))
        self.assertEqual(response.status_code, 403)
        
        self.client.force_authenticate(user=self.admin)
        response = self.client.get(reverse('security-scanner-status'))
        self.assertEqual(response.status_code, 200)
        self.assertIn('scan_id', response.json())

    def test_security_scanner_run_endpoint_requires_admin(self):
        self.client.force_authenticate(user=self.learner)
        response = self.client.post(reverse('security-scanner-run'))
        self.assertEqual(response.status_code, 403)
        
        self.client.force_authenticate(user=self.admin)
        response = self.client.post(reverse('security-scanner-run'))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['score'], 100)

    def test_run_security_scan_management_command(self):
        out = StringIO()
        call_command('run_security_scan', stdout=out)
        self.assertIn('ENDOORA SECURITY PENETRATION TEST REPORT (SEC-003)', out.getvalue())
        self.assertIn('Score:        100/100', out.getvalue())
        
        out_json = StringIO()
        call_command('run_security_scan', '--json', stdout=out_json)
        data = json.loads(out_json.getvalue())
        self.assertEqual(data['score'], 100)
        self.assertEqual(data['total_probes'], 10)


import base64
import hashlib
import time
from django.test import override_settings
from security.pow import create_pow_challenge, verify_pow_payload


def _solve_challenge_for_test(challenge: dict) -> str:
    salt = challenge["salt"]
    target = challenge["challenge"]
    for number in range(int(challenge["maxnumber"]) + 1):
        if hashlib.sha256(f"{salt}{number}".encode("utf-8")).hexdigest() == target:
            payload = {
                "algorithm": challenge["algorithm"],
                "challenge": target,
                "number": number,
                "salt": salt,
                "signature": challenge["signature"],
            }
            return base64.b64encode(json.dumps(payload).encode("utf-8")).decode("ascii")
    raise AssertionError("Challenge could not be solved within maxnumber")


class Phase1SecurityHardeningTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.factory = RequestFactory()
        self.user = User.objects.create_user(
            email="pow_user@example.com",
            password="StrongPassword123!",
            role="learner",
        )
        cache.clear()
        IPRateLimitMiddleware._records = {}

    def test_pow_challenge_endpoint_returns_no_store_altcha_payload(self):
        response = self.client.get(reverse("security-pow-challenge"))
        self.assertEqual(response.status_code, 200)
        self.assertIn("no-store", response.headers.get("Cache-Control", ""))
        data = response.json()
        self.assertEqual(data["algorithm"], "SHA-256")
        self.assertIn("?expires=", data["salt"])
        self.assertEqual(len(data["challenge"]), 64)
        self.assertEqual(len(data["signature"]), 64)
        self.assertFalse(data["required"])

    def test_pow_verify_accepts_valid_solution_and_blocks_replay_tamper_and_expiry(self):
        challenge = create_pow_challenge(max_number=500)
        token = _solve_challenge_for_test(challenge)

        ok, reason = verify_pow_payload(token)
        self.assertTrue(ok, reason)
        self.assertEqual(reason, "ok")

        # Replay of the exact same solved challenge must fail
        ok_replay, reason_replay = verify_pow_payload(token)
        self.assertFalse(ok_replay)
        self.assertEqual(reason_replay, "challenge_replayed")

        # Tampered signature must fail
        tampered = json.loads(base64.b64decode(token).decode("utf-8"))
        tampered["signature"] = "0" * 64
        ok_tamper, reason_tamper = verify_pow_payload(tampered)
        self.assertFalse(ok_tamper)
        self.assertEqual(reason_tamper, "invalid_signature")

        # Expired challenge must fail
        expired = dict(tampered)
        expired["salt"] = f"{'a' * 24}?expires={int(time.time()) - 10}"
        ok_exp, reason_exp = verify_pow_payload(expired)
        self.assertFalse(ok_exp)
        self.assertEqual(reason_exp, "challenge_expired")

    @override_settings(ENDOORA_POW_REQUIRED=True, ENDOORA_POW_MAX_NUMBER=500)
    def test_pow_enforced_on_login_otp_and_waitlist_when_enabled(self):
        # Missing PoW header rejected with bilingual 403
        for url, payload in (
            ("/api/auth/login/", {"email": "pow_user@example.com", "password": "StrongPassword123!"}),
            ("/api/auth/otp/request/", {"identifier": "pow_user@example.com", "purpose": "password_reset"}),
            ("/api/waitlist/", {"email": "waitlist_pow@example.com", "consent": True}),
        ):
            with self.subTest(url=url):
                res = self.client.post(url, data=payload, format="json")
                self.assertEqual(res.status_code, 403)
                self.assertEqual(res.json()["code"], "pow_verification_failed")
                self.assertIn("message_fa", res.json())
                self.assertIn("message_en", res.json())

        # Valid solved PoW header succeeds on login
        challenge = self.client.get(reverse("security-pow-challenge")).json()
        self.assertTrue(challenge["required"])
        token = _solve_challenge_for_test(challenge)
        login_res = self.client.post(
            "/api/auth/login/",
            data={"email": "pow_user@example.com", "password": "StrongPassword123!"},
            format="json",
            HTTP_X_ENDOORA_POW=token,
        )
        self.assertEqual(login_res.status_code, 200)

        # Valid solved PoW header succeeds on waitlist
        wl_challenge = self.client.get(reverse("security-pow-challenge")).json()
        wl_token = _solve_challenge_for_test(wl_challenge)
        wl_res = self.client.post(
            "/api/waitlist/",
            data={"email": "waitlist_pow@example.com", "consent": True},
            format="json",
            HTTP_X_ENDOORA_POW=wl_token,
        )
        self.assertIn(wl_res.status_code, (200, 201))

    @override_settings(ENDOORA_TRUST_X_REAL_IP=False)
    def test_ip_rate_limit_ignores_spoofed_x_forwarded_for(self):
        middleware = IPRateLimitMiddleware(lambda req: HttpResponse("OK"))
        middleware.limit = 1

        req1 = self.factory.get("/api/test/", HTTP_X_FORWARDED_FOR="1.1.1.1")
        req1.META["REMOTE_ADDR"] = "198.51.100.10"
        self.assertEqual(middleware(req1).status_code, 200)

        # Changing X-Forwarded-For must NOT bypass the limit
        req2 = self.factory.get("/api/test/", HTTP_X_FORWARDED_FOR="2.2.2.2")
        req2.META["REMOTE_ADDR"] = "198.51.100.10"
        self.assertEqual(middleware(req2).status_code, 429)

    @override_settings(ENDOORA_TRUST_X_REAL_IP=True)
    def test_ip_rate_limit_trusts_nginx_x_real_ip_and_exempts_health(self):
        middleware = IPRateLimitMiddleware(lambda req: HttpResponse("OK"))
        middleware.limit = 1

        # Health endpoint is always exempt
        for _ in range(3):
            health_req = self.factory.get("/api/health/", HTTP_X_REAL_IP="203.0.113.5")
            self.assertEqual(middleware(health_req).status_code, 200)

        # Distinct verified X-Real-IPs get independent buckets
        req_a1 = self.factory.get("/api/test/", HTTP_X_REAL_IP="203.0.113.5")
        req_b1 = self.factory.get("/api/test/", HTTP_X_REAL_IP="203.0.113.6")
        req_a2 = self.factory.get("/api/test/", HTTP_X_REAL_IP="203.0.113.5")
        self.assertEqual(middleware(req_a1).status_code, 200)
        self.assertEqual(middleware(req_b1).status_code, 200)
        self.assertEqual(middleware(req_a2).status_code, 429)


import threading
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core import mail
from security.malware import UploadSecurityError, scan_uploaded_file, ping_clamd
from core.tasks import dispatch_task, send_transactional_email_task, security_health_heartbeat_task
from notifications.tasks import dispatch_broadcast_batch_task
from notifications.models import Notification
from observability.error_tracking import scrub_event


def _start_mock_clamd(reply_bytes: bytes):
    """Spin up a minimal loopback mock clamd TCP server supporting zPING and zINSTREAM."""
    srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    srv.bind(("127.0.0.1", 0))
    srv.listen(5)
    port = srv.getsockname()[1]

    def _serve():
        try:
            srv.settimeout(5.0)
            conn, _ = srv.accept()
            with conn:
                conn.settimeout(5.0)
                head = conn.recv(16)
                if head.startswith(b"zPING"):
                    conn.sendall(b"PONG\x00")
                else:
                    # Drain zINSTREAM until 4-byte zero terminator
                    buf = head[len(b"zINSTREAM\x00"):]
                    while True:
                        while len(buf) < 4:
                            chunk = conn.recv(4096)
                            if not chunk:
                                break
                            buf += chunk
                        if len(buf) < 4:
                            break
                        size = int.from_bytes(buf[:4], "big")
                        buf = buf[4:]
                        if size == 0:
                            break
                        while len(buf) < size:
                            chunk = conn.recv(4096)
                            if not chunk:
                                break
                            buf += chunk
                        buf = buf[size:]
                    conn.sendall(reply_bytes)
        finally:
            srv.close()

    thread = threading.Thread(target=_serve, daemon=True)
    thread.start()
    return port, thread


class Phase2HardeningTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.learner = User.objects.create_user(
            email="phase2_learner@example.com",
            password="StrongPassword123!",
            role="learner",
        )
        self.admin = User.objects.create_user(
            email="phase2_admin@example.com",
            password="StrongPassword123!",
            role="administrator",
            is_staff=True,
        )

    def test_upload_scanner_blocks_double_extension_and_executables(self):
        double_ext = SimpleUploadedFile("essay.php.pdf", b"%PDF-1.7 test", content_type="application/pdf")
        with self.assertRaises(UploadSecurityError) as ctx:
            scan_uploaded_file(double_ext)
        self.assertEqual(ctx.exception.code, "forbidden_extension")

        exe_disguised = SimpleUploadedFile("notes.pdf", b"MZ\x90\x00\x03\x00fake-exe", content_type="application/pdf")
        with self.assertRaises(UploadSecurityError) as ctx2:
            scan_uploaded_file(exe_disguised)
        self.assertEqual(ctx2.exception.code, "executable_payload_blocked")

        php_script = SimpleUploadedFile("image.png", b"<?php system($_GET['c']); ?>", content_type="image/png")
        with self.assertRaises(UploadSecurityError) as ctx3:
            scan_uploaded_file(php_script)
        self.assertEqual(ctx3.exception.code, "script_payload_blocked")

    @override_settings(ENDOORA_STRICT_UPLOAD_MAGIC_BYTES=True)
    def test_upload_scanner_enforces_magic_bytes_when_strict(self):
        fake_pdf = SimpleUploadedFile("fake.pdf", b"plain text pretending to be pdf", content_type="application/pdf")
        with self.assertRaises(UploadSecurityError) as ctx:
            scan_uploaded_file(fake_pdf)
        self.assertEqual(ctx.exception.code, "magic_byte_mismatch")

        real_pdf = SimpleUploadedFile("real.pdf", b"%PDF-1.7\n1 0 obj\n<<>>\nendobj\n", content_type="application/pdf")
        data = scan_uploaded_file(real_pdf)
        self.assertTrue(data.startswith(b"%PDF-"))
        self.assertEqual(real_pdf.tell(), 0)

    def test_clamav_streaming_clean_infected_and_fail_closed(self):
        # 1. Clean stream
        clean_port, t1 = _start_mock_clamd(b"stream: OK\x00")
        with override_settings(
            ENDOORA_CLAMAV_ENABLED=True,
            ENDOORA_CLAMAV_HOST="127.0.0.1",
            ENDOORA_CLAMAV_PORT=clean_port,
            ENDOORA_CLAMAV_FAIL_OPEN=False,
            ENDOORA_STRICT_UPLOAD_MAGIC_BYTES=True,
        ):
            pdf = SimpleUploadedFile("clean.pdf", b"%PDF-1.7 clean", content_type="application/pdf")
            data = scan_uploaded_file(pdf)
            self.assertTrue(data.startswith(b"%PDF-"))
        t1.join(timeout=3)

        # 2. Infected stream blocked immediately
        infected_port, t2 = _start_mock_clamd(b"stream: Eicar-Signature FOUND\x00")
        with override_settings(
            ENDOORA_CLAMAV_ENABLED=True,
            ENDOORA_CLAMAV_HOST="127.0.0.1",
            ENDOORA_CLAMAV_PORT=infected_port,
            ENDOORA_CLAMAV_FAIL_OPEN=False,
        ):
            eicar = SimpleUploadedFile("eicar.txt", b"EICAR-TEST-FILE", content_type="text/plain")
            with self.assertRaises(UploadSecurityError) as ctx:
                scan_uploaded_file(eicar)
            self.assertEqual(ctx.exception.code, "malware_detected")
        t2.join(timeout=3)

        # 3. Fail-closed when clamd unreachable
        with override_settings(
            ENDOORA_CLAMAV_ENABLED=True,
            ENDOORA_CLAMAV_HOST="127.0.0.1",
            ENDOORA_CLAMAV_PORT=1,
            ENDOORA_CLAMAV_TIMEOUT_SECONDS=1,
            ENDOORA_CLAMAV_FAIL_OPEN=False,
        ):
            doc = SimpleUploadedFile("doc.txt", b"hello world", content_type="text/plain")
            with self.assertRaises(UploadSecurityError) as ctx:
                scan_uploaded_file(doc)
            self.assertEqual(ctx.exception.code, "malware_scanner_unavailable")

        # 4. Ping works against mock clamd
        ping_port, t3 = _start_mock_clamd(b"PONG\x00")
        with override_settings(ENDOORA_CLAMAV_HOST="127.0.0.1", ENDOORA_CLAMAV_PORT=ping_port):
            self.assertTrue(ping_clamd())
        t3.join(timeout=3)

    def test_celery_tasks_execute_cleanly_in_eager_mode(self):
        mail.outbox.clear()
        sent = dispatch_task(
            send_transactional_email_task,
            subject="Endoora Test",
            message="Hello learner",
            recipient_list=["phase2_learner@example.com"],
        )
        self.assertEqual(sent, 1)
        self.assertEqual(len(mail.outbox), 1)

        broadcast_res = dispatch_task(
            dispatch_broadcast_batch_task,
            title="Exam Notice",
            body="Mock starts tomorrow.",
            user_ids=[str(self.learner.id)],
            category="ASSIGNMENT",
        )
        self.assertEqual(broadcast_res["created"], 1)
        self.assertEqual(Notification.objects.filter(recipient=self.learner, title="Exam Notice").count(), 1)

        hb = security_health_heartbeat_task()
        self.assertIn("clamav_enabled", hb)
        self.assertIn("pow_required", hb)

    def test_prometheus_metrics_endpoint_authorization_and_format(self):
        metrics_url = reverse("observability:observability-metrics")

        # External / unauthenticated request with token configured must be blocked
        with override_settings(ENDOORA_METRICS_SCRAPE_TOKEN="secret-scrape-token"):
            denied = self.client.get(metrics_url)
            self.assertEqual(denied.status_code, 403)

            allowed = self.client.get(metrics_url, HTTP_AUTHORIZATION="Bearer secret-scrape-token")
            self.assertEqual(allowed.status_code, 200)
            body = allowed.content.decode("utf-8")
            self.assertIn("endoora_db_up 1", body)
            self.assertIn("endoora_redis_up 1", body)
            self.assertIn("endoora_http_requests_total", body)

        # Operations admin can always read metrics
        self.client.force_authenticate(user=self.admin)
        admin_res = self.client.get(metrics_url)
        self.assertEqual(admin_res.status_code, 200)

    def test_glitchtip_event_scrubber_redacts_secrets_and_cookies(self):
        event = {
            "request": {
                "headers": {"Authorization": "Bearer abc", "Cookie": "endoora_sessionid=123", "Accept": "application/json"},
                "cookies": {"endoora_sessionid": "123"},
                "data": {"email": "u@endoora.ir", "password": "secret", "otp_code": "123456"},
            }
        }
        scrubbed = scrub_event(event)
        self.assertEqual(scrubbed["request"]["headers"]["Authorization"], "[REDACTED]")
        self.assertEqual(scrubbed["request"]["headers"]["Cookie"], "[REDACTED]")
        self.assertEqual(scrubbed["request"]["headers"]["Accept"], "application/json")
        self.assertNotIn("cookies", scrubbed["request"])
        self.assertEqual(scrubbed["request"]["data"]["password"], "[REDACTED]")
        self.assertEqual(scrubbed["request"]["data"]["otp_code"], "[REDACTED]")
        self.assertEqual(scrubbed["request"]["data"]["email"], "u@endoora.ir")


