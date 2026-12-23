"""Smoke-test both homepages and the six games on the closed PC preview."""
import re
import argparse

from playwright.sync_api import expect, sync_playwright

from check_launch_site import check_site
from private_preview import PC, browser_args


def run(site=PC):
    check_site(site.origin, "closed", str(site.cert))
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=browser_args(site) + ["--no-proxy-server"])
        context = browser.new_context(service_workers="block", viewport={"width": 1440, "height": 930})
        context.route("**/*", lambda route: (
            route.continue_() if route.request.url.startswith(site.origin + "/") else route.abort()
        ))
        # Exercise the no-recognizer path without microphone access or speech uploads.
        context.add_init_script("""for (const name of ["SpeechRecognition", "webkitSpeechRecognition"]) {
            Object.defineProperty(window, name, { value: undefined, configurable: true });
        }""")
        page = context.new_page()
        page.set_default_timeout(15000)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)[:200]))
        page.on("response", lambda response: (
            errors.append((response.status, response.url.split("?")[0])) if response.status >= 500 else None
        ))

        def visit(path):
            response = page.goto(site.origin + path, wait_until="domcontentloaded")
            assert response and response.status == 200 and page.url == site.origin + path, path
            expect(page.locator("main").first).to_be_visible()
            assert not errors, (path, errors)

        try:
            for path, label in [("/", "در انتظار ارزیابی"), ("/en", "Awaiting assessment")]:
                visit(path)
                expect(page.get_by_text(label, exact=True).first).to_be_attached()
                assert "96% Calibrated" not in page.locator("body").text_content()
                print("PASS assessment preview", path, flush=True)

            for skill in ("grammar", "vocabulary", "reading", "listening", "writing", "speaking"):
                # Wait for the client to apply the URL level before interacting
                # with buttons that are already visible in the static HTML.
                visit(f"/skills/{skill}/game?cefr=A2")
                a2 = page.get_by_role("tab", name=re.compile("^A2"))
                expect(a2).to_have_attribute("aria-selected", "true", timeout=15000)
                a1 = page.get_by_role("tab", name=re.compile("^A1"))
                a1.click()
                expect(a1).to_have_attribute("aria-selected", "true")
                # Reading starts from a story card instead of the level grid.
                selector = "startBtn" if skill == "reading" else "playBtn"
                play = page.locator(f'main button[class*="{selector}"]:enabled').first
                expect(play).to_be_visible()
                if skill == "grammar":
                    play.click()
                    briefing = page.locator('[role="dialog"][aria-labelledby="briefing-title"]')
                    expect(briefing).to_be_visible()
                    briefing.locator('button[class*="startBtn"]').click()
                    expect(briefing).not_to_be_visible()
                    timer = page.locator('[class*="stopwatch"]').filter(has_text="⏳").first
                    expect(timer).to_be_visible()
                    first = timer.inner_text()
                    expect(timer).not_to_have_text(first)
                    assert 0 < seconds(timer.inner_text()) < seconds(first)
                    print("PASS opening the grammar game and starting the countdown", flush=True)
                elif skill == "speaking":
                    play.click()
                    start = page.locator('button[class*="advanceActionBtn"]').first
                    expect(start).to_be_enabled()
                    start.click()
                    translate = page.locator('button[class*="translationToggleBtn"]').first
                    expect(translate).to_be_visible()
                    translate.click()
                    expect(translate).to_contain_text("بستن ترجمه")
                    mic = page.locator('button[class*="giantMicBtn"]').first
                    answers = page.locator('button[class*="fallbackChoiceBtn"]')
                    expect(answers).to_have_count(0)
                    mic.click()
                    expect(answers.first).to_be_visible()
                    answers.first.click()
                    page.get_by_role("button", name=re.compile("ادامه تحقیقات")).click()
                    expect(mic).to_be_visible()
                    expect(answers).to_have_count(0)
                    print("PASS speaking introduction, translation, fallback and next prompt", flush=True)
                assert not errors, (skill, errors)
                print("PASS unlocked game", skill, flush=True)
        finally:
            context.unroute_all(behavior="wait")
            browser.close()


def seconds(label):
    return int(re.search(r"(\d+)s", label)[1])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--staging", action="store_true", help="Use the separate private staging site on 9443")
    if parser.parse_args().staging:
        from private_staging import SITE as site
    else:
        site = PC
    run(site)
