"""Build an offline staging kit from the five images in the checked PC preview."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tarfile
import zipfile

from private_preview import HOME, local_only
from private_release_stack import ROOT
from rollback_assets import local_image

ROLES = {"api", "web", "redis", "postgres", "nginx"}
FILES = (
    "scripts/private_preview.py", "scripts/private_release_stack.py",
    "scripts/check_launch_site.py", "scripts/rollback_assets.py",
    "scripts/connect_private_staging.py", "scripts/private_staging.py", "infra/nginx/nginx.conf",
    "infra/nginx/conf.d/endoora.conf", "docs/operations/PRIVATE_STAGING.md",
)


def checksum(path):
    digest = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def export(destination):
    local_only()
    subprocess.run([sys.executable, str(ROOT / "scripts/private_preview.py"), "check"], check=True)
    pins = json.loads((HOME / "preview.json").read_text(encoding="utf8"))["images"]
    if set(pins) != ROLES:
        raise ValueError("Expected exactly five preview images")
    destination.mkdir(mode=0o700, parents=True, exist_ok=False)
    entries = {}
    for role, image in sorted(pins.items()):
        if local_image(image) != image:
            raise ValueError("Image identity changed")
        info = json.loads(subprocess.check_output(["docker", "image", "inspect", image]))[0]
        if (info["Os"], info["Architecture"]) != ("linux", "amd64"):
            raise ValueError("Expected Linux x86-64 images")
        for value in info["Config"].get("Env") or []:
            if any(name in value.partition("=")[0].upper() for name in ("PASSWORD", "SECRET", "TOKEN", "PRIVATE_KEY")):
                raise ValueError("Unexpected credential setting in image")
        tag = f"endoora-staging/{role}:{image.split(':')[1]}"
        subprocess.run(["docker", "image", "tag", image, tag], check=True)
        entries[role] = {"source": image, "tag": tag, "layers": info["RootFS"]["Layers"]}
    archive = destination / "images.tar"
    subprocess.run(["docker", "image", "save", "--platform", "linux/amd64", "-o", str(archive),
                    *(item["tag"] for item in entries.values())], check=True)
    (destination / "source.json").write_text(json.dumps(entries, indent=2), encoding="utf8")
    print("Local images exported", archive.stat().st_size, flush=True)

def finalize(destination):
    entries = json.loads((destination / "source.json").read_text(encoding="utf8"))
    with tarfile.open(destination / "images.tar") as archive:
        index = json.load(archive.extractfile("index.json"))
        rows = json.load(archive.extractfile("manifest.json"))
        by_tag = {m.get("annotations", {}).get("org.opencontainers.image.ref.name"): m
                  for m in index["manifests"]}
        if set(entries) != ROLES or sorted(t for row in rows for t in row["RepoTags"]) != sorted(
                v["tag"] for v in entries.values()):
            raise ValueError("Unexpected image tags in export")
        for item in entries.values():
            name = item["tag"].split(":")[1]
            manifest = by_tag[name]["digest"]
            item["manifest"] = manifest
            config = json.load(archive.extractfile("blobs/sha256/" + manifest[7:]))["config"]["digest"]
            item["config"] = config
            info = json.load(archive.extractfile("blobs/sha256/" + config[7:]))
            if info["rootfs"]["diff_ids"] != item["layers"]:
                raise ValueError("Image changed during export")
    for name in FILES:
        target = destination / name
        target.parent.mkdir(exist_ok=True, parents=True)
        target.write_bytes((ROOT / name).read_bytes())
    launchers = []
    for action in ("open", "stop"):
        name = action.title() + " staging.cmd"
        launchers.append(name)
        (destination / name).write_text(
            '@echo off\nsetlocal\ncd /d "%~dp0"\n'
            f'python scripts\\private_staging.py {action}\n'
            'if errorlevel 1 (\n  echo Check the error above.\n  pause\n  exit /b 1\n)\n',
            encoding="utf8")
    files = {name: checksum(destination / name) for name in (*FILES, *launchers, "images.tar", "source.json")}
    (destination / "bundle.json").write_text(json.dumps(
        {"format": 1, "images": entries, "files": files}, indent=2), encoding="utf8")
    print("Checked", len(files), "files in", destination)


def package(destination):
    """Only archive the allowlisted kit, never local state or Python caches."""
    output = destination.with_name(destination.name + ".zip")
    manifest = (destination / "bundle.json").read_text(encoding="utf8")
    names = set(json.loads(manifest)["files"])
    allowed = {*FILES, "Open staging.cmd", "Stop staging.cmd", "images.tar", "source.json"}
    if names != allowed:
        raise ValueError("Unknown staging files")
    with zipfile.ZipFile(output, "x", compression=zipfile.ZIP_STORED) as archive:
        for name in sorted(names | {"bundle.json"}):
            source = destination / name
            if source.is_symlink() or destination.resolve() not in source.resolve().parents:
                raise ValueError("Unexpected staging path")
            archive.write(source, name)
    digest = checksum(output)
    with output.with_suffix(".zip.sha256").open("x", encoding="ascii") as f:
        f.write(f"{digest}  {output.name}\n")
    print("Private archive", output, digest)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    args = parser.parse_args()
    destination = args.destination.resolve()
    if ROOT in destination.parents or ROOT == destination:
        raise SystemExit("Choose a new private folder outside the repository")
    export(destination)
    finalize(destination)
    package(destination)
