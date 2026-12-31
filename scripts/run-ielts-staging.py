"""Create isolated IELTS fixtures and run a disposable database rehearsal."""
import argparse
import json
import os
from pathlib import Path
import secrets
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/"apps/api"))
from ielts.task_guidance import reference


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--image", default="endoora-ielts-local:cpu")
    parser.add_argument("--transcripts", type=Path, default=ROOT/".cache/ielts-private/full")
    parser.add_argument("--check-inputs", action="store_true")
    parser.add_argument("--http-clients", type=int, choices=range(1,33), help="Exercise the isolated Gunicorn server")
    parser.add_argument("--warm", action="store_true", help="Measure an authenticated catalog wave separately before the workload")
    args = parser.parse_args()
    if args.warm and not args.http_clients:
        parser.error("--warm requires --http-clients")
    with tempfile.TemporaryDirectory(prefix="endoora-ielts-") as directory:
        folder = Path(directory)
        export = folder/"sets.json"
        subprocess.run(["node", "--experimental-strip-types", "scripts/seed-ielts.ts", str(export)],
                       cwd=ROOT, check=True)
        papers = json.loads(export.read_text(encoding="utf-8"))
        (folder/"full").mkdir()
        for paper in papers:
            modules = {m["skill"]: m["sections"] for m in paper["modules"]}
            if not reference(modules["writing"][0]["passage_content"]):
                raise ValueError(f"Unknown writing prompt in {paper['id']}")
            for part in modules["listening"]:
                filename = Path(part["audio_url"]).stem + ".json"
                shutil.copyfile(args.transcripts/filename, folder/"full"/filename)
        count = len(list((folder/"full").glob("*.json")))
        if len(papers) != 50 or count != 160:
            raise ValueError("Check exam and track counts")
        print(f"{len(papers)} prompts and {count} distinct private files available.", flush=True)
        if args.check_inputs:
            return
        shutil.copyfile(ROOT/"scripts/check-ielts-staging.py", folder/"check-ielts-staging.py")
        env = dict(os.environ, IELTS_AUDIT_IMAGE=args.image, IELTS_AUDIT_PASSWORD=secrets.token_urlsafe(),
                   IELTS_AUDIT_FIXTURES=str(folder), IELTS_HTTP_CLIENTS=str(args.http_clients or 0),
                   IELTS_HTTP_WARM="1" if args.warm else "0")
        project = "endoora-ielts-check-" + secrets.token_hex(6)

        def compose(*command):
            subprocess.run(["docker", "compose", "-p", project, "-f", "infra/docker-compose.ielts-audit.yml",
                            *command], env=env, cwd=ROOT, check=True)

        try:
            compose("run", "--rm", "audit", "python", "manage.py", "migrate", "--noinput")
            compose("run", "--rm", "audit")
        finally:
            compose("down")


if __name__ == "__main__":
    main()
