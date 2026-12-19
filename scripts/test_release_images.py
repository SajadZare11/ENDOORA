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
        self.assertIn("api@" + self.pins["api"], lookup.call_args_list[0].args[0])
        healthy = ["api-id running healthy", "web-id running healthy", "api-id running healthy"]
        inspect.side_effect = healthy
        self.assertEqual(images.check_images(self.pins, self.repositories, True), ids)
        self.assertEqual(inspect.call_args.args[0][-1], "endoora-prod-worker")
        for i, bad in [(0, "api-id running unhealthy"), (1, "web-id running none"),
                       (2, "wrong-id running healthy"), (2, "api-id exited healthy"), (2, "api-id running none")]:
            status = healthy.copy()
            status[i] = bad
            inspect.side_effect = status
            with self.assertRaises(ValueError):
                images.check_images(self.pins, self.repositories, True)
        with self.assertRaises(ValueError):
            images.check_images(self.pins, dict(self.repositories, api="api:latest"), False)
