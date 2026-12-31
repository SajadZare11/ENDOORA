"""Verify development and production settings without accessing private configuration."""
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest


class DevelopmentComposeTests(unittest.TestCase):
    def test_new_credentials_are_unique_and_existing_settings_survive(self):
        from scripts.init_development_env import initialize

        passwords = set()
        for _ in range(2):
            with tempfile.TemporaryDirectory() as folder:
                root = Path(folder)
                (root / ".env.example").write_bytes(Path(".env.example").read_bytes())
                initialize(root)
                current = (root / ".env").read_bytes()
                value, = [line.split(b"=", 1)[1] for line in current.splitlines()
                          if line.startswith(b"ENDOORA_DB_PASSWORD=")]
                self.assertGreaterEqual(len(value), 40)
                passwords.add(value)
                with self.assertRaises(FileExistsError):
                    initialize(root)
                self.assertEqual((root / ".env").read_bytes(), current)
        self.assertEqual(len(passwords), 2)

    def test_only_loopback_is_published_and_password_is_required(self):
        env = {k: v for k, v in os.environ.items() if not k.startswith(("ENDOORA_", "COMPOSE_"))}
        with tempfile.TemporaryDirectory() as tmp:
            empty = Path(tmp) / "empty.env"
            empty.touch()
            command = ["docker", "compose", "--env-file", str(empty), "-f", "docker-compose.yml",
                       "config", "--format", "json"]
            missing = subprocess.run(command, capture_output=True, env=env, text=True)
            self.assertNotEqual(missing.returncode, 0)
            self.assertIn("ENDOORA_DB_PASSWORD", missing.stderr)
            env["ENDOORA_DB_PASSWORD"] = "test-config-only"
            services = json.loads(subprocess.check_output(command, env=env))["services"]
        for name, port in (("postgres", 5432), ("redis", 6379)):
            with self.subTest(service=name):
                ports = services[name]["ports"]
                self.assertEqual(len(ports), 1)
                self.assertEqual(ports[0]["host_ip"], "127.0.0.1")
                self.assertEqual(ports[0]["target"], port)
                self.assertEqual(str(ports[0]["published"]), str(port))
        livekit_ports = services["livekit"]["ports"]
        self.assertEqual({(p["host_ip"], p["target"], str(p["published"]), p["protocol"]) for p in livekit_ports}, {
            ("127.0.0.1", 7880, "7880", "tcp"),
            ("127.0.0.1", 7881, "7881", "tcp"),
            ("127.0.0.1", 7882, "7882", "udp"),
        })

    def test_self_hosted_livekit_overlay_is_net_melli_safe_and_requires_secrets(self):
        with tempfile.TemporaryDirectory() as tmp:
            empty = Path(tmp) / "empty.env"
            empty.touch()
            command = [
                "docker", "compose", "--env-file", str(empty),
                "-f", "infra/docker-compose.prod.yml",
                "-f", "infra/docker-compose.livekit.yml",
                "config", "--format", "json",
            ]
            env = {k: v for k, v in os.environ.items() if not k.startswith(
                ("ENDOORA_", "AWS_", "RESTIC_", "LIVEKIT_", "ZARINPAL_", "COMPOSE_"))}
            env.update(ENDOORA_DJANGO_SECRET_KEY="test-config-only", ENDOORA_DB_PASSWORD="test-config-only")
            missing = subprocess.run(command, capture_output=True, env=env, text=True)
            self.assertNotEqual(missing.returncode, 0)
            self.assertIn("LIVEKIT_", missing.stderr)

            env.update(
                LIVEKIT_API_KEY="LKTEST0123456789",
                LIVEKIT_API_SECRET="test-only-livekit-secret-placeholder-value",
                LIVEKIT_NODE_IP="203.0.113.10",
            )
            services = json.loads(subprocess.check_output(command, env=env))["services"]
            lk = services["livekit"]
            config = lk["environment"]["LIVEKIT_CONFIG"]
            self.assertIn("stun_servers: []", config)
            self.assertIn("use_external_ip: false", config)
            self.assertIn('node_ip: "203.0.113.10"', config)
            self.assertIn("http://api:8000/api/live-classes/webhooks/livekit/", config)
            self.assertEqual({(p["target"], p["protocol"]) for p in lk["ports"]}, {(7881, "tcp"), (7882, "udp")})
            self.assertEqual(services["api"]["environment"]["LIVEKIT_URL"], "wss://endoora.ir/livekit")
            self.assertEqual(services["web"]["environment"]["NEXT_PUBLIC_LIVEKIT_URL"], "wss://endoora.ir/livekit")
            self.assertIn("BBB_SERVER_URL", services["api"]["environment"])
            self.assertIn("BBB_SHARED_SECRET", services["api"]["environment"])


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
        for service in ("web", "worker", "api", "login"):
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

    def test_login_pool_is_separate_and_shares_session_settings(self):
        login = self.services["login"]
        api = self.services["api"]
        self.assertEqual(login["deploy"]["replicas"], 2)
        self.assertEqual(login["cpu_shares"], 512)
        self.assertEqual(float(login["deploy"]["resources"]["limits"]["cpus"]), 3.0)
        self.assertEqual(login["environment"]["WEB_CONCURRENCY"], "2")
        self.assertEqual(login["environment"]["GUNICORN_THREADS"], "2")
        self.assertEqual(login["environment"]["ENDOORA_POW_REQUIRED"], "1")
        self.assertEqual(login["environment"]["ENDOORA_DB_HOST"], "pgbouncer")
        self.assertEqual(self.services["pgbouncer"]["environment"]["POOL_MODE"], "transaction")
        self.assertNotIn("container_name", login)
        self.assertNotIn("container_name", api)
        self.assertFalse(login.get("ports"))
        self.assertFalse(login.get("volumes"))
        self.assertEqual(login["environment"]["DJANGO_SETTINGS_MODULE"], "endoora_api.settings.login")
        for key in ("ENDOORA_DJANGO_SECRET_KEY", "ENDOORA_DB_HOST", "ENDOORA_DB_NAME", "ENDOORA_DB_USER",
                    "ENDOORA_DB_PASSWORD", "ENDOORA_REDIS_URL", "ENDOORA_POW_REQUIRED",
                    "ENDOORA_POW_MAX_NUMBER", "ENDOORA_POW_TTL_SECONDS", "ENDOORA_TRUST_X_REAL_IP"):
            self.assertEqual(login["environment"][key], api["environment"][key], key)
        self.assertEqual(self.services["nginx"]["depends_on"]["login"]["condition"], "service_healthy")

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
