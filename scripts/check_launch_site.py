"""Read-only launch checks from outside the application. No cookies, signups or redirects."""
import argparse
import http.client
import json
import ssl
import sys
import time
from urllib.parse import urlsplit


def check_site(origin, mode, cafile=None):
    target = urlsplit(origin)
    if (target.scheme != "https" or not target.hostname or target.username is not None
            or target.path not in ("", "/") or target.query or target.fragment):
        raise ValueError("Supply the approved HTTPS origin only")
    context = ssl.create_default_context(cafile=cafile)
    checks = {}

    def fetch(path, *, audio=False, private=False):
        conn = http.client.HTTPSConnection(target.hostname, target.port, timeout=12, context=context)
        try:
            headers = {"Cache-Control": "no-cache", "Accept-Encoding": "identity"}
            if audio:
                headers["Range"] = "bytes=0-2047"
            then = time.monotonic()
            conn.request("GET", path, headers=headers)
            response = conn.getresponse()
            body = response.read(2048 if audio else 65536)
            checks[path] = {"status": response.status, "ms": round(1000 * (time.monotonic() - then))}
            if not body or response.status not in ((200, 206) if audio else (200,)):
                raise ValueError(f"{path} returned {response.status} or no data")
            if private and "no-store" not in response.getheader("Cache-Control", "").lower():
                raise ValueError(f"Unexpected cache policy on {path}")
            if audio:
                if (not response.getheader("Content-Type", "").startswith("audio/") or len(body) != 2048
                        or not (body.startswith(b"ID3") or body[0] == 255 and body[1] & 224 == 224)):
                    raise ValueError("Listening sample unavailable")
                return
            data = json.loads(body)
            if not isinstance(data, dict):
                raise ValueError(f"Unexpected data at {path}")
            return data
        finally:
            conn.close()

    web = fetch("/api/health")
    api = fetch("/backend/api/health/")
    if web.get("service") != "endoora-web" or web.get("status") != "ok":
        raise ValueError("Unexpected web health response")
    if (api.get("service") != "endoora-api" or api.get("status") != "ok"
            or api.get("checks") != {"database": "ok", "redis": "ok"}):
        raise ValueError("API dependencies unavailable")
    for path in ("/api/public/maintenance", "/backend/api/public/maintenance/"):
        state = fetch(path, private=True)
        if state.get("success") is not True or state.get("isEnabled") is not False:
            raise ValueError("Maintenance active or unknown")
    if fetch("/backend/api/auth/register/", private=True).get("mode") != mode:
        raise ValueError("Unexpected registration mode")
    fetch("/audio/skills/listening/a1-daily-001.mp3", audio=True)
    return {"result": "CHECKS_PASSED", "mode": mode, "checks": checks}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--origin", required=True)
    parser.add_argument("--mode", required=True, choices=["closed", "invite", "public"])
    args = parser.parse_args()
    try:
        print(json.dumps(check_site(args.origin, args.mode), sort_keys=True))
    except (OSError, ValueError, http.client.HTTPException) as exc:
        print("HOLD — external check failed:", str(exc), file=sys.stderr)
        sys.exit(1)
