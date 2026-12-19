"""Read-only comparison of local Docker images with a separately pinned release index."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys

if __package__:
    from .rollback_assets import local_image
else:
    from rollback_assets import local_image


def image_pins(path, expected):
    with path.open("rb") as stream:
        raw = stream.read(128 * 1024 + 1)
    if len(raw) > 128 * 1024 or hashlib.sha256(raw).hexdigest() != expected:
        raise ValueError("Release index differs from the reviewed checksum")
    index = json.loads(raw)
    if index["environment"] != "staging" or index["blockers"] != []:
        raise ValueError("Unexpected environment or unresolved blockers")
    pins = {name: index["candidate"][name + "_digest"] for name in ("api", "web")}
    if not all(re.fullmatch(r"sha256:[a-f0-9]{64}", digest) for digest in pins.values()):
        raise ValueError("Expected reviewed image digests")
    return pins


def check_images(pins, repositories, running):
    local = {}
    for service, digest in pins.items():
        repository = repositories[service]
        if not re.fullmatch(r"[a-z0-9][a-z0-9./_:-]*", repository) or ":" in repository.split("/")[-1]:
            raise ValueError("Supply repository names without tags or digests")
        local[service] = local_image(repository + "@" + digest)
    local["worker"] = local["api"]
    if running:
        for service, wanted in local.items():
            # Only these fields leave Docker. Do not log container environments or health logs.
            fields = "{{.Image}} {{.State.Status}} {{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}}"
            actual = subprocess.check_output(
                ["docker", "container", "inspect", "--format", fields, "endoora-prod-" + service],
                text=True).split()
            if (len(actual) != 3 or actual[:2] != [wanted, "running"] or
                    actual[2] != "healthy"):
                raise ValueError(f"{service} image, running state or health differs from the reviewed release")
    return local


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--index", type=Path, required=True)
    parser.add_argument("--index-sha256", required=True)
    parser.add_argument("--api-repository", required=True)
    parser.add_argument("--web-repository", required=True)
    parser.add_argument("--running", action="store_true", help="Also inspect the three production application containers")
    args = parser.parse_args()
    try:
        endpoint = os.environ.get("DOCKER_HOST") or subprocess.check_output(
            ["docker", "context", "inspect", "--format", "{{.Endpoints.docker.Host}}"], text=True).strip()
        if not endpoint.startswith(("npipe:", "unix:")):
            raise ValueError("Run on the intended local Docker host")
        pins = image_pins(args.index, args.index_sha256)
        ids = check_images(pins, {"api": args.api_repository, "web": args.web_repository}, args.running)
    except (OSError, ValueError, TypeError, KeyError, RecursionError, subprocess.CalledProcessError) as error:
        print("HOLD — image verification failed.", type(error).__name__, file=sys.stderr)
        if type(error) is ValueError:
            print(error, file=sys.stderr)
        return 1
    print(json.dumps({"result": "IMAGES_MATCH", "running_checked": args.running,
                      "index_sha256": args.index_sha256, "reviewed": pins, "local_ids": ids}, sort_keys=True))
    return 0


if __name__ == "__main__":
    sys.exit(main())
