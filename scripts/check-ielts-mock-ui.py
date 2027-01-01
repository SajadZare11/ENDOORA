"""Local UI rehearsal with fixture API responses and a virtual microphone."""
import io
import sys
import wave
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

origin = sys.argv[1]
if urlparse(origin).hostname not in ("localhost", "127.0.0.1"):
    raise SystemExit("Local server only")


def fixture(skill):
    tasks = []
    for n in range(1, {"speaking": 4, "writing": 3, "listening": 5, "reading": 4}[skill]):
        questions = [] if skill in ("writing", "speaking") else [
            dict(id=f"q{n}", prompt="Test question", number=n, options=[], instructions="One word")]
        tasks.append(dict(id=f"t{n}", title=f"Part {n}", part=n, text="Sample task", questions=questions))
    return dict(id="fixture", title="Practice", recorded=[], revision=0, answers={},
                now="2026-01-01T10:00:00Z", deadline="2026-01-01T10:00:59Z",
                current=dict(skill=skill, tasks=tasks))


with sync_playwright() as pw:
    expect.set_options(timeout=30000)
    browser = pw.chromium.launch(args=["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"])
    page = browser.new_page(service_workers="block")
    page.set_default_timeout(60000)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.route("**/backend/api/auth/csrf/", lambda route: route.fulfill(json={"csrf_token": "fixture"}))
    page.route("**/backend/api/ielts/mocks/fixture/", lambda route: route.fulfill(
        json=data if route.request.method == "GET" else {"revision": 1}))
    stream = io.BytesIO()
    with wave.open(stream,"wb") as target:
        target.setparams((1,2,8000,0,"NONE","NONE"))
        target.writeframes(bytes(8000*2*12))
    def recording(route):
        if route.request.method != "GET":
            return route.fulfill(json={})
        data = stream.getvalue()
        headers = {"Accept-Ranges":"bytes","Cache-Control":"private, no-store"}
        requested = route.request.headers.get("range","")
        if requested.startswith("bytes="):
            first,last = requested[6:].split("-")
            start = int(first) if first else max(0,len(data)-int(last))
            end = min(len(data)-1,int(last)) if first and last else len(data)-1
            headers["Content-Range"] = f"bytes {start}-{end}/{len(data)}"
            return route.fulfill(status=206,headers=headers,body=data[start:end+1],content_type="audio/wav")
        return route.fulfill(headers=headers,body=data,content_type="audio/wav")
    page.route("**/backend/api/ielts/mocks/fixture/audio/*/",recording)
    for skill in ("reading", "listening", "writing", "speaking"):
        data = fixture(skill)
        for width in (390, 1360):
            page.set_viewport_size({"width":width, "height":820})
            page.goto(origin+"/ielts/mock?attempt=fixture", wait_until="domcontentloaded", timeout=120000)
            nav = page.locator("nav[aria-label='مرور بخش']")
            assert not errors, errors
            expect(nav).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2")
            nav.get_by_text("2", exact=True).click()
            assert page.evaluate("document.activeElement.id") == "part-t2"
            nav.get_by_text("اولین جای خالی").click()
            assert page.evaluate("document.activeElement.id") in ("answer-q1", "answer-t1")
            if skill == "writing":
                page.locator("textarea").first.fill("One two three")
                expect(page.get_by_text("تعداد واژه‌ها 3")).to_be_visible()
            if skill == "speaking":
                page.get_by_text("شروع زمان آمادگی").click()
                expect(page.get_by_text("آمادگی ·")).to_be_visible()
                page.get_by_text("ضبط پاسخ 2").click()
                expect(page.get_by_text("توقف و ذخیره صدا")).to_be_visible()
                expect(page.get_by_text("ضبط پاسخ 1")).to_be_disabled()
                page.wait_for_timeout(650)
                page.get_by_text("توقف و ذخیره صدا").click()
                expect(nav.get_by_text("ضبط ذخیره‌شده 1 از 3")).to_be_visible()
            page.get_by_text("پایان آزمون" if skill=="speaking" else "بخش بعدی", exact=True).click()
            expect(page.locator("dialog[open]")).to_be_visible()
            page.locator("dialog").get_by_text("بازگشت").click()
            assert not errors, errors
            print(skill, width, "passed", flush=True)
    data = dict(id="fixture", title="Practice", recorded=[], finished=True, feedback="",
                answers={"writing":{"t1":"Response one", "t2":"Response two"}},
                scores={s:{"correct":40, "total":40, "band":9} for s in ("reading","listening")},
                sections=[fixture("writing")["current"]])
    review = dict(kind="chart", check="Check the years.", excerpt="Shared phrase", hints=["Review this sentence."])
    part = dict(band=6, ta=6, cc=6, lr=6, gra=6, metadata=dict(review=review, word_count=155, paragraphs=4))
    submissions = []

    def feedback(route):
        if route.request.method == "GET":
            return route.fulfill(status=404, json={"detail":"Expired"})
        if route.request.post_data_json["skill"] == "speaking":
            spoken = dict(word_count=75, hesitation_count=2, duration_seconds=45, wpm=100)
            result = dict(band=None, advice=[], parts=[spoken]*3)
            evidence = route.request.post_data_json.get("evidence")
            if evidence == ["1","2","3"]:
                result.update(band=6, pronunciation_sensitivity={"min":6.5,"max":8})
            if evidence == ["4","5","6"]:
                result.update(withheld="pronunciation_floor")
            return route.fulfill(json=result)
        submissions.append(route.request.post_data_json["texts"])
        if len(submissions) == 1:
            return route.fulfill(status=202, json={"job":"11c008e3-bb5f-4bb5-b168-c6f55d037622"})
        if len(submissions) == 3:
            return route.fulfill(json=dict(band=6,advice=[],parts=[part,part],limited_checks=["relevance"]))
        return route.fulfill(json={"band":6,"advice":[],"parts":[part,dict(band=None)]})

    page.route("**/api/ielts/skill-feedback/**", feedback)
    page.set_viewport_size({"width":390, "height":820})
    page.goto(origin+"/ielts/mock?attempt=fixture", wait_until="domcontentloaded")
    page.locator("summary",has_text="writing").first.click()
    page.get_by_text("بررسی پاسخ فعلی", exact=True).click()
    expect(page.get_by_text("نتیجهٔ موقت در دسترس نیست",exact=False)).to_be_visible()
    assert len(submissions) == 1
    page.get_by_text("بررسی پاسخ فعلی", exact=True).click()
    expect(page.get_by_text("Check the years.")).to_be_visible()
    page.locator("summary",has_text="این برآورد چقدر دقیق است").click()
    expect(page.get_by_text("در بررسی جداگانهٔ چهار پاسخ")).to_be_visible()
    expect(page.get_by_text("در مجموعه‌ای دیگر از ۶۴ پاسخ")).to_be_visible()
    assert len(submissions) == 2 and submissions[0] == submissions[1]
    expect(page.locator("mark",has_text="Shared phrase")).to_be_visible()
    page.locator("summary",has_text="تمرین بازنویسی").click()
    expect(page.get_by_text("Bus use rose faster than rail use.")).to_be_visible()
    page.get_by_text("بررسی پاسخ فعلی", exact=True).click()
    expect(page.get_by_text("بررسی پیشرفتهٔ ارتباط پاسخ با سؤال")).to_be_visible()
    expect(page.locator("summary",has_text="این برآورد چقدر دقیق است")).to_have_count(0)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2")
    assert not errors, errors
    print("Writing feedback and examples passed")
    data.update(sections=[fixture("speaking")["current"]], recorded=[1,2,3],
                answers={"speaking": {f"t{i}":f"Transcript {i}" for i in range(1,4)}})
    page.reload(wait_until="domcontentloaded")
    page.locator("summary",has_text="speaking").first.click()
    page.get_by_text("بررسی پاسخ فعلی", exact=True).click()
    expect(page.get_by_text("نمونه برای باند کامل کافی نیست")).to_be_visible()
    checked = []
    def acoustic(route):
        checked.append(1)
        word = "water" if len(checked)==1 else "winter"
        return route.fulfill(json=dict(token=str(len(checked)), score=[60,80,100,76,15,15][len(checked)-1], phones=90, matched=92,
            duration=12, pauses=2, coverage=[[2,11]], weak=[dict(word=word,ipa="/w/",at=3,sounds=["w"])],
            optional_replays=[dict(word="wind",ipa="/w/",at=7,sounds=["w"])] if len(checked)==4 else []))
    page.route("**/api/ielts/skill-pronunciation/**", acoustic)
    page.locator("summary",has_text="ارزیابی تلفظ با ضبط سه بخش").click()
    consent = page.get_by_label("برای تحلیل موقت")
    expect(page.get_by_role("button",name="تحلیل تلفظ بخش 1")).to_be_disabled()
    consent.check()
    page.get_by_role("button",name="تحلیل تلفظ بخش 1").click()
    expect(page.get_by_text("تطابق با متن 92")).to_be_visible()
    page.locator("summary",has_text="امتیاز آوایی را چطور بخوانم").click()
    expect(page.get_by_text("برای مرجع بریتانیایی هنوز")).to_be_visible()
    practice = page.get_by_role("region",name="تمرین آواهای تکراری")
    expect(practice).to_have_count(0)
    page.get_by_role("button",name="تحلیل تلفظ بخش 2").click()
    expect(practice).to_contain_text("water, winter")
    page.get_by_role("button",name="تحلیل تلفظ بخش 3").click()
    expect(page.get_by_text("ارزیابی تلفظ با ضبط سه بخش")).to_contain_text("3 از ۳")
    page.get_by_text("بررسی پاسخ فعلی", exact=True).click()
    warning = page.get_by_text("انتخاب ضبط روی برآورد تلفظ")
    expect(warning).to_be_visible()
    expect(page.get_by_text("هر بار یکی از سه ضبط")).to_contain_text("6.5 تا 8")
    page.locator("summary",has_text="این برآورد چقدر دقیق است").click()
    expect(page.get_by_text("دقت باند مصاحبهٔ کامل هنوز مشخص نیست")).to_be_visible()
    page.get_by_label("تلفظ مرجع").select_option("en-US")
    expect(practice).to_have_count(0)
    expect(warning).to_have_count(0)
    assert len(checked)==3
    page.get_by_role("button",name="تحلیل تلفظ بخش 1").click()
    page.locator("summary",has_text="امتیاز آوایی را چطور بخوانم").click()
    expect(page.get_by_text("در 33 مورد")).to_be_visible()
    player = page.get_by_label("بازشنوی بخش 1",exact=True)
    player.evaluate("audio => audio.muted=true")
    expect(page.get_by_text("wind /w/",exact=False)).to_be_hidden()
    page.locator("summary",has_text="بازشنوی اختیاری").click()
    page.get_by_role("button",name="wind /w/").click()
    page.wait_for_function("audio => !audio.paused && audio.currentTime >= 6.6 && audio.currentTime < 8",
                           arg=player.element_handle(),timeout=5000)
    page.get_by_role("button",name="winter /w/").click()
    page.wait_for_function("audio => !audio.paused && audio.currentTime >= 2.6 && audio.currentTime < 4",
                           arg=player.element_handle(),timeout=5000)
    player.evaluate("audio => audio.pause()")
    expect(practice).to_have_count(0)
    for part_number in (2,3):
        page.get_by_role("button",name=f"تحلیل تلفظ بخش {part_number}").click()
    expect(page.get_by_text("ارزیابی تلفظ با ضبط سه بخش")).to_contain_text("3 از ۳")
    page.get_by_text("بررسی پاسخ فعلی", exact=True).click()
    expect(page.get_by_text("باند تلفظ و گفتار در این محدوده")).to_be_visible()
    expect(page.get_by_text("باند تخمینی گفتار")).to_have_count(0)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2")
    assert not errors, errors
    print("Speaking feedback and pronunciation limitations passed")
    browser.close()
