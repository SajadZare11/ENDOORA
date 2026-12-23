"""Exercise the local writing game in a mobile Chromium viewport, including loss of MNLI."""
import sys
from playwright.sync_api import sync_playwright


def exercise(browser, origin, block):
    page = browser.new_page(service_workers="block", viewport={"width": 390, "height": 840})
    page.route("**/*", lambda route: route.continue_() if route.request.url.startswith(origin + "/") else route.abort())
    page.route("**/api/**", lambda route: route.fulfill(json={}))
    if block:
        page.route("**/models/writing/mnli-v1.onnx", lambda route: route.abort())
    page.set_default_timeout(20000)
    try:
        page.goto(origin + "/skills/writing/game?cefr=A2", timeout=120000, wait_until="domcontentloaded")
        page.locator('[role="tab"][aria-selected="true"]').filter(has_text="A2").wait_for()
        page.locator('[role="tab"]').filter(has_text="A1").first.click()
        page.locator('main button[class*="playBtn"]:enabled').first.click()
        page.locator('[role="dialog"][aria-labelledby="briefing-title"] button[class*="startBtn"]').click()
        for name in ["My", "name", "is", "Sparky."]:
            page.get_by_text(name, exact=True).last.click()
        submit = page.locator('button[class*="submitBtn"]:visible').last
        submit.click()
        for name in ["and", "friendly", "happy"]:
            page.get_by_text(name, exact=True).last.click()
        submit.click()
        good = "My name is Sparky. I am a friendly robot with two green eyes. I can walk to school with my friends."
        editor = page.locator('textarea:visible').last
        editor.fill(good + " I have a dog. I own a dog.")
        submit.click()
        panel = page.locator('section[aria-label="ارزیابی معنا و انسجام"]')
        feedback = panel.inner_text(timeout=55000)
        assert "روی دستگاه" in feedback
        assert ("مقایسهٔ تکمیلی" if block else "RESTATE") in feedback
        if not block:
            page.context.set_offline(True)
        editor.fill(good + " I cannot walk to school with my friends.")
        submit.click()
        retry = page.get_by_text("بازگشت به ویرایش متن", exact=True)
        retry.wait_for()
        if not block:
            assert "در دو جهت" in panel.inner_text()
        retry.click()
        editor.fill(good)
        submit.click()
        page.locator('button[class*="nextLevelBtn"]').wait_for()
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
        print("PASS", "encoder only" if block else "both models")
    finally:
        page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=["--no-proxy-server"])
        for block in (False, True):
            exercise(browser, sys.argv[1].rstrip("/"), block)
        browser.close()
