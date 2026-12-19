import type { CultureCapstoneProject, CultureLesson } from "./types";

export const C2_CULTURE_LESSONS: CultureLesson[] = [
  {
    id: "c2-01",
    level: "C2",
    lessonNumber: 1,
    globalNumber: 73,
    subGroupFa: "ظرایف کاربردشناختی و لایه‌های پنهان معنا",
    titleFa: "Pragmatic nuance در سطح پیشرفته",
    titleEn: "High-Level Pragmatic Nuance",
    culturalThemes: ["politeness", "work-culture", "social-relations"],
    situation: {
      settingFa:
        "یک گفت‌وگوی خصوصی پس از جلسهٔ بررسی طرح استراتژیک در شرکتی در بوستون، میان معاون محصول و مدیر ارشد پروژه دربارهٔ جدول زمانی عرضه‌ای که واقع‌بینانه نیست.",
      relationshipFa:
        "همکاران ارشد با رابطهٔ حرفه‌ای محترمانه اما اختلاف سطح سازمانی ظریف (معاون ارشد و مدیر پروژه)",
      goalFa:
        "تشخیص مرز باریک میان پیشنهاد، هشدار نرم، مخالفت غیرمستقیم و رد مؤدبانه؛ و بیان نگرانی جدی بدون تهاجم یا تسلیم شدن.",
      summaryFa:
        "در سطح C2، خطا دیگر در دستور زبان نیست؛ بلکه در «بافت» است. جمله‌ای که از نظر گرامری بی‌نقص است (مثل «That won't work») می‌تواند در لحظهٔ نامناسب همکاری را قفل کند، در حالی که یک پرسش ظاهراً کنجکاوانه یا تعارف کوتاه در واقع هشدار جدی مدیریت ارشد باشد.",
      dialogue: [
        {
          speaker: "Rachel",
          roleFa: "معاون ارشد محصول",
          textEn:
            "I appreciate how aggressively you mapped out the Q3 launch. I'm just wondering if we're setting ourselves up for a rough handoff with compliance.",
          translationFa:
            "قدردان این هستم که عرضهٔ سه‌ماههٔ سوم را این‌قدر بلندپروازانه برنامه‌ریزی کرده‌اید. فقط داشتم فکر می‌کردم نکند در تحویل کار به تیم انطباق قانونی به مشکل جدی بخوریم.",
          toneNoteFa:
            "«I'm just wondering if...» در این سطح سؤال ساده نیست؛ یک هشدار نرم اما بسیار جدی از سوی مقام بالاتر است.",
        },
        {
          speaker: "Darius",
          roleFa: "مدیر ارشد پروژه",
          textEn:
            "That's a fair point—and to be candid, the compliance review is the one piece that's keeping me up at night. Would it make sense to build in a two-week buffer before we lock the external date?",
          translationFa:
            "نکتهٔ به‌جایی است—و راستش را بخواهید، بررسی تیم انطباق دقیقاً همان بخشی است که ذهنم را درگیر کرده است. منطقی نیست پیش از قطعی کردن تاریخ بیرونی، یک حاشیهٔ امن دوهفته‌ای بگذاریم؟",
          toneNoteFa:
            "با «That's a fair point» دفاعی نمی‌شود، با «to be candid» صراحت سنجیده می‌آورد و با «Would it make sense to...» تغییر را به صورت مشارکتی پیشنهاد می‌دهد.",
        },
        {
          speaker: "Rachel",
          roleFa:
            "معاون ارشد محصول",
          textEn:
            "Let's definitely explore that. I'd hate for the board to hear a date on Thursday that we have to walk back in August.",
          translationFa:
            "حتماً این گزینه را بررسی کنیم. اصلاً دوست ندارم هیئت‌مدیره پنج‌شنبه تاریخی بشنود که در اوت مجبور شویم از آن عقب‌نشینی کنیم.",
          toneNoteFa:
            "«I'd hate for...» یک خط قرمز پوشیده است: یعنی «تحت هیچ شرایطی نباید به هیئت‌مدیره تاریخ غیرقطعی بدهیم.»",
        },
        {
          speaker: "Darius",
          roleFa: "مدیر ارشد پروژه",
          textEn:
            "Heard loud and clear. I'll pull legal into a quick alignment tomorrow morning and send you a revised timeline—with a phased option—before noon.",
          translationFa:
            "کاملاً متوجه شدم. فردا صبح تیم حقوقی را برای یک هماهنگی سریع وارد گفتگو می‌کنم و پیش از ظهر جدول زمانی اصلاح‌شده—همراه با یک گزینهٔ مرحله‌ای—برایتان می‌فرستم.",
          toneNoteFa:
            "«Heard loud and clear» نشان می‌دهد زیرمتن هشدار را دقیق گرفته و فوراً مالکیت اقدام بعدی را بر عهده می‌گیرد.",
        },
        {
          speaker: "Rachel",
          roleFa: "معاون ارشد محصول",
          textEn:
            "Sounds like a plan. And hey, thanks for flagging the risk early rather than letting it surface after the deck goes out.",
          translationFa:
            "عالی است، همین کار را بکنیم. و راستی، ممنون که این ریسک را زود مطرح کردی، پیش از آنکه بعد از ارسال اسلایدها خودش را نشان دهد.",
          toneNoteFa:
            "بازآفرینی مثبت (reframing): با اینکه خودِ ریچل ریسک را پیش کشید، برای حفظ اعتبار داریوش آن را به شکل «زود مطرح کردن ریسک» تحسین می‌کند.",
        },
      ],
      observationQuestionFa:
        "در جملهٔ سوم ریچل («I'd hate for the board to hear a date...»)، چه تفاوت کاربردشناختی با جملهٔ مستقیم «Don't give the board that date» وجود دارد و داریوش چگونه نشان داد پیام واقعی را دریافته است؟",
    },
    functionalPhrases: [
      {
        phraseEn: "I'm just wondering if we're setting ourselves up for...",
        meaningFa: "داشتم فکر می‌کردم نکند خودمان را در معرض ... قرار بدهیم.",
        toneFa: "محترمانه، تحلیلی اما هشداردهنده",
        impliedMeaningFa:
          "معمولاً به‌معنای «این برنامه یک ریسک جدی دارد و باید در آن بازنگری کنیم»، نه تردید ساده.",
        exampleEn:
          "I'm just wondering if we're setting ourselves up for burnout if we stack both launches in the same week.",
      },
      {
        phraseEn: "I'd hate for [X] to happen...",
        meaningFa: "اصلاً دوست ندارم اتفاق [X] بیفتد...",
        toneFa: "غیرمستقیم، قاطع در لایهٔ زیرین",
        impliedMeaningFa:
          "تعیین یک خط قرمز حرفه‌ای بدون صدور دستور آمرانه؛ مخاطب ارشد باید آن را دستورالعمل جدی تلقی کند.",
        exampleEn:
          "I'd hate for the client to find out about the delay from someone outside our team.",
      },
      {
        phraseEn: "With all due respect, I see a slightly different risk here.",
        meaningFa: "با کمال احترام، من اینجا ریسک کمی متفاوتی می‌بینم.",
        toneFa: "رسمی، جدی، مرزباریک بین احترام و چالش",
        impliedMeaningFa:
          "هشدار! «With all due respect» اگر با لحن خشک گفته شود می‌تواند کنایه‌آمیز یا تند به نظر برسد؛ فقط وقتی به کار می‌رود که قصد مخالفت جدی و محترمانه دارید و ادامهٔ جمله باید مستند و آرام باشد.",
        exampleEn:
          "With all due respect, I see a slightly different risk here if we skip the pilot phase.",
      },
      {
        phraseEn: "Let's hold that thought for a second / Let's park that for now.",
        meaningFa: "این نکته را فعلاً نگه داریم / برای بعد کنار بگذاریم.",
        toneFa: "مدیریتی، خنثی تا رد مؤدبانه",
        impliedMeaningFa:
          "در برخی بافت‌ها واقعاً یعنی بعداً برمی‌گردیم، اما در جلسات پرتنش گاهی روش مؤدبانه‌ای برای متوقف کردن یا رد غیرمستقیم یک پیشنهاد کم‌اولویت است.",
        exampleEn:
          "That's an intriguing angle—let's park it for now so we can close out the Q3 budget.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در ارتباطات پیشرفتهٔ آمریکایی، «صحت گرامری» فقط کفِ مهارت است. گویشوران حرفه‌ای از ابزارهای نرم‌کننده (hedging)، پرسش‌های جهت‌دار و بیان پیامدها به جای صدور حکم مستقیم استفاده می‌کنند تا ضمن حفظ وجههٔ طرف مقابل (face-saving)، پیام قاطع خود را منتقل کنند.",
      expectationsFa:
        "از فرد در سطح C2 انتظار می‌رود «نیروی کنش گفتاری» (illocutionary force) را پشت ظاهر جمله تشخیص دهد: بفهمد چه زمانی «You might want to revisit this» یک دستور فوری است، چه زمانی «We should grab coffee sometime» صرفاً خداحافظی گرم و تعارف اجتماعی است و چه زمانی «Interesting approach» نشانهٔ تردید جدی است.",
      nonverbalFa:
        "مکث کوتاه پیش از پاسخ، لحن افتان در پایان جملهٔ ظاهراً پرسشی، و نگاه مستقیم بدون لبخند اغراق‌آمیز نشان می‌دهد جمله صرفاً پیشنهاد دوستانه نیست و وزن هشداری دارد.",
      persianContrastFa:
        "در فارسی نیز غیرمستقیم‌گویی و تعارف بسیار غنی است، اما کدهایش متفاوت است: در فارسی گاهی اصرار بر تعارف («قابل شما رو نداره»، «بفرمایید») یا شکسته نفسیِ طولانی نشانهٔ ادب است، در حالی که در محیط آمریکایی غیرمستقیم‌گویی اغلب در قالب «پرسش‌های ظاهراً اختیاری» (Would it make sense...?)، «عبارات مثبتِ پیش‌درآمد» (Great start, and...) یا «کاهش شدت واژگان» (a bit of a concern = مشکل بزرگ) ظاهر می‌شود. ترجمهٔ تحت‌اللفظی تعارف فارسی به انگلیسی یا برداشت تحت‌اللفظی از نرمی انگلیسی هر دو منجر به خطای کاربردشناختی می‌شود.",
      exceptionsFa:
        "در فرهنگ کاری شرق آمریکا (مثل نیویورک یا بوستون) یا در شرایط اضطراری پزشکی و مهندسی، صراحت مستقیم‌تر طبیعی‌تر است؛ در حالی که در غرب میانه (Midwest) یا جنوب آمریکا و در شرکت‌های بسیار دیپلماتیک، لایه‌های نرم‌کننده بسیار پررنگ‌ترند. همیشه بافت سازمانی و شخصیت فرد را قبل از نتیجه‌گیری بسنجید.",
      quiz: [
        {
          id: "c2-01-q1",
          promptEn:
            "Your director reviews your draft and says calmly: 'It's certainly thorough. You might want to tighten the executive summary before we circulate it to the VP.' What is the pragmatic meaning?",
          promptFa:
            "مدیرتان پیش‌نویس شما را می‌بیند و آرام می‌گوید: «قطعاً جامع است. شاید بخواهی پیش از ارسال به معاون، خلاصهٔ اجرایی را جمع‌وجورتر کنی.» معنای کاربردشناختی واقعی چیست؟",
          options: [
            {
              textEn:
                "It's optional—she likes the thoroughness, so I can send it as-is if I'm short on time.",
              isBest: false,
              feedbackFa:
                "برداشت تحت‌اللفظی از «might want to» خطای کلاسیک کاربردشناختی است. وقتی این عبارت از سوی مدیر دربارهٔ سندی برای معاون می‌آید، تقریباً همیشه به‌معنای الزام اصلاح قبل از ارسال است.",
            },
            {
              textEn:
                "The summary is currently too long for the VP; I should definitely trim and sharpen it before sending.",
              isBest: true,
              feedbackFa:
                "دقیق است! «certainly thorough» مقدمهٔ محترمانه برای حفظ وجهه است و «You might want to...» در این رابطهٔ سلسله‌مراتبی یک درخواست اصلاح قطعی به شمار می‌رود.",
            },
            {
              textEn:
                "She thinks the entire report is poorly written and wants me to start over from scratch.",
              isBest: false,
              feedbackFa:
                "بیش‌ازحد منفی تفسیر کردید. او مشخصاً روی «executive summary» انگشت گذاشته و اصل تحقیق را تأیید کرده است؛ اغراق در برداشت منفی نیز به اندازهٔ ساده‌انگاری خطاست.",
            },
          ],
        },
        {
          id: "c2-01-q2",
          promptEn:
            "In a cross-functional meeting, a colleague proposes a timeline you know is unrealistic. Which response challenges the plan most effectively without sounding combative?",
          promptFa:
            "در جلسه‌ای بین‌واحدی، همکارتان زمان‌بندی‌ای پیشنهاد می‌دهد که می‌دانید غیرواقع‌بینانه است. کدام پاسخ بدون حالت تهاجمی، مؤثرترین چالش را ایجاد می‌کند؟",
          options: [
            {
              textEn:
                "That timeline is completely unrealistic and it won't work for engineering.",
              isBest: false,
              feedbackFa:
                "از نظر گرامری کاملاً درست است، اما از نظر کاربردشناختی در یک جلسهٔ بین‌واحدی بیش‌ازحد قاطع و تقابلی است و طرف مقابل را در موضع دفاعی قرار می‌دهد.",
            },
            {
              textEn:
                "Sure, whatever you think is best—we'll try our luck and see what happens.",
              isBest: false,
              feedbackFa:
                "این پاسخ هم منفعل-تهاجمی (passive-aggressive) به نظر می‌رسد و هم ریسک واقعی را شفاف نمی‌کند؛ بعداً مسئولیت شکست بر گردن تیم شما می‌افتد.",
            },
            {
              textEn:
                "I love the ambition here; my one hesitation is that QA needs ten days end-to-end, so could we look at what scope fits that window?",
              isBest: true,
              feedbackFa:
                "عالی است! هدف را به رسمیت می‌شناسد، محدودیت را مستند و بدون سرزنش بیان می‌کند و گفت‌وگو را به سمت حل مسئله («what scope fits») هدایت می‌کند.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "تکیهٔ تقابلی (contrastive stress) و آهنگ افتان-خیزان (fall-rise intonation) در هشدارهای نرم و مخالفت‌های پوشیده.",
      reductions: [
        {
          writtenEn: "I'm just wondering if...",
          spokenLikeEn: "I'm jus' WUN-der-ing if...",
          tipFa:
            "روی «just» تکیه نگذارید؛ تکیهٔ آرام روی «wondering» لحن را متفکرانه و غیرتهاجمی نگه می‌دارد. اگر «just» تکیه بگیرد، لحن دفاعی یا کلافه می‌شود.",
        },
        {
          writtenEn: "Would it make sense to...",
          spokenLikeEn: "Wud-it make SENSE tə...",
          tipFa:
            "«Would it» پیوسته و سریع با flap /d/ ادا می‌شود و اوج آهنگ روی «sense» می‌نشیند؛ این الگو پیشنهاد را مشارکتی و حرفه‌ای نشان می‌دهد.",
        },
        {
          writtenEn: "That's a fair point, though...",
          spokenLikeEn: "That's a FAIR point, tho...",
          tipFa:
            "اگر روی «fair» آهنگ کمی افتان-خیزان (fall-rise) بدهید، شنوندهٔ بومی فوراً می‌فهمد که بعد از تأیید، یک «اما» یا قید مهم در راه است.",
        },
      ],
      drillSentences: [
        "I'm just wondering if we're moving a bit too fast on the external announcement.",
        "I'd hate for us to commit to a date we can't comfortably stand behind.",
        "That's a fair point—my only hesitation is how it lands with our enterprise clients.",
      ],
    },
    roleplay: {
      instructionFa:
        "در هر دو نقش، همان نگرانی یا رد درخواست را طوری بیان کنید که هم دقیق و قاطع باشد و هم متناسب با رابطهٔ اجتماعی طرفین.",
      roles: [
        {
          id: "c2-01-r1",
          labelFa: "نقش ۱: مخالفت غیرمستقیم با مدیر ارشد دربارهٔ یک تصمیم پرریسک",
          toneFa: "دیپلماتیک، مستند، محترمانه اما بدون عقب‌نشینی از واقعیت",
          scenarioPromptFa:
            "مدیر شما می‌خواهد محصول را بدون تست امنیتی نهایی به یک مشتری بزرگ نشان دهد. باید بدون گفتن «این کار اشتباه است»، ریسک را روشن کنید و جایگزین بدهید.",
          turns: [
            {
              partnerEn:
                "I'm thinking we just demo the live build to Meridian on Friday—it'll show momentum.",
              hintFa:
                "ابتدا نیت مثبت (نشان دادن پیشرفت) را تأیید کنید و بعد با لحن پرسشی/تحلیلی ریسک امنیتی را مطرح کنید.",
              sampleReplyEn:
                "I completely see why showing momentum matters right now. I'm just wondering if demoing the live build before the security pass wraps up might expose us if they ask about data handling.",
            },
            {
              partnerEn:
                "Honestly, they rarely ask technical questions in an executive preview. Can't we just wing that part?",
              hintFa:
                "از «I'd hate for...» یا بیان پیامد اعتباری استفاده کنید تا خط قرمز را محترمانه اما جدی نشان دهید.",
              sampleReplyEn:
                "Usually I'd agree, though Meridian's CTO is joining this one. I'd hate for a single unverified question to overshadow all the progress the team has made.",
            },
            {
              partnerEn:
                "Fair enough—I didn't realize their CTO was on the invite. What's our clean fallback?",
              hintFa:
                "به‌سرعت راه‌حل عملی و آماده ارائه دهید تا حس همکاری و کنترل تقویت شود.",
              sampleReplyEn:
                "We can run a curated staging demo with sanitized data on Friday, and offer a live technical deep dive next Tuesday once security signs off.",
            },
          ],
        },
        {
          id: "c2-01-r2",
          labelFa: "نقش ۲: تشخیص تعارف اجتماعی و رد مؤدبانهٔ یک دعوت پیچیده",
          toneFa: "گرم، طبیعی، صریح در مرزگذاری بدون ایجاد معذب‌شدن",
          scenarioPromptFa:
            "همسایه‌ای که آشنایی سطحی با او دارید، شما را به یک مراسم خانوادگی مفصل دعوت می‌کند و هم‌زمان می‌خواهید بدون بی‌ادبی و بدون وعدهٔ توخالی رد کنید.",
          turns: [
            {
              partnerEn:
                "We're having a big anniversary dinner at my parents' place Saturday—you should totally swing by if you're free!",
              hintFa:
                "قدردانی گرم نشان دهید و بدون توضیح اضافی و توجیه پیچیده، به‌روشنی اما نرم عذر بخواهید.",
              sampleReplyEn:
                "That is so thoughtful of you—congratulations to your parents! I already have plans Saturday evening, so I won't be able to make it, unfortunately.",
            },
            {
              partnerEn:
                "Oh, no worries at all! Even if you just want to drop in for dessert around nine, the door's open.",
              hintFa:
                "مرز خود را محترمانه حفظ کنید؛ «I'll see» را وقتی واقعاً نمی‌آیید به شکل مبهم رها نکنید اگر می‌خواهید تکلیف روشن باشد.",
              sampleReplyEn:
                "I really appreciate that, truly. I'll be across town pretty late, so I don't want to leave you hanging—let's definitely catch up on the porch next week instead.",
            },
            {
              partnerEn:
                "Sounds great! I'll text you midweek when things settle down.",
              hintFa:
                "مکالمه را گرم و سبک ببندید.",
              sampleReplyEn:
                "Please do—and I hope Saturday goes wonderfully for all of you.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک فایل صوتی ۳ تا ۴ دقیقه‌ای ضبط کنید: یک موقعیت واقعی یا فرضی کاری را انتخاب کنید که در آن باید یک پیشنهاد نامناسب را رد کنید، دربارهٔ یک ریسک هشدار دهید و در پایان یک تعارف اجتماعی را بدون سوءتفاهم پاسخ دهید. سپس همان سناریو را با لحن مستقیم‌تر مقایسه و تحلیل کنید.",
      targetMinutes: 12,
      checklistFa: [
        "حداقل از دو ابزار نرم‌کنندهٔ کاربردشناختی (مثل I'm just wondering if... یا I'd hate for...) در جای درست استفاده کردم.",
        "پیام اصلی من (هشدار یا رد) در پسِ ادب گم نشد و برای شنوندهٔ آمریکایی کاملاً قابل تشخیص بود.",
        "از تکیهٔ تقابلی و آهنگ افتان-خیزان برای تفکیک پیشنهاد از خط قرمز بهره بردم.",
        "تفاوت واکنش مناسب در این بافت را با الگوی رایج فارسی در پایان تحلیل کردم.",
      ],
    },
    notebookTemplate: {
      situation:
        "گفت‌وگوی یک‌به‌یک پس از جلسه دربارهٔ جدول زمانی غیرواقع‌بینانهٔ یک پروژهٔ کلیدی.",
      relationship: "معاون ارشد محصول و مدیر پروژه (اختلاف سطح سازمانی ظریف).",
      goal: "انتقال هشدار جدی و توافق روی جدول زمانی ایمن بدون ایجاد حالت دفاعی.",
      naturalPhrase:
        "I'm just wondering if we're setting ourselves up for a rough handoff. / I'd hate for the board to hear a date we have to walk back.",
      tone: "آرام، تحلیلی، محترمانه در ظاهر اما قاطع در زیرمتن.",
      nonverbal: "مکث کوتاه، تماس چشمی پیوسته، آهنگ افتان در پایان هشدار نرم.",
      impliedMeaning:
        "«I'd hate for X to happen» یعنی «جلوی X را حتماً بگیر»؛ و «You might want to...» از سوی مدیر یعنی «این تغییر ضروری است».",
      culturalDifference:
        "در انگلیسی حرفه‌ای آمریکا، دستورات و مخالفت‌های ارشد اغلب در قالب پرسش یا بیان پیامد پوشیده می‌شوند؛ برداشت تحت‌اللفظی باعث نادیده گرفتن هشدار می‌شود.",
      exceptionsAndDiversity:
        "در برخی تیم‌های مهندسی، مالی یا مناطق شمال شرق آمریکا لحن مستقیم‌تر است؛ همیشه هنجار همان تیم و سابقهٔ گفتاری فرد را ملاک بگذارید.",
    },
  },

  {
    id: "c2-02",
    level: "C2",
    lessonNumber: 2,
    globalNumber: 74,
    subGroupFa: "ظرایف کاربردشناختی و لایه‌های پنهان معنا",
    titleFa: "Humor، irony و sarcasm",
    titleEn: "Contextual Humor, Irony & Wordplay",
    culturalThemes: ["social-relations", "media-culture", "etiquette"],
    situation: {
      settingFa:
        "یک دورهمی شام غیررسمی میان چند دوست و همکار سابق در شیکاگو در حالی که باران شدید تابستانی مهمانی حیاط را به آشپزخانه منتقل کرده است.",
      relationshipFa:
        "دوستان صمیمی و یک مهمان تازه‌وارد که به‌تازگی به جمع معرفی شده است",
      goalFa:
        "تشخیص طنز موقعیتی، کنایهٔ خشک (deadpan)، طنز خودانتقادی و بازی با کلمات؛ و دانستن مرز دقیق میان شوخی صمیمانه و بی‌احترامی.",
      summaryFa:
        "طنز آمریکایی بیش از آنکه بر لطیفه‌های آماده تکیه کند، بر «کنایهٔ بافت‌محور»، اغراق معکوس (understatement)، خودانتقادی هوشمندانه و ارجاعات فرهنگی لحظه‌ای استوار است. درک اینکه چه کسی اجازهٔ شوخی دربارهٔ چه موضوعی را دارد (punching up vs. punching down) نشانهٔ بلوغ سطح C2 است.",
      dialogue: [
        {
          speaker: "Tessa",
          roleFa: "میزبان",
          textEn:
            "Well, on the bright side, nothing says 'intimate summer soirée' quite like twelve adults eating tacos elbow-to-elbow next to a dishwasher.",
          translationFa:
            "خب، اگر نیمهٔ پر لیوان را ببینیم، هیچ چیز به اندازهٔ دوازده آدم بزرگ که شانه به شانه کنار ماشین ظرف‌شویی تاکو می‌خورند، حال‌وهوای «مهمانی شیک تابستانی» را تداعی نمی‌کند.",
          toneNoteFa:
            "کنایهٔ خودانتقادی و موقعیتی (situational irony): استفاده از واژهٔ اشرافی «soirée» کنار «dishwasher» تضاد طنزآمیز می‌سازد و تنش خراب شدن برنامه را می‌شکند.",
        },
        {
          speaker: "Marcus",
          roleFa: "دوست قدیمی",
          textEn:
            "Honestly, your weather forecasting career is off to a phenomenal start. Remember when you promised a 'zero-percent chance of rain'?",
          translationFa:
            "راستش، شغل هواشناسی‌ات شروع فوق‌العاده‌ای داشته! یادت هست قول «صفر درصد احتمال باران» داده بودی؟",
          toneNoteFa:
            "سارکاسم دوستانه (playful teasing) که فقط به خاطر صمیمیت طولانی و لبخند گرم پذیرفتنی است.",
        },
        {
          speaker: "Tessa",
          roleFa: "میزبان",
          textEn:
            "Look, I trusted the app—which apparently uses vibes instead of satellites. Clearly I'm overqualified for local news.",
          translationFa:
            "ببین، من به اپلیکیشن اعتماد کردم—که ظاهراً به جای ماهواره از «حس‌وحال» استفاده می‌کند. مشخص است برای اخبار محلی هم زیادی متخصصم!",
          toneNoteFa:
            "پاسخ «yes, and» همراه با خودانتقادی (self-deprecating humor) و ارجاع طنز به فرهنگ اخبار محلی آمریکا.",
        },
        {
          speaker: "Nadia",
          roleFa: "مهمان تازه‌وارد",
          textEn:
            "Honestly, I'll take kitchen tacos over a soggy lawn any day. Though if anyone asks, I'm telling people it was an exclusive pop-up dining experience.",
          translationFa:
            "راستش من تاکوی آشپزخانه را هر روز به چمن خیس ترجیح می‌دهم. البته اگر کسی پرسید، می‌گویم یک تجربهٔ غذای پاپ‌آپ انحصاری بوده!",
          toneNoteFa:
            "ورود هوشمندانهٔ فرد تازه‌وارد به طنز جمع: به جای شوخی با میزبان (که ممکن بود زیادی صمیمی باشد)، با موقعیت و فرهنگ «pop-up» شوخی می‌کند.",
        },
        {
          speaker: "Marcus",
          roleFa: "دوست قدیمی",
          textEn:
            "Now you're speaking Chicago. Wait till you see what we call 'patio season' in April when it's forty-two degrees.",
          translationFa:
            "حالا داری به زبان شیکاگویی حرف می‌زنی! صبر کن ببین در آوریل که هوا ۵ درجه است، ما به چه چیزی می‌گوییم «فصل نشستن در فضای باز».",
          toneNoteFa:
            "تأیید پذیرش در جمع با شوخی منطقه‌ای خودانتقادی دربارهٔ آب‌وهوای شیکاگو.",
        },
      ],
      observationQuestionFa:
        "چرا شوخیِ مارکوس با تسا قابل قبول بود، اما نادیا به عنوان مهمان تازه‌وارد به‌جای شوخی کردن با تسا، شوخی را به سمت «فرهنگ رستوران‌های pop-up» برد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Nothing says [glamorous thing] quite like [mundane disaster].",
        meaningFa: "هیچ چیز به اندازهٔ [اتفاق پیش‌پاافتاده] حال‌وهوای [چیز پرزرق‌وبرق] را تداعی نمی‌کند.",
        toneFa: "کنایه‌آمیز، هوشمندانه، طنز موقعیتی",
        impliedMeaningFa:
          "ابراز شوخ‌طبعانهٔ تضاد میان انتظار و واقعیت برای کاهش معذب‌شدن در جمع.",
        exampleEn:
          "Nothing says 'cutting-edge tech conference' quite like the Wi-Fi dying during the keynote.",
      },
      {
        phraseEn: "I'm only half-joking / All joking aside...",
        meaningFa: "فقط نصفش شوخی بود / شوخی کنار...",
        toneFa: "تنظیم‌کنندهٔ لحن (meta-pragmatic marker)",
        impliedMeaningFa:
          "به مخاطب علامت می‌دهد که پشت شوخی یک نکتهٔ جدی پنهان است، یا زمان بازگشت به گفت‌وگوی جدی فرا رسیده است.",
        exampleEn:
          "All joking aside, we really do need a backup venue before the autumn fundraiser.",
      },
      {
        phraseEn: "That might have come out drier than I meant.",
        meaningFa: "شاید لحنم خشک‌تر از آن چیزی که منظورم بود درآمد.",
        toneFa: "ترمیمی، خودآگاه، محترمانه",
        impliedMeaningFa:
          "ابزار نجات زمانی که شوخیِ خشک (deadpan) یا کنایهٔ شما جدی تلقی شده یا طرف مقابل را مکدر کرده است.",
        exampleEn:
          "Whoa—that came out way drier than I meant. I genuinely loved your presentation.",
      },
      {
        phraseEn: "Read the room / Punching up vs. punching down",
        meaningFa: "جوّ جمع را بسنج / شوخی با صاحبان قدرت در برابر شوخی با آسیب‌پذیران",
        toneFa: "تحلیلی، کلیدواژهٔ فرهنگی معاصر آمریکا",
        impliedMeaningFa:
          "در طنز معاصر آمریکا، شوخی با خود، با موقعیت یا با نهادهای قدرتمند (punching up) معمولاً پذیرفتنی‌تر از شوخی با ویژگی‌های هویتی یا افراد کم‌قدرت‌تر (punching down) است.",
        exampleEn:
          "Good political satire punches up at institutions rather than mocking people who are already struggling.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "طنز در آمریکا ابزار پیوند اجتماعی و کاهش تنش است، اما بسیار وابسته به رابطه، بافت و توازن قدرت است. کنایهٔ خشک (deadpan)، طنز خودانتقادی (self-deprecation) و satire رسانه‌ای (مثل سبک The Onion یا برنامه‌های late-night) از ستون‌های این فرهنگ‌اند.",
      expectationsFa:
        "در سطح C2 باید سه لایه را هم‌زمان بسنجید: ۱) آیا جمله واقعی است یا کنایی؟ ۲) آیا شوخی روی موقعیت و خودِ گوینده است یا روی طرف مقابل؟ ۳) اگر تازه‌وارد هستید، تا چه حد مجاز به هم‌صدا شدن با طنز درونی گروه (in-group humor) هستید؟",
      nonverbalFa:
        "در طنز خشک (deadpan)، چهره ممکن است کاملاً جدی بماند و تنها یک مکث ریز، کمی بالا رفتن ابرو یا تأکید اغراق‌آمیز روی یک واژهٔ رسمی نشانهٔ طنز باشد. در سارکاسم تند، کشیدگی واکه و افت ناگهانی لحن اغلب نشانهٔ تمسخر است نه صمیمیت.",
      persianContrastFa:
        "در فارسی، «تیکه انداختن» و طنزهای کنایه‌دار میان دوستان صمیمی بسیار رایج است، اما در تعامل با آمریکایی‌هایی که هنوز صمیمیت عمیقی با آن‌ها ندارید، طنز گزنده دربارهٔ ظاهر، سن، وضعیت تأهل یا اشتباه فرد می‌تواند به جای صمیمیت، بی‌احترامی یا خصومت تلقی شود. برعکس، طنز خودانتقادی ملایم در آمریکا بسیار محبوب است، مشروط بر آنکه به تحقیر واقعی خود یا جلب ترحم تبدیل نشود.",
      exceptionsFa:
        "تحمل سارکاسم در مناطق مختلف آمریکا متفاوت است: در شمال شرق (نیویورک، نیوجرسی، فیلادلفیا) شوخی‌های تند و کنایه‌دار میان دوستان بسیار طبیعی‌تر است، در حالی که در غرب میانه یا برخی محیط‌های رسمی شرکتی همان شوخی می‌تواند تند یا غیرحرفه‌ای برداشت شود. همچنین در ارتباط متنی (ایمیل و Slack) نبود لحن صدا باعث می‌شود سارکاسم به‌راحتی سوءبرداشت شود.",
      quiz: [
        {
          id: "c2-02-q1",
          promptEn:
            "You're new on a team in Seattle. During a software outage, a senior engineer sighs and says deadpan: 'Well, at least nobody can accuse us of having a boring Tuesday.' What is the best way to respond?",
          promptFa:
            "در تیمی در سیاتل تازه‌کار هستید. وسط قطعی سیستم، مهندس ارشد با چهرهٔ کاملاً جدی می‌گوید: «خب، حداقل کسی نمی‌تواند متهم‌مان کند سه‌شنبهٔ کسل‌کننده‌ای داشته‌ایم.» بهترین واکنش چیست؟",
          options: [
            {
              textEn:
                "Actually, I think a boring Tuesday would be much better for our SLA metrics.",
              isBest: false,
              feedbackFa:
                "پاسخ شما کنایه را تحت‌اللفظی گرفته و فضای سبک‌کنندهٔ تنش را سرد و خشک کرده است.",
            },
            {
              textEn:
                "Ha, definitely keeping us on our toes—want me to pull the logs while you check the load balancer?",
              isBest: true,
              feedbackFa:
                "فوق‌العاده است! کنایه را با لبخند کوتاه دریافت می‌کند، بدون اغراق در شوخی هم‌نوا می‌شود و فوراً به اقدام حرفه‌ای برمی‌گردد.",
            },
            {
              textEn:
                "Yeah, maybe if whoever deployed last night knew what they were doing, we'd be bored!",
              isBest: false,
              feedbackFa:
                "این دیگر طنز موقعیتی نیست؛ سرزنش پنهان و خصمانه است و به‌خصوص از سوی عضو تازه‌وارد اعتماد تیم را تخریب می‌کند.",
            },
          ],
        },
        {
          id: "c2-02-q2",
          promptEn:
            "Which statement best reflects the unwritten American rule about self-deprecating humor in professional settings?",
          promptFa:
            "کدام گزینه بهترین توصیف از قاعدهٔ نانوشتهٔ طنز خودانتقادی در محیط‌های حرفه‌ای آمریکا است؟",
          options: [
            {
              textEn:
                "Lightly joking about a minor quirk (like your coffee habit or tech hiccup) builds warmth, while joking about your core competence can undermine credibility.",
              isBest: true,
              feedbackFa:
                "کاملاً دقیق! شوخی ملایم با یک عادت بی‌ضرر یا اشتباه کوچک، انسان‌دوستانه و حرفه‌ای است، اما زیر سؤال بردن صلاحیت اصلی خود («I have no idea what I'm doing anyway») در فرهنگ حرفه‌ای آمریکا ممکن است جدی گرفته شود.",
            },
            {
              textEn:
                "Any form of self-deprecating humor is considered unprofessional and should always be avoided.",
              isBest: false,
              feedbackFa:
                "نادرست است؛ اتفاقاً بسیاری از سخنرانان و مدیران ارشد آمریکایی از خودانتقادی حساب‌شده برای ساختن صمیمیت و تواضع استفاده می‌کنند.",
            },
            {
              textEn:
                "The more harshly you criticize yourself in public, the more modest and respected you appear.",
              isBest: false,
              feedbackFa:
                "این الگو بیشتر به شکسته نفسیِ سنتی نزدیک است و در محیط کاری آمریکا گاهی به عنوان کمبود اعتمادبه‌نفس تعبیر می‌شود.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "آهنگ مسطح در طنز خشک (deadpan flat pitch)، تأکید اغراق‌آمیز در تضاد واژگانی و ریتم مکث پیش از punchline.",
      reductions: [
        {
          writtenEn: "Nothing says ... quite like ...",
          spokenLikeEn: "NUTH-in' sez ... quite like ...",
          tipFa:
            "مکث یک‌ثانیه‌ای پیش از بخش دوم (تضاد خنده‌دار) و کمی اغراق در تلفظ واژهٔ رسمی‌تر (مثل soirée) باعث می‌شود کنایه طبیعی و بی‌تکلف بنشیند.",
        },
        {
          writtenEn: "All joking aside...",
          spokenLikeEn: "All JO-kin' ə-SIDE...",
          tipFa:
            "لحن باید از حالت سبک به ریتم آرام‌تر و بم‌تر تغییر کند تا شنونده تغییر فاز از شوخی به جدیت را بشنود.",
        },
        {
          writtenEn: "Wait till you see...",
          spokenLikeEn: "Wait'll yə SEE...",
          tipFa:
            "در محاورهٔ طبیعی آمریکا «Wait till you» به صورت «Wait'll yə» پیوند می‌خورد و لحن مشتاقانه و شوخ می‌سازد.",
        },
      ],
      drillSentences: [
        "Nothing says 'relaxing vacation' quite like spending four hours at the rental car counter.",
        "All joking aside, I really appreciate everyone jumping in on such short notice.",
        "Whoa, that came out way drier than I meant—I'm genuinely impressed with how fast you pulled that off.",
      ],
    },
    roleplay: {
      instructionFa:
        "تنظیم دوز طنز را در دو موقعیت متفاوت تمرین کنید: جمع دوستانهٔ غیررسمی و یک محیط حرفه‌ای که در آن یک شوخی کنایه‌دار ممکن است سوءتفاهم ایجاد کند.",
      roles: [
        {
          id: "c2-02-r1",
          labelFa: "نقش ۱: هم‌نوایی با طنز موقعیتی در یک مهمانی آمریکایی",
          toneFa: "گرم، سبک، خودآگاه و بدون عبور از مرز صمیمیت",
          scenarioPromptFa:
            "در یک مهمانی در خانه‌ای که کولرش وسط گرمای تابستان از کار افتاده، تازه‌وارد جمع هستید و میزبان با طنز خودانتقادی فضا را می‌شکند.",
          turns: [
            {
              partnerEn:
                "Welcome to my luxury wellness retreat—free hot yoga included whether you signed up for it or not!",
              hintFa:
                "با طنز میزبان همراه شوید (yes, and) و روی موقعیت شوخی کنید نه روی خود میزبان.",
              sampleReplyEn:
                "Honestly, people pay forty dollars a class for this kind of heat—you're practically doing us a favor.",
            },
            {
              partnerEn:
                "Ha! Don't give me ideas or I'll start charging at the door. Can I grab you something ice-cold?",
              hintFa:
                "شوخی را سبک ادامه دهید و صمیمانه تشکر کنید.",
              sampleReplyEn:
                "I'd love some sparkling water, thank you—and if you throw in a cold towel, I'll leave a five-star review.",
            },
            {
              partnerEn:
                "Deal! All joking aside, I'm really glad you could make it tonight.",
              hintFa:
                "وقتی میزبان با «All joking aside» به لحن جدی و گرم برمی‌گردد، شما هم لحن را صمیمی و صادقانه کنید.",
              sampleReplyEn:
                "Me too—thanks so much for having me. The food already smells incredible.",
            },
          ],
        },
        {
          id: "c2-02-r2",
          labelFa: "نقش ۲: ترمیم یک شوخی خشک (deadpan) که در محیط کار بد برداشت شده",
          toneFa: "سریع، صادقانه، بدون دفاعی‌شدن و محترمانه",
          scenarioPromptFa:
            "در جلسهٔ مرور طراحی، یک شوخی کنایه‌دار دربارهٔ تعداد اسلایدها کرده‌اید و متوجه می‌شوید همکارتان فکر کرده واقعاً کارش را مسخره کرده‌اید.",
          turns: [
            {
              partnerEn:
                "Wait—when you said 'it's practically War and Peace,' did you think I wasted everyone's time with the research appendix?",
              hintFa:
                "فوراً بدون گفتن «Can't you take a joke?» مسئولیت لحن را بپذیرید و نیت واقعی را روشن کنید.",
              sampleReplyEn:
                "Oh, I'm so glad you asked—that came out way drier than I meant. I was joking about how thorough you were, not criticizing the appendix at all.",
            },
            {
              partnerEn:
                "Okay, good to know. I stayed up late pulling those customer quotes, so I was a little sensitive about it.",
              hintFa:
                "زحمت او را مشخصاً به رسمیت بشناسید و ارزش واقعی کارش را بیان کنید.",
              sampleReplyEn:
                "Completely fair, and I'm sorry my joke landed badly. Those customer quotes actually answered the exact objection sales raised last week.",
            },
            {
              partnerEn:
                "Thanks for saying that—I appreciate you clearing it up right away.",
              hintFa:
                "با احترام و حس همکاری مکالمه را ببندید.",
              sampleReplyEn:
                "Of course. Next time I'll save the bad literary jokes for after we ship.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک کلیپ ۲ تا ۳ دقیقه‌ای از یک گفت‌وگوی طنزآمیز آمریکایی (مثلاً مصاحبهٔ late-night یا طنز موقعیتی) انتخاب کنید و در یک تحلیل صوتی ۳ دقیقه‌ای به انگلیسی توضیح دهید: طنز از چه نوعی است (irony، deadpan، self-deprecation، wordplay)، چه پیش‌فرض فرهنگی می‌خواهد، و اگر در یک جلسهٔ کاری گفته می‌شد کجا از مرز احترام عبور می‌کرد.",
      targetMinutes: 12,
      checklistFa: [
        "تفاوت irony، sarcasm و self-deprecating humor را با مثال دقیق توضیح دادم.",
        "نشانه‌های آوایی یا غیرکلامی که طنز را از جدیت جدا می‌کردند شناسایی کردم.",
        "یک جملهٔ ترمیمی طبیعی برای زمانی که شوخی بد برداشت می‌شود اجرا کردم.",
        "مفهوم punching up vs. punching down و حساسیت بافتی را در تحلیل آوردم.",
      ],
    },
    notebookTemplate: {
      situation:
        "مهمانی شام در شیکاگو که باران برنامهٔ حیاط را به هم زده و میزبان و مهمانان با کنایه و طنز فضا را مدیریت می‌کنند.",
      relationship: "دوستان قدیمی به همراه یک مهمان تازه‌وارد.",
      goal: "درک طنز بافت‌محور، مشارکت مناسب بدون عبور از مرز صمیمیت و ترمیم سوءتفاهم احتمالی.",
      naturalPhrase:
        "Nothing says 'intimate summer soirée' quite like... / That came out way drier than I meant.",
      tone: "شوخ، خودآگاه، موقعیت‌محور (نه شخص‌محور).",
      nonverbal: "لبخند کوتاه، مکث پیش از واژهٔ متضاد، تغییر لحن هنگام بازگشت به جدیت.",
      impliedMeaning:
        "در deadpan ظاهر جمله کاملاً جدی است؛ نشانهٔ طنز در تضاد واژگان و شناخت بافت مشترک است.",
      culturalDifference:
        "شوخی گزنده با ویژگی‌های شخصی آشنایان جدید در آمریکا پرریسک‌تر است؛ در مقابل طنز خودانتقادی سبک و شوخی با موقعیت ابزار رایج یخ‌شکنی است.",
      exceptionsAndDiversity:
        "سبک طنز در نیویورک، غرب میانه، جنوب آمریکا و نسل‌های مختلف تفاوت زیادی دارد؛ در ایمیل و پیامک، سارکاسم به‌شدت مستعد سوءتفاهم است.",
    },
  },

  {
    id: "c2-03",
    level: "C2",
    lessonNumber: 3,
    globalNumber: 75,
    subGroupFa: "تنوع اجتماعی، جغرافیایی و بین‌نسلی",
    titleFa: "تنوع فرهنگی و اجتماعی در آمریکا",
    titleEn: "Generational, Urban & Rural Diversity",
    culturalThemes: ["regional-culture", "society-identity", "social-relations"],
    situation: {
      settingFa:
        "یک پروژهٔ پژوهشی-اجتماعی مشترک در ایالت اوهایو که در آن یک طراح شهری از سانفرانسیسکو، یک مدیر مدرسه از شهرکی روستایی و یک دانشجوی نسل Z دربارهٔ راه‌اندازی مرکز خدمات محلی گفت‌وگو می‌کنند.",
      relationshipFa:
        "همکاران پروژه‌ای با پیشینه‌های جغرافیایی، نسلی و سبک‌های ارتباطی متفاوت",
      goalFa:
        "پرهیز از کلیشه‌سازی دربارهٔ شهر، روستا و نسل‌ها؛ استفاده از پرسشگری کنجکاوانه به جای پیش‌داوری و ایجاد هم‌فهمی میان سبک‌های متفاوت.",
      summaryFa:
        "یکی از بزرگ‌ترین خطاهای زبان‌آموزان پیشرفته این است که «فرهنگ آمریکا» را معادل سبک زندگی سواحل بزرگ (نیویورک یا کالیفرنیا) یا فیلم‌های هالیوودی فرض می‌کنند. در واقعیت، تفاوت میان شهرهای بزرگ و شهرک‌های کوچک، نسل‌های Baby Boomer تا Gen Z و جوامع مهاجر و بومی، شیوهٔ اعتمادسازی، سرعت مکالمه و واژگان مطلوب را به‌کلی تغییر می‌دهد.",
      dialogue: [
        {
          speaker: "Chloe",
          roleFa: "طراح شهری (از سانفرانسیسکو)",
          textEn:
            "Before I pitch any digital portal ideas, I'd really like to hear how folks here actually prefer to get town updates—I don't want to assume what works in San Francisco fits here.",
          translationFa:
            "پیش از آنکه ایده‌ای دربارهٔ پورتال دیجیتال مطرح کنم، واقعاً دوست دارم بشنوم مردم اینجا واقعاً ترجیح می‌دهند خبرهای شهر را چطور بگیرند—نمی‌خواهم فرض کنم چیزی که در سانفرانسیسکو جواب می‌دهد اینجا هم مناسب است.",
          toneNoteFa:
            "تواضع فرهنگی (cultural humility): به جای نسخه‌پیچی از بالا، با «I don't want to assume...» فضا را برای تجربهٔ محلی باز می‌کند.",
        },
        {
          speaker: "Dale",
          roleFa: "مدیر مدرسهٔ محلی (نسل Boomer، شهرک کوچک)",
          textEn:
            "I appreciate you asking, Chloe. Around here, trust still travels face-to-face—at the diner, after Friday night football, or on the church bulletin board. An app's fine, as long as it doesn't replace a real person answering the phone.",
          translationFa:
            "ممنون که پرسیدی، کلویی. اینجا هنوز اعتماد رو در رو شکل می‌گیرد—در رستوران محلی، بعد از مسابقهٔ فوتبال شب جمعه، یا روی تابلوی اعلانات کلیسا. اپلیکیشن خوب است، به شرطی که جای یک آدم واقعی پشت تلفن را نگیرد.",
          toneNoteFa:
            "بیان آرام و غیرتدافعیِ ارزش‌های جامعهٔ محلی: فناوری را رد نمی‌کند، بلکه اولویت رابطهٔ انسانی را شفاف می‌سازد.",
        },
        {
          speaker: "Maya",
          roleFa: "دانشجوی بومی (نسل Z)",
          textEn:
            "And honestly, even for my generation here, it's a mix. My friends definitely check Instagram or texts first, but when it comes to something high-stakes like healthcare or job training, we still ask our aunts or Mr. Dale who they trust.",
          translationFa:
            "و راستش حتی برای نسل من اینجا ترکیبی از هر دو است. دوستانم قطعاً اول اینستاگرام یا پیامک را چک می‌کنند، اما وقتی پای موضوع مهمی مثل درمان یا آموزش شغلی وسط باشد، هنوز از عمه‌ها و خاله‌ها یا آقای دیل می‌پرسیم به چه کسی اعتماد دارند.",
          toneNoteFa:
            "شکستن کلیشهٔ نسلی: نشان می‌دهد نسل Z در شهر کوچک صرفاً دیجیتال‌محور نیست و شبکه‌های اعتماد خانوادگی همچنان محوریت دارند.",
        },
        {
          speaker: "Chloe",
          roleFa: "طراح شهری",
          textEn:
            "That's such an important nuance. So instead of framing this as 'modernizing' the town—which honestly sounds a little condescending—we're designing a hybrid setup that backs up the relationships already here.",
          translationFa:
            "چه ظرافت مهمی است. پس به جای اینکه این طرح را «مدرن‌سازی» شهر بنامیم—که راستش کمی از بالا به پایین به نظر می‌رسد—یک سیستم ترکیبی طراحی می‌کنیم که پشتیبان روابطی باشد که همین حالا اینجا وجود دارد.",
          toneNoteFa:
            "خوداصلاحی واژگانی: تشخیص می‌دهد واژهٔ «modernizing» ممکن است برای ساکنان روستایی بار تحقیرآمیز داشته باشد.",
        },
        {
          speaker: "Dale",
          roleFa: "مدیر مدرسهٔ محلی",
          textEn:
            "Now that's a pitch folks in this county will actually listen to.",
          translationFa:
            "این یکی پیشنهادی است که مردم این شهرستان واقعاً به آن گوش خواهند داد.",
          toneNoteFa:
            "تأیید گرم و محلی با لحنی که نشان می‌دهد اعتماد اولیه ساخته شده است.",
        },
      ],
      observationQuestionFa:
        "چرا کلویی از به‌کار بردن واژهٔ «modernizing» عقب‌نشینی کرد و چه تفاوتی میان گفت‌وگو بر پایهٔ «پرسیدن» و گفت‌وگو بر پایهٔ «فرض کردن» در این صحنه دیده می‌شود؟",
    },
    functionalPhrases: [
      {
        phraseEn: "I don't want to assume—how does that usually play out here?",
        meaningFa: "نمی‌خواهم پیش‌فرض بگذارم—این موضوع اینجا معمولاً چطور پیش می‌رود؟",
        toneFa: "کنجکاو، محترمانه، باز",
        impliedMeaningFa:
          "نشان‌دهندهٔ بلوغ بین‌فرهنگی و احترام به دانش بومی؛ گارد دفاعی طرف مقابل را پایین می‌آورد.",
        exampleEn:
          "I don't want to assume—how does parental involvement usually play out in this district?",
      },
      {
        phraseEn: "It's less about [stereotype] and more about [lived reality].",
        meaningFa: "مسئله کمتر مربوط به [کلیشه] است و بیشتر به [واقعیت زیسته] برمی‌گردد.",
        toneFa: "تحلیلی، دقیق، ضدکلیشه",
        impliedMeaningFa:
          "کمک می‌کند یک تصویر ساده‌انگارانهٔ منطقه‌ای یا نسلی را محترمانه تصحیح کنید.",
        exampleEn:
          "It's less about resisting technology and more about wanting a human point of contact when things go wrong.",
      },
      {
        phraseEn: "That framing might come across as a little condescending.",
        meaningFa: "این نوع صورت‌بندی ممکن است کمی از بالا به پایین به نظر برسد.",
        toneFa: "خودآگاه، دیپلماتیک، دقیق",
        impliedMeaningFa:
          "هشدار محترمانه دربارهٔ بار ارزشی واژه‌ها هنگام ارتباط میان گروه‌های شهری/روستایی یا نسلی.",
        exampleEn:
          "Calling it 'bringing them up to speed' might come across as a little condescending to long-time staff.",
      },
      {
        phraseEn: "Where I'm coming from / From your vantage point...",
        meaningFa: "از زاویهٔ تجربهٔ من / از دیدگاه و جایگاه شما...",
        toneFa: "همدلانه، چندصدایی",
        impliedMeaningFa:
          "تأکید می‌کند هر دیدگاه محصول تجربهٔ زیسته است، نه برتری ذاتی یک گروه بر گروه دیگر.",
        exampleEn:
          "From your vantage point, what's the biggest thing outsiders tend to miss about this neighborhood?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "ایالات متحده مجموعه‌ای از خرده‌فرهنگ‌های منطقه‌ای، طبقاتی، قومی، مذهبی و نسلی است. در سطح C2، مهارت اصلی حفظ کردن لیست کلیشه‌ها نیست، بلکه «پرسیدن به جای فرض کردن» (asking rather than assuming) و حساسیت به بار معنایی واژه‌هایی است که ممکن است بوی قضاوت یا برتری‌جویی شهری/نسلی بدهند.",
      expectationsFa:
        "در شهرهای بزرگ ساحلی ممکن است سرعت گفت‌وگو تندتر و تمرکز بر کارایی بیشتر باشد، در حالی که در بسیاری از شهرهای کوچک، جنوب و غرب میانه، گپ کوتاه اولیه (warm-up small talk) و پیوندهای محلی پیش‌شرط اعتماد است. در تعامل بین‌نسلی نیز نباید فرض کرد همهٔ سالمندان ضدتکنولوژی یا همهٔ جوانان بی‌توجه به آداب رسمی‌اند.",
      nonverbalFa:
        "شتاب‌زدگی، قطع کردن جملهٔ طرف مقابل برای «خلاصه‌گویی» یا نگاه کردن مداوم به گوشی در جوامعی که بر رابطهٔ حضوری تکیه دارند، بسیار سریع‌تر به عنوان بی‌احترامی برداشت می‌شود. در مقابل، هم‌گام کردن ریتم گفتار و گوش دادن فعال نشانهٔ احترام است.",
      persianContrastFa:
        "در ایران نیز تفاوت‌های فرهنگی میان کلان‌شهرها، شهرستان‌ها و نسل‌ها کاملاً ملموس است، اما گاهی هنگام ورود به آمریکا فرد ناخودآگاه آمریکا را یکدست و شبیه کالیفرنیا یا سریال‌های نیویورکی تصور می‌کند. همچنین در فارسی استفاده از «شما/تو» و القاب سنی به صورت دستوری احترام نسلی را نشان می‌دهد، در حالی که در انگلیسی آمریکایی این احترام بیشتر از طریق لحن، صبر در گوش دادن و پرهیز از واژگان تحقیرآمیز منتقل می‌شود (مثلاً «Mr. Dale» در جنوب یا شهرهای کوچک همچنان بسیار رایج است، حتی اگر در یک استارتاپ سیلیکون‌ولی غیرعادی باشد).",
      exceptionsFa:
        "درون یک شهر کوچک یا یک محلهٔ کلان‌شهری هم تنوع شگفت‌انگیزی وجود دارد: مهاجران نسل اول و دوم، خانواده‌های کارگری، دانشگاهیان، و جوامع بومی ممکن است در فاصلهٔ چند خیابان هنجارهای کاملاً متفاوتی داشته باشند. نشانه‌های فرد مقابل را در همان مکالمه دنبال کنید.",
      quiz: [
        {
          id: "c2-03-q1",
          promptEn:
            "You're presenting a new community health workshop in a small Midwestern town. Which opening builds the strongest credibility?",
          promptFa:
            "قرار است کارگاه سلامت محلی جدیدی را در یک شهرک کوچک غرب میانه معرفی کنید. کدام شروع بیشترین اعتماد و اعتبار را می‌سازد؟",
          options: [
            {
              textEn:
                "We've brought this cutting-edge big-city model here to help modernize how the community thinks about wellness.",
              isBest: false,
              feedbackFa:
                "واژه‌های «big-city model» و «modernize» لحن قیم‌مآبانه و از بالا به پایین ایجاد می‌کند و ممکن است باعث مقاومت فوری مخاطبان شود.",
            },
            {
              textEn:
                "Before we dive into the slides, I'd love to hear what's already working well here and where folks feel the biggest gaps are.",
              isBest: true,
              feedbackFa:
                "عالی است! با احترام به ظرفیت‌های موجود شروع می‌کند و مخاطب را شریک گفت‌وگو می‌بیند نه دریافت‌کنندهٔ منفعل نسخهٔ بیرونی.",
            },
            {
              textEn:
                "I know people in smaller towns usually don't like apps, so we kept everything super simple on paper.",
              isBest: false,
              feedbackFa:
                "بر پایهٔ پیش‌فرض و کلیشه‌سازی است؛ هم ممکن است نادرست باشد و هم به مخاطب حس دست‌کم گرفته شدن بدهد.",
            },
          ],
        },
        {
          id: "c2-03-q2",
          promptEn:
            "An older colleague in Georgia introduces himself as 'Dr. Miller' in an email, while a younger colleague signs off as 'Sam.' How should you address them in a group reply?",
          promptFa:
            "یک همکار ارشد در جورجیا خودش را در ایمیل «Dr. Miller» معرفی می‌کند و یک همکار جوان‌تر با «Sam» امضا می‌گذارد. در پاسخ گروهی چگونه باید خطابشان کنید؟",
          options: [
            {
              textEn:
                "Address both by first name ('Hi Robert and Sam') because America is always informal.",
              isBest: false,
              feedbackFa:
                "تعمیم نادرست! آمریکا همیشه غیررسمی نیست؛ به‌ویژه وقتی کسی خودش را با عنوان رسمی معرفی کرده، عبور خودسرانه به نام کوچک بی‌توجهی به نشانهٔ طرف مقابل است.",
            },
            {
              textEn:
                "Match each person's cue ('Hi Dr. Miller and Sam') until Dr. Miller explicitly invites you to use his first name.",
              isBest: true,
              feedbackFa:
                "کاملاً حرفه‌ای و دقیق! پیروی از نشانهٔ خودِ هر فرد (mirroring) بهترین اصل کاربردشناختی در محیط‌های متنوع است.",
            },
            {
              textEn:
                "Call Sam 'Mr. Patel' as well so no one feels unequal.",
              isBest: false,
              feedbackFa:
                "وقتی Sam خودش را با نام کوچک معرفی کرده، رسمی کردن اجباری او در یک ایمیل گروهی ممکن است مصنوعی و سرد به نظر برسد.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "هم‌تنظیمی سرعت گفتار (speech-rate accommodation) و لحن بازِ پرسشگری بدون آهنگ خطابی یا قضاوت‌گر.",
      reductions: [
        {
          writtenEn: "I don't want to assume...",
          spokenLikeEn: "I don' wanna ə-SOOM...",
          tipFa:
            "آرامش در بیان و تکیهٔ ملایم روی «assume» لحن را فروتن و غیررسمی-محترمانه نگه می‌دارد، نه نمایشی و خشک.",
        },
        {
          writtenEn: "Around here...",
          spokenLikeEn: "ə-ROUND here...",
          tipFa:
            "این عبارت در انگلیسی آمریکایی (به‌ویژه در گفتگوهای محلی) معمولاً با لحن گرم و کمی مکث پس از «here» برای معرفی یک هنجار بومی به کار می‌رود.",
        },
        {
          writtenEn: "From your vantage point...",
          spokenLikeEn: "From yer VAN-tij point...",
          tipFa:
            "تلفظ طبیعی «your» به شکل ضعیف /jər/ باعث می‌شود عبارت کتابی به نظر نرسد و در گفت‌وگوی زنده طبیعی بنشیند.",
        },
      ],
      drillSentences: [
        "I don't want to assume—how do folks in this neighborhood usually hear about local events?",
        "It's less about resisting change and more about protecting the trust people already have.",
        "From your vantage point, what do outsiders most often misunderstand about working here?",
      ],
    },
    roleplay: {
      instructionFa:
        "در دو موقعیت با پس‌زمینه‌های نسلی و منطقه‌ای متفاوت، به جای تکیه بر کلیشه، با پرسشگری هوشمندانه هم‌فهمی بسازید.",
      roles: [
        {
          id: "c2-03-r1",
          labelFa: "نقش ۱: همکاری با یک مدیر محلی محافظه‌کارتر در شهرکی کوچک",
          toneFa: "صبور، هم‌ریتم، محترمانه و مبتنی بر پرسشگری",
          scenarioPromptFa:
            "برای راه‌اندازی یک برنامهٔ آموزش آنلاین با کتابدار ارشد یک شهر کوچک در ویرجینیا گفت‌وگو می‌کنید که نگران است پروژه بیش‌ازحد شتاب‌زده و غیربومی باشد.",
          turns: [
            {
              partnerEn:
                "We've had plenty of consultants fly in from D.C. with big slide decks and disappear six months later. How is this any different?",
              hintFa:
                "تردید او را منصفانه به رسمیت بشناسید، دفاعی نشوید و از اولویت‌های خود او بپرسید.",
              sampleReplyEn:
                "Honestly, that's a completely fair concern—and I'd be skeptical too. I don't want to drop a pre-packaged plan on your desk; I'm here to see what's actually useful to your patrons long term.",
            },
            {
              partnerEn:
                "Well, half our regulars don't have reliable broadband at home, so an all-video course isn't going to cut it.",
              hintFa:
                "این نکتهٔ بومی را ارزشمند بدانید و بپرسید چه قالب ترکیبی با واقعیت آنجا می‌خواند.",
              sampleReplyEn:
                "That's huge to know up front—thank you. Would it work better if we paired downloadable print guides with drop-in sessions right here at the library?",
            },
            {
              partnerEn:
                "Now you're talking. If people can walk in and ask a real person for help, they'll show up.",
              hintFa:
                "حس شراکت واقعی را تثبیت کنید.",
              sampleReplyEn:
                "Then let's build the whole rollout around that, and check in with you before we finalize anything.",
            },
          ],
        },
        {
          id: "c2-03-r2",
          labelFa: "نقش ۲: میانجی‌گری میان دو همکار از دو نسل متفاوت در محیط کار",
          toneFa: "بی‌طرف، ضدکلیشه، تمرکز بر هنجار کاری شفاف",
          scenarioPromptFa:
            "یک همکار باتجربه‌تر فکر می‌کند پیام‌های کوتاه همکار نسل Z در Slack بی‌ادبانه است، و همکار جوان‌تر فکر می‌کند تماس‌های تلفنی بی‌مقدمهٔ او مزاحمت است.",
          turns: [
            {
              partnerEn:
                "Maybe I'm old-fashioned, but sending me just 'k' on Slack feels pretty dismissive when I spent an hour on that memo.",
              hintFa:
                "بدون برچسب زدن به هیچ نسلی، نشان دهید که برداشت‌ها به تفاوت «کدهای پیام‌رسانی» برمی‌گردد.",
              sampleReplyEn:
                "I totally get why that felt abrupt. It's less about disrespect and more about how differently people read short messages on chat—some folks treat Slack like quick texting, while others read it more like email.",
            },
            {
              partnerEn:
                "Fair point—and I guess when I call out of the blue to clarify things, that might stress younger teammates out too.",
              hintFa:
                "این خودآگاهی را تحسین کنید و پیشنهاد یک توافق تیمی ساده بدهید.",
              sampleReplyEn:
                "You nailed it—a quick 'got five minutes for a call?' message goes a long way, just like a quick 'got it, thanks for putting this together!' helps on Slack.",
            },
            {
              partnerEn:
                "Honestly, agreeing on those two norms would save us half our friction.",
              hintFa:
                "گفت‌وگو را سازنده و عملی جمع‌بندی کنید.",
              sampleReplyEn:
                "Let's bring it up lightly at Friday's standup as a team communication norm—no blame, just clarity.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک تحلیل صوتی ۳ تا ۴ دقیقه‌ای ضبط کنید و در آن توضیح دهید اگر بخواهید یک ایدهٔ مشترک را هم‌زمان به سه مخاطب مختلف در آمریکا (یک استارتاپ در نیویورک، یک شورای محلی در شهرکی در غرب میانه، و یک انجمن دانشجویی در کالیفرنیا) ارائه دهید، چه تفاوت‌هایی در شروع گفت‌وگو، سرعت، واژگان و شیوهٔ اعتمادسازی ایجاد می‌کنید—بدون آنکه به کلیشه سقوط کنید.",
      targetMinutes: 12,
      checklistFa: [
        "به‌جای تعمیم قطعی، از زبان احتمالی و مشروط (tends to, often, depending on) استفاده کردم.",
        "حداقل دو عبارت پرسشگرانه برای کشف هنجار محلی به جای پیش‌فرض گذاشتن به کار بردم.",
        "خطر واژگان از بالا به پایین (مثل modernizing یا fixing) را در مثال‌ها توضیح دادم.",
        "تنوع درونی هر منطقه و نسل را به رسمیت شناختم.",
      ],
    },
    notebookTemplate: {
      situation:
        "جلسهٔ طراحی خدمات محلی در اوهایو با حضور طراح شهری از سانفرانسیسکو، مدیر مدرسهٔ محلی و دانشجوی نسل Z.",
      relationship: "همکاران پروژه‌ای با پیشینه‌های منطقه‌ای و نسلی گوناگون.",
      goal: "ساختن اعتماد مشترک از طریق پرسشگری به جای پیش‌داوری و پرهیز از کلیشه‌سازی.",
      naturalPhrase:
        "I don't want to assume—how does that usually play out here? / From your vantage point...",
      tone: "متواضع، کنجکاو، هم‌ریتم و غیرقضاوت‌گر.",
      nonverbal: "گوش دادن بدون عجله، پرهیز از قطع کلام و تنظیم سرعت بیان با مخاطب.",
      impliedMeaning:
        "انتخاب واژگانی مثل «modernizing» ممکن است ناخواسته پیام برتری‌جویی شهری یا نسلی مخابره کند.",
      culturalDifference:
        "در آمریکا احترام نسلی و منطقه‌ای بیش از آنکه در ضمایر دستوری (مثل شما/تو) باشد، در پیروی از نشانه‌های طرف مقابل، سرعت تعامل و ارزش‌گذاری برای شبکه‌های اعتماد محلی دیده می‌شود.",
      exceptionsAndDiversity:
        "هیچ شهر، روستا یا نسلی یکدست نیست؛ همواره باید از نشانه‌های خودِ افراد در همان موقعیت تبعیت کرد.",
    },
  },

  {
    id: "c2-04",
    level: "C2",
    lessonNumber: 4,
    globalNumber: 76,
    subGroupFa: "ارتباطات حرفه‌ای، بحران و قدرت",
    titleFa: "کدهای فرهنگی محیط حرفه‌ای",
    titleEn: "Executive & Crisis Communication Codes",
    culturalThemes: ["work-culture", "politeness", "time-planning"],
    situation: {
      settingFa:
        "یک تماس اضطراری مدیریتی با مشتری کلیدی (Enterprise Client) پس از بروز اختلال چهارساعته در سرویس پرداخت، و سپس جلسهٔ کوتاه ارزیابی داخلی با مدیرعامل.",
      relationshipFa:
        "معاون عملیات مشتری در تعامل با مدیر ارشد شرکت مشتری و سپس مدیرعامل خود",
      goalFa:
        "مدیریت بحران با زبان مسئولیت‌پذیر اما حقوقی-سنجیده، آرام کردن ذی‌نفع خشمگین بدون وعدهٔ غیرقابل اجرا و تطبیق سبک با مدیران مختلف.",
      summaryFa:
        "در سطوح ارشد محیط کار آمریکا، مدیریت بحران و مذاکرهٔ حساس کدهای بسیار مشخصی دارد: «مالکیت سریع» (ownership) بدون بهانه‌تراشی، تفکیک شفاف میان «همدلی/مسئولیت عملیاتی» و «پذیرش بی‌محابای تقصیر حقوقی»، ارائهٔ گام‌های زمان‌دار و درک تفاوت سبک مدیران (داده-محور و صریح در برابر اجماع-محور و رابطه‌مدار).",
      dialogue: [
        {
          speaker: "Elena",
          roleFa: "معاون عملیات مشتری",
          textEn:
            "David, first, thank you for jumping on immediately. We know the four-hour checkout disruption hit you during peak volume, and we take full ownership of getting this resolved and preventing a repeat.",
          translationFa:
            "دیوید، اول از همه ممنون که فوری به تماس پیوستید. می‌دانیم اختلال چهارساعتهٔ درگاه پرداخت دقیقاً در اوج ترافیک به شما آسیب زد، و ما مسئولیت کامل حل موضوع و جلوگیری از تکرار آن را بر عهده می‌گیریم.",
          toneNoteFa:
            "شروع بدون بهانه: اثر واقعی بر مشتری را نام می‌برد و با «take full ownership» اعتماد اولیه را حفظ می‌کند، بدون آنکه وارد توجیه فنی طولانی شود.",
        },
        {
          speaker: "David",
          roleFa: "مدیر ارشد عملیات مشتری",
          textEn:
            "Frankly, Elena, ownership doesn't recover lost orders. My CFO is asking whether we need to activate our backup vendor by Monday.",
          translationFa:
            "صادقانه بگویم النا، مسئولیت‌پذیری سفارش‌های ازدست‌رفته را برنمی‌گرداند. مدیر مالی ما می‌پرسد آیا باید تا دوشنبه تأمین‌کنندهٔ پشتیبان را فعال کنیم یا نه.",
          toneNoteFa:
            "فشار اجرایی مستقیم: آوردن نام CFO و گزینهٔ «backup vendor» یعنی این تماس لحظهٔ تصمیم بقا یا قطع همکاری است.",
        },
        {
          speaker: "Elena",
          roleFa: "معاون عملیات مشتری",
          textEn:
            "That's a completely reasonable question for your CFO to ask. Here's where we stand: service is 100% restored, we've isolated the root cause to a regional gateway patch, and our VP of Engineering is ready to walk your team through the full post-mortem at 3 p.m. today—plus we're proactively applying the SLA credit without you having to file a claim.",
          translationFa:
            "پرسش کاملاً منطقی‌ای از سوی مدیر مالی شماست. وضعیت فعلی این است: سرویس ۱۰۰ درصد بازیابی شده، ریشهٔ مشکل را در یک به‌روزرسانی درگاه منطقه‌ای مهار کرده‌ایم، معاون مهندسی ما آماده است ساعت ۳ امروز گزارش کامل پساحادثه را با تیم شما مرور کند—و علاوه بر آن، اعتبار جبرانی SLA را پیش‌دستانه اعمال می‌کنیم بدون اینکه نیاز به ثبت درخواست داشته باشید.",
          toneNoteFa:
            "الگوی طلایی بحران در سطح اجرایی: تأیید مشروعیت نگرانی + وضعیت عینی + اقدام شفاف زمان‌دار + جبران پیش‌دستانه.",
        },
        {
          speaker: "David",
          roleFa: "مدیر ارشد عملیات مشتری",
          textEn:
            "I appreciate you not making us chase the credit. Get the preliminary RCA in my inbox by two so I can brief our CFO before the three o'clock call.",
          translationFa:
            "قدردان این هستم که مجبورمان نمی‌کنید دنبال اعتبار جبرانی بدویم. گزارش اولیهٔ ریشه‌یابی را تا ساعت دو ایمیل کنید تا پیش از تماس ساعت سه مدیر مالی را در جریان بگذارم.",
          toneNoteFa:
            "کاهش تنش ملموس: مشتری از تهدید به خروج به هماهنگی برای گام بعدی منتقل می‌شود.",
        },
        {
          speaker: "Elena",
          roleFa: "معاون عملیات مشتری",
          textEn:
            "You'll have it by 1:45, David. And if anything shifts before then, you'll hear it from me first—not from a status page.",
          translationFa:
            "تا ۱:۴۵ در ایمیلتان خواهد بود، دیوید. و اگر پیش از آن تغییری پیش بیاید، اول از خودم خواهید شنید—نه از صفحهٔ وضعیت سیستم.",
          toneNoteFa:
            "تحویل زودتر از موعد (under-promise, over-deliver) و تعهد به ارتباط شفاف انسانی برای بازسازی اعتماد.",
        },
      ],
      observationQuestionFa:
        "در پاسخ سوم النا، چرا با وجود فشار شدید دیوید، هیچ بهانه‌ای نیاورد و چگونه چهار عنصر «تأیید نگرانی، وضعیت فعلی، زمان‌بندی دقیق و جبران پیش‌دستانه» مسیر مکالمه را عوض کرد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Here's what we know, here's what we're still verifying, and here's what happens next.",
        meaningFa: "این چیزی است که می‌دانیم، این بخشی است که هنوز در حال بررسی است، و این گام بعدی است.",
        toneFa: "اجرایی، شفاف، اعتمادساز در بحران",
        impliedMeaningFa:
          "از حدس‌وگمان پرهیز می‌کند و هم‌زمان حس کنترل و شفافیت کامل منتقل می‌کند.",
        exampleEn:
          "Before we speculate, here's what we know, what we're still verifying, and when you'll get our next update.",
      },
      {
        phraseEn: "We're proactively [taking action] rather than waiting for you to ask.",
        meaningFa: "پیش‌دستانه [این اقدام] را انجام می‌دهیم به جای اینکه منتظر درخواست شما بمانیم.",
        toneFa: "مشتری‌مدار، حرفه‌ای، ترمیمی",
        impliedMeaningFa:
          "در فرهنگ تجاری آمریکا، ابتکار پیش‌دستانه (proactivity) یکی از قوی‌ترین نشانه‌های اعتمادپذیری پس از خطاست.",
        exampleEn:
          "We're proactively extending your renewal window by thirty days while we complete the audit.",
      },
      {
        phraseEn: "Let me give you the bottom line up front (BLUF).",
        meaningFa: "اجازه بدهید جمع‌بندی اصلی را همین ابتدا بگویم.",
        toneFa: "فشرده، متناسب با مدیران ارشد کم‌وقت",
        impliedMeaningFa:
          "نشان می‌دهد سبک ارتباطی خود را با مدیران نتیجه‌گرا (executive-ready) تنظیم کرده‌اید و حاشیه نمی‌روید.",
        exampleEn:
          "Bottom line up front: the outage is contained, no customer data was exposed, and we need two sign-offs to deploy the permanent fix.",
      },
      {
        phraseEn: "I don't want to overcommit on a timeline we haven't stress-tested.",
        meaningFa: "نمی‌خواهم روی زمان‌بندی‌ای که هنوز زیر فشار نسنجیده‌ایم وعدهٔ قطعی بدهم.",
        toneFa: "صادق، بالغ، مقاوم در برابر فشار لحظه‌ای",
        impliedMeaningFa:
          "مرز حرفه‌ای در برابر فشار مشتری یا مدیر؛ جلوگیری از وعدهٔ عجولانه‌ای که چند ساعت بعد اعتماد را نابود می‌کند.",
        exampleEn:
          "I'd love to promise Friday, but I don't want to overcommit on a timeline engineering hasn't stress-tested yet.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در مدیریت بحران و ارتباطات سطح بالای آمریکا، اصل محوری «BLUF» (نتیجه در ابتدا)، «ownership without defensiveness» (مسئولیت‌پذیری بدون حالت تدافعی) و «no surprises» (هیچ غافلگیری ناخوشایندی برای مدیر یا مشتری) است. در عین حال در بحران‌های حقوقی یا پزشکی، از عبارات سنجیده استفاده می‌شود تا بدون انکار آسیب، ادعای بی‌مدرک یا پذیرش تقصیر قانونی پیش از بررسی رخ ندهد.",
      expectationsFa:
        "مدیران ارشد در آمریکا سبک‌های متفاوتی دارند: برخی (به‌ویژه در امور مالی و فناوری) پاسخ‌های ۳۰ ثانیه‌ایِ داده‌محور می‌خواهند و مقدمه‌چینی طولانی را نشانهٔ سردرگمی می‌دانند؛ برخی دیگر در حوزه‌های آموزشی، غیرانتفاعی یا مشاوره‌ای، پیش از تصمیم‌گیری به هم‌سویی تیمی و بیان زمینه اهمیت بیشتری می‌دهند. تشخیص سبک مدیر بخشی از سواد سازمانی C2 است.",
      nonverbalFa:
        "در بحران، صدای آرام و کمی بم‌تر، مکث کوتاه پیش از پاسخ به لحن عصبانی و پرهیز از گفتار شتاب‌زده، پیام «اوضاع تحت کنترل است» را مخابره می‌کند. دفاعی‌شدن، بالا بردن صدا یا قطع کردن مشتری خشمگین بحران را تشدید می‌کند.",
      persianContrastFa:
        "در فرهنگ سازمانی برخی محیط‌های فارسی‌زبان، گاهی شرح مفصل موانع و «مقصر نبودن ما» پیش از ارائهٔ راه‌حل رایج است، اما در فرهنگ اجرایی آمریکا توضیح دلایل پیش از پذیرش مسئولیت اغلب به عنوان «excuse-making» (بهانه‌تراشی) تلقی می‌شود. قاعدهٔ آمریکایی این است: اول اثر کار و مالکیت، دوم وضعیت و راه‌حل زمان‌دار، و سوم تحلیل ریشه‌ایِ بی‌طرفانه (blameless post-mortem).",
      exceptionsFa:
        "در شرکت‌های تحت نظارت شدید (مثل بانکداری، سلامت یا هوافضا)، متن ارتباط بحران با مشتریان بیرونی اغلب باید با تیم حقوقی (Legal) و روابط عمومی هماهنگ شود؛ بنابراین تفکیک «صداقت عملیاتی» از «حدس‌وگمان غیرمستند» حیاتی است.",
      quiz: [
        {
          id: "c2-04-q1",
          promptEn:
            "Your CEO asks for a two-minute update during a major client escalation. Which opening reflects strong executive presence in a US corporate environment?",
          promptFa:
            "مدیرعامل وسط یک بحران بزرگ مشتری از شما گزارش دو دقیقه‌ای می‌خواهد. کدام شروع نشانهٔ حضور اجرایی (executive presence) قوی‌تر در محیط شرکتی آمریکا است؟",
          options: [
            {
              textEn:
                "So, it actually started Tuesday when the third-party vendor pushed an unannounced update, and our night shift didn't get the alert because...",
              isBest: false,
              feedbackFa:
                "مقدمه‌چینیِ تقصیریابانه (burying the lede)؛ مدیرعامل در ۳۰ ثانیهٔ اول می‌خواهد بداند اثر بحران چیست، آیا مهار شده و چه کمکی لازم است.",
            },
            {
              textEn:
                "Bottom line up front: Meridian's outage is resolved, no data was impacted, we're sending them the RCA at 1:45, and I need your sign-off on a goodwill SLA credit.",
              isBest: true,
              feedbackFa:
                "نمونهٔ کامل سبک BLUF: شفاف، مهارشده، بدون سرزنش و مشخص در درخواست تصمیم.",
            },
            {
              textEn:
                "Everything is totally fine now—David was just a little emotional on the phone, so I calmed him down.",
              isBest: false,
              feedbackFa:
                "برچسب «emotional» به مشتری ارشد غیرحرفه‌ای است و کوچک‌نمایی ریسک («totally fine») می‌تواند بعداً به غافلگیری بد برای مدیرعامل منجر شود.",
            },
          ],
        },
        {
          id: "c2-04-q2",
          promptEn:
            "A furious client demands an impossible deadline for a permanent engineering fix right now on the call. What is the strongest response?",
          promptFa:
            "مشتری عصبانی روی خط تلفن اصرار دارد همین الان قول یک زمان‌بندی غیرممکن برای رفع دائمی خطای مهندسی بدهید. قوی‌ترین پاسخ کدام است؟",
          options: [
            {
              textEn:
                "Sure, we'll definitely have the permanent fix live by tonight—don't worry.",
              isBest: false,
              feedbackFa:
                "بدترین خطا در مدیریت بحران: دادن وعده‌ای که می‌دانید محقق نمی‌شود. وقتی شب شکست بخورد، اعتماد برای همیشه از بین می‌رود.",
            },
            {
              textEn:
                "That's physically impossible; you clearly don't understand how complex our backend architecture is.",
              isBest: false,
              feedbackFa:
                "تحقیرآمیز و تقابلی است و مشتری را مستقیماً به سمت فسخ قرارداد هل می‌دهد.",
            },
            {
              textEn:
                "I hear how urgent this is for Monday's billing run. I don't want to give you an untested promise tonight—what I can commit to is a verified workaround within two hours and a firm permanent-fix ETA by 10 a.m. tomorrow.",
              isBest: true,
              feedbackFa:
                "عالی است! فوریت مشتری را می‌پذیرد، از وعدهٔ بی‌پشتوانه خودداری می‌کند و یک تعهد قابل‌اتکا و زمان‌دار ارائه می‌دهد.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "آهنگ پایین و تثبیت‌کننده (grounded downward cadence) در شرایط پرتنش و مکث ساختاری میان سه بخش پیام بحران.",
      reductions: [
        {
          writtenEn: "Here's where we stand...",
          spokenLikeEn: "Here'z where we STAND...",
          tipFa:
            "مکث نیم‌ثانیه‌ای بعد از «stand» و پایین آوردن زیر و بم صدا، حس تسلط و آرامش را حتی وسط بحران منتقل می‌کند.",
        },
        {
          writtenEn: "Bottom line up front...",
          spokenLikeEn: "BAH-dəm line up FRUNT...",
          tipFa:
            "در انگلیسی آمریکایی «bottom» با flap /d/ ادا می‌شود و عبارت باید روان و بی‌تکلف گفته شود تا اجرایی و طبیعی به نظر برسد.",
        },
        {
          writtenEn: "You'll have it by...",
          spokenLikeEn: "Yool HAV-it by...",
          tipFa:
            "تلفظ قاطع و واضحِ ساعت (مثل 1:45) با آهنگ افتان، حس قطعیت و تعهد قابل اتکا می‌سازد.",
        },
      ],
      drillSentences: [
        "Bottom line up front: the incident is contained, and our full post-mortem goes out at two.",
        "I don't want to overcommit on a date we haven't stress-tested with engineering yet.",
        "We're proactively applying the service credit rather than waiting for your team to open a ticket.",
      ],
    },
    roleplay: {
      instructionFa:
        "در دو نقش، یک بار بحران را مقابل مشتری خشمگین مهار کنید و بار دیگر همان موضوع را در ۳۰ ثانیه برای مدیری بسیار صریح و کم‌وقت گزارش دهید.",
      roles: [
        {
          id: "c2-04-r1",
          labelFa: "نقش ۱: مهار تنش در تماس با مشتری ارشد پس از خطای تحویل",
          toneFa: "آرام، مسئولیت‌پذیر، زمان‌دار و بدون بهانه‌تراشی",
          scenarioPromptFa:
            "گزارش داده‌ای که برای جلسهٔ هیئت‌مدیرهٔ مشتری آماده کرده بودید با ارقام نادرست ارسال شده و معاون مالی مشتری عصبانی است.",
          turns: [
            {
              partnerEn:
                "I was five minutes away from putting your wrong numbers in front of our board. How on earth did this pass QA?",
              hintFa:
                "اول شدت خطر را به رسمیت بشناسید و مسئولیت بگیرید، بدون سرزنش همکاران یا توجیه طولانی.",
              sampleReplyEn:
                "I completely understand why you're upset—catching that five minutes before a board meeting is unacceptable, and we take full ownership of the miss.",
            },
            {
              partnerEn:
                "Great, but my meeting starts in forty-five minutes. What are you actually doing right now?",
              hintFa:
                "وضعیت دقیق، فرد مسئول و زمان تحویل اصلاح‌شده را شفاف و واقع‌بینانه اعلام کنید.",
              sampleReplyEn:
                "Our lead analyst is already reconciling the two affected tables against the raw feed. You'll have a verified deck with the corrected figures highlighted in twenty minutes—and I'll stay on the line to walk you through every changed line.",
            },
            {
              partnerEn:
                "Fine, send it in twenty. And tomorrow I want to know how this never happens again.",
              hintFa:
                "تعهد پیگیری فردا را پیش‌دستانه تثبیت کنید.",
              sampleReplyEn:
                "You'll have it by 9:35 sharp, and I'm already putting a 10 a.m. review on the calendar tomorrow with our updated two-step sign-off process.",
            },
          ],
        },
        {
          id: "c2-04-r2",
          labelFa: "نقش ۲: گزارش سریع (BLUF) به مدیرعامل داده‌محور و کم‌وقت",
          toneFa: "فشرده، بی‌حاشیه، متمرکز بر ریسک و تصمیم",
          scenarioPromptFa:
            "باید در یک تماس دو دقیقه‌ای به مدیرعاملی که از مقدمه‌چینی بیزار است خبر همان خطا را بدهید و یک تصمیم منابع انسانی/فرآیندی بگیرید.",
          turns: [
            {
              partnerEn:
                "I've got three minutes before my flight boards. Give me the headline on the Apex account.",
              hintFa:
                "مستقیم با BLUF شروع کنید: چه شد، آیا مهار شد، وضعیت رابطه با مشتری چیست.",
              sampleReplyEn:
                "Bottom line up front: we shipped an inaccurate table to Apex's CFO before their board meeting, caught it before presentation, delivered verified numbers in twenty minutes, and the account is stabilized—though still sensitive.",
            },
            {
              partnerEn:
                "Good save. What's the structural fix so we don't repeat this across other enterprise accounts?",
              hintFa:
                "یک راه‌حل ساختاری کوتاه و مشخص ارائه دهید، نه سرزنش فردی.",
              sampleReplyEn:
                "We're adding an automated reconciliation check plus a mandatory second-pair sign-off for any board-level deliverable starting tomorrow.",
            },
            {
              partnerEn:
                "Do you need anything from me—a quick founder-to-CFO note?",
              hintFa:
                "دقیق و کاربردی بگویید چه حمایتی بیشترین اثر را دارد.",
              sampleReplyEn:
                "A brief two-line note from you after tomorrow's 10 a.m. post-mortem would go a long way. I'll send you a draft by 11.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک سناریوی بحران حرفه‌ای (مثلاً نشت ایمیل اشتباه، تأخیر در تحویل پروژه یا خطای صورت‌حساب) انتخاب کنید و دو فایل صوتی ۹۰ ثانیه‌ای ضبط کنید: اولی برای مشتری عصبانی با تمرکز بر همدلی و مالکیت، و دومی به سبک BLUF برای مدیر ارشد کم‌وقت.",
      targetMinutes: 12,
      checklistFa: [
        "در نسخهٔ مشتری هیچ بهانه‌تراشی یا سرزنش تیم داخلی وجود نداشت.",
        "در هر دو نسخه تفکیک «آنچه می‌دانیم / آنچه بررسی می‌کنیم / گام زمان‌دار بعدی» رعایت شد.",
        "از دادن وعدهٔ غیرقابل اثبات خودداری کردم و جایگزین قابل‌اتکا دادم.",
        "تفاوت واضح ریتم، طول جمله و سطح جزئیات میان سبک مشتری و سبک مدیرعامل شنیده می‌شود.",
      ],
    },
    notebookTemplate: {
      situation:
        "تماس اضطراری مدیریت بحران با مشتری ارشد پس از اختلال چهارساعتهٔ درگاه پرداخت.",
      relationship: "معاون عملیات مشتری و مدیر ارشد شرکت مشتری (رابطهٔ تجاری حساس).",
      goal: "مهار خشم، پذیرش مالکیت بدون توجیه، ارائهٔ گام‌های زمان‌دار و جلوگیری از فسخ قرارداد.",
      naturalPhrase:
        "We take full ownership of getting this resolved. / Bottom line up front... / We're proactively applying...",
      tone: "آرام، سنجیده، قاطع و پاسخ‌گو.",
      nonverbal: "ریتم ثابت، صدای بم و مطمئن، پرهیز از قطع کردن مشتری خشمگین.",
      impliedMeaning:
        "اشارهٔ مشتری به «backup vendor» یا «my CFO is asking» علامت خطر فوری ریزش حساب (churn risk) است.",
      culturalDifference:
        "در محیط اجرایی آمریکا شرح موانع پیش از پذیرش مسئولیت «excuse-making» دیده می‌شود؛ اول مالکیت و راه‌حل، بعد ریشه‌یابی بدون سرزنش.",
      exceptionsAndDiversity:
        "سبک مدیران از بسیار صریح و داده‌محور تا رابطه‌مدار متفاوت است و در صنایع تنظیم‌شده باید هم‌راستا با تیم حقوقی سخن گفت.",
    },
  },

  {
    id: "c2-05",
    level: "C2",
    lessonNumber: 5,
    globalNumber: 77,
    subGroupFa: "گفتمان عمومی، سیاست و حافظهٔ تاریخی",
    titleFa: "فرهنگ سیاسی و مدنی",
    titleEn: "American Political & Civic Discourse",
    culturalThemes: ["civic-institutions", "media-culture", "society-identity"],
    situation: {
      settingFa:
        "یک نشست محلی در کتابخانهٔ عمومی شهر دنور پیش از انتخابات میاندوره‌ای، که در آن دو شهروند و یک پژوهشگر سیاست عمومی دربارهٔ طرح مالیات محلی برای مدارس و حمل‌ونقل گفت‌وگو می‌کنند.",
      relationshipFa:
        "شهروندان با گرایش‌های متفاوت و یک پژوهشگر سیاست‌گذاری در یک فضای مدنی عمومی",
      goalFa:
        "فهم زبان نهادهای عمومی آمریکا، فدرالیسم، طرح‌های همه‌پرسی ایالتی (ballot measures)، آزادی بیان و تفکیک نقد سیاست از حملهٔ حزبی ساده‌انگارانه.",
      summaryFa:
        "گفتمان سیاسی آمریکا فقط دو حزب و انتخابات ریاست‌جمهوری نیست. بخش بزرگی از زندگی روزمره در سطح «ایالتی و محلی» (فدرالیسم) تعیین می‌شود: هیئت‌مدیرهٔ مدارس، طرح‌های همه‌پرسی (ballot propositions)، مالیات املاک و احکام دادگاه‌ها. در سطح C2 باید بتوانید این زبان نهادی را بدون ساده‌سازی و با دقت حقوقی-مدنی بفهمید و دربارهٔ آن بحث کنید.",
      dialogue: [
        {
          speaker: "Hannah",
          roleFa: "پژوهشگر سیاست عمومی",
          textEn:
            "One thing that often surprises newcomers is how much of daily life here comes down to state and municipal ballots—Proposition 4B isn't coming from Washington; it's a county-level funding measure.",
          translationFa:
            "یکی از چیزهایی که اغلب تازه‌واردان را غافلگیر می‌کند این است که چقدر از زندگی روزمره اینجا به برگه‌های رأی ایالتی و شهری برمی‌گردد—طرح 4B از واشنگتن نمی‌آید؛ یک مصوبهٔ تأمین مالی در سطح شهرستان است.",
          toneNoteFa:
            "زبان آموزشی و بی‌طرف دربارهٔ فدرالیسم آمریکایی: تفکیک روشن سطح فدرال از سطح ایالتی و محلی.",
        },
        {
          speaker: "Carlos",
          roleFa: "صاحب کسب‌وکار محلی",
          textEn:
            "Right, and I'm genuinely torn on it. I support better transit and teacher pay in principle, but the language in the ballot measure doesn't lock down where the revenue goes—that's a blank check concern for small businesses.",
          translationFa:
            "درست است، و من واقعاً درباره‌اش مرددم. در اصل از حمل‌ونقل بهتر و حقوق معلمان حمایت می‌کنم، اما متن طرح همه‌پرسی مشخصاً قفل نمی‌کند که درآمد دقیقاً کجا خرج شود—این برای کسب‌وکارهای کوچک نگرانی «چک سفیدامضا» ایجاد می‌کند.",
          toneNoteFa:
            "نقد سیاست‌محور (policy-focused): به جای شعار حزبی، با «in principle» و «blank check concern» روی جزئیات اجرا و نظارت دست می‌گذارد.",
        },
        {
          speaker: "Amina",
          roleFa: "معلم دبیرستان و عضو انجمن اولیا",
          textEn:
            "I hear that—oversight matters to us too. From the school board side, though, the state cap on property taxes left our district with almost no other mechanism to retain staff without cutting arts and buses.",
          translationFa:
            "حرفتان را می‌شنوم—نظارت برای ما هم مهم است. اما از سمت هیئت‌مدیرهٔ مدارس، سقف ایالتی روی مالیات املاک تقریباً هیچ سازوکار دیگری برای حفظ نیروها بدون حذف هنر و سرویس مدارس باقی نگذاشته است.",
          toneNoteFa:
            "توضیح نهادی بدون تهاجم: نشان می‌دهد چگونه قانون ایالتی و بودجهٔ محلی روی هم اثر می‌گذارند.",
        },
        {
          speaker: "Carlos",
          roleFa: "صاحب کسب‌وکار محلی",
          textEn:
            "See, that's the part the TV ads completely flatten out. They turn a nuanced budget trade-off into 'either you hate kids or you want to bankrupt Main Street.'",
          translationFa:
            "ببینید، دقیقاً همین بخش است که تبلیغات تلویزیونی کاملاً تخت و ساده‌اش می‌کنند. یک بده‌بستان بودجه‌ای ظریف را تبدیل می‌کنند به اینکه «یا از بچه‌ها متنفری یا می‌خواهی کسب‌وکارهای محلی را ورشکست کنی».",
          toneNoteFa:
            "نقد سواد رسانه‌ای به قطبی‌سازی تبلیغات انتخاباتی؛ «Main Street» استعارهٔ فرهنگی کلاسیک برای کسب‌وکارهای کوچک و مردم عادی در برابر «Wall Street» است.",
        },
        {
          speaker: "Hannah",
          roleFa: "پژوهشگر سیاست عمومی",
          textEn:
            "Exactly. And if voters want stricter guardrails, public comment sessions at the city council—not just Election Day—are where that accountability language actually gets shaped.",
          translationFa:
            "دقیقاً. و اگر رأی‌دهندگان قیدهای نظارتی سخت‌گیرانه‌تری می‌خواهند، جلسات نظرخواهی عمومی شورای شهر—نه فقط روز انتخابات—جایی است که متن آن پاسخ‌گویی واقعاً شکل می‌گیرد.",
          toneNoteFa:
            "معرفی مفهوم مشارکت مدنی مستمر در آمریکا (public comment, accountability, guardrails).",
        },
      ],
      observationQuestionFa:
        "چگونه کارلوس و آمینا با وجود اختلاف نظر دربارهٔ مالیات محلی، از افتادن به دام شعارهای دوقطبی («either/or») جلوگیری کردند و چه کلیدواژه‌هایی از نظام مدنی آمریکا در حرفشان دیده می‌شود؟",
    },
    functionalPhrases: [
      {
        phraseEn: "I support [the goal] in principle, but my concern is with the mechanism / guardrails.",
        meaningFa: "در اصل از [هدف] حمایت می‌کنم، اما نگرانی‌ام دربارهٔ سازوکار اجرا و قیدهای نظارتی آن است.",
        toneFa: "مدنی، تحلیلی، غیرحزبی",
        impliedMeaningFa:
          "نشان می‌دهد بحث شما بر سر «چگونگی اجرا» است نه مخالفت با ارزش انسانیِ پشت آن؛ یکی از مؤثرترین ابزارهای گفت‌وگوی سیاسی سالم.",
        exampleEn:
          "I support expanding affordable housing in principle, but I'm concerned about how the zoning waiver is written.",
      },
      {
        phraseEn: "That's a false dichotomy / That flattens out a nuanced trade-off.",
        meaningFa: "این یک دوگانهٔ کاذب است / این بیان یک بده‌بستان ظریف را بیش‌ازحد ساده می‌کند.",
        toneFa: "فکری، رسانه‌آگاه، محترمانه",
        impliedMeaningFa:
          "برای عبور از شعارهای قطبی رسانه‌ای و بازگرداندن بحث به واقعیت پیچیدهٔ سیاست‌گذاری.",
        exampleEn:
          "Framing free speech versus campus safety as an all-or-nothing choice flattens out a very nuanced legal balance.",
      },
      {
        phraseEn: "Where does jurisdiction actually sit—federal, state, or local?",
        meaningFa: "صلاحیت قانونی این موضوع دقیقاً در کدام سطح است—فدرال، ایالتی یا محلی؟",
        toneFa: "نهادشناسانه، دقیق",
        impliedMeaningFa:
          "نشان می‌دهد ساختار فدرال آمریکا را می‌شناسید و هر مشکلی را به‌سادگی به رئیس‌جمهور یا کنگره نسبت نمی‌دهید.",
        exampleEn:
          "Before blaming Congress, it helps to ask where jurisdiction actually sits—most licensing rules are set at the state level.",
      },
      {
        phraseEn: "Checks and balances / Due process / First Amendment protections",
        meaningFa: "تفکیک و نظارت متقابل قوا / دادرسی عادلانه / حمایت‌های متمم اول قانون اساسی",
        toneFa: "حقوقی-مدنی، بنیادین در گفتمان عمومی آمریکا",
        impliedMeaningFa:
          "مفاهیم کلیدی که معنای دقیق حقوقی دارند (مثلاً First Amendment دولت را از سانسور منع می‌کند، نه لزوماً یک شرکت خصوصی را).",
        exampleEn:
          "People often cite the First Amendment in workplace disputes, forgetting it primarily restricts government action rather than private employers.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در گفتمان مدنی آمریکا، سه مفهوم ستون فقرات بحث‌ها هستند: ۱) فدرالیسم (توزیع قدرت میان دولت فدرال، ۵۰ ایالت و نهادهای محلی)، ۲) زبان قانون اساسی و حقوق مدنی (First Amendment، due process، equal protection)، و ۳) مشارکت محلی (town halls، school boards، ballot measures). بسیاری از سوءتفاهم‌های غیربومی‌ها زمانی رخ می‌دهد که معنای دقیق حقوقی این اصطلاحات با کاربرد عامیانهٔ آن‌ها خلط می‌شود.",
      expectationsFa:
        "در بحث‌های جدی سیاسی در آمریکا، از فرد مسلط انتظار می‌رود «موضع طرف مقابل را در قوی‌ترین شکل آن» (steel-manning) بفهمد، نه کاریکاتور رسانه‌ای آن را؛ و بداند چه زمانی بحث در فضای کاری یا مهمانی خانوادگی بهتر است به شکل کنجکاوانه و کم‌تنش اداره شود.",
      nonverbalFa:
        "حفظ لحن پرسشگر به جای خطابی، پرهیز از چشم‌غره یا پوزخند هنگام شنیدن دیدگاه مخالف، و استفاده از ژست‌های باز در گفت‌وگوهای مدنی، مرز میان «بحث سالم» و «مجادلهٔ حزبی» را تعیین می‌کند.",
      persianContrastFa:
        "در ساختار متمرکزتر ایران، بسیاری از تصمیم‌های آموزشی، مالیاتی یا انتظامی در سطح ملی گرفته می‌شود؛ بنابراین گاهی برای فارسی‌زبانان عجیب است که در آمریکا یک همه‌پرسی شهرستانی دربارهٔ بودجهٔ کتابخانه یا برنامهٔ درسی مدرسهٔ محلی، محور اصلی انتخابات و بحث همسایگان باشد. همچنین کاربرد «liberal» و «conservative» در آمریکا با معنای اروپایی یا تاریخی آن‌ها متفاوت است و نباید بدون توجه به بافت معاصر آمریکا ترجمه شوند.",
      exceptionsFa:
        "فرهنگ سیاسی در ایالت‌های مختلف (مثلاً سنت town meeting در نیوانگلند، همه‌پرسی‌های پرتعداد در کالیفرنیا و کلرادو، یا ساختارهای شهری در تگزاس) تفاوت‌های ملموسی دارد. افزون بر این، بسیاری از آمریکایی‌ها خود را «مستقل» (independent) می‌دانند و در یک چارچوب دوقطبی ساده نمی‌گنجند.",
      quiz: [
        {
          id: "c2-05-q1",
          promptEn:
            "During a civic discussion, someone says a private social media company deleting a post violates their 'First Amendment rights.' Which response clarifies the civic concept accurately and respectfully?",
          promptFa:
            "در یک گفت‌وگوی مدنی، کسی می‌گوید حذف یک پست توسط یک شبکهٔ اجتماعی خصوصی نقض «حقوق متمم اول» اوست. کدام پاسخ این مفهوم مدنی را دقیق و محترمانه شفاف می‌کند؟",
          options: [
            {
              textEn:
                "You clearly haven't read the Constitution—private companies have nothing to do with free speech.",
              isBest: false,
              feedbackFa:
                "لحن تحقیرآمیز دارد و به‌علاوه تفاوت میان «اصل قانونی متمم اول» و «بحث فرهنگی دربارهٔ آزادی بیان در پلتفرم‌ها» را نادیده می‌گیرد.",
            },
            {
              textEn:
                "Legally, the First Amendment restricts government censorship rather than private platforms—though there's definitely a real debate about how much power big platforms should have over public discourse.",
              isBest: true,
              feedbackFa:
                "درخشش سطح C2! هم دقت حقوقی متمم اول را حفظ می‌کند و هم نگرانی مشروع طرف مقابل دربارهٔ نقش پلتفرم‌ها را به رسمیت می‌شناسد.",
            },
            {
              textEn:
                "Yeah, the First Amendment basically means anyone can say anything anywhere without consequences.",
              isBest: false,
              feedbackFa:
                "از نظر حقوقی و فرهنگی نادرست است؛ متمم اول ناظر بر محدودیت دولت است و حتی آنجا هم استثناهایی دارد و مانع واکنش یا مقررات نهادهای خصوصی نمی‌شود.",
            },
          ],
        },
        {
          id: "c2-05-q2",
          promptEn:
            "In a community forum, how do you express skepticism about a local tax ballot measure without sounding dismissive of public schools?",
          promptFa:
            "در یک نشست محلی، چگونه می‌توانید تردید خود دربارهٔ یک طرح مالیاتی محلی را بیان کنید بدون آنکه بی‌اعتنا به مدارس عمومی به نظر برسید؟",
          options: [
            {
              textEn:
                "I strongly support funding our schools in principle; my hesitation is that the current bill doesn't require an independent audit of how the new funds are allocated.",
              isBest: true,
              feedbackFa:
                "بسیار دقیق! هدف مشترک (حمایت از مدارس) را تثبیت می‌کند و نقد را به سازوکار شفافیت و نظارت متمرکز می‌سازد.",
            },
            {
              textEn:
                "Taxes are always a scam and school boards never spend money responsibly anyway.",
              isBest: false,
              feedbackFa:
                "کلی‌گویی تند و قطبی‌ساز است و امکان هرگونه گفت‌وگوی سازنده را از بین می‌برد.",
            },
            {
              textEn:
                "I'm just going to vote no because politicians in Washington waste everything.",
              isBest: false,
              feedbackFa:
                "خطای نهادی: یک طرح مالیاتی محلی را به دولت فدرال در واشنگتن نسبت داده است.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "تلفظ دقیق اصطلاحات کلیدی مدنی-سیاسی آمریکا و آهنگ تحلیلی متعادل به جای لحن هیجانی یا مناظره‌ای.",
      reductions: [
        {
          writtenEn: "in principle, though...",
          spokenLikeEn: "in PRIN-sə-pəl, tho...",
          tipFa:
            "تکیه روی «principle» همراه با مکث کوتاه پیش از «but/though» نشان می‌دهد نقد شما ساختاری و سنجیده است.",
        },
        {
          writtenEn: "jurisdiction / bipartisan / accountability",
          spokenLikeEn: "jur-is-DIK-shən / bi-PAR-tə-zən / ə-koun-tə-BIL-ə-dee",
          tipFa:
            "در انگلیسی آمریکایی «t» در «accountability» و «bipartisan» نرم‌تر (flap /d/ یا glottal ملایم) ادا می‌شود؛ تسلط روان بر تکیهٔ این واژگان چندبخشی اعتبار گفتاری شما را در بحث‌های جدی بالا می‌برد.",
        },
        {
          writtenEn: "Main Street vs. Wall Street",
          spokenLikeEn: "MAIN Street ver-səz WALL Street",
          tipFa:
            "در تقابل‌های استعاری، تکیهٔ اصلی روی کلمهٔ نخست هر جفت (MAIN و WALL) می‌افتد، نه روی «Street».",
        },
      ],
      drillSentences: [
        "I support the policy goal in principle, though I'd want clearer oversight guardrails written into the measure.",
        "Turning a complex local budget trade-off into an all-or-nothing slogan doesn't help voters.",
        "Before we jump to federal politics, it's worth checking where jurisdiction actually sits.",
      ],
    },
    roleplay: {
      instructionFa:
        "در دو موقعیت مدنی، بدون ساده‌سازی و برچسب‌زنی حزبی، دربارهٔ یک سیاست عمومی گفت‌وگو کنید.",
      roles: [
        {
          id: "c2-05-r1",
          labelFa: "نقش ۱: گفت‌وگوی مدنی در نشست محلی دربارهٔ طرح حمل‌ونقل و مالیات",
          toneFa: "محترمانه، مستند، سیاست‌محور",
          scenarioPromptFa:
            "در جلسهٔ شورای شهر، همسایه‌تان موافق افزایش مالیات فروش برای توسعهٔ اتوبوس‌رانی است و شما نگران فشار مالی روی خانواده‌های کم‌درآمد هستید.",
          turns: [
            {
              partnerEn:
                "If we don't pass this sales tax hike, our bus routes are going to stay underfunded for another decade.",
              hintFa:
                "دغدغهٔ حمل‌ونقل عمومی را تأیید کنید، سپس نقد سازوکار (مالیات فروش regressive) را آرام مطرح کنید.",
              sampleReplyEn:
                "I'm completely with you on expanding transit—we really need reliable routes. My hesitation with a sales tax specifically is that it hits lower-income households harder than other funding options.",
            },
            {
              partnerEn:
                "That's fair, honestly. So what's the realistic alternative if the state won't chip in more?",
              hintFa:
                "یک گزینهٔ جایگزین یا شرط نظارتی را به‌شکل مشارکتی پیشنهاد بدهید.",
              sampleReplyEn:
                "I'd be much more comfortable if the measure paired a smaller local fee with exemptions for groceries and a clear sunset clause so voters can review results in five years.",
            },
            {
              partnerEn:
                "A sunset clause with public reporting actually makes a lot of sense. Are you signing up for public comment tonight?",
              hintFa:
                "با حس مشارکت مدنی مثبت پاسخ دهید.",
              sampleReplyEn:
                "I am—and if you're open to it, maybe we can frame it as a shared concern for both reliable transit and fair funding.",
            },
          ],
        },
        {
          id: "c2-05-r2",
          labelFa: "نقش ۲: پاسخ دیپلماتیک به پرسش سیاسیِ حساس در یک شام غیررسمی",
          toneFa: "متوازن، چندبعدی، بدون جبهه‌گیری تند",
          scenarioPromptFa:
            "در یک دورهمی کاری-اجتماعی، فردی از شما می‌پرسد نگاهتان به «آزادی بیان در دانشگاه‌های آمریکا» چیست و انتظار یک جواب سریع و قطبی دارد.",
          turns: [
            {
              partnerEn:
                "So be honest—do you think American universities have totally given up on free speech, or are students just asking for basic respect?",
              hintFa:
                "دوگانهٔ کاذب را محترمانه باز کنید و به پیچیدگی واقعی میان حفاظت قانونی و فضای گفت‌وگو اشاره کنید.",
              sampleReplyEn:
                "Honestly, I think that framing is a bit of a false dichotomy. Public universities are bound by First Amendment standards, while campuses are also trying to figure out how to keep debate open without sliding into harassment.",
            },
            {
              partnerEn:
                "Interesting—so where do you draw the line between speech you dislike and actual harm?",
              hintFa:
                "با دقت حقوقی-مدنی مرز میان «ایدهٔ ناخوشایند» و «تهدید/ممانعت از گفتار دیگران» را توضیح دهید.",
              sampleReplyEn:
                "Most legal scholars distinguish between ideas that are deeply uncomfortable—which stay protected—and direct threats or disrupting others' right to speak. The hard part is applying that consistently when emotions run high.",
            },
            {
              partnerEn:
                "Refreshing to hear someone talk about it without quoting cable news talking points.",
              hintFa:
                "فضا را با کنجکاوی متقابل باز نگه دارید.",
              sampleReplyEn:
                "Ha, I try! I'm curious what you've seen on campus lately—has it felt different in your field?",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک موضوع واقعی سیاست عمومی در آمریکا (مثل یک طرح همه‌پرسی ایالتی، مقررات مسکن محلی یا بحث آزادی بیان در نهادهای عمومی) انتخاب کنید و در یک گزارش صوتی ۳ تا ۴ دقیقه‌ای به انگلیسی، استدلال قوی هر دو سوی بحث را منصفانه بازگو کنید و مشخص کنید صلاحیت تصمیم‌گیری در کدام سطح (فدرال، ایالتی یا محلی) قرار دارد.",
      targetMinutes: 15,
      checklistFa: [
        "از برچسب‌زنی حزبی ساده‌انگارانه پرهیز کردم و استدلال هر دو طرف را در بهترین شکل آن بیان کردم.",
        "سطح صلاحیت نهادی (فدرال/ایالتی/محلی) را دقیق توضیح دادم.",
        "حداقل از سه اصطلاح دقیق مدنی (مثل ballot measure، oversight، due process، jurisdiction) در بافت درست استفاده کردم.",
        "لحن من تحلیلی، آرام و متناسب با یک نشست مدنی پیشرفته بود.",
      ],
    },
    notebookTemplate: {
      situation:
        "نشست محلی در دنور دربارهٔ طرح مالیات شهرستانی برای مدارس و حمل‌ونقل.",
      relationship: "شهروندان با اولویت‌های متفاوت و پژوهشگر سیاست عمومی.",
      goal: "مشارکت در گفتمان مدنی و سیاسی آمریکا با دقت نهادی و بدون ساده‌سازی قطبی.",
      naturalPhrase:
        "I support X in principle, though my concern is with the oversight guardrails. / That flattens out a nuanced trade-off.",
      tone: "مدنی، تحلیلی، مستند و غیرتهاجمی.",
      nonverbal: "گوش دادن بدون واکنش چهره‌ای تحقیرآمیز و استفاده از لحن پرسشگر به جای خطابی.",
      impliedMeaning:
        "ارجاع به «Main Street» یا «blank check» حامل کدهای اقتصادی-سیاسی شناخته‌شده در فرهنگ عمومی آمریکاست.",
      culturalDifference:
        "برخلاف نظام‌های متمرکز، بخش بزرگی از سیاست‌گذاری روزمره در آمریکا در سطح ایالت و شهر و از طریق همه‌پرسی‌ها و شوراهای محلی تعیین می‌شود.",
      exceptionsAndDiversity:
        "سنت‌های مدنی و حساسیت‌های سیاسی میان ایالت‌ها، شهرها و نسل‌ها بسیار متنوع است و بسیاری از آمریکایی‌ها خارج از دوگانهٔ سادهٔ حزبی می‌اندیشند.",
    },
  },

  {
    id: "c2-06",
    level: "C2",
    lessonNumber: 6,
    globalNumber: 78,
    subGroupFa: "گفتمان عمومی، سیاست و حافظهٔ تاریخی",
    titleFa: "تاریخ و حافظهٔ فرهنگی آمریکا",
    titleEn: "American History & Cultural Memory in Language",
    culturalThemes: ["history-memory", "society-identity", "civic-institutions"],
    situation: {
      settingFa:
        "گفت‌وگوی بعد از بازدید از نمایشگاهی در موزهٔ تاریخ آمریکا در واشنگتن دی‌سی میان دو پژوهشگر و یک راهنمای نمایشگاه دربارهٔ چگونگی بازتاب تاریخ مهاجرت، حقوق مدنی و استعمار در زبان روزمرهٔ امروز.",
      relationshipFa:
        "پژوهشگران همکار و راهنمای موزه در گفت‌وگویی فکری و صمیمانه",
      goalFa:
        "تشخیص ارجاعات تاریخی پنهان در زبان امروز آمریکا، پرهیز از اصطلاحات حساس یا بی‌حرمت‌کننده و درک علت بار عاطفی برخی واژه‌ها و استعاره‌ها.",
      summaryFa:
        "بسیاری از عبارات روزمرهٔ آمریکایی از دل تاریخ مهاجرت، جنبش حقوق مدنی، مرزنشینی (frontier)، برده‌داری و استعمار بیرون آمده‌اند—از «pull yourself up by your bootstraps» و «melting pot vs. salad bowl» تا «redlining»، «Jim Crow» و «sit-in». در سطح C2 باید لایهٔ تاریخی این عبارات را بشناسید تا هم ارجاعات ظریف را بفهمید و هم ناخواسته وارد مین‌های معنایی نشوید.",
      dialogue: [
        {
          speaker: "Prof. Grant",
          roleFa: "تاریخ‌نگار فرهنگی",
          textEn:
            "It's wild how much American history lives inside phrases people toss off without thinking. Take 'pull yourself up by your bootstraps'—originally it meant an impossible task, and somehow it morphed into the anthem of rugged individualism.",
          translationFa:
            "شگفت‌انگیز است که چه حجمی از تاریخ آمریکا درون عبارت‌هایی زندگی می‌کند که مردم بی‌تأمل به کار می‌برند. مثلاً همین «خودت را با بند چکمه‌ات بالا بکش»—در اصل به معنای کاری ناممکن بود، اما به شکلی تبدیل به سرود فردگرایی سرسخت شد.",
          toneNoteFa:
            "بازخوانی تحلیلی یک استعارهٔ کلیدی آمریکایی (bootstraps) که ریشه در تاریخ اقتصادی و فرهنگی دارد.",
        },
        {
          speaker: "Samira",
          roleFa: "پژوهشگر مطالعات شهری",
          textEn:
            "Totally—and you see the exact opposite tension with terms like 'redlining.' Until I worked on housing policy, I didn't realize it wasn't just a metaphor; it literally came from 1930s federal maps drawn in red ink.",
          translationFa:
            "دقیقاً—و دقیقاً تنش معکوسش را در واژه‌هایی مثل «redlining» می‌بینید. تا وقتی روی سیاست مسکن کار نکرده بودم، نمی‌دانستم این فقط یک استعاره نیست؛ واقعاً از نقشه‌های فدرال دههٔ ۱۹۳۰ می‌آمد که با جوهر قرمز کشیده شده بودند.",
          toneNoteFa:
            "نشان می‌دهد چگونه یک واقعیت تاریخی نهادی به کلیدواژهٔ اصلی بحث‌های معاصر دربارهٔ نابرابری شهری تبدیل شده است.",
        },
        {
          speaker: "Jordan",
          roleFa: "راهنمای ارشد موزه",
          textEn:
            "Right, and visitors also ask why we shifted away from calling America a 'melting pot' toward 'mosaic' or 'salad bowl.' For a lot of immigrant communities, 'melting' sounded like erasing where you came from rather than blending in on equal footing.",
          translationFa:
            "درست است، و بازدیدکنندگان هم می‌پرسند چرا از نامیدن آمریکا به عنوان «دیگ ذوب» به سمت «موزاییک» یا «کاسهٔ سالاد» رفته‌ایم. برای بسیاری از جوامع مهاجر، «ذوب شدن» بیشتر بوی پاک کردن ریشه‌ها می‌داد تا پیوستن در جایگاهی برابر.",
          toneNoteFa:
            "توضیح دقیق تحول استعارهٔ مهاجرت در حافظهٔ فرهنگی آمریکا، بدون قضاوت یک‌سویه.",
        },
        {
          speaker: "Prof. Grant",
          roleFa: "تاریخ‌نگار فرهنگی",
          textEn:
            "And even in everyday office talk, people are much more mindful now about phrases with painful histories—like dropping 'powwow' for a casual meeting or 'grandfather clause' when you can just say 'legacy policy.'",
          translationFa:
            "و حتی در گفت‌وگوی روزمرهٔ اداری، مردم الان خیلی بیشتر حواسشان به عبارت‌هایی است که پیشینهٔ دردناک دارند—مثل کنار گذاشتن «powwow» برای جلسهٔ دوستانه یا «grandfather clause» وقتی می‌توان به‌سادگی گفت «legacy policy».",
          toneNoteFa:
            "اتصال تاریخ به کاربردشناسی زندهٔ محیط کار امروز: چرایی جایگزینی تدریجی برخی اصطلاحات.",
        },
        {
          speaker: "Samira",
          roleFa: "پژوهشگر مطالعات شهری",
          textEn:
            "What I love is that learning the history doesn't make language feel like a minefield—it actually makes American books, speeches, and even comedy ten times richer to read.",
          translationFa:
            "چیزی که دوست دارم این است که یاد گرفتن این تاریخ باعث نمی‌شود زبان مثل میدان مین حس شود—در واقع خواندن کتاب‌ها، سخنرانی‌ها و حتی طنز آمریکایی را ده برابر غنی‌تر می‌کند.",
          toneNoteFa:
            "نگاه بالغ C2: شناخت حافظهٔ تاریخی نه برای ترس از حرف زدن، بلکه برای عمق درک و دقت ارتباطی.",
        },
      ],
      observationQuestionFa:
        "چرا عبارت‌هایی مثل «melting pot» یا «bootstraps» در آمریکا دو بار معنایی متفاوت (گاه مثبت و گاه انتقادی) دارند و چگونه شناخت ریشهٔ واژه‌هایی مثل «redlining» درک گفت‌وگوهای معاصر را تغییر می‌دهد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "That phrase carries a lot of historical baggage / weight.",
        meaningFa: "این عبارت بار تاریخیِ سنگینی با خود حمل می‌کند.",
        toneFa: "تحلیلی، آگاهانه، غیرسرزنش‌گر",
        impliedMeaningFa:
          "توضیح می‌دهد چرا یک عبارت ظاهراً ساده می‌تواند برای برخی مخاطبان حساسیت‌برانگیز یا پربار باشد.",
        exampleEn:
          "Using 'frontier' to describe an already inhabited neighborhood carries a lot of historical baggage in the US.",
      },
      {
        phraseEn: "The legacy of [historical era] still shows up in how people talk about...",
        meaningFa: "میراث [دورهٔ تاریخی] هنوز در نحوهٔ حرف زدن مردم دربارهٔ ... دیده می‌شود.",
        toneFa: "پژوهشی، دقیق، روشنگر",
        impliedMeaningFa:
          "پیوند دادن بحث امروز به زمینهٔ تاریخی بدون ساده‌انگاری یا جنجال.",
        exampleEn:
          "The legacy of the Civil Rights Movement still shows up in how Americans talk about grassroots organizing and voting access.",
      },
      {
        phraseEn: "I didn't realize the origin of that term—thanks for the heads-up.",
        meaningFa: "ریشهٔ این اصطلاح را نمی‌دانستم—ممنون که خبر دادی.",
        toneFa: "گشاده، متواضع، بدون تدافع",
        impliedMeaningFa:
          "بهترین واکنش زمانی که کسی با حسن نیت یادآوری می‌کند عبارتی بار تاریخی ناخوشایند دارد.",
        exampleEn:
          "Oh, I genuinely didn't realize the origin of 'grandfather clause'—thanks for the heads-up, I'll use 'legacy exemption' instead.",
      },
      {
        phraseEn: "Melting pot vs. mosaic / American Dream / Grassroots",
        meaningFa: "دیگ ذوب در برابر موزاییک / رؤیای آمریکایی / جنبش مردمیِ پایه",
        toneFa: "واژگان کلیدی حافظهٔ فرهنگی آمریکا",
        impliedMeaningFa:
          "هر یک از این عبارات در سخنرانی‌ها، مقالات و گفت‌وگوهای روزمره بار ارزشی و روایی ویژه‌ای دارند که بسته به گوینده می‌تواند آرمانی یا نقادانه باشد.",
        exampleEn:
          "When politicians talk about the American Dream, listeners may hear either economic optimism or a reminder of who was left out of it.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "زبان انگلیسی آمریکایی آینهٔ زندهٔ تاریخ پرکشاکش این کشور است: میراث بومیان آمریکا، استعمار، انقلاب استقلال، برده‌داری و جنگ داخلی، موج‌های مهاجرت، جنبش حقوق مدنی دههٔ ۱۹۶۰ و جنبش‌های کارگری و زنان. بسیاری از استعاره‌های سیاست، ورزش، تجارت و حتی محیط کار (مثل «grassroots»، «sit-in»، «filibuster»، «redlining»، «Trail of Tears»، «Ellis Island») بدون دانستن حافظهٔ تاریخی، یا بی‌معنا می‌مانند یا اشتباه درک می‌شوند.",
      expectationsFa:
        "از گویشور سطح C2 انتظار نمی‌رود تاریخ‌دان باشد، اما انتظار می‌رود هنگام شنیدن ارجاعاتی مثل «Jim Crow»، «Brown v. Board»، «the GI Bill» یا «melting pot» معنای فرهنگی آن را بفهمد و در انتخاب اصطلاحات خود به ریشهٔ واژگانی که برای برخی جوامع حساس است توجه کند.",
      nonverbalFa:
        "هنگام گفت‌وگو دربارهٔ تاریخ‌های دردناک (مانند برده‌داری، آوارگی بومیان یا تبعیض‌های تاریخی)، لحن آرام، پرهیز از شوخی بی‌جا و گوش دادن با احترام به روایت‌های خانوادگی دیگران بسیار مهم است.",
      persianContrastFa:
        "در فارسی نیز بسیاری از ضرب‌المثل‌ها و کنایه‌ها ریشه در تاریخ و ادبیات کلاسیک دارند (مثل ارجاع به شاهنامه یا تاریخ معاصر) که یک خارجی بدون دانستن زمینه آن‌ها را نمی‌فهمد. در آمریکا، همان نقش را قانون اساسی، سخنرانی‌های تاریخی (مانند سخنرانی مارتین لوتر کینگ)، تاریخ مهاجرت و حقوق مدنی در زبان عمومی ایفا می‌کنند. به‌علاوه، حساسیت به بازنگری واژگان دارای پیشینهٔ تبعیض‌آمیز در نهادهای دانشگاهی و حرفه‌ای آمریکا امروز بسیار پررنگ‌تر است.",
      exceptionsFa:
        "درون خود جامعهٔ آمریکا هم دربارهٔ زبان و حافظهٔ تاریخی دیدگاه‌های یکسانی وجود ندارد: برخی به‌سرعت جایگزین‌های حساس‌تر را می‌پذیرند و برخی دیگر تغییرات واژگانی را بیش‌ازحد سخت‌گیرانه می‌بینند. رویکرد سنجیده در سطح C2 آگاهی، احترام به مخاطب و پرهیز از تحمیل یا تمسخر است.",
      quiz: [
        {
          id: "c2-06-q1",
          promptEn:
            "In a team meeting, a colleague gently mentions after the call that using 'let's have a quick powwow' can feel disrespectful to Native American traditions. What is the best C2 response?",
          promptFa:
            "پس از یک جلسهٔ تیمی، همکارتان به نرمی یادآوری می‌کند که گفتن «let's have a quick powwow» ممکن است نسبت به سنت‌های بومیان آمریکا بی‌احترامی تلقی شود. بهترین واکنش در سطح C2 کدام است؟",
          options: [
            {
              textEn:
                "Oh come on, everyone says that—nobody means any harm by it.",
              isBest: false,
              feedbackFa:
                "واکنش دفاعی و بی‌اعتنا به نیتِ خیر همکار؛ حتی اگر نیت بدی نبوده، پافشاری دفاعی فضای اعتماد را خراب می‌کند.",
            },
            {
              textEn:
                "I honestly hadn't thought about that—thanks for letting me know privately. I'll just say 'huddle' or 'sync' moving forward.",
              isBest: true,
              feedbackFa:
                "عالی است! آرام، بی‌دفاع، قدردانِ تذکر خصوصی و آماده برای اصلاح ساده بدون بزرگ‌نمایی.",
            },
            {
              textEn:
                "I'm so sorry, I feel terrible—maybe I shouldn't lead meetings anymore until I memorize every rule.",
              isBest: false,
              feedbackFa:
                "واکنش بیش‌ازحد احساسی و نمایشی؛ توجه را از یادگیری ساده به دلداری دادن به شما منحرف می‌کند.",
            },
          ],
        },
        {
          id: "c2-06-q2",
          promptEn:
            "In an article about housing inequality, the author writes: 'You can still trace the shadow of 1930s redlining on this city's tree-canopy map.' What is the author conveying?",
          promptFa:
            "در مقاله‌ای دربارهٔ نابرابری مسکن آمده: «هنوز می‌توانید سایهٔ redlining دههٔ ۱۹۳۰ را روی نقشهٔ پوشش درختی این شهر دنبال کنید.» نویسنده چه پیامی منتقل می‌کند؟",
          options: [
            {
              textEn:
                "City planners in the 1930s used red pens to mark where they wanted to plant more trees.",
              isBest: false,
              feedbackFa:
                "برداشت کاملاً نادرست از یک اصطلاح تاریخی کلیدی.",
            },
            {
              textEn:
                "Historic discriminatory lending maps from the 1930s still produce measurable environmental and economic disparities in those same neighborhoods today.",
              isBest: true,
              feedbackFa:
                "کاملاً دقیق! redlining به سیاست‌های تبعیض‌آمیز وام مسکن در دههٔ ۱۹۳۰ اشاره دارد که پیامدهای بلندمدتش هنوز در زیرساخت، دما و پوشش سبز محله‌ها دیده می‌شود.",
            },
            {
              textEn:
                "The city recently passed a new law banning red paint on historic buildings.",
              isBest: false,
              feedbackFa:
                "برداشت تحت‌اللفظی و بی‌ربط به حافظهٔ تاریخی آمریکا.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "تلفظ دقیق نام‌ها و اصطلاحات تاریخی پرکاربرد در گفتمان عمومی آمریکا و آهنگ تأملی در بحث‌های فرهنگی-تاریخی.",
      reductions: [
        {
          writtenEn: "pull yourself up by your bootstraps",
          spokenLikeEn: "pull yer-self UP by yer BOOT-straps",
          tipFa:
            "تکیه روی «UP» و «BOOT» می‌نشیند؛ اگر با لحن اندکی کنایه‌آمیز ادا شود، نقدِ این شعار را می‌رساند و با لحن جدی، تأکید بر خوداتکایی را.",
        },
        {
          writtenEn: "historical baggage / legacy exemption",
          spokenLikeEn: "his-TOR-ə-kəl BAG-ij / LEG-ə-see ig-ZEMP-shən",
          tipFa:
            "در «exemption» صدای /p/ بسیار خفیف یا حذف‌شده است و تکیهٔ واضح روی «ZEMP» قرار می‌گیرد.",
        },
        {
          writtenEn: "grassroots organizing",
          spokenLikeEn: "GRASS-roots OR-gə-ny-zing",
          tipFa:
            "تکیهٔ اولیه روی «GRASS» است و در گفتار سیاسی-مدنی آمریکا لحنی پویا و مردمی منتقل می‌کند.",
        },
      ],
      drillSentences: [
        "That phrase carries a lot of historical baggage, so most teams prefer saying 'legacy policy' now.",
        "The shift from 'melting pot' to 'mosaic' reflects how Americans rethink assimilation and identity.",
        "Understanding the history behind terms like 'redlining' makes modern urban debates much clearer.",
      ],
    },
    roleplay: {
      instructionFa:
        "در دو گفت‌وگوی فرهنگی، یک بار ارجاع تاریخی-زبانی را تحلیل کنید و بار دیگر به تذکری دربارهٔ بار تاریخی یک عبارت با بلوغ پاسخ دهید.",
      roles: [
        {
          id: "c2-06-r1",
          labelFa: "نقش ۱: گفت‌وگو در باشگاه کتاب یا نمایشگاه دربارهٔ استعارهٔ «melting pot»",
          toneFa: "تأملی، دقیق، باز به روایت‌های متنوع مهاجران",
          scenarioPromptFa:
            "در یک گفت‌وگوی فرهنگی پس از تماشای مستندی دربارهٔ مهاجرت در آمریکا، کسی از شما می‌پرسد آیا استعارهٔ «melting pot» هنوز تصویر دقیقی است یا نه.",
          turns: [
            {
              partnerEn:
                "Growing up, we were always taught that America's strength was being a melting pot. Why do people push back on that image now?",
              hintFa:
                "هر دو وجه را ببینید: ایدهٔ همبستگی در برابر نگرانی از پاک شدن هویت‌های مبدأ.",
              sampleReplyEn:
                "I think the original hope behind 'melting pot' was unity across differences, which a lot of people still value. The pushback usually comes from the feeling that 'melting' implies immigrants have to erase their heritage to belong.",
            },
            {
              partnerEn:
                "That actually makes a lot of sense. Do you think 'mosaic' captures it better, or does that sound too separated?",
              hintFa:
                "پیچیدگی هر دو استعاره را منصفانه بسنجید.",
              sampleReplyEn:
                "That's the exact tension! A mosaic preserves each piece's identity, though critics worry it can underplay shared civic ground—so most real communities end up somewhere between the two.",
            },
            {
              partnerEn:
                "Yeah, like keeping your family's language and food while still building something shared on the block.",
              hintFa:
                "مثال زندهٔ طرف مقابل را تأیید کنید و جمع‌بندی گرمی بدهید.",
              sampleReplyEn:
                "Exactly—belonging without having to flatten out where you came from.",
            },
          ],
        },
        {
          id: "c2-06-r2",
          labelFa: "نقش ۲: دریافت بازخورد دربارهٔ اصطلاحی با بار تاریخی در محیط کار",
          toneFa: "متواضع، حرفه‌ای، بدون دفاعی‌شدن",
          scenarioPromptFa:
            "در پیش‌نویس یک سیاست شرکتی نوشته‌اید «existing clients will be grandfathered in» و همکار تیم تحریریه به‌صورت خصوصی پیشنهاد جایگزین می‌دهد.",
          turns: [
            {
              partnerEn:
                "Hey, quick note on the policy draft—our style guide usually swaps out 'grandfathered in' because of its Jim Crow voting history. Mind if we change it to 'legacy pricing'?",
              hintFa:
                "با گشاده‌رویی تشکر کنید، کنجکاوی سالم نشان دهید و تغییر را بی‌دردسر بپذیرید.",
              sampleReplyEn:
                "Oh, thanks so much for flagging that—I honestly hadn't connected it to the Jim Crow clauses. 'Legacy pricing' is clearer anyway; let's definitely swap it.",
            },
            {
              partnerEn:
                "Awesome, appreciate how easygoing you are about it. A lot of folks didn't learn where that phrase came from either.",
              hintFa:
                "جوّ اعتماد و همکاری را تقویت کنید.",
              sampleReplyEn:
                "Totally—I'd much rather get a quick heads-up from a teammate than accidentally keep dated language in a public doc.",
            },
            {
              partnerEn:
                "I'll send you the updated style sheet too in case it's handy for the Q4 launch.",
              hintFa:
                "سپاسگزاری کوتاه و حرفه‌ای.",
              sampleReplyEn:
                "That'd be great, thank you!",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "سه اصطلاح یا استعارهٔ ریشه‌دار در تاریخ آمریکا (مثلاً bootstraps، redlining، melting pot، grassroots، Jim Crow یا Manifest Destiny) را انتخاب کنید و در یک فایل صوتی ۳ تا ۴ دقیقه‌ای به انگلیسی توضیح دهید هر کدام از کجا آمده، در زبان امروز چگونه استفاده می‌شود و چه حساسیت یا ظرافت کاربردشناختی دارد.",
      targetMinutes: 12,
      checklistFa: [
        "ریشهٔ تاریخی و کاربرد معاصر هر سه اصطلاح را دقیق از هم تفکیک کردم.",
        "بار عاطفی یا دیدگاه‌های مختلف درون جامعهٔ آمریکا دربارهٔ آن‌ها را منصفانه توضیح دادم.",
        "یک مثال از کاربرد درست و یک نمونهٔ جایگزین محترمانه در محیط حرفه‌ای ارائه دادم.",
        "از لحن تحلیلی و آگاهانه به جای لحن قضاوت‌گر استفاده کردم.",
      ],
    },
    notebookTemplate: {
      situation:
        "گفت‌وگوی فرهنگی پس از بازدید از موزهٔ تاریخ آمریکا دربارهٔ ردپای تاریخ در زبان روزمره.",
      relationship: "پژوهشگران همکار و راهنمای نمایشگاه.",
      goal: "درک لایهٔ تاریخی استعاره‌ها و اصطلاحات آمریکایی و انتخاب زبان آگاهانه در محیط‌های مختلف.",
      naturalPhrase:
        "That phrase carries a lot of historical baggage. / I didn't realize the origin of that term—thanks for the heads-up.",
      tone: "تأملی، آگاهانه، متواضع در برابر یادگیری و غیرسرزنش‌گر.",
      nonverbal: "لحن آرام و جدی هنگام اشاره به تاریخ‌های حساس، همراه با گوش دادن فعال.",
      impliedMeaning:
        "برخی عبارات ظاهراً اداری (مثل grandfather clause) پیشینهٔ تبعیض تاریخی دارند و جایگزین‌های روشن‌تر (legacy policy) امروزه ترجیح داده می‌شوند.",
      culturalDifference:
        "همان‌طور که تاریخ و ادبیات کلاسیک در ضرب‌المثل‌های فارسی زنده است، تاریخ قانون اساسی، مهاجرت و حقوق مدنی در زبان روزمرهٔ آمریکا تنیده شده است.",
      exceptionsAndDiversity:
        "درون خود جامعهٔ آمریکا دربارهٔ سرعت و دامنهٔ اصلاح واژگان دیدگاه‌های متفاوتی هست؛ آگاهی از بافت مخاطب بهترین راهنماست.",
    },
  },

  {
    id: "c2-07",
    level: "C2",
    lessonNumber: 7,
    globalNumber: 79,
    subGroupFa: "روایت، صدا و لایه‌های سبک‌شناسی",
    titleFa: "روایت و ادبیات آمریکایی",
    titleEn: "American Narrative, Subtext & Voice",
    culturalThemes: ["media-culture", "academic-culture", "history-memory"],
    situation: {
      settingFa:
        "یک سمینار عصرانهٔ داستان کوتاه و مقالهٔ آمریکایی در دانشگاهی در ماساچوست، که در آن استاد و دانشجویان دربارهٔ زیرمتن (subtext)، راوی نامطمئن و صدای شخصیت در یک داستان معاصر گفت‌وگو می‌کنند.",
      relationshipFa:
        "استاد ادبیات و دانشجویان تحصیلات تکمیلی در گفت‌وگوی تحلیلیِ صمیمی-آکادمیک",
      goalFa:
        "تشخیص صدای راوی (voice)، زیرمتن پنهان در دیالوگ‌های ظاهراً ساده، طنز تلخ و انتخاب سبک در داستان، مقاله و سخنرانی آمریکایی.",
      summaryFa:
        "سنت روایتگری آمریکایی—از اختصار یخ‌کوهیِ همینگوی (iceberg theory) تا مقاله‌های شخصی نیویورکر و دیالوگ‌های سینمایی—بسیار بر «نگفته‌ها» (what is left unsaid) تکیه دارد. در سطح C2، خواندن یک متن آمریکایی فقط فهم واژگان نیست؛ باید بفهمید راوی چه چیزی را پنهان می‌کند، کجا لحنش کنایه‌آمیز است و انتخاب یک واژهٔ کوتاه محاوره‌ای کنار یک جملهٔ رسمی چه شکافی در شخصیت نشان می‌دهد.",
      dialogue: [
        {
          speaker: "Prof. Lin",
          roleFa: "استاد ادبیات آمریکایی",
          textEn:
            "Look at page twelve, right after the father loses the hardware store. The narrator spends two full paragraphs describing how neatly he folds the brown paper bags—and doesn't mention the foreclosure once. What's that silence doing?",
          translationFa:
            "صفحهٔ دوازده را ببینید، درست بعد از اینکه پدر مغازهٔ ابزارفروشی را از دست می‌دهد. راوی دو پاراگراف کامل صرف توصیف این می‌کند که پدر چطور کیسه‌های کاغذی قهوه‌ای را مرتب تا می‌کند—و حتی یک بار هم اسم مصادرهٔ ملک را نمی‌آورد. این سکوت دارد چه کاری می‌کند؟",
          toneNoteFa:
            "پرسش سمیناری کلاسیک در دانشگاه‌های آمریکا: تمرکز بر کارکرد ادبی سکوت و زیرمتن (iceberg subtext).",
        },
        {
          speaker: "Devon",
          roleFa: "دانشجوی دکتری",
          textEn:
            "To me, it's doing double duty. On the surface, it mirrors the father's stoic Midwestern habit of keeping busy instead of falling apart—but the obsessive detail actually tips us off that he's barely holding it together.",
          translationFa:
            "به نظر من دو کار هم‌زمان انجام می‌دهد. در ظاهر، بازتاب عادت رواقیِ غرب میانه‌ای پدر است که به جای فروپاشی خودش را مشغول نگه می‌دارد—اما همین جزئی‌نگری وسواسی به ما سرنخ می‌دهد که به زحمت خودش را سر پا نگه داشته است.",
          toneNoteFa:
            "«doing double duty» و «tips us off» از اصطلاحات بسیار طبیعی نقد ادبی و تحلیل متنی در گفتار دانشگاهی آمریکا هستند.",
        },
        {
          speaker: "Parisa",
          roleFa: "دانشجوی کارشناسی ارشد",
          textEn:
            "And notice the shift in register when the sister speaks. Everyone else uses clipped, everyday sentences, and then she drops phrases like 'economically unsustainable'—you immediately hear the distance college put between her and the town.",
          translationFa:
            "و به تغییر سطح زبان وقتی خواهر حرف می‌زند دقت کنید. بقیه همه جمله‌های کوتاه و روزمره می‌گویند، بعد او عبارت‌هایی مثل «economically unsustainable» می‌اندازد—فوراً فاصله‌ای را که دانشگاه میان او و شهرک انداخته می‌شنوید.",
          toneNoteFa:
            "تحلیل «صدا و رجیستر» (voice & register): نشان می‌دهد انتخاب واژگان در دیالوگ آمریکایی چگونه طبقه، تحصیلات و فاصلهٔ عاطفی را بدون توضیح مستقیم آشکار می‌کند.",
        },
        {
          speaker: "Prof. Lin",
          roleFa: "استاد ادبیات آمریکایی",
          textEn:
            "Spot on, Parisa. That's classic American realism—the class friction isn't announced in an essayistic lecture; it's baked right into the diction and cadence of a ten-word exchange.",
          translationFa:
            "دقیقاً زدی به هدف، پریسا. این رئالیسم کلاسیک آمریکایی است—اصطکاک طبقاتی در یک سخنرانی مقاله‌وار اعلام نمی‌شود؛ درست درون واژگان و آهنگ یک گفت‌وگوی ده‌کلمه‌ای پخته شده است.",
          toneNoteFa:
            "«Spot on» و «baked right into» ترکیب طبیعیِ محاورهٔ گرم با اصطلاحات دقیق نقد ادبی («diction and cadence»).",
        },
        {
          speaker: "Devon",
          roleFa: "دانشجوی دکتری",
          textEn:
            "Which also makes the ending sting more—when she finally says, 'I'll grab the twine,' she's basically trying to step back into his language without apologizing out loud.",
          translationFa:
            "که پایان داستان را هم سوزنده‌تر می‌کند—وقتی در نهایت می‌گوید «من نخ را می‌آورم»، عملاً دارد تلاش می‌کند بدون عذرخواهی صریح به زبان پدر برگردد.",
          toneNoteFa:
            "خوانش عمیق زیرمتنِ آشتی غیرکلامی در سنت داستان‌نویسی آمریکایی.",
        },
      ],
      observationQuestionFa:
        "در این سمینار، چگونه «تغییر واژگان» خواهر و «جزئی‌نگری روی کارهای روزمره» پدر، بدون بیان مستقیم احساسات، کل تعارض عاطفی و طبقاتی داستان را آشکار می‌کنند؟",
    },
    functionalPhrases: [
      {
        phraseEn: "On the surface, it reads like [X], but the subtext is [Y].",
        meaningFa: "در ظاهر مثل [X] خوانده می‌شود، اما زیرمتنش [Y] است.",
        toneFa: "تحلیلی، دقیق، مناسب نقد متن و رسانه",
        impliedMeaningFa:
          "ابزار کلیدی برای شکافتن لایهٔ ظاهری دیالوگ، داستان یا سخنرانی و رسیدن به نیت پنهان گوینده یا نویسنده.",
        exampleEn:
          "On the surface, it reads like polite small talk about the weather, but the subtext is that neither of them wants to address the breakup.",
      },
      {
        phraseEn: "It's doing double duty / It's doing a lot of heavy lifting here.",
        meaningFa: "اینجا دو نقش هم‌زمان بازی می‌کند / بار معنایی سنگینی روی دوش این عبارت است.",
        toneFa: "دانشگاهی-محاوره‌ای طبیعی در آمریکا",
        impliedMeaningFa:
          "برای اشاره به یک واژه، مکث یا تصویر ظاهراً کوچک که بخش بزرگی از معنای متن یا گفتار را حمل می‌کند.",
        exampleEn:
          "That single pause before she says 'fine' is doing a lot of heavy lifting in that scene.",
      },
      {
        phraseEn: "There's a subtle shift in register / cadence.",
        meaningFa: "یک تغییر ظریف در سطح زبان / آهنگ و ریتم کلام وجود دارد.",
        toneFa: "سبک‌شناسانه، حرفه‌ای",
        impliedMeaningFa:
          "نشانهٔ تسلط C2 بر تشخیص تغییر صدای شخصیت، فاصلهٔ اجتماعی یا چرخش لحن نویسنده.",
        exampleEn:
          "There's a subtle shift in register right when the essay moves from personal memory to social critique.",
      },
      {
        phraseEn: "The narrator is slightly unreliable / keeping the reader at arm's length.",
        meaningFa: "راوی کمی نامطمئن است / خواننده را در فاصلهٔ کنترل‌شده نگه می‌دارد.",
        toneFa: "نقد ادبی و رسانه‌ای پیشرفته",
        impliedMeaningFa:
          "توصیف فاصلهٔ عاطفی یا زاویهٔ دید جانبدارانه در داستان، خاطرات (memoir) و مقاله‌های شخصی.",
        exampleEn:
          "The dry humor keeps the reader at arm's length until the very last paragraph.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "بخش بزرگی از ادبیات، روزنامه‌نگاری بلند (long-form essays) و فیلمنامه‌نویسی آمریکایی بر اصل «Show, don't tell» و «تئوری کوه یخ» استوار است: احساسات عمیق، تنش طبقاتی یا تردید اخلاقی معمولاً نه با بیان مستقیم و عاطفی، بلکه از طریق کنش‌های جزئی روزمره، مکث‌ها و تغییر سطح زبان شخصیت‌ها نشان داده می‌شود.",
      expectationsFa:
        "در کلاس‌های دانشگاهی، باشگاه‌های کتاب و نقدهای رسانه‌ای آمریکا، تحلیل قوی به «شواهد متنی مشخص» (textual evidence) گره می‌خورد: به جای گفتن «این داستان غمگین است»، از شما انتظار می‌رود نشان دهید کدام انتخاب واژگانی، ریتم جمله یا سکوتِ دیالوگ آن حس را ساخته است.",
      nonverbalFa:
        "در خوانش نمایشی یا نقل‌قول از دیالوگ‌ها، ریتم کوتاه و خشک (clipped cadence) در برابر جمله‌های کشیده و پرپیچ‌وخم، هویت و وضعیت روحی شخصیت را حتی پیش از تحلیل واژگان آشکار می‌کند.",
      persianContrastFa:
        "در سنت ادبی فارسی، بیان غنایی، استعارهٔ آشکار و عاطفهٔ سرشار جایگاه بسیار والایی دارد؛ در مقابل، بسیاری از نویسندگان و فیلمنامه‌نویسان مدرن آمریکایی (از همینگوی و ریموند کارور تا جان دیدیون) از کم‌گویی (understatement) و جمله‌های ظاهراً سرد برای ساختن بیشترین فشار عاطفی استفاده می‌کنند. آشنایی با این تفاوت باعث می‌شود متون آمریکایی را «سرد یا سطحی» نبینید و لایهٔ پنهانشان را دقیق بخوانید.",
      exceptionsFa:
        "ادبیات آمریکا تنها به مینیمالیسم ختم نمی‌شود؛ سنت‌های ادبی جنوب آمریکا (Southern Gothic)، نویسندگان آفریقایی-آمریکایی (مثل تونی موریسون)، ادبیات مهاجران و گفتار خطابی (oratory) هر کدام ریتم، موسیقی و غنای استعاری منحصربه‌فرد خود را دارند.",
      quiz: [
        {
          id: "c2-07-q1",
          promptEn:
            "In a short story, a character learns his brother isn't coming home for Thanksgiving and simply replies: 'Guess I'll pick up the smaller turkey then.' What is the primary stylistic device at work?",
          promptFa:
            "در یک داستان کوتاه، شخصیتی می‌فهمد برادرش برای روز شکرگزاری به خانه نمی‌آید و فقط می‌گوید: «پس فکر کنم بوقلمون کوچک‌تره را بگیرم.» ابزار سبکی اصلی اینجا چیست؟",
          options: [
            {
              textEn:
                "Literal pragmatism—the character doesn't care about his brother and only cares about groceries.",
              isBest: false,
              feedbackFa:
                "خوانش سطحی! در سنت کم‌گویی آمریکایی، تغییر تمرکز به جزئیات عادی دقیقاً نشانهٔ قورت دادن اندوه یا ناامیدی است.",
            },
            {
              textEn:
                "Understatement and subtext—deflecting emotional hurt onto a mundane practical detail.",
              isBest: true,
              feedbackFa:
                "دقیق است! جملهٔ کوتاه دربارهٔ بوقلمون کوچک‌تر، درد و دلخوری ناگفته را با کم‌گویی (understatement) بسیار قوی‌تر از یک نالهٔ مستقیم منتقل می‌کند.",
            },
            {
              textEn:
                "High-register satire mocking American holiday consumerism.",
              isBest: false,
              feedbackFa:
                "واژگان جمله کاملاً محاوره‌ای و شخصی است، نه هجو رسمی دربارهٔ مصرف‌گرایی.",
            },
          ],
        },
        {
          id: "c2-07-q2",
          promptEn:
            "In a graduate seminar, you want to point out how a memoirist uses humor to mask vulnerability. Which phrasing sounds most natural and precise in US academic discussion?",
          promptFa:
            "در یک سمینار تحصیلات تکمیلی می‌خواهید نشان دهید نویسندهٔ یک خاطرات‌نگاری از طنز برای پوشاندن آسیب‌پذیری استفاده می‌کند. کدام بیان در فضای دانشگاهی آمریکا طبیعی‌تر و دقیق‌تر است؟",
          options: [
            {
              textEn:
                "The author makes funny jokes so the reader doesn't get bored by the sad story.",
              isBest: false,
              feedbackFa:
                "بیش‌ازحد ساده و سطحی است و به کارکرد روانشناختی و سبکی صدا (voice) اشاره نمی‌کند.",
            },
            {
              textEn:
                "The deadpan humor is doing a lot of heavy lifting here—it keeps the reader at arm's length while quietly underscoring how painful the memory still is.",
              isBest: true,
              feedbackFa:
                "عالی! ترکیب بسیار طبیعی و دقیق از زبان تحلیل ادبی معاصر آمریکا همراه با اشاره به زیرمتن و فاصلهٔ عاطفی راوی.",
            },
            {
              textEn:
                "The author's stylistic utilization of comedic tropes obfuscates the tragic veracity of the autobiographical narrative.",
              isBest: false,
              feedbackFa:
                "واژگان سنگین و مصنوعاً متکلف (over-written) است؛ در سمینارهای آمریکایی وضوح و تیزی تحلیلی بر کلمات سنگین بی‌دلیل ارجحیت دارد.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "تشخیص و اجرای «تغییر ریتم و آهنگ» (cadence shift) هنگام خواندن دیالوگ‌های کم‌گو و جمله‌های دارای زیرمتن.",
      reductions: [
        {
          writtenEn: "doing a lot of heavy lifting",
          spokenLikeEn: "DOO-in' ə lah-də HEV-ee LIF-ting",
          tipFa:
            "در «a lot of» اتصال روان به شکل «ə lah-də» و تکیهٔ اصلی روی «HEV-ee» باعث می‌شود عبارت تحلیلی بسیار طبیعی و زنده ادا شود.",
        },
        {
          writtenEn: "at arm's length",
          spokenLikeEn: "ət ARMZ length",
          tipFa:
            "تکیه روی «ARMZ» قرار می‌گیرد و «at» کاملاً ضعیف تلفظ می‌شود تا ریتم استعاره روان بماند.",
        },
        {
          writtenEn: "Guess I'll pick up the smaller one, then.",
          spokenLikeEn: "Guess I'll pick up thə SMAL-ler one, then.",
          tipFa:
            "در خوانش زیرمتن عاطفی، افت آرام صدا روی «then» همراه با کمی سکوت پس از جمله، اندوه پنهان را بدون اغراق منتقل می‌کند.",
        },
      ],
      drillSentences: [
        "On the surface, it reads like casual small talk, but the subtext is doing all the heavy lifting.",
        "There's a subtle shift in register right when the narrator moves from memory to critique.",
        "By keeping the tone dry and clipped, the author actually makes the quiet ending hit much harder.",
      ],
    },
    roleplay: {
      instructionFa:
        "در دو موقعیت تحلیلی، زیرمتن و صدای شخصیت را در یک سمینار دانشگاهی و یک باشگاه کتاب غیررسمی بررسی کنید.",
      roles: [
        {
          id: "c2-07-r1",
          labelFa: "نقش ۱: مشارکت در سمینار ادبیات دربارهٔ دیالوگ دارای زیرمتن",
          toneFa: "تحلیلی، مستند به متن، همکارانه",
          scenarioPromptFa:
            "هم‌کلاسی شما می‌گوید گفت‌وگوی پایانی یک داستان کوتاه آمریکایی «بی‌اتفاق و خشک» است و شما می‌خواهید زیرمتن پنهان آن را نشان دهید.",
          turns: [
            {
              partnerEn:
                "Honestly, that ending left me cold—they just argue over who's driving to the airport and never talk about the actual betrayal.",
              hintFa:
                "برداشت هم‌کلاسی را معتبر بشمارید و سپس از شواهد متنی برای نشان دادن زیرمتن استفاده کنید.",
              sampleReplyEn:
                "I totally get why it feels frustrating at first glance. To me, though, the argument about the airport is doing double duty—it's the only safe proxy they have for talking about trust.",
            },
            {
              partnerEn:
                "Interesting—what line specifically made you read it that way?",
              hintFa:
                "یک تغییر واژگانی یا ریتمی دقیق را به عنوان شاهد متنی بیاورید.",
              sampleReplyEn:
                "Look at the shift when he says 'I know the shortcut, you never listen'—on the surface it's about traffic, but the cadence suddenly jumps from polite to raw resentment.",
            },
            {
              partnerEn:
                "Oh, wow—read like that, the whole last page lands completely differently.",
              hintFa:
                "گفت‌وگو را با گشودگی به نظر بقیه جمع ببندید.",
              sampleReplyEn:
                "Right? That's what I love about minimalist dialogue—half the story happens in the gap between what they say and what they mean.",
            },
          ],
        },
        {
          id: "c2-07-r2",
          labelFa: "نقش ۲: گفت‌وگو در باشگاه کتاب محلی دربارهٔ مقالهٔ شخصی (New Yorker style)",
          toneFa: "گرم، غیررسمی-فکری، بی‌تکلف",
          scenarioPromptFa:
            "در یک باشگاه کتاب دوستانه در سیاتل، دربارهٔ یک مقالهٔ شخصی بحث می‌کنید که راوی‌اش با طنز تلخ از مهاجرت خانواده‌اش می‌نویسد.",
          turns: [
            {
              partnerEn:
                "Did you feel like the writer was being a little cynical about her parents, or was that just her voice?",
              hintFa:
                "تفاوت «بدبینی» و «فاصله‌گذاری طنزآمیز برای مدیریت احساسات» را با لحنی گرم و غیرخشک توضیح دهید.",
              sampleReplyEn:
                "At first I thought she sounded a little guarded too, but by the middle it felt less like cynicism and more like using dry humor to keep from getting overly sentimental.",
            },
            {
              partnerEn:
                "Yeah! Especially that scene in the grocery store—she never actually says she was proud of them, yet you totally feel it.",
              hintFa:
                "این مشاهده را تأیید کنید و به قدرت «Show, don't tell» اشاره کنید.",
              sampleReplyEn:
                "Exactly—the way she describes her dad carefully translating the produce labels says way more than a big emotional speech ever could.",
            },
            {
              partnerEn:
                "That's such a good pick for this month. Do you want to nominate next month's read?",
              hintFa:
                "صمیمانه و مشتاقانه پاسخ دهید.",
              sampleReplyEn:
                "I'd love to—I have a short story collection in mind that plays with voice in a really similar way.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک پاراگراف دیالوگ کوتاه (۶ تا ۱۰ خط) از یک داستان کوتاه، فیلمنامه یا مقالهٔ آمریکایی انتخاب کنید و در یک تحلیل صوتی ۳ دقیقه‌ای به انگلیسی توضیح دهید: ۱) در ظاهر چه می‌گذرد، ۲) زیرمتن واقعی چیست، و ۳) چه نشانه‌هایی از «صدا، سطح زبان یا کم‌گویی» این زیرمتن را لو می‌دهد.",
      targetMinutes: 12,
      checklistFa: [
        "میان معنای سطحی (on the surface) و زیرمتن (subtext) تفکیک روشن برقرار کردم.",
        "به حداقل دو نشانهٔ مشخص در متن (انتخاب واژه، ریتم جمله، سکوت یا تغییر رجیستر) استناد کردم.",
        "از زبان تحلیلی طبیعی و بی‌تکلف (نه متکلف و مصنوعاً سنگین) استفاده کردم.",
        "تفاوت سبک کم‌گویی آمریکایی را با بیان عاطفی صریح‌تر توضیح دادم.",
      ],
    },
    notebookTemplate: {
      situation:
        "سمینار دانشگاهی ادبیات آمریکایی دربارهٔ زیرمتن، سکوت و صدای شخصیت در یک داستان کوتاه معاصر.",
      relationship: "استاد و دانشجویان تحصیلات تکمیلی در گفت‌وگوی تحلیلی.",
      goal: "خواندن لایه‌های پنهان روایت، تغییر رجیستر و کم‌گویی در متون و دیالوگ‌های آمریکایی.",
      naturalPhrase:
        "On the surface, it reads like..., but the subtext is... / That detail is doing a lot of heavy lifting here.",
      tone: "تیزبین، مستند به متن، طبیعی و به‌دور از تکلف واژگانی.",
      nonverbal: "مکث معنادار و تغییر آهنگ صدا هنگام نقل‌قول دیالوگ‌های کم‌گو.",
      impliedMeaning:
        "در سنت رئالیسم و کم‌گویی آمریکایی، پرداختن به جزئیات عادی در لحظات بحرانی نشانهٔ تنش عاطفی شدید است، نه بی‌تفاوتی.",
      culturalDifference:
        "در برابر غنای عاطفی و استعارهٔ صریح در بسیاری از متون فارسی، جریان مهمی در روایت آمریکایی بر «نگفتن» و گذاشتن بار معنایی بر کنش‌های کوچک تکیه دارد.",
      exceptionsAndDiversity:
        "ادبیات آمریکا تک‌سبک نیست و از مینیمالیسم همینگوی تا سنت‌های پرطنین جنوب، ادبیات سیاه‌پوستان و روایت‌های مهاجران را دربر می‌گیرد.",
    },
  },

  {
    id: "c2-08",
    level: "C2",
    lessonNumber: 8,
    globalNumber: 80,
    subGroupFa: "روایت، صدا و لایه‌های سبک‌شناسی",
    titleFa: "زبان طبقه، نسل و گروه اجتماعی",
    titleEn: "Register, Slang & Sociolects",
    culturalThemes: ["society-identity", "regional-culture", "social-relations"],
    situation: {
      settingFa:
        "یک کافه در آتلانتا پس از یک رویداد استارتاپی، که در آن یک زبان‌شناس کاربردی، یک بازاریاب نسل Z و یک کارآفرین مهاجر دربارهٔ تفاوت «فهمیدن slang و sociolectها» و «استفادهٔ مصنوعی از آن‌ها» گفت‌وگو می‌کنند.",
      relationshipFa:
        "آشنایان حرفه‌ای و دوستانه با پس‌زمینه‌های نسلی و اجتماعی متفاوت",
      goalFa:
        "درک دقیق تفاوت میان register، slang، jargon حرفه‌ای و sociolectها (از جمله AAVE و گویش‌های منطقه‌ای)؛ و پایبندی به قاعدهٔ طلایی: «همه را بفهم، اما از گویش دیگران تقلید سطحی نکن».",
      summaryFa:
        "در سطح C2 باید بتوانید طیف گسترده‌ای از زبان‌های اجتماعی آمریکا را به‌راحتی بفهمید—از اصطلاحات نسل Z و میم‌های اینترنتی گرفته تا زبان حقوقی-شرکتی (corporate jargon) و ویژگی‌های ریشه‌دار گویش‌هایی مانند AAVE (انگلیسی بومی آمریکایی-آفریقایی). اما مهارت بزرگ‌تر این است که بدانید چه بخشی از این واژگان باید در «واژگان دریافتی» (passive understanding) شما بماند تا هرگز دچار تقلید ناهماهنگ یا بی‌احترامی فرهنگی نشوید.",
      dialogue: [
        {
          speaker: "Kendra",
          roleFa: "بازاریاب نسل Z",
          textEn:
            "Did you hear that brand keynote? The CEO tried to drop 'no cap' and 'it's giving innovation' twice—the whole room physically cringed.",
          translationFa:
            "سخنرانی افتتاحیهٔ آن برند را شنیدید؟ مدیرعامل دو بار سعی کرد «no cap» و «it's giving innovation» بپراند—کل سالن عملاً از خجالت جمع شدند.",
          toneNoteFa:
            "نقد طنزآمیز به استفادهٔ تصنعی از slang نسلی و AAVE-derived در جایگاه نامناسب («physically cringed»).",
        },
        {
          speaker: "Arash",
          roleFa: "کارآفرین مهاجر",
          textEn:
            "Honestly, that's always my biggest question as someone who learned English later in life. I want to understand what people mean when they say 'low-key' or 'bet,' but where's the line between sounding natural and sounding like I'm putting on a costume?",
          translationFa:
            "راستش این همیشه بزرگ‌ترین سؤال من به عنوان کسی است که انگلیسی را در بزرگسالی یاد گرفته. می‌خواهم بفهمم مردم وقتی می‌گویند «low-key» یا «bet» چه منظوری دارند، اما مرز بین طبیعی حرف زدن و این حس که انگار لباس نمایشی تنم کرده‌ام کجاست؟",
          toneNoteFa:
            "استعارهٔ دقیق «putting on a costume» دقیقاً هستهٔ مسئلهٔ اصالت (authenticity) در کاربرد sociolectها را بیان می‌کند.",
        },
        {
          speaker: "Dr. Morales",
          roleFa: "زبان‌شناس اجتماعی",
          textEn:
            "That's such a smart way to frame it. Think of it as passive fluency versus active voice. Knowing that AAVE has its own systematic grammar—like habitual 'be'—and recognizing internet slang keeps you sharp as a listener, without forcing you to adopt vocabulary that doesn't match your own voice.",
          translationFa:
            "چه صورت‌بندی هوشمندانه‌ای! به آن به چشم «تسلط دریافتی در برابر صدای فعال خودت» نگاه کن. اینکه بدانی AAVE دستور زبان نظام‌مند خودش را دارد—مثل فعل «be» برای کارهای تکراری—و slang اینترنتی را بشناسی، تو را شنونده‌ای تیز نگه می‌دارد بدون اینکه مجبورت کند واژگانی را برداری که با صدای خودت نمی‌خواند.",
          toneNoteFa:
            "تمایز علمی و کاربردشناختی کلیدی: passive fluency (درک کامل بدون قضاوت) در برابر active voice (سبک اصیل خودِ گوینده).",
        },
        {
          speaker: "Kendra",
          roleFa: "بازاریاب نسل Z",
          textEn:
            "Exactly—and a lot of what gets labeled 'Gen Z slang' online actually started in Black and queer communities decades ago. When people mimic it carelessly or use it as a punchline, that's when it crosses into disrespectful.",
          translationFa:
            "دقیقاً—و خیلی از چیزهایی که آنلاین به عنوان «اسلنگ نسل Z» برچسب می‌خورند در واقع دهه‌ها پیش در جوامع سیاه‌پوست و کوییر شکل گرفته‌اند. وقتی آدم‌ها بی‌محابا تقلیدش می‌کنند یا برای شوخی به کار می‌برند، آنجاست که از مرز احترام عبور می‌کند.",
          toneNoteFa:
            "توضیح حساسیت فرهنگی و اجتماعیِ ریشهٔ بسیاری از اصطلاحات معاصر آمریکایی.",
        },
        {
          speaker: "Arash",
          roleFa: "کارآفرین مهاجر",
          textEn:
            "Makes total sense. And honestly, corporate jargon can be just as alienating in the opposite direction—when someone says 'let's leverage cross-vertical synergies' instead of 'let's work together,' nobody trusts it either.",
          translationFa:
            "کاملاً منطقی است. و راستش زبان پرطمطراق شرکتی هم در جهت عکس می‌تواند به همان اندازه بیگانه‌کننده باشد—وقتی کسی به جای «بیایید با هم کار کنیم» می‌گوید «بیایید از هم‌افزایی‌های میان‌بخشی بهره‌برداری کنیم»، کسی به آن هم اعتماد نمی‌کند.",
          toneNoteFa:
            "توازن عالی: نشان می‌دهد افراط در زبان بیش‌ازحد شرکتی (corporate-speak) هم به اندازهٔ تقلید سطحی از slang اصالت را از بین می‌برد.",
        },
      ],
      observationQuestionFa:
        "منظور دکتر مورالس از تفاوت «passive fluency» و «active voice» چیست و چرا تقلید سطحی از slang یا sociolectها (یا افراط در corporate jargon) اعتبار گوینده را کاهش می‌دهد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Passive fluency vs. active voice",
        meaningFa: "تسلط شنیداری-درکی در برابر صدای فعال و اصیل خود فرد",
        toneFa: "تحلیلی، راهبردی در سطح C2",
        impliedMeaningFa:
          "اصل راهنمای C2: همهٔ گویش‌ها، اصطلاحات نسلی و لحن‌ها را بدون قضاوت بفهمید، اما تنها واژگانی را تولید کنید که با شخصیت و بافت شما اصیل است.",
        exampleEn:
          "I aim for passive fluency across regional slang, while keeping my active voice clear and natural to who I am.",
      },
      {
        phraseEn: "It came off as a bit forced / performative / try-hard.",
        meaningFa: "کمی تصنعی / نمایشی / بیش‌ازحد تلاش برای باحال به نظر رسیدن درآمد.",
        toneFa: "نقادانه، محاوره‌ای-تحلیلی",
        impliedMeaningFa:
          "توصیف واکنش شنوندگان آمریکایی وقتی کسی خارج از جایگاه یا نسل خود به‌اجبار slang به کار می‌برد.",
        exampleEn:
          "Dropping TikTok slang into a quarterly earnings call came off as pretty forced.",
      },
      {
        phraseEn: "In plain English, what does that mean? (cutting through jargon)",
        meaningFa: "به زبان ساده، این دقیقاً چه معنایی دارد؟",
        toneFa: "صریح، محترمانه، ضدِ ابهامِ شرکتی",
        impliedMeaningFa:
          "برای عبور از jargon سنگین حقوقی، فنی یا شرکتی و رسیدن به معنای عملی روشن.",
        exampleEn:
          "Just to make sure we're aligned—in plain English, does 'reprioritizing resources' mean the project is paused?",
      },
      {
        phraseEn: "Code-switching / Register awareness",
        meaningFa: "تغییر کد زبانی متناسب با بافت / آگاهی از سطح زبان",
        toneFa: "زبان‌شناسی اجتماعی، پرکاربرد در گفتمان معاصر آمریکا",
        impliedMeaningFa:
          "فرایند اجتماعی تغییر سبک گفتار میان خانه، اجتماع و محیط کار؛ درک آن احترام عمیق به تجربهٔ گروه‌های مختلف اجتماعی را نشان می‌دهد.",
        exampleEn:
          "Many speakers naturally code-switch between family gatherings and corporate boardrooms.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در زبان‌شناسی اجتماعی آمریکا، هیچ گویش یا sociolectی (مانند AAVE، انگلیسی جنوبی، یا گویش‌های شهری) «انگلیسی شکسته یا غلط» نیست؛ هرکدام قواعد دستوری و تاریخی دقیق خود را دارند. در عین حال، استفادهٔ نمایشی یا تقلیدی از گویش گروهی که به آن تعلق ندارید می‌تواند توهین‌آمیز یا مسخره (cringe) تلقی شود. اصالت (authenticity) بالاترین سرمایهٔ ارتباطی در آمریکا است.",
      expectationsFa:
        "در سطح C2 انتظار می‌رود: ۱) اصطلاحات رایج نسلی (مثل low-key، vibe، burnout، ghosting، cringe) و jargon حرفه‌ای (مثل bandwidth، circle back، unpack، align) را دقیق بفهمید؛ ۲) هرگز گویش دیگران را به عنوان «اشتباه» تصحیح یا تحقیر نکنید؛ و ۳) سبک فعال خود را شفاف، طبیعی و متناسب با بافت نگه دارید.",
      nonverbalFa:
        "تغییر ناگهانی لحن، ژست یا تلفظ به شکل کاریکاتوری هنگام حرف زدن با فردی از یک گروه اجتماعی یا منطقه‌ای دیگر (mockery یا over-accommodation) بلافاصله حس ناخوشایند و بی‌اعتمادی ایجاد می‌کند.",
      persianContrastFa:
        "در فارسی هم تفاوت زبان کوچه، زبان اداری، گویش‌های محلی و اصطلاحات جوانان بسیار روشن است و اگر یک مدیر ۶۰ ساله وسط جلسهٔ رسمی از تکیه‌کلام‌های نوجوانانه استفاده کند مصنوعی به نظر می‌رسد. در آمریکا اما لایهٔ نژادی و طبقاتی نیز بر این ماجرا اضافه می‌شود: بسیاری از اصطلاحاتی که در شبکه‌های اجتماعی فراگیر می‌شوند ریشه در جامعهٔ سیاه‌پوستان آمریکا دارند و تقلید بی‌توجه از آن‌ها بار حساسیت فرهنگی ویژه‌ای دارد.",
      exceptionsFa:
        "برخی عبارات محاوره‌ای به‌مرور وارد زبان عمومی فراگیر همهٔ نسل‌ها و گروه‌ها می‌شوند (مثل «cool»، «hang out»، «no big deal» یا «low-key» در جمع‌های جوان‌تر). بهترین معیار این است: آیا این عبارت در دهان خودِ من با لحن عادی‌ام طبیعی می‌نشیند و آیا برای مخاطب فعلی محترمانه و روشن است؟",
      quiz: [
        {
          id: "c2-08-q1",
          promptEn:
            "You're a 35-year-old project lead onboarding a group of Gen Z interns. You want to build rapport without sounding awkward. Which approach works best?",
          promptFa:
            "شما یک سرپرست پروژهٔ ۳۵ ساله هستید که گروهی از کارآموزان نسل Z را راهنمایی می‌کنید. می‌خواهید صمیمیت بسازید بدون اینکه مصنوعی به نظر برسید. کدام رویکرد بهترین است؟",
          options: [
            {
              textEn:
                "Pack your welcome speech with trending TikTok slang like 'no cap' and 'slay' so they see you're relatable.",
              isBest: false,
              feedbackFa:
                "تقلید نمایشی از اسلنگ نسلی تقریباً همیشه اثر معکوس دارد و حس تصنعی (try-hard) ایجاد می‌کند.",
            },
            {
              textEn:
                "Speak in your own warm, clear, approachable register—understand their slang effortlessly if they use it, without forcing yourself to mimic it.",
              isBest: true,
              feedbackFa:
                "دقیقاً اصل طلایی C2! اصالت، گرمی و درک بی‌دردسر بدون تقلید مصنوعی بیشترین احترام و صمیمیت را می‌سازد.",
            },
            {
              textEn:
                "Tell them on day one that any informal slang is strictly banned in the office.",
              isBest: false,
              feedbackFa:
                "بیش‌ازحد سخت‌گیرانه و خشک است و فضای روانی امن برای کارآموزان را از همان روز اول می‌بندد.",
            },
          ],
        },
        {
          id: "c2-08-q2",
          promptEn:
            "In an executive email, someone writes: 'We are sunsetting the legacy workflow to optimize cross-functional bandwidth.' What does this corporate jargon actually mean in plain English?",
          promptFa:
            "در یک ایمیل سازمانی آمده: «We are sunsetting the legacy workflow to optimize cross-functional bandwidth.» این jargon شرکتی به زبان ساده چه معنایی دارد؟",
          options: [
            {
              textEn:
                "We're retiring the old process so teams have more time and capacity to work together.",
              isBest: true,
              feedbackFa:
                "دقیق است! «sunsetting» یعنی کنار گذاشتن تدریجی، «legacy workflow» یعنی فرآیند قدیمی، و «bandwidth» در زبان اداری آمریکا به معنای وقت و ظرفیت کاری است.",
            },
            {
              textEn:
                "We're upgrading the office Wi-Fi router before sunset.",
              isBest: false,
              feedbackFa:
                "برداشت تحت‌اللفظی از «sunset» و «bandwidth»؛ هر دو در زبان کاری آمریکا معنای استعاری تثبیت‌شده دارند.",
            },
            {
              textEn:
                "We're laying off the cross-functional team at the end of the quarter.",
              isBest: false,
              feedbackFa:
                "در این جمله اشاره‌ای به تعدیل نیرو نیست؛ صحبت بر سر حذف یک فرآیند قدیمی برای آزاد کردن ظرفیت تیم‌هاست.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "حفظ «صدای طبیعی و یکدست» خود بدون تقلید اغراق‌آمیز لهجه‌های دیگران، همراه با ریتم روان در بازگویی زبان ساده در برابر jargon.",
      reductions: [
        {
          writtenEn: "in plain English",
          spokenLikeEn: "in PLAIN IN-glish",
          tipFa:
            "تکیهٔ ملایم روی «PLAIN» و لحن دوستانه (نه تمسخرآمیز) باعث می‌شود درخواست ساده‌سازی jargon کاملاً سازنده به نظر برسد.",
        },
        {
          writtenEn: "came off as a bit forced",
          spokenLikeEn: "came OFF əz ə bit FORST",
          tipFa:
            "پیوند «off as a» به شکل روان و تکیه روی «forced» قضاوتی دقیق و غیرتهاجمی می‌سازد.",
        },
        {
          writtenEn: "bandwidth / circle back / unpack that",
          spokenLikeEn: "BAND-with / SER-kəl BACK / un-PACK that",
          tipFa:
            "تلفظ طبیعی این اصطلاحات رایج محیط کار آمریکا به شما کمک می‌کند هنگام شنیدن سریع در جلسات به‌درستی رمزگشایی کنید.",
        },
      ],
      drillSentences: [
        "I'd rather understand every register effortlessly than force slang that doesn't sound like me.",
        "Just to put that in plain English, are we pausing the launch until October?",
        "Different dialects follow their own consistent grammar—sounding different doesn't mean sounding wrong.",
      ],
    },
    roleplay: {
      instructionFa:
        "در دو موقعیت واقعی، یک بار از jargon سنگین شرکتی به زبان شفاف عبور کنید و بار دیگر به پرسشی دربارهٔ تفاوت اسلنگ و اصالت پاسخ دهید.",
      roles: [
        {
          id: "c2-08-r1",
          labelFa: "نقش ۱: شفاف‌سازی jargon شرکتی در یک جلسهٔ حساس بدون بی‌ادبی",
          toneFa: "حرفه‌ای، کنجکاو، متمرکز بر وضوح عملی",
          scenarioPromptFa:
            "یک مشاور مدیریت در جلسه با زبان بسیار پرطمطراق و مبهم دربارهٔ «realigning human capital» صحبت می‌کند و تیم شما سردرگم و نگران است.",
          turns: [
            {
              partnerEn:
                "Going into Q4, we'll be rightsizing overlapping pods to unlock leaner operational velocity across regions.",
              hintFa:
                "با ادب و خونسردی، زبان مبهم را به یک پرسش عملی و شفاف ترجمه کنید.",
              sampleReplyEn:
                "Thanks for laying out the big picture. Just so we're crystal clear in plain English—does 'rightsizing overlapping pods' mean merging two teams, or are roles actually changing?",
            },
            {
              partnerEn:
                "Good question—we're consolidating reporting lines into one shared pod, with no headcount reductions planned.",
              hintFa:
                "این شفافیت را تأیید و تثبیت کنید تا اضطراب تیم برطرف شود.",
              sampleReplyEn:
                "That clarity really helps—I think the team will appreciate hearing explicitly that no roles are being cut and only the reporting structure is shifting.",
            },
            {
              partnerEn:
                "Fair point—I'll make sure the follow-up memo spells that out directly.",
              hintFa:
                "قدردانی حرفه‌ای و کوتاه.",
              sampleReplyEn:
                "Appreciate that—it'll save a lot of unnecessary hallway speculation.",
            },
          ],
        },
        {
          id: "c2-08-r2",
          labelFa: "نقش ۲: گفت‌وگوی صمیمانه با یک دوست جوان‌تر دربارهٔ اسلنگ و اصالت",
          toneFa: "گرم، کنجکاو، راحت با صدای خود",
          scenarioPromptFa:
            "خواهرزادهٔ دانشجویتان یا همکار جوان‌تان در کافه از اصطلاحات جدید اینترنتی استفاده می‌کند و می‌پرسد آیا شما هم منظورش را می‌فهمید یا نه.",
          turns: [
            {
              partnerEn:
                "Wait, sorry—I just said the keynote was 'low-key mid.' Did that even make sense, or am I speaking pure TikTok right now?",
              hintFa:
                "نشان دهید دقیقاً منظورش را گرفته‌اید و با طنز ملایم به صدای طبیعی خودتان پایبند بمانید.",
              sampleReplyEn:
                "Ha, loud and clear—you thought it was quietly underwhelming! I definitely understand it, even if I'd probably embarrass myself trying to say 'mid' in a board meeting.",
            },
            {
              partnerEn:
                "Honestly, thank you for NOT saying it in a board meeting—when executives try it, it's painful.",
              hintFa:
                "با گرمی هم‌صدا شوید و بحث را به محتوای سخنرانی برگردانید.",
              sampleReplyEn:
                "Noted! I'll stick to 'underwhelming' and leave the slang to people who pull it off naturally. What part of the talk fell flat for you?",
            },
            {
              partnerEn:
                "Mostly that they spent twenty minutes hyping AI without showing one real customer story.",
              hintFa:
                "با دقت و صمیمیت تأیید کنید.",
              sampleReplyEn:
                "Totally agree—all buzzwords and no substance.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک پیام کوتاه یک‌دقیقه‌ای به سه سبک مختلف (۱. زبان پرطمطراق شرکتی، ۲. زبان شفاف و حرفه‌ای روزمره، ۳. زبان محاوره‌ای دوستانه) دربارهٔ یک موضوع واحد (مثلاً لغو یک جلسه یا تغییر برنامهٔ پروژه) ضبط کنید و سپس در ۹۰ ثانیه توضیح دهید مرز بین «فهمیدن sociolect/slang» و «تقلید سطحی» کجاست.",
      targetMinutes: 12,
      checklistFa: [
        "هر سه سبک تفاوت واضحی در واژگان، ساختار جمله و لحن داشتند اما پیام یکسان ماند.",
        "در سبک محاوره‌ای صدای اصیل خودم را حفظ کردم و دچار تقلید نمایشی نشدم.",
        "حداقل سه اصطلاح jargon شرکتی را به زبان ساده (plain English) برگرداندم.",
        "احترام زبان‌شناختی نسبت به گویش‌ها و تنوع اجتماعی آمریکا را شفاف بیان کردم.",
      ],
    },
    notebookTemplate: {
      situation:
        "گفت‌وگو در کافه‌ای در آتلانتا پس از رویداد استارتاپی دربارهٔ slang، sociolect و corporate jargon.",
      relationship: "زبان‌شناس، بازاریاب نسل Z و کارآفرین مهاجر.",
      goal: "ایجاد تسلط دریافتی بر گویش‌ها و اسلنگ‌ها همراه با حفظ صدای اصیل خود و پرهیز از تقلید سطحی.",
      naturalPhrase:
        "Passive fluency vs. active voice / Just to put that in plain English...",
      tone: "اصیل، آگاه، بی‌قضاوت و شفاف.",
      nonverbal: "پرهیز از تغییر تصنعی ژست یا تقلید کاریکاتوری لهجهٔ دیگران.",
      impliedMeaning:
        "بسیاری از عبارات شرکتی (مثل rightsizing یا sunsetting) پوششی نرم برای تغییرات سخت‌اند و بسیاری از اسلنگ‌های آنلاین ریشه در جوامع خاصی دارند.",
      culturalDifference:
        "در آمریکا لایه‌های نژادی و اجتماعی در کنار تفاوت نسلی باعث می‌شود تقلید بی‌ملاحظه از گویش گروه‌های دیگر (به‌ویژه AAVE) حساسیت فرهنگی ویژه ایجاد کند.",
      exceptionsAndDiversity:
        "برخی اصطلاحات به‌مرور عمومی می‌شوند؛ معیار اصلی، اصالت در دهان خود گوینده و احترام به مخاطب است.",
    },
  },

  {
    id: "c2-09",
    level: "C2",
    lessonNumber: 9,
    globalNumber: 81,
    subGroupFa: "گفت‌وگوهای پرتنش، میانجی‌گری و مهارت‌های عالی",
    titleFa: "گفت‌وگو دربارهٔ موضوعات پرتنش",
    titleEn: "High-Stakes & Polarizing Topics",
    culturalThemes: ["society-identity", "privacy", "civic-institutions"],
    situation: {
      settingFa:
        "یک نشست گفت‌وگوی سازمانی (employee forum) پس از یک خبر پربحث ملی دربارهٔ سیاست‌های مهاجرت و تنوع در استخدام، جایی که چند همکار با دیدگاه‌های متفاوت در حال گفت‌وگو هستند.",
      relationshipFa:
        "همکاران یک سازمان با تجربه‌های زیسته، باورها و نگرانی‌های متفاوت",
      goalFa:
        "ورود به گفت‌وگوهای حساس دربارهٔ نژاد، مهاجرت، سیاست، مذهب، جنسیت و نابرابری با زبانی دقیق، محترمانه، غیرتهاجمی و بدون قطبی‌سازی یا طفره‌روی غیرصادقانه.",
      summaryFa:
        "در سطح C2، مهارت گفت‌وگو دربارهٔ موضوعات پرتنش به معنای «همیشه سکوت کردن» یا «برنده شدن در بحث» نیست؛ بلکه توانایی استفاده از زبان دقیق و غیربرچسب‌زن، تفکیک نقد یک سیاست از حمله به هویت افراد، گوش دادن به تجربهٔ زیسته و تعیین مرزهای سالم برای گفت‌وگوی ایمن است.",
      dialogue: [
        {
          speaker: "Grace",
          roleFa: "تسهیل‌گر گفت‌وگو",
          textEn:
            "I know conversations around immigration and hiring equity hit close to home for a lot of us—for very different reasons. Before we dive in, can we agree to speak from our own perspective and ask clarifying questions before assuming intent?",
          translationFa:
            "می‌دانم گفت‌وگوها دربارهٔ مهاجرت و عدالت در استخدام برای خیلی از ما بسیار شخصی و ملموس است—به دلایل کاملاً متفاوت. پیش از شروع، می‌توانیم توافق کنیم از زاویهٔ تجربهٔ خودمان حرف بزنیم و پیش از قضاوت دربارهٔ نیت دیگران، سؤال شفاف‌کننده بپرسیم؟",
          toneNoteFa:
            "ایجاد قواعد گفت‌وگوی امن (ground rules) با زبانی خنثی، بالغ و غیرسرزنش‌گر.",
        },
        {
          speaker: "Brett",
          roleFa: "مدیر فروش",
          textEn:
            "I'll be honest—sometimes I hesitate to speak up in these forums because I'm worried one clumsy phrase will get me labeled as insensitive. I genuinely want a fair workplace, I just also care deeply about keeping hiring criteria transparent.",
          translationFa:
            "صادقانه بگویم—گاهی در این نشست‌ها برای حرف زدن تردید دارم چون نگرانم یک عبارت ناشیانه باعث شود برچسب بی‌ملاحظگی بخورم. واقعاً محیط کار عادلانه می‌خواهم، فقط در عین حال خیلی برایم مهم است معیارهای استخدام شفاف بماند.",
          toneNoteFa:
            "بیان آسیب‌پذیر و صادقانهٔ یک نگرانی واقعی در محیط کار آمریکا بدون تهاجم.",
        },
        {
          speaker: "Laila",
          roleFa: "مهندس ارشد",
          textEn:
            "I actually appreciate you saying that out loud, Brett. For me, expanding where we recruit isn't about lowering standards—it's about realizing our old referral network mostly reached people who already looked and lived like us.",
          translationFa:
            "راستش قدردانم که این را با صدای بلند گفتی، برت. برای من، گسترده‌تر کردن جایی که نیرو جذب می‌کنیم به معنای پایین آوردن استانداردها نیست—به معنای این درک است که شبکهٔ معرفی قدیمی ما بیشتر به آدم‌هایی می‌رسید که از قبل شبیه خودمان بودند.",
          toneNoteFa:
            "پاسخ درخشان C2: ابتدا شجاعت گفت‌وگوی صادقانه را تأیید می‌کند، سپس با الگوی «It's not about X, it's about Y» سوءتفاهم مفهومی را بدون برچسب‌زنی روشن می‌سازد.",
        },
        {
          speaker: "Brett",
          roleFa: "مدیر فروش",
          textEn:
            "That distinction helps a lot. When you put it as broadening the funnel while keeping the rubric transparent, I'm completely on board with that.",
          translationFa:
            "این تفکیک خیلی کمک می‌کند. وقتی به شکل گسترده‌تر کردن دایرهٔ جذب با حفظ معیار ارزیابی شفاف بیانش می‌کنی، کاملاً همراهش هستم.",
          toneNoteFa:
            "تبدیل تنش ایدئولوژیک به زمین مشترک عملی از طریق زبان دقیق.",
        },
        {
          speaker: "Grace",
          roleFa: "تسهیل‌گر گفت‌وگو",
          textEn:
            "And notice how much further we got once we unpacked what each of us actually meant by 'fairness' instead of arguing over slogans.",
          translationFa:
            "و ببینید چقدر جلوتر رفتیم وقتی به جای دعوا بر سر شعارها، باز کردیم که هر کداممان از «عدالت» دقیقاً چه منظوری داریم.",
          toneNoteFa:
            "جمع‌بندی متفکرانه با تمرکز بر تعریف واژگان کلیدی («unpacking terms») به جای شعارزدگی.",
        },
      ],
      observationQuestionFa:
        "چگونه لیلا بدون آنکه به برت برچسب بزند یا از موضع خودش کوتاه بیاید، تنش را به توافق عملی رساند؟ و نقش «باز کردن تعریف واژه‌ها» (مثل fairness) در این گفت‌وگو چه بود؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Can I ask a clarifying question before I respond, so I don't misread your intent?",
        meaningFa: "می‌توانم پیش از پاسخ دادن یک سؤال شفاف‌کننده بپرسم تا منظورتان را اشتباه برداشت نکنم؟",
        toneFa: "آرام، محترمانه، تنش‌زدا",
        impliedMeaningFa:
          "فاصله می‌اندازد میان واکنش هیجانی و پاسخ سنجیده؛ به طرف مقابل اجازه می‌دهد حرفش را دقیق‌تر بیان کند.",
        exampleEn:
          "Can I ask a clarifying question before I respond? When you say 'traditional values,' what specific policy are you pointing to?",
      },
      {
        phraseEn: "I hear two different values in tension here—[Value A] and [Value B].",
        meaningFa: "اینجا صدای دو ارزش متفاوت را در کشاکش با هم می‌شنوم—[ارزش الف] و [ارزش ب].",
        toneFa: "میانجی‌گرانه، عمیق، غیرقطبی",
        impliedMeaningFa:
          "اختلاف را از جنگ «آدم خوب علیه آدم بد» به گفت‌وگو دربارهٔ دو ارزش واقعی تبدیل می‌کند.",
        exampleEn:
          "I hear two real values in tension here: religious freedom and equal access in public accommodations.",
      },
      {
        phraseEn: "I want to distinguish between critiquing a policy and judging the people affected by it.",
        meaningFa: "می‌خواهم بین نقد یک سیاست و قضاوت دربارهٔ آدم‌های متأثر از آن تفکیک بگذارم.",
        toneFa: "اخلاقی، دقیق، حرفه‌ای",
        impliedMeaningFa:
          "یکی از کلیدی‌ترین جمله‌ها در بحث‌های نژاد، مهاجرت، مذهب و جنسیت برای حفظ کرامت انسانی همهٔ طرف‌ها.",
        exampleEn:
          "I want to distinguish between debating immigration quotas and generalizing about immigrant families.",
      },
      {
        phraseEn: "I value our relationship too much to rush through a heavy topic like this right now.",
        meaningFa: "برای رابطه‌مان بیش از آن ارزش قائلم که الان با عجله از روی چنین موضوع سنگینی بگذریم.",
        toneFa: "مرزگذار، محترمانه، بالغ",
        impliedMeaningFa:
          "ابزار حرفه‌ای برای بستن یا به تعویق انداختن بحثی که در زمان یا مکان نامناسب (مثلاً سر میز شام شلوغ یا وسط پروژهٔ کاری) بیش‌ازحد ملتهب شده است.",
        exampleEn:
          "This is a big topic and I care about hearing you properly—can we pick it up over coffee instead of five minutes before the client call?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در آمریکا، موضوعاتی مانند نژاد، مهاجرت، سیاست، مذهب، جنسیت، هویت جنسیتی و نابرابری اقتصادی بار تاریخی و عاطفی بسیار بالایی دارند. دو هنجار مهم در گفت‌وگوهای پیشرفته وجود دارد: ۱) «intent vs. impact» (نیت خوب لزوماً اثرِ ناخواستهٔ یک جمله را خنثی نمی‌کند، اما هم‌زمان فرض بدخواهی کردن نیز گفت‌وگو را می‌کشد)، و ۲) استفاده از زبان شخص‌محور و دقیق (person-first / precise language) به جای تعمیم‌های کلی دربارهٔ کل یک گروه.",
      expectationsFa:
        "در محیط‌های حرفه‌ای و دانشگاهی آمریکا، از شما انتظار می‌رود هنگام ورود به موضوعات حساس، «از تجربهٔ خود سخن بگویید» (I-statements)، از برچسب زدن به شخصیت طرف مقابل پرهیز کنید، به حریم مذهبی و هویتی افراد احترام بگذارید و بدانید چه زمانی بهترین انتخاب، خروج محترمانه از یک بحث غیرسازنده است.",
      nonverbalFa:
        "لحن آرام، پرهیز از اشارهٔ انگشت یا بالا بردن صدا، نفس عمیق پیش از پاسخ به جمله‌ای که شما را تحریک کرده، و حفظ حالت بدن باز باعث می‌شود گفت‌وگوی پرتنش به درگیری شخصی تبدیل نشود.",
      persianContrastFa:
        "در برخی جمع‌های دوستانهٔ ایرانی، بحث‌های پرحرارت سیاسی یا اجتماعی با صدای بلند و قطع کلام می‌تواند نشانهٔ درگیری فکری و صمیمیت باشد و بعدش همه با هم چای بخورند؛ اما در بسیاری از محیط‌های آمریکایی، بالا رفتن صدا، لحن تند یا شخصی کردن بحث (به‌ویژه در محیط کار) بسیار سریع‌تر به عنوان ناامنی روانی یا خصومت برداشت می‌شود. همچنین در آمریکا پرسیدن مستقیم دربارهٔ مذهب، رأی یا پیشینهٔ خانوادگیِ افراد تازه‌آشنا معمولاً عبور از حریم خصوصی است، مگر خود فرد بحث را باز کند.",
      exceptionsFa:
        "در جوامع دانشگاهی، خانواده‌های مختلف و فرهنگ‌های منطقه‌ای آمریکا، آستانهٔ تحمل بحث مستقیم دربارهٔ دین و سیاست بسیار متفاوت است؛ در برخی خانواده‌ها یا محافل فکری بحث پرشور بخشی از فرهنگ است، در حالی که در برخی دیگر حفظ آرامش جمع اولویت مطلق دارد.",
      quiz: [
        {
          id: "c2-09-q1",
          promptEn:
            "At a neighborhood dinner, someone makes a sweeping negative generalization about immigrants. You strongly disagree, but you want to push back effectively without turning the dinner into a shouting match. What is the strongest response?",
          promptFa:
            "در یک شام همسایگی، کسی تعمیم منفی کلی‌ای دربارهٔ مهاجران می‌کند. شما به‌شدت مخالفید، اما می‌خواهید مؤثر پاسخ دهید بدون آنکه شام به دادوبیداد کشیده شود. قوی‌ترین پاسخ کدام است؟",
          options: [
            {
              textEn:
                "That's a completely ignorant and xenophobic thing to say—you should be ashamed.",
              isBest: false,
              feedbackFa:
                "برچسب‌زنی مستقیم به شخصیت طرف مقابل، او را بلافاصله در موضع تدافعی قفل می‌کند و فضای شام را برای همه متشنج می‌سازد.",
            },
            {
              textEn:
                "I actually see it very differently—as someone who's lived and worked alongside immigrant families for years, my experience doesn't match that picture at all. What specifically are you worried about?",
              isBest: true,
              feedbackFa:
                "بسیار قدرتمند و بالغ! موضع روشن و بی‌ابهام می‌گیرد (سکوت تأییدآمیز نمی‌کند)، بر تجربهٔ واقعی تکیه می‌کند و با یک پرسش مشخص، تعمیم کلی را می‌شکند.",
            },
            {
              textEn:
                "Smile nervously and nod along so nobody feels uncomfortable.",
              isBest: false,
              feedbackFa:
                "تأیید ظاهری (nodding along) ممکن است به معنای موافقت برداشت شود؛ در سطح C2 می‌توانید محترمانه اما روشن مخالفت کنید یا بحث را مهار کنید.",
            },
          ],
        },
        {
          id: "c2-09-q2",
          promptEn:
            "In a heated workplace debate about a social policy, what does the phrase 'impact over intent' mean in US communication norms?",
          promptFa:
            "در یک بحث حساس محیط کاری دربارهٔ یک موضوع اجتماعی، عبارت «impact over intent» در هنجارهای ارتباطی آمریکا چه معنایی دارد؟",
          options: [
            {
              textEn:
                "Your intentions never matter at all, so you should assume everyone who makes a verbal mistake is malicious.",
              isBest: false,
              feedbackFa:
                "تفسیر افراطی و نادرست است؛ نادیده گرفتن حسن نیت، امکان یادگیری و گفت‌وگوی صادقانه را از بین می‌برد.",
            },
            {
              textEn:
                "Even when someone didn't mean harm, acknowledging how their words actually landed on the listener is essential before moving forward.",
              isBest: true,
              feedbackFa:
                "کاملاً دقیق! یعنی در ترمیم یک جملهٔ حساس، اول اثر واقعی آن بر مخاطب را به رسمیت می‌شناسیم، نه اینکه با «I didn't mean it that way» بحث را ببندیم.",
            },
            {
              textEn:
                "Only measurable financial impact should be discussed in workplace meetings.",
              isBest: false,
              feedbackFa:
                "ارتباطی با معنای کاربردشناختی این مفهوم در ارتباطات بین‌فردی ندارد.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "کنترل سرعت و بلندی صدا در لحظات تنش‌زا (de-escalation prosody) و آهنگ پرسشگرِ بی‌قضاوت در سؤالات شفاف‌کننده.",
      reductions: [
        {
          writtenEn: "Can I ask a clarifying question?",
          spokenLikeEn: "Kən I ask ə KLAIR-ə-fy-ing KWES-chən?",
          tipFa:
            "پایین نگه داشتن سرعت گفتار و بالا بردن ملایم آهنگ در انتها نشان می‌دهد واقعاً کنجکاوید، نه اینکه در حال تله‌گذاری در مناظره باشید.",
        },
        {
          writtenEn: "I hear two values in tension here.",
          spokenLikeEn: "I hear TOO VAL-yooz in TEN-shən here.",
          tipFa:
            "تکیهٔ متوازن روی «two values» به جای تکیهٔ تند روی یک طرف، حس انصاف و بی‌طرفی را در صدا منتقل می‌کند.",
        },
        {
          writtenEn: "I actually see it very differently.",
          spokenLikeEn: "I AK-shə-lee SEE-it ver-ee DIF-rənt-lee.",
          tipFa:
            "آهنگ آرام و افتان (نه تیز و هیجانی) روی «differently» قاطعیت محترمانه ایجاد می‌کند.",
        },
      ],
      drillSentences: [
        "Can I ask a clarifying question before I jump in, just so I don't misread where you're coming from?",
        "I hear two genuinely important values in tension here, and I don't think we have to caricaturize either side.",
        "I want to distinguish between critiquing the policy itself and generalizing about the people affected by it.",
      ],
    },
    roleplay: {
      instructionFa:
        "در دو سناریوی حساس، یک بار تنش دربارهٔ یک موضوع اجتماعی را به گفت‌وگوی سازنده تبدیل کنید و بار دیگر مرزی محترمانه برای متوقف کردن بحث در زمان نامناسب بگذارید.",
      roles: [
        {
          id: "c2-09-r1",
          labelFa: "نقش ۱: گفت‌وگوی آرام دربارهٔ موضوع حساس نابرابری در یک جمع دانشگاهی",
          toneFa: "دقیق، غیربرچسب‌زن، مبتنی بر تفکیک مفاهیم",
          scenarioPromptFa:
            "در بحثی دربارهٔ پذیرش دانشگاهی و بورسیه‌های مبتنی بر شرایط اقتصادی-اجتماعی، یکی از شرکت‌کنندگان نگران است که «شایسته‌سالاری» زیر سؤال برود.",
          turns: [
            {
              partnerEn:
                "Look, shouldn't college admissions just be 100% test scores and GPA? Bringing background into it feels unfair to kids who worked just as hard.",
              hintFa:
                "ارزش «تلاش و شایستگی» را تأیید کنید، سپس سؤال شفاف‌کننده بپرسید و بُعد دسترسی نابرابر به منابع را آرام اضافه کنید.",
              sampleReplyEn:
                "I completely hear why rewarding hard work matters—nobody wants effort ignored. The tension I wrestle with is how we measure merit fairly when two equally bright students had wildly different access to test prep or AP classes.",
            },
            {
              partnerEn:
                "Okay, I can see that—an AP class you were never offered is hard to compete against. I just worry when the criteria get opaque.",
              hintFa:
                "روی همین زمین مشترک (شفافیت معیارها + دیدن زمینهٔ واقعی) توافق بسازید.",
              sampleReplyEn:
                "That's a point I'm totally with you on. Making the holistic criteria clear and transparent—rather than a black box—would build way more trust on both sides.",
            },
            {
              partnerEn:
                "Honestly, that's the first time this debate hasn't made me want to tune out.",
              hintFa:
                "قدردانی گرم از گفت‌وگوی صادقانه.",
              sampleReplyEn:
                "Same here—it's a lot easier to think clearly when nobody's reducing the other side to a caricature.",
            },
          ],
        },
        {
          id: "c2-09-r2",
          labelFa: "نقش ۲: مرزبندی محترمانه وقتی بحث سیاسی/مذهبی در محیط کار نامناسب است",
          toneFa: "آرام، محکم، حفظ رابطهٔ حرفه‌ای",
          scenarioPromptFa:
            "ده دقیقه مانده به یک جلسهٔ مهم با مشتری، همکاری می‌خواهد نظر قطعی شما را دربارهٔ یک موضوع داغ سیاسی-مذهبی بداند.",
          turns: [
            {
              partnerEn:
                "Hey, did you see the court ruling this morning? Tell me honestly—don't you think that completely crosses a line?",
              hintFa:
                "بدون بی‌احترامی و بدون کشیده شدن به بحث عجولانه، موضوع را سنگین‌تر از این فرصت کوتاه بدانید و مرز بگذارید.",
              sampleReplyEn:
                "I did see the headline, and I know people have really strong, deeply personal feelings about it. Honestly, I try not to dive into heavy legal and religious topics right before a client meeting—I'd rather keep my head focused on the pitch.",
            },
            {
              partnerEn:
                "Come on, just off the record—which side are you on?",
              hintFa:
                "مرز خود را با لبخند آرام و بدون دفاعی‌شدن دوباره تأیید کنید.",
              sampleReplyEn:
                "I appreciate you asking, truly, I just keep my personal politics separate from work hours so everyone on the team feels comfortable collaborating. Want to do a quick run-through of slide four?",
            },
            {
              partnerEn:
                "Fair enough, sorry to put you on the spot—yeah, let's check slide four.",
              hintFa:
                "فضای گرم و عادی را فوراً برگردانید.",
              sampleReplyEn:
                "No worries at all! Let's pull it up.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک موضوع پرتنش معاصر در آمریکا (مثل سیاست مهاجرت، آزادی مذهبی در فضای عمومی، یا عدالت در استخدام و آموزش) را انتخاب کنید و در یک فایل صوتی ۳ تا ۴ دقیقه‌ای به انگلیسی، ابتدا دو ارزش واقعی در کشاکش را نام ببرید، سپس یک پرسش شفاف‌کننده، یک جملهٔ تفکیک سیاست از افراد، و یک جملهٔ مرزبندی محترمانه برای پایان دادن به بحث ملتهب اجرا کنید.",
      targetMinutes: 12,
      checklistFa: [
        "از هیچ برچسب تحقیرآمیز یا کاریکاتوری دربارهٔ هیچ گروهی استفاده نکردم.",
        "دو ارزش مشروع در تنش را منصفانه و دقیق نام بردم.",
        "تفاوت «نقد سیاست» و «قضاوت افراد» را شفاف بیان کردم.",
        "لحن صدایم در کل ضبط آرام، متوازن و تنش‌زدا بود.",
      ],
    },
    notebookTemplate: {
      situation:
        "نشست گفت‌وگوی سازمانی دربارهٔ سیاست‌های مهاجرت و عدالت در استخدام میان همکاران با دیدگاه‌های متفاوت.",
      relationship: "همکاران یک سازمان با دغدغه‌های ارزشی و تجربه‌های زیستهٔ گوناگون.",
      goal: "مدیریت گفت‌وگوی پرتنش با دقت مفهومی، احترام به کرامت افراد و پرهیز از قطبی‌سازی.",
      naturalPhrase:
        "Can I ask a clarifying question before I respond? / I hear two real values in tension here.",
      tone: "آرام، سنجیده، غیربرچسب‌زن و مرزمند.",
      nonverbal: "نفس آرام پیش از پاسخ، سرعت گفتار کنترل‌شده و پرهیز از لحن خطابی یا قطع کلام.",
      impliedMeaning:
        "باز کردن تعریف کلمات کلیدی (مثل fairness یا merit) بسیاری از مناقشه‌های ظاهراً آشتی‌ناپذیر را به گفت‌وگوی عملی تبدیل می‌کند.",
      culturalDifference:
        "بحث پرحرارت با صدای بلند که در برخی جمع‌های صمیمی ایرانی نشانهٔ اشتیاق است، در بسیاری از محیط‌های آمریکایی (به‌ویژه محیط کار) نشانهٔ خصومت یا ناامنی روانی برداشت می‌شود.",
      exceptionsAndDiversity:
        "آستانهٔ ورود به بحث‌های سیاسی و مذهبی میان خانواده‌ها، دانشگاه‌ها و مناطق مختلف آمریکا بسیار متفاوت است؛ رعایت زمان و مکان کلیدی است.",
    },
  },
  {
    id: "c2-10",
    level: "C2",
    lessonNumber: 10,
    globalNumber: 82,
    subGroupFa: "تغییر لحن و مدیریت چند مخاطب",
    titleFa: "یک تصمیم و سه مخاطب",
    titleEn: "One Decision, Three Audiences",
    culturalThemes: [
      "work-culture",
      "media-culture",
      "civic-institutions"
    ],
    situation: {
      settingFa: "جلسهٔ تحریریهٔ یک موزه پس از تعویق افتتاح نمایشگاه",
      relationshipFa: "مدیر ارتباطات موزه و سردبیر متن‌های عمومی",
      goalFa: "بیان یکسان واقعیت‌ها با لحن مناسب برای هیئت‌مدیره، کارکنان و بازدیدکنندگان",
      summaryFa: "افتتاح جمعه منتفی است. تاریخ جایگزین هنوز مشخص نیست و سه گروه تصمیم‌های متفاوتی بر اساس اطلاعیه خواهند گرفت.",
      dialogue: [
        {
          speaker: "Casey",
          roleFa: "مدیر ارتباطات موزه",
          textEn: "For the board, I’ve written that we’re recalibrating the opening timeline.",
          translationFa: "برای هیئت‌مدیره نوشته‌ام که داریم زمان‌بندی افتتاح را بازتنظیم می‌کنیم."
        },
        {
          speaker: "Jordan",
          roleFa: "سردبیر متن‌های عمومی",
          textEn: "That rather glosses over the fact that Friday’s opening is off.",
          translationFa: "این تعبیر تا حدی از کنار لغو افتتاح روز جمعه می‌گذرد.",
          toneNoteFa: "انتقادی اما سنجیده"
        },
        {
          speaker: "Casey",
          roleFa: "مدیر ارتباطات موزه",
          textEn: "Point taken. Should the staff memo lead with the same sentence as the public notice?",
          translationFa: "نکته‌ات را گرفتم. یادداشت کارکنان را با همان جملهٔ اطلاعیهٔ عمومی شروع کنیم؟"
        },
        {
          speaker: "Jordan",
          roleFa: "سردبیر متن‌های عمومی",
          textEn: "I’d keep the facts aligned but lead with what each audience needs to do.",
          translationFa: "واقعیت‌ها را یکسان نگه می‌دارم ولی با کاری شروع می‌کنم که هر گروه باید انجام دهد.",
          toneNoteFa: "راهبردی"
        },
        {
          speaker: "Casey",
          roleFa: "مدیر ارتباطات موزه",
          textEn: "Visitors need to know whether to make the trip. Staff need a script for calls.",
          translationFa: "بازدیدکنندگان باید بدانند راه بیفتند یا نه. کارکنان به متن پاسخ تلفنی نیاز دارند."
        },
        {
          speaker: "Jordan",
          roleFa: "سردبیر متن‌های عمومی",
          textEn: "Precisely. And the board will want an account of what remains unresolved.",
          translationFa: "دقیقاً. هیئت‌مدیره هم گزارشی از موارد حل‌نشده می‌خواهد.",
          toneNoteFa: "شفاف و پاسخ‌گو"
        },
        {
          speaker: "Casey",
          roleFa: "مدیر ارتباطات موزه",
          textEn: "We can commit to an update on Monday, but we can’t promise a new date by then.",
          translationFa: "می‌توانیم متعهد شویم دوشنبه خبر بدهیم، اما نمی‌توانیم قول تعیین تاریخ تازه را تا آن موقع بدهیم."
        },
        {
          speaker: "Jordan",
          roleFa: "سردبیر متن‌های عمومی",
          textEn: "Then let’s promise the update in all three versions and leave the date open.",
          translationFa: "پس در هر سه متن قول اطلاع‌رسانی بدهیم و تاریخ را باز بگذاریم."
        }
      ],
      observationQuestionFa: "وقتی جردن می‌گوید «lead with»، چه انتظاری دارد؟ از جملهٔ قبل یا بعد شاهد بیاورید."
    },
    functionalPhrases: [
      {
        phraseEn: "glosses over",
        meaningFa: "سطحی از کنار چیزی می‌گذرد",
        toneFa: "انتقادی اما سنجیده",
        impliedMeaningFa: "عبارت مؤدبانه دارد یک واقعیت مهم را می‌پوشاند.",
        exampleEn: "That rather glosses over the fact that Friday’s opening is off."
      },
      {
        phraseEn: "lead with",
        meaningFa: "در آغاز برجسته کردن",
        toneFa: "راهبردی",
        impliedMeaningFa: "ترتیب اطلاعات باید تابع نیاز مخاطب باشد.",
        exampleEn: "I’d keep the facts aligned but lead with what each audience needs to do."
      },
      {
        phraseEn: "what remains unresolved",
        meaningFa: "آنچه هنوز حل نشده",
        toneFa: "شفاف و پاسخ‌گو",
        impliedMeaningFa: "می‌خواهم مرز دانسته‌ها و تصمیم‌های باز مشخص باشد.",
        exampleEn: "Precisely. And the board will want an account of what remains unresolved."
      }
    ],
    culturalContext: {
      coreNormFa: "تغییر سبک زمانی قابل دفاع است که تعهد، عدم قطعیت و دامنهٔ اثر تصمیم در همهٔ نسخه‌ها ثابت بماند. تفاوت می‌تواند در ترتیب و حجم توضیح باشد.",
      expectationsFa: "با مخاطبی که قصد سفر دارد از لغو افتتاح شروع کنید و در یادداشت داخلی تکلیف پاسخگویی را هم بنویسید.",
      nonverbalFa: "هنگام ارائه، سه متن را کنار هم قرار دهید و زیر فعل‌های تعهد خط بکشید تا تغییر ناخواستهٔ قطعیت دیده شود.",
      persianContrastFa: "«متعاقباً اعلام خواهد شد» در مکاتبات رسمی فارسی آشناست. در بازنویسی انگلیسی، فاعل اطلاع‌رسانی و زمان خبر بعدی را آشکار کنید.",
      exceptionsFa: "اگر بخشی از علت هنوز تأیید نشده است، نسخهٔ داخلی هم باید آن را از یافتهٔ قطعی جدا کند.",
      quiz: [
        {
          id: "c2-10-response",
          promptEn: "Which visitor notice preserves the actual commitment?",
          promptFa: "کدام اطلاعیه برای بازدیدکننده سطح واقعی تعهد را حفظ می‌کند؟",
          options: [
            {
              textEn: "Our new opening date will be announced Monday.",
              isBest: false,
              feedbackFa: "خبر بعدی را به تضمین تاریخ تبدیل می‌کند."
            },
            {
              textEn: "Our schedule is being refined to enhance your experience.",
              isBest: false,
              feedbackFa: "علت تازه‌ای می‌سازد و تکلیف سفر را روشن نمی‌کند."
            },
            {
              textEn: "We won’t open Friday. We’ll share an update Monday, even if the new date is still pending.",
              isBest: true,
              feedbackFa: "تعویق و وعدهٔ اطلاع‌رسانی را بدون وعدهٔ تاریخ تازه منتقل می‌کند."
            }
          ]
        },
        {
          id: "c2-10-intent",
          promptEn: "Which expression from the exchange best conveys this intention?",
          promptFa: "کدام عبارت این منظور را می‌رساند؟ «ترتیب اطلاعات باید تابع نیاز مخاطب باشد.»",
          options: [
            {
              textEn: "glosses over",
              isBest: false,
              feedbackFa: "سطحی از کنار چیزی می‌گذرد — عبارت مؤدبانه دارد یک واقعیت مهم را می‌پوشاند."
            },
            {
              textEn: "lead with",
              isBest: true,
              feedbackFa: "در آغاز برجسته کردن — ترتیب اطلاعات باید تابع نیاز مخاطب باشد."
            },
            {
              textEn: "what remains unresolved",
              isBest: false,
              feedbackFa: "آنچه هنوز حل نشده — می‌خواهم مرز دانسته‌ها و تصمیم‌های باز مشخص باشد."
            }
          ]
        }
      ]
    },
    pronunciation: {
      focusFa: "به پیوند آواها و تکیه در «rather glosses over» و «an update on Monday» گوش دهید. یک بار آهسته و یک بار در سرعت مکالمه بگویید.",
      reductions: [
        {
          writtenEn: "rather glosses over",
          spokenLikeEn: "rather GLOSSES‿over",
          tipFa: "هجای اول glosses را برجسته و پایان آن را به over پیوند دهید."
        },
        {
          writtenEn: "an update on Monday",
          spokenLikeEn: "an UPdate on MONday",
          tipFa: "تکیهٔ اسم update روی هجای نخست است. روز خبر را جدا برجسته کنید."
        }
      ],
      drillSentences: [
        "That rather glosses over the fact that Friday’s opening is off.",
        "I’d keep the facts aligned but lead with what each audience needs to do.",
        "Precisely. And the board will want an account of what remains unresolved."
      ]
    },
    roleplay: {
      instructionFa: "ابتدا بدون دیدن پاسخ نمونه به نوبت‌های طرف مقابل جواب دهید. سپس نقش‌ها را عوض کنید و با واژه‌های خودتان به توافق یا جمع‌بندی برسید.",
      roles: [
        {
          id: "c2-10-role-1",
          labelFa: "سردبیر متن‌های عمومی",
          toneFa: "انتقادی اما سنجیده",
          scenarioPromptFa: "نقش سردبیر متن‌های عمومی را بازی کنید. هدف شما بیان یکسان واقعیت‌ها با لحن مناسب برای هیئت‌مدیره، کارکنان و بازدیدکنندگان است.",
          turns: [
            {
              partnerEn: "For the board, I’ve written that we’re recalibrating the opening timeline.",
              hintFa: "عبارت مؤدبانه دارد یک واقعیت مهم را می‌پوشاند.",
              sampleReplyEn: "That rather glosses over the fact that Friday’s opening is off."
            },
            {
              partnerEn: "Point taken. Should the staff memo lead with the same sentence as the public notice?",
              hintFa: "ترتیب اطلاعات باید تابع نیاز مخاطب باشد.",
              sampleReplyEn: "I’d keep the facts aligned but lead with what each audience needs to do."
            },
            {
              partnerEn: "Visitors need to know whether to make the trip. Staff need a script for calls.",
              hintFa: "می‌خواهم مرز دانسته‌ها و تصمیم‌های باز مشخص باشد.",
              sampleReplyEn: "Precisely. And the board will want an account of what remains unresolved."
            },
            {
              partnerEn: "We can commit to an update on Monday, but we can’t promise a new date by then.",
              hintFa: "پس در هر سه متن قول اطلاع‌رسانی بدهیم و تاریخ را باز بگذاریم.",
              sampleReplyEn: "Then let’s promise the update in all three versions and leave the date open."
            }
          ]
        },
        {
          id: "c2-10-role-2",
          labelFa: "مدیر ارتباطات موزه",
          toneFa: "راهبردی",
          scenarioPromptFa: "این بار شما مدیر ارتباطات موزه هستید. گفت‌وگو را با جملهٔ «For the board, I’ve written that we’re recalibrating the opening timeline.» آغاز کنید. در پایان راه دیگری پیشنهاد دهید.",
          turns: [
            {
              partnerEn: "That rather glosses over the fact that Friday’s opening is off.",
              hintFa: "نکته‌ات را گرفتم. یادداشت کارکنان را با همان جملهٔ اطلاعیهٔ عمومی شروع کنیم؟",
              sampleReplyEn: "Point taken. Should the staff memo lead with the same sentence as the public notice?"
            },
            {
              partnerEn: "I’d keep the facts aligned but lead with what each audience needs to do.",
              hintFa: "بازدیدکنندگان باید بدانند راه بیفتند یا نه. کارکنان به متن پاسخ تلفنی نیاز دارند.",
              sampleReplyEn: "Visitors need to know whether to make the trip. Staff need a script for calls."
            },
            {
              partnerEn: "Precisely. And the board will want an account of what remains unresolved.",
              hintFa: "می‌توانیم متعهد شویم دوشنبه خبر بدهیم، اما نمی‌توانیم قول تعیین تاریخ تازه را تا آن موقع بدهیم.",
              sampleReplyEn: "We can commit to an update on Monday, but we can’t promise a new date by then."
            }
          ]
        }
      ]
    },
    independentTask: {
      taskFa: "تعویق یک نمایشگاه را در سه قالب پیام سی‌ثانیه‌ای بازدیدکننده، جلسهٔ توجیهی کارکنان و پاسخ به هیئت‌مدیره اجرا کنید. در پایان فعل‌های تعهد را در هر سه نسخه نقل و مقایسه کنید.",
      targetMinutes: 12,
      checklistFa: [
        "لغو برنامهٔ قبلی در هر سه روایت روشن بود.",
        "ترتیب را متناسب با اقدام مخاطب عوض کردم.",
        "میان وعدهٔ خبر و وعدهٔ تاریخ تمایز گذاشتم."
      ]
    },
    notebookTemplate: {
      situation: "جلسهٔ تحریریهٔ یک موزه پس از تعویق افتتاح نمایشگاه",
      relationship: "مدیر ارتباطات موزه و سردبیر متن‌های عمومی",
      goal: "بیان یکسان واقعیت‌ها با لحن مناسب برای هیئت‌مدیره، کارکنان و بازدیدکنندگان",
      naturalPhrase: "lead with",
      tone: "راهبردی",
      nonverbal: "هنگام ارائه، سه متن را کنار هم قرار دهید و زیر فعل‌های تعهد خط بکشید تا تغییر ناخواستهٔ قطعیت دیده شود.",
      impliedMeaning: "ترتیب اطلاعات باید تابع نیاز مخاطب باشد.",
      culturalDifference: "«متعاقباً اعلام خواهد شد» در مکاتبات رسمی فارسی آشناست. در بازنویسی انگلیسی، فاعل اطلاع‌رسانی و زمان خبر بعدی را آشکار کنید.",
      exceptionsAndDiversity: "اگر بخشی از علت هنوز تأیید نشده است، نسخهٔ داخلی هم باید آن را از یافتهٔ قطعی جدا کند."
    }
  },
  {
    id: "c2-11",
    level: "C2",
    lessonNumber: 11,
    globalNumber: 83,
    subGroupFa: "تغییر لحن و مدیریت چند مخاطب",
    titleFa: "پاسخ به پرسش جهت‌دار در جمع",
    titleEn: "Answering a Loaded Question in Public",
    culturalThemes: [
      "media-culture",
      "civic-institutions",
      "politeness"
    ],
    situation: {
      settingFa: "پرسش و پاسخ زنده پس از معرفی طرح آزمایشی یک کتابخانه",
      relationshipFa: "مصاحبه‌گر برنامهٔ محلی و سخنگوی طرح کتابخانه",
      goalFa: "رد پیش‌فرض نادرست و پاسخ به نگرانی معتبر بدون طفره رفتن",
      summaryFa: "جابجایی شیفت کتابخانه باعث شده گروهی از مراجعان دسترسی عصرانه را از دست بدهند. پرسشگر این تغییر را نشانهٔ بی‌اعتنایی می‌داند.",
      dialogue: [
        {
          speaker: "Casey",
          roleFa: "مصاحبه‌گر برنامهٔ محلی",
          textEn: "When did your team decide that evening readers no longer matter?",
          translationFa: "تیم شما چه زمانی تصمیم گرفت که مراجعان عصر دیگر اهمیت ندارند؟"
        },
        {
          speaker: "Jordan",
          roleFa: "سخنگوی طرح کتابخانه",
          textEn: "I wouldn’t accept that premise, but the loss of evening hours is a fair concern.",
          translationFa: "آن پیش‌فرض را نمی‌پذیرم، ولی کم شدن ساعات عصر نگرانی بجایی است.",
          toneNoteFa: "قاطع و کنترل‌شده"
        },
        {
          speaker: "Casey",
          roleFa: "مصاحبه‌گر برنامهٔ محلی",
          textEn: "So can you guarantee that nobody will be worse off?",
          translationFa: "پس می‌توانید تضمین کنید که هیچ‌کس متضرر نمی‌شود؟"
        },
        {
          speaker: "Jordan",
          roleFa: "سخنگوی طرح کتابخانه",
          textEn: "No. What I can say is that Tuesday’s late shift will move to Thursday for six weeks.",
          translationFa: "خیر. آنچه می‌توانم بگویم این است که شیفت دیرهنگام سه‌شنبه برای شش هفته به پنجشنبه منتقل می‌شود.",
          toneNoteFa: "محدود به اطلاعات قطعی"
        },
        {
          speaker: "Casey",
          roleFa: "مصاحبه‌گر برنامهٔ محلی",
          textEn: "That’s little comfort to someone who works Thursdays.",
          translationFa: "برای کسی که پنجشنبه‌ها کار می‌کند دلگرمی چندانی نیست."
        },
        {
          speaker: "Jordan",
          roleFa: "سخنگوی طرح کتابخانه",
          textEn: "Agreed. Attendance figures alone won’t tell us whose needs we’ve missed.",
          translationFa: "موافقم. آمار حضور به‌تنهایی نشان نمی‌دهد نیاز چه کسانی را ندیده‌ایم.",
          toneNoteFa: "خودانتقادی"
        },
        {
          speaker: "Casey",
          roleFa: "مصاحبه‌گر برنامهٔ محلی",
          textEn: "Will people who can’t come in still get a say?",
          translationFa: "کسانی که نمی‌توانند حضوری بیایند هم می‌توانند نظر بدهند؟"
        },
        {
          speaker: "Jordan",
          roleFa: "سخنگوی طرح کتابخانه",
          textEn: "Yes. We’ll take comments by phone and publish a summary before the review.",
          translationFa: "بله. تلفنی نظر می‌گیریم و پیش از بازبینی خلاصه‌اش را منتشر می‌کنیم."
        }
      ],
      observationQuestionFa: "وقتی جردن می‌گوید «figures alone»، چه انتظاری دارد؟ از جملهٔ قبل یا بعد شاهد بیاورید."
    },
    functionalPhrases: [
      {
        phraseEn: "I wouldn’t accept that premise",
        meaningFa: "آن پیش‌فرض را نمی‌پذیرم",
        toneFa: "قاطع و کنترل‌شده",
        impliedMeaningFa: "بخش القایی سؤال را از دغدغهٔ واقعی جدا می‌کنم.",
        exampleEn: "I wouldn’t accept that premise, but the loss of evening hours is a fair concern."
      },
      {
        phraseEn: "What I can say is",
        meaningFa: "آنچه می‌توانم بگویم این است",
        toneFa: "محدود به اطلاعات قطعی",
        impliedMeaningFa: "دامنهٔ ادعای قابل دفاع را روشن می‌کنم.",
        exampleEn: "No. What I can say is that Tuesday’s late shift will move to Thursday for six weeks."
      },
      {
        phraseEn: "figures alone",
        meaningFa: "ارقام به‌تنهایی",
        toneFa: "خودانتقادی",
        impliedMeaningFa: "محدودیت شواهد خودمان را به رسمیت می‌شناسم.",
        exampleEn: "Agreed. Attendance figures alone won’t tell us whose needs we’ve missed."
      }
    ],
    culturalContext: {
      coreNormFa: "پرسش جهت‌دار گاهی ادعایی را در قالب سؤال زمانی پنهان می‌کند. ابتدا آن ادعا را از مسئلهٔ قابل پاسخ جدا کنید و سپس پاسخ صریح بدهید.",
      expectationsFa: "به اثر واقعی تغییر اذعان کنید و راه شنیدن صدای افرادی را توضیح دهید که دیگر در محل حاضر نمی‌شوند.",
      nonverbalFa: "پس از پاسخ منفی یک مکث کوتاه بگذارید. نگاهتان را هنگام ارائهٔ راه پیگیری از پرسشگر به جمع برگردانید.",
      persianContrastFa: "در فارسی و انگلیسی مقدمهٔ بلند ممکن است نشانهٔ احتیاط باشد. در مصاحبهٔ زنده، دیر رسیدن به پاسخ اصلی ممکن است طفره رفتن تلقی شود.",
      exceptionsFa: "گفت‌وگو با یک مراجعه‌کنندهٔ ناراضی در خلوت شاید به شنیدن تجربهٔ فردی پیش از توضیح سیاست نیاز داشته باشد.",
      quiz: [
        {
          id: "c2-11-response",
          promptEn: "How could the speaker answer a claim that the trial has already failed?",
          promptFa: "سخنگو به ادعای شکست قطعی طرح چگونه پاسخ دهد؟",
          options: [
            {
              textEn: "Nobody has complained in person, so there’s no loss.",
              isBest: false,
              feedbackFa: "افرادی را که دیگر نمی‌توانند بیایند از شواهد حذف می‌کند."
            },
            {
              textEn: "Why are you so opposed to change?",
              isBest: false,
              feedbackFa: "به جای پاسخ، انگیزهٔ پرسشگر را زیر سؤال می‌برد."
            },
            {
              textEn: "It’s too early to judge the trial, but we can already document who lost access on Tuesdays.",
              isBest: true,
              feedbackFa: "زمان داوری را از ثبت آسیب فعلی جدا می‌کند."
            }
          ]
        },
        {
          id: "c2-11-intent",
          promptEn: "Which expression from the exchange best conveys this intention?",
          promptFa: "کدام عبارت این منظور را می‌رساند؟ «محدودیت شواهد خودمان را به رسمیت می‌شناسم.»",
          options: [
            {
              textEn: "I wouldn’t accept that premise",
              isBest: false,
              feedbackFa: "آن پیش‌فرض را نمی‌پذیرم — بخش القایی سؤال را از دغدغهٔ واقعی جدا می‌کنم."
            },
            {
              textEn: "What I can say is",
              isBest: false,
              feedbackFa: "آنچه می‌توانم بگویم این است — دامنهٔ ادعای قابل دفاع را روشن می‌کنم."
            },
            {
              textEn: "figures alone",
              isBest: true,
              feedbackFa: "ارقام به‌تنهایی — محدودیت شواهد خودمان را به رسمیت می‌شناسم."
            }
          ]
        }
      ]
    },
    pronunciation: {
      focusFa: "به پیوند آواها و تکیه در «wouldn’t accept» و «what I can say» گوش دهید. یک بار آهسته و یک بار در سرعت مکالمه بگویید.",
      reductions: [
        {
          writtenEn: "wouldn’t accept",
          spokenLikeEn: "wouldn’t‿acCEPT",
          tipFa: "مرز دو واژه را پیوسته کنید و تکیهٔ واژگانی فعل را نگه دارید."
        },
        {
          writtenEn: "what I can say",
          spokenLikeEn: "what‿I cən SAY",
          tipFa: "در این قاب گفتاری can را سبک و say را برجسته کنید."
        }
      ],
      drillSentences: [
        "I wouldn’t accept that premise, but the loss of evening hours is a fair concern.",
        "No. What I can say is that Tuesday’s late shift will move to Thursday for six weeks.",
        "Agreed. Attendance figures alone won’t tell us whose needs we’ve missed."
      ]
    },
    roleplay: {
      instructionFa: "ابتدا بدون دیدن پاسخ نمونه به نوبت‌های طرف مقابل جواب دهید. سپس نقش‌ها را عوض کنید و با واژه‌های خودتان به توافق یا جمع‌بندی برسید.",
      roles: [
        {
          id: "c2-11-role-1",
          labelFa: "سخنگوی طرح کتابخانه",
          toneFa: "قاطع و کنترل‌شده",
          scenarioPromptFa: "نقش سخنگوی طرح کتابخانه را بازی کنید. هدف شما رد پیش‌فرض نادرست و پاسخ به نگرانی معتبر بدون طفره رفتن است.",
          turns: [
            {
              partnerEn: "When did your team decide that evening readers no longer matter?",
              hintFa: "بخش القایی سؤال را از دغدغهٔ واقعی جدا می‌کنم.",
              sampleReplyEn: "I wouldn’t accept that premise, but the loss of evening hours is a fair concern."
            },
            {
              partnerEn: "So can you guarantee that nobody will be worse off?",
              hintFa: "دامنهٔ ادعای قابل دفاع را روشن می‌کنم.",
              sampleReplyEn: "No. What I can say is that Tuesday’s late shift will move to Thursday for six weeks."
            },
            {
              partnerEn: "That’s little comfort to someone who works Thursdays.",
              hintFa: "محدودیت شواهد خودمان را به رسمیت می‌شناسم.",
              sampleReplyEn: "Agreed. Attendance figures alone won’t tell us whose needs we’ve missed."
            },
            {
              partnerEn: "Will people who can’t come in still get a say?",
              hintFa: "بله. تلفنی نظر می‌گیریم و پیش از بازبینی خلاصه‌اش را منتشر می‌کنیم.",
              sampleReplyEn: "Yes. We’ll take comments by phone and publish a summary before the review."
            }
          ]
        },
        {
          id: "c2-11-role-2",
          labelFa: "مصاحبه‌گر برنامهٔ محلی",
          toneFa: "محدود به اطلاعات قطعی",
          scenarioPromptFa: "این بار شما مصاحبه‌گر برنامهٔ محلی هستید. گفت‌وگو را با جملهٔ «When did your team decide that evening readers no longer matter?» آغاز کنید. در پایان راه دیگری پیشنهاد دهید.",
          turns: [
            {
              partnerEn: "I wouldn’t accept that premise, but the loss of evening hours is a fair concern.",
              hintFa: "پس می‌توانید تضمین کنید که هیچ‌کس متضرر نمی‌شود؟",
              sampleReplyEn: "So can you guarantee that nobody will be worse off?"
            },
            {
              partnerEn: "No. What I can say is that Tuesday’s late shift will move to Thursday for six weeks.",
              hintFa: "برای کسی که پنجشنبه‌ها کار می‌کند دلگرمی چندانی نیست.",
              sampleReplyEn: "That’s little comfort to someone who works Thursdays."
            },
            {
              partnerEn: "Agreed. Attendance figures alone won’t tell us whose needs we’ve missed.",
              hintFa: "کسانی که نمی‌توانند حضوری بیایند هم می‌توانند نظر بدهند؟",
              sampleReplyEn: "Will people who can’t come in still get a say?"
            }
          ]
        }
      ]
    },
    independentTask: {
      taskFa: "یک مصاحبهٔ رادیویی با سه پرسش جهت‌دار دربارهٔ حذف یک برنامهٔ عصرانه اجرا کنید. یک پاسخ را برای مخاطب آسیب‌دیده بازنویسی کنید و توضیح دهید چه چیزی در لحن تغییر کرد.",
      targetMinutes: 12,
      checklistFa: [
        "پیش‌فرض هر سؤال را بدون حمله مشخص کردم.",
        "پاسخ مستقیم و محدودیت داده را کنار هم آوردم.",
        "مسیر مشارکت فرد غایب را توضیح دادم."
      ]
    },
    notebookTemplate: {
      situation: "پرسش و پاسخ زنده پس از معرفی طرح آزمایشی یک کتابخانه",
      relationship: "مصاحبه‌گر برنامهٔ محلی و سخنگوی طرح کتابخانه",
      goal: "رد پیش‌فرض نادرست و پاسخ به نگرانی معتبر بدون طفره رفتن",
      naturalPhrase: "figures alone",
      tone: "خودانتقادی",
      nonverbal: "پس از پاسخ منفی یک مکث کوتاه بگذارید. نگاهتان را هنگام ارائهٔ راه پیگیری از پرسشگر به جمع برگردانید.",
      impliedMeaning: "محدودیت شواهد خودمان را به رسمیت می‌شناسم.",
      culturalDifference: "در فارسی و انگلیسی مقدمهٔ بلند ممکن است نشانهٔ احتیاط باشد. در مصاحبهٔ زنده، دیر رسیدن به پاسخ اصلی ممکن است طفره رفتن تلقی شود.",
      exceptionsAndDiversity: "گفت‌وگو با یک مراجعه‌کنندهٔ ناراضی در خلوت شاید به شنیدن تجربهٔ فردی پیش از توضیح سیاست نیاز داشته باشد."
    }
  },
  {
    id: "c2-12",
    level: "C2",
    lessonNumber: 12,
    globalNumber: 84,
    subGroupFa: "تغییر لحن و مدیریت چند مخاطب",
    titleFa: "ترمیم سوءتفاهم از مهمانی تا تریبون",
    titleEn: "Repairing a Misunderstanding Across Settings",
    culturalThemes: [
      "social-relations",
      "work-culture",
      "media-culture"
    ],
    situation: {
      settingFa: "پشت صحنهٔ مراسم جمع‌آوری کمک پس از نقل یک گفت‌وگوی غیررسمی",
      relationshipFa: "هنرمند دعوت‌شده و مجری و مسئول هماهنگی برنامه",
      goalFa: "پس گرفتن نسبت نادرست، حفظ حریم گفت‌وگوی خصوصی و بازسازی اعتماد عمومی",
      summaryFa: "سخن احتمالی هنرمندی در یک مهمانی به عنوان حضور قطعی منتشر شده است. اولین اصلاحیهٔ پیشنهادی هم هنوز این احتمال را القا می‌کند.",
      dialogue: [
        {
          speaker: "Casey",
          roleFa: "هنرمند دعوت‌شده",
          textEn: "I said I’d be open to a conversation. The program lists me as a confirmed speaker.",
          translationFa: "گفتم آمادگی گفت‌وگو دارم. در برنامه نامم به عنوان سخنران قطعی آمده است."
        },
        {
          speaker: "Jordan",
          roleFa: "مجری و مسئول هماهنگی برنامه",
          textEn: "I read too much into what you said at dinner. That was my mistake.",
          translationFa: "از حرفتان سر شام بیش از حد برداشت کردم. اشتباه من بود.",
          toneNoteFa: "مسئولانه"
        },
        {
          speaker: "Casey",
          roleFa: "هنرمند دعوت‌شده",
          textEn: "I’d appreciate a correction, but I’d rather our conversation stayed private.",
          translationFa: "ممنون می‌شوم اصلاح کنید، ولی ترجیح می‌دهم گفت‌وگوی خودمان خصوصی بماند."
        },
        {
          speaker: "Jordan",
          roleFa: "مجری و مسئول هماهنگی برنامه",
          textEn: "Would it sit well with you if I simply said the listing was premature?",
          translationFa: "اگر فقط بگویم درج نام زودهنگام بوده، برایتان پذیرفتنی است؟",
          toneNoteFa: "مشورت‌جویانه"
        },
        {
          speaker: "Casey",
          roleFa: "هنرمند دعوت‌شده",
          textEn: "Premature still suggests I’m likely to accept. I haven’t made that decision.",
          translationFa: "زودهنگام هنوز القا می‌کند احتمالاً می‌پذیرم. هنوز تصمیمی نگرفته‌ام."
        },
        {
          speaker: "Jordan",
          roleFa: "مجری و مسئول هماهنگی برنامه",
          textEn: "Then I’ll say we listed you in error and retract the announcement without qualification.",
          translationFa: "پس می‌گویم نامتان را به اشتباه درج کردیم و اطلاعیه را بی‌قیدوشرط پس می‌گیرم.",
          toneNoteFa: "رسمی و قاطع"
        },
        {
          speaker: "Casey",
          roleFa: "هنرمند دعوت‌شده",
          textEn: "That would work. Please make sure the online program changes too.",
          translationFa: "این مناسب است. لطفاً مطمئن شوید برنامهٔ اینترنتی هم تغییر می‌کند."
        },
        {
          speaker: "Jordan",
          roleFa: "مجری و مسئول هماهنگی برنامه",
          textEn: "I’ll update it before I go onstage and send you the corrected link.",
          translationFa: "پیش از رفتن روی صحنه اصلاحش می‌کنم و پیوند درست را برایتان می‌فرستم."
        }
      ],
      observationQuestionFa: "وقتی جردن می‌گوید «read too much into»، چه انتظاری دارد؟ از جملهٔ قبل یا بعد شاهد بیاورید."
    },
    functionalPhrases: [
      {
        phraseEn: "read too much into",
        meaningFa: "بیش از اندازه از چیزی برداشت کردن",
        toneFa: "مسئولانه",
        impliedMeaningFa: "برداشت خودم را منشأ خطا می‌دانم و آن را به گوینده نسبت نمی‌دهم.",
        exampleEn: "I read too much into what you said at dinner. That was my mistake."
      },
      {
        phraseEn: "sit well with you",
        meaningFa: "با نظر شما سازگار بودن",
        toneFa: "مشورت‌جویانه",
        impliedMeaningFa: "پیش از بیان عمومی می‌خواهم از پذیرفتنی بودن عبارت مطمئن شوم.",
        exampleEn: "Would it sit well with you if I simply said the listing was premature?"
      },
      {
        phraseEn: "without qualification",
        meaningFa: "بدون قید و تبصره",
        toneFa: "رسمی و قاطع",
        impliedMeaningFa: "در اصلاحیه جایی برای القای موافقت احتمالی باقی نمی‌گذارم.",
        exampleEn: "Then I’ll say we listed you in error and retract the announcement without qualification."
      }
    ],
    culturalContext: {
      coreNormFa: "ابراز آمادگی برای گفت‌وگو با تعهد به حضور فرق دارد. یک اصلاحیهٔ دقیق باید همان مخاطبانی را پوشش دهد که ادعای اولیه به آن‌ها رسیده بود.",
      expectationsFa: "توافق بر سر متن دقیق اصلاحیه را از رضایت به نقل گفت‌وگوی خصوصی جدا کنید.",
      nonverbalFa: "در گفت‌وگوی خصوصی صدای خود را پایین بیاورید. پشت تریبون پس از اصلاحیه مکث کنید و وارد جزئیات گفت‌وگو نشوید.",
      persianContrastFa: "«در خدمتتان هستم» گاهی حسن نیت را می‌رساند. پیش از درج نام در هر زبانی تأیید روشن برای همان نقش بگیرید.",
      exceptionsFa: "ممکن است فرد بخواهد خودش بیانیه بدهد. دربارهٔ گوینده، متن و زمان انتشار جداگانه توافق کنید.",
      quiz: [
        {
          id: "c2-12-response",
          promptEn: "Which public correction honors both accuracy and privacy?",
          promptFa: "کدام اصلاحیه هم دقیق است و هم حریم را حفظ می‌کند؟",
          options: [
            {
              textEn: "Casey will probably join us another time.",
              isBest: false,
              feedbackFa: "به جای اصلاح ادعای اول حدس تازه‌ای مطرح می‌کند."
            },
            {
              textEn: "We listed Casey Lee in error. We retract that announcement and have corrected the program.",
              isBest: true,
              feedbackFa: "مسئولیت با برگزارکننده می‌ماند و اطلاعات خصوصی منتشر نمی‌شود."
            },
            {
              textEn: "Casey has backed out after a private dinner conversation.",
              isBest: false,
              feedbackFa: "انصراف از تعهدی را القا می‌کند که هرگز وجود نداشت."
            }
          ]
        },
        {
          id: "c2-12-intent",
          promptEn: "Which expression from the exchange best conveys this intention?",
          promptFa: "کدام عبارت این منظور را می‌رساند؟ «برداشت خودم را منشأ خطا می‌دانم و آن را به گوینده نسبت نمی‌دهم.»",
          options: [
            {
              textEn: "read too much into",
              isBest: true,
              feedbackFa: "بیش از اندازه از چیزی برداشت کردن — برداشت خودم را منشأ خطا می‌دانم و آن را به گوینده نسبت نمی‌دهم."
            },
            {
              textEn: "sit well with you",
              isBest: false,
              feedbackFa: "با نظر شما سازگار بودن — پیش از بیان عمومی می‌خواهم از پذیرفتنی بودن عبارت مطمئن شوم."
            },
            {
              textEn: "without qualification",
              isBest: false,
              feedbackFa: "بدون قید و تبصره — در اصلاحیه جایی برای القای موافقت احتمالی باقی نمی‌گذارم."
            }
          ]
        }
      ]
    },
    pronunciation: {
      focusFa: "به پیوند آواها و تکیه در «read too much into» و «in error» گوش دهید. یک بار آهسته و یک بار در سرعت مکالمه بگویید.",
      reductions: [
        {
          writtenEn: "read too much into",
          spokenLikeEn: "red too MUCH‿into",
          tipFa: "read در این جمله گذشته است. واکهٔ آن مانند red شنیده می‌شود."
        },
        {
          writtenEn: "in error",
          spokenLikeEn: "in‿ER-ror",
          tipFa: "پیش از عبارت مکث نکنید تا مسئولیت جمله تکه‌تکه نشود."
        }
      ],
      drillSentences: [
        "I read too much into what you said at dinner. That was my mistake.",
        "Would it sit well with you if I simply said the listing was premature?",
        "Then I’ll say we listed you in error and retract the announcement without qualification."
      ]
    },
    roleplay: {
      instructionFa: "ابتدا بدون دیدن پاسخ نمونه به نوبت‌های طرف مقابل جواب دهید. سپس نقش‌ها را عوض کنید و با واژه‌های خودتان به توافق یا جمع‌بندی برسید.",
      roles: [
        {
          id: "c2-12-role-1",
          labelFa: "مجری و مسئول هماهنگی برنامه",
          toneFa: "مسئولانه",
          scenarioPromptFa: "نقش مجری و مسئول هماهنگی برنامه را بازی کنید. هدف شما پس گرفتن نسبت نادرست، حفظ حریم گفت‌وگوی خصوصی و بازسازی اعتماد عمومی است.",
          turns: [
            {
              partnerEn: "I said I’d be open to a conversation. The program lists me as a confirmed speaker.",
              hintFa: "برداشت خودم را منشأ خطا می‌دانم و آن را به گوینده نسبت نمی‌دهم.",
              sampleReplyEn: "I read too much into what you said at dinner. That was my mistake."
            },
            {
              partnerEn: "I’d appreciate a correction, but I’d rather our conversation stayed private.",
              hintFa: "پیش از بیان عمومی می‌خواهم از پذیرفتنی بودن عبارت مطمئن شوم.",
              sampleReplyEn: "Would it sit well with you if I simply said the listing was premature?"
            },
            {
              partnerEn: "Premature still suggests I’m likely to accept. I haven’t made that decision.",
              hintFa: "در اصلاحیه جایی برای القای موافقت احتمالی باقی نمی‌گذارم.",
              sampleReplyEn: "Then I’ll say we listed you in error and retract the announcement without qualification."
            },
            {
              partnerEn: "That would work. Please make sure the online program changes too.",
              hintFa: "پیش از رفتن روی صحنه اصلاحش می‌کنم و پیوند درست را برایتان می‌فرستم.",
              sampleReplyEn: "I’ll update it before I go onstage and send you the corrected link."
            }
          ]
        },
        {
          id: "c2-12-role-2",
          labelFa: "هنرمند دعوت‌شده",
          toneFa: "مشورت‌جویانه",
          scenarioPromptFa: "این بار شما هنرمند دعوت‌شده هستید. گفت‌وگو را با جملهٔ «I said I’d be open to a conversation. The program lists me as a confirmed speaker.» آغاز کنید. در پایان راه دیگری پیشنهاد دهید.",
          turns: [
            {
              partnerEn: "I read too much into what you said at dinner. That was my mistake.",
              hintFa: "ممنون می‌شوم اصلاح کنید، ولی ترجیح می‌دهم گفت‌وگوی خودمان خصوصی بماند.",
              sampleReplyEn: "I’d appreciate a correction, but I’d rather our conversation stayed private."
            },
            {
              partnerEn: "Would it sit well with you if I simply said the listing was premature?",
              hintFa: "زودهنگام هنوز القا می‌کند احتمالاً می‌پذیرم. هنوز تصمیمی نگرفته‌ام.",
              sampleReplyEn: "Premature still suggests I’m likely to accept. I haven’t made that decision."
            },
            {
              partnerEn: "Then I’ll say we listed you in error and retract the announcement without qualification.",
              hintFa: "این مناسب است. لطفاً مطمئن شوید برنامهٔ اینترنتی هم تغییر می‌کند.",
              sampleReplyEn: "That would work. Please make sure the online program changes too."
            }
          ]
        }
      ]
    },
    independentTask: {
      taskFa: "از یک گفت‌وگوی شام شروع کنید. بعد در نقش مجری با هنرمند مذاکره کنید، متن برنامه را برای همکار اصلاح کنید، اعلام عمومی کوتاهی بخوانید و به پرسش خبرنگار دربارهٔ علت پاسخ دهید. سرانجام اختلاف لحن پنج بخش را تحلیل کنید.",
      targetMinutes: 12,
      checklistFa: [
        "میان تمایل و تعهد مرز گذاشتم.",
        "هر دو مسیر انتشار را اصلاح کردم.",
        "در پاسخ به خبرنگار از نقل گفت‌وگوی خصوصی خودداری کردم."
      ]
    },
    notebookTemplate: {
      situation: "پشت صحنهٔ مراسم جمع‌آوری کمک پس از نقل یک گفت‌وگوی غیررسمی",
      relationship: "هنرمند دعوت‌شده و مجری و مسئول هماهنگی برنامه",
      goal: "پس گرفتن نسبت نادرست، حفظ حریم گفت‌وگوی خصوصی و بازسازی اعتماد عمومی",
      naturalPhrase: "read too much into",
      tone: "مسئولانه",
      nonverbal: "در گفت‌وگوی خصوصی صدای خود را پایین بیاورید. پشت تریبون پس از اصلاحیه مکث کنید و وارد جزئیات گفت‌وگو نشوید.",
      impliedMeaning: "برداشت خودم را منشأ خطا می‌دانم و آن را به گوینده نسبت نمی‌دهم.",
      culturalDifference: "«در خدمتتان هستم» گاهی حسن نیت را می‌رساند. پیش از درج نام در هر زبانی تأیید روشن برای همان نقش بگیرید.",
      exceptionsAndDiversity: "ممکن است فرد بخواهد خودش بیانیه بدهد. دربارهٔ گوینده، متن و زمان انتشار جداگانه توافق کنید."
    }
  },
];

export const C2_CAPSTONE: CultureCapstoneProject = {
  "id": "c2-capstone",
  "level": "C2",
  "titleFa": "یک پیشنهاد و شش مخاطب",
  "titleEn": "One Proposal, Six Audiences",
  "summaryFa": "پیشنهاد افزایش ساعت کار کتابخانه را برای شش مخاطب مطرح کنید. هستهٔ پیام ثابت بماند و میزان رسمیت و صراحت را تغییر دهید.",
  "durationFa": "۳۰ تا ۴۰ دقیقه",
  "scenarios": [
    {
      "id": "c2-cap-01",
      "titleFa": "مصاحبهٔ حرفه‌ای",
      "settingFa": "مصاحبه برای هماهنگی برنامه‌های محلی",
      "rolesFa": "متقاضی و مدیر کتابخانه",
      "keyExpressionsEn": [
        "What drew me to this role was…",
        "I’d start by listening to…"
      ],
      "culturalFocusFa": "اعتمادبه‌نفس همراه با تواضع",
      "promptFa": "پیشنهادتان را به تجربه‌ای مشخص پیوند دهید. روشن کنید کدام بخش نیاز به بررسی دارد."
    },
    {
      "id": "c2-cap-02",
      "titleFa": "جلسهٔ کاری",
      "settingFa": "بررسی هزینهٔ اضافه‌کاری",
      "rolesFa": "مدیر و نمایندهٔ کارکنان",
      "keyExpressionsEn": [
        "Before we commit to a permanent change…",
        "Could we pilot this on Thursdays?"
      ],
      "culturalFocusFa": "پیشنهاد مشروط و مذاکره",
      "promptFa": "یک دورهٔ آزمایشی محدود پیشنهاد دهید. دربارهٔ شرایط توقف و معیار موفقیت توافق کنید."
    },
    {
      "id": "c2-cap-03",
      "titleFa": "مهمانی",
      "settingFa": "گفت‌وگو کنار میز پذیرایی",
      "rolesFa": "دو همسایه",
      "keyExpressionsEn": [
        "I was wondering how you’d feel about…",
        "Anyway, enough shop talk."
      ],
      "culturalFocusFa": "تشخیص نشانه‌های پایان بحث",
      "promptFa": "موضوع را خودمانی مطرح کنید. وقتی همسایه پاسخ‌های کوتاه می‌دهد، بدون اصرار موضوع را عوض کنید."
    },
    {
      "id": "c2-cap-04",
      "titleFa": "بحث فرهنگی",
      "settingFa": "نشست چند نسل از اعضا",
      "rolesFa": "مجری و دو عضو",
      "keyExpressionsEn": [
        "Whose perspective might we be missing?",
        "I’d hesitate to generalize from that."
      ],
      "culturalFocusFa": "پرهیز از تعمیم تجربهٔ فردی",
      "promptFa": "دو تجربهٔ متفاوت از فضای عمومی را کنار هم بگذارید. به یک دیدگاه غایب اشاره کنید و پرسشی باز بپرسید."
    },
    {
      "id": "c2-cap-05",
      "titleFa": "اختلاف نظر",
      "settingFa": "اعتراض به تغییر برنامهٔ کارکنان",
      "rolesFa": "کارمند و هماهنگ‌کننده",
      "keyExpressionsEn": [
        "I can see why that landed badly.",
        "Let me rephrase what I meant."
      ],
      "culturalFocusFa": "ترمیم برداشت ناخواسته",
      "promptFa": "مخاطب فکر می‌کند نگرانی او را بی‌اهمیت دانسته‌اید. اثر حرفتان را بپذیرید، منظورتان را بازگو کنید و یک اصلاح عملی پیشنهاد دهید."
    },
    {
      "id": "c2-cap-06",
      "titleFa": "سخنرانی عمومی",
      "settingFa": "جلسهٔ انجمن محله",
      "rolesFa": "سخنران و ساکنان",
      "keyExpressionsEn": [
        "Picture a student finishing a late shift.",
        "What we’re asking for tonight is…"
      ],
      "culturalFocusFa": "روایت کوتاه و درخواست دقیق",
      "promptFa": "در دو دقیقه با مثالی فرضی آغاز کنید. هزینه و محدودیت را بگویید و با دعوتی مشخص برای مشارکت پایان دهید."
    }
  ],
  "checklistFa": [
    "در هر شش اجرا پیشنهاد اصلی را ثابت نگه داشتم.",
    "تفاوت لحن سه مخاطب را با مثال توضیح دادم.",
    "برداشت نادرست را بدون سرزنش اصلاح کردم.",
    "دادهٔ واقعی و مثال فرضی را جدا کردم."
  ]
};
