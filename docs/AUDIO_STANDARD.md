# استاندارد سراسری تولید صوت نیتیو در پروژه Endoora (Native Audio Standard)

> **قانون اجباری برای تمام بخش‌های آینده و فعلی Endoora:**
> از این به بعد، برای تولید **هر نوع فایل صوتی انگلیسی** در کل سایت (کارگاه لیسنینگ، آزمون تعیین سطح، آزمایشگاه تلفظ، فلش‌کارت‌ها، دیالوگ‌های جدید، کتاب‌ها و هر ماژول آینده)، استفاده از صدای ماشینی مرورگر (`SpeechSynthesis`)، صدای سیستم‌عامل (Windows SAPI / Zira / David) یا Edge-TTS ساده **ممنوع** است.
> تمام فایل‌های صوتی باید از طریق موتور واحد **`scripts/native_audio_engine.py`** (مبتنی بر **Kokoro-82M Studio Pipeline**) تولید شوند.

---

## ۱. چرا Kokoro-82M Studio Pipeline؟

- **صدای کاملاً طبیعی و انسانی (Native Prosody):** مدل محلی و رایگان Kokoro-82M (رتبه اول مدل‌های باز TTS) با اینتونیشن گرم، تنفس و ریتم طبیعی انگلیسی‌زبان‌ها.
- **بدون نیاز به API Key و بدون محدودیت/قطعی شبکه:** وزن‌های مدل یک‌بار در مسیر `Endoora/.cache/kokoro/` (نادیده‌گرفته‌شده در `.gitignore`) کش می‌شوند و پس از آن کاملاً آفلاین و روی CPU اجرا می‌شود.
- **مسترینگ استودیویی یکپارچه:**
  - فیلتر حذف بم مزاحم (`65 Hz High-Pass`)
  - یکنواخت‌سازی بلندی صدا روی استاندارد `-17 dBFS`
  - افزودن صدای محیطی بسیار ملایم استودیو (**Warm Room Tone** در سطح `-54 dBFS`) برای حذف حس «خلأ مصنوعی AI» بین کلمات و جملات
  - مکث‌های طبیعی و متنوع بین نوبت گوینده‌ها (`300–440ms` هنگام تغییر گوینده و `180–280ms` برای همان گوینده) + Soft Fade در لبه‌ها
  - محدودکننده نرم قله صدا (`Soft Peak Limiter`) برای جلوگیری از دیستورشن
- **تفکیک گوینده‌ها بدون خواندن اسم گوینده:** در هر مکالمه چندنفره، هر گوینده صدای مجزای طبیعی می‌گیرد و هرگز برچسب گوینده (مثل `Barista:` یا `Customer:`) خوانده نمی‌شود.
- **زمان‌بندی دقیق در سطح سمپل (24kHz):** خروجی `startSeconds` و `endSeconds` هر جمله دقیقاً از روی تعداد سمپل‌ها محاسبه می‌شود.

---

## ۲. بانک صداهای نیتیو استاندارد

| لهجه (`accent`) | کد تلفظ (`lang`) | صداهای زن | صداهای مرد |
|---|---|---|---|
| `American` | `en-us` | `af_heart`, `af_bella`, `af_aoede`, `af_nicole`, `af_kore` | `am_michael`, `am_fenrir`, `am_puck`, `am_adam`, `am_echo` |
| `Canadian` | `en-us` | `af_bella`, `af_heart`, `af_kore` | `am_michael`, `am_echo`, `am_fenrir` |
| `British` | `en-gb` | `bf_emma`, `bf_isabella`, `bf_alice`, `bf_lily` | `bm_george`, `bm_fable`, `bm_lewis`, `bm_daniel` |
| `Australian` | `en-gb` | `bf_isabella`, `bf_emma`, `bf_alice` | `bm_fable`, `bm_george`, `bm_daniel` |
| `Irish` | `en-gb` | `bf_lily`, `bf_emma` | `bm_lewis`, `bm_george` |
| `International` | `en-gb` / `en-us` | `bf_emma`, `af_heart`, `bf_isabella` | `am_michael`, `bm_george`, `am_fenrir` |

سرعت طبیعی بر اساس سطح CEFR به‌صورت خودکار تنظیم می‌شود: `A1: 0.90`، `A2: 0.94`، `B1: 0.98`، `B2: 1.00`، `C1: 1.02`، `C2: 1.03`.

---

## ۳. اسکریپت‌های رسمی تولید صوت در پروژه

تمام اسکریپت‌ها از محیط مجازی `.venv` پروژه اجرا می‌شوند:

### الف) کارگاه لیسنینگ CEFR (`/skills/listening`)
```powershell
# تولید فقط درس‌های جدید (درس‌های موجود رد می‌شوند)
.\.venv\Scripts\python.exe scripts\generate_listening_audio.py

# بازتولید کل درس‌ها یا یک درس خاص
.\.venv\Scripts\python.exe scripts\generate_listening_audio.py --force
.\.venv\Scripts\python.exe scripts\generate_listening_audio.py --only a1-daily-001

# همگام‌سازی خودکار تایم‌کدها و مدت‌زمان با فایل‌های TypeScript
node scripts/sync-listening-audio-manifest.mjs
```

### ب) فایل‌های صوتی آزمون تعیین سطح (`Placement`)
```powershell
.\.venv\Scripts\python.exe scripts\generate_placement_audio.py
```

### ج) فایل‌های مرجع آزمایشگاه تلفظ (`Reference / GOP Lab`)
```powershell
.\.venv\Scripts\python.exe scripts\generate_reference_audio.py
```

### د) برنامه جامع Speaking از A1 تا C2 (`/skills/speaking`)
تولید فایل‌های MP3 استودیویی دو لهجه (`en-US` و `en-GB`) برای هر ۴ بخش Listening، Shadowing، Vocabulary و First Speaking به‌همراه `manifest.json` با زمان‌بندی دقیق در سطح سمپل:
```powershell
# تولید فقط جلسات جدید (جلسات موجود رد می‌شوند)
.\.venv\Scripts\python.exe scripts\generate_speaking_audio.py

# بازتولید یک جلسه خاص یا کل جلسات
.\.venv\Scripts\python.exe scripts\generate_speaking_audio.py --only a1-1-introducing-yourself --force
.\.venv\Scripts\python.exe scripts\generate_speaking_audio.py --force
```

### هـ) سرویس زنده داخلی صوت (Kokoro-82M TTS + faster-whisper STT)
برای تلفظ پویا (فلش‌کارت‌ها، بازی‌ها و پیام‌های پویا) و رونویسی گفتار زبان‌آموز (STT بدون ارسال صدا به گوگل و کاملاً مقاوم در برابر نت ملی):
```powershell
# اجرای محلی سرویس یکپارچه صوتی روی پورت 8001
npm.cmd run dev:speech
```
- متغیرهای محیطی: `ENDOORA_TTS_SERVICE_URL=http://127.0.0.1:8001`، `ENDOORA_STT_SERVICE_URL=http://127.0.0.1:8001`، `ENDOORA_WHISPER_MODEL=small.en` (یا `large-v3-turbo` روی سرور GPU) و `NEXT_PUBLIC_SERVER_TTS_ENABLED=1`.
- مسیرهای Next.js: `GET /api/speech/synthesize` (با کش دائمی دیسکی SHA-256) و `POST /api/speech/transcribe`.

### و) اسکریپت اختیاری Chatterbox TTS برای دیالوگ‌های شاخص (نیازمند GPU)
```powershell
# فقط روی سرور/محیط دارای CUDA GPU (حداقل 6GB VRAM) پس از نصب chatterbox-tts
python scripts/generate_chatterbox_dialogues.py --module speaking --only a1-1-introducing-yourself --accent en-US
```

### ز) استفاده در هر ماژول یا صفحه جدید در آینده
در هر اسکریپت پایتون جدید، کافیست `NativeAudioEngine` را ایمپورت کنید:

```python
from native_audio_engine import DialogueTurn, NativeAudioEngine, export_mp3

engine = NativeAudioEngine()
turns = [
    DialogueTurn(id="line-1", speaker="Alex", text="Hi! Ready for the meeting?"),
    DialogueTurn(id="line-2", speaker="Sam", text="Almost—just grabbing my notes."),
]
samples, timings, voices = engine.synthesize_dialogue(
    turns=turns,
    accent="American",
    cefr_level="B1",
    seed_key="my-new-lesson-001",
    add_room_tone=True,
)
export_mp3(samples, Path("apps/web/public/audio/my-module/my-new-lesson-001.mp3"))
```

---

## ۴. چک‌لیست کیفیت قبل از Commit

1. هیچ برچسب گوینده‌ای در متن گفتاری یا فایل صوتی خوانده نشده باشد.
2. فرمت خروجی وب `MP3 128kbps` (یا `WAV 24kHz PCM_16` در صورت نیاز به WAV) و مستر شده با `master_studio_audio` باشد.
3. پوشه `.cache/kokoro/` هرگز وارد Git نشود (در `.gitignore` ثبت شده است).
4. پس از تغییر درس‌های لیسنینگ، `npm.cmd run check:listening` و `npm.cmd run typecheck` بدون خطا پاس شوند.
