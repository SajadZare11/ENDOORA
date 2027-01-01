"""Exercise interruptions with a local Next.js server, controlled responses and a fake microphone."""
from pathlib import Path
import sys
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright

origin = sys.argv[1]
if urlparse(origin).hostname not in ("127.0.0.1","localhost"):
    raise SystemExit("Local rehearsal only")
output = Path(sys.argv[2]) if len(sys.argv)>2 else None


def attempt(skill="writing"):
    tasks = [{"part":i,"id":f"t{i}","title":f"Part {i}","text":"Practice task","questions":[]}
             for i in range(1,4 if skill=="speaking" else 3)]
    return dict(id="recovery",title="Practice",recorded=[],answers={},revision=0,
                now="2026-01-01T10:00:00Z",deadline="2026-01-01T11:00:00Z",
                current=dict(skill=skill,tasks=tasks))


with sync_playwright() as pw:
    browser = pw.chromium.launch(args=["--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream"])
    page = browser.new_page(service_workers="block",viewport={"width":390,"height":844})
    page.set_default_timeout(30000)
    expect.set_options(timeout=15000)
    errors, posts, uploads = [], [], []
    page.on("pageerror",lambda exc:errors.append(str(exc)))
    page.on("dialog",lambda dialog:dialog.accept())
    page.add_init_script("localStorage.setItem('endoora_active_user_id','fixture-user')")
    page.route("**/backend/api/auth/csrf/",lambda route:route.fulfill(json={"csrf_token":"fixture"}))
    data = attempt()
    mode = "offline"

    def save(route):
        if route.request.method=="GET":
            return route.fulfill(json=data)
        body = route.request.post_data_json
        posts.append(body)
        if mode=="offline":
            return route.abort("internetdisconnected")
        if body["revision"]!=data["revision"]:
            return route.fulfill(status=409,json={"detail":"stale"})
        data.update(answers=body["answers"],revision=body["revision"]+1)
        if mode=="lost":
            return route.abort("connectionreset")
        return route.fulfill(json={"revision":data["revision"]})

    def upload(route):
        if route.request.method=="GET":
            return route.fulfill(body=b"",content_type="audio/webm")
        uploads.append(route.request.post_data_buffer)
        if mode=="offline":
            return route.abort("internetdisconnected")
        return route.fulfill(json={"part":1})

    page.route("**/backend/api/ielts/mocks/recovery/",save)
    page.route("**/backend/api/ielts/mocks/recovery/audio/*/",upload)
    page.goto(origin+"/ielts/mock?attempt=recovery",wait_until="domcontentloaded",timeout=120000)
    boxes=page.locator("textarea")
    failure=page.get_by_text("ذخیره نشد · تلاش دوباره",exact=True)
    success=page.get_by_text("پاسخ‌ها ذخیره شدند.",exact=True)
    recovery=page.get_by_role("region",name="بازیابی پاسخ‌ها")
    key="exam_recovery_mock_recovery"
    boxes.first.fill("My local report")
    boxes.nth(1).fill("My local essay")
    expect(failure).to_be_visible()
    assert not data["answers"]
    assert page.evaluate("key=>sessionStorage.getItem(key)",key)
    data.update(revision=1,answers={"t1":"Edited elsewhere"})
    page.reload(wait_until="domcontentloaded")
    expect(recovery).to_be_visible()
    expect(recovery.get_by_role("checkbox").first).not_to_be_checked()
    expect(recovery.get_by_role("checkbox").last).to_be_checked()
    expect(boxes.first).to_be_disabled()
    expect(page.get_by_text("بخش بعدی",exact=True)).to_be_disabled()
    for width in (390,1360):
        page.set_viewport_size({"width":width,"height":900})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2")
        if output:
            page.screenshot(path=str(output/f"recovery-{width}.png"))
    assert len(posts)==1
    mode="normal"
    recovery.get_by_role("button",name="بازیابی انتخاب‌ها").click()
    expect(boxes.first).to_have_value("Edited elsewhere")
    expect(boxes.nth(1)).to_have_value("My local essay")
    expect(success).to_be_visible()
    assert data["answers"]=={"t1":"Edited elsewhere","t2":"My local essay"}
    page.wait_for_function("key=>!sessionStorage.getItem(key)",arg=key)
    print("Draft recovery and remote edit protection passed",flush=True)
    mode="lost"
    boxes.first.fill("Response received by server")
    expect(failure).to_be_visible()
    previous=data["revision"]
    mode="normal"
    page.evaluate("window.dispatchEvent(new Event('online'))")
    expect(success).to_be_visible()
    assert data["revision"]==previous and posts[-1]==posts[-2]
    boxes.nth(1).fill("Next answer")
    expect(success).to_be_visible()
    assert posts[-1]["revision"]==previous and data["revision"]==previous+1
    print("Lost acknowledgement and reconnect passed",flush=True)
    mode="offline"
    boxes.first.fill("Discard me")
    expect(failure).to_be_visible()
    page.reload(wait_until="domcontentloaded")
    recovery.get_by_text("ادامه با نسخهٔ حساب").click()
    expect(boxes.first).to_have_value("Response received by server")
    page.wait_for_function("key=>!sessionStorage.getItem(key)",arg=key)
    data=attempt("speaking")
    page.reload(wait_until="domcontentloaded")
    def record(part):
        page.get_by_role("button",name=f"ضبط پاسخ {part}").click()
        page.wait_for_timeout(700)
        page.get_by_text("توقف و ذخیره صدا").click()
        expect(page.get_by_text("ذخیرهٔ ضبط تأیید نشد",exact=False)).to_be_visible()
    record(1)
    finish=page.get_by_text("پایان آزمون",exact=True)
    expect(finish).to_be_disabled()
    mode="normal"
    page.get_by_text("تلاش دوباره برای ذخیره صدا").click()
    expect(finish).to_be_enabled()
    assert len(uploads)==2 and all(len(body)>128 for body in uploads)
    assert uploads[0].split(b"\r\n\r\n",1)[1].rsplit(b"\r\n--",1)[0]==uploads[1].split(b"\r\n\r\n",1)[1].rsplit(b"\r\n--",1)[0]
    mode="offline"
    record(2)
    page.get_by_text("صرف‌نظر از ارسال دوباره").click()
    expect(finish).to_be_enabled()
    expect(page.get_by_text("ضبط ذخیره‌شده 1 از 3")).to_be_visible()
    assert len(uploads)==3 and not page.evaluate("key=>sessionStorage.getItem(key)",key)
    assert not errors,errors
    print("Recording retry, discard and absence of audio storage passed")
    browser.close()
