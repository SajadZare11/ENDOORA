"""Check the speaking pages, ranged MP3 responses and browser playback on this PC only."""
import http.client
import json
import re
import argparse
import ssl

from playwright.sync_api import expect, sync_playwright

from check_launch_site import check_site
from private_preview import PC, ROOT, browser_args


def verify_files(site=PC):
    public = ROOT / "apps/web/public"
    manifest = json.loads((public / "audio/skills/speaking/manifest.json").read_text(encoding="utf-8"))
    tls = ssl.create_default_context(cafile=str(site.cert))
    conn = http.client.HTTPSConnection("127.0.0.1", site.port, context=tls, timeout=30)
    verified = set()
    try:
        for sid, item in manifest.items():
            assert re.fullmatch(r"[a-z0-9-]+", sid)
            conn.request("GET", "/skills/speaking/" + sid)
            response = conn.getresponse()
            html = response.read()
            assert response.status == 200, (sid, response.status)
            for accent, variant in (("en-US", "us"), ("en-GB", "uk")):
                for kind in ("listening", "shadowing", "vocabulary", "questions"):
                    url = item["accents"][accent][kind]["url"]
                    assert url == f"/audio/skills/speaking/{sid}.{variant}.{kind}.mp3"
                    assert url.encode() in html, f"Missing studio audio on {sid} page: {kind} {variant}"
                    source = public / url.lstrip("/")
                    size = source.stat().st_size
                    start = size // 2
                    end = start + 255
                    conn.request("GET", url, headers={"Range": f"bytes={start}-{end}"})
                    response = conn.getresponse()
                    clip = response.read()
                    assert response.status == 206, (url, response.status)
                    assert response.getheader("Content-Range") == f"bytes {start}-{end}/{size}", url
                    assert response.getheader("Content-Type").split(";")[0] == "audio/mpeg", url
                    with source.open("rb") as stream:
                        stream.seek(start)
                        assert clip == stream.read(256), url
                    verified.add(url)
    finally:
        conn.close()
    assert manifest and len(verified) == len(manifest) * 8
    print(f"PASS {len(manifest)} speaking pages and {len(verified)} matching MP3 ranges", flush=True)
    return list(manifest)


def verify_playback(sessions, site=PC):
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=browser_args(site) + ["--no-proxy-server"])
        try:
            context = browser.new_context(service_workers="block")
            context.route("**/*", lambda route: route.continue_()
                          if route.request.url.startswith(site.origin + "/") else route.abort())
            page = context.new_page()
            page.set_default_timeout(20000)
            errors = []
            page.on("pageerror", lambda exc: errors.append(type(exc).__name__))
            # Studio playback uses a detached Audio element. Observe actual media time.
            page.add_init_script("""(() => {
              const play = HTMLMediaElement.prototype.play;
              HTMLMediaElement.prototype.play = function (...args) {
                window.playedTrack = this;
                return play.apply(this, args);
              };
            })();""")
            for width, sid in ((390, sessions[0]), (1366, sessions[-1])):
                page.set_viewport_size({"width": width, "height": 850})
                response = page.goto(site.origin + "/skills/speaking/" + sid)
                assert response.ok
                badge = page.get_by_text("صدای طبیعی استودیویی", exact=False)
                expect(badge.first).to_be_visible()
                for variant in ("us", "uk"):
                    page.get_by_role("button", name=re.compile(variant.upper() + "$")).first.click()
                    page.get_by_role("button", name=re.compile("پخش کامل فایل صوتی")).first.click()
                    page.wait_for_function("""url => {
                        const a = window.playedTrack;
                        return a && !a.error && !a.paused && a.currentSrc === url && a.currentTime > 0.25;
                    }""", arg=f"{site.origin}/audio/skills/speaking/{sid}.{variant}.listening.mp3")
                    expect(badge.first).to_be_visible()
                    page.get_by_role("button", name=re.compile("مکث پخش")).first.click()
                    page.wait_for_function("() => window.playedTrack.paused")
                print(f"PASS {sid} US and UK playback and pause at {width}px", flush=True)
            assert not errors, errors
        finally:
            browser.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--staging", action="store_true", help="Use the separate private staging site on 9443")
    if parser.parse_args().staging:
        from private_staging import SITE as site
    else:
        site = PC
    if not __debug__:
        raise RuntimeError("Enable assertions")
    check_site(site.origin, "closed", str(site.cert))
    verify_playback(verify_files(site), site)
