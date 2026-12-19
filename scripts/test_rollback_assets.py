import io
import tarfile
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from scripts import rollback_assets as assets


def files(*items):
    stream = io.BytesIO()
    with tarfile.open(fileobj=stream, mode="w") as archive:
        for name, value in items:
            info = tarfile.TarInfo(name)
            if value is None:
                info.type = tarfile.SYMTYPE
                info.linkname = "/outside"
            else:
                info.size = len(value)
            archive.addfile(info, io.BytesIO(value))
    stream.seek(0)
    return assets.read_files(stream)


class RollbackAssetTests(unittest.TestCase):
    base = [("chunks/abc.js", b"script"), ("build-A/_buildManifest.js", b"manifest")]

    def test_only_public_scripts_styles_and_manifests(self):
        actual = files(*self.base, ("chunks/a.css", b"css"), ("chunks/a.js.map", b"debug"))
        self.assertEqual(actual, dict(self.base, **{"chunks/a.css": b"css"}))

    def test_rejects_bad_names_links_duplicates_and_incomplete_builds(self):
        for name, value in [("../unsafe.js", b"x"), ("chunks/abc.js", b"again"),
                            ("chunks/sub/unsafe.css", b"x"), ("chunks/private.env", b"x"),
                            ("chunks/link.js", None), ("chunks/empty.js", b"")]:
            with self.subTest(name=name), self.assertRaises(ValueError):
                files(*self.base, (name, value))
        with self.assertRaises(ValueError):
            files(self.base[0])

    def test_immutable_files_cannot_disagree_or_collide(self):
        for other in ({"chunks/abc.js": b"changed"}, {"chunks/ABC.js": b"script"}, dict(self.base)):
            with self.assertRaises(ValueError):
                assets.differences(dict(self.base), other)

    def test_publishes_only_differences_and_never_overwrites(self):
        with tempfile.TemporaryDirectory() as root:
            target = Path(root) / "new"
            first, second = dict(self.base), dict(self.base)
            first["chunks/new.js"] = b"new"
            second["chunks/old.js"] = b"old"
            with patch.object(assets, "read_image", side_effect=[first, second]):
                checks = assets.prepare("one", "two", target)
                with self.assertRaises(ValueError):
                    assets.prepare("one", "two", target)
            self.assertEqual(list(checks["candidate"]), ["chunks/new.js"])
            self.assertEqual(list(checks["previous"]), ["chunks/old.js"])
            chunks = target / "_next/static/chunks"
            self.assertEqual((chunks / "old.js").read_bytes(), b"old")
            self.assertFalse((chunks / "abc.js").exists())
            self.assertFalse((target / "_next/static/build-A").exists())
