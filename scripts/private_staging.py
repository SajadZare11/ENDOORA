"""Start a closed staging environment using only a verified local image bundle."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import secrets
import subprocess

if __package__:
    from . import private_preview as preview
else:
    import private_preview as preview

ROOT = Path(__file__).resolve().parents[1]
SITE = preview.Site(preview.HOME.parent / "EndooraStaging", 9443, "Private staging")
ROLES = {"api", "web", "postgres", "redis", "nginx"}


def verify_bundle(root):
    manifest = json.loads((root / "bundle.json").read_text(encoding="utf8"))
    if manifest.get("format") != 1 or set(manifest["images"]) != ROLES:
        raise ValueError("Incomplete staging bundle")
    files = manifest["files"]
    if "images.tar" not in files or "infra/nginx/conf.d/endoora.conf" not in files:
        raise ValueError("Missing staging files")
    conf = root / "infra/nginx/conf.d"
    if conf.is_symlink() or {p.name for p in conf.iterdir()} != {"endoora.conf"}:
        raise ValueError("Unexpected gateway configuration")
    for name, expected in files.items():
        path = root / name
        if path.is_symlink() or root.resolve() not in path.resolve().parents:
            raise ValueError("Invalid bundle path")
        digest = hashlib.sha256()
        with path.open("rb") as stream:
            for block in iter(lambda: stream.read(1024 * 1024), b""):
                digest.update(block)
        if digest.hexdigest() != expected:
            raise ValueError(f"Staging file mismatch: {name}")
    for role, item in manifest["images"].items():
        if not re.fullmatch("sha256:[0-9a-f]{64}", item["source"]):
            raise ValueError("Invalid image identity")
        if item["tag"] != f"endoora-staging/{role}:" + item["source"][7:]:
            raise ValueError("Unexpected staging tag")
    return manifest["images"]


def resolve(entries, locked=None):
    pins = {}
    for role, item in entries.items():
        # Subsequent exports may legitimately move a local tag. Check the saved ID.
        reference = item["tag"] if locked is None else locked[role]
        if locked is not None and not re.fullmatch("sha256:[0-9a-f]{64}", reference):
            raise ValueError("Invalid saved image")
        image = json.loads(subprocess.check_output(["docker", "image", "inspect", "--", reference]))[0]
        if (image["Os"], image["Architecture"]) != ("linux", "amd64"):
            raise ValueError("Use a Linux x86-64 Docker engine")
        # Docker stores a platform manifest, a multi-platform index or a config ID.
        if image["Id"] not in (item["source"], item["manifest"], item["config"]):
            raise ValueError(f"Unrecognized {role} image")
        if image["RootFS"]["Layers"] != item["layers"]:
            raise ValueError(f"Unexpected {role} layers")
        pins[role] = image["Id"]
    return pins


def initialize(site, root):
    home = site.home
    if home.exists() and any(home.iterdir()):
        raise ValueError("Staging state already exists. Use up to reuse it.")
    entries = verify_bundle(root)
    engine = subprocess.check_output(["docker", "info", "--format", "{{.OSType}}/{{.Architecture}}"],
                                     text=True).strip()
    if engine not in {"linux/x86_64", "linux/amd64"}:
        raise ValueError("Expected a Linux x86-64 Docker engine")
    subprocess.run(["docker", "image", "load", "--input", str(root / "images.tar")], check=True)
    state = {"images": resolve(entries), "project": "endoora-stage-" + secrets.token_hex(6),
             **{key: secrets.token_urlsafe(55) for key in ("db", "django", "backup")}}
    home.mkdir(mode=0o700, parents=True, exist_ok=True)
    with open(home / "state.json", "x", encoding="utf8",
              opener=lambda name, flags: os.open(name, flags, 0o600)) as f:
        json.dump(state, f)
    return state


def read_state(site):
    state = json.loads((site.home / "state.json").read_text(encoding="utf8"))
    if not re.fullmatch("endoora-stage-[0-9a-f]{12}", state["project"]):
        raise ValueError("Expected a dedicated staging project")
    return state


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("verify", "init", "up", "check", "open", "checkpoint",
                                          "restore-check", "stop"))
    action = parser.parse_args().action
    if action == "verify":
        verify_bundle(ROOT)
        print("PASS staging package checksums")
        return
    preview.local_only()
    if action == "init":
        state = initialize(SITE, ROOT)
        action = "up"
    else:
        state = read_state(SITE)
    if action in ("up", "open") and state["images"] != resolve(verify_bundle(ROOT), state["images"]):
        raise ValueError("Different staging release. Keep the current volumes and state.")
    preview.operate(action, state, SITE)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError, subprocess.CalledProcessError) as exc:
        raise SystemExit(f"Staging stopped: {exc}") from None
