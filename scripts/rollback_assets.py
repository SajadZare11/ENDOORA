"""Prepare only the public scripts and styles unique to two reviewed local releases."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import tarfile
import tempfile

PUBLIC = re.compile(
    r"chunks/[A-Za-z0-9_~-]+\.(?:js|css)|"
    r"[A-Za-z0-9_-]+/_(?:ssgManifest|buildManifest|clientMiddlewareManifest)\.js"
)


def local_image(name):
    value = subprocess.check_output(
        ["docker", "image", "inspect", "--format", "{{.Id}}", "--", name], text=True
    ).strip()
    if not re.fullmatch(r"sha256:[a-f0-9]{64}", value):
        raise ValueError("Expected one local image ID")
    return value


def read_files(stream):
    files = {}
    total = 0
    with tarfile.open(fileobj=stream, mode="r|") as archive:
        for member in archive:
            name = member.name.removeprefix("./")
            if member.isdir() or name.endswith(".map"):
                continue
            if not member.isfile() or not PUBLIC.fullmatch(name) or name in files:
                raise ValueError(f"Unexpected file in static chunks: {name!r}")
            total += member.size
            if member.size <= 0 or total > 128 * 1024 * 1024 or len(files) >= 10000:
                raise ValueError("Unexpected release asset size or count")
            files[name] = archive.extractfile(member).read()
    if not any(n.startswith("chunks/") and n.endswith(".js") for n in files):
        raise ValueError("No JavaScript chunks found")
    if len({n.split("/")[0] for n in files if not n.startswith("chunks/")}) != 1:
        raise ValueError("Expected one Next.js build directory")
    return files


def read_image(image):
    # No host mounts or network. Stream regular files only and never extract tar paths to disk.
    cmd = ["docker", "run", "--pull", "never", "--rm", "--network", "none", "--read-only",
           "--entrypoint", "sh", image, "-ec",
           'cd /app/apps/web/.next/static; set --; for dir in */; do '
           'if [ "$dir" != media/ ]; then set -- "$@" "$dir"; fi; done; tar cf - "$@"']
    with subprocess.Popen(cmd, stdout=subprocess.PIPE) as proc:
        try:
            files = read_files(proc.stdout)
        finally:
            proc.stdout.close()
        if proc.wait():
            raise RuntimeError("Could not read the web release")
    return files


def differences(candidate, previous):
    common = candidate.keys() & previous.keys()
    if any(candidate[key] != previous[key] for key in common):
        raise ValueError("Different bytes share an immutable URL. Hold the change.")
    names = sorted(candidate.keys() ^ previous.keys())
    if len({name.casefold() for name in candidate.keys() | previous.keys()}) != len(common) + len(names):
        raise ValueError("Case-insensitive path collision")
    if not names:
        raise ValueError("The releases have identical browser files")
    return {key: candidate.get(key, previous.get(key)) for key in names}


def prepare(candidate_id, previous_id, output):
    if output.exists() or output.is_symlink() or candidate_id == previous_id:
        raise ValueError("Use different web images and a new output directory")
    candidate, previous = read_image(candidate_id), read_image(previous_id)
    files = differences(candidate, previous)
    checks = {"candidate": {}, "previous": {}}
    with tempfile.TemporaryDirectory(dir=output.parent) as temp:
        staging = Path(temp) / "bundle"
        for name, data in files.items():
            dest = staging / "_next" / "static" / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(data)
            dest.chmod(0o644)
            side = "candidate" if name in candidate else "previous"
            checks[side][name] = hashlib.sha256(data).hexdigest()
        # Nginx needs directory traversal even if the build host uses a restrictive umask.
        for folder in [staging, *staging.rglob("*")]:
            if folder.is_dir():
                folder.chmod(0o755)
        staging.rename(output)
    receipt = {"candidate": candidate_id, "previous": previous_id, "files": checks}
    digest = hashlib.sha256(json.dumps(receipt, sort_keys=True).encode()).hexdigest()
    print(json.dumps({"candidate": candidate_id, "previous": previous_id, "bundle_sha256": digest,
                      "counts": {key: len(value) for key, value in checks.items()}}), flush=True)
    return checks


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--web-image", required=True)
    parser.add_argument("--previous-web-image", required=True)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    endpoint = os.environ.get("DOCKER_HOST") or subprocess.check_output(
        ["docker", "context", "inspect", "--format", "{{.Endpoints.docker.Host}}"], text=True).strip()
    if not endpoint.startswith(("npipe:", "unix:")):
        parser.error("Use a local Docker engine")
    prepare(local_image(args.web_image), local_image(args.previous_web_image), args.output)
