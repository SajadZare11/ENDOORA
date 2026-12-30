"""Build optional annotation layers on Windows with Pillow, WinRT and English OCR.
Run after preparing the listening and reading sheets. Delete stale sidecars before rebuilding.
"""
import asyncio
import json
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image
from winrt.windows.media.ocr import OcrEngine
from winrt.windows.graphics.imaging import BitmapDecoder
from winrt.windows.storage import StorageFile, FileAccessMode

web = Path(__file__).resolve().parents[1] / "apps/web"
def write(path, value):
    path.write_text(value, encoding="utf-8")

base=web/'public/ielts-papers'
out=base/'layout'
out.mkdir(exist_ok=True)
async def extract():
 engine=OcrEngine.try_create_from_user_profile_languages()
 async def one(p):
  engine=OcrEngine.try_create_from_user_profile_languages()
  dest=out/(p.stem+'.json')
  if dest.exists():return
  jpg=d/('layout-'+p.stem+'.jpg')
  im=Image.open(p).convert("L")
  im.save(jpg,quality=93)
  f=await StorageFile.get_file_from_path_async(str(jpg))
  with await f.open_async(FileAccessMode.READ) as stream:
   decoder=await BitmapDecoder.create_async(stream)
   with await decoder.get_software_bitmap_async() as img:
    result=await engine.recognize_async(img)
    words=[]
    for l in result.lines:
     row=[]
     for w in l.words:
      box=w.bounding_rect
      row.append([w.text,round(box.x),round(box.y),round(box.width),round(box.height)])
     words.append(row)
    write(dest,json.dumps(dict(width=im.width,height=im.height,lines=words),ensure_ascii=False,separators=(',',':')))
  jpg.unlink()
 paths=sorted(base.glob('*.webp'))+sorted((base/'reading').glob("*.webp"))
 for i in range(0,len(paths),3):
  await asyncio.gather(*(one(p) for p in paths[i:i+3]))
  if i%60==0:print(i,len(paths),flush=True)
if __name__ == "__main__":
    with TemporaryDirectory() as folder:
        d = Path(folder)
        asyncio.run(extract())