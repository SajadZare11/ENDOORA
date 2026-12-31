"""Check Persian progress and mock results in Chromium using synthetic, private API replies."""
from datetime import datetime, timedelta, timezone
import json
from pathlib import Path
import sys
from urllib.parse import urlparse
from playwright.sync_api import expect, sync_playwright

origin = sys.argv[1]
if urlparse(origin).hostname not in ("localhost", "127.0.0.1"):
    raise SystemExit("Use a local Next server")
folder = Path(__file__).resolve().parents[1]/".cache"/"ielts-goal"
folder.mkdir(parents=True, exist_ok=True)
papers = json.loads((folder.parents[1]/"apps/web/data/ielts/candidate.json").read_text(encoding="utf-8"))
now = datetime.now(timezone.utc)


def row(number, band, general=False):
    section = dict(correct=30, total=40, blank=2, band=band, parts=[
        dict(part=1, correct=10, total=10, blank=0), dict(part=2, correct=20, total=30, blank=2)])
    date = (now-timedelta(days=number)).isoformat()
    return dict(id=f"attempt-{number}", test=f"test-{number}", title=f"Test {number}", general=general,
                started=date, finished=date, complete=True, reviewed=True, scores=dict(
                    listening=section, reading=section, speaking=band, writing=band, overall=band,
                    rubric=dict(speaking={"Pronunciation":5})))


history = [row(1,7),row(2,6.5),row(3,6),row(4,9,True)]
attempts = []
for paper in [p for p in papers if p["category"]=="Academic"][:2]:
    module = next(m for m in paper["modules"] if m["skill"]=="listening")
    q = next(q for s in module["sections"] for q in s["questions"] if
             not q.get("answer_group") and not q["prompt"].startswith(("Letter","Roman")))
    attempts.append(dict(id=paper["id"],exam_id=paper["id"],category="Academic",skill="listening",
                         finished_at=now.isoformat(),status="submitted",band_score=6,grading_results=[
                             dict(question_id=q["id"],user_answer="guess",accepted_answers=["key"],is_correct=False)]))
report = dict(history[0],recorded=[],feedback="",answers={},sections=[
    dict(skill="listening",tasks=[dict(part=2,title="Review",audio="/sample.mp3",questions=[],id="p2")])])
with sync_playwright() as p:
    browser = p.chromium.launch()
    for width in (390,1360):
        page = browser.new_page(viewport={"width":width,"height":920},service_workers="block")
        errors = []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        account = {"tests":[],"history":history}
        page.route("**/backend/api/ielts/mocks/",lambda route: route.fulfill(json=account))
        page.route("**/backend/api/ielts/mocks/attempt-1/",lambda route: route.fulfill(json=report))
        page.goto(origin+"/ielts/mock",wait_until="domcontentloaded",timeout=240000)
        panel = page.get_by_role("region",name="روند چهار مهارت")
        expect(panel.get_by_text("برآورد فعلی باند کل")).to_contain_text("6.5",timeout=45000)
        expect(panel.get_by_text("تمرین پیشنهادی امروز")).to_be_visible()
        panel.get_by_label("هدف من").select_option("6")
        expect(panel.get_by_text("در 3 آزمون از 3 آزمون")).to_be_visible()
        panel.get_by_label("نوع آزمون").select_option("general")
        expect(panel.get_by_text("2 آزمون دیگر لازم است")).to_be_visible()
        expect(panel.get_by_text("برآورد فعلی باند کل")).to_have_count(0)
        panel.get_by_label("نوع آزمون").select_option("academic")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2")
        panel.screenshot(path=folder/f"progress-{width}.png")
        panel.get_by_role("link",name="باز کردن کارنامه برای مرور").click()
        expect(page.get_by_text("باند کل تمرینی 7")).to_be_visible(timeout=45000)
        expect(page.locator("#review-listening")).to_have_attribute("open","")
        expect(page.get_by_label("مرور فایل شنیداری بخش 2")).to_have_attribute("src","/sample.mp3")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2")
        page.get_by_role("region", name="خلاصهٔ نمره‌ها").screenshot(path=folder/f"result-{width}.png")
        page.goto(origin+"/ielts/mock",wait_until="domcontentloaded",timeout=120000)
        expect(panel.get_by_label("هدف من")).to_have_value("6")
        account["history"] = []
        page.evaluate("""() => {
          localStorage.setItem('endoora_active_user_id','second-learner');
          window.dispatchEvent(new Event('endoora:auth-user-changed'));
        }""")
        expect(panel).to_have_count(0)
        expect(page.get_by_role("heading",name="آزمون کامل آیلتس")).to_be_visible()
        expect(page.get_by_text("Test 1",exact=True)).to_have_count(0)
        page.evaluate("localStorage.removeItem('endoora_active_user_id')")
        page.evaluate("""attempts => {
          const prefix='endoora_guest__ielts_attempt';
          localStorage.setItem(prefix+'s_index',JSON.stringify(attempts.map(a=>a.id)));
          for (const a of attempts) localStorage.setItem(prefix+'_'+a.id,JSON.stringify(a));
        }""",attempts)
        page.goto(origin+"/ielts",wait_until="domcontentloaded",timeout=180000)
        page.locator("summary",has_text="تمرین هدفمند").click(timeout=45000)
        patterns = page.get_by_role("region",name="اشتباهات تکراری")
        expect(patterns.get_by_text("در 2 آزمون متفاوت اشتباه داشتی")).to_be_visible()
        patterns.get_by_role("button",name="مرور 2 سؤال").click()
        expect(page.get_by_label("فقط اشتباهاتِ موعد مرور")).to_be_checked()
        expect(page.locator("fieldset audio").first).to_be_visible()
        print(width,"recurring question types and targeted Listening review passed",flush=True)
        assert not errors,errors
        print(width,"progress, target, category, review and audio passed",flush=True)
        page.close()
    browser.close()
