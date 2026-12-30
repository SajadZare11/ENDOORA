"""Check actual mistakes, replay and Leitner scheduling on all six A1 maps in Chrome."""
import json
import re
import runpy
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

scripts = Path(__file__).parent
games = runpy.run_path(str(scripts / "smoke-skills-games.py"))
reading = runpy.run_path(str(scripts / "smoke-reading-adventures.py"))
button = games["button"]


def data(source):
    return json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e", source], cwd=reading["WEB"], encoding="utf-8"
    ))


def mistake(p, skill):
    button(p, games["START"][skill]).click()
    if skill not in ("reading", "speaking"):
        button(p, "بزن بریم").click()
    if skill == "listening":
        p.get_by_role("slider", name="تنظیم فرکانس رادیو").fill("91.4")
        p.get_by_role("button", name="thirty", exact=True).click()
        p.locator('button[title="بستن پنجره"]').click()
    elif skill == "writing":
        for word in ["is","My","name","Sparky."]:
            p.get_by_role("button", name=word, exact=True).click()
        button(p, "تایید چینش قطعات").click()
        button(p, "متوجه شدم").click()
        p.locator('button[title="بستن"]').first.click()
    elif skill == "reading":
        q = data(reading["LOADER"])[0][1][0]["nodes"]["node-root"]["question"]
        p.get_by_role("button",name=q["options"][(q["correctIndex"]+1)%3],exact=True).click()
        button(p, "بستن صفحه بازی").click()
    elif skill == "grammar":
        circuits = data("""import {getGrammarStageData} from './data/skills/games/grammar-aef-curriculum.ts';
          console.log(JSON.stringify(getGrammarStageData("A1",1).circuits))""")
        pills = p.locator('button[class*="edgePillButton"]')
        expect(pills.first).to_be_enabled()
        prompt = p.locator('[class*="sentenceFragment"]').first.inner_text().strip()
        options = sorted(pills.all_inner_texts())
        node = next(c["nodes"][0] for c in circuits if c["startingPrompt"].strip() == prompt
                    and sorted(o["text"] for o in c["nodes"][0]["options"]) == options)
        wrong = next(o["text"] for o in node["options"] if not o["isCorrect"])
        pills.filter(has_text=re.compile("^"+re.escape(wrong)+"$")).first.click()
        p.locator('button[title="بستن بازی"]').click()
    elif skill == "speaking":
        wrong = data("""import {getSherlockStage} from './data/skills/games/sherlock-detective-curriculum.ts';
          console.log(JSON.stringify(getSherlockStage(1,"A1").tasks[0].fallbackChoices[1]))""")
        button(p, "شروع تحقیقات").click()
        p.locator('button[class*="giantMicBtn"]').click()
        p.get_by_role("button", name=wrong, exact=True).click()
        p.locator('button[aria-label="بستن"]').click()
    else:
        wrong = data("""import {getStreetVibeStage} from './data/skills/games/street-vibe-data.ts';
          console.log(JSON.stringify(getStreetVibeStage(1).wave1Items[0].options.find(o=>!o.isCorrect).text))""")
        p.locator('button[class*="optionBtn"]').filter(has=p.get_by_text(wrong, exact=True)).first.click()
        button(p, "خروج").click()


def run(p):
    p.goto(games["URL"],wait_until="domcontentloaded",timeout=120000)
    p.get_by_text("رد تحلیل اختیاری", exact=True).click()
    for skill in games["START"]:
        p.locator(f'a[href="/skills/{skill}/game?cefr=A1"]').click()
        expect(p.locator("h1").filter(has_text="A1")).to_be_visible(timeout=60000)
        mistake(p, skill)
        panel = p.get_by_role("region", name="مرور اشتباه‌ها")
        expect(panel).to_be_visible()
        p.reload(wait_until="domcontentloaded",timeout=60000)
        button(panel, "تمرین کارت‌های امروز").click()
        if skill == "listening":
            expect(panel.locator("audio")).to_have_attribute("src", "/audio/skills/listening/a1-01.mp3")
        button(panel, "نمایش پاسخ").click()
        button(panel, "به یاد آوردم").click()
        expect(panel).to_contain_text("۳ روز دیگر")
        expect(button(panel, "تمرین کارت‌های امروز")).to_have_count(0)
        games["check_width"](p)
        button(panel, "تمرین پیشنهادی").click()
        games["play"](p, skill, "A1")
        print("Review, scheduling and replay passed",skill,flush=True)
        p.get_by_role("link", name=re.compile("بازگشت به هاب")).click()
    assert not p.evaluate("localStorage.getItem('endoora_guest__skills_progress_v1')")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True)
        page = browser.new_page(reduced_motion="reduce", service_workers="block")
        if hasattr(page, "route_web_socket"):
            page.route_web_socket(re.compile(r"/_next/webpack-hmr"), lambda ws: None)
        page.context.grant_permissions([])
        page.set_default_timeout(25000)
        expect.set_options(timeout=15000)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        try:
            run(page)
            assert not errors, errors
        except Exception:
            print(page.url,errors,page.locator("body").inner_text()[-500:])
            raise
        finally:
            browser.close()
