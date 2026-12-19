"""Render isolated production settings without starting services or reading deployment files."""
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest


class ReleaseComposeTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        temp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(temp.cleanup)
        empty = Path(temp.name) / "empty.env"
        empty.touch()
        files = ("prod", "evidence", "assets", "release")
        cls.command = ["docker", "compose", "--env-file", str(empty)]
        for name in files:
            cls.command.extend(["-f", f"infra/docker-compose.{name}.yml"])
        cls.command.extend(["config", "--format", "json"])
        cls.env = {k: v for k, v in os.environ.items() if not k.startswith(
            ("ENDOORA_", "AWS_", "RESTIC_", "LIVEKIT_", "ZARINPAL_", "COMPOSE_"))}
        cls.env.update(ENDOORA_DJANGO_SECRET_KEY="test-config-only", ENDOORA_DB_PASSWORD="test-config-only",
                       ENDOORA_API_REPOSITORY="registry.example.invalid/api",
                       ENDOORA_WEB_REPOSITORY="registry.example.invalid/web",
                       ENDOORA_API_DIGEST="sha256:" + "a" * 64, ENDOORA_WEB_DIGEST="sha256:" + "b" * 64,
                       ENDOORA_EVIDENCE_HOST_DIR=temp.name, ENDOORA_ROLLBACK_ASSETS_DIR=temp.name)
        cls.services = json.loads(subprocess.check_output(cls.command, env=cls.env))["services"]

    def test_release_uses_reviewed_references_without_build_or_pull(self):
        for service in ("web", "worker", "api"):
            app = self.services[service]
            prefix = "ENDOORA_WEB" if service == "web" else "ENDOORA_API"
            self.assertEqual(app["image"], self.env[prefix + "_REPOSITORY"] + "@" + self.env[prefix + "_DIGEST"])
            self.assertNotIn("build", app)
            self.assertEqual(app["pull_policy"], "never")
        self.assertEqual(self.services["api"]["environment"]["ENDOORA_REGISTRATION_MODE"], "closed")
        for service, path in (("api", "/app/release-evidence"), ("nginx", "/var/www/endoora/releases")):
            volume, = [v for v in self.services[service]["volumes"] if v["target"] == path]
            self.assertTrue(volume["read_only"])
            self.assertFalse(volume["bind"].get("create_host_path", False))

    def test_worker_health_uses_the_scheduled_cycle_receipt(self):
        worker = self.services["worker"]
        check = worker["healthcheck"]["test"]
        self.assertEqual(check[:4], ["CMD", "python", "-m", "core.worker_health"])
        command = worker["command"]
        self.assertEqual(command[command.index("--health-file") + 1], check[4])
        self.assertTrue(any(check[4].startswith(mount.split(":")[0] + "/") for mount in worker["tmpfs"]))
        for interval, bound in (("--interval", "--max-age"), ("--backup-interval", "--max-backup-age")):
            self.assertGreater(int(check[check.index(bound)+1]), int(command[command.index(interval)+1]))

    def test_missing_digest_stops_configuration(self):
        env = dict(self.env)
        del env["ENDOORA_WEB_DIGEST"]
        result = subprocess.run(self.command, env=env, capture_output=True)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn(b"ENDOORA_WEB_DIGEST", result.stderr)

    def test_faster_startup_checks_preserve_the_normal_interval(self):
        for name in ("api", "web"):
            health = self.services[name]["healthcheck"]
            self.assertEqual(health["start_interval"], "2s")
            self.assertEqual(health["interval"], "15s")
            self.assertEqual(self.services["nginx"]["depends_on"][name]["condition"], "service_healthy")

    def test_web_readiness_requires_a_known_pause_state(self):
        cmd, node, flag, probe = self.services["web"]["healthcheck"]["test"]
        self.assertEqual((cmd, node, flag), ("CMD", "node", "-e"))
        stub = """
globalThis.fetch = async url => {
    const [status, payload] = url.endsWith('/api/health') ?
        [200, {service: 'endoora-web'}] : JSON.parse(process.argv[1]);
    return Response.json(payload, {status});
};
"""
        for code, enabled, expected in ((200, True, 0), (200, False, 0), (503, False, 1),
                                       (200, None, 1), (200, "false", 1)):
            data = [code, {"success": True, "isEnabled": enabled}]
            with self.subTest(data=data):
                result = subprocess.run([node, flag, stub + probe, json.dumps(data)])
                self.assertEqual(result.returncode, expected)
