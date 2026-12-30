"""Exercise browser retries against an isolated localhost game account."""
import os
import runpy
import time
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright, expect

helpers = runpy.run_path(str(Path(__file__).with_name("smoke-skills-accounts.py")))
blocked, resumed, urls = {}, {}, {}


def once(route):
    req = route.request
    name = urlparse(req.url).path.split("/")[-2]
    if name == "save" and (req.method != "POST" or "round" not in req.post_data_json):
        return route.continue_()
    if name not in blocked:
        if name == "save":
            # The first response was lost after commit. A retry must reuse the round UUID.
            saved = route.fetch()
            assert saved.ok and saved.json()["ranked"]
        urls[name] = req.url
        blocked[name] = time.monotonic()
        return route.fulfill(status=429, headers={"Retry-After": "1"}, json={"detail": "test retry"})
    if req.url == urls[name]:
        resumed.setdefault(name, time.monotonic())
    route.continue_()


with sync_playwright() as pw:
    expect.set_options(timeout=30000)
    browser = pw.chromium.launch(channel="chrome", headless=True)
    try:
        page = helpers["login"](browser, os.getenv("SKILLS_ACCOUNT", "loadchrome"))
        page.route("**/gamification/skills/**", once)
        helpers["listen"](page, "TestRetry")
        for key in ("save", "practice", "board"):
            assert key in resumed, (key, resumed)
            assert resumed[key] - blocked[key] >= 0.98, (key, resumed[key] - blocked[key])
        print("Chrome recovered from 429 for practice, leaderboard and round. Outbox cleared, 140 XP.")
    finally:
        browser.close()
