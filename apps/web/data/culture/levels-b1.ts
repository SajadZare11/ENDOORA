import type { CultureCapstoneProject, CultureLesson } from "./types";

export const B1_CULTURE_LESSONS: CultureLesson[] = [
  // =========================================================================
  // Group 1: درس‌های ارتباط اجتماعی (Lessons 1–5)
  // =========================================================================
  {
    id: "b1-01",
    level: "B1",
    lessonNumber: 1,
    globalNumber: 27,
    subGroupFa: "درس‌های ارتباط اجتماعی",
    titleFa: "Small Talk پیشرفته",
    titleEn: "Advanced Small Talk",
    culturalThemes: ["etiquette", "social-relations", "privacy"],
    situation: {
      settingFa:
        "پذیرایی پیش از شروع یک رویداد محلی در کتابخانهٔ شهری پورتلند؛ دو شرکت‌کننده کنار میز قهوه کنار هم ایستاده‌اند.",
      relationshipFa: "دو فرد ناآشنا با فضای اجتماعی صمیمی اما محترمانه",
      goalFa:
        "شروع مکالمهٔ طبیعی با موضوعات امن، سنجش تمایل طرف مقابل به ادامهٔ بحث و بستن محترمانهٔ گفت‌وگو در زمان مناسب.",
      summaryFa:
        "در سطح B1، Small Talk دیگر فقط سلام و احوالپرسی کوتاه نیست؛ بلکه پلی برای ایجاد حس راحتی و کشف علایق مشترک از طریق موضوعات امن مثل غذا، رویدادهای محلی، ورزش، سریال یا برنامهٔ آخر هفته است. مهارت کلیدی، خواندن نشانه‌های طرف مقابل برای ادامه دادن یا خداحافظی بی‌دردسر است.",
      dialogue: [
        {
          speaker: "Hannah",
          roleFa: "شرکت‌کنندهٔ رویداد",
          textEn:
            "Have you been to one of these neighborhood talks before? This is actually my first time.",
          translationFa:
            "قبلاً توی یکی از این نشست‌های محلی اومدین؟ راستش این اولین بار منه.",
          toneNoteFa:
            "شروع باز و کم‌فشار با تکیه بر تجربهٔ مشترک لحظه‌ای (shared context)؛ کاملاً طبیعی در آمریکا.",
        },
        {
          speaker: "Darius",
          roleFa: "شرکت‌کنندهٔ دیگر",
          textEn:
            "Yeah, I came to one last month about local food trucks—it was surprisingly fun. Did you hear about this one through the community newsletter?",
          translationFa:
            "آره، ماه پیش اومدم یکی دربارهٔ فودتراک‌های محلی—واقعاً بیش از انتظار خوش گذشت. شما از طریق خبرنامهٔ محلی از این برنامه باخبر شدین؟",
          toneNoteFa:
            "پاسخ کوتاه همراه با یک جزئیات گرم و برگرداندن توپ مکالمه با سؤال پیگیری (follow-up question).",
        },
        {
          speaker: "Hannah",
          roleFa: "شرکت‌کنندهٔ رویداد",
          textEn:
            "Actually, a coworker recommended it. Speaking of food, have you tried that new taco spot on Hawthorne yet? Everyone in my office is obsessed with it.",
          translationFa:
            "راستش یکی از همکارهام معرفیش کرد. تا حرف غذا شد، اون تاکوفروشی جدید توی خیابان هاثورن رو امتحان کردین؟ همه توی دفترمون دیوونه‌اش شدن.",
          toneNoteFa:
            "پل زدن هوشمندانه با Speaking of... از موضوع قبلی به موضوع امن غذا.",
        },
        {
          speaker: "Darius",
          roleFa: "شرکت‌کنندهٔ دیگر",
          textEn:
            "Not yet, though I've walked past it twice this weekend! Looks like they're about to start, so I'm going to grab a seat up front. It was really nice chatting with you.",
          translationFa:
            "هنوز نه، ولی همین آخر هفته دو بار از جلوش رد شدم! به‌نظر می‌رسه دارن شروع می‌کنن، پس من میرم جلو یه صندلی بگیرم. خیلی خوشحال شدم باهاتون هم‌صحبت شدم.",
          toneNoteFa:
            "بستن محترمانه با اشاره به موقعیت واقعی (they're about to start) و جملهٔ گرم خداحافظی.",
        },
        {
          speaker: "Hannah",
          roleFa: "شرکت‌کنندهٔ رویداد",
          textEn: "You too! Enjoy the talk.",
          translationFa: "من هم همین‌طور! از سخنرانی لذت ببرید.",
          toneNoteFa:
            "پاسخ کوتاه، صمیمی و بدون اصرار اضافه برای نگه داشتن طرف مقابل.",
        },
      ],
      observationQuestionFa:
        "در این مکالمه، دو طرف چگونه از یک موضوع ساده به موضوع بعدی پل زدند و چرا جملهٔ پایانی Darius اصلاً سرد یا بی‌ادبانه به نظر نمی‌رسد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Speaking of..., have you tried...?",
        meaningFa: "تا حرفِ ... شد، آیا ... را امتحان کرده‌ای؟",
        toneFa: "دوستانه، روان و اجتماعی",
        impliedMeaningFa:
          "نشان می‌دهد واقعاً به حرف طرف مقابل گوش داده‌اید و مایل به ادامهٔ گفت‌وگو هستید.",
        exampleEn:
          "Speaking of weekend plans, have you checked out the farmers market downtown?",
      },
      {
        phraseEn: "What did you think of...?",
        meaningFa: "نظرت دربارهٔ ... چی بود؟",
        toneFa: "باز و کنجکاو بدون قضاوت",
        impliedMeaningFa:
          "از طرف مقابل دعوت می‌کند نظر شخصی‌اش را دربارهٔ سریال، مسابقه یا رویداد بدون فشار بیان کند.",
        exampleEn:
          "What did you think of the season finale? I still can't decide if I liked the ending.",
      },
      {
        phraseEn: "I should probably let you go, but it was great talking to you.",
        meaningFa:
          "احتمالاً باید بذارم به کارتون برسید، ولی صحبت باهاتون عالی بود.",
        toneFa: "محترمانه، گرم و هوشمندانه",
        impliedMeaningFa:
          "به جای اینکه بگویید «من باید بروم»، خروج را به نفع وقت طرف مقابل قاب‌بندی می‌کند تا پایان مکالمه دلنشین باشد.",
        exampleEn:
          "I should probably let you grab your coffee—it was really nice meeting you!",
      },
      {
        phraseEn: "Are you following any good shows right now?",
        meaningFa: "این روزها سریال خوبی دنبال می‌کنی؟",
        toneFa: "روزمره و کم‌خطر",
        impliedMeaningFa:
          "یکی از امن‌ترین راه‌ها برای پیدا کردن نقطهٔ مشترک با همکار یا آشنای جدید در آمریکا.",
        exampleEn:
          "Are you following any good shows right now? I just finished mine and need a new recommendation.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در فرهنگ ارتباطی آمریکا، Small Talk یک «اتلاف وقت» نیست، بلکه ابزار ایجاد اعتماد اولیه و سنجش حال‌وهوای اجتماعی است. معمولاً مکالمه با محیط مشترک (رویداد، هوا، قهوه)، سپس علایق کم‌خطر (غذا، ورزش، سریال، آخر هفته) پیش می‌رود و با یک بهانهٔ طبیعی و جملهٔ مثبت بسته می‌شود.",
      expectationsFa:
        "قانون نانوشتهٔ «پینگ‌پنگ مکالمه» اهمیت دارد: اگر فقط با بله یا نه جواب دهید، طرف مقابل فکر می‌کند مایل به صحبت نیستید؛ و اگر بدون مکث طولانی دربارهٔ خودتان حرف بزنید، تعادل مکالمه به هم می‌خورد. یک جواب ۲ جمله‌ای + یک سؤال کوتاه بهترین ریتم است.",
      nonverbalFa:
        "لبخند ملایم، تماس چشمی منقطع اما گرم و فاصلهٔ بدنی حدود یک دست (Personal Space). اگر طرف مقابل مدام به ساعت یا در خروجی نگاه کند یا بدنش را کمی به سمت بیرون بچرخاند، نشانهٔ مؤدبانهٔ تمایل به پایان گفت‌وگوست.",
      persianContrastFa:
        "در فارسی ممکن است در برخورد اول خیلی زود به پرسش‌های شخصی‌تر مثل وضعیت تأهل، شغل دقیق یا سن برسیم که در آمریکا می‌تواند ورود به حریم خصوصی (Privacy) تلقی شود. از سوی دیگر، در آمریکا خداحافظی ناگهانی با جمله‌ای مثل I'm gonna grab a seat طبیعی است و نیاز به تعارف‌های چندمرحله‌ای ندارد.",
      exceptionsFa:
        "شدت و گرمای Small Talk در آمریکا یکسان نیست: در جنوب و میدوست (مثل تگزاس یا مینه‌سوتا) مکالمه با غریبه‌ها معمولاً طولانی‌تر و صمیمی‌تر است، اما در کلان‌شهرهای پرشتاب شمال‌شرق مثل نیویورک یا بوستون کوتاه‌تر و مستقیم‌تر است. افراد درون‌گرا یا خسته هم ممکن است فقط لبخند بزنند و پاسخ کوتاه بدهند که نشانهٔ بی‌احترامی نیست.",
      quiz: [
        {
          id: "b1-01-q1",
          promptEn:
            "You're waiting in line for coffee at a local community event and want to start a friendly conversation with the person next to you. Which opener is most natural?",
          promptFa:
            "در صف قهوه در یک رویداد محلی ایستاده‌اید و می‌خواهید با نفر کناری مکالمه‌ای دوستانه شروع کنید. کدام شروع طبیعی‌تر است؟",
          options: [
            {
              textEn: "Are you married, or did you come here alone today?",
              isBest: false,
              feedbackFa:
                "پرسیدن دربارهٔ وضعیت تأهل از یک غریبه در آمریکا بیش از حد شخصی محسوب می‌شود و فضای گفتگو را معذب می‌کند.",
            },
            {
              textEn:
                "That iced latte looks great—have you been to this café before, or are you here for the event too?",
              isBest: true,
              feedbackFa:
                "عالی! از موقعیت مشترک لحظه‌ای شروع می‌کند، لحن گرمی دارد و به طرف مقابل انتخاب می‌دهد مکالمه را ادامه دهد.",
            },
            {
              textEn: "Do you vote in local elections? What's your opinion on the mayor?",
              isBest: false,
              feedbackFa:
                "سیاست محلی و رأی دادن در همان برخورد اول موضوع پرریسکی است و معمولاً برای Small Talk اولیه توصیه نمی‌شود.",
            },
          ],
        },
        {
          id: "b1-01-q2",
          promptEn:
            "You've been chatting with an acquaintance at a mixer for five minutes and notice they keep glancing toward their friends near the door. What's the best response?",
          promptFa:
            "پنج دقیقه است با یک آشنا در یک دورهمی صحبت می‌کنید و می‌بینید مدام به سمت دوستانش کنار در نگاه می‌کند. بهترین واکنش چیست؟",
          options: [
            {
              textEn: "Am I boring you? You keep looking at your friends.",
              isBest: false,
              feedbackFa:
                "مواجههٔ مستقیم و تدافعی در فضای اجتماعی آمریکایی باعث شرمندگی هر دو طرف می‌شود.",
            },
            {
              textEn: "Wait, let me tell you one more long story about my weekend first.",
              isBest: false,
              feedbackFa:
                "نادیده گرفتن نشانه‌های غیرکلامی خروج باعث می‌شود طرف مقابل احساس گرفتار شدن در مکالمه کند.",
            },
            {
              textEn:
                "Looks like your friends are heading over—I'll let you catch up with them! It was really nice talking to you.",
              isBest: true,
              feedbackFa:
                "بسیار حرفه‌ای و خوش‌برخورد! نشانهٔ غیرکلامی را محترمانه می‌فهمد و با خاطره‌ای خوش مکالمه را می‌بندد.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "آهنگ خیزان-افتاده (Rising-Falling Intonation) در پرسش‌های صمیمی و اتصال روان واژه‌ها در عبارت‌های شروع و پایان مکالمه.",
      reductions: [
        {
          writtenEn: "Have you been to...?",
          spokenLikeEn: "Həv-yə bin tə...?",
          tipFa:
            "در گفتار طبیعی آمریکا، have you به صدای کوتاه و سبک «هَویِ» کاهش می‌یابد و تکیه روی کلمهٔ کلیدی جمله می‌افتد.",
        },
        {
          writtenEn: "I'm going to grab a seat.",
          spokenLikeEn: "I'm gənnə grab-ə seat.",
          tipFa:
            "عبارت going to تقریباً همیشه در مکالمهٔ روزمره gonna تلفظ می‌شود و grab a به هم پیوند می‌خورد.",
        },
        {
          writtenEn: "What did you think of it?",
          spokenLikeEn: "Whə-dʒə think əv-it?",
          tipFa:
            "ترکیب did you به صدای نرم «جَ» ادغام می‌شود و شنیدن آن برای درک مکالمات سریع آمریکایی حیاتی است.",
        },
      ],
      drillSentences: [
        "Have you been to one of these local events before?",
        "Speaking of weekend plans, I'm going to check out that new bakery on Sunday.",
        "I should probably let you get back to your friends—it was really nice chatting!",
      ],
    },
    roleplay: {
      instructionFa:
        "این موقعیت را در دو بافت متفاوت تمرین کنید: یک بار با همسایه یا شرکت‌کنندهٔ یک رویداد محلی و یک بار در استراحت کوتاه میان یک کنفرانس کاری.",
      roles: [
        {
          id: "b1-01-r1",
          labelFa: "رویداد محلی آخر هفته (دوستانه)",
          toneFa: "صمیمی، سبک و غیررسمی",
          scenarioPromptFa:
            "در جشنوارهٔ غذای محلی کنار یک نفر ایستاده‌اید؛ مکالمه را باز کنید، دربارهٔ غذا یا آخر هفته گپ بزنید و محترمانه خداحافظی کنید.",
          turns: [
            {
              partnerEn:
                "This line is moving pretty fast today! Have you tried any of the stands over there yet?",
              hintFa:
                "پاسخ کوتاه و مثبت بدهید، به یک غذا یا تجربه اشاره کنید و سؤال برگردانید.",
              sampleReplyEn:
                "Yeah, I grabbed some Thai noodles earlier and they were amazing. Have you found anything good yet?",
            },
            {
              partnerEn:
                "I'm eyeing the wood-fired pizza truck. Do you live around this neighborhood?",
              hintFa:
                "به‌طور کلی (بدون آدرس دقیق) پاسخ دهید و از موضوع محله یا برنامهٔ آخر هفته پل بزنید.",
              sampleReplyEn:
                "Just a few blocks away—I love coming out here on sunny weekends. Are you catching the live music later?",
            },
            {
              partnerEn:
                "Probably for a bit! Oh, looks like my friend finally found parking. I should go wave them over.",
              hintFa:
                "به‌گرمی و بدون تعارف اضافه مکالمه را ببندید.",
              sampleReplyEn:
                "Go for it! Enjoy the pizza and the rest of your weekend—it was nice chatting with you.",
            },
          ],
        },
        {
          id: "b1-01-r2",
          labelFa: "پذیرایی میان یک کارگاه حرفه‌ای (نیمه‌رسمی)",
          toneFa: "حرفه‌ای، گرم و مختصر",
          scenarioPromptFa:
            "در زمان استراحت یک کارگاه با فردی از تیم دیگر آشنا می‌شوید؛ دربارهٔ برنامه یا یک سریال/پادکست مرتبط گپ بزنید و هنگام شروع جلسهٔ بعدی مکالمه را ببندید.",
          turns: [
            {
              partnerEn:
                "That morning session had a lot of great takeaways. Which team are you joining from?",
              hintFa:
                "تیم یا حوزهٔ خود را کوتاه معرفی کنید و نظر مثبتی دربارهٔ جلسه بدهید.",
              sampleReplyEn:
                "I'm on the product operations side—I really liked the case study at the end. How about you?",
            },
            {
              partnerEn:
                "I'm in customer success. By the way, did you catch the game last night, or were you prepping for today?",
              hintFa:
                "صادقانه پاسخ دهید و اگر ورزش را ندیدید، به یک علاقهٔ مشترک مثل سریال یا استراحت آخر هفته وصل کنید.",
              sampleReplyEn:
                "I missed the game, honestly—I was catching up on a documentary series to unwind. Did your team pull off a win?",
            },
            {
              partnerEn:
                "Barely, in overtime! Looks like they're dimming the lights for the next panel.",
              hintFa:
                "با احترام و لحن حرفه‌ای مکالمه را پایان دهید.",
              sampleReplyEn:
                "Sounds like a great finish! I should grab my seat too—it was really nice meeting you.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک مکالمهٔ ۲ دقیقه‌ای صوتی ضبط کنید که در آن در یک کلاس یوگا، باشگاه یا رویداد محلی با فرد ناآشنایی سر صحبت را باز می‌کنید، دربارهٔ دو موضوع امن (مثلاً رویداد محلی و یک سریال یا رستوران) گپ می‌زنید و سپس با یک بهانهٔ طبیعی خداحافظی می‌کنید.",
      targetMinutes: 10,
      checklistFa: [
        "مکالمه را با یک موضوع مشترک لحظه‌ای (نه سؤال شخصی) شروع کردم.",
        "حداقل دو بار از سؤال پیگیری برای حفظ جریان مکالمه استفاده کردم.",
        "از یک عبارت پل‌زننده مثل Speaking of... بهره بردم.",
        "مکالمه را گرم، طبیعی و بدون خداحافظی ناگهانی یا کش‌دار بستم.",
      ],
    },
    notebookTemplate: {
      situation: "آشنایی کنار میز قهوه در یک رویداد محلی یا میان‌برنامهٔ کاری",
      relationship: "دو فرد ناآشنا یا همکار از بخش دیگر",
      goal: "ایجاد فضای راحت، یافتن علایق مشترک امن و بستن محترمانهٔ مکالمه",
      naturalPhrase:
        "Speaking of..., have you tried...? / I should probably let you go, it was great chatting.",
      tone: "گرم، کم‌فشار و متعادل",
      nonverbal: "لبخند کوتاه، فاصلهٔ بدنی استاندارد و توجه به نشانه‌های خروج طرف مقابل",
      impliedMeaning:
        "جمله‌ای مثل Looks like they're about to start به معنی پایان محترمانهٔ مکالمه بدون بی‌ادبی است.",
      culturalDifference:
        "در آمریکا Small Talk ابزار اعتمادسازی است و خروج کوتاه و شفاف بر تعارف‌های طولانی ترجیح داده می‌شود.",
      exceptionsAndDiversity:
        "میزان گرمی Small Talk بین ایالت‌ها (جنوب در برابر شمال‌شرق) و بین افراد برون‌گرا و درون‌گرا متفاوت است.",
    },
  },

  {
    id: "b1-02",
    level: "B1",
    lessonNumber: 2,
    globalNumber: 28,
    subGroupFa: "درس‌های ارتباط اجتماعی",
    titleFa: "دوستیابی و گسترش روابط اجتماعی",
    titleEn: "Making Friends & Social Circles",
    culturalThemes: ["social-relations", "time-planning", "privacy"],
    situation: {
      settingFa:
        "پایان یک کلاس هفتگی سفالگری در یک مرکز هنری در آستین؛ دو هم‌کلاسی که سه هفته است با هم خوش‌وبش می‌کنند وسایلشان را جمع می‌کنند.",
      relationshipFa:
        "آشنای دوستانه (Friendly Acquaintance) در آستانهٔ تبدیل به دوستی واقعی",
      goalFa:
        "پیشنهاد یک فعالیت مشترک کم‌فشار، تبادل راه ارتباطی و پیگیری واقعی برای شکل دادن به دوستی جدید.",
      summaryFa:
        "در آمریکا، بسیاری از تازه‌واردان با این چالش روبه‌رو می‌شوند که افراد در نگاه اول بسیار صمیمی به نظر می‌رسند اما تبدیل یک «آشنای خوش‌برخورد» به «دوست واقعی» نیازمند پیشنهادهای مشخص، کم‌فشار و پیگیری منظم است. همچنین تفکیک مرز آشنایی دوستانه، دوستی نزدیک و ارتباط حرفه‌ای کلیدی است.",
      dialogue: [
        {
          speaker: "Maya",
          roleFa: "هم‌کلاسی",
          textEn:
            "I always leave this class way more relaxed than when I walked in. Are you heading straight home, or do you live nearby?",
          translationFa:
            "همیشه وقتی از این کلاس میام بیرون خیلی آروم‌تر از موقعیم که اومدم تو. مستقیم میری خونه یا همین اطراف زندگی می‌کنی؟",
          toneNoteFa:
            "ایجاد حس مشترک و سنجش فضا پیش از پیشنهاد ملاقات.",
        },
        {
          speaker: "Sam",
          roleFa: "هم‌کلاسی",
          textEn:
            "Just ten minutes away! Actually, a couple of us were thinking about grabbing coffee after class next Thursday if you'd want to join.",
          translationFa:
            "فقط ده دقیقه تا اینجا راهه! راستش چند نفرمون داشتیم فکر می‌کردیم پنجشنبهٔ آینده بعد کلاس بریم قهوه بخوریم، اگه دوست داشتی تو هم بیا.",
          toneNoteFa:
            "دعوت گروهی و کم‌فشار (if you'd want to join) که برای مرحلهٔ آشنایی بسیار راحت است.",
        },
        {
          speaker: "Maya",
          roleFa: "هم‌کلاسی",
          textEn:
            "I'd love that! Should we swap numbers so we can coordinate?",
          translationFa:
            "خیلی دوست دارم! شماره‌هامون رو ردوبدل کنیم که هماهنگ کنیم؟",
          toneNoteFa:
            "عبارت بسیار رایج و طبیعی swap numbers به جای درخواست‌های رسمی یا معذب‌کننده.",
        },
        {
          speaker: "Sam",
          roleFa: "هم‌کلاسی",
          textEn:
            "For sure—here's my phone. I'll shoot you a text mid-week to confirm the spot.",
          translationFa:
            "حتماً—بفرما این گوشی من. وسط هفته بهت پیام میدم که مکانش رو قطعی کنیم.",
          toneNoteFa:
            "تعیین زمان پیگیری (mid-week)؛ نشانهٔ اینکه دعوت واقعی است نه فقط تعارف کلی.",
        },
        {
          speaker: "Maya",
          roleFa: "هم‌کلاسی",
          textEn:
            "Sounds like a plan! I'll see you next week, Sam.",
          translationFa:
            "عالیه، باشه! هفتهٔ آینده می‌بینمت سم.",
          toneNoteFa:
            "بستن مشتاقانه اما متعادل با Sounds like a plan.",
        },
      ],
      observationQuestionFa:
        "چرا عبارت «پنجشنبهٔ آینده بعد کلاس بریم قهوه بخوریم» بسیار مؤثرتر از «یه روز حتماً همو ببینیم» است؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Would you want to grab coffee sometime next week?",
        meaningFa: "دوست داری هفتهٔ آینده یه وقت بریم قهوه بخوریم؟",
        toneFa: "دوستانه، کم‌فشار و شفاف",
        impliedMeaningFa:
          "دعوت به یک دیدار کوتاه و مشخص در مکان عمومی که برای شروع دوستی امن و طبیعی است.",
        exampleEn:
          "Would you want to grab coffee sometime next week after our run club?",
      },
      {
        phraseEn: "Should we swap numbers / stay in touch on Instagram?",
        meaningFa: "شماره‌هامون رو ردوبدل کنیم / توی اینستاگرام در ارتباط بمونیم؟",
        toneFa: "راحت و امروزی",
        impliedMeaningFa:
          "پیشنهاد انتقال رابطه از یک محیط خاص (کلاس/باشگاه) به ارتباط شخصی‌تر بدون ایجاد فشار.",
        exampleEn:
          "It's been great working with you on this event—should we swap numbers?",
      },
      {
        phraseEn: "I'll shoot you a text to confirm.",
        meaningFa: "یه پیام بهت میدم که قطعی کنیم.",
        toneFa: "محاوره‌ای و قابل‌اعتماد",
        impliedMeaningFa:
          "نشان می‌دهد واقعاً قصد پیگیری دارید و برنامه در حد حرف باقی نمی‌ماند.",
        exampleEn:
          "I'll shoot you a text Wednesday afternoon to confirm the time.",
      },
      {
        phraseEn: "No pressure at all, just thought I'd ask!",
        meaningFa: "اصلاً فشاری نیست، فقط گفتم بپرسم!",
        toneFa: "مراعات‌گر و احترام‌گذار به استقلال فردی",
        impliedMeaningFa:
          "به طرف مقابل آزادی کامل می‌دهد که بدون احساس گناه دعوت را رد کند.",
        exampleEn:
          "A few of us are going hiking Saturday—no pressure at all, just thought I'd ask!",
      },
    ],
    culturalContext: {
      coreNormFa:
        "پژوهشگران بین‌فرهنگی اغلب فرهنگ اجتماعی آمریکا را «هلویی» (Peach Culture) توصیف می‌کنند: لایهٔ بیرونی نرم و صمیمی است (لبخند، گرمی سریع، راحتی در گپ زدن)، اما رسیدن به هستهٔ درونی (دوستی عمیق) زمان و تکرار تجربهٔ مشترک می‌خواهد. جملهٔ کلی Let's hang out sometime اغلب فقط یک خداحافظی گرم است، مگر اینکه زمان یا فعالیت مشخصی همراه آن بیاید.",
      expectationsFa:
        "برای تبدیل آشنایی به دوستی، فعالیت‌های مشترک کوتاه و کم‌هزینه (قهوه، پیاده‌روی، کلاس، باشگاه کتاب، بازی تخته‌ای) بهترین گزینه‌اند. در محیط کاری، حفظ مرز میان همکار صمیمی (work friend) و دوست خارج از کار اهمیت دارد و معمولاً با احتیاط پیش می‌رود.",
      nonverbalFa:
        "گشودگی چهره، گوش دادن فعال (تکان دادن سر و پیگیری جزئیات گفته‌های جلسهٔ قبل مثل How did your presentation go?) نشان می‌دهد شما واقعاً به شناخت فرد علاقه‌مندید.",
      persianContrastFa:
        "در ایران ممکن است خیلی زود یک آشنای جدید را به شام مفصل در خانه دعوت کنیم، اما در آمریکا دعوت ناگهانی به خانه در مراحل اولیهٔ آشنایی ممکن است کمی زود یا سنگین به نظر برسد. شروع با فضاهای عمومی مثل کافی‌شاپ یا پارک رایج‌تر و راحت‌تر است.",
      exceptionsFa:
        "الگوهای دوستیابی به شهر، سن و فرهنگ محلی بستگی دارد: در دانشگاه‌ها و شهرهای دانشجویی یا در میان جوامع مهاجر و خانواده‌های دارای فرزند، دوستی‌ها سریع‌تر و خانوادگی‌تر شکل می‌گیرند؛ در حالی که در برخی شهرهای بزرگ مانند سیاتل (معروف به Seattle Freeze) شکل‌گیری حلقهٔ دوستی ممکن است به صبر و پیگیری بیشتری نیاز داشته باشد.",
      quiz: [
        {
          id: "b1-02-q1",
          promptEn:
            "After a great chat with someone you've seen three times at your running group, you genuinely want to become friends. Which invitation is most likely to turn into an actual hangout?",
          promptFa:
            "بعد از گپ خوب با فردی که سه بار در گروه دویدن دیده‌اید، واقعاً می‌خواهید با او دوست شوید. کدام دعوت بیشترین شانس را دارد که به قرار واقعی تبدیل شود؟",
          options: [
            {
              textEn: "We should totally hang out sometime!",
              isBest: false,
              feedbackFa:
                "این جمله خیلی دوستانه است، اما در آمریکا اغلب به‌عنوان خداحافظی مودبانه و بدون برنامهٔ واقعی تلقی می‌شود.",
            },
            {
              textEn:
                "A couple of us usually grab smoothies down the street after Saturday's run—want to join us this weekend? No pressure!",
              isBest: true,
              feedbackFa:
                "دقیق، کم‌فشار، در مکان عمومی و همراه با زمان مشخص؛ بهترین الگوی دوستیابی در آمریکا.",
            },
            {
              textEn: "You have to come to my apartment for dinner tonight—I won't take no for an answer.",
              isBest: false,
              feedbackFa:
                "دعوت ناگهانی به خانه با اصرار زیاد (I won't take no for an answer) می‌تواند مرز شخصی را رد کند و فشار ایجاد نماید.",
            },
          ],
        },
        {
          id: "b1-02-q2",
          promptEn:
            "A coworker you enjoy talking to at lunch says, 'It's been great working together on this project!' You want to keep a warm professional connection without crossing boundaries. What's best?",
          promptFa:
            "همکاری که ناهار با او خوش‌صحبت هستید می‌گوید از کار مشترک لذت برده. می‌خواهید ارتباط حرفه‌ای گرم را حفظ کنید بدون اینکه از مرزها عبور کنید. کدام مناسب‌تر است؟",
          options: [
            {
              textEn:
                "Same here! Let's stay in touch—maybe we can grab lunch in the cafeteria again next month once things calm down.",
              isBest: true,
              feedbackFa:
                "حرفه‌ای، گرم و متناسب با مرزهای محیط کار در آمریکا.",
            },
            {
              textEn: "Give me your personal address so I can drop by your house this weekend.",
              isBest: false,
              feedbackFa:
                "درخواست آدرس منزل از همکار بدون دعوت او، نقض جدی حریم خصوصی در فرهنگ کاری آمریکاست.",
            },
            {
              textEn: "Okay, bye. Let me know if you need work files.",
              isBest: false,
              feedbackFa:
                "بیش از حد سرد است و فرصت حفظ یک شبکهٔ همکارانهٔ مثبت را از بین می‌برد.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "بیان نرم و کم‌فشار در عبارت‌های پیشنهادی و کاهش صدا در عبارت‌های محاوره‌ای دعوت.",
      reductions: [
        {
          writtenEn: "Would you want to...",
          spokenLikeEn: "Wəd-ʒə wannə...",
          tipFa:
            "در مکالمهٔ صمیمی، would you به «ووجَ» و want to به «وانا» کوتاه می‌شود تا دعوت سبک و دوستانه شنیده شود.",
        },
        {
          writtenEn: "A couple of us",
          spokenLikeEn: "Ə couplə-vəs",
          tipFa:
            "حرف f در of نرم تلفظ می‌شود و کل عبارت به‌صورت یک تکهٔ پیوسته ادا می‌گردد.",
        },
        {
          writtenEn: "Let me know",
          spokenLikeEn: "Lemme know",
          tipFa:
            "تلفظ طبیعی lemme know در گفت‌وگوهای دوستانه بسیار رایج‌تر از تلفظ جداجدا و کتابی است.",
        },
      ],
      drillSentences: [
        "Would you want to grab coffee after class next Thursday?",
        "A couple of us are checking out the new museum exhibit this weekend.",
        "I'll shoot you a text tomorrow—just let me know if that works for you.",
      ],
    },
    roleplay: {
      instructionFa:
        "تفاوت دعوت در دو رابطهٔ متفاوت را تمرین کنید: یک هم‌کلاسی در فعالیت تفریحی و یک همکار جدید در محل کار.",
      roles: [
        {
          id: "b1-02-r1",
          labelFa: "هم‌کلاسی باشگاه کتاب یا کلاس هنری",
          toneFa: "گرم، راحت و کم‌فشار",
          scenarioPromptFa:
            "پس از چند جلسه حضور در یک کلاس، به هم‌کلاسی‌تان پیشنهاد قهوه یا پیاده‌روی بدهید و راه ارتباطی بگیرید.",
          turns: [
            {
              partnerEn:
                "I can't believe how fast this class went by today. Do you have any fun plans for the rest of the weekend?",
              hintFa:
                "پاسخ کوتاه بدهید و زمینه را برای پیشنهاد فعالیت مشترک فراهم کنید.",
              sampleReplyEn:
                "Nothing huge—mostly just relaxing and maybe visiting the farmers market tomorrow. How about you?",
            },
            {
              partnerEn:
                "Oh, I love that market! I keep meaning to go, especially for the fresh pastries.",
              hintFa:
                "پیشنهاد مشخص و کم‌فشار بدهید و عبارت No pressure اضافه کنید.",
              sampleReplyEn:
                "If you're free around ten tomorrow, I'd love some company! No pressure at all, just thought I'd mention it.",
            },
            {
              partnerEn:
                "Actually, ten sounds great! How should I reach you?",
              hintFa:
                "پیشنهاد تبادل شماره بدهید و زمان پیگیری را مشخص کنید.",
              sampleReplyEn:
                "Let's swap numbers—I'll shoot you a quick text in the morning before I head over.",
            },
          ],
        },
        {
          id: "b1-02-r2",
          labelFa: "همکار تازه در شرکت (مرز حرفه‌ای-دوستانه)",
          toneFa: "محترمانه، مثبت و متعادل",
          scenarioPromptFa:
            "همکاری از تیم دیگر در هفتهٔ اولش است؛ او را به ناهار یا قهوهٔ کوتاه وسط روز کاری دعوت کنید بدون اینکه بیش از حد شخصی شود.",
          turns: [
            {
              partnerEn:
                "Thanks again for showing me how the dashboard works—everything is still a blur during my first week!",
              hintFa:
                "همدلی کنید و فضای راحتی بسازید.",
              sampleReplyEn:
                "Of course! Everyone feels that way the first couple of weeks—it definitely gets easier.",
            },
            {
              partnerEn:
                "Good to know it's not just me. I still haven't even figured out where people go for lunch around here.",
              hintFa:
                "پیشنهاد ناهار یا قهوهٔ کاری کم‌فشار در یک روز مشخص بدهید.",
              sampleReplyEn:
                "A few of us usually walk over to the sandwich place on Third Street on Wednesdays—would you want to join us this week?",
            },
            {
              partnerEn:
                "That would be awesome, thank you! Should I message you on Slack?",
              hintFa:
                "با گرمی تایید کنید و زمان را هماهنگ کنید.",
              sampleReplyEn:
                "Yes, Slack works great! I'll ping you around eleven-thirty on Wednesday to see if you're free.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک پیام صوتی یا گفت‌وگوی شبیه‌سازی‌شدهٔ ۹۰ ثانیه‌ای ضبط کنید که در آن به یک آشنای جدید از کلاس زبان یا باشگاه پیشنهاد یک دیدار کوتاه و مشخص می‌دهید، راه ارتباطی می‌گیرید و نشان می‌دهید که هیچ فشاری برای پذیرش نیست.",
      targetMinutes: 10,
      checklistFa: [
        "زمان و فعالیت مشخصی (نه فقط sometime) پیشنهاد دادم.",
        "حس کم‌فشار بودن و احترام به انتخاب طرف مقابل را منتقل کردم.",
        "از عبارت طبیعی مثل swap numbers یا shoot you a text استفاده کردم.",
        "مرز میان آشنایی تازه و دوستی صمیمی را رعایت کردم.",
      ],
    },
    notebookTemplate: {
      situation: "پایان یک کلاس هفتگی یا همکاری کاری با یک آشنای خوش‌برخورد",
      relationship: "آشنای دوستانه در مسیر دوستی یا همکار حرفه‌ای",
      goal: "تبدیل ارتباط سطحی به دیدار واقعی با حفظ مرزها",
      naturalPhrase:
        "Would you want to grab coffee next Thursday? No pressure at all! / Let's swap numbers.",
      tone: "دوستانه، شفاف و بدون اصرار",
      nonverbal: "گوش دادن فعال و یادآوری جزئیات گفتگوهای قبلی",
      impliedMeaning:
        "عبارت Let's hang out sometime بدون تاریخ مشخص اغلب فقط تعارف گرم است، نه قرار قطعی.",
      culturalDifference:
        "شروع دوستی در آمریکا معمولاً در فضاهای عمومی و با قرارهای کوتاه (قهوه/پیاده‌روی) انجام می‌شود نه دعوت ناگهانی به منزل.",
      exceptionsAndDiversity:
        "سرعت صمیمیت در شهرهای دانشجویی و جوامع خانوادگی بالاتر است و در برخی شهرهای بزرگ زمان بیشتری می‌برد.",
    },
  },

  {
    id: "b1-03",
    level: "B1",
    lessonNumber: 3,
    globalNumber: 29,
    subGroupFa: "درس‌های ارتباط اجتماعی",
    titleFa: "دعوت، رد دعوت و تغییر برنامه",
    titleEn: "Inviting, Declining & Rescheduling",
    culturalThemes: ["politeness", "time-planning", "social-relations"],
    situation: {
      settingFa:
        "گفت‌وگوی کوتاه بعد از تمرین عصرگاهی در باشگاه محلی شیکاگو؛ دو دوست دربارهٔ شام جمعه و تغییر زمان قرار صحبت می‌کنند.",
      relationshipFa: "دو دوست در حال هماهنگی برنامهٔ آخر هفته",
      goalFa:
        "رد مؤدبانه و صادقانهٔ دعوت بدون ایجاد دلخوری، پرهیز از قول غیرواقعی و پیشنهاد زمان جایگزین مشخص.",
      summaryFa:
        "در فرهنگ زمان‌محور آمریکا، گفتن «بله» از سر تعارف و سپس کنسل کردن لحظهٔ آخری یا حاضر نشدن (flaking) بسیار بدتر از یک «نه» مؤدبانه و زودهنگام است. یادگیری فرمول «قدردانی + رد شفاف + پیشنهاد زمان جایگزین (در صورت تمایل)» یکی از کلیدی‌ترین مهارت‌های اجتماعی سطح B1 است.",
      dialogue: [
        {
          speaker: "Chloe",
          roleFa: "دعوت‌کننده",
          textEn:
            "Hey, a few of us are getting dinner Friday night to celebrate Jordan's promotion. Would you be able to make it?",
          translationFa:
            "هی، چند نفرمون جمعه شب می‌ریم شام که ارتقای جردن رو جشن بگیریم. می‌تونی بیای؟",
          toneNoteFa:
            "دعوت صمیمی با عبارت بسیار رایج make it (رسیدن/حاضر شدن در برنامه).",
        },
        {
          speaker: "Nima",
          roleFa: "دعوت‌شده",
          textEn:
            "Oh, that sounds so fun—congrats to Jordan! I'd love to, but I'm afraid I can't make it Friday. My cousin is flying in from out of town.",
          translationFa:
            "وای، چه عالی—به جردن تبریک بگو! خیلی دوست داشتم بیام، ولی متأسفانه جمعه نمی‌تونم. پسرعموم از شهر دیگه پرواز داره میاد اینجا.",
          toneNoteFa:
            "الگوی طلایی رد مؤدبانه: ابراز اشتیاق واقعی + I'd love to, but + دلیل کوتاه بدون جزئیات اضافی.",
        },
        {
          speaker: "Chloe",
          roleFa: "دعوت‌کننده",
          textEn:
            "Totally understandable! Family visits definitely come first. We'll miss you there.",
          translationFa:
            "کاملاً قابل درکه! دیدار خانواده قطعاً در اولویته. جاتون خالیه.",
          toneNoteFa:
            "پذیرش سریع و محترمانه بدون اصرار یا سرزنش.",
        },
        {
          speaker: "Nima",
          roleFa: "دعوت‌شده",
          textEn:
            "Thanks for understanding. Also, about our coffee catch-up on Saturday morning—could we reschedule to Sunday afternoon instead? I don't want to rush through it.",
          translationFa:
            "ممنون که درک می‌کنی. راستی دربارهٔ قرار قهوه‌مون برای صبح شنبه—می‌شه بندازیمش بعدازظهر یکشنبه؟ نمی‌خوام با عجله بگذره.",
          toneNoteFa:
            "تغییر برنامهٔ پیشگیرانه (reschedule) با ارائهٔ زمان جایگزین مشخص و نشان دادن ارزش قائل شدن برای وقت دوست.",
        },
        {
          speaker: "Chloe",
          roleFa: "دعوت‌کننده",
          textEn:
            "Sunday afternoon actually works even better for me! Let's aim for two o'clock.",
          translationFa:
            "بعدازظهر یکشنبه راستش برای من حتی بهتر هم هست! بذاریم برای ساعت دو.",
          toneNoteFa:
            "انعطاف مثبت و قطعی کردن ساعت جدید.",
        },
      ],
      observationQuestionFa:
        "چرا نیما به جای گفتن Maybe I'll try to stop by به‌طور شفاف می‌گوید نمی‌تواند بیاید، و چه تأثیری روی اعتماد دوستی می‌گذارد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "I'd love to, but I'm afraid I can't make it.",
        meaningFa: "خیلی دوست داشتم، اما متأسفانه نمی‌تونم بیام.",
        toneFa: "مؤدبانه، گرم و قاطع",
        impliedMeaningFa:
          "دعوت را با احترام رد می‌کند و نشان می‌دهد رد شدن برنامه به معنای بی‌علاقگی به فرد نیست.",
        exampleEn:
          "I'd love to, but I'm afraid I can't make it to the barbecue this Saturday.",
      },
      {
        phraseEn: "Could we reschedule for sometime next week?",
        meaningFa: "می‌شه قرارمون رو برای یه وقتی هفتهٔ آینده جابه‌جا کنیم؟",
        toneFa: "محترمانه و متعهد",
        impliedMeaningFa:
          "نشان می‌دهد هنوز به دیدار علاقه‌مندید و صرفاً در حال لغو همیشگی نیستید.",
        exampleEn:
          "Something urgent came up at work—could we reschedule for Thursday afternoon?",
      },
      {
        phraseEn: "Can I take a rain check?",
        meaningFa: "می‌شه این دعوت رو برای یه بار دیگه ذخیره کنم؟",
        toneFa: "صمیمی و بسیار آمریکایی",
        impliedMeaningFa:
          "اصطلاحی رایج برای رد مؤدبانهٔ یک دعوت همراه با ابراز علاقهٔ واقعی به جبران آن در آینده.",
        exampleEn:
          "I'm wiped out tonight—can I take a rain check on dinner?",
      },
      {
        phraseEn: "Thanks so much for thinking of me!",
        meaningFa: "خیلی ممنون که به یادم بودی / من رو هم در نظر گرفتی!",
        toneFa: "قدردان و صمیمی",
        impliedMeaningFa:
          "حتی وقتی دعوت را رد می‌کنید، حس خوشایند و ارزشمندی به دعوت‌کننده می‌دهد.",
        exampleEn:
          "Thanks so much for thinking of me, even though I can't make it this time.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در آمریکا، وقت و تقویم شخصی ارزش بالایی دارد. پاسخ شفاف (RSVP) و اطلاع دادن زودهنگام هنگام تغییر برنامه نشانهٔ احترام است. اگر واقعاً نمی‌توانید یا نمی‌خواهید در برنامه‌ای شرکت کنید، یک رد محترمانه و صادقانه بسیار حرفه‌ای‌تر از دادن قول غیرواقعی و لغو لحظهٔ آخری است.",
      expectationsFa:
        "وقتی دعوتی را رد می‌کنید، نیازی به توجیه طولانی و جزئیات پزشکی یا خانوادگی نیست؛ یک دلیل کوتاه مثل I already have plans یا I have a prior commitment کافی است. اگر خودتان قرار را جابه‌جا می‌کنید، بهتر است خودتان یک یا دو زمان جایگزین پیشنهاد دهید تا نشان دهید پیگیرید.",
      nonverbalFa:
        "لحن صمیمی، لبخند یا ایموجی گرم در پیامک، و پاسخ دادن به دعوت در زمان معقول (معمولاً ظرف ۲۴ تا ۴۸ ساعت) نشانهٔ ادب اجتماعی است.",
      persianContrastFa:
        "در فرهنگ ایرانی گاهی از روی رودربایستی و برای دلخور نکردن میزبان می‌گوییم «سعی می‌کنم بیام» یا «چشم، حتماً» حتی وقتی می‌دانیم بعید است برسیم. در آمریکا این پاسخ معمولاً به‌عنوان تایید نیمه‌قطعی روی تقویم میزبان حساب می‌شود و نیامدن بدون خبر باعث دلخوری یا کاهش اعتماد می‌شود.",
      exceptionsFa:
        "در مهمانی‌های بزرگ و غیررسمی مثل Open House یا دورهمی‌های ساحلی، حضور شناور و گفتن I'll try to swing by اگر میزبان بگوید Drop by whenever کاملاً عادی است؛ اما برای شام نشسته، رزرو رستوران یا قرار دو نفره، شفافیت قطعی انتظار می‌رود.",
      quiz: [
        {
          id: "b1-03-q1",
          promptEn:
            "A friend invites you to a small dinner party this Friday, but you have a huge deadline Saturday morning and know you won't be able to go. What is the best reply?",
          promptFa:
            "دوستتان شما را برای شام کوچک جمعه دعوت می‌کند، اما صبح شنبه ددلاین سنگینی دارید و می‌دانید نمی‌توانید بروید. بهترین پاسخ چیست؟",
          options: [
            {
              textEn: "Yeah sure, I'll probably come! (and then text an hour before to cancel)",
              isBest: false,
              feedbackFa:
                "قول غیرواقعی دادن و لغو دقیقهٔ نودی (flaking) برای شام برنامه‌ریزی‌شده، بی‌احترامی به زحمت و وقت میزبان محسوب می‌شود.",
            },
            {
              textEn:
                "Thanks so much for inviting me! I'd love to, but I have a big deadline Saturday morning so I'm afraid I can't make it. Can I take a rain check?",
              isBest: true,
              feedbackFa:
                "کاملاً سنجیده! هم قدردانی دارد، هم شفاف و زودهنگام است، هم علاقه به دیدار بعدی را حفظ می‌کند.",
            },
            {
              textEn: "No, I'm busy.",
              isBest: false,
              feedbackFa:
                "اگرچه صادقانه است، اما بدون تشکر یا نرم‌کننده بیش از حد خشک و تند به نظر می‌رسد.",
            },
          ],
        },
        {
          id: "b1-03-q2",
          promptEn:
            "You need to reschedule a one-on-one lunch with a coworker because an urgent client call was just booked. Which message is best?",
          promptFa:
            "به دلیل یک تماس فوری با مشتری باید قرار ناهار دو نفره با همکارتان را جابه‌جا کنید. کدام پیام بهتر است؟",
          options: [
            {
              textEn: "Hey, sorry, I can't do lunch today. Bye.",
              isBest: false,
              feedbackFa:
                "لغو بدون توضیح مختصر و بدون پیشنهاد جایگزین این پیام ضمنی را می‌دهد که شاید دیگر علاقه‌ای به دیدار ندارید.",
            },
            {
              textEn:
                "Hey! So sorry for the short notice—an urgent client call just landed on my calendar. Could we reschedule for Thursday or Friday at the same time?",
              isBest: true,
              feedbackFa:
                "عالی! عذرخواهی برای خبر دیرهنگام، دلیل کوتاه و پیشنهاد دو گزینهٔ مشخص برای جابه‌جایی.",
            },
            {
              textEn: "Just don't show up and apologize later in the afternoon.",
              isBest: false,
              feedbackFa:
                "حاضر نشدن بدون اطلاع (no-show) در فرهنگ کاری و اجتماعی آمریکا بسیار منفی تلقی می‌شود.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "استرس ملایم روی love و afraid برای انتقال لحن همدلانه، و تلفظ طبیعی پیوندهای can't make it و could we.",
      reductions: [
        {
          writtenEn: "I'd love to, but...",
          spokenLikeEn: "I'd luv-tə, bət...",
          tipFa:
            "کلمهٔ love کشش و گرمای بیشتری می‌گیرد تا لحن تأسف واقعی منتقل شود و to به «تِ» کوتاه می‌شود.",
        },
        {
          writtenEn: "Could we reschedule?",
          spokenLikeEn: "Cəd-we re-skedʒ-əl?",
          tipFa:
            "در انگلیسی آمریکایی، schedule با صدای /sk/ («اسکِجول») تلفظ می‌شود نه /ʃ/ بریتانیایی.",
        },
        {
          writtenEn: "I can't make it.",
          spokenLikeEn: "I cæn' make-it.",
          tipFa:
            "حرف t در can't اغلب با مکث گلویی (glottal stop) ادا می‌شود و make it به هم می‌چسبد.",
        },
      ],
      drillSentences: [
        "I'd love to, but I'm afraid I can't make it this Friday.",
        "Could we reschedule for next Tuesday afternoon instead?",
        "Thanks so much for thinking of me—can I take a rain check?",
      ],
    },
    roleplay: {
      instructionFa:
        "رد دعوت و تغییر برنامه را یک بار با یک دوست صمیمی و یک بار با یک همسایه یا آشنای نیمه‌رسمی اجرا کنید.",
      roles: [
        {
          id: "b1-03-r1",
          labelFa: "رد دعوت و تغییر برنامه با دوست",
          toneFa: "گرم، صادقانه و صمیمی",
          scenarioPromptFa:
            "دوستتان شما را به کنسرت پنجشنبه شب دعوت می‌کند اما شما امتحان یا شیفت صبح جمعه دارید. مؤدبانه رد کنید و قرار دیگری برای آخر هفته پیشنهاد دهید.",
          turns: [
            {
              partnerEn:
                "Hey! I ended up with an extra ticket to the indie concert Thursday night—want to come with me?",
              hintFa:
                "تشکر کنید، با I'd love to, but رد کنید و دلیل کوتاه بیاورید.",
              sampleReplyEn:
                "Aw, thanks so much for thinking of me! I'd love to, but I'm afraid I can't make it Thursday—I have an early shift Friday morning.",
            },
            {
              partnerEn:
                "Ah, totally get it—early mornings are brutal. Maybe next time!",
              hintFa:
                "از rain check استفاده کنید و یک پیشنهاد مشخص برای آخر هفته بدهید.",
              sampleReplyEn:
                "Definitely let me take a rain check! Are you free for brunch on Sunday so I can hear all about the show?",
            },
            {
              partnerEn:
                "Ooh yes, Sunday brunch sounds amazing. Does eleven work?",
              hintFa:
                "زمان را قطعی کنید و گرم خداحافظی کنید.",
              sampleReplyEn:
                "Eleven works great! Have a blast at the concert, and I'll see you Sunday.",
            },
          ],
        },
        {
          id: "b1-03-r2",
          labelFa: "تغییر برنامهٔ قرار رسمی‌تر با همکار یا منتور",
          toneFa: "حرفه‌ای، مسئولانه و محترمانه",
          scenarioPromptFa:
            "قرار ۳۰ دقیقه‌ای با منتور یا همکارتان دارید ولی زمان آن با یک جلسهٔ اجباری تداخل پیدا کرده است. محترمانه درخواست تغییر زمان بدهید.",
          turns: [
            {
              partnerEn:
                "Hi! Just confirming we're still on for our chat at two o'clock tomorrow.",
              hintFa:
                "بابت تغییر برنامه عذرخواهی کوتاه کنید، دلیل حرفه‌ای بیاورید و دو زمان جایگزین پیشنهاد دهید.",
              sampleReplyEn:
                "Hi! I'm so sorry for the shuffle, but a mandatory team review just got moved to two. Could we reschedule for either three-thirty tomorrow or Thursday morning?",
            },
            {
              partnerEn:
                "No worries at all—these things happen. Thursday at ten works well on my end.",
              hintFa:
                "تشکر کنید و قرار جدید را تایید کنید.",
              sampleReplyEn:
                "Thank you so much for being flexible! Thursday at ten is great—I'll update the calendar invite right now.",
            },
            {
              partnerEn: "Perfect, talk to you then!",
              hintFa:
                "پاسخ کوتاه و حرفه‌ای بدهید.",
              sampleReplyEn:
                "Sounds good—looking forward to catching up Thursday!",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "دو پیام صوتی کوتاه (هرکدام ۴۵ ثانیه) ضبط کنید: اولی برای رد مؤدبانهٔ دعوت به یک مهمانی بدون دادن قول الکی، و دومی برای تغییر زمان یک قرار دو نفره با پیشنهاد دو وقت جایگزین.",
      targetMinutes: 10,
      checklistFa: [
        "از عبارت‌های طبیعی مثل I'd love to, but... و Could we reschedule... استفاده کردم.",
        "از قول مبهم یا عذرخواهی افراطی پرهیز کردم.",
        "در تغییر برنامه، زمان جایگزین مشخص پیشنهاد دادم.",
        "لحن قدردان و محترمانه را در کل پیام حفظ کردم.",
      ],
    },
    notebookTemplate: {
      situation: "رد دعوت شام دوستانه و جابه‌جایی زمان قرار قهوه یا جلسه",
      relationship: "دوست، آشنا یا همکار",
      goal: "صادق بودن دربارهٔ زمان، حفظ احترام و جلوگیری از دلخوری",
      naturalPhrase:
        "I'd love to, but I'm afraid I can't make it. / Could we reschedule for Sunday afternoon?",
      tone: "قدردان، شفاف و قابل‌اعتماد",
      nonverbal: "پاسخ‌گویی به‌موقع به دعوت و لحن گرم و مطمئن",
      impliedMeaning:
        "ارائهٔ زمان جایگزین نشان می‌دهد واقعاً مایل به دیدار هستید، نه اینکه بهانه بیاورید.",
      culturalDifference:
        "در آمریکا رد شفاف و زودهنگام بر «بله» گفتن از سر تعارف و لغو لحظهٔ آخری ترجیح داده می‌شود.",
      exceptionsAndDiversity:
        "در مهمانی‌های بزرگ و غیررسمی حضور شناور قابل قبول است، اما در قرارهای کوچک و شام‌ها پاسخ قطعی انتظار می‌رود.",
    },
  },

  {
    id: "b1-04",
    level: "B1",
    lessonNumber: 4,
    globalNumber: 30,
    subGroupFa: "درس‌های ارتباط اجتماعی",
    titleFa: "تعریف، تمجید و پاسخ به آن",
    titleEn: "Giving & Receiving Compliments",
    culturalThemes: ["politeness", "etiquette", "work-culture"],
    situation: {
      settingFa:
        "راهروی یک شرکت طراحی در سان‌فرانسیسکو پیش از شروع کار و سپس در پایان یک ارائهٔ تیمی.",
      relationshipFa: "همکاران در فضای دوستانه و نیمه‌حرفه‌ای",
      goalFa:
        "تعریف طبیعی و متناسب با بافت اجتماعی، و پذیرش تعریف با اعتمادبه‌نفس و بدون شکسته‌نفسی بیش‌ازحد.",
      summaryFa:
        "تعریف و تمجید در آمریکا یکی از اصلی‌ترین ابزارهای ایجاد پیوند اجتماعی و قدردانی حرفه‌ای است. یاد گرفتن اینکه در محیط دوستانه از چه چیزهایی تعریف کنیم، در محیط کار روی چه ویژگی‌هایی تمرکز کنیم، و چگونه تعریف را با یک «ممنون» گرم بپذیریم (به جای رد کردن آن)، تفاوت بزرگی در طبیعی بودن ارتباط ایجاد می‌کند.",
      dialogue: [
        {
          speaker: "Rachel",
          roleFa: "همکار",
          textEn:
            "Hey, I love your jacket! That green looks great on you.",
          translationFa:
            "هی، عاشق ژاکتت شدم! این رنگ سبز خیلی بهت میاد.",
          toneNoteFa:
            "تعریف رایج، صمیمی و امن دربارهٔ انتخاب لباس (نه ویژگی‌های بدنی).",
        },
        {
          speaker: "Sara",
          roleFa: "همکار",
          textEn:
            "Oh, thank you! That's so kind of you. I actually found it on sale last weekend.",
          translationFa:
            "اوه، ممنونم! خیلی لطف داری. راستش آخر هفتهٔ پیش توی حراج پیداش کردم.",
          toneNoteFa:
            "پذیرش مستقیم با Thank you + یک توضیح کوتاه و صمیمی (بسیار رایج در فرهنگ آمریکایی).",
        },
        {
          speaker: "Rachel",
          roleFa: "همکار",
          textEn:
            "Nice find! Also, I wanted to say you did an awesome job leading the client call earlier—your summary at the end kept everyone aligned.",
          translationFa:
            "چه شکار خوبی! راستی می‌خواستم بگم توی مدیریت تماس مشتریِ امروز عالی عمل کردی—جمع‌بندی آخرت باعث شد همه هم‌راستا بمونن.",
          toneNoteFa:
            "تعریف حرفه‌ای دقیق و مبتنی بر عملکرد مشخص (specific & work-focused).",
        },
        {
          speaker: "Sara",
          roleFa: "همکار",
          textEn:
            "Thank you, I really appreciate that! Your slides made it a lot easier to walk through.",
          translationFa:
            "ممنونم، واقعاً قدردانم! اسلایدهای تو هم خیلی کمک کرد که راحت‌تر توضیحش بدم.",
          toneNoteFa:
            "پذیرش تعریف با اعتمادبه‌نفس و در عین حال به رسمیت شناختن سهم همکار.",
        },
      ],
      observationQuestionFa:
        "تفاوت لحن و محتوای تعریف اول (دربارهٔ ژاکت) با تعریف دوم (دربارهٔ تماس مشتری) چیست و چرا سارا هیچ‌کدام را انکار نکرد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "I love your outfit / jacket / shoes!",
        meaningFa: "عاشق لباست / ژاکتت / کفش‌هات شدم!",
        toneFa: "گرم، پرانرژی و روزمره",
        impliedMeaningFa:
          "راهی سریع و بسیار مرسوم در آمریکا برای ایجاد حس مثبت و حتی شروع Small Talk.",
        exampleEn: "I love your shoes—where did you get them?",
      },
      {
        phraseEn: "That's so kind of you to say.",
        meaningFa: "خیلی لطف دارید که این رو می‌گید.",
        toneFa: "مؤدبانه، صمیمی و باوقار",
        impliedMeaningFa:
          "تعریف را با گرمی می‌پذیرد بدون اینکه نه مغرورانه باشد و نه تعریف را پس بزند.",
        exampleEn: "That's so kind of you to say—I'm really glad you enjoyed it!",
      },
      {
        phraseEn: "Thank you, I really appreciate that.",
        meaningFa: "ممنونم، واقعاً قدردان این حرف هستم.",
        toneFa: "حرفه‌ای، محترمانه و مطمئن",
        impliedMeaningFa:
          "بهترین پاسخ برای تمجید کاری؛ نشان می‌دهد بازخورد مثبت را جدی و ارزشمند می‌دانید.",
        exampleEn:
          "Thank you, I really appreciate that—I put a lot of thought into the structure.",
      },
      {
        phraseEn: "You did a great job handling...",
        meaningFa: "در مدیریتِ ... کار فوق‌العاده‌ای انجام دادی.",
        toneFa: "حرفه‌ای و تشویق‌کننده",
        impliedMeaningFa:
          "روی مهارت و اثر کار تمرکز می‌کند و بهترین نوع تعریف در محیط کار و دانشگاه است.",
        exampleEn:
          "You did a great job handling those tough questions during the Q&A.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در آمریکا، پذیرش ساده و گرم یک تعریف (با گفتن Thank you!) نشانهٔ ادب و اعتمادبه‌نفس سالم است. انکار کردن مداوم تعریف ممکن است به‌طور ناخواسته باعث شود طرف مقابل حس کند نظرش را رد کرده‌اید. همچنین در محیط کار، تمجیدها باید مشخص و متمرکز بر کار، مهارت یا ایده باشند، نه ظاهر شخصی.",
      expectationsFa:
        "در تعامل دوستانه، تعریف دربارهٔ انتخاب‌های فرد (لباس، کیف، سلیقهٔ موسیقی، آشپزی، چیدمان خانه) بسیار امن و رایج است. پس از پذیرش تعریف، افزودن یک جملهٔ کوتاه مثل I got it on sale یا Thanks, I've been practicing it مکالمه را نرم‌تر می‌کند.",
      nonverbalFa:
        "لبخند واقعی و تماس چشمی مستقیم هنگام گفتن Thank you. در تعریف دوستانه، لحن کمی پرانرژی‌تر است؛ در تعریف حرفه‌ای، لحن آرام، صادقانه و بدون اغراق.",
      persianContrastFa:
        "در فارسی شکسته‌نفسی و تعارف («قابلی نداره»، «چشماتون قشنگ می‌بینه»، «نه بابا این کهنه است») نشانهٔ تواضع است. اگر همین الگو را عیناً به انگلیسی برگردانید (مثلاً No, it's old and ugly یا No, I did terribly)، در بافت آمریکایی می‌تواند معذب‌کننده، غیرصمیمی یا نشانهٔ کمبود اعتمادبه‌نفس به نظر برسد.",
      exceptionsFa:
        "در محیط‌های کاری آمریکا، حتی تعریف دربارهٔ ظاهر ممکن است بسته به فرهنگ شرکت و جنسیت افراد حساس باشد؛ بنابراین در محیط‌های رسمی‌تر بهتر است تعریف را محدود به کار و مهارت کنید. همچنین بین دوستان بسیار صمیمی، شوخی یا فروتنی سبک گاهی طبیعی است، اما ابتدا پذیرش با Thank you همچنان اصل است.",
      quiz: [
        {
          id: "b1-04-q1",
          promptEn:
            "Your manager says after a presentation: 'Great work today—your analysis was super clear.' What is the most natural and professional response in a U.S. workplace?",
          promptFa:
            "مدیرتان پس از ارائه می‌گوید: «امروز کارت عالی بود—تحلیلت خیلی شفاف بود.» طبیعی‌ترین و حرفه‌ای‌ترین پاسخ در محیط کار آمریکا چیست؟",
          options: [
            {
              textEn: "No, no, it was terrible! I made so many mistakes and forgot half my points.",
              isBest: false,
              feedbackFa:
                "رد کردن شدید تعریف مدیر هم او را معذب می‌کند و هم روی نقاط ضعفی که شاید اصلاً دیده نشده تأکید می‌گذارد.",
            },
            {
              textEn:
                "Thank you, I really appreciate that! I'm glad the breakdown was helpful for the team.",
              isBest: true,
              feedbackFa:
                "عالی! تعریف را با اعتمادبه‌نفس می‌پذیرد و تمرکز را روی سودمندی کار برای تیم نگه می‌دارد.",
            },
            {
              textEn: "Yes, I know I'm the best presenter on this team.",
              isBest: false,
              feedbackFa:
                "پاسخ خودستایانه در فرهنگ کاری آمریکا غیرحرفه‌ای و دور از روحیهٔ تیمی تلقی می‌شود.",
            },
          ],
        },
        {
          id: "b1-04-q2",
          promptEn:
            "You want to compliment a new coworker you don't know very well yet. Which compliment is safest and most appropriate?",
          promptFa:
            "می‌خواهید از یک همکار جدید که هنوز خیلی او را نمی‌شناسید تعریف کنید. کدام تعریف امن‌تر و مناسب‌تر است؟",
          options: [
            {
              textEn: "You've lost a lot of weight, you look so much better!",
              isBest: false,
              feedbackFa:
                "اظهارنظر دربارهٔ وزن و بدن دیگران در آمریکا (حتی با نیت مثبت) معمولاً نامناسب و حساسیت‌برانگیز است.",
            },
            {
              textEn: "You're way prettier in person than in your profile photo.",
              isBest: false,
              feedbackFa:
                "تعریف دربارهٔ زیبایی چهره در محیط کار ممکن است عبور از مرز حرفه‌ای تلقی شود.",
            },
            {
              textEn:
                "I really liked the point you raised in the meeting—it helped us spot a blind spot early.",
              isBest: true,
              feedbackFa:
                "کاملاً حرفه‌ای، دقیق و مؤثر در ایجاد ارتباط مثبت کاری.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "کشش طبیعی و لحن صادقانه روی واژه‌های کلیدی (love, kind, really appreciate) تا تعریف مصنوعی یا طعنه‌آمیز شنیده نشود.",
      reductions: [
        {
          writtenEn: "That's so kind of you.",
          spokenLikeEn: "That's so kind-əv-you.",
          tipFa:
            "کلمات kind of you به هم پیوند می‌خورند و تکیهٔ اصلی روی so و kind قرار می‌گیرد.",
        },
        {
          writtenEn: "I really appreciate that.",
          spokenLikeEn: "I really ə-pree-shee-ayt that.",
          tipFa:
            "تلفظ دقیق تکیه روی هجای دوم (pree) به جمله وزن و صمیمیت حرفه‌ای می‌دهد.",
        },
        {
          writtenEn: "Where did you get it?",
          spokenLikeEn: "Where-dʒə get-it?",
          tipFa:
            "تبدیل did you به «جَ» و فلپ شدن t در get it به صدای نرم شبیه «گِـدیت».",
        },
      ],
      drillSentences: [
        "I love your jacket—that color really suits you!",
        "Thank you, I really appreciate that.",
        "You did an awesome job keeping the meeting on track today.",
      ],
    },
    roleplay: {
      instructionFa:
        "دادن و گرفتن تعریف را یک بار در محیط دوستانه (دربارهٔ غذا یا لباس) و یک بار در محیط حرفه‌ای (دربارهٔ کار تیمی) تمرین کنید.",
      roles: [
        {
          id: "b1-04-r1",
          labelFa: "دورهمی دوستانه (تعریف و پذیرش بدون شکسته‌نفسی افراطی)",
          toneFa: "گرم، صمیمی و پرانرژی",
          scenarioPromptFa:
            "برای یک دورهمی شیرینی یا غذا درست کرده‌اید و دوستتان از آن تعریف می‌کند؛ طبیعی پاسخ دهید و شما هم از میزبانی یا خانهٔ او تعریف کنید.",
          turns: [
            {
              partnerEn:
                "Whoa, did you make this saffron rice yourself? It smells incredible!",
              hintFa:
                "با گرمی و بدون انکار (نه بابا بد شده) تشکر کنید و یک نکتهٔ کوتاه اضافه کنید.",
              sampleReplyEn:
                "Thank you, that's so kind of you! It's an old family recipe—I'm really glad you like it.",
            },
            {
              partnerEn:
                "Seriously, it's restaurant-quality. And I love that serving dish too!",
              hintFa:
                "دوباره تشکر کوتاه کنید و از جزئیاتی در خانه یا میزبانی دوستتان تعریف کنید.",
              sampleReplyEn:
                "Thanks! Speaking of style, I love how you set up the patio—the string lights make it feel so cozy.",
            },
            {
              partnerEn:
                "Aw, thank you! We just put those up last weekend.",
              hintFa:
                "جملهٔ کوتاه و مثبت پایانی بگویید.",
              sampleReplyEn:
                "You did an amazing job with it—it's the perfect spot for dinner.",
            },
          ],
        },
        {
          id: "b1-04-r2",
          labelFa: "محیط کار (قدردانی حرفه‌ای و پذیرش مطمئن)",
          toneFa: "حرفه‌ای، دقیق و تیم‌محور",
          scenarioPromptFa:
            "همکارتان پس از یک جلسهٔ مهم از کار شما تعریف می‌کند؛ محترمانه بپذیرید و سهم او را نیز ببینید.",
          turns: [
            {
              partnerEn:
                "Hey, you did a fantastic job explaining the timeline today—the client seemed way more relaxed afterward.",
              hintFa:
                "با Thank you, I appreciate that بپذیرید و حس مثبت خود را بیان کنید.",
              sampleReplyEn:
                "Thank you, I really appreciate that! I was hoping the visual chart would clear up their questions.",
            },
            {
              partnerEn:
                "It definitely did. You stayed super calm even when they asked about the budget.",
              hintFa:
                "بپذیرید و به شکل طبیعی از همکاری او هم تمجید مشخصی بکنید.",
              sampleReplyEn:
                "Thanks—having your notes ready beforehand made a huge difference. You really helped me prepare for that question.",
            },
            {
              partnerEn: "Glad we're on the same team!",
              hintFa:
                "با گرمی حرفه‌ای جمع‌بندی کنید.",
              sampleReplyEn: "Me too—great teamwork today!",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "۳ سناریوی کوتاه را با صدای بلند اجرا و ضبط کنید: (۱) تعریف دوستانه از استایل یا مهارت یک آشنا، (۲) پاسخ طبیعی به تعریف از کارتان بدون شکسته‌نفسی افراطی، و (۳) تعریف حرفه‌ای و دقیق از عملکرد یک همکار.",
      targetMinutes: 10,
      checklistFa: [
        "در پاسخ به تعریف ابتدا با Thank you آن را پذیرفتم و ردش نکردم.",
        "در محیط کاری روی کار و مهارت تمرکز کردم نه ویژگی‌های ظاهری.",
        "از عباراتی مثل That's so kind of you و I really appreciate that استفاده کردم.",
        "لحن صمیمی و غیرمصنوعی داشتم.",
      ],
    },
    notebookTemplate: {
      situation: "تعریف از لباس در برخورد دوستانه و تمجید از ارائه در محیط کار",
      relationship: "دوستان یا همکاران",
      goal: "ایجاد حس مثبت، قدردانی دقیق و پذیرش تعریف با اعتمادبه‌نفس سالم",
      naturalPhrase:
        "I love your jacket! / That's so kind of you. / Thank you, I really appreciate that.",
      tone: "گرم و صمیمی در روابط دوستانه؛ دقیق و حرفه‌ای در محیط کار",
      nonverbal: "لبخند واقعی، تماس چشمی مستقیم و لحن صادقانه",
      impliedMeaning:
        "پذیرش سادهٔ تعریف نشانهٔ احترام به نظر گوینده است، نه خودستایی.",
      culturalDifference:
        "شکسته‌نفسی و انکار مداوم تعریف که در فارسی نشانهٔ تواضع است، در آمریکا ممکن است معذب‌کننده به نظر برسد.",
      exceptionsAndDiversity:
        "در محیط‌های کاری آمریکا تعریف دربارهٔ ظاهر یا بدن معمولاً نامناسب است؛ تمرکز باید بر عملکرد و انتخاب‌های حرفه‌ای باشد.",
    },
  },

  {
    id: "b1-05",
    level: "B1",
    lessonNumber: 5,
    globalNumber: 31,
    subGroupFa: "درس‌های ارتباط اجتماعی",
    titleFa: "صحبت دربارهٔ احساسات و تجربه‌ها",
    titleEn: "Talking About Feelings & Experiences",
    culturalThemes: ["social-relations", "privacy", "work-culture"],
    situation: {
      settingFa:
        "پیاده‌روی عصرگاهی با یک دوست در پارک دنور پس از یک هفتهٔ شلوغ کاری و تجربهٔ یک سفر کوتاه.",
      relationshipFa: "دو دوست با سطح اعتماد متوسط تا خوب",
      goalFa:
        "بیان دقیق احساسات مثبت و منفی (استرس، ناامیدی، لذت) با لحن متعادل و بدون اغراق یا ایجاد سوءتفاهم.",
      summaryFa:
        "در زبان انگلیسی آمریکایی، تفاوت ظریفی بین گفتن «کمی تحت فشارم» و «دارم از هم می‌پاشم» یا بین «ناامیدکننده بود» و «سرزنش کردن طرف مقابل» وجود دارد. در سطح B1 می‌آموزید چگونه احساسات و تجربه‌ها را شفاف، سنجیده و متناسب با سطح صمیمیت رابطه بیان کنید.",
      dialogue: [
        {
          speaker: "Jordan",
          roleFa: "دوست",
          textEn:
            "How's your week been? You seemed pretty busy when we texted Tuesday.",
          translationFa:
            "هفته‌ات چطور گذشت؟ سه‌شنبه که پیام دادیم خیلی سرت شلوغ به نظر می‌رسید.",
          toneNoteFa:
            "پرسش واقعی دربارهٔ حال طرف مقابل (فراتر از How are you? سطحی).",
        },
        {
          speaker: "Laleh",
          roleFa: "دوست",
          textEn:
            "Honestly, I've been feeling a little overwhelmed with the new project. We had two deadlines moved up at the last minute, which was pretty frustrating.",
          translationFa:
            "راستش با این پروژهٔ جدید یه کم احساس فشار و شلوغی ذهنی داشتم. دو تا ددلاین لحظهٔ آخری جلو افتاد که خیلی کلافه‌کننده بود.",
          toneNoteFa:
            "بیان صادقانه و متعادل با a little overwhelmed و pretty frustrating بدون دراماتیک کردن بیش‌ازحد.",
        },
        {
          speaker: "Jordan",
          roleFa: "دوست",
          textEn:
            "Ugh, last-minute changes are the worst. Did you at least get a chance to unwind over the weekend?",
          translationFa:
            "آخ، تغییرات دقیقهٔ نودی بدترین چیزن. حداقل آخر هفته فرصت کردی یه کم استراحت کنی و ذهنت رو آزاد کنی؟",
          toneNoteFa:
            "همدلی کوتاه (validation) بدون ارائهٔ نصیحت ناخواسته و حرکت به سمت تجربهٔ مثبت.",
        },
        {
          speaker: "Laleh",
          roleFa: "دوست",
          textEn:
            "Yeah, I went to that jazz night downtown—I really enjoyed it. It was such a relief to unplug for a few hours.",
          translationFa:
            "آره، رفتم اون شب جَز توی مرکز شهر—واقعاً خیلی بهم خوش گذشت. خیلی آرامش‌بخش بود که چند ساعت از همه چیز فاصله بگیرم.",
          toneNoteFa:
            "توازن میان بیان سختی و بیان تجربهٔ خوشایند با I really enjoyed it و such a relief.",
        },
        {
          speaker: "Jordan",
          roleFa: "دوست",
          textEn:
            "I'm so glad you got to do that. Let me know if you need to vent over coffee anytime.",
          translationFa:
            "خیلی خوشحالم که تونستی بری. هر وقت خواستی پای قهوه یه کم درد دل کنی بهم بگو.",
          toneNoteFa:
            "عبارت بسیار طبیعی vent (تخلیهٔ هیجانی / درد دل کردن بدون انتظار راه‌حل فوری).",
        },
      ],
      observationQuestionFa:
        "چرا لاله به جای گفتن I'm depressed یا Everyone at work is horrible از عبارت‌های a little overwhelmed و pretty frustrating استفاده کرد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "I'm feeling a little overwhelmed right now.",
        meaningFa: "الان یه کم احساس فشار و سنگینی کار/ذهن دارم.",
        toneFa: "صادقانه، بالغانه و سنجیده",
        impliedMeaningFa:
          "هم در روابط دوستانه و هم در محیط کار قابل استفاده است تا بدون از دست دادن کنترل، نیاز به نفس کشیدن یا کمک را بیان کنید.",
        exampleEn:
          "I'm feeling a little overwhelmed with everything on my plate this week.",
      },
      {
        phraseEn: "That was honestly pretty frustrating.",
        meaningFa: "راستش اون موضوع خیلی کلافه‌کننده/آزاردهنده بود.",
        toneFa: "شفاف ولی کنترل‌شده",
        impliedMeaningFa:
          "احساس ناراحتی را روی «موقعیت» می‌گذارد نه حمله به شخصیت افراد.",
        exampleEn:
          "Waiting two hours only to find out the form was wrong was pretty frustrating.",
      },
      {
        phraseEn: "I really enjoyed it—it was such a breath of fresh air.",
        meaningFa: "واقعاً ازش لذت بردم—واقعاً حال‌وهوام رو عوض کرد.",
        toneFa: "گرم و پرانرژی",
        impliedMeaningFa:
          "تجربهٔ مثبت را به‌شکلی طبیعی و ملموس توصیف می‌کند.",
        exampleEn:
          "I really enjoyed the workshop—it was such a breath of fresh air.",
      },
      {
        phraseEn: "I'm glad you told me / That sounds really tough.",
        meaningFa: "خوشحالم بهم گفتی / واقعاً سخت به نظر می‌رسه.",
        toneFa: "همدلانه و حمایتی",
        impliedMeaningFa:
          "به طرف مقابل احساس شنیده شدن می‌دهد بدون اینکه فوری وارد فاز نصیحت شوید.",
        exampleEn:
          "That sounds really tough—how are you holding up now?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در گفت‌وگوی آمریکایی، بیان احساسات صادقانه (به‌ویژه در میان دوستان یا در فرهنگ کار مدرن که به سلامت روان توجه دارد) پذیرفته شده است، اما معمولاً از نرم‌کننده‌ها (softeners) مثل a little, pretty, kind of استفاده می‌شود تا سخن متعادل بماند. همچنین در مواجهه با درد دل دیگران، اغلب ابتدا «همدلی» (That sounds tough) انتظار می‌رود، نه راه‌حل فوری.",
      expectationsFa:
        "میزان افشای احساسات باید با عمق رابطه متناسب باشد: با همکار یا آشنای تازه، بیان فشار کاری با I've got a lot on my plate مناسب‌تر از باز کردن جزئیات عمیق عاطفی (oversharing) است. همچنین استفاده از جملهٔ «من احساس می‌کنم...» (I-statements) از سوءتفاهم و تدافعی شدن طرف مقابل جلوگیری می‌کند.",
      nonverbalFa:
        "هنگام شنیدن احساسات دوست، تماس چشمی آرام، تکان دادن سر و پرهیز از نگاه کردن به گوشی نشانهٔ توجه واقعی است. در بیان احساسات منفی، لحن آرام‌تر و مکث‌های کوتاه اثرگذاری بیشتری از صدای بلند دارد.",
      persianContrastFa:
        "برخی واژگان احساسی در فارسی اگر لفظ‌به‌لفظ ترجمه شوند در انگلیسی بار بسیار سنگین‌تری دارند؛ مثلاً «افسرده شدم» در فارسی ممکن است برای یک عصر کسل‌کننده به کار رود، اما I'm depressed در انگلیسی اغلب بار بالینی جدی دارد و در مکالمهٔ روزمره معمولاً I'm feeling a bit down یا I'm bummed out طبیعی‌تر است.",
      exceptionsFa:
        "نسل‌های جوان‌تر در آمریکا (Millennials و Gen Z) معمولاً راحت‌تر و بازتر دربارهٔ استرس، اضطراب و فرسودگی شغلی (burnout) صحبت می‌کنند، در حالی که برخی افراد مسن‌تر یا محیط‌های کاری سنتی‌تر (مثل حقوقی یا مالی) رویکرد محتاطانه‌تری نسبت به بیان احساسات در محل کار دارند.",
      quiz: [
        {
          id: "b1-05-q1",
          promptEn:
            "Your weekend camping trip got rained out and you're mildly disappointed. Which sentence expresses your feeling naturally without overstating it?",
          promptFa:
            "سفر کمپینگ آخر هفته‌تان به خاطر باران لغو شد و کمی ناراحتید. کدام جمله احساستان را طبیعی و بدون اغراق بیان می‌کند؟",
          options: [
            {
              textEn: "I am completely depressed and my whole life is ruined.",
              isBest: false,
              feedbackFa:
                "به‌شدت اغراق‌آمیز است و ممکن است طرف مقابل را نگران سلامت روان شما کند.",
            },
            {
              textEn:
                "I'm pretty bummed out that it rained, honestly—I was really looking forward to it.",
              isBest: true,
              feedbackFa:
                "کاملاً طبیعی، آمریکایی و متناسب با شدت واقعی اتفاق!",
            },
            {
              textEn: "I have zero emotions about weather events.",
              isBest: false,
              feedbackFa:
                "خشک و غیرطبیعی در مکالمهٔ روزمره است.",
            },
          ],
        },
        {
          id: "b1-05-q2",
          promptEn:
            "A friend shares that they've been feeling overwhelmed at their new job. What is the most supportive first response?",
          promptFa:
            "دوستتان می‌گوید در شغل جدیدش احساس فشار و شلوغی ذهنی دارد. حمایتی‌ترین واکنش اول چیست؟",
          options: [
            {
              textEn: "Well, you shouldn't have taken that job—I told you so.",
              isBest: false,
              feedbackFa:
                "سرزنش‌کننده است و حس امنیت عاطفی مکالمه را از بین می‌برد.",
            },
            {
              textEn: "Stop complaining; lots of people have harder jobs than you.",
              isBest: false,
              feedbackFa:
                "نادیده گرفتن احساس طرف مقابل (invalidating) در روابط آمریکایی بسیار ناخوشایند تلقی می‌شود.",
            },
            {
              textEn:
                "That sounds really stressful—starting a new role is a lot to juggle. Do you want to vent, or brainstorm some ways to make it easier?",
              isBest: true,
              feedbackFa:
                "عالی! هم همدلی می‌کند و هم می‌پرسد آیا دوستش فقط می‌خواهد درد دل کند یا دنبال راه‌حل است.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "نرمی تکیه روی قیدهای تعدیل‌کننده (a little, pretty, really) و تلفظ درست واژگان چندبخشی احساسی مثل overwhelmed و frustrating.",
      reductions: [
        {
          writtenEn: "a little overwhelmed",
          spokenLikeEn: "ə lid-əl o-vər-WELMD",
          tipFa:
            "دو t در little با فلپ نرم شبیه «لیدِل» تلفظ می‌شود و تکیهٔ اصلی روی بخش آخر overwhelmed می‌افتد.",
        },
        {
          writtenEn: "kind of frustrating",
          spokenLikeEn: "kinda FRUS-tray-ding",
          tipFa:
            "در گفتار طبیعی، kind of به kinda کاهش می‌یابد و حرف r اول در frustrating را نباید جا انداخت.",
        },
        {
          writtenEn: "I really enjoyed it.",
          spokenLikeEn: "I rilly in-JOY-dit.",
          tipFa:
            "پیوند enjoyed و it به صدای نرم «اِن‌جوی‌دیت» باعث روان شدن جمله می‌شود.",
        },
      ],
      drillSentences: [
        "Honestly, I've been feeling a little overwhelmed this week.",
        "It was pretty frustrating when the flight got delayed twice.",
        "I really enjoyed the concert—it was such a relief to unwind.",
      ],
    },
    roleplay: {
      instructionFa:
        "بیان احساسات و تجربه‌ها را یک بار در گپ با یک دوست و یک بار در گفت‌وگوی کوتاه و حرفه‌ای با مدیر یا همکار تمرین کنید.",
      roles: [
        {
          id: "b1-05-r1",
          labelFa: "گفت‌وگوی صمیمی با دوست بعد از هفتهٔ سخت",
          toneFa: "صادقانه، گرم و متعادل",
          scenarioPromptFa:
            "هفتهٔ سختی در دانشگاه یا محل کار داشتید ولی یک تجربهٔ کوچک آخر هفته حالتان را بهتر کرد. هر دو حس را متعادل بیان کنید.",
          turns: [
            {
              partnerEn:
                "Hey! Good to see you—how are you holding up after that crazy week?",
              hintFa:
                "احساس فشار را صادقانه ولی بدون اغراق بیان کنید.",
              sampleReplyEn:
                "Honestly, I've been a little overwhelmed with all the exams, and a group project mix-up was pretty frustrating.",
            },
            {
              partnerEn:
                "Oof, group projects can be so draining. Did you get to do anything fun to reset?",
              hintFa:
                "دربارهٔ تجربهٔ مثبتتان با I really enjoyed it صحبت کنید.",
              sampleReplyEn:
                "Yeah! I went hiking with my sister yesterday and I really enjoyed it—it felt great to get some fresh air.",
            },
            {
              partnerEn:
                "That sounds wonderful. Let me know if you want to grab dinner next week and catch up more!",
              hintFa:
                "قدردانی کنید و حس مثبت را برگردانید.",
              sampleReplyEn:
                "I'd love that—thanks for checking in on me, it really helps.",
            },
          ],
        },
        {
          id: "b1-05-r2",
          labelFa: "بیان فشار کاری با همکار یا مدیر (حرفه‌ای)",
          toneFa: "آرام، شفاف و راه‌حل‌محور",
          scenarioPromptFa:
            "حجم کارتان این هفته زیاد است و می‌خواهید بدون شکایت تند یا اغراق، موضوع را با مدیرتان در میان بگذارید.",
          turns: [
            {
              partnerEn:
                "Quick check-in—how are you feeling about the workload for Friday's launch?",
              hintFa:
                "با لحن حرفه‌ای از overwhelmed یا a lot on my plate استفاده کنید.",
              sampleReplyEn:
                "To be transparent, I'm feeling a little stretched thin with both the client deck and the QA testing due Friday.",
            },
            {
              partnerEn:
                "I'm glad you flagged that early. Which part is taking the most time?",
              hintFa:
                "مسئله را دقیق و بدون سرزنش دیگران توضیح دهید.",
              sampleReplyEn:
                "The QA testing has been a bit tricky because the specs changed yesterday. If we can prioritize the client deck first, I can finish both cleanly.",
            },
            {
              partnerEn:
                "That makes total sense—let's push the final QA review to Monday morning.",
              hintFa:
                "قدردانی و ابراز آرامش حرفه‌ای کنید.",
              sampleReplyEn:
                "That's a huge relief—thank you so much for working that out with me.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک ویس ۹۰ ثانیه‌ای ضبط کنید و یک هفتهٔ اخیرتان را برای یک دوست آمریکایی تعریف کنید: یک چالش کلافه‌کننده را بدون اغراق شرح دهید، یک تجربهٔ لذت‌بخش را توصیف کنید و در پایان حال او را هم بپرسید.",
      targetMinutes: 10,
      checklistFa: [
        "از تعدیل‌کننده‌هایی مثل a little یا pretty برای لحن متعادل استفاده کردم.",
        "بین بیان احساس واقعی و اغراق یا oversharing تعادل برقرار کردم.",
        "هم احساس منفی و هم تجربهٔ مثبت را دقیق نام‌گذاری کردم.",
        "از واژه‌های سنگین نابجا مثل depressed برای ناراحتی‌های خفیف پرهیز کردم.",
      ],
    },
    notebookTemplate: {
      situation: "گپ با دوست یا همکار دربارهٔ فشارهای هفته و تجربه‌های اخیر",
      relationship: "دوست نزدیک/متوسط یا همکار و مدیر",
      goal: "بیان صادقانه و دقیق احساسات بدون اغراق، سرزنش یا ایجاد سوءتفاهم",
      naturalPhrase:
        "I'm feeling a little overwhelmed. / That was pretty frustrating. / I really enjoyed it.",
      tone: "صادقانه، متعادل و غیرتهاجمی",
      nonverbal: "گوش دادن فعال، لحن آرام و مکث‌های کوتاه",
      impliedMeaning:
        "استفاده از a little یا pretty شدت جمله را کنترل می‌کند تا فضای گفت‌وگو امن و منطقی بماند.",
      culturalDifference:
        "واژه‌هایی مثل depressed در انگلیسی بار جدی‌تری نسبت به کاربرد روزمرهٔ «افسرده» در فارسی دارند؛ برای دلخوری‌های کوچک bummed out یا down دقیق‌تر است.",
      exceptionsAndDiversity:
        "نسل‌های جوان‌تر و محیط‌های کاری مدرن راحت‌تر دربارهٔ استرس صحبت می‌کنند، اما محیط‌های سنتی‌تر لحن خویشتن‌دارتری می‌پسندند.",
    },
  },

  // =========================================================================
  // Group 2: درس‌های جامعه و زندگی (Lessons 6–12)
  // =========================================================================
  {
    id: "b1-06",
    level: "B1",
    lessonNumber: 6,
    globalNumber: 32,
    subGroupFa: "درس‌های جامعه و زندگی",
    titleFa: "کار گروهی و همکاران",
    titleEn: "Teamwork & Coworkers",
    culturalThemes: ["work-culture", "politeness", "time-planning"],
    situation: {
      settingFa:
        "یک میز کار مشترک در شرکتی در سیاتل؛ دو همکار در حال تقسیم وظایف برای آماده‌سازی گزارش فصلی تا روز پنجشنبه هستند.",
      relationshipFa: "همکاران هم‌رده در یک تیم پروژه",
      goalFa:
        "تقسیم شفاف وظایف، گزارش صادقانهٔ پیشرفت، درخواست کمک بدون خجالت و بیان نگرانی پیش از تبدیل شدن به بحران.",
      summaryFa:
        "در محیط کار آمریکا، کار تیمی بر پایهٔ مالکیت روشن وظایف (ownership)، ارتباط پیشگیرانه (proactive updates) و درخواست کمکِ به‌موقع بنا می‌شود. پنهان کردن مشکل تا لحظهٔ آخر از نظر حرفه‌ای بسیار بدتر از گفتن زودهنگام «این بخش گیر کرده، می‌تونی نگاهی بندازی؟» است.",
      dialogue: [
        {
          speaker: "Devon",
          roleFa: "همکار پروژه",
          textEn:
            "Hey, quick sync on the quarterly deck—I've wrapped up the sales charts, and I'm about halfway through the regional breakdown. How's your section coming along?",
          translationFa:
            "هی، یه هماهنگی سریع دربارهٔ فایل ارائهٔ فصلی—نمودارهای فروش رو تموم کردم و حدود نصف تحلیل منطقه‌ای رو رفتم جلو. بخش تو چطور پیش می‌ره؟",
          toneNoteFa:
            "گزارش پیشرفت کوتاه، دقیق و بدون حاشیه (quick sync / wrapped up / halfway through).",
        },
        {
          speaker: "Tara",
          roleFa: "همکار پروژه",
          textEn:
            "I finished the customer feedback summary, though I ran into a snag with the survey numbers—two columns aren't matching up. Would you mind taking a quick look when you have ten minutes?",
          translationFa:
            "جمع‌بندی بازخورد مشتری‌ها رو تموم کردم، ولی توی عددهای نظرسنجی به یه گره خوردم—دو تا ستون با هم نمی‌خونه. اشکال نداره وقتی ده دقیقه وقت داشتی یه نگاه سریع بندازی؟",
          toneNoteFa:
            "بیان زودهنگام مشکل (ran into a snag) همراه با درخواست کمک مؤدبانه و احترام به وقت همکار.",
        },
        {
          speaker: "Devon",
          roleFa: "همکار پروژه",
          textEn:
            "Not at all! Let's look at it right after lunch. Also, just to make sure we're on the same page, are you handling the executive summary, or should I take a first pass at it?",
          translationFa:
            "اصلاً! بذار دقیقاً بعد ناهار نگاهش کنیم. راستی، صرفاً برای اینکه مطمئن بشیم برداشتمون یکیه، خلاصهٔ مدیریتی با توئه یا من نسخهٔ اولیه رو بنویسم؟",
          toneNoteFa:
            "شفاف‌سازی تقسیم کار (on the same page / take a first pass) برای پیشگیری از سوءتفاهم.",
        },
        {
          speaker: "Tara",
          roleFa: "همکار پروژه",
          textEn:
            "Oh, good catch—I thought I was doing the appendix and you were drafting the summary! If you take the first pass, I'll review it and polish the formatting by Wednesday afternoon.",
          translationFa:
            "اوه، خوب شد گفتی—فکر می‌کردم ضمیمه با منه و پیش‌نویس خلاصه با تو! اگه نسخهٔ اول رو تو بنویسی، من تا چهارشنبه عصر بازبینی می‌کنم و صفحه‌آراییش رو مرتب می‌کنم.",
          toneNoteFa:
            "رفع سوءتفاهم بدون سرزنش (good catch) و تعیین مسئولیت و زمان تحویل روشن.",
        },
      ],
      observationQuestionFa:
        "چگونه Devon و Tara سوءتفاهم دربارهٔ خلاصهٔ مدیریتی را بدون سرزنش یکدیگر حل کردند و چرا عبارت good catch لحن مکالمه را مثبت نگه داشت؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Just to make sure we're on the same page...",
        meaningFa: "فقط برای اینکه مطمئن بشیم هر دو برداشت یکسانی داریم...",
        toneFa: "حرفه‌ای، شفاف و غیرتهاجمی",
        impliedMeaningFa:
          "بدون متهم کردن همکار به فراموشی یا اشتباه، تقسیم وظایف و جزئیات را دوباره چک می‌کند.",
        exampleEn:
          "Just to make sure we're on the same page, we're aiming to send the draft by Thursday at noon, right?",
      },
      {
        phraseEn: "I ran into a quick snag with...",
        meaningFa: "توی بخشِ ... به یک مشکل/گره کوچک برخوردم.",
        toneFa: "آرام، صادقانه و راه‌حل‌محور",
        impliedMeaningFa:
          "نشان می‌دهد کنترل اوضاع را دارید ولی به‌موقع مانع را اعلام می‌کنید.",
        exampleEn:
          "I ran into a quick snag with the export file—could you double-check the permissions?",
      },
      {
        phraseEn: "Would you have bandwidth to take a look at this?",
        meaningFa: "آیا الان ظرفیت/وقت داری یه نگاهی به این بندازی؟",
        toneFa: "بسیار محترمانه و رایج در محیط کار آمریکا",
        impliedMeaningFa:
          "به حجم کار همکار احترام می‌گذارد و به او اجازه می‌دهد صادقانه بگوید وقت دارد یا نه.",
        exampleEn:
          "Would you have bandwidth to review my slides before tomorrow's stand-up?",
      },
      {
        phraseEn: "I can take the first pass at it if you'd like.",
        meaningFa: "اگه مایل باشی من می‌تونم نسخهٔ اولیه رو آماده کنم.",
        toneFa: "پیش‌قدم، همکارانه و حرفه‌ای",
        impliedMeaningFa:
          "ابتکار عمل و مسئولیت‌پذیری تیمی را نشان می‌دهد.",
        exampleEn:
          "I can take the first pass at the agenda and share it in the channel by three.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در تیم‌های کاری آمریکا، «ارتباط زودهنگام» (early flagging) یک ارزش حرفه‌ای کلیدی است. همکاران انتظار دارند اگر مشکلی پیش آمد یا تقسیم کار مبهم بود، پیش از ددلاین مطرح شود تا تیم بتواند راه‌حل پیدا کند. پنهان کردن مشکل برای حفظ ظاهر، اعتماد تیمی را تضعیف می‌کند.",
      expectationsFa:
        "وقتی از همکار کمک می‌خواهید، بهتر است دقیق بگویید چه چیزی نیاز دارید و چقدر زمان می‌برد (مثلاً ten minutes / a quick look). همچنین پایان دادن به هماهنگی با تعیین مسئولیت و زمان مشخص (who owns what by when) بسیار ارزشمند است.",
      nonverbalFa:
        "در گفت‌وگوی حضوری یا تماس ویدیویی تیمی، لحن آرام، یادداشت برداشتن کوتاه و ارسال جمع‌بندی مکتوب (مثل پیام کوتاه در Slack یا ایمیل) نشان‌دهندهٔ حرفه‌ای بودن و دقت است.",
      persianContrastFa:
        "در برخی محیط‌های کاری فارسی‌زبان ممکن است درخواست کمک از همکار یا اعلام «اینجا گیر کردم» به اشتباه نشانهٔ ضعف تلقی شود یا تقسیم وظایف به‌صورت شفاهی و کلی باقی بماند. در آمریکا، پرسیدن سؤال شفاف و مکتوب کردن تقسیم کار نشانهٔ پختگی و قابل‌اعتماد بودن است.",
      exceptionsFa:
        "در شرکت‌های استارتاپی و فناوری آمریکا لحن کار تیمی بسیار غیررسمی و مستقیم است (استفاده از Slack، نام کوچک، عبارات کوتاه مثل quick sync)، اما در نهادهای دولتی، حقوقی یا شرکت‌های سنتی‌تر، ایمیل‌های رسمی‌تر و هماهنگی سلسله‌مراتبی‌تر رایج‌تر است.",
      quiz: [
        {
          id: "b1-06-q1",
          promptEn:
            "It's Tuesday afternoon and you realize a data file you need for Thursday's team presentation has missing numbers. What is the best approach with your teammate?",
          promptFa:
            "عصر سه‌شنبه است و متوجه می‌شوید فایل داده‌ای که برای ارائهٔ پنجشنبه لازم دارید اعداد ناقصی دارد. بهترین رویکرد با هم‌تیمی‌تان چیست؟",
          options: [
            {
              textEn: "Wait until Thursday morning and hope nobody notices the missing numbers.",
              isBest: false,
              feedbackFa:
                "پنهان کردن مشکل تا لحظهٔ ارائه، شدیداً به اعتماد تیمی و اعتبار حرفه‌ای آسیب می‌زند.",
            },
            {
              textEn:
                "Flag it now: 'Hey, quick heads-up—I ran into a snag with the dataset and a few rows are missing. Do you have ten minutes to check where the updated sheet is?'",
              isBest: true,
              feedbackFa:
                "کاملاً حرفه‌ای! هم زود هشدار می‌دهد (heads-up)، هم مشخص و محترمانه کمک می‌خواهد.",
            },
            {
              textEn: "Message them: 'Your data file is completely broken and ruining my work.'",
              isBest: false,
              feedbackFa:
                "لحن سرزنش‌گرانه باعث تدافعی شدن همکار و تنش در تیم می‌شود.",
            },
          ],
        },
        {
          id: "b1-06-q2",
          promptEn:
            "You're not sure whether you or your coworker is supposed to email the vendor today. How should you clarify politely?",
          promptFa:
            "مطمئن نیستید امروز شما باید به تأمین‌کننده ایمیل بزنید یا همکارتان. چگونه مؤدبانه شفاف‌سازی می‌کنید؟",
          options: [
            {
              textEn:
                "Just to make sure we're on the same page, are you reaching out to the vendor today, or would you like me to send that note?",
              isBest: true,
              feedbackFa:
                "شفاف، همکارانه و بدون هیچ بار سرزنش.",
            },
            {
              textEn: "Why haven't you emailed the vendor yet? That was obviously your job.",
              isBest: false,
              feedbackFa:
                "اتهام‌زنی مستقیم در تیم‌های آمریکایی غیرحرفه‌ای است و رابطهٔ کاری را خراب می‌کند.",
            },
            {
              textEn: "Don't ask at all and just skip sending the email.",
              isBest: false,
              feedbackFa:
                "رها کردن ابهام باعث افتادن کار روی زمین (dropping the ball) می‌شود.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "ریتم روان در عبارت‌های کوتاه کاری و پرهیز از لحن امری هنگام درخواست کمک.",
      reductions: [
        {
          writtenEn: "Would you mind taking a look?",
          spokenLikeEn: "Wəd-ʒə mind takin'-ə look?",
          tipFa:
            "تبدیل would you به «ووجَ» و کوتاه شدن ing در taking به صدای نرم، لحن درخواست را دوستانه‌تر می‌کند.",
        },
        {
          writtenEn: "How's it coming along?",
          spokenLikeEn: "Howz-it comin'-əlong?",
          tipFa:
            "پیوند coming along به‌صورت یک عبارت واحد با تکیه روی com و long.",
        },
        {
          writtenEn: "Just to make sure",
          spokenLikeEn: "Jəs-tə make sure",
          tipFa:
            "کلمهٔ just کوتاه و سریع ادا می‌شود تا جمله لحن ملایم و بدون فشار داشته باشد.",
        },
      ],
      drillSentences: [
        "Just to make sure we're on the same page, I'll handle the slides and you'll draft the summary.",
        "I ran into a quick snag with the spreadsheet—do you have ten minutes to take a look?",
        "I'm about halfway through my part and should be ready to share it by three.",
      ],
    },
    roleplay: {
      instructionFa:
        "کار گروهی را یک بار با یک هم‌تیمی هم‌رده برای رفع سوءتفاهم تقسیم کار و یک بار هنگام گزارش پیشرفت به سرپرست پروژه تمرین کنید.",
      roles: [
        {
          id: "b1-06-r1",
          labelFa: "هماهنگی با همکار هم‌رده و درخواست کمک",
          toneFa: "دوستانه، شفاف و راه‌حل‌محور",
          scenarioPromptFa:
            "نیمی از بخش خود را تمام کرده‌اید اما در یک بخش فنی گیر کرده‌اید و دربارهٔ بخش پایانی هم مطمئن نیستید با کیست.",
          turns: [
            {
              partnerEn:
                "Hey! Checking in before tomorrow's deadline—how's your half of the report looking?",
              hintFa:
                "گزارش پیشرفت کوتاه بدهید و مشکل را با ran into a snag مطرح کنید.",
              sampleReplyEn:
                "Pretty good overall—I finished the first two sections, though I ran into a quick snag with the budget chart.",
            },
            {
              partnerEn:
                "Oh, I've fought with that template before! Do you want me to hop on a quick call to fix it together?",
              hintFa:
                "با قدردانی بپذیرید و تقسیم کار بخش پایانی را شفاف کنید.",
              sampleReplyEn:
                "That would be a huge help, thank you! Also, just to make sure we're on the same page, are you pulling together the final checklist, or should I take a first pass at it?",
            },
            {
              partnerEn:
                "I can handle the checklist if you clean up the budget chart once we fix it. Sound fair?",
              hintFa:
                "توافق را تایید کنید و زمان تحویل را ببندید.",
              sampleReplyEn:
                "Totally fair—let's sync at two, and I'll have the chart updated before five.",
            },
          ],
        },
        {
          id: "b1-06-r2",
          labelFa: "گزارش پیشرفت و بیان نگرانی به سرپرست پروژه",
          toneFa: "حرفه‌ای، پیشگیرانه و منظم",
          scenarioPromptFa:
            "بخشی از پروژه به تأخیر افتاده چون فایل از تیم دیگر نرسیده؛ بدون بدگویی از تیم دیگر، وضعیت و راه‌حل پیشنهادی را گزارش دهید.",
          turns: [
            {
              partnerEn:
                "How are we tracking for Friday's client demo?",
              hintFa:
                "ابتدا بخش‌های آماده را بگویید و سپس با لحن بی‌طرفانه مانع را اعلام کنید.",
              sampleReplyEn:
                "Most of the demo is ready to go, though I wanted to flag one risk—we're still waiting on the updated pricing figures from finance.",
            },
            {
              partnerEn:
                "Good thing you told me now. Have we followed up with them?",
              hintFa:
                "اقدام انجام‌شده و گزینهٔ جایگزین را پیشنهاد دهید.",
              sampleReplyEn:
                "Yes, I sent a friendly reminder this morning. If we don't hear back by tomorrow noon, I can use placeholder numbers and note them clearly during the demo.",
            },
            {
              partnerEn:
                "Love that backup plan. Keep me posted tomorrow morning.",
              hintFa:
                "پاسخ کوتاه و مطمئن بدهید.",
              sampleReplyEn:
                "Will do—I'll send you an update as soon as they reply.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک پیام صوتی یا گزارش کوتاه ۹۰ ثانیه‌ای برای تیم فرضی خود ضبط کنید: پیشرفت کارتان را گزارش دهید، یک گره کوچک را صادقانه اعلام کنید، مؤدبانه درخواست ۱۰ دقیقه کمک کنید و تقسیم کار مرحلهٔ بعدی را شفاف ببندید.",
      targetMinutes: 10,
      checklistFa: [
        "گزارش پیشرفت را کوتاه، مشخص و واقع‌بینانه بیان کردم.",
        "مانع را بدون سرزنش دیگران مطرح کردم.",
        "درخواست کمک را با احترام به وقت همکار بیان کردم.",
        "از عبارت‌های حرفه‌ای مثل on the same page و ran into a snag استفاده کردم.",
      ],
    },
    notebookTemplate: {
      situation: "هماهنگی میانهٔ هفته با همکار برای گزارش یا پروژهٔ تیمی",
      relationship: "همکار هم‌رده یا سرپرست پروژه",
      goal: "شفاف‌سازی تقسیم وظایف، درخواست کمک به‌موقع و پیشگیری از سوءتفاهم",
      naturalPhrase:
        "Just to make sure we're on the same page... / I ran into a quick snag... / Do you have bandwidth to take a look?",
      tone: "حرفه‌ای، همکارانه و راه‌حل‌محور",
      nonverbal: "لحن آرام، جمع‌بندی مکتوب پس از هماهنگی و پایبندی به زمان",
      impliedMeaning:
        "اعلام زودهنگام مشکل نشانهٔ مسئولیت‌پذیری است، نه ناتوانی.",
      culturalDifference:
        "در محیط کار آمریکا، مکتوب کردن تقسیم کار و پرسیدن سؤال شفاف برای پیشگیری از خطا بسیار تشویق می‌شود.",
      exceptionsAndDiversity:
        "تیم‌های استارتاپی سریع و غیررسمی‌ترند (Slack/sync)، اما سازمان‌های سنتی‌تر هماهنگی مکتوب‌تر و رسمی‌تر دارند.",
    },
  },

  {
    id: "b1-07",
    level: "B1",
    lessonNumber: 7,
    globalNumber: 33,
    subGroupFa: "درس‌های جامعه و زندگی",
    titleFa: "مشارکت در جلسه",
    titleEn: "Participating in Meetings",
    culturalThemes: ["work-culture", "politeness", "etiquette"],
    situation: {
      settingFa:
        "جلسهٔ هفتگی تیم بازاریابی در بوستون (به‌صورت ترکیبی حضوری و زوم) برای تصمیم‌گیری دربارهٔ زمان‌بندی کمپین جدید.",
      relationshipFa: "اعضای تیم و مدیر جلسه در یک نشست کاری ساختاریافته",
      goalFa:
        "ورود مؤدبانه به بحث، اظهار نظر شفاف، موافقت یا مخالفت سازنده و تفاوت‌گذاری میان جلسهٔ رسمی و گفت‌وگوی آزاد.",
      summaryFa:
        "در فرهنگ جلسات آمریکا، سکوت کامل در طول جلسه اغلب به معنی بی‌مشارکتی یا موافقت فرض می‌شود، اما قطع کردن وسط حرف دیگران هم ناپسند است. یادگیری عبارات استاندارد برای نوبت گرفتن، ایده دادن و مخالفت محترمانه (disagreeing diplomatically) باعث می‌شود صدای شما حرفه‌ای و تأثیرگذار شنیده شود.",
      dialogue: [
        {
          speaker: "Elena",
          roleFa: "مدیر جلسه",
          textEn:
            "So the proposal is to launch the email campaign next Monday instead of Wednesday. Any thoughts before we lock this in?",
          translationFa:
            "پس پیشنهاد اینه که کمپین ایمیلی رو به جای چهارشنبه، دوشنبهٔ آینده اجرا کنیم. نظری هست قبل از اینکه قطعی‌ش کنیم؟",
          toneNoteFa:
            "باز کردن فضا برای نظر تیم با عبارت رایج lock this in (قطعی کردن تصمیم).",
        },
        {
          speaker: "Amir",
          roleFa: "عضو تیم",
          textEn:
            "Can I jump in for a second? I like the idea of getting ahead of the holiday rush, though I'm a little concerned that Monday might not give design enough time to finalize the visuals.",
          translationFa:
            "می‌تونم یه لحظه وارد بحث بشم؟ ایدهٔ جلو افتادن از شلوغی تعطیلات رو دوست دارم، اما کمی نگرانم که دوشنبه به تیم طراحی وقت کافی برای نهایی کردن طرح‌ها نده.",
          toneNoteFa:
            "الگوی طلایی مخالفت سازنده: نوبت گرفتن مؤدبانه + تایید بخش مثبت ایده + بیان نگرانی روی موضوع (نه روی شخص).",
        },
        {
          speaker: "Marcus",
          roleFa: "طراح تیم",
          textEn:
            "To build on Amir's point, Tuesday afternoon would actually give us a solid buffer to test the links too.",
          translationFa:
            "در تکمیل نکتهٔ امیر، بعدازظهر سه‌شنبه راستش یه حاشیهٔ امن خوب بهمون می‌ده که لینک‌ها رو هم تست کنیم.",
          toneNoteFa:
            "حمایت حرفه‌ای از ایدهٔ همکار و ارائهٔ راه میانه با To build on... و buffer.",
        },
        {
          speaker: "Elena",
          roleFa: "مدیر جلسه",
          textEn:
            "That's a great point—I'm glad you brought that up. Does Tuesday at two work for everyone?",
          translationFa:
            "نکتهٔ خیلی خوبیه—خوشحالم مطرحش کردید. سه‌شنبه ساعت دو برای همه خوبه؟",
          toneNoteFa:
            "قدردانی از مخالفت سازنده و حرکت به سمت اجماع سریع.",
        },
        {
          speaker: "Amir",
          roleFa: "عضو تیم",
          textEn: "Tuesday at two works well on my end.",
          translationFa: "سه‌شنبه ساعت دو برای من کاملاً مناسبه.",
          toneNoteFa:
            "تایید کوتاه و شفاف پایان بحث.",
        },
      ],
      observationQuestionFa:
        "امیر چگونه با پیشنهاد مدیر جلسه مخالفت کرد بدون اینکه بگوید «این ایده اشتباه است» و چرا این ساختار در جلسات آمریکایی مؤثرتر است؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Can I jump in for a quick second?",
        meaningFa: "می‌تونم یه لحظه کوتاه وارد بحث بشم؟",
        toneFa: "مؤدبانه، فعال و مناسب جلسات حضوری و آنلاین",
        impliedMeaningFa:
          "در جلسات پرشتاب، بدون بی‌ادبی و پریدن وسط جملهٔ دیگران، نوبت صحبت می‌گیرد.",
        exampleEn:
          "Can I jump in for a quick second before we move to the next agenda item?",
      },
      {
        phraseEn: "To build on [Name]'s point...",
        meaningFa: "در تکمیل نکتهٔ [نام همکار]...",
        toneFa: "تیم‌محور و بسیار حرفه‌ای",
        impliedMeaningFa:
          "نشان می‌دهد فعالانه به همکاران گوش داده‌اید و به آن‌ها اعتبار (credit) می‌دهید.",
        exampleEn:
          "To build on Priya's point, we could also survey our beta users first.",
      },
      {
        phraseEn: "I see where you're coming from, though I'm a bit concerned about...",
        meaningFa: "متوجه دیدگاهتون هستم، ولی کمی دربارهٔ ... نگرانم.",
        toneFa: "دیپلماتیک، محترمانه و قاطع",
        impliedMeaningFa:
          "مخالفت را نرم و منطقی بیان می‌کند تا بحث روی ایده‌ها بماند نه تقابل شخصی.",
        exampleEn:
          "I see where you're coming from, though I'm a bit concerned about the turnaround time.",
      },
      {
        phraseEn: "Could we clarify what the next steps are?",
        meaningFa: "می‌شه شفاف کنیم قدم‌های بعدی دقیقاً چیه؟",
        toneFa: "سازمان‌یافته و نتیجه‌محور",
        impliedMeaningFa:
          "جلسه را به سمت خروجی عملی (action items) هدایت می‌کند که در فرهنگ کاری آمریکا بسیار محبوب است.",
        exampleEn:
          "Before we wrap up, could we clarify who's owning each next step?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در جلسات کاری آمریکا، مشارکت فعال یک انتظار حرفه‌ای است؛ اما «چگونگی» بیان نظر به اندازهٔ محتوای آن اهمیت دارد. جلسات رسمی معمولاً دستور جلسه (agenda)، زمان‌بندی دقیق و خروجی مشخص (action items) دارند، در حالی که گفت‌وگوی آزاد (brainstorming) برای ایده‌پردازی باز و بدون قضاوت فوری است.",
      expectationsFa:
        "برای مخالفت در جلسه از روش «پذیرش + نگرانی/پیشنهاد جایگزین» استفاده کنید. در جلسات آنلاین (Zoom/Meet)، استفاده از دکمهٔ Raise Hand یا گفتن Sorry, go ahead وقتی دو نفر هم‌زمان شروع به حرف زدن می‌کنند بسیار مرسوم است.",
      nonverbalFa:
        "تکان دادن سر به نشانهٔ گوش دادن، نگه داشتن دوربین روشن در جلسات تیمی کوچک، و نگاه کردن به همهٔ اعضا هنگام طرح ایده (نه فقط به رئیس جلسه).",
      persianContrastFa:
        "در فرهنگ جلسات سنتی‌تر ممکن است به نشانهٔ احترام به مدیر، از مطرح کردن اشکال در جمع خودداری شود. در بسیاری از سازمان‌های آمریکایی، مطرح کردن محترمانهٔ ریسک‌ها در جلسه (به شرط داشتن لحن سازنده و پیشنهاد راه‌حل) نشانهٔ تفکر انتقادی و ارزش‌آفرینی محسوب می‌شود.",
      exceptionsFa:
        "در شرکت‌های سلسله‌مراتبی‌تر یا هنگام حضور مشتریان خارجی در جلسه، بهتر است اختلاف‌نظرهای حساس داخلی را به بعد از جلسه (offline) موکول کنید: Let's take that offline and align after the call.",
      quiz: [
        {
          id: "b1-07-q1",
          promptEn:
            "In a team planning meeting, you think a proposed timeline is unrealistic. What is the most effective way to disagree?",
          promptFa:
            "در جلسهٔ برنامه‌ریزی تیم فکر می‌کنید زمان‌بندی پیشنهادی غیرواقع‌بینانه است. مؤثرترین راه برای مخالفت چیست؟",
          options: [
            {
              textEn: "That timeline makes no sense at all—who came up with this?",
              isBest: false,
              feedbackFa:
                "تند و شخصی است و فضای امن جلسه را از بین می‌برد.",
            },
            {
              textEn:
                "I like the goal of launching early, though I'm concerned three days won't be enough for testing. What if we aim for Friday instead?",
              isBest: true,
              feedbackFa:
                "فوق‌العاده! هم هدف را تایید می‌کند، هم ریسک را دقیق می‌گوید و هم گزینهٔ جایگزین می‌آورد.",
            },
            {
              textEn: "Stay completely silent in the meeting and complain to a friend afterward.",
              isBest: false,
              feedbackFa:
                "سکوت در جلسه به معنی تایید تلقی می‌شود و بعداً گلایه کردن کمکی به حل مسئله نمی‌کند.",
            },
          ],
        },
        {
          id: "b1-07-q2",
          promptEn:
            "On a Zoom meeting, you and a coworker accidentally start speaking at the exact same moment. What is the natural American reaction?",
          promptFa:
            "در جلسهٔ زوم شما و همکارتان دقیقاً هم‌زمان شروع به صحبت می‌کنید. واکنش طبیعی آمریکایی چیست؟",
          options: [
            {
              textEn: "Talk louder so they stop talking.",
              isBest: false,
              feedbackFa:
                "قطع کردن کلام با صدای بلند بسیار بی‌ادبانه و غیرحرفه‌ای است.",
            },
            {
              textEn: "Oh, sorry—go ahead! I can jump in right after you.",
              isBest: true,
              feedbackFa:
                "مودبانه، روان و دقیقاً همان عبارتی که در جلسات آنلاین آمریکا می‌شنوید.",
            },
            {
              textEn: "Mute yourself and refuse to speak for the rest of the meeting.",
              isBest: false,
              feedbackFa:
                "واکنش افراطی است؛ بعد از تمام شدن حرف همکار می‌توانید نوبت خود را بگیرید.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "آهنگ آرام و متعادل در جملات مخالفت (پرهیز از تکیهٔ تهاجمی روی کلماتی مثل but یا no) و مکث کوتاه پس از عبارات نرم‌کننده.",
      reductions: [
        {
          writtenEn: "Can I jump in?",
          spokenLikeEn: "Kən-I jump-in?",
          tipFa:
            "کلمهٔ can کوتاه و ملایم تلفظ می‌شود تا درخواست اجازه دوستانه باشد.",
        },
        {
          writtenEn: "I see where you're coming from.",
          spokenLikeEn: "I see where yər comin' from.",
          tipFa:
            "کوتاه شدن you're به yər جمله را از حالت رباتیک خارج می‌کند و همدلی طبیعی می‌سازد.",
        },
        {
          writtenEn: "What if we try...?",
          spokenLikeEn: "Whəd-if we try...?",
          tipFa:
            "فلپ شدن t در what if شبیه «وادایف»؛ بسیار پرکاربرد برای پیشنهادهای ملایم در جلسه.",
        },
      ],
      drillSentences: [
        "Can I jump in for a second before we lock in the date?",
        "I see where you're coming from, though I'm a little concerned about the budget.",
        "To build on Sarah's point, what if we run a quick pilot first?",
      ],
    },
    roleplay: {
      instructionFa:
        "مشارکت در جلسه را یک بار در جلسهٔ رسمی تصمیم‌گیری و یک بار در جلسهٔ ایده‌پردازی (brainstorming) آزاد تمرین کنید.",
      roles: [
        {
          id: "b1-07-r1",
          labelFa: "جلسهٔ رسمی برنامه‌ریزی (مخالفت سازنده)",
          toneFa: "حرفه‌ای، دیپلماتیک و ساختاریافته",
          scenarioPromptFa:
            "در جلسهٔ رسمی تیم، پیشنهادی برای حذف یک مرحلهٔ بازبینی مطرح شده است. مؤدبانه وارد بحث شوید، نگرانی خود را مطرح کنید و راه میانه بدهید.",
          turns: [
            {
              partnerEn:
                "To save time this week, I'm thinking we skip the client dry-run and go straight to Friday's presentation. Thoughts?",
              hintFa:
                "ابتدا هدف صرفه‌جویی در زمان را درک کنید، سپس نگرانی خود را دیپلماتیک بگویید.",
              sampleReplyEn:
                "Can I jump in? I definitely see the benefit of saving time, though I'm a little concerned skipping the dry-run might leave us exposed to technical glitches.",
            },
            {
              partnerEn:
                "Fair point—what would you suggest instead without eating up two hours?",
              hintFa:
                "یک پیشنهاد کوتاه و عملی با What if we... بدهید.",
              sampleReplyEn:
                "What if we do a focused fifteen-minute tech check on Thursday afternoon just to test the slides and audio?",
            },
            {
              partnerEn:
                "Fifteen minutes is super doable. Let's put that on the calendar.",
              hintFa:
                "توافق را تایید کنید و قدم بعدی را ببندید.",
              sampleReplyEn:
                "Great—I'll send out the calendar invite right after this call.",
            },
          ],
        },
        {
          id: "b1-07-r2",
          labelFa: "گفت‌وگوی آزاد ایده‌پردازی (Brainstorming)",
          toneFa: "باز، پرانرژی و خلاق",
          scenarioPromptFa:
            "در یک جلسهٔ غیررسمی برای ایده‌پردازی دربارهٔ رویداد تقدیر از مشتریان هستید؛ ایدهٔ همکار را تکمیل کنید و پیشنهاد خود را اضافه کنید.",
          turns: [
            {
              partnerEn:
                "Okay, no bad ideas here—how can we make our customer appreciation event feel more personal this year?",
              hintFa:
                "با لحن باز و بدون رسمی‌بازی بیش‌ازحد یک ایده مطرح کنید.",
              sampleReplyEn:
                "What if we set up a short spotlight corner where local customers can share how they use our product?",
            },
            {
              partnerEn:
                "Ooh, I love that! Maybe we could also invite a local coffee roaster instead of standard catering.",
              hintFa:
                "با To build on that ایدهٔ او را تقویت کنید و سؤالی برای اجرا بپرسید.",
              sampleReplyEn:
                "Yes, I love that idea! To build on it, we could print custom cup sleeves with a thank-you note. Do we know roughly how many guests we're expecting?",
            },
            {
              partnerEn:
                "Probably around sixty people. Let's list both ideas on the board!",
              hintFa:
                "همراهی مثبت و کوتاه نشان دهید.",
              sampleReplyEn:
                "Awesome—I'm happy to reach out to two local roasters for quotes this week.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "سه مداخلهٔ کوتاه جلسه (هرکدام ۲۰ تا ۳۰ ثانیه) را ضبط کنید: (۱) ورود مؤدبانه و پرسیدن سؤال شفاف‌سازی، (۲) تکمیل ایدهٔ یک همکار، و (۳) مخالفت دیپلماتیک با یک پیشنهاد به همراه ارائهٔ راه‌حل جایگزین.",
      targetMinutes: 10,
      checklistFa: [
        "از عبارت‌های نوبت‌گیری محترمانه مثل Can I jump in استفاده کردم.",
        "در مخالفت، ابتدا بخش مثبت یا منطق طرف مقابل را به رسمیت شناختم.",
        "نگرانی را روی مسئله گذاشتم نه شخص، و یک پیشنهاد جایگزین دادم.",
        "لحن آرام، حرفه‌ای و مختصر حفظ کردم.",
      ],
    },
    notebookTemplate: {
      situation: "جلسهٔ هفتگی تیمی (حضوری یا زوم) برای تصمیم‌گیری و ایده‌پردازی",
      relationship: "اعضای تیم و مدیر جلسه",
      goal: "مشارکت فعال، بیان نگرانی سازنده و دستیابی به خروجی روشن",
      naturalPhrase:
        "Can I jump in for a second? / To build on [Name]'s point... / I see where you're coming from, though...",
      tone: "حرفه‌ای، دیپلماتیک و نتیجه‌محور",
      nonverbal: "تماس چشمی با کل جمع، تکان سر و استفاده از Raise Hand در جلسات آنلاین",
      impliedMeaning:
        "عبارت I'm a little concerned about... معادل حرفه‌ای و مودبانهٔ «با این بخش مخالفم» است.",
      culturalDifference:
        "در بسیاری از تیم‌های آمریکایی، سکوت به معنای موافقت تلقی می‌شود و طرح محترمانهٔ ریسک در جلسه ارزشمند است.",
      exceptionsAndDiversity:
        "در جلسات با حضور مشتریان خارجی یا ساختارهای سنتی‌تر، اختلاف‌های حساس را بهتر است به گفت‌وگوی خارج از جلسه (offline) موکول کرد.",
    },
  },

  {
    id: "b1-08",
    level: "B1",
    lessonNumber: 8,
    globalNumber: 34,
    subGroupFa: "درس‌های جامعه و زندگی",
    titleFa: "ارتباط با معلم یا استاد دانشگاه",
    titleEn: "Communicating with Professors & Teachers",
    culturalThemes: ["academic-culture", "politeness", "time-planning"],
    situation: {
      settingFa:
        "ساعت مشاورهٔ استاد (Office Hours) در دانشگاهی در میشیگان؛ دانشجویی پیش از موعد تحویل مقاله برای گرفتن بازخورد و پرسش دربارهٔ تمدید کوتاه مراجعه کرده است.",
      relationshipFa: "دانشجو و استاد دانشگاه (محترمانه اما دسترس‌پذیر)",
      goalFa:
        "پرسیدن سؤال دقیق دربارهٔ تکلیف، درخواست بازخورد سازنده، بیان صادقانهٔ مشکل تحصیلی و درخواست محترمانهٔ تمدید مهلت پیش از ددلاین.",
      summaryFa:
        "در نظام آموزشی آمریکا، مراجعه به Office Hours و ایمیل زدن پیشگیرانه به استاد نشانهٔ مسئولیت‌پذیری و علاقه به یادگیری است—نه ضعف. اما نحوهٔ خطاب کردن استاد، شفاف بودن سؤال، نشان دادن تلاش قبلی و درخواست زودهنگام تمدید (extension) نقش تعیین‌کننده‌ای در پاسخ مثبت استاد دارد.",
      dialogue: [
        {
          speaker: "Reza",
          roleFa: "دانشجو",
          textEn:
            "Hi Professor Carter, thanks for seeing me during office hours. I've started my draft for Friday's paper, and I wanted to make sure I'm on the right track with my thesis statement.",
          translationFa:
            "سلام پروفسور کارتر، ممنون که در ساعت مشاوره وقتم رو پذیرفتید. پیش‌نویس مقالهٔ جمعه رو شروع کردم و می‌خواستم مطمئن بشم با جملهٔ اصلی (تز) مقاله‌ام در مسیر درستی هستم.",
          toneNoteFa:
            "خطاب محترمانه (Professor + نام خانوادگی) و نشان دادن اینکه دانشجو پیشاپیش کار را شروع کرده است.",
        },
        {
          speaker: "Prof. Carter",
          roleFa: "استاد دانشگاه",
          textEn:
            "Of course, Reza—I'm glad you came by! Your main argument is strong, though I'd narrow down the second section so you can include two more peer-reviewed sources.",
          translationFa:
            "البته رضا—خوشحالم اومدی! استدلال اصلیت قویه، ولی پیشنهاد می‌کنم بخش دوم رو محدودتر کنی تا بتونی دو منبع علمی داوری‌شدهٔ دیگه هم اضافه کنی.",
          toneNoteFa:
            "بازخورد مستقیم، گرم و آموزشی که در دانشگاه‌های آمریکا بسیار رایج است.",
        },
        {
          speaker: "Reza",
          roleFa: "دانشجو",
          textEn:
            "That makes a lot of sense, thank you. Actually, I also wanted to ask—I've been recovering from a bad flu since Monday and fell a little behind on the readings. Would it be possible to request a 48-hour extension until Sunday night?",
          translationFa:
            "کاملاً منطقیه، ممنونم. راستش می‌خواستم یه سؤال دیگه هم بپرسم—از دوشنبه درگیر آنفولانزای بدی بودم و کمی از مطالعه‌ها عقب افتادم. آیا امکانش هست درخواست تمدید ۴۸ ساعته تا یکشنبه شب بدم؟",
          toneNoteFa:
            "درخواست تمدیدِ زودهنگام (قبل از ددلاین)، با دلیل واقعی، بدون توجیه افراطی و با پیشنهاد مهلت مشخص (48-hour extension).",
        },
        {
          speaker: "Prof. Carter",
          roleFa: "استاد دانشگاه",
          textEn:
            "I appreciate you letting me know ahead of time and showing me your progress. Sunday at 11:59 p.m. is fine—just send me a quick email so we have it in writing.",
          translationFa:
            "قدردانم که از قبل اطلاع دادی و پیشرفتت رو هم نشون دادی. یکشنبه ساعت ۱۱:۵۹ شب مشکلی نداره—فقط یه ایمیل کوتاه بهم بزن که مکتوب ثبت بشه.",
          toneNoteFa:
            "نکتهٔ کلیدی دانشگاهی در آمریکا: ثبت مکتوب توافق (in writing) از طریق ایمیل.",
        },
      ],
      observationQuestionFa:
        "چه سه کاری در رفتار رضا باعث شد استاد به‌راحتی با تمدید مهلت موافقت کند؟",
    },
    functionalPhrases: [
      {
        phraseEn: "I wanted to make sure I'm on the right track with...",
        meaningFa: "می‌خواستم مطمئن بشم در موردِ ... در مسیر درستی هستم.",
        toneFa: "محترمانه، فعال و دانشجویی",
        impliedMeaningFa:
          "نشان می‌دهد پیش از پرسیدن سؤال تلاش کرده‌اید و به دنبال بازخورد دقیق هستید.",
        exampleEn:
          "I wanted to make sure I'm on the right track with the lab report before I run the final analysis.",
      },
      {
        phraseEn: "Would it be possible to request a short extension until...?",
        meaningFa: "آیا امکانش هست درخواست یک تمدید کوتاه تا ... بدم؟",
        toneFa: "بسیار محترمانه و بدون لحن طلبکارانه",
        impliedMeaningFa:
          "تمدید را به‌عنوان یک «درخواست» (نه حق مسلم) مطرح می‌کند و زمان دقیق تحویل را پیشنهاد می‌دهد.",
        exampleEn:
          "Would it be possible to request a 24-hour extension until Saturday evening?",
      },
      {
        phraseEn: "Could you clarify what you're looking for in this section?",
        meaningFa: "می‌شه شفاف کنید در این بخش دقیقاً دنبال چه چیزی هستید؟",
        toneFa: "شفاف، مؤدبانه و هدفمند",
        impliedMeaningFa:
          "سؤالی دقیق‌تر و حرفه‌ای‌تر از گفتن «اصلاً متوجه تکلیف نشدم».",
        exampleEn:
          "I read the rubric carefully—could you clarify what you're looking for in the methodology section?",
      },
      {
        phraseEn: "I really appreciate your feedback and your time.",
        meaningFa: "واقعاً از بازخورد و وقتی که گذاشتید سپاسگزارم.",
        toneFa: "قدردان و حرفه‌ای",
        impliedMeaningFa:
          "بهترین جمله برای پایان جلسهٔ Office Hours یا ایمیل دانشگاهی.",
        exampleEn:
          "Thanks so much, Dr. Patel—I really appreciate your feedback and your time.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در دانشگاه‌ها و مدارس آمریکا، ارتباط مستقیم دانشجو با استاد در Office Hours بخش طبیعی یادگیری است. اساتید انتظار دارند ابتدا طرح درس (Syllabus) و معیار نمره‌دهی (Rubric) را خوانده باشید و سپس با سؤال‌های مشخص مراجعه کنید. پیش‌دستی در اطلاع دادن مشکل (قبل از گذشتن مهلت) بسیار مهم است.",
      expectationsFa:
        "تا زمانی که استاد خودش نگوید «من را به اسم کوچک صدا بزن» (Please call me Mike)، همیشه از Professor [Last Name] یا Dr. [Last Name] استفاده کنید. هر توافق شفاهی دربارهٔ تمدید یا تغییر نمره را با یک ایمیل کوتاه مکتوب کنید تا برای هر دو طرف مستند باشد.",
      nonverbalFa:
        "همراه داشتن نسخهٔ پیش‌نویس یا فهرست سؤالات روی کاغذ یا لپ‌تاپ در Office Hours نشان می‌دهد برای وقت استاد ارزش قائلید. یادداشت برداشتن هنگام دریافت بازخورد، نشانهٔ جدیت تحصیلی است.",
      persianContrastFa:
        "بسیاری از دانشجویان فارسی‌زبان ممکن است از درخواست کمک در ساعت مشاوره خجالت بکشند یا در ایمیل به استاد تعارف‌های بسیار طولانی و رسمی بنویسند. در آمریکا، ایمیل دانشگاهی باید محترمانه اما کوتاه، مستقیم و ساختاریافته باشد (موضوع دقیق، نام درس، سؤال مشخص و تشکر کوتاه).",
      exceptionsFa:
        "سطح رسمیت بین رشته‌ها و دانشگاه‌ها متفاوت است: در کالج‌های هنرهای آزاد (Liberal Arts) یا مقاطع دکتری، بسیاری از اساتید با نام کوچک خطاب می‌شوند؛ اما در کلاس‌های بزرگ کارشناسی یا دانشگاه‌های رسمی‌تر، استفاده از عنوان Professor/Dr. تا زمان اعلام خلاف آن، امن‌ترین انتخاب است.",
      quiz: [
        {
          id: "b1-08-q1",
          promptEn:
            "It's Wednesday and you realize a family emergency will prevent you from submitting Friday's essay on time. What is the best email approach to your professor?",
          promptFa:
            "چهارشنبه است و به دلیل یک مشکل اضطراری خانوادگی نمی‌توانید مقالهٔ جمعه را به‌موقع تحویل دهید. بهترین رویکرد ایمیل به استاد چیست؟",
          options: [
            {
              textEn:
                "Email now (Wednesday) politely explaining the situation briefly, noting what you've completed so far, and asking if a 48-hour extension until Sunday is possible.",
              isBest: true,
              feedbackFa:
                "کاملاً استاندارد و حرفه‌ای! زودهنگام، شفاف، محترمانه و همراه با زمان پیشنهادی مشخص.",
            },
            {
              textEn: "Miss Friday's deadline and email Monday saying 'Sorry I forgot, please accept my paper.'",
              isBest: false,
              feedbackFa:
                "اطلاع دادن بعد از گذشتن مهلت شانس موافقت را بسیار پایین می‌آورد و غیرحرفه‌ای است.",
            },
            {
              textEn: "Email saying: 'Hey, I can't submit Friday so I'll turn it in next week. Thanks!'",
              isBest: false,
              feedbackFa:
                "لحن دستوری و بدون اجازه گرفتن، همچنین شروع با Hey برای استاد، بی‌احترامی تلقی می‌شود.",
            },
          ],
        },
        {
          id: "b1-08-q2",
          promptEn:
            "You're confused about an assignment prompt and visit your professor's office hours. Which question makes the best impression?",
          promptFa:
            "دربارهٔ موضوع یک تکلیف ابهام دارید و به ساعت مشاورهٔ استاد می‌روید. کدام سؤال بهترین تأثیر را می‌گذارد؟",
          options: [
            {
              textEn: "I didn't read the syllabus yet—can you just explain the whole assignment to me?",
              isBest: false,
              feedbackFa:
                "اساتید آمریکایی انتظار دارند دانشجو ابتدا syllabus و دستورالعمل تکلیف را خوانده باشد.",
            },
            {
              textEn:
                "I read through the rubric and outlined two ideas, but I'm not sure whether you'd prefer a case study or a comparative analysis. Could you clarify?",
              isBest: true,
              feedbackFa:
                "عالی! نشان می‌دهد دستورالعمل را خوانده‌اید، فکر کرده‌اید و سؤال هدفمند دارید.",
            },
            {
              textEn: "This assignment is way too hard and confusing.",
              isBest: false,
              feedbackFa:
                "شکایت کلی بدون سؤال مشخص، کمکی به گرفتن راهنمایی نمی‌کند.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "لحن مؤدبانه و مودال‌های نرم (would it be possible, could you clarify) همراه با آهنگ پرسشی ملایم در پایان جمله.",
      reductions: [
        {
          writtenEn: "Would it be possible to...",
          spokenLikeEn: "Wəd-it be possə-bəl tə...",
          tipFa:
            "پیوند would it با صدای فلپ نرم («وُدیت») و تکیهٔ اصلی روی poss در possible.",
        },
        {
          writtenEn: "I wanted to make sure",
          spokenLikeEn: "I wannəd tə make sure",
          tipFa:
            "در انگلیسی آمریکایی t بعد از n در wanted اغلب بسیار نرم یا حذف‌شده تلفظ می‌شود.",
        },
        {
          writtenEn: "Could you clarify...",
          spokenLikeEn: "Cəd-ʒə CLAIR-ə-fy...",
          tipFa:
            "تبدیل could you به «کوجَ» و تکیهٔ واضح روی بخش اول clarify.",
        },
      ],
      drillSentences: [
        "Hi Professor Carter, I wanted to make sure I'm on the right track with my outline.",
        "Would it be possible to request a 48-hour extension until Sunday night?",
        "Could you clarify what you're looking for in the discussion section?",
      ],
    },
    roleplay: {
      instructionFa:
        "گفت‌وگو با استاد را در دو موقعیت واقعی اجرا کنید: درخواست بازخورد روی پیش‌نویس تکلیف و درخواست کمک دربارهٔ مشکل درسی یا تمدید مهلت.",
      roles: [
        {
          id: "b1-08-r1",
          labelFa: "درخواست بازخورد و رفع ابهام تکلیف در Office Hours",
          toneFa: "محترمانه، آماده و کنجکاو",
          scenarioPromptFa:
            "پیش‌نویس بخش اول مقاله را آماده کرده‌اید اما دربارهٔ نوع منابع مورد نیاز مطمئن نیستید. از استاد بازخورد بگیرید.",
          turns: [
            {
              partnerEn:
                "Come on in! What can I help you with today?",
              hintFa:
                "سلام محترمانه کنید و بگویید پیش‌نویس را آورده‌اید تا مطمئن شوید در مسیر درستید.",
              sampleReplyEn:
                "Hi Professor Lee, thanks for making time. I've drafted my outline for next week's paper and wanted to make sure I'm on the right track.",
            },
            {
              partnerEn:
                "Sure, let's take a look—your research question is clear. Did you have a specific question about the sources?",
              hintFa:
                "سؤال دقیق خود را با اشاره به rubric بپرسید.",
              sampleReplyEn:
                "Yes—I saw on the rubric that we need at least four primary sources. Could you clarify whether news interviews from that decade count as primary sources?",
            },
            {
              partnerEn:
                "Great question—yes, archival interviews from that time period definitely count!",
              hintFa:
                "تشکر محترمانه و جمع‌بندی کوتاه.",
              sampleReplyEn:
                "That's super helpful—thank you so much, Professor Lee. I really appreciate your feedback!",
            },
          ],
        },
        {
          id: "b1-08-r2",
          labelFa: "بیان مشکل تحصیلی و درخواست تمدید مهلت",
          toneFa: "صادقانه، مسئولانه و محترمانه",
          scenarioPromptFa:
            "به دلیل تداخل دو امتحان و بیماری کوتاه عقب افتاده‌اید و دو روز پیش از مهلت تحویل، از استاد درخواست تمدید کوتاه و راهنمایی می‌کنید.",
          turns: [
            {
              partnerEn:
                "Hi! You mentioned in your email you wanted to talk about this week's lab assignment?",
              hintFa:
                "ابتدا بخشی که انجام داده‌اید را بگویید، سپس مشکل را کوتاه توضیح دهید و درخواست تمدید مشخص بدهید.",
              sampleReplyEn:
                "Yes, thank you for meeting with me, Dr. Morales. I've completed the data collection, but I missed two days with a fever this week. Would it be possible to request a 24-hour extension so I can finish the analysis carefully?",
            },
            {
              partnerEn:
                "I'm sorry you weren't feeling well. Since you've already done the data part and asked ahead of time, Saturday at 5 p.m. works for me.",
              hintFa:
                "تشکر کنید و پیشنهاد دهید توافق را ایمیل کنید تا مکتوب باشد.",
              sampleReplyEn:
                "Thank you so much—I really appreciate your flexibility! I'll send you a quick follow-up email now to confirm Saturday at 5 p.m.",
            },
            {
              partnerEn:
                "Sounds good. Feel better and let me know if you get stuck on the graphs.",
              hintFa:
                "خداحافظی گرم و محترمانه.",
              sampleReplyEn:
                "Will do—thanks again for your time, Dr. Morales!",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک مکالمهٔ صوتی کوتاه (۶۰ تا ۹۰ ثانیه) برای مراجعه به Office Hours یک استاد آمریکایی ضبط کنید: محترمانه سلام کنید، نشان دهید تکلیف را شروع کرده‌اید، یک سؤال دقیق دربارهٔ معیار نمره‌دهی بپرسید و یک درخواست تمدید کوتاه و منطقی مطرح کنید.",
      targetMinutes: 10,
      checklistFa: [
        "از عنوان محترمانه مثل Professor یا Dr. استفاده کردم.",
        "پیش از درخواست، نشان دادم که دستورالعمل را خوانده‌ام و بخش‌هایی را انجام داده‌ام.",
        "برای تمدید، مهلت دقیق و محترمانه پیشنهاد دادم.",
        "به ثبت مکتوب توافق (ایمیل) و تشکر پایانی اشاره کردم.",
      ],
    },
    notebookTemplate: {
      situation: "مراجعه به Office Hours یا ایمیل به استاد برای بازخورد و تمدید مهلت",
      relationship: "دانشجو و استاد دانشگاه / معلم",
      goal: "گرفتن راهنمایی دقیق و توافق محترمانه برای تمدید پیش از ددلاین",
      naturalPhrase:
        "I wanted to make sure I'm on the right track... / Would it be possible to request a 48-hour extension?",
      tone: "محترمانه، آماده و مسئولانه",
      nonverbal: "همراه داشتن پیش‌نویس و یادداشت‌برداری در جلسهٔ مشاوره",
      impliedMeaning:
        "مراجعهٔ زودهنگام به Office Hours نشانهٔ جدیت و علاقه به یادگیری است، نه ضعف.",
      culturalDifference:
        "در دانشگاه‌های آمریکا کوتاه و دقیق بودن ایمیل و ثبت مکتوب توافقات بر تعارف‌های طولانی اولویت دارد.",
      exceptionsAndDiversity:
        "برخی اساتید (به‌ویژه در دوره‌های تحصیلات تکمیلی) خطاب با نام کوچک را ترجیح می‌دهند، اما همیشه تا زمان اجازهٔ خودشان از عنوان رسمی شروع کنید.",
    },
  },

  {
    id: "b1-09",
    level: "B1",
    lessonNumber: 9,
    globalNumber: 35,
    subGroupFa: "درس‌های جامعه و زندگی",
    titleFa: "فعالیت‌های اجتماعی و داوطلبانه",
    titleEn: "Volunteering & Community Events",
    culturalThemes: ["civic-institutions", "social-relations", "etiquette"],
    situation: {
      settingFa:
        "میز ثبت‌نام یک بانک غذای محلی (Community Food Bank) در مینیاپولیس؛ یک ساکن محله برای ثبت‌نام در شیفت داوطلبانه و معرفی مهارت‌هایش با هماهنگ‌کننده صحبت می‌کند.",
      relationshipFa: "داوطلب جدید و هماهنگ‌کنندهٔ سازمان محلی",
      goalFa:
        "ثبت‌نام در فعالیت داوطلبانه، پرسش دربارهٔ نقش‌ها و زمان‌بندی، و معرفی طبیعی مهارت‌ها و علاقه‌مندی‌ها.",
      summaryFa:
        "فعالیت داوطلبانه (Volunteering) و مشارکت در رویدادهای محلی (community events) یکی از ستون‌های مهم زندگی مدنی در آمریکاست و یکی از بهترین راه‌ها برای آشنایی با همسایه‌ها، تمرین زبان واقعی و ساخت شبکهٔ اجتماعی و حرفه‌ای محسوب می‌شود.",
      dialogue: [
        {
          speaker: "Kian",
          roleFa: "داوطلب جدید",
          textEn:
            "Hi! I signed up online for Saturday's volunteer orientation, and I wanted to check in and see how I can best help out.",
          translationFa:
            "سلام! آنلاین برای جلسهٔ توجیهی داوطلب‌های شنبه ثبت‌نام کردم و می‌خواستم حضورم رو ثبت کنم و ببینم چطور می‌تونم بیشترین کمک رو بکنم.",
          toneNoteFa:
            "شروع پرانرژی، منظم و آمادهٔ همکاری با عبارات رایج signed up / check in / help out.",
        },
        {
          speaker: "Denise",
          roleFa: "هماهنگ‌کنندهٔ داوطلبان",
          textEn:
            "Welcome, Kian! We're so glad to have you. Most first-timers start at the packing station, or we also need folks at the welcome table if you enjoy greeting people.",
          translationFa:
            "خوش اومدی کیان! خیلی خوشحالیم اینجایی. بیشتر تازه‌واردها توی بخش بسته‌بندی شروع می‌کنن، یا اگه از خوشامدگویی به مردم خوشت میاد، کنار میز استقبال هم نیرو لازم داریم.",
          toneNoteFa:
            "استفاده از کلمهٔ گرم و بسیار آمریکایی folks (افراد/بچه‌ها) و دادن انتخاب به داوطلب.",
        },
        {
          speaker: "Kian",
          roleFa: "داوطلب جدید",
          textEn:
            "I'm happy to help wherever you need me most! I actually have some background in organizing inventory and I speak Farsi too, in case any local families ever need translation support.",
          translationFa:
            "هرجا بیشتر نیاز دارید با کمال میل کمک می‌کنم! راستش یه کمی سابقهٔ مدیریت موجودی انبار دارم و فارسی هم بلدم، برای وقتی که خانواده‌های محلی احیاناً نیاز به کمک ترجمه داشته باشن.",
          toneNoteFa:
            "معرفی مهارت‌ها بدون خودستایی و متصل به نیاز جامعه (in case... / wherever you need me most).",
        },
        {
          speaker: "Denise",
          roleFa: "هماهنگ‌کنندهٔ داوطلبان",
          textEn:
            "Oh, that would be huge—we have several Farsi-speaking families who visit on weekends! Let's get you a name tag and introduce you to the shift lead.",
          translationFa:
            "وای، این واقعاً عالیه—چند خانوادهٔ فارسی‌زبان داریم که آخر هفته‌ها میان! بیا یه کارت اسم برات آماده کنیم و با سرپرست شیفت آشنات کنم.",
          toneNoteFa:
            "اشتیاق واقعی و استقبال سریع از مهارت‌های متنوع داوطلب.",
        },
      ],
      observationQuestionFa:
        "کیان چگونه هم انعطاف‌پذیری نشان داد و هم مهارت‌های خاص خود را به‌شکلی طبیعی و مفید معرفی کرد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "I'd love to get involved / help out.",
        meaningFa: "خیلی دوست دارم مشارکت کنم / کمک کنم.",
        toneFa: "گرم، مشتاق و جامعه‌محور",
        impliedMeaningFa:
          "عبارت کلیدی برای پیوستن به گروه‌های محلی، انجمن مدرسه، پارک یا خیریه‌ها.",
        exampleEn:
          "I just moved to the neighborhood and I'd love to get involved with the community garden.",
      },
      {
        phraseEn: "I'm happy to pitch in wherever you need an extra hand.",
        meaningFa: "هرجا نیروی کمکی اضافه لازم داشته باشید با کمال میل کمک می‌کنم.",
        toneFa: "تواضع فعال و روحیهٔ تیمی بالا",
        impliedMeaningFa:
          "عبارت بسیار طبیعی pitch in (همکاری کردن/دست به کار شدن) و an extra hand.",
        exampleEn:
          "Whether it's setting up chairs or running registration, I'm happy to pitch in wherever you need an extra hand.",
      },
      {
        phraseEn: "I have some experience with..., if that's ever helpful.",
        meaningFa: "یه کم تجربه در زمینهٔ ... دارم، اگر زمانی به درد خورد.",
        toneFa: "متعادل و غیرمتظاهرانه",
        impliedMeaningFa:
          "مهارت خود را بدون تحمیل کردن به سازمان پیشنهاد می‌دهد.",
        exampleEn:
          "I have some experience with graphic design, if you ever need help with event flyers.",
      },
      {
        phraseEn: "What's the typical time commitment?",
        meaningFa: "تعهد زمانی معمولش چقدره؟",
        toneFa: "واقع‌بینانه و مسئولانه",
        impliedMeaningFa:
          "پیش از ثبت‌نام، انتظار زمانی را شفاف می‌پرسد تا فقط قولی بدهد که بتواند پایبند باشد.",
        exampleEn:
          "I'm really interested in tutoring—what's the typical time commitment per month?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در آمریکا، فرهنگ داوطلبی (Volunteering) ریشهٔ عمیقی در زندگی محلی دارد—از بانک‌های غذا و پناهگاه حیوانات تا پاک‌سازی پارک‌ها، کتابخانه‌ها و رویدادهای مدرسه. حتی کار داوطلبانه هم به‌صورت منظم و حرفه‌ای (با ثبت‌نام، جلسهٔ توجیهی orientation و پایبندی به شیفت) اداره می‌شود.",
      expectationsFa:
        "وقتی برای یک شیفت داوطلبانه ثبت‌نام می‌کنید، سازمان روی حضور شما حساب می‌کند؛ بنابراین پرسیدن دربارهٔ تعهد زمانی (time commitment) قبل از ثبت‌نام و اطلاع زودهنگام در صورت نرسیدن، نشانهٔ احترام است. همچنین بسیاری از کارفرماها و دانشگاه‌های آمریکا سابقهٔ کار داوطلبانه را ارزشمند می‌دانند.",
      nonverbalFa:
        "پوشیدن لباس راحت و مناسب فعالیت، استفاده از کارت اسم (name tag)، سلام کردن صمیمی به داوطلبان دیگر و رعایت دستورالعمل‌های ایمنی سازمان.",
      persianContrastFa:
        "در فرهنگ ایرانی کمک به دیگران اغلب به‌شکل خودجوش، خانوادگی یا غیررسمی انجام می‌شود، اما در آمریکا بخش بزرگی از کمک‌های اجتماعی از طریق سازمان‌های محلی ثبت‌شده (nonprofits) با فرم ثبت‌نام، شیفت‌بندی و گاهی بررسی پیشینه (background check برای کار با کودکان) صورت می‌گیرد.",
      exceptionsFa:
        "سطح ساختاریافتگی بسته به نوع فعالیت متفاوت است: یک پاک‌سازی پارک در محله ممکن است خیلی خودمانی و بدون فرم پیچیده باشد (drop-in)، در حالی که داوطلبی در بیمارستان، مدرسه یا صلیب سرخ مراحل ثبت‌نام و آموزش رسمی‌تری دارد.",
      quiz: [
        {
          id: "b1-09-q1",
          promptEn:
            "You want to volunteer at a local animal shelter but can only spare three hours every other Saturday. What is the best thing to ask when signing up?",
          promptFa:
            "می‌خواهید در پناهگاه حیوانات محلی داوطلب شوید ولی فقط یک‌شنبه در میان یا یک شنبه در میان ۳ ساعت وقت دارید. هنگام ثبت‌نام چه سؤالی بهتر است بپرسید؟",
          options: [
            {
              textEn: "Sign up for weekly shifts anyway and just skip the weeks you're busy.",
              isBest: false,
              feedbackFa:
                "غیبت بدون برنامه در شیفت داوطلبانه باعث کمبود نیرو و مشکل برای سازمان می‌شود.",
            },
            {
              textEn:
                "Hi! I'd love to get involved here—what's the minimum time commitment? I'm available for about three hours every other Saturday.",
              isBest: true,
              feedbackFa:
                "بسیار مسئولانه و شفاف! دقیقاً همان رویکردی که هماهنگ‌کنندگان داوطلبی در آمریکا تحسین می‌کنند.",
            },
            {
              textEn: "I'm doing this for free, so I'll just show up whenever I feel like it.",
              isBest: false,
              feedbackFa:
                "حتی کار رایگان در سازمان‌های محلی آمریکا بر پایهٔ نظم و اعتماد متقابل است.",
            },
          ],
        },
        {
          id: "b1-09-q2",
          promptEn:
            "You're volunteering at a neighborhood street fair and want to offer your photography skills without sounding pushy. Which sentence works best?",
          promptFa:
            "در یک جشنوارهٔ محلی داوطلب شده‌اید و می‌خواهید مهارت عکاسی خود را بدون لحن تحمیلی پیشنهاد دهید. کدام جمله بهتر است؟",
          options: [
            {
              textEn: "Your current photos look awful—let me take over as your photographer.",
              isBest: false,
              feedbackFa:
                "انتقاد تند از کار داوطلبان قبلی بسیار ناپسند و دور از روحیهٔ همکاری محلی است.",
            },
            {
              textEn:
                "I'm happy to help at the check-in desk today, and I also have some experience with event photography if that's ever helpful for future events!",
              isBest: true,
              feedbackFa:
                "عالی! اول به نیاز فعلی احترام می‌گذارد و بعد مهارتش را دوستانه و بی‌فشار معرفی می‌کند.",
            },
            {
              textEn: "I only do photography; I refuse to help with anything else.",
              isBest: false,
              feedbackFa:
                "انعطاف‌ناپذیری بیش‌ازحد در رویدادهای محلی حس تیمی را کم می‌کند.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "تلفظ طبیعی عبارت‌های فعلی (phrasal verbs) مانند sign up, check in, help out, pitch in با تکیهٔ درست روی حرف اضافه.",
      reductions: [
        {
          writtenEn: "help out",
          spokenLikeEn: "hel-POUT",
          tipFa:
            "حرف p به ابتدای out می‌چسبد و تکیه روی بخش دوم (out) قرار می‌گیرد.",
        },
        {
          writtenEn: "sign up for",
          spokenLikeEn: "si-NUP fər",
          tipFa:
            "کلمهٔ for در میان جمله بسیار کوتاه و به صدای «فِـر» کاهش می‌یابد.",
        },
        {
          writtenEn: "wherever you need",
          spokenLikeEn: "wher-ev-ər yə need",
          tipFa:
            "تکیه روی ev و کاهش you به yə باعث جریان طبیعی جمله می‌شود.",
        },
      ],
      drillSentences: [
        "I signed up online and I'd love to help out wherever you need an extra hand.",
        "What's the typical time commitment for weekend volunteers?",
        "I have some background in teaching, if that's ever helpful for the literacy program.",
      ],
    },
    roleplay: {
      instructionFa:
        "مشارکت اجتماعی را در دو موقعیت تمرین کنید: ثبت‌نام در یک سازمان داوطلبانه و گپ زدن با یک داوطلب دیگر حین کار.",
      roles: [
        {
          id: "b1-09-r1",
          labelFa: "گفت‌وگو با هماهنگ‌کنندهٔ رویداد محلی",
          toneFa: "مشتاق، منظم و محترمانه",
          scenarioPromptFa:
            "برای کمک در رویداد پاک‌سازی پارک یا کتابخانهٔ محلی مراجعه کرده‌اید؛ دربارهٔ وظایف و زمان بپرسید و مهارتتان را معرفی کنید.",
          turns: [
            {
              partnerEn:
                "Hey there! Thanks for coming out to our community park cleanup—is this your first event with us?",
              hintFa:
                "گرم پاسخ دهید و اشتیاق خود را به مشارکت بیان کنید.",
              sampleReplyEn:
                "Yes, it's my first time! I just heard about the group last week and I'd love to get involved.",
            },
            {
              partnerEn:
                "Awesome! Right now we have teams mulching the garden beds and another group sorting recyclables. Any preference?",
              hintFa:
                "انعطاف نشان دهید و مهارت یا علاقهٔ خود را کوتاه معرفی کنید.",
              sampleReplyEn:
                "I'm happy to pitch in wherever you need an extra hand! I also have some experience organizing supplies, if that's helpful at the staging table.",
            },
            {
              partnerEn:
                "Actually, we could definitely use help organizing the tool check-out table! Are you interested in joining monthly?",
              hintFa:
                "دربارهٔ تعهد زمانی بپرسید و پاسخ واقع‌بینانه بدهید.",
              sampleReplyEn:
                "That sounds great—what's the typical time commitment? If it's a few hours once a month on Saturdays, I'd love to sign up.",
            },
          ],
        },
        {
          id: "b1-09-r2",
          labelFa: "آشنایی با هم‌شیفت داوطلب در یک رویداد محلی",
          toneFa: "صمیمی، دوستانه و جامعه‌محور",
          scenarioPromptFa:
            "کنار یک داوطلب دیگر مشغول بسته‌بندی کتاب برای مدرسهٔ محلی هستید؛ گپ بزنید و حس تعلق محلی بسازید.",
          turns: [
            {
              partnerEn:
                "Looks like we got a huge box of children's books today! How did you hear about this book drive?",
              hintFa:
                "بگویید چطور مطلع شدید و چرا این فعالیت برایتان جالب است.",
              sampleReplyEn:
                "I saw a flyer at the public library! I love reading, so it felt like a fun way to meet neighbors and help out.",
            },
            {
              partnerEn:
                "Totally—half the friends I've made since moving here came from volunteering at events like this!",
              hintFa:
                "واکنش گرم نشان دهید و دربارهٔ رویدادهای دیگر بپرسید.",
              sampleReplyEn:
                "That's awesome to hear! Are there any other local groups or community events you really recommend?",
            },
            {
              partnerEn:
                "Yeah, the community garden meets Sunday mornings—super welcoming crowd. I can text you the link if you want!",
              hintFa:
                "با گرمی بپذیرید.",
              sampleReplyEn:
                "I'd love that, thank you! Let's swap numbers during our break.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک معرفی ۶۰ ثانیه‌ای ضبط کنید که در آن برای یک سازمان محلی واقعی یا فرضی (مثلاً کتابخانه، پارک یا مرکز آموزش بزرگسالان) توضیح می‌دهید چرا مایل به داوطلبی هستید، چه مهارت‌هایی دارید و چه ساعاتی می‌توانید متعهد شوید.",
      targetMinutes: 10,
      checklistFa: [
        "از عبارت‌های طبیعی مثل get involved, pitch in, help out استفاده کردم.",
        "مهارت‌هایم را متواضعانه و در راستای نیاز جامعه معرفی کردم.",
        "دربارهٔ تعهد زمانی (time commitment) واقع‌بینانه صحبت کردم.",
        "لحن گرم، آماده و غیرتحمیلی داشتم.",
      ],
    },
    notebookTemplate: {
      situation: "ثبت‌نام و حضور در یک رویداد داوطلبانه یا مرکز محلی",
      relationship: "داوطلب جدید و هماهنگ‌کنندهٔ سازمان محلی",
      goal: "مشارکت مؤثر، شناخت نقش‌ها و ساخت ارتباط اجتماعی در محله",
      naturalPhrase:
        "I'd love to get involved. / I'm happy to pitch in wherever you need an extra hand. / What's the typical time commitment?",
      tone: "گرم، متعهد و همکارانه",
      nonverbal: "لبخند، لباس مناسب فعالیت و رعایت نظم شیفت",
      impliedMeaning:
        "پرسیدن دربارهٔ time commitment نشانهٔ مسئولیت‌پذیری است نه بی‌علاقگی.",
      culturalDifference:
        "در آمریکا فعالیت داوطلبانه اغلب ساختاریافته و از طریق سازمان‌های محلی با شیفت‌بندی منظم انجام می‌شود.",
      exceptionsAndDiversity:
        "رویدادهای محله‌ای ساده معمولاً drop-in و آزادند، اما مدارس و بیمارستان‌ها ثبت‌نام رسمی و orientation دارند.",
    },
  },

  {
    id: "b1-10",
    level: "B1",
    lessonNumber: 10,
    globalNumber: 36,
    subGroupFa: "درس‌های جامعه و زندگی",
    titleFa: "بحث دربارهٔ رسانه و سرگرمی",
    titleEn: "Discussing Media & Entertainment",
    culturalThemes: ["media-culture", "social-relations", "politeness"],
    situation: {
      settingFa:
        "کافی‌شاپی در بروکلین؛ دو دوست پس از دیدن یک فیلم پرفروش و بحث دربارهٔ یک پادکست و یک بازی ویدیویی دربارهٔ سلیقه‌های متفاوتشان گفت‌وگو می‌کنند.",
      relationshipFa: "دو دوست با سلیقه‌های متفاوت در فیلم و موسیقی",
      goalFa:
        "بیان نظر، پیشنهاد و نقد دربارهٔ فیلم، موسیقی، کتاب، ورزش یا بازی بدون قضاوت شخصی یا تحقیر سلیقهٔ طرف مقابل.",
      summaryFa:
        "رسانه و سرگرمی یکی از محبوب‌ترین موضوعات گفت‌وگو در آمریکا است. اما مهارت کاربردشناختی سطح B1 این است که وقتی فیلم یا آهنگی را دوست ندارید—یا طرف مقابل از چیزی تعریف می‌کند که به دل شما ننشسته—بتوانید سلیقه‌تان را محترمانه بیان کنید (It wasn't really my cup of tea) بدون اینکه سلیقهٔ او را زیر سؤال ببرید.",
      dialogue: [
        {
          speaker: "Toby",
          roleFa: "دوست",
          textEn:
            "Okay, honest verdict—what did you think of the sci-fi movie we just watched? I was totally hooked by the soundtrack.",
          translationFa:
            "خب، نظر صادقانه‌ات چیه—دربارهٔ اون فیلم علمی‌تخیلی که الان دیدیم چی فکر کردی؟ من واقعاً مجذوب موسیقی متنش شدم.",
          toneNoteFa:
            "عبارت طبیعی hooked (مجذوب/درگیر شده) و پرسش باز برای شنیدن نظر واقعی.",
        },
        {
          speaker: "Pari",
          roleFa: "دوست",
          textEn:
            "The soundtrack and visuals were incredible, I'll give it that! Story-wise, though, it wasn't quite my cup of tea—it felt a little slow in the middle for me.",
          translationFa:
            "موسیقی متن و تصویربرداریش فوق‌العاده بود، این رو قبول دارم! ولی از نظر داستان خیلی به سلیقهٔ من نخورد—وسطاش برام یه کم کند بود.",
          toneNoteFa:
            "نقد بسیار ظریف: تایید نقطهٔ قوت + محدود کردن نقد به سلیقهٔ شخصی (for me / wasn't quite my cup of tea).",
        },
        {
          speaker: "Toby",
          roleFa: "دوست",
          textEn:
            "Haha, fair enough! I can definitely see why the pacing wouldn't work for everyone. What have you been into lately—any good books or podcasts?",
          translationFa:
            "هاها، حق داری! کاملاً می‌فهمم چرا ریتمش به مذاق همه خوش نمیاد. این روزها چه چیزهایی دنبالت کرده—کتاب یا پادکست خوبی هست؟",
          toneNoteFa:
            "پذیرش بی‌تنش تفاوت سلیقه با fair enough.",
        },
        {
          speaker: "Pari",
          roleFa: "دوست",
          textEn:
            "I've been binge-listening to a true-crime history podcast, and I just started a cozy mystery novel that's super easy to get into. I can send you the title if you want!",
          translationFa:
            "یه پادکست تاریخی جنایی رو پشت‌سرهم گوش می‌دادم و تازه یه رمان معمایی دنج شروع کردم که خیلی راحت جذبش می‌شی. اگه بخوای اسمش رو برات می‌فرستم!",
          toneNoteFa:
            "توصیف طبیعی تجربهٔ مصرف رسانه (binge-listening / easy to get into) و پیشنهاد بی‌فشار.",
        },
      ],
      observationQuestionFa:
        "چگونه پری توانست بگوید داستان فیلم را دوست نداشته، بدون اینکه ذوق توبی را کور کند یا او را بابت سلیقه‌اش قضاوت کند؟",
    },
    functionalPhrases: [
      {
        phraseEn: "It wasn't really my thing / my cup of tea.",
        meaningFa: "خیلی به سلیقهٔ من نخورد / سبک من نبود.",
        toneFa: "محترمانه، شخصی و بدون قضاوت",
        impliedMeaningFa:
          "نشان می‌دهد تفاوت در «سلیقه» است، نه اینکه اثر یا طرفداران آن بی‌ارزش باشند.",
        exampleEn:
          "I tried that reality show everyone's talking about, but it just wasn't really my thing.",
      },
      {
        phraseEn: "I totally get the appeal, though for me...",
        meaningFa: "کاملاً می‌فهمم چرا جذابیت داره، ولی برای من...",
        toneFa: "بالغانه و تحلیلی",
        impliedMeaningFa:
          "سلیقهٔ طرف مقابل را به رسمیت می‌شناسد و سپس دیدگاه نقدآمیز خود را با ملایمت بیان می‌کند.",
        exampleEn:
          "I totally get the appeal of open-world games, though for me shorter story games are easier to finish.",
      },
      {
        phraseEn: "I was completely hooked from the first episode.",
        meaningFa: "از همون قسمت اول کاملاً جذبش شدم.",
        toneFa: "پرانرژی و محاوره‌ای",
        impliedMeaningFa:
          "راهی بسیار طبیعی برای تعریف از یک سریال، کتاب یا پادکست.",
        exampleEn:
          "You should try that mini-series—I was completely hooked from the first episode.",
      },
      {
        phraseEn: "No spoilers! I'm still halfway through.",
        meaningFa: "لو نده! من هنوز وسطاشم.",
        toneFa: "شوخ و بسیار رایج در فرهنگ رسانه‌ای آمریکا",
        impliedMeaningFa:
          "هشدار دوستانه برای جلوگیری از لو رفتن داستان (spoilers) که در آمریکا بسیار جدی گرفته می‌شود.",
        exampleEn:
          "Wait, no spoilers! I haven't watched Sunday's finale yet.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در گفت‌وگوی آمریکایی دربارهٔ فرهنگ عامه (pop culture)، اصل کلیدی «جداسازی سلیقه از ارزش فرد» است. اصطلاح معروف Don't yuck someone's yum دقیقاً به همین اشاره دارد: وقتی کسی از یک فیلم، تیم ورزشی، خواننده یا بازی با ذوق حرف می‌زند، مسخره کردن سلیقهٔ او ناخوشایند تلقی می‌شود.",
      expectationsFa:
        "رعایت «هشدار لو رفتن داستان» (Spoiler Alert) یک هنجار جدی در آمریکا است؛ همیشه پیش از حرف زدن دربارهٔ پایان یک فیلم، کتاب یا نتیجهٔ یک مسابقه ورزشی ضبط‌شده بپرسید Have you seen it yet? یا Are you caught up?",
      nonverbalFa:
        "اشتیاق در چهره و لحن هنگام شنیدن توصیهٔ دوست، حتی اگر سبک موردعلاقهٔ شما نباشد؛ و پرهیز از چشم چرخاندن (eye-rolling) یا لبخند تحقیرآمیز نسبت به ژانرهای عامه‌پسند.",
      persianContrastFa:
        "گاهی در جمع‌های صمیمی فارسی‌زبان، شوخی مستقیم با سلیقهٔ فیلم یا موسیقی دوست («واقعاً این آشغال رو می‌بینی؟») نشانهٔ صمیمیت است. در آمریکا، به‌ویژه خارج از حلقهٔ بسیار صمیمی، چنین جمله‌ای ممکن است تند و تحقیرآمیز برداشت شود؛ بیان نقد با تکیه بر for me یا wasn't my vibe بسیار ایمن‌تر و حرفه‌ای‌تر است.",
      exceptionsFa:
        "در میان طرفداران دوآتشهٔ ورزش (sports fans) یا دوستان بسیار نزدیک، کل‌کل شوخ‌طبعانه (friendly banter / trash talk) دربارهٔ تیم‌ها بسیار رایج است—اما لحن خندان و احترام متقابل مشخص می‌کند که صرفاً شوخی دوستانه است، نه حملهٔ شخصی.",
      quiz: [
        {
          id: "b1-10-q1",
          promptEn:
            "A coworker excitedly tells you they love a popular pop singer whose music you really don't enjoy. What is the most socially graceful response?",
          promptFa:
            "همکارتان با ذوق می‌گوید عاشق خوانندهٔ پاپی است که شما اصلاً از موسیقی‌اش خوشتان نمی‌آید. خوش‌برخوردترین پاسخ چیست؟",
          options: [
            {
              textEn: "Ugh, that music is terrible—I can't believe people listen to that.",
              isBest: false,
              feedbackFa:
                "تحقیر مستقیم سلیقهٔ همکار باعث سردی و معذب شدن او می‌شود.",
            },
            {
              textEn:
                "Her live shows look huge! Pop isn't usually my go-to genre, but I totally get why people love her energy. Are you going to her tour?",
              isBest: true,
              feedbackFa:
                "بسیار هوشمندانه! هم صادق است، هم به سلیقهٔ همکار احترام می‌گذارد و هم مکالمه را زنده نگه می‌دارد.",
            },
            {
              textEn: "Lie and say you've bought all her albums and know every lyric.",
              isBest: false,
              feedbackFa:
                "نیازی به تظاهر غیرواقعی نیست؛ صداقت محترمانه در فرهنگ آمریکایی بسیار طبیعی‌تر است.",
            },
          ],
        },
        {
          id: "b1-10-q2",
          promptEn:
            "You just watched the shocking finale of a hit show and want to discuss it with friends at lunch. What should you do first?",
          promptFa:
            "تازه قسمت آخر و غافلگیرکنندهٔ یک سریال پرطرفدار را دیده‌اید و می‌خواهید سر ناهار با دوستانتان دربارهٔ آن حرف بزنید. اول چه کاری باید بکنید؟",
          options: [
            {
              textEn: "Immediately reveal the ending twist so everyone reacts.",
              isBest: false,
              feedbackFa:
                "لو دادن پایان سریال بدون اجازه (spoiling) یکی از ناخوشایندترین خطاهای اجتماعی در بحث رسانه در آمریکاست!",
            },
            {
              textEn: "Say nothing about the show ever again.",
              isBest: false,
              feedbackFa:
                "لازم نیست سکوت کنید؛ کافی است قبلش وضعیت بقیه را بپرسید.",
            },
            {
              textEn: "Ask first: 'Hey, is everyone caught up on the finale? I don't want to drop any spoilers!'",
              isBest: true,
              feedbackFa:
                "دقیقاً مطابق هنجار رسانه‌ای آمریکا! هم مودبانه است هم بحث جذابی راه می‌اندازد.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "لحن صمیمی و غیرقضاوتی در نقد (تأکید ملایم روی for me و wasn't quite) و ادغام طبیعی عبارت‌های رسانه‌ای.",
      reductions: [
        {
          writtenEn: "wasn't really my thing",
          spokenLikeEn: "wuzn't rilly my thing",
          tipFa:
            "ملایم گفتن really و مکث کوتاه قبل از my thing باعث می‌شود جمله دوستانه شنیده شود نه تند.",
        },
        {
          writtenEn: "What have you been into?",
          spokenLikeEn: "Whəd-əv yə bin in-to?",
          tipFa:
            "کاهش what have you به «وادِویِ» و تلفظ been شبیه bin در انگلیسی آمریکایی.",
        },
        {
          writtenEn: "easy to get into",
          spokenLikeEn: "easy tə ged-in-to",
          tipFa:
            "پیوند get into با فلپ نرم t بسیار رایج است.",
        },
      ],
      drillSentences: [
        "The visuals were awesome, though story-wise it wasn't quite my cup of tea.",
        "Wait, no spoilers—I'm still halfway through the second season!",
        "I totally get the appeal, even though sci-fi isn't usually my go-to genre.",
      ],
    },
    roleplay: {
      instructionFa:
        "بحث دربارهٔ رسانه و سرگرمی را یک بار دربارهٔ فیلم/سریال با یک دوست و یک بار دربارهٔ ورزش یا شبکه‌های اجتماعی با همکار تمرین کنید.",
      roles: [
        {
          id: "b1-10-r1",
          labelFa: "نقد محترمانهٔ فیلم یا سریال با دوست",
          toneFa: "صمیمی، صادقانه و بدون قضاوت",
          scenarioPromptFa:
            "دوستتان سریالی را که خیلی دوست دارد به شما پیشنهاد داده، ولی شما بعد از دو قسمت با آن ارتباط نگرفته‌اید. صادقانه و محترمانه بگویید و چیز دیگری پیشنهاد دهید.",
          turns: [
            {
              partnerEn:
                "So, did you end up trying that thriller series I recommended last week?",
              hintFa:
                "نشان دهید امتحانش کردید، یک نکتهٔ مثبت بگویید و بعد با wasn't quite my thing نظر خود را بیان کنید.",
              sampleReplyEn:
                "I did! The acting was really strong, though honestly it was a little too intense for me—not quite my cup of tea right now.",
            },
            {
              partnerEn:
                "Haha totally fair, it's definitely a stressful watch! What kind of shows are you in the mood for lately?",
              hintFa:
                "سبک موردعلاقهٔ فعلی‌تان را توضیح دهید و یک اثر پیشنهاد دهید.",
              sampleReplyEn:
                "Lately I've been really into lighter comedies and travel documentaries—I just started a great food-travel series that's super relaxing.",
            },
            {
              partnerEn:
                "Ooh, I love food shows! Send me the name—no spoilers if it's a competition one!",
              hintFa:
                "شوخ و گرم جواب دهید.",
              sampleReplyEn:
                "Promise, zero spoilers! I'll text you the name right now.",
            },
          ],
        },
        {
          id: "b1-10-r2",
          labelFa: "گپ دربارهٔ ورزش، موسیقی یا پادکست با همکار",
          toneFa: "دوستانه، متعادل و کم‌فشار",
          scenarioPromptFa:
            "سر ناهار همکارتان دربارهٔ یک مسابقه ورزشی یا بازی ویدیویی حرف می‌زند که شما زیاد دنبال نمی‌کنید. با کنجکاوی محترمانه وارد بحث شوید.",
          turns: [
            {
              partnerEn:
                "Did you see the basketball playoffs last night? That last-second shot was unbelievable!",
              hintFa:
                "صادقانه بگویید ندیدید ولی با علاقه واکنش نشان دهید.",
              sampleReplyEn:
                "I missed it, honestly—basketball isn't usually what I follow closely, though it sounds like it was a wild finish! Who won?",
            },
            {
              partnerEn:
                "Denver pulled it off by two points! Do you follow any sports, or are you more into movies and music?",
              hintFa:
                "سلیقهٔ خود را (مثلاً موسیقی، کتاب یا فوتبال) معرفی کنید و سؤال برگردانید.",
              sampleReplyEn:
                "I'm definitely more into soccer and indie music—actually, I just found a great podcast about how classic albums were made. Are you a podcast person at all?",
            },
            {
              partnerEn:
                "Huge podcast person—especially on my commute! What's that one called?",
              hintFa:
                "معرفی کوتاه و مشتاقانه بدهید.",
              sampleReplyEn:
                "I think you'd really enjoy it—each episode breaks down one famous song in twenty minutes. I'll send you the link on Slack!",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک بررسی کوتاه ۹۰ ثانیه‌ای صوتی دربارهٔ دو اثر (مثلاً یک فیلم یا کتابی که دوست داشتید و یک اثر پرطرفدار که به سلیقه‌تان نخورد) ضبط کنید؛ طوری نقد کنید که هیچ قضاوتی دربارهٔ طرفداران آن اثر نداشته باشید.",
      targetMinutes: 10,
      checklistFa: [
        "نقد را با عباراتی مثل for me یا wasn't really my thing به سلیقهٔ شخصی محدود کردم.",
        "حداقل یک نکتهٔ مثبت یا دلیل جذابیت اثر را برای دیگران به رسمیت شناختم.",
        "از عبارات طبیعی رسانه‌ای مثل hooked و no spoilers استفاده کردم.",
        "لحن گفت‌وگو گرم، محترمانه و کنجکاو بود.",
      ],
    },
    notebookTemplate: {
      situation: "بحث دوستانه یا همکارانه دربارهٔ فیلم، سریال، موسیقی، ورزش یا بازی",
      relationship: "دوستان یا همکاران با سلیقه‌های متفاوت",
      goal: "بیان نظر و نقد رسانه‌ای با صداقت و بدون تحقیر سلیقهٔ دیگران",
      naturalPhrase:
        "It wasn't really my cup of tea. / I totally get the appeal, though for me... / No spoilers!",
      tone: "صادقانه، محترمانه و کنجکاو",
      nonverbal: "گوش دادن با روی گشاده و پرهیز از واکنش‌های تحقیرآمیز",
      impliedMeaning:
        "اضافه کردن for me نقد را از حکم مطلق («این فیلم بده») به نظر شخصی تبدیل می‌کند.",
      culturalDifference:
        "در آمریکا رعایت Spoiler Alert و احترام به سلیقه‌های متفاوت رسانه‌ای (Don't yuck someone's yum) اهمیت بالایی دارد.",
      exceptionsAndDiversity:
        "کل‌کل شوخ میان طرفداران ورزشی یا دوستان بسیار نزدیک عادی است، اما بیرون از آن حلقه لحن محترمانه امن‌تر است.",
    },
  },
  {
    id: "b1-11",
    level: "B1",
    lessonNumber: 11,
    globalNumber: 37,
    subGroupFa: "زندگی مستقل و ارتباط اجتماعی",
    titleFa: "تقسیم کارهای خانه",
    titleEn: "Splitting Household Chores",
    culturalThemes: [
      "social-relations",
      "etiquette"
    ],
    situation: {
      settingFa: "جلسهٔ کوتاه هم‌خانه‌ها بعد از شام",
      relationshipFa: "هم‌خانهٔ مسئول خرید و هم‌خانهٔ مسئول نظافت",
      goalFa: "توافق بر سر مسئولیت‌های قابل پیگیری",
      summaryFa: "دو هم‌خانه دربارهٔ نوبت بیرون بردن وسایل بازیافتی نظر متفاوتی دارند. تغییر ساعت کار برنامه را پیچیده کرده است.",
      dialogue: [
        {
          speaker: "Casey",
          roleFa: "هم‌خانهٔ مسئول خرید",
          textEn: "The recycling is piling up again.",
          translationFa: "باز هم وسایل بازیافتی روی هم جمع شده‌اند."
        },
        {
          speaker: "Jordan",
          roleFa: "هم‌خانهٔ مسئول نظافت",
          textEn: "I thought it was your turn this week.",
          translationFa: "فکر می‌کردم این هفته نوبت توست.",
          toneNoteFa: "مردد"
        },
        {
          speaker: "Casey",
          roleFa: "هم‌خانهٔ مسئول خرید",
          textEn: "I took it out Monday. Could we put up a schedule?",
          translationFa: "دوشنبه بیرون بردم. می‌شود برنامه‌ای نصب کنیم؟"
        },
        {
          speaker: "Jordan",
          roleFa: "هم‌خانهٔ مسئول نظافت",
          textEn: "Sure. I can take care of it on Fridays.",
          translationFa: "حتماً. جمعه‌ها من رسیدگی می‌کنم.",
          toneNoteFa: "متعهدانه"
        },
        {
          speaker: "Casey",
          roleFa: "هم‌خانهٔ مسئول خرید",
          textEn: "I work late on Mondays now. Could we switch days?",
          translationFa: "دیگر دوشنبه‌ها تا دیر وقت کار می‌کنم. می‌شود روزها را عوض کنیم؟"
        },
        {
          speaker: "Jordan",
          roleFa: "هم‌خانهٔ مسئول نظافت",
          textEn: "Mondays work for me if you handle Fridays.",
          translationFa: "اگر جمعه‌ها با تو باشد دوشنبه‌ها برای من مناسب است.",
          toneNoteFa: "مشروط"
        },
        {
          speaker: "Casey",
          roleFa: "هم‌خانهٔ مسئول خرید",
          textEn: "Deal. I’ll put our names on the fridge.",
          translationFa: "قبول. اسم‌هایمان را روی یخچال می‌زنم."
        },
        {
          speaker: "Jordan",
          roleFa: "هم‌خانهٔ مسئول نظافت",
          textEn: "Let’s try it for two weeks and see how it goes.",
          translationFa: "دو هفته امتحان کنیم و ببینیم چطور پیش می‌رود."
        }
      ],
      observationQuestionFa: "وقتی جردن می‌گوید «take care of it»، چه انتظاری دارد؟ از جملهٔ قبل یا بعد شاهد بیاورید."
    },
    functionalPhrases: [
      {
        phraseEn: "your turn",
        meaningFa: "نوبت تو",
        toneFa: "مردد",
        impliedMeaningFa: "برداشت من از برنامه با تو فرق دارد.",
        exampleEn: "I thought it was your turn this week."
      },
      {
        phraseEn: "take care of it",
        meaningFa: "رسیدگی کردن به آن",
        toneFa: "متعهدانه",
        impliedMeaningFa: "مسئولیت این کار را می‌پذیرم.",
        exampleEn: "Sure. I can take care of it on Fridays."
      },
      {
        phraseEn: "work for me",
        meaningFa: "برایم مناسب بودن",
        toneFa: "مشروط",
        impliedMeaningFa: "به شرط تقسیم متقابل موافقم.",
        exampleEn: "Mondays work for me if you handle Fridays."
      }
    ],
    culturalContext: {
      coreNormFa: "با توصیف وضعیت مشترک شروع کنید. نام مسئول و روز انجام کار از «بیشتر کمک کن» روشن‌تر است.",
      expectationsFa: "نام و روز جدید را هر دو تکرار کنید تا تغییر موقت به عادت ناخواسته تبدیل نشود.",
      nonverbalFa: "برنامه را جایی بگذارید که هر دو بتوانند تغییرش دهند.",
      persianContrastFa: "«دستت درد نکند» قدردانی است. برای قطعی شدن تقسیم کار، روز و مسئول را هم بازگو کنید.",
      exceptionsFa: "کسی که شیفت متغیر دارد شاید برنامهٔ هفتگی را ترجیح دهد.",
      quiz: [
        {
          id: "b1-11-response",
          promptEn: "You cannot do next Monday. What keeps the agreement fair?",
          promptFa: "دوشنبهٔ آینده نمی‌توانید. چه پیشنهادی منصفانه است؟",
          options: [
            {
              textEn: "I’m done with Mondays.",
              isBest: false,
              feedbackFa: "یک‌طرفه برنامه را عوض می‌کنید."
            },
            {
              textEn: "Maybe someone will do it.",
              isBest: false,
              feedbackFa: "مسئولیت روشن نیست."
            },
            {
              textEn: "Can we swap just for next week? I can do Friday.",
              isBest: true,
              feedbackFa: "استثنا و جبران را مشخص می‌کنید."
            }
          ]
        },
        {
          id: "b1-11-intent",
          promptEn: "Which expression from the exchange best conveys this intention?",
          promptFa: "کدام عبارت این منظور را می‌رساند؟ «مسئولیت این کار را می‌پذیرم.»",
          options: [
            {
              textEn: "your turn",
              isBest: false,
              feedbackFa: "نوبت تو — برداشت من از برنامه با تو فرق دارد."
            },
            {
              textEn: "take care of it",
              isBest: true,
              feedbackFa: "رسیدگی کردن به آن — مسئولیت این کار را می‌پذیرم."
            },
            {
              textEn: "work for me",
              isBest: false,
              feedbackFa: "برایم مناسب بودن — به شرط تقسیم متقابل موافقم."
            }
          ]
        }
      ]
    },
    pronunciation: {
      focusFa: "به پیوند آواها و تکیه در «took it out» و «could we» گوش دهید. یک بار آهسته و یک بار در سرعت مکالمه بگویید.",
      reductions: [
        {
          writtenEn: "took it out",
          spokenLikeEn: "took‿it‿out",
          tipFa: "سه واژه را با یک ضرب اصلی روی out بگویید."
        },
        {
          writtenEn: "could we",
          spokenLikeEn: "cəd we",
          tipFa: "در درخواست آرام واکهٔ could را کوتاه کنید."
        }
      ],
      drillSentences: [
        "I thought it was your turn this week.",
        "Sure. I can take care of it on Fridays.",
        "Mondays work for me if you handle Fridays."
      ]
    },
    roleplay: {
      instructionFa: "ابتدا بدون دیدن پاسخ نمونه به نوبت‌های طرف مقابل جواب دهید. سپس نقش‌ها را عوض کنید و با واژه‌های خودتان به توافق یا جمع‌بندی برسید.",
      roles: [
        {
          id: "b1-11-role-1",
          labelFa: "هم‌خانهٔ مسئول نظافت",
          toneFa: "مردد",
          scenarioPromptFa: "نقش هم‌خانهٔ مسئول نظافت را بازی کنید. هدف شما توافق بر سر مسئولیت‌های قابل پیگیری است.",
          turns: [
            {
              partnerEn: "The recycling is piling up again.",
              hintFa: "برداشت من از برنامه با تو فرق دارد.",
              sampleReplyEn: "I thought it was your turn this week."
            },
            {
              partnerEn: "I took it out Monday. Could we put up a schedule?",
              hintFa: "مسئولیت این کار را می‌پذیرم.",
              sampleReplyEn: "Sure. I can take care of it on Fridays."
            },
            {
              partnerEn: "I work late on Mondays now. Could we switch days?",
              hintFa: "به شرط تقسیم متقابل موافقم.",
              sampleReplyEn: "Mondays work for me if you handle Fridays."
            },
            {
              partnerEn: "Deal. I’ll put our names on the fridge.",
              hintFa: "دو هفته امتحان کنیم و ببینیم چطور پیش می‌رود.",
              sampleReplyEn: "Let’s try it for two weeks and see how it goes."
            }
          ]
        },
        {
          id: "b1-11-role-2",
          labelFa: "هم‌خانهٔ مسئول خرید",
          toneFa: "متعهدانه",
          scenarioPromptFa: "این بار شما هم‌خانهٔ مسئول خرید هستید. گفت‌وگو را با جملهٔ «The recycling is piling up again.» آغاز کنید. در پایان راه دیگری پیشنهاد دهید.",
          turns: [
            {
              partnerEn: "I thought it was your turn this week.",
              hintFa: "دوشنبه بیرون بردم. می‌شود برنامه‌ای نصب کنیم؟",
              sampleReplyEn: "I took it out Monday. Could we put up a schedule?"
            },
            {
              partnerEn: "Sure. I can take care of it on Fridays.",
              hintFa: "دیگر دوشنبه‌ها تا دیر وقت کار می‌کنم. می‌شود روزها را عوض کنیم؟",
              sampleReplyEn: "I work late on Mondays now. Could we switch days?"
            },
            {
              partnerEn: "Mondays work for me if you handle Fridays.",
              hintFa: "قبول. اسم‌هایمان را روی یخچال می‌زنم.",
              sampleReplyEn: "Deal. I’ll put our names on the fridge."
            }
          ]
        }
      ]
    },
    independentTask: {
      taskFa: "برنامهٔ ظرف‌شویی سه نفر را توضیح دهید. یکی سفر می‌رود. دو راه جایگزین را بسنجید و تصمیم نهایی را بازگو کنید.",
      targetMinutes: 10,
      checklistFa: [
        "ابتدا مشکل مشترک را گفتم.",
        "یک جابه‌جایی محدود پیشنهاد دادم.",
        "زمان بازبینی تعیین کردم."
      ]
    },
    notebookTemplate: {
      situation: "جلسهٔ کوتاه هم‌خانه‌ها بعد از شام",
      relationship: "هم‌خانهٔ مسئول خرید و هم‌خانهٔ مسئول نظافت",
      goal: "توافق بر سر مسئولیت‌های قابل پیگیری",
      naturalPhrase: "take care of it",
      tone: "متعهدانه",
      nonverbal: "برنامه را جایی بگذارید که هر دو بتوانند تغییرش دهند.",
      impliedMeaning: "مسئولیت این کار را می‌پذیرم.",
      culturalDifference: "«دستت درد نکند» قدردانی است. برای قطعی شدن تقسیم کار، روز و مسئول را هم بازگو کنید.",
      exceptionsAndDiversity: "کسی که شیفت متغیر دارد شاید برنامهٔ هفتگی را ترجیح دهد."
    }
  },
  {
    id: "b1-12",
    level: "B1",
    lessonNumber: 12,
    globalNumber: 38,
    subGroupFa: "زندگی مستقل و ارتباط اجتماعی",
    titleFa: "گزارش خرابی و پیگیری تعمیر",
    titleEn: "Reporting a Repair and Following Up",
    culturalThemes: [
      "consumer-culture",
      "time-planning"
    ],
    situation: {
      settingFa: "تماس با دفتر ساختمان دربارهٔ پنجره‌ای که بسته نمی‌شود",
      relationshipFa: "هماهنگ‌کنندهٔ تعمیرات و مستأجر",
      goalFa: "شرح نشانه‌ها و گرفتن بازهٔ مراجعه",
      summaryFa: "مستأجر منتظر تعمیر پنجره است اما بازهٔ مراجعه با کلاس آنلاین او تداخل دارد.",
      dialogue: [
        {
          speaker: "Casey",
          roleFa: "هماهنگ‌کنندهٔ تعمیرات",
          textEn: "What seems to be the problem with the window?",
          translationFa: "ظاهراً پنجره چه مشکلی دارد؟"
        },
        {
          speaker: "Jordan",
          roleFa: "مستأجر",
          textEn: "It slides down, but it won’t stay shut.",
          translationFa: "پایین می‌آید، ولی بسته نمی‌ماند.",
          toneNoteFa: "توصیفی"
        },
        {
          speaker: "Casey",
          roleFa: "هماهنگ‌کنندهٔ تعمیرات",
          textEn: "Is that the bedroom window or the kitchen one?",
          translationFa: "پنجرهٔ اتاق خواب است یا آشپزخانه؟"
        },
        {
          speaker: "Jordan",
          roleFa: "مستأجر",
          textEn: "The kitchen one. I put in a request on Tuesday.",
          translationFa: "آشپزخانه. سه‌شنبه درخواست ثبت کردم.",
          toneNoteFa: "پیگیر و آرام"
        },
        {
          speaker: "Casey",
          roleFa: "هماهنگ‌کنندهٔ تعمیرات",
          textEn: "I see it. Someone can come by tomorrow afternoon.",
          translationFa: "پیدا کردم. فردا بعدازظهر کسی می‌تواند سر بزند."
        },
        {
          speaker: "Jordan",
          roleFa: "مستأجر",
          textEn: "Could you narrow that down a bit? I teach from home.",
          translationFa: "می‌شود زمان را دقیق‌تر بگویید؟ از خانه تدریس می‌کنم.",
          toneNoteFa: "مؤدبانه"
        },
        {
          speaker: "Casey",
          roleFa: "هماهنگ‌کنندهٔ تعمیرات",
          textEn: "Would two to four work? We’ll call before we arrive.",
          translationFa: "دو تا چهار مناسب است؟ پیش از رسیدن تماس می‌گیریم."
        },
        {
          speaker: "Jordan",
          roleFa: "مستأجر",
          textEn: "Yes, thanks. Please call my cell, not the door buzzer.",
          translationFa: "بله ممنون. لطفاً به موبایلم زنگ بزنید و زنگ در را نزنید."
        }
      ],
      observationQuestionFa: "وقتی جردن می‌گوید «narrow that down»، چه انتظاری دارد؟ از جملهٔ قبل یا بعد شاهد بیاورید."
    },
    functionalPhrases: [
      {
        phraseEn: "won’t stay shut",
        meaningFa: "بسته نمی‌ماند",
        toneFa: "توصیفی",
        impliedMeaningFa: "نشانه را می‌گویم و علت را حدس نمی‌زنم.",
        exampleEn: "It slides down, but it won’t stay shut."
      },
      {
        phraseEn: "put in a request",
        meaningFa: "درخواست ثبت کردن",
        toneFa: "پیگیر و آرام",
        impliedMeaningFa: "قبلاً موضوع را از مسیر مشخصی اطلاع داده‌ام.",
        exampleEn: "The kitchen one. I put in a request on Tuesday."
      },
      {
        phraseEn: "narrow that down",
        meaningFa: "محدوده را دقیق‌تر کردن",
        toneFa: "مؤدبانه",
        impliedMeaningFa: "به بازه‌ای کوچک‌تر از یک بعدازظهر نیاز دارم.",
        exampleEn: "Could you narrow that down a bit? I teach from home."
      }
    ],
    culturalContext: {
      coreNormFa: "در پیگیری خدمات، اشاره به درخواست قبلی و شرح نشانه‌ها به یافتن پرونده کمک می‌کند.",
      expectationsFa: "پس از هماهنگی، راه ورود و تماس را بدون فرض گرفتن حضور دائمی ساکن روشن کنید.",
      nonverbalFa: "هنگام شنیدن ساعت، یادداشت بردارید و پیش از قطع تماس آن را تکرار کنید.",
      persianContrastFa: "«یک سری بزنید» زمان بازی دارد. برای هماهنگی کار از خانه، بازهٔ مشخص بخواهید.",
      exceptionsFa: "گاهی هماهنگ‌کننده فقط می‌تواند زمان تقریبی یا تماس پیش از رسیدن را تضمین کند.",
      quiz: [
        {
          id: "b1-12-response",
          promptEn: "The office has no exact time yet. What helps you plan?",
          promptFa: "زمان دقیق هنوز معلوم نیست. چه چیزی به برنامه‌ریزی کمک می‌کند؟",
          options: [
            {
              textEn: "Then I’ll expect you at two sharp.",
              isBest: false,
              feedbackFa: "زمانی را قطعی فرض می‌کنید که تأیید نشده است."
            },
            {
              textEn: "The whole building is falling apart.",
              isBest: false,
              feedbackFa: "اغراق اطلاعات کاربردی را پنهان می‌کند."
            },
            {
              textEn: "Could I get a call thirty minutes before the visit?",
              isBest: true,
              feedbackFa: "درخواستی عملی با فاصلهٔ زمانی مشخص است."
            }
          ]
        },
        {
          id: "b1-12-intent",
          promptEn: "Which expression from the exchange best conveys this intention?",
          promptFa: "کدام عبارت این منظور را می‌رساند؟ «به بازه‌ای کوچک‌تر از یک بعدازظهر نیاز دارم.»",
          options: [
            {
              textEn: "won’t stay shut",
              isBest: false,
              feedbackFa: "بسته نمی‌ماند — نشانه را می‌گویم و علت را حدس نمی‌زنم."
            },
            {
              textEn: "put in a request",
              isBest: false,
              feedbackFa: "درخواست ثبت کردن — قبلاً موضوع را از مسیر مشخصی اطلاع داده‌ام."
            },
            {
              textEn: "narrow that down",
              isBest: true,
              feedbackFa: "محدوده را دقیق‌تر کردن — به بازه‌ای کوچک‌تر از یک بعدازظهر نیاز دارم."
            }
          ]
        }
      ]
    },
    pronunciation: {
      focusFa: "به پیوند آواها و تکیه در «put in» و «two to four» گوش دهید. یک بار آهسته و یک بار در سرعت مکالمه بگویید.",
      reductions: [
        {
          writtenEn: "put in",
          spokenLikeEn: "put‿in",
          tipFa: "پایان put را مستقیم به in وصل کنید."
        },
        {
          writtenEn: "two to four",
          spokenLikeEn: "TWO tə FOUR",
          tipFa: "دو عدد را پررنگ و to را کوتاه کنید."
        }
      ],
      drillSentences: [
        "It slides down, but it won’t stay shut.",
        "The kitchen one. I put in a request on Tuesday.",
        "Could you narrow that down a bit? I teach from home."
      ]
    },
    roleplay: {
      instructionFa: "ابتدا بدون دیدن پاسخ نمونه به نوبت‌های طرف مقابل جواب دهید. سپس نقش‌ها را عوض کنید و با واژه‌های خودتان به توافق یا جمع‌بندی برسید.",
      roles: [
        {
          id: "b1-12-role-1",
          labelFa: "مستأجر",
          toneFa: "توصیفی",
          scenarioPromptFa: "نقش مستأجر را بازی کنید. هدف شما شرح نشانه‌ها و گرفتن بازهٔ مراجعه است.",
          turns: [
            {
              partnerEn: "What seems to be the problem with the window?",
              hintFa: "نشانه را می‌گویم و علت را حدس نمی‌زنم.",
              sampleReplyEn: "It slides down, but it won’t stay shut."
            },
            {
              partnerEn: "Is that the bedroom window or the kitchen one?",
              hintFa: "قبلاً موضوع را از مسیر مشخصی اطلاع داده‌ام.",
              sampleReplyEn: "The kitchen one. I put in a request on Tuesday."
            },
            {
              partnerEn: "I see it. Someone can come by tomorrow afternoon.",
              hintFa: "به بازه‌ای کوچک‌تر از یک بعدازظهر نیاز دارم.",
              sampleReplyEn: "Could you narrow that down a bit? I teach from home."
            },
            {
              partnerEn: "Would two to four work? We’ll call before we arrive.",
              hintFa: "بله ممنون. لطفاً به موبایلم زنگ بزنید و زنگ در را نزنید.",
              sampleReplyEn: "Yes, thanks. Please call my cell, not the door buzzer."
            }
          ]
        },
        {
          id: "b1-12-role-2",
          labelFa: "هماهنگ‌کنندهٔ تعمیرات",
          toneFa: "پیگیر و آرام",
          scenarioPromptFa: "این بار شما هماهنگ‌کنندهٔ تعمیرات هستید. گفت‌وگو را با جملهٔ «What seems to be the problem with the window?» آغاز کنید. در پایان راه دیگری پیشنهاد دهید.",
          turns: [
            {
              partnerEn: "It slides down, but it won’t stay shut.",
              hintFa: "پنجرهٔ اتاق خواب است یا آشپزخانه؟",
              sampleReplyEn: "Is that the bedroom window or the kitchen one?"
            },
            {
              partnerEn: "The kitchen one. I put in a request on Tuesday.",
              hintFa: "پیدا کردم. فردا بعدازظهر کسی می‌تواند سر بزند.",
              sampleReplyEn: "I see it. Someone can come by tomorrow afternoon."
            },
            {
              partnerEn: "Could you narrow that down a bit? I teach from home.",
              hintFa: "دو تا چهار مناسب است؟ پیش از رسیدن تماس می‌گیریم.",
              sampleReplyEn: "Would two to four work? We’ll call before we arrive."
            }
          ]
        }
      ]
    },
    independentTask: {
      taskFa: "یک پیام صوتی برای پیگیری ماشین لباس‌شویی خراب ضبط کنید و سپس پاسخ دفتر را به هم‌خانه‌تان منتقل کنید.",
      targetMinutes: 10,
      checklistFa: [
        "نشانه را از تشخیص جدا کردم.",
        "روز درخواست قبلی را گفتم.",
        "راه تماس را تأیید کردم."
      ]
    },
    notebookTemplate: {
      situation: "تماس با دفتر ساختمان دربارهٔ پنجره‌ای که بسته نمی‌شود",
      relationship: "هماهنگ‌کنندهٔ تعمیرات و مستأجر",
      goal: "شرح نشانه‌ها و گرفتن بازهٔ مراجعه",
      naturalPhrase: "narrow that down",
      tone: "مؤدبانه",
      nonverbal: "هنگام شنیدن ساعت، یادداشت بردارید و پیش از قطع تماس آن را تکرار کنید.",
      impliedMeaning: "به بازه‌ای کوچک‌تر از یک بعدازظهر نیاز دارم.",
      culturalDifference: "«یک سری بزنید» زمان بازی دارد. برای هماهنگی کار از خانه، بازهٔ مشخص بخواهید.",
      exceptionsAndDiversity: "گاهی هماهنگ‌کننده فقط می‌تواند زمان تقریبی یا تماس پیش از رسیدن را تضمین کند."
    }
  },
  {
    id: "b1-13",
    level: "B1",
    lessonNumber: 13,
    globalNumber: 39,
    subGroupFa: "زندگی مستقل و ارتباط اجتماعی",
    titleFa: "پیوستن به بازی دوستانه",
    titleEn: "Joining a Pickup Game",
    culturalThemes: [
      "social-relations",
      "regional-culture"
    ],
    situation: {
      settingFa: "زمین بسکتبال یک پارک محلی",
      relationshipFa: "بازیکن منتظر کنار زمین و تازه‌وارد به پارک",
      goalFa: "پرسیدن قاعدهٔ نوبت و ورود محترمانه به گروه",
      summaryFa: "تیم‌های داخل زمین تکمیل شده‌اند. بازیکن تازه‌وارد می‌خواهد بدون گرفتن جای فرد دیگری وارد بازی بعد شود.",
      dialogue: [
        {
          speaker: "Casey",
          roleFa: "بازیکن منتظر کنار زمین",
          textEn: "Are you looking for a game?",
          translationFa: "دنبال هم‌بازی می‌گردی؟"
        },
        {
          speaker: "Jordan",
          roleFa: "تازه‌وارد به پارک",
          textEn: "Yeah. Is there room for one more?",
          translationFa: "آره. برای یک نفر دیگر جا هست؟",
          toneNoteFa: "دوستانه"
        },
        {
          speaker: "Casey",
          roleFa: "بازیکن منتظر کنار زمین",
          textEn: "We’re full right now, but we rotate after each game.",
          translationFa: "الان تکمیلیم، ولی بعد از هر بازی عوض می‌شویم."
        },
        {
          speaker: "Jordan",
          roleFa: "تازه‌وارد به پارک",
          textEn: "How do I get in line?",
          translationFa: "چطور نوبت بگیرم؟",
          toneNoteFa: "کنجکاوانه"
        },
        {
          speaker: "Casey",
          roleFa: "بازیکن منتظر کنار زمین",
          textEn: "Just tell Sam you want to play. He’s in the red hat.",
          translationFa: "فقط به سَم بگو می‌خواهی بازی کنی. همان که کلاه قرمز دارد."
        },
        {
          speaker: "Jordan",
          roleFa: "تازه‌وارد به پارک",
          textEn: "Thanks. I’m a little rusty. Is that okay?",
          translationFa: "ممنون. مدتی تمرین نکرده‌ام. اشکالی ندارد؟",
          toneNoteFa: "خودمانی"
        },
        {
          speaker: "Casey",
          roleFa: "بازیکن منتظر کنار زمین",
          textEn: "Totally. We’re just here for fun.",
          translationFa: "اصلاً اشکالی ندارد. برای تفریح اینجاییم."
        },
        {
          speaker: "Jordan",
          roleFa: "تازه‌وارد به پارک",
          textEn: "Perfect. I’ll check with Sam and warm up.",
          translationFa: "عالی. با سَم هماهنگ می‌کنم و گرم می‌کنم."
        }
      ],
      observationQuestionFa: "وقتی جردن می‌گوید «room for one more»، چه انتظاری دارد؟ از جملهٔ قبل یا بعد شاهد بیاورید."
    },
    functionalPhrases: [
      {
        phraseEn: "room for one more",
        meaningFa: "جا برای یک نفر دیگر",
        toneFa: "دوستانه",
        impliedMeaningFa: "پیش از وارد شدن می‌پرسم که گروه ظرفیت دارد یا نه.",
        exampleEn: "Yeah. Is there room for one more?"
      },
      {
        phraseEn: "get in line",
        meaningFa: "در صف قرار گرفتن",
        toneFa: "کنجکاوانه",
        impliedMeaningFa: "می‌خواهم ترتیب محلی را رعایت کنم.",
        exampleEn: "How do I get in line?"
      },
      {
        phraseEn: "a little rusty",
        meaningFa: "کمی از تمرین دور",
        toneFa: "خودمانی",
        impliedMeaningFa: "انتظار دیگران را از مهارتم تنظیم می‌کنم.",
        exampleEn: "Thanks. I’m a little rusty. Is that okay?"
      }
    ],
    culturalContext: {
      coreNormFa: "گروه‌های غیررسمی می‌توانند قواعد نانوشته داشته باشند. پرسیدن از کنار زمین به جریان بازی احترام می‌گذارد.",
      expectationsFa: "از بازیکن منتظر بپرسید چه کسی نوبت‌ها را ثبت می‌کند. مهارت مورد نیاز را هم بررسی کنید.",
      nonverbalFa: "صبر کنید توپ از بازی خارج شود و بعد با فرد کنار زمین حرف بزنید.",
      persianContrastFa: "«ما هم بازی؟» میان دوستان طبیعی است. با گروه ناآشنا اول دربارهٔ ظرفیت بپرسید.",
      exceptionsFa: "در بعضی پارک‌ها ثبت نام روی تابلو انجام می‌شود و در بعضی فقط نوبت شفاهی است.",
      quiz: [
        {
          id: "b1-13-response",
          promptEn: "The next team is already full. How can you stay involved?",
          promptFa: "تیم بعد هم تکمیل است. چطور همچنان در جمع بمانید؟",
          options: [
            {
              textEn: "So you never let new people play?",
              isBest: false,
              feedbackFa: "یک محدودیت موقت را به رفتار دائمی تعبیر می‌کنید."
            },
            {
              textEn: "Can I put my name down for the game after that?",
              isBest: true,
              feedbackFa: "نوبت بعدی را با احترام می‌خواهید."
            },
            {
              textEn: "I’ll take his spot. He looks tired.",
              isBest: false,
              feedbackFa: "از طرف بازیکن دیگر تصمیم می‌گیرید."
            }
          ]
        },
        {
          id: "b1-13-intent",
          promptEn: "Which expression from the exchange best conveys this intention?",
          promptFa: "کدام عبارت این منظور را می‌رساند؟ «پیش از وارد شدن می‌پرسم که گروه ظرفیت دارد یا نه.»",
          options: [
            {
              textEn: "room for one more",
              isBest: true,
              feedbackFa: "جا برای یک نفر دیگر — پیش از وارد شدن می‌پرسم که گروه ظرفیت دارد یا نه."
            },
            {
              textEn: "get in line",
              isBest: false,
              feedbackFa: "در صف قرار گرفتن — می‌خواهم ترتیب محلی را رعایت کنم."
            },
            {
              textEn: "a little rusty",
              isBest: false,
              feedbackFa: "کمی از تمرین دور — انتظار دیگران را از مهارتم تنظیم می‌کنم."
            }
          ]
        }
      ]
    },
    pronunciation: {
      focusFa: "به پیوند آواها و تکیه در «want to play» و «for fun» گوش دهید. یک بار آهسته و یک بار در سرعت مکالمه بگویید.",
      reductions: [
        {
          writtenEn: "want to play",
          spokenLikeEn: "wanna PLAY",
          tipFa: "شکل کوتاه را برای شنیدن در گفت‌وگوی دوستانه بشناسید."
        },
        {
          writtenEn: "for fun",
          spokenLikeEn: "fər FUN",
          tipFa: "تکیه روی هدف بازی است."
        }
      ],
      drillSentences: [
        "Yeah. Is there room for one more?",
        "How do I get in line?",
        "Thanks. I’m a little rusty. Is that okay?"
      ]
    },
    roleplay: {
      instructionFa: "ابتدا بدون دیدن پاسخ نمونه به نوبت‌های طرف مقابل جواب دهید. سپس نقش‌ها را عوض کنید و با واژه‌های خودتان به توافق یا جمع‌بندی برسید.",
      roles: [
        {
          id: "b1-13-role-1",
          labelFa: "تازه‌وارد به پارک",
          toneFa: "دوستانه",
          scenarioPromptFa: "نقش تازه‌وارد به پارک را بازی کنید. هدف شما پرسیدن قاعدهٔ نوبت و ورود محترمانه به گروه است.",
          turns: [
            {
              partnerEn: "Are you looking for a game?",
              hintFa: "پیش از وارد شدن می‌پرسم که گروه ظرفیت دارد یا نه.",
              sampleReplyEn: "Yeah. Is there room for one more?"
            },
            {
              partnerEn: "We’re full right now, but we rotate after each game.",
              hintFa: "می‌خواهم ترتیب محلی را رعایت کنم.",
              sampleReplyEn: "How do I get in line?"
            },
            {
              partnerEn: "Just tell Sam you want to play. He’s in the red hat.",
              hintFa: "انتظار دیگران را از مهارتم تنظیم می‌کنم.",
              sampleReplyEn: "Thanks. I’m a little rusty. Is that okay?"
            },
            {
              partnerEn: "Totally. We’re just here for fun.",
              hintFa: "عالی. با سَم هماهنگ می‌کنم و گرم می‌کنم.",
              sampleReplyEn: "Perfect. I’ll check with Sam and warm up."
            }
          ]
        },
        {
          id: "b1-13-role-2",
          labelFa: "بازیکن منتظر کنار زمین",
          toneFa: "کنجکاوانه",
          scenarioPromptFa: "این بار شما بازیکن منتظر کنار زمین هستید. گفت‌وگو را با جملهٔ «Are you looking for a game?» آغاز کنید. در پایان راه دیگری پیشنهاد دهید.",
          turns: [
            {
              partnerEn: "Yeah. Is there room for one more?",
              hintFa: "الان تکمیلیم، ولی بعد از هر بازی عوض می‌شویم.",
              sampleReplyEn: "We’re full right now, but we rotate after each game."
            },
            {
              partnerEn: "How do I get in line?",
              hintFa: "فقط به سَم بگو می‌خواهی بازی کنی. همان که کلاه قرمز دارد.",
              sampleReplyEn: "Just tell Sam you want to play. He’s in the red hat."
            },
            {
              partnerEn: "Thanks. I’m a little rusty. Is that okay?",
              hintFa: "اصلاً اشکالی ندارد. برای تفریح اینجاییم.",
              sampleReplyEn: "Totally. We’re just here for fun."
            }
          ]
        }
      ]
    },
    independentTask: {
      taskFa: "به یک گروه بازی رومیزی ملحق شوید. دربارهٔ نوبت، تجربهٔ لازم و زمان دور بعد بپرسید و خودتان را معرفی کنید.",
      targetMinutes: 10,
      checklistFa: [
        "بدون قطع بازی وارد گفت‌وگو شدم.",
        "سطحم را صادقانه گفتم.",
        "قاعدهٔ گروه را بازگو کردم."
      ]
    },
    notebookTemplate: {
      situation: "زمین بسکتبال یک پارک محلی",
      relationship: "بازیکن منتظر کنار زمین و تازه‌وارد به پارک",
      goal: "پرسیدن قاعدهٔ نوبت و ورود محترمانه به گروه",
      naturalPhrase: "room for one more",
      tone: "دوستانه",
      nonverbal: "صبر کنید توپ از بازی خارج شود و بعد با فرد کنار زمین حرف بزنید.",
      impliedMeaning: "پیش از وارد شدن می‌پرسم که گروه ظرفیت دارد یا نه.",
      culturalDifference: "«ما هم بازی؟» میان دوستان طبیعی است. با گروه ناآشنا اول دربارهٔ ظرفیت بپرسید.",
      exceptionsAndDiversity: "در بعضی پارک‌ها ثبت نام روی تابلو انجام می‌شود و در بعضی فقط نوبت شفاهی است."
    }
  },
  {
    id: "b1-14",
    level: "B1",
    lessonNumber: 14,
    globalNumber: 40,
    subGroupFa: "زندگی مستقل و ارتباط اجتماعی",
    titleFa: "وقتی شوخی خوب از آب درنمی‌آید",
    titleEn: "When a Joke Falls Flat",
    culturalThemes: [
      "politeness",
      "social-relations"
    ],
    situation: {
      settingFa: "پشت صحنهٔ تمرین تئاتر محلی",
      relationshipFa: "بازیگری که از شوخی ناراحت شده و دوستی که شوخی کرده",
      goalFa: "شنیدن اثر شوخی و ترمیم رابطه",
      summaryFa: "شوخی دربارهٔ لهجه در جمع، یک بازیگر را معذب کرده است. او بعد از تمرین موضوع را با دوستش در میان می‌گذارد.",
      dialogue: [
        {
          speaker: "Casey",
          roleFa: "بازیگری که از شوخی ناراحت شده",
          textEn: "That comment about my accent caught me off guard.",
          translationFa: "آن حرف دربارهٔ لهجه‌ام غافلگیرم کرد."
        },
        {
          speaker: "Jordan",
          roleFa: "دوستی که شوخی کرده",
          textEn: "I’m sorry. I was trying to be funny.",
          translationFa: "متأسفم. می‌خواستم شوخی کنم.",
          toneNoteFa: "توضیحی"
        },
        {
          speaker: "Casey",
          roleFa: "بازیگری که از شوخی ناراحت شده",
          textEn: "I know. I still felt embarrassed in front of everyone.",
          translationFa: "می‌دانم. با این حال جلوی بقیه خجالت کشیدم."
        },
        {
          speaker: "Jordan",
          roleFa: "دوستی که شوخی کرده",
          textEn: "I hear you. I shouldn’t have said that.",
          translationFa: "متوجه‌ام. نباید آن حرف را می‌زدم.",
          toneNoteFa: "همدلانه"
        },
        {
          speaker: "Casey",
          roleFa: "بازیگری که از شوخی ناراحت شده",
          textEn: "Could we leave accents out of the jokes?",
          translationFa: "می‌شود دیگر دربارهٔ لهجه شوخی نکنیم؟"
        },
        {
          speaker: "Jordan",
          roleFa: "دوستی که شوخی کرده",
          textEn: "Absolutely. Would you like me to say something to the group?",
          translationFa: "حتماً. دوست داری با جمع هم صحبت کنم؟",
          toneNoteFa: "مشورت‌جویانه"
        },
        {
          speaker: "Casey",
          roleFa: "بازیگری که از شوخی ناراحت شده",
          textEn: "I’d rather keep this between us.",
          translationFa: "ترجیح می‌دهم بین خودمان بماند."
        },
        {
          speaker: "Jordan",
          roleFa: "دوستی که شوخی کرده",
          textEn: "Okay. Thanks for telling me. It won’t happen again.",
          translationFa: "باشه. ممنون که گفتی. تکرار نمی‌شود."
        }
      ],
      observationQuestionFa: "وقتی جردن می‌گوید «I hear you.»، چه انتظاری دارد؟ از جملهٔ قبل یا بعد شاهد بیاورید."
    },
    functionalPhrases: [
      {
        phraseEn: "I was trying to be funny.",
        meaningFa: "قصد شوخی داشتم.",
        toneFa: "توضیحی",
        impliedMeaningFa: "نیت خودم را توضیح می‌دهم و هنوز باید اثر حرفم را بشنوم.",
        exampleEn: "I’m sorry. I was trying to be funny."
      },
      {
        phraseEn: "I hear you.",
        meaningFa: "حرفت را می‌فهمم.",
        toneFa: "همدلانه",
        impliedMeaningFa: "احساس تو را جدی می‌گیرم.",
        exampleEn: "I hear you. I shouldn’t have said that."
      },
      {
        phraseEn: "Would you like me to",
        meaningFa: "دوست داری من…؟",
        toneFa: "مشورت‌جویانه",
        impliedMeaningFa: "کنترل نحوهٔ جبران را به تو می‌دهم.",
        exampleEn: "Absolutely. Would you like me to say something to the group?"
      }
    ],
    culturalContext: {
      coreNormFa: "بعد از شنیدن ناراحتی، بحث دربارهٔ خنده‌دار بودن شوخی را کنار بگذارید و به خواستهٔ مشخص طرف پاسخ بدهید.",
      expectationsFa: "به درخواست خصوصی ماندن موضوع احترام بگذارید، حتی اگر قصد دارید علنی عذرخواهی کنید.",
      nonverbalFa: "هنگام عذرخواهی لبخند عصبی را با مکث و صدای آرام جایگزین کنید.",
      persianContrastFa: "«شوخی کردم» می‌تواند توضیح نیت باشد. شنونده ممکن است هنوز منتظر پذیرش اثر حرف باشد.",
      exceptionsFa: "بعضی افراد اصلاح در جمع و بعضی گفت‌وگوی خصوصی را ترجیح می‌دهند.",
      quiz: [
        {
          id: "b1-14-response",
          promptEn: "Your friend asks for privacy. What can you promise?",
          promptFa: "دوستتان حفظ حریم را می‌خواهد. چه قولی می‌دهید؟",
          options: [
            {
              textEn: "But everyone else laughed.",
              isBest: false,
              feedbackFa: "نظر جمع جای احساس دوستتان را می‌گیرد."
            },
            {
              textEn: "I’ll keep it between us and drop the joke.",
              isBest: true,
              feedbackFa: "هم مرز گفتگو و هم تغییر رفتار روشن است."
            },
            {
              textEn: "I’ll explain it to everyone tonight.",
              isBest: false,
              feedbackFa: "خواستهٔ خصوصی ماندن را نقض می‌کنید."
            }
          ]
        },
        {
          id: "b1-14-intent",
          promptEn: "Which expression from the exchange best conveys this intention?",
          promptFa: "کدام عبارت این منظور را می‌رساند؟ «احساس تو را جدی می‌گیرم.»",
          options: [
            {
              textEn: "I was trying to be funny.",
              isBest: false,
              feedbackFa: "قصد شوخی داشتم. — نیت خودم را توضیح می‌دهم و هنوز باید اثر حرفم را بشنوم."
            },
            {
              textEn: "I hear you.",
              isBest: true,
              feedbackFa: "حرفت را می‌فهمم. — احساس تو را جدی می‌گیرم."
            },
            {
              textEn: "Would you like me to",
              isBest: false,
              feedbackFa: "دوست داری من…؟ — کنترل نحوهٔ جبران را به تو می‌دهم."
            }
          ]
        }
      ]
    },
    pronunciation: {
      focusFa: "به پیوند آواها و تکیه در «shouldn’t have» و «leave accents out» گوش دهید. یک بار آهسته و یک بار در سرعت مکالمه بگویید.",
      reductions: [
        {
          writtenEn: "shouldn’t have",
          spokenLikeEn: "SHOULD-n’t əv",
          tipFa: "have را بدون تکیه ادا کنید."
        },
        {
          writtenEn: "leave accents out",
          spokenLikeEn: "leave‿accents OUT",
          tipFa: "تکیهٔ آخر حذف موضوع را برجسته می‌کند."
        }
      ],
      drillSentences: [
        "I’m sorry. I was trying to be funny.",
        "I hear you. I shouldn’t have said that.",
        "Absolutely. Would you like me to say something to the group?"
      ]
    },
    roleplay: {
      instructionFa: "ابتدا بدون دیدن پاسخ نمونه به نوبت‌های طرف مقابل جواب دهید. سپس نقش‌ها را عوض کنید و با واژه‌های خودتان به توافق یا جمع‌بندی برسید.",
      roles: [
        {
          id: "b1-14-role-1",
          labelFa: "دوستی که شوخی کرده",
          toneFa: "توضیحی",
          scenarioPromptFa: "نقش دوستی که شوخی کرده را بازی کنید. هدف شما شنیدن اثر شوخی و ترمیم رابطه است.",
          turns: [
            {
              partnerEn: "That comment about my accent caught me off guard.",
              hintFa: "نیت خودم را توضیح می‌دهم و هنوز باید اثر حرفم را بشنوم.",
              sampleReplyEn: "I’m sorry. I was trying to be funny."
            },
            {
              partnerEn: "I know. I still felt embarrassed in front of everyone.",
              hintFa: "احساس تو را جدی می‌گیرم.",
              sampleReplyEn: "I hear you. I shouldn’t have said that."
            },
            {
              partnerEn: "Could we leave accents out of the jokes?",
              hintFa: "کنترل نحوهٔ جبران را به تو می‌دهم.",
              sampleReplyEn: "Absolutely. Would you like me to say something to the group?"
            },
            {
              partnerEn: "I’d rather keep this between us.",
              hintFa: "باشه. ممنون که گفتی. تکرار نمی‌شود.",
              sampleReplyEn: "Okay. Thanks for telling me. It won’t happen again."
            }
          ]
        },
        {
          id: "b1-14-role-2",
          labelFa: "بازیگری که از شوخی ناراحت شده",
          toneFa: "همدلانه",
          scenarioPromptFa: "این بار شما بازیگری که از شوخی ناراحت شده هستید. گفت‌وگو را با جملهٔ «That comment about my accent caught me off guard.» آغاز کنید. در پایان راه دیگری پیشنهاد دهید.",
          turns: [
            {
              partnerEn: "I’m sorry. I was trying to be funny.",
              hintFa: "می‌دانم. با این حال جلوی بقیه خجالت کشیدم.",
              sampleReplyEn: "I know. I still felt embarrassed in front of everyone."
            },
            {
              partnerEn: "I hear you. I shouldn’t have said that.",
              hintFa: "می‌شود دیگر دربارهٔ لهجه شوخی نکنیم؟",
              sampleReplyEn: "Could we leave accents out of the jokes?"
            },
            {
              partnerEn: "Absolutely. Would you like me to say something to the group?",
              hintFa: "ترجیح می‌دهم بین خودمان بماند.",
              sampleReplyEn: "I’d rather keep this between us."
            }
          ]
        }
      ]
    },
    independentTask: {
      taskFa: "شوخی شما دربارهٔ دیر رسیدن دوستی ناراحتش کرده است. دو پایان برای گفت‌وگو بسازید، یکی خصوصی و دیگری با اصلاح در گروه.",
      targetMinutes: 10,
      checklistFa: [
        "اثر حرفم را شنیدم.",
        "از دفاع فوری پرهیز کردم.",
        "برای جبران اجازه گرفتم."
      ]
    },
    notebookTemplate: {
      situation: "پشت صحنهٔ تمرین تئاتر محلی",
      relationship: "بازیگری که از شوخی ناراحت شده و دوستی که شوخی کرده",
      goal: "شنیدن اثر شوخی و ترمیم رابطه",
      naturalPhrase: "I hear you.",
      tone: "همدلانه",
      nonverbal: "هنگام عذرخواهی لبخند عصبی را با مکث و صدای آرام جایگزین کنید.",
      impliedMeaning: "احساس تو را جدی می‌گیرم.",
      culturalDifference: "«شوخی کردم» می‌تواند توضیح نیت باشد. شنونده ممکن است هنوز منتظر پذیرش اثر حرف باشد.",
      exceptionsAndDiversity: "بعضی افراد اصلاح در جمع و بعضی گفت‌وگوی خصوصی را ترجیح می‌دهند."
    }
  },
  {
    id: "b1-15",
    level: "B1",
    lessonNumber: 15,
    globalNumber: 41,
    subGroupFa: "زندگی مستقل و ارتباط اجتماعی",
    titleFa: "رفع سوءتفاهم در تماس شلوغ",
    titleEn: "Making a Call in a Noisy Place",
    culturalThemes: [
      "time-planning",
      "politeness"
    ],
    situation: {
      settingFa: "تماس از ایستگاه شلوغ برای هماهنگی سفر گروهی",
      relationshipFa: "هماهنگ‌کنندهٔ سفر و مسافر در ایستگاه",
      goalFa: "بازسازی اطلاعات ناقص بدون وانمود کردن به فهم",
      summaryFa: "سر و صدای ایستگاه بخشی از نشانی محل قرار را پوشانده است. دو نفر از یک تضاد معنایی برای رفع ابهام استفاده می‌کنند.",
      dialogue: [
        {
          speaker: "Casey",
          roleFa: "هماهنگ‌کنندهٔ سفر",
          textEn: "We’re meeting at the west entrance at eight fifteen.",
          translationFa: "ساعت هشت و ربع ورودی غربی همدیگر را می‌بینیم."
        },
        {
          speaker: "Jordan",
          roleFa: "مسافر در ایستگاه",
          textEn: "Sorry, you’re breaking up. I caught the time but missed the entrance.",
          translationFa: "ببخشید، صدا قطع و وصل می‌شود. ساعت را گرفتم اما ورودی را نشنیدم.",
          toneNoteFa: "اطلاع‌رسان"
        },
        {
          speaker: "Casey",
          roleFa: "هماهنگ‌کنندهٔ سفر",
          textEn: "The west entrance, across from the bakery.",
          translationFa: "ورودی غربی، روبه‌روی نانوایی."
        },
        {
          speaker: "Jordan",
          roleFa: "مسافر در ایستگاه",
          textEn: "Did you say west, as in the opposite of east?",
          translationFa: "گفتی غرب، یعنی خلاف جهت شرق؟",
          toneNoteFa: "دقیق"
        },
        {
          speaker: "Casey",
          roleFa: "هماهنگ‌کنندهٔ سفر",
          textEn: "Exactly. The east entrance is closed for painting.",
          translationFa: "دقیقاً. ورودی شرقی برای رنگ‌آمیزی بسته است."
        },
        {
          speaker: "Jordan",
          roleFa: "مسافر در ایستگاه",
          textEn: "Let me read that back. West entrance, eight fifteen.",
          translationFa: "بگذار تکرار کنم. ورودی غربی، هشت و ربع.",
          toneNoteFa: "منظم"
        },
        {
          speaker: "Casey",
          roleFa: "هماهنگ‌کنندهٔ سفر",
          textEn: "That’s right. I’ll text you a picture of the door.",
          translationFa: "درست است. عکس در را هم برایت پیامک می‌کنم."
        },
        {
          speaker: "Jordan",
          roleFa: "مسافر در ایستگاه",
          textEn: "That would help. See you there.",
          translationFa: "خیلی کمک می‌کند. آنجا می‌بینمت."
        }
      ],
      observationQuestionFa: "وقتی جردن می‌گوید «Let me read that back.»، چه انتظاری دارد؟ از جملهٔ قبل یا بعد شاهد بیاورید."
    },
    functionalPhrases: [
      {
        phraseEn: "you’re breaking up",
        meaningFa: "صدایت قطع و وصل می‌شود",
        toneFa: "اطلاع‌رسان",
        impliedMeaningFa: "مشکل ارتباطی داریم و باید بخش گمشده را تکرار کنیم.",
        exampleEn: "Sorry, you’re breaking up. I caught the time but missed the entrance."
      },
      {
        phraseEn: "Did you say west",
        meaningFa: "گفتی غرب؟",
        toneFa: "دقیق",
        impliedMeaningFa: "می‌خواهم فقط یک واژهٔ مهم را بررسی کنم.",
        exampleEn: "Did you say west, as in the opposite of east?"
      },
      {
        phraseEn: "Let me read that back.",
        meaningFa: "بگذار آنچه یادداشت کردم تکرار کنم.",
        toneFa: "منظم",
        impliedMeaningFa: "پیش از قطع تماس مجموعهٔ اطلاعات را تأیید می‌کنم.",
        exampleEn: "Let me read that back. West entrance, eight fifteen."
      }
    ],
    culturalContext: {
      coreNormFa: "با گفتن بخش شنیده‌شده، از تکرار کل پیام جلوگیری کنید و احتمال خطای دوم را پایین بیاورید.",
      expectationsFa: "برای پیشگیری از جا ماندن، پیش از قطع تماس فرصت تصحیح بدهید.",
      nonverbalFa: "از منبع صدا فاصله بگیرید و هنگام بازخوانی بین مکان و ساعت مکث کنید.",
      persianContrastFa: "«بله، بله» در گفت‌وگو می‌تواند نشانهٔ دنبال کردن باشد. برای تأیید قرار، خود اطلاعات را هم تکرار کنید.",
      exceptionsFa: "اگر امکان دریافت تصویر نیست، نام یک نشانهٔ نزدیک را بخواهید.",
      quiz: [
        {
          id: "b1-15-response",
          promptEn: "Only the platform number is missing. What do you say?",
          promptFa: "فقط شمارهٔ سکو را نشنیدید. چه می‌گویید؟",
          options: [
            {
              textEn: "I’ll just follow the crowd.",
              isBest: false,
              feedbackFa: "ابهام مهم را به شانس واگذار می‌کنید."
            },
            {
              textEn: "I got the time. Which platform was that?",
              isBest: true,
              feedbackFa: "محدودهٔ درخواست روشن است."
            },
            {
              textEn: "Please start from the very beginning.",
              isBest: false,
              feedbackFa: "اطلاعات روشن را هم دوباره می‌خواهید."
            }
          ]
        },
        {
          id: "b1-15-intent",
          promptEn: "Which expression from the exchange best conveys this intention?",
          promptFa: "کدام عبارت این منظور را می‌رساند؟ «پیش از قطع تماس مجموعهٔ اطلاعات را تأیید می‌کنم.»",
          options: [
            {
              textEn: "you’re breaking up",
              isBest: false,
              feedbackFa: "صدایت قطع و وصل می‌شود — مشکل ارتباطی داریم و باید بخش گمشده را تکرار کنیم."
            },
            {
              textEn: "Did you say west",
              isBest: false,
              feedbackFa: "گفتی غرب؟ — می‌خواهم فقط یک واژهٔ مهم را بررسی کنم."
            },
            {
              textEn: "Let me read that back.",
              isBest: true,
              feedbackFa: "بگذار آنچه یادداشت کردم تکرار کنم. — پیش از قطع تماس مجموعهٔ اطلاعات را تأیید می‌کنم."
            }
          ]
        }
      ]
    },
    pronunciation: {
      focusFa: "به پیوند آواها و تکیه در «breaking up» و «eight fifteen» گوش دهید. یک بار آهسته و یک بار در سرعت مکالمه بگویید.",
      reductions: [
        {
          writtenEn: "breaking up",
          spokenLikeEn: "breaking‿UP",
          tipFa: "صدای آخر breaking را به up وصل کنید."
        },
        {
          writtenEn: "eight fifteen",
          spokenLikeEn: "eight fif-TEEN",
          tipFa: "هجای پایانی را با تکیه از fifty جدا کنید."
        }
      ],
      drillSentences: [
        "Sorry, you’re breaking up. I caught the time but missed the entrance.",
        "Did you say west, as in the opposite of east?",
        "Let me read that back. West entrance, eight fifteen."
      ]
    },
    roleplay: {
      instructionFa: "ابتدا بدون دیدن پاسخ نمونه به نوبت‌های طرف مقابل جواب دهید. سپس نقش‌ها را عوض کنید و با واژه‌های خودتان به توافق یا جمع‌بندی برسید.",
      roles: [
        {
          id: "b1-15-role-1",
          labelFa: "مسافر در ایستگاه",
          toneFa: "اطلاع‌رسان",
          scenarioPromptFa: "نقش مسافر در ایستگاه را بازی کنید. هدف شما بازسازی اطلاعات ناقص بدون وانمود کردن به فهم است.",
          turns: [
            {
              partnerEn: "We’re meeting at the west entrance at eight fifteen.",
              hintFa: "مشکل ارتباطی داریم و باید بخش گمشده را تکرار کنیم.",
              sampleReplyEn: "Sorry, you’re breaking up. I caught the time but missed the entrance."
            },
            {
              partnerEn: "The west entrance, across from the bakery.",
              hintFa: "می‌خواهم فقط یک واژهٔ مهم را بررسی کنم.",
              sampleReplyEn: "Did you say west, as in the opposite of east?"
            },
            {
              partnerEn: "Exactly. The east entrance is closed for painting.",
              hintFa: "پیش از قطع تماس مجموعهٔ اطلاعات را تأیید می‌کنم.",
              sampleReplyEn: "Let me read that back. West entrance, eight fifteen."
            },
            {
              partnerEn: "That’s right. I’ll text you a picture of the door.",
              hintFa: "خیلی کمک می‌کند. آنجا می‌بینمت.",
              sampleReplyEn: "That would help. See you there."
            }
          ]
        },
        {
          id: "b1-15-role-2",
          labelFa: "هماهنگ‌کنندهٔ سفر",
          toneFa: "دقیق",
          scenarioPromptFa: "این بار شما هماهنگ‌کنندهٔ سفر هستید. گفت‌وگو را با جملهٔ «We’re meeting at the west entrance at eight fifteen.» آغاز کنید. در پایان راه دیگری پیشنهاد دهید.",
          turns: [
            {
              partnerEn: "Sorry, you’re breaking up. I caught the time but missed the entrance.",
              hintFa: "ورودی غربی، روبه‌روی نانوایی.",
              sampleReplyEn: "The west entrance, across from the bakery."
            },
            {
              partnerEn: "Did you say west, as in the opposite of east?",
              hintFa: "دقیقاً. ورودی شرقی برای رنگ‌آمیزی بسته است.",
              sampleReplyEn: "Exactly. The east entrance is closed for painting."
            },
            {
              partnerEn: "Let me read that back. West entrance, eight fifteen.",
              hintFa: "درست است. عکس در را هم برایت پیامک می‌کنم.",
              sampleReplyEn: "That’s right. I’ll text you a picture of the door."
            }
          ]
        }
      ]
    },
    independentTask: {
      taskFa: "پیام تلفنی دربارهٔ تغییر سکوی قطار بسازید. یک عدد را مبهم بگویید و در نقش شنونده فقط همان عدد را روشن کنید.",
      targetMinutes: 10,
      checklistFa: [
        "بخش روشن را بازگفتم.",
        "عدد را با سؤال بررسی کردم.",
        "خلاصهٔ نهایی دادم."
      ]
    },
    notebookTemplate: {
      situation: "تماس از ایستگاه شلوغ برای هماهنگی سفر گروهی",
      relationship: "هماهنگ‌کنندهٔ سفر و مسافر در ایستگاه",
      goal: "بازسازی اطلاعات ناقص بدون وانمود کردن به فهم",
      naturalPhrase: "Let me read that back.",
      tone: "منظم",
      nonverbal: "از منبع صدا فاصله بگیرید و هنگام بازخوانی بین مکان و ساعت مکث کنید.",
      impliedMeaning: "پیش از قطع تماس مجموعهٔ اطلاعات را تأیید می‌کنم.",
      culturalDifference: "«بله، بله» در گفت‌وگو می‌تواند نشانهٔ دنبال کردن باشد. برای تأیید قرار، خود اطلاعات را هم تکرار کنید.",
      exceptionsAndDiversity: "اگر امکان دریافت تصویر نیست، نام یک نشانهٔ نزدیک را بخواهید."
    }
  },
  {
    id: "b1-16",
    level: "B1",
    lessonNumber: 16,
    globalNumber: 42,
    subGroupFa: "زندگی مستقل و ارتباط اجتماعی",
    titleFa: "درخواست معرفی برای کار داوطلبانه",
    titleEn: "Asking for a Reference",
    culturalThemes: [
      "work-culture",
      "social-relations"
    ],
    situation: {
      settingFa: "پایان دورهٔ همکاری در باغ محله",
      relationshipFa: "سرپرست گروه داوطلبان و داوطلب متقاضی کار در کتابخانه",
      goalFa: "گرفتن اجازه پیش از معرفی کسی به عنوان معرف",
      summaryFa: "یک داوطلب برای درخواست همکاری در کتابخانه به معرف نیاز دارد. سرپرست می‌خواهد بداند قرار است چه چیزی را تأیید کند.",
      dialogue: [
        {
          speaker: "Casey",
          roleFa: "سرپرست گروه داوطلبان",
          textEn: "How did the library application go?",
          translationFa: "درخواست همکاری با کتابخانه چطور پیش رفت؟"
        },
        {
          speaker: "Jordan",
          roleFa: "داوطلب متقاضی کار در کتابخانه",
          textEn: "They need a reference. Would you be comfortable being mine?",
          translationFa: "معرف می‌خواهند. راحتید معرف من باشید؟",
          toneNoteFa: "بدون فشار"
        },
        {
          speaker: "Casey",
          roleFa: "سرپرست گروه داوطلبان",
          textEn: "Possibly. What would they want to know?",
          translationFa: "شاید. چه چیزی می‌خواهند بدانند؟"
        },
        {
          speaker: "Jordan",
          roleFa: "داوطلب متقاضی کار در کتابخانه",
          textEn: "Mostly how I work with visitors. Our garden tours come to mind.",
          translationFa: "بیشتر نحوهٔ کارم با مراجعه‌کنندگان. یاد تورهای باغ می‌افتم.",
          toneNoteFa: "پیشنهادی"
        },
        {
          speaker: "Casey",
          roleFa: "سرپرست گروه داوطلبان",
          textEn: "I could speak to that. When would they call?",
          translationFa: "دربارهٔ آن می‌توانم صحبت کنم. کی تماس می‌گیرند؟"
        },
        {
          speaker: "Jordan",
          roleFa: "داوطلب متقاضی کار در کتابخانه",
          textEn: "Sometime next week. Is email better for you?",
          translationFa: "هفتهٔ آینده. ایمیل برایتان بهتر است؟",
          toneNoteFa: "ملاحظه‌کار"
        },
        {
          speaker: "Casey",
          roleFa: "سرپرست گروه داوطلبان",
          textEn: "Yes, please use my work address. You can list me.",
          translationFa: "بله، لطفاً نشانی کاری‌ام را بنویس. می‌توانی نامم را بدهی."
        },
        {
          speaker: "Jordan",
          roleFa: "داوطلب متقاضی کار در کتابخانه",
          textEn: "Thank you. I’ll send the role description tonight.",
          translationFa: "متشکرم. امشب شرح نقش را می‌فرستم."
        }
      ],
      observationQuestionFa: "وقتی جردن می‌گوید «Would you be comfortable»، چه انتظاری دارد؟ از جملهٔ قبل یا بعد شاهد بیاورید."
    },
    functionalPhrases: [
      {
        phraseEn: "Would you be comfortable",
        meaningFa: "برایتان راحت است که…؟",
        toneFa: "بدون فشار",
        impliedMeaningFa: "می‌خواهم امکان رد کردن درخواست محفوظ بماند.",
        exampleEn: "They need a reference. Would you be comfortable being mine?"
      },
      {
        phraseEn: "come to mind",
        meaningFa: "به ذهن رسیدن",
        toneFa: "پیشنهادی",
        impliedMeaningFa: "نمونه‌ای برای یادآوری دارم، ولی متن نظر شما را تعیین نمی‌کنم.",
        exampleEn: "Mostly how I work with visitors. Our garden tours come to mind."
      },
      {
        phraseEn: "Is email better for you?",
        meaningFa: "ایمیل برایتان مناسب‌تر است؟",
        toneFa: "ملاحظه‌کار",
        impliedMeaningFa: "شیوهٔ تماس را با ترجیح شما هماهنگ می‌کنم.",
        exampleEn: "Sometime next week. Is email better for you?"
      }
    ],
    culturalContext: {
      coreNormFa: "پرسش دربارهٔ معرف با اجازهٔ درج نام و راه تماس کامل می‌شود. فرد باید بتواند محدودهٔ تجربه‌ای را که دیده مشخص کند.",
      expectationsFa: "به معرف فرصت دهید خودش دربارهٔ موضوع و روش تماس تصمیم بگیرد.",
      nonverbalFa: "هنگام درخواست کنار در راه را نبندید. برای تصمیم‌گیری وقت بدهید.",
      persianContrastFa: "تعارف «اختیار دارید» در پاسخ به تشکر را با رضایت صریح برای معرفی اشتباه نگیرید.",
      exceptionsFa: "برخی افراد فقط می‌توانند مدت همکاری را تأیید کنند. از قبل دربارهٔ حدود نظرشان بپرسید.",
      quiz: [
        {
          id: "b1-16-response",
          promptEn: "The supervisor needs time to decide. How do you follow up?",
          promptFa: "سرپرست برای تصمیم‌گیری وقت می‌خواهد. چه می‌گویید؟",
          options: [
            {
              textEn: "Could I check back on Thursday before I submit it?",
              isBest: true,
              feedbackFa: "زمان تعیین می‌کنید و منتظر اجازه می‌مانید."
            },
            {
              textEn: "I’ve already given them your number.",
              isBest: false,
              feedbackFa: "اطلاعات تماس را پیش از رضایت داده‌اید."
            },
            {
              textEn: "Just tell them I’m perfect.",
              isBest: false,
              feedbackFa: "از او می‌خواهید نظر دلخواهتان را تکرار کند."
            }
          ]
        },
        {
          id: "b1-16-intent",
          promptEn: "Which expression from the exchange best conveys this intention?",
          promptFa: "کدام عبارت این منظور را می‌رساند؟ «می‌خواهم امکان رد کردن درخواست محفوظ بماند.»",
          options: [
            {
              textEn: "Would you be comfortable",
              isBest: true,
              feedbackFa: "برایتان راحت است که…؟ — می‌خواهم امکان رد کردن درخواست محفوظ بماند."
            },
            {
              textEn: "come to mind",
              isBest: false,
              feedbackFa: "به ذهن رسیدن — نمونه‌ای برای یادآوری دارم، ولی متن نظر شما را تعیین نمی‌کنم."
            },
            {
              textEn: "Is email better for you?",
              isBest: false,
              feedbackFa: "ایمیل برایتان مناسب‌تر است؟ — شیوهٔ تماس را با ترجیح شما هماهنگ می‌کنم."
            }
          ]
        }
      ]
    },
    pronunciation: {
      focusFa: "به پیوند آواها و تکیه در «would you» و «work address» گوش دهید. یک بار آهسته و یک بار در سرعت مکالمه بگویید.",
      reductions: [
        {
          writtenEn: "would you",
          spokenLikeEn: "would-ja",
          tipFa: "ادغام دو صدا را ابتدا در شنیدن تشخیص دهید."
        },
        {
          writtenEn: "work address",
          spokenLikeEn: "WORK‿address",
          tipFa: "واژهٔ work را برای تمایز از نشانی شخصی برجسته کنید."
        }
      ],
      drillSentences: [
        "They need a reference. Would you be comfortable being mine?",
        "Mostly how I work with visitors. Our garden tours come to mind.",
        "Sometime next week. Is email better for you?"
      ]
    },
    roleplay: {
      instructionFa: "ابتدا بدون دیدن پاسخ نمونه به نوبت‌های طرف مقابل جواب دهید. سپس نقش‌ها را عوض کنید و با واژه‌های خودتان به توافق یا جمع‌بندی برسید.",
      roles: [
        {
          id: "b1-16-role-1",
          labelFa: "داوطلب متقاضی کار در کتابخانه",
          toneFa: "بدون فشار",
          scenarioPromptFa: "نقش داوطلب متقاضی کار در کتابخانه را بازی کنید. هدف شما گرفتن اجازه پیش از معرفی کسی به عنوان معرف است.",
          turns: [
            {
              partnerEn: "How did the library application go?",
              hintFa: "می‌خواهم امکان رد کردن درخواست محفوظ بماند.",
              sampleReplyEn: "They need a reference. Would you be comfortable being mine?"
            },
            {
              partnerEn: "Possibly. What would they want to know?",
              hintFa: "نمونه‌ای برای یادآوری دارم، ولی متن نظر شما را تعیین نمی‌کنم.",
              sampleReplyEn: "Mostly how I work with visitors. Our garden tours come to mind."
            },
            {
              partnerEn: "I could speak to that. When would they call?",
              hintFa: "شیوهٔ تماس را با ترجیح شما هماهنگ می‌کنم.",
              sampleReplyEn: "Sometime next week. Is email better for you?"
            },
            {
              partnerEn: "Yes, please use my work address. You can list me.",
              hintFa: "متشکرم. امشب شرح نقش را می‌فرستم.",
              sampleReplyEn: "Thank you. I’ll send the role description tonight."
            }
          ]
        },
        {
          id: "b1-16-role-2",
          labelFa: "سرپرست گروه داوطلبان",
          toneFa: "پیشنهادی",
          scenarioPromptFa: "این بار شما سرپرست گروه داوطلبان هستید. گفت‌وگو را با جملهٔ «How did the library application go?» آغاز کنید. در پایان راه دیگری پیشنهاد دهید.",
          turns: [
            {
              partnerEn: "They need a reference. Would you be comfortable being mine?",
              hintFa: "شاید. چه چیزی می‌خواهند بدانند؟",
              sampleReplyEn: "Possibly. What would they want to know?"
            },
            {
              partnerEn: "Mostly how I work with visitors. Our garden tours come to mind.",
              hintFa: "دربارهٔ آن می‌توانم صحبت کنم. کی تماس می‌گیرند؟",
              sampleReplyEn: "I could speak to that. When would they call?"
            },
            {
              partnerEn: "Sometime next week. Is email better for you?",
              hintFa: "بله، لطفاً نشانی کاری‌ام را بنویس. می‌توانی نامم را بدهی.",
              sampleReplyEn: "Yes, please use my work address. You can list me."
            }
          ]
        }
      ]
    },
    independentTask: {
      taskFa: "از مربی پیشین برای معرفی به یک باشگاه اجازه بگیرید. اگر فرصت نداشت، بدون فشار گفتگو را ببندید و در پایان پیام تشکر بفرستید.",
      targetMinutes: 10,
      checklistFa: [
        "دلیل انتخاب معرف را گفتم.",
        "راه تماس مجاز را پرسیدم.",
        "برای پاسخ منفی جا گذاشتم."
      ]
    },
    notebookTemplate: {
      situation: "پایان دورهٔ همکاری در باغ محله",
      relationship: "سرپرست گروه داوطلبان و داوطلب متقاضی کار در کتابخانه",
      goal: "گرفتن اجازه پیش از معرفی کسی به عنوان معرف",
      naturalPhrase: "Would you be comfortable",
      tone: "بدون فشار",
      nonverbal: "هنگام درخواست کنار در راه را نبندید. برای تصمیم‌گیری وقت بدهید.",
      impliedMeaning: "می‌خواهم امکان رد کردن درخواست محفوظ بماند.",
      culturalDifference: "تعارف «اختیار دارید» در پاسخ به تشکر را با رضایت صریح برای معرفی اشتباه نگیرید.",
      exceptionsAndDiversity: "برخی افراد فقط می‌توانند مدت همکاری را تأیید کنند. از قبل دربارهٔ حدود نظرشان بپرسید."
    }
  },
];

export const B1_CAPSTONE: CultureCapstoneProject = {
  "id": "b1-capstone",
  "level": "B1",
  "titleFa": "آشنایی در یک برنامهٔ محلی",
  "titleEn": "Meeting Someone at a Community Event",
  "summaryFa": "مکالمه‌ای ده‌دقیقه‌ای بسازید که از آشنایی به یک برنامهٔ مشترک برسد. هر دو نقش را تمرین کنید.",
  "durationFa": "۱۰ دقیقه گفت‌وگو و ۵ دقیقه بازبینی",
  "scenarios": [
    {
      "id": "b1-cap-01",
      "titleFa": "شروع طبیعی",
      "settingFa": "صف ثبت‌نام جشنوارهٔ کتاب",
      "rolesFa": "دو داوطلب تازه‌وارد",
      "keyExpressionsEn": [
        "Is this your first time here?",
        "I’m helping with the book table."
      ],
      "culturalFocusFa": "شروع از موقعیت مشترک",
      "promptFa": "خود را معرفی کنید و با پرسشی دربارهٔ جشنواره مکالمه را شروع کنید."
    },
    {
      "id": "b1-cap-02",
      "titleFa": "پیدا کردن علاقهٔ مشترک",
      "settingFa": "غرفهٔ داستان",
      "rolesFa": "دو داوطلب",
      "keyExpressionsEn": [
        "What got you into that?",
        "I’ve been meaning to try it."
      ],
      "culturalFocusFa": "گوش دادن و پرسش پیگیر",
      "promptFa": "دربارهٔ کتابی که طرف مقابل دوست دارد سؤال کنید. از پاسخش برای ادامهٔ بحث استفاده کنید و تجربه‌ای کوتاه بگویید."
    },
    {
      "id": "b1-cap-03",
      "titleFa": "دعوت بدون فشار",
      "settingFa": "زمان استراحت",
      "rolesFa": "دعوت‌کننده و هم‌گروهی",
      "keyExpressionsEn": [
        "Would you like to join us for coffee?",
        "Maybe another time. How about Saturday?"
      ],
      "culturalFocusFa": "تفاوت دعوت با تعهد قطعی",
      "promptFa": "برای قهوه دعوت کنید. زمان اول مناسب نیست. زمان دیگری پیشنهاد دهید و بپرسید آیا مناسب است."
    },
    {
      "id": "b1-cap-04",
      "titleFa": "پایان گفت‌وگو",
      "settingFa": "شروع دوبارهٔ کار غرفه",
      "rolesFa": "دو هم‌گروهی",
      "keyExpressionsEn": [
        "I’d better get back to the table.",
        "It was great talking with you."
      ],
      "culturalFocusFa": "خداحافظی گرم و روشن",
      "promptFa": "به کارتان برگردید. اگر برنامه قطعی شده، مکان و زمان را تکرار کنید. در غیر این صورت وعدهٔ قطعی ندهید."
    }
  ],
  "checklistFa": [
    "دربارهٔ یک پاسخ سؤال بیشتری پرسیدم.",
    "به هر دو نفر فرصت صحبت دادم.",
    "رد یا تغییر دعوت را محترمانه پذیرفتم.",
    "برای پایان مکالمه از یک جملهٔ طبیعی استفاده کردم."
  ]
};
