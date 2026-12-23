"""Guard staging isolation, image verification and refusal to overwrite state."""
import hashlib
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from scripts import private_staging as staging
from scripts import private_preview as preview


def fixture(root):
    files = {"images.tar": b"not a real tar", "infra/nginx/conf.d/endoora.conf": b"example"}
    for name, data in files.items():
        path = root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
    source = "sha256:" + "a" * 64
    entries = {role: {"source": source, "tag": f"endoora-staging/{role}:" + source[7:],
                      "config": "sha256:" + "b" * 64, "manifest": "sha256:" + "c" * 64,
                      "layers": ["same"]} for role in staging.ROLES}
    hashes = {name: hashlib.sha256(data).hexdigest() for name, data in files.items()}
    (root / "bundle.json").write_text(json.dumps({"format": 1, "files": hashes, "images": entries}))
    return entries


class StagingTests(unittest.TestCase):
    def test_dedicated_private_origin_and_separate_state(self):
        site = staging.SITE
        self.assertNotEqual(site.home, preview.PC.home)
        self.assertNotEqual(site.cert, preview.PC.cert)
        self.assertEqual(site.origin, "https://127.0.0.1:9443")
        self.assertEqual(preview.PC.origin, preview.ORIGIN)
        spec = preview.preview_spec(site.home, dict(
            images={key: "sha256:" + "a" * 64 for key in staging.ROLES},
            django="test", db="test", backup="test"), site)
        self.assertTrue(spec["networks"]["default"]["internal"])
        services = spec["services"]
        self.assertEqual([v["ports"] for v in services.values() if "ports" in v],
                         [["127.0.0.1:9443:443"]])
        for key in ("api", "worker"):
            env = services[key]["environment"]
            self.assertEqual(env["ENDOORA_PUBLIC_ORIGIN"], site.origin)
            self.assertEqual(env["ENDOORA_REGISTRATION_MODE"], "closed")
            self.assertEqual(env["ENDOORA_SUBSCRIPTION_SALES_OPEN"], "0")
        self.assertEqual(services["web"]["environment"]["ENDOORA_PUBLIC_URL"], site.origin)

    def test_remote_launcher_rejects_options_and_unexpected_certificate(self):
        from scripts.connect_private_staging import connect
        with patch("socket.socket"), patch("subprocess.check_output", return_value=b"not a certificate") as read:
            for value in ("-F", "name;command", "two words", ""):
                with self.assertRaisesRegex(ValueError, "alias"):
                    connect(value)
            read.assert_not_called()
            with self.assertRaisesRegex(ValueError, "certificate"):
                connect("endoora-stage")
            self.assertIn("StrictHostKeyChecking=yes", read.call_args.args[0])
            self.assertIn("BatchMode=yes", read.call_args.args[0])

    def test_tampering_aborts_before_docker(self):
        with tempfile.TemporaryDirectory() as temp, patch.object(staging.subprocess, "run") as run:
            root = Path(temp)
            entries = fixture(root)
            self.assertEqual(staging.verify_bundle(root), entries)
            (root / "images.tar").write_bytes(b"corrupt")
            with self.assertRaisesRegex(ValueError, "mismatch"):
                staging.initialize(preview.Site(root / "state", 9443, "test"), root)
            run.assert_not_called()

    def test_extra_gateway_files_are_refused(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            fixture(root)
            (root / "infra/nginx/conf.d/extra.conf").touch()
            with self.assertRaisesRegex(ValueError, "gateway configuration"):
                staging.verify_bundle(root)

    def test_existing_state_cannot_be_overwritten_or_imported_from_pc(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            site = preview.Site(root, 9443, "test")
            path = root / "state.json"
            path.write_text('{"project":"endoora-preview-111111111111"}')
            with self.assertRaisesRegex(ValueError, "already exists"):
                staging.initialize(site, root)
            with self.assertRaisesRegex(ValueError, "dedicated"):
                staging.read_state(site)

    def test_layer_or_identity_mismatch_blocks_startup(self):
        with tempfile.TemporaryDirectory() as temp:
            entries = fixture(Path(temp))
            image = {"Id": entries["api"]["config"], "Os": "linux", "Architecture": "amd64",
                     "RootFS": {"Layers": ["same"]}}
            with patch.object(staging.subprocess, "check_output",
                              side_effect=lambda *a, **kw: json.dumps([image])):
                self.assertEqual(set(staging.resolve(entries)), staging.ROLES)
                image["RootFS"]["Layers"] = ["different"]
                with self.assertRaisesRegex(ValueError, "layers"):
                    staging.resolve(entries)
                image["Id"] = "sha256:" + "e" * 64
                with self.assertRaisesRegex(ValueError, "Unrecognized"):
                    staging.resolve(entries)

    @patch.object(preview.subprocess, "check_output", return_value="")
    def test_lost_staging_volume_stops_boot(self, _):
        with tempfile.TemporaryDirectory() as temp:
            site = preview.Site(Path(temp), 9443, "test")
            (site.home / "stage.ready").touch()
            with self.assertRaisesRegex(ValueError, "storage missing"):
                preview.require_volumes("stage", {"volumes": {"media": {}}}, site)
