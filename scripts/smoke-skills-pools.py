"""Verify session handoff across the isolated Docker login and API pools."""
import http.client
import json
import os
import re
import secrets
import socket
from http.cookies import SimpleCookie
from uuid import uuid4

if (os.environ.get("SKILLS_LOAD_TEST") != "1" or
        not re.fullmatch(r"skills-pg(-[0-9]+)?", os.environ.get("ENDOORA_DB_HOST", ""))):
    raise SystemExit("Use only with the disposable game benchmark stack")

import django
django.setup()
from django.conf import settings
from django.contrib.auth import get_user_model
from django.db import connection
from security.tests import _solve_challenge_for_test

assert connection.settings_dict["HOST"] == os.environ["ENDOORA_DB_HOST"]
login = sorted(set(socket.gethostbyname_ex("login")[2]))
api = sorted(set(socket.gethostbyname_ex("api")[2]))
assert len(login) >= 2 and len(api) >= 2 and set(login).isdisjoint(api)
cookies = SimpleCookie()
csrf = ""


def call(node, path, status=200, payload=None, reason=None):
    headers = {"Host": "localhost", "X-Forwarded-Proto": "https", "Referer": "https://localhost/",
               "Cookie": cookies.output(header="", sep=";").strip(), "Content-Type": "application/json",
               "X-CSRFToken": csrf}
    conn = http.client.HTTPConnection(node, 8000, timeout=15)
    try:
        body = json.dumps(payload) if payload is not None else None
        conn.request("GET" if body is None else "POST", "/api/" + path, body, headers)
        reply = conn.getresponse()
        raw = reply.read()
        assert reply.status == status, (node, path, reply.status)
        if reason:
            data = json.loads(raw)
            assert data["code"] == "pow_verification_failed" and data["reason"] == reason
        for key, value in reply.getheaders():
            if key.lower() == "set-cookie":
                cookies.load(value)
        return json.loads(raw) if status == 200 else None
    finally:
        conn.close()


save = "gamification/skills/save/"
for node in login:
    call(node, "health/")
    call(node, save, 404)
    call(node, "auth/me/", 404)
for node in api:
    call(node, "health/")
for i, node in enumerate(login):
    cookies.clear()
    csrf = ""
    password = secrets.token_urlsafe(24)
    account = get_user_model().objects.create_user(email=f"{uuid4()}@example.invalid", password=password)
    credentials = {"email": account.email, "password": password}
    csrf = call(api[0], "auth/csrf/")["csrf_token"]
    if settings.ENDOORA_POW_REQUIRED:
        call(node, "auth/login/", 403, credentials, reason="missing_token")
        challenge = call(api[-1], "security/pow-challenge/")
        assert challenge["required"]
        credentials["pow_payload"] = _solve_challenge_for_test(challenge)
    saved_csrf, csrf = csrf, ""
    call(node, "auth/login/", 403, credentials)
    csrf = saved_csrf
    assert call(node, "auth/login/", payload=credentials)["id"] == str(account.pk)
    assert all(call(server, save)["owner"] == str(account.pk) for server in api)
    csrf = call(api[-1], "auth/csrf/")["csrf_token"]
    if settings.ENDOORA_POW_REQUIRED:
        call(login[(i + 1) % len(login)], "auth/login/", 403, credentials, reason="challenge_replayed")
    profile = {"nickname": f"Canary{i}", "avatar": "🦁", "visible": False}
    saved = call(api[0], save, payload={"owner": str(account.pk), "profile": profile})
    assert call(api[-1], save) == saved
    previous = cookies.output(header="", sep=";")
    call(api[-1], "auth/logout/", 204, {})
    for server in api:
        cookies.clear()
        cookies.load(previous)
        assert call(server, save)["owner"] is None
print("Verified CSRF, login-only routes, session handoff, profile consistency and logout on all replicas")
if os.environ.get("SKILLS_LOOPBACK") == "1":
    # Empty posts must never authenticate. Both aliases share one IP budget.
    # Only run against the local test gateway, outside the benchmark wave.
    denied_at_edge = 0
    for i in range(14):
        path = "/api/auth/login/" if i % 2 else "/backend/api/auth/login"
        conn = http.client.HTTPConnection("127.0.0.1", timeout=12, source_address=("127.2.1.1", 0))
        try:
            conn.request("POST", path, b"{}", {"Host": "localhost", "Content-Type": "application/json"})
            response = conn.getresponse()
            response.read()
            assert response.status in (403, 429), (path, response.status)
            assert not response.getheader("Set-Cookie", "").startswith(settings.SESSION_COOKIE_NAME + "=")
            if response.status == 429 and not response.getheader("X-Test-Upstream"):
                denied_at_edge += 1
        finally:
            conn.close()
    assert denied_at_edge, "Expected the gateway to enforce the shared login IP budget"
    print("Shared per-IP edge limit verified across both login aliases")
