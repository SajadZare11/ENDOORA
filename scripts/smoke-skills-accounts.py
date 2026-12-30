"""Against a disposable localhost DB with fresh alpha, beta and offline @example.invalid users."""
import os
import re
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

base = os.environ["WEB_BASE_URL"].rstrip("/")
assert urlparse(base).hostname in ("127.0.0.1", "localhost")
path = "/backend/api/gamification/skills/"


def button(p, label):
    return p.get_by_role("button", name=re.compile(label)).first


def get(p, endpoint="save/"):
    r = p.request.get(base + path + endpoint)
    if r.status == 429:
        p.wait_for_timeout((int(r.headers.get("retry-after","60")) + 1) * 1000)
        r = p.request.get(base + path + endpoint)
    assert r.ok, r.status
    return r.json()


def login(browser, tag):
    page = browser.new_page(reduced_motion="reduce", service_workers="block")
    page.set_default_timeout(45000)
    if hasattr(page, "route_web_socket"):
        page.route_web_socket(re.compile(r"/_next/webpack-hmr"), lambda ws: None)
    page.on("response", lambda r: print("API error", r.status, r.url, r.text()[:200])
            if path in r.url and r.status >= 400 else None)
    page.on("pageerror", lambda e: print("Page error", e))
    page.goto(base + "/auth/login?next=/skills", wait_until="domcontentloaded", timeout=120000)
    consent = page.get_by_text("رد تحلیل اختیاری", exact=True)
    expect(consent).to_be_visible(timeout=25000)
    consent.click()
    page.locator("#login-email").fill(tag + os.getenv("SKILLS_TEST_SUFFIX", "") + "@example.invalid")
    page.locator("input[name=password]").fill(os.environ["SKILLS_TEST_PASSWORD"])
    page.locator("button[type=submit]").first.click()
    page.wait_for_url(base + "/skills", wait_until="domcontentloaded", timeout=90000)
    expect(page.get_by_text("پیشرفت با حساب شما همگام است.").first).to_be_visible(timeout=30000)
    assert get(page)["owner"] == page.evaluate("localStorage.endoora_active_user_id")
    print("login", tag)
    return page


def listen(p, name, offline=False, practice=False):
    if practice:
        def block_start(route):
            request = route.request
            if request.method == "POST" and "start" in request.post_data_json:
                return route.abort("internetdisconnected")
            route.continue_()
        p.route("**" + path + "save/", block_start)
    p.locator('a[href*="/listening/game"]').click()
    button(p,"شنود و کدشکنی").click()
    button(p,"بزن بریم").click()
    p.get_by_role("slider", name="تنظیم فرکانس رادیو").fill("91.4")
    for word in ["room", "twenty", "five", "twenty-five"]:
        p.get_by_role("button", name=word, exact=True).click()
    if offline:
        p.context.set_offline(True)
    button(p,"اتاق شماره بیست و پنج").click()
    if practice:
        expect(p.get_by_text(re.compile("پیشرفت ذخیره شد.*مهلت هفت‌روزه")).first).to_be_visible(timeout=30000)
        tier = get(p)["data"]["progress"]["listening"]["A1"]
        assert tier["totalXp"] == 0 and tier["unlockedLevel"] == 2, tier
        assert not get(p,"board/?cefr=A1&period=all-time")["listening"]["userRank"]
        assert not p.evaluate("Object.keys(localStorage).some(k=>k.includes('skills_outbox_'))")
        print("Offline start saved personal progress with no XP or ranking")
        return
    button(p,"تابلوی امتیازات").click()
    table = p.get_by_role("dialog", name="جدول برترین‌ها")
    if offline:
        expect(p.get_by_text(re.compile("ارتباط با حساب برقرار نشد")).first).to_be_attached()
        assert p.evaluate("Object.keys(localStorage).some(k=>k.includes('skills_outbox_'))")
        p.context.set_offline(False)
    expect(table.locator('[class*="currentUserRow"]')).to_have_count(1, timeout=30000)
    expect(table).not_to_contain_text("بازیکنان نمونه")
    # The board can see the committed score before the writer receives its acknowledgement.
    p.wait_for_function("!Object.keys(localStorage).some(k=>k.includes('skills_outbox_'))", timeout=35000)
    assert get(p)["data"]["progress"]["listening"]["A1"]["totalXp"] == 140
    button(table,"پروفایل من").click()
    table.get_by_placeholder("نام نمایشی شما").fill(name)
    button(table,"ذخیره").click()
    expect(table).to_contain_text(name)
    print("saved", name, "140 XP", "offline retry" if offline else "online")
    return table


if __name__ == "__main__":
    expect.set_options(timeout=20000)
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chrome", headless=True)
        if os.getenv("SKILLS_UNRANKED"):
            listen(login(b, os.getenv("SKILLS_ACCOUNT", "practice")), "", practice=True)
            b.close()
            raise SystemExit
        if os.getenv("SKILLS_ALL"):
            import runpy
            from pathlib import Path
            smoke = runpy.run_path(str(Path(__file__).with_name("smoke-skills-games.py")))
            tag = os.getenv("SKILLS_ACCOUNT", "gamma")
            if not os.getenv("SKILLS_RESTORE_ONLY"):
                page = login(b,tag)
                listen(page,"GameGamma")
                page.keyboard.press("Escape")
                page.get_by_role("link", name=re.compile("بازگشت به هاب")).click()
                expect(page.locator('a[href*="/grammar/game?cefr="]')).to_be_visible()
                smoke["completions"](page, account=get)
            other = login(b,tag)
            saved = get(other)["data"]
            assert len(saved["progress"]) == 6
            for skill in smoke["START"]:
                tier = "C1" if skill == "vocabulary" else "A1"
                assert get(other, f"board/?cefr={tier}&period=all-time")[skill]["userRank"]
                restored = other.evaluate("JSON.parse(localStorage.getItem('endoora_u_'+localStorage.endoora_active_user_id+'__skills_progress_v1'))")
                assert restored[skill][tier] == saved["progress"][skill][tier]
            print("Restored all six skills in new profile and verified ranks")
            b.close()
            raise SystemExit
        suffix = os.getenv("SKILLS_TEST_SUFFIX", "")
        alpha, beta = "GameAlpha" + suffix, "GameBeta" + suffix
        a = login(b,"alpha")
        listen(a,alpha)
        p = login(b,"beta")
        table = listen(p,beta)
        for label in ("رکورد امروز","۷ روز اخیر","کل زمان"):
            button(table,label).click()
            expect(table).to_contain_text(alpha)
            expect(table).to_contain_text(beta)
        button(table,"تالار مشاهیر").click()
        expect(table).to_contain_text(alpha)
        expect(table).to_contain_text(beta)
        other = login(b,"alpha")
        expect(other.locator('[class*="skillGameCard"]').filter(has_text="Listening")).to_contain_text("3 ستاره")
        other.locator('a[href*="/listening/game"]').click()
        expect(other.get_by_role("button",name="قفل شده")).to_have_count(8)
        button(other,"رتبه").click()
        restored = other.get_by_role("dialog",name="جدول برترین‌ها")
        expect(restored).to_contain_text(beta)
        expect(restored).to_contain_text(alpha)
        print("shared level, global and restored account passed")
        # Reopen the board from a fresh map and check the saved nickname before changing privacy.
        p.bring_to_front()
        p.reload(wait_until="domcontentloaded", timeout=90000)
        button(p, "رتبه").click()
        expect(table).to_contain_text(beta)
        button(table,"پروفایل من").click()
        table.get_by_role("checkbox").uncheck()
        button(table,"ذخیره").click()
        expect(table).not_to_contain_text(beta)
        assert beta not in str(get(a,"board/?cefr=A1&period=all-time"))
        print("privacy passed")
        for view in (a, p, other):
            view.context.close()
        listen(login(b,"offline"),"GameOffline",True)
        b.close()
