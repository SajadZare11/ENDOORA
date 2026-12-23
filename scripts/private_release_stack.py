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


def certificate(directory, days=1):
    cert = directory / "certs/live/endoora.ir"
    cert.mkdir(parents=True, exist_ok=True)
    openssl = shutil.which("openssl") or "C:/Program Files/Git/usr/bin/openssl.exe"
    subprocess.run([openssl, "req", "-x509", "-nodes", "-days", str(days), "-newkey", "rsa:2048",
                    "-subj", "/CN=localhost", "-addext", "subjectAltName=IP:127.0.0.1",
                    "-keyout", str(cert / "privkey.pem"), "-out", str(cert / "fullchain.pem")], check=True)


def base_stack(directory, args, origin, db_password, secret_key):
    api_env = {
        "DJANGO_SETTINGS_MODULE": "endoora_api.settings.production", "ENDOORA_ENV": "production",
        "ENDOORA_DJANGO_SECRET_KEY": secret_key, "ENDOORA_DB_NAME": "form_rehearsal",
        "ENDOORA_DB_USER": "rehearsal", "ENDOORA_DB_PASSWORD": db_password, "ENDOORA_DB_HOST": "postgres",
        "ENDOORA_BACKUP_STORAGE_PATH": "/app/vault/backups",
        "ENDOORA_REDIS_URL": "redis://redis:6379/0", "ENDOORA_PUBLIC_ORIGIN": origin,
        "ENDOORA_ALLOWED_HOSTS": "127.0.0.1,localhost,api", "ENDOORA_CSRF_TRUSTED_ORIGINS": origin,
        "ENDOORA_CORS_ALLOWED_ORIGINS": origin, "ENDOORA_STATIC_ROOT": "/app/staticfiles",
    }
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
    # As on the production gateway, do not accept requests until both upstreams respond.
    health = {"interval": "15s", "start_interval": "2s", "timeout": "6s", "start_period": "60s", "retries": 5}
    services["api"]["healthcheck"] = dict(health, test=["CMD", "python", "-c",
        "import http.client; c=http.client.HTTPConnection('127.0.0.1',8000,timeout=4); "
        "c.request('GET','/api/health/',headers={'X-Forwarded-Proto':'https'}); "
        "raise SystemExit(c.getresponse().status!=200)"])
    services["web"]["healthcheck"] = dict(health, test=["CMD", "node", "-e", """
        Promise.all(['/api/health', '/api/public/maintenance'].map(async path => {
          const response = await fetch('http://127.0.0.1:3000' + path,
            {redirect: 'error', signal: AbortSignal.timeout(4000)});
          if (!response.ok) throw Error();
          return response.json();
        })).then(([web, pause]) => process.exit(web.service === 'endoora-web'
          && pause.success === true && typeof pause.isEnabled === 'boolean' ? 0 : 1)).catch(() => process.exit(1))
    """])
    services["nginx"]["depends_on"] = {name: {"condition": "service_healthy"} for name in ("web", "api")}
    for service in services.values():
        service["pull_policy"] = "never"
    networks = {"default": {"internal": True}, "loopback": {"driver": "bridge"}}
    return {"services": services, "networks": networks}


def local_stack(directory, scope, args, origin, email_capture=False, wallet_rehearsal=False, release_defaults=False,
                community_rehearsal=False, coverage_rehearsal=False, pilot_rehearsal=False, pilot_seats=2):
    certificate(directory)
    spec = base_stack(directory, args, origin, secrets.token_urlsafe(24), secrets.token_urlsafe(55))
    services = spec["services"]
    api_env = services["api"]["environment"]
    if not release_defaults:
        # Synthetic registration fixtures on the disposable loopback network only.
        api_env["ENDOORA_REGISTRATION_MODE"] = "public"
        api_env["ENDOORA_APPROVED_POLICY_VERSIONS"] = "2026-11-27-v1,2026-11-27-v1"
    if pilot_rehearsal:
        api_env.update(ENDOORA_REGISTRATION_MODE="invite", ENDOORA_PILOT_ID="rehearsal", ENDOORA_PILOT_LIMIT=str(pilot_seats))
    if coverage_rehearsal:
        api_env.update(ENDOORA_SUPPORT_HOURS="Saturday 09–12 Asia/Tehran",
                       ENDOORA_SUPPORT_ESCALATION_EMAIL="coverage@example.invalid")
    if wallet_rehearsal:
        api_env.update(ENDOORA_BOOKING_SALES_OPEN="1", ENDOORA_WALLET_TOPUPS_OPEN="1")
    if community_rehearsal:
        api_env["ENDOORA_COMMUNITY_CLOSED"] = "0"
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
    config = directory / "compose.json"
    config.write_text(json.dumps(spec), encoding="utf-8")
    return ["docker", "compose", "-p", scope, "-f", str(config)]


@contextmanager
def private_release_stack(description, *, email_capture=False, wallet_rehearsal=False, release_defaults=False,
                          community_rehearsal=False, coverage_rehearsal=False, public_routes=False, pilot_rehearsal=False,
                          rollback_rehearsal=False, pilot_seats=2, with_certificate=False):
    parser = argparse.ArgumentParser(description=description)
    parser.add_argument("--api-image", default="endoora-launch-batch-api")
    parser.add_argument("--web-image", default="endoora-launch-batch-web")
    parser.add_argument("--gateway-image", default="nginx:1.27-alpine")
    if rollback_rehearsal:
        parser.add_argument("--previous-web-image", help="Switch the web tier and verify retained assets, with or without an API change")
        parser.add_argument("--previous-api-image", help="Local compatible API for a round trip after submission")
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
                              wallet_rehearsal=wallet_rehearsal, release_defaults=release_defaults,
                              community_rehearsal=community_rehearsal, coverage_rehearsal=coverage_rehearsal,
                              pilot_rehearsal=pilot_rehearsal, pilot_seats=pilot_seats)

        checks = {}
        previous = {}
        if rollback_rehearsal and (args.previous_api_image or args.previous_web_image):
            from rollback_assets import local_image, prepare
            if args.previous_api_image:
                previous["api"] = local_image(args.previous_api_image)
                if previous["api"] == local_image(args.api_image):
                    raise ValueError("Omit --previous-api-image for a web-only rollback")
            config = directory / "compose.json"
            spec = json.loads(config.read_text(encoding="utf-8"))
            if args.previous_web_image:
                previous["web"] = local_image(args.previous_web_image)
                web = local_image(args.web_image)
                bundle = directory / "assets"
                checks = prepare(web, previous["web"], bundle)
                spec["services"]["web"]["image"] = web
                spec["services"]["nginx"]["volumes"].append(
                    f"{bundle.as_posix()}:/var/www/endoora/releases:ro")
                config.write_text(json.dumps(spec), encoding="utf-8")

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
                    states = []
                    for path in ("/api/health", "/backend/api/health/", "/api/public/forms/teacher-recruitment",
                                 "/backend/api/public/maintenance/", "/api/public/maintenance"):
                        connection.request("GET", path)
                        result = connection.getresponse()
                        body = result.read()
                        if result.status != 200:
                            break
                        if "maintenance" in path:
                            value = json.loads(body)
                            if not isinstance(value, dict) or not isinstance(value.get("isEnabled"), bool):
                                break
                            states.append(value["isEnabled"])
                    else:
                        if states[0] == states[1]:
                            return
                except (OSError, http.client.HTTPException, ValueError):
                    pass
                finally:
                    connection.close()
                sleep(1)
            run("logs", "--tail", "40", "api", "web", "nginx")
            raise RuntimeError("The isolated gateway did not become ready.")

        def running_image(service):
            container = run("ps", "-q", service, text=True, stdout=subprocess.PIPE).stdout.strip()
            return subprocess.check_output(
                ["docker", "inspect", "--format", "{{.Image}}", container], text=True).strip()

        @contextmanager
        def rollback():
            if not previous:
                yield None
                return
            candidate = {service: running_image(service) for service in previous}
            if any(candidate[key] == previous[key] for key in previous):
                raise ValueError("Each rollback target must differ from its running image")
            if "api" not in previous:
                # A frontend release must leave the running API container in place.
                api_id = run("ps", "-q", "api", text=True, stdout=subprocess.PIPE).stdout.strip()
                if not api_id or running_image("api") != local_image(args.api_image):
                    raise RuntimeError("Unexpected API before web-only rollback")

            def switch(images):
                # Only replace application containers. Keep all data and never reverse migrations.
                for service, image in images.items():
                    spec["services"][service]["image"] = image
                config.write_text(json.dumps(spec), encoding="utf-8")
                run("up", "-d", "--no-deps", "--force-recreate", *images)
                for service, image in images.items():
                    if running_image(service) != image:
                        raise RuntimeError(f"Unexpected {service} image after the switch")
                    print("Verified local", service, image, flush=True)
                if "api" not in images:
                    current = run("ps", "-q", "api", text=True, stdout=subprocess.PIPE).stdout.strip()
                    if current != api_id:
                        raise RuntimeError("API replaced during web-only rollback")
                    print("Verified unchanged API container", flush=True)
                run("exec", "-T", "api", "python", "manage.py", "migrate", "--check", "--noinput")
                ready()

            switch(previous)
            try:
                yield checks
            finally:
                switch(candidate)

        def restart():
            run("restart", "api", "web")
            # A running container may still be starting its HTTP server. Wait for
            # internal readiness before testing the gateway or resuming the class.
            run("up", "-d", "--no-recreate", "--wait", "--wait-timeout", "180", "api", "web")
            ready()

        try:
            run("up", "-d", "--wait", "postgres", "redis")
            run("run", "--rm", "-T", "api", "python", "manage.py", "migrate", "--noinput", "--verbosity", "0")
            run("up", "-d", "api", "web", "nginx")
            ready()
            if public_routes:
                from check_launch_site import check_site
                cert = directory / "certs/live/endoora.ir/fullchain.pem"
                mode = "invite" if pilot_rehearsal else "closed" if release_defaults else "public"
                print(json.dumps(check_site(origin, mode, str(cert)), sort_keys=True), flush=True)
                subprocess.run(
                    ["node", "--experimental-strip-types", "scripts/check-public-routes.mjs"],
                    cwd=ROOT, check=True,
                    env={**os.environ, "ENDOORA_WEB_TEST_URL": origin, "NODE_EXTRA_CA_CERTS": str(cert)},
                )
            if rollback_rehearsal:
                yield origin, run, restart, rollback
            elif with_certificate:
                yield origin, run, restart, directory / "certs/live/endoora.ir/fullchain.pem"
            else:
                yield origin, run, restart
        finally:
            run("down", "-v")
