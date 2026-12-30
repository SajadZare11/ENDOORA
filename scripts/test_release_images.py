import hashlib
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from scripts import check_release_images as images


class ReleaseImageTests(unittest.TestCase):
    pins = {"api": "sha256:" + "a"*64, "web": "sha256:" + "b"*64}
    repositories = {"api": "registry.example.invalid:5000/api", "web": "example/web"}

    def test_pinned_index_rejects_modified_and_blocked_inputs(self):
        with tempfile.TemporaryDirectory() as root:
            path = Path(root) / "index.json"
            index = {"environment": "staging", "blockers": [],
                     "candidate": {key + "_digest": val for key, val in self.pins.items()}}
            def save():
                raw = json.dumps(index).encode()
                path.write_bytes(raw)
                return hashlib.sha256(raw).hexdigest()

            digest = save()
            self.assertEqual(images.image_pins(path, digest), self.pins)
            index["blockers"] = ["missing review"]
            changed = save()
            for expected in [digest, changed]:
                with self.assertRaises(ValueError):
                    images.image_pins(path, expected)
            index["blockers"] = []
            index["candidate"]["web_digest"] = "latest"
            with self.assertRaises(ValueError):
                images.image_pins(path, save())

    @patch.object(images, "local_image", side_effect=lambda ref: "web-id" if "/web@" in ref else "api-id")
    @patch.object(images.subprocess, "check_output")
    def test_local_only_and_running_comparisons(self, inspect, lookup):
        ids = images.check_images(self.pins, self.repositories, False)
        inspect.assert_not_called()
        self.assertEqual(ids["worker"], ids["api"])
        self.assertEqual(ids["login"], ids["api"])
        self.assertIn("api@" + self.pins["api"], lookup.call_args_list[0].args[0])
        nodes = "a"*64 + "\n" + "b"*64
        pair = "api-id running healthy\napi-id running healthy"
        healthy = ["endoora", nodes, pair, "web-id running healthy", "api-id running healthy", nodes, pair]
        inspect.side_effect = healthy
        self.assertEqual(images.check_images(self.pins, self.repositories, True), ids)
        self.assertEqual(inspect.call_args.args[0][-2:], nodes.split())
        self.assertIn("label=com.docker.compose.service=login", inspect.call_args_list[-2].args[0])
        for i, bad in [(0, ""), (1, ""), (2, pair.replace("healthy", "unhealthy", 1)),
                       (3, "web-id running none"), (4, "wrong-id running healthy"),
                       (4, "api-id exited healthy"), (4, "api-id running none"),
                       (5, ""), (6, pair.replace("api-id", "wrong-id", 1)), (6, "api-id running healthy")]:
            status = healthy.copy()
            status[i] = bad
            inspect.side_effect = status
            with self.assertRaises(ValueError):
                images.check_images(self.pins, self.repositories, True)
        with self.assertRaises(ValueError):
            images.check_images(self.pins, dict(self.repositories, api="api:latest"), False)
