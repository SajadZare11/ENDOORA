"""Run against localhost with fresh study and stranger accounts on a disposable DB."""
import os
import re
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

scripts = Path(__file__).parent
account = runpy.run_path(str(scripts / "smoke-skills-accounts.py"))
practice = runpy.run_path(str(scripts / "smoke-skills-practice.py"))
base, button, login = account["base"], account["button"], account["login"]
endpoint = account["path"] + "practice/"
draft_key = "draft:BOT-A1-01"
tag = os.getenv("SKILLS_ACCOUNT", "study")
text = "My name is Sparky. I am a friendly robot with two green eyes. I can walk to school with my friends."


def goto(p, skill):
    p.goto(f"{base}/skills/{skill}/game?cefr=A1", wait_until="domcontentloaded", timeout=90000)
    expect(p.get_by_text("پیشرفت با حساب شما همگام است.").first).to_be_visible(timeout=60000)


def writes(response):
    return (response.url.endswith(endpoint) and response.request.method == "POST" and response.ok
            and response.request.post_data_json["changes"])


def cards(p):
    return p.evaluate("""() => JSON.parse(localStorage.getItem('endoora_u_' +
      localStorage.endoora_active_user_id + '__leitner_deck_v1') || '[]').filter(c=>c.id.startsWith('game:'))""")


def editor(p):
    goto(p, "writing")
    case = p.locator('[class*="skillGameCard"]').filter(has_text="BOT-A1-01")
    button(case, "بررسی پرونده|حل مجدد").click()
    button(p, "بزن بریم").click()
    for word in ["My", "name", "is", "Sparky."]:
        p.get_by_role("button", name=word, exact=True).click()
    button(p, "تایید چینش قطعات").click()
    for word in ["and", "friendly", "happy"]:
        p.get_by_role("button", name=word, exact=True).click()
    button(p, "تکمیل دست").click()
    expect(p.locator("textarea")).to_be_visible()
    return p.locator("textarea")


def legacy_import(browser):
    p = login(browser, tag)
    # Simulate local data from the version before account sync existed.
    codes = [f"{prefix}-{tier}-{number:02d}"
             for tier in ("A1", "A2", "B1", "B2", "C1", "C2")
             for prefix in [{"A":"BOT", "B":"CASE", "C":"DOSSIER"}[tier[0]]]
             for number in range(1, 11)]
    p.evaluate("""codes => {
      const prefix = 'endoora_u_' + localStorage.endoora_active_user_id + '__';
      for (const code of codes) localStorage.setItem(prefix+'skills_draft_'+code, 'local '+code);
      localStorage.setItem('endoora_guest__skills_draft_BOT-A1-01', 'guest');
      localStorage.setItem(prefix+'leitner_deck_v1', JSON.stringify([
        {id:'custom-ignore', category:'grammar'},
        {id:'game:A1:grammar:1:legacy', category:'grammar', categoryLabelFa:'گرامر',
         originalMistake:'They ___ here.', correctedText:'are', explanationFa:'جمع', sourceTitle:'A1',
         boxLevel:1, intervalDays:1, nextReviewAt:new Date().toISOString(), createdAt:new Date().toISOString(),
         totalReviews:0, consecutiveSuccesses:0, lapseCount:1, isMastered:false}
      ]));
    }""", codes)
    uploads = []
    p.on("request", lambda r: uploads.extend(r.post_data_json["changes"])
         if r.url.endswith(endpoint) and r.method == "POST" else None)
    goto(p, "grammar")
    assert len(uploads) == 61
    assert all(c["key"].startswith(("game:", "draft:")) for c in uploads)
    assert all(c["value"] != "guest" for c in uploads)
    other = login(browser, tag)
    assert len(cards(other)) == 1
    assert other.evaluate("""codes => {
      const prefix = 'endoora_u_' + localStorage.endoora_active_user_id + '__';
      return codes.every(code => localStorage.getItem(prefix+'skills_draft_'+code) === 'local '+code)
        && !localStorage.getItem(prefix+'leitner_deck_v1').includes('custom-ignore');
    }""", codes)
    print("Imported 60 drafts and one game card. Skipped guest and unrelated cards.", flush=True)


def run(browser):
    a = login(browser, tag)
    a.context.grant_permissions([])
    for skill in practice["games"]["START"]:
        goto(a, skill)
        with a.expect_response(writes) as result:
            practice["mistake"](a, skill)
        assert not result.value.json()["conflicts"]
        print("Saved", skill, flush=True)
    assert len(cards(a)) == 6
    editor_a = editor(a)
    with a.expect_response(writes):
        editor_a.fill("First draft\nمتن آزمایشی")
    b = login(browser, tag)
    assert sorted(c["id"] for c in cards(a)) == sorted(c["id"] for c in cards(b))
    goto(b, "listening")
    panel = b.get_by_role("region", name="مرور اشتباه‌ها")
    button(panel, "تمرین کارت‌های امروز").click()
    button(panel, "نمایش پاسخ").click()
    with b.expect_response(writes):
        button(panel, "به یاد آوردم").click()
    goto(a, "listening")
    expect(button(a, "تمرین کارت‌های امروز")).to_have_count(0)
    assert next(c for c in cards(a) if c["category"] == "listening")["boxLevel"] == 2
    print("Six cards restored and review schedule synced", flush=True)
    editor_a = editor(a)
    editor_b = editor(b)
    expect(editor_b).to_have_value("First draft\nمتن آزمایشی")
    b.context.set_offline(True)
    editor_b.fill("Offline alternative")
    expect(b.get_by_text(re.compile("پیش‌نویس روی این دستگاه است"))).to_be_visible()
    with a.expect_response(writes):
        editor_a.fill("Edited on A")
    with b.expect_response(writes) as conflict:
        b.context.set_offline(False)
    assert conflict.value.json()["conflicts"] == [draft_key]
    expect(editor_b).to_have_value("Edited on A")
    b.locator("summary").filter(has_text="دو نسخه").click()
    with b.expect_response(writes):
        button(b, "جایگزینی با نسخهٔ این دستگاه").click()
    expect(editor(a)).to_have_value("Offline alternative")
    print("Conflict detected and offline text recovered", flush=True)
    stranger = login(browser, "stranger")
    assert not cards(stranger)
    expect(editor(stranger)).to_have_value("")
    stranger.context.close()
    with a.expect_response(writes):
        button(a, "پاک کردن پیش‌نویس").click()
    expect(editor(b)).to_have_value("")
    b.context.set_offline(True)
    editor_b.fill(text.replace("I am", "He are"))
    expect(b.get_by_text(re.compile("پیش‌نویس روی این دستگاه است"))).to_be_visible()
    with b.expect_response(writes):
        b.context.set_offline(False)
    expect(editor(a)).to_have_value(text.replace("I am", "He are"))
    button(a, "ارسال پیش").click()
    with a.expect_response(writes):
        a.get_by_placeholder(re.compile("متن اصلاح")).fill(text, timeout=90000)
    expect(editor(b)).to_have_value(text)
    with a.expect_response(lambda r: writes(r) and any(
            c["key"] == draft_key and c["value"] is None for c in r.request.post_data_json["changes"]
    ), timeout=90000):
        button(a, "ثبت نهایی").click()
    button(a, "بازگشت به نقشه مراحل").click()
    expect(editor(b)).to_have_value("")
    print("Privacy, clear, offline retry, revision and cleanup after passing verified", flush=True)


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True)
        expect.set_options(timeout=30000)
        try:
            if os.getenv("SKILLS_IMPORT"):
                legacy_import(browser)
            else:
                run(browser)
        finally:
            browser.close()
