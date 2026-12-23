"""Exercise each adventure in a fresh Chrome profile against the running Next server."""
import json
import os
import re
import subprocess
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

WEB = Path(__file__).resolve().parents[1] / "apps/web"
URL = os.getenv("WEB_BASE_URL", "http://127.0.0.1:3000").rstrip("/") + "/skills/reading/game"
LOADER = r"""import fs from 'node:fs'; import ts from 'typescript'; import {createRequire} from "node:module";
const req=createRequire(import.meta.url);
req.extensions[".ts"]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,"utf8"),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);
const groups=Object.entries(req('./data/skills/games/adventures/index.ts').ADVENTURE_STORIES_BY_CEFR);
const all=groups.flatMap(([,books])=>books);
console.log(JSON.stringify(groups));
"""
# One route per story with regression coverage for previously inconsistent choices.
ROUTES = {
    "A1": "BBABA BBAAB ABBAA BBBAA BAAAB",
    "A2": "AAABA BAAAB BAAAA BBBBA BAAAB BBABA",
    "B1": "BBABA BAAAA BBAAB BABBA BABBA BBBAA",
    "B2": "BAAAA ABAAB BBBBA BAAAB ABABA BAAAA",
    "C1": "ABAAB AAAAA ABBAB BBBAB BABAA",
    "C2": "AABBA BBBAA BAABA BABBA BBBBA",
}


def play(page, story, route, *, retry=False, repeat=False, passed=False):
    arena = page.get_by_role("dialog")
    path = ""
    for letter in route:
        node = story["nodes"]["node-" + (path or "root")]
        q = node["question"]
        expect(arena.locator('[class*="questionPromptEn"]')).to_have_text(q["promptEn"])
        if retry and not path:
            arena.get_by_role("button", name=re.compile("کلمات کلیدی")).click()
            word = arena.locator("button[aria-pressed]").first
            word.click()
            expect(word).to_have_attribute("aria-pressed", "true")
            word.click()
            wrong = q["options"][(q["correctIndex"] + 1) % len(q["options"])]
            for attempt in range(5):
                arena.get_by_role("button", name=wrong, exact=True).click()
                if not attempt:
                    expect(arena.locator('[class*="hintHighlighted"]')).to_have_text(q["hintSnippet"])
            arena.get_by_role("button", name=re.compile("شروع دوباره")).click()
        arena.get_by_role("button", name=q["options"][q["correctIndex"]], exact=True).click()
        choices = arena.locator('[role="button"][class*="choiceCard"]')
        expect(choices).to_have_count(2)
        choices.nth(0 if letter == "A" else 1).click()
        path += letter
    end = story["endings"]["ending-" + path]
    expect(arena.locator("h2")).to_have_text(end["titleEn"])
    expect(arena.locator('[class*="endingCategoryPill"]')).to_contain_text(path)
    expect(arena.locator('[class*="endingClimaxText"] p').first).to_have_text(
        end["climaxEn"].replace("*", "")
    )
    expect(arena).to_contain_text("پایان تکراری" if repeat else "پایان تازه")
    timer = arena.locator('[class*="timerPill"]').inner_text().strip()
    expect(arena.locator('[class*="endingSection"]')).to_contain_text(timer)
    if repeat:
        expect(arena).to_contain_text("بدون پاداش تازه")
    if passed:
        expect(arena).to_contain_text("دو داستان متفاوت را کامل کردی")
    arena.get_by_role("button", name=re.compile("بازگشت به فهرست")).click()


def main():
    groups = json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e", LOADER], cwd=WEB, encoding="utf-8"
    ))
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True)
        print("Chrome", browser.version, flush=True)
        page = browser.new_page(reduced_motion="reduce")
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.set_default_timeout(12000)
        page.goto(URL, wait_until="load", timeout=120000)
        consent = page.get_by_text("رد تحلیل اختیاری", exact=True)
        expect(consent).to_be_visible(timeout=20000)
        for _ in range(3):
            consent.click()
            try:
                expect(consent).to_be_hidden(timeout=3000)
                break
            except AssertionError:
                if not consent.is_visible():
                    break
        expect(consent).to_be_hidden()
        expect.set_options(timeout=12000)
        for level, stories in groups:
            page.get_by_role("tab").filter(has_text=level).first.click()
            for index, (story, route) in enumerate(zip(stories, ROUTES[level].split(), strict=True)):
                page.set_viewport_size({"width": 390 if index == 1 else 1366, "height": 844})
                card = page.locator('[class*="adventureCard"]').nth(index)
                expect(card).to_contain_text(story["titleEn"])
                card.get_by_role("button").click()
                first = level == "A1" and index == 0
                play(page, story, route, retry=first, passed=index == 1)
                expect(card).to_contain_text("1 از ۳۲")
                if first:
                    page.reload(wait_until="domcontentloaded")
                    expect(card).to_contain_text("1 از ۳۲")
                    card.get_by_role("button").click()
                    play(page, story, route, repeat=True)
                    expect(card).to_contain_text("1 از ۳۲")
                print(level, story["titleEn"], route, flush=True)
        browser.close()
        assert not errors, errors


if __name__ == "__main__":
    main()
