"""Exercise the maintenance pause on disposable HTTPS release containers only."""
import json
from pathlib import Path
import re
import secrets
import subprocess

from playwright.sync_api import expect, sync_playwright
from private_classroom import fresh, login
from private_release_stack import private_release_stack


def admin_inventory():
    root = Path(__file__).resolve().parents[1]
    folder = root / "apps/web/app/api/admin"
    table = (root / "docs/operations/ADMIN_CAPABILITIES.md").read_text(encoding="utf-8")
    rows = re.findall(r"^\| `([^`]+)` \| ([A-Z,]+) \| (Preview|Django) \|", table, re.M)
    documented = {path: sorted(methods.split(",")) for path, methods, _ in rows}
    actual = {
        file.parent.relative_to(folder).as_posix(): sorted(re.findall(
            r"export\s+(?:async\s+)?function\s+(GET|POST|DELETE|PUT|PATCH|OPTIONS|HEAD)\b",
            file.read_text(encoding="utf-8")))
        for file in folder.rglob("route.ts")
    }
    assert actual and len(rows) == len(documented) and documented == actual, {
        key: (documented.get(key), actual.get(key))
        for key in documented.keys() | actual.keys() if documented.get(key) != actual.get(key)
    }
    return [path for path, _, routing in rows if routing == "Preview"]


def check_status(page, origin, enabled):
    for route in ("/api/public/maintenance", "/backend/api/public/maintenance/"):
        response = page.request.get(origin + route)
        assert response.ok and "no-store" in response.headers["cache-control"], (route, response.status)
        assert response.json() == {"success": True, "isEnabled": enabled}, route


def toggle(page, pin, enabled):
    page.locator("#ops-pin").fill(pin)
    action = "شروع تعمیرات" if enabled else "پایان تعمیرات"
    with page.expect_response(lambda r: r.url.endswith("/server-ops/maintenance") and
                              r.request.method == "POST") as changed:
        page.get_by_role("button", name=action, exact=True).click()
    assert changed.value.ok, changed.value.status
    expect(page.get_by_text("ذخیره شد.", exact=False)).to_be_visible()
    expect(page.locator("#ops-pin")).to_have_value("")


def main():
    previews = admin_inventory()
    expect.set_options(timeout=15000)
    with private_release_stack(__doc__) as (origin, run, restart), sync_playwright() as pw, pw.chromium.launch(args=[
        "--no-proxy-server", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost",
    ]) as browser:
        password = secrets.token_urlsafe(32)
        pin = str(secrets.randbelow(90000000) + 10000000)
        run("exec", "-T", "api", "python", "manage.py", "shell", "-v", "0", "-c", """
import json, sys
from django.contrib.auth import get_user_model
from admin_dashboard.models import AdminSecurityConfig
password, pin = json.load(sys.stdin)
get_user_model().objects.create_user("operations@example.invalid", password, role="administrator", is_staff=True)
AdminSecurityConfig.get_instance().set_pin(pin)
""", input=json.dumps([password, pin]), text=True)
        admin = fresh(browser).new_page()
        guest = fresh(browser).new_page()
        guest.set_viewport_size({"width": 375, "height": 812})
        check_status(guest, origin, False)
        assert guest.request.get(origin + "/api/admin/server-ops/maintenance").status in (401, 403)
        login(admin, origin, "operations@example.invalid", password, "/operations/maintenance", "fa")
        toggle(admin, pin, True)
        check_status(guest, origin, True)
        for path in ("/", "/en", "/auth/register", "/pricing", "/checkout?order_type=wallet_topup"):
            response = guest.request.get(origin + path, max_redirects=0)
            assert response.status == 307 and response.headers["location"] in ("/maintenance", origin + "/maintenance"), (
                path, response.status, response.headers.get("location"))
            assert "no-store" in response.headers["cache-control"]
        guest.goto(origin + "/")
        guest.wait_for_url(origin + "/maintenance")
        expect(guest.get_by_role("heading", name="Endoora is undergoing maintenance")).to_be_visible()
        expect(guest.get_by_text("Timers keep running", exact=False)).to_be_visible()
        expect(guest.get_by_text("زمان فعالیت‌های قبلی", exact=False)).to_be_visible()
        for path in ("/placement", "/assignments", "/ielts/mock"):
            expect(guest.locator(f'main nav a[href="{path}"]').first).to_be_visible()
        assert guest.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
        for path in ("/auth/login", "/support", "/checkout/callback", "/ielts/mock", "/placement", "/assignments"):
            response = guest.request.get(origin + path, max_redirects=0)
            assert response.status < 400 and "maintenance" not in response.headers.get("location", ""), (path, response.status)
        print("PASS staff control, public pause, blocked entry points and continuing work")
        replica = run("run", "--rm", "--no-deps", "-T", "api", "python", "manage.py",
                      "set_maintenance_mode", "status", text=True, stdout=subprocess.PIPE)
        assert "Maintenance on" in replica.stdout
        print("PASS fresh API container sees the same pause")
        restart()
        check_status(guest, origin, True)
        admin.reload()
        toggle(admin, pin, False)
        check_status(guest, origin, False)
        guest.get_by_role("button", name="بررسی دوباره", exact=False).click()
        expect(guest.get_by_role("heading", name="Maintenance is off")).to_be_visible()
        assert guest.request.get(origin + "/", max_redirects=0).status == 200
        run("exec", "-T", "api", "python", "manage.py", "shell", "-v", "0", "-c", """
from audit.models import AuditEvent
events = AuditEvent.objects.filter(target_pk="maintenance_mode", actor__email="operations@example.invalid",
                                   action="update").order_by("occurred_at")
assert list(events.values_list("after_summary", flat=True)) == [{"enabled": True}, {"enabled": False}]
""")
        print("PASS API and web restart, status refresh, reopening and two audited changes")
        for action in ("on", "off"):
            run("exec", "-T", "api", "python", "manage.py", "set_maintenance_mode",
                action, "--reason", "local-recovery-check")
            check_status(guest, origin, action == "on")
        print("PASS emergency console pause and recovery")
        for path in previews:
            response = admin.request.get(origin + "/api/admin/" + path, max_redirects=0)
            assert response.status == 503 and response.json().get("error"), (path, response.status)
        print(f"PASS all {len(previews)} preview paths disabled for signed-in administrator")


if __name__ == "__main__":
    main()
