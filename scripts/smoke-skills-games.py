"""Run against Next dev or production with WEB_BASE_URL and Playwright's Chrome channel."""
import os
import re
from playwright.sync_api import sync_playwright, expect

URL = os.environ.get("WEB_BASE_URL", "http://127.0.0.1:3000").rstrip("/") + "/skills"
LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"]
START = {
    "grammar": "شروع مدار",
    "writing": "بررسی پرونده",
    "listening": "شنود و کدشکنی",
    "reading": "بزن بریم توی قصه",
    "speaking": "شروع مأموریت",
    "vocabulary": "شروع استریت|شروع چالش مکالمه|شروع استیج",
}


def button(page, pattern):
    return page.get_by_role("button", name=re.compile(pattern)).first


def check_width(page):
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"), page.url


def play(page, skill, level):
    if skill == "speaking":
        button(page, "شروع تحقیقات").click()
        button(page, "ترجمه فارسی").click()
        close = page.locator('button[aria-label="بستن"]')
    elif skill == "reading":
        button(page, "کلمات کلیدی").click()
        close = button(page, "بستن صفحه بازی")
    else:
        button(page, "بزن بریم").click()
        if skill == "grammar":
            button(page, "الگوی عبارت").click()
            button(page, "رادار DKT").click()
            button(page, "بستن رادار").click()
            button(page, "تحلیل علّی").click()
            button(page, "بستن پنل تشخیصی").click()
            close = page.locator('button[title="بستن بازی"]')
        elif skill == "writing":
            button(page, "سناریو و راهنما").click()
            button(page, "بزن بریم").click()
            close = page.locator('button[title="بستن"]').first
        elif skill == "listening":
            button(page, "۰.۲").click()
            close = page.locator('button[title="بستن پنجره"]')
        elif level == "A1":
            close = button(page, "خروج")
        else:
            close = page.locator('button[title="خروج از بازی"]')
    check_width(page)
    close.click()
    expect(close).to_be_hidden()


def integration(page):
    # Finish a real listening round from quick play, then verify both maps and both leaderboards.
    page.set_viewport_size({"width":390, "height":844})
    cards = page.locator('[class*="skillGameCard"]')
    def quick(skill):
        cards.filter(has=page.locator(f'a[href*="/{skill}/game"]')).get_by_role("button").click()
    def back():
        page.get_by_role("link", name=re.compile("بازگشت به هاب")).click()
        expect(page.locator('a[href*="/grammar/game?cefr="]')).to_be_visible(timeout=30000)
    theme = button(page, "حالت تاریک")
    if theme.get_attribute("aria-pressed") == "false":
        theme.click()
    quick("listening")
    button(page, "بزن بریم").click()
    dial = page.get_by_role("slider", name="تنظیم فرکانس رادیو")
    with page.expect_response(re.compile(r"/audio/skills/listening/a1-01\.mp3")) as recording:
        dial.fill("91.4")
    assert recording.value.ok
    for word in ["room", "twenty", "five", "twenty-five"]:
        page.get_by_role("button", name=word, exact=True).click()
    button(page, "اتاق شماره بیست و پنج").click()
    button(page, "تابلوی امتیازات").click()
    table = page.get_by_role("dialog", name="جدول برترین‌ها")
    expect(table.locator("h3")).to_contain_text("شنیداری")
    row = table.locator('[class*="currentUserRow"]')
    expect(row).to_have_count(1)
    def fits():
        assert table.evaluate("el=>el.scrollWidth <= el.clientWidth + 1")
    fits()
    saved = page.evaluate('JSON.parse(localStorage.getItem("endoora_guest__skills_progress_v1"))')
    level = saved["listening"]["A1"]
    assert level["unlockedLevel"] == 2 and level["stars"] == {"1":3}
    def fa(n):
        return f"{n:,}".translate(str.maketrans("0123456789,", "۰۱۲۳۴۵۶۷۸۹٬"))
    periods = ["رکورد امروز", "۷ روز اخیر", "کل زمان"]
    for period in periods:
        button(table, period).click()
        expect(row).to_contain_text(fa(level["bestPoints"]["1"]))
    button(table,"پروفایل من").click()
    table.get_by_placeholder("نام نمایشی شما").fill("آزمون بازی")
    table.get_by_placeholder("شهر شما").fill("تهران")
    fits()
    button(table,"ذخیره").click()
    expect(row).to_contain_text("آزمون بازی")
    button(table,"تالار مشاهیر").click()
    for period in periods:
        button(table, period).click()
        expect(row).to_contain_text(fa(level["totalXp"]))
        fits()
    page.keyboard.press("Escape")
    expect(table).to_be_hidden()
    page.reload(wait_until="domcontentloaded", timeout=60000)
    expect(page.locator('[class*="statBadge"]').first).to_contain_text(fa(level["totalXp"]))
    expect(cards.filter(has_text="Listening")).to_contain_text("3 ستاره")
    page.locator('a[href*="/listening/game"]').click()
    expect(page.get_by_role("button",name="قفل شده")).to_have_count(8, timeout=30000)
    button(page, "رتبه").click()
    expect(row).to_contain_text("آزمون بازی")
    button(table, "بستن").click()
    back()
    quick("grammar")
    button(page, "بزن بریم").click()
    button(page,"رادار DKT").click()
    expect(page.get_by_text(re.compile("برای دریافت پیشنهاد مرور"))).to_be_visible()
    button(page,"بستن رادار").click()
    page.locator('button[class*="edgePillButton"]').first.click()
    button(page,"رادار DKT").click()
    button(page,"شروع تمرین پیشنهادی").click()
    expect(page.locator('button[class*="edgePillButton"]').first).to_be_enabled()
    page.locator('button[title="بستن بازی"]').click()
    for skill in ("vocabulary","speaking","writing","reading"):
        quick(skill)
        if skill == "reading":
            button(page, START[skill]).click()
        play(page, skill, "A1")
        if skill == "reading":
            page.locator('button[title="بستن"]').click()
    page.locator('a[href*="/writing/game"]').click()
    banner = page.get_by_text(re.compile("پرونده طلایی امروز"))
    tier = re.search(r"[ABC][12]", banner.inner_text()).group()
    button(page, "شروع پرونده").click()
    button(page, "بزن بریم").click()
    assert "cefr=" + tier in page.url
    page.locator('button[title="بستن"]').first.click()
    back()
    page.get_by_role("tab").filter(has_text="A1").first.click()
    print("Quick play, listening win, records, profile, review, bounty passed", flush=True)


def completions(page, account=None):
    # Finish one representative round in every other skill with the same profile.
    import json
    from pathlib import Path
    import runpy
    import subprocess
    reading = runpy.run_path(str(Path(__file__).with_name("smoke-reading-adventures.py")))
    web = reading["WEB"]
    def data(source):
        return json.loads(subprocess.check_output(
            ["node", "--input-type=module", "-e", source], cwd=web, encoding="utf-8"
        ))
    def launch(skill, tier="A1"):
        page.get_by_role("tab").filter(has_text=tier).first.click()
        page.locator(f'a[href="/skills/{skill}/game?cefr={tier}"]').click()
        expect(page.locator("h1").filter(has_text=tier)).to_be_visible(timeout=60000)
        button(page, START[skill]).click()
        if skill not in ("reading","speaking"):
            button(page, "بزن بریم").click()
    def verify(skill, tier="A1"):
        if account:
            page.wait_for_function("!Object.keys(localStorage).some(k=>k.includes('skills_outbox_'))")
            progress = account(page)["data"]["progress"]
        else:
            progress = page.evaluate('JSON.parse(localStorage.getItem("endoora_guest__skills_progress_v1"))')
        current = progress[skill][tier]
        assert current["totalXp"] > 0 and current["stars"]["1"] > 0
        if skill != "reading":
            assert current["unlockedLevel"] == 2
        page.get_by_role("link", name=re.compile("بازگشت به هاب")).click()
        expect(page.locator(f'a[href="/skills/{skill}/game?cefr={tier}"]')).to_be_visible(timeout=30000)
        total = sum(v[tier]["totalXp"] for v in progress.values() if tier in v)
        expected = f"{total:,}".translate(str.maketrans("0123456789,", "۰۱۲۳۴۵۶۷۸۹٬"))
        expect(page.locator('[class*="statBadge"]').first).to_contain_text(expected)
        print("Completed",skill,tier,current["totalXp"],"XP, tier total",total,flush=True)

    page.set_viewport_size({"width":1366,"height":900})
    page.context.grant_permissions([])
    launch("speaking")
    button(page, "شروع تحقیقات").click()
    for answer in ["What is the girl's name?", "Where was she kidnapped from?", "Where was she taken from, Inspector?"]:
        page.locator('button[class*="giantMicBtn"]').click()
        expect(page.get_by_text(re.compile("صدا دریافت نشد"))).to_be_visible()
        page.get_by_role("button", name=answer, exact=True).click()
        button(page, "ادامه تحقیقات").click()
    button(page, "ورود به اپیزود 2").click()
    expect(page.locator('[class*="caseBadge"]')).to_contain_text("مرحله 2")
    page.locator('button[aria-label="بستن"]').click()
    verify("speaking")

    launch("grammar")
    circuits = data("""import {getGrammarStageData} from './data/skills/games/grammar-aef-curriculum.ts';
      console.log(JSON.stringify(getGrammarStageData("A1",1).circuits))""")
    pills = page.locator('button[class*="edgePillButton"]')
    expect(pills.first).to_be_enabled()
    prompt = page.locator('[class*="sentenceFragment"]').first.inner_text().strip()
    options = sorted(pills.all_inner_texts())
    circuit = next(c for c in circuits if c["startingPrompt"].strip() == prompt
                   and sorted(o["text"] for o in c["nodes"][0]["options"]) == options)
    nodes = {n["id"]:n for n in circuit["nodes"]}
    node = nodes["n0"]
    while not node.get("isGoal"):
        answer = next(o for o in node["options"] if o["isCorrect"])
        pills.filter(has_text=re.compile("^"+re.escape(answer["text"])+"$")).first.click()
        node = nodes[answer["nextNodeId"]]
    button(page, "مشاهده کارنامه").click()
    button(page, "رفتن به مرحله بعد").click()
    button(page, "بزن بریم").click()
    page.locator('button[title="بستن بازی"]').click()
    verify("grammar")

    launch("vocabulary", "C1")
    turns = data("""import {getScenarioForStage} from './data/skills/games/continuous-dialogues.ts';
      console.log(JSON.stringify(getScenarioForStage('C1',1).turns))""")
    for turn in turns:
        card = page.locator('[class*="comebackText"]').filter(has_text=turn["correctComeback"])
        expect(card).to_be_visible()
        # The partner types for up to half a second before accepting the next turn.
        page.wait_for_timeout(650)
        card.click()
        expect(card).to_have_count(0)
    button(page, "رتبه‌بندی سرعت").click()
    button(page.get_by_role("dialog"),"بستن").click()
    verify("vocabulary","C1")

    launch("reading")
    story = data(reading["LOADER"])[0][1][0]
    reading["play"](page,story,"BBABA")
    verify("reading")

    # Exercise a known A1 bounty date in this disposable Chrome profile.
    import datetime
    if not account:
        page.clock.set_fixed_time(datetime.datetime(2026,1,1,12))
    launch("writing")
    if not account:
        expect(page.get_by_text("👑 پرونده طلایی روز",exact=True)).to_be_visible()
    for word in ["My","name","is","Sparky."]:
        page.get_by_role("button",name=word,exact=True).click()
    button(page,"تایید چینش قطعات").click()
    for word in ["and","friendly","happy"]:
        page.get_by_role("button",name=word,exact=True).click()
    button(page,"تکمیل دست").click()
    text = "My name is Sparky. I am a friendly robot with two green eyes. I can walk to school with my friends."
    page.locator("textarea").fill(text.replace("I am","He are"))
    button(page,"ارسال پیش").click()
    page.get_by_placeholder(re.compile("متن اصلاح")).fill(text,timeout=60000)
    button(page,"ثبت نهایی").click()
    if not account:
        expect(page.get_by_text(re.compile("پاداش پروندهٔ امروز.*120 XP"))).to_be_visible(timeout=60000)
    button(page,"بازگشت به نقشه مراحل").click()
    if not account:
        expect(button(page,"شروع پرونده")).to_have_count(0)
    verify("writing")


def run(page):
    page.goto(URL, wait_until="domcontentloaded", timeout=120000)
    consent = page.get_by_text("رد تحلیل اختیاری", exact=True)
    expect(consent).to_be_visible(timeout=20000)
    for _ in range(3):
        consent.click()
        try:
            expect(consent).to_be_hidden(timeout=2500)
            break
        except AssertionError:
            if not consent.is_visible():
                break
    expect(consent).to_be_hidden()
    if os.getenv("SKILLS_FINISH"):
        return completions(page)
    if os.getenv("SKILLS_QUICK"):
        integration(page)
        return completions(page)
    for i, skill in enumerate(START):
        level = LEVELS[(i + 1) % 6]
        page.get_by_role("tab").filter(has_text=level).first.click()
        for key in START:
            link = page.locator(f'a[href="/skills/{key}/game?cefr={level}"]')
            expect(link).to_have_count(1)
        link = page.locator(f'a[href="/skills/{skill}/game?cefr={level}"]')
        if i % 2:
            link.click()
        else:
            link.press("Enter")
        expect(page.locator("h1").filter(has_text=level)).to_be_visible(timeout=60000)
        for j, tier in enumerate(LEVELS):
            width = [390, 768, 1366][j % 3]
            page.set_viewport_size({"width":width, "height":844})
            theme = button(page, "حالت تاریک")
            if theme.get_attribute("aria-pressed") != str(j >= 3).lower():
                theme.click()
            expect(theme).to_have_attribute("aria-pressed", str(j >= 3).lower())
            page.get_by_role("tab").filter(has_text=tier).first.click()
            expect(page.locator("h1").filter(has_text=tier)).to_be_visible()
            assert "cefr=" + tier in page.url
            check_width(page)
            if skill != "reading":
                expect(button(page, "قفل شده")).to_be_disabled()
                expect(page.get_by_role("button", name="قفل شده")).to_have_count(9)
            button(page, START[skill]).click()
            play(page, skill, tier)
            print(skill, tier, width, "dark" if j >= 3 else "light", flush=True)
        page.reload(wait_until="domcontentloaded", timeout=60000)
        expect(page.locator("h1").filter(has_text="C2")).to_be_visible()
        page.get_by_role("link", name=re.compile("بازگشت به هاب")).click()
        expect(page.locator('a[href="/skills/grammar/game?cefr=C2"]')).to_be_visible(timeout=30000)
        check_width(page)
    page.get_by_role("tab").filter(has_text="A1").first.click()
    integration(page)
    completions(page)


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True)
        print("Chrome", browser.version, flush=True)
        page = browser.new_page(reduced_motion="reduce", service_workers="block")
        # Avoid unrelated Next dev hot reloads in the middle of a round.
        if hasattr(page, "route_web_socket"):
            page.route_web_socket(re.compile(r"/_next/webpack-hmr"), lambda ws: None)
        page.set_default_timeout(45000)
        expect.set_options(timeout=15000)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        try:
            run(page)
            assert not errors, errors
        except Exception:
            print(page.url, errors, page.locator("body").inner_text()[-600:])
            page.screenshot(path=os.path.join(os.getenv("TEMP", "."), "skills-failure.png"))
            raise
        finally:
            browser.close()
