# راهنمای قرار دادن فایل‌های شنیداری کتب زبان دبیرستان (Vision 1, 2, 3)

هر فایل صوتی (`mp3`, `m4a`, `wav`, `ogg`, `aac`) یا فایل فشرده یکجا (`zip`, `rar`) که داخل پوشه‌های زیر قرار دهید، **به‌صورت خودکار** در بخش «دانلود فایل‌های شنیداری» سایت نمایش داده می‌شود و نیازی به کدنویسی ندارد.

## ساختار پوشه‌ها

- **پایه دهم (Vision 1):**
  - `grade-10/lesson-1/` — درس ۱ (Saving Nature)
  - `grade-10/lesson-2/` — درس ۲ (Wonders of Creation)
  - `grade-10/lesson-3/` — درس ۳ (The Value of Knowledge)
  - `grade-10/lesson-4/` — درس ۴ (Traveling the World)
  - `grade-10/workbook/` — فایل‌های صوتی کتاب کار (اختیاری)
- **پایه یازدهم (Vision 2):**
  - `grade-11/lesson-1/` — درس ۱ (Understanding People)
  - `grade-11/lesson-2/` — درس ۲ (A Healthy Lifestyle)
  - `grade-11/lesson-3/` — درس ۳ (Art and Culture)
  - `grade-11/workbook/` — فایل‌های صوتی کتاب کار (اختیاری)
- **پایه دوازدهم (Vision 3):**
  - `grade-12/lesson-1/` — درس ۱ (Sense of Appreciation)
  - `grade-12/lesson-2/` — درس ۲ (Look it Up!)
  - `grade-12/lesson-3/` — درس ۳ (Renewable Energy)
  - `grade-12/workbook/` — فایل‌های صوتی کتاب کار (اختیاری)

## نام‌گذاری پیشنهادی برای تشخیص خودکار بخش هر فایل

اگر نام فایل شامل یکی از کلمات زیر باشد، سیستم به‌صورت خودکار برچسب و عنوان فارسی آن را تنظیم می‌کند:

1. **مکالمه:** `01-conversation.mp3` (کلمات کلیدی: `conversation`, `conv`, `مکالمه`)
2. **واژگان و اصطلاحات:** `02-new-words-and-expressions.mp3` (کلمات کلیدی: `new-words`, `vocab`, `expressions`, `واژگان`)
3. **درک مطلب:** `03-reading.mp3` (کلمات کلیدی: `reading`, `ریدینگ`, `درک مطلب`)
4. **شنیداری و گفتاری:** `04-listening-and-speaking.mp3` (کلمات کلیدی: `listening`, `speaking`, `pronunciation`, `شنیداری`)
5. **آنچه آموختید:** `05-what-you-learned.mp3` (کلمات کلیدی: `what-you-learned`, `learned`, `آموختید`)
6. **کتاب کار:** `06-workbook.mp3` (کلمات کلیدی: `workbook`, `کتاب کار`)

## دانلود یکجای ZIP

- قرار دادن یک فایل `.zip` داخل پوشه یک درس (مثلاً `grade-10/lesson-1/vision1-lesson1-all.zip`) دکمه **«دانلود یکجای درس»** را روی کارت آن درس فعال می‌کند.
- قرار دادن یک فایل `.zip` در ریشه پوشه یک پایه (مثلاً `grade-10/vision1-all-audio.zip`) بنر **«دانلود یکجای تمام فایل‌های صوتی پایه»** را در بالای صفحه آن پایه فعال می‌کند.

## سفارشی‌سازی عنوان یا توضیحات (اختیاری)

در صورت نیاز به عنوان فارسی دلخواه، توضیح یا لینک خارجی (CDN)، می‌توانید فایل زیر را ویرایش کنید:
`apps/web/data/highschool/listening-downloads-meta.json`
