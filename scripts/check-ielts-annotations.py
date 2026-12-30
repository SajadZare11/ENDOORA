"""Exercise annotation recovery and error handling against a local Next.js server."""
import argparse
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
parser = argparse.ArgumentParser()
parser.add_argument("origin")
args = parser.parse_args()
if urlparse(args.origin).hostname not in ("localhost", "127.0.0.1"):
    raise ValueError("Local browser check only")
base = args.origin.rstrip("/") + "/ielts"
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True)
 page=b.new_page(viewport={"width":1360,"height":860},service_workers="block")
 page.goto(base+"/exam/c14-acad-t1?skill=reading",wait_until="domcontentloaded",timeout=90000)
 page.get_by_role('button',name="Select & annotate").click()
 page.locator('[aria-label^="Enter answer"]').first.wait_for()
 sheet_words=page.locator('[aria-label="Reading question sheet"] > div').first.locator('[data-word]')
 sheet_words.first.wait_for()
 sheet=page.locator('[aria-label="Reading question sheet"] > div')
 count=sheet.first.locator('button').count()
 print('passage first page anchors',count)
 assert count==0
 anchor=page.locator('[aria-label^="Enter answer"]').first
 n=anchor.get_attribute('aria-label').split()[-1]
 anchor.click()
 page.locator('input:focus').fill("anchor check")
 page.get_by_role('button',name='Done',exact=True).click()
 assert page.locator('#q-item-'+n).get_by_role('textbox').input_value()=="anchor check"
 print("question",n,"inline input synchronized")
 sel=sheet.first.locator('[data-word]').first
 sel.scroll_into_view_if_needed()
 sheet.first.evaluate("""node=>{
 const s=node.querySelectorAll('[data-word]');
 const range=document.createRange();range.setStart(s[5].firstChild,0); range.setEndAfter(s[7].firstChild);
 const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
 s[7].dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));
 }""")
 page.get_by_label('Note',exact=True).fill("QA note")
 page.get_by_role("button",name="Highlight",exact=True).click()
 page.locator('span[title="QA note"]').first.wait_for()
 page.reload(wait_until="domcontentloaded")
 page.get_by_role('button',name="Select & annotate").click()
 page.locator('span[title="QA note"]').first.wait_for()
 print("highlight and note restored")
 for code,data in [(400,{"exam":"c14-acad-t1","skill":"reading","answers":{"41":"x"}}),(400,{"exam":"c14-acad-t1","skill":"reading","answers":{},"focus":1}),(404,{"exam":"unknown","skill":"reading","answers":{}})]:
  assert page.request.post(base+'/score',data=data).status==code
 print("invalid submissions rejected")
 b.close()
