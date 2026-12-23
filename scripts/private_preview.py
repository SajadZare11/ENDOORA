"""Run a persistent, closed Endoora preview on this computer only."""
import argparse
import base64
import hashlib
import http.client
import json
import os
from pathlib import Path
import re
import secrets
import shutil
import ssl
import subprocess
import tempfile
import time
from types import SimpleNamespace
from dataclasses import dataclass

if __package__:
    from .private_release_stack import ROOT, base_stack, certificate
    from .rollback_assets import local_image
    from .check_launch_site import check_site
else:
    from private_release_stack import ROOT, base_stack, certificate
    from rollback_assets import local_image
    from check_launch_site import check_site


ORIGIN = "https://127.0.0.1:8443"
HOME = Path(os.environ.get("LOCALAPPDATA", Path.home() / ".local/share")) / "EndooraPreview"
CERT = HOME / "certs/live/endoora.ir/fullchain.pem"
HEARTBEAT = "/run/endoora-worker/cycle.json"
PROBE = ["python", "-m", "core.worker_health", HEARTBEAT, "--max-age", "3900", "--max-backup-age", "90300"]
REPO = "/app/vault/backups/preview"
IMAGES = {"postgres": "postgres:17-alpine", "redis": "redis:8-alpine", "nginx": "nginx:1.27-alpine"}


@dataclass(frozen=True)
class Site:
    home: Path
    port: int
    label: str

    @property
    def origin(self):
        return f"https://127.0.0.1:{self.port}"

    @property
    def cert(self):
        return self.home / "certs/live/endoora.ir/fullchain.pem"


PC = Site(HOME, 8443, "Private PC preview")


def preview_spec(directory, state, site=PC):
    images = state["images"]
    if set(images) != {*IMAGES, "api", "web"} or not all(
            re.fullmatch("sha256:[0-9a-f]{64}", image) for image in images.values()):
        raise ValueError("Invalid preview image lock")
    args = SimpleNamespace(api_image=images["api"], web_image=images["web"], gateway_image=images["nginx"])
    spec = base_stack(directory, args, site.origin, state["db"], state["django"])
    services = spec["services"]
    for service, image in images.items():
        services[service]["image"] = image
    spec["volumes"] = {"database": {}, "archives": {}, "media": {}}
    del services["postgres"]["tmpfs"]
    services["postgres"]["volumes"] = ["database:/var/lib/postgresql/data"]
    services["redis"]["tmpfs"] = ["/data"]
    api = services["api"]
    api["volumes"] = ["media:/app/media"]
    api["environment"].update(
        ENDOORA_REGISTRATION_MODE="closed", ENDOORA_COMMUNITY_CLOSED="1", ENDOORA_MEDIA_ROOT="/app/media",
        ENDOORA_SUBSCRIPTION_SALES_OPEN="0", ENDOORA_BOOKING_SALES_OPEN="0", ENDOORA_WALLET_TOPUPS_OPEN="0",
        DJANGO_EMAIL_BACKEND="django.core.mail.backends.dummy.EmailBackend", ZARINPAL_SANDBOX="1",
    )
    services["worker"] = {
        "image": images["api"], "pull_policy": "never",
        "environment": dict(api["environment"], RESTIC_REPOSITORY=REPO, RESTIC_PASSWORD=state["backup"]),
        "command": ["python", "manage.py", "run_maintenance_worker", "--health-file", HEARTBEAT],
        "volumes": ["archives:/app/vault/backups", "media:/app/media"],
        "tmpfs": ["/run/endoora-worker:uid=1001,gid=1001,mode=0700"],
        "healthcheck": {"test": ["CMD", *PROBE], "interval": "30s", "start_period": "90s",
                        "timeout": "8s", "retries": 3},
    }
    for service in services.values():
        service["logging"] = {"driver": "local", "options": {"max-size": "10m", "max-file": "3"}}
    return spec


def local_only():
    if os.environ.get("DOCKER_HOST") or os.environ.get("DOCKER_CONTEXT"):
        raise ValueError("Unset Docker endpoint overrides before running the PC preview.")
    endpoint = subprocess.check_output(
        ["docker", "context", "inspect", "--format", "{{.Endpoints.docker.Host}}"], text=True).strip()
    if not endpoint.startswith(("npipe:", "unix:")):
        raise ValueError("Use the local Docker engine.")
    version = subprocess.check_output(["docker", "version", "--format", "{{.Server.Version}}"], text=True)
    if int(version.split(".")[0]) < 28:
        raise ValueError("Use Docker Engine 28 or newer for the private preview.")


def settings(args):
    path = HOME / "preview.json"
    if not path.exists():
        if args.action != "up" or not args.api_image or not args.web_image:
            raise ValueError("First run needs up --api-image IMAGE --web-image IMAGE")
        images = {**IMAGES, "api": args.api_image, "web": args.web_image}
        state = {"images": {k: local_image(v) for k, v in images.items()},
                 "project": "endoora-preview-" + secrets.token_hex(6),
                 **{k: secrets.token_urlsafe(55) for k in ("db", "django", "backup")}}
        HOME.mkdir(mode=0o700, parents=True, exist_ok=True)
        with path.open("x", encoding="utf8") as file:
            json.dump(state, file)
    else:
        state = json.loads(path.read_text(encoding="utf8"))
        if args.api_image or args.web_image:
            raise ValueError("Preview already initialized. Run up without image flags to reuse it.")
    if not re.fullmatch("endoora-preview-[0-9a-f]{12}", state["project"]):
        raise ValueError("Invalid preview project")
    return state


def verify_runtime(run, spec, project, site=PC):
    ids = run("ps", "-q", capture=True).split()
    if len(ids) != len(spec["services"]):
        raise ValueError("Preview incomplete. Run up first.")
    # Retrieve only runtime facts. Never write container secrets into the report.
    template = ('{{index .Config.Labels "com.docker.compose.service"}} {{.Image}} '
                '{{.NetworkSettings.Networks | json}} {{.NetworkSettings.Ports | json}}')
    rows = subprocess.check_output(["docker", "inspect", "--format", template, *ids], text=True)
    remaining = set(spec["services"])
    for line in rows.splitlines():
        service, image, networks, ports = line.split(" ", 3)
        if service not in remaining:
            raise ValueError("Unexpected or duplicate service")
        remaining.remove(service)
        expected_networks = {project + "_" + n for n in spec["services"][service].get("networks", ["default"])}
        if set(json.loads(networks)) != expected_networks:
            raise ValueError(f"Unexpected network on {service}")
        published = {k: v for k, v in (json.loads(ports) or {}).items() if v}
        expected = {"443/tcp": [{"HostIp": "127.0.0.1", "HostPort": str(site.port)}]} if service == "nginx" else {}
        if published != expected or image != spec["services"][service]["image"]:
            raise ValueError(f"Unexpected ports or image on {service}")
    if remaining:
        raise ValueError("Incomplete preview")
    network = subprocess.check_output(
        ["docker", "network", "inspect", "--format", "{{.Internal}}", project + "_default"], text=True)
    if network.strip() != "true":
        raise ValueError("Backend network must be internal")


def certificate_due(site=PC):
    if not site.cert.exists() or not (site.cert.parent / "privkey.pem").exists():
        return True
    return subprocess.run([openssl(), "x509", "-in", str(site.cert), "-checkend", "86400", "-noout"],
                          stdout=subprocess.DEVNULL).returncode != 0


def require_volumes(project, spec, site=None):
    # A Docker reset must not silently replace a previously verified database with an empty one.
    home = HOME if site is None else site.home
    if (home / (project + ".ready")).exists():
        volumes = subprocess.check_output(
            ["docker", "volume", "ls", "--filter", "label=com.docker.compose.project=" + project,
             "--format", "{{.Name}}"], text=True).splitlines()
        if not all(project + "_" + name in volumes for name in spec["volumes"]):
            raise ValueError("Preview storage missing. Check Docker Desktop and recovery copies before starting.")


def start(run, site=PC):
    run("stop", "nginx")
    if certificate_due(site):
        certificate(site.home, days=30)
    run("up", "-d", "--no-recreate", "postgres", "redis")
    # A cold start after a PC shutdown can take longer than Compose's health timeout.
    # Let PostgreSQL finish syncing the saved volume before invoking any migrations.
    print("Waiting for the local database. Recovery after shutdown can take several minutes.", flush=True)
    run("exec", "-T", "postgres", "sh", "-ec",
        'n=0; until pg_isready -q -h 127.0.0.1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"; do '
        'n=$((n+1)); [ "$n" -lt 720 ] || exit 1; sleep 5; done')
    run("exec", "-T", "redis", "sh", "-ec", 'test "$(redis-cli ping)" = PONG')
    run("run", "--rm", "-T", "api", "python", "manage.py", "migrate", "--noinput", "--verbosity", "0")
    run("run", "--rm", "-T", "worker", "sh", "-ec",
        'if [ ! -e "$RESTIC_REPOSITORY" ]; then restic --no-cache init >/dev/null; fi; '
        'restic --no-cache cat config >/dev/null')
    run("up", "-d", "--wait", "--wait-timeout", "180", "worker", "api", "web", "nginx")


def check(run, wait, site=PC):
    run("exec", "-T", "worker", *PROBE)
    run("exec", "-T", "api", "python", "manage.py", "migrate", "--check", "--noinput")
    deadline = time.monotonic() + (90 if wait else 0)
    while True:
        try:
            result = check_site(site.origin, "closed", str(site.cert))
            break
        except (OSError, ValueError, http.client.HTTPException):
            if time.monotonic() >= deadline:
                raise
            time.sleep(2)
    # Bind the most recent database receipt to bytes read back from this repository.
    receipt = run("exec", "-T", "worker", "python", "manage.py", "shell", "-v", "0", "-c", """
from disaster_recovery.models import DatabaseBackupSnapshot
from disaster_recovery.services.repository_backup import _verify_repository_dump
backups = DatabaseBackupSnapshot.objects.filter(encryption_algorithm="restic", metadata__notes="Scheduled worker backup")
latest = backups.order_by("-created_at").first()
if not latest or latest.status != "verified" or not latest.verified_at or not latest.storage_location.startswith("restic:"):
    raise RuntimeError("Missing or incomplete scheduled backup")
if _verify_repository_dump(latest.storage_location.split(":")[1], latest.file_size_bytes) != latest.checksum_sha256:
    raise RuntimeError("The scheduled archive does not match the database receipt")
print(backups.filter(status="verified").count(), latest.storage_location.split(":")[1], latest.checksum_sha256)
""", capture=True)
    count, snapshot, digest = receipt.split()
    verified = int(count)
    print(f"{site.label} at {site.origin} | {len(result['checks'])} HTTPS checks passed | "
          f"registration closed | worker healthy | {verified} verified backup records | latest archive matched", flush=True)
    return snapshot, digest


INVENTORY = """
SELECT 'table ' || tablename FROM pg_tables WHERE schemaname = 'public'
UNION ALL SELECT 'migration ' || app || '.' || name FROM django_migrations;
"""


def checkpoint(run, postgres_image):
    """Create a fresh recovery point and restore exactly that archive offline."""
    receipt = run("exec", "-T", "worker", "python", "manage.py", "shell", "-v", "0", "-c", """
from disaster_recovery.services.repository_backup import create_repository_backup
snapshot = create_repository_backup(verify=True, notes="Private preview pre-update checkpoint")
if snapshot.status != "verified" or not snapshot.verified_at or not snapshot.storage_location.startswith("restic:"):
    raise RuntimeError("The new checkpoint was not verified")
print(snapshot.storage_location.split(":")[1], snapshot.checksum_sha256)
""", capture=True)
    snapshot, digest = receipt.split()
    restore_check(run, postgres_image, snapshot, digest)


def restore_check(run, postgres_image, snapshot, digest):
    """Stream the verified preview backup into a disposable offline PostgreSQL server."""
    if not all(re.fullmatch(r"[a-f0-9]{64}", value) for value in (snapshot, digest)):
        raise ValueError("Invalid backup receipt")
    worker = run("ps", "-q", "worker", capture=True).strip()
    if not re.fullmatch(r"[a-f0-9]{12,64}", worker):
        raise ValueError("Expected one local worker")
    source = run("exec", "-T", "postgres", "sh", "-ec",
                 'psql -XAt -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "$1"',
                 "inventory", INVENTORY, capture=True).splitlines()
    # Only the temporary container can see the plaintext file. No host paths,
    # preview volumes or network connections are available to the restore.
    script = """
        export PGDATA=/var/lib/postgresql/data/cluster
        cd /var/lib/postgresql/data
        umask 077
        cat > archive
        echo "$1  archive" | sha256sum -c - >/dev/null
        initdb -D "$PGDATA" -A trust --no-locale -E UTF8 >/dev/null
        pg_ctl -l server.log -o "-c listen_addresses= -k /tmp" -w start >/dev/null
        pg_restore -h /tmp -d postgres --single-transaction --no-owner --no-acl archive
        psql -h /tmp -d postgres -XAt -v ON_ERROR_STOP=1 -c "$2"
        pg_ctl -m fast -w stop >/dev/null
    """
    with subprocess.Popen(["docker", "exec", worker, "restic", "--no-cache", "dump",
                           snapshot, "/database.dump"], stdout=subprocess.PIPE) as archive:
        restored = subprocess.run([
            "docker", "run", "--rm", "-i", "--network", "none", "--pull", "never",
            "--tmpfs", "/var/lib/postgresql/data:rw,mode=1777,size=1g", "--user", "postgres",
            "--entrypoint", "sh", postgres_image, "-ec", script, "restore", digest, INVENTORY,
        ], stdin=archive.stdout, stdout=subprocess.PIPE)
        archive.stdout.close()
        if archive.wait() or restored.returncode:
            raise ValueError("Unable to restore the saved archive on a temporary database")
    tables = sum(name.startswith("table ") for name in source)
    migrations = sum(name.startswith("migration ") for name in source)
    if not tables or not migrations or sorted(restored.stdout.decode().splitlines()) != sorted(source):
        raise ValueError("Restored tables or migration history differ from the current preview")
    print(f"PASS isolated local database restore matched {tables} tables and {migrations} migrations")


def openssl():
    return shutil.which("openssl") or "C:/Program Files/Git/usr/bin/openssl.exe"


def browser_args(site=PC):
    # Allow only this preview's TLS public key in a separate browser profile.
    public_key = subprocess.check_output([openssl(), "x509", "-in", str(site.cert), "-pubkey", "-noout"])
    der = subprocess.check_output([openssl(), "pkey", "-pubin", "-outform", "DER"], input=public_key)
    pin = base64.b64encode(hashlib.sha256(der).digest()).decode()
    return [f"--ignore-certificate-errors-spki-list={pin}", "--no-first-run", "--no-default-browser-check"]


def open_site(site=PC):
    browser = shutil.which("google-chrome") or shutil.which("chromium")
    if os.name == "nt":
        browser = next((str(Path(os.environ[root]) / name)
                        for root in ("ProgramFiles", "ProgramFiles(x86)", "LOCALAPPDATA") if root in os.environ
                        for name in ("Google/Chrome/Application/chrome.exe", "Microsoft/Edge/Application/msedge.exe")
                        if (Path(os.environ[root]) / name).is_file()), None)
    if not browser:
        raise ValueError("Install Chrome or Edge to open the private preview.")
    subprocess.Popen([browser, f"--user-data-dir={site.home / 'browser'}", *browser_args(site), site.origin])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("up", "check", "checkpoint", "restore-check", "routes", "open", "stop"))
    parser.add_argument("--api-image")
    parser.add_argument("--web-image")
    args = parser.parse_args()
    local_only()
    state = settings(args)
    operate(args.action, state)


def operate(action, state, site=PC):
    spec = preview_spec(site.home, state, site)
    project = state["project"]
    if site != PC:
        for service in spec["services"].values():
            service["restart"] = "unless-stopped"
    with tempfile.TemporaryDirectory(dir=site.home) as tmp:
        config = Path(tmp) / "compose.json"
        config.write_text(json.dumps(spec), encoding="utf8")
        env = {k: v for k, v in os.environ.items() if not k.startswith("COMPOSE_")}
        env["COMPOSE_DISABLE_ENV_FILE"] = "1"

        def run(*command, capture=False):
            return subprocess.run(["docker", "compose", "-p", project, "-f", str(config), *command],
                                  cwd=tmp, env=env, check=True, text=True,
                                  stdout=subprocess.PIPE if capture else None).stdout

        if action == "stop":
            run("down", "--timeout", "30")
            return
        starting = action == "up" or (action == "open" and (
            len(run("ps", "-q", capture=True).split()) != len(spec["services"]) or certificate_due(site)))
        if starting:
            require_volumes(project, spec, site)
            start(run, site)
        verify_runtime(run, spec, project, site)
        receipt = check(run, starting, site)
        if action == "checkpoint":
            checkpoint(run, state["images"]["postgres"])
        elif action == "restore-check":
            restore_check(run, state["images"]["postgres"], *receipt)
        (site.home / (project + ".ready")).touch()
        if action == "open":
            open_site(site)
        if action == "routes":
            subprocess.run(["node", "--experimental-strip-types", "scripts/check-public-routes.mjs"],
                           cwd=ROOT, check=True, env=dict(env, ENDOORA_WEB_TEST_URL=site.origin,
                                                         NODE_EXTRA_CA_CERTS=str(site.cert)))


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, subprocess.CalledProcessError, http.client.HTTPException) as error:
        raise SystemExit(f"Preview check failed: {error}") from None
