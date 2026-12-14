# راهنمای استاندارد افزودن درس‌های صوتی لیسنینگ (CEFR Listening Workshop)

> **برای Antigravity / توسعه‌دهندگان:** هر زمان کاربر درخواست افزودن درس صوتی جدید برای هر سطح CEFR (`A1` تا `C2`) را داد، **دقیقاً** مطابق این دستورالعمل عمل کنید تا ساختار آموزشی ۷ مرحله‌ای، کیفیت صدای نیتیو، تایم‌کدها و تجربه کاربری (UX) کاملاً با بقیه درس‌ها یکسان بماند.

---

## ۱. نقشه فایل‌های این ماژول

| بخش | مسیر فایل |
|---|---|
| قرارداد TypeScript و تایپ‌ها | `packages/contracts/src/listening.ts` |
| داده‌های درس‌ها (A1 تا C2) | `apps/web/data/listening/{a1,a2,b1,b2,c1,c2}-lessons.ts` |
| فایل‌های MP3 نیتیو و مانیفست زمان‌بندی | `apps/web/public/audio/skills/listening/{lesson-id}.mp3` و `manifest.json` |
| اسکریپت تولید صوت نیتیو چندگوینده (Kokoro-82M) | `scripts/generate_listening_audio.py` (متصل به `scripts/native_audio_engine.py`) |
| استاندارد سراسری صوت کل پروژه | `docs/AUDIO_STANDARD.md` |
| اسکریپت همگام‌سازی خودکار تایم‌کدها با فایل‌های TS | `scripts/sync-listening-audio-manifest.mjs` |
| صفحه کارگاه درس (۷ مرحله + سایدبار چپ) | `apps/web/app/(public)/skills/listening/[lessonId]/page.tsx` |
| استایل چیدمان دو ستونه کارگاه | `apps/web/app/(public)/skills/listening/listening.module.css` |
| پلیر اصلی صوت (حالت عمودی `variant="sidebar"`) | `apps/web/components/listening/ListeningAudioPlayer.tsx` |
| استایل فشرده سایدبار پلیر | `apps/web/components/listening/listening-components.module.css` |
| موتور پخش صوت و برش جمله‌ای | `apps/web/lib/listening/audio-engine.ts` |
| شدوئینگ و دیکته صوتی | `apps/web/components/listening/ListeningShadowingStudio.tsx` و `ListeningDictationLab.tsx` |
| تست خودکار ۴ لایه لیسنینگ | `scripts/check-listening-system.mjs` |

---

## ۲. قوانین غیرقابل‌تغییر (UI / UX و کیفیت صوت)

1. **چیدمان کارگاه (`[lessonId]/page.tsx` و `listening.module.css`)**:
   - هدر درس، نوار انتخاب حالت (مسیر استاندارد ۷ مرحله‌ای / شدوئینگ / دیکته) و **تب‌های ۷ مرحله‌ای** تمام‌عرض در بالا قرار می‌گیرند.
   - زیر آن‌ها، چیدمان دو ستونه (`.workshopLayout` با `grid-template-areas: "main sidebar"`) قرار دارد: محتوای مرحله فعال / شدوئینگ / دیکته در ستون سمت راست و پلیر (`ListeningAudioPlayer` با `variant="sidebar"`) به‌صورت **سایدبار چسبان (Sticky) در سمت چپ** (عرض `330px`، `top: 1.5rem`) نمایش داده می‌شود.
   - در موبایل و تبلت (`max-width: 960px`) سایدبار پلیر به‌صورت خودکار غیرچسبان شده و بالای محتوای مرحله (زیر تب‌ها) قرار می‌گیرد.
   - ظاهر داخلی پلیر در حالت `sidebar` عمودی و فشرده است: عنوان + نوار زمان + ردیف دکمه پخش/قطع صدا + ردیف دو دکمه «۵ ثانیه» و «تکرار جمله» + نوار انتخاب سرعت (`0.75x` تا `2x`) در پایین کارت.
2. **پلیر بدون زیرنویس (`ListeningAudioPlayer.tsx`)**:
   - داخل پلیر **به‌هیچ‌وجه** نباید زیرنویس، متن جمله در حال پخش، اسم گوینده یا نوار آبی `Speech Engine` نمایش داده شود. متن کامل فقط در **مرحله ۵ (متن پیاده‌شده)** نمایش داده می‌شود.
3. **صدای کاملاً طبیعی و نیتیو بدون خواندن اسم گوینده**:
   - هر درس باید فایل MP3 واقعی در `/audio/skills/listening/{id}.mp3` داشته باشد (نه صدای ماشینی مرورگر و نه فایل‌های تستی `placement`).
   - در فایل صوتی **فقط اصل مکالمه یا متن** خوانده می‌شود و هرگز نباید اسم یا نقش گوینده (مثل `Barista:` یا `Customer:`) شنیده شود.
   - در مکالمه‌ها، مصاحبه‌ها، پادکست‌ها و مناظره‌ها هر گوینده باید **صدای مجزا و متمایز** داشته باشد و لهجه صداها با فیلد `accent` درس (`American`, `British`, `Australian`, `Canadian`, `Irish`, `International`) هماهنگ باشد.
4. **اتصال Shadowing و Dictation به صوت واقعی**:
   - هر دو بخش باید از `engine.playSentenceSegment(sentenceIndex, rate)` استفاده کنند تا دقیقاً همان جمله را از فایل MP3 نیتیو پخش کنند.

---

## ۳. مراحل گام‌به‌گام افزودن درس صوتی جدید

### گام ۱: اضافه کردن آبجکت درس به فایل سطح مربوطه
فایل مربوط به سطح مورد نظر را در `apps/web/data/listening/{level}-lessons.ts` باز کرده و آبجکت جدید با تایپ `ListeningLesson` اضافه کنید:

- **قالب اجباری `id`**: حتماً از الگوی `{level}-{topic}-{3-digit}` پیروی کند (مثلاً `a1-daily-004` یا `b2-tech-004`) تا اسکریپت همگام‌سازی آن را به‌درستی تشخیص دهد.
- **مراحل ۷ گانه کامل**:
  1. `preListening`: شامل `contextFa`، حداقل ۳-۴ مورد `keyVocabularyPrep` و `predictionQuestion`.
  2. `firstListening`: تمرین‌های درک پیام کلی (`gist`).
  3. `secondListening`: تمرین‌های استخراج اطلاعات دقیق (`specific_information` / `detail`).
  4. `thirdListening`: تمرین‌های تحلیل عمیق، استنباط و لحن (`inference` / `speaker_attitude`) + در صورت نیاز `connectedSpeechSection`.
  5. `transcript`: آرایه‌ای از `TranscriptSentence`:
     - هر جمله باید `id` یکتا، `speaker` (فقط برای تفکیک صدای گوینده‌ها و نمایش در مرحله ۵)، `textEn` (**بدون** پیشوند اسم گوینده)، `textFa` و `startSeconds` / `endSeconds` (مقدار اولیه مثلاً `0` و `5` که در گام ۳ خودکار دقیق می‌شود) داشته باشد.
  6. `vocabulary`: حداقل ۳ واژه/اصطلاح کلیدی با معنی فارسی، تلفظ و مثال.
  7. `postListening`: پرامپت تولید گفتاری (`promptEn` و `promptFa`) و سوالات راهنما.
- **پروفایل سختی (`difficulty`)**: هر ۱۶ کلید الزامی `CEFRDifficultyProfile` باید پر باشد.
- **بخش `audio`**:
  - `primaryAudioUrl`: `"/audio/skills/listening/{id}.mp3"`
  - `speechSynthesisText`: متن کامل انگلیسی درس **بدون هیچ برچسب گوینده‌ای** (بدون `Barista:` و مشابه آن).
- **کیفیت داده**: هیچ رشته موقت (`TODO`, `FIXME`, `placeholder`, `lorem ipsum`) وجود نداشته باشد، `correctIndex` همه تست‌ها معتبر و گزینه‌ها غیرتکراری باشند، فیلدهای `*Fa` فارسی واقعی و `*En` انگلیسی واقعی باشند.

---

### گام ۲: تولید فایل صوتی MP3 نیتیو با موتور مرکزی Kokoro-82M
در پوشه ریشه `Endoora` دستور زیر را اجرا کنید:

```powershell
.\.venv\Scripts\python.exe scripts\generate_listening_audio.py
```

- این اسکریپت از موتور مرکزی **`scripts/native_audio_engine.py` (Kokoro-82M Studio Pipeline)** استفاده می‌کند (جزئیات کامل در `docs/AUDIO_STANDARD.md`).
- به‌صورت خودکار درس‌های قبلی که با `kokoro-82m` ساخته شده و در `manifest.json` ثبت شده‌اند را رد می‌کند و **فقط درس‌های جدید** را می‌سازد.
- برای هر گوینده، صدای نیتیو متمایز و متناسب با `accent` انتخاب می‌کند، مکث‌های طبیعی و غیرتکراری بین جملات اعمال می‌کند و با مسترینگ استودیویی + Room Tone بسیار ملایم (`-54 dBFS`) خروجی MP3 128kbps تولید می‌کند.
- زمان دقیق شروع و پایان هر جمله را در سطح سمپل محاسبه کرده و در `apps/web/public/audio/skills/listening/manifest.json` ذخیره می‌کند.

> **نکته برای بازتولید یک درس قدیمی:** کافیست دستور را با `--only <lesson-id> --force` اجرا کنید (یا برای بازتولید همه درس‌ها از `--force` استفاده نمایید).

---

### گام ۳: همگام‌سازی خودکار تایم‌کدها و مدت‌زمان در فایل‌های TypeScript
دستور زیر را اجرا کنید:

```powershell
node scripts/sync-listening-audio-manifest.mjs
```

این اسکریپت به‌طور خودکار برای همه درس‌ها:
- `primaryAudioUrl` را روی `/audio/skills/listening/{id}.mp3` تنظیم می‌کند.
- `durationSeconds` (در سطح درس، `difficulty` و `audio`) را با مدت‌زمان واقعی فایل MP3 هماهنگ می‌کند.
- `startSeconds` و `endSeconds` تک‌تک جملات `transcript` را دقیقاً برابر تایم‌کد واقعی MP3 قرار می‌دهد (برای عملکرد دقیق دکمه «تکرار جمله»، کلیک روی جملات مرحله ۵، Shadowing و Dictation).
- هرگونه برچسب گوینده احتمالی را از `speechSynthesisText` پاک می‌کند.

---

### گام ۴: به‌روزرسانی تست و اجرای بررسی‌های نهایی
1. در فایل `scripts/check-listening-system.mjs` بررسی کنید که شرط تعداد کل درس‌ها (در حال حاضر چک تعداد دقیق ۱۸ درس در Tier 1) با تعداد جدید درس‌ها (یا شرط `>= 18`) هماهنگ باشد.
2. تست‌های نهایی را اجرا کنید (در PowerShell ویندوز در صورت محدودیت ExecutionPolicy از `npm.cmd` استفاده کنید):

```powershell
npm.cmd run check:listening
npm.cmd run typecheck
```

هر دو دستور باید با `Exit code 0` و بدون خطا پاس شوند.
