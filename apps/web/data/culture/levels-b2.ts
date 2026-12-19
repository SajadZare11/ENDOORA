import type { CultureCapstoneProject, CultureLesson } from "./types";

export const B2_CULTURE_LESSONS: CultureLesson[] = [
  {
    id: "b2-01",
    level: "B2",
    lessonNumber: 1,
    globalNumber: 43,
    subGroupFa: "محیط کار و مسیر شغلی",
    titleFa: "مصاحبهٔ شغلی",
    titleEn: "Job Interviews in the U.S.",
    culturalThemes: ["work-culture", "politeness", "etiquette"],
    situation: {
      settingFa:
        "مصاحبهٔ دوم آنلاین (Zoom) برای موقعیت Product Operations Specialist در یک شرکت فناوری در سیاتل",
      relationshipFa:
        "متقاضی کار و مدیر استخدام (Hiring Manager) — رسمی اما صمیمی و متمرکز بر نتیجه",
      goalFa:
        "معرفی حرفه‌ای، پاسخ دادن به سؤال رفتاری با روش STAR، توضیح شفاف دربارهٔ فاصلهٔ شغلی و پرسیدن سؤال هوشمندانه از مصاحبه‌گر",
      summaryFa:
        "در مصاحبه‌های شغلی آمریکا انتظار می‌رود دستاوردهایتان را مشخص، عددی و ساختارمند بیان کنید و از شکسته-نفسی بیش‌ازحد پرهیز کنید. مصاحبه‌گران با سؤال‌های رفتاری (Tell me about a time...) می‌سنجند در عمل چگونه مشکل حل کرده‌اید.",
      dialogue: [
        {
          speaker: "Rachel",
          roleFa: "مدیر استخدام",
          textEn:
            "Thanks for hopping on today, Nima. To kick things off, could you walk me through your background and what drew you to this role?",
          translationFa:
            "ممنون که امروز وقت گذاشتید نیما. برای شروع، ممکن است پیشینهٔ کاری‌تان را مرور کنید و بگویید چه چیزی شما را به این موقعیت جذب کرد؟",
          toneNoteFa:
            "عبارت‌های hopping on و kick things off لحن رسمیِ خشک را نرم می‌کنند؛ صمیمی ولی کاملاً حرفه‌ای.",
        },
        {
          speaker: "Nima",
          roleFa: "متقاضی",
          textEn:
            "Sure thing. Over the past four years, I've focused on streamlining customer onboarding workflows. In my last role, I redesigned our handoff checklist, which cut average setup time by about 25 percent. That's what excited me about your team's expansion plans.",
          translationFa:
            "حتماً. در چهار سال گذشته روی بهینه‌سازی فرایند ورود مشتریان تمرکز داشته‌ام. در نقش قبلی‌ام چک‌لیست تحویل کار را بازطراحی کردم که میانگین زمان راه‌اندازی را حدود ۲۵ درصد کاهش داد. دقیقاً همین برنامه‌های توسعهٔ تیم شما برایم هیجان‌انگیز بود.",
          toneNoteFa:
            "پاسخ کوتاه، نتیجه‌محور و همراه با عدد مشخص (25 percent)؛ بدون تعریف و تمجید اغراق‌آمیز اما با اعتمادبه‌نفس.",
        },
        {
          speaker: "Rachel",
          roleFa: "مدیر استخدام",
          textEn:
            "That's a strong impact. I also noticed a six-month gap on your résumé last year—mind sharing what you were up to during that time?",
          translationFa:
            "اثرگذاری خیلی خوبی بوده. همچنین متوجه یک فاصلهٔ شش‌ماهه در رزومه‌تان در سال گذشته شدم—اشکالی ندارد بگویید در آن مدت مشغول چه کاری بودید؟",
          toneNoteFa:
            "سؤال مستقیم اما غیرتهاجمی است؛ عبارت mind sharing لحن محترمانه ایجاد می‌کند.",
        },
        {
          speaker: "Nima",
          roleFa:
            "متقاضی",
          textEn:
            "Not at all. I relocated to the U.S. to be closer to family and used that transition window to earn my project management certification and do freelance process audits for two small businesses.",
          translationFa:
            "اصلاً اشکالی ندارد. برای نزدیک‌تر بودن به خانواده به آمریکا نقل مکان کردم و از این بازهٔ انتقالی برای گرفتن گواهینامهٔ مدیریت پروژه و انجام بررسی فرایند برای دو کسب‌وکار کوچک به‌صورت فریلنس استفاده کردم.",
          toneNoteFa:
            "توضیح کوتاه، آرام، بدون حالت دفاعی یا عذرخواهی اضافه و متصل به رشد حرفه‌ای.",
        },
        {
          speaker: "Rachel",
          roleFa: "مدیر استخدام",
          textEn:
            "Makes total sense. Before we wrap up, what questions do you have for me about the team or the role?",
          translationFa:
            "کاملاً منطقی است. قبل از اینکه جمع‌بندی کنیم، چه سؤال‌هایی دربارهٔ تیم یا این جایگاه از من دارید؟",
          toneNoteFa:
            "پرسش پایانی بخش مهمی از ارزیابی است؛ گفتن «نه سؤالی ندارم» معمولاً نشانهٔ بی‌انگیزگی تلقی می‌شود.",
        },
      ],
      observationQuestionFa:
        "نیما هنگام توضیح دادن دربارهٔ فاصلهٔ شغلی شش‌ماهه چه لحنی داشت و چطور آن را به ارزش حرفه‌ای پیوند زد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "To give you a quick snapshot of my background...",
        meaningFa: "برای اینکه یک تصویر سریع از پیشینهٔ کاری‌ام بدهم...",
        toneFa: "حرفه‌ای، ساختارمند و مطمئن",
        impliedMeaningFa:
          "نشان می‌دهد سخنران برای وقت مصاحبه‌گر ارزش قائل است و پاسخ خود را خلاصه و هدفمند آماده کرده است.",
        exampleEn:
          "To give you a quick snapshot of my background, I've spent five years in B2B analytics before moving into operations.",
      },
      {
        phraseEn: "The challenge was..., so I stepped in to...",
        meaningFa: "چالش این بود که...، بنابراین من وارد عمل شدم تا...",
        toneFa: "عمل‌گرا و نتیجه‌محور (مناسب ساختار STAR)",
        impliedMeaningFa:
          "مسئولیت‌پذیری فردی و ابتکار عمل را برجسته می‌کند، بدون اینکه سهم بقیهٔ تیم را نادیده بگیرد.",
        exampleEn:
          "The challenge was a 30% drop in renewals, so I stepped in to interview churned accounts and rebuild our follow-up cadence.",
      },
      {
        phraseEn: "One area I've been actively working on is...",
        meaningFa: "یکی از حوزه‌هایی که به‌طور فعال روی آن کار می‌کنم...",
        toneFa: "صادقانه و رشدگرا (مناسب سؤال نقاط ضعف)",
        impliedMeaningFa:
          "به‌جای ضعف‌های کلیشه‌ای مثل «بیش‌ازحد کمال‌گرا هستم»، خودآگاهی واقعی و اقدام عملی برای بهبود را نشان می‌دهد.",
        exampleEn:
          "One area I've been actively working on is delegating earlier instead of trying to polish every detail myself.",
      },
      {
        phraseEn: "What would success look like in the first 90 days?",
        meaningFa: "موفقیت در ۹۰ روز اول در این جایگاه چگونه تعریف می‌شود؟",
        toneFa: "کنجکاو، استراتژیک و حرفه‌ای",
        impliedMeaningFa:
          "نشان می‌دهد شما از همین حالا مثل یک عضو مؤثر تیم فکر می‌کنید و به دنبال انتظارات روشن هستید.",
        exampleEn:
          "If I join the team, what would success look like in the first 90 days?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در فرهنگ مصاحبهٔ آمریکایی، بیان شفاف دستاوردهای فردی (Self-advocacy) یک مهارت ضروری است و نه خودستایی. مصاحبه‌گر انتظار دارد داستان‌های کوتاه و مستند با الگوی STAR (موقعیت، وظیفه، اقدام، نتیجه) بشنود و در پایان، شما هم با پرسیدن سؤال‌های دقیق نشان دهید که این مصاحبه یک گفت‌وگوی دوطرفه است.",
      expectationsFa:
        "سؤال‌های شخصی دربارهٔ سن، وضعیت تأهل، فرزند، مذهب یا ملیت در مصاحبه‌های قانونی آمریکا مطرح نمی‌شوند و شما نیز نیازی به گفتن آن‌ها ندارید. هنگام شرح کارهای تیمی، بین سهم تیم (we) و اقدام مشخص خودتان (I) تمایز روشن بگذارید.",
      nonverbalFa:
        "تماس چشمی پایدار (در مصاحبهٔ ویدیویی نگاه به لنز دوربین)، دست دادن محکم و کوتاه در مصاحبهٔ حضوری، لبخند طبیعی در شروع و پایان، و وضعیت بدنی باز نشانهٔ اعتمادبه‌نفس و آمادگی است.",
      persianContrastFa:
        "در فرهنگ ایرانی، شکسته‌نفسی و نسبت دادن موفقیت به لطف دیگران یا شانس نشانهٔ ادب است؛ اما در مصاحبهٔ آمریکایی اگر بگویید «کار خاصی نکردم، همه با هم انجام دادیم»، ممکن است این‌طور برداشت شود که نقش کلیدی نداشته‌اید. بیان واقع‌بینانهٔ دستاوردها با عدد و سند، ادب حرفه‌ای محسوب می‌شود.",
      exceptionsFa:
        "فضای استارتاپ‌های ساحل غربی ممکن است بسیار غیررسمی‌تر باشد (حتی با لباس کژوال و شوخی کوتاه)، در حالی که شرکت‌های مالی، حقوقی یا دولتی در شرق آمریکا ساختار رسمی‌تر و سنتی‌تری دارند. همیشه قبل از مصاحبه فرهنگ شرکت را بررسی کنید.",
      quiz: [
        {
          id: "b2-01-q1",
          promptEn:
            "Interviewer: 'What would you say is your biggest weakness?'",
          promptFa:
            "مصاحبه‌گر می‌پرسد: «بزرگ‌ترین نقطهٔ ضعف خودتان را چه می‌دانید؟» بهترین پاسخ کاربردشناختی کدام است؟",
          options: [
            {
              textEn:
                "Honestly, I don't really have major weaknesses—I just work too hard sometimes.",
              isBest: false,
              feedbackFa:
                "این پاسخ در مصاحبه‌های آمریکایی کلیشه‌ای و غیرصادقانه به نظر می‌رسد و نشانهٔ کمبود خودآگاهی است.",
            },
            {
              textEn:
                "I used to spend too much time perfecting slides before sharing drafts. Lately, I've started setting a 30-minute timer and getting early feedback from my lead.",
              isBest: true,
              feedbackFa:
                "عالی! یک ضعف واقعی اما قابل مدیریت را بیان کردید و بلافاصله راهکار عملی و پیشرفتتان را نشان دادید.",
            },
            {
              textEn:
                "I'm pretty bad at meeting deadlines when projects get stressful.",
              isBest: false,
              feedbackFa:
                "اگرچه صادقانه است، اما ضعف مرتبط با یک مهارت حیاتی شغل را بدون هیچ برنامهٔ اصلاحی بیان می‌کند و زنگ خطر ایجاد می‌کند.",
            },
          ],
        },
        {
          id: "b2-01-q2",
          promptEn:
            "Interviewer: 'We have about five minutes left. Do you have any questions for me?'",
          promptFa:
            "پنج دقیقه تا پایان مصاحبه مانده و مصاحبه‌گر می‌پرسد آیا سؤالی دارید. کدام پاسخ بهترین اثر را دارد؟",
          options: [
            {
              textEn:
                "No, I think you covered everything really well. I'm all set!",
              isBest: false,
              feedbackFa:
                "نداشتن هیچ سؤالی معمولاً این پیام ضمنی را می‌دهد که تحقیق نکرده‌اید یا اشتیاق جدی به این نقش ندارید.",
            },
            {
              textEn:
                "How many vacation days do I get right away, and can I leave early on Fridays?",
              isBest: false,
              feedbackFa:
                "پرسیدن جزئیات مرخصی و ساعات خروج در مصاحبهٔ اول قبل از دریافت پیشنهاد، زودهنگام و از نظر لحن نامتوازن است.",
            },
            {
              textEn:
                "Yes—how does the team currently prioritize competing requests, and what's the biggest bottleneck you're hoping this hire will help solve?",
              isBest: true,
              feedbackFa:
                "دقیق و حرفه‌ای! نشان می‌دهد به چالش‌های واقعی تیم فکر می‌کنید و دنبال شناخت عمیق‌تر کار هستید.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "تکیه روی فعل‌های کنشی (Action Verbs) و عددها در پاسخ‌های STAR، همراه با پیوند طبیعی در عبارت‌های محاوره‌ای مصاحبه",
      reductions: [
        {
          writtenEn: "walk me through",
          spokenLikeEn: "WAK-mee throo",
          tipFa:
            "در عبارت walk me through، حرف l در walk تلفظ نمی‌شود و کلمات پیوسته و روان ادا می‌شوند.",
        },
        {
          writtenEn: "what drew you to",
          spokenLikeEn: "wuh-DROO-yuh-duh",
          tipFa:
            "حرف t پایانی what در گفتار طبیعی حذف یا نرم می‌شود و to به شکل کوتاه duh/tuh شنیده می‌شود.",
        },
        {
          writtenEn: "used to",
          spokenLikeEn: "YOOS-tuh",
          tipFa:
            "هنگام توضیح عادت یا ضعف گذشته، used to به‌صورت پیوسته YOOS-tuh تلفظ می‌شود نه yoozd too.",
        },
      ],
      drillSentences: [
        "To give you a quick snapshot, I led a cross-functional launch that boosted retention by 18 percent.",
        "The challenge was tight turnaround times, so I stepped in to automate our weekly reporting.",
        "What would success look like in the first 90 days for whoever steps into this role?",
      ],
    },
    roleplay: {
      instructionFa:
        "مصاحبه را در دو بافت متفاوت اجرا کنید: یک بار با مدیر مستقیم (تمرکز بر نمونهٔ عملی STAR) و یک بار با مسئول جذب (Recruiter) با تمرکز بر فاصلهٔ شغلی و تناسب فرهنگی.",
      roles: [
        {
          id: "b2-01-r1",
          labelFa: "مصاحبه با مدیر تیم (Hiring Manager)",
          toneFa: "حرفه‌ای، دقیق و نتیجه‌محور",
          scenarioPromptFa:
            "مدیر تیم می‌خواهد دربارهٔ یک چالش واقعی که در کار قبلی حل کرده‌اید و نحوهٔ همکاری شما در فشار زمانی بداند.",
          turns: [
            {
              partnerEn:
                "Tell me about a time you had to deal with a sudden change in project scope.",
              hintFa:
                "با ساختار STAR شروع کنید: موقعیت و چالش را کوتاه و شفاف بگویید.",
              sampleReplyEn:
                "Sure. Last year, a key client moved our launch date up by two weeks right after we finalized specs. My role was to coordinate engineering and QA without sacrificing quality.",
            },
            {
              partnerEn:
                "How did you decide what to cut or reprioritize under that timeline?",
              hintFa:
                "اقدام مشخص خودتان (I) و دلیل منطقی تصمیم را توضیح دهید.",
              sampleReplyEn:
                "I met with stakeholders the same afternoon, separated must-have features from nice-to-haves, and proposed a phased rollout so the core workflow launched on time.",
            },
            {
              partnerEn:
                "And how did it turn out in the end? Any lessons learned?",
              hintFa:
                "نتیجهٔ ملموس (R) و یک درس حرفه‌ای کوتاه اضافه کنید.",
              sampleReplyEn:
                "We hit the new deadline with zero critical bugs, and the remaining features shipped ten days later. It taught me to surface trade-offs early rather than waiting until the schedule slips.",
            },
          ],
        },
        {
          id: "b2-01-r2",
          labelFa: "گفت‌وگوی اولیه با Recruiter",
          toneFa: "گرم، روشن و خلاصه",
          scenarioPromptFa:
            "مسئول جذب (Recruiter) در تماس ۳۰ دقیقه‌ای می‌خواهد دلیل تغییر شغل، فاصلهٔ رزومه و انتظارات شما را بشنود.",
          turns: [
            {
              partnerEn:
                "What's motivating you to explore new opportunities right now?",
              hintFa:
                "به‌جای گلایه از شرکت قبلی، روی رشد و جذابیت نقش جدید تمرکز کنید.",
              sampleReplyEn:
                "I've learned a ton in my current role, and now I'm looking to step into a larger team where I can own end-to-end process strategy rather than just day-to-day execution.",
            },
            {
              partnerEn:
                "I saw a brief four-month break in 2024—anything you'd like to share about that?",
              hintFa:
                "کوتاه، شفاف و بدون حالت تدافعی پاسخ دهید.",
              sampleReplyEn:
                "Yes, I took four months to handle a family move and complete an advanced SQL course, so I came back sharper and ready for a full-time commitment.",
            },
            {
              partnerEn:
                "Great, thanks for sharing. Any quick questions on the interview process before I send the next invite?",
              hintFa:
                "یک سؤال حرفه‌ای دربارهٔ مراحل بعدی یا معیار ارزیابی بپرسید.",
              sampleReplyEn:
                "Yes—who will I be meeting in the next round, and is there a case study or practical exercise I should prepare for?",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک فایل صوتی یا ویدیویی ۲ تا ۳ دقیقه‌ای ضبط کنید و بدون نگاه به متن به سه سؤال پاسخ دهید: معرفی ۹۰ ثانیه‌ای خودتان (Tell me about yourself)، یک داستان STAR دربارهٔ حل مشکل، و دو سؤال حرفه‌ای که در پایان از مصاحبه‌گر می‌پرسید.",
      targetMinutes: 10,
      checklistFa: [
        "حداقل یک نتیجهٔ عددی یا ملموس در داستان STAR بیان شد.",
        "تمایز بین کار تیمی (we) و اقدام شخصی (I) روشن بود.",
        "پاسخ دربارهٔ نقطهٔ ضعف یا فاصلهٔ شغلی بدون حالت عذرخواهی اضافه و دفاعی بیان شد.",
        "سؤال‌های پایانی نشان‌دهندهٔ پژوهش و تفکر استراتژیک دربارهٔ تیم بودند.",
      ],
    },
    notebookTemplate: {
      situation: "مصاحبهٔ شغلی آنلاین یا حضوری با مدیر استخدام در آمریکا",
      relationship: "متقاضی و مصاحبه‌گر — رسمی اما صمیمی و برابر از نظر احترام",
      goal: "نشان دادن توانمندی مستند با STAR، توضیح حرفه‌ای سوابق و ارزیابی دوطرفهٔ شغل",
      naturalPhrase:
        "To give you a quick snapshot... / What would success look like in the first 90 days?",
      tone: "مطمئن، نتیجه‌محور، صادقانه و بدون شکسته‌نفسی افراطی",
      nonverbal: "تماس چشمی مستقیم با لنز یا فرد، لبخند طبیعی، ژست باز و دست دادن محکم",
      impliedMeaning:
        "پرسیدن سؤال پایانی از سوی مصاحبه‌گر آزمونی برای سنجش انگیزه و هوشمندی شماست، نه صرفاً تعارف.",
      culturalDifference:
        "در آمریکا بیان صریح دستاوردهای فردی نشانهٔ حرفه‌ای‌گری است، نه خودستایی؛ اما گلایه از کارفرمای قبلی بسیار منفی تلقی می‌شود.",
      exceptionsAndDiversity:
        "سطح رسمیت بین استارتاپ‌های تک در کالیفرنیا و شرکت‌های مالی یا حقوقی در نیویورک تفاوت چشمگیری دارد.",
    },
  },
  {
    id: "b2-02",
    level: "B2",
    lessonNumber: 2,
    globalNumber: 44,
    subGroupFa: "محیط کار و مسیر شغلی",
    titleFa: "Networking و معرفی حرفه‌ای",
    titleEn: "Professional Networking & Elevator Pitch",
    culturalThemes: ["work-culture", "etiquette", "social-relations"],
    situation: {
      settingFa:
        "یک رویداد شبکه‌سازی صنعتی (Industry Mixer) پس از کنفرانس در شیکاگو",
      relationshipFa:
        "دو متخصص از شرکت‌های متفاوت که نخستین بار یکدیگر را می‌بینند — نیمه‌رسمی و کنجکاو",
      goalFa:
        "ارائهٔ یک Elevator Pitch سی‌ثانیه‌ای، ایجاد گفت‌وگوی دوطرفه، تبادل اطلاعات تماس (LinkedIn) و ارسال پیام پیگیری مؤثر",
      summaryFa:
        "در آمریکا Networking به‌معنای درخواست مستقیم شغل از غریبه‌ها نیست؛ بلکه ساختن ارتباط انسانی و حرفه‌ای بر پایهٔ کنجکاوی واقعی، معرفی کوتاه و پیگیری هوشمندانه در ۲۴ تا ۴۸ ساعت بعد است.",
      dialogue: [
        {
          speaker: "Sara",
          roleFa: "شرکت‌کنندهٔ کنفرانس",
          textEn:
            "Hi there! Mind if I join you? That panel on AI in healthcare was way more practical than I expected.",
          translationFa:
            "سلام! اشکالی ندارد به شما ملحق شوم؟ آن پنل دربارهٔ هوش مصنوعی در درمان خیلی کاربردی‌تر از انتظارم بود.",
          toneNoteFa:
            "شروع گفت‌وگو با یک تجربهٔ مشترک (پنل کنفرانس) طبیعی‌ترین راه ورود به جمع در رویدادهای آمریکایی است.",
        },
        {
          speaker: "Marcus",
          roleFa: "مدیر محصول در یک شرکت سلامت دیجیتال",
          textEn:
            "Not at all, please! I'm Marcus, by the way. Yeah, the case study on triage tools really stood out. What brings you to the conference?",
          translationFa:
            "اصلاً، بفرمایید! راستی من مارکوس هستم. آره، آن مطالعهٔ موردی دربارهٔ ابزارهای تریاژ خیلی چشمگیر بود. چه چیزی شما را به این کنفرانس آورده؟",
          toneNoteFa:
            "سؤال What brings you to...? محترمانه‌تر و بازتر از «شغلت چیست؟» است.",
        },
        {
          speaker: "Sara",
          roleFa: "شرکت‌کنندهٔ کنفرانس",
          textEn:
            "Nice to meet you, Marcus—I'm Sara. I'm a UX researcher helping clinics simplify patient portals, especially for older adults. I'm here to see how product teams are balancing automation with accessibility.",
          translationFa:
            "خوشبختم مارکوس—من سارا هستم. پژوهشگر تجربهٔ کاربری هستم و به کلینیک‌ها کمک می‌کنم پورتال‌های بیمار را ساده‌تر کنند، به‌ویژه برای سالمندان. اینجا آمده‌ام ببینم تیم‌های محصول چطور بین اتوماسیون و دسترس‌پذیری تعادل برقرار می‌کنند.",
          toneNoteFa:
            "نمونهٔ عالی Elevator Pitch: نقش + مسئله‌ای که حل می‌کند + دلیل حضور، در کمتر از ۲۰ ثانیه.",
        },
        {
          speaker: "Marcus",
          roleFa: "مدیر محصول",
          textEn:
            "Oh, that's actually a huge pain point for our team right now. Are you on LinkedIn? I'd love to stay in touch and maybe grab a virtual coffee next week.",
          translationFa:
            "اوه، این دقیقاً همین الان یک چالش بزرگ برای تیم ماست. در لینکدین هستید؟ خیلی دوست دارم در ارتباط بمانیم و شاید هفتهٔ آینده یک گفت‌وگوی آنلاین کوتاه داشته باشیم.",
          toneNoteFa:
            "عبارت grab a virtual coffee دعوتی حرفه‌ای و کم‌فشار برای یک گفت‌وگوی ۱۵–۲۰ دقیقه‌ای است.",
        },
        {
          speaker: "Sara",
          roleFa: "شرکت‌کنندهٔ کنفرانس",
          textEn:
            "Definitely! Let me pull up my QR code. I'll shoot you a quick note tomorrow with that accessibility report I mentioned, too.",
          translationFa:
            "حتماً! اجازه بدهید کد QR لینکدینم را بیاورم. فردا هم یک پیام کوتاه همراه با همان گزارش دسترس‌پذیری که اشاره کردم برایتان می‌فرستم.",
          toneNoteFa:
            "وعدهٔ ارسال یک منبع مفید در پیگیری، رابطه را از یک آشنایی گذرا به یک ارتباط ارزشمند تبدیل می‌کند.",
        },
      ],
      observationQuestionFa:
        "سارا چگونه در کمتر از سه جمله ارزش کاری خودش را معرفی کرد بدون اینکه لحن تبلیغاتی یا درخواست‌محور داشته باشد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "What brings you to today's event?",
        meaningFa: "چه چیزی شما را به رویداد امروز آورده است؟",
        toneFa: "دوستانه، باز و حرفه‌ای",
        impliedMeaningFa:
          "اجازه می‌دهد طرف مقابل خودش انتخاب کند دربارهٔ کارش، پروژه‌اش یا علاقه‌اش حرف بزند؛ کمتر کلیشه‌ای از What do you do?.",
        exampleEn:
          "Hi, I'm Amir. What brings you to today's event—are you speaking or mostly here for the workshops?",
      },
      {
        phraseEn: "I help [audience] solve [problem] by...",
        meaningFa: "من به [مخاطب] کمک می‌کنم [مسئله] را از طریق... حل کنند.",
        toneFa: "شفاف، ارزش‌محور و به‌یادماندنی",
        impliedMeaningFa:
          "به‌جای گفتن صرفِ عنوان شغلی، اثر واقعی کارتان را در ذهن شنونده ثبت می‌کند.",
        exampleEn:
          "I help mid-sized e-commerce brands cut shipping delays by redesigning their inventory forecasting.",
      },
      {
        phraseEn: "I'd love to stay in touch—are you on LinkedIn?",
        meaningFa: "خیلی دوست دارم در ارتباط بمانیم—در لینکدین هستید؟",
        toneFa: "مؤدبانه و کم‌فشار",
        impliedMeaningFa:
          "درخواست ارتباط حرفه‌ای بدون ورود به حریم خصوصی (شماره تلفن شخصی یا شبکه‌های اجتماعی شخصی).",
        exampleEn:
          "This has been a great chat. I'd love to stay in touch—are you on LinkedIn?",
      },
      {
        phraseEn: "I don't want to monopolize your time—it was great meeting you.",
        meaningFa: "نمی‌خواهم تمام وقتتان را بگیرم—از آشنایی با شما خیلی خوشحال شدم.",
        toneFa: "باادب، آگاه به آداب رویداد و حرفه‌ای",
        impliedMeaningFa:
          "راهی بسیار شیک و بی‌تنش برای پایان دادن به یک گفت‌وگو در رویداد شبکه‌سازی و حرکت به سمت افراد دیگر.",
        exampleEn:
          "I don't want to monopolize your time, so I'll let you mingle—it was really great meeting you!",
      },
    ],
    culturalContext: {
      coreNormFa:
        "شبکه‌سازی در آمریکا بر پایهٔ «ارزش متقابل و کنجکاوی صادقانه» است، نه تقاضای یک‌طرفهٔ پارتی‌بازی. در رویدادها گفت‌وگوها معمولاً کوتاه (۵ تا ۱۰ دقیقه) هستند و افراد به‌طور طبیعی می‌چرخند (mingle) تا با چند نفر آشنا شوند.",
      expectationsFa:
        "اگر قرار شد در ارتباط بمانید، ظرف ۲۴ تا ۴۸ ساعت یک پیام کوتاه در لینکدین یا ایمیل بفرستید و به جزئیات مشخصی از گفت‌وگویتان اشاره کنید تا طرف مقابل فوراً شما را به خاطر بیاورد.",
      nonverbalFa:
        "در رویدادها اگر دو نفر روبه‌روی هم با بدن بسته ایستاده‌اند، ممکن است وسط بحث خصوصی باشند؛ گروه‌هایی که حالت نیم‌دایرهٔ باز (open posture) دارند آمادهٔ پیوستن فرد جدید هستند. نوشیدنی را در دست چپ نگه دارید تا دست راست برای دست دادن خشک و آماده باشد.",
      persianContrastFa:
        "در فرهنگ ایرانی، معرفی کردن خود به یک غریبه و تعریف کردن از مهارت‌ها ممکن است سنگین یا غیرمعمول به نظر برسد، و گاهی افراد یا بیش‌ازحد سکوت می‌کنند یا خیلی سریع سراغ درخواست کمک می‌روند. در آمریکا، یک معرفی ۳۰ ثانیه‌ای روشن و سپس پرسیدن سؤال دربارهٔ طرف مقابل کاملاً عادی و خوشایند است.",
      exceptionsFa:
        "در برخی حوزه‌های سنتی مثل حقوق، املاک یا کنفرانس‌های کلاسیک هنوز کارت ویزیت (business card) ردوبدل می‌شود، در حالی که در فناوری و رسانه کد QR لینکدین استاندارد غالب است. در شهرهای کوچک‌تر ممکن است گفت‌وگوها طولانی‌تر و شخصی‌تر باشند.",
      quiz: [
        {
          id: "b2-02-q1",
          promptEn:
            "You just met a senior engineer at a tech meetup and chatted for two minutes. What is the best next move?",
          promptFa:
            "تازه دو دقیقه است با یک مهندس ارشد در یک میت‌آپ فناوری آشنا شده‌اید. بهترین حرکت بعدی چیست؟",
          options: [
            {
              textEn:
                "Can I hand you my résumé right now and ask you to refer me to your manager?",
              isBest: false,
              feedbackFa:
                "درخواست ارجاع (referral) ظرف دو دقیقه از یک غریبه، حس معامله‌گری ایجاد می‌کند و طرف مقابل را معذب می‌کند.",
            },
            {
              textEn:
                "That migration project sounds fascinating—what was the trickiest part of rolling it out?",
              isBest: true,
              feedbackFa:
                "عالی! نشان دادن کنجکاوی واقعی دربارهٔ کار طرف مقابل، ارتباط طبیعی می‌سازد و درِ گفت‌وگوهای بعدی را باز می‌کند.",
            },
            {
              textEn:
                "Okay, nice talking to you. Give me your personal cell number so I can call you tonight.",
              isBest: false,
              feedbackFa:
                "درخواست شماره تلفن شخصی و تماس شبانه از یک آشنای تازه در محیط حرفه‌ای، نقض مرز شخصی است.",
            },
          ],
        },
        {
          id: "b2-02-q2",
          promptEn:
            "It's the morning after a networking event. Which LinkedIn follow-up note works best?",
          promptFa:
            "فردای یک رویداد شبکه‌سازی است. کدام پیام پیگیری در لینکدین بیشترین اثر مثبت را دارد؟",
          options: [
            {
              textEn: "Hi Marcus, please accept my connection request.",
              isBest: false,
              feedbackFa:
                "خیلی عمومی است؛ در رویدادهای شلوغ ممکن است اصلاً یادش نیاید شما چه کسی بودید.",
            },
            {
              textEn:
                "Hi Marcus, it was great chatting about patient portal accessibility after yesterday's AI panel. Here's the report I mentioned—would love to stay connected!",
              isBest: true,
              feedbackFa:
                "کوتاه، دقیق، با اشاره به موضوع مشترک و همراه با ارزش افزوده؛ دقیقاً همان استانداردی که در آمریکا جواب می‌دهد.",
            },
            {
              textEn:
                "Hello Sir, I am looking for a job urgently. Please let me know if your company is hiring.",
              isBest: false,
              feedbackFa:
                "هم عنوان Hello Sir بیش‌ازحد خشک و غیرطبیعی است و هم درخواست فوری شغل بدون ساختن اعتماد، پاسخ کم‌احتمالی دارد.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "ریتم پرانرژی اما آرام در معرفی سی‌ثانیه‌ای، مکث کوتاه پس از نام خود، و پیوند طبیعی در عبارت‌های دعوت",
      reductions: [
        {
          writtenEn: "Mind if I join you?",
          spokenLikeEn: "MYN-dih-fai JOYN-yuh?",
          tipFa:
            "کلمات mind if I به هم وصل می‌شوند و صدای d به ابتدای if می‌چسبد.",
        },
        {
          writtenEn: "I'd love to stay in touch",
          spokenLikeEn: "ayd LUV-duh STAY-in tuch",
          tipFa:
            "عبارت love to در گفتار سریع اغلب LUV-duh یا LUV-tuh تلفظ می‌شود و تکیه روی love و stay است.",
        },
        {
          writtenEn: "Let me pull up",
          spokenLikeEn: "LEH-mee PUL-up",
          tipFa:
            "ترکیب let me در گفتار روزمره و نیمه‌رسمی آمریکایی معمولاً به LEH-mee نرم می‌شود.",
        },
      ],
      drillSentences: [
        "Hi there, mind if I join you? I really enjoyed the Q&A after that session.",
        "I help small SaaS teams simplify onboarding so new users see value faster.",
        "I don't want to monopolize your time, so let's connect on LinkedIn and catch up next week.",
      ],
    },
    roleplay: {
      instructionFa:
        "یک بار در نقش شرکت‌کننده در یک کنفرانس حضوری شبکه‌سازی کنید و بار دوم در یک گفت‌وگوی کوتاه آنلاین (Informational Interview / Virtual Coffee) شرکت نمایید.",
      roles: [
        {
          id: "b2-02-r1",
          labelFa: "آشنایی در کنفرانس حضوری",
          toneFa: "گرم، پرانرژی و مختصر",
          scenarioPromptFa:
            "کنار میز قهوه در یک رویداد تخصصی با مدیر یک بخش مرتبط هم‌صحبت می‌شوید.",
          turns: [
            {
              partnerEn:
                "Hey! Long line for coffee, huh? I'm Elena—how are you liking the summit so far?",
              hintFa:
                "با گرمی پاسخ دهید، اسمتان را بگویید و به یک نکتهٔ مشخص از رویداد اشاره کنید.",
              sampleReplyEn:
                "Tell me about it! I'm Reza. I'm really enjoying it so far—the morning keynote on customer retention gave me a few ideas to take back to my team.",
            },
            {
              partnerEn:
                "Oh nice, I caught the second half of that one. What kind of work do you do?",
              hintFa:
                "معرفی کوتاه ۲۰ ثانیه‌ای (Elevator Pitch) بدهید و سپس توپ را به زمین او بیندازید.",
              sampleReplyEn:
                "I'm a data analyst focused on subscription products—basically I help teams figure out why customers stick around or churn. How about you, Elena?",
            },
            {
              partnerEn:
                "I lead customer success at a logistics startup. Sounds like we're tackling similar puzzles!",
              hintFa:
                "پیشنهاد ارتباط در لینکدین بدهید و محترمانه مکالمه را جمع‌بندی کنید.",
              sampleReplyEn:
                "Definitely sounds like it! I'd love to stay in touch—are you on LinkedIn? I don't want to hold you up before the next session.",
            },
          ],
        },
        {
          id: "b2-02-r2",
          labelFa: "گفت‌وگوی آنلاین ۱۵ دقیقه‌ای (Virtual Coffee)",
          toneFa: "حرفه‌ای، کنجکاو و وقت‌شناس",
          scenarioPromptFa:
            "هفتهٔ بعد با همان فرد یک تماس ۱۵ دقیقه‌ای برای آشنایی بیشتر با حوزهٔ کاری او دارید.",
          turns: [
            {
              partnerEn:
                "Thanks for setting this up! I've got about 15 minutes before my next standup—how can I be most helpful?",
              hintFa:
                "بابت وقتش تشکر کنید و یک هدف روشن و کوتاه برای این ۱۵ دقیقه بگویید.",
              sampleReplyEn:
                "Thanks so much for making time, Elena—I'll definitely keep an eye on the clock. I'm exploring a move into logistics analytics and would love to hear how your team uses data day to day.",
            },
            {
              partnerEn:
                "Sure! Right now our biggest gap is turning raw delivery logs into dashboards account managers actually read.",
              hintFa:
                "تجربهٔ مرتبط خود را کوتاه وصل کنید و یک سؤال هوشمندانه بپرسید.",
              sampleReplyEn:
                "That resonates a lot—I've seen great dashboards go unused when they're too dense. What's one skill or tool you wish analysts on your team leaned on more?",
            },
            {
              partnerEn:
                "Honestly, storytelling—being able to summarize three takeaways in two minutes. Happy to introduce you to our analytics lead if you'd like.",
              hintFa:
                "با قدردانی واقعی بپذیرید و کار را برای معرفی کردن آسان کنید.",
              sampleReplyEn:
                "That's super helpful advice, and I'd genuinely appreciate that intro! I can send you a two-line blurb afterward so it's easy to forward.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک Elevator Pitch سی‌ثانیه‌ای برای خودتان بنویسید و بدون نگاه به متن ضبط کنید؛ سپس یک پیام پیگیری ۳ جمله‌ای لینکدین بعد از یک رویداد فرضی تنظیم کنید و با صدای بلند بخوانید.",
      targetMinutes: 10,
      checklistFa: [
        "معرفی کمتر از ۳۵ ثانیه بود و فقط به تکرار عنوان شغلی محدود نشد.",
        "حداقل یک عبارت طبیعی برای باز کردن و یک عبارت مؤدبانه برای بستن مکالمه استفاده شد.",
        "پیام پیگیری به جزئیات مشخص مکالمه اشاره کرد و لحن تقاضامحور نداشت.",
        "تکیه روی کلمات کلیدی و مکث کوتاه پس از نام رعایت شد.",
      ],
    },
    notebookTemplate: {
      situation: "شبکه‌سازی در رویداد تخصصی و پیگیری پس از آن در لینکدین",
      relationship: "هم‌صنفان یا متخصصانی که نخستین بار آشنا می‌شوند — نیمه‌رسمی",
      goal: "معرفی شفاف ارزش کاری، ایجاد ارتباط انسانی و ادامهٔ رابطه بدون فشار",
      naturalPhrase:
        "What brings you to today's event? / I don't want to monopolize your time.",
      tone: "گرم، کنجکاو، مختصر و غیرتبلیغاتی",
      nonverbal: "ایستادن با زاویهٔ باز، لبخند، دست دادن محکم و توجه کامل هنگام گوش دادن",
      impliedMeaning:
        "پیشنهاد grab a virtual coffee یعنی یک گفت‌وگوی کوتاه ۱۵–۲۰ دقیقه‌ای؛ وقت‌شناسی در آن بسیار مهم است.",
      culturalDifference:
        "در آمریکا معرفی کردن خود و ارزش کارتان به غریبه‌ها عادی است، اما درخواست مستقیم شغل در برخورد اول نامناسب تلقی می‌شود.",
      exceptionsAndDiversity:
        "در صنایع سنتی کارت ویزیت هنوز رایج است، اما در فناوری و رسانه QR لینکدین و پیام کوتاه ایمیلی اولویت دارد.",
    },
  },
  {
    id: "b2-03",
    level: "B2",
    lessonNumber: 3,
    globalNumber: 45,
    subGroupFa: "محیط کار و مسیر شغلی",
    titleFa: "جلسات کاری و مذاکره",
    titleEn: "Business Meetings & Negotiation",
    culturalThemes: ["work-culture", "politeness", "time-planning"],
    situation: {
      settingFa:
        "جلسهٔ برنامه‌ریزی فصلی (Quarterly Planning) بین تیم محصول و تیم مهندسی در دفتر آستین",
      relationshipFa:
        "همکاران هم‌سطح از دو تیم مختلف با اولویت‌های متفاوت — حرفه‌ای و تعاملی",
      goalFa:
        "ارائهٔ پیشنهاد، بیان مخالفت حرفه‌ای بدون پرخاشگری (assertive نه aggressive)، مذاکره برای توافق مشروط و تعیین دقیق مسئولیت‌ها (action items)",
      summaryFa:
        "در جلسات کاری آمریکا انتظار می‌رود نظر خود را شفاف بگویید، اما مخالفتتان متوجه «طرح و داده» باشد نه «شخص». تفاوت میان قاطعیت (assertiveness) و پرخاشگری (aggressiveness) در انتخاب نرم‌کننده‌های لحن و پیشنهاد جایگزین مشخص می‌شود.",
      dialogue: [
        {
          speaker: "Devon",
          roleFa: "مدیر محصول",
          textEn:
            "Ideally, we'd ship both the redesign and the new billing tiers by June 15th so marketing can run one combined campaign.",
          translationFa:
            "در حالت ایده‌آل، می‌خواهیم هم بازطراحی و هم پلن‌های جدید صورتحساب را تا ۱۵ ژوئن منتشر کنیم تا تیم بازاریابی یک کمپین یکپارچه اجرا کند.",
          toneNoteFa:
            "شروع با Ideally نشان می‌دهد این خواستهٔ اولیه است و فضا برای بحث فنی وجود دارد.",
        },
        {
          speaker: "Mina",
          roleFa: "سرپرست مهندسی",
          textEn:
            "I see why combining the launch helps marketing. That said, pushing both into June puts serious strain on QA, and we'd risk shipping bugs in billing.",
          translationFa:
            "متوجه می‌شوم چرا یکی کردن انتشار به بازاریابی کمک می‌کند. با این حال، جا دادن هر دو در ژوئن فشار سنگینی روی تیم تست می‌گذارد و ریسک خطا در بخش پرداخت را بالا می‌برد.",
          toneNoteFa:
            "ساختار Assertive کلاسیک: ابتدا تأیید منطق طرف مقابل (I see why...)، سپس مخالفت مستند با That said.",
        },
        {
          speaker: "Devon",
          roleFa: "مدیر محصول",
          textEn:
            "Fair point—billing bugs are a non-starter. What if we push the visual redesign to July and lock billing for June 15th?",
          translationFa:
            "نکتهٔ درستی است—خطا در صورتحساب اصلاً قابل قبول نیست. چطور است بازطراحی ظاهری را ببریم به ژوئیه و صورتحساب را برای ۱۵ ژوئن قطعی کنیم؟",
          toneNoteFa:
            "عبارت Fair point تنش را فوراً کم می‌کند و What if we...? مذاکره را به سمت راه‌حل می‌برد.",
        },
        {
          speaker: "Mina",
          roleFa: "سرپرست مهندسی",
          textEn:
            "We can commit to billing by June 15th, provided we freeze the pricing specs by this Friday. Otherwise, the timeline will slip.",
          translationFa:
            "می‌توانیم صورتحساب را تا ۱۵ ژوئن تعهد کنیم، به شرطی که مشخصات قیمت‌گذاری تا همین جمعه نهایی و ثابت شود. در غیر این صورت زمان‌بندی عقب می‌افتد.",
          toneNoteFa:
            "توافق مشروط روشن (provided we...)؛ مرز حرفه‌ای بدون لحن تهدیدآمیز.",
        },
        {
          speaker: "Devon",
          roleFa: "مدیر محصول",
          textEn:
            "Deal. So just to recap action items: I'll send the locked pricing doc by Friday at noon, and your team will share the QA schedule on Monday. Sound good?",
          translationFa:
            "قبوله. پس فقط برای مرور کارهای مشخص: من سند نهایی قیمت‌گذاری را تا ظهر جمعه می‌فرستم و تیم شما برنامهٔ تست را دوشنبه به اشتراک می‌گذارد. خوبه؟",
          toneNoteFa:
            "جمع‌بندی روشن با مالکیت دقیق و زمان مشخص (recap action items) ستون فقرات جلسات مؤثر آمریکایی است.",
        },
      ],
      observationQuestionFa:
        "مینا چطور مخالفت جدی فنی خود را بیان کرد که هم قاطع باشد و هم به جای تنش، به توافق مشروط منجر شود؟",
    },
    functionalPhrases: [
      {
        phraseEn: "I see where you're coming from; that said, ...",
        meaningFa: "متوجه دیدگاه شما می‌شوم؛ با این حال...",
        toneFa: "قاطع، محترمانه و حرفه‌ای (Assertive)",
        impliedMeaningFa:
          "احترام به نظر همکار را حفظ می‌کند و هم‌زمان یک مخالفت یا ریسک جدی را شفاف روی میز می‌گذارد.",
        exampleEn:
          "I see where you're coming from; that said, cutting user testing right now could cost us more in support tickets later.",
      },
      {
        phraseEn: "Could we explore a middle ground where...?",
        meaningFa: "می‌توانیم یک راه‌حل میانه را بررسی کنیم که در آن...؟",
        toneFa: "مذاکره‌گر و همکارانه",
        impliedMeaningFa:
          "فضای برد-باخت را به حل مسئلهٔ مشترک تبدیل می‌کند.",
        exampleEn:
          "Could we explore a middle ground where we launch to 10 percent of users first and monitor performance?",
      },
      {
        phraseEn: "We can commit to X, provided that Y.",
        meaningFa: "می‌توانیم X را تعهد کنیم، به شرطی که Y انجام شود.",
        toneFa: "دقیق، شفاف و مسئولانه",
        impliedMeaningFa:
          "از دادن قول غیرواقعی جلوگیری می‌کند و وابستگی‌ها را از ابتدا مستند می‌سازد.",
        exampleEn:
          "We can commit to the Tuesday delivery, provided that final copy is approved by Thursday afternoon.",
      },
      {
        phraseEn: "Just to align on next steps, who owns...?",
        meaningFa: "فقط برای هماهنگی روی قدم‌های بعدی، مسئول ... چه کسی است؟",
        toneFa: "ساختارمند و پیگیر",
        impliedMeaningFa:
          "مانع از آن می‌شود که تصمیم جلسه روی هوا بماند و بدون مسئول مشخص فراموش شود.",
        exampleEn:
          "Just to align on next steps, who owns updating the client deck before tomorrow's sync?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در جلسات کاری آمریکا، مشارکت فعال و بیان دیدگاه متفاوت ارزش است؛ سکوت کامل در جلسه اغلب به معنای موافقت کامل یا نداشتن ایده تفسیر می‌شود. با این حال، قاطعیت (Assertiveness) با پرخاشگری (Aggressiveness) فرق دارد: قاطعیت روی واقعیت، ریسک و جایگزین تمرکز دارد، اما پرخاشگری طرف مقابل را سرزنش یا تحقیر می‌کند.",
      expectationsFa:
        "در پایان هر جلسه انتظار می‌رود «چه کسی، چه کاری را، تا چه زمانی» انجام می‌دهد (Owner + Deliverable + Deadline) صریحاً جمع‌بندی و سپس در ایمیل یا Slack ثبت شود.",
      nonverbalFa:
        "در جلسات شلوغ، بالا بردن خفیف دست، خم شدن جزئی به جلو یا تماس چشمی با اداره‌کنندهٔ جلسه نشان می‌دهد می‌خواهید صحبت کنید. در جلسات ویدیویی استفاده از دکمهٔ Raise Hand یا جملهٔ کوتاه Can I jump in for a second? بسیار رایج است.",
      persianContrastFa:
        "در بسیاری از محیط‌های ایرانی، مخالفت صریح با همکار یا مدیر در جمع ممکن است بی‌احترامی تلقی شود و افراد ترجیح دهند بعد از جلسه بگویند. در آمریکا، اگر ریسکی را در جلسه نبینند و بعداً کار دچار مشکل شود، می‌پرسند «چرا همان موقع در جلسه نگفتی؟» با استفاده از نرم‌کننده‌هایی مثل I see your point, and... مخالفت کاملاً حرفه‌ای است.",
      exceptionsFa:
        "سبک بحث در شرکت‌های نیویورک یا برخی شرکت‌های فناوری ممکن است سریع‌تر و مستقیم‌تر باشد (حتی با قطع کردن کوتاه حرف هم)، در حالی که در غرب میانه (Midwest) یا سازمان‌های غیرانتفاعی لحن نرم‌تر و اجماع‌محورتر است.",
      quiz: [
        {
          id: "b2-03-q1",
          promptEn:
            "A teammate proposes a deadline you know is unrealistic. Which response is assertive rather than aggressive or passive?",
          promptFa:
            "همکارتان ضرب‌الاجلی پیشنهاد می‌دهد که می‌دانید غیرواقعی است. کدام پاسخ قاطع (Assertive) است و نه پرخاشگرانه و نه منفعلانه؟",
          options: [
            {
              textEn:
                "That timeline makes no sense at all—obviously you didn't check our workload.",
              isBest: false,
              feedbackFa:
                "این لحن پرخاشگرانه (Aggressive) و شخصی است و طرف مقابل را فوراً در موضع دفاعی قرار می‌دهد.",
            },
            {
              textEn:
                "Uh, okay, I guess we can try our best and see what happens.",
              isBest: false,
              feedbackFa:
                "منفعلانه (Passive) و مبهم است؛ همکار شما فکر می‌کند قول داده‌اید و وقتی کار نرسد اعتماد آسیب می‌بیند.",
            },
            {
              textEn:
                "I'd love to hit Friday, too. Looking at our current sprint, we'd need until Tuesday to do this reliably—unless we narrow the scope. Which trade-off works better?",
              isBest: true,
              feedbackFa:
                "دقیق و حرفه‌ای! هدف مشترک را تأیید کردید، واقعیت را شفاف گفتید و دو گزینهٔ سازنده روی میز گذاشتید.",
            },
          ],
        },
        {
          id: "b2-03-q2",
          promptEn:
            "A colleague interrupts you twice during a virtual meeting. How do you reclaim the floor professionally?",
          promptFa:
            "در یک جلسهٔ آنلاین همکاری دو بار وسط حرف شما می‌پرد. بهترین راه حرفه‌ای برای پس گرفتن نوبت صحبت چیست؟",
          options: [
            {
              textEn:
                "Hold on—let me finish this thought real quick, and then I'd love to hear your take.",
              isBest: true,
              feedbackFa:
                "قاطع، آرام و محترمانه؛ مرز را حفظ می‌کند بدون اینکه فضا را خصمانه کند.",
            },
            {
              textEn:
                "Can you stop interrupting me? It's super rude.",
              isBest: false,
              feedbackFa:
                "حملهٔ مستقیم به شخصیت طرف مقابل در جمع جلسه تنش را بالا می‌برد.",
            },
            {
              textEn:
                "(Stay silent for the rest of the meeting and complain later in private.)",
              isBest: false,
              feedbackFa:
                "باعث می‌شود نکتهٔ مهم شما در تصمیم نهایی لحاظ نشود و اصطکاک پنهان بماند.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "استفاده از آهنگ خیزان-افتاده (rise-fall) برای نرم کردن مخالفت و تکیهٔ روشن روی شرط‌ها (provided, unless)",
      reductions: [
        {
          writtenEn: "where you're coming from",
          spokenLikeEn: "wer-yer KUM-in frum",
          tipFa:
            "در گفتار طبیعی you're کوتاه شده و به yer تبدیل می‌شود؛ تکیه روی کلمهٔ coming است.",
        },
        {
          writtenEn: "What if we",
          spokenLikeEn: "wuh-DIF-wee",
          tipFa:
            "حرف t در what بین دو واکه به صدای نرم d (flap t) تبدیل می‌شود: wuh-DIF-wee.",
        },
        {
          writtenEn: "just to recap",
          spokenLikeEn: "jus-tuh REE-kap",
          tipFa:
            "حرف t پایانی just در ترکیب با to ادغام می‌شود و تکیه روی بخش اول REE-kap قرار می‌گیرد.",
        },
      ],
      drillSentences: [
        "I see where you're coming from; that said, we need two extra days to test the edge cases.",
        "What if we ship phase one on Monday and save the reporting widgets for next sprint?",
        "Just to recap action items, I'll own the budget sheet and Sam will follow up with legal by Thursday.",
      ],
    },
    roleplay: {
      instructionFa:
        "یک بار در جلسهٔ بین‌تیمی با یک همکار هم‌سطح روی زمان‌بندی مذاکره کنید و بار دوم با یک مشتری خارجی (Client) دربارهٔ تغییر محدودهٔ پروژه (Scope Creep) گفت‌وگو کنید.",
      roles: [
        {
          id: "b2-03-r1",
          labelFa: "مذاکرهٔ داخلی با همکار هم‌سطح",
          toneFa: "همکارانه، قاطع و شفاف",
          scenarioPromptFa:
            "تیم فروش می‌خواهد ویژگی جدیدی را یک هفته زودتر تحویل بگیرد؛ شما باید محدودیت را بگویید و توافق مشروط بسازید.",
          turns: [
            {
              partnerEn:
                "Sales really needs the demo dashboard live by next Wednesday for the big pitch. Can your team squeeze it in?",
              hintFa:
                "اهمیت ارائه را درک کنید اما محدودیت واقعی را با لحن Assertive بیان کنید.",
              sampleReplyEn:
                "I totally get how big that pitch is. That said, building the full interactive dashboard by Wednesday isn't realistic without pulling engineers off a live bug fix.",
            },
            {
              partnerEn:
                "Ugh, that's tough. We can't walk into that room empty-handed.",
              hintFa:
                "یک راه‌حل میانه (middle ground) همراه با شرط مشخص پیشنهاد دهید.",
              sampleReplyEn:
                "Could we explore a middle ground? We can deliver a clickable prototype with sample data by Wednesday, provided sales shares the exact metrics they need by noon tomorrow.",
            },
            {
              partnerEn:
                "A clickable prototype would actually cover 90 percent of what we need. Let's do that.",
              hintFa:
                "توافق را ببندید و مسئولیت‌ها و زمان‌ها (action items) را خلاصه کنید.",
              sampleReplyEn:
                "Awesome. Just to align on next steps: you'll send the metric list by noon tomorrow, and I'll have the prototype link in your inbox by Tuesday at 4 p.m. so you can rehearse.",
            },
          ],
        },
        {
          id: "b2-03-r2",
          labelFa: "مذاکره با مشتری دربارهٔ کار اضافه (Scope)",
          toneFa: "دیپلماتیک، حرفه‌ای و مرزدار",
          scenarioPromptFa:
            "مشتری وسط پروژه دو صفحهٔ طراحی اضافه می‌خواهد بدون اینکه بودجه یا زمان عوض شود.",
          turns: [
            {
              partnerEn:
                "While you're updating the homepage, could you also redesign our careers and pricing pages before Friday?",
              hintFa:
                "استقبال حرفه‌ای نشان دهید اما شفاف بگویید این موارد خارج از محدودهٔ فعلی است.",
              sampleReplyEn:
                "We'd be happy to help with both of those pages. Just to be transparent, they fall outside our current Friday scope, so adding them would shift either the timeline or the budget.",
            },
            {
              partnerEn:
                "Really? I thought they were pretty small tweaks.",
              hintFa:
                "دلیل واقعی حجم کار را کوتاه توضیح دهید و دو گزینهٔ مشخص بدهید.",
              sampleReplyEn:
                "I hear you—they look straightforward on the surface, though pricing tables need mobile testing and copy sign-off. We can either keep Friday for the homepage and schedule those two for next week, or bundle all three for next Wednesday with an updated quote.",
            },
            {
              partnerEn:
                "Okay, let's stick to the homepage for Friday and send me a quick estimate for the other two.",
              hintFa:
                "توافق را تأیید و زمان ارسال برآورد را مشخص کنید.",
              sampleReplyEn:
                "Sounds like a plan. I'll keep our team locked on the homepage for Friday and send over the estimate for the careers and pricing pages by end of day today.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک سناریوی ۳ دقیقه‌ای جلسهٔ کاری ضبط کنید که در آن یک پیشنهاد بشنوید، با لحن Assertive ریسک آن را توضیح دهید، یک توافق مشروط پیشنهاد کنید و در پایان Action Items را با نام و تاریخ جمع‌بندی نمایید.",
      targetMinutes: 10,
      checklistFa: [
        "پیش از مخالفت، منطق یا هدف طرف مقابل به رسمیت شناخته شد.",
        "هیچ جملهٔ سرزنش‌گر یا شخصی (Aggressive) به کار نرفت.",
        "حداقل یک توافق مشروط با provided that یا unless مطرح شد.",
        "جلسه با تعیین دقیق مسئول و زمان تحویل (Action Items) پایان یافت.",
      ],
    },
    notebookTemplate: {
      situation: "جلسهٔ برنامه‌ریزی یا مذاکرهٔ کاری دربارهٔ زمان‌بندی و اولویت‌ها",
      relationship: "همکاران هم‌سطح یا مشتری — حرفه‌ای و تعاملی",
      goal: "بیان مخالفت مستند، پیشنهاد راه‌حل میانه و ثبت تعهدهای روشن",
      naturalPhrase:
        "I see where you're coming from; that said... / We can commit to X, provided that Y.",
      tone: "قاطع اما محترمانه (Assertive نه Aggressive)",
      nonverbal: "ژست آرام، تماس چشمی، دست بالا آوردن محترمانه برای گرفتن نوبت صحبت",
      impliedMeaning:
        "جملهٔ Ideally we'd... یعنی هدف مطلوب ما این است اما جای مذاکره داریم؛ Fair point یعنی نقد شما را پذیرفتم.",
      culturalDifference:
        "برخلاف سکوت محترمانه در جمع، در آمریکا بیان صریح ریسک در جلسه نشانهٔ مسئولیت‌پذیری حرفه‌ای است.",
      exceptionsAndDiversity:
        "در شرکت‌های نیویورک و استارتاپ‌ها بحث‌ها ممکن است سریع‌تر و مستقیم‌تر باشند، اما در غرب میانه و سازمان‌های غیرانتفاعی نرم‌کننده‌های بیشتری به کار می‌رود.",
    },
  },
  {
    id: "b2-04",
    level: "B2",
    lessonNumber: 4,
    globalNumber: 46,
    subGroupFa: "محیط کار و مسیر شغلی",
    titleFa: "بازخورد دادن و گرفتن",
    titleEn: "Giving & Receiving Constructive Feedback",
    culturalThemes: ["work-culture", "politeness", "social-relations"],
    situation: {
      settingFa:
        "جلسهٔ دونفرهٔ بازبینی (1-on-1) بعد از یک ارائهٔ تیمی در یک شرکت مشاوره در بوستون",
      relationshipFa:
        "همکار ارشد و همکار هم‌تیمی — حرفه‌ای، حمایتی و صادقانه",
      goalFa:
        "ارائهٔ بازخورد سازنده (Constructive Feedback) بر پایهٔ رفتار مشخص، دریافت بازخورد بدون حالت دفاعی، درخواست مثال روشن و توافق روی اقدام بعدی",
      summaryFa:
        "در محیط کار آمریکا، بازخورد سازنده به معنای حمله به شخصیت نیست؛ بلکه توصیف «رفتار مشخص + اثر آن + پیشنهاد آینده» است. هنگام گرفتن بازخورد نیز، تشکر کردن، پرسیدن مثال و پذیرش مسئولیت نشانهٔ بلوغ حرفه‌ای است.",
      dialogue: [
        {
          speaker: "Hannah",
          roleFa: "همکار ارشد",
          textEn:
            "Hey Ali, do you have five minutes to debrief the client walkthrough? Overall your data analysis was super solid.",
          translationFa:
            "سلام علی، پنج دقیقه وقت داری دربارهٔ ارائهٔ مشتری جمع‌بندی کنیم؟ در کل تحلیل داده‌ات خیلی محکم و عالی بود.",
          toneNoteFa:
            "پرسیدن اجازه برای زمان گفت‌وگو (do you have five minutes) و شروع با یک نقطهٔ قوت واقعی، فضا را امن می‌کند.",
        },
        {
          speaker: "Ali",
          roleFa: "تحلیل‌گر",
          textEn:
            "Yeah, of course! I'd love your honest take on how it landed.",
          translationFa:
            "آره حتماً! خیلی دوست دارم نظر صادقانه‌ات را بدانم که چطور به نظر رسید.",
          toneNoteFa:
            "استقبال فعال از بازخورد (I'd love your honest take) بلافاصله تنش را کم می‌کند.",
        },
        {
          speaker: "Hannah",
          roleFa: "همکار ارشد",
          textEn:
            "One thing I noticed was when the client asked about regional costs, we jumped straight into the spreadsheet details before summarizing the headline. I think they lost the thread for a minute.",
          translationFa:
            "یک نکته‌ای که متوجه شدم این بود که وقتی مشتری دربارهٔ هزینه‌های منطقه‌ای پرسید، قبل از خلاصه کردن نتیجهٔ اصلی مستقیم رفتیم سراغ جزئیات اکسل. فکر می‌کنم برای یک لحظه رشتهٔ بحث از دستشان دررفت.",
          toneNoteFa:
            "استفاده از One thing I noticed و تمرکز روی رفتار مشخص و اثر آن، بدون برچسب زدن به شخصیت.",
        },
        {
          speaker: "Ali",
          roleFa: "تحلیل‌گر",
          textEn:
            "That makes sense—I definitely felt them glaze over on slide nine. Could you give me an example of how you'd have framed the headline first?",
          translationFa:
            "کاملاً منطقی است—روی اسلاید نه واقعاً حس کردم تمرکزشان رفت. می‌توانی یک مثال بزنی که خودت چطور اول تیتر اصلی را می‌گفتی؟",
          toneNoteFa:
            "پذیرش مسئولیت بدون بهانه‌تراشی + درخواست مثال عملی برای یادگیری واقعی.",
        },
        {
          speaker: "Hannah",
          roleFa: "همکار ارشد",
          textEn:
            "Sure—something like, 'Costs rose 8 percent in the Midwest due to freight, and here are the two rows that show why.' Want to run through Thursday's deck together for ten minutes tomorrow?",
          translationFa:
            "حتماً—چیزی شبیه این: «هزینه‌ها در غرب میانه به دلیل حمل‌ونقل ۸ درصد بالا رفته، و این دو ردیف دلیلش را نشان می‌دهند.» می‌خواهی فردا ده دقیقه با هم اسلایدهای پنج‌شنبه را مرور کنیم؟",
          toneNoteFa:
            "پایان بازخورد با یک مثال روشن و پیشنهاد همکاری حمایتی.",
        },
      ],
      observationQuestionFa:
        "چرا علی به جای دفاع کردن از خودش («آخه خودشون جزئیات خواستند!») ابتدا نکته را تأیید کرد و بعد مثال خواست؟",
    },
    functionalPhrases: [
      {
        phraseEn: "One thing I noticed was..., and the impact was...",
        meaningFa: "یک نکته‌ای که متوجه شدم این بود که... و اثرش این بود که...",
        toneFa: "عینی، غیرقضاوتی و سازنده",
        impliedMeaningFa:
          "بر پایهٔ مدل SBI (موقعیت-رفتار-اثر) است؛ تمرکز را از شخصیت فرد به رفتار قابل اصلاح می‌برد.",
        exampleEn:
          "One thing I noticed in yesterday's handoff was the missing timeline, and the impact was that design had to wait half a day.",
      },
      {
        phraseEn: "Thanks for flagging that—I hadn't looked at it from that angle.",
        meaningFa: "ممنون که این را مطرح کردی—از این زاویه به آن نگاه نکرده بودم.",
        toneFa: "باز، بالغ و غیردفاعی",
        impliedMeaningFa:
          "نشان می‌دهد شما بازخورد را به‌عنوان هدیه‌ای برای رشد می‌بینید نه حملهٔ شخصی.",
        exampleEn:
          "Thanks for flagging that—I hadn't looked at it from the client's angle, and it's an easy fix before we send the final version.",
      },
      {
        phraseEn: "Could you walk me through a specific example so I can adjust?",
        meaningFa: "می‌توانی یک مثال مشخص برایم بزنی تا بتوانم اصلاحش کنم؟",
        toneFa: "کنجکاو و عمل‌گرا",
        impliedMeaningFa:
          "وقتی بازخورد کلی یا مبهم است (مثلاً «ارتباطت بهتر شود»)، بدون جبهه‌گیری آن را شفاف و قابل اجرا می‌کند.",
        exampleEn:
          "I appreciate the feedback. Could you walk me through a specific example from this week so I know exactly what to adjust?",
      },
      {
        phraseEn: "Here's my perspective on what happened, though I own my part in...",
        meaningFa: "دیدگاه من دربارهٔ اتفاقی که افتاد این است، هرچند سهم خودم در ... را می‌پذیرم.",
        toneFa: "متعادل، صادقانه و حرفه‌ای",
        impliedMeaningFa:
          "اجازه می‌دهد در صورت وجود سوءتفاهم واقعیت را توضیح دهید، بدون اینکه حالت بهانه‌جویی بگیرید.",
        exampleEn:
          "Here's my perspective on the delay—vendor files arrived late—though I own my part in not updating the channel sooner.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "فرهنگ بازخورد در بسیاری از شرکت‌های آمریکایی بر «نرمی در لحن و شفافیت در رفتار» استوار است (یا گاهی روش Sandwich: نکتهٔ مثبت + نکتهٔ اصلاحی + تشویق). نکتهٔ کلیدی این است که انتقاد از کار شما مساوی با نارضایتی از شخصیت شما نیست.",
      expectationsFa:
        "بازخورد انتقادی همیشه در خلوت (in private) داده می‌شود و تحسین در جمع (in public). هنگام دریافت بازخورد، قطع نکردن حرف طرف مقابل، یادداشت‌برداری و پرسیدن سؤال شفاف‌کننده نشانهٔ حرفه‌ای‌گری بالاست.",
      nonverbalFa:
        "گره نکردن دست‌ها روی سینه، حفظ حالت چهرهٔ آرام (بدون اخم یا لبخند عصبی)، سر تکان دادن برای نشان دادن شنیدن و یادداشت کردن نکات کلیدی، پیام «من آمادهٔ شنیدنم» را مخابره می‌کند.",
      persianContrastFa:
        "در فرهنگ ایرانی گاهی نقد کاری به‌سرعت به حریم عزت نفس و احترام شخصی گره می‌خورد؛ در نتیجه یا افراد از ترس دلخوری اصلاً بازخورد نمی‌دهند یا هنگام شنیدن بازخورد، فوراً توجیه طولانی می‌آورند. در آمریکا یاد گرفتن تفکیک «کار من» از «خود من» برای پیشرفت شغلی حیاتی است.",
      exceptionsFa:
        "بعضی مدیران آمریکایی بیش‌ازحد غیرمستقیم بازخورد می‌دهند (مثلاً می‌گویند It might be worth considering... که در واقع یعنی «حتماً این را عوض کن!»)؛ در حالی که در برخی شرکت‌های تک مثل نتفلیکس یا آمازون بازخورد بسیار مستقیم و بی‌پرده (radical candor) است.",
      quiz: [
        {
          id: "b2-04-q1",
          promptEn:
            "Your manager says: 'Your report was thorough, though it might be worth trimming the intro next time so executives can get to the recommendation faster.' What does she really mean?",
          promptFa:
            "مدیرتان می‌گوید: «گزارشت کامل بود، هرچند شاید بد نباشد دفعهٔ بعد مقدمه را کوتاه‌تر کنی تا مدیران ارشد سریع‌تر به پیشنهاد برسند.» منظور واقعی او چیست؟",
          options: [
            {
              textEn:
                "It's just an optional thought; you can safely ignore it if you like long intros.",
              isBest: false,
              feedbackFa:
                "در انگلیسی کاری آمریکا، عبارت ملایم it might be worth... از سوی مدیر تقریباً همیشه یک درخواست جدی اصلاحی است.",
            },
            {
              textEn:
                "She is giving you clear constructive feedback: make the intro shorter and lead with the recommendation next time.",
              isBest: true,
              feedbackFa:
                "دقیقاً! مدیران آمریکایی اغلب درخواست‌های اصلاحی را با نرم‌کننده بیان می‌کنند تا محترمانه باشد، اما انتظار تغییر واقعی دارند.",
            },
            {
              textEn:
                "She thinks your whole report was terrible and is upset with you.",
              isBest: false,
              feedbackFa:
                "خیر؛ بخش اول (thorough) یک نقطهٔ قوت واقعی است و نقد فقط روی ساختار مقدمه است.",
            },
          ],
        },
        {
          id: "b2-04-q2",
          promptEn:
            "A peer says you seemed impatient during a cross-team call, but you were actually rushing because another meeting started late. Best response?",
          promptFa:
            "همکارتان می‌گوید در تماس بین‌تیمی کم‌حوصله به نظر می‌رسیدید، در حالی که شما به‌خاطر دیر تمام شدن جلسهٔ قبلی عجله داشتید. بهترین پاسخ چیست؟",
          options: [
            {
              textEn:
                "Well, if the previous meeting hadn't run over, I wouldn't have been rushed—it wasn't my fault.",
              isBest: false,
              feedbackFa:
                "این پاسخ حالت دفاعی دارد و اثر رفتار روی همکار را نادیده می‌گیرد.",
            },
            {
              textEn:
                "Thanks for telling me. I was coming off a late call and rushing, which shouldn't have spilled over into our chat. I'll flag it upfront next time if I'm short on time.",
              isBest: true,
              feedbackFa:
                "عالی! هم بابت صداقت تشکر کردید، هم توضیح کوتاه دادید بدون توجیه، هم مسئولیت اثرش را پذیرفتید و راه‌حل دادید.",
            },
            {
              textEn:
                "You're being way too sensitive—I was just trying to stay efficient.",
              isBest: false,
              feedbackFa:
                "رد کردن احساس و مشاهدهٔ همکار با برچسب «بیش‌ازحد حساس» اعتماد تیمی را تخریب می‌کند.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "لحن آرام و افتان در بیان مشاهده (بدون لحن سرزنش‌گر) و مکث کوتاه قبل از کلمهٔ و یا though",
      reductions: [
        {
          writtenEn: "I hadn't looked at it",
          spokenLikeEn: "ai HA-dint LUK-tad-it",
          tipFa:
            "کلمات looked at it با پیوند سریع و نرم شدن t در at به هم وصل می‌شوند.",
        },
        {
          writtenEn: "Could you give me",
          spokenLikeEn: "KUH-joo GIM-ee",
          tipFa:
            "ترکیب could you در گفتار طبیعی آمریکایی صدای j نرم (KUH-joo) پیدا می‌کند.",
        },
        {
          writtenEn: "might be worth",
          spokenLikeEn: "MY-bee werth",
          tipFa:
            "حرف t پایانی might قبل از b در be معمولاً حذف یا با توقف چاکنایی نرم ادا می‌شود.",
        },
      ],
      drillSentences: [
        "One thing I noticed was that we jumped into the details before stating the headline.",
        "Thanks for flagging that—I hadn't looked at it from the client's perspective.",
        "Could you walk me through a specific example so I know what to do differently next time?",
      ],
    },
    roleplay: {
      instructionFa:
        "در نقش اول شما به یک همکار که معمولاً گزارش‌ها را دیر می‌فرستد بازخورد سازنده بدهید؛ در نقش دوم از مدیرتان بازخورد انتقادی بگیرید و بدون دفاع‌گری آن را مدیریت کنید.",
      roles: [
        {
          id: "b2-04-r1",
          labelFa: "دادن بازخورد سازنده به همکار",
          toneFa: "محترمانه، مشخص و راه‌حل‌محور",
          scenarioPromptFa:
            "همکارتان دو هفتهٔ متوالی فایل داده‌ها را یک ساعت مانده به جلسه فرستاده و وقت بررسی شما را کم کرده است.",
          turns: [
            {
              partnerEn:
                "Hey, you asked to catch up for a few minutes—everything okay?",
              hintFa:
                "با لحن آرام فضا را باز کنید و رفتار مشخص و اثرش را بدون سرزنش بیان کنید.",
              sampleReplyEn:
                "Yeah, all good—thanks for making time. I really appreciate how clean your numbers have been lately. One thing I noticed the past two weeks is that the sheet landed about an hour before our sync, which left me scrambling to review it.",
            },
            {
              partnerEn:
                "Oh man, I didn't realize it was cutting it that close for you. Mondays have been chaotic on my end.",
              hintFa:
                "همدلی کوتاه نشان دهید و یک راه‌حل مشترک پیشنهاد کنید.",
              sampleReplyEn:
                "I totally get how packed Mondays are. Would it work to send even a rough draft by Monday at 2 p.m., or should we shift our review call to Tuesday afternoon?",
            },
            {
              partnerEn:
                "Sending a draft by 2 p.m. is totally doable—I'll put a reminder on my calendar.",
              hintFa:
                "قدردانی کنید و گفت‌وگو را با لحن مثبت ببندید.",
              sampleReplyEn:
                "That would help a ton—thanks for being so open to tweaking the timing!",
            },
          ],
        },
        {
          id: "b2-04-r2",
          labelFa: "گرفتن بازخورد از مدیر",
          toneFa: "غیردفاعی، حرفه‌ای و یادگیرنده",
          scenarioPromptFa:
            "مدیرتان می‌گوید ایمیل‌های شما به تیم‌های دیگر گاهی بیش‌ازحد طولانی است و نکتهٔ اصلی در آن‌ها گم می‌شود.",
          turns: [
            {
              partnerEn:
                "I wanted to share a quick piece of feedback on your cross-team emails—they're thorough, but sometimes folks miss the action item because there's a lot of background upfront.",
              hintFa:
                "تشکر کنید، نکته را بپذیرید و یک مثال مشخص بخواهید.",
              sampleReplyEn:
                "Thanks for flagging that—I definitely want my updates to be easy to scan. Could you point me to a recent email where the ask got buried so I can see what to tighten?",
            },
            {
              partnerEn:
                "Yeah, the Q3 vendor thread on Tuesday—the actual decision you needed was in the last paragraph.",
              hintFa:
                "مسئولیت را بپذیرید و تغییر عملی مشخصی که انجام می‌دهید را بگویید.",
              sampleReplyEn:
                "Got it, that's a super clear example. Going forward, I'll put the key ask or decision in bold in the first two lines and move the background into bullet points below.",
            },
            {
              partnerEn:
                "That'll save everyone a lot of back-and-forth. Nice catch.",
              hintFa:
                "بابت کمک تشکر کنید و آمادگی برای بررسی دوباره نشان دهید.",
              sampleReplyEn:
                "Appreciate the pointer—feel free to nudge me if you see me slipping back into long paragraphs.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "دو پیام صوتی ۹۰ ثانیه‌ای ضبط کنید: اول، دادن یک بازخورد سازنده با مدل موقعیت-رفتار-اثر به همکاری که در جلسات حرف دیگران را قطع می‌کند؛ دوم، پاسخ غیردفاعی به بازخورد مدیر دربارهٔ یک اشتباه در گزارش اخیرتان.",
      targetMinutes: 10,
      checklistFa: [
        "در دادن بازخورد، فقط رفتار قابل مشاهده و اثر آن توصیف شد (نه برچسب شخصیتی).",
        "در گرفتن بازخورد، ابتدا قدردانی و سپس درخواست مثال یا بیان اقدام اصلاحی انجام شد.",
        "از بهانه‌تراشی و مقصر دانستن دیگران پرهیز شد.",
        "پیشنهاد عملی و مشترک برای آینده مطرح گردید.",
      ],
    },
    notebookTemplate: {
      situation: "جلسهٔ دونفرهٔ بازخورد (1-on-1) با همکار یا مدیر",
      relationship: "همکار هم‌سطح یا مدیر — حرفه‌ای و مبتنی بر اعتماد",
      goal: "اصلاح رفتار کاری یا یادگیری از نقد بدون تحقیر و بدون حالت دفاعی",
      naturalPhrase:
        "One thing I noticed was... / Thanks for flagging that—could you share a specific example?",
      tone: "عینی، آرام، حمایتی و یادگیرنده",
      nonverbal: "حالت چهرهٔ باز، یادداشت‌برداری، قطع نکردن حرف طرف مقابل",
      impliedMeaning:
        "عبارت‌های نرم مثل it might be worth... از سوی مدیر، درخواست اصلاح جدی است نه پیشنهاد اختیاری.",
      culturalDifference:
        "در محیط کار آمریکا نقد کار از ارزش شخصی جداست؛ پذیرش سریع و بی‌توجیه بازخورد نشانهٔ بلوغ است نه ضعف.",
      exceptionsAndDiversity:
        "بعضی سازمان‌ها فرهنگ بازخورد بسیار مستقیم دارند و بعضی دیگر بسیار غیرمستقیم؛ خواندن شدت واقعی پیام با توجه به فرهنگ تیم مهم است.",
    },
  },

  {
    id: "b2-05",
    level: "B2",
    lessonNumber: 5,
    globalNumber: 47,
    subGroupFa: "محیط کار و مسیر شغلی",
    titleFa: "ارتباط با مدیر و منابع انسانی",
    titleEn: "Managers, HR & Workplace Policies",
    culturalThemes: ["work-culture", "privacy", "time-planning"],
    situation: {
      settingFa:
        "جلسهٔ ارزیابی عملکرد نیم‌ساله (Mid-year Performance Review) و هماهنگی مرخصی و شرح وظایف با مدیر و تماس بعدی با HR در یک شرکت در دنور",
      relationshipFa:
        "کارمند با مدیر مستقیم (رسمی-حمایتی) و کارشناس منابع انسانی (رسمی و سیاست‌محور)",
      goalFa:
        "درخواست مرخصی (PTO) همراه با برنامهٔ پوشش کار، گفت‌وگوی حرفه‌ای دربارهٔ تغییر وظیفه یا حجم کار، آمادگی برای Performance Review و شناخت نقش واقعی HR و Workplace Policy",
      summaryFa:
        "در سازمان‌های آمریکایی، مدیران انتظار دارند هنگام درخواست مرخصی یا مطرح کردن مشکل کاری، «پیشنهاد راه‌حل و برنامهٔ پوشش» همراه خود بیاورید. همچنین شناخت دقیق وظایف HR (مزایا، قوانین محیط کار، گزارش تخلف و مستندسازی) از سوءتفاهم‌های پرهزینه جلوگیری می‌کند.",
      dialogue: [
        {
          speaker: "Kaveh",
          roleFa: "کارمند",
          textEn:
            "Thanks for sitting down for my mid-year check-in, Laura. Before we wrap up, I wanted to flag two things: my upcoming PTO request and a conversation about shifting some of my tier-one support tickets.",
          translationFa:
            "ممنون که برای ارزیابی میان‌دوره وقت گذاشتی لورا. قبل از جمع‌بندی می‌خواستم دو موضوع را مطرح کنم: درخواست مرخصی پیش رویم و گفت‌وگو دربارهٔ واگذاری بخشی از تیکت‌های پشتیبانی سطح یک.",
          toneNoteFa:
            "شفاف، ساختارمند و پیش‌دستانه؛ شروع با دستور جلسهٔ کوتاه نشان‌دهندهٔ مدیریت حرفه‌ای جلسهٔ 1-on-1 است.",
        },
        {
          speaker: "Laura",
          roleFa: "مدیر مستقیم",
          textEn:
            "Sure, let's dive into both. What dates are you looking at for PTO?",
          translationFa:
            "حتماً، بیا هر دو را بررسی کنیم. برای مرخصی چه تاریخ‌هایی مد نظرت است؟",
          toneNoteFa:
            "در آمریکا مرخصی باحقوق (PTO: Paid Time Off) حق کارمند است؛ نیازی به توضیح جزئیات خصوصی سفر یا دلیل شخصی نیست.",
        },
        {
          speaker: "Kaveh",
          roleFa: "کارمند",
          textEn:
            "October 12th through the 19th. I've already checked with Priya and she's happy to cover urgent escalations while I'm out—I'll leave a full handoff doc by the Friday before.",
          translationFa:
            "۱۲ تا ۱۹ اکتبر. قبلاً با پریا هماهنگ کرده‌ام و او موافق است موارد فوری را در نبود من پوشش دهد—تا جمعهٔ قبلش هم یک سند تحویل کامل آماده می‌کنم.",
          toneNoteFa:
            "آوردن برنامهٔ پوشش (coverage plan) هنگام درخواست مرخصی، نشان‌دهندهٔ مسئولیت‌پذیری بالا در محیط کار آمریکایی است.",
        },
        {
          speaker: "Laura",
          roleFa: "مدیر مستقیم",
          textEn:
            "Love that you already lined up coverage—go ahead and submit it in Workday and I'll approve it today. Now tell me what you're thinking on the support tickets.",
          translationFa:
            "خیلی خوبه که از قبل پوشش کار را هماهنگ کردی—در سیستم Workday ثبتش کن تا امروز تأییدش کنم. حالا بگو دربارهٔ تیکت‌های پشتیبانی چه نظری داری.",
          toneNoteFa:
            "اشاره به ثبت رسمی در سیستم HR/Workday بخشی از فرهنگ مستندسازی (documentation) در شرکت‌های آمریکایی است.",
        },
        {
          speaker: "Kaveh",
          roleFa: "کارمند",
          textEn:
            "Since taking on the onboarding automation project, tier-one tickets have been eating up about 12 hours a week. Could we transition those to the new associate so I can focus on the Q4 deliverables we set in my review?",
          translationFa:
            "از وقتی پروژهٔ اتوماسیون ورود مشتری را به عهده گرفته‌ام، تیکت‌های سطح یک حدود ۱۲ ساعت در هفته وقت می‌گیرند. می‌توانیم آن‌ها را به کارشناس جدید منتقل کنیم تا روی اهداف فصل چهارم که در ارزیابی گذاشتیم تمرکز کنم؟",
          toneNoteFa:
            "به‌جای گلایهٔ احساسی («خیلی سرم شلوغه!»)، از عدد دقیق (12 hours) و پیوند به اهداف شرکت (Q4 deliverables) استفاده شده است.",
        },
      ],
      observationQuestionFa:
        "کاوه هنگام درخواست مرخصی و درخواست تغییر وظیفه چه دو کار هوشمندانه انجام داد که پاسخ مدیر را سریعاً مثبت کرد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "I'd like to request PTO from [date] to [date]; I've arranged coverage with...",
        meaningFa: "می‌خواهم از [تاریخ] تا [تاریخ] درخواست مرخصی بدهم؛ پوشش کار را با ... هماهنگ کرده‌ام.",
        toneFa: "حرفه‌ای، پیش‌دستانه و شفاف",
        impliedMeaningFa:
          "مرخصی گرفتن را نه به‌صورت «التماس برای اجازه»، بلکه به‌عنوان یک برنامه‌ریزی مسئولانه و حق قانونی مطرح می‌کند.",
        exampleEn:
          "I'd like to request PTO from July 7th to July 11th; I've arranged coverage with Jordan for our client check-ins.",
      },
      {
        phraseEn: "To make sure I'm prioritizing the highest-impact work, could we revisit...?",
        meaningFa: "برای اینکه مطمئن شوم روی پربازده‌ترین کارها تمرکز دارم، می‌توانیم دوباره ... را بررسی کنیم؟",
        toneFa: "استراتژیک و همسو با اهداف سازمان",
        impliedMeaningFa:
          "درخواست کاهش یا تغییر وظیفه را به سود شرکت قاب‌بندی می‌کند نه تنبلی یا گلایه.",
        exampleEn:
          "To make sure I'm prioritizing the highest-impact work, could we revisit who owns the weekly manual audits?",
      },
      {
        phraseEn: "Could you clarify our policy on...?",
        meaningFa: "ممکن است سیاست/قانون شرکت دربارهٔ ... را شفاف کنید؟",
        toneFa: "رسمی، دقیق و مناسب گفت‌وگو با HR",
        impliedMeaningFa:
          "نشان می‌دهد می‌خواهید مطابق ضوابط رسمی (Employee Handbook) و به‌صورت مستند عمل کنید.",
        exampleEn:
          "Hi HR team, could you clarify our policy on carrying over unused PTO days into the next calendar year?",
      },
      {
        phraseEn: "I want to document this conversation so we're aligned on next steps.",
        meaningFa: "می‌خواهم این گفت‌وگو را مکتوب/مستند کنم تا روی قدم‌های بعدی هم‌نظر باشیم.",
        toneFa: "رسمی، دقیق و محافظت‌کننده",
        impliedMeaningFa:
          "در اختلاف‌های کاری یا جلسات با HR، ایجاد سابقهٔ مکتوب (paper trail) یک اصل حیاتی و پذیرفته‌شده است.",
        exampleEn:
          "Thanks for meeting today—I want to document this conversation in a quick follow-up email so we're aligned on next steps.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در شرکت‌های آمریکایی، رابطه با مدیر بر پایهٔ «شفافیت، مستندسازی و خودمدیریتی» است. در ارزیابی عملکرد (Performance Review)، خودارزیابی (Self-review) اهمیت زیادی دارد و باید دستاوردهایتان را در طول سال یادداشت کنید. همچنین بدانید HR هم مرجع قوانین و مزایاست و هم نمایندهٔ منافع حقوقی شرکت—بنابراین در ارتباط با HR همیشه دقیق، آرام و مستند باشید.",
      expectationsFa:
        "برای مرخصی عادی یا استعلاجی کوتاه (Sick Leave) در آمریکا لازم نیست جزئیات بیماری یا مسائل خانوادگی را توضیح دهید؛ یک جملهٔ کوتاه مثل I'm taking a sick day today کافی است. اما در صورت اختلاف جدی (آزار، تبعیض یا نقض سیاست)، ثبت تاریخ، شواهد و ایمیل‌ها بسیار مهم است.",
      nonverbalFa:
        "در جلسات با مدیر یا HR، داشتن دفترچه یادداشت یا سند آماده روی میز/صفحه، نشستن با حالت آرام و لحن یکنواخت بدون هیجان‌زدگی، اعتبار حرفه‌ای شما را بالا می‌برد.",
      persianContrastFa:
        "در فرهنگ کاری ایران گاهی رابطه با مدیر بسیار شخصی یا مبتنی بر رودربایستی است و کارمندان هنگام مرخصی توضیح مفصل خانوادگی می‌دهند یا از گفتن «حجم کارم بیش‌ازحد است» می‌ترسند. در آمریکا حفظ حریم شخصی در مرخصی عادی است و گفت‌وگوی عددی دربارهٔ اولویت‌ها (bandwidth / capacity) نشانهٔ بلوغ شغلی است.",
      exceptionsFa:
        "در شرکت‌های کوچک خانوادگی یا استارتاپ‌های زیر ۳۰ نفر ممکن است بخش HR رسمی وجود نداشته باشد و مدیر یا بنیان‌گذار این نقش را بر عهده بگیرد. همچنین قوانین مرخصی و اخراج (At-will employment) در ایالت‌هایی مثل کالیفرنیا و نیویورک با ایالت‌های دیگر تفاوت‌هایی دارد.",
      quiz: [
        {
          id: "b2-05-q1",
          promptEn:
            "You wake up with a bad migraine and need to use a sick day. Which message to your manager fits U.S. workplace norms best?",
          promptFa:
            "صبح با میگرن شدید بیدار شده‌اید و نیاز به مرخصی استعلاجی یک‌روزه دارید. کدام پیام با هنجار محیط کار آمریکا سازگارتر است؟",
          options: [
            {
              textEn:
                "Hi Laura, I'm not feeling well today and need to take a sick day. I've asked Sam to cover the 11 a.m. client update and will catch up on emails tomorrow.",
              isBest: true,
              feedbackFa:
                "کاملاً استاندارد! کوتاه، بدون جزئیات پزشکی اضافه، با احترام به حریم شخصی و همراه با پوشش کار ضروری.",
            },
            {
              textEn:
                "I'm so sorry to bother you! I threw up twice and took two painkillers, I swear I'm not faking it, please let me stay home today if you don't mind.",
              isBest: false,
              feedbackFa:
                "شرح جزئیات پزشکی زیاد و عذرخواهی افراطی در فرهنگ کاری آمریکا نامتعارف و غیرحرفه‌ای به نظر می‌رسد.",
            },
            {
              textEn:
                "(Don't message anyone until 2 p.m. when you feel a little better.)",
              isBest: false,
              feedbackFa:
                "اطلاع ندادن به‌موقع (قبل از شروع ساعت کاری یا اولین جلسه) نقض جدی اعتماد تیمی است.",
            },
          ],
        },
        {
          id: "b2-05-q2",
          promptEn:
            "You're preparing for your annual performance review and want to discuss a promotion. What is the strongest approach?",
          promptFa:
            "برای ارزیابی عملکرد سالانه آماده می‌شوید و می‌خواهید دربارهٔ ارتقا صحبت کنید. مؤثرترین رویکرد کدام است؟",
          options: [
            {
              textEn:
                "Wait quietly and hope your manager notices all the extra hours you worked.",
              isBest: false,
              feedbackFa:
                "در آمریکا مدیران انتظار دارند خودتان دستاوردها و مسیر رشد مورد نظرتان را شفاف مطرح کنید.",
            },
            {
              textEn:
                "Bring a one-page summary of measurable wins from the past year and ask what specific milestones are needed to reach the next level.",
              isBest: true,
              feedbackFa:
                "عالی! ترکیب شواهد مستند با سؤال دربارهٔ معیارهای مشخص ارتقا، گفت‌وگو را کاملاً حرفه‌ای و نتیجه‌محور می‌کند.",
            },
            {
              textEn:
                "Tell your manager that another teammate makes more than you and it's unfair.",
              isBest: false,
              feedbackFa:
                "مقایسهٔ مستقیم با همکار به‌جای تکیه بر ارزش کاری خودتان و داده‌های بازار، معمولاً واکنش منفی ایجاد می‌کند.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "تلفظ دقیق اختصارهای کاری آمریکایی (PTO, HR, Q4) با تکیهٔ واضح روی حرف آخر و لحن آرام در درخواست‌ها",
      reductions: [
        {
          writtenEn: "I'd like to request",
          spokenLikeEn: "ayd LYK-tuh ri-KWEST",
          tipFa:
            "در عبارت like to، صدای t ادغام می‌شود و تکیه اصلی روی هجای دوم request است.",
        },
        {
          writtenEn: "eating up",
          spokenLikeEn: "EE-ding up",
          tipFa:
            "حرف t در eating بین دو واکه به صدای نرم d (flap t) تبدیل می‌شود: EE-ding up.",
        },
        {
          writtenEn: "go ahead and submit it",
          spokenLikeEn: "go-uh-HED-in sub-MI-dit",
          tipFa:
            "عبارت پرکاربرد go ahead and بسیار سریع و پیوسته ادا می‌شود و تکیه روی HED و MI است.",
        },
      ],
      drillSentences: [
        "I'd like to request PTO for the second week of October, and I've already lined up coverage.",
        "To make sure I'm focusing on Q4 priorities, could we revisit how we distribute weekly tickets?",
        "Could you clarify our HR policy on remote workdays and tuition reimbursement?",
      ],
    },
    roleplay: {
      instructionFa:
        "در نقش اول با مدیرتان دربارهٔ حجم کار و اولویت‌بندی مجدد گفت‌وگو کنید و در نقش دوم با نمایندهٔ HR دربارهٔ یک سیاست سازمانی یا اختلاف کاری به‌صورت مستند صحبت کنید.",
      roles: [
        {
          id: "b2-05-r1",
          labelFa: "گفت‌وگو با مدیر دربارهٔ اولویت و حجم کار",
          toneFa: "شفاف، عددی و راه‌حل‌محور",
          scenarioPromptFa:
            "سه پروژهٔ فوری هم‌زمان به شما سپرده شده و کیفیت کار در خطر است؛ می‌خواهید بدون لحن شکایت، اولویت‌بندی کنید.",
          turns: [
            {
              partnerEn:
                "Hey, how are you feeling about the Q3 deliverables? We've got the partner audit, the dashboard refresh, and the new intern onboarding all landing this month.",
              hintFa:
                "موضوع را صادقانه و با تکیه بر ظرفیت واقعی (bandwidth) مطرح کنید.",
              sampleReplyEn:
                "I'm excited about all three, and I want to make sure the quality stays high. Right now my bandwidth is stretched trying to move all three in parallel—could we align on which two should take top priority this week?",
            },
            {
              partnerEn:
                "The partner audit definitely can't slip. What would help free up space on the other two?",
              hintFa:
                "یک پیشنهاد مشخص برای واگذاری یا جابه‌جایی زمان‌بندی بدهید.",
              sampleReplyEn:
                "If I focus 70 percent of my week on the partner audit, we could push the dashboard refresh to next Wednesday—or have Devon take the first pass on the intern onboarding checklist.",
            },
            {
              partnerEn:
                "Good call. Let's push the dashboard refresh to next Wednesday and keep you focused on the audit.",
              hintFa:
                "توافق را تأیید کنید و بگویید آن را مکتوب می‌کنید.",
              sampleReplyEn:
                "Awesome, that takes a lot of pressure off. I'll drop a quick summary in our 1-on-1 doc so we're both aligned.",
            },
          ],
        },
        {
          id: "b2-05-r2",
          labelFa: "تماس با کارشناس منابع انسانی (HR)",
          toneFa: "رسمی، دقیق و مستند",
          scenarioPromptFa:
            "می‌خواهید دربارهٔ قانون انتقال مرخصی و همچنین نحوهٔ ثبت رسمی یک مشکل ارتباطی مکرر در تیم از HR راهنمایی بگیرید.",
          turns: [
            {
              partnerEn:
                "Hi, this is Jordan in HR. Thanks for booking time—what can I help clarify today?",
              hintFa:
                "با ادب سلام کنید و دو سؤال مشخص خود را شفاف مطرح کنید.",
              sampleReplyEn:
                "Hi Jordan, thanks for making time. First, could you clarify our workplace policy on carrying over unused PTO days? Second, I'd like to understand the standard process if an ongoing communication issue isn't resolving directly.",
            },
            {
              partnerEn:
                "Sure—up to five PTO days roll over automatically each January. For team conflicts, we usually recommend raising it with your manager first, unless the issue involves your manager or a policy violation.",
              hintFa:
                "دربارهٔ محرمانگی و نحوهٔ مستندسازی سؤال دقیق بپرسید.",
              sampleReplyEn:
                "That's very helpful, thank you. If I do need to escalate something formally later on, what kind of documentation is most helpful to keep, and how is confidentiality handled?",
            },
            {
              partnerEn:
                "Dates, concrete examples, and relevant emails are always best, and we keep consultations confidential to the extent possible under company policy. Would you like me to send you the link to the handbook section?",
              hintFa:
                "تشکر کنید و لینک رسمی را دریافت کنید.",
              sampleReplyEn:
                "Yes, please—having the handbook link in writing would be great. Thanks so much for walking me through that.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک گفت‌وگوی ۲ دقیقه‌ای شبیه‌سازی‌شده برای جلسهٔ Performance Review ضبط کنید: سه دستاورد مشخص ۶ ماه گذشته، یک حوزه که می‌خواهید در آن رشد کنید، و یک درخواست روشن برای مرخصی یا تعدیل وظایف همراه با برنامهٔ پوشش.",
      targetMinutes: 10,
      checklistFa: [
        "درخواست مرخصی بدون جزئیات خصوصی اضافه و همراه با برنامهٔ پوشش بیان شد.",
        "درخواست تغییر وظیفه به اولویت‌ها و منافع تیم گره زده شد نه شکایت شخصی.",
        "از عبارت‌های استاندارد کاری مانند PTO، bandwidth و policy به‌درستی استفاده شد.",
        "نیاز به مستندسازی توافق در پایان مطرح شد.",
      ],
    },
    notebookTemplate: {
      situation: "جلسهٔ ارزیابی عملکرد با مدیر یا مشاوره با واحد منابع انسانی (HR)",
      relationship: "کارمند با مدیر مستقیم یا کارشناس HR — رسمی و مبتنی بر ضوابط",
      goal: "مدیریت مرخصی، اولویت‌بندی حجم کار، ارزیابی عملکرد و شناخت سیاست‌های شرکت",
      naturalPhrase:
        "I've arranged coverage with... / Could you clarify our policy on...?",
      tone: "حرفه‌ای، آرام، عددی و غیرهیجانی",
      nonverbal: "داشتن یادداشت مکتوب، تماس چشمی مطمئن و لحن یکنواخت",
      impliedMeaning:
        "درخواست مرخصی با برنامهٔ پوشش نشانهٔ مسئولیت‌پذیری است؛ مستند کردن مکالمه با HR یعنی ایجاد سابقهٔ حرفه‌ای نه بی‌اعتمادی.",
      culturalDifference:
        "در آمریکا نیازی به توضیح جزئیات شخصی یا پزشکی برای مرخصی نیست و خودارزیابی صریح در Performance Review کاملاً ضروری است.",
      exceptionsAndDiversity:
        "در استارتاپ‌های کوچک ممکن است HR مستقل نباشد و قوانین کار و مرخصی استعلاجی بین ایالت‌های مختلف آمریکا متفاوت است.",
    },
  },
  {
    id: "b2-06",
    level: "B2",
    lessonNumber: 6,
    globalNumber: 48,
    subGroupFa: "محیط کار و مسیر شغلی",
    titleFa: "ایمیل حرفه‌ای و پیام کاری",
    titleEn: "Professional Emails & Workplace Messaging",
    culturalThemes: ["work-culture", "politeness", "time-planning"],
    situation: {
      settingFa:
        "یک روز کاری عادی در یک شرکت دورکار آمریکایی: هماهنگی بین ایمیل رسمی با مشتری و پیام فوری در Slack با هم‌تیمی‌ها",
      relationshipFa:
        "همکاران داخلی در Slack (صمیمی و سریع) و مشتری/ذی‌نفع بیرونی در ایمیل (رسمی، خلاصه و ساختارمند)",
      goalFa:
        "نوشتن Subject Line دقیق، درخواست رسمی، پیگیری مؤدبانه (follow-up)، پاسخ حرفه‌ای به تأخیر و شناخت مرز میان ایمیل و پیام‌رسان کاری (Slack/Teams)",
      summaryFa:
        "در فرهنگ کاری آمریکا، نوشتار کاری باید سریع، قابل اسکن (scannable) و محترمانه باشد. ایمیل برای تصمیم‌های رسمی، مشتریان و مستندسازی است، در حالی که Slack/Teams برای هماهنگی کوتاه و سریع؛ همچنین ارسال یک «Hi» خالی بدون نوشتن اصل پیام در Slack خوشایند نیست.",
      dialogue: [
        {
          speaker: "Tara",
          roleFa: "همکار ارشد (در جلسهٔ راهنمایی)",
          textEn:
            "Quick tip on our Slack etiquette: skip sending just 'Hi' and waiting for a reply. Bundle your greeting and your question in one message so people can respond asynchronously.",
          translationFa:
            "یک نکتهٔ سریع دربارهٔ آداب Slack ما: فقط «سلام» نفرست و منتظر جواب نمان. سلام و سوالت را در یک پیام با هم بفرست تا بقیه بتوانند در زمان مناسب خودشان جواب دهند.",
          toneNoteFa:
            "قانون معروف No Hello در محیط کار دورکار آمریکا؛ صرفه‌جویی در توجه و زمان همکاران نشانهٔ ادب است.",
        },
        {
          speaker: "Sina",
          roleFa: "کارشناس تازه-وارد",
          textEn:
            "Good to know! And what about nudging a client who hasn't replied to my contract email from Monday? I don't want to sound pushy.",
          translationFa:
            "چه خوب که گفتی! و دربارهٔ پیگیری از مشتری که هنوز به ایمیل قرارداد دوشنبه جواب نداده چطور؟ نمی‌خواهم لحنم پرتوقع یا آزاردهنده باشد.",
          toneNoteFa:
            "عبارت nudging a client یعنی یادآوری نرم و محترمانه برای گرفتن پاسخ.",
        },
        {
          speaker: "Tara",
          roleFa: "همکار ارشد",
          textEn:
            "Keep the subject line specific—like 'Action needed by Thu: Q3 SOW sign-off'—and open with something warm like 'Just bubbling this to the top of your inbox in case it got buried.'",
          translationFa:
            "موضوع ایمیل را دقیق نگه دار—مثل «نیاز به اقدام تا پنج‌شنبه: تأیید قرارداد فصل سوم»—و با یک جملهٔ گرم شروع کن، مثل «این ایمیل را دوباره بالا می‌آورم اگر احیاناً میان ایمیل‌های دیگر گم شده باشد.»",
          toneNoteFa:
            "جملهٔ bubbling this to the top of your inbox یکی از طبیعی‌ترین و محترمانه‌ترین الگوهای پیگیری در آمریکا است.",
        },
        {
          speaker: "Sina",
          roleFa: "کارشناس تازه‌وارد",
          textEn:
            "Love that phrasing! And if I'm the one replying late—say, two days behind—should I apologize a lot?",
          translationFa:
            "عاشق این عبارت شدم! و اگر خود من دیر جواب بدهم—مثلاً دو روز عقب باشم—باید خیلی عذرخواهی کنم؟",
          toneNoteFa:
            "پرهیز از عذرخواهی افراطی و تبدیل آن به قدردانی (Thank you for your patience) در آمریکا بسیار حرفه‌ای‌تر است.",
        },
        {
          speaker: "Tara",
          roleFa: "همکار ارشد",
          textEn:
            "Keep it brief and upbeat: 'Thanks for your patience while I pulled these numbers together—here's the breakdown.' Then put the key deadline right up top.",
          translationFa:
            "کوتاه و مثبت نگهش دار: «ممنون از صبوری‌تان تا این اعداد را جمع‌بندی کردم—این هم جزئیاتش.» و بعد مهلت اصلی را همان بالا بگذار.",
          toneNoteFa:
            "ساختار BLUF (Bottom Line Up Front): نتیجه یا درخواست اصلی در دو خط اول ایمیل می‌آید.",
        },
      ],
      observationQuestionFa:
        "چرا گفتن Thanks for your patience به‌جای عذرخواهی‌های طولانی در ایمیل کاری آمریکا حرفه‌ای‌تر تلقی می‌شود؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Just bubbling this to the top of your inbox in case it got buried.",
        meaningFa: "این ایمیل را دوباره بالا می‌آورم اگر احیاناً بین ایمیل‌های دیگر گم شده باشد.",
        toneFa: "مؤدبانه، گرم و بدون سرزنش",
        impliedMeaningFa:
          "به طرف مقابل آبرو و بهانهٔ محترمانه می‌دهد (شلوغی صندوق ایمیل) و در عین حال یادآوری می‌کند منتظر پاسخ هستید.",
        exampleEn:
          "Hi Alex, just bubbling this to the top of your inbox—could you confirm the shipping address by 3 p.m. today?",
      },
      {
        phraseEn: "Thank you for your patience while I looked into this.",
        meaningFa: "ممنون از صبوری شما تا زمانی که این موضوع را بررسی کردم.",
        toneFa: "مثبت، حرفه‌ای و بااعتمادبه‌نفس",
        impliedMeaningFa:
          "جایگزین بسیار حرفه‌ای‌تر برای Sorry for the late reply؛ تمرکز را روی احترام به مخاطب و حل مسئله می‌گذارد.",
        exampleEn:
          "Thank you for your patience while I confirmed the invoice details with finance. The updated PDF is attached.",
      },
      {
        phraseEn: "Action needed by [day/time]: [clear topic]",
        meaningFa: "نیاز به اقدام تا [روز/ساعت]: [موضوع روشن]",
        toneFa: "ساختارمند و قابل اسکن (مناسب Subject Line)",
        impliedMeaningFa:
          "مخاطب در یک ثانیه می‌فهمد این ایمیل فقط اطلاع‌رسانی (FYI) نیست و یک کار مشخص با زمان مشخص دارد.",
        exampleEn:
          "Subject: Action needed by Fri 2 p.m.: Final approval on Q2 budget",
      },
      {
        phraseEn: "Flagging this for visibility—no action needed on your end.",
        meaningFa: "این را صرفاً جهت اطلاع شما به اشتراک می‌گذارم—نیازی به اقدامی از سمت شما نیست.",
        toneFa: "شفاف و احترام‌گذار به وقت همکاران (مناسب Slack و ایمیل)",
        impliedMeaningFa:
          "اضطراب مخاطب را کم می‌کند و دقیقاً مشخص می‌کند که آیا باید کاری انجام دهد یا نه.",
        exampleEn:
          "Hey team, flagging this for visibility—the vendor rescheduled maintenance to Sunday morning, no action needed on your end.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "نوشتار کاری در آمریکا بر اصل «صرفه‌جویی در وقت خواننده» بنا شده است: Subject Line گویا، اصل درخواست در سطرهای اول (BLUF)، بولت‌پوینت برای چند مورد، و پایان کوتاه (Best, / Thanks,). تفاوت کانال‌ها مهم است: ایمیل برای بیرون از شرکت، مستندسازی و موارد رسمی؛ Slack/Teams برای پرسش‌های کوتاه، واکنش با ایموجی (مثل ✅ برای «انجام شد» یا 👀 برای «دارم بررسی می‌کنم») و هماهنگی روزانه.",
      expectationsFa:
        "عبارت Per my last email (طبق ایمیل قبلی من) در آمریکا اغلب لحن تند و منفعل-تهاجمی (passive-aggressive) تلقی می‌شود—بهتر است به‌جای آن بنویسید Just to recap from Tuesday's note... یا I'm re-attaching the file here for convenience.",
      nonverbalFa:
        "در نوشتار دیجیتال، نشانه‌های غیرکلامی همان قالب‌بندی و علائم نگارشی هستند: ALL CAPS معادل فریاد زدن است، نقطهٔ خشک پشت پیام کوتاه در Slack (مثل Fine.) گاهی سرد برداشت می‌شود، و استفادهٔ متعادل از بولت‌پوینت و ایموجی‌های استاندارد تیمی لحن را گرم و واضح می‌کند.",
      persianContrastFa:
        "در نامه‌نگاری فارسی، مقدمه‌چینی طولانی، احوال‌پرسی مفصل و عبارت‌های تعارفی نشانهٔ ادب است. در ایمیل کاری آمریکا، اگر درخواست اصلی در پاراگراف چهارم باشد یا از عبارت‌های بیش‌ازحد رسمی مثل Dear Sir/Madam و Kindly do the needful استفاده شود، پیام سنگین یا غیرطبیعی به نظر می‌رسد. ادب در آمریکا یعنی «گرم، کوتاه و شفاف».",
      exceptionsFa:
        "در بخش‌های حقوقی، دانشگاهی و دولتی لحن ایمیل‌ها رسمی‌تر و بدون ایموجی است، اما در استارتاپ‌ها و شرکت‌های فناوری حتی ایمیل به معاون شرکت با Hi [First Name] شروع می‌شود و Slack فضای بسیار صمیمی‌تری دارد.",
      quiz: [
        {
          id: "b2-06-q1",
          promptEn:
            "A coworker asks for a link you already sent them two days ago. Which reply keeps the relationship warm and professional?",
          promptFa:
            "همکاری لینک فایلی را می‌خواهد که دو روز پیش برایش فرستاده‌اید. کدام پاسخ رابطه را گرم و حرفه‌ای نگه می‌دارد؟",
          options: [
            {
              textEn:
                "Per my last email on Tuesday, the link was already attached. Please check your inbox.",
              isBest: false,
              feedbackFa:
                "عبارت Per my last email در فرهنگ کاری آمریکا به‌طور گسترده لحن کنایه‌آمیز و سرد (passive-aggressive) تلقی می‌شود.",
            },
            {
              textEn:
                "No problem—here's the link again for easy access! Let me know if you run into any permission issues.",
              isBest: true,
              feedbackFa:
                "حرفه‌ای، خونسرد و همکارانه! مشکل را بدون سرزنش و اتلاف وقت حل می‌کند.",
            },
            {
              textEn:
                "I sent it already!! Why didn't you save it?",
              isBest: false,
              feedbackFa:
                "علائم تعجب دوگانه و سرزنش مستقیم به‌شدت غیرحرفه‌ای است.",
            },
          ],
        },
        {
          id: "b2-06-q2",
          promptEn:
            "You need a quick answer from a busy designer on Slack. Which message respects U.S. remote-work norms?",
          promptFa:
            "در Slack نیاز به یک پاسخ سریع از یک طراح پرمشغله دارید. کدام پیام با آداب دورکاری آمریکا سازگار است؟",
          options: [
            {
              textEn: "Hi! Are you there?",
              isBest: false,
              feedbackFa:
                "پیام خالی بدون اصل موضوع (нарушение قانون No Hello) تمرکز طرف مقابل را قطع می‌کند بدون اینکه بداند موضوع چیست.",
            },
            {
              textEn:
                "Hey Sam! Quick question whenever you have a sec: should we use the dark or light logo on the Q3 deck? Need to finalize by 4 p.m. today—thanks!",
              isBest: true,
              feedbackFa:
                "عالی! گرم، یک‌جا، دقیق، همراه با مهلت مشخص و بدون فشار فوری بی‌مورد.",
            },
            {
              textEn:
                "URGENT!! CALL ME NOW ABOUT THE LOGO.",
              isBest: false,
              feedbackFa:
                "حروف بزرگ (ALL CAPS) حس فریاد زدن و بحران ایجاد می‌کند در حالی که موضوع فقط انتخاب لوگو است.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "آهنگ گفتاری هنگام خواندن یا مرور ایمیل‌ها و پیام‌ها در جلسه، و تلفظ درست اصطلاحات دیجیتال کاری (asynchronously, FYI, inbox)",
      reductions: [
        {
          writtenEn: "in case it got buried",
          spokenLikeEn: "in KAY-sit got BER-eed",
          tipFa:
            "کلمات case it به هم متصل می‌شوند و buried مثل BER-eed (هم‌قافیه با carried نه byoo-reed) تلفظ می‌شود.",
        },
        {
          writtenEn: "whenever you have a sec",
          spokenLikeEn: "weh-NEV-er yuh ha-vuh sek",
          tipFa:
            "عبارت have a سریع به ha-vuh تبدیل می‌شود و sec کوتاه‌شدهٔ رایج second است.",
        },
        {
          writtenEn: "on your end",
          spokenLikeEn: "on yer END",
          tipFa:
            "در ترکیب on your end، کلمهٔ your کوتاه (yer) و تکیه روی END است.",
        },
      ],
      drillSentences: [
        "Just bubbling this to the top of your inbox in case it got buried this week.",
        "Thank you for your patience while I double-checked the numbers with accounting.",
        "Flagging this for visibility—no action needed on your end until Monday.",
      ],
    },
    roleplay: {
      instructionFa:
        "در نقش اول یک همکار ارشد هستید که متن یک ایمیل پیگیری رسمی به مشتری را با هم‌تیمی‌تان بازنویسی می‌کنید؛ در نقش دوم پس از یک تأخیر در ارسال گزارش، به‌صورت شفاهی و پیامکی/ایمیلی موضوع را حرفه‌ای جمع می‌کنید.",
      roles: [
        {
          id: "b2-06-r1",
          labelFa: "پیگیری محترمانه از مشتری (ایمیل/تماس)",
          toneFa: "گرم، شفاف و بدون فشار آزاردهنده",
          scenarioPromptFa:
            "مشتری سه روز است به ایمیل تأیید طراحی جواب نداده و بدون تأیید او برنامهٔ چاپ به تعویق می‌افتد.",
          turns: [
            {
              partnerEn:
                "Hey, I'm drafting a follow-up to the client who still hasn't signed off on the brochure. Should I write 'Please reply immediately or we will miss the deadline'?",
              hintFa:
                "نشان دهید این لحن زیادی تند است و یک Subject Line و جملهٔ شروع نرم‌تر پیشنهاد دهید.",
              sampleReplyEn:
                "That might come across a bit tense. I'd use a clear subject like 'Action needed by Thu 3 p.m.: Brochure sign-off' and open with, 'Hi Jordan, just bubbling this to the top of your inbox in case it got buried.'",
            },
            {
              partnerEn:
                "Nice! How do I mention the print deadline without sounding like I'm blaming them?",
              hintFa:
                "مهلت را به شکل واقعیت زمان‌بندی (if-then) بیان کنید نه سرزنش.",
              sampleReplyEn:
                "Keep it neutral and helpful: 'To hold our Friday print slot, we'll need your approval by Thursday at 3 p.m. If you need extra time, just let us know and we can look at next week's slots.'",
            },
            {
              partnerEn:
                "That sounds way calmer and clearer. Should I send this on Slack too or just email?",
              hintFa:
                "مرز کانال ایمیل و Slack را برای ذی‌نفع بیرونی توضیح دهید.",
              sampleReplyEn:
                "Stick to email since it's a formal client sign-off—we want a clean paper trail. If we don't hear back by Thursday morning, we can send a quick, friendly Slack ping pointing back to the email.",
            },
          ],
        },
        {
          id: "b2-06-r2",
          labelFa: "مدیریت تأخیر در پاسخ و تحویل کار",
          toneFa: "مسئولانه، کوتاه و راه‌حل‌محور",
          scenarioPromptFa:
            "ایمیل مهم یک مدیر بخش دیگر را دو روز دیر دیده‌اید و حالا باید پاسخ دهید و وضعیت کار را شفاف کنید.",
          turns: [
            {
              partnerEn:
                "Hey, just checking in on that budget breakdown I emailed about on Tuesday—did you get a chance to look?",
              hintFa:
                "به‌جای عذرخواهی‌های طولانی، قدردانی کنید، مسئولیت را بپذیرید و زمان دقیق تحویل بدهید.",
              sampleReplyEn:
                "Hi Dana, thank you for your patience on this—I missed your Tuesday note while wrapping up the audit, which is on me. I'm pulling the final figures now and will email the full breakdown by 2 p.m. today.",
            },
            {
              partnerEn:
                "No worries, 2 p.m. works as long as the Q4 projections are highlighted.",
              hintFa:
                "تأیید کنید که فرمت خوانا و خلاصه (BLUF) رعایت می‌شود.",
              sampleReplyEn:
                "Absolutely—I'll put the Q4 headline numbers in bullet points right at the top of the email and attach the full sheet for reference.",
            },
            {
              partnerEn:
                "Perfect, appreciate the quick turnaround!",
              hintFa:
                "بستن کوتاه و گرم مکالمه.",
              sampleReplyEn:
                "You got it—I'll ping you as soon as it's in your inbox.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "دو متن واقعی بنویسید و با صدای بلند بخوانید: (۱) یک ایمیل حرفه‌ای کوتاه با Subject Line دقیق برای پیگیری پاسخ یک مشتری که سه روز جواب نداده، و (۲) یک پیام Slack سه‌خطی به همکار برای هماهنگی یک فایل بدون افتادن در دام «Hi خالی».",
      targetMinutes: 10,
      checklistFa: [
        "ایمیل دارای Subject Line دقیق با تاریخ/هدف بود و درخواست اصلی در دو سطر اول آمد.",
        "هیچ عبارت منفعل-تهاجمی مثل Per my last email استفاده نشد.",
        "پیام Slack سلام، موضوع، درخواست و مهلت را یک‌جا و کوتاه منتقل کرد.",
        "لحن هر دو پیام گرم، خوانا و متناسب با کانال انتخابی بود.",
      ],
    },
    notebookTemplate: {
      situation: "نگارش ایمیل حرفه‌ای به مشتری/مدیر و پیام فوری کاری در Slack یا Teams",
      relationship: "همکاران داخلی (نیمه‌رسمی) و ذی‌نفعان بیرونی (رسمی اما گرم)",
      goal: "درخواست روشن، پیگیری بدون تنش، پاسخ حرفه‌ای به تأخیر و انتخاب کانال درست",
      naturalPhrase:
        "Just bubbling this to the top of your inbox... / Thank you for your patience...",
      tone: "خلاصه، قابل اسکن (BLUF)، گرم و بدون کنایه",
      nonverbal: "قالب‌بندی با بولت‌پوینت، پرهیز از ALL CAPS و استفادهٔ به‌جا از واکنش‌های ایموجی در Slack",
      impliedMeaning:
        "عبارت Per my last email معمولاً کنایه‌آمیز خوانده می‌شود؛ ارسال یک Hi خالی در Slack اتلاف وقت همکار تلقی می‌شود.",
      culturalDifference:
        "برخلاف مقدمه‌چینی طولانی در نامه‌های فارسی، در آمریکا رفتن سریع سر اصل مطلب همراه با لحن گرم نشانهٔ احترام به وقت مخاطب است.",
      exceptionsAndDiversity:
        "در شرکت‌های حقوقی و دانشگاهی رسمیت ایمیل بالاتر و ایموجی نامناسب است، اما در شرکت‌های فناوری لحن بسیار صمیمی‌تر است.",
    },
  },
  {
    id: "b2-07",
    level: "B2",
    lessonNumber: 7,
    globalNumber: 49,
    subGroupFa: "دانشگاه، امور مالی و حقوق روزمره",
    titleFa: "ارتباط دانشگاهی پیشرفته",
    titleEn: "Advanced Academic Communication",
    culturalThemes: ["academic-culture", "politeness", "social-relations"],
    situation: {
      settingFa:
        "سمینار کارشناسی‌ارشد سیاست عمومی در یک دانشگاه آمریکایی و گفت‌وگوی پس از کلاس در ساعات ملاقات استاد (Office Hours)",
      relationshipFa:
        "دانشجو با هم‌کلاسی‌ها در بحث سمیناری و با استاد در Office Hours — محترمانه اما مشارکتی و نقادانه",
      goalFa:
        "ورود مؤثر به بحث کلاسی، ساختن استدلال روی حرف هم‌کلاسی، درخواست شفاف‌سازی (clarification)، مدیریت کار گروهی و پرسش هوشمندانه از استاد",
      summaryFa:
        "در کلاس‌های دانشگاهی آمریکا، «مشارکت در بحث» بخشی از نمره است و به چالش کشیدن مؤدبانهٔ یک ایده (حتی ایدهٔ استاد) نشانهٔ تفکر انتقادی است نه بی‌احترامی. مراجعه به Office Hours نیز حق و فرصت طبیعی دانشجوست نه نشانهٔ ضعف.",
      dialogue: [
        {
          speaker: "Prof. Morales",
          roleFa: "استاد سمینار",
          textEn:
            "Based on the reading, transit subsidies boosted ridership in Portland, yet suburban commuters barely shifted. Who wants to jump in on why?",
          translationFa:
            "بر اساس متن این هفته، یارانه‌های حمل‌ونقل عمومی استفاده را در پورتلند بالا برد، اما رفت‌وآمدکنندگان حومه تقریباً تغییری نکردند. چه کسی می‌خواهد دربارهٔ دلیلش وارد بحث شود؟",
          toneNoteFa:
            "استاد فضا را برای تحلیل باز می‌گذارد؛ انتظار پاسخ «یک خطی کتابی» ندارد بلکه تحلیل مستند می‌خواهد.",
        },
        {
          speaker: "Leila",
          roleFa: "دانشجو",
          textEn:
            "Building on what Maya mentioned earlier about frequency, I'd argue that price isn't the main barrier in the suburbs—it's last-mile reliability. The author's own survey showed 68 percent cared more about wait times than fare.",
          translationFa:
            "در ادامهٔ نکته‌ای که مایا قبلاً دربارهٔ تعداد سرویس‌ها گفت، استدلال من این است که قیمت مانع اصلی در حومه نیست—بلکه اطمینان‌پذیری مسیر پایانی است. نظرسنجی خود نویسنده نشان داد ۶۸ درصد بیشتر نگران زمان انتظار بودند تا کرایه.",
          toneNoteFa:
            "الگوی طلایی سمینار آمریکایی: پیوند به حرف هم‌کلاسی (Building on...) + موضع روشن (I'd argue...) + استناد به متن.",
        },
        {
          speaker: "Prof. Morales",
          roleFa: "استاد سمینار",
          textEn:
            "Strong connection to the data, Leila. Wait—are you suggesting subsidies should be scrapped altogether, or redirected?",
          translationFa:
            "پیوند قوی با داده‌ها بود لیلا. صبر کن—آیا پیشنهاد می‌کنی یارانه‌ها کلاً حذف شوند یا جهت‌دهی مجدد شوند؟",
          toneNoteFa:
            "استاد با پرسش چالشی (probing question) عمق استدلال را می‌سنجد؛ این نشانهٔ توجه مثبت است نه رد کردن.",
        },
        {
          speaker: "Leila",
          roleFa: "دانشجو",
          textEn:
            "Definitely redirected rather than scrapped. Just to clarify my point, I meant pairing modest fare relief with dedicated shuttle feeders so commuters actually trust the schedule.",
          translationFa:
            "حتماً جهت‌دهی مجدد نه حذف. فقط برای شفاف کردن منظورم، مقصودم ترکیب تخفیف کرایهٔ متعادل با شاتل‌های تغذیه‌کننده بود تا مسافران واقعاً به زمان‌بندی اعتماد کنند.",
          toneNoteFa:
            "استفاده از Just to clarify my point از سوءبرداشت جلوگیری می‌کند و دقت علمی نشان می‌دهد.",
        },
        {
          speaker: "Prof. Morales",
          roleFa: "استاد سمینار",
          textEn:
            "That nuance makes a big difference—worth exploring in your midterm memo. Swing by office hours Thursday if you want to bounce around sources.",
          translationFa:
            "این ظرافت تفاوت بزرگی ایجاد می‌کند—ارزش دارد در مقالهٔ میان‌ترمت بررسی‌اش کنی. پنج‌شنبه سری به ساعات مشاوره‌ام بزن اگر می‌خواهی دربارهٔ منابع هم‌فکری کنیم.",
          toneNoteFa:
            "دعوت غیررسمی استاد (Swing by office hours / bounce around sources) نشان‌دهندهٔ رابطهٔ دانشگاهی تعاملی در آمریکا است.",
        },
      ],
      observationQuestionFa:
        "لیلا چگونه در یک نوبت کوتاه هم کار تیمی کلاسی نشان داد، هم استدلال مستقل داشت و هم به متن استناد کرد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Building on what [Name] said, I'd argue that...",
        meaningFa: "در ادامهٔ صحبت [نام]، استدلال من این است که...",
        toneFa: "آکادمیک، همکارانه و تحلیلی",
        impliedMeaningFa:
          "نشان می‌دهد به بحث گوش داده‌اید و صرفاً حرف ازپیش‌آمادهٔ خودتان را بدون ربط به کلاس نمی‌خوانید.",
        exampleEn:
          "Building on what Devon said about sample size, I'd argue that selection bias is an even bigger issue in Study 2.",
      },
      {
        phraseEn: "I see the author's point, though I'm not fully convinced that...",
        meaningFa: "نکتهٔ نویسنده را می‌فهمم، هرچند کاملاً قانع نشده‌ام که...",
        toneFa: "نقادانه اما محترمانه (Academic Hedging)",
        impliedMeaningFa:
          "در فضای آکادمیک آمریکا، نقد با تعدیل لحن (hedging) بسیار معتبرتر از رد کردن مطلق (This is wrong) است.",
        exampleEn:
          "I see the author's point about early intervention, though I'm not fully convinced that the model generalizes to rural districts.",
      },
      {
        phraseEn: "Could you clarify what you mean by...? I want to make sure I'm following.",
        meaningFa: "ممکن است شفاف کنید منظورتان از ... چیست؟ می‌خواهم مطمئن شوم درست دنبال می‌کنم.",
        toneFa: "کنجکاو، محترمانه و فعال",
        impliedMeaningFa:
          "پرسیدن سؤال برای رفع ابهام نشانهٔ دقت و درگیری فکری است نه کم‌هوشی.",
        exampleEn:
          "Professor, could you clarify what you mean by 'structural friction' in prompt two? I want to make sure I'm following before I outline.",
      },
      {
        phraseEn: "Let's divide deliverables and set an internal check-in before the deadline.",
        meaningFa: "بیایید بخش‌های تحویلی را تقسیم کنیم و قبل از مهلت نهایی یک زمان بررسی داخلی بگذاریم.",
        toneFa: "سازمان‌یافته و مناسب کار گروهی دانشگاهی",
        impliedMeaningFa:
          "از مشکل رایج کار گروهی (انجام کار در شب آخر یا کم‌کاری یک عضو) پیشگیری می‌کند.",
        exampleEn:
          "Before we leave class, let's divide deliverables and set an internal check-in on Wednesday so nobody's stuck editing at midnight.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در دانشگاه‌های آمریکا، آموزش بر پایهٔ «گفت‌وگو و تفکر انتقادی» است نه صرفاً حفظ کردن حرف استاد. نمرهٔ مشارکت (Participation Grade) اغلب ۱۰ تا ۲۵ درصد کل نمره است. نقد مستند دیدگاه نویسنده یا حتی پرسش چالشی از استاد کاملاً مورد تشویق قرار می‌گیرد، به شرط آنکه با احترام و استناد به شواهد باشد.",
      expectationsFa:
        "ساعات ملاقات استاد (Office Hours) بخشی از وظیفهٔ رسمی استاد است؛ رفتن به آن با ۲–۳ سؤال مشخص و پیش‌نویس کار نشان‌دهندهٔ جدیت شماست. همچنین در کارهای نوشتاری، قوانین سرقت علمی (Plagiarism) بسیار سخت‌گیرانه است و هر نقل‌قول یا بازنویسی باید ارجاع دقیق داشته باشد.",
      nonverbalFa:
        "در سمینارهای کوچک، تماس چشمی با هم‌کلاسی که خطاب به او حرف می‌زنید (نه فقط نگاه کردن به استاد) نشانهٔ درک فرهنگ سمیناری است. در کلاس‌های بزرگ‌تر، دست بالا بردن کوتاه و اشاره به نکات یادداشت‌شده در کتاب بسیار رایج است.",
      persianContrastFa:
        "بسیاری از دانشجویان ایرانی عادت دارند در کلاس سکوت کنند و بعد از کلاس از استاد بپرسند، یا نقد حرف استاد را بی‌ادبی بدانند. در آمریکا سکوت طولانی در سمینار ممکن است به معنای نخواندن متن هفته تفسیر شود، و خطاب کردن برخی اساتید با نام کوچک (اگر خودشان بخواهند) یا Professor [Last Name] رایج است.",
      exceptionsFa:
        "در حالی که بسیاری از اساتید جوان یا رشته‌های علوم انسانی می‌گویند «به اسم کوچکم صدام بزن»، در دانشکده‌های پزشکی، حقوق، برخی دانشگاه‌های سنتی یا در برخورد اول، استفاده از Professor [Last Name] یا Dr. [Last Name] امن‌ترین انتخاب است تا خودشان شکل دیگری پیشنهاد کنند.",
      quiz: [
        {
          id: "b2-07-q1",
          promptEn:
            "You're emailing a professor you haven't met yet to ask about a research seminar. How should you address them?",
          promptFa:
            "به استادی که هنوز ملاقاتش نکرده‌اید ایمیل می‌زنید تا دربارهٔ یک سمینار پژوهشی بپرسید. بهترین شیوهٔ خطاب چیست؟",
          options: [
            {
              textEn: "Hey John, can I get into your fall seminar?",
              isBest: false,
              feedbackFa:
                "خطاب کردن استاد با نام کوچک و Hey قبل از اینکه خودش اجازه بدهد، در برخورد اول بیش‌ازحد غیررسمی است.",
            },
            {
              textEn:
                "Dear Professor Carter, I'm a first-year MPP student interested in your fall seminar on urban transit...",
              isBest: true,
              feedbackFa:
                "دقیق و امن! استفاده از Professor + نام خانوادگی در اولین ارتباط همیشه استاندارد و محترمانه است.",
            },
            {
              textEn:
                "Respected Honorable Sir, I humbly beg your permission to attend your esteemed class.",
              isBest: false,
              feedbackFa:
                "الگوهای تعارف بسیار سنگین و قدیمی در انگلیسی آکادمیک آمریکایی غیرطبیعی و ناآشنا به نظر می‌رسند.",
            },
          ],
        },
        {
          id: "b2-07-q2",
          promptEn:
            "In a group project, one teammate hasn't contributed to the shared Google Doc two days before the presentation. What's the best first step?",
          promptFa:
            "در یک پروژهٔ گروهی، یکی از هم‌گروهی‌ها تا دو روز مانده به ارائه هنوز بخشی به Google Doc اضافه نکرده است. بهترین قدم اول چیست؟",
          options: [
            {
              textEn:
                "Message them privately first: 'Hey Alex, just checking in on slides 4–6—we're hoping to rehearse tomorrow at 5. Let us know if you're stuck on anything so we can help or rebalance.'",
              isBest: true,
              feedbackFa:
                "حرفه‌ای، مستقیم و غیرتهاجمی! قبل از گزارش به استاد، به هم‌گروهی فرصت شفاف‌سازی می‌دهد و تاریخ مکتوب می‌سازد.",
            },
            {
              textEn:
                "Email the professor immediately demanding Alex be removed from the group without texting Alex first.",
              isBest: false,
              feedbackFa:
                "اساتید آمریکایی انتظار دارند ابتدا خود دانشجویان تلاش حرفه‌ای و مستند برای هماهنگی داخلی داشته باشند.",
            },
            {
              textEn:
                "Quietly do all of Alex's slides yourself at 3 a.m. and never say anything.",
              isBest: false,
              feedbackFa:
                "باعث فرسودگی و دلخوری پنهان می‌شود و مهارت مدیریت کار گروهی را تمرین نمی‌کند.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "آهنگ متفکرانه و تعدیل‌کننده (Hedging Intonation) در استدلال آکادمیک و تکیهٔ دقیق روی واژگان دانشگاهی (clarify, argument, empirical)",
      reductions: [
        {
          writtenEn: "I'd argue that",
          spokenLikeEn: "ayd AR-gyoo thut",
          tipFa:
            "کلمهٔ that در جایگاه حرف ربط بی‌تکیه است و کوتاه به شکل thut ادا می‌شود؛ تکیه روی AR-gyoo است.",
        },
        {
          writtenEn: "what you mean by",
          spokenLikeEn: "wuh-choo MEEN bai",
          tipFa:
            "ترکیب what you در گفتار طبیعی آمریکایی به wuh-choo (صدای چ) تبدیل می‌شود.",
        },
        {
          writtenEn: "building on",
          spokenLikeEn: "BIL-ding on",
          tipFa:
            "دو کلمه بدون مکث به هم وصل می‌شوند و تکیه روی هجای اول BIL است.",
        },
      ],
      drillSentences: [
        "Building on what Maya said earlier, I'd argue that reliability matters more than ticket price.",
        "I see the author's point, though I'm not fully convinced the data supports that conclusion.",
        "Could you clarify what you mean by baseline metrics before our group splits up the sections?",
      ],
    },
    roleplay: {
      instructionFa:
        "یک بار در بحث سمینار کلاسی موضع خود را در واکنش به نظر هم‌کلاسی بیان کنید و بار دوم در Office Hours از استاد دربارهٔ بازخورد مقاله‌تان راهنمایی بگیرید.",
      roles: [
        {
          id: "b2-07-r1",
          labelFa: "مشارکت در بحث سمینار کلاسی",
          toneFa: "تحلیلی، محترمانه و مستند",
          scenarioPromptFa:
            "هم‌کلاسی شما معتقد است کار تمام‌وقت از راه دور (Remote Work) بهره‌وری همهٔ تیم‌ها را بالا می‌برد؛ شما دیدگاه متعادل‌تر و مشروط‌تری دارید.",
          turns: [
            {
              partnerEn:
                "I think the case study proves remote work is just better across the board—people save commute time and get more done.",
              hintFa:
                "بخشی از حرف هم‌کلاسی را تأیید کنید، سپس با لحن Hedging یک زاویهٔ چالشی همراه با دلیل بیاورید.",
              sampleReplyEn:
                "Building on your point about commute savings, I definitely see why experienced hires thrive remotely. That said, I'm not fully convinced it works across the board—especially for junior teammates who rely on informal mentoring.",
            },
            {
              partnerEn:
                "Interesting—couldn't structured Zoom check-ins replace that informal mentoring?",
              hintFa:
                "استدلال را با مثال یا دادهٔ متن عمیق‌تر کنید.",
              sampleReplyEn:
                "Scheduled check-ins help, for sure, though the Stanford paper we read noted that spontaneous five-minute questions dropped sharply, which slowed onboarding by almost a month.",
            },
            {
              partnerEn:
                "Fair point—so maybe hybrid is the stronger takeaway rather than fully remote.",
              hintFa:
                "نقطهٔ اشتراک بسازید و بحث را جمع‌بندی کنید.",
              sampleReplyEn:
                "Yeah, exactly—matching the setup to the team's experience level seems like the strongest takeaway from both studies.",
            },
          ],
        },
        {
          id: "b2-07-r2",
          labelFa: "گفت‌وگو در ساعات مشاورهٔ استاد (Office Hours)",
          toneFa: "محترمانه، آماده و کنجکاو",
          scenarioPromptFa:
            "نمرهٔ پیش‌نویس مقاله‌تان کمتر از انتظار بوده و یادداشت استاد گفته استدلال اصلی‌تان (thesis) بیش‌ازحد کلی است.",
          turns: [
            {
              partnerEn:
                "Come on in! Glad you stopped by office hours. What did you want to go over on your draft?",
              hintFa:
                "بابت وقت استاد تشکر کنید و دقیقاً به نکتهٔ مشخصی که می‌خواهید شفاف شود اشاره کنید.",
              sampleReplyEn:
                "Thanks for seeing me, Professor. I read your comments on my draft, and I'd love some clarification on where my thesis felt too broad so I can sharpen it for the final paper.",
            },
            {
              partnerEn:
                "Sure—right now you're trying to cover healthcare access across the whole U.S. in eight pages. Narrowing it to one state or one policy would make your evidence much stronger.",
              hintFa:
                "یک ایدهٔ مشخص برای محدود کردن موضوع پیشنهاد دهید و نظر استاد را بپرسید.",
              sampleReplyEn:
                "That makes total sense. What if I narrow the scope to telehealth expansion in rural Colorado between 2020 and 2024? Would that give me enough room to compare two empirical studies?",
            },
            {
              partnerEn:
                "Yes, that's much sharper—and check out the Kaiser Family Foundation briefs for clean state-level data.",
              hintFa:
                "یادداشت کنید، تشکر کنید و قدم بعدی را تأیید نمایید.",
              sampleReplyEn:
                "Writing that down right now—thank you so much! I'll revise the thesis paragraph tonight and email you a two-sentence check-in if that's alright.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک پاسخ سمیناری ۹۰ ثانیه‌ای و یک گفت‌وگوی ۹۰ ثانیه‌ای برای Office Hours ضبط کنید: در بخش اول روی حرف فرضی یک هم‌کلاسی دربارهٔ نقش هوش مصنوعی در آموزش استدلال بسازید (با لحن Hedging) و در بخش دوم از استاد دربارهٔ محدود کردن موضوع پژوهش خود سؤال شفاف‌کننده بپرسید.",
      targetMinutes: 10,
      checklistFa: [
        "از ساختار پیوند به هم‌کلاسی (Building on...) و استناد به شواهد استفاده شد.",
        "مخالفت با تعدیل لحن آکادمیک (I'm not fully convinced...) بیان شد نه مطلق‌گویی.",
        "خطاب به استاد محترمانه (Professor...) و سؤال‌ها مشخص و ازپیش‌آماده بودند.",
        "حداقل یک عبارت طبیعی درخواست شفاف‌سازی (clarification) به کار رفت.",
      ],
    },
    notebookTemplate: {
      situation: "بحث در سمینار دانشگاهی آمریکا و جلسهٔ Office Hours با استاد",
      relationship: "دانشجو با هم‌کلاسی‌ها و استاد — محترمانه، برابر در بحث و نقادانه",
      goal: "ارائهٔ استدلال مستند، درخواست شفاف‌سازی و بهره‌برداری مؤثر از مشاورهٔ استاد",
      naturalPhrase:
        "Building on what [Name] said, I'd argue that... / Could you clarify what you mean by...?",
      tone: "تحلیلی، محترمانه، با تعدیل لحن (Academic Hedging)",
      nonverbal: "نگاه به هم‌کلاسی هنگام پاسخ به او، یادداشت‌برداری فعال، آوردن پیش‌نویس آماده به Office Hours",
      impliedMeaning:
        "پرسش چالشی استاد وسط بحث نشانهٔ جدی گرفتن فکر شماست نه مخالفت شخصی؛ دعوت به Office Hours یک فرصت ارزشمند است.",
      culturalDifference:
        "در آمریکا سکوت در سمینار به نمره آسیب می‌زند و نقد محترمانهٔ ایدهٔ استاد نشانهٔ تفکر انتقادی است.",
      exceptionsAndDiversity:
        "برخی اساتید خطاب با نام کوچک را ترجیح می‌دهند و برخی دیگر عنوان Professor/Dr. را؛ تا اعلام خودشان از عنوان رسمی استفاده کنید.",
    },
  },
  {
    id: "b2-08",
    level: "B2",
    lessonNumber: 8,
    globalNumber: 50,
    subGroupFa: "دانشگاه، امور مالی و حقوق روزمره",
    titleFa: "خدمات مالی و اعتباری",
    titleEn: "Banking, Credit Scores & Contracts",
    culturalThemes: ["consumer-culture", "civic-institutions", "politeness"],
    situation: {
      settingFa:
        "تماس تلفنی با بخش خدمات مشتریان بانک برای پیگیری یک کارمزد غیرمنتظره و گفت‌وگو در شعبه دربارهٔ کارت اعتباری، APR و Credit Score",
      relationshipFa:
        "مشتری و نمایندهٔ بانک/مؤسسهٔ مالی — رسمی، دقیق و مبتنی بر شفافیت قرارداد",
      goalFa:
        "گزارش مشکل بانکی یا کارمزد (fee waiver)، پرسش دقیق دربارهٔ نرخ بهره (APR)، شروط قرارداد (fine print) و سازوکار Credit Score بدون شرمندگی از پرسیدن توضیح روشن",
      summaryFa:
        "سیستم مالی آمریکا به‌شدت بر پایهٔ سابقهٔ اعتباری (Credit History / FICO Score) و قراردادهای ریزبافت می‌چرخد. در آمریکا پرسیدن دقیق دربارهٔ کارمزدها، نرخ بهره و حتی درخواست محترمانهٔ بخشش اولین کارمزد دیرکرد (fee waiver) کاملاً رایج و هوشمندانه است.",
      dialogue: [
        {
          speaker: "Bank Rep",
          roleFa: "نمایندهٔ بانک",
          textEn:
            "Thanks for verifying your identity, Arman. I see you're calling about your checking account statement—how can I help?",
          translationFa:
            "ممنون بابت احراز هویت آرمان. می‌بینم دربارهٔ صورتحساب حساب جاری‌تان تماس گرفته‌اید—چطور می‌توانم کمکتان کنم؟",
          toneNoteFa:
            "در تماس‌های بانکی آمریکا ابتدا احراز هویت انجام می‌شود و لحن نماینده استاندارد و ساختارمند است.",
        },
        {
          speaker: "Arman",
          roleFa: "مشتری بانک",
          textEn:
            "Hi! I noticed a $35 overdraft fee from Tuesday, even though I transferred funds from savings that same afternoon. Could you walk me through why it posted, and see if we can waive it as a one-time courtesy?",
          translationFa:
            "سلام! متوجه یک کارمزد ۳۵ دلاری برداشت اضافه در سه‌شنبه شدم، با اینکه همان بعدازظهر از حساب پس‌انداز پول منتقل کردم. ممکن است توضیح دهید چرا ثبت شده و بررسی کنید آیا به‌عنوان لطف یک‌باره قابل بخشش است؟",
          toneNoteFa:
            "عبارت waive it as a one-time courtesy کلیدواژهٔ طلایی و مؤدبانه در بانکداری آمریکاست.",
        },
        {
          speaker: "Bank Rep",
          roleFa: "نمایندهٔ بانک",
          textEn:
            "Let me take a look. Your transfer cleared after the 2 p.m. cutoff, so the debit hit first. Since your account has been in good standing, I can go ahead and reverse that $35 fee today.",
          translationFa:
            "بگذارید نگاه کنم. انتقال شما بعد از ساعت قطع ۲ بعدازظهر تسویه شده، پس برداشت اول ثبت شده است. از آنجا که سابقهٔ حسابتان خوب بوده، می‌توانم همین امروز آن کارمزد ۳۵ دلاری را برگردانم.",
          toneNoteFa:
            "آرامش و پیگیری محترمانه مشتری اغلب باعث می‌شود نماینده اختیار خود برای لغو کارمزد را اعمال کند.",
        },
        {
          speaker: "Arman",
          roleFa: "مشتری بانک",
          textEn:
            "I really appreciate that! While I have you, I'm considering upgrading my credit card. Would applying trigger a hard inquiry on my credit report, and what's the variable APR after the intro period?",
          translationFa:
            "واقعاً ممنونم! تا روی خط هستید، دارم به ارتقای کارت اعتباری‌ام فکر می‌کنم. آیا این درخواست یک استعلام سخت (hard inquiry) روی گزارش اعتباریم ثبت می‌کند، و نرخ بهرهٔ متغیر بعد از دورهٔ اولیه چقدر است؟",
          toneNoteFa:
            "پرسیدن دربارهٔ hard inquiry و variable APR نشان‌دهندهٔ سواد مالی بالا و جلوگیری از افت ناخواستهٔ امتیاز اعتباری است.",
        },
        {
          speaker: "Bank Rep",
          roleFa: "نمایندهٔ بانک",
          textEn:
            "Great questions. A product change within your existing account won't trigger a hard pull, and the ongoing APR is 21.99% variable—though you pay zero interest if you pay the statement balance in full each month.",
          translationFa:
            "سؤال‌های خیلی خوبی بود. تغییر نوع کارت در همان حساب فعلی استعلام سخت ایجاد نمی‌کند، و نرخ بهرهٔ جاری ۲۱٫۹۹ درصد متغیر است—هرچند اگر هر ماه کل ماندهٔ صورتحساب را کامل پرداخت کنید هیچ بهره‌ای نمی‌دهید.",
          toneNoteFa:
            "نکتهٔ کلیدی مالی در آمریکا: پرداخت کامل statement balance هر ماه یعنی استفاده از مزایای کارت بدون پرداخت بهره.",
        },
      ],
      observationQuestionFa:
        "آرمان چه لحن و چه عبارت مشخصی برای لغو کارمزد ۳۵ دلاری به کار برد که بدون جدل به نتیجه رسید؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Could you walk me through this charge and see if it's eligible for a one-time waiver?",
        meaningFa: "ممکن است این هزینه را برایم توضیح دهید و ببینید آیا مشمول بخشش یک‌باره می‌شود؟",
        toneFa: "محترمانه، آرام و آگاه به حقوق مشتری",
        impliedMeaningFa:
          "نشان می‌دهد مشتری منظمی هستید که به‌جای عصبانیت، منطقی پیگیر حقوق خود است.",
        exampleEn:
          "I've never missed a payment before—could you see if this late fee is eligible for a one-time courtesy waiver?",
      },
      {
        phraseEn: "Could you break down the fine print in plain English before I sign?",
        meaningFa: "ممکن است بندهای ریز قرارداد را به زبان ساده قبل از امضا برایم توضیح دهید؟",
        toneFa: "صریح، دقیق و بدون خجالت",
        impliedMeaningFa:
          "در آمریکا پرسیدن توضیح ساده دربارهٔ قراردادهای مالی نشانهٔ هوشمندی است نه ناآگاهی.",
        exampleEn:
          "Before I sign the auto loan agreement, could you break down the early payoff clause in plain English?",
      },
      {
        phraseEn: "Will this trigger a hard pull or a soft pull on my credit report?",
        meaningFa: "آیا این کار استعلام سخت (اثرگذار روی امتیاز) یا استعلام نرم روی گزارش اعتباری من ثبت می‌کند؟",
        toneFa: "حرفه‌ای و دقیق",
        impliedMeaningFa:
          "از کاهش ناخواستهٔ Credit Score هنگام مقایسهٔ وام یا کارت اعتباری جلوگیری می‌کند.",
        exampleEn:
          "Just checking before we submit—will pre-qualification trigger a soft pull or a hard pull on my credit?",
      },
      {
        phraseEn: "Could you send me a confirmation number and a written summary of those terms?",
        meaningFa: "ممکن است شماره پیگیری و خلاصهٔ مکتوب این شرایط را برایم بفرستید؟",
        toneFa: "رسمی و محتاط",
        impliedMeaningFa:
          "در خدمات مالی آمریکا، حرف شفاهی کارمند بدون شماره پیگیری یا متن مکتوب قابل استناد نیست.",
        exampleEn:
          "Thanks for reversing the fee—could you give me a confirmation number and email a written summary for my records?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در آمریکا امتیاز اعتباری (Credit Score، معمولاً بین ۳۰۰ تا ۸۵۰) فقط برای گرفتن کارت اعتباری نیست؛ بر اجارهٔ خانه، نرخ بیمهٔ خودرو، وام مسکن و حتی گاهی پیش‌پرداخت قبوض اثر می‌گذارد. کلید مدیریت مالی شفاف این است که پیش از امضای هر قرارداد دربارهٔ APR، کارمزد سالانه، جریمهٔ تسویهٔ زودهنگام و نحوهٔ لغو بپرسید.",
      expectationsFa:
        "نمایندگان بانک و خدمات مشتریان با مشتریانی که آرام، محترمانه و دقیق صحبت می‌کنند همکاری بسیار بیشتری دارند (و اغلب بودجه یا اختیار مشخصی برای fee waiver دارند). همیشه نام نماینده، تاریخ تماس و شماره پیگیری (confirmation/reference number) را یادداشت کنید.",
      nonverbalFa:
        "در مراجعهٔ حضوری به شعبه، آوردن مدارک کامل، وقت گذاشتن برای خواندن برگه‌ها بدون عجلهٔ ناشی از خجالت، و یادداشت‌برداری روی بروشور قرارداد کاملاً طبیعی و حرفه‌ای است.",
      persianContrastFa:
        "بسیاری از تازه‌واردان ایرانی به آمریکا یا از کارت اعتباری به کلی می‌ترسند و فقط با Debit Card کار می‌کنند (که سابقهٔ اعتباری نمی‌سازد)، یا به دلیل رودربایستی قراردادهای طولانی را بدون پرسیدن بندهای مبهم امضا می‌کنند. در آمریکا استفادهٔ منضبط از کارت اعتباری (پرداخت کامل ماهانه زیر ۳۰٪ سقف) و پرسیدن هر بند مبهم کاملاً عادی است.",
      exceptionsFa:
        "اتحادیه‌های اعتباری محلی (Credit Unions) اغلب کارمزد کمتر و برخورد شخصی‌تری نسبت به بانک‌های بزرگ ملی دارند. همچنین در برخی تماس‌ها اگر نمایندهٔ اول نتوانست مشکل پیچیده‌ای را حل کند، درخواست مؤدبانهٔ صحبت با سرپرست (May I speak with a supervisor or retention specialist?) گزینه‌ای مشروع است.",
      quiz: [
        {
          id: "b2-08-q1",
          promptEn:
            "You're at a car dealership and the finance manager slides a 6-page loan contract across the desk saying 'Just sign here, it's all standard.' What is the smartest pragmatic response?",
          promptFa:
            "در نمایشگاه خودرو هستید و مسئول مالی قرارداد ۶ صفحه‌ای وام را جلویتان می‌گذارد و می‌گوید «فقط اینجا را امضا کن، همه‌اش استاندارد است.» هوشمندانه‌ترین پاسخ چیست؟",
          options: [
            {
              textEn:
                "Sign right away so you don't look distrustful or slow down the line.",
              isBest: false,
              feedbackFa:
                "در قراردادهای مالی آمریکا هرگز نباید تحت فشار زمانی امضا کرد؛ هزینه‌های اضافی (add-ons) اغلب همین‌جا پنهان می‌شوند.",
            },
            {
              textEn:
                "I appreciate that—I still like to read the numbers carefully. Could you point out the APR, total finance charge, and any optional add-ons before I sign?",
              isBest: true,
              feedbackFa:
                "آرام، قاطع و حرفه‌ای! بدون ایجاد تنش، دقیقاً روی اعداد کلیدی دست می‌گذارید.",
            },
            {
              textEn:
                "Are you trying to scam me? I'm not reading six pages of nonsense.",
              isBest: false,
              feedbackFa:
                "اتهام مستقیم فضا را خصمانه می‌کند در حالی که با آرامش می‌توان به نتیجهٔ بسیار بهتری رسید.",
            },
          ],
        },
        {
          id: "b2-08-q2",
          promptEn:
            "You spot an unauthorized $89 charge on your credit card statement. What should you say when calling your card issuer?",
          promptFa:
            "یک تراکنش غیرمجاز ۸۹ دلاری روی صورتحساب کارت اعتباری‌تان می‌بینید. هنگام تماس با صادرکنندهٔ کارت چه باید بگویید؟",
          options: [
            {
              textEn:
                "I'd like to dispute an unauthorized charge of $89 from May 4th—I don't recognize the merchant. Can you freeze this card, issue a replacement, and walk me through the dispute timeline?",
              isBest: true,
              feedbackFa:
                "کاملاً دقیق! از واژهٔ کلیدی dispute an unauthorized charge استفاده کردید و هم امنیت کارت و هم زمان‌بندی پیگیری را پوشش دادید.",
            },
            {
              textEn:
                "Someone stole my money! Fix it right now or I'm closing my account forever.",
              isBest: false,
              feedbackFa:
                "تهدید و فریاد روند اداری اعتراض (dispute) را سریع‌تر نمی‌کند و اطلاعات لازم را منتقل نمی‌سازد.",
            },
            {
              textEn:
                "Maybe I forgot buying it—I'll just pay it so I don't cause trouble.",
              isBest: false,
              feedbackFa:
                "قوانین فدرال آمریکا از دارندگان کارت اعتباری در برابر تراکنش‌های جعلی حمایت جدی می‌کنند؛ گزارش سریع ضروری است.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "تلفظ واضح اعداد، درصدها، مبالغ دلاری و اصطلاحات مالی (overdraft, inquiry, APR, waive) بدون شتاب‌زدگی در تماس تلفنی",
      reductions: [
        {
          writtenEn: "walk me through why it posted",
          spokenLikeEn: "WAK-mee throo why-it POH-stid",
          tipFa:
            "حرف l در walk صامت است و کلمات why it پیوسته ادا می‌شوند.",
        },
        {
          writtenEn: "as a one-time courtesy",
          spokenLikeEn: "a-zuh WUN-taim KER-duh-see",
          tipFa:
            "در انگلیسی آمریکایی t در courtesy به صدای نرم d تبدیل می‌شود: KER-duh-see.",
        },
        {
          writtenEn: "pay it in full",
          spokenLikeEn: "PAY-ih-din FUL",
          tipFa:
            "تکیه روی pay و full است و it in در وسط سریع به ih-din نرم می‌شود.",
        },
      ],
      drillSentences: [
        "Could you walk me through this $35 fee and see if it's eligible for a one-time courtesy waiver?",
        "Will submitting this application trigger a hard inquiry on my credit report?",
        "Before I sign, could you break down the APR and any early-termination fees in plain English?",
      ],
    },
    roleplay: {
      instructionFa:
        "در نقش اول با بانک تماس بگیرید تا یک کارمزد یا تراکنش مشکوک را پیگیری کنید؛ در نقش دوم در یک شعبه یا مشاورهٔ وام دربارهٔ جزئیات قرارداد و نرخ بهره سؤال‌های روشن بپرسید.",
      roles: [
        {
          id: "b2-08-r1",
          labelFa: "تماس تلفنی با بانک برای لغو کارمزد",
          toneFa: "آرام، محترمانه و پیگیر",
          scenarioPromptFa:
            "روی حساب جاری شما ماهانه ۱۵ دلار maintenance fee ثبت شده در حالی که فکر می‌کردید با واریز حقوق معاف هستید.",
          turns: [
            {
              partnerEn:
                "Thank you for calling Pacific Bank. My name is Kevin—how can I assist you today?",
              hintFa:
                "مشکل را دقیق با مبلغ و تاریخ توضیح دهید و دلیلش را بپرسید.",
              sampleReplyEn:
                "Hi Kevin. I noticed a $15 monthly maintenance fee on my May statement, even though my payroll direct deposit goes into this account. Could you walk me through why that fee was triggered?",
            },
            {
              partnerEn:
                "I see here that your employer coded the transfer as an ACH transfer rather than payroll direct deposit, so the system didn't waive it automatically.",
              hintFa:
                "درخواست بخشش یک‌باره کنید و بپرسید چطور از تکرارش در ماه بعد جلوگیری کنید.",
              sampleReplyEn:
                "Ah, that explains it—thanks for checking. Since I did meet the monthly deposit amount, could we waive the $15 fee as a one-time courtesy, and what do I need to update so it doesn't happen next month?",
            },
            {
              partnerEn:
                "Yes, I can refund the $15 right now, and switching you to our no-fee digital checking tier will prevent it going forward.",
              hintFa:
                "بپرسید آیا تغییر نوع حساب شرط پنهانی دارد و شماره پیگیری بگیرید.",
              sampleReplyEn:
                "That sounds great—just to double-check, are there any minimum balance requirements or paper-statement fees on that tier? And could I grab a confirmation number for the refund?",
            },
          ],
        },
        {
          id: "b2-08-r2",
          labelFa: "پرسش دربارهٔ قرارداد وام یا کارت اعتباری",
          toneFa: "دقیق، هوشیار و مؤدبانه",
          scenarioPromptFa:
            "قصد باز کردن نخستین کارت اعتباری یا گرفتن وام خودرو در آمریکا را دارید و می‌خواهید پیش از امضا همهٔ شروط را شفاف بفهمید.",
          turns: [
            {
              partnerEn:
                "We can get you approved for our rewards card today—it has a great 0% intro offer for 12 months. Ready to submit?",
              hintFa:
                "پیش از تأیید، دربارهٔ نرخ بهرهٔ بعد از ۱۲ ماه، کارمزد سالانه و اثر روی credit score بپرسید.",
              sampleReplyEn:
                "Before we submit, could you clarify a couple of details in plain English? What's the variable APR after the 12-month intro period, is there an annual fee, and will checking eligibility do a hard pull?",
            },
            {
              partnerEn:
                "There's no annual fee, the APR after 12 months is 22.49% variable, and submitting the full application is a hard pull—though pre-qualification is only a soft pull.",
              hintFa:
                "پیشنهاد pre-qualification بدهید و دربارهٔ گزارش به دفاتر اعتبارسنجی بپرسید.",
              sampleReplyEn:
                "Let's start with pre-qualification first so we keep it a soft pull. Also, does this card report to all three credit bureaus to help build my credit history?",
            },
            {
              partnerEn:
                "Yes, it reports monthly to Experian, Equifax, and TransUnion. Here's the full Schumer Box disclosure if you'd like to review it.",
              hintFa:
                "تشکر کنید و نسخهٔ مکتوب را برای بررسی نگه دارید.",
              sampleReplyEn:
                "Perfect—I'll review this summary sheet carefully and let you know right after. Thanks for breaking everything down so clearly.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک تماس ۲ دقیقه‌ای شبیه‌سازی‌شده با پشتیبانی بانک ضبط کنید: یک کارمزد ۲۵ دلاری دیرکرد را که برای اولین بار رخ داده محترمانه پیگیری کنید، دلیل آن را بپرسید، درخواست one-time courtesy waiver دهید، دربارهٔ اثرش روی credit report سؤال کنید و شماره پیگیری بگیرید.",
      targetMinutes: 10,
      checklistFa: [
        "لحن آرام و محترمانه بود و از عصبانیت یا تهدید پرهیز شد.",
        "عبارت‌های کاربردی مالی مثل waive، one-time courtesy، APR یا hard inquiry دقیق به کار رفتند.",
        "درخواست توضیح ساده (in plain English) بدون خجالت مطرح شد.",
        "در پایان شماره پیگیری یا خلاصهٔ مکتوب درخواست گردید.",
      ],
    },
    notebookTemplate: {
      situation: "تماس با بانک برای پیگیری کارمزد/تراکنش یا بررسی قرارداد مالی و کارت اعتباری",
      relationship: "مشتری و نمایندهٔ مؤسسهٔ مالی — رسمی، دقیق و مبتنی بر سند",
      goal: "حل مشکل بانکی، فهم روشن بندهای قرارداد و محافظت از Credit Score",
      naturalPhrase:
        "Could we waive it as a one-time courtesy? / Could you break down the fine print in plain English?",
      tone: "آرام، محترمانه، پیگیر و آگاه",
      nonverbal: "یادداشت کردن نام نماینده، زمان تماس و شماره پیگیری؛ خواندن قرارداد بدون عجله",
      impliedMeaning:
        "درخواست مؤدبانهٔ لغو اولین کارمزد در آمریکا بسیار معمول است و گفتن «این استاندارد است» دلیلی برای نخواندن قرارداد نیست.",
      culturalDifference:
        "امتیاز اعتباری (Credit Score) در آمریکا نقشی فراتر از بانک دارد و پرسیدن بی‌خجالت دربارهٔ بندهای ریز قرارداد نشانهٔ هوشمندی است.",
      exceptionsAndDiversity:
        "بانک‌های بزرگ ملی و اتحادیه‌های اعتباری محلی (Credit Unions) سیاست‌های انعطاف‌پذیری متفاوتی در کارمزد و خدمات دارند.",
    },
  },
  {
    id: "b2-09",
    level: "B2",
    lessonNumber: 9,
    globalNumber: 51,
    subGroupFa: "تعامل حرفه‌ای و مرزهای اجتماعی",
    titleFa: "مرزبندی برای پیام‌های خارج از ساعت کار",
    titleEn: "Setting Boundaries After Hours",
    culturalThemes: [
      "privacy",
      "work-culture"
    ],
    situation: {
      settingFa: "پایان روز کاری در یک تیم طراحی با دو منطقهٔ زمانی",
      relationshipFa: "سرپرست پروژه و طراح مسئول نسخهٔ نهایی",
      goalFa: "تفکیک درخواست فوری از کاری که می‌تواند تا فردا بماند",
      summaryFa: "مشتری ممکن است پس از پایان کار طراح تغییر تازه‌ای بخواهد. سرپرست و طراح باید برای هر نوع تغییر یک مسئول تعیین کنند.",
      dialogue: [
        {
          speaker: "Casey",
          roleFa: "سرپرست پروژه",
          textEn: "Could you keep an eye on the group chat tonight?",
          translationFa: "امشب می‌توانی حواست به گفت‌وگوی گروه باشد؟"
        },
        {
          speaker: "Jordan",
          roleFa: "طراح مسئول نسخهٔ نهایی",
          textEn: "I’m offline after six. Is there a particular decision you’re waiting on?",
          translationFa: "بعد از شش آنلاین نیستم. منتظر تصمیم خاصی هستید؟",
          toneNoteFa: "صریح و خنثی"
        },
        {
          speaker: "Casey",
          roleFa: "سرپرست پروژه",
          textEn: "The client might change the cover before the print run.",
          translationFa: "شاید مشتری پیش از چاپ جلد را عوض کند."
        },
        {
          speaker: "Jordan",
          roleFa: "طراح مسئول نسخهٔ نهایی",
          textEn: "I can leave both versions with Jo before I sign off.",
          translationFa: "پیش از پایان کار می‌توانم هر دو نسخه را به جو بدهم.",
          toneNoteFa: "راه‌حل‌محور"
        },
        {
          speaker: "Casey",
          roleFa: "سرپرست پروژه",
          textEn: "What if they ask for a third option?",
          translationFa: "اگر گزینهٔ سومی خواستند چطور؟"
        },
        {
          speaker: "Jordan",
          roleFa: "طراح مسئول نسخهٔ نهایی",
          textEn: "In that case, could we hold the print run until nine tomorrow?",
          translationFa: "در آن صورت می‌شود چاپ را تا نه صبح فردا نگه داریم؟",
          toneNoteFa: "مشروط"
        },
        {
          speaker: "Casey",
          roleFa: "سرپرست پروژه",
          textEn: "That works. I’ll tell Jo which changes can wait.",
          translationFa: "خوب است. به جو می‌گویم کدام تغییرها می‌توانند بمانند."
        },
        {
          speaker: "Jordan",
          roleFa: "طراح مسئول نسخهٔ نهایی",
          textEn: "Great. I’ll send the files with a note about the cutoff.",
          translationFa: "عالی. فایل‌ها را با یادداشتی دربارهٔ مهلت می‌فرستم."
        }
      ],
      observationQuestionFa: "وقتی جردن می‌گوید «I’m offline after six.»، چه انتظاری دارد؟ از جملهٔ قبل یا بعد شاهد بیاورید."
    },
    functionalPhrases: [
      {
        phraseEn: "I’m offline after six.",
        meaningFa: "بعد از شش آنلاین نیستم.",
        toneFa: "صریح و خنثی",
        impliedMeaningFa: "مرز دسترسی را مشخص می‌کنم و وارد جزئیات شخصی نمی‌شوم.",
        exampleEn: "I’m offline after six. Is there a particular decision you’re waiting on?"
      },
      {
        phraseEn: "before I sign off",
        meaningFa: "پیش از پایان کارم",
        toneFa: "راه‌حل‌محور",
        impliedMeaningFa: "زمان تحویل کار به همکار را محدود می‌کنم.",
        exampleEn: "I can leave both versions with Jo before I sign off."
      },
      {
        phraseEn: "In that case",
        meaningFa: "در آن صورت",
        toneFa: "مشروط",
        impliedMeaningFa: "برای استثنایی مشخص راه جایگزین می‌دهم.",
        exampleEn: "In that case, could we hold the print run until nine tomorrow?"
      }
    ],
    culturalContext: {
      coreNormFa: "مرزبندی زمانی وقتی عملی می‌شود که طرف مقابل بداند در غیاب شما کدام تصمیم را چه کسی می‌گیرد.",
      expectationsFa: "دو فایل آماده را از طرح سومی که هنوز وجود ندارد تفکیک و برای هر کدام مهلت تعیین کنید.",
      nonverbalFa: "پیش از رفتن نام مسئول جایگزین و منطقهٔ زمانی را روی تقویم مشترک نشان دهید.",
      persianContrastFa: "«در خدمتم» ممکن است صرفاً نشانهٔ ادب باشد. در پیام کاری انگلیسی مشخص کنید چه زمانی پاسخ می‌دهید.",
      exceptionsFa: "در تیم دارای شیفت آماده‌باش، ابتدا برنامه و مسئول همان شیفت را بررسی کنید.",
      quiz: [
        {
          id: "b2-09-response",
          promptEn: "A late change needs a decision. Which handoff is clear?",
          promptFa: "تغییر دیرهنگام به تصمیم نیاز دارد. کدام تحویل کار شفاف است؟",
          options: [
            {
              textEn: "Jo can approve color changes. New artwork will wait until nine Eastern.",
              isBest: true,
              feedbackFa: "اختیار و زمان را تفکیک می‌کند."
            },
            {
              textEn: "I’ll probably see your messages.",
              isBest: false,
              feedbackFa: "انتظار دسترسی مبهمی ایجاد می‌کند."
            },
            {
              textEn: "Do whatever seems right.",
              isBest: false,
              feedbackFa: "دامنهٔ اختیار را مشخص نمی‌کند."
            }
          ]
        },
        {
          id: "b2-09-intent",
          promptEn: "Which expression from the exchange best conveys this intention?",
          promptFa: "کدام عبارت این منظور را می‌رساند؟ «مرز دسترسی را مشخص می‌کنم و وارد جزئیات شخصی نمی‌شوم.»",
          options: [
            {
              textEn: "I’m offline after six.",
              isBest: true,
              feedbackFa: "بعد از شش آنلاین نیستم. — مرز دسترسی را مشخص می‌کنم و وارد جزئیات شخصی نمی‌شوم."
            },
            {
              textEn: "before I sign off",
              isBest: false,
              feedbackFa: "پیش از پایان کارم — زمان تحویل کار به همکار را محدود می‌کنم."
            },
            {
              textEn: "In that case",
              isBest: false,
              feedbackFa: "در آن صورت — برای استثنایی مشخص راه جایگزین می‌دهم."
            }
          ]
        }
      ]
    },
    pronunciation: {
      focusFa: "به پیوند آواها و تکیه در «sign off» و «could we hold» گوش دهید. یک بار آهسته و یک بار در سرعت مکالمه بگویید.",
      reductions: [
        {
          writtenEn: "sign off",
          spokenLikeEn: "sign‿OFF",
          tipFa: "برای پایان کار تکیه را روی off بگذارید."
        },
        {
          writtenEn: "could we hold",
          spokenLikeEn: "cəd we HOLD",
          tipFa: "درخواست را نرم شروع کنید و فعل تصمیم را برجسته کنید."
        }
      ],
      drillSentences: [
        "I’m offline after six. Is there a particular decision you’re waiting on?",
        "I can leave both versions with Jo before I sign off.",
        "In that case, could we hold the print run until nine tomorrow?"
      ]
    },
    roleplay: {
      instructionFa: "ابتدا بدون دیدن پاسخ نمونه به نوبت‌های طرف مقابل جواب دهید. سپس نقش‌ها را عوض کنید و با واژه‌های خودتان به توافق یا جمع‌بندی برسید.",
      roles: [
        {
          id: "b2-09-role-1",
          labelFa: "طراح مسئول نسخهٔ نهایی",
          toneFa: "صریح و خنثی",
          scenarioPromptFa: "نقش طراح مسئول نسخهٔ نهایی را بازی کنید. هدف شما تفکیک درخواست فوری از کاری که می‌تواند تا فردا بماند است.",
          turns: [
            {
              partnerEn: "Could you keep an eye on the group chat tonight?",
              hintFa: "مرز دسترسی را مشخص می‌کنم و وارد جزئیات شخصی نمی‌شوم.",
              sampleReplyEn: "I’m offline after six. Is there a particular decision you’re waiting on?"
            },
            {
              partnerEn: "The client might change the cover before the print run.",
              hintFa: "زمان تحویل کار به همکار را محدود می‌کنم.",
              sampleReplyEn: "I can leave both versions with Jo before I sign off."
            },
            {
              partnerEn: "What if they ask for a third option?",
              hintFa: "برای استثنایی مشخص راه جایگزین می‌دهم.",
              sampleReplyEn: "In that case, could we hold the print run until nine tomorrow?"
            },
            {
              partnerEn: "That works. I’ll tell Jo which changes can wait.",
              hintFa: "عالی. فایل‌ها را با یادداشتی دربارهٔ مهلت می‌فرستم.",
              sampleReplyEn: "Great. I’ll send the files with a note about the cutoff."
            }
          ]
        },
        {
          id: "b2-09-role-2",
          labelFa: "سرپرست پروژه",
          toneFa: "راه‌حل‌محور",
          scenarioPromptFa: "این بار شما سرپرست پروژه هستید. گفت‌وگو را با جملهٔ «Could you keep an eye on the group chat tonight?» آغاز کنید. در پایان راه دیگری پیشنهاد دهید.",
          turns: [
            {
              partnerEn: "I’m offline after six. Is there a particular decision you’re waiting on?",
              hintFa: "شاید مشتری پیش از چاپ جلد را عوض کند.",
              sampleReplyEn: "The client might change the cover before the print run."
            },
            {
              partnerEn: "I can leave both versions with Jo before I sign off.",
              hintFa: "اگر گزینهٔ سومی خواستند چطور؟",
              sampleReplyEn: "What if they ask for a third option?"
            },
            {
              partnerEn: "In that case, could we hold the print run until nine tomorrow?",
              hintFa: "خوب است. به جو می‌گویم کدام تغییرها می‌توانند بمانند.",
              sampleReplyEn: "That works. I’ll tell Jo which changes can wait."
            }
          ]
        }
      ]
    },
    independentTask: {
      taskFa: "در یک تماس نقش مدیر و عضو تیم دورکار را عوض کنید. تحویل پروژه را طوری طراحی کنید که تغییر عادی و تغییر فوری دو مسیر جدا داشته باشند.",
      targetMinutes: 10,
      checklistFa: [
        "بازه و منطقهٔ زمانی را گفتم.",
        "حد اختیار جانشین را تعیین کردم.",
        "برای استثنا زمان بازگشت دادم."
      ]
    },
    notebookTemplate: {
      situation: "پایان روز کاری در یک تیم طراحی با دو منطقهٔ زمانی",
      relationship: "سرپرست پروژه و طراح مسئول نسخهٔ نهایی",
      goal: "تفکیک درخواست فوری از کاری که می‌تواند تا فردا بماند",
      naturalPhrase: "I’m offline after six.",
      tone: "صریح و خنثی",
      nonverbal: "پیش از رفتن نام مسئول جایگزین و منطقهٔ زمانی را روی تقویم مشترک نشان دهید.",
      impliedMeaning: "مرز دسترسی را مشخص می‌کنم و وارد جزئیات شخصی نمی‌شوم.",
      culturalDifference: "«در خدمتم» ممکن است صرفاً نشانهٔ ادب باشد. در پیام کاری انگلیسی مشخص کنید چه زمانی پاسخ می‌دهید.",
      exceptionsAndDiversity: "در تیم دارای شیفت آماده‌باش، ابتدا برنامه و مسئول همان شیفت را بررسی کنید."
    }
  },
  {
    id: "b2-10",
    level: "B2",
    lessonNumber: 10,
    globalNumber: 52,
    subGroupFa: "تعامل حرفه‌ای و مرزهای اجتماعی",
    titleFa: "فهم نشانه‌های منطقه‌ای بدون پیش‌داوری",
    titleEn: "Reading Regional Cues Without Guessing",
    culturalThemes: [
      "regional-culture",
      "society-identity"
    ],
    situation: {
      settingFa: "جلسهٔ طراحی متن خوشامدگویی برای دو شعبهٔ یک فروشگاه",
      relationshipFa: "مدیر شعبهٔ محلی و نویسندهٔ تازه‌وارد تیم",
      goalFa: "سنجش تناسب یک تعبیر محلی با مخاطب",
      summaryFa: "خطاب صمیمانهٔ داوطلبان در گفتار موفق بوده است. تیم می‌خواهد ببیند آیا همان عبارت برای اطلاعیهٔ رسمی هم مناسب است.",
      dialogue: [
        {
          speaker: "Casey",
          roleFa: "مدیر شعبهٔ محلی",
          textEn: "Our weekend volunteers usually open with “Hey, y’all.”",
          translationFa: "داوطلبان آخر هفته معمولاً با «سلام به همگی» شروع می‌کنند."
        },
        {
          speaker: "Jordan",
          roleFa: "نویسندهٔ تازه‌وارد تیم",
          textEn: "Would that sound natural in a printed welcome, too?",
          translationFa: "این عبارت در یک خوشامدگویی چاپی هم طبیعی به نظر می‌رسد؟",
          toneNoteFa: "جویای نظر"
        },
        {
          speaker: "Casey",
          roleFa: "مدیر شعبهٔ محلی",
          textEn: "For the picnic, maybe. For a service notice, less so.",
          translationFa: "برای پیک‌نیک شاید. برای اطلاعیهٔ خدماتی کمتر."
        },
        {
          speaker: "Jordan",
          roleFa: "نویسندهٔ تازه‌وارد تیم",
          textEn: "So it’s more about the occasion than the ZIP code?",
          translationFa: "پس بیشتر به مناسبت بستگی دارد تا کد پستی؟",
          toneNoteFa: "کاوشگر"
        },
        {
          speaker: "Casey",
          roleFa: "مدیر شعبهٔ محلی",
          textEn: "Exactly. Half my neighbors never say it.",
          translationFa: "دقیقاً. خیلی از همسایه‌هایم اصلاً این را نمی‌گویند."
        },
        {
          speaker: "Jordan",
          roleFa: "نویسندهٔ تازه‌وارد تیم",
          textEn: "Let’s run both versions by the volunteers before we print.",
          translationFa: "پیش از چاپ هر دو نسخه را به داوطلبان نشان دهیم و نظرشان را بپرسیم.",
          toneNoteFa: "مشارکتی"
        },
        {
          speaker: "Casey",
          roleFa: "مدیر شعبهٔ محلی",
          textEn: "Good idea. Could we keep the service notice straightforward?",
          translationFa: "فکر خوبی است. می‌شود متن اطلاعیهٔ خدماتی را ساده نگه داریم؟"
        },
        {
          speaker: "Jordan",
          roleFa: "نویسندهٔ تازه‌وارد تیم",
          textEn: "Sure. I’ll use “Welcome, everyone” for that one.",
          translationFa: "حتماً. برای آن یکی می‌نویسم «به همه خوشامد می‌گوییم»."
        }
      ],
      observationQuestionFa: "وقتی جردن می‌گوید «more about the occasion»، چه انتظاری دارد؟ از جملهٔ قبل یا بعد شاهد بیاورید."
    },
    functionalPhrases: [
      {
        phraseEn: "Would that sound natural",
        meaningFa: "طبیعی به نظر می‌رسد؟",
        toneFa: "جویای نظر",
        impliedMeaningFa: "از تجربهٔ شنونده برای سنجش لحن کمک می‌گیرم.",
        exampleEn: "Would that sound natural in a printed welcome, too?"
      },
      {
        phraseEn: "more about the occasion",
        meaningFa: "بیشتر وابسته به مناسبت",
        toneFa: "کاوشگر",
        impliedMeaningFa: "فرض اولیه‌ام دربارهٔ نقش جغرافیا را بازبینی می‌کنم.",
        exampleEn: "So it’s more about the occasion than the ZIP code?"
      },
      {
        phraseEn: "run both versions by",
        meaningFa: "دربارهٔ هر دو نسخه نظر خواستن از",
        toneFa: "مشارکتی",
        impliedMeaningFa: "پیش از تصمیم نهایی بازخورد واقعی می‌خواهم.",
        exampleEn: "Let’s run both versions by the volunteers before we print."
      }
    ],
    culturalContext: {
      coreNormFa: "شنیدن یک عبارت محلی از یک نفر برای نسبت دادن آن به همهٔ ساکنان یک منطقه کافی نیست. رسانه و مناسبت را هم در نظر بگیرید.",
      expectationsFa: "پیش از چاپ، از مخاطبان واقعی دربارهٔ هر دو نسخه نظر بخواهید.",
      nonverbalFa: "نمونه‌ها را با صدای طبیعی خود بخوانید و برای نمایش تفاوت لحن، لهجهٔ کسی را تقلید نکنید.",
      persianContrastFa: "همان‌طور که «بچه‌ها» در گفتار صمیمی و اطلاعیهٔ رسمی اثر یکسانی ندارد، خطاب جمع در انگلیسی هم به بافت وابسته است.",
      exceptionsFa: "افراد یک خانواده نیز ممکن است به یک خطاب واکنش متفاوتی داشته باشند.",
      quiz: [
        {
          id: "b2-10-response",
          promptEn: "A colleague claims every local reader likes the slogan. What could you ask?",
          promptFa: "همکارتان می‌گوید همهٔ خوانندگان محلی شعار را می‌پسندند. چه می‌پرسید؟",
          options: [
            {
              textEn: "Who have we heard from so far, and in what setting?",
              isBest: true,
              feedbackFa: "شاهد و موقعیت را بدون تحقیر می‌پرسید."
            },
            {
              textEn: "Can you do the accent for us?",
              isBest: false,
              feedbackFa: "لهجه را به نمایش تبدیل می‌کنید."
            },
            {
              textEn: "Should we ban local expressions altogether?",
              isBest: false,
              feedbackFa: "از یک نمونه نتیجهٔ کلی دیگری می‌گیرید."
            }
          ]
        },
        {
          id: "b2-10-intent",
          promptEn: "Which expression from the exchange best conveys this intention?",
          promptFa: "کدام عبارت این منظور را می‌رساند؟ «فرض اولیه‌ام دربارهٔ نقش جغرافیا را بازبینی می‌کنم.»",
          options: [
            {
              textEn: "Would that sound natural",
              isBest: false,
              feedbackFa: "طبیعی به نظر می‌رسد؟ — از تجربهٔ شنونده برای سنجش لحن کمک می‌گیرم."
            },
            {
              textEn: "more about the occasion",
              isBest: true,
              feedbackFa: "بیشتر وابسته به مناسبت — فرض اولیه‌ام دربارهٔ نقش جغرافیا را بازبینی می‌کنم."
            },
            {
              textEn: "run both versions by",
              isBest: false,
              feedbackFa: "دربارهٔ هر دو نسخه نظر خواستن از — پیش از تصمیم نهایی بازخورد واقعی می‌خواهم."
            }
          ]
        }
      ]
    },
    pronunciation: {
      focusFa: "به پیوند آواها و تکیه در «y’all» و «run both versions by» گوش دهید. یک بار آهسته و یک بار در سرعت مکالمه بگویید.",
      reductions: [
        {
          writtenEn: "y’all",
          spokenLikeEn: "yawl",
          tipFa: "یک هجا را در بافت جمله بشنوید. تقلید لهجه لازم نیست."
        },
        {
          writtenEn: "run both versions by",
          spokenLikeEn: "run BOTH versions BY",
          tipFa: "هنگام مقایسه both را روشن ادا کنید."
        }
      ],
      drillSentences: [
        "Would that sound natural in a printed welcome, too?",
        "So it’s more about the occasion than the ZIP code?",
        "Let’s run both versions by the volunteers before we print."
      ]
    },
    roleplay: {
      instructionFa: "ابتدا بدون دیدن پاسخ نمونه به نوبت‌های طرف مقابل جواب دهید. سپس نقش‌ها را عوض کنید و با واژه‌های خودتان به توافق یا جمع‌بندی برسید.",
      roles: [
        {
          id: "b2-10-role-1",
          labelFa: "نویسندهٔ تازه‌وارد تیم",
          toneFa: "جویای نظر",
          scenarioPromptFa: "نقش نویسندهٔ تازه‌وارد تیم را بازی کنید. هدف شما سنجش تناسب یک تعبیر محلی با مخاطب است.",
          turns: [
            {
              partnerEn: "Our weekend volunteers usually open with “Hey, y’all.”",
              hintFa: "از تجربهٔ شنونده برای سنجش لحن کمک می‌گیرم.",
              sampleReplyEn: "Would that sound natural in a printed welcome, too?"
            },
            {
              partnerEn: "For the picnic, maybe. For a service notice, less so.",
              hintFa: "فرض اولیه‌ام دربارهٔ نقش جغرافیا را بازبینی می‌کنم.",
              sampleReplyEn: "So it’s more about the occasion than the ZIP code?"
            },
            {
              partnerEn: "Exactly. Half my neighbors never say it.",
              hintFa: "پیش از تصمیم نهایی بازخورد واقعی می‌خواهم.",
              sampleReplyEn: "Let’s run both versions by the volunteers before we print."
            },
            {
              partnerEn: "Good idea. Could we keep the service notice straightforward?",
              hintFa: "حتماً. برای آن یکی می‌نویسم «به همه خوشامد می‌گوییم».",
              sampleReplyEn: "Sure. I’ll use “Welcome, everyone” for that one."
            }
          ]
        },
        {
          id: "b2-10-role-2",
          labelFa: "مدیر شعبهٔ محلی",
          toneFa: "کاوشگر",
          scenarioPromptFa: "این بار شما مدیر شعبهٔ محلی هستید. گفت‌وگو را با جملهٔ «Our weekend volunteers usually open with “Hey, y’all.”» آغاز کنید. در پایان راه دیگری پیشنهاد دهید.",
          turns: [
            {
              partnerEn: "Would that sound natural in a printed welcome, too?",
              hintFa: "برای پیک‌نیک شاید. برای اطلاعیهٔ خدماتی کمتر.",
              sampleReplyEn: "For the picnic, maybe. For a service notice, less so."
            },
            {
              partnerEn: "So it’s more about the occasion than the ZIP code?",
              hintFa: "دقیقاً. خیلی از همسایه‌هایم اصلاً این را نمی‌گویند.",
              sampleReplyEn: "Exactly. Half my neighbors never say it."
            },
            {
              partnerEn: "Let’s run both versions by the volunteers before we print.",
              hintFa: "فکر خوبی است. می‌شود متن اطلاعیهٔ خدماتی را ساده نگه داریم؟",
              sampleReplyEn: "Good idea. Could we keep the service notice straightforward?"
            }
          ]
        }
      ]
    },
    independentTask: {
      taskFa: "برای یک جشن محلی و اطلاعیهٔ جابه‌جایی همان جشن دو پیام بنویسید و شفاهی توضیح دهید چرا خطاب و لحن را تغییر دادید.",
      targetMinutes: 10,
      checklistFa: [
        "مخاطب را از منطقه جدا کردم.",
        "دو نمونه را مقایسه کردم.",
        "از یک عضو گروه بازخورد خواستم."
      ]
    },
    notebookTemplate: {
      situation: "جلسهٔ طراحی متن خوشامدگویی برای دو شعبهٔ یک فروشگاه",
      relationship: "مدیر شعبهٔ محلی و نویسندهٔ تازه‌وارد تیم",
      goal: "سنجش تناسب یک تعبیر محلی با مخاطب",
      naturalPhrase: "more about the occasion",
      tone: "کاوشگر",
      nonverbal: "نمونه‌ها را با صدای طبیعی خود بخوانید و برای نمایش تفاوت لحن، لهجهٔ کسی را تقلید نکنید.",
      impliedMeaning: "فرض اولیه‌ام دربارهٔ نقش جغرافیا را بازبینی می‌کنم.",
      culturalDifference: "همان‌طور که «بچه‌ها» در گفتار صمیمی و اطلاعیهٔ رسمی اثر یکسانی ندارد، خطاب جمع در انگلیسی هم به بافت وابسته است.",
      exceptionsAndDiversity: "افراد یک خانواده نیز ممکن است به یک خطاب واکنش متفاوتی داشته باشند."
    }
  },
  {
    id: "b2-11",
    level: "B2",
    lessonNumber: 11,
    globalNumber: 53,
    subGroupFa: "تعامل حرفه‌ای و مرزهای اجتماعی",
    titleFa: "تشخیص کنایه در پیام گروهی",
    titleEn: "Checking for Sarcasm in a Group Chat",
    culturalThemes: [
      "media-culture",
      "work-culture"
    ],
    situation: {
      settingFa: "گفت‌وگوی نوشتاری تیم پس از سومین تغییر برنامه",
      relationshipFa: "همکار نویسندهٔ پیام و هماهنگ‌کنندهٔ جلسه",
      goalFa: "روشن کردن معنای یک پیام دوپهلو بدون نسبت دادن نیت",
      summaryFa: "پیام ظاهراً مثبت دربارهٔ جلسهٔ صبح زود دو برداشت دارد. ضبط جلسه مشکل حضور در رأی‌گیری را حل نمی‌کند.",
      dialogue: [
        {
          speaker: "Casey",
          roleFa: "همکار نویسندهٔ پیام",
          textEn: "Great, another meeting at seven!",
          translationFa: "چه عالی، باز هم جلسهٔ ساعت هفت!"
        },
        {
          speaker: "Jordan",
          roleFa: "هماهنگ‌کنندهٔ جلسه",
          textEn: "I can’t quite tell over text. Does seven actually work for you?",
          translationFa: "از روی متن درست متوجه نمی‌شوم. هفت واقعاً برایت مناسب است؟",
          toneNoteFa: "محتاط"
        },
        {
          speaker: "Casey",
          roleFa: "همکار نویسندهٔ پیام",
          textEn: "Sorry, that was sarcasm. I have school drop-off then.",
          translationFa: "ببخشید، کنایه بود. آن موقع باید بچه‌ها را به مدرسه برسانم."
        },
        {
          speaker: "Jordan",
          roleFa: "هماهنگ‌کنندهٔ جلسه",
          textEn: "Thanks for clearing that up. Would a recording be enough?",
          translationFa: "ممنون که روشنش کردی. ضبط جلسه کافی است؟",
          toneNoteFa: "پذیرا"
        },
        {
          speaker: "Casey",
          roleFa: "همکار نویسندهٔ پیام",
          textEn: "I’d miss the vote on the budget, though.",
          translationFa: "ولی رأی‌گیری بودجه را از دست می‌دهم."
        },
        {
          speaker: "Jordan",
          roleFa: "هماهنگ‌کنندهٔ جلسه",
          textEn: "Fair point. Let’s move the vote to the afternoon.",
          translationFa: "نکتهٔ درستی است. رأی‌گیری را به بعدازظهر ببریم.",
          toneNoteFa: "منصفانه"
        },
        {
          speaker: "Casey",
          roleFa: "همکار نویسندهٔ پیام",
          textEn: "That would solve it. I can watch the rest later.",
          translationFa: "مشکل حل می‌شود. بقیه را بعداً می‌بینم."
        },
        {
          speaker: "Jordan",
          roleFa: "هماهنگ‌کنندهٔ جلسه",
          textEn: "I’ll post the new voting time in the thread.",
          translationFa: "زمان جدید رأی‌گیری را در همین رشته پیام می‌فرستم."
        }
      ],
      observationQuestionFa: "وقتی جردن می‌گوید «Fair point.»، چه انتظاری دارد؟ از جملهٔ قبل یا بعد شاهد بیاورید."
    },
    functionalPhrases: [
      {
        phraseEn: "I can’t quite tell",
        meaningFa: "دقیق متوجه نمی‌شوم",
        toneFa: "محتاط",
        impliedMeaningFa: "ابهام را به برداشت خودم نسبت می‌دهم.",
        exampleEn: "I can’t quite tell over text. Does seven actually work for you?"
      },
      {
        phraseEn: "clearing that up",
        meaningFa: "روشن کردن ابهام",
        toneFa: "پذیرا",
        impliedMeaningFa: "توضیحت را می‌پذیرم و می‌توانیم به مسئله برگردیم.",
        exampleEn: "Thanks for clearing that up. Would a recording be enough?"
      },
      {
        phraseEn: "Fair point.",
        meaningFa: "نکتهٔ درستی است.",
        toneFa: "منصفانه",
        impliedMeaningFa: "ایراد پیشنهاد قبلی‌ام را پذیرفته‌ام.",
        exampleEn: "Fair point. Let’s move the vote to the afternoon."
      }
    ],
    culturalContext: {
      coreNormFa: "در پیام نوشتاری از روی علامت تعجب به تنهایی نمی‌توان موافقت را تشخیص داد. یک سؤال واقعی دربارهٔ زمان راهی برای روشن شدن معناست.",
      expectationsFa: "پس از روشن شدن لحن، بپرسید کدام بخش جلسه به حضور زنده نیاز دارد.",
      nonverbalFa: "برای بازخوانی پیام دو الگوی آهنگ متفاوت امتحان کنید و ببینید متن کدام تفاوت را پنهان می‌کند.",
      persianContrastFa: "«به‌به، باز هم جلسه» در فارسی هم می‌تواند دو معنا داشته باشد. به جای ترجمهٔ لحن، دربارهٔ نیاز عملی بپرسید.",
      exceptionsFa: "اگر پیام در جمع باعث شرمندگی می‌شود، ابتدا در گفت‌وگوی خصوصی ابهام را رفع کنید.",
      quiz: [
        {
          id: "b2-11-response",
          promptEn: "Someone writes “Perfect timing!” during an outage. What is the safest reading?",
          promptFa: "کسی هنگام قطعی نوشته «چه زمان‌بندی عالی‌ای!». کدام برداشت محتاطانه است؟",
          options: [
            {
              textEn: "It might be ironic. I’d ask how the delay affects them.",
              isBest: true,
              feedbackFa: "امکان کنایه و نیاز واقعی را در نظر می‌گیرید."
            },
            {
              textEn: "They clearly approved the delay.",
              isBest: false,
              feedbackFa: "طعنهٔ احتمالی را نادیده می‌گیرید."
            },
            {
              textEn: "They’re definitely blaming me.",
              isBest: false,
              feedbackFa: "نیت شخصی را بدون شاهد قطعی می‌دانید."
            }
          ]
        },
        {
          id: "b2-11-intent",
          promptEn: "Which expression from the exchange best conveys this intention?",
          promptFa: "کدام عبارت این منظور را می‌رساند؟ «ایراد پیشنهاد قبلی‌ام را پذیرفته‌ام.»",
          options: [
            {
              textEn: "I can’t quite tell",
              isBest: false,
              feedbackFa: "دقیق متوجه نمی‌شوم — ابهام را به برداشت خودم نسبت می‌دهم."
            },
            {
              textEn: "clearing that up",
              isBest: false,
              feedbackFa: "روشن کردن ابهام — توضیحت را می‌پذیرم و می‌توانیم به مسئله برگردیم."
            },
            {
              textEn: "Fair point.",
              isBest: true,
              feedbackFa: "نکتهٔ درستی است. — ایراد پیشنهاد قبلی‌ام را پذیرفته‌ام."
            }
          ]
        }
      ]
    },
    pronunciation: {
      focusFa: "به پیوند آواها و تکیه در «great, another» و «that up» گوش دهید. یک بار آهسته و یک بار در سرعت مکالمه بگویید.",
      reductions: [
        {
          writtenEn: "great, another",
          spokenLikeEn: "GREAT … another",
          tipFa: "مکث را کوتاه و بلند کنید و تغییر معنا را مقایسه کنید."
        },
        {
          writtenEn: "that up",
          spokenLikeEn: "that‿UP",
          tipFa: "در پایان عبارت حرکت صدا را پیوسته نگه دارید."
        }
      ],
      drillSentences: [
        "I can’t quite tell over text. Does seven actually work for you?",
        "Thanks for clearing that up. Would a recording be enough?",
        "Fair point. Let’s move the vote to the afternoon."
      ]
    },
    roleplay: {
      instructionFa: "ابتدا بدون دیدن پاسخ نمونه به نوبت‌های طرف مقابل جواب دهید. سپس نقش‌ها را عوض کنید و با واژه‌های خودتان به توافق یا جمع‌بندی برسید.",
      roles: [
        {
          id: "b2-11-role-1",
          labelFa: "هماهنگ‌کنندهٔ جلسه",
          toneFa: "محتاط",
          scenarioPromptFa: "نقش هماهنگ‌کنندهٔ جلسه را بازی کنید. هدف شما روشن کردن معنای یک پیام دوپهلو بدون نسبت دادن نیت است.",
          turns: [
            {
              partnerEn: "Great, another meeting at seven!",
              hintFa: "ابهام را به برداشت خودم نسبت می‌دهم.",
              sampleReplyEn: "I can’t quite tell over text. Does seven actually work for you?"
            },
            {
              partnerEn: "Sorry, that was sarcasm. I have school drop-off then.",
              hintFa: "توضیحت را می‌پذیرم و می‌توانیم به مسئله برگردیم.",
              sampleReplyEn: "Thanks for clearing that up. Would a recording be enough?"
            },
            {
              partnerEn: "I’d miss the vote on the budget, though.",
              hintFa: "ایراد پیشنهاد قبلی‌ام را پذیرفته‌ام.",
              sampleReplyEn: "Fair point. Let’s move the vote to the afternoon."
            },
            {
              partnerEn: "That would solve it. I can watch the rest later.",
              hintFa: "زمان جدید رأی‌گیری را در همین رشته پیام می‌فرستم.",
              sampleReplyEn: "I’ll post the new voting time in the thread."
            }
          ]
        },
        {
          id: "b2-11-role-2",
          labelFa: "همکار نویسندهٔ پیام",
          toneFa: "پذیرا",
          scenarioPromptFa: "این بار شما همکار نویسندهٔ پیام هستید. گفت‌وگو را با جملهٔ «Great, another meeting at seven!» آغاز کنید. در پایان راه دیگری پیشنهاد دهید.",
          turns: [
            {
              partnerEn: "I can’t quite tell over text. Does seven actually work for you?",
              hintFa: "ببخشید، کنایه بود. آن موقع باید بچه‌ها را به مدرسه برسانم.",
              sampleReplyEn: "Sorry, that was sarcasm. I have school drop-off then."
            },
            {
              partnerEn: "Thanks for clearing that up. Would a recording be enough?",
              hintFa: "ولی رأی‌گیری بودجه را از دست می‌دهم.",
              sampleReplyEn: "I’d miss the vote on the budget, though."
            },
            {
              partnerEn: "Fair point. Let’s move the vote to the afternoon.",
              hintFa: "مشکل حل می‌شود. بقیه را بعداً می‌بینم.",
              sampleReplyEn: "That would solve it. I can watch the rest later."
            }
          ]
        }
      ]
    },
    independentTask: {
      taskFa: "یک پیام مبهم دربارهٔ تغییر برنامه را با دو آهنگ بخوانید. در نقش هماهنگ‌کننده ابهام را رفع کنید و تصمیم گروه را مکتوب جمع‌بندی کنید.",
      targetMinutes: 10,
      checklistFa: [
        "دو برداشت ممکن را نشان دادم.",
        "از اتهام پرهیز کردم.",
        "حق مشارکت همکار را در راه‌حل دیدم."
      ]
    },
    notebookTemplate: {
      situation: "گفت‌وگوی نوشتاری تیم پس از سومین تغییر برنامه",
      relationship: "همکار نویسندهٔ پیام و هماهنگ‌کنندهٔ جلسه",
      goal: "روشن کردن معنای یک پیام دوپهلو بدون نسبت دادن نیت",
      naturalPhrase: "Fair point.",
      tone: "منصفانه",
      nonverbal: "برای بازخوانی پیام دو الگوی آهنگ متفاوت امتحان کنید و ببینید متن کدام تفاوت را پنهان می‌کند.",
      impliedMeaning: "ایراد پیشنهاد قبلی‌ام را پذیرفته‌ام.",
      culturalDifference: "«به‌به، باز هم جلسه» در فارسی هم می‌تواند دو معنا داشته باشد. به جای ترجمهٔ لحن، دربارهٔ نیاز عملی بپرسید.",
      exceptionsAndDiversity: "اگر پیام در جمع باعث شرمندگی می‌شود، ابتدا در گفت‌وگوی خصوصی ابهام را رفع کنید."
    }
  },
  {
    id: "b2-12",
    level: "B2",
    lessonNumber: 12,
    globalNumber: 54,
    subGroupFa: "تعامل حرفه‌ای و مرزهای اجتماعی",
    titleFa: "اعتراض مستند به هزینهٔ خدمات",
    titleEn: "Challenging a Service Charge",
    culturalThemes: [
      "consumer-culture",
      "politeness"
    ],
    situation: {
      settingFa: "گفت‌وگو با مسئول سالن پس از یک رویداد دانشجویی",
      relationshipFa: "مسئول صورتحساب سالن و نمایندهٔ انجمن دانشجویی",
      goalFa: "درخواست بررسی ردیف اضافه بر اساس توافق مکتوب",
      summaryFa: "برگهٔ چیدمان و صورتحساب دو تعداد متفاوت نشان می‌دهند. انجمن برای ثبت هزینه به نسخهٔ صحیح نیاز دارد.",
      dialogue: [
        {
          speaker: "Casey",
          roleFa: "مسئول صورتحساب سالن",
          textEn: "The invoice includes a separate setup fee.",
          translationFa: "در صورتحساب مبلغ جداگانه‌ای برای آماده‌سازی آمده است."
        },
        {
          speaker: "Jordan",
          roleFa: "نمایندهٔ انجمن دانشجویی",
          textEn: "Could you walk me through that line? Our quote included setup.",
          translationFa: "می‌شود آن ردیف را برایم توضیح دهید؟ در برآورد ما آماده‌سازی لحاظ شده بود.",
          toneNoteFa: "پیگیر"
        },
        {
          speaker: "Casey",
          roleFa: "مسئول صورتحساب سالن",
          textEn: "Standard setup, yes. Your team asked for extra tables.",
          translationFa: "آماده‌سازی معمولی بله. تیم شما میز اضافه خواسته بود."
        },
        {
          speaker: "Jordan",
          roleFa: "نمایندهٔ انجمن دانشجویی",
          textEn: "My understanding was that six tables came with the room.",
          translationFa: "برداشت من این بود که شش میز همراه سالن است.",
          toneNoteFa: "مستند و باز"
        },
        {
          speaker: "Casey",
          roleFa: "مسئول صورتحساب سالن",
          textEn: "Let me check. We billed you for eight.",
          translationFa: "اجازه دهید بررسی کنم. برای هشت میز حساب کرده‌ایم."
        },
        {
          speaker: "Jordan",
          roleFa: "نمایندهٔ انجمن دانشجویی",
          textEn: "We used six. Could we compare the setup sheet with the invoice?",
          translationFa: "ما شش میز استفاده کردیم. می‌شود برگهٔ چیدمان را با صورتحساب مقایسه کنیم؟",
          toneNoteFa: "دقیق"
        },
        {
          speaker: "Casey",
          roleFa: "مسئول صورتحساب سالن",
          textEn: "The sheet says six. I’ll send a corrected copy today.",
          translationFa: "در برگه شش نوشته. امروز نسخهٔ اصلاحی را می‌فرستم."
        },
        {
          speaker: "Jordan",
          roleFa: "نمایندهٔ انجمن دانشجویی",
          textEn: "Thanks. Please copy our treasurer so we have the same record.",
          translationFa: "ممنون. لطفاً خزانه‌دارمان را هم در رونوشت بگذارید تا سند یکسانی داشته باشیم."
        }
      ],
      observationQuestionFa: "وقتی جردن می‌گوید «walk me through»، چه انتظاری دارد؟ از جملهٔ قبل یا بعد شاهد بیاورید."
    },
    functionalPhrases: [
      {
        phraseEn: "walk me through",
        meaningFa: "مرحله‌به‌مرحله توضیح دادن",
        toneFa: "پیگیر",
        impliedMeaningFa: "می‌خواهم مبنای هزینه را پیش از اعتراض قطعی بدانم.",
        exampleEn: "Could you walk me through that line? Our quote included setup."
      },
      {
        phraseEn: "My understanding was",
        meaningFa: "برداشت من این بود",
        toneFa: "مستند و باز",
        impliedMeaningFa: "برداشتم را برای تطبیق با سند مطرح می‌کنم.",
        exampleEn: "My understanding was that six tables came with the room."
      },
      {
        phraseEn: "compare the setup sheet with the invoice",
        meaningFa: "مقایسهٔ برگهٔ چیدمان با صورتحساب",
        toneFa: "دقیق",
        impliedMeaningFa: "راهی برای آزمودن اختلاف پیشنهاد می‌کنم.",
        exampleEn: "We used six. Could we compare the setup sheet with the invoice?"
      }
    ],
    culturalContext: {
      coreNormFa: "پرسیدن دربارهٔ یک ردیف معین به طرف مقابل امکان بررسی می‌دهد. تاریخ، تعداد و نسخهٔ سند را قابل مقایسه کنید.",
      expectationsFa: "پیش از پرداخت، اختلاف عددها و گیرندهٔ نسخهٔ اصلاحی را روشن کنید.",
      nonverbalFa: "دو عدد را روی نسخه‌های جدا نشان دهید و برای خواندن سند وقت بدهید.",
      persianContrastFa: "«حساب اشتباه است» می‌تواند نقطهٔ شروع بحث باشد. بیان اینکه کدام دو عدد نمی‌خوانند مسیر بررسی را کوتاه می‌کند.",
      exceptionsFa: "ممکن است هزینه به تعداد سفارش وابسته باشد، حتی اگر تعداد مصرف کمتر بوده است. مبنای محاسبه را بپرسید.",
      quiz: [
        {
          id: "b2-12-response",
          promptEn: "The records disagree. What should the next message request?",
          promptFa: "دو سند اختلاف دارند. در پیام بعد چه بخواهید؟",
          options: [
            {
              textEn: "Just remove every fee.",
              isBest: false,
              feedbackFa: "ردیف مورد اختلاف را مشخص نمی‌کنید."
            },
            {
              textEn: "I’m sure someone lied.",
              isBest: false,
              feedbackFa: "به جای سند دربارهٔ نیت داوری می‌کنید."
            },
            {
              textEn: "Could you confirm which order the fee refers to?",
              isBest: true,
              feedbackFa: "منبع قابل بررسی می‌خواهید."
            }
          ]
        },
        {
          id: "b2-12-intent",
          promptEn: "Which expression from the exchange best conveys this intention?",
          promptFa: "کدام عبارت این منظور را می‌رساند؟ «می‌خواهم مبنای هزینه را پیش از اعتراض قطعی بدانم.»",
          options: [
            {
              textEn: "walk me through",
              isBest: true,
              feedbackFa: "مرحله‌به‌مرحله توضیح دادن — می‌خواهم مبنای هزینه را پیش از اعتراض قطعی بدانم."
            },
            {
              textEn: "My understanding was",
              isBest: false,
              feedbackFa: "برداشت من این بود — برداشتم را برای تطبیق با سند مطرح می‌کنم."
            },
            {
              textEn: "compare the setup sheet with the invoice",
              isBest: false,
              feedbackFa: "مقایسهٔ برگهٔ چیدمان با صورتحساب — راهی برای آزمودن اختلاف پیشنهاد می‌کنم."
            }
          ]
        }
      ]
    },
    pronunciation: {
      focusFa: "به پیوند آواها و تکیه در «could you walk» و «six tables» گوش دهید. یک بار آهسته و یک بار در سرعت مکالمه بگویید.",
      reductions: [
        {
          writtenEn: "could you walk",
          spokenLikeEn: "could-ja WALK",
          tipFa: "فعل اصلی را پررنگ کنید."
        },
        {
          writtenEn: "six tables",
          spokenLikeEn: "SIX tables",
          tipFa: "پایان six را پیش از صدای بعد حذف نکنید."
        }
      ],
      drillSentences: [
        "Could you walk me through that line? Our quote included setup.",
        "My understanding was that six tables came with the room.",
        "We used six. Could we compare the setup sheet with the invoice?"
      ]
    },
    roleplay: {
      instructionFa: "ابتدا بدون دیدن پاسخ نمونه به نوبت‌های طرف مقابل جواب دهید. سپس نقش‌ها را عوض کنید و با واژه‌های خودتان به توافق یا جمع‌بندی برسید.",
      roles: [
        {
          id: "b2-12-role-1",
          labelFa: "نمایندهٔ انجمن دانشجویی",
          toneFa: "پیگیر",
          scenarioPromptFa: "نقش نمایندهٔ انجمن دانشجویی را بازی کنید. هدف شما درخواست بررسی ردیف اضافه بر اساس توافق مکتوب است.",
          turns: [
            {
              partnerEn: "The invoice includes a separate setup fee.",
              hintFa: "می‌خواهم مبنای هزینه را پیش از اعتراض قطعی بدانم.",
              sampleReplyEn: "Could you walk me through that line? Our quote included setup."
            },
            {
              partnerEn: "Standard setup, yes. Your team asked for extra tables.",
              hintFa: "برداشتم را برای تطبیق با سند مطرح می‌کنم.",
              sampleReplyEn: "My understanding was that six tables came with the room."
            },
            {
              partnerEn: "Let me check. We billed you for eight.",
              hintFa: "راهی برای آزمودن اختلاف پیشنهاد می‌کنم.",
              sampleReplyEn: "We used six. Could we compare the setup sheet with the invoice?"
            },
            {
              partnerEn: "The sheet says six. I’ll send a corrected copy today.",
              hintFa: "ممنون. لطفاً خزانه‌دارمان را هم در رونوشت بگذارید تا سند یکسانی داشته باشیم.",
              sampleReplyEn: "Thanks. Please copy our treasurer so we have the same record."
            }
          ]
        },
        {
          id: "b2-12-role-2",
          labelFa: "مسئول صورتحساب سالن",
          toneFa: "مستند و باز",
          scenarioPromptFa: "این بار شما مسئول صورتحساب سالن هستید. گفت‌وگو را با جملهٔ «The invoice includes a separate setup fee.» آغاز کنید. در پایان راه دیگری پیشنهاد دهید.",
          turns: [
            {
              partnerEn: "Could you walk me through that line? Our quote included setup.",
              hintFa: "آماده‌سازی معمولی بله. تیم شما میز اضافه خواسته بود.",
              sampleReplyEn: "Standard setup, yes. Your team asked for extra tables."
            },
            {
              partnerEn: "My understanding was that six tables came with the room.",
              hintFa: "اجازه دهید بررسی کنم. برای هشت میز حساب کرده‌ایم.",
              sampleReplyEn: "Let me check. We billed you for eight."
            },
            {
              partnerEn: "We used six. Could we compare the setup sheet with the invoice?",
              hintFa: "در برگه شش نوشته. امروز نسخهٔ اصلاحی را می‌فرستم.",
              sampleReplyEn: "The sheet says six. I’ll send a corrected copy today."
            }
          ]
        }
      ]
    },
    independentTask: {
      taskFa: "دو رسید فرضی برای کرایهٔ تجهیزات با تعداد متفاوت مقایسه کنید. پاسخ مسئول را بازگو و یک ایمیل پیگیری شفاهی تنظیم کنید.",
      targetMinutes: 10,
      checklistFa: [
        "سند و تعداد را نام بردم.",
        "یک احتمال دیگر را بررسی کردم.",
        "گیرنده و موعد پاسخ را مشخص کردم."
      ]
    },
    notebookTemplate: {
      situation: "گفت‌وگو با مسئول سالن پس از یک رویداد دانشجویی",
      relationship: "مسئول صورتحساب سالن و نمایندهٔ انجمن دانشجویی",
      goal: "درخواست بررسی ردیف اضافه بر اساس توافق مکتوب",
      naturalPhrase: "walk me through",
      tone: "پیگیر",
      nonverbal: "دو عدد را روی نسخه‌های جدا نشان دهید و برای خواندن سند وقت بدهید.",
      impliedMeaning: "می‌خواهم مبنای هزینه را پیش از اعتراض قطعی بدانم.",
      culturalDifference: "«حساب اشتباه است» می‌تواند نقطهٔ شروع بحث باشد. بیان اینکه کدام دو عدد نمی‌خوانند مسیر بررسی را کوتاه می‌کند.",
      exceptionsAndDiversity: "ممکن است هزینه به تعداد سفارش وابسته باشد، حتی اگر تعداد مصرف کمتر بوده است. مبنای محاسبه را بپرسید."
    }
  },
  {
    id: "b2-13",
    level: "B2",
    lessonNumber: 13,
    globalNumber: 55,
    subGroupFa: "تعامل حرفه‌ای و مرزهای اجتماعی",
    titleFa: "بیان سهم افراد در پروژهٔ گروهی",
    titleEn: "Giving Credit in a Group Project",
    culturalThemes: [
      "academic-culture",
      "work-culture"
    ],
    situation: {
      settingFa: "تمرین ارائهٔ پژوهش در آزمایشگاه دانشگاه",
      relationshipFa: "ارائه‌دهندهٔ اصلی و همکار تحلیل داده",
      goalFa: "اصلاح نحوهٔ نسبت دادن ایده و اجرا پیش از ارائه",
      summaryFa: "در پیش‌نویس ارائه چند مرحله از پژوهش به نام یک نفر آمده است. گروه می‌خواهد زیرنویس‌ها را بازنویسی کند.",
      dialogue: [
        {
          speaker: "Casey",
          roleFa: "ارائه‌دهندهٔ اصلی",
          textEn: "I’ll say I designed the survey and ran the analysis.",
          translationFa: "می‌گویم که پرسش‌نامه را طراحی و تحلیل را اجرا کردم."
        },
        {
          speaker: "Jordan",
          roleFa: "همکار تحلیل داده",
          textEn: "Could we be more specific about who did what?",
          translationFa: "می‌شود دقیق‌تر بگوییم هر کس چه کاری انجام داده؟",
          toneNoteFa: "منصفانه"
        },
        {
          speaker: "Casey",
          roleFa: "ارائه‌دهندهٔ اصلی",
          textEn: "Sure. You cleaned the data, right?",
          translationFa: "حتماً. تو داده‌ها را پاک‌سازی کردی، درست است؟"
        },
        {
          speaker: "Jordan",
          roleFa: "همکار تحلیل داده",
          textEn: "I did, and I also built the model. Priya tested it independently.",
          translationFa: "بله، مدل را هم من ساختم. پریا مستقل از من آن را آزمود.",
          toneNoteFa: "مستند"
        },
        {
          speaker: "Casey",
          roleFa: "ارائه‌دهندهٔ اصلی",
          textEn: "Good catch. Should we add a slide with all three names?",
          translationFa: "خوب شد گفتی. یک اسلاید با هر سه نام اضافه کنیم؟"
        },
        {
          speaker: "Jordan",
          roleFa: "همکار تحلیل داده",
          textEn: "That’s a start. Could we label each contribution under the relevant figure?",
          translationFa: "شروع خوبی است. می‌شود زیر هر نمودار سهم افراد را مشخص کنیم؟",
          toneNoteFa: "موافق با قید"
        },
        {
          speaker: "Casey",
          roleFa: "ارائه‌دهندهٔ اصلی",
          textEn: "Yes, and I’ll ask Priya to check the wording.",
          translationFa: "بله، از پریا هم می‌خواهم متن را بررسی کند."
        },
        {
          speaker: "Jordan",
          roleFa: "همکار تحلیل داده",
          textEn: "I’ll send you the model description so the caption stays short.",
          translationFa: "شرح مدل را برایت می‌فرستم تا زیرنویس کوتاه بماند."
        }
      ],
      observationQuestionFa: "وقتی جردن می‌گوید «tested it independently»، چه انتظاری دارد؟ از جملهٔ قبل یا بعد شاهد بیاورید."
    },
    functionalPhrases: [
      {
        phraseEn: "who did what",
        meaningFa: "چه کسی چه کاری کرد",
        toneFa: "منصفانه",
        impliedMeaningFa: "می‌خواهم نقش‌ها به‌روشنی از هم جدا شوند.",
        exampleEn: "Could we be more specific about who did what?"
      },
      {
        phraseEn: "tested it independently",
        meaningFa: "آن را به‌طور مستقل آزمود",
        toneFa: "مستند",
        impliedMeaningFa: "نقش بازبینی همکار سوم هم باید دیده شود.",
        exampleEn: "I did, and I also built the model. Priya tested it independently."
      },
      {
        phraseEn: "That’s a start.",
        meaningFa: "شروع خوبی است.",
        toneFa: "موافق با قید",
        impliedMeaningFa: "پیشنهاد مفید است و هنوز جای تکمیل دارد.",
        exampleEn: "That’s a start. Could we label each contribution under the relevant figure?"
      }
    ],
    culturalContext: {
      coreNormFa: "ذکر نام‌ها با شرح سهم افراد فرق دارد. فعل‌هایی مانند designed و tested تقسیم کار را برای شنونده روشن می‌کنند.",
      expectationsFa: "پیش از نمایش نام همکار، متن توضیح نقش او را برای بازبینی بفرستید.",
      nonverbalFa: "روی اسلاید به نمودار مربوط اشاره کنید تا بحث شخصی نشود.",
      persianContrastFa: "ضمیر «ما» در هر دو زبان نشانهٔ کار جمعی است. هنگام توضیح مسئولیت، هر فعل را به فرد مربوط پیوند دهید.",
      exceptionsFa: "گروه‌های پژوهشی قراردادهای متفاوتی برای معرفی مشارکت دارند. واژه‌ها را با اعضا هماهنگ کنید.",
      quiz: [
        {
          id: "b2-13-response",
          promptEn: "A teammate’s work is missing from the slide. What do you suggest?",
          promptFa: "سهم یکی از همکاران جا افتاده است. چه پیشنهاد می‌دهید؟",
          options: [
            {
              textEn: "Everyone knows who helped.",
              isBest: false,
              feedbackFa: "مخاطب بیرونی ممکن است نداند."
            },
            {
              textEn: "Just put my name first.",
              isBest: false,
              feedbackFa: "دربارهٔ سهم حذف‌شده کاری نمی‌کنید."
            },
            {
              textEn: "Let’s add who validated the model and check with them.",
              isBest: true,
              feedbackFa: "کار دقیق و تأیید همکار را در نظر می‌گیرید."
            }
          ]
        },
        {
          id: "b2-13-intent",
          promptEn: "Which expression from the exchange best conveys this intention?",
          promptFa: "کدام عبارت این منظور را می‌رساند؟ «نقش بازبینی همکار سوم هم باید دیده شود.»",
          options: [
            {
              textEn: "who did what",
              isBest: false,
              feedbackFa: "چه کسی چه کاری کرد — می‌خواهم نقش‌ها به‌روشنی از هم جدا شوند."
            },
            {
              textEn: "tested it independently",
              isBest: true,
              feedbackFa: "آن را به‌طور مستقل آزمود — نقش بازبینی همکار سوم هم باید دیده شود."
            },
            {
              textEn: "That’s a start.",
              isBest: false,
              feedbackFa: "شروع خوبی است. — پیشنهاد مفید است و هنوز جای تکمیل دارد."
            }
          ]
        }
      ]
    },
    pronunciation: {
      focusFa: "به پیوند آواها و تکیه در «built the model» و «tested it» گوش دهید. یک بار آهسته و یک بار در سرعت مکالمه بگویید.",
      reductions: [
        {
          writtenEn: "built the model",
          spokenLikeEn: "BUILT the model",
          tipFa: "با تکیه بر فعل، ساخت را از آزمون جدا کنید."
        },
        {
          writtenEn: "tested it",
          spokenLikeEn: "test-ed‿it",
          tipFa: "هجای پایانی tested را به it پیوند دهید."
        }
      ],
      drillSentences: [
        "Could we be more specific about who did what?",
        "I did, and I also built the model. Priya tested it independently.",
        "That’s a start. Could we label each contribution under the relevant figure?"
      ]
    },
    roleplay: {
      instructionFa: "ابتدا بدون دیدن پاسخ نمونه به نوبت‌های طرف مقابل جواب دهید. سپس نقش‌ها را عوض کنید و با واژه‌های خودتان به توافق یا جمع‌بندی برسید.",
      roles: [
        {
          id: "b2-13-role-1",
          labelFa: "همکار تحلیل داده",
          toneFa: "منصفانه",
          scenarioPromptFa: "نقش همکار تحلیل داده را بازی کنید. هدف شما اصلاح نحوهٔ نسبت دادن ایده و اجرا پیش از ارائه است.",
          turns: [
            {
              partnerEn: "I’ll say I designed the survey and ran the analysis.",
              hintFa: "می‌خواهم نقش‌ها به‌روشنی از هم جدا شوند.",
              sampleReplyEn: "Could we be more specific about who did what?"
            },
            {
              partnerEn: "Sure. You cleaned the data, right?",
              hintFa: "نقش بازبینی همکار سوم هم باید دیده شود.",
              sampleReplyEn: "I did, and I also built the model. Priya tested it independently."
            },
            {
              partnerEn: "Good catch. Should we add a slide with all three names?",
              hintFa: "پیشنهاد مفید است و هنوز جای تکمیل دارد.",
              sampleReplyEn: "That’s a start. Could we label each contribution under the relevant figure?"
            },
            {
              partnerEn: "Yes, and I’ll ask Priya to check the wording.",
              hintFa: "شرح مدل را برایت می‌فرستم تا زیرنویس کوتاه بماند.",
              sampleReplyEn: "I’ll send you the model description so the caption stays short."
            }
          ]
        },
        {
          id: "b2-13-role-2",
          labelFa: "ارائه‌دهندهٔ اصلی",
          toneFa: "مستند",
          scenarioPromptFa: "این بار شما ارائه‌دهندهٔ اصلی هستید. گفت‌وگو را با جملهٔ «I’ll say I designed the survey and ran the analysis.» آغاز کنید. در پایان راه دیگری پیشنهاد دهید.",
          turns: [
            {
              partnerEn: "Could we be more specific about who did what?",
              hintFa: "حتماً. تو داده‌ها را پاک‌سازی کردی، درست است؟",
              sampleReplyEn: "Sure. You cleaned the data, right?"
            },
            {
              partnerEn: "I did, and I also built the model. Priya tested it independently.",
              hintFa: "خوب شد گفتی. یک اسلاید با هر سه نام اضافه کنیم؟",
              sampleReplyEn: "Good catch. Should we add a slide with all three names?"
            },
            {
              partnerEn: "That’s a start. Could we label each contribution under the relevant figure?",
              hintFa: "بله، از پریا هم می‌خواهم متن را بررسی کند.",
              sampleReplyEn: "Yes, and I’ll ask Priya to check the wording."
            }
          ]
        }
      ]
    },
    independentTask: {
      taskFa: "اسلایدی برای تیم سه‌نفره معرفی کنید. یکی از اعضا تقسیم کار را اصلاح می‌کند. نسخهٔ نهایی را با سه فعل دقیق بازگو کنید.",
      targetMinutes: 10,
      checklistFa: [
        "ایده را از اجرا جدا کردم.",
        "اصلاح را پذیرفتم.",
        "برای بازبینی رضایت گرفتم."
      ]
    },
    notebookTemplate: {
      situation: "تمرین ارائهٔ پژوهش در آزمایشگاه دانشگاه",
      relationship: "ارائه‌دهندهٔ اصلی و همکار تحلیل داده",
      goal: "اصلاح نحوهٔ نسبت دادن ایده و اجرا پیش از ارائه",
      naturalPhrase: "tested it independently",
      tone: "مستند",
      nonverbal: "روی اسلاید به نمودار مربوط اشاره کنید تا بحث شخصی نشود.",
      impliedMeaning: "نقش بازبینی همکار سوم هم باید دیده شود.",
      culturalDifference: "ضمیر «ما» در هر دو زبان نشانهٔ کار جمعی است. هنگام توضیح مسئولیت، هر فعل را به فرد مربوط پیوند دهید.",
      exceptionsAndDiversity: "گروه‌های پژوهشی قراردادهای متفاوتی برای معرفی مشارکت دارند. واژه‌ها را با اعضا هماهنگ کنید."
    }
  },
  {
    id: "b2-14",
    level: "B2",
    lessonNumber: 14,
    globalNumber: 56,
    subGroupFa: "تعامل حرفه‌ای و مرزهای اجتماعی",
    titleFa: "اظهارنظر در نشست محله",
    titleEn: "Speaking Up at a Neighborhood Meeting",
    culturalThemes: [
      "civic-institutions",
      "social-relations"
    ],
    situation: {
      settingFa: "نشست عمومی دربارهٔ باغچهٔ محله با زمان محدود برای هر نفر",
      relationshipFa: "تسهیلگر نشست و ساکن حامی دسترسی همگانی",
      goalFa: "ثبت مسئله و ارائهٔ پیشنهاد قابل بررسی",
      summaryFa: "در آخرین نوبت جلسه، ساکنی مسئلهٔ پله‌های ورودی را مطرح می‌کند. مسئول جلسه برای ساخت ورودی تازه بودجه ندارد.",
      dialogue: [
        {
          speaker: "Casey",
          roleFa: "تسهیلگر نشست",
          textEn: "We have time for one more comment on the garden plan.",
          translationFa: "برای یک نظر دیگر دربارهٔ طرح باغچه وقت داریم."
        },
        {
          speaker: "Jordan",
          roleFa: "ساکن حامی دسترسی همگانی",
          textEn: "I’d like to flag an access issue near the south gate.",
          translationFa: "می‌خواهم مسئلهٔ دسترسی کنار در جنوبی را مطرح کنم.",
          toneNoteFa: "متمرکز"
        },
        {
          speaker: "Casey",
          roleFa: "تسهیلگر نشست",
          textEn: "Are you referring to the steps or the opening hours?",
          translationFa: "منظورتان پله‌هاست یا ساعت باز بودن؟"
        },
        {
          speaker: "Jordan",
          roleFa: "ساکن حامی دسترسی همگانی",
          textEn: "The steps. Two neighbors told me they can’t get their carts up them.",
          translationFa: "پله‌ها. دو همسایه گفتند نمی‌توانند چرخ خریدشان را بالا ببرند.",
          toneNoteFa: "محدود به شواهد"
        },
        {
          speaker: "Casey",
          roleFa: "تسهیلگر نشست",
          textEn: "We haven’t budgeted for a new entrance.",
          translationFa: "برای ورودی جدید بودجه‌ای نگذاشته‌ایم."
        },
        {
          speaker: "Jordan",
          roleFa: "ساکن حامی دسترسی همگانی",
          textEn: "Could we start by mapping a step-free route through the east gate?",
          translationFa: "می‌توانیم اول مسیری بدون پله از در شرقی مشخص کنیم؟",
          toneNoteFa: "عمل‌گرا"
        },
        {
          speaker: "Casey",
          roleFa: "تسهیلگر نشست",
          textEn: "We can add that to Saturday’s walk-through.",
          translationFa: "می‌توانیم آن را به بازدید شنبه اضافه کنیم."
        },
        {
          speaker: "Jordan",
          roleFa: "ساکن حامی دسترسی همگانی",
          textEn: "Could the notes reflect that? I’d be happy to join.",
          translationFa: "می‌شود در صورت‌جلسه بیاید؟ خوشحال می‌شوم همراه شوم."
        }
      ],
      observationQuestionFa: "وقتی جردن می‌گوید «start by mapping»، چه انتظاری دارد؟ از جملهٔ قبل یا بعد شاهد بیاورید."
    },
    functionalPhrases: [
      {
        phraseEn: "flag an access issue",
        meaningFa: "توجه دادن به مسئلهٔ دسترسی",
        toneFa: "متمرکز",
        impliedMeaningFa: "نیاز دارم گروه این مشکل را در بررسی خود بگنجاند.",
        exampleEn: "I’d like to flag an access issue near the south gate."
      },
      {
        phraseEn: "Two neighbors told me",
        meaningFa: "دو همسایه به من گفتند",
        toneFa: "محدود به شواهد",
        impliedMeaningFa: "از طرف کل محله ادعایی نمی‌کنم.",
        exampleEn: "The steps. Two neighbors told me they can’t get their carts up them."
      },
      {
        phraseEn: "start by mapping",
        meaningFa: "با مشخص کردن مسیر شروع کردن",
        toneFa: "عمل‌گرا",
        impliedMeaningFa: "پیش از تغییر پرهزینه یک اقدام اولیه پیشنهاد می‌دهم.",
        exampleEn: "Could we start by mapping a step-free route through the east gate?"
      }
    ],
    culturalContext: {
      coreNormFa: "در زمان کوتاه جلسه، درخواست را از روایت تجربه جدا کنید و آنچه را شنیده‌اید به همه تعمیم ندهید.",
      expectationsFa: "پیشنهادی متناسب با اختیارات گروه بدهید و وجود راه جایگزین را پیش از بازدید قطعی ندانید.",
      nonverbalFa: "رو به گرداننده صحبت کنید و با دیدن علامت پایان وقت درخواست را جمع‌بندی کنید.",
      persianContrastFa: "برخلاف گپ طولانی همسایه‌ها، در جلسهٔ زمان‌دار بهتر است موضوع را پیش از پیشینهٔ آن بگویید.",
      exceptionsFa: "نحوهٔ ثبت نظر در نشست‌ها یکسان نیست. از مسئول همان جلسه روش پیگیری را بپرسید.",
      quiz: [
        {
          id: "b2-14-response",
          promptEn: "You have ten seconds left. How do you finish?",
          promptFa: "ده ثانیه وقت دارید. چگونه تمام می‌کنید؟",
          options: [
            {
              textEn: "Let me start with how I moved here.",
              isBest: false,
              feedbackFa: "برای شرح پیشینه زمانی نمانده است."
            },
            {
              textEn: "Everyone in town demands a new gate.",
              isBest: false,
              feedbackFa: "دامنهٔ شواهد را بیش از حد گسترش می‌دهید."
            },
            {
              textEn: "Please include the east gate in Saturday’s review.",
              isBest: true,
              feedbackFa: "یک اقدام و زمان مشخص باقی می‌گذارید."
            }
          ]
        },
        {
          id: "b2-14-intent",
          promptEn: "Which expression from the exchange best conveys this intention?",
          promptFa: "کدام عبارت این منظور را می‌رساند؟ «پیش از تغییر پرهزینه یک اقدام اولیه پیشنهاد می‌دهم.»",
          options: [
            {
              textEn: "flag an access issue",
              isBest: false,
              feedbackFa: "توجه دادن به مسئلهٔ دسترسی — نیاز دارم گروه این مشکل را در بررسی خود بگنجاند."
            },
            {
              textEn: "Two neighbors told me",
              isBest: false,
              feedbackFa: "دو همسایه به من گفتند — از طرف کل محله ادعایی نمی‌کنم."
            },
            {
              textEn: "start by mapping",
              isBest: true,
              feedbackFa: "با مشخص کردن مسیر شروع کردن — پیش از تغییر پرهزینه یک اقدام اولیه پیشنهاد می‌دهم."
            }
          ]
        }
      ]
    },
    pronunciation: {
      focusFa: "به پیوند آواها و تکیه در «south gate» و «add that to» گوش دهید. یک بار آهسته و یک بار در سرعت مکالمه بگویید.",
      reductions: [
        {
          writtenEn: "south gate",
          spokenLikeEn: "SOUTH gate",
          tipFa: "صدای آخر south را پیش از g نگه دارید."
        },
        {
          writtenEn: "add that to",
          spokenLikeEn: "ADD that tə",
          tipFa: "to را سبک کنید تا تکیه روی اقدام بماند."
        }
      ],
      drillSentences: [
        "I’d like to flag an access issue near the south gate.",
        "The steps. Two neighbors told me they can’t get their carts up them.",
        "Could we start by mapping a step-free route through the east gate?"
      ]
    },
    roleplay: {
      instructionFa: "ابتدا بدون دیدن پاسخ نمونه به نوبت‌های طرف مقابل جواب دهید. سپس نقش‌ها را عوض کنید و با واژه‌های خودتان به توافق یا جمع‌بندی برسید.",
      roles: [
        {
          id: "b2-14-role-1",
          labelFa: "ساکن حامی دسترسی همگانی",
          toneFa: "متمرکز",
          scenarioPromptFa: "نقش ساکن حامی دسترسی همگانی را بازی کنید. هدف شما ثبت مسئله و ارائهٔ پیشنهاد قابل بررسی است.",
          turns: [
            {
              partnerEn: "We have time for one more comment on the garden plan.",
              hintFa: "نیاز دارم گروه این مشکل را در بررسی خود بگنجاند.",
              sampleReplyEn: "I’d like to flag an access issue near the south gate."
            },
            {
              partnerEn: "Are you referring to the steps or the opening hours?",
              hintFa: "از طرف کل محله ادعایی نمی‌کنم.",
              sampleReplyEn: "The steps. Two neighbors told me they can’t get their carts up them."
            },
            {
              partnerEn: "We haven’t budgeted for a new entrance.",
              hintFa: "پیش از تغییر پرهزینه یک اقدام اولیه پیشنهاد می‌دهم.",
              sampleReplyEn: "Could we start by mapping a step-free route through the east gate?"
            },
            {
              partnerEn: "We can add that to Saturday’s walk-through.",
              hintFa: "می‌شود در صورت‌جلسه بیاید؟ خوشحال می‌شوم همراه شوم.",
              sampleReplyEn: "Could the notes reflect that? I’d be happy to join."
            }
          ]
        },
        {
          id: "b2-14-role-2",
          labelFa: "تسهیلگر نشست",
          toneFa: "محدود به شواهد",
          scenarioPromptFa: "این بار شما تسهیلگر نشست هستید. گفت‌وگو را با جملهٔ «We have time for one more comment on the garden plan.» آغاز کنید. در پایان راه دیگری پیشنهاد دهید.",
          turns: [
            {
              partnerEn: "I’d like to flag an access issue near the south gate.",
              hintFa: "منظورتان پله‌هاست یا ساعت باز بودن؟",
              sampleReplyEn: "Are you referring to the steps or the opening hours?"
            },
            {
              partnerEn: "The steps. Two neighbors told me they can’t get their carts up them.",
              hintFa: "برای ورودی جدید بودجه‌ای نگذاشته‌ایم.",
              sampleReplyEn: "We haven’t budgeted for a new entrance."
            },
            {
              partnerEn: "Could we start by mapping a step-free route through the east gate?",
              hintFa: "می‌توانیم آن را به بازدید شنبه اضافه کنیم.",
              sampleReplyEn: "We can add that to Saturday’s walk-through."
            }
          ]
        }
      ]
    },
    independentTask: {
      taskFa: "برای نشست محله یک نظر نودثانیه‌ای دربارهٔ جای دوچرخه آماده کنید. به اعتراض کمبود جا پاسخ بدهید و جمع‌بندی را در ده ثانیه بگویید.",
      targetMinutes: 10,
      checklistFa: [
        "تعداد گزارش‌ها را دقیق گفتم.",
        "هزینهٔ پیشنهاد را در نظر گرفتم.",
        "پیگیری را به روز معین وصل کردم."
      ]
    },
    notebookTemplate: {
      situation: "نشست عمومی دربارهٔ باغچهٔ محله با زمان محدود برای هر نفر",
      relationship: "تسهیلگر نشست و ساکن حامی دسترسی همگانی",
      goal: "ثبت مسئله و ارائهٔ پیشنهاد قابل بررسی",
      naturalPhrase: "start by mapping",
      tone: "عمل‌گرا",
      nonverbal: "رو به گرداننده صحبت کنید و با دیدن علامت پایان وقت درخواست را جمع‌بندی کنید.",
      impliedMeaning: "پیش از تغییر پرهزینه یک اقدام اولیه پیشنهاد می‌دهم.",
      culturalDifference: "برخلاف گپ طولانی همسایه‌ها، در جلسهٔ زمان‌دار بهتر است موضوع را پیش از پیشینهٔ آن بگویید.",
      exceptionsAndDiversity: "نحوهٔ ثبت نظر در نشست‌ها یکسان نیست. از مسئول همان جلسه روش پیگیری را بپرسید."
    }
  },
  {
    id: "b2-15",
    level: "B2",
    lessonNumber: 15,
    globalNumber: 57,
    subGroupFa: "تعامل حرفه‌ای و مرزهای اجتماعی",
    titleFa: "ملاحظهٔ ترجیحات مهمان سر میز",
    titleEn: "Making Space at a Dinner Table",
    culturalThemes: [
      "food-family",
      "privacy"
    ],
    situation: {
      settingFa: "شام گروهی همکاران در خانهٔ میزبان",
      relationshipFa: "میزبان کنجکاو و مهمانی با ترجیح شخصی دربارهٔ نوشیدنی",
      goalFa: "رد پیشنهاد تکراری بدون افشای دلیل شخصی",
      summaryFa: "میزبان نوشیدنی ویژه‌ای پیشنهاد می‌دهد. مهمان می‌خواهد انتخابش را حفظ کند و بحث به زندگی شخصی‌اش کشیده نشود.",
      dialogue: [
        {
          speaker: "Casey",
          roleFa: "میزبان کنجکاو",
          textEn: "Can I pour you a glass of wine?",
          translationFa: "می‌توانم برایتان یک لیوان شراب بریزم؟"
        },
        {
          speaker: "Jordan",
          roleFa: "مهمانی با ترجیح شخصی دربارهٔ نوشیدنی",
          textEn: "Thanks, I’ll stick with sparkling water tonight.",
          translationFa: "ممنون، امشب همان آب گازدار را می‌خورم.",
          toneNoteFa: "گرم و قطعی"
        },
        {
          speaker: "Casey",
          roleFa: "میزبان کنجکاو",
          textEn: "Are you sure? We opened this one for the occasion.",
          translationFa: "مطمئنید؟ این را مخصوص امشب باز کرده‌ایم."
        },
        {
          speaker: "Jordan",
          roleFa: "مهمانی با ترجیح شخصی دربارهٔ نوشیدنی",
          textEn: "That’s thoughtful of you. Water’s perfect for me.",
          translationFa: "لطف دارید. آب برای من عالی است.",
          toneNoteFa: "قدردان"
        },
        {
          speaker: "Casey",
          roleFa: "میزبان کنجکاو",
          textEn: "Is there a story behind that?",
          translationFa: "دلیل خاصی پشت این انتخاب است؟"
        },
        {
          speaker: "Jordan",
          roleFa: "مهمانی با ترجیح شخصی دربارهٔ نوشیدنی",
          textEn: "I’d rather not get into it. How did you make this dressing?",
          translationFa: "ترجیح می‌دهم واردش نشوم. این سس را چطور درست کردید؟",
          toneNoteFa: "محترمانه و محکم"
        },
        {
          speaker: "Casey",
          roleFa: "میزبان کنجکاو",
          textEn: "Of course. It’s lemon, olive oil and a little mint.",
          translationFa: "حتماً. لیمو و روغن زیتون و کمی نعناع است."
        },
        {
          speaker: "Jordan",
          roleFa: "مهمانی با ترجیح شخصی دربارهٔ نوشیدنی",
          textEn: "The mint really comes through. May I have the recipe?",
          translationFa: "طعم نعناع کاملاً پیداست. می‌شود دستورش را داشته باشم؟"
        }
      ],
      observationQuestionFa: "وقتی جردن می‌گوید «I’ll stick with»، چه انتظاری دارد؟ از جملهٔ قبل یا بعد شاهد بیاورید."
    },
    functionalPhrases: [
      {
        phraseEn: "I’ll stick with",
        meaningFa: "همان را انتخاب می‌کنم",
        toneFa: "گرم و قطعی",
        impliedMeaningFa: "از گزینهٔ فعلی راضی‌ام و جایگزین نمی‌خواهم.",
        exampleEn: "Thanks, I’ll stick with sparkling water tonight."
      },
      {
        phraseEn: "That’s thoughtful of you.",
        meaningFa: "ممنون که به فکرم بودید.",
        toneFa: "قدردان",
        impliedMeaningFa: "محبت میزبان را می‌پذیرم و انتخابم را حفظ می‌کنم.",
        exampleEn: "That’s thoughtful of you. Water’s perfect for me."
      },
      {
        phraseEn: "I’d rather not get into it.",
        meaningFa: "ترجیح می‌دهم درباره‌اش حرف نزنم.",
        toneFa: "محترمانه و محکم",
        impliedMeaningFa: "گفت‌وگو در این موضوع برایم کافی است.",
        exampleEn: "I’d rather not get into it. How did you make this dressing?"
      }
    ],
    culturalContext: {
      coreNormFa: "تشکر از توجه میزبان شما را ملزم به توضیح انتخاب شخصی نمی‌کند. معرفی موضوع مشترک دیگر به ادامهٔ ارتباط کمک می‌کند.",
      expectationsFa: "پس از پاسخ منفی، سؤال بعدی را دربارهٔ گزینهٔ انتخاب‌شده بپرسید.",
      nonverbalFa: "با اشاره به لیوان خود انتخاب را روشن کنید و سپس رو به جمع برگردید.",
      persianContrastFa: "اصرار به پذیرایی در بعضی خانواده‌های ایرانی محبت تلقی می‌شود. از روی نخستین پاسخ دربارهٔ نیاز به تعارف دوباره نتیجه نگیرید.",
      exceptionsFa: "شدت صراحت به رابطه وابسته است. پس از یک پاسخ روشن، ترجیح مهمان را محترم بشمارید.",
      quiz: [
        {
          id: "b2-15-response",
          promptEn: "You are the host now. How do you respond to a clear refusal?",
          promptFa: "این‌بار میزبانید. به پاسخ منفی روشن چه می‌گویید؟",
          options: [
            {
              textEn: "Should I tell everyone why you said no?",
              isBest: false,
              feedbackFa: "موضوع خصوصی را وارد جمع می‌کنید."
            },
            {
              textEn: "Of course. Would you like some ice with your water?",
              isBest: true,
              feedbackFa: "به گزینهٔ انتخابی مهمان می‌پردازید."
            },
            {
              textEn: "Just a little. You’ll love it.",
              isBest: false,
              feedbackFa: "مرز روشن را دوباره به چالش می‌کشید."
            }
          ]
        },
        {
          id: "b2-15-intent",
          promptEn: "Which expression from the exchange best conveys this intention?",
          promptFa: "کدام عبارت این منظور را می‌رساند؟ «از گزینهٔ فعلی راضی‌ام و جایگزین نمی‌خواهم.»",
          options: [
            {
              textEn: "I’ll stick with",
              isBest: true,
              feedbackFa: "همان را انتخاب می‌کنم — از گزینهٔ فعلی راضی‌ام و جایگزین نمی‌خواهم."
            },
            {
              textEn: "That’s thoughtful of you.",
              isBest: false,
              feedbackFa: "ممنون که به فکرم بودید. — محبت میزبان را می‌پذیرم و انتخابم را حفظ می‌کنم."
            },
            {
              textEn: "I’d rather not get into it.",
              isBest: false,
              feedbackFa: "ترجیح می‌دهم درباره‌اش حرف نزنم. — گفت‌وگو در این موضوع برایم کافی است."
            }
          ]
        }
      ]
    },
    pronunciation: {
      focusFa: "به پیوند آواها و تکیه در «stick with» و «get into it» گوش دهید. یک بار آهسته و یک بار در سرعت مکالمه بگویید.",
      reductions: [
        {
          writtenEn: "stick with",
          spokenLikeEn: "STICK with",
          tipFa: "بر ثابت ماندن انتخاب تکیه کنید."
        },
        {
          writtenEn: "get into it",
          spokenLikeEn: "get‿IN-to‿it",
          tipFa: "واژه‌ها را پیوسته بخوانید، سپس پیش از تغییر موضوع مکث کنید."
        }
      ],
      drillSentences: [
        "Thanks, I’ll stick with sparkling water tonight.",
        "That’s thoughtful of you. Water’s perfect for me.",
        "I’d rather not get into it. How did you make this dressing?"
      ]
    },
    roleplay: {
      instructionFa: "ابتدا بدون دیدن پاسخ نمونه به نوبت‌های طرف مقابل جواب دهید. سپس نقش‌ها را عوض کنید و با واژه‌های خودتان به توافق یا جمع‌بندی برسید.",
      roles: [
        {
          id: "b2-15-role-1",
          labelFa: "مهمانی با ترجیح شخصی دربارهٔ نوشیدنی",
          toneFa: "گرم و قطعی",
          scenarioPromptFa: "نقش مهمانی با ترجیح شخصی دربارهٔ نوشیدنی را بازی کنید. هدف شما رد پیشنهاد تکراری بدون افشای دلیل شخصی است.",
          turns: [
            {
              partnerEn: "Can I pour you a glass of wine?",
              hintFa: "از گزینهٔ فعلی راضی‌ام و جایگزین نمی‌خواهم.",
              sampleReplyEn: "Thanks, I’ll stick with sparkling water tonight."
            },
            {
              partnerEn: "Are you sure? We opened this one for the occasion.",
              hintFa: "محبت میزبان را می‌پذیرم و انتخابم را حفظ می‌کنم.",
              sampleReplyEn: "That’s thoughtful of you. Water’s perfect for me."
            },
            {
              partnerEn: "Is there a story behind that?",
              hintFa: "گفت‌وگو در این موضوع برایم کافی است.",
              sampleReplyEn: "I’d rather not get into it. How did you make this dressing?"
            },
            {
              partnerEn: "Of course. It’s lemon, olive oil and a little mint.",
              hintFa: "طعم نعناع کاملاً پیداست. می‌شود دستورش را داشته باشم؟",
              sampleReplyEn: "The mint really comes through. May I have the recipe?"
            }
          ]
        },
        {
          id: "b2-15-role-2",
          labelFa: "میزبان کنجکاو",
          toneFa: "قدردان",
          scenarioPromptFa: "این بار شما میزبان کنجکاو هستید. گفت‌وگو را با جملهٔ «Can I pour you a glass of wine?» آغاز کنید. در پایان راه دیگری پیشنهاد دهید.",
          turns: [
            {
              partnerEn: "Thanks, I’ll stick with sparkling water tonight.",
              hintFa: "مطمئنید؟ این را مخصوص امشب باز کرده‌ایم.",
              sampleReplyEn: "Are you sure? We opened this one for the occasion."
            },
            {
              partnerEn: "That’s thoughtful of you. Water’s perfect for me.",
              hintFa: "دلیل خاصی پشت این انتخاب است؟",
              sampleReplyEn: "Is there a story behind that?"
            },
            {
              partnerEn: "I’d rather not get into it. How did you make this dressing?",
              hintFa: "حتماً. لیمو و روغن زیتون و کمی نعناع است.",
              sampleReplyEn: "Of course. It’s lemon, olive oil and a little mint."
            }
          ]
        }
      ]
    },
    independentTask: {
      taskFa: "در یک مهمانی غذای دیگری به شما پیشنهاد می‌شود. سه مرحلهٔ تشکر، تکرار انتخاب و تغییر موضوع را اجرا کنید. سپس میزبان شوید و به پاسخ منفی احترام بگذارید.",
      targetMinutes: 10,
      checklistFa: [
        "تشکر را از پذیرش جدا کردم.",
        "دلیل شخصی نساختم.",
        "گفت‌وگو را به موضوع مشترک بردم."
      ]
    },
    notebookTemplate: {
      situation: "شام گروهی همکاران در خانهٔ میزبان",
      relationship: "میزبان کنجکاو و مهمانی با ترجیح شخصی دربارهٔ نوشیدنی",
      goal: "رد پیشنهاد تکراری بدون افشای دلیل شخصی",
      naturalPhrase: "I’ll stick with",
      tone: "گرم و قطعی",
      nonverbal: "با اشاره به لیوان خود انتخاب را روشن کنید و سپس رو به جمع برگردید.",
      impliedMeaning: "از گزینهٔ فعلی راضی‌ام و جایگزین نمی‌خواهم.",
      culturalDifference: "اصرار به پذیرایی در بعضی خانواده‌های ایرانی محبت تلقی می‌شود. از روی نخستین پاسخ دربارهٔ نیاز به تعارف دوباره نتیجه نگیرید.",
      exceptionsAndDiversity: "شدت صراحت به رابطه وابسته است. پس از یک پاسخ روشن، ترجیح مهمان را محترم بشمارید."
    }
  },
  {
    id: "b2-16",
    level: "B2",
    lessonNumber: 16,
    globalNumber: 58,
    subGroupFa: "تعامل حرفه‌ای و مرزهای اجتماعی",
    titleFa: "مذاکره برای برگزاری رویداد ترکیبی",
    titleEn: "Negotiating a Hybrid Event",
    culturalThemes: [
      "work-culture",
      "media-culture"
    ],
    situation: {
      settingFa: "نشست برنامه‌ریزی کارگاه با حضار آنلاین و حضوری",
      relationshipFa: "مدیر رویداد و مسئول مشارکت مخاطبان",
      goalFa: "تبدیل نگرانی دربارهٔ زمان به آزمایشی قابل سنجش",
      summaryFa: "پرسش‌های حضوری و آنلاین باید در ده دقیقه پاسخ داده شوند. تیم مسئول مرتب‌سازی و زمان پایان دریافت پیام‌ها را تعیین می‌کند.",
      dialogue: [
        {
          speaker: "Casey",
          roleFa: "مدیر رویداد",
          textEn: "We can stream the talk, but online questions will slow us down.",
          translationFa: "می‌توانیم سخنرانی را پخش کنیم، ولی پرسش‌های آنلاین سرعت را کم می‌کند."
        },
        {
          speaker: "Jordan",
          roleFa: "مسئول مشارکت مخاطبان",
          textEn: "If I’m hearing you right, the sticking point is the schedule.",
          translationFa: "اگر درست متوجه شده باشم، گره اصلی برنامهٔ زمانی است.",
          toneNoteFa: "تحلیلی"
        },
        {
          speaker: "Casey",
          roleFa: "مدیر رویداد",
          textEn: "Yes. We only have ten minutes for questions.",
          translationFa: "بله. فقط ده دقیقه برای پرسش‌ها وقت داریم."
        },
        {
          speaker: "Jordan",
          roleFa: "مسئول مشارکت مخاطبان",
          textEn: "What if we alternate between the room and the chat?",
          translationFa: "چطور است یک سؤال از سالن و یکی از چت بگیریم؟",
          toneNoteFa: "آزمایشی"
        },
        {
          speaker: "Casey",
          roleFa: "مدیر رویداد",
          textEn: "Who’s going to sort through the chat while I’m presenting?",
          translationFa: "وقتی من ارائه می‌دهم چه کسی پیام‌ها را مرتب می‌کند؟"
        },
        {
          speaker: "Jordan",
          roleFa: "مسئول مشارکت مخاطبان",
          textEn: "I can screen for repeats, provided we agree on a cutoff.",
          translationFa: "اگر دربارهٔ زمان پایان توافق کنیم، من سؤال‌های تکراری را کنار می‌گذارم.",
          toneNoteFa: "مشروط و مسئولانه"
        },
        {
          speaker: "Casey",
          roleFa: "مدیر رویداد",
          textEn: "Let’s stop collecting questions at minute eight and see how many we cover.",
          translationFa: "دقیقهٔ هشت پذیرش سؤال را ببندیم و ببینیم چند سؤال را پوشش می‌دهیم."
        },
        {
          speaker: "Jordan",
          roleFa: "مسئول مشارکت مخاطبان",
          textEn: "Agreed. I’ll track both channels and report back tomorrow.",
          translationFa: "موافقم. هر دو مسیر را ثبت می‌کنم و فردا گزارش می‌دهم."
        }
      ],
      observationQuestionFa: "وقتی جردن می‌گوید «What if we alternate»، چه انتظاری دارد؟ از جملهٔ قبل یا بعد شاهد بیاورید."
    },
    functionalPhrases: [
      {
        phraseEn: "the sticking point",
        meaningFa: "گره اصلی توافق",
        toneFa: "تحلیلی",
        impliedMeaningFa: "می‌خواهم پیش از ارائهٔ راه‌حل مانع اصلی را تأیید کنیم.",
        exampleEn: "If I’m hearing you right, the sticking point is the schedule."
      },
      {
        phraseEn: "What if we alternate",
        meaningFa: "چطور است نوبتی پیش برویم",
        toneFa: "آزمایشی",
        impliedMeaningFa: "یک گزینه را برای بررسی مشترک روی میز می‌گذارم.",
        exampleEn: "What if we alternate between the room and the chat?"
      },
      {
        phraseEn: "provided we agree",
        meaningFa: "به شرط آنکه توافق کنیم",
        toneFa: "مشروط و مسئولانه",
        impliedMeaningFa: "پذیرش مسئولیت به یک شرط اجرایی وابسته است.",
        exampleEn: "I can screen for repeats, provided we agree on a cutoff."
      }
    ],
    culturalContext: {
      coreNormFa: "در مذاکرهٔ گروهی موافقت مشروط را با تعهد بی‌قید اشتباه نگیرید. نتیجه را با مسئول، معیار و موعد بازگو کنید.",
      expectationsFa: "تعداد سؤال‌های هر مسیر و زمان پایان جلسه را جداگانه ثبت کنید.",
      nonverbalFa: "روی صفحهٔ مشترک دو ستون برای پرسش‌های آنلاین و حضوری نشان دهید.",
      persianContrastFa: "«چشم» می‌تواند تأیید شنیدن باشد. در توافق کاری بهتر است دقیقاً بگویید کدام کار را به چه شرطی پذیرفته‌اید.",
      exceptionsFa: "اگر پیام‌ها با تأخیر می‌رسند زمان جمع‌آوری را با گروه آزمایش کنید.",
      quiz: [
        {
          id: "b2-16-response",
          promptEn: "The director asks whether the trial worked. Which answer helps?",
          promptFa: "مدیر می‌پرسد آزمایش موفق بود یا نه. کدام پاسخ کمک می‌کند؟",
          options: [
            {
              textEn: "Everyone must have felt included.",
              isBest: false,
              feedbackFa: "احساس همه را بدون سؤال از آن‌ها فرض می‌کنید."
            },
            {
              textEn: "We answered three from each channel and finished on time.",
              isBest: true,
              feedbackFa: "دو معیار توافق‌شده را گزارش می‌دهید."
            },
            {
              textEn: "The chat was interesting.",
              isBest: false,
              feedbackFa: "اثر برنامه بر زمان معلوم نیست."
            }
          ]
        },
        {
          id: "b2-16-intent",
          promptEn: "Which expression from the exchange best conveys this intention?",
          promptFa: "کدام عبارت این منظور را می‌رساند؟ «یک گزینه را برای بررسی مشترک روی میز می‌گذارم.»",
          options: [
            {
              textEn: "the sticking point",
              isBest: false,
              feedbackFa: "گره اصلی توافق — می‌خواهم پیش از ارائهٔ راه‌حل مانع اصلی را تأیید کنیم."
            },
            {
              textEn: "What if we alternate",
              isBest: true,
              feedbackFa: "چطور است نوبتی پیش برویم — یک گزینه را برای بررسی مشترک روی میز می‌گذارم."
            },
            {
              textEn: "provided we agree",
              isBest: false,
              feedbackFa: "به شرط آنکه توافق کنیم — پذیرش مسئولیت به یک شرط اجرایی وابسته است."
            }
          ]
        }
      ]
    },
    pronunciation: {
      focusFa: "به پیوند آواها و تکیه در «if I’m» و «both channels» گوش دهید. یک بار آهسته و یک بار در سرعت مکالمه بگویید.",
      reductions: [
        {
          writtenEn: "if I’m",
          spokenLikeEn: "if‿I’m",
          tipFa: "عبارت مقدمه را پیوسته و کم‌تکیه بگویید."
        },
        {
          writtenEn: "both channels",
          spokenLikeEn: "BOTH channels",
          tipFa: "روی both تکیه کنید تا برابری دو مسیر شنیده شود."
        }
      ],
      drillSentences: [
        "If I’m hearing you right, the sticking point is the schedule.",
        "What if we alternate between the room and the chat?",
        "I can screen for repeats, provided we agree on a cutoff."
      ]
    },
    roleplay: {
      instructionFa: "ابتدا بدون دیدن پاسخ نمونه به نوبت‌های طرف مقابل جواب دهید. سپس نقش‌ها را عوض کنید و با واژه‌های خودتان به توافق یا جمع‌بندی برسید.",
      roles: [
        {
          id: "b2-16-role-1",
          labelFa: "مسئول مشارکت مخاطبان",
          toneFa: "تحلیلی",
          scenarioPromptFa: "نقش مسئول مشارکت مخاطبان را بازی کنید. هدف شما تبدیل نگرانی دربارهٔ زمان به آزمایشی قابل سنجش است.",
          turns: [
            {
              partnerEn: "We can stream the talk, but online questions will slow us down.",
              hintFa: "می‌خواهم پیش از ارائهٔ راه‌حل مانع اصلی را تأیید کنیم.",
              sampleReplyEn: "If I’m hearing you right, the sticking point is the schedule."
            },
            {
              partnerEn: "Yes. We only have ten minutes for questions.",
              hintFa: "یک گزینه را برای بررسی مشترک روی میز می‌گذارم.",
              sampleReplyEn: "What if we alternate between the room and the chat?"
            },
            {
              partnerEn: "Who’s going to sort through the chat while I’m presenting?",
              hintFa: "پذیرش مسئولیت به یک شرط اجرایی وابسته است.",
              sampleReplyEn: "I can screen for repeats, provided we agree on a cutoff."
            },
            {
              partnerEn: "Let’s stop collecting questions at minute eight and see how many we cover.",
              hintFa: "موافقم. هر دو مسیر را ثبت می‌کنم و فردا گزارش می‌دهم.",
              sampleReplyEn: "Agreed. I’ll track both channels and report back tomorrow."
            }
          ]
        },
        {
          id: "b2-16-role-2",
          labelFa: "مدیر رویداد",
          toneFa: "آزمایشی",
          scenarioPromptFa: "این بار شما مدیر رویداد هستید. گفت‌وگو را با جملهٔ «We can stream the talk, but online questions will slow us down.» آغاز کنید. در پایان راه دیگری پیشنهاد دهید.",
          turns: [
            {
              partnerEn: "If I’m hearing you right, the sticking point is the schedule.",
              hintFa: "بله. فقط ده دقیقه برای پرسش‌ها وقت داریم.",
              sampleReplyEn: "Yes. We only have ten minutes for questions."
            },
            {
              partnerEn: "What if we alternate between the room and the chat?",
              hintFa: "وقتی من ارائه می‌دهم چه کسی پیام‌ها را مرتب می‌کند؟",
              sampleReplyEn: "Who’s going to sort through the chat while I’m presenting?"
            },
            {
              partnerEn: "I can screen for repeats, provided we agree on a cutoff.",
              hintFa: "دقیقهٔ هشت پذیرش سؤال را ببندیم و ببینیم چند سؤال را پوشش می‌دهیم.",
              sampleReplyEn: "Let’s stop collecting questions at minute eight and see how many we cover."
            }
          ]
        }
      ]
    },
    independentTask: {
      taskFa: "جلسه‌ای با سه نقش مجری، شرکت‌کنندهٔ آنلاین و هماهنگ‌کننده طراحی کنید. برای زمان محدود دو راه پیشنهاد دهید و بعد از مخالفت به یک آزمایش برسید.",
      targetMinutes: 10,
      checklistFa: [
        "نگرانی را بازگو کردم.",
        "شرط عملی گذاشتم.",
        "مسئول و معیار و موعد را بستم."
      ]
    },
    notebookTemplate: {
      situation: "نشست برنامه‌ریزی کارگاه با حضار آنلاین و حضوری",
      relationship: "مدیر رویداد و مسئول مشارکت مخاطبان",
      goal: "تبدیل نگرانی دربارهٔ زمان به آزمایشی قابل سنجش",
      naturalPhrase: "What if we alternate",
      tone: "آزمایشی",
      nonverbal: "روی صفحهٔ مشترک دو ستون برای پرسش‌های آنلاین و حضوری نشان دهید.",
      impliedMeaning: "یک گزینه را برای بررسی مشترک روی میز می‌گذارم.",
      culturalDifference: "«چشم» می‌تواند تأیید شنیدن باشد. در توافق کاری بهتر است دقیقاً بگویید کدام کار را به چه شرطی پذیرفته‌اید.",
      exceptionsAndDiversity: "اگر پیام‌ها با تأخیر می‌رسند زمان جمع‌آوری را با گروه آزمایش کنید."
    }
  },
];

export const B2_CAPSTONE: CultureCapstoneProject = {
  "id": "b2-capstone",
  "level": "B2",
  "titleFa": "جلسه برای حل تأخیر پروژه",
  "titleEn": "Negotiating a Project Delay",
  "summaryFa": "تیم شما باید دربارهٔ تحویل یک دورهٔ آموزشی تصمیم بگیرد. بین زمان، امکانات و کیفیت تعادل برقرار کنید.",
  "durationFa": "۱۵ تا ۲۰ دقیقه",
  "scenarios": [
    {
      "id": "b2-cap-01",
      "titleFa": "طرح مسئله",
      "settingFa": "جلسهٔ هفتگی تیم",
      "rolesFa": "هماهنگ‌کننده و طراح",
      "keyExpressionsEn": [
        "We’re two days behind schedule.",
        "Here’s what that means for Friday."
      ],
      "culturalFocusFa": "تفکیک واقعیت از قضاوت",
      "promptFa": "تأخیر را با یک عدد و اثرش توضیح دهید. از متهم کردن افراد بپرهیزید و نظر طراح را جویا شوید."
    },
    {
      "id": "b2-cap-02",
      "titleFa": "ارائهٔ گزینه‌ها",
      "settingFa": "بررسی برنامهٔ تحویل",
      "rolesFa": "طراح و مدیر پروژه",
      "keyExpressionsEn": [
        "One option would be to release in stages.",
        "The trade-off is that…"
      ],
      "culturalFocusFa": "دادن حق انتخاب",
      "promptFa": "انتشار مرحله‌ای را با تعویق کامل مقایسه کنید. برای هر گزینه یک هزینه و یک مزیت بگویید."
    },
    {
      "id": "b2-cap-03",
      "titleFa": "پاسخ به مخالفت",
      "settingFa": "گفت‌وگو دربارهٔ آزمون کیفیت",
      "rolesFa": "مدیر و مسئول کیفیت",
      "keyExpressionsEn": [
        "If I’m hearing you correctly, your concern is…",
        "What would make this workable?"
      ],
      "culturalFocusFa": "تأیید نگرانی پیش از دفاع از پیشنهاد",
      "promptFa": "همکار می‌گوید نسخهٔ اولیه به اعتماد کاربران آسیب می‌زند. حرفش را بازگو کنید و برای بخش‌های ضروری شرط پذیرش تعیین کنید."
    },
    {
      "id": "b2-cap-04",
      "titleFa": "ثبت توافق",
      "settingFa": "پایان جلسه و پیام تیمی",
      "rolesFa": "دبیر جلسه و اعضای تیم",
      "keyExpressionsEn": [
        "Can we agree on the following steps?",
        "I’ll send a recap by noon."
      ],
      "culturalFocusFa": "صراحت در تقسیم مسئولیت",
      "promptFa": "تصمیم، مسئول هر کار و موعد بعدی را تأیید کنید. سپس متن یک پیام کوتاه برای تیم بنویسید."
    }
  ],
  "checklistFa": [
    "دو گزینه را با پیامدهایشان مقایسه کردم.",
    "نگرانی همکار را دقیق بازگو کردم.",
    "با دلیل از پیشنهادم دفاع کردم.",
    "توافق را با مسئول و موعد مشخص ثبت کردم."
  ]
};
