"""Verify the private monitoring page, simulated alert receipt and an unsigned cutover hold."""
import json
import secrets
import subprocess

from playwright.sync_api import expect, sync_playwright

from private_classroom import fresh, login, submit_and_wait
from private_release_stack import private_release_stack


def cutover_hold(run):
    # No real signoff, archive or release index exists in this disposable database.
    result = run("exec", "-T", "api", "python", "manage.py", "shell", "-v", "0", "-c", """
from django.core.management import call_command, CommandError
try:
    call_command("check_cutover", mode="invite", index_sha256="a"*64, archive_sha256="b"*64,
                 max_backup_age_minutes=60, window_minutes=30)
except CommandError:
    pass
else:
    raise RuntimeError("Unsigned rehearsal was allowed")
""", stdout=subprocess.PIPE, text=True)
    report = json.loads(result.stdout.strip().splitlines()[-1])
    assert report["result"] == "HOLD"
    assert {"registration_scope", "candidate_or_evidence", "missing_or_revoked_signoff", "missing_backup"} <= set(
        report["blockers"])
    print("PASS unsigned cutover refused", ", ".join(report["blockers"]), flush=True)


def main():
    if not __debug__:
        raise RuntimeError("Keep rehearsal checks enabled")
    expect.set_options(timeout=30000)
    with private_release_stack(__doc__, release_defaults=True) as (origin, run, _), sync_playwright() as pw:
        cutover_hold(run)
        password = secrets.token_urlsafe(27)
        run("exec", "-T", "api", "python", "manage.py", "shell", "-v", "0", "-c", """
import sys
from accounts.models import User
from observability.models import DistributedTraceRecord, IncidentAlert, SystemMetricSnapshot
assert not any(m.objects.exists() for m in (DistributedTraceRecord, IncidentAlert, SystemMetricSnapshot))
User.objects.create_user("operator@example.invalid", sys.stdin.read(), role="administrator", is_staff=True)
""", input=password, text=True)
        browser = pw.chromium.launch(args=[
            "--no-proxy-server", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost",
        ])
        try:
            page = fresh(browser).new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append(type(error).__name__))
            overview = origin + "/backend/api/observability/overview/"
            assert page.request.get(overview).status in (401, 403)
            login(page, origin, "operator@example.invalid", password, "/operations/monitoring", "fa")
            empty = page.get_by_text("در حال حاضر هشدار فعالی ثبت نشده است.")
            expect(empty).to_be_visible()
            expect(page.get_by_text("هنوز ردگیری ثبت نشده است.")).to_be_visible()
            before = page.request.get(overview).json()
            assert before["database_pool"]["status"] == before["redis_cache"]["status"] == "ok"
            assert before["apm_metrics"]["scope"] == "process" and before["apm_metrics"]["uptime_percentage"] is None
            assert before["status"] != "OPTIMAL" and before["alerts_summary"]["active_count"] == 0
            assert "99.85" not in page.locator("body").inner_text()
            print("PASS signed-out access refused, real connection checks, no example uptime, alerts or traces", flush=True)
            test = submit_and_wait(page, page.get_by_role("button", name="اجرای مانور آزمایشی تاخیر"),
                                   "/drill/latency/")
            alert = test["generated_alert_id"]
            expect(page.get_by_text("نیازمند بررسی", exact=True)).to_be_visible()
            expect(page.get_by_text("Simulated Latency Threshold Exceeded", exact=False)).to_be_visible()
            ack = submit_and_wait(page, page.get_by_role("button", name="تایید دریافت هشدار", exact=False),
                                  f"/alerts/{alert}/ack/")
            assert ack["alert_id"] == alert and ack["status"] == "ACKNOWLEDGED"
            expect(empty).to_be_visible()
            page.reload()
            expect(empty).to_be_visible()
            after = page.request.get(overview).json()["alerts_summary"]
            assert after["acknowledged_count"] == 1 and not after["active_count"]
            assert not errors, errors
            print("PASS local test alert visible, acknowledged by operator and retained on reload", flush=True)
        finally:
            browser.close()


if __name__ == "__main__":
    main()
