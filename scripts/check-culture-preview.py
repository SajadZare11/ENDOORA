"""Verify every local culture lesson and practice project on a running private PC preview."""
import http.client
import json
import subprocess
import sys
import re
import ssl
import time

from playwright.sync_api import expect, sync_playwright

from private_preview import CERT, ORIGIN, ROOT, browser_args
from check_launch_site import check_site


def practice(page, base):
    raw = subprocess.check_output(["node", "--experimental-strip-types", "scripts/check-culture-catalog.mjs",
                                   "--practice-data"], cwd=ROOT)
    items = json.loads(raw)
    assert len(items) == 21
    for i, item in enumerate(items):
        # Each lesson and its reload check the guest session. Keep within the
        # shared guest limit even when Chromium runs the seven steps quickly.
        if i:
            time.sleep(max(0, 6 - (time.monotonic() - started)))
        started = time.monotonic()
        page.set_viewport_size({"width": 390 if i % 2 else 1366, "height": 850})
        response = page.goto(base + "/" + item["id"])
        assert response.ok
        steps = page.locator('nav[aria-label^="مراحل"] button')
        expect(steps).to_have_count(7)
        expect(page.locator("div[inert]")).to_have_count(0)
        finish = page.get_by_role("button", name="ثبت تکمیل این مرحله", exact=True)
        for step in range(7):
            steps.nth(step).click()
            if step == 2:
                for answer in item["answers"]:
                    page.get_by_role("button", name=answer, exact=True).click()
                expect(page.get_by_text("✓ انتخاب دقیق کاربردشناختی:", exact=True)).to_have_count(2)
            elif step == 4:
                page.get_by_role("button", name="نمایش پاسخ پیشنهادی").first.click()
                page.get_by_role("button", name="ثبت انجام این نقش").click()
                expect(page.get_by_role("button", name="✓ این نقش تمرین شد")).to_be_visible()
            elif step == 5:
                expect(page.locator("body")).to_contain_text(item["task"])
            elif step == 6:
                page.get_by_role("button", name="پر کردن نمونهٔ پیشنهادی این درس").click()
                expect(page.locator("#nb-goal")).to_have_value(item["goal"])
            finish.click()
            expect(page.get_by_role("button", name="✓ این مرحله تکمیل شد")).to_be_visible()
        page.reload()
        expect(page.get_by_role("button", name="✓ این مرحله تکمیل شد")).to_be_visible()
        expect(steps.filter(has_text="✓")).to_have_count(7)
        steps.last.click()
        expect(page.locator("#nb-goal")).to_have_value(item["goal"])
        print("PASS", item["id"], "seven steps, quiz, role and notebook reload", flush=True)


def main():
    if not __debug__:
        raise RuntimeError("Enable assertions")
    check_site(ORIGIN, "closed", str(CERT))
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=browser_args() + ["--no-proxy-server"])
        try:
            context = browser.new_context(service_workers="block")
            context.route("**/*", lambda route: route.continue_()
                          if route.request.url.startswith(ORIGIN + "/") else route.abort())
            page = context.new_page()
            errors = []
            def check_limit(response):
                if response.status == 429:
                    kind = "guest session" if response.url.endswith("/api/auth/me/") else "other request"
                    errors.append(f"HTTP 429 during {kind}")

            context.on("response", check_limit)
            page.on("pageerror", lambda exc: errors.append(type(exc).__name__))
            page.set_default_timeout(20000)
            base = ORIGIN + "/skills/culture"
            if "--practice" in sys.argv:
                practice(page, base)
                assert not errors, errors
                return
            tls = ssl.create_default_context(cafile=str(CERT))
            paths = set()
            # Four browser navigations per level check the shared guest session.
            # Leave room in its 30/minute limit for the extra tab and recovery checks.
            next_level = time.monotonic()
            for level in ("a1", "a2", "b1", "b2", "c1", "c2"):
                time.sleep(max(0, next_level - time.monotonic()))
                next_level = time.monotonic() + 14
                source = (ROOT / f"apps/web/data/culture/levels-{level}.ts").read_text(encoding="utf8")
                lessons = re.findall(r'^    id: "(' + level + r'-\d+)",', source, re.M)
                assert lessons and len(set(lessons)) == len(lessons)
                for lesson in lessons:
                    path = base + "/" + lesson
                    conn = http.client.HTTPSConnection("127.0.0.1", 8443, context=tls, timeout=20)
                    try:
                        conn.request("GET", path.removeprefix(ORIGIN))
                        response = conn.getresponse()
                        html = response.read()
                        assert response.status == 200 and b"<title>" in html and lesson.encode() in html, (
                            lesson, response.status)
                        paths.add(path)
                    finally:
                        conn.close()
                page.set_viewport_size({"width": 390 if level in ("a2", "b2", "c2") else 1366, "height": 850})
                route = base + "/" + level + "-capstone"
                result = page.goto(route, wait_until="domcontentloaded")
                assert result.ok and page.url == route, (level, result.status)
                expect(page.locator("#capstone-notes")).to_be_visible()
                expect(page.locator("div[inert] #capstone-notes")).to_have_count(0)
                save = page.get_by_role("button", name="ثبت انجام سناریو")
                expect(save.first).to_be_visible()
                completed = page.get_by_role("button", name="✓ اجرا شد")
                expect(completed).to_have_count(0)
                save.first.click()
                expect(completed).to_have_count(1)
                page.reload()
                expect(completed).to_have_count(1)
                page.goto(base + "/" + lessons[0])
                finish = page.get_by_role("button", name="ثبت تکمیل این مرحله", exact=True)
                expect(finish).to_be_visible()
                expect(page.locator("div[inert]")).to_have_count(0)
                finish.click()
                done = page.get_by_role("button", name="✓ این مرحله تکمیل شد", exact=True)
                expect(done).to_be_visible()
                page.reload()
                expect(done).to_be_visible()
                print(f"PASS {level} {len(lessons)} lessons, one lesson step and one project scenario persisted", flush=True)
            time.sleep(max(0, next_level - time.monotonic()))
            page.goto(base)
            total = str(len(paths)).translate(str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹"))
            expect(page.locator("body")).to_contain_text(total + " درس موقعیتی")
            # A fresh guest tab in the same profile should not inherit the first tab's work.
            guest = context.new_page()
            # A legacy shared notebook has no owner. Preserve it without displaying it.
            guest.add_init_script("""
                if (!localStorage.getItem("endoora_culture_program_v1")) localStorage.setItem("endoora_culture_program_v1", JSON.stringify({
                    version: 1, capstones: {"a2-capstone": {
                        completedScenarioIds: [], checkedCriteria: [], evaluations: [],
                        notesOrTranscript: "Unassigned example note"
                    }}
                }));
            """)
            guest.goto(base + "/a2-capstone")
            expect(guest.locator("#capstone-notes")).to_be_visible()
            expect(guest.locator("div[inert] #capstone-notes")).to_have_count(0)
            expect(guest.get_by_role("button", name="✓ اجرا شد")).to_have_count(0)
            expect(guest.locator("#capstone-notes")).to_have_value("")
            guest.locator("#capstone-notes").fill("Guest example")
            guest.reload()
            expect(guest.locator("#capstone-notes")).to_have_value("Guest example")
            assert guest.evaluate("""JSON.parse(localStorage.getItem("endoora_culture_program_v1"))
                                    .capstones["a2-capstone"].notesOrTranscript""") == "Unassigned example note"
            # Limit this fault to a single disposable browser tab and the culture key.
            guest.evaluate("""() => {
                const write = Storage.prototype.setItem;
                Storage.prototype.setItem = function(key, value) {
                    if (key.endsWith("culture_program_v1")) throw new DOMException("Full", "QuotaExceededError");
                    return write.call(this, key, value);
                };
            }""")
            guest.locator("#capstone-notes").fill("Unsaved guest example")
            expect(guest.get_by_text("ذخیره در مرورگر انجام نشد.", exact=False)).to_be_visible()
            expect(guest.locator("#capstone-notes")).to_have_value("Unsaved guest example")
            print("PASS unassigned notes stayed private and a failed browser save showed a warning")
            guest.close()
            # Simulate the session service failing. Saved notes must stay hidden on uncertainty.
            page.route("**/backend/api/auth/me/", lambda route: route.fulfill(status=503, json={}))
            page.goto(base + "/a2-capstone")
            expect(page.get_by_text("بررسی حساب ممکن نشد.", exact=False)).to_be_visible()
            expect(page.locator("div[inert] #capstone-notes")).to_have_count(1)
            expect(page.get_by_role("button", name="✓ اجرا شد")).to_have_count(0)
            page.unroute("**/backend/api/auth/me/")
            page.reload()
            expect(page.get_by_role("button", name="✓ اجرا شد")).to_have_count(1)
            print("PASS guest tab separation, session service outage and recovery")
            assert not errors, errors
            assert len(paths) == 84
            print(f"PASS {len(paths)} culture routes and six capstone projects", flush=True)
        finally:
            browser.close()


if __name__ == "__main__":
    main()
