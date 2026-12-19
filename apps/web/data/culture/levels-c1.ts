import type { CultureCapstoneProject, CultureLesson } from "./types";

export const C1_CULTURE_LESSONS: CultureLesson[] = [
  {
    id: "c1-01",
    level: "C1",
    lessonNumber: 1,
    globalNumber: 59,
    subGroupFa: "کاربردشناسی و ارتباط پیشرفته",
    titleFa: "Pragmatics و معنی ضمنی",
    titleEn: "Indirectness & Implied Meaning",
    culturalThemes: ["politeness", "work-culture", "social-relations"],
    situation: {
      settingFa:
        "جلسهٔ مرور پیشنهاد همکاری در یک شرکت فناوری در سیاتل پس از ارائهٔ یک طرح جاه‌طلبانه",
      relationshipFa:
        "مدیر محصول ارشد آمریکایی و مشاور خارجی (رابطهٔ حرفه‌ای با حفظ احترام متقابل)",
      goalFa:
        "تشخیص رد مؤدبانه، کم‌گویی (understatement) و منظور واقعی پشت عبارت‌های ظاهراً مثبت",
      summaryFa:
        "در فرهنگ حرفه‌ای آمریکا، بسیاری از مخالفت‌ها و تردیدها در قالب تحسین‌های محتاطانه و عبارت‌های نرم بیان می‌شوند. اگر فقط به ترجمهٔ لغوی جمله‌ها تکیه کنید، ممکن است یک «نه» محترمانه یا هشدار جدی را به‌اشتباه «بله» برداشت کنید.",
      dialogue: [
        {
          speaker: "Elena",
          roleFa: "مشاور پروژه",
          textEn:
            "So, given the Q3 roadmap, we think rebuilding the entire analytics stack in six weeks is totally doable.",
          translationFa:
            "بنابراین با توجه به نقشهٔ راه فصل سوم، فکر می‌کنیم بازسازی کل زیرساخت تحلیل داده در شش هفته کاملاً شدنی است.",
          toneNoteFa: "پرانرژی و مطمئن، کمی خوش‌بینانه نسبت به زمان‌بندی",
        },
        {
          speaker: "Marcus",
          roleFa: "مدیر محصول ارشد",
          textEn:
            "That's certainly an ambitious timeline. I love the energy behind it, though engineering might have a few thoughts on that scope.",
          translationFa:
            "این قطعاً زمان‌بندی بلندپروازانه‌ای است. انرژی پشت این ایده را دوست دارم، هرچند تیم مهندسی احتمالاً نظرهایی دربارهٔ این دامنهٔ کار داشته باشد.",
          toneNoteFa:
            "ظاهراً مثبت اما حاوی هشدار جدی؛ «ambitious timeline» در اینجا یعنی غیرواقع‌بینانه و «a few thoughts» یعنی مخالفت سنگین.",
        },
        {
          speaker: "Elena",
          roleFa: "مشاور پروژه",
          textEn:
            "Right—I hear you. Are you saying the six-week target feels unrealistic, or is it more about competing priorities?",
          translationFa:
            "درست است، منظورتان را می‌گیرم. منظورتان این است که هدف شش‌هفته‌ای غیرواقع‌بینانه به نظر می‌رسد یا بیشتر بحث اولویت‌های موازی است؟",
          toneNoteFa:
            "هوشمندانه و مستقیم اما محترمانه؛ معنی ضمنی را بدون ایجاد حالت تدافعی روی میز می‌آورد.",
        },
        {
          speaker: "Marcus",
          roleFa: "مدیر محصول ارشد",
          textEn:
            "Honestly, a bit of both. If we want leadership to sign off, we'd probably want to phase this out rather than pitch an all-or-nothing overhaul.",
          translationFa:
            "راستش کمی از هر دو. اگر می‌خواهیم مدیران ارشد تأیید کنند، احتمالاً بهتر است این کار را مرحله‌بندی کنیم تا اینکه یک بازسازی همه‌یاهیچ پیشنهاد بدهیم.",
          toneNoteFa:
            "«we'd probably want to» در زبان کاری آمریکا یک توصیهٔ قاطع و تقریباً شرط تأیید است، نه صرفاً یک احتمال.",
        },
        {
          speaker: "Elena",
          roleFa: "مشاور پروژه",
          textEn:
            "That makes total sense. Let me rework the proposal into a phased rollout and circle back by Thursday.",
          translationFa:
            "کاملاً منطقی است. اجازه بدهید پیشنهاد را به‌صورت اجرای مرحله‌ای بازنویسی کنم و تا پنج‌شنبه برگردم و مطرحش کنم.",
          toneNoteFa: "حرفه‌ای، انعطاف‌پذیر و هم‌راستا با سیگنال ضمنی مدیر",
        },
      ],
      observationQuestionFa:
        "به عبارت‌های «ambitious timeline»، «a few thoughts» و «we'd probably want to» توجه کنید؛ اگر کسی این‌ها را لغت‌به‌لغت ترجمه کند، چه اشتباه ارتباطی بزرگی رخ می‌دهد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "That's certainly an ambitious approach.",
        meaningFa: "این قطعاً رویکرد بلندپروازانه‌ای است.",
        toneFa: "محترمانه، محتاط و غیرمستقیم",
        impliedMeaningFa:
          "در بافت کاری آمریکا معمولاً یعنی «به نظر من این طرح زیادی پیچیده، پرریسک یا غیرواقع‌بینانه است».",
        exampleEn:
          "Launching in four markets at once is certainly an ambitious approach—have we stress-tested support capacity?",
      },
      {
        phraseEn: "I'm not sure that's the direction we want to go right now.",
        meaningFa: "مطمئن نیستم این مسیری باشد که الان می‌خواهیم برویم.",
        toneFa: "دیپلماتیک و قاطع (رد مؤدبانه)",
        impliedMeaningFa:
          "معادل حرفه‌ای «نه، این پیشنهاد رد است» بدون بستن درِ رابطه یا تحقیر ایده‌پرداز.",
        exampleEn:
          "Thanks for putting this together, though I'm not sure that's the direction we want to go right now.",
      },
      {
        phraseEn: "Just to make sure I'm reading you right...",
        meaningFa: "فقط برای اینکه مطمئن شوم منظورتان را درست می‌گیرم...",
        toneFa: "شفاف‌ساز، حرفه‌ای و غیرتهاجمی",
        impliedMeaningFa:
          "ابزار طلایی سطح C1 برای بیرون کشیدن معنی ضمنی و چک کردن منظور واقعی بدون متهم کردن طرف مقابل به مبهم‌گویی.",
        exampleEn:
          "Just to make sure I'm reading you right, are you recommending we pause the redesign until Q4?",
      },
      {
        phraseEn: "We might want to revisit that down the road.",
        meaningFa: "شاید بخواهیم در آینده دوباره به این موضوع برگردیم.",
        toneFa: "نرم، آینده‌محور و غیرمستقیم",
        impliedMeaningFa:
          "اغلب به معنی «الان روی این کار نمی‌کنیم و احتمالاً اولویت ندارد»؛ نباید آن را قول قطعی برای اجرا دانست.",
        exampleEn:
          "It's an intriguing feature, and we might want to revisit that down the road once core stability improves.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "اگرچه فرهنگ آمریکا در مقایسه با برخی فرهنگ‌های شرق آسیا «کم‌بافت» (low-context) تلقی می‌شود، در محیط‌های حرفه‌ای، دانشگاهی و اجتماعی طبقهٔ متوسط، «حفظ چهرهٔ مثبت» (positive face) اهمیت زیادی دارد. به همین دلیل انتقاد، تردید و رد درخواست اغلب با understatement (کم‌گویی)، hedging (نرم‌کننده‌ها مثل kind of / might / a bit) و تحسین اولیه همراه است.",
      expectationsFa:
        "از یک گویندهٔ مسلط انتظار می‌رود هم بتواند سیگنال‌های غیرمستقیم طرف مقابل را رمزگشایی کند (و در صورت ابهام محترمانه شفاف‌سازی بخواهد) و هم خودش در موقعیت‌های حساس، به‌جای جمله‌های تند و صفر و صدی، از لایه‌های نرم‌کنندهٔ مناسب استفاده کند.",
      nonverbalFa:
        "در پیام‌های غیرمستقیم، لحن صدا، مکث کوتاه پیش از «though» یا «however»، بالا رفتن جزئی ابروها یا پایین آوردن آهنگ جمله در پایان عبارت («That's... interesting.») کلید اصلی تشخیص منظور واقعی است.",
      persianContrastFa:
        "در فارسی نیز غیرمستقیم‌گویی و تعارف بسیار رایج است، اما کدهای آن متفاوت است. در فارسی ممکن است رد درخواست با «انشاءالله خبرتان می‌دهم» یا «حالا ببینیم چه می‌شود» بیان شود؛ در انگلیسی آمریکایی، تحسین ظاهری («I love where your head's at, though...») یا برچسب‌هایی مثل «interesting / ambitious / bold» همان نقش را بازی می‌کنند. اشتباه رایج فارسی‌زبانان این است که تحسین اول جملهٔ آمریکایی را تأیید واقعی تصور می‌کنند.",
      exceptionsFa:
        "میزان غیرمستقیم‌گویی در آمریکا یکسان نیست: در نیویورک و شمال شرق آمریکا (به‌ویژه در امور مالی و حقوقی) لحن‌ها بسیار مستقیم‌تر است؛ در حالی که در غرب میانه (Midwest Nice)، جنوب آمریکا و برخی شرکت‌های فناوری ساحل غربی، رد کردن‌ها و نارضایتی‌ها بسیار پوشیده‌تر بیان می‌شوند.",
      quiz: [
        {
          id: "c1-01-q1",
          promptEn:
            "After your presentation, a senior director smiles and says: 'There's a lot to unpack here—we should definitely take this offline and see if it aligns with leadership's priorities.' What is the most accurate pragmatic reading?",
          promptFa:
            "پس از ارائه‌تان، یک مدیر ارشد لبخند می‌زند و می‌گوید: «موارد زیادی برای بررسی هست—حتماً باید خارج از این جلسه روی آن صحبت کنیم تا ببینیم با اولویت‌های مدیران هماهنگ است یا نه.» دقیق‌ترین برداشت کاربردشناختی چیست؟",
          options: [
            {
              textEn:
                "They loved the pitch and want to approve it privately right after the meeting.",
              isBest: false,
              feedbackFa:
                "نادرست؛ عبارت «take this offline» و «see if it aligns» نشانهٔ تأیید نیست، بلکه معمولاً برای متوقف کردن بحث در جمع و بررسی تردیدهای جدی به کار می‌رود.",
            },
            {
              textEn:
                "They have reservations or concerns they don't want to air publicly, and approval is far from guaranteed.",
              isBest: true,
              feedbackFa:
                "دقیق است! مدیر برای حفظ اعتبار شما در جمع و مدیریت زمان جلسه، انتقاد یا مخالفت احتمالی را به گفت‌وگوی خصوصی منتقل کرده است.",
            },
            {
              textEn:
                "They didn't understand your English and want you to email the slides again.",
              isBest: false,
              feedbackFa:
                "نادرست؛ «a lot to unpack» به پیچیدگی یا محل بحث بودن محتوای پیشنهادی اشاره دارد، نه به مشکل زبانی.",
            },
          ],
        },
        {
          id: "c1-01-q2",
          promptEn:
            "You sense a colleague is politely hedging instead of directly rejecting your proposed deadline. Which follow-up clarifies the implied meaning most professionally?",
          promptFa:
            "حس می‌کنید همکارتان به‌جای رد مستقیم ددلاین پیشنهادی شما، در حال نرم‌گویی و طفره رفتن مؤدبانه است. کدام پیگیری منظور ضمنی را حرفه‌ای‌تر شفاف می‌کند؟",
          options: [
            {
              textEn:
                "Stop beating around the bush and just tell me if it's a no.",
              isBest: false,
              feedbackFa:
                "خیلی تند و تقابلی است؛ ممکن است همکار را در موضع دفاعی شدید قرار دهد و رابطهٔ کاری را آسیب بزند.",
            },
            {
              textEn:
                "Awesome, so I'll put you down for Friday since you didn't say no.",
              isBest: false,
              feedbackFa:
                "نادیده گرفتن عمدی سیگنال غیرمستقیم در محیط کار آمریکایی باعث بی‌اعتمادی و اصطکاک پنهان می‌شود.",
            },
            {
              textEn:
                "Just to make sure I'm reading you right—does Friday feel tight with everything else on your plate?",
              isBest: true,
              feedbackFa:
                "عالی! این جمله فضای امنی برای بیان صادقانهٔ محدودیت ایجاد می‌کند و به همکار نشان می‌دهد شما ظرافت‌های ارتباطی را می‌فهمید.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "آهنگ افتان-خیزان (fall-rise intonation) در کم‌گویی و تردید؛ این الگو در انگلیسی آمریکایی سیگنال اصلی «اما...» یا معنی ناگفته است.",
      reductions: [
        {
          writtenEn: "I'm not sure that's gonna work",
          spokenLikeEn: "I'm not shur that's gunna work",
          tipFa:
            "کشش ملایم روی «not sure» با کمی اوج و فرود آهنگ نشان می‌دهد مخالفت مؤدبانه در راه است.",
        },
        {
          writtenEn: "We'd probably want to phase this out",
          spokenLikeEn: "We'd prah-blee wanna phase this out",
          tipFa:
            "«probably» در گفتار طبیعی آمریکایی دوهجایی («prah-blee») و «want to» به صورت «wanna» ادا می‌شود تا لحن خشک و دستوری نباشد.",
        },
        {
          writtenEn: "That's certainly an ambitious timeline",
          spokenLikeEn: "That's cer-tn-lee an am-BI-shus timeline",
          tipFa:
            "تأکید روی هجای «BI» همراه با مکث بسیار کوتاه قبل از صفت، سیگنال طعنه یا هشدار نرم است.",
        },
      ],
      drillSentences: [
        "That's certainly an ambitious timeline, though engineering might push back a bit.",
        "Just to make sure I'm reading you right, are we putting this on hold for now?",
        "I appreciate the thought behind it, I'm just not sure it fits our current bandwidth.",
      ],
    },
    roleplay: {
      instructionFa:
        "در هر دو نقش، هم معنی ضمنی طرف مقابل را کشف کنید و هم خودتان از لحن متوازن و حرفه‌ای بدون تندی یا ساده‌لوحی استفاده کنید.",
      roles: [
        {
          id: "c1-01-r1",
          labelFa: "نقش ۱: خواندن سیگنال‌های غیرمستقیم مدیر در جلسه",
          toneFa: "حرفه‌ای، دقیق و شفاف‌ساز",
          scenarioPromptFa:
            "پیشنهاد بودجهٔ جدیدتان را داده‌اید و مدیرتان با عبارت‌های پوشیده پاسخ می‌دهد. منظور واقعی را بیرون بکشید و پیشنهاد را اصلاح کنید.",
          turns: [
            {
              partnerEn:
                "It's definitely a bold ask, especially given how lean Q4 is looking.",
              hintFa:
                "تشخیص دهید که «bold ask» یعنی بودجه زیادی بالاست؛ محترمانه شفاف‌سازی بخواهید.",
              sampleReplyEn:
                "I hear you—just to make sure I'm reading you right, would a scaled-down pilot fit Q4 constraints better?",
            },
            {
              partnerEn:
                "Yeah, a pilot would probably be an easier sell with finance right now.",
              hintFa:
                "پیشنهاد مرحله‌بندی بدهید و بپرسید چه سقفی برای تیم مالی قابل قبول‌تر است.",
              sampleReplyEn:
                "That makes sense. Do you have a rough ceiling in mind so I can scope a leaner phase one?",
            },
            {
              partnerEn:
                "If we keep it under twenty grand, I can champion it on Monday.",
              hintFa:
                "قدردانی کنید و قدم بعدی مشخص با زمان تحویل بدهید.",
              sampleReplyEn:
                "Really appreciate the guidance. I'll revise the numbers under twenty thousand and send it over by Friday noon.",
            },
          ],
        },
        {
          id: "c1-01-r2",
          labelFa: "نقش ۲: رد مؤدبانهٔ یک درخواست اجتماعی/کاری بدون شکستن رابطه",
          toneFa: "گرم، محترمانه اما مرزبندی‌شده",
          scenarioPromptFa:
            "یکی از آشنایان حرفه‌ای از شما می‌خواهد رایگان در رویدادش سخنرانی و مشاورهٔ گسترده بدهید، اما ظرفیتش را ندارید.",
          turns: [
            {
              partnerEn:
                "We'd love to have you lead a three-hour workshop next month—it'd be huge exposure for you!",
              hintFa:
                "ابتدا از دعوت قدردانی کنید و سپس با زبان دیپلماتیک و بدون عذرخواهی افراطی رد کنید.",
              sampleReplyEn:
                "I'm really flattered you thought of me! My schedule is pretty packed through next quarter, so I won't be able to take on a full workshop right now.",
            },
            {
              partnerEn:
                "Oh, no worries—what if you just helped us design the curriculum behind the scenes?",
              hintFa:
                "مرز خود را محترمانه حفظ کنید و در صورت تمایل جایگزین بسیار کوچکی پیشنهاد دهید یا قاطعانه ببندید.",
              sampleReplyEn:
                "I appreciate the flexibility, though I'm holding firm on my bandwidth this season. I'd be happy to recommend a couple of peers who might be a great fit, though.",
            },
            {
              partnerEn:
                "That would actually be super helpful, thanks for being upfront.",
              hintFa:
                "با گرمی جمع‌بندی کنید و پیگیری کوتاه وعده دهید.",
              sampleReplyEn:
                "Of course! I'll check in with them today and send an intro email if they're open to it.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک پیام صوتی یا ویدیوی ۳ دقیقه‌ای ضبط کنید و در آن سه جملهٔ ظاهراً مثبت اما غیرمستقیم از محیط کار یا زندگی در آمریکا را تحلیل کنید: (۱) معنی ظاهری، (۲) منظور واقعی، (۳) واکنش هوشمندانهٔ خودتان در لحظه.",
      targetMinutes: 6,
      checklistFa: [
        "حداقل یک نمونه از understatement و یک نمونه از polite refusal تحلیل شود.",
        "عبارت شفاف‌ساز غیرتهاجمی (مثل Just to make sure I'm reading you right...) به کار رود.",
        "تغییر لحن و آهنگ صدا (fall-rise) در جمله‌های نمونه اجرا شود.",
        "تفاوت کدهای غیرمستقیم فارسی و انگلیسی آمریکایی دقیق توضیح داده شود.",
      ],
    },
    notebookTemplate: {
      situation: "بررسی پیشنهاد کاری یا اجتماعی که با پاسخ‌های پوشیده و غیرمستقیم همراه است",
      relationship: "همکار، مدیر یا آشنای حرفه‌ای با نیاز به حفظ احترام متقابل",
      goal: "کشف منظور واقعی بدون ایجاد تقابل و ارائهٔ رد مؤدبانه اما روشن",
      naturalPhrase:
        "Just to make sure I'm reading you right, are you suggesting we scale back the scope?",
      tone: "حرفه‌ای، خونسرد، همدلانه و دقیق",
      nonverbal: "مکث کوتاه قبل از کلمات نرم‌کننده، آهنگ افتان-خیزان، حالت چهرهٔ باز و کنجکاو",
      impliedMeaning:
        "«ambitious» یا «interesting» اغلب نشانهٔ تردید جدی و «we might want to» توصیهٔ قاطع است.",
      culturalDifference:
        "در فارسی تعارف و غیرمستقیم‌گویی بیشتر بر محور احترام و رودربایستی است؛ در آمریکا تحسین اولیه سپری برای بیان انتقاد یا «نه» محسوب می‌شود.",
      exceptionsAndDiversity:
        "نیویورک و حوزه‌های حقوقی/مالی مستقیم‌ترند؛ Midwest، جنوب آمریکا و برخی شرکت‌های تک غیرمستقیم‌تر عمل می‌کنند.",
    },
  },
  {
    id: "c1-02",
    level: "C1",
    lessonNumber: 2,
    globalNumber: 60,
    subGroupFa: "کاربردشناسی و ارتباط پیشرفته",
    titleFa: "تعارض و مذاکرهٔ پیشرفته",
    titleEn: "Advanced Conflict Resolution & Negotiation",
    culturalThemes: ["work-culture", "politeness", "social-relations"],
    situation: {
      settingFa:
        "تماس ویدئویی تنش‌آلود میان مدیر پروژه و مشتری کلیدی دربارهٔ تأخیر تحویل و تغییرات خارج از قرارداد (scope creep)",
      relationshipFa:
        "مدیر پروژه و مدیر عملیات مشتری (رابطهٔ تجاری حساس با تضاد منافع کوتاه‌مدت)",
      goalFa:
        "آرام کردن تنش، بازتعریف مسئله از سرزنش فردی به چالش مشترک، و رسیدن به توافق قابل اجرا",
      summaryFa:
        "در مذاکرهٔ پیشرفتهٔ آمریکایی، موفقیت در پیروزی جدلی نیست؛ بلکه در «جدا کردن آدم‌ها از مسئله» (separating people from the problem) و تبدیل موقعیت تقابلی «من در برابر تو» به «ما در برابر مسئله» است.",
      dialogue: [
        {
          speaker: "Dana",
          roleFa: "مدیر عملیات مشتری",
          textEn:
            "Look, I'm going to be blunt—we were promised launch readiness by the tenth, and now you're telling me we're two weeks behind.",
          translationFa:
            "ببینید، رک می‌گویم—به ما قول آمادگی راه‌اندازی تا دهم داده شده بود و الان به من می‌گویید دو هفته عقب هستیم.",
          toneNoteFa: "عصبانی، مستقیم و مطالبه‌گر",
        },
        {
          speaker: "Sam",
          roleFa: "مدیر پروژه",
          textEn:
            "I completely understand why that's frustrating, especially with your board presentation coming up. Let's look at what shifted so we can get you what you need on time.",
          translationFa:
            "کاملاً درک می‌کنم چرا این موضوع آزاردهنده است، به‌ویژه با ارائهٔ هیئت‌مدیره‌ای که در پیش دارید. بیایید ببینیم چه چیزی تغییر کرده تا بتوانیم آنچه نیاز دارید به‌موقع برایتان فراهم کنیم.",
          toneNoteFa:
            "اعتباربخشی به احساس مشتری بدون قبول تقصیر ناعادلانه؛ چرخش سریع به سمت راه‌حل مشترک.",
        },
        {
          speaker: "Dana",
          roleFa: "مدیر عملیات مشتری",
          textEn:
            "Well, from our end, we just requested minor adjustments to the dashboard.",
          translationFa:
            "خب از دید ما، فقط چند اصلاح جزئی برای داشبورد درخواست کرده بودیم.",
          toneNoteFa: "کمرنگ کردن نقش تغییرات اضافی خودشان",
        },
        {
          speaker: "Sam",
          roleFa: "مدیر پروژه",
          textEn:
            "Totally fair—on the surface those looked minor, and we should have flagged the ripple effect earlier. Under the hood, those three custom integrations added about forty engineering hours.",
          translationFa:
            "کاملاً منصفانه است—در ظاهر جزئی به نظر می‌رسیدند و ما باید اثر دومینویی‌شان را زودتر اطلاع می‌دادیم. اما در لایهٔ فنی، آن سه یکپارچه‌سازی سفارشی حدود چهل ساعت کار مهندسی اضافه کرد.",
          toneNoteFa:
            "پذیرش سهم خود در اطلاع‌رسانی (ownership) در کنار ارائهٔ دادهٔ عینی و غیرشخصی",
        },
        {
          speaker: "Sam",
          roleFa: "مدیر پروژه",
          textEn:
            "Here's a middle ground: we ship the core dashboard on the tenth for your board demo, and roll out the custom integrations five days later. Would that protect your milestone?",
          translationFa:
            "یک راه میانه اینجاست: داشبورد اصلی را دهم برای دموی هیئت‌مدیره تحویل بدهیم و یکپارچه‌سازی‌های سفارشی را پنج روز بعد منتشر کنیم. آیا این نقطهٔ عطف شما را حفظ می‌کند؟",
          toneNoteFa: "پیشنهاد برد-برد با محوریت اولویت واقعی مشتری",
        },
      ],
      observationQuestionFa:
        "چگونه Sam بدون اینکه مشتری را متهم به تغییر قرارداد کند و بدون اینکه خودش تسلیم کامل شود، تنش را مهار و مسئله را بازتعریف کرد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "I completely understand why that's frustrating.",
        meaningFa: "کاملاً درک می‌کنم چرا این موضوع ناراحت‌کننده است.",
        toneFa: "همدلانه اما حرفه‌ای (تأیید احساس، نه لزوماً تأیید ادعا)",
        impliedMeaningFa:
          "نشان می‌دهد شنیده شده‌ای و مقابل هم نیستیم؛ فشار هیجانی مکالمه را پایین می‌آورد تا منطق فعال شود.",
        exampleEn:
          "I completely understand why that's frustrating, and I want to make sure we solve the root cause today.",
      },
      {
        phraseEn: "Let's step back and align on our shared goal.",
        meaningFa: "بیایید یک قدم عقب برویم و روی هدف مشترکمان هم‌راستا شویم.",
        toneFa: "رهبرانه، آرام و ساختاری",
        impliedMeaningFa:
          "گفت‌وگو دارد وارد جزئیات فرسایشی یا سرزنش می‌شود؛ بیایید چارچوب بحث را بازتعریف کنیم.",
        exampleEn:
          "Before we debate the wording, let's step back and align on our shared goal for the launch.",
      },
      {
        phraseEn: "Here's a middle ground that could work for both sides.",
        meaningFa: "این یک راه میانه است که می‌تواند برای هر دو طرف جواب بدهد.",
        toneFa: "عمل‌گرا، منصفانه و راه‌حل‌محور",
        impliedMeaningFa:
          "آمادهٔ انعطاف منطقی هستم اما نه باج‌دهی یک‌طرفه؛ پیشنهاد مشخص برای توافق دارم.",
        exampleEn:
          "Here's a middle ground that could work for both sides: we freeze scope for Phase 1 and prioritize your add-ons in Phase 2.",
      },
      {
        phraseEn: "What would a win look like for your team here?",
        meaningFa: "نتیجهٔ مطلوب برای تیم شما در اینجا چه شکلی است؟",
        toneFa: "مشارکتی، کنجکاو و استراتژیک",
        impliedMeaningFa:
          "به‌جای جنگیدن روی مواضع ظاهری (positions)، دنبال کشف منافع و نیازهای زیربنایی (interests) هستم.",
        exampleEn:
          "Setting the timeline aside for a second, what would a win look like for your team at the end of this quarter?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "الگوی مذاکرهٔ حرفه‌ای در آمریکا به‌شدت متأثر از مکتب «مذاکرهٔ اصولی» (Interest-Based Negotiation / Getting to Yes) است: سرزنش فردی نشان ضعف مدیریتی است، اما بیان شفاف محدودیت‌ها، پذیرش سهم خطای خود (accountability) و آوردن دو گزینهٔ عملی روی میز نشانهٔ پختگی حرفه‌ای است.",
      expectationsFa:
        "در لحظهٔ تعارض، انتظار می‌رود احساسات را با جمله‌های کوتاه به رسمیت بشناسید (validate)، بدون حالت تدافعی داده‌های عینی را مطرح کنید، و مکالمه را از «چه کسی مقصر است؟» به «قدم بعدی چیست؟» هدایت کنید.",
      nonverbalFa:
        "کاهش سرعت صحبت در زمان خشم طرف مقابل، حفظ صدای آرام و ثابت، یادداشت‌برداری فعال هنگام شنیدن گلایه، و پرهیز از قطع کردن جملهٔ فرد عصبانی نقش تعیین‌کننده‌ای در خلع سلاح تنش دارد.",
      persianContrastFa:
        "در فرهنگ ارتباطی ایران، گاهی برای حفظ حرمت یا پایان سریع تنش، فرد ممکن است یا بیش‌ازحد کوتاه بیاید و قول غیرعملی بدهد، یا برعکس وارد دفاع شخصی و شرح تاریخچهٔ طولانی مقصرها شود. در بافت آمریکایی، هر دو حالت اعتماد را کم می‌کند: قول غیرقابل اجرا بدتر از نه گفتن است، و دفاع طولانی شبیه توجیه کردن (making excuses) شنیده می‌شود.",
      exceptionsFa:
        "در برخی حوزه‌ها مثل مذاکرات اتحادیه‌ای، خرید خودرو، یا وکالت دعاوی (litigation)، سبک مذاکره می‌تواند بسیار رقابتی‌تر و موضعی‌تر (positional) باشد. همچنین سبک مدیریتی افراد از بسیار مستقیم تا بسیار اجماع‌محور متفاوت است.",
      quiz: [
        {
          id: "c1-02-q1",
          promptEn:
            "A teammate blames your department in a cross-functional meeting for a missed handoff, even though their team submitted requirements late. What is the strongest C1 response?",
          promptFa:
            "در یک جلسهٔ بین‌تیمی، همکاری بخش شما را بابت تحویل دیرهنگام سرزنش می‌کند، در حالی که تیم خودشان نیازمندی‌ها را دیر فرستاده بود. قوی‌ترین پاسخ سطح C1 چیست؟",
          options: [
            {
              textEn:
                "Actually, that's completely false—your team sent the specs four days late, so this is on you.",
              isBest: false,
              feedbackFa:
                "حمله‌کننده و سرزنش‌محور است؛ در جلسهٔ بین‌تیمی باعث قطبی شدن فضا و از دست رفتن تصویر رهبری شما می‌شود.",
            },
            {
              textEn:
                "You're right, I'm so sorry, we'll work all weekend to fix it.",
              isBest: false,
              feedbackFa:
                "پذیرش تقصیر نادرست و دادن تعهد فرساینده، مرز حرفه‌ای شما را تخریب می‌کند و مشکل فرآیندی را حل نمی‌کند.",
            },
            {
              textEn:
                "I hear the frustration on the handoff. Looking at the timeline, the specs landed four days after the cutoff, and we didn't flag the downstream impact fast enough. Let's agree on a clear checkpoint so we don't hit this again.",
              isBest: true,
              feedbackFa:
                "بی‌نقص! واقعیت را مستند و بدون توهین بیان می‌کند، سهم بهبود فرآیند را می‌پذیرد و بحث را به راه‌حل آینده هدایت می‌کند.",
            },
          ],
        },
        {
          id: "c1-02-q2",
          promptEn:
            "When negotiating salary or project scope with a U.S. manager who says 'Our budget is tight this quarter,' which move best keeps the negotiation constructive?",
          promptFa:
            "هنگام مذاکرهٔ حقوق یا دامنهٔ پروژه با مدیر آمریکایی که می‌گوید «بودجهٔ این فصل تنگ است»، کدام حرکت مذاکره را سازنده‌تر نگه می‌دارد؟",
          options: [
            {
              textEn:
                "Explore trade-offs: ask which priorities matter most and propose creative options (e.g., phased milestones, title/review cycle, or flexible scope).",
              isBest: true,
              feedbackFa:
                "دقیق است! مذاکرهٔ پیشرفته حول مبادلهٔ ارزش (trade-offs) و بزرگ کردن کیک توافق می‌چرخد، نه اصرار روی یک عدد ثابت.",
            },
            {
              textEn:
                "Drop the request immediately so you don't seem greedy.",
              isBest: false,
              feedbackFa:
                "کنار کشیدن فوری بدون بررسی جایگزین‌ها، فرصت توافق خلاقانه را از بین می‌برد.",
            },
            {
              textEn:
                "Threaten to quit on the spot unless they match your number.",
              isBest: false,
              feedbackFa:
                "اولتیماتوم فوری بدون اهرم و فضای گفتگو، معمولاً مذاکره را می‌شکند و رابطه را می‌سوزاند.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "آهنگ پایین و پایدار (grounded pitch) و مکث‌های سنجیده برای انتقال خونسردی و اقتدار در لحظهٔ تعارض.",
      reductions: [
        {
          writtenEn: "We should have flagged that earlier",
          spokenLikeEn: "We shud-uv flagged that earlier",
          tipFa:
            "تلفظ طبیعی «should have» به‌صورت «shud-uv» جمله را صمیمی و صادقانه نشان می‌دهد، نه خشک و حقوقی.",
        },
        {
          writtenEn: "What would a win look like for you?",
          spokenLikeEn: "Wha-dud a win look like fer you?",
          tipFa:
            "اتصال «What would» و تأکید آرام روی «win» تمرکز شنونده را از خشم به تصویر نتیجهٔ مثبت می‌برد.",
        },
        {
          writtenEn: "Let's look at what shifted",
          spokenLikeEn: "Let's loo-kat what shifted",
          tipFa:
            "استفاده از «Let's» با اتصال روان به «look at» حس همکاری (we-framing) ایجاد می‌کند.",
        },
      ],
      drillSentences: [
        "I completely understand why that's frustrating, and I want to solve it with you.",
        "We should've flagged the ripple effect sooner—here's how we can recover the timeline.",
        "Let's step back and figure out what a realistic middle ground looks like.",
      ],
    },
    roleplay: {
      instructionFa:
        "در هر سناریو، ابتدا تنش را آرام کنید، سپس مسئله را بدون سرزنش بازتعریف کنید و پیشنهاد مشخص ارائه دهید.",
      roles: [
        {
          id: "c1-02-r1",
          labelFa: "نقش ۱: مذاکرهٔ بار کاری غیرواقع‌بینانه با مدیر مستقیم",
          toneFa: "آرام، مستند و راه‌حل‌محور",
          scenarioPromptFa:
            "مدیرتان پروژهٔ فوری سومی را به دو پروژهٔ سنگین فعلی شما اضافه کرده است بدون اینکه زمان یا منابع اضافه بدهد.",
          turns: [
            {
              partnerEn:
                "I really need you to own the compliance audit on top of the client migration—we need both wrapped up by Friday.",
              hintFa:
                "اشتیاق به کمک را نشان دهید اما واقعیت ظرفیت را با پیشنهاد اولویت‌بندی (trade-off) مطرح کنید.",
              sampleReplyEn:
                "I'm happy to jump in on the audit. Looking at my current workload, doing both by Friday puts quality at risk—which one should take top priority?",
            },
            {
              partnerEn:
                "Honestly, leadership considers both top priority right now.",
              hintFa:
                "به‌جای بحث، دو گزینهٔ عملی با پیامد شفاف پیشنهاد دهید.",
              sampleReplyEn:
                "Got it. If both are critical, here are two options: I can hand off the reporting piece of the migration to Alex so I hit Friday on both, or we deliver a Phase 1 audit Friday and finalize details Monday. Which works better?",
            },
            {
              partnerEn:
                "Bringing Alex in on reporting actually makes a lot of sense. Let's do that.",
              hintFa:
                "توافق را تثبیت و مکتوب کردن قدم بعدی را پیشنهاد کنید.",
              sampleReplyEn:
                "Great—I'll loop Alex in this afternoon and send a quick summary email so we're all aligned on Friday's deliverables.",
            },
          ],
        },
        {
          id: "c1-02-r2",
          labelFa: "نقش ۲: حل اختلاف با هم‌تیمی دربارهٔ تصمیم فنی",
          toneFa: "محترمانه، کنجکاو و اجماع‌ساز",
          scenarioPromptFa:
            "هم‌تیمی ارشدتان مقابل پیشنهاد معماری شما مقاومت تندی نشان می‌دهد و حس می‌کند نظرش نادیده گرفته شده است.",
          turns: [
            {
              partnerEn:
                "It feels like you're rushing us into a new framework without even considering the maintenance cost.",
              hintFa:
                "نگرانی واقعی او (هزینهٔ نگهداری) را تأیید کنید و از او بخواهید دقیق‌تر بازش کند.",
              sampleReplyEn:
                "That's a fair concern, and I definitely don't want to gloss over long-term maintenance. What specific risks stand out most to you?",
            },
            {
              partnerEn:
                "Our team already knows the current stack—switching mid-year could slow down bug fixes for months.",
              hintFa:
                "زمینهٔ مشترک (سرعت رفع خطا و ثبات تیم) را برجسته کنید و آزمایش محدود پیشنهاد دهید.",
              sampleReplyEn:
                "We're totally aligned on protecting stability. What if we test the new framework on one low-risk module for two weeks and measure ramp-up time before making a broader call?",
            },
            {
              partnerEn:
                "A contained two-week spike I can get behind—as long as we define clear exit criteria.",
              hintFa:
                "از پیشنهاد معیار خروج استقبال کنید و نوشتن مشترک آن را پیشنهاد دهید.",
              sampleReplyEn:
                "Love that idea. Want to draft the exit criteria together right after this call?",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک تعارض واقعی کاری یا تحصیلی که در گذشته داشته‌اید انتخاب کنید و یک گفت‌وگوی بازسازی‌شدهٔ ۴ دقیقه‌ای اجرا و ضبط کنید که در آن از چارچوب «اعتباربخشی احساس ← دادهٔ غیرشخصی ← بازتعریف هدف مشترک ← پیشنهاد راه میانه» استفاده شود.",
      targetMinutes: 7,
      checklistFa: [
        "هیچ جملهٔ سرزنش‌کنندهٔ شخصی (مثل You always / It's your fault) به کار نرفته باشد.",
        "سهم خودتان یا بهبود فرآیند با شفافیت پذیرفته شده باشد.",
        "حداقل دو گزینه یا راه میانهٔ مشخص (trade-off) پیشنهاد شده باشد.",
        "جمع‌بندی نهایی شامل توافق روشن و قدم بعدی باشد.",
      ],
    },
    notebookTemplate: {
      situation: "اختلاف حرفه‌ای با مشتری، مدیر یا همکار بر سر زمان‌بندی، منابع یا تصمیم فنی",
      relationship: "همکار، مدیر یا مشتری با منافع کوتاه‌مدت متفاوت اما هدف نهایی مشترک",
      goal: "کاهش تنش، بازتعریف مسئله و رسیدن به توافق قابل اجرا بدون تخریب رابطه",
      naturalPhrase:
        "Let's step back and align on our shared goal—here's a middle ground that could protect both priorities.",
      tone: "خونسرد، همدلانه، مستند و قاطع",
      nonverbal: "ریتم گفتار آرام‌تر، تماس چشمی پایدار، یادداشت‌برداری فعال و گوش دادن بدون قطع حرف",
      impliedMeaning:
        "پذیرش احساس طرف مقابل به معنی تسلیم نیست؛ بلکه نشانهٔ اقتدار عاطفی و کنترل جلسه است.",
      culturalDifference:
        "برخلاف دفاع شخصی طولانی یا کوتاه آمدن رودربایستی‌وار، فرهنگ کاری آمریکا شفافیت محدودیت‌ها و پیشنهاد گزینه‌های مبادله‌ای را ارج می‌نهد.",
      exceptionsAndDiversity:
        "در برخی صنایع سنتی یا مذاکرات حقوقی/تجاری تهاجمی‌تر، زبان می‌تواند صریح‌تر و رقابتی‌تر باشد.",
    },
  },
  {
    id: "c1-03",
    level: "C1",
    lessonNumber: 3,
    globalNumber: 61,
    subGroupFa: "کاربردشناسی و ارتباط پیشرفته",
    titleFa: "زبان حرفه‌ای سطح بالا",
    titleEn: "Executive Communication & Strategic Pitching",
    culturalThemes: ["work-culture", "time-planning", "politeness"],
    situation: {
      settingFa:
        "جلسهٔ ۱۵ دقیقه‌ای با معاون ارشد (VP) و مدیر مالی (CFO) برای دفاع از تغییر استراتژی قیمت‌گذاری",
      relationshipFa:
        "مدیر ارشد تیم در برابر مدیران اجرایی (اختلاف جایگاه سازمانی و کمبود شدید زمان)",
      goalFa:
        "ارائهٔ پیام اصلی در ابتدای صحبت (BLUF)، دفاع مستدل و آرام از تصمیم، و پاسخ دقیق به چالش‌های مدیران ارشد",
      summaryFa:
        "مدیران ارشد آمریکایی معمولاً حوصلهٔ مقدمه‌چینی‌های طولانی و روایت‌های گام‌به‌گام ندارند. ارتباط در سطح اجرایی (Executive Presence) بر «نتیجه در ابتدا» (Bottom Line Up Front)، شفافیت ریسک‌ها و توانایی پاسخ کوتاه و دقیق زیر فشار استوار است.",
      dialogue: [
        {
          speaker: "Nadia",
          roleFa: "ارائه‌دهندهٔ طرح",
          textEn:
            "Thanks for making time. Bottom line up front: we recommend shifting enterprise accounts to usage-based tiers in Q2, which we project will lift net retention by 8% within two quarters.",
          translationFa:
            "ممنون که وقت گذاشتید. خلاصهٔ کلام از ابتدا: پیشنهاد ما انتقال حساب‌های سازمانی به پلکان‌های مصرف‌محور در فصل دوم است که پیش‌بینی می‌کنیم نرخ حفظ درآمد خالص را ظرف دو فصل ۸ درصد بالا ببرد.",
          toneNoteFa:
            "موجز، داده‌محور و دقیق؛ نتیجه و اثر تجاری را در همان جملهٔ اول روی میز می‌گذارد.",
        },
        {
          speaker: "Grant",
          roleFa: "مدیر مالی (CFO)",
          textEn:
            "Hold on—what's the downside risk? Could legacy clients push back and churn before those gains materialize?",
          translationFa:
            "صبر کن—ریسک منفی‌اش چیست؟ آیا ممکن است مشتریان قدیمی مقاومت کنند و قبل از محقق شدن این سود، ریزش داشته باشند؟",
          toneNoteFa:
            "قطع کردن کلام در جلسات اجرایی آمریکا بی‌ادبی محسوب نمی‌شود؛ نشانهٔ درگیری ذهنی و تمرکز بر ریسک است.",
        },
        {
          speaker: "Nadia",
          roleFa: "ارائه‌دهندهٔ طرح",
          textEn:
            "Great question—we modeled that exact scenario. Legacy accounts get a twelve-month price lock, which caps short-term churn risk under 2% while new cohorts adopt the new model immediately.",
          translationFa:
            "پرسش بسیار خوبی است—دقیقاً همان سناریو را مدل‌سازی کردیم. حساب‌های قدیمی قفل قیمت دوازده‌ماهه می‌گیرند که ریسک ریزش کوتاه‌مدت را زیر ۲ درصد مهار می‌کند، در حالی که مشتریان جدید فوراً با مدل تازه وارد می‌شوند.",
          toneNoteFa: "پاسخ مستقیم، بدون دفاعی شدن و مجهز به عدد و مکانیزم مهار ریسک",
        },
        {
          speaker: "Grant",
          roleFa: "مدیر مالی (CFO)",
          textEn:
            "And if adoption lags our forecast by Q3?",
          translationFa:
            "و اگر پذیرش مدل تا فصل سوم از پیش‌بینی ما عقب بیفتد چه؟",
          toneNoteFa: "آزمون سنجش آمادگی برای برنامهٔ جایگزین",
        },
        {
          speaker: "Nadia",
          roleFa: "ارائه‌دهندهٔ طرح",
          textEn:
            "We've built a clear guardrail: if conversion falls below 60% at the ninety-day mark, we revert the mid-market tier without disrupting enterprise contracts. All we need today is green-light approval to run the pilot.",
          translationFa:
            "یک حد ایمنی مشخص تعریف کرده‌ایم: اگر نرخ تبدیل در روز نودم زیر ۶۰ درصد باشد، ردهٔ بازار میانی را بدون اختلال در قراردادهای سازمانی برمی‌گردانیم. تنها چیزی که امروز نیاز داریم تأیید اجرای پایلوت است.",
          toneNoteFa:
            "بستن محکم بحث با درخواست تصمیم مشخص (clear ask)",
        },
      ],
      observationQuestionFa:
        "ساختار صحبت Nadia را نگاه کنید: (۱) نتیجه در اول، (۲) پاسخ کوتاه به چالش بدون دستپاچگی، (۳) درخواست تصمیم مشخص. اگر او ۵ دقیقه دربارهٔ تاریخچهٔ جمع‌آوری داده‌ها توضیح می‌داد، چه اتفاقی می‌افتاد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Bottom line up front: we recommend...",
        meaningFa: "خلاصهٔ کلام از ابتدا: پیشنهاد ما این است که...",
        toneFa: "اجرایی، موجز و هدفمند",
        impliedMeaningFa:
          "برای وقت شما ارزش قائلم و مستقیماً سراغ تصمیم و ارزش تجاری می‌روم؛ جزئیات را هرجا خواستید باز می‌کنم.",
        exampleEn:
          "Bottom line up front: consolidating our vendors saves $400K annually with minimal migration risk.",
      },
      {
        phraseEn: "Here's the trade-off we're making—and why it's worth it.",
        meaningFa: "این مبادله‌ای است که انجام می‌دهیم—و دلیل اینکه ارزشش را دارد.",
        toneFa: "شفاف، استراتژیک و واقع‌بینانه",
        impliedMeaningFa:
          "فقط فروشندهٔ خوش‌بین نیستم؛ هزینه‌ها و ریسک‌ها را دیده‌ام و تصمیم آگاهانه گرفته‌ام.",
        exampleEn:
          "Here's the trade-off we're making: slower onboarding in month one in exchange for far higher long-term retention.",
      },
      {
        phraseEn: "I don't have that exact figure in front of me, but I'll verify it and follow up by EOD.",
        meaningFa: "عدد دقیقش الان جلوی دستم نیست، اما بررسی می‌کنم و تا پایان روز کاری اطلاع می‌دهم.",
        toneFa: "صادق، بااعتمادبه‌نفس و حرفه‌ای",
        impliedMeaningFa:
          "در سطح اجرایی، ندانستن یک جزئیات و پیگیری دقیق بسیار معتبرتر از حدس زدن یا طفره رفتن است.",
        exampleEn:
          "I don't have the APAC breakdown in front of me, but I'll pull the numbers and follow up by EOD.",
      },
      {
        phraseEn: "The specific decision we're looking for today is...",
        meaningFa: "تصمیم مشخصی که امروز به دنبالش هستیم این است که...",
        toneFa: "قاطع، ساختارمند و نتیجه‌محور",
        impliedMeaningFa:
          "جلسه صرفاً برای گزارش‌دهی نیست؛ می‌خواهم با یک خروجی و مصوبهٔ روشن بیرون برویم.",
        exampleEn:
          "The specific decision we're looking for today is sign-off on the Q2 hiring budget.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در ارتباط اجرایی آمریکایی (Executive Communication)، مدل «هرم وارونه» یا BLUF (Bottom Line Up Front) حکم‌فرماست. مدیران ارشد از شما می‌خواهند ابتدا نتیجه، توصیه و اثر تجاری (impact) را بگویید و تنها در صورت پرسش، وارد لایه‌های فنی و جزئیات اجرایی شوید.",
      expectationsFa:
        "وقتی مدیر ارشد صحبت شما را قطع می‌کند یا سؤال تند و چالشی می‌پرسد، این حملهٔ شخصی نیست؛ بلکه نوعی تست استحکام استدلال (pressure-testing) است. پاسخ باید کوتاه، مستقیم، بدون بهانه‌تراشی و با زبان تجاری باشد.",
      nonverbalFa:
        "مکث یک‌ثانیه‌ای پیش از پاسخ به سؤال سخت نشانهٔ تسلط است نه ضعف. تسلط بر زبان بدن آرام، صدای رسا بدون شتاب، و کم کردن تکیه‌کلام‌های تردیدآمیز (مثل um / sort of / just maybe) اعتبار اجرایی شما را به‌شدت افزایش می‌دهد.",
      persianContrastFa:
        "در الگوی ارائهٔ رسمی فارسی، معمول است با مقدمه، پیشینه، روند بررسی و تشکرهای مفصل شروع شود و در پایان به نتیجه‌گیری برسیم. در جلسهٔ مدیریتی آمریکا، این الگو می‌تواند باعث بی‌حوصلگی مدیر شود و این تصور را بسازد که ارائه‌دهنده تصویر کلان (big picture) را گم کرده است.",
      exceptionsFa:
        "در ارائه‌های تحقیقاتی، علمی یا برخی فرهنگ‌های سازمانی مهندسی‌محور، جزئیات روش‌شناسی ممکن است زودتر مورد انتظار باشد؛ اما حتی در آن فضاها هم ارائهٔ یک خلاصهٔ ۳۰ ثانیه‌ای در ابتدا بسیار مؤثر است.",
      quiz: [
        {
          id: "c1-03-q1",
          promptEn:
            "Halfway through slide 2 of your pitch, the VP interrupts: 'Skip the background—why are we doing this now instead of next year?' What is the best reaction?",
          promptFa:
            "در میانهٔ اسلاید دوم ارائه‌تان، معاون شرکت حرفتان را قطع می‌کند: «از پیشینه بگذر—چرا الان این کار را بکنیم و نه سال آینده؟» بهترین واکنش چیست؟",
          options: [
            {
              textEn:
                "Insist on finishing your background slides so the story stays in order.",
              isBest: false,
              feedbackFa:
                "مقاومت در برابر ریتم مدیر ارشد نشان‌دهندهٔ عدم انعطاف و درک ضعیف از اولویت‌های جلسه است.",
            },
            {
              textEn:
                "Apologize profusely and say you wasted their time.",
              isBest: false,
              feedbackFa:
                "عذرخواهی بیش‌ازحد اقتدار حرفه‌ای (executive presence) شما را تضعیف می‌کند.",
            },
            {
              textEn:
                "Pivot immediately with composure: 'Fair point—two reasons why now...' and give two crisp business drivers.",
              isBest: true,
              feedbackFa:
                "عالی! حفظ آرامش و چرخش فوری به پاسخ کلیدی دقیقاً همان چیزی است که مدیران ارشد می‌پسندند.",
            },
          ],
        },
        {
          id: "c1-03-q2",
          promptEn:
            "An executive asks a granular metric question you genuinely don't know off the top of your head. What builds the most credibility?",
          promptFa:
            "یک مدیر ارشد دربارهٔ شاخصی بسیار جزئی می‌پرسد که واقعاً در ذهن ندارید. چه پاسخی بیشترین اعتبار را می‌سازد؟",
          options: [
            {
              textEn:
                "Estimate a plausible number confidently so you don't look unprepared.",
              isBest: false,
              feedbackFa:
                "عددسازی در برابر مدیران ارشد اگر کشف شود، اعتماد حرفه‌ای شما را به‌سرعت نابود می‌کند.",
            },
            {
              textEn:
                "Say concisely you don't have the exact figure on hand, frame what you do know if relevant, and commit to a specific follow-up time.",
              isBest: true,
              feedbackFa:
                "دقیق است! شفافیت، خونسردی و تعهد زمان‌دار نشانهٔ پختگی رهبری است.",
            },
            {
              textEn:
                "Spend two minutes explaining why another department failed to send you that spreadsheet.",
              isBest: false,
              feedbackFa:
                "مقصر جلوه دادن تیم دیگر در جلسهٔ اجرایی، غیرحرفه‌ای و نشانهٔ نبود ownership تلقی می‌شود.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "مکث‌های قدرتمند (strategic pausing) و فرود قاطع آهنگ صدا در پایان توصیه‌ها (downward inflection) به‌جای آهنگ پرسشیِ تردیدآمیز (uptalk).",
      reductions: [
        {
          writtenEn: "Bottom line up front",
          spokenLikeEn: "Bah-dum line up front",
          tipFa:
            "Flap T در «Bottom» و مکث کوتاه پس از «front» توجه کل اتاق را روی جملهٔ بعدی قفل می‌کند.",
        },
        {
          writtenEn: "Here's the trade-off we're making",
          spokenLikeEn: "Here'z the TRADE-off we're making",
          tipFa:
            "تأکید شفاف روی «TRADE-off» و فرود آهنگ در پایان جمله، حس شفافیت و کنترل می‌دهد.",
        },
        {
          writtenEn: "I'll follow up by end of day",
          spokenLikeEn: "I'll fah-low up by E-O-D / end-uv day",
          tipFa:
            "استفاده از ریتم محکم و بدون شتاب نشان می‌دهد که نبودن یک عدد شما را مضطرب نکرده است.",
        },
      ],
      drillSentences: [
        "Bottom line up front: this shift cuts operating costs by twelve percent within two quarters.",
        "Here's the trade-off we're making, and here's the guardrail we built to contain downside risk.",
        "The specific decision we need today is approval to launch a sixty-day pilot.",
      ],
    },
    roleplay: {
      instructionFa:
        "پاسخ‌های کوتاه، داده‌محور و بدون مقدمه‌چینی اضافی تمرین کنید؛ اجازه دهید مکث کوتاه به جای تکیه‌کلام‌ها بنشیند.",
      roles: [
        {
          id: "c1-03-r1",
          labelFa: "نقش ۱: دفاع از بودجهٔ استراتژیک در برابر CFO",
          toneFa: "اجرایی، شفاف و نتیجه‌محور",
          scenarioPromptFa:
            "شما ۶۰ ثانیه فرصت دارید سرمایه‌گذاری روی اتوماسیون پشتیبانی را به CFO بفروشید و به دو چالش او پاسخ دهید.",
          turns: [
            {
              partnerEn:
                "I've got five minutes before my next call—give me the headline on why we should fund this automation tool.",
              hintFa:
                "با BLUF شروع کنید: توصیه، هزینه و بازگشت سرمایه (ROI) در دو جمله.",
              sampleReplyEn:
                "Bottom line up front: a $90K investment automates 40% of tier-one tickets and pays for itself in seven months through reduced overtime.",
            },
            {
              partnerEn:
                "Seven months assumes seamless adoption. What if customers hate the bot and CSAT tanks?",
              hintFa:
                "ریسک را بپذیرید و مکانیزم کنترل (guardrail) ارائه دهید.",
              sampleReplyEn:
                "Fair challenge. We're starting strictly with billing and password flows where bots already score above 90% satisfaction, with instant human escalation if any friction appears.",
            },
            {
              partnerEn:
                "Alright, that's well thought through. What do you need from me to move forward?",
              hintFa:
                "درخواست تصمیم روشن (clear ask) با زمان‌بندی مشخص بدهید.",
              sampleReplyEn:
                "Just budget sign-off by Friday so we can lock in the vendor's Q2 onboarding slot.",
            },
          ],
        },
        {
          id: "c1-03-r2",
          labelFa: "نقش ۲: اعلام خبر بد (تأخیر یا شکست آزمایش) به مدیر ارشد",
          toneFa: "صادق، مسئولیت‌پذیر و رو‌به‌جلو",
          scenarioPromptFa:
            "یک آزمایش بازاریابی پرهزینه به هدف نرسیده است. باید خبر را بدون توجیه و با برنامهٔ اصلاحی به معاون ارشد گزارش دهید.",
          turns: [
            {
              partnerEn:
                "How did the regional campaign perform? Did we hit the lead target?",
              hintFa:
                "مستقیم واقعیت را بگویید، درس کلیدی را خلاصه کنید و بلافاصله برنامهٔ اصلاحی بدهید.",
              sampleReplyEn:
                "Directly: we came in 30% below target. The core insight is that enterprise buyers didn't respond to generic messaging—we've already paused spend and drafted a vertical-specific test.",
            },
            {
              partnerEn:
                "Why didn't we catch that messaging gap before burning the full budget?",
              hintFa:
                "بدون توجیه، سهم خطای فرآیندی را بپذیرید و تغییر فرآیند را نشان دهید.",
              sampleReplyEn:
                "Good callout—our midpoint review focused on clicks rather than qualified pipeline. Going forward, we're gating spend behind two-week pipeline benchmarks.",
            },
            {
              partnerEn:
                "Appreciate the candor. Send me the revised test plan by tomorrow morning.",
              hintFa:
                "کوتاه و مطمئن تأیید کنید.",
              sampleReplyEn:
                "Will do—it'll be in your inbox by 9 a.m. tomorrow.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک ارائهٔ اجرایی ۲ دقیقه‌ای (Executive Pitch) دربارهٔ یک ایدهٔ کاری یا سازمانی ضبط کنید که دقیقاً از ساختار BLUF → اثر کلیدی → ریسک و حد ایمنی → درخواست تصمیم مشخص پیروی کند.",
      targetMinutes: 6,
      checklistFa: [
        "توصیهٔ اصلی در ۱۵ ثانیهٔ اول بیان شده باشد.",
        "حداقل یک trade-off یا ریسک به‌صورت پیش‌دستانه و مستدل پوشش داده شده باشد.",
        "در پایان، درخواست تصمیم مشخص (specific ask) مطرح شده باشد.",
        "جمله‌ها با آهنگ قاطع (بدون uptalk) و تکیه‌کلام حداقلی اجرا شوند.",
      ],
    },
    notebookTemplate: {
      situation: "ارائهٔ استراتژیک یا گزارش تصمیم‌سازی به مدیران ارشد با وقت محدود",
      relationship: "مدیر تیم یا متخصص در برابر مدیران اجرایی (VP / C-Suite)",
      goal: "کسب تأیید تصمیم، انتقال تصویر کلان و نشان دادن تسلط بر ریسک‌ها",
      naturalPhrase:
        "Bottom line up front: we recommend phasing the rollout to capture upside while capping downside risk.",
      tone: "موجز، مطمئن، شفاف و تجاری",
      nonverbal: "مکث سنجیده، فرود قاطع آهنگ، قامت باز و حفظ آرامش هنگام قطع کلام",
      impliedMeaning:
        "قطع کردن حرف توسط مدیر ارشد نشانهٔ علاقه و آزمون استدلال است، نه بی‌احترامی شخصی.",
      culturalDifference:
        "در فارسی مقدمه‌چینی کامل پیش از نتیجه‌گیری مرسوم است؛ در فضای اجرایی آمریکا نتیجه باید جملهٔ اول باشد.",
      exceptionsAndDiversity:
        "در استارتاپ‌های کوچک گفت‌وگو غیررسمی‌تر و تعاملی‌تر است؛ در شرکت‌های بزرگ مالی و مشاوره، ساختارمندی و دادهٔ عددی سخت‌گیرانه‌تر است.",
    },
  },
  {
    id: "c1-04",
    level: "C1",
    lessonNumber: 4,
    globalNumber: 62,
    subGroupFa: "دانشگاه، رسانه و اندیشهٔ انتقادی",
    titleFa: "فرهنگ دانشگاهی و تحقیق",
    titleEn: "Academic Seminars & Research Culture",
    culturalThemes: ["academic-culture", "politeness", "etiquette"],
    situation: {
      settingFa:
        "سمینار دکتری و کارشناسی ارشد در یک دانشگاه تحقیقاتی آمریکا پیرامون نقد یک مقالهٔ تازه منتشرشده",
      relationshipFa:
        "استاد راهنما و دانشجویان تحصیلات تکمیلی (فضای نقد آزاد علمی همراه با ادب پژوهشی)",
      goalFa:
        "طرح پرسش انتقادی دربارهٔ روش تحقیق، نقد استدلال بدون حملهٔ شخصی، و رعایت دقیق اخلاق پژوهش و استناددهی",
      summaryFa:
        "در سمینارهای آمریکایی، سکوت مطلق نشانهٔ ادب نیست بلکه اغلب نشانهٔ عدم آمادگی تلقی می‌شود. از سوی دیگر، نقد علمی تند اما مؤدبانه، جدا کردن «نویسنده» از «استدلال»، و حساسیت بسیار بالا نسبت به citation و academic integrity ستون‌های فرهنگ دانشگاهی آمریکا هستند.",
      dialogue: [
        {
          speaker: "Prof. Morales",
          roleFa: "استاد سمینار",
          textEn:
            "Let's open the floor. Where did you find Chen's methodology compelling, and where do you think the argument starts to fray?",
          translationFa:
            "بحث را باز کنیم. روش‌شناسی چن در کجا برایتان قانع‌کننده بود و به نظرتان استدلالش از کجا شروع به سست شدن می‌کند؟",
          toneNoteFa: "دعوت مستقیم به تفکر انتقادی متوازن (هم قوت، هم ضعف)",
        },
        {
          speaker: "Armin",
          roleFa: "دانشجوی تحصیلات تکمیلی",
          textEn:
            "I found the longitudinal dataset really rich, especially how she controls for regional income. Where I'm less convinced is the causal claim—it feels like selection bias might explain part of that gap.",
          translationFa:
            "مجموعه‌دادهٔ طولی‌اش برایم خیلی غنی بود، به‌ویژه نحوهٔ کنترل درآمد منطقه‌ای. جایی که کمتر قانع شدم ادعای علیّت است—به نظر می‌رسد سوگیری انتخاب بتواند بخشی از آن شکاف را توضیح دهد.",
          toneNoteFa:
            "نقد حرفه‌ای سطح بالا: ابتدا ارزش کار را به رسمیت می‌شناسد، سپس با زبان محتاط علمی (less convinced / might explain) روش تحقیق را به چالش می‌کشد.",
        },
        {
          speaker: "Chloe",
          roleFa: "هم‌کلاسی سمینار",
          textEn:
            "Building on Armin's point, I wonder if she addresses that in footnote twelve—she mentions self-selection, though she doesn't really run a robustness check for it.",
          translationFa:
            "در ادامهٔ نکتهٔ آرمین، برایم سؤال است که آیا در پاورقی دوازده به آن پرداخته—به خودانتخابی اشاره می‌کند، اما واقعاً آزمون استحکام (robustness check) برایش اجرا نمی‌کند.",
          toneNoteFa:
            "«Building on X's point» الگوی کلاسیک مکالمهٔ علمی مشارکتی در سمینارهای آمریکایی",
        },
        {
          speaker: "Prof. Morales",
          roleFa: "استاد سمینار",
          textEn:
            "Sharp catch, both of you. And as you draft your literature reviews, make sure you attribute that critique cleanly—paraphrasing a framework without citing the original study still counts as plagiarism here.",
          translationFa:
            "نکتهٔ تیزبینانه‌ای بود از هر دوی شما. و وقتی مرور ادبیاتتان را می‌نویسید، مطمئن شوید آن نقد را دقیق مستند کنید—بازنویسی یک چارچوب بدون استناد به پژوهش اصلی اینجا همچنان سرقت علمی محسوب می‌شود.",
          toneNoteFa:
            "یادآوری شفاف و جدی دربارهٔ استانداردهای سخت‌گیرانهٔ academic integrity",
        },
      ],
      observationQuestionFa:
        "چگونه Armin و Chloe نقد روش‌شناسی را مطرح کردند بدون اینکه نویسنده را بی‌سواد یا کارش را بی‌ارزش جلوه دهند؟ نقش «Building on Armin's point» در پویایی سمینار چیست؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Building on what [Name] just said, I'd add that...",
        meaningFa: "در ادامهٔ نکته‌ای که [نام] الان گفت، اضافه می‌کنم که...",
        toneFa: "مشارکتی، دقیق و آکادمیک",
        impliedMeaningFa:
          "فقط منتظر نوبت حرف زدن خودم نبودم؛ فعالانه به هم‌کلاسی‌ها گوش داده‌ام و بحث را یک پله جلو می‌برم.",
        exampleEn:
          "Building on what Maya just said, I'd add that the sample skews heavily toward urban districts.",
      },
      {
        phraseEn: "Where I'm less convinced is the leap from correlation to causation.",
        meaningFa: "جایی که کمتر قانع می‌شوم، پرش از همبستگی به علیّت است.",
        toneFa: "انتقادی، سنجیده و غیرشخصی",
        impliedMeaningFa:
          "نقد من متوجه منطق و شواهد مقاله است نه شخص نویسنده؛ دقیق و علمی صحبت می‌کنم.",
        exampleEn:
          "The framing is compelling; where I'm less convinced is the leap from correlation to causation in Chapter 3.",
      },
      {
        phraseEn: "Could you unpack how you operationalized that variable?",
        meaningFa: "ممکن است باز کنید آن متغیر را چطور عملیاتی (قابل اندازه‌گیری) کردید؟",
        toneFa: "کنجکاو، تخصصی و محترمانه",
        impliedMeaningFa:
          "سؤال جدی دربارهٔ دقت روش تحقیق می‌پرسم اما با لحن پرسشگر، نه بازجویی.",
        exampleEn:
          "Thanks for the talk—could you unpack how you operationalized 'civic trust' in the survey?",
      },
      {
        phraseEn: "To play devil's advocate for a moment...",
        meaningFa: "اگر بخواهم لحظه‌ای از موضع مخالف بحث را بسنجیم...",
        toneFa: "تحلیلی و غیرتدافعی",
        impliedMeaningFa:
          "مخالفتی که مطرح می‌کنم برای محک زدن استحکام استدلال است، نه الزاماً موضع شخصی من.",
        exampleEn:
          "To play devil's advocate for a moment, wouldn't a smaller qualitative cohort miss systemic patterns?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "فرهنگ سمینار آمریکایی مبتنی بر «یادگیری دیالوگ‌محور» است: دانشجو مخاطب منفعل سخنرانی نیست، بلکه شریک تولید تحلیل است. زیر سؤال بردن یک مقالهٔ مشهور یا حتی پرسش انتقادی از دیدگاه استاد—تا زمانی که مستدل و محترمانه باشد—نشانهٔ بلوغ علمی محسوب می‌شود.",
      expectationsFa:
        "در مورد academic integrity (صداقت علمی)، دانشگاه‌های آمریکا حساسیت بسیار سخت‌گیرانه‌ای دارند: نقل‌قول بدون گیومه، بازنویسی ایدهٔ دیگران بدون citation (حتی با واژگان خودتان)، یا استفادهٔ اعلام‌نشده از ابزارهای کمکی/خودسرقتی (self-plagiarism) می‌تواند به تنبیه انضباطی یا اخراج منجر شود.",
      nonverbalFa:
        "در سمینار، تماس چشمی باید با کل حلقهٔ کلاس برقرار شود نه فقط با استاد. تکان دادن سر هنگام شنیدن استدلال هم‌کلاسی، یادداشت‌برداری و ورود به بحث در مکث طبیعی (یا بالا آوردن کوتاه دست در کلاس‌های شلوغ) نشانهٔ مشارکت حرفه‌ای است.",
      persianContrastFa:
        "بسیاری از دانشجویان ایرانی در محیط‌های آموزشی استادمحور رشد کرده‌اند که در آن به چالش کشیدن دیدگاه استاد یا نویسندهٔ کتاب ممکن است بی‌ادبی تلقی شود و بازگویی دقیق متن منبع بدون استناد مکرر گاهی عادی به نظر برسد. در دانشگاه آمریکایی، دقیقاً برعکس است: تفکر مستقل و استناد خط‌به‌خط به ایدهٔ دیگران دو معیار اصلی ارزیابی هستند.",
      exceptionsFa:
        "رشته‌های علوم انسانی، حقوق و علوم اجتماعی بحث‌محورترند؛ در کلاس‌های بزرگ کارشناسی یا برخی آزمایشگاه‌های مهندسی، ساختار سلسله‌مراتبی‌تر و سخنرانی‌محورتر است. همچنین در برخی آزمایشگاه‌ها، فرهنگ همکاری و نام‌گذاری نویسندگان مقاله (authorship) قوانین نانوشتهٔ خاص خود را دارد که باید شفاف پرسیده شود.",
      quiz: [
        {
          id: "c1-04-q1",
          promptEn:
            "In a graduate seminar, you strongly disagree with a famous theorist's framework that your professor admires. How should you voice your critique?",
          promptFa:
            "در یک سمینار تحصیلات تکمیلی، با چارچوب یک نظریه‌پرداز مشهور که استادتان هم به آن علاقه دارد به‌شدت مخالفید. چگونه نقدتان را مطرح کنید؟",
          options: [
            {
              textEn:
                "Stay completely quiet so you don't offend the professor or risk your grade.",
              isBest: false,
              feedbackFa:
                "سکوت مداوم در سمینار آمریکایی معمولاً به نمرهٔ مشارکت آسیب می‌زند و فرصت رشد فکری را می‌سوزاند.",
            },
            {
              textEn:
                "Say the framework is outdated nonsense and wonder why it's even on the syllabus.",
              isBest: false,
              feedbackFa:
                "لحن تحقیرآمیز و بدون استدلال در فضای دانشگاهی آمریکا غیرحرفه‌ای و تقابلی است.",
            },
            {
              textEn:
                "Acknowledge what the framework explains well, then raise specific empirical or methodological limitations with evidence.",
              isBest: true,
              feedbackFa:
                "دقیقاً الگوی طلایی نقد دانشگاهی: تعادل، دقت، استناد به شواهد و احترام به گفت‌وگوی علمی.",
            },
          ],
        },
        {
          id: "c1-04-q2",
          promptEn:
            "You read an insightful classification in a journal article and rewrite it completely in your own words inside your seminar paper. Do you still need a citation?",
          promptFa:
            "یک دسته‌بندی هوشمندانه در یک مقالهٔ علمی خوانده‌اید و آن را کاملاً با واژگان خودتان در مقالهٔ کلاسی بازنویسی می‌کنید. آیا هنوز نیاز به citation دارید؟",
          options: [
            {
              textEn:
                "No—because you didn't copy any exact sentences, it's now your own text.",
              isBest: false,
              feedbackFa:
                "بسیار خطرناک! در دانشگاه‌های آمریکا، برداشتن ایده یا ساختار تحلیلی بدون ذکر منبع حتی با واژگان خودتان، سرقت علمی (plagiarism) محسوب می‌شود.",
            },
            {
              textEn:
                "Yes—ideas, frameworks, and paraphrased arguments always require explicit attribution to the original source.",
              isBest: true,
              feedbackFa:
                "کاملاً درست! استناددهی نه فقط برای نقل‌قول مستقیم، بلکه برای هر ایده، چارچوب یا دادهٔ برگرفته از دیگران الزامی است.",
            },
            {
              textEn:
                "Only if the professor specifically asks where you got the idea.",
              isBest: false,
              feedbackFa:
                "نادرست؛ مسئولیت استناددهی پیش‌دستانه بر عهدهٔ نویسنده در لحظهٔ تحویل متن است.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "تأکید تقابلی (contrastive stress) برای تفکیک بخش‌های قانع‌کننده از بخش‌های محل نقد در جمله‌های پیچیدهٔ دانشگاهی.",
      reductions: [
        {
          writtenEn: "Where I'm less convinced is...",
          spokenLikeEn: "Where I'm LESS convinced iz...",
          tipFa:
            "تأکید ملایم روی «LESS» به شنونده کمک می‌کند گذار از تحسین به نقد را بی‌وقفه دنبال کند.",
        },
        {
          writtenEn: "Building on what you just said",
          spokenLikeEn: "Building on wha-choo just said",
          tipFa:
            "ادغام «what you» به «wha-choo» باعث می‌شود عبارات سمیناری خشک و کتابی به نظر نرسند.",
        },
        {
          writtenEn: "Could you unpack that a bit?",
          spokenLikeEn: "Coo-joo unpack tha-da bit?",
          tipFa:
            "لحن صمیمی و متصل در «Could you» سؤال روشیِ سخت را دوستانه و علمی نگه می‌دارد.",
        },
      ],
      drillSentences: [
        "Building on Maya's point, I'm curious how the model holds up outside urban samples.",
        "The theoretical framing is compelling; where I'm less convinced is the causal mechanism.",
        "Could you unpack how you controlled for confounding variables in stage two?",
      ],
    },
    roleplay: {
      instructionFa:
        "در نقش دانشجوی تحصیلات تکمیلی، هم نقد مستدل و محترمانه در سمینار و هم گفت‌وگوی شفاف دربارهٔ اخلاق پژوهش با استاد راهنما را تمرین کنید.",
      roles: [
        {
          id: "c1-04-r1",
          labelFa: "نقش ۱: طرح نقد روش‌شناسی در جلسهٔ سمینار",
          toneFa: "تحلیلی، محترمانه و دقیق",
          scenarioPromptFa:
            "در سمینار، یکی از هم‌کلاسی‌ها مقالهٔ هفته را بسیار ستوده اما شما مشکل جدی در نمونه‌گیری و تعمیم‌پذیری دیده‌اید.",
          turns: [
            {
              partnerEn:
                "I thought this study pretty much settled the debate—their survey had over two thousand respondents!",
              hintFa:
                "نکتهٔ هم‌کلاسی را به رسمیت بشناسید (حجم نمونه) و سپس کیفیت نمونه‌گیری (sampling bias) را مطرح کنید.",
              sampleReplyEn:
                "The sample size is definitely impressive. Building on that, though, I noticed all respondents were recruited via a single online panel—I wonder how much that limits generalizability.",
            },
            {
              partnerEn:
                "That's a good point, though they did weight the data by age and income.",
              hintFa:
                "تلاش نویسندگان را تأیید کنید اما محدودیت باقی‌مانده را دقیق بیان کنید.",
              sampleReplyEn:
                "Right, weighting helps with demographics, yet it doesn't fully account for behavioral differences between opt-in online panelists and the broader population.",
            },
            {
              partnerEn:
                "Fair enough—how would you redesign the sampling if you were running a follow-up?",
              hintFa:
                "پیشنهاد روشیِ سازنده و کوتاه بدهید.",
              sampleReplyEn:
                "I'd probably pair a smaller probability sample with targeted qualitative interviews so we can cross-check both breadth and depth.",
            },
          ],
        },
        {
          id: "c1-04-r2",
          labelFa: "نقش ۲: پرسش دربارهٔ استناددهی و نویسندگی مشترک در Office Hours",
          toneFa: "حرفه‌ای، شفاف و مسئولیت‌پذیر",
          scenarioPromptFa:
            "به دفتر استاد راهنما رفته‌اید تا مطمئن شوید استفاده از داده‌های مقالهٔ قبلی‌تان و سهم همکاری همکار پژوهشی کاملاً منطبق با اصول academic integrity است.",
          turns: [
            {
              partnerEn:
                "Come on in—what's on your mind regarding the journal manuscript?",
              hintFa:
                "مستقیم و شفاف دربارهٔ نحوهٔ استناد به بخش‌هایی از پیش‌نویس قبلی خودتان بپرسید.",
              sampleReplyEn:
                "Thanks for meeting. I'm incorporating a revised table from my earlier conference paper, and I want to make sure I cite and disclose it properly to avoid any self-plagiarism issues.",
            },
            {
              partnerEn:
                "I'm really glad you flagged that early. Definitely cite the conference paper explicitly and note what's new in the methods section. Anything else?",
              hintFa:
                "دربارهٔ شفاف‌سازی ترتیب نویسندگان (authorship) یا قدردانی از همکار پژوهشی محترمانه بپرسید.",
              sampleReplyEn:
                "Yes—Devon helped clean the dataset and ran two sensitivity checks. Should we list him as a co-author or acknowledge him in the footnote based on the journal's guidelines?",
            },
            {
              partnerEn:
                "Let's check the journal's contributor criteria together—if he helped interpret the checks, co-authorship is the right call.",
              hintFa:
                "تشکر کنید و قدم بعدی روشن را اعلام کنید.",
              sampleReplyEn:
                "That's super clear. I'll pull up the contributor guidelines and align with Devon before we submit.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک مقاله یا گزارش علمی کوتاه انتخاب کنید و یک نقد شفاهی ۳ دقیقه‌ای به سبک سمینار آمریکایی ضبط کنید: خلاصهٔ سهم اصلی مقاله (۳۰ ثانیه)، دو نقطهٔ قوت، دو نقد روش‌شناختی با زبان محتاط علمی، و یک پرسش باز برای بحث کلاس.",
      targetMinutes: 7,
      checklistFa: [
        "نقد متوجه استدلال و روش تحقیق است نه شخص نویسنده.",
        "عبارت‌های نرم‌کنندهٔ علمی (Where I'm less convinced / It raises the question...) به کار رفته‌اند.",
        "یک پرسش روش‌شناختی دقیق برای باز کردن بحث طرح شده است.",
        "تمامی ایده‌های برگرفته از نویسنده با ارجاع روشن (According to... / In her framework...) تفکیک شده‌اند.",
      ],
    },
    notebookTemplate: {
      situation: "مشارکت در سمینار تحصیلات تکمیلی، نقد روش تحقیق و مدیریت اخلاق پژوهش",
      relationship: "استاد، هم‌کلاسی‌ها و همکاران پژوهشی در فضای دانشگاهی آمریکا",
      goal: "مشارکت فعال و مستدل، نقد علمی محترمانه و رعایت کامل استانداردهای استناددهی",
      naturalPhrase:
        "Building on that point, where I'm less convinced is how the study operationalizes its core variable.",
      tone: "کنجکاو، تحلیلی، محترمانه و مستند",
      nonverbal: "تماس چشمی با کل جمع سمینار، گوش دادن فعال، یادداشت‌برداری و ورود به‌موقع به بحث",
      impliedMeaning:
        "پرسش انتقادی از متن یا حتی دیدگاه استاد، نشانهٔ احترام به علم و آمادگی است نه بی‌ادبی.",
      culturalDifference:
        "در مقابل فضای استادمحور و کم‌پرسش، دانشگاه آمریکایی مشارکت انتقادی را بخش اصلی نمره و بازنویسی بدون استناد را نقض جدی اخلاق علمی می‌داند.",
      exceptionsAndDiversity:
        "سبک سمینار در رشته‌های علوم انسانی بسیار جدلی‌تر و در برخی آزمایشگاه‌های فنی ساختاریافته‌تر است؛ قوانین authorship بسته به رشته فرق می‌کند.",
    },
  },
  {
    id: "c1-05",
    level: "C1",
    lessonNumber: 5,
    globalNumber: 63,
    subGroupFa: "دانشگاه، رسانه و اندیشهٔ انتقادی",
    titleFa: "رسانه و سواد اطلاعاتی",
    titleEn: "Media Literacy & Framing Analysis",
    culturalThemes: ["media-culture", "civic-institutions", "society-identity"],
    situation: {
      settingFa:
        "گفت‌وگوی بعدازظهر در یک کافهٔ محلی در شیکاگو میان دو دوست دربارهٔ پوشش متفاوت یک خبر اقتصادی در دو رسانهٔ آمریکایی",
      relationshipFa:
        "دو دوست همکار با پیشینه‌های متفاوت رسانه‌ای (گفت‌وگوی تحلیلی بدون جدل حزبی)",
      goalFa:
        "تشخیص زبان احساسی (loaded language)، تفکیک گزارش خبری از ستون نظر (op-ed)، و تحلیل چارچوب‌بندی رسانه‌ای (framing)",
      summaryFa:
        "در فضای رسانه‌ای آمریکا، دو رسانه می‌توانند یک آمار واحد را گزارش کنند اما با انتخاب تیتر، صفت‌ها، نقل‌قول‌ها و آنچه حذف می‌کنند، دو تصویر کاملاً متفاوت بسازند. سواد رسانه‌ای در سطح C1 یعنی بتوانید دربارهٔ «چگونه روایت شدن خبر» دقیق و بی‌هیجان گفتگو کنید.",
      dialogue: [
        {
          speaker: "Tessa",
          roleFa: "همکار آمریکایی",
          textEn:
            "Did you see the headline on the city's transit tax? One outlet called it a 'lifeline for commuters,' and another called it a 'punishing new burden on working families.'",
          translationFa:
            "تیتر مربوط به مالیات حمل‌ونقل شهری را دیدی؟ یک رسانه آن را «شریان حیاتی برای مسافران» نامیده و دیگری «بار تنبیهی جدید بر دوش خانواده‌های کارگر».",
          toneNoteFa: "متعجب و تحلیلی؛ مقایسهٔ دو چارچوب‌بندی متضاد",
        },
        {
          speaker: "Kian",
          roleFa: "همکار ایرانی-آمریکایی",
          textEn:
            "Classic framing. Notice how both pieces are citing the exact same half-cent sales tax, yet the loaded adjectives already tell you how you're supposed to feel before you even read paragraph two.",
          translationFa:
            "چارچوب‌بندی کلاسیک است. دقت کن هر دو مطلب دقیقاً به همان نیم‌سنت مالیات فروش استناد می‌کنند، اما صفت‌های جهت‌دار همان اول به تو می‌گویند چطور باید احساس کنی، حتی قبل از اینکه پاراگراف دوم را بخوانی.",
          toneNoteFa: "تیزبین، آرام و متمرکز بر ابزارهای زبانی رسانه",
        },
        {
          speaker: "Tessa",
          roleFa: "همکار آمریکایی",
          textEn:
            "And the second one wasn't even straight reporting—when I clicked through, it was an op-ed by a local trade group, though the social post made it look like breaking news.",
          translationFa:
            "و دومی حتی گزارش خبری مستقیم هم نبود—وقتی کلیک کردم دیدم ستون نظر (op-ed) یک انجمن صنفی محلی است، هرچند پست شبکه‌های اجتماعی طوری نشانش می‌داد که انگار خبر فوری است.",
          toneNoteFa: "تفکیک حیاتی میان news reporting و opinion/op-ed",
        },
        {
          speaker: "Kian",
          roleFa: "همکار ایرانی-آمریکایی",
          textEn:
            "That's why I usually trace the claim back to the primary budget report. Once you strip out the spin, the real trade-off is clearer: better rail frequency versus slightly higher retail costs.",
          translationFa:
            "برای همین است که معمولاً ادعا را تا گزارش اصلی بودجه ردیابی می‌کنم. وقتی بزک و جهت‌دهی را کنار می‌زنی، مبادلهٔ واقعی روشن‌تر می‌شود: قطارهای منظم‌تر در برابر اندکی هزینهٔ خرید بالاتر.",
          toneNoteFa: "جمع‌بندی متعادل و مبتنی بر منبع دست‌اول",
        },
      ],
      observationQuestionFa:
        "تفاوت «straight reporting» و «op-ed» در رسانه‌های آمریکایی چیست و چه واژه‌هایی در این مکالمه برای نام‌گذاری ترفندهای رسانه‌ای به کار رفتند؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Notice how the framing shifts depending on which outlet you read.",
        meaningFa: "دقت کن چطور چارچوب‌بندی خبر بسته به رسانه‌ای که می‌خوانی عوض می‌شود.",
        toneFa: "تحلیلی و غیرجانبدارانه",
        impliedMeaningFa:
          "بیایید به‌جای دعوا بر سر درست یا غلط بودن یک طرف، ساختار روایت را بررسی کنیم.",
        exampleEn:
          "Notice how the framing shifts—one headline emphasizes job creation while the other highlights regulatory cost.",
      },
      {
        phraseEn: "That reads more like an op-ed than straight reporting.",
        meaningFa: "این بیشتر شبیه ستون نظر است تا گزارش خبری بی‌طرف.",
        toneFa: "منتقدانه اما خونسرد",
        impliedMeaningFa:
          "این متن حاوی قضاوت ارزشی و زبان اقناعی است و نباید به‌عنوان خبر خنثی تلقی شود.",
        exampleEn:
          "Look at the byline—that reads more like an op-ed than straight reporting.",
      },
      {
        phraseEn: "Once you strip out the spin, what do the primary numbers show?",
        meaningFa: "وقتی جهت‌دهی و پیرایش را کنار می‌گذاریم، اعداد منبع اصلی چه نشان می‌دهند؟",
        toneFa: "پژوهشگرانه و واقعیت‌محور",
        impliedMeaningFa:
          "دنبال منبع دست‌اول (primary source) و تفکیک داده از تفسیر هستم.",
        exampleEn:
          "Once you strip out the spin, the Bureau of Labor Statistics report tells a much more nuanced story.",
      },
      {
        phraseEn: "It's worth checking who funded the study—and what's being left out.",
        meaningFa: "ارزش دارد بررسی کنیم چه کسی هزینهٔ پژوهش را داده—و چه چیزهایی ناگفته مانده است.",
        toneFa: "هوشیار، کنجکاو و دقیق",
        impliedMeaningFa:
          "سوگیری رسانه‌ای فقط در دروغ گفتن نیست؛ اغلب در انتخاب منبع و «سوگیری حذف» (bias by omission) رخ می‌دهد.",
        exampleEn:
          "Before sharing that chart, it's worth checking who funded the study and what's being left out.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "اکوسیستم رسانه‌ای آمریکا بسیار متکثر، تجاری و تا حد زیادی قطبی‌شده است. رسانه‌های معتبر سنتی مرز مشخصی میان «بخش خبر» (Newsroom) و «بخش نظر و سرمقاله» (Editorial / Op-Ed) قائل‌اند، اما در شبکه‌های اجتماعی و شبکه‌های کابلی این مرز اغلب محو می‌شود.",
      expectationsFa:
        "در گفت‌وگوی سطح C1 دربارهٔ اخبار در آمریکا، استناد به «منبع دست‌اول» (primary source)، تشخیص تیترهای کلیک‌خور (clickbait)، و پرهیز از نسبت دادن یک‌جای همهٔ رسانه‌ها به «دروغ محض» یا «حقیقت مطلق» نشانهٔ سواد اطلاعاتی بالاست.",
      nonverbalFa:
        "لحن کنجکاو و آرام (به‌جای لحن تمسخرآمیز نسبت به منبعی که طرف مقابل می‌خواند) باعث می‌شود تحلیل رسانه‌ای به جدل سیاسی تبدیل نشود.",
      persianContrastFa:
        "بسیاری از مخاطبان فارسی‌زبان یا به مدل رسانه‌های دولتی/یک‌صدا عادت دارند یا در واکنش به آن دچار بی‌اعتمادی مطلق به همهٔ رسانه‌ها می‌شوند. در آمریکا، چالش اصلی «فراوانی روایت‌های رقیب» و مدل اقتصادی جذب توجه (attention economy) است؛ مهارت کلیدی، سنجش اعتبار منبع، تفکیک واقعیت از تفسیر و مقایسهٔ چند منبع است نه بی‌اعتمادی کور یا اعتماد کور.",
      exceptionsFa:
        "در آمریکا روزنامه‌نگاری محلی (local investigative journalism)، خبرگزاری‌های سیمی (wire services مثل AP و Reuters) و رسانه‌های عمومی (NPR / PBS) هرکدام استانداردها، لحن‌ها و دغدغه‌های تحریریهٔ متفاوتی با شبکه‌های خبری کابلی ۲۴ ساعته دارند.",
      quiz: [
        {
          id: "c1-05-q1",
          promptEn:
            "A friend shares a dramatic viral screenshot quoting a major newspaper criticizing a policy. What is the smartest media-literacy check to mention casually?",
          promptFa:
            "دوستی یک اسکرین‌شات جنجالی از یک روزنامهٔ معتبر دربارهٔ انتقاد از یک سیاست به اشتراک می‌گذارد. هوشمندانه‌ترین بررسی سواد رسانه‌ای که می‌توانید دوستانه مطرح کنید چیست؟",
          options: [
            {
              textEn:
                "Tell them all mainstream media is fake and you never read any of it.",
              isBest: false,
              feedbackFa:
                "رد کلی و بدبینانه نشانهٔ سواد رسانه‌ای نیست و گفت‌وگو را می‌بندد.",
            },
            {
              textEn:
                "Check whether the piece is a guest op-ed rather than news reporting, and look up the original report it cites.",
              isBest: true,
              feedbackFa:
                "دقیق است! در شبکه‌های اجتماعی، ستون‌های نظر مهمان اغلب به نام خود روزنامه وایرال می‌شوند؛ چک کردن برچسب op-ed و منبع اصلی کلید اصلی است.",
            },
            {
              textEn:
                "Assume the headline is completely factual because it comes from a well-known newspaper.",
              isBest: false,
              feedbackFa:
                "حتی در روزنامه‌های معتبر، تیترها ممکن است برای جذب کلیک ساده یا گزنده نوشته شوند یا مربوط به بخش دیدگاه باشند.",
            },
          ],
        },
        {
          id: "c1-05-q2",
          promptEn:
            "Which sentence best separates an observable fact from media framing?",
          promptFa:
            "کدام جمله بهتر از همه یک واقعیت قابل مشاهده را از چارچوب‌بندی رسانه‌ای تفکیک می‌کند؟",
          options: [
            {
              textEn:
                "The city council recklessly slashed the parks budget in a cynical move.",
              isBest: false,
              feedbackFa:
                "واژه‌های «recklessly»، «slashed» و «cynical» همگی زبان احساسی و قضاوت‌محور (loaded language) هستند.",
            },
            {
              textEn:
                "The city council voted 6–3 to reduce parks funding by 4%; supporters called it fiscal discipline, while critics warned of deferred maintenance.",
              isBest: true,
              feedbackFa:
                "عالی! واقعیت عددی (رأی ۶ به ۳ و کاهش ۴ درصد) را جدا کرده و تفسیر دو طرف را با نسبت‌دهی دقیق (attribution) بیان کرده است.",
            },
            {
              textEn:
                "Everyone knows the city council doesn't care about public parks anymore.",
              isBest: false,
              feedbackFa:
                "تعمیم ذهنی و نسبت دادن انگیزه بدون شواهد است.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "تلفظ دقیق اصطلاحات رسانه‌ای و استفاده از مکث کوتاه برای تفکیک نقل‌قول و تفسیر در گفتار تحلیلی.",
      reductions: [
        {
          writtenEn: "Once you strip out the spin",
          spokenLikeEn: "Wun-choo strip out the spin",
          tipFa:
            "اتصال «Once you» به «Wun-choo» جریان گفتار را طبیعی و غیرکتابی می‌کند.",
        },
        {
          writtenEn: "It's worth checking who funded it",
          spokenLikeEn: "It's worth checking who FUN-did-it",
          tipFa:
            "تأکید روی «funded» و اتصال «funded it» توجه را به منبع مالی و تضاد منافع جلب می‌کند.",
        },
        {
          writtenEn: "More like an op-ed than straight reporting",
          spokenLikeEn: "More like an AH-ped than straight reporting",
          tipFa:
            "«op-ed» (مخفف opposite the editorial page) با تکیه بر هجای اول «AH-ped» تلفظ می‌شود.",
        },
      ],
      drillSentences: [
        "Notice how the loaded adjectives frame the policy before you even reach the data.",
        "That column reads more like a partisan op-ed than straight reporting.",
        "Once you strip out the spin, it's worth checking what the primary report actually says.",
      ],
    },
    roleplay: {
      instructionFa:
        "دربارهٔ خبرها و تیترهای جنجالی بدون تعصب، با تمرکز بر زبان، منبع و تفکیک واقعیت از نظر گفت‌وگو کنید.",
      roles: [
        {
          id: "c1-05-r1",
          labelFa: "نقش ۱: تحلیل یک تیتر جنجالی با دوست در کافه",
          toneFa: "کنجکاو، آرام و بدون قضاوت نسبت به دوست",
          scenarioPromptFa:
            "دوستتان یک خبر وایرال با تیتر تند دربارهٔ بازار مسکن را برای شما می‌خواند و هیجان‌زده واکنش نشان می‌دهد.",
          turns: [
            {
              partnerEn:
                "Did you see this? 'Housing market completely collapses overnight!' Everything is falling apart.",
              hintFa:
                "هیجان او را مسخره نکنید؛ با کنجکاوی منبع و عدد واقعی داخل متن را بپرسید.",
              sampleReplyEn:
                "Whoa, that's a dramatic headline. What's the actual stat underneath it—did sales volume dip, or did prices drop across the board?",
            },
            {
              partnerEn:
                "Let me scroll down... oh, it says home sales fell 4% in three suburban counties last month.",
              hintFa:
                "شکاف میان تیتر کلیک‌خور و واقعیت داده را آرام و دوستانه برجسته کنید.",
              sampleReplyEn:
                "Classic clickbait framing—a four-percent dip in three counties is real, sure, but calling it an overnight collapse definitely stretches the data.",
            },
            {
              partnerEn:
                "Yeah, I totally fell for the headline without checking the numbers.",
              hintFa:
                "همدلی کنید (برای همه پیش می‌آید) و یک عادت سادهٔ راستی‌آزمایی به اشتراک بگذارید.",
              sampleReplyEn:
                "Happens to all of us—those headlines are engineered for outrage. I've started scanning straight for the primary source before reacting.",
            },
          ],
        },
        {
          id: "c1-05-r2",
          labelFa: "نقش ۲: ارائهٔ تحلیل رسانه‌ای در یک گروه مطالعه یا جلسهٔ تیمی",
          toneFa: "حرفه‌ای، متعادل و مستند",
          scenarioPromptFa:
            "در یک جلسهٔ بررسی پوشش خبری صنعتتان، از شما می‌خواهند تفاوت پوشش دو مقاله دربارهٔ فناوری جدید شرکت را تحلیل کنید.",
          turns: [
            {
              partnerEn:
                "Why do these two articles about the exact same AI regulation sound like they're describing different planets?",
              hintFa:
                "به انتخاب واژگان، زاویهٔ دید (framing) و انتخاب نقل‌قول‌ها اشاره کنید.",
              sampleReplyEn:
                "It comes down to framing and source selection. Piece A interviews consumer advocates and highlights privacy risks, while Piece B quotes startup founders focused on innovation.",
            },
            {
              partnerEn:
                "So which one is more accurate for our executive brief?",
              hintFa:
                "توضیح دهید هر دو بخشی از واقعیت را نشان می‌دهند و پیشنهاد ترکیب با متن اصلی قانون بدهید.",
              sampleReplyEn:
                "Neither is factually false, but both leave out the other side's trade-offs. For our brief, I'd pull the actual bill text and summarize both stakeholder perspectives side by side.",
            },
            {
              partnerEn:
                "Good call—that keeps our brief objective. Can you draft that comparison?",
              hintFa:
                "تأیید کنید و چارچوب کار را کوتاه بیان کنید.",
              sampleReplyEn:
                "Absolutely—I'll separate the verified provisions from the competing interpretations so leadership gets a clean picture.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک خبر روز آمریکا را در دو رسانه با گرایش متفاوت بخوانید و یک تحلیل صوتی ۴ دقیقه‌ای ضبط کنید: (۱) واقعیت‌های مشترک و قابل راستی‌آزمایی، (۲) واژگان احساسی و چارچوب‌بندی هر تیتر، (۳) آنچه هر رسانه حذف یا کم‌رنگ کرده است.",
      targetMinutes: 8,
      checklistFa: [
        "حداقل سه نمونهٔ دقیق از loaded language یا framing مقایسه شده باشد.",
        "تفکیک news reporting و opinion/op-ed بررسی شده باشد.",
        "حداقل یک نمونه از bias by omission (سوگیری حذف) شناسایی شده باشد.",
        "لحن تحلیل خونسرد، مستند و غیرهیجانی باقی بماند.",
      ],
    },
    notebookTemplate: {
      situation: "مقایسه و تحلیل پوشش خبری متفاوت یک رویداد در رسانه‌های آمریکایی",
      relationship: "دوستان، همکاران یا هم‌کلاسی‌ها در بحث‌های اجتماعی و حرفه‌ای",
      goal: "تفکیک واقعیت از چارچوب‌بندی و زبان احساسی بدون ورود به جدل حزبی",
      naturalPhrase:
        "Once you strip out the loaded framing, what does the primary report actually show?",
      tone: "کنجکاو، تحلیلی، خونسرد و غیرجانبدارانه",
      nonverbal: "لحن آرام بدون تمسخر، توجه به منبع پیش از واکنش هیجانی",
      impliedMeaning:
        "دو گزارش می‌توانند هر دو «دقیق از نظر عددی» باشند اما از طریق انتخاب صفت و حذف زمینه، دو نتیجه‌گیری متضاد القا کنند.",
      culturalDifference:
        "به‌جای اعتماد مطلق یا بدبینی مطلق، سواد رسانه‌ای در فضای متکثر آمریکا بر تفکیک news از op-ed و ردیابی منبع دست‌اول تکیه دارد.",
      exceptionsAndDiversity:
        "خبرگزاری‌های سیمی (AP/Reuters)، روزنامه‌نگاری تحقیقی محلی، رسانه‌های عمومی و شبکه‌های کابلی هرکدام استانداردها و مدل‌های درآمدی متفاوتی دارند.",
    },
  },
  {
    id: "c1-06",
    level: "C1",
    lessonNumber: 6,
    globalNumber: 64,
    subGroupFa: "هویت، ارزش‌ها و جامعهٔ متکثر",
    titleFa: "هویت، تنوع و تعلق اجتماعی",
    titleEn: "Identity, Diversity & Inclusion",
    culturalThemes: ["society-identity", "history-memory", "social-relations"],
    situation: {
      settingFa:
        "کارگاه گفت‌وگوی محیط کار و ناهار غیررسمی در یک شرکت چندملیتی در آتلانتا دربارهٔ تعلق اجتماعی و تجربهٔ مهاجرت",
      relationshipFa:
        "همکاران با پیشینه‌های نژادی، قومی و مهاجرتی متفاوت (فضای محترمانه و حساس)",
      goalFa:
        "گفت‌وگوی دقیق، محترمانه و بدون کلیشه دربارهٔ race، ethnicity، immigration و inclusion؛ پاسخ هوشمندانه به پرسش‌های حساس دربارهٔ پیشینه",
      summaryFa:
        "در جامعهٔ آمریکا، مفاهیمی مثل race (نژاد به‌عنوان مقولهٔ اجتماعی-تاریخی)، ethnicity (قومیت و میراث فرهنگی)، nationality (تابعیت) و immigration (مهاجرت) بار تاریخی و اجتماعی بسیار مشخصی دارند. تسلط بر واژگان دقیق و پرهیز از کلیشه‌سازی یا برچسب‌زنی، سنگ‌بنای احترام اجتماعی در سطح C1 است.",
      dialogue: [
        {
          speaker: "Jordan",
          roleFa: "همکار آمریکایی",
          textEn:
            "I really appreciated what you shared in the ERG session today about navigating two cultural codes at work. I've noticed I sometimes hesitate to ask about someone's background because I don't want to cross a line.",
          translationFa:
            "از چیزی که امروز در جلسهٔ گروه همبستگی کارکنان دربارهٔ مدیریت دو کد فرهنگی در محل کار گفتی خیلی ممنونم. متوجه شده‌ام گاهی برای پرسیدن دربارهٔ پیشینهٔ افراد تردید می‌کنم چون نمی‌خواهم از خطی عبور کنم.",
          toneNoteFa: "صادق، محترمانه و آسیب‌پذیر؛ نمونه‌ای از کنجکاوی با حسن نیت",
        },
        {
          speaker: "Saba",
          roleFa: "همکار ایرانی-آمریکایی",
          textEn:
            "Honestly, intent and phrasing make all the difference. When someone asks, 'Where are you really from?' after I say Chicago, it can feel like they're questioning whether I belong here.",
          translationFa:
            "راستش نیت و نحوهٔ بیان همهٔ تفاوت را می‌سازد. وقتی بعد از اینکه می‌گویم اهل شیکاگو هستم کسی می‌پرسد «واقعاً اهل کجایی؟»، ممکن است این حس را بدهد که تعلق من به اینجا را زیر سؤال می‌برد.",
          toneNoteFa:
            "توضیح شفاف و بدون حالت تهاجمی دربارهٔ یک microaggression رایج",
        },
        {
          speaker: "Jordan",
          roleFa: "همکار آمریکایی",
          textEn:
            "That makes total sense. What actually feels welcoming if you're genuinely curious about someone's heritage?",
          translationFa:
            "کاملاً منطقی است. اگر واقعاً دربارهٔ میراث فرهنگی کسی کنجکاو باشی، چه نوع پرسشی حس خوشایند و پذیرا می‌دهد؟",
          toneNoteFa: "شنوندگی فعال و تمایل به یادگیری بدون حالت دفاعی",
        },
        {
          speaker: "Saba",
          roleFa:
            "همکار ایرانی-آمریکایی",
          textEn:
            "Usually letting the person bring it up—or asking something open like, 'What's your family's story?' or 'Did you grow up around here?' That gives people room to share what they want without reducing them to a label.",
          translationFa:
            "معمولاً اجازه دادن به خود فرد برای مطرح کردنش—یا پرسش بازی مثل «داستان خانواده‌ات چطور است؟» یا «همین اطراف بزرگ شدی؟» این‌طوری آدم‌ها فضا دارند هرچه می‌خواهند بگویند بدون اینکه به یک برچسب تقلیل داده شوند.",
          toneNoteFa: "راهنمایی سازنده، ظریف و انسانی",
        },
      ],
      observationQuestionFa:
        "چرا پرسش «Where are you *really* from?» در بافت آمریکا اغلب حساسیت‌برانگیز است و چه تفاوتی با پرسش‌های باز دربارهٔ داستان خانوادگی یا پیشینه دارد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "I don't want to make assumptions—how do you prefer to describe your background?",
        meaningFa: "نمی‌خواهم پیش‌فرض بگذارم—خودتان ترجیح می‌دهید پیشینه‌تان را چطور توصیف کنید؟",
        toneFa: "بسیار محترمانه، دقیق و آگاه",
        impliedMeaningFa:
          "برای حق خودتعریفی فرد ارزش قائلم و از برچسب‌گذاری عجولانه پرهیز می‌کنم.",
        exampleEn:
          "I don't want to make assumptions—how do you prefer to describe your heritage when you talk about it?",
      },
      {
        phraseEn: "I can only speak from my own experience, since no community is a monolith.",
        meaningFa: "من فقط می‌توانم از تجربهٔ خودم بگویم، چون هیچ جامعه‌ای یکدست و یکپارچه نیست.",
        toneFa: "اندیشمندانه، متواضع و ضدکلیشه",
        impliedMeaningFa:
          "از نقش «نمایندهٔ کل یک قوم یا ملیت» فاصله می‌گیرم و تنوع درونی جوامع را به رسمیت می‌شناسم.",
        exampleEn:
          "I can only speak from my own experience—Iranian Americans are far from a monolith, especially across generations.",
      },
      {
        phraseEn: "It's important not to conflate nationality, ethnicity, and race.",
        meaningFa: "مهم است که ملیت، قومیت و نژاد را با هم خلط نکنیم.",
        toneFa: "تحلیلی، دقیق و آموزشی",
        impliedMeaningFa:
          "به پیچیدگی لایه‌های هویتی در جامعهٔ آمریکا مسلطم و با دقت مفهومی گفتگو می‌کنم.",
        exampleEn:
          "When reading U.S. census data, it's important not to conflate nationality, ethnicity, and race.",
      },
      {
        phraseEn: "Inclusion goes beyond representation—it's about who actually gets heard.",
        meaningFa: "شمول‌گرایی فراتر از صرف حضور عددی است—بحث این است که صدای چه کسی واقعاً شنیده می‌شود.",
        toneFa: "حرفه‌ای و عمیق",
        impliedMeaningFa:
          "تفاوت diversity (تنوع ترکیبی) و inclusion/belonging (احساس تعلق و اثرگذاری) را به‌خوبی می‌فهمم.",
        exampleEn:
          "Hiring diverse talent is step one, but inclusion goes beyond representation—it's about who shapes decisions.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در آمریکا گفت‌وگو دربارهٔ هویت، نژاد و تنوع عمیقاً با تاریخ این کشور (از برده‌داری و جنبش حقوق مدنی تا موج‌های مهاجرت) گره خورده است. در این بافت، «نژاد» (race) یک مقولهٔ اجتماعی-تاریخی است نه زیستی، «قومیت» (ethnicity) به میراث فرهنگی و زبانی اشاره دارد، و «تعلق» (belonging) بر این اصل استوار است که آمریکایی بودن محدود به یک ظاهر، نام یا لهجه نیست.",
      expectationsFa:
        "از فرد در سطح C1 انتظار می‌رود از کلیشه‌های حتی ظاهراً مثبت (مثل model minority یا تعمیم ویژگی‌های یک گروه)، از پرسش‌های هویت‌سنج (مثل Where are you *really* from?) و از اجبار یک فرد به سخن گفتن به نمایندگی از کل گروهش پرهیز کند.",
      nonverbalFa:
        "در گفت‌وگوهای هویتی، گوش دادن بدون حالت دفاعی، تماس چشمی محترمانه، و نپریدن میان تجربهٔ شخصی دیگران برای کوچک‌شماری یا انکار آن (مثلاً با «من که نژاد نمی‌بینم») نشانهٔ بلوغ فرهنگی است.",
      persianContrastFa:
        "در فارسی گاهی واژه‌های «نژاد»، «ملیت» و «قومیت» به‌جای هم به کار می‌روند و پرسیدن مستقیم دربارهٔ اصالت خانوادگی یا شهر زادگاه («اصالتاً کجایی هستید؟») معمولاً نشانهٔ صمیمیت و یافتن آشنایی مشترک است. در آمریکا، پرسیدن «Where are you really from?» از کسی که همین‌جا بزرگ شده یا شهروند است، می‌تواند ناخواسته پیام «تو غریبه‌ای و واقعاً آمریکایی نیستی» منتقل کند.",
      exceptionsFa:
        "نحوهٔ خودتعریفی افراد درون یک جامعه بسیار متنوع است: مثلاً برخی ترجیح می‌دهند «Iranian American» بگویند، برخی «Persian»، برخی صرفاً «American». همچنین در بین گروه‌های دیگر (مثل Hispanic/Latino/Latine یا Black/African American) نیز ترجیح‌های نسلی و فردی متفاوت است؛ بهترین معیار پیروی از واژه‌ای است که خود فرد به کار می‌برد.",
      quiz: [
        {
          id: "c1-06-q1",
          promptEn:
            "A coworker born and raised in Texas with Korean heritage tells you they're from Austin. Which follow-up is most culturally respectful?",
          promptFa:
            "همکاری که در تگزاس متولد و بزرگ شده و تبار کره‌ای دارد می‌گوید اهل آستین است. کدام پرسش بعدی از نظر فرهنگی محترمانه‌تر است؟",
          options: [
            {
              textEn:
                "No, I mean where are you *really* from originally?",
              isBest: false,
              feedbackFa:
                "این جمله یک microaggression کلاسیک است و به طرف مقابل حس «خارجی همیشگی» (perpetual foreigner) می‌دهد.",
            },
            {
              textEn:
                "Oh nice! Did you grow up there? Austin has changed so much over the last decade.",
              isBest: true,
              feedbackFa:
                "طبیعی، محترمانه و پذیرا؛ اگر خودش مایل باشد در ادامه دربارهٔ پیشینهٔ خانوادگی‌اش صحبت خواهد کرد.",
            },
            {
              textEn:
                "Wow, your English is so good for someone of Asian background!",
              isBest: false,
              feedbackFa:
                "تحسین زبان مادری کسی که در آمریکا بزرگ شده، ناخواسته او را غیربومی فرض می‌کند و آزاردهنده است.",
            },
          ],
        },
        {
          id: "c1-06-q2",
          promptEn:
            "During a discussion, someone asks you to explain 'what Middle Eastern people think' about a broad social topic. What is the most nuanced C1 reply?",
          promptFa:
            "در یک گفت‌وگو، کسی از شما می‌خواهد توضیح دهید «مردم خاورمیانه دربارهٔ یک موضوع اجتماعی گسترده چه فکری می‌کنند». دقیق‌ترین پاسخ سطح C1 چیست؟",
          options: [
            {
              textEn:
                "I can share my personal perspective and some context I've observed, though the region—and its diaspora—is hugely diverse, so you'll hear very different views.",
              isBest: true,
              feedbackFa:
                "عالی! هم مشارکت سازنده دارد و هم با ظرافت از دام کلیشه‌سازی و «نمایندگی کل یک منطقه» خارج می‌شود.",
            },
            {
              textEn:
                "Give one sweeping answer as if everyone in the region shares the exact same view.",
              isBest: false,
              feedbackFa:
                "تعمیم یکدست‌ساز (essentializing) دقت گفت‌وگو را از بین می‌برد و کلیشه را تقویت می‌کند.",
            },
            {
              textEn:
                "Snap back that it's an ignorant question and walk away.",
              isBest: false,
              feedbackFa:
                "اگرچه سؤال کلیشه‌ای است، پاسخ تهاجمی فرصت آموزش محترمانه و گفت‌وگو را از بین می‌برد.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "آهنگ گرم، غیرتهاجمی و واضح هنگام اصلاح یک سوءبرداشت فرهنگی (educating without lecturing).",
      reductions: [
        {
          writtenEn: "I don't want to make assumptions",
          spokenLikeEn: "I don't wanna make assumptions",
          tipFa:
            "نرم کردن «want to» به «wanna» جمله را انسانی و صمیمی نگه می‌دارد، نه خشک و بخشنامه‌ای.",
        },
        {
          writtenEn: "Intent and phrasing make all the difference",
          spokenLikeEn: "In-TENT and PHRA-zing make all the difference",
          tipFa:
            "تأکید متعادل روی دو کلیدواژه، پیام آموزشی را روشن و بدون سرزنش منتقل می‌کند.",
        },
        {
          writtenEn: "No community is a monolith",
          spokenLikeEn: "No com-MYOO-ni-tee'z a MAH-no-lith",
          tipFa:
            "تلفظ دقیق «monolith» (/ˈmɑːnəlɪθ/) یکی از واژگان کلیدی و پرتکرار در گفتمان اجتماعی C1 است.",
        },
      ],
      drillSentences: [
        "I can only speak from my own experience, since no community is a monolith.",
        "I don't want to make assumptions—how do you prefer to describe your background?",
        "Intent and phrasing make all the difference when asking about someone's heritage.",
      ],
    },
    roleplay: {
      instructionFa:
        "با لحن آرام، دقیق و بدون کلیشه دربارهٔ هویت، مهاجرت و تعلق گفتگو کنید.",
      roles: [
        {
          id: "c1-06-r1",
          labelFa: "نقش ۱: پاسخ محترمانه اما دقیق به «Where are you really from?»",
          toneFa: "آرام، بااعتمادبه‌نفس و غیرتدافعی",
          scenarioPromptFa:
            "در یک رویداد شبکه‌سازی، فردی پس از شنیدن اینکه در بوستون زندگی می‌کنید با لحن کنجکاوانه می‌پرسد اصلاً و واقعاً اهل کجایید.",
          turns: [
            {
              partnerEn:
                "You're from Boston? I mean, where are you *really* from—I hear a little accent.",
              hintFa:
                "بدون تنش، لایه‌های هویتی خود را روشن کنید و در صورت تمایل با نرمی آگاهی بدهید.",
              sampleReplyEn:
                "I live in Boston now—and if you're asking about my background, I grew up in Iran and moved to the U.S. several years ago.",
            },
            {
              partnerEn:
                "Oh, cool! I hope that wasn't weird to ask—I'm just terrible at knowing how to bring it up.",
              hintFa:
                "حسن نیت او را ببینید و خیلی کوتاه و دوستانه راهنمایی سازنده بدهید.",
              sampleReplyEn:
                "No worries at all, I can tell you're genuinely curious. Usually asking 'What's your background?' or 'Where did you grow up?' lands really warmly.",
            },
            {
              partnerEn:
                "That's super helpful, thank you! What brought you to Boston originally?",
              hintFa:
                "گفت‌وگو را به مسیر طبیعی و صمیمی برگردانید.",
              sampleReplyEn:
                "Grad school originally—and I ended up falling in love with the city, minus the February snow!",
            },
          ],
        },
        {
          id: "c1-06-r2",
          labelFa: "نقش ۲: مشارکت در گفت‌وگوی تیمی دربارهٔ تنوع و شمول (DEI)",
          toneFa: "اندیشمندانه، سازنده و حرفه‌ای",
          scenarioPromptFa:
            "در جلسهٔ طراحی فرهنگ سازمانی، همکارتان می‌گوید «تنوع فقط عدد و آمار است و روی کار روزمره اثری ندارد».",
          turns: [
            {
              partnerEn:
                "Honestly, sometimes I feel like all this diversity talk is just checking boxes.",
              hintFa:
                "بخش درست حرف او (خطر نمایشی بودن) را تأیید کنید، سپس تفاوت نمایش و شمول واقعی را توضیح دهید.",
              sampleReplyEn:
                "I get that skepticism—when it's treated as a quota, it really does feel performative. For me, the practical value is inclusion: making sure different perspectives actually improve how we solve problems.",
            },
            {
              partnerEn:
                "Can you give me a concrete example of how that shows up in our team?",
              hintFa:
                "یک مثال واقعی از کار تیمی (مثل طراحی محصول یا شیوهٔ ادارهٔ جلسات) بزنید.",
              sampleReplyEn:
                "Sure—last quarter, when we gathered async feedback before brainstorming instead of only rewarding the loudest voices in the room, quieter teammates caught two edge cases we'd missed.",
            },
            {
              partnerEn:
                "Okay, framed like that, it just sounds like good management.",
              hintFa:
                "هم‌راستایی ایجاد کنید و جمع‌بندی مثبت کنید.",
              sampleReplyEn:
                "Exactly—at its best, inclusion really is just thoughtful, high-performing teamwork.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک روایت و تحلیل ۳ تا ۴ دقیقه‌ای دربارهٔ مفهوم «هویت چندلایه و تعلق» در جامعهٔ آمریکا ضبط کنید؛ توضیح دهید چگونه بدون کلیشه‌سازی، دربارهٔ پیشینهٔ خودتان یا فرهنگ‌های دیگر با مخاطب آمریکایی گفتگو می‌کنید.",
      targetMinutes: 7,
      checklistFa: [
        "تفکیک دقیق nationality، ethnicity و race در مثال‌ها رعایت شده باشد.",
        "حداقل یک عبارت ضدکلیشه (مثل no community is a monolith) به کار رفته باشد.",
        "پاسخ محترمانه به یک پرسش حساس هویتی تمرین شده باشد.",
        "لحن گفتار آرام، روشن و بدون حالت تدافعی یا شعارزدگی باشد.",
      ],
    },
    notebookTemplate: {
      situation: "گفت‌وگو دربارهٔ هویت، پیشینهٔ مهاجرتی، نژاد، قومیت و تعلق در محیط کار یا اجتماع",
      relationship: "همکاران، دوستان یا آشنایان با پیشینه‌های فرهنگی و نسلی متفاوت",
      goal: "ارتباط دقیق و محترمانه بدون کلیشه، برچسب‌زنی یا ایجاد احساس بیگانگی",
      naturalPhrase:
        "I can only speak from my own experience, since no community is a monolith.",
      tone: "محترمانه، کنجکاو، ظریف و غیرتدافعی",
      nonverbal: "گوش دادن کامل، تماس چشمی باز، پرهیز از واکنش دفاعی هنگام دریافت بازخورد فرهنگی",
      impliedMeaning:
        "پرسش‌هایی مثل «Where are you really from?» ممکن است ناخواسته تعلق فرد به جامعهٔ آمریکا را زیر سؤال ببرد.",
      culturalDifference:
        "در فارسی پرسیدن از اصالت خانوادگی اغلب نشانهٔ صمیمیت است؛ در آمریکا به دلیل تاریخ نژادی و مهاجرتی، نحوهٔ پرسشگری دربارهٔ پیشینه نیازمند دقت بیشتری است.",
      exceptionsAndDiversity:
        "افراد درون یک گروه ممکن است برچسب‌های متفاوتی را ترجیح دهند؛ بهترین راه، پیروی از شیوهٔ خودتعریفی خود فرد است.",
    },
  },
  {
    id: "c1-07",
    level: "C1",
    lessonNumber: 7,
    globalNumber: 65,
    subGroupFa: "هویت، ارزش‌ها و جامعهٔ متکثر",
    titleFa: "گفت‌وگو دربارهٔ مذهب و ارزش‌ها",
    titleEn: "Religion, Values & Respectful Inquiry",
    culturalThemes: ["privacy", "society-identity", "politeness"],
    situation: {
      settingFa:
        "صرف شام در خانهٔ یک همکار در مینیاپولیس با حضور مهمانانی از پیشینه‌های مذهبی و غیرمذهبی مختلف",
      relationshipFa:
        "همکاران و دوستان تازه‌آشنا (رابطهٔ دوستانه اما نیازمند حفظ حریم باورهای شخصی)",
      goalFa:
        "طرح پرسش محترمانه دربارهٔ سنت‌ها و ارزش‌ها، پاسخ آرام به پرسش‌های حساس دربارهٔ باور شخصی، و تشخیص مرز حریم خصوصی",
      summaryFa:
        "ایالات متحده از نظر باورهای مذهبی و غیرمذهبی یکی از متکثرترین جوامع جهان است—از مسیحیان اونجلیکال و کاتولیک تا یهودیان، مسلمانان، هندوها، بودایی‌ها و افراد بی‌دین یا معنویت‌گرا. در این بافت، احترام به آزادی باور، پرهیز از تحمیل یا قضاوت، و تشخیص مرز گفت‌وگوی شخصی بسیار مهم است.",
      dialogue: [
        {
          speaker: "Hannah",
          roleFa: "میزبان آمریکایی",
          textEn:
            "Before we dig in, I made sure the vegetable stew is completely separate from the meat—and please tell me if there's anything else I should keep in mind for your dietary traditions.",
          translationFa:
            "قبل از اینکه شروع کنیم، مطمئن شدم خوراک سبزیجات کاملاً جدا از گوشت است—و لطفاً بگو اگر نکتهٔ دیگری برای سنت‌های غذایی‌ات باید رعایت کنم.",
          toneNoteFa: "مهمان‌پذیر، آگاه و بدون پرس‌وجوی فضولانه دربارهٔ سطح دینداری",
        },
        {
          speaker: "Omid",
          roleFa: "مهمان",
          textEn:
            "That's so thoughtful of you, Hannah—everything looks amazing. My family actually observes some cultural holidays more than strict religious rules, so I'm pretty easy to host.",
          translationFa:
            "خیلی باملاحظه‌ای هانا—همه‌چیز فوق‌العاده به نظر می‌رسد. خانوادهٔ من در واقع بیشتر برخی اعیاد فرهنگی را نگه می‌دارند تا قواعد سخت‌گیرانهٔ مذهبی، برای همین میزبانی از من خیلی راحت است.",
          toneNoteFa: "گرم، شفاف در حد دلخواه و بدون نیاز به توضیح اضافی",
        },
        {
          speaker: "Rachel",
          roleFa: "مهمان دیگر",
          textEn:
            "If you don't mind my asking, I've always wondered how people balance keeping family traditions alive here when the broader calendar revolves around Christmas and Easter.",
          translationFa:
            "اگر ناراحت نمی‌شوی بپرسم، همیشه برایم سؤال بوده آدم‌ها اینجا چطور بین زنده نگه داشتن سنت‌های خانوادگی و تقویم عمومی که حول کریسمس و عید پاک می‌چرخد تعادل برقرار می‌کنند.",
          toneNoteFa:
            "الگوی عالی پرسشگری محترمانه: اجازه گرفتن («If you don't mind my asking») و تمرکز بر تجربهٔ انسانی به جای قضاوت اعتقادی",
        },
        {
          speaker: "Omid",
          roleFa: "مهمان",
          textEn:
            "Not at all—I actually enjoy the mix. We celebrate Nowruz with a big spring table, and we still love putting up winter lights in December. For us, the shared values—family, gratitude, renewal—matter more than any single label.",
          translationFa:
            "اصلاً ناراحت نمی‌شوم—راستش از این ترکیب لذت می‌برم. نوروز را با سفرهٔ بزرگ بهاری جشن می‌گیریم و در دسامبر هم از روشن کردن چراغ‌های زمستانی لذت می‌بریم. برای ما ارزش‌های مشترک—خانواده، قدردانی و نوشدن—مهم‌تر از یک برچسب خاص است.",
          toneNoteFa: "پل‌زننده میان فرهنگ‌ها، عمیق و محترمانه",
        },
      ],
      observationQuestionFa:
        "چگونه Rachel اجازهٔ ورود به یک موضوع شخصی را گرفت و چگونه Omid مرز شخصی خودش را تعیین کرد بدون اینکه مکالمه خشک یا دفاعی شود؟",
    },
    functionalPhrases: [
      {
        phraseEn: "If you don't mind my asking—and feel free to skip this—...",
        meaningFa: "اگر اشکالی ندارد بپرسم—و کاملاً راحت باش اگر نمی‌خواهی جواب بدهی—...",
        toneFa: "بسیار محترمانه و حریم‌شناس",
        impliedMeaningFa:
          "می‌دانم موضوع می‌تواند شخصی باشد و به تو حق کامل می‌دهم مرز بگذاری.",
        exampleEn:
          "If you don't mind my asking—and feel free to skip this—how does your family typically observe Yom Kippur?",
      },
      {
        phraseEn: "I respect that—that's just not how I personally practice or see it.",
        meaningFa: "به آن احترام می‌گذارم—فقط شیوهٔ عمل یا نگاه شخصی خودم این‌طور نیست.",
        toneFa: "آرام، مرزبندی‌شده و بدون قضاوت",
        impliedMeaningFa:
          "اختلاف باور را می‌پذیرم بدون اینکه بخواهم دیگری را قانع کنم یا باور خودم را پنهان کنم.",
        exampleEn:
          "I totally respect that tradition—it's just not something I personally observe.",
      },
      {
        phraseEn: "That's a deeply personal topic for me, so I usually keep it private.",
        meaningFa: "این موضوع برایم بسیار شخصی است، بنابراین معمولاً خصوصی نگهش می‌دارم.",
        toneFa: "مودبانه، قاطع و شفاف (مرزبندی سالم)",
        impliedMeaningFa:
          "در فرهنگ آمریکا تعیین مرز محترمانه دربارهٔ مذهب کاملاً پذیرفته و محترم است.",
        exampleEn:
          "I appreciate your curiosity, though my spiritual beliefs are pretty personal, so I usually keep them private at work.",
      },
      {
        phraseEn: "Even though our traditions differ, it sounds like we share a lot of the same core values.",
        meaningFa: "با اینکه سنت‌هایمان متفاوت است، به نظر می‌رسد بسیاری از ارزش‌های بنیادین مشترک داریم.",
        toneFa: "گرم، فراگیر و پیونددهنده",
        impliedMeaningFa:
          "تفاوت را پاک نمی‌کنم اما نقطهٔ اشتراک انسانی را برجسته می‌کنم.",
        exampleEn:
          "Even though our traditions differ, that focus on hospitality and community feels really familiar.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در آمریکا، آزادی مذهب و جدایی دین از حکومت (First Amendment) تنها یک اصل حقوقی نیست، بلکه یک هنجار اجتماعی است. به‌ویژه در محیط کار و دانشگاه، نباید فرض کرد همه هم‌دین هستند یا حتی مذهبی هستند (مثلاً گفتن «Happy Holidays» در کنار یا به‌جای «Merry Christmas» در محیط‌های متکثر). هم‌زمان، در بسیاری از مناطق آمریکا مذهب نقش بسیار پررنگی در زندگی اجتماعی و خیریه دارد.",
      expectationsFa:
        "کنجکاوی محترمانه دربارهٔ آیین‌ها و سنت‌ها معمولاً با روی خوش روبه‌رو می‌شود، به شرطی که با «اجازه گرفتن»، پرهیز از بحث کلامیِ برنده-بازنده، و پرهیز از تبلیغ مذهبی (proselytizing) یا تمسخر باور دیگران همراه باشد.",
      nonverbalFa:
        "اگر طرف مقابل پاسخ کوتاه داد، موضوع را عوض کرد یا مکث معذب‌کننده‌ای داشت، آن را نشانهٔ «مرز شخصی» بخوانید و دیگر پیگیری نکنید.",
      persianContrastFa:
        "در فرهنگ ایرانی، بسته به جمع، ممکن است دربارهٔ باور مذهبی یا بی‌باوری افراد بسیار صریح‌تر سؤال شود یا فرض شود هر فردی با نام یا ملیت ایرانی، یک الگوی دینی یا غیردینی خاص دارد. در آمریکا، گره‌زدن خودکار ملیت به یک سطح خاص از دینداری خطاست و هر فرد می‌تواند ترکیبی منحصربه‌فرد از فرهنگ، سنت و باور (یا عدم باور) داشته باشد.",
      exceptionsFa:
        "تنوع منطقه‌ای در آمریکا در این موضوع بسیار شدید است: در کمربند مذهبی جنوب و بخش‌هایی از غرب میانه، پرسیدن «What church do you go to?» ممکن است یک سؤال عادی همسایگی و نشانهٔ صمیمیت باشد؛ در حالی که در شهرهای بزرگ سواحل شرق و غرب یا محیط‌های شرکتی، پرسش مستقیم دربارهٔ مذهب همکار اغلب عبور از حریم خصوصی تلقی می‌شود.",
      quiz: [
        {
          id: "c1-07-q1",
          promptEn:
            "You just moved to a suburban neighborhood in Tennessee, and a friendly neighbor warmly asks: 'Have you found a church home yet?' You are not Christian (or not religious). What is the most culturally savvy response?",
          promptFa:
            "تازه به محله‌ای در تنسی نقل مکان کرده‌اید و همسایهٔ خوش‌برخوردی با گرمی می‌پرسد: «هنوز کلیسای محلی‌تان را پیدا کرده‌اید؟» شما مسیحی (یا مذهبی) نیستید. هوشمندانه‌ترین پاسخ فرهنگی چیست؟",
          options: [
            {
              textEn:
                "Say sharply that it's illegal and rude to ask people about religion.",
              isBest: false,
              feedbackFa:
                "واکنش بیش‌ازحد تند است؛ در جنوب آمریکا این پرسش اغلب صرفاً راهی محلی برای خوشامدگویی و پیوند اجتماعی است نه تفتیش عقاید.",
            },
            {
              textEn:
                "Respond warmly while keeping your boundary: 'That's so kind of you to ask! We don't attend church, actually, but we'd love recommendations for community events or volunteer groups around here.'",
              isBest: true,
              feedbackFa:
                "فوق‌العاده! نیت دوستانهٔ همسایه را می‌بیند، صادقانه مرز می‌گذارد و پیوند همسایگی را روی زمینهٔ مشترک (اجتماع محلی) ادامه می‌دهد.",
            },
            {
              textEn:
                "Lie and promise to show up at their church on Sunday just to be polite.",
              isBest: false,
              feedbackFa:
                "دادن وعدهٔ غیرواقعی به خاطر رودربایستی، در ادامه باعث شرمندگی و سوءتفاهم می‌شود.",
            },
          ],
        },
        {
          id: "c1-07-q2",
          promptEn:
            "A coworker asks a sensitive theological question at lunch that you feel uncomfortable debating at work. What is the best C1 boundary?",
          promptFa:
            "همکاری سر ناهار یک پرسش حساس اعتقادی می‌پرسد که مایل نیستید در محیط کار دربارهٔ آن بحث کنید. بهترین مرزبندی سطح C1 چیست؟",
          options: [
            {
              textEn:
                "Smile warmly and say: 'That's a really rich topic—honestly, I tend to keep deeper religious discussions pretty personal at work, though I'm always happy to share about cultural holidays.'",
              isBest: true,
              feedbackFa:
                "بسیار حرفه‌ای و محترمانه؛ بدون دلخوری، مرز روشن می‌گذارد و مسیر امن گفت‌وگو را نشان می‌دهد.",
            },
            {
              textEn:
                "Launch into a 15-minute debate to prove why their perspective is flawed.",
              isBest: false,
              feedbackFa:
                "ورود به مناظرهٔ اعتقادی در محیط کار آمریکایی معمولاً به تنش پایدار و ناراحتی جمع منجر می‌شود.",
            },
            {
              textEn:
                "Go silent and stare at your phone until they walk away.",
              isBest: false,
              feedbackFa:
                "پاسخ ندادن و سکوت سنگین، به‌جای مرزبندی محترمانه، تنش اجتماعی ایجاد می‌کند.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "آهنگ ملایم و دعوت‌کننده هنگام طرح پرسش‌های حریم‌شناس و آهنگ آرام و مطمئن هنگام تعیین مرز شخصی.",
      reductions: [
        {
          writtenEn: "If you don't mind my asking",
          spokenLikeEn: "If-yoo don't mind my asking",
          tipFa:
            "سرعت ملایم و آهنگ صمیمی در این عبارت نشان می‌دهد واقعاً به حق نه گفتن طرف مقابل احترام می‌گذارید.",
        },
        {
          writtenEn: "Feel free to skip this",
          spokenLikeEn: "Feel free-da skip this",
          tipFa:
            "تبدیل «to» به «da» و لحن سبک، جمله را طبیعی و بدون سنگینی غیرلازم می‌کند.",
        },
        {
          writtenEn: "I tend to keep it private",
          spokenLikeEn: "I tend-da keep-it private",
          tipFa:
            "استفاده از «tend to» با لحن خنثی و لبخند، مرزبندی را کاملاً غیرتهاجمی می‌کند.",
        },
      ],
      drillSentences: [
        "If you don't mind my asking—and feel free to skip this—how does your family celebrate?",
        "That's so kind of you to ask; we don't observe that tradition, though we love learning about it.",
        "I appreciate your curiosity, though I usually keep deeper faith topics pretty personal at work.",
      ],
    },
    roleplay: {
      instructionFa:
        "در این تمرین، هم کنجکاوی محترمانه دربارهٔ سنت‌های دیگران و هم تعیین مرز آرام برای باورهای شخصی خودتان را تمرین کنید.",
      roles: [
        {
          id: "c1-07-r1",
          labelFa: "نقش ۱: پاسخ محترمانه به پرسش حساس دربارهٔ باور شخصی در محیط کار",
          toneFa: "آرام، محترمانه و مرزبندی‌شده",
          scenarioPromptFa:
            "همکاری با کنجکاوی اما کمی مستقیم دربارهٔ باور مذهبی شخصی شما و دلیل سبک زندگی‌تان سؤال می‌پرسد.",
          turns: [
            {
              partnerEn:
                "Wait, so are you practicing, or did you grow up religious and move away from it?",
              hintFa:
                "با آرامش تصمیم بگیرید چقدر می‌خواهید به اشتراک بگذارید و مرز دلخواهتان را محترمانه بگذارید.",
              sampleReplyEn:
                "I appreciate the curiosity! My family has rich cultural traditions I really cherish, though I tend to keep my personal spiritual views pretty private at work.",
            },
            {
              partnerEn:
                "Oh, totally fair—sorry if that was too personal!",
              hintFa:
                "بخشش و اطمینان خاطر بدهید تا فضا دوباره راحت شود و پل گفت‌وگوی امن بزنید.",
              sampleReplyEn:
                "No need to apologize at all—I know you meant well. I'm always happy to chat about our holiday foods and cultural traditions, though!",
            },
            {
              partnerEn:
                "I'd actually love that—you mentioned Nowruz earlier, right?",
              hintFa:
                "با گرمی و کوتاه سنت فرهنگی را معرفی کنید.",
              sampleReplyEn:
                "Yes! It marks the exact start of spring—it's all about renewal, family gatherings, and way too many amazing pastries.",
            },
          ],
        },
        {
          id: "c1-07-r2",
          labelFa: "نقش ۲: پرسش محترمانه دربارهٔ سنت مذهبی یا فرهنگی همکار",
          toneFa: "کنجکاو، ظریف و غیرقضاوتگر",
          scenarioPromptFa:
            "همکارتان اشاره می‌کند که هفتهٔ آینده برای یک روزه یا آیین مذهبی مرخصی می‌گیرد و شما می‌خواهید محترمانه بیشتر بدانید و هماهنگی کاری را آسان کنید.",
          turns: [
            {
              partnerEn:
                "Just a heads-up, I'll be offline Thursday and Friday for the holiday.",
              hintFa:
                "ابتدا حمایت کاری را نشان دهید و سپس با اجازه گرفتن، پرسش محترمانه بپرسید.",
              sampleReplyEn:
                "Thanks for the heads-up—I've got your coverage handled. If you don't mind my asking, is there a traditional greeting people use for the holiday?",
            },
            {
              partnerEn:
                "That's really sweet of you to ask! People usually say 'Have a meaningful holiday' since it's more reflective than festive.",
              hintFa:
                "از ظرافت تفاوت آیین قدردانی کنید و آرزوی مناسب بگویید.",
              sampleReplyEn:
                "I'm so glad I asked instead of guessing 'Happy holiday.' I hope you have a really meaningful couple of days with your family.",
            },
            {
              partnerEn:
                "Thank you—that genuinely means a lot.",
              hintFa:
                "با گرمی و حرفه‌ای جمع‌بندی کنید.",
              sampleReplyEn:
                "Of course! Let's sync briefly Wednesday afternoon so you can unplug completely.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک تمرین گفتاری ۳ دقیقه‌ای ضبط کنید و در آن توضیح دهید در دو موقعیت زیر دقیقاً چه می‌گویید: (۱) وقتی همسایه‌ای در یک شهر مذهبی آمریکا شما را به کلیسایش دعوت می‌کند، (۲) وقتی خودتان می‌خواهید دربارهٔ یک آیین مذهبی یا ارزشی همکار آمریکایی سؤال محترمانه بپرسید.",
      targetMinutes: 6,
      checklistFa: [
        "مرزبندی شخصی بدون توهین یا توجیه طولانی انجام شده باشد.",
        "عبارت اجازه گرفتن (If you don't mind my asking...) درست استفاده شده باشد.",
        "نیت دوستانهٔ مخاطب به رسمیت شناخته شده باشد.",
        "تفاوت بافت‌های منطقه‌ای آمریکا در گفت‌وگو لحاظ شده باشد.",
      ],
    },
    notebookTemplate: {
      situation: "پرسش و پاسخ دربارهٔ باورها، مذهب، آیین‌ها و ارزش‌های شخصی در جمع‌های آمریکایی",
      relationship: "همکاران، همسایه‌ها و دوستان از پیشینه‌های اعتقادی و غیرمذهبی مختلف",
      goal: "احترام به تکثر باورها، پرسشگری امن و حفظ مرز حریم شخصی بدون تنش",
      naturalPhrase:
        "If you don't mind my asking—and feel free to skip this—is there a respectful way to greet people for this occasion?",
      tone: "محترمانه، گرم، غیرقضاوتگر و مرزبندی‌شده",
      nonverbal: "توجه به نشانه‌های معذب شدن طرف مقابل، تغییر موضوع محترمانه در صورت بسته بودن پاسخ",
      impliedMeaning:
        "در برخی مناطق آمریکا پرسیدن از کلیسا نشانهٔ مهمان‌نوازی است؛ در محیط‌های شرکتی تعیین مرز شخصی دربارهٔ ایمان کاملاً عادی و محترم است.",
      culturalDifference:
        "در آمریکا پیوند خودکار میان ملیت و سطح دینداری پذیرفته نیست و تفکیک سنت فرهنگی از باور مذهبی بسیار رایج است.",
      exceptionsAndDiversity:
        "نرم گفت‌وگو دربارهٔ دین میان جنوب و غرب میانه آمریکا با سواحل شرق و غرب و محیط‌های شرکتی بزرگ تفاوت چشمگیری دارد.",
    },
  },
  {
    id: "c1-08",
    level: "C1",
    lessonNumber: 8,
    globalNumber: 66,
    subGroupFa: "محیط کار، سیاست و تعامل اجتماعی",
    titleFa: "فرهنگ محیط کار آمریکایی",
    titleEn: "American Workplace Values in Practice",
    culturalThemes: ["work-culture", "time-planning", "privacy"],
    situation: {
      settingFa:
        "جلسهٔ ارزیابی فصلی (1-on-1 check-in) در یک شرکت فناوری در آستین دربارهٔ مسئولیت‌پذیری، ابتکار عمل و مرز کار و زندگی",
      relationshipFa:
        "مدیر تیم و متخصص ارشد تازه‌وارد (رابطهٔ حرفه‌ای غیررسمی اما نتیجه‌محور)",
      goalFa:
        "درک کاربرد عملی واژه‌های کلیدی محیط کار آمریکا (ownership، accountability، initiative، collaboration و work-life boundaries) و تفاوت تفسیر آن‌ها در سازمان‌های مختلف",
      summaryFa:
        "ارزش‌های محیط کار آمریکایی روی کاغذ ساده به نظر می‌رسند، اما در عمل ظرافت‌های زیادی دارند: «ownership» یعنی فقط مجری دستور نباشید بلکه ریسک را پیش‌بینی کنید؛ «work-life boundary» یعنی بدون احساس گناه مرز ساعات غیرکاری را محترمانه حفظ کنید؛ و هر شرکتی تعریف کمی متفاوتی از این ارزش‌ها دارد.",
      dialogue: [
        {
          speaker: "Rachel",
          roleFa: "مدیر تیم",
          textEn:
            "Your technical execution has been rock-solid this quarter. To move toward a lead role, the biggest lever I'd love to see is more visible ownership across partner teams.",
          translationFa:
            "اجرای فنی تو این فصل فوق‌العاده محکم بوده. برای حرکت به سمت نقش رهبری، بزرگ‌ترین اهرمی که دوست دارم ببینم، پذیرش مالکیت ملموس‌تر (ownership) در تعامل با تیم‌های همکار است.",
          toneNoteFa:
            "بازخورد رشد‌محور آمریکایی: تحسین صریح در ابتدا، سپس تعریف دقیق انتظار برای ارتقا",
        },
        {
          speaker: "Parsa",
          roleFa: "مهندس ارشد",
          textEn:
            "That's super helpful feedback. When you say visible ownership, are you thinking more about flagging upstream blockers early, or driving alignment meetings before things escalate?",
          translationFa:
            "این بازخورد خیلی مفیدی است. وقتی می‌گویی مالکیت ملموس، بیشتر منظورت اعلام زودهنگام موانع بالادستی است یا هدایت جلسات هم‌راستایی قبل از اینکه مسائل حاد شوند؟",
          toneNoteFa:
            "پرسش هوشمندانه؛ چون کلیدواژه‌هایی مثل ownership در هر سازمان معنای عملی متفاوتی دارند.",
        },
        {
          speaker: "Rachel",
          roleFa: "مدیر تیم",
          textEn:
            "Both—specifically, not waiting to be assigned the messy gray areas. If you spot a gap between product and QA, stepping in to propose a path forward shows real initiative.",
          translationFa:
            "هر دو—به‌ویژه اینکه منتظر نمانی بخش‌های مبهم و خاکستری به تو محول شوند. اگر شکافی بین محصول و تضمین کیفیت می‌بینی، پیش‌قدم شدن برای پیشنهاد مسیر، ابتکار عمل واقعی را نشان می‌دهد.",
          toneNoteFa: "شفاف‌سازی دقیق تفاوت میان «انجام وظیفه» و «initiative / ownership»",
        },
        {
          speaker: "Parsa",
          roleFa: "مهندس ارشد",
          textEn:
            "Got it—that makes total sense. Also, on a related note, I noticed a few Slack pings landing around 9 p.m. from the East Coast crew. Is the norm here to answer next morning unless it's flagged urgent?",
          translationFa:
            "متوجه شدم—کاملاً منطقی است. ضمناً در همین رابطه، متوجه شدم چند پیام اسلک حدود ۹ شب از تیم ساحل شرقی می‌آید. هنجار اینجا این است که صبح روز بعد پاسخ بدهیم مگر اینکه فوری علامت خورده باشد؟",
          toneNoteFa:
            "پرسش حرفه‌ای و بدون شکایت برای کشف هنجار واقعی مرز کار و زندگی",
        },
        {
          speaker: "Rachel",
          roleFa: "مدیر تیم",
          textEn:
            "Definitely next morning! People work async across time zones, so sending a message late doesn't mean anyone expects an immediate reply. Protect your evenings—burnout helps nobody.",
          translationFa:
            "قطعاً صبح روز بعد! آدم‌ها در مناطق زمانی مختلف به‌صورت ناهمزمان کار می‌کنند، پس فرستادن پیام در دیروقت به این معنی نیست که کسی انتظار پاسخ فوری دارد. از شب‌هایت محافظت کن—فرسودگی به نفع هیچ‌کس نیست.",
          toneNoteFa:
            "نمایانگر فرهنگ کاری مدرن ناهمزمان (async) و احترام به مرز شخصی در بسیاری از شرکت‌های آمریکایی",
        },
      ],
      observationQuestionFa:
        "چرا Parsa به‌جای حدس زدن، معنای دقیق «ownership» و هنجار پاسخ به پیام‌های دیروقت را مستقیم از مدیرش پرسید؟",
    },
    functionalPhrases: [
      {
        phraseEn: "I'm happy to take ownership of this from end to end.",
        meaningFa: "خوشحال می‌شوم مسئولیت این کار را از ابتدا تا انتها بر عهده بگیرم.",
        toneFa: "فعال، قابل اعتماد و رهبرانه",
        impliedMeaningFa:
          "فقط تکهٔ کوچک خودم را انجام نمی‌دهم؛ پیگیری، هماهنگی، اعلام ریسک و تحویل نهایی را خودم تضمین می‌کنم.",
        exampleEn:
          "Since the vendor handoff is still fuzzy, I'm happy to take ownership of this from end to end.",
      },
      {
        phraseEn: "I dropped the ball on that handoff—here's how I'm fixing it.",
        meaningFa: "در آن تحویل‌دهی کوتاهی کردم—و این راهی است که دارم جبرانش می‌کنم.",
        toneFa: "صادق، بالغ و پاسخ‌گو (high accountability)",
        impliedMeaningFa:
          "در فرهنگ کار آمریکایی، پذیرش سریع خطا بدون توجیه به همراه برنامهٔ جبران، اعتماد را بیش از دفاع کردن افزایش می‌دهد.",
        exampleEn:
          "I dropped the ball on looping legal in yesterday—I've already sent the brief and booked a fast-track review.",
      },
      {
        phraseEn: "I'm unplugging at 6 p.m. today, so I'll pick this up first thing tomorrow.",
        meaningFa: "امروز ساعت ۶ عصر از کار جدا می‌شوم، بنابراین فردا اول وقت پیگیری‌اش می‌کنم.",
        toneFa: "حرفه‌ای، شفاف و بدون احساس گناه",
        impliedMeaningFa:
          "تعیین مرز روشن کاری همراه با اعلام زمان پاسخ‌گویی، نشانهٔ نظم حرفه‌ای است نه کم‌کاری.",
        exampleEn:
          "Thanks for sending this over! I'm unplugging at 6 p.m. today, so I'll review it first thing tomorrow morning.",
      },
      {
        phraseEn: "What does 'good' look like on this initiative?",
        meaningFa: "نتیجهٔ موفق و استاندارد مطلوب در این طرح دقیقاً چه شکلی است؟",
        toneFa: "شفاف‌ساز، نتیجه‌محور و پیش‌دستانه",
        impliedMeaningFa:
          "قبل از صرف زمان زیاد، معیار موفقیت را با مدیر هم‌راستا می‌کنم تا غافلگیری ایجاد نشود.",
        exampleEn:
          "Before I spin up the working group, what does 'good' look like to you by the end of Q2?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "چهار ستون کلیدی در توصیف کارمندان موفق در آمریکا عبارت‌اند از: Ownership (فراتر رفتن از شرح شغل برای حل کل مسئله)، Accountability (پذیرش نتیجه بدون مقصریابی)، Initiative (پیش‌قدم شدن پیش از دستور گرفتن) و Collaboration (اشتراک اعتبار و حل مسئلهٔ بین‌تیمی). در کنار این‌ها، فرهنگ حرفه‌ای مدرن آمریکا بر Work-Life Boundaries و مدیریت انرژی پایدار تأکید فزاینده‌ای دارد.",
      expectationsFa:
        "مهم‌ترین ظرافت در سطح C1 این است که این واژه‌ها «تک‌معنا» نیستند: در یک استارتاپ سریع، initiative ممکن است به معنی ساخت سریع نمونهٔ اولیه بدون اجازه باشد؛ اما در یک بانک یا شرکت دارویی، بدون هماهنگی اقدام کردن می‌تواند نقض قوانین (compliance) باشد. باید هنجارهای نانوشتهٔ هر سازمان را فعالانه کشف کنید.",
      nonverbalFa:
        "به‌روز نگه داشتن تقویم کاری (calendar blocking)، استفاده از وضعیت Away/Focus در Slack، و اعلام شفاف زمان دسترسی (PTO / out of office) ابزارهای غیرکلامی و دیجیتالی مدیریت مرز در محیط کار آمریکا هستند.",
      persianContrastFa:
        "در برخی محیط‌های کاری سنتی، صبر کردن برای دستور مدیر نشانهٔ احترام به سلسله‌مراتب، و پاسخ دادن به پیام‌های نیمه‌شب نشانهٔ تعهد تلقی می‌شود. در بسیاری از سازمان‌های آمریکایی، منتظر دستور ماندن ممکن است «کمبود ابتکار عمل» برداشت شود و همیشه آنلاین بودن در زمان مرخصی گاهی نشانهٔ «ضعف در مدیریت زمان یا تفویض اختیار» دیده شود.",
      exceptionsFa:
        "فرهنگ کار آمریکا یکدست نیست: بانکداری سرمایه‌گذاری (investment banking)، شرکت‌های حقوقی بزرگ (Big Law) و برخی استارتاپ‌های مراحل اولیه همچنان فرهنگ ساعات کار بسیار طولانی و در دسترس بودن فوری دارند؛ در حالی که بسیاری از شرکت‌های فناوری، غیرانتفاعی و دولتی مرزهای کاری سخت‌گیرانه‌تری را تشویق می‌کنند.",
      quiz: [
        {
          id: "c1-08-q1",
          promptEn:
            "You notice a recurring data bug that technically sits between your team and another department, and nobody owns it yet. What demonstrates true American workplace 'ownership'?",
          promptFa:
            "متوجه یک خطای تکرارشونده در داده می‌شوید که از نظر فنی میان تیم شما و بخش دیگری افتاده و هنوز کسی مسئولش نیست. چه اقدامی «ownership» واقعی در محیط کار آمریکا را نشان می‌دهد؟",
          options: [
            {
              textEn:
                "Ignore it because it isn't written in your job description.",
              isBest: false,
              feedbackFa:
                "جملهٔ «That's not my job» در فرهنگ کاری آمریکا یکی از منفی‌ترین سیگنال‌های حرفه‌ای است.",
            },
            {
              textEn:
                "Document the issue, propose a quick fix or owner structure, and bring both teams together to close the gap.",
              isBest: true,
              feedbackFa:
                "دقیق است! دیدن ناحیهٔ خاکستری، ارائهٔ راه‌حل پیشنهادی و ایجاد هماهنگی، اوج ownership و initiative است.",
            },
            {
              textEn:
                "Silently rewrite the other team's code over the weekend without telling them.",
              isBest: false,
              feedbackFa:
                "اقدام یک‌جانبه بدون هماهنگی، همکاری (collaboration) را نقض می‌کند و ممکن است ریسک فنی و تنش تیمی بسازد.",
            },
          ],
        },
        {
          id: "c1-08-q2",
          promptEn:
            "A coworker emails you a non-urgent request at 8:30 p.m. while they are catching up on work. How should you interpret and respond?",
          promptFa:
            "همکاری ساعت ۸:۳۰ شب ایمیلی غیرفوری می‌فرستد چون خودش آن ساعت کارهایش را جمع‌وجور می‌کرده. بهترین برداشت و واکنش چیست؟",
          options: [
            {
              textEn:
                "Reply immediately at 8:35 p.m. every time so they know you work hard.",
              isBest: false,
              feedbackFa:
                "این کار ناخواسته استاندارد پاسخ‌دهی شبانه را برای خودتان و تیم تثبیت می‌کند و به فرسودگی می‌انجامد.",
            },
            {
              textEn:
                "Reply promptly the next business morning during working hours, assuming async communication unless explicitly marked urgent.",
              isBest: true,
              feedbackFa:
                "کاملاً حرفه‌ای! بسیاری از کارکنان آمریکایی حتی در امضای ایمیلشان می‌نویسند: «My working hours may not be your working hours—no need to reply outside your schedule.»",
            },
            {
              textEn:
                "Send an angry reply telling them never to email you after 5 p.m.",
              isBest: false,
              feedbackFa:
                "واکنش تند غیرلازم است؛ در کار ناهمزمان (async) فرستادن ایمیل دیروقت معمولاً به معنای انتظار پاسخ فوری نیست.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "لحن خونسرد، پاسخ‌گو و بدون اضطراب هنگام پذیرش اشتباه یا اعلام مرز کاری.",
      reductions: [
        {
          writtenEn: "I dropped the ball on that",
          spokenLikeEn: "I dropped the BALL on that",
          tipFa:
            "بیان آرام بدون عذرخواهی لرزان نشان می‌دهد مسئولیت‌پذیر هستید و بر جبران مسلط‌اید.",
        },
        {
          writtenEn: "First thing tomorrow morning",
          spokenLikeEn: "Firs' thing tomorrow morning",
          tipFa:
            "حذف نرم /t/ در «first thing» در گفتار روان آمریکایی بسیار طبیعی است.",
        },
        {
          writtenEn: "What does good look like?",
          spokenLikeEn: "Wha-duz GOOD look like?",
          tipFa:
            "تأکید روی «GOOD» این اصطلاح محبوب مدیریتی آمریکا را طبیعی و حرفه‌ای جلوه می‌دهد.",
        },
      ],
      drillSentences: [
        "I'm happy to take ownership of this handoff and keep both teams aligned.",
        "I dropped the ball on sending the recap yesterday—here's the updated summary.",
        "I'm logging off at six today, so I'll dive into those notes first thing tomorrow.",
      ],
    },
    roleplay: {
      instructionFa:
        "ارزش‌های محیط کار آمریکایی را با لحنی فعال، شفاف و بدون افراط در توجیه یا تسلیم تمرین کنید.",
      roles: [
        {
          id: "c1-08-r1",
          labelFa: "نقش ۱: پذیرش خطا (accountability) بدون توجیه و ارائهٔ جبران",
          toneFa: "صادق، بالغ و راه‌حل‌محور",
          scenarioPromptFa:
            "به‌خاطر بررسی نکردن یک جزئیات، گزارش ارسالی به مدیر محصول خطا داشته و او در جلسهٔ دونفره موضوع را مطرح می‌کند.",
          turns: [
            {
              partnerEn:
                "Hey, I noticed the Q2 revenue numbers in yesterday's deck didn't match finance's latest sheet.",
              hintFa:
                "بدون انداختن تقصیر گردن دیگران، خطا را سریع بپذیرید و اصلاح انجام‌شده را اعلام کنید.",
              sampleReplyEn:
                "Good catch—I dropped the ball on cross-checking the final tab before sending. I've already updated the deck with finance's verified numbers.",
            },
            {
              partnerEn:
                "Thanks for owning that quickly. How do we make sure that doesn't slip through before the board meeting?",
              hintFa:
                "تغییر فرآیندی مشخص (نه فقط قول «دقت بیشتر می‌کنم») ارائه دهید.",
              sampleReplyEn:
                "I've added a quick sign-off checklist with finance 24 hours before any executive deck goes out, and I'll own running that check every month.",
            },
            {
              partnerEn:
                "Love that—problem solved. Appreciate how proactively you handled it.",
              hintFa:
                "کوتاه و با اعتمادبه‌نفس ببندید.",
              sampleReplyEn:
                "Of course—I'll send the revised link in Slack right after this call.",
            },
          ],
        },
        {
          id: "c1-08-r2",
          labelFa: "نقش ۲: تنظیم مرز مرخصی (PTO) با حفظ مسئولیت‌پذیری",
          toneFa: "حرفه‌ای، آرام و منظم",
          scenarioPromptFa:
            "هفتهٔ آینده پنج روز مرخصی دارید و می‌خواهید مطمئن شوید تیم بدون نیاز به تماس با شما در مرخصی کارها را پیش می‌برد.",
          turns: [
            {
              partnerEn:
                "Remind me—will you be checking email lightly next week while you're out?",
              hintFa:
                "مرز مرخصی را محترمانه اعلام کنید و هم‌زمان برنامهٔ پوشش کامل (coverage plan) را نشان دهید.",
              sampleReplyEn:
                "I'm planning to fully unplug next week to recharge, so I've put together a complete handoff doc—Maya is covering urgent client pings and everything else is queued for Monday.",
            },
            {
              partnerEn:
                "Oh nice, that's super organized. What if the vendor escalates the contract timeline?",
              hintFa:
                "مسیر تصمیم‌گیری شفاف برای سناریوی اضطراری مشخص کنید.",
              sampleReplyEn:
                "I already briefed Jordan on our walk-away terms, so they have full context to make the call without waiting on me.",
            },
            {
              partnerEn:
                "You've thought of everything—have an awesome trip!",
              hintFa:
                "با گرمی تشکر کنید و زمان بازگشت را تأیید کنید.",
              sampleReplyEn:
                "Thanks so much! I'll drop the handoff link in the team channel today and see everyone back on Monday the 14th.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک تحلیل صوتی ۳ دقیقه‌ای آماده کنید و در آن چهار مفهوم ownership، accountability، initiative و work-life boundaries را با مثال‌های واقعی از رشتهٔ خودتان تعریف کنید؛ همچنین توضیح دهید در دو نوع سازمان متفاوت (استارتاپ در برابر شرکت بزرگ) اجرای این ارزش‌ها چه تفاوتی دارد.",
      targetMinutes: 6,
      checklistFa: [
        "هر چهار ارزش با مثال ملموس کاری توضیح داده شده باشد.",
        "حداقل یک عبارت طبیعی برای پذیرش خطا و یک عبارت برای مرزبندی کاری استفاده شده باشد.",
        "تفاوت تفسیر این ارزش‌ها در فرهنگ‌های سازمانی مختلف آمریکا ذکر شده باشد.",
        "لحن حرفه‌ای، شفاف و غیرتدافعی حفظ شده باشد.",
      ],
    },
    notebookTemplate: {
      situation: "ارزیابی عملکرد، همکاری بین‌تیمی، پذیرش خطا و تنظیم مرز ساعات کاری در آمریکا",
      relationship: "مدیر مستقیم، هم‌تیمی‌ها و ذی‌نفعان بخش‌های مختلف",
      goal: "نشان دادن مالکیت، ابتکار عمل و پاسخ‌گویی در کنار حفظ مرز سالم کار و زندگی",
      naturalPhrase:
        "I'm happy to take ownership of this end to end—and before diving in, what does 'good' look like to you?",
      tone: "پیش‌قدم، صادق، ساختارمند و متعادل",
      nonverbal: "تقویم منظم، استفاده از وضعیت Focus/OOO، و تحویل شفاف پیش از مرخصی",
      impliedMeaning:
        "پرسش دربارهٔ هنجارهای نانوشته نشانهٔ بلوغ حرفه‌ای است، و پذیرش سریع خطا با راه‌حل اعتماد را بالا می‌برد.",
      culturalDifference:
        "منتظر دستور ماندن یا همیشه آنلاین بودن در مرخصی ممکن است به‌جای احترام و تعهد، نشانهٔ کمبود ابتکار یا ضعف مرزبندی دیده شود.",
      exceptionsAndDiversity:
        "ساعات کار و انتظارات پاسخ‌گویی میان استارتاپ‌ها، Big Law / بانکداری و شرکت‌های فناوری async تفاوت چشمگیری دارد.",
    },
  },
  {
    id: "c1-09",
    level: "C1",
    lessonNumber: 9,
    globalNumber: 67,
    subGroupFa: "محیط کار، سیاست و تعامل اجتماعی",
    titleFa: "مدیریت گفت‌وگوی سیاسی",
    titleEn: "Navigating Political Discourse",
    culturalThemes: ["civic-institutions", "media-culture", "privacy"],
    situation: {
      settingFa:
        "مهمانی شام دوستانه در دنور در سال انتخابات آمریکا؛ بحث به سیاست‌های مسکن و مالیات ایالتی می‌کشد",
      relationshipFa:
        "دوستان و آشنایان با گرایش‌های سیاسی متفاوت (لزوم حفظ احترام، کنجکاوی و پرهیز از پیش‌فرض)",
      goalFa:
        "پرسش بدون پیش‌داوری دربارهٔ سیاست آمریکا، بیان توافق یا مخالفت بدون قطبی‌سازی، و شناخت اصطلاحات سیاسی رایج",
      summaryFa:
        "در آمریکای امروز، سیاست به شدت قطبی و اغلب با هویت فردی گره خورده است. در سطح C1، مهارت کلیدی این نیست که دیگران را در یک مهمانی شکست بدهید؛ بلکه این است که فرض نکنید همه مثل شما یا مثل شهر محل زندگیشان فکر می‌کنند، اصطلاحات سیاسی آمریکا را درست بفهمید، و بتوانید اختلاف را مدنی مدیریت کنید.",
      dialogue: [
        {
          speaker: "Ethan",
          roleFa: "دوست محلی",
          textEn:
            "It's wild how heated the ballot measure on zoning has gotten—half my neighborhood has yard signs up already.",
          translationFa:
            "عجیب است که طرح رأی‌گیری دربارهٔ پهنه‌بندی شهری چقدر داغ شده—نصف محلهٔ ما همین الان تابلوهای تبلیغاتی در حیاطشان گذاشته‌اند.",
          toneNoteFa: "باز کردن بحث از زاویهٔ مشاهدهٔ اجتماعی، بدون حمله به گروهی خاص",
        },
        {
          speaker: "Leila",
          roleFa: "دوست",
          textEn:
            "I've been trying to follow it closely, though I'm still weighing both sides. What's driving the biggest split among residents here?",
          translationFa:
            "سعی کرده‌ام دقیق دنبالش کنم، هرچند هنوز دارم هر دو طرف را می‌سنجم. چه چیزی بیشترین شکاف را میان ساکنان اینجا ایجاد کرده؟",
          toneNoteFa:
            "الگوی عالی پرسشگری سیاسی در C1: بدون فرض گرفتن موضع طرف مقابل، ریشهٔ دغدغهٔ دو طرف را می‌پرسد.",
        },
        {
          speaker: "Ethan",
          roleFa: "دوست محلی",
          textEn:
            "Honestly, it doesn't even break neatly along red-versus-blue lines. Younger renters want denser housing to bring costs down, while longtime homeowners worry about traffic and neighborhood character.",
          translationFa:
            "راستش حتی خیلی تمیز روی خط قرمز در برابر آبی (جمهوری‌خواه/دموکرات) هم تقسیم نمی‌شود. مستأجران جوان‌تر ساخت‌وساز متراکم‌تر می‌خواهند تا هزینه‌ها پایین بیاید، در حالی که مالکان قدیمی نگران ترافیک و بافت محله هستند.",
          toneNoteFa:
            "نمایش ظرافت سیاست آمریکا: بسیاری از مسائل محلی فراتر از دوگانهٔ سادهٔ حزبی هستند.",
        },
        {
          speaker: "Leila",
          roleFa: "دوست",
          textEn:
            "I can see why both sides feel strongly—housing affordability is urgent, yet rapid change without transit upgrades creates real friction too. I lean toward expanding supply, though I get the infrastructure concern.",
          translationFa:
            "می‌فهمم چرا هر دو طرف احساس قوی دارند—تأمین مسکن مقرون‌به‌صرفه فوری است، اما تغییر سریع بدون ارتقای حمل‌ونقل هم اصطکاک واقعی می‌سازد. من بیشتر متمایل به افزایش عرضه هستم، هرچند نگرانی زیرساختی را درک می‌کنم.",
          toneNoteFa:
            "بیان شفاف موضع شخصی (I lean toward...) همراه با به رسمیت شناختن منطق طرف مقابل",
        },
      ],
      observationQuestionFa:
        "چگونه Leila از فرض کردن هم‌نظر بودن Ethan پرهیز کرد و چه عبارتی به او کمک کرد موضع خودش را بدون ایجاد دعوا بیان کند؟",
    },
    functionalPhrases: [
      {
        phraseEn: "I'm curious how you're looking at that—I've heard compelling points on both sides.",
        meaningFa: "کنجکاوم ببینم تو چطور به این موضوع نگاه می‌کنی—نکات قانع‌کننده‌ای از هر دو طرف شنیده‌ام.",
        toneFa: "باز، محترمانه و خلع‌سلاح‌کننده",
        impliedMeaningFa:
          "برای شنیدن دیدگاهت آماده‌ام بدون اینکه دنبال مچ‌گیری یا قضاوت باشم.",
        exampleEn:
          "I'm curious how you're looking at the school funding ballot measure—I've heard compelling points on both sides.",
      },
      {
        phraseEn: "I tend to lean toward X, though I completely understand the concern about Y.",
        meaningFa: "من بیشتر به X متمایلم، هرچند نگرانی دربارهٔ Y را کاملاً درک می‌کنم.",
        toneFa: "متعادل، صادقانه و مدنی",
        impliedMeaningFa:
          "موضع خودم را پنهان نمی‌کنم، اما طرف مقابل را نادان یا بدخواه نمی‌بینم.",
        exampleEn:
          "I tend to lean toward stronger carbon incentives, though I completely understand the concern about small-business costs.",
      },
      {
        phraseEn: "That's a nuanced issue—I don't think it breaks neatly along partisan lines.",
        meaningFa: "موضوع پیچیده و چندلایه‌ای است—فکر نمی‌کنم خیلی ساده روی خط حزبی تقسیم شود.",
        toneFa: "تحلیلی و ضدقطبی‌سازی",
        impliedMeaningFa:
          "از کلیشه‌سازی سیاسی فاصله می‌گیرم و به عمق سیاست‌گذاری توجه دارم.",
        exampleEn:
          "Housing zoning is such a nuanced issue—it really doesn't break neatly along partisan lines.",
      },
      {
        phraseEn: "I value our friendship way too much to let politics turn this tense—shall we agree to disagree?",
        meaningFa: "دوستی‌مان برایم خیلی ارزشمندتر از آن است که سیاست فضا را تنش‌آلود کند—موافقی روی اختلاف نظر توافق کنیم؟",
        toneFa: "گرم، بالغ و مهارکنندهٔ تنش",
        impliedMeaningFa:
          "خروج محترمانه و هوشمندانه از بحث سیاسی زمانی که ادامهٔ آن دیگر سازنده نیست.",
        exampleEn:
          "We clearly see that differently, and I value our friendship way too much to get heated—shall we agree to disagree and grab dessert?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در آمریکا، شناخت نظام سیاسی دوحزبی (Democrats / Republicans یا اصطلاحاً blue / red)، تفکیک سیاست فدرال از ایالتی و محلی (ballot measures, city council, primaries, swing states, bipartisan) و درک اینکه رأی‌دهندگان مستقل (independents) بخش بزرگی از جامعه را تشکیل می‌دهند، ضروری است. همچنین در محیط‌های کاری و جمع‌های تازه، بسیاری از آمریکایی‌ها سیاست را موضوعی حساس و خصوصی می‌دانند.",
      expectationsFa:
        "هرگز فرض نکنید چون کسی در کالیفرنیا یا دانشگاه است حتماً دیدگاه لیبرال دارد، یا چون کسی در تگزاس یا مذهبی است حتماً محافظه‌کار است. پرسش از اینکه «به چه کسی رأی دادی؟» (Who did you vote for?) برای آشنایان تازه یا همکاران معمولاً بیش‌ازحد شخصی و نامناسب است.",
      nonverbalFa:
        "در بحث‌های سیاسی، پایین نگه داشتن حجم صدا، پرهیز از چرخاندن چشم (eye-rolling) یا پوزخند، و گوش دادن تا پایان جملهٔ طرف مقابل کلید مدنیت (civic civility) است.",
      persianContrastFa:
        "در بسیاری از جمع‌های ایرانی، بحث سیاسی پرشور و صریح با لحن بالا یا پیش‌فرض هم‌نظری جمع بسیار عادی و حتی نشانهٔ صمیمیت است. در آمریکا، به‌ویژه در محیط کار یا جمع‌های مختلط، همان سطح از حرارت می‌تواند اضطراب یا قطع رابطه ایجاد کند. همچنین معنای واژه‌هایی مثل «liberal» و «conservative» در آمریکا با کاربردشان در اروپا یا ایران تفاوت‌های مهمی دارد.",
      exceptionsFa:
        "در برخی محافل دانشگاهی، اتاق‌های خبر، کمپین‌های مدنی یا میان دوستان بسیار صمیمی، بحث سیاسی عمیق و صریح بسیار رایج و مورد استقبال است؛ در حالی که در محیط‌های شرکتی بزرگ یا شام‌های خانوادگی با نسل‌های مختلف (مثل Thanksgiving)، بسیاری آگاهانه از سیاست پرهیز می‌کنند.",
      quiz: [
        {
          id: "c1-09-q1",
          promptEn:
            "At a company happy hour in Chicago, a new acquaintance makes a casual political joke assuming everyone at the table shares their view, and you don't want to get pulled into a partisan debate at work. What is the smoothest C1 move?",
          promptFa:
            "در یک دورهمی کاری در شیکاگو، آشنای تازه‌ای شوخی سیاسی می‌کند با این فرض که همهٔ میز هم‌نظر او هستند و شما نمی‌خواهید در محیط کار وارد جدل حزبی شوید. نرم‌ترین حرکت سطح C1 چیست؟",
          options: [
            {
              textEn:
                "Challenge them loudly in front of the table and demand evidence for their claim.",
              isBest: false,
              feedbackFa:
                "ایجاد تنش علنی در رویداد کاری معمولاً به تصویر حرفه‌ای شما آسیب می‌زند.",
            },
            {
              textEn:
                "Acknowledge lightly without agreeing or lecturing, and pivot naturally: 'Ha, election season definitely brings out strong takes—speaking of local changes, have you tried that new place down the block?'",
              isBest: true,
              feedbackFa:
                "فوق‌العاده حرفه‌ای! نه تظاهر به هم‌نظری کرده‌اید، نه فضا را سرد کرده‌اید، و به‌نرمی مسیر بحث را عوض کرده‌اید.",
            },
            {
              textEn:
                "Ask them directly who they voted for in the last two elections.",
              isBest: false,
              feedbackFa:
                "پرسیدن مستقیم رأی افراد در محیط کار آمریکا نقض آشکار هنجار حریم خصوصی است.",
            },
          ],
        },
        {
          id: "c1-09-q2",
          promptEn:
            "You're having a genuine one-on-one political conversation with a friend who holds a different view on a public policy. Which approach reflects C1 pragmatic skill?",
          promptFa:
            "در حال یک گفت‌وگوی سیاسی واقعی و دونفره با دوستی هستید که دربارهٔ یک سیاست عمومی دیدگاه متفاوتی دارد. کدام رویکرد مهارت کاربردشناختی سطح C1 را نشان می‌دهد؟",
          options: [
            {
              textEn:
                "Ask about the values or experiences behind their view, summarize their concern fairly, and share where you see the trade-off differently.",
              isBest: true,
              feedbackFa:
                "دقیق است! این رویکرد (curiosity + steelmanning) گفتگو را عمیق و محترمانه نگه می‌دارد.",
            },
            {
              textEn:
                "Label their view with a partisan insult so they realize it's extreme.",
              isBest: false,
              feedbackFa:
                "برچسب‌زنی فوری باعث دفاعی شدن طرف مقابل و پایان گفت‌وگوی سازنده می‌شود.",
            },
            {
              textEn:
                "Agree with everything they say even though you completely disagree.",
              isBest: false,
              feedbackFa:
                "تأیید تصنعی صداقت رابطه را کاهش می‌دهد؛ در سطح C1 می‌توان محترمانه و صادقانه مخالفت کرد.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "آهنگ کنجکاو و خنثی (نه طعنه‌آمیز) در پرسش‌های سیاسی و تلفظ دقیق اصطلاحات مدنی آمریکا.",
      reductions: [
        {
          writtenEn: "I tend to lean toward...",
          spokenLikeEn: "I tend-da lean tord...",
          tipFa:
            "تلفظ طبیعی «toward» در انگلیسی آمریکایی تک‌هجایی و نزدیک به «tord» است و لحن ملایمی به بیان موضع می‌دهد.",
        },
        {
          writtenEn: "Agree to disagree",
          spokenLikeEn: "uh-GREE-da dis-uh-GREE",
          tipFa:
            "آهنگ گرم و لبخند در صدا هنگام گفتن این عبارت نشان می‌دهد واقعاً به دنبال آرامش هستید، نه کنایه.",
        },
        {
          writtenEn: "Bipartisan / Ballot measure",
          spokenLikeEn: "by-PAR-ti-zn / BA-lut ME-zhur",
          tipFa:
            "تلفظ روان واژگان کلیدی سیاست آمریکا اعتبار شما را در گفت‌وگوهای اجتماعی و خبری بالا می‌برد.",
        },
      ],
      drillSentences: [
        "I'm curious how you're looking at that ballot measure—I've heard compelling points on both sides.",
        "I tend to lean toward expanding transit funding, though I completely get the tax concern.",
        "It's a nuanced issue that really doesn't break neatly along red-versus-blue lines.",
      ],
    },
    roleplay: {
      instructionFa:
        "پرهیز از پیش‌فرض، پرسشگری کنجکاوانه، مخالفت محترمانه و خروج دیپلماتیک از بحث داغ سیاسی را تمرین کنید.",
      roles: [
        {
          id: "c1-09-r1",
          labelFa: "نقش ۱: گفت‌وگوی مدنی با دوست هم‌دانشگاهی دربارهٔ یک سیاست عمومی",
          toneFa: "کنجکاو، منصف و غیرقطبی",
          scenarioPromptFa:
            "دوستتان دربارهٔ بدهی وام‌های دانشجویی دیدگاهی متفاوت از شما دارد و بحث دارد کمی جدی می‌شود.",
          turns: [
            {
              partnerEn:
                "Honestly, broad student loan forgiveness feels unfair to people who worked two jobs to pay theirs off—or never went to college at all.",
              hintFa:
                "دغدغهٔ انصاف او را به رسمیت بشناسید (validate) و بعد زاویهٔ مکمل خودتان را آرام مطرح کنید.",
              sampleReplyEn:
                "I totally see why the fairness question resonates so strongly—especially for people who sacrificed to avoid debt. At the same time, I wonder how we address tuition costs that rose way faster than wages.",
            },
            {
              partnerEn:
                "Fixing tuition inflation I can get behind—I just don't think wiping balances solves the root cause.",
              hintFa:
                "نقطهٔ اشتراک (اصلاح ساختار هزینهٔ دانشگاه) را برجسته کنید و موضع متعادل خودتان را بگویید.",
              sampleReplyEn:
                "Sounds like we actually agree on the root problem. I lean toward pairing targeted relief for low-income borrowers with strict caps on future tuition hikes.",
            },
            {
              partnerEn:
                "Okay, targeted relief tied to actual reform makes way more sense than a blanket plan.",
              hintFa:
                "از عمق گفت‌وگو قدردانی کنید و جمع‌بندی گرم انجام دهید.",
              sampleReplyEn:
                "Right? It's refreshing when you can actually talk through the trade-offs instead of trading cable-news slogans.",
            },
          ],
        },
        {
          id: "c1-09-r2",
          labelFa: "نقش ۲: بستن محترمانهٔ بحث سیاسی در یک جمع کاری",
          toneFa: "خونسرد، دیپلماتیک و بدون تقابل",
          scenarioPromptFa:
            "در ناهار تیمی، همکاری سعی می‌کند شما را وادار به موضع‌گیری دربارهٔ نامزدهای انتخاباتی کند.",
          turns: [
            {
              partnerEn:
                "Come on, you follow the news—you can't seriously be undecided about this election, right?",
              hintFa:
                "لبخند بزنید و بدون ورود به قضاوت حزبی، مرز محیط کار را محترمانه نگه دارید.",
              sampleReplyEn:
                "Ha, I definitely follow the policy debates, though I've made it a personal rule to keep election talk pretty light at work so everyone stays comfortable.",
            },
            {
              partnerEn:
                "Fair enough—I guess it does get intense fast around here.",
              hintFa:
                "همدلی کنید و موضوع را به‌نرمی به سمت دغدغهٔ مشترک بی‌تنش ببرید.",
              sampleReplyEn:
                "Totally—and honestly, it's nice to have lunch be a break from the news cycle! Speaking of breaks, did you end up booking that hiking trip?",
            },
            {
              partnerEn:
                "Yes! We're heading to Yosemite next weekend—can't wait to have zero cell service.",
              hintFa:
                "گفت‌وگو را با انرژی مثبت ادامه دهید.",
              sampleReplyEn:
                "Zero cell service in Yosemite sounds like the ultimate reset—send photos when you're back!",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک موضوع سیاستی روز در آمریکا (مثل هزینهٔ مسکن، مالیات محلی یا آموزش عمومی) انتخاب کنید و در یک فایل صوتی ۴ دقیقه‌ای: (۱) دیدگاه موافقان را منصفانه و بدون تمسخر توضیح دهید، (۲) دیدگاه مخالفان را با همان انصاف بیان کنید، (۳) موضع متعادل خودتان را با زبان مدنی C1 جمع‌بندی کنید.",
      targetMinutes: 7,
      checklistFa: [
        "از اصطلاحات دقیق سیاست آمریکا (مثل ballot measure / bipartisan / trade-off / partisan) استفاده شده باشد.",
        "هیچ‌یک از دو طرف به کاریکاتور یا کلیشه تقلیل داده نشده باشند.",
        "موضع شخصی با زبان متعادل (I tend to lean toward... though I get...) بیان شده باشد.",
        "یک جملهٔ خروج محترمانه از بحث تنش‌آلود تمرین شده باشد.",
      ],
    },
    notebookTemplate: {
      situation: "مشارکت یا خروج محترمانه در گفت‌وگوهای سیاسی اجتماعی یا کاری در آمریکا",
      relationship: "دوستان، آشنایان یا همکاران با گرایش‌های سیاسی نامشخص یا متفاوت",
      goal: "گفت‌وگوی مدنی بدون پیش‌فرض، درک اصطلاحات سیاسی آمریکا و مدیریت قطبی‌سازی",
      naturalPhrase:
        "I tend to lean toward X, though I completely understand the concern about Y—it doesn't break neatly along partisan lines.",
      tone: "کنجکاو، مدنی، آرام و ضدکلیشه",
      nonverbal: "صدای آرام، پرهیز از پوزخند یا چرخاندن چشم، گوش دادن کامل به دیدگاه مخالف",
      impliedMeaning:
        "در آمریکا فرض هم‌نظر بودن همهٔ افراد یک شهر یا محیط کار و پرسیدن مستقیم رأی افراد می‌تواند بی‌احترامی تلقی شود.",
      culturalDifference:
        "بحث‌های سیاسی پرحرارت که در برخی جمع‌های فارسی نشانهٔ صمیمیت است، در محیط کار یا جمع‌های مختلط آمریکا می‌تواند ایجاد تنش جدی کند.",
      exceptionsAndDiversity:
        "میزان پذیرش گفت‌وگوی سیاسی میان محافل دانشگاهی/مدنی و محیط‌های شرکتی یا دورهمی‌های خانوادگی بسیار متفاوت است.",
    },
  },
  {
    id: "c1-10",
    level: "C1",
    lessonNumber: 10,
    globalNumber: 68,
    subGroupFa: "ظرافت‌های فرهنگی، لهجه و سبک بیان",
    titleFa: "طنز اجتماعی و فرهنگی",
    titleEn: "Social Humor, Irony & Satire",
    culturalThemes: ["media-culture", "social-relations", "society-identity"],
    situation: {
      settingFa:
        "گفت‌وگوی بعد از کار در یک بارِ محلی در بروکلین میان دوستان دربارهٔ طنز تلخ، کنایه و مرزهای شوخی در جمع‌های مختلف",
      relationshipFa:
        "دوستان همکار با حس شوخ‌طبعی متفاوت (محیط غیررسمی اما نیازمند هوش اجتماعی بالا)",
      goalFa:
        "تشخیص و درک understatement، irony، satire و dark humor، و تشخیص اینکه چرا یک شوخی در یک جمع می‌خنداند و در جمع دیگر خط قرمز است",
      summaryFa:
        "فهم طنز در یک فرهنگ دوم یکی از آخرین قله‌های تسلط زبانی است. در طنز آمریکایی—از کمدی‌های اجتماعی و برنامه‌هایی مثل The Daily Show و Saturday Night Live تا شوخی‌های روزمرهٔ محیط کار—تفاوت میان «شوخی با قدرت/ساختار» (punching up) و «شوخی با آسیب‌پذیرها» (punching down)، و تفاوت میان خودانتقادی (self-deprecation) و طعنهٔ گزنده تعیین‌کننده است.",
      dialogue: [
        {
          speaker: "Devon",
          roleFa: "همکار آمریکایی",
          textEn:
            "Well, our subway line was only forty minutes delayed in pouring rain today—so basically a five-star luxury commute.",
          translationFa:
            "خب، خط متروی ما امروز زیر باران سیل‌آسا فقط چهل دقیقه تأخیر داشت—پس عملاً یک سفر لوکس پنج‌ستاره بود.",
          toneNoteFa:
            "نمونهٔ کلاسیک irony و understatement روزمرهٔ آمریکایی با لحن کاملاً جدی (deadpan)",
        },
        {
          speaker: "Nima",
          roleFa: "همکار",
          textEn:
            "Careful, if you praise the MTA too hard they might raise the fare again. Honestly, it took me a couple of years to realize when New Yorkers are using deadpan irony versus actually being optimistic.",
          translationFa:
            "مراقب باش، اگر زیادی از مترو تعریف کنی ممکن است دوباره کرایه را بالا ببرند. راستش دو سال طول کشید بفهمم نیویورکی‌ها کی دارند کنایهٔ بی‌حالت (deadpan) می‌گویند و کی واقعاً خوش‌بین‌اند.",
          toneNoteFa:
            "همراهی هوشمندانه با ریتم طنز (yes-and) همراه با یک بینش فرهنگی اصیل",
        },
        {
          speaker: "Maya",
          roleFa: "دوست دیگر",
          textEn:
            "Haha, totally—and satire can be even trickier. My cousin sent me an Onion headline last week thinking it was real news!",
          translationFa:
            "هاها دقیقاً—و طنز هجو (satire) حتی پیچیده‌تر است. پسرعمویم هفتهٔ پیش یک تیتر از سایت The Onion فرستاد و فکر کرد خبر واقعی است!",
          toneNoteFa:
            "اشاره به The Onion، مشهورترین رسانهٔ طنز هجو (satire) در فرهنگ آمریکا",
        },
        {
          speaker: "Devon",
          roleFa: "همکار آمریکایی",
          textEn:
            "And dark humor is a whole minefield at work. With my ER-nurse sister, gallows humor is how they cope—if I tried that same joke in an all-hands meeting, HR would be scheduling a chat before lunch.",
          translationFa:
            "و طنز سیاه در محیط کار کلاً میدان مین است. با خواهرم که پرستار اورژانس است، شوخی‌های تلخ راه کنار آمدنشان با فشار است—اگر همان شوخی را در جلسهٔ عمومی شرکت بکنم، منابع انسانی قبل از ناهار برایم جلسه می‌گذارد.",
          toneNoteFa:
            "نکتهٔ کلیدی سطح C1: طنز مطلقاً وابسته به «مخاطب، رابطه و بافت» (reading the room) است.",
        },
      ],
      observationQuestionFa:
        "چرا شوخیِ پرستار اورژانس در جمع دوستانه‌اش طبیعی است اما همان شوخی در جلسهٔ شرکتی خطرساز می‌شود؟ نقش لحن deadpan در طنز آمریکایی چیست؟",
    },
    functionalPhrases: [
      {
        phraseEn: "I'm being totally sarcastic—just in case my deadpan didn't land.",
        meaningFa: "کاملاً دارم کنایه می‌زنم—برای اطمینان اگر لحن جدی‌ام منتقل نشد.",
        toneFa: "خودآگاه، سبک و نجات‌بخش",
        impliedMeaningFa:
          "ابزار ترمیم عالی وقتی می‌بینید طنزتان ممکن است جدی برداشت شده باشد.",
        exampleEn:
          "Oh yeah, debugging legacy code at midnight is my absolute favorite—I'm being totally sarcastic, by the way!",
      },
      {
        phraseEn: "That might be a bit too dark for this crowd—let me read the room.",
        meaningFa: "شاید این شوخی برای این جمع کمی زیادی تلخ باشد—بگذار فضا را درست بسنجیم.",
        toneFa: "باهوش، اجتماعی و منعطف",
        impliedMeaningFa:
          "نشان‌دهندهٔ هوش فرهنگی بالا در تشخیص مرز مخاطب (read the room).",
        exampleEn:
          "I almost made a joke about layoffs, then thought—nope, read the room, definitely too soon.",
      },
      {
        phraseEn: "Good satire punches up, not down.",
        meaningFa: "طنز هجو خوب، قدرت و ساختار را نشانه می‌گیرد، نه افراد آسیب‌پذیر را.",
        toneFa: "تحلیلی و فرهنگی",
        impliedMeaningFa:
          "اصطلاح بسیار رایج در گفتمان فرهنگی و کمدی معاصر آمریکا برای تبیین مرز اخلاقی طنز.",
        exampleEn:
          "That sketch worked because it punched up at corporate jargon instead of mocking frontline workers.",
      },
      {
        phraseEn: "Wait—was that a bit, or are you actually serious?",
        meaningFa: "صبر کن—این یک شوخی/اجرا بود یا واقعاً جدی می‌گویی؟",
        toneFa: "صمیمی، راحت و کاملاً طبیعی",
        impliedMeaningFa:
          "در گفتار آمریکایی، چک کردن اینکه کسی شوخی می‌کند («a bit») کاملاً عادی است و هیچ خجالتی ندارد.",
        exampleEn:
          "You're really training for a marathon in two weeks? Wait—is this a bit, or are you serious?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "طنز در آمریکا ابزار اصلی یخ‌شکنی، کاهش تنش و نقد اجتماعی است. سبک‌های رایج شامل self-deprecating humor (شوخی ملایم با خود)، situational irony (طنز موقعیت)، deadpan understatement (کم‌گویی با چهرهٔ جدی)، و political/social satire (هجو رسانه‌ای و فرهنگی) است. اما معیار طلایی «read the room» و «punching up vs. punching down» است.",
      expectationsFa:
        "در محیط کار آمریکا، شوخی با شرایط مشترک (ترافیک، آب‌وهوا، قهوه‌ساز دفتر، واژگان کلیشه‌ای شرکتی) امن‌ترین نوع طنز است؛ در حالی که شوخی دربارهٔ ظاهر بدن، نژاد، مذهب، گرایش، وضعیت مهاجرتی یا اخراج‌ها می‌تواند بسیار پرریسک و حتی نقض سیاست‌های HR باشد.",
      nonverbalFa:
        "در deadpan humor ممکن است هیچ لبخندی روی صورت گوینده نباشد و تنها یک مکث ریز، کشش ملایم یک واژه یا نگاه کوتاه گوشهٔ چشم نشانهٔ شوخی باشد. اگر مطمئن نیستید، لبخند کوچک و پرسش سبک («Wait, are you messing with me?») بسیار بهتر از خندهٔ عصبی یا واکنش تند است.",
      persianContrastFa:
        "در فرهنگ فارسی، «تیکه انداختن» دوستانه به ظاهر، قد، ازدواج، یا شوخی‌های تند میان دوستان صمیمی می‌تواند نشانهٔ نزدیکی باشد. انتقال مستقیم این نوع شوخی‌ها به محیط کار یا جمع‌های نیمه‌آشنای آمریکا معمولاً بی‌ادبی یا آزار (harassment) تلقی می‌شود. از سوی دیگر، طنز خودانتقادی (self-deprecation) در آمریکا تا حدی که اعتمادبه‌نفس حرفه‌ای را زیر سؤال نبرد، بسیار جذاب و صمیمی است.",
      exceptionsFa:
        "طنز در آمریکا تفاوت نسلی و شغلی شدیدی دارد: طنز نسل Z بیشتر متکی بر میم، ابزوردیسم و لایه‌های چندگانهٔ irony است؛ در حالی که طنز در مشاغل پرتنش (پزشکی، آتش‌نشانی، ارتش) شامل gallows humor (طنز سیاه) می‌شود که بیرون از آن صنف ممکن است شوکه‌کننده باشد.",
      quiz: [
        {
          id: "c1-10-q1",
          promptEn:
            "After a brutal three-hour budget meeting where nothing got decided, a colleague sighs with a completely straight face and says: 'Well, that was definitely the most productive use of our afternoon.' How should you read this?",
          promptFa:
            "بعد از یک جلسهٔ فرسایشی سه‌ساعته که هیچ تصمیمی گرفته نشد، همکاری با چهره‌ای کاملاً جدی آه می‌کشد و می‌گوید: «خب، این قطعاً پربازده‌ترین استفاده از بعدازظهرمان بود.» این را چطور باید خواند؟",
          options: [
            {
              textEn:
                "They genuinely thought the meeting went great and want to schedule another one.",
              isBest: false,
              feedbackFa:
                "نادرست؛ تضاد شدید میان واقعیت (جلسهٔ بی‌نتیجهٔ سه‌ساعته) و واژهٔ اغراق‌آمیز «most productive» نشانهٔ روشن deadpan irony است.",
            },
            {
              textEn:
                "It's deadpan sarcasm/irony venting shared frustration—you can match the light tone without turning bitter.",
              isBest: true,
              feedbackFa:
                "دقیق است! یک پاسخ هم‌ریتم مثل «Right? Let's schedule a follow-up to plan the next planning meeting» کاملاً طبیعی و آمریکایی است.",
            },
            {
              textEn:
                "They are personally criticizing your contribution to the meeting.",
              isBest: false,
              feedbackFa:
                "نادرست؛ طنز متوجه فرآیند و جلسه (our afternoon) است نه شخص شما.",
            },
          ],
        },
        {
          id: "c1-10-q2",
          promptEn:
            "You make a dry ironic joke in a mixed group at work, and two people look genuinely confused or slightly uncomfortable. What is the best C1 repair move?",
          promptFa:
            "در یک جمع کاری شوخی کنایه‌آمیز خشکی می‌کنید و دو نفر واقعاً گیج یا کمی معذب به نظر می‌رسند. بهترین حرکت ترمیمی سطح C1 چیست؟",
          options: [
            {
              textEn:
                "Double down on the joke and tell them they have no sense of humor.",
              isBest: false,
              feedbackFa:
                "اصرار بر شوخی شکست‌خورده و متهم کردن مخاطب، فضا را سنگین‌تر و غیرحرفه‌ای می‌کند.",
            },
            {
              textEn:
                "Clarify lightly and move on with grace: 'Sorry, bad attempt at dry humor—I was totally kidding! What I actually meant was...'",
              isBest: true,
              feedbackFa:
                "عالی! خودآگاهی، مسئولیت سریع و عبور بدون درام، احترام کل جمع را حفظ می‌کند.",
            },
            {
              textEn:
                "Spend five minutes over-explaining the cultural history of your joke.",
              isBest: false,
              feedbackFa:
                "توضیح طولانی شوخی شکست‌خورده معمولاً معذب‌کننده‌تر است؛ شفاف‌سازی ۵ ثانیه‌ای بهترین راه است.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "آهنگ یکنواخت کنترل‌شده (flat deadpan contour) در مقابل کشش کنایه‌آمیز (ironic elongation) روی یک صفت کلیدی.",
      reductions: [
        {
          writtenEn: "Wait, are you messing with me?",
          spokenLikeEn: "Wait, er-ya messin' with me?",
          tipFa:
            "لحن سبک و بازیگوشانه در «messin' with me» برای چک کردن شوخی بسیار طبیعی و روزمره است.",
        },
        {
          writtenEn: "Just in case it didn't land",
          spokenLikeEn: "Jus' in case it di-dn't land",
          tipFa:
            "فعل «land» در انگلیسی آمریکایی اصطلاح دقیق «گرفتن یا جا افتادن شوخی/پیام» است.",
        },
        {
          writtenEn: "Five-star luxury commute",
          spokenLikeEn: "FIVE-star LUK-shree com-myoot",
          tipFa:
            "کشش ملایم روی صفت‌های اغراق‌آمیز با چهرهٔ جدی، تضاد کنایه را ملموس می‌کند.",
        },
      ],
      drillSentences: [
        "Our flight was only delayed four hours—so basically a five-star travel experience.",
        "Just in case my deadpan didn't land, I was totally kidding about working Sunday.",
        "Good satire punches up at institutions rather than punching down at people.",
      ],
    },
    roleplay: {
      instructionFa:
        "همراهی هوشمندانه با طنز کنایه‌آمیز، چک کردن شوخی مبهم، و ترمیم سریع وقتی شوخی جا نمی‌افتد را تمرین کنید.",
      roles: [
        {
          id: "c1-10-r1",
          labelFa: "نقش ۱: همراهی با طنز روزمره و understatement در محیط کار",
          toneFa: "سبک، باهوش و حرفه‌ای",
          scenarioPromptFa:
            "بعد از یک روز بارانی و شلوغ با سه تغییر ناگهانی در پروژه، همکارتان با طنز خشک فضا را سبک می‌کند.",
          turns: [
            {
              partnerEn:
                "Three scope changes before noon and the office espresso machine broke—truly living the dream.",
              hintFa:
                "با «yes-and» سبک همراهی کنید بدون اینکه وارد گلایهٔ تلخ و منفی شوید.",
              sampleReplyEn:
                "Honestly, if the Wi-Fi drops next, we get a full bingo card before lunch!",
            },
            {
              partnerEn:
                "Haha, don't jinx it! Wait—did the client actually ask for a fourth revision, or was that a bit?",
              hintFa:
                "خیال او را راحت کنید و طنز را به انرژی سازنده وصل کنید.",
              sampleReplyEn:
                "Just a bit—no fourth revision! Though I am grabbing real coffee across the street if you want in.",
            },
            {
              partnerEn:
                "You're officially my favorite person today. Lead the way.",
              hintFa:
                "با یک جملهٔ سبک و دوستانه ببندید.",
              sampleReplyEn:
                "Low bar when the espresso machine is down, but I'll take the title!",
            },
          ],
        },
        {
          id: "c1-10-r2",
          labelFa: "نقش ۲: مدیریت و ترمیم یک شوخی تلخ در جمع چندنفره",
          toneFa: "هوشیار، محترمانه و خونسرد",
          scenarioPromptFa:
            "یک شوخی کنایه‌آمیزتان دربارهٔ «کم‌خوابی و بی‌نظم بودن جلسه» باعث شده همکار تازه‌وارد حس کند از او انتقاد کرده‌اید.",
          turns: [
            {
              partnerEn:
                "Oh... sorry, did I run the standup too long? I can cut my updates shorter next time.",
              hintFa:
                "فوراً و با گرمی سوءتفاهم را برطرف کنید؛ توضیح دهید شوخی متوجه خودتان/کل هفته بوده نه او.",
              sampleReplyEn:
                "Oh no, not at all—sorry, my dry humor totally missed the mark there! Your updates were super clear; I was poking fun at my own Monday brain.",
            },
            {
              partnerEn:
                "Haha, okay phew—I'm still getting used to everyone's humor style here.",
              hintFa:
                "همدلی کنید و فضا را کاملاً امن و صمیمی کنید.",
              sampleReplyEn:
                "Totally fair—deadpan humor is tough even when you've known people for years. Glad we cleared that up right away!",
            },
            {
              partnerEn:
                "Me too, appreciate you saying that!",
              hintFa:
                "تأیید گرم و بازگشت به کار روزمره.",
              sampleReplyEn:
                "Anytime! Seriously, great job running standup today.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک کلیپ کوتاه از یک برنامهٔ طنز اجتماعی آمریکا (مثل The Daily Show، Last Week Tonight یا یک طرح کوتاه SNL) یا یک تیتر The Onion انتخاب کنید و در یک تحلیل صوتی ۳ تا ۴ دقیقه‌ای توضیح دهید: (۱) نوع طنز چیست (irony / understatement / satire)، (۲) چه دانش پس‌زمینه‌ای برای فهمش لازم است، (۳) آیا punching up است یا punching down و در چه جمعی مناسب است.",
      targetMinutes: 7,
      checklistFa: [
        "تفاوت irony، understatement و satire به‌درستی توضیح داده شده باشد.",
        "مفهوم read the room و punching up / down در تحلیل به کار رفته باشد.",
        "یک نمونه جملهٔ ترمیمی برای زمانی که شوخی جا نمی‌افتد تمرین شده باشد.",
        "تفاوت مرزهای طنز در فارسی و محیط کار آمریکا به‌روشنی بیان شده باشد.",
      ],
    },
    notebookTemplate: {
      situation: "درک و استفادهٔ سنجیده از طنز کنایه‌آمیز، هجو و شوخی اجتماعی در جمع‌های آمریکایی",
      relationship: "دوستان، همکاران و جمع‌های مختلط با حساسیت‌های متفاوت",
      goal: "خواندن لایهٔ ضمنی طنز، تشخیص مرز مخاطب و ترمیم سریع در صورت سوءبرداشت",
      naturalPhrase:
        "Sorry, bad attempt at dry humor—I was totally kidding! What I actually meant was...",
      tone: "سبک، هوشیار، بازیگوشانه در مرز امن و خودآگاه",
      nonverbal: "تشخیص deadpan از طریق مکث ریز و تضاد با واقعیت؛ چک کردن واکنش چهرهٔ مخاطبان",
      impliedMeaning:
        "ستایش اغراق‌آمیز در یک موقعیت آشکارا بد معمولاً کنایهٔ دوستانه است؛ و تکرار شوخی تلخ بدون خواندن جمع می‌تواند به روابط کاری آسیب بزند.",
      culturalDifference:
        "شوخی‌های تند شخصی با ظاهر یا زندگی خصوصی که گاهی میان دوستان ایرانی رایج است، در محیط کار آمریکا خط قرمز است؛ شوخی با موقعیت مشترک یا خودانتقادی ملایم امن‌تر است.",
      exceptionsAndDiversity:
        "مرز طنز سیاه (dark humor) و irony میان نسل‌ها، مناطق (مثل نیویورک و غرب میانه) و مشاغل مختلف به‌شدت متفاوت است.",
    },
  },
  {
    id: "c1-11",
    level: "C1",
    lessonNumber: 11,
    globalNumber: 69,
    subGroupFa: "ظرافت‌های فرهنگی، لهجه و سبک بیان",
    titleFa: "لهجه‌ها و تنوع زبانی",
    titleEn: "Accents, Dialects & Linguistic Respect",
    culturalThemes: ["regional-culture", "society-identity", "history-memory"],
    situation: {
      settingFa:
        "پانل گفت‌وگوی دانشگاهی و گپ پس از جلسه در آتلانتا دربارهٔ گویش‌های آمریکایی، African American English (AAE) و تعصب لهجه‌ای",
      relationshipFa:
        "دانشجویان، زبان‌شناسان و حرفه‌ای‌ها از مناطق مختلف آمریکا (فضای آگاهانه و محترمانه)",
      goalFa:
        "شناخت تفاوت accent و dialect، آشنایی با General American، لهجه‌های منطقه‌ای و African American English (AAE)، و تمرین احترام زبانی بدون تقلید تصنعی یا پیش‌داوری",
      summaryFa:
        "هیچ آمریکایی‌ای «بدون لهجه» نیست—حتی General American صرفاً یک گونهٔ معیار رسانه‌ای است، نه تنها شکل درست انگلیسی. از لهجه‌های جنوبی و بوستونی و غرب میانه تا African American English (AAE) که دارای نظام دستوری دقیق و تاریخ فرهنگی عمیقی است، شناخت تنوع زبانی هم شنیدارتان را قوی‌تر می‌کند و هم از خطاهای اجتماعی جدی جلوگیری می‌کند.",
      dialogue: [
        {
          speaker: "Tarik",
          roleFa: "همکار اهل آتلانتا",
          textEn:
            "It always cracks me up when people say broadcasters have 'no accent.' Everyone has an accent—General American is just the one institutions decided to treat as neutral.",
          translationFa:
            "همیشه خنده‌ام می‌گیرد وقتی آدم‌ها می‌گویند مجریان اخبار «هیچ لهجه‌ای ندارند». همه لهجه دارند—General American فقط همان گونه‌ای است که نهادها تصمیم گرفته‌اند خنثی تلقی‌اش کنند.",
          toneNoteFa: "هوشمندانه و دقیق از نظر زبان‌شناسی اجتماعی",
        },
        {
          speaker: "Farhad",
          roleFa: "دانشجوی دکتری",
          textEn:
            "Totally—and before I studied sociolinguistics, I used to think African American English was just casual slang. Learning that features like habitual 'be' follow strict grammatical rules completely changed how I listen.",
          translationFa:
            "دقیقاً—و قبل از اینکه جامعه‌شناسی زبان بخوانم، فکر می‌کردم انگلیسی آمریکایی-آفریقایی فقط اسلنگ محاوره‌ای است. فهمیدن اینکه ویژگی‌هایی مثل «be» عادتی قواعد دستوری دقیق دارند، نگاهم به شنیدن را کاملاً عوض کرد.",
          toneNoteFa:
            "نمایانگر آگاهی سطح C1: AAE (یا AAVE) یک گویش قانونمند است، نه «انگلیسی شکسته» یا «اسلنگ».",
        },
        {
          speaker: "Tarik",
          roleFa: "همکار اهل آتلانتا",
          textEn:
            "Exactly! And half the phrases that go viral online as 'internet slang' actually came straight out of AAE decades ago—which is why people appreciate when outsiders understand it without putting on a fake blaccent.",
          translationFa:
            "دقیقاً! و نصف عبارت‌هایی که آنلاین به‌عنوان «اسلنگ اینترنتی» وایرال می‌شوند در واقع دهه‌ها پیش مستقیماً از AAE آمده‌اند—برای همین مردم قدردانی می‌کنند وقتی افراد بیرون از آن جامعه آن را می‌فهمند بدون اینکه لهجهٔ تصنعی (fake blaccent) تقلید کنند.",
          toneNoteFa:
            "مرز فرهنگی حیاتی: فهمیدن و احترام گذاشتن عالی است؛ تقلید تصنعی و غیرطبیعی از لهجهٔ دیگران توهین‌آمیز به نظر می‌رسد.",
        },
        {
          speaker: "Meredith",
          roleFa: "همکار اهل تگزاس",
          textEn:
            "Same with Southern accents—I still code-switch in client pitches because some folks unfairly equate a drawl with being slow. Honestly, linguistic respect just means listening for clarity and ideas, not policing how someone sounds.",
          translationFa:
            "دربارهٔ لهجهٔ جنوبی هم همین‌طور است—من هنوز در ارائه‌های مشتری code-switch (تغییر سبک گفتاری) می‌کنم چون بعضی‌ها ناعادلانه کشش جنوبی را معادل کندذهنی می‌گیرند. راستش احترام زبانی یعنی گوش دادن به شفافیت و ایده‌ها، نه پلیس‌گریِ صدای آدم‌ها.",
          toneNoteFa:
            "معرفی مفهوم کلیدی code-switching و پیوند آن با پیش‌داوری‌های لهجه‌ای (accent bias)",
        },
      ],
      observationQuestionFa:
        "تفاوت «accent» (تلفظ و آهنگ) و «dialect» (واژگان و دستور زبان نظام‌مند) چیست؟ چرا Meredith می‌گوید در ارائه‌های کاری code-switch می‌کند؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Everyone speaks with an accent—clarity matters far more than sounding uniform.",
        meaningFa: "همه با یک لهجه حرف می‌زنند—وضوح و قابل فهم بودن خیلی مهم‌تر از یکسان صدا دادن است.",
        toneFa: "بااعتمادبه‌نفس، علمی و محترمانه",
        impliedMeaningFa:
          "لهجهٔ غیربومی یا منطقه‌ای نشانهٔ ضعف هوش یا سطح پایین زبان نیست؛ معیار اصلی شفافیت ارتباطی (intelligibility) است.",
        exampleEn:
          "I stopped stressing about erasing my Persian accent—everyone speaks with an accent, and clarity matters far more.",
      },
      {
        phraseEn: "Sorry, could you say that last part one more time? I want to make sure I caught it.",
        meaningFa: "ببخشید، ممکن است آن بخش آخر را یک بار دیگر بگویید؟ می‌خواهم مطمئن شوم درست متوجه شدم.",
        toneFa: "محترمانه و بدون مقصر دانستن لهجهٔ طرف مقابل",
        impliedMeaningFa:
          "وقتی لهجه یا سرعت گفتار کسی را متوجه نشدید، درخواست تکرار را روی خودتان («make sure I caught it») می‌گذارید نه روی «لهجهٔ سنگین» او.",
        exampleEn:
          "Sorry, the room's a bit loud—could you say that last part one more time so I make sure I caught it?",
      },
      {
        phraseEn: "Many people naturally code-switch depending on whether they're with family or at work.",
        meaningFa: "بسیاری از افراد بسته به اینکه کنار خانواده هستند یا سر کار، به‌طور طبیعی سبک و گونهٔ گفتاری‌شان را تغییر می‌دهند.",
        toneFa: "تحلیلی و همدلانه",
        impliedMeaningFa:
          "درک مفهوم اجتماعی code-switching بدون قضاوت کردن آن به‌عنوان «دورویی».",
        exampleEn:
          "Code-switching isn't being fake—it's a linguistic skill people develop across different social settings.",
      },
      {
        phraseEn: "Understanding a dialect shows cultural literacy, whereas imitating it awkwardly can come across as disrespectful.",
        meaningFa: "فهمیدن یک گویش نشانهٔ سواد فرهنگی است، اما تقلید تصنعی از آن می‌تواند بی‌احترامی تلقی شود.",
        toneFa: "ظریف، آگاهانه و دقیق",
        impliedMeaningFa:
          "مرز میان درک فعال (receptive mastery) و تصاحب یا تقلید نااصیل (awkward mimicry) را می‌شناسم.",
        exampleEn:
          "I love understanding regional idioms and AAE expressions, while sticking to my own authentic voice when I speak.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در زبان‌شناسی و فرهنگ معاصر آمریکا، «لهجه» (accent) به تلفظ و آهنگ اشاره دارد و «گویش» (dialect/variety) شامل نظام دستوری و واژگانی کامل است. آمریکا تنوع شگفت‌انگیزی دارد: General American، گویش‌های جنوبی (Southern)، نیوانگلند/بوستون، نیویورک، غرب میانه، Chicano English و African American English (AAE). همچنین میلیون‌ها آمریکایی با لهجه‌های بین‌المللی صحبت می‌کنند.",
      expectationsFa:
        "در سطح C1 باید بتوانید گونه‌های مختلف گفتار آمریکایی را در پادکست‌ها، جلسات و زندگی واقعی بفهمید، دربارهٔ لهجهٔ دیگران اظهارنظرهای کلیشه‌ای یا تحقیرآمیز نکنید (حتی جملاتی مثل «You speak so well!» به یک فرد رنگین‌پوست یا مهاجر که ممکن است تحقیرآمیز شنیده شود)، و صدای اصیل و واضح خودتان را حفظ کنید.",
      nonverbalFa:
        "هنگام شنیدن یک لهجهٔ ناآشنا، حفظ چهرهٔ آرام و متمرکز (بدون اخم یا نگاه متعجب) و درخواست تکرار محترمانه باعث حفظ شأن گفت‌وگو می‌شود.",
      persianContrastFa:
        "در بسیاری از کلاس‌های زبان در ایران، تنها یک مدل کتابی یا یک لهجهٔ واحد تدریس می‌شود و زبان‌آموز ممکن است تصور کند داشتن لهجهٔ فارسی یعنی ضعف انگلیسی، یا گویش‌های غیرمعیار آمریکایی «غلط دستوری» هستند. در واقعیت جامعهٔ آمریکا، لهجه بخشی از هویت شماست؛ وضوح تلفظ، تکیهٔ واژه و آهنگ جمله (prosody) مهم است، نه پاک کردن کامل ریشهٔ زبانی.",
      exceptionsFa:
        "متأسفانه تعصب لهجه‌ای (accent bias) همچنان در برخی محیط‌های استخدامی یا اجتماعی آمریکا وجود دارد و به همین دلیل بسیاری از آمریکایی‌ها (از جمله گویشوران AAE یا لهجهٔ جنوبی) در محیط‌های رسمی به code-switching روی می‌آورند؛ آگاهی از این واقعیت اجتماعی بخشی از درک عمیق فرهنگ آمریکاست.",
      quiz: [
        {
          id: "c1-11-q1",
          promptEn:
            "In a conversation, an African American colleague uses habitual 'be' ('He be working late every Friday'). What is the linguistically and culturally accurate understanding?",
          promptFa:
            "در یک مکالمه، همکار آمریکایی-آفریقایی شما از ساختار «He be working late every Friday» استفاده می‌کند. درک دقیق از نظر زبان‌شناسی و فرهنگی چیست؟",
          options: [
            {
              textEn:
                "It's a grammatical error that you should politely correct for them.",
              isBest: false,
              feedbackFa:
                "به‌هیچ‌وجه! اصلاح کردن گویش بومی یک همکار هم از نظر زبان‌شناسی غلط است و هم بی‌احترامی شدید محسوب می‌شود.",
            },
            {
              textEn:
                "It's a rule-governed feature of African American English (AAE) expressing a recurring/habitual action—understand it naturally without mimicking it.",
              isBest: true,
              feedbackFa:
                "دقیق است! «habitual be» در AAE تفاوت معنایی ظریفی بین «الان دارد کار می‌کند» و «معمولاً/به‌طور عادتی کار می‌کند» ایجاد می‌کند و کاملاً نظام‌مند است.",
            },
            {
              textEn:
                "You should immediately start adopting AAE grammar yourself to fit in better.",
              isBest: false,
              feedbackFa:
                "تقلید نااصیل از گویش جامعه‌ای که به آن تعلق ندارید می‌تواند تصنعی و بی‌احترامی تلقی شود.",
            },
          ],
        },
        {
          id: "c1-11-q2",
          promptEn:
            "You're on a call with a vendor who has a strong regional accent you're not used to, and you missed a key detail. What is the most respectful way to ask for clarification?",
          promptFa:
            "در تماسی با یک تأمین‌کننده هستید که لهجهٔ منطقه‌ای غلیظی دارد که به آن عادت ندارید و جزئیات مهمی را از دست داده‌اید. محترمانه‌ترین راه برای درخواست شفاف‌سازی چیست؟",
          options: [
            {
              textEn:
                "Your accent is really thick—can you speak slower in normal English?",
              isBest: false,
              feedbackFa:
                "بسیار بی‌ادبانه و حاوی پیش‌داوری زبانی است («normal English» توهین‌آمیز است).",
            },
            {
              textEn:
                "Pretend you understood everything and hope you can guess the details later.",
              isBest: false,
              feedbackFa:
                "وانمود کردن به فهمیدن در محیط کار به خطای پرهزینه منجر می‌شود.",
            },
            {
              textEn:
                "Sorry, could you repeat that timeline one more time? I want to make sure I get the exact dates right in my notes.",
              isBest: true,
              feedbackFa:
                "حرفه‌ای، محترمانه و کاملاً مؤثر؛ مسئولیت را روی دقت یادداشت‌برداری خودتان می‌گذارید.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "تمرکز بر وضوح و قابل فهم بودن (intelligibility): تکیهٔ درست کلمات چندبخشی، افتراق واکه‌های کلیدی و ریتم طبیعی بدون فشار برای تقلید مصنوعی.",
      reductions: [
        {
          writtenEn: "Could you say that one more time?",
          spokenLikeEn: "Coo-joo say that wun more time?",
          tipFa:
            "لحن صمیمی و آرام باعث می‌شود درخواست تکرار کاملاً عادی و بدون تنش باشد.",
        },
        {
          writtenEn: "Y'all / Fixing to (Southern regional)",
          spokenLikeEn: "Yawl / Fixin'-da",
          tipFa:
            "«y'all» امروزه در سراسر آمریکا به‌عنوان ضمیر جمع فراگیر و صمیمی بسیار رایج شده است؛ شناخت «fixin' to» (= about to) در شنیدار جنوبی بسیار کمک‌کننده است.",
        },
        {
          writtenEn: "Make sure I caught that",
          spokenLikeEn: "Make shur I CAWT that",
          tipFa:
            "تلفظ دقیق «caught» و اتصال روان جمله، شفاف‌سازی را طبیعی و حرفه‌ای نگه می‌دارد.",
        },
      ],
      drillSentences: [
        "Everyone speaks with an accent; clarity and connection matter far more than sounding identical.",
        "Sorry, could you repeat that last figure? I want to make sure I caught it accurately.",
        "Understanding regional dialects and AAE without awkwardly mimicking them is part of cultural respect.",
      ],
    },
    roleplay: {
      instructionFa:
        "در این نقش‌آفرینی‌ها، احترام زبانی، درخواست تکرار حرفه‌ای و گفت‌وگوی پخته دربارهٔ لهجه و هویت را تمرین کنید.",
      roles: [
        {
          id: "c1-11-r1",
          labelFa: "نقش ۱: درخواست تکرار محترمانه در تماس با گویش منطقه‌ای ناآشنا",
          toneFa: "حرفه‌ای، آرام و بی‌تکلف",
          scenarioPromptFa:
            "با یک مدیر عملیات در لوئیزیانا تلفنی صحبت می‌کنید که سریع و با لهجهٔ جنوبی غلیظ جزئیات ارسال را می‌گوید.",
          turns: [
            {
              partnerEn:
                "Yeah, y'all's freight's fixin' to roll out Thursday mornin' 'less the port backs up again.",
              hintFa:
                "متوجه کلیت حرف شدید اما می‌خواهید زمان دقیق تحویل و شرط بندر را بدون اشاره به لهجه تأیید کنید.",
              sampleReplyEn:
                "Got it—just to make sure I have the details down cleanly, it's set to ship Thursday morning unless there's a port delay, right?",
            },
            {
              partnerEn:
                "You got it! And shoot me a quick text if y'all need the dock number early.",
              hintFa:
                "با گرمی و زبان طبیعی خودتان تأیید و تشکر کنید.",
              sampleReplyEn:
                "Will do—I'll text you Wednesday afternoon if our warehouse team needs the dock number ahead of time. Really appreciate your help!",
            },
            {
              partnerEn:
                "Happy to help—y'all have a good one!",
              hintFa:
                "خداحافظی گرم و طبیعی آمریکایی.",
              sampleReplyEn:
                "Thanks so much, you have a great rest of your week too!",
            },
          ],
        },
        {
          id: "c1-11-r2",
          labelFa: "نقش ۲: پاسخ بااعتمادبه‌نفس به اظهارنظر ناخواسته دربارهٔ لهجهٔ خودتان",
          toneFa: "آرام، بااعتمادبه‌نفس و محترمانه",
          scenarioPromptFa:
            "بعد از یک ارائهٔ موفق، فردی با نیت ظاهراً مثبت می‌گوید «تو خیلی واضح حرف می‌زنی، اصلاً انگار لهجه نداری!» و شما می‌خواهید محترمانه و با وقار پاسخ دهید.",
          turns: [
            {
              partnerEn:
                "Great presentation! Honestly, your English is so articulate—I barely even noticed an accent!",
              hintFa:
                "نیت مثبت او را بپذیرید و هم‌زمان با اعتمادبه‌نفس و بدون تنش، به لهجه به‌عنوان بخشی از هویت اشاره کنید.",
              sampleReplyEn:
                "Thanks so much—I'm glad the presentation resonated! I definitely still have my accent, and honestly I've come to appreciate it as part of my story as long as everything's clear.",
            },
            {
              partnerEn:
                "Oh, totally—I love that perspective. Clarity really is what counts.",
              hintFa:
                "هم‌راستایی ایجاد کنید و بحث را به محتوای ارائه برگردانید.",
              sampleReplyEn:
                "For sure! Speaking of the presentation, which part of the case study stood out most to your team?",
            },
            {
              partnerEn:
                "Definitely the onboarding metrics—we're struggling with that exact bottleneck.",
              hintFa:
                "ادامهٔ گفت‌وگوی حرفه‌ای با اعتمادبه‌نفس.",
              sampleReplyEn:
                "I'd love to compare notes on that—want to grab five minutes after the next session?",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "دو نمونهٔ صوتی کوتاه از دو منطقه یا گویش متفاوت آمریکا (مثلاً یک پادکست از جنوب آمریکا یا بوستون و یک مصاحبه با گویشوران AAE) گوش دهید و یک گزارش صوتی ۳ دقیقه‌ای دربارهٔ تفاوت‌های تلفظی/واژگانی، مفهوم code-switching و تعریف خودتان از «احترام زبانی» ضبط کنید.",
      targetMinutes: 7,
      checklistFa: [
        "تفاوت accent و dialect به‌درستی توضیح داده شده باشد.",
        "مفهوم code-switching و دلیل اجتماعی آن بیان شده باشد.",
        "حداقل دو نمونهٔ واقعی از ویژگی‌های شنیداری منطقه‌ای یا گویشی تحلیل شده باشد.",
        "روش محترمانهٔ درخواست تکرار بدون قضاوت لهجه تمرین شده باشد.",
      ],
    },
    notebookTemplate: {
      situation: "تعامل با گویشوران لهجه‌ها و گویش‌های متنوع آمریکا و گفت‌وگو دربارهٔ تنوع زبانی",
      relationship: "همکاران، مشتریان، دانشجویان و دوستان از مناطق و جوامع مختلف",
      goal: "درک شنیداری گسترده، احترام به تنوع زبانی و حفظ صدای اصیل و واضح خود",
      naturalPhrase:
        "Sorry, could you say that last part one more time? I want to make sure I caught it accurately.",
      tone: "محترمانه، بااعتمادبه‌نفس، کنجکاو و بدون پیش‌داوری",
      nonverbal: "حفظ چهرهٔ آرام و پذیرا هنگام شنیدن لهجهٔ ناآشنا، بدون اخم یا نگاه متعجب",
      impliedMeaning:
        "General American «بی‌لهجه» نیست؛ AAE یک گویش قانونمند است نه اسلنگ؛ و وضوح مهم‌تر از یکنواختی لهجه است.",
      culturalDifference:
        "برخلاف تصور رایج که لهجهٔ غیربومی یا گویش غیرمعیار را «غلط» می‌داند، استاندارد حرفه‌ای مدرن آمریکا بر intelligibility و احترام زبانی تکیه دارد.",
      exceptionsAndDiversity:
        "در برخی حوزه‌های سنتی هنوز تعصب لهجه‌ای وجود دارد و بسیاری از گویشوران بومی از code-switching میان خانه و محیط کار استفاده می‌کنند.",
    },
  },
  {
    id: "c1-12",
    level: "C1",
    lessonNumber: 12,
    globalNumber: 70,
    subGroupFa: "ظرافت‌های فرهنگی، لهجه و سبک بیان",
    titleFa: "مکالمه در محیط‌های چندفرهنگی",
    titleEn: "Multicultural Communication",
    culturalThemes: ["society-identity", "social-relations", "etiquette"],
    situation: {
      settingFa:
        "جلسهٔ برنامه‌ریزی یک تیم جهانی در سانفرانسیسکو با حضور اعضای آمریکایی، ژاپنی، برزیلی، هندی و ایرانی از نسل‌های مختلف",
      relationshipFa:
        "هم‌تیمی‌های چندفرهنگی و چندنسلی (نیاز به هماهنگی سبک‌های متفاوت مکالمه، سکوت و بازخورد)",
      goalFa:
        "تنظیم ارتباط میان افراد با زبان مادری، سن و پیشینه‌های فرهنگی متفاوت، پرهیز از اصطلاحات بیش‌ازحد بومی و پرسشگری بدون پیش‌داوری",
      summaryFa:
        "زندگی و کار در آمریکا تقریباً همیشه «چندفرهنگی» است: در یک اتاق ممکن است یک فرد آمریکاییِ پرسرعت، یک همکار از فرهنگ پر‌بافت که سکوتش نشانهٔ تفکر است، و یک مدیر نسل قدیم که ایمیل رسمی ترجیح می‌دهد کنار هم باشند. ارتباط‌گر سطح C1 مثل یک «پل فرهنگی» (cultural bridge) عمل می‌کند.",
      dialogue: [
        {
          speaker: "Priya",
          roleFa: "مدیر پروژه (هندی-آمریکایی)",
          textEn:
            "Before we lock the Q3 sprint, I want to make sure everyone's had space to weigh in—Kenji, I noticed you were taking notes during the timeline part. How's this looking from the Tokyo team's side?",
          translationFa:
            "قبل از اینکه اسپرینت فصل سوم را قفل کنیم، می‌خواهم مطمئن شوم همه فرصت نظر دادن داشته‌اند—کنجی، متوجه شدم هنگام بخش زمان‌بندی یادداشت برمی‌داشتی. از سمت تیم توکیو چطور به نظر می‌رسد؟",
          toneNoteFa:
            "مدیریت هوشمندانهٔ نوبت صحبت؛ بدون تحقیر سکوت، فضای امن برای همکارِ کم‌حرف‌تر باز می‌کند.",
        },
        {
          speaker: "Kenji",
          roleFa: "مهندس ارشد (ژاپنی)",
          textEn:
            "Thank you for asking. We may face some slight difficulty hitting the Tuesday milestone if testing overlaps with our local holiday.",
          translationFa:
            "ممنون که پرسیدی. اگر تست کردن با تعطیلات محلی ما همپوشانی داشته باشد، ممکن است با کمی دشواری برای رسیدن به هدف سه‌شنبه روبه‌رو شویم.",
          toneNoteFa:
            "نمونهٔ سبک پربافت (high-context): «some slight difficulty» در اینجا یعنی مانع جدی و نیاز واقعی به تغییر تاریخ!",
        },
        {
          speaker: "Lucas",
          roleFa: "طراح محصول (برزیلی)",
          textEn:
            "Oh, good thing you flagged that! I almost missed that you had a holiday next week. Let's shift testing to Thursday—and sorry if we were talking over each other earlier, I get super excited in brainstorms.",
          translationFa:
            "اوه، چه خوب که اشاره کردی! نزدیک بود حواسم به تعطیلات هفتهٔ آینده‌تان نباشد. بیایید تست را ببریم پنج‌شنبه—و ببخشید اگر قبلاً وسط حرف هم پریدیم، من در طوفان فکری خیلی هیجان‌زده می‌شوم.",
          toneNoteFa:
            "خودآگاهی عالی نسبت به تفاوت سبک‌های نوبت‌گیری (overlapping vs. turn-taking)",
        },
        {
          speaker: "Priya",
          roleFa: "مدیر پروژه",
          textEn:
            "And quick check on jargon—earlier I said 'let's not boil the ocean' and realized that idiom might not translate cleanly for everyone. I just meant let's keep phase one focused and manageable.",
          translationFa:
            "و یک چک سریع روی اصطلاحات—قبلاً گفتم «let's not boil the ocean» و متوجه شدم این اصطلاح ممکن است برای همه شفاف نباشد. فقط منظورم این بود فاز اول را متمرکز و قابل مدیریت نگه داریم.",
          toneNoteFa:
            "اوج مهارت ارتباط چندفرهنگی: باز کردن اصطلاحات بومی (unpacking idioms) بدون ایجاد حس کوچک‌شماری",
        },
      ],
      observationQuestionFa:
        "سه تفاوت فرهنگی در این جلسه را شناسایی کنید: (۱) سبک نوبت‌گیری و سکوت، (۲) شدت غیرمستقیم‌گویی («slight difficulty»)، و (۳) استفاده از اصطلاحات بومی («boil the ocean»). Priya چگونه نقش پل فرهنگی را بازی کرد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Before we wrap up, I'd love to hear from anyone who hasn't had a chance to jump in yet.",
        meaningFa: "قبل از جمع‌بندی، خیلی دوست دارم نظر کسانی را هم بشنوم که هنوز فرصت ورود به بحث نداشته‌اند.",
        toneFa: "فراگیر، محترمانه و رهبرانه",
        impliedMeaningFa:
          "نمی‌گذارم فقط پرسرعت‌ترین و پرصداترین افراد تصمیم بگیرند؛ سبک‌های آرام‌تر و تأملی‌تر هم ارزشمندند.",
        exampleEn:
          "We've heard great ideas so far—before we decide, I'd love to hear from anyone who hasn't jumped in yet.",
      },
      {
        phraseEn: "Just to avoid any jargon—by that I mean...",
        meaningFa: "فقط برای اینکه از اصطلاحات مبهم پرهیز کنیم—منظورم از این حرف این است که...",
        toneFa: "شفاف، متواضع و حرفه‌ای",
        impliedMeaningFa:
          "به جای فرض کردن اینکه همه اصطلاحات بیسبالی یا شرکتی آمریکا را می‌دانند، شفافیت را اولویت می‌دهم.",
        exampleEn:
          "We need to cover our bases—just to avoid idioms, I mean we should double-check legal and billing before launch.",
      },
      {
        phraseEn: "How do people typically handle this in your context or team?",
        meaningFa: "در بافت یا تیم شما معمولاً چطور با این موضوع برخورد می‌کنند؟",
        toneFa: "کنجکاو، غیرقضاوتگر و برابر",
        impliedMeaningFa:
          "روش آمریکایی یا روش خودم را «تنها روش عادی» فرض نمی‌کنم؛ دنبال درک متقابل هستم.",
        exampleEn:
          "Before we set review norms, how do people typically give peer feedback in your context?",
      },
      {
        phraseEn: "Let's check our alignment—does 'slight concern' mean we should adjust the plan, or just keep an eye on it?",
        meaningFa: "بیایید هم‌راستایی‌مان را چک کنیم—آیا «نگرانی جزئی» یعنی باید برنامه را اصلاح کنیم یا فقط زیر نظرش بگیریم؟",
        toneFa: "دقیق، آرام و فرهنگ‌شناس",
        impliedMeaningFa:
          "می‌دانم واژهٔ «جزئی» در برخی فرهنگ‌ها معادل «هشدار قرمز» است، بنابراین بدون شتاب شفاف‌سازی می‌کنم.",
        exampleEn:
          "Thanks for flagging that—just to calibrate, is that a blocker we should solve today, or something to monitor?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "ارتباط مؤثر در محیط‌های چندفرهنگی آمریکا (به‌ویژه در شهرهای بزرگ، دانشگاه‌ها و شرکت‌های جهانی) بر چهار اصل استوار است: (۱) پرهیز از فرض «یک هنجار جهانی» برای سکوت، قطع کلام و مستقیم‌گویی، (۲) شفاف‌سازی اصطلاحات بیش‌ازحد بومی و ورزشی آمریکا (مثل punt, ballpark, hit it out of the park)، (۳) توجه به تفاوت‌های نسلی (مثلاً ترجیح تماس تلفنی در برابر چت کوتاه)، و (۴) پرسشگری بدون برچسب‌زنی.",
      expectationsFa:
        "تکیه کردن صرف به «سرعت حرف زدن» در تیم‌های چندملیتی نشانهٔ تسلط نیست؛ برعکس، توانایی تنظیم سرعت، دادن مکث دوثانیه‌ای برای ورود همکاران غیربومی و نوشتن خلاصهٔ شفاف پس از جلسه، نشانهٔ رهبری واقعی در سطح C1 است.",
      nonverbalFa:
        "در برخی فرهنگ‌ها (مثل شرق آسیا و بخش‌هایی از خاورمیانه) سکوت دو تا سه ثانیه‌ای نشانهٔ احترام و تأمل است؛ در برخی فرهنگ‌ها (مثل نیویورک یا آمریکای لاتین) هم‌پوشانی پرانرژی کلام نشانهٔ علاقه است. تماس چشمی مداوم نیز در همهٔ فرهنگ‌ها یکسان تفسیر نمی‌شود.",
      persianContrastFa:
        "در تعامل با همکاران از فرهنگ‌های دیگر در آمریکا، یک فارسی‌زبان مزیت بزرگی دارد: آشنایی درونی هم با لایه‌های پربافت و احترام‌محور و هم با ارتباط مستقیم‌تر آمریکایی. چالش اصلی این است که در جمع‌های چندفرهنگی دچار پیش‌داوری نشویم (مثلاً سکوت همکار شرق‌آسیایی را بی‌علاقگی، یا صراحت همکار آلمانی/هلندی را بی‌ادبی نخوانیم).",
      exceptionsFa:
        "افراد درون یک ملیت یا نسل واحد نیز رفتار یکسانی ندارند: یک مهندس ژاپنی که ده سال در سیاتل کار کرده ممکن است بسیار مستقیم باشد، و یک آمریکایی اهل مینه‌سوتا ممکن است بسیار غیرمستقیم و محتاط حرف بزند. همیشه فرد واقعی روبه‌رو را بخوانید، نه صرفاً کتابچهٔ کلیشه‌های ملیتی را.",
      quiz: [
        {
          id: "c1-12-q1",
          promptEn:
            "In a multicultural team meeting, a colleague from a high-context background rarely interrupts during fast brainstorming and only speaks when there is a pause. What is the best C1 assumption and action?",
          promptFa:
            "در یک جلسهٔ چندفرهنگی، همکاری با پیشینهٔ فرهنگی پربافت در طوفان فکری سریع وسط حرف دیگران نمی‌آید و فقط در مکث‌ها صحبت می‌کند. بهترین برداشت و اقدام سطح C1 چیست؟",
          options: [
            {
              textEn:
                "Assume they have no ideas or didn't prepare for the meeting.",
              isBest: false,
              feedbackFa:
                "پیش‌داوری رایج و غلط! در بسیاری از فرهنگ‌ها قطع کردن حرف دیگران بی‌ادبی است و سکوت نشانهٔ تفکر عمیق است.",
            },
            {
              textEn:
                "Intentionally pause or invite their view warmly—and offer an async channel for follow-up thoughts after the meeting.",
              isBest: true,
              feedbackFa:
                "عالی! ایجاد مکث آگاهانه و کانال ناهمزمان (async) باعث شکوفایی ایده‌های کل تیم می‌شود.",
            },
            {
              textEn:
                "Tell them publicly that in America you have to interrupt if you want to be respected.",
              isBest: false,
              feedbackFa:
                "تحمیل یک سبک ارتباطی و تذکر علنی، امنیت روانی تیم را تخریب می‌کند.",
            },
          ],
        },
        {
          id: "c1-12-q2",
          promptEn:
            "During an international call, an American teammate says: 'Let's punt this to Q4 and see if we can get a ballpark before we circle back.' Two non-native colleagues look puzzled. What is the most helpful C1 move?",
          promptFa:
            "در یک تماس بین‌المللی، همکار آمریکایی چند اصطلاح ورزشی و شرکتی پیاپی به کار می‌برد و دو همکار غیربومی گیج به نظر می‌رسند. مفیدترین حرکت سطح C1 چیست؟",
          options: [
            {
              textEn:
                "Smoothly paraphrase in plain English as you confirm the action item: 'So just to confirm, we're moving this to Q4 and getting a rough cost estimate first, right?'",
              isBest: true,
              feedbackFa:
                "هوشمندانه و بی‌نهایت باوقار! بدون شرمنده کردن کسی، معنی دقیق را برای کل گروه شفاف و ثبت می‌کند.",
            },
            {
              textEn:
                "Stop the meeting to quiz the confused colleagues on American football idioms.",
              isBest: false,
              feedbackFa:
                "باعث خجالت و اتلاف وقت جلسه می‌شود.",
            },
            {
              textEn:
                "Use even more complex idioms to show your own C1 vocabulary.",
              isBest: false,
              feedbackFa:
                "در سطح C1، هدف «شفافیت ارتباطی برای مخاطب» است نه خودنمایی با اصطلاحات مبهم.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "سرعت کنترل‌شده (calibrated pace)، مکث‌های تنفسی روشن بین ایده‌ها و تلفظ شفاف پایان کلمات در جمع‌های چندملیتی.",
      reductions: [
        {
          writtenEn: "Just to calibrate...",
          spokenLikeEn: "Jus' to KA-li-brayt...",
          tipFa:
            "در جمع‌های چندفرهنگی بهتر است در کلیدواژه‌ها ادغام افراطی نکنید تا هم بومی‌ها و هم غیربومی‌ها بی‌دردسر بفهمند.",
        },
        {
          writtenEn: "Anyone who hasn't had a chance to weigh in",
          spokenLikeEn: "Anyone who HA-zn't had a chance to way-in",
          tipFa:
            "تلفظ آرام و گرم «weigh in» و مکث دوثانیه‌ای پس از جمله، فضای واقعی برای صحبت دیگران می‌سازد.",
        },
        {
          writtenEn: "By that I mean...",
          spokenLikeEn: "By THAT I mean...",
          tipFa:
            "استفاده از ریتم آرام برای باز کردن اصطلاحات باعث می‌شود توضیح شما طبیعی و نه از بالا به پایین به نظر برسد.",
        },
      ],
      drillSentences: [
        "Before we lock this in, I'd love to hear from anyone who hasn't had a chance to weigh in.",
        "Just to avoid idioms, by 'ballpark' I mean a rough cost estimate within twenty percent.",
        "How do teams in your region typically prefer to handle critical feedback?",
      ],
    },
    roleplay: {
      instructionFa:
        "نقش «پل فرهنگی» را تمرین کنید: هم اصطلاحات را بی‌تکلف شفاف کنید و هم بین سبک‌های نسلی و فرهنگی متفاوت هماهنگی بسازید.",
      roles: [
        {
          id: "c1-12-r1",
          labelFa: "نقش ۱: تسهیل جلسهٔ تیم چندفرهنگی و شفاف‌سازی اصطلاحات",
          toneFa: "فراگیر، شفاف و متعادل",
          scenarioPromptFa:
            "جلسهٔ پروژه‌ای را اداره می‌کنید که در آن دو همکار سریع صحبت می‌کنند و همکار دیگری که انگلیسی زبان دومش است ساکت مانده است.",
          turns: [
            {
              partnerEn:
                "Awesome, so we're all green on punting the beta and touching base next week—looks like silence means yes!",
              hintFa:
                "اجازه ندهید «سکوت = بله» فرض شود؛ اصطلاح را شفاف کنید و محترمانه نظر همکار ساکت را بپرسید.",
              sampleReplyEn:
                "Quick pause before we lock that in—just to be clear, we're talking about delaying beta by two weeks. Mei, I noticed you hadn't jumped in yet; how does that shift affect your testing schedule?",
            },
            {
              partnerEn:
                "Actually, pushing beta two weeks might create a slight challenge with our localization vendor.",
              hintFa:
                "«slight challenge» را جدی بگیرید و با پرسش دقیق میزان اثرش را کالیبره کنید.",
              sampleReplyEn:
                "So glad we checked! Just to calibrate, does that mean we could lose our vendor slot entirely, or just need to give them a heads-up today?",
            },
            {
              partnerEn:
                "We'd likely lose the slot unless we confirm by tomorrow—thanks for asking!",
              hintFa:
                "قدردانی کنید و اقدام مشترک شفاف ثبت کنید.",
              sampleReplyEn:
                "Huge catch—let's keep beta on track for localization and follow up with a clear written summary for everyone right after this call.",
            },
          ],
        },
        {
          id: "c1-12-r2",
          labelFa: "نقش ۲: پر کردن شکاف ارتباطی میان دو نسل مختلف در محیط کار",
          toneFa: "محترمانه، کنجکاو و بدون پیش‌داوری سنی",
          scenarioPromptFa:
            "همکار باسابقه‌ترتان از پیام‌های خیلی کوتاه چت شما دلخور شده چون تصور کرده لحنتان سرد و بی‌حوصله است.",
          turns: [
            {
              partnerEn:
                "Hey, is everything okay between us? Yesterday you just replied 'K' and a thumbs-up to my long project email.",
              hintFa:
                "فوراً سوءبرداشت لحن دیجیتال را رفع کنید و تفاوت سبک ارتباطی را با احترام به او بپذیرید.",
              sampleReplyEn:
                "Oh, everything's totally great—I'm really glad you asked! I didn't realize how abrupt that came across. I meant it as a quick 'got it, looks awesome,' not at all cold.",
            },
            {
              partnerEn:
                "Haha, okay good—for me, a one-letter reply always feels like someone's annoyed!",
              hintFa:
                "سبک ارتباطی او را به رسمیت بشناسید و توافق ارتباطی ساده بسازید.",
              sampleReplyEn:
                "That makes total sense—text tone is so easy to misread across different habits. Going forward, I'll send a proper quick note on emails so it's crystal clear.",
            },
            {
              partnerEn:
                "Appreciate that—and feel free to ping me on Slack if you ever need a fast yes or no!",
              hintFa:
                "از انعطاف دوطرفه قدردانی کنید.",
              sampleReplyEn:
                "Deal! Love how easy it is when we actually talk about communication preferences.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک راهنمای شفاهی ۳ تا ۴ دقیقه‌ای برای «همکاری مؤثر در یک تیم چندفرهنگی و چندنسلی در آمریکا» ضبط کنید؛ چهار قاعدهٔ عملی خودتان را با مثال‌های زبانی دقیق (شامل مدیریت سکوت، شفاف‌سازی اصطلاحات و کالیبره کردن لحن) ارائه دهید.",
      targetMinutes: 6,
      checklistFa: [
        "حداقل دو تفاوت سبک ارتباطی (مثلاً high-context/low-context یا تفاوت نسلی در پیام‌رسانی) تحلیل شده باشد.",
        "نمونهٔ بازنویسی یک اصطلاح بومی آمریکایی به زبان ساده (plain English) اجرا شده باشد.",
        "از تعمیم کلیشه‌ای دربارهٔ ملیت‌ها پرهیز شده و بر تفاوت فردی تأکید شده باشد.",
        "سرعت و وضوح گفتار برای مخاطب بین‌المللی به‌خوبی تنظیم شده باشد.",
      ],
    },
    notebookTemplate: {
      situation: "همکاری و گفت‌وگو در محیط‌های چندفرهنگی، چندزبانه و چندنسلی در آمریکا",
      relationship: "همکاران، مدیران و دوستانی با زبان‌های مادری، سنین و کدهای ارتباطی متفاوت",
      goal: "ایجاد تفاهم شفاف بدون پیش‌داوری، باز کردن فضای مشارکت و جلوگیری از سوءبرداشت سبکی",
      naturalPhrase:
        "Before we lock this in, I'd love to hear from anyone who hasn't had a chance to weigh in yet.",
      tone: "فراگیر، شفاف، صبور و بدون قضاوت",
      nonverbal: "مکث دوثانیه‌ای برای ورود دیگران، توجه به نشانه‌های سکوت متفکرانه و سرعت گفتار متعادل",
      impliedMeaning:
        "سکوت همیشه نشانهٔ توافق یا بی‌اطلاعی نیست، و یک پیام کوتاه یا یک اصطلاح ورزشی ممکن است برای دیگری کاملاً متفاوت خوانده شود.",
      culturalDifference:
        "توانایی جابه‌جایی بین سبک‌های ارتباطی و شفاف‌سازی اصطلاحات بومی، مزیت رقابتی بزرگ در جامعهٔ متکثر آمریکاست.",
      exceptionsAndDiversity:
        "سبک ارتباطی افراد تابعی از ترکیب فرهنگ، شخصیت، نسل، حرفه و تجربهٔ بین‌المللی است، نه صرفاً گذرنامه یا سن آن‌ها.",
    },
  },
  {
    id: "c1-13",
    level: "C1",
    lessonNumber: 13,
    globalNumber: 71,
    subGroupFa: "اقناع، روایت و دیپلماسی ارتباطی",
    titleFa: "روایت‌گری و متقاعدسازی",
    titleEn: "Storytelling & Persuasion",
    culturalThemes: ["social-relations", "work-culture", "media-culture"],
    situation: {
      settingFa:
        "رویداد معرفی پروژه (Demo Day) و جلسهٔ جذب حمایت داخلی در یک شرکت سلامت دیجیتال در بوستون",
      relationshipFa:
        "مدیر محصول در برابر مخاطبان متنوع (پزشکان، مدیران اجرایی و تیم فنی)",
      goalFa:
        "ساخت روایت حرفه‌ای و شخصی مؤثر، ترکیب داستان ملموس با داده (story + data)، و متقاعدسازی متناسب با مخاطب بدون اغراق نمایشی",
      summaryFa:
        "فرهنگ ارتباطی آمریکا—از سخنرانی‌های TED و مصاحبه‌های شغلی تا جلسات هیئت‌مدیره و کمپین‌های مدنی—عمیقاً «روایت‌محور» است. آمار ذهن را قانع می‌کند، اما یک داستان انسانی کوتاه و دقیق، توجه را قفل و پیام را ماندگار می‌کند. هنر سطح C1 ایجاد تعادل میان اصالت احساسی و استدلال مستند است.",
      dialogue: [
        {
          speaker: "Tara",
          roleFa: "ارائه‌دهنده",
          textEn:
            "Picture a 72-year-old patient leaving the ER at 11 p.m. with six pages of discharge instructions in nine-point font—and three new prescriptions. That was my neighbor Mr. Alvarez last month.",
          translationFa:
            "بیمار ۷۲ ساله‌ای را تصور کنید که ساعت ۱۱ شب با شش صفحه دستورالعمل ترخیص با فونت ریز و سه نسخهٔ دارویی جدید از اورژانس بیرون می‌آید—این همسایهٔ من آقای آلوارز در ماه گذشته بود.",
          toneNoteFa:
            "شروع تصویری و ملموس (concrete hook)؛ به‌جای مقدمهٔ انتزاعی، مخاطب را در ده ثانیه وارد صحنه می‌کند.",
        },
        {
          speaker: "Tara",
          roleFa: "ارائه‌دهنده",
          textEn:
            "Forty-eight hours later, he was back in the hospital—not because the treatment failed, but because two dosage labels contradicted each other. And he's not an outlier: nearly one in five readmissions stems from post-discharge confusion.",
          translationFa:
            "چهل‌وهشت ساعت بعد دوباره در بیمارستان بود—نه به این دلیل که درمان شکست خورد، بلکه چون برچسب دو دارو با هم تناقض داشت. و او استثنا نیست: تقریباً از هر پنج بستری مجدد، یکی ناشی از سردرگمی پس از ترخیص است.",
          toneNoteFa:
            "پل طلایی روایت‌گری آمریکایی: حرکت از «یک انسان مشخص» به «یک آمار کلان» (Zoom in → Zoom out).",
        },
        {
          speaker: "Dr. Patel",
          roleFa: "مدیر بالینی در جمع",
          textEn:
            "That definitely hits close to home for our nursing staff. How does your tool fit into an already overloaded discharge workflow?",
          translationFa:
            "این موضوع قطعاً برای کادر پرستاری ما خیلی ملموس و آشناست. ابزار شما چطور در فرآیند ترخیصی که همین الان هم بیش‌ازحد شلوغ است جا می‌گیرد؟",
          toneNoteFa:
            "روایت باعث شد مخاطب درگیر شود و حالا آمادهٔ شنیدن راه‌حل عملی است.",
        },
        {
          speaker: "Tara",
          roleFa: "ارائه‌دهنده",
          textEn:
            "That's the beauty of it—nurses don't type a single extra word. It pulls straight from the EHR and texts a plain-language, three-step checklist to the patient and their caregiver in under thirty seconds.",
          translationFa:
            "زیبایی ماجرا دقیقاً همینجاست—پرستارها حتی یک کلمهٔ اضافه تایپ نمی‌کنند. سیستم مستقیماً از پروندهٔ الکترونیک می‌خواند و در کمتر از سی ثانیه یک چک‌لیست سه‌مرحله‌ای به زبان ساده برای بیمار و همراهش پیامک می‌کند.",
          toneNoteFa:
            "پاسخ دقیق به دغدغهٔ مخاطب (audience-tailored persuasion) با زبان ساده و تصویرساز",
        },
      ],
      observationQuestionFa:
        "قوس روایی (narrative arc) صحبت Tara را بررسی کنید: صحنهٔ ملموس ← گره و تضاد ← تعمیم با داده ← راه‌حل متناسب با مخاطب. چرا گفتن داستان آقای آلوارز قبل از آمار «یک از پنج» اثرگذارتر بود؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Picture this for a second...",
        meaningFa: "برای یک لحظه این صحنه را تصور کنید...",
        toneFa: "تصویرساز، درگیرکننده و گرم",
        impliedMeaningFa:
          "مخاطب را از حالت شنوندهٔ منفعل اسلایدها خارج می‌کند و ذهنش را وارد تجربهٔ واقعی می‌سازد.",
        exampleEn:
          "Picture this for a second: you're a first-generation student trying to decode financial aid forms at midnight.",
      },
      {
        phraseEn: "And that's not an isolated anecdote—the data shows...",
        meaningFa: "و این یک خاطرهٔ منفرد و استثنایی نیست—داده‌ها نشان می‌دهند که...",
        toneFa: "اقناع‌کننده، مستدل و حرفه‌ای",
        impliedMeaningFa:
          "پلی میان احساس (pathos) و منطق (logos) می‌زند تا مخاطبان داده‌محور هم قانع شوند.",
        exampleEn:
          "And that's not an isolated anecdote—our retention survey showed 64% of new users hit the exact same wall.",
      },
      {
        phraseEn: "Here's why that matters specifically for your team.",
        meaningFa: "دلیل اینکه این موضوع به‌طور مشخص برای تیم شما مهم است اینجاست.",
        toneFa: "مخاطب‌محور و استراتژیک",
        impliedMeaningFa:
          "اقناع حرفه‌ای حول نیاز مخاطب (WIIFM: What's in it for them?) می‌چرخد، نه صرفاً علاقهٔ گوینده.",
        exampleEn:
          "Here's why that matters specifically for operations: it cuts manual reconciliation by six hours a week.",
      },
      {
        phraseEn: "Looking back, the turning point for me was...",
        meaningFa: "وقتی به عقب نگاه می‌کنم، نقطهٔ عطف برای من این بود که...",
        toneFa: "اصیل، تأملی و انسانی (عالی برای داستان شخصی و مصاحبه)",
        impliedMeaningFa:
          "نشان‌دهندهٔ رشد، خودآگاهی و درس‌آموختگی؛ بسیار محبوب در روایت‌های شخصی و رهبری در آمریکا.",
        exampleEn:
          "Looking back, the turning point for me was realizing that listening to frontline staff beat every spreadsheet model I'd built.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در فرهنگ آمریکا، اقناع مؤثر از ترکیب متعادل سه عنصر می‌آید: داستان واقعی و ملموس (Story/Pathos)، شواهد و داده (Data/Logos)، و اصالت و صداقت گوینده (Authenticity/Ethos). در داستان‌های شخصی (مثل مصاحبه‌های شغلی، سخنرانی‌ها یا شبکه‌سازی)، آمریکایی‌ها به روایت «چالش ← نقطهٔ عطف ← تغییر و یادگیری» (growth arc) ارزش ویژه‌ای می‌دهند.",
      expectationsFa:
        "روایت حرفه‌ای باید کوتاه، هدفمند و متناسب با مخاطب باشد: مخاطب مالی به صرفه‌جویی و ریسک اهمیت می‌دهد، مخاطب فنی به پایداری، و مخاطب اجتماعی به اثر انسانی. همچنین پرهیز از اغراق‌های احساسی ساختگی (over-dramatizing) بسیار مهم است؛ سادگی و جزئیات واقعی بسیار اثرگذارتر از صفت‌های پرطمطراق‌اند.",
      nonverbalFa:
        "تغییر ریتم صدا در نقطهٔ عطف داستان، یک مکث کوتاه پیش از جملهٔ کلیدی، و تماس چشمی متناوب با بخش‌های مختلف اتاق باعث می‌شود روایت «زنده» شنیده شود نه حفظ‌شده.",
      persianContrastFa:
        "در سنت ادبی و خطابی فارسی، گاهی از واژگان شاعرانه، جملات بلند و کلی‌گویی‌های حماسی یا اخلاقی استفاده می‌شود و بیان اشتباه یا شکست شخصی در روایت حرفه‌ای ممکن است ناخوشایند به نظر برسد. در روایت‌گری آمریکایی، «جزئیات کوچکِ ملموس» (مثل فونت ۹ و ساعت ۱۱ شب) جایگزین صفت‌های کلی می‌شوند، و پذیرش صادقانهٔ یک اشتباه که به رشد منجر شده (vulnerability with resolution) به‌شدت اعتبارآفرین است.",
      exceptionsFa:
        "سطح بار عاطفی مناسب بسته به فضا فرق می‌کند: در سخنرانی یک نهاد غیرانتفاعی یا مراسم فارغ‌التحصیلی، روایت شخصی عمیق بسیار مؤثر است؛ اما در جلسهٔ مهندسی یا بررسی بودجه، داستان باید فوق‌العاده فشرده (۲۰ تا ۳۰ ثانیه) باشد و سریع به داده و تصمیم وصل شود.",
      quiz: [
        {
          id: "c1-13-q1",
          promptEn:
            "You're pitching an internal accessibility redesign to a skeptical finance committee. Which opening is most persuasive for that audience?",
          promptFa:
            "می‌خواهید یک بازطراحی دسترس‌پذیری (accessibility) را به کمیتهٔ مالیِ بدبین پیشنهاد بدهید. کدام شروع برای این مخاطب متقاعدکننده‌تر است؟",
          options: [
            {
              textEn:
                "Start with a 25-second real customer friction story, immediately tie it to lost conversion revenue and compliance risk, and present the ROI.",
              isBest: true,
              feedbackFa:
                "بی‌نقص! هم داستان انسانی توجه را جلب می‌کند و هم بلافاصله به زبان و اولویت واقعی کمیتهٔ مالی (درآمد، ریسک و ROI) ترجمه می‌شود.",
            },
            {
              textEn:
                "Lecture the finance team for five minutes about how immoral it is to care about budgets.",
              isBest: false,
              feedbackFa:
                "سرزنش اخلاقی مخاطب باعث مقاومت شدید و شکست اقناع می‌شود.",
            },
            {
              textEn:
                "Read 40 technical HTML guidelines aloud without explaining the user or business impact.",
              isBest: false,
              feedbackFa:
                "جزئیات فنی بدون اتصال به اثر انسانی و تجاری، مخاطب غیرفنی را از دست می‌دهد.",
            },
          ],
        },
        {
          id: "c1-13-q2",
          promptEn:
            "In a leadership interview, you're asked to share a personal story about a setback. What makes a story land authentically in U.S. culture?",
          promptFa:
            "در یک مصاحبهٔ رهبری، از شما می‌خواهند داستان شخصی از یک شکست یا چالش تعریف کنید. چه چیزی باعث می‌شود داستان در فرهنگ آمریکا اصیل و اثرگذار جا بیفتد؟",
          options: [
            {
              textEn:
                "Give a disguised brag ('My biggest weakness is working too hard') with no real lesson.",
              isBest: false,
              feedbackFa:
                "مصاحبه‌کنندگان آمریکایی این کلیشه را فوراً به‌عنوان عدم صداقت و خودآگاهی ضعیف تشخیص می‌دهند.",
            },
            {
              textEn:
                "Share a genuine, specific moment of difficulty, own what you misread, highlight the turning point, and show the concrete habit or result that changed afterward.",
              isBest: true,
              feedbackFa:
                "دقیقاً قوس روایی طلایی آمریکایی: صداقت + مالکیت + نقطهٔ عطف + اثر ماندگار.",
            },
            {
              textEn:
                "Spend most of the story blaming unfair teammates and bad luck.",
              isBest: false,
              feedbackFa:
                "روایت قربانی‌محور و سرزنش دیگران، تصویر رهبری را تضعیف می‌کند.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "پویایی آهنگ صدا (vocal variety)، مکث نمایشی کوتاه پیش از نقطهٔ عطف و کاهش سرعت در جملهٔ کلیدی پیام.",
      reductions: [
        {
          writtenEn: "Picture this for a second",
          spokenLikeEn: "Pik-chur this fer-a second",
          tipFa:
            "کمی پایین آوردن سرعت در پایان این عبارت به مخاطب اجازه می‌دهد تصویر را واقعاً در ذهنش بسازد.",
        },
        {
          writtenEn: "That hits close to home",
          spokenLikeEn: "That hits CLOSE-ta home",
          tipFa:
            "تأکید گرم روی «CLOSE» حس همدلی و پیوند عاطفی با داستان را نشان می‌دهد.",
        },
        {
          writtenEn: "Not because X, but because Y",
          spokenLikeEn: "NOT becuz X... but becuz Y",
          tipFa:
            "تأکید تقابلی روی ساختار «Not because... but because...» یکی از قدرتمندترین ابزارهای بلاغی در سخنوری آمریکایی است.",
        },
      ],
      drillSentences: [
        "Picture this for a second: a busy nurse juggling twelve patients with an outdated intake screen.",
        "He returned to the ER not because the medicine failed, but because the instructions were unreadable.",
        "And that's not an isolated anecdote—nearly one in five cases follows the exact same pattern.",
      ],
    },
    roleplay: {
      instructionFa:
        "روایت‌گری متناسب با مخاطب را تمرین کنید: یک‌بار برای اقناع حرفه‌ای و یک‌بار برای ساخت ارتباط اصیل در داستان شخصی.",
      roles: [
        {
          id: "c1-13-r1",
          labelFa: "نقش ۱: اقناع یک ذی‌نفع مردد با ترکیب داستان + داده",
          toneFa: "پرانرژی، مستند و مخاطب‌محور",
          scenarioPromptFa:
            "مدیر عملیات فکر می‌کند آموزش جدید تجربهٔ مشتری وقت‌گیر و غیرضروری است؛ با یک مثال ملموس و داده قانعش کنید.",
          turns: [
            {
              partnerEn:
                "Honestly, pulling reps off the phones for a half-day workshop sounds like a productivity hit we can't afford right now.",
              hintFa:
                "نگرانی بهره‌وری او را بپذیرید و با یک داستان ۲۰ ثانیه‌ای واقعی + آمار پاسخ دهید.",
              sampleReplyEn:
                "I totally get protecting phone coverage. Picture a customer I listened to yesterday—she called three times over one billing glitch because the first two reps didn't have the new script. And that's not an outlier: repeat calls eat up 22% of our weekly handle time.",
            },
            {
              partnerEn:
                "Twenty-two percent is higher than I realized. Still, can we test this without pulling the whole floor at once?",
              hintFa:
                "پیشنهاد پایلوت کم‌ریسک و قابل اندازه‌گیری بدهید.",
              sampleReplyEn:
                "Absolutely—let's run a 90-minute pilot with just one pod of ten reps next Tuesday and track their repeat-call rate for two weeks. If the numbers don't drop, we stop there.",
            },
            {
              partnerEn:
                "A low-risk pilot with clear metrics? Now you're speaking my language. Let's do it.",
              hintFa:
                "با گرمی جمع‌بندی کنید و گام بعدی را تثبیت نمایید.",
              sampleReplyEn:
                "Awesome—I'll send you the pilot roster and baseline metrics this afternoon.",
            },
          ],
        },
        {
          id: "c1-13-r2",
          labelFa: "نقش ۲: روایت داستان شخصی تحول در مصاحبه یا سخنرانی",
          toneFa: "اصیل، تأملی و الهام‌بخش",
          scenarioPromptFa:
            "در یک پنل یا مصاحبه از شما می‌پرسند چه تجربه‌ای نگاه شما به کار تیمی یا رهبری را برای همیشه عوض کرد.",
          turns: [
            {
              partnerEn:
                "Tell us about a moment that genuinely reshaped how you lead or collaborate.",
              hintFa:
                "از قوس روایی (صحنهٔ واقعی ← اشتباه یا چالش ← نقطهٔ عطف ← تغییر ملموس) استفاده کنید.",
              sampleReplyEn:
                "Early in my career, I spent three weeks building what I thought was a flawless launch plan on my own—and presented it expecting applause. Instead, the room went quiet. Looking back, the turning point was realizing I'd solved the puzzle without ever asking the people who'd actually run it.",
            },
            {
              partnerEn:
                "Oof, I think a lot of us have been there. What did you change right after that?",
              hintFa:
                "اقدام مشخص و نتیجهٔ واقعی پس از نقطهٔ عطف را بگویید.",
              sampleReplyEn:
                "The very next day I scrapped half the slides and ran listening sessions with support and sales. Not only did they catch two huge blind spots, but they championed the launch as their own.",
            },
            {
              partnerEn:
                "That's such a grounded lesson—thanks for sharing it so candidly.",
              hintFa:
                "جمع‌بندی کوتاه و فروتنانه با پیام ماندگار.",
              sampleReplyEn:
                "Thank you—it definitely taught me that co-creating beats solo perfection every single time.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک روایت متقاعدکنندهٔ ۳ دقیقه‌ای ضبط کنید (یا برای اقناع دربارهٔ یک ایدهٔ حرفه‌ای یا یک داستان شخصی نقطهٔ عطف) که دقیقاً شامل صحنهٔ ملموس (concrete hook)، تضاد یا چالش، پل به داده یا بینش کلان، و فراخوان روشن (call to action) باشد.",
      targetMinutes: 7,
      checklistFa: [
        "شروع داستان با تصویر ملموس و مشخص است، نه مقدمهٔ کلی و انتزاعی.",
        "روایت به یک داده، الگوی کلان یا درس عملی روشن پیوند خورده است.",
        "محتوا و استدلال دقیقاً با دغدغهٔ مخاطب هدف تنظیم شده است.",
        "پویایی صدا، مکث پیش از نقطهٔ عطف و تأکید تقابلی اجرا شده است.",
      ],
    },
    notebookTemplate: {
      situation: "ارائهٔ متقاعدکننده، مصاحبهٔ رهبری یا سخنرانی با هدف ایجاد همراهی فکری و عاطفی",
      relationship: "مخاطبان حرفه‌ای، مدیران، مشتریان یا همکاران با اولویت‌های متفاوت",
      goal: "پیوند داستان ملموس انسانی با داده و منطق برای اقناع اصیل و ماندگار",
      naturalPhrase:
        "Picture this for a second... And that's not an isolated anecdote—the data shows...",
      tone: "اصیل، تصویرساز، مستدل و متناسب با مخاطب",
      nonverbal: "مکث کوتاه پیش از نقطهٔ عطف، تغییر ریتم صدا و تماس چشمی زنده با کل جمع",
      impliedMeaning:
        "جزئیات دقیق واقعی و پذیرش صادقانهٔ نقطهٔ عطف بسیار بیشتر از اغراق و خودستایی اعتماد می‌سازد.",
      culturalDifference:
        "در روایت‌گری آمریکایی، سادگی تصویری و قوس رشد شخصی (vulnerability + resolution) بر کلی‌گویی‌های حماسی ترجیح دارد.",
      exceptionsAndDiversity:
        "طول و بار احساسی داستان باید بسته به مخاطب (کمیتهٔ مالی در برابر رویداد اجتماعی) کالیبره شود.",
    },
  },
  {
    id: "c1-14",
    level: "C1",
    lessonNumber: 14,
    globalNumber: 72,
    subGroupFa: "اقناع، روایت و دیپلماسی ارتباطی",
    titleFa: "زبان دیپلماتیک و مدیریت حساسیت",
    titleEn: "Diplomatic Language & Tact",
    culturalThemes: ["politeness", "work-culture", "etiquette"],
    situation: {
      settingFa:
        "گفت‌وگوی خصوصی و حساس در دفتر کار دربارهٔ رفتار تکراری یک همکار ارشد که در جلسات حرف اعضای جوان‌تر تیم را قطع می‌کند",
      relationshipFa:
        "دو همکار ارشد هم‌سطح (نیاز به ارائهٔ انتقاد دشوار، درخواست تغییر رفتار و حفظ احترام و رابطهٔ حرفه‌ای)",
      goalFa:
        "ارائهٔ انتقاد دشوار بدون تحقیر، بیان نارضایتی با تمرکز بر رفتار و اثر (نه شخصیت)، و درخواست تغییر رفتار ملموس با حفظ رابطه",
      summaryFa:
        "زبان دیپلماتیک (tact) به معنی پنهان کردن حقیقت یا تعارف بی‌اثر نیست؛ بلکه هنر گفتن یک حقیقت دشوار به‌گونه‌ای است که طرف مقابل بتواند آن را بشنود، کرامتش حفظ شود و واقعاً تغییر رفتار دهد. در سطح C1، ترکیب «صراحت + همدلی» (radical candor / SBI model: Situation–Behavior–Impact) نقطهٔ اوج مهارت ارتباطی است.",
      dialogue: [
        {
          speaker: "Reza",
          roleFa: "همکار ارشد",
          textEn:
            "Hey Claire, do you have five minutes for a quick, candid chat? I really value how much energy you bring to our client calls, and there's something from this morning I wanted to share with you directly.",
          translationFa:
            "سلام کلر، پنج دقیقه وقت برای یک گفت‌وگوی کوتاه و صریح داری؟ من واقعاً برای انرژی زیادی که به تماس‌های مشتری می‌آوری ارزش قائلم، و نکته‌ای از جلسهٔ امروز صبح هست که می‌خواستم مستقیم با خودت در میان بگذارم.",
          toneNoteFa:
            "اجازه گرفتن برای گفت‌وگوی حساس در خلوت، تأیید نیت مثبت و حفظ اعتماد (صحبت مستقیم به جای غیبت)",
        },
        {
          speaker: "Claire",
          roleFa: "همکار ارشد",
          textEn:
            "Sure, of course—what's on your mind?",
          translationFa: "حتماً، بفرما—چیزی در ذهنت هست؟",
          toneNoteFa: "باز و آمادهٔ شنیدن چون فضا تهدیدآمیز شروع نشده است",
        },
        {
          speaker: "Reza",
          roleFa: "همکار ارشد",
          textEn:
            "In this morning's review, when Nina started walking through the research slides, you jumped in twice to finish her sentences. I know you were trying to keep momentum up, yet the impact was that she pulled back and stopped contributing for the rest of the call.",
          translationFa:
            "در جلسهٔ مرور امروز صبح، وقتی نینا شروع به توضیح اسلایدهای پژوهش کرد، تو دو بار وسط حرفش پریدی و جمله‌هایش را تمام کردی. می‌دانم قصدت حفظ سرعت جلسه بود، اما اثرش این شد که عقب کشید و تا پایان تماس دیگر مشارکت نکرد.",
          toneNoteFa:
            "اجرای بی‌نقص مدل SBI: موقعیت مشخص + رفتار قابل مشاهده + جداسازی نیت از اثر (intent vs. impact)",
        },
        {
          speaker: "Claire",
          roleFa: "همکار ارشد",
          textEn:
            "Oh man, I genuinely didn't realize I cut her off twice—I get anxious when clients look impatient. Thanks for telling me instead of letting it fester.",
          translationFa:
            "وای، واقعاً متوجه نشدم دو بار حرفش را قطع کردم—وقتی مشتری‌ها کم‌حوصله به نظر می‌رسند مضطرب می‌شوم. ممنون که به خودم گفتی و نگذاشتی انباشته شود.",
          toneNoteFa:
            "چون حملهٔ شخصیتی («تو آدم خودخواهی هستی») صورت نگرفته، طرف مقابل بدون دفاع خشن پیام را می‌پذیرد.",
        },
        {
          speaker: "Reza",
          roleFa: "همکار ارشد",
          textEn:
            "Totally understand that pressure. Going forward, could we try letting the section owner finish their point before jumping in? I'm happy to help jump in on Q&A with you if the client gets restless.",
          translationFa:
            "آن فشار را کاملاً درک می‌کنم. از این به بعد، می‌شود امتحان کنیم که مسئول هر بخش نکته‌اش را کامل بگوید و بعد وارد شویم؟ اگر مشتری کم‌حوصله شد من هم خوشحال می‌شوم در بخش پرسش و پاسخ کنارت کمک کنم.",
          toneNoteFa:
            "درخواست تغییر رفتار روشن و قابل اجرا همراه با حمایت مشارکتی",
        },
      ],
      observationQuestionFa:
        "چگونه رضا میان «نیت» (intent) و «اثر» (impact) تفکیک گذاشت و چرا بیان رفتار مشخص («jumped in twice») به‌مراتب مؤثرتر از برچسب شخصیتی («you're dominating meetings») بود؟",
    },
    functionalPhrases: [
      {
        phraseEn: "I'm sharing this with you directly because I value our working relationship.",
        meaningFa: "این را مستقیم با خودت در میان می‌گذارم چون برای رابطهٔ کاری‌مان ارزش قائلم.",
        toneFa: "صمیمی، صادقانه و اعتمادساز",
        impliedMeaningFa:
          "نیتم تخریب یا شکایت پشت سرت نیست؛ می‌خواهم کنار هم موفق‌تر شویم.",
        exampleEn:
          "I'm sharing this with you directly because I really value our working relationship and want this launch to succeed.",
      },
      {
        phraseEn: "I know your intent was X, though the impact on the room was Y.",
        meaningFa: "می‌دانم نیتت X بود، اما اثرش روی جمع Y شد.",
        toneFa: "دیپلماتیک، دقیق و غیرتهاجمی",
        impliedMeaningFa:
          "ابزار طلایی سطح C1 در بازخورد دشوار: به طرف مقابل حسن نیت می‌دهید اما از بیان صریح پیامد واقعی کوتاه نمی‌آیید.",
        exampleEn:
          "I know your intent was to save time, though the impact was that the junior analysts felt sidelined.",
      },
      {
        phraseEn: "Going forward, could we try...",
        meaningFa: "از این به بعد، می‌توانیم امتحان کنیم که...",
        toneFa: "آینده‌محور، محترمانه و عملی",
        impliedMeaningFa:
          "به‌جای ماندن در سرزنش گذشته، یک رفتار جدید و ملموس برای آینده پیشنهاد می‌دهد.",
        exampleEn:
          "Going forward, could we try flagging deadline risks at least 48 hours ahead so the team can adjust?",
      },
      {
        phraseEn: "I'm feeling a bit uneasy about how that landed—can we talk it through?",
        meaningFa: "کمی نسبت به نحوهٔ پیش رفتن آن موضوع حس ناخوشایندی دارم—می‌شود با هم مرور و حلش کنیم؟",
        toneFa: "آرام، آسیب‌پذیر و بالغ (I-statement)",
        impliedMeaningFa:
          "بیان نارضایتی با جملهٔ «من» (I-statement) به‌جای حملهٔ «تو» (You-statement) مانع بالا گرفتن دعوا می‌شود.",
        exampleEn:
          "I'm feeling a bit uneasy about how the credit was framed in the client recap—can we talk it through for two minutes?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در فرهنگ حرفه‌ای پیشرفتهٔ آمریکا، دو افراط هر دو مشکل‌سازند: «تعارف و سکوتِ فرساینده» (ruinous empathy—که باعث می‌شود مشکل پنهان بماند و ناگهان منفجر شود) و «صراحت بی‌ملاحظه» (obnoxious aggression—که رابطه را می‌شکند). نقطهٔ طلایی، دیپلماسی صادقانه است: گفت‌وگوی خصوصی (praise in public, critique in private)، تمرکز بر رفتار مشخص نه شخصیت، تفکیک نیت از اثر، و درخواست تغییر آینده‌محور.",
      expectationsFa:
        "همچنین نحوهٔ «دریافت» انتقاد دشوار به‌اندازهٔ بیان آن اهمیت دارد: گوش دادن بدون قطع حرف، تشکر از صراحت، و پرسیدن سؤال برای روشن شدن رفتار جدید، نشانهٔ بلوغ سطح C1 است.",
      nonverbalFa:
        "انتخاب زمان و مکان خصوصی، نشستن کنار هم یا با زاویهٔ باز به جای موضع بازجویی، صدای آرام و گرم، و دادن فرصت نفس کشیدن و پاسخ دادن به طرف مقابل، نیمی از موفقیت گفت‌وگوی دیپلماتیک است.",
      persianContrastFa:
        "در فرهنگ ارتباطی فارسی، بیان مستقیم نارضایتی به یک همکار یا دوست اغلب بسیار دشوار است و ممکن است به «قهر خاموش»، «درددل با نفر سوم» یا «انفجار ناگهانی پس از ماه‌ها تحمل» منجر شود. در فرهنگ کاری آمریکا، گفت‌وگوی خصوصی، محترمانه و زودهنگام دقیقاً نشانهٔ احترام و وفاداری به رابطه تلقی می‌شود.",
      exceptionsFa:
        "اگر رفتار مورد نظر نقض جدی اخلاق حرفه‌ای، ایمنی یا آزار (harassment/discrimination) باشد، دیگر جای نرم‌گویی و دیپلماسی غیررسمی نیست و باید صریح، مستند و از طریق کانال‌های رسمی (مدیر ارشد یا HR) اقدام شود.",
      quiz: [
        {
          id: "c1-14-q1",
          promptEn:
            "A teammate repeatedly presents your joint analysis to leadership using 'I' instead of 'we,' leaving out your contribution. What is the most effective diplomatic opening in a 1-on-1 chat?",
          promptFa:
            "هم‌تیمی شما بارها تحلیل مشترک هر دویتان را با ضمیر «من» به مدیران ارائه داده و سهم شما را نادیده گرفته است. مؤثرترین شروع دیپلماتیک در گفت‌وگوی دونفره چیست؟",
          options: [
            {
              textEn:
                "Call them out in front of the VP as a credit thief during the next meeting.",
              isBest: false,
              feedbackFa:
                "تقابل علنی در حضور مدیر ارشد معمولاً فضا را مسموم می‌کند و به تصویر حرفه‌ای هر دو نفر آسیب می‌زند.",
            },
            {
              textEn:
                "Say nothing, resent them quietly, and stop sharing data with them.",
              isBest: false,
              feedbackFa:
                "رفتار پرخاشگرانه-منفعل (passive-aggressive) مشکل را حل نمی‌کند و عملکرد تیم را خراب می‌کند.",
            },
            {
              textEn:
                "Speak privately using SBI and intent-vs-impact: 'Hey, I love partnering with you on these decks. In yesterday's review, when the pricing model was presented as solo work, I felt sidelined—I know it probably wasn't intentional, and going forward I'd love for us to share credit explicitly or co-present that slide.'",
              isBest: true,
              feedbackFa:
                "شاهکار دیپلماسی حرفه‌ای! شفاف، قاطع، بدون توهین و دارای درخواست رفتاری مشخص برای آینده.",
            },
          ],
        },
        {
          id: "c1-14-q2",
          promptEn:
            "Which phrasing turns a personal accusation into diplomatic, actionable feedback?",
          promptFa:
            "کدام عبارت‌بندی یک اتهام شخصی را به بازخورد دیپلماتیک و قابل اجرا تبدیل می‌کند؟",
          options: [
            {
              textEn:
                "You're always disorganized and you don't respect anyone's time.",
              isBest: false,
              feedbackFa:
                "واژه‌های «always» و «don't respect» قضاوت شخصیتی و تعمیم مطلق هستند و فوراً گارد دفاعی می‌سازند.",
            },
            {
              textEn:
                "In our last two client calls, the agenda went out ten minutes before start time, which left the team scrambling. Could we aim to share it the afternoon before?",
              isBest: true,
              feedbackFa:
                "دقیق است! موقعیت مشخص + رفتار عینی + اثر عملی + درخواست ساده و آینده‌محور.",
            },
            {
              textEn:
                "Everything is totally fine, don't worry about a thing! (while hoping they somehow guess you're upset)",
              isBest: false,
              feedbackFa:
                "تعارف بیش‌ازحد و پنهان کردن مسئله، به «ruinous empathy» و تکرار خطا منجر می‌شود.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "آهنگ گرم، پیوسته و بدون تیزی (non-accusatory prosody) همراه با تأکید آرام روی کلمات کلیدی «intent» و «impact».",
      reductions: [
        {
          writtenEn: "Could we try... / Going forward",
          spokenLikeEn: "Coo-dwee try... / Going FOR-wurd",
          tipFa:
            "استفاده از ضمیر «we» و لحن ملایم در «Could we try» حس مشارکت می‌سازد نه دستور دادن.",
        },
        {
          writtenEn: "I wanted to share this directly",
          spokenLikeEn: "I wah-nid-da share this directly",
          tipFa:
            "نرم کردن «wanted to» به «wah-nid-da» جمله را صمیمی و انسانی می‌کند، نه خشک و توبیخی.",
        },
        {
          writtenEn: "Can we talk it through?",
          spokenLikeEn: "Cn-we taw-kit through?",
          tipFa:
            "آهنگ پرسشی ملایم در پایان، طرف مقابل را دعوت به گفت‌وگوی برابر می‌کند.",
        },
      ],
      drillSentences: [
        "I'm bringing this to you directly because I genuinely value our working relationship.",
        "I know your intent was to keep the meeting moving, though the impact was that newer voices shut down.",
        "Going forward, could we try circulating the agenda a day early so everyone comes prepared?",
      ],
    },
    roleplay: {
      instructionFa:
        "بیان انتقاد دشوار و درخواست تغییر رفتار را با حفظ کامل احترام و آرامش تمرین کنید؛ از برچسب شخصیتی و کلماتی مثل «always/never» پرهیز کنید.",
      roles: [
        {
          id: "c1-14-r1",
          labelFa: "نقش ۱: درخواست تغییر رفتار از هم‌خانه یا همکار بابت بدقولی مکرر",
          toneFa: "صمیمی، صادقانه و آینده‌محور",
          scenarioPromptFa:
            "همکارتان دو هفتهٔ متوالی پیش‌نویس بخش خودش را دیر فرستاده و شما مجبور شده‌اید شب قبل از ددلاین فشار سنگین تحمل کنید.",
          turns: [
            {
              partnerEn:
                "Hey, got a sec? You said you wanted to sync before next week's sprint.",
              hintFa:
                "با نیت مثبت شروع کنید و با مدل SBI موقعیت، رفتار و اثرش روی خودتان را بگویید.",
              sampleReplyEn:
                "Thanks for making time—I really enjoy collaborating with you, and I wanted to flag one process thing directly. Over the last two sprints, your draft landed late Thursday night, which meant I had to rush final QA Friday morning.",
            },
            {
              partnerEn:
                "Oh yikes, I didn't realize that squeezed your Friday so hard—my Thursdays have been packed with client demos.",
              hintFa:
                "فشار او را درک کنید و یک راه‌حل رفتاری روشن برای آینده پیشنهاد دهید.",
              sampleReplyEn:
                "That makes total sense with your demo schedule. Going forward, could we set an internal handoff for Wednesday afternoon—or flag by Tuesday if you need backup?",
            },
            {
              partnerEn:
                "Wednesday afternoon actually works way better for me too. Really glad you brought it up!",
              hintFa:
                "توافق را با گرمی و قدردانی ببندید.",
              sampleReplyEn:
                "Awesome—appreciate how open you were to sorting it out! Let's put a quick Wednesday check-in on the calendar.",
            },
          ],
        },
        {
          id: "c1-14-r2",
          labelFa: "نقش ۲: بیان نارضایتی حرفه‌ای به یک مدیر یا مشتری با لحن دیپلماتیک",
          toneFa: "خونسرد، قاطع و محترمانه",
          scenarioPromptFa:
            "مدیرتان در یک ایمیل گروهی لحن بسیار تندی نسبت به تأخیری داشته که ناشی از تغییر دستور خودشان بوده است.",
          turns: [
            {
              partnerEn:
                "Hi—you put a 10-minute chat on my calendar. Everything alright?",
              hintFa:
                "با I-statement و بدون تقابل، اثر لحن ایمیل گروهی را محترمانه مطرح کنید.",
              sampleReplyEn:
                "Thanks for meeting. I'm fully committed to hitting the new target, and I wanted to share candidly that the tone of yesterday's group email felt pretty tough on the team, especially since we pivoted midweek based on the updated brief.",
            },
            {
              partnerEn:
                "I hear you—I was stressed after the executive review and fired that off way too fast. I didn't mean to throw the team under the bus.",
              hintFa:
                "صداقت او را بپذیرید و پیشنهاد سازنده برای هماهنگی آینده بدهید.",
              sampleReplyEn:
                "I appreciate you saying that, and I totally get the pressure from leadership. Going forward, if anything looks off-track, a quick 1-on-1 ping first would let us fix it fast while keeping team morale strong.",
            },
            {
              partnerEn:
                "Fair ask—I'll also send a quick note acknowledging the midweek pivot to the group.",
              hintFa:
                "با احترام و حس هم‌پیمانی جمع‌بندی کنید.",
              sampleReplyEn:
                "That'll mean a lot to the team—thank you for hearing me out.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک گفت‌وگوی دشوار واقعی (مثلاً درخواست تغییر رفتار، اعتراض محترمانه به نادیده گرفته شدن سهم کار، یا ارائهٔ انتقاد به یک همکار) طراحی کنید و در یک فایل صوتی ۳ تا ۴ دقیقه‌ای آن را با چارچوب «ورود امن ← SBI (موقعیت، رفتار، اثر) ← تفکیک نیت از اثر ← درخواست آینده‌محور» اجرا نمایید.",
      targetMinutes: 7,
      checklistFa: [
        "هیچ برچسب شخصیتی یا کلمهٔ مطلق (always/never) استفاده نشده باشد.",
        "تفکیک روشن میان intent و impact بیان شده باشد.",
        "حداقل یک I-statement و یک پیشنهاد رفتاری مشخص (Going forward, could we try...) به کار رفته باشد.",
        "لحن گفتار آرام، قاطع و حافظ احترام و رابطه باشد.",
      ],
    },
    notebookTemplate: {
      situation: "ارائهٔ انتقاد دشوار، بیان نارضایتی و درخواست تغییر رفتار با حفظ رابطهٔ حرفه‌ای",
      relationship: "همکار هم‌سطح، مدیر، زیرمجموعه یا دوست نزدیک در موقعیت حساس",
      goal: "گفتن حقیقت به‌صورت شفاف و محترمانه به‌گونه‌ای که تغییر رفتار واقعی ایجاد شود",
      naturalPhrase:
        "I know your intent was X, though the impact was Y—going forward, could we try...",
      tone: "صریح اما همدلانه، آرام، خصوصی و آینده‌محور",
      nonverbal: "انتخاب زمان و فضای خصوصی، لحن غیرسرزنشگر، مکث برای شنیدن پاسخ طرف مقابل",
      impliedMeaning:
        "در فرهنگ حرفه‌ای آمریکا، بازخورد مستقیم و خصوصی نشانهٔ احترام به رابطه است، در حالی که سکوت همراه با دلخوری اعتماد را فرسوده می‌کند.",
      culturalDifference:
        "به‌جای گلایهٔ غیرمستقیم، قهر یا درد دل با نفر سوم، الگوی SBI و تفکیک نیت از اثر راه استاندارد حل تعارض رفتاری در آمریکاست.",
      exceptionsAndDiversity:
        "در موارد نقض جدی اخلاقی یا آزار (harassment)، دیپلماسی غیررسمی کافی نیست و مستندسازی و پیگیری رسمی ضروری است.",
    },
  },
];

export const C1_CAPSTONE: CultureCapstoneProject = {
  id: "c1-capstone",
  level: "C1",
  titleFa: "بحث ۱۵ دقیقه‌ای دربارهٔ یک مسئلهٔ اجتماعی یا فرهنگی",
  titleEn: "15-Minute Cultural & Social Debate",
  summaryFa:
    "در پروژهٔ پایان سطح C1، همهٔ مهارت‌های کاربردشناسی، سواد رسانه‌ای، هویت و تنوع، مذاکرهٔ پیشرفته، روایت‌گری و زبان دیپلماتیک را در یک گفت‌وگوی ۱۵ دقیقه‌ای منسجم اجرا می‌کنید. هدف این بحث «شکست دادن حریف» نیست؛ هدف این است که بتوانید دیدگاه مخالف را منصفانه بازگو کنید (steelmanning)، پرسش‌های عمیق و غیرتهاجمی بپرسید، اختلاف را بدون قطبی‌سازی مدیریت کنید، و یک جمع‌بندی متوازن و راهبردی ارائه دهید.",
  durationFa: "۱۵ دقیقه (۳ دقیقه چارچوب‌دهی و موضع ← ۴ دقیقه بازگویی منصفانه و پرسشگری ← ۵ دقیقه مدیریت اختلاف و چالش ← ۳ دقیقه جمع‌بندی متوازن)",
  scenarios: [
    {
      id: "c1-cap-01",
      titleFa: "دورکاری در برابر بازگشت به دفتر: فرهنگ کار، اعتماد و مرز زندگی",
      settingFa:
        "میزگرد زندهٔ ۱۵ دقیقه‌ای میان دو مدیر ارشد در یک کنفرانس مدیریت منابع انسانی در شیکاگو",
      rolesFa:
        "مدافع مدل ترکیبیِ منعطف (Remote-First) در برابر مدافع حضور منظم در دفتر (In-Office Mentorship & Collaboration)",
      keyExpressionsEn: [
        "To make sure I'm representing your view fairly...",
        "Once we strip out the headlines, what do the retention numbers show?",
        "Here's the trade-off both sides have to wrestle with...",
        "Where I'm less convinced is the assumption that visibility equals ownership.",
        "A realistic middle ground might look like...",
      ],
      culturalFocusFa:
        "تفکیک ارزش‌های ownership، accountability و work-life boundaries در محیط کار آمریکایی، بدون متهم کردن هیچ طرفی به کم‌کاری یا کنترل‌گری",
      promptFa:
        "بحث را ۱۵ دقیقه پیش ببرید: ابتدا مسئله را بدون زبان احساسی چارچوب‌بندی کنید، سپس قوی‌ترین استدلال طرف مقابل (مثلاً منتورینگ نیروهای تازه‌کار در دفتر یا شمول والدین و افراد دارای معلولیت در دورکاری) را منصفانه بازگو کنید، با دو پرسش عمیق فرضیه‌ها را بسنجید، و در پایان یک سیاست ترکیبیِ قابل اجرا جمع‌بندی کنید.",
    },
    {
      id: "c1-cap-02",
      titleFa: "آزادی بیان در دانشگاه در برابر سیاست‌های شمول و امنیت روانی",
      settingFa:
        "سمینار عمومی دانشگاهی در بوستون با حضور دانشجویان تحصیلات تکمیلی و اعضای هیئت‌علمی",
      rolesFa:
        "دو عضو پنل با اولویت‌های متفاوت دربارهٔ مرز میان آزادی آکادمیک و فضای فراگیر دانشگاهی",
      keyExpressionsEn: [
        "Building on your point, I wonder where we draw the operational line...",
        "I tend to lean toward broader speech protections, though I completely understand the concern about...",
        "It's important not to conflate discomfort with genuine harm.",
        "Could you unpack how that policy plays out for underrepresented voices?",
        "Even where we disagree on the mechanism, we share the core goal of...",
      ],
      culturalFocusFa:
        "تلفیق فرهنگ دانشگاهی آمریکا، متمم اول قانون اساسی (First Amendment)، هویت و شمول، و مهارت طرح نقد انتقادی بدون قطبی‌سازی",
      promptFa:
        "یک بحث ۱۵ دقیقه‌ای ساختارمند اجرا کنید: تفاوت نقد ایده با حملهٔ شخصی را باز کنید، دیدگاه مقابل را بدون کاریکاتور کردن خلاصه کنید، یک مثال ملموس دانشگاهی بیاورید، اختلاف را با زبان دیپلماتیک مدیریت کنید و اصول مشترک پیشنهادی برای آیین‌نامهٔ دانشگاه را جمع‌بندی نمایید.",
    },
    {
      id: "c1-cap-03",
      titleFa: "هوش مصنوعی در استخدام و رسانه‌ها: بهره‌وری در برابر سوگیری الگوریتمی",
      settingFa:
        "پادکست تحلیلی ۱۵ دقیقه‌ای دربارهٔ فناوری و جامعه در سانفرانسیسکو",
      rolesFa:
        "پژوهشگر اخلاق فناوری در برابر مدیر محصول ابزارهای استخدامی هوش مصنوعی",
      keyExpressionsEn: [
        "Picture a qualified candidate filtered out before a human ever reads their resume...",
        "And that's not an isolated anecdote—audit studies consistently show...",
        "Just to make sure I'm reading you right, are you arguing for a pause or mandatory transparency?",
        "Notice how media framing tends to swing between utopian hype and total panic.",
        "Bottom line: guardrails have to evolve alongside innovation.",
      ],
      culturalFocusFa:
        "ترکیب سواد رسانه‌ای و تحلیل چارچوب‌بندی، روایت‌گری + داده، و مذاکره بر سر حدهای ایمنی (guardrails) در گفتمان فناوری آمریکا",
      promptFa:
        "در قالب یک بحث ۱۵ دقیقه‌ای، ابتدا از چارچوب‌بندی‌های هیجانی رسانه فاصله بگیرید، یک داستان کوتاه ملموس را به شواهد پژوهشی وصل کنید، دغدغه‌های هر دو طرف (مقیاس‌پذیری در برابر عدالت و تنوع) را منصفانه بازگو کنید و روی سه معیار نظارتی مشترک به جمع‌بندی برسید.",
    },
    {
      id: "c1-cap-04",
      titleFa: "نوسازی شهری (Gentrification) و هویت محله‌ها در شهرهای آمریکا",
      settingFa:
        "نشست محلی انجمن شهروندان (Town Hall) در آتلانتا یا بروکلین",
      rolesFa:
        "نمایندهٔ برنامه‌ریزی توسعهٔ شهری در برابر فعال اجتماعی ساکنان قدیمی محله",
      keyExpressionsEn: [
        "I completely understand why longtime residents feel priced out of the community they built.",
        "This issue really doesn't break neatly along partisan lines.",
        "No neighborhood is a monolith—even longtime residents hold competing priorities.",
        "What would an equitable win look like for both small businesses and incoming families?",
        "Going forward, how do we build investment without erasing cultural memory?",
      ],
      culturalFocusFa:
        "حساسیت به تاریخ محلی، هویت اجتماعی و نژادی، گفت‌وگوی مدنی غیرحزبی و یافتن راه‌حل‌های برد-برد در سیاست محلی آمریکا",
      promptFa:
        "بحث ۱۵ دقیقه‌ای را طوری هدایت کنید که هم منافع سرمایه‌گذاری (ایمنی، حمل‌ونقل، اشتغال) و هم آسیب‌های جابه‌جایی ساکنان قدیمی و حذف هویت فرهنگی محله با انصاف بررسی شوند؛ از کلیشه‌سازی پرهیز کنید و بستهٔ پیشنهادی متوازن (مثل سهمیهٔ مسکن مقرون‌به‌صرفه و حمایت از کسب‌وکارهای محلی) جمع‌بندی کنید.",
    },
    {
      id: "c1-cap-05",
      titleFa: "آموزش دوزبانه و تنوع لهجه‌ای در مدارس و محیط کار آمریکا",
      settingFa:
        "مناظرهٔ سیاستی و فرهنگی در یک انجمن آموزش و تنوع زبانی در تگزاس یا کالیفرنیا",
      rolesFa:
        "مدافع آموزش دوزبانه و تنوع زبانی در برابر مدافع تمرکز سریع بر انگلیسی معیار (English Immersion)",
      keyExpressionsEn: [
        "Everyone speaks with an accent—the real question is how we support both clarity and heritage.",
        "I appreciate the concern about economic mobility, though research on bilingual outcomes suggests...",
        "I can only speak from my own experience, yet across immigrant families you hear very different views.",
        "Let's step back and align on our shared goal: helping students thrive academically and socially.",
        "To wrap up, here's where we converged—and the open question worth watching.",
      ],
      culturalFocusFa:
        "احترام به تنوع زبانی و لهجه‌ها، پرهیز از فرض یکسان بودن نظر همهٔ مهاجران، و مهارت جمع‌بندی مدنی و همدلانه",
      promptFa:
        "طی ۱۵ دقیقه، دو دیدگاه واقعی درون جامعهٔ آمریکا (از جمله تنوع نظر میان خود خانواده‌های مهاجر) را منصفانه نمایندگی کنید، داده‌ها و تجربه‌های انسانی را ترکیب کنید، با پرسش‌های عمیق نقاط اشتراک را کشف کنید و با یک جمع‌بندی دقیق و آینده‌نگر بحث را ببندید.",
    },
  ],
  checklistFa: [
    "بازگویی منصفانهٔ دیدگاه مخالف (steelmanning) پیش از نقد آن، به‌گونه‌ای که طرف مقابل بگوید «بله، دقیقاً منظورم همین است».",
    "طرح حداقل سه پرسش عمیق و غیرتهاجمی برای کشف ارزش‌ها، فرضیه‌ها یا شواهد پشت موضع مقابل.",
    "تفکیک شفاف واقعیت و منبع دست‌اول از زبان احساسی و چارچوب‌بندی رسانه‌ای (framing).",
    "پرهیز کامل از تعمیم کلیشه‌ای، حملهٔ شخصیتی و فرض هم‌نظری؛ رعایت احترام به هویت، باور و تنوع زبانی.",
    "استفادهٔ طبیعی از زبان دیپلماتیک، نرم‌کننده‌های دقیق (hedging) و مدیریت تنش هنگام بالا گرفتن اختلاف.",
    "ترکیب حداقل یک مثال یا روایت ملموس با استدلال منطقی و داده (story + data).",
    "ارائهٔ جمع‌بندی متوازن در ۲ تا ۳ دقیقهٔ پایانی: بیان نقاط اشتراک، نام‌گذاری دقیق اختلاف باقی‌مانده و پیشنهاد مسیر عملی یا پرسش باز.",
  ],
};

