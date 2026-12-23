"""Guard the private PC preview against accidental exposure or reuse of production settings."""
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import Mock, patch

from scripts import private_preview as preview


def state():
    images = {k: "sha256:" + "f" * 64 for k in (*preview.IMAGES, "api", "web")}
    return dict(images=images, db="test-db", django="test-key", backup="test-archive")


class PreviewTests(unittest.TestCase):
    def test_only_local_tls_published(self):
        spec = preview.preview_spec(Path.cwd(), state())
        self.assertTrue(spec["networks"]["default"]["internal"])
        for name, service in spec["services"].items():
            self.assertEqual(service["pull_policy"], "never")
            self.assertNotIn("env_file", service)
            self.assertNotIn("container_name", service)
            if name == "nginx":
                for upstream in ("api", "web"):
                    self.assertEqual(service["depends_on"][upstream]["condition"], "service_healthy")
                    self.assertIn("healthcheck", spec["services"][upstream])
                self.assertEqual(service["ports"], ["127.0.0.1:8443:443"])
                self.assertTrue(all(v.endswith(":ro") for v in service["volumes"]))
            else:
                self.assertNotIn("ports", service)
                self.assertNotIn("networks", service)

    @patch.dict(os.environ, ENDOORA_REGISTRATION_MODE="public", ENDOORA_SUBSCRIPTION_SALES_OPEN="1",
                ENDOORA_DB_PASSWORD="external", RESTIC_REPOSITORY="external")
    def test_private_defaults_and_persistence(self):
        spec = preview.preview_spec(Path.cwd(), state())
        services = spec["services"]
        self.assertEqual(set(spec["volumes"]), {"database", "archives", "media"})
        self.assertEqual(services["postgres"]["volumes"], ["database:/var/lib/postgresql/data"])
        self.assertNotIn("tmpfs", services["postgres"])
        for name in ("api", "worker"):
            env = services[name]["environment"]
            self.assertEqual(env["ENDOORA_REGISTRATION_MODE"], "closed")
            self.assertEqual(env["ENDOORA_COMMUNITY_CLOSED"], "1")
            for key in ("SUBSCRIPTION_SALES", "BOOKING_SALES", "WALLET_TOPUPS"):
                self.assertEqual(env[f"ENDOORA_{key}_OPEN"], "0")
            self.assertEqual(env["ENDOORA_DB_PASSWORD"], "test-db")
            self.assertIn("dummy", env["DJANGO_EMAIL_BACKEND"])
        self.assertNotIn("RESTIC_PASSWORD", services["api"]["environment"])
        self.assertEqual(services["worker"]["environment"]["RESTIC_REPOSITORY"], preview.REPO)
        self.assertEqual(services["worker"]["healthcheck"]["test"][1:], preview.PROBE)

    @patch.object(preview, "certificate_due", return_value=False)
    def test_database_recovery_precedes_migrations(self, _):
        operations = []
        preview.start(lambda *args: operations.append(args))
        self.assertEqual(operations[0], ("stop", "nginx"))
        self.assertEqual(operations[1], ("up", "-d", "--no-recreate", "postgres", "redis"))
        self.assertIn("pg_isready", operations[2][-1])
        self.assertIn("redis-cli ping", operations[3][-1])
        self.assertIn("migrate", operations[4])
        services = preview.preview_spec(Path.cwd(), state())["services"]
        for service in ("web", "api"):
            self.assertIn("healthcheck", services[service])
            self.assertEqual(services["nginx"]["depends_on"][service]["condition"], "service_healthy")

    @patch.object(preview, "certificate_due", return_value=False)
    def test_failed_recovery_does_not_run_migrations_or_reopen_gateway(self, _):
        for dependency in ("postgres", "redis"):
            operations = []

            def run(*args):
                operations.append(args)
                if args[:3] == ("exec", "-T", dependency):
                    raise RuntimeError("unavailable")

            with self.assertRaisesRegex(RuntimeError, "unavailable"):
                preview.start(run)
            self.assertFalse(any("migrate" in op or "nginx" in op for op in operations[1:]))

    @patch.object(preview, "restore_check")
    def test_checkpoint_restores_the_exact_new_receipt(self, restore):
        image = state()["images"]["postgres"]
        run = Mock(return_value="a" * 64 + " " + "b" * 64 + "\n")
        preview.checkpoint(run, image)
        self.assertIn("create_repository_backup(verify=True", run.call_args.args[-1])
        restore.assert_called_once_with(run, image, "a" * 64, "b" * 64)

    @patch.object(preview, "restore_check")
    def test_failed_checkpoint_never_falls_back_to_an_older_archive(self, restore):
        run = Mock(side_effect=RuntimeError("backup failed"))
        with self.assertRaisesRegex(RuntimeError, "backup failed"):
            preview.checkpoint(run, state()["images"]["postgres"])
        restore.assert_not_called()

    @patch.object(preview.subprocess, "Popen")
    def test_restore_refuses_unrecognized_receipt(self, popen):
        for snapshot, digest in (("latest", "a" * 64), ("a" * 64, "")):
            with self.assertRaisesRegex(ValueError, "Invalid backup receipt"):
                preview.restore_check(Mock(), state()["images"]["postgres"], snapshot, digest)
        popen.assert_not_called()

    @patch.object(preview.subprocess, "run")
    @patch.object(preview.subprocess, "Popen")
    def test_restore_is_offline_and_rejects_migration_mismatch(self, popen, docker):
        reader = popen.return_value.__enter__.return_value
        reader.wait.return_value = 0
        docker.return_value = Mock(returncode=0, stdout=b"table users\nmigration old\n")
        source = Mock(side_effect=["a" * 64, "table users\nmigration current\n"])
        with self.assertRaisesRegex(ValueError, "migration history differ"):
            preview.restore_check(source, state()["images"]["postgres"], "a" * 64, "b" * 64)
        args = docker.call_args.args[0]
        self.assertEqual(args[args.index("--network") + 1], "none")
        self.assertIn("--rm", args)
        self.assertIn("--tmpfs", args)
        self.assertFalse(set(args) & {"--volume", "-v", "--mount", "-p", "--publish"})

    def test_unpinned_image_rejected(self):
        data = state()
        data["images"]["nginx"] = "nginx:latest"
        with self.assertRaises(ValueError):
            preview.preview_spec(Path.cwd(), data)

    @patch.dict(os.environ, DOCKER_HOST="ssh://example.invalid")
    def test_remote_engine_rejected(self):
        with self.assertRaises(ValueError):
            preview.local_only()

    def test_stopped_preview_does_not_initialize_during_check(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(preview, "HOME", Path(tmp)):
            with self.assertRaises(ValueError):
                preview.settings(preview.SimpleNamespace(action="check"))
            self.assertEqual(list(Path(tmp).iterdir()), [])

    def test_missing_storage_blocks_reinitialization(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(preview, "HOME", Path(tmp)):
            (Path(tmp) / "preview.ready").touch()
            with patch.object(preview.subprocess, "check_output", return_value="preview_media\npreview_archives\n"):
                with self.assertRaisesRegex(ValueError, "storage missing"):
                    preview.require_volumes("preview", preview.preview_spec(Path(tmp), state()))

    def test_runtime_refuses_wildcard_exposure_or_extra_network(self):
        spec = preview.preview_spec(Path.cwd(), state())
        image = state()["images"]["api"]
        for networks, ports in (('{"x_default":{},"x_loopback":{}}',
                                 '{"443/tcp":[{"HostIp":"0.0.0.0","HostPort":"8443"}]}'),
                                ('{"x_default":{},"x_loopback":{},"public":{}}', '{}')):
            with patch.object(preview.subprocess, "check_output", return_value=f"nginx {image} {networks} {ports}"):
                with self.assertRaisesRegex(ValueError, "Unexpected (ports|network)"):
                    preview.verify_runtime(lambda *args, **kwargs: "a b c d e f", spec, "x")
