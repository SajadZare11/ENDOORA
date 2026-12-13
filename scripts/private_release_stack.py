"""Private, disposable release stack shared by browser rehearsals."""
import argparse
import json
import os
import secrets
import shutil
import socket
import subprocess
import tempfile
import uuid
from pathlib import Path
from urllib.parse import urlsplit

from contextlib import contextmanager


ROOT = Path(__file__).resolve().parents[1]


def local_stack(directory, scope, args, origin, email_capture=False, wallet_rehearsal=False, release_defaults=False):
    cert = directory / "certs/live/endoora.ir"
    cert.mkdir(parents=True)
    openssl = shutil.which("openssl") or "C:/Program Files/Git/usr/bin/openssl.exe"
    subprocess.run([openssl, "req", "-x509", "-nodes", "-days", "1", "-newkey", "rsa:2048",
                    "-subj", "/CN=localhost", "-addext", "subjectAltName=IP:127.0.0.1",
                    "-keyout", str(cert / "privkey.pem"), "-out", str(cert / "fullchain.pem")], check=True)
    db_password = secrets.token_urlsafe(24)
    api_env = {
        "DJANGO_SETTINGS_MODULE": "endoora_api.settings.production", "ENDOORA_ENV": "production",
        "ENDOORA_DJANGO_SECRET_KEY": secrets.token_urlsafe(55), "ENDOORA_DB_NAME": "form_rehearsal",
        "ENDOORA_DB_USER": "rehearsal", "ENDOORA_DB_PASSWORD": db_password, "ENDOORA_DB_HOST": "postgres",
        "ENDOORA_REDIS_URL": "redis://redis:6379/0", "ENDOORA_PUBLIC_ORIGIN": origin,
        "ENDOORA_ALLOWED_HOSTS": "127.0.0.1,localhost,api", "ENDOORA_CSRF_TRUSTED_ORIGINS": origin,
        "ENDOORA_CORS_ALLOWED_ORIGINS": origin, "ENDOORA_STATIC_ROOT": "/app/staticfiles",
    }
    if not release_defaults:
        # Synthetic registration fixtures on the disposable loopback network only.
        api_env["ENDOORA_APPROVED_POLICY_VERSIONS"] = "2026-11-27-v1,2026-11-27-v1"
    if wallet_rehearsal:
        api_env.update(ENDOORA_BOOKING_SALES_OPEN="1", ENDOORA_WALLET_TOPUPS_OPEN="1")
    services = {
        "postgres": {"image": "postgres:17-alpine", "environment": {
            "POSTGRES_DB": "form_rehearsal", "POSTGRES_USER": "rehearsal", "POSTGRES_PASSWORD": db_password},
            "tmpfs": ["/var/lib/postgresql/data"],
            # The temporary server used by initdb accepts socket connections before TCP is ready.
            "healthcheck": {"test": ["CMD", "pg_isready", "-h", "127.0.0.1", "-U", "rehearsal", "-d", "form_rehearsal"],
                            "interval": "2s", "timeout": "5s", "retries": 60}},
        "redis": {"image": "redis:8-alpine"},
        "api": {"image": args.api_image, "environment": api_env},
        "web": {"image": args.web_image, "environment": {"ENDOORA_API_INTERNAL_URL": "http://api:8000", "ENDOORA_PUBLIC_URL": origin}},
        "nginx": {"image": args.gateway_image, "networks": ["default", "loopback"],
                  "ports": [f"127.0.0.1:{urlsplit(origin).port}:443"],
                  "volumes": [f"{(ROOT / 'infra/nginx/nginx.conf').as_posix()}:/etc/nginx/nginx.conf:ro",
                              f"{(ROOT / 'infra/nginx/conf.d').as_posix()}:/etc/nginx/conf.d:ro",
                              f"{(directory / 'certs').as_posix()}:/etc/letsencrypt:ro"]},
    }
    if email_capture:
        # Private rehearsal only. No message leaves this disposable container.
        settings_file = directory / "rehearsal_settings.py"
        settings_file.write_text(
            "from endoora_api.settings.production import *\n"
            "EMAIL_BACKEND = 'django.core.mail.backends.filebased.EmailBackend'\n"
            "EMAIL_FILE_PATH = '/tmp/endoora-mail'\n",
            encoding="utf-8",
        )
        api_env["DJANGO_SETTINGS_MODULE"] = "rehearsal_settings"
        api_env["ENDOORA_OTP_PROVIDER"] = "email"
        services["api"]["volumes"] = [f"{settings_file.as_posix()}:/app/apps/api/rehearsal_settings.py:ro"]
    for service in services.values():
        service["pull_policy"] = "never"
    config = directory / "compose.json"
    networks = {"default": {"internal": True}, "loopback": {"driver": "bridge"}}
    config.write_text(json.dumps({"services": services, "networks": networks}), encoding="utf-8")
    return ["docker", "compose", "-p", scope, "-f", str(config)]


@contextmanager
def private_release_stack(description, *, email_capture=False, wallet_rehearsal=False, release_defaults=False):
    parser = argparse.ArgumentParser(description=description)
    parser.add_argument("--api-image", default="endoora-launch-batch-api")
    parser.add_argument("--web-image", default="endoora-launch-batch-web")
    parser.add_argument("--gateway-image", default="nginx:1.27-alpine")
    args = parser.parse_args()
    endpoint = os.environ.get("DOCKER_HOST") or subprocess.check_output(
        ["docker", "context", "inspect", "--format", "{{.Endpoints.docker.Host}}"], text=True).strip()
    if not endpoint.startswith(("npipe:", "unix:")):
        raise SystemExit("Select a local Docker engine for this rehearsal.")
    scope = "endoora-journey-test-" + uuid.uuid4().hex[:12]
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    origin = f"https://127.0.0.1:{port}"
    with tempfile.TemporaryDirectory(prefix=scope) as tmp:
        directory = Path(tmp)
        compose = local_stack(directory, scope, args, origin, email_capture=email_capture,
                              wallet_rehearsal=wallet_rehearsal, release_defaults=release_defaults)

        def run(*command, **kwargs):
            return subprocess.run([*compose, *command], cwd=directory, check=True, **kwargs)

        def ready():
            from time import monotonic, sleep
            import http.client
            import ssl
            deadline = monotonic() + 180
            while monotonic() < deadline:
                connection = http.client.HTTPSConnection("127.0.0.1", port, timeout=3,
                    context=ssl.create_default_context(cafile=str(directory / "certs/live/endoora.ir/fullchain.pem")))
                try:
                    for path in ("/api/health", "/api/public/forms/teacher-recruitment"):
                        connection.request("GET", path)
                        result = connection.getresponse()
                        result.read()
                        if result.status != 200:
                            break
                    else:
                        return
                except (OSError, http.client.HTTPException):
                    pass
                finally:
                    connection.close()
                sleep(1)
            run("logs", "--tail", "40", "api", "web", "nginx")
            raise RuntimeError("The isolated gateway did not become ready.")

        def restart():
            run("restart", "api", "web")
            ready()

        try:
            run("up", "-d", "--wait", "postgres", "redis")
            run("run", "--rm", "-T", "api", "python", "manage.py", "migrate", "--noinput", "--verbosity", "0")
            run("up", "-d", "api", "web", "nginx")
            ready()
            yield origin, run, restart
        finally:
            run("down", "-v")
