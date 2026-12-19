import type { CultureCapstoneProject, CultureLesson } from "./types";

export const A1_CULTURE_LESSONS: CultureLesson[] = [
  {
    id: "a1-01",
    level: "A1",
    lessonNumber: 1,
    globalNumber: 1,
    subGroupFa: "شروع ارتباط و آشنایی اولیه",
    titleFa: "سلام و احوالپرسی",
    titleEn: "Greetings and Introductions",
    culturalThemes: ["etiquette", "politeness", "social-relations"],
    situation: {
      settingFa: "راهروی آپارتمان، محل کار، کلاس زبان یا برخورد کوتاه با غریبه در محیط عمومی",
      relationshipFa: "همسایه، همکار جدید، همکلاسی یا آشنای تازه",
      goalFa: "سلام کردن متناسب با سطح صمیمیت، معرفی کوتاه خود و پاسخ طبیعی به احوالپرسی آمریکایی",
      summaryFa:
        "سارا به‌تازگی به یک مجتمع مسکونی در شیکاگو نقل مکان کرده و در راهرو با همسایه‌اش جردن روبه‌رو می‌شود. مکالمه کوتاه، گرم و بی‌تکلف است و هر دو با نام کوچک خود را معرفی می‌کنند.",
      dialogue: [
        {
          speaker: "Jordan",
          roleFa: "همسایه",
          textEn: "Hi there! How are you?",
          translationFa: "سلام! حالتون چطوره؟",
          toneNoteFa: "دوستانه و سریع؛ «How are you?» اینجا سلام گرم است، نه درخواست شرح حال مفصل.",
        },
        {
          speaker: "Sara",
          roleFa: "همسایهٔ جدید",
          textEn: "Hi! I'm doing well, thanks. How are you?",
          translationFa: "سلام! ممنون، خوبم. شما چطورید؟",
          toneNoteFa: "پاسخ کوتاه و مثبت همراه با برگرداندن سؤال، الگوی استاندارد آمریکایی است.",
        },
        {
          speaker: "Jordan",
          roleFa: "همسایه",
          textEn: "Good, thanks. I'm Jordan—I live in 3B. Nice to meet you!",
          translationFa: "خوبم، مرسی. من جردن هستم؛ واحد ۳B زندگی می‌کنم. از آشنایی باهاتون خوشوقتم!",
          toneNoteFa: "استفاده از نام کوچک بدون عنوان (Mr./Ms.) در برخورد همسایه‌ها کاملاً طبیعی است.",
        },
        {
          speaker: "Sara",
          roleFa: "همسایهٔ جدید",
          textEn: "Nice to meet you, Jordan. I'm Sara. I'm from Iran, and I live in 3C now.",
          translationFa: "خوشبختم جردن. من سارا هستم. اهل ایرانم و الان واحد ۳C زندگی می‌کنم.",
          toneNoteFa: "شفاف، صمیمی و با لبخند و تماس چشمی کوتاه.",
        },
        {
          speaker: "Jordan",
          roleFa: "همسایه",
          textEn: "Welcome to the building! See you around.",
          translationFa: "به ساختمان خوش اومدید! باز هم همو می‌بینیم.",
          toneNoteFa: "خداحافظی سبک بدون تعارف طولانی.",
        },
      ],
      observationQuestionFa:
        "چرا جردن بعد از پرسیدن «How are you?» منتظر توضیح مفصل دربارهٔ حال سارا نماند و خیلی سریع خود را با نام کوچک معرفی کرد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Hi / Hello, how are you?",
        meaningFa: "سلام، حالتون چطوره؟",
        toneFa: "Hi دوستانه و روزمره؛ Hello کمی رسمی‌تر و مناسب محیط کار یا غریبه‌ها",
        impliedMeaningFa: "در فرهنگ آمریکایی اغلب نقش یک سلام گرم را دارد و انتظار پاسخ کوتاه و مثبت می‌رود.",
        exampleEn: "Hello! How are you doing today?",
      },
      {
        phraseEn: "Nice to meet you.",
        meaningFa: "از آشنایی با شما خوشوقتم.",
        toneFa: "مؤدبانه و استاندارد در اولین دیدار",
        impliedMeaningFa: "نشان می‌دهد از شروع آشنایی استقبال می‌کنید؛ معمولاً هنگام دست دادن یا لبخند زدن گفته می‌شود.",
        exampleEn: "I'm Amir. Nice to meet you!",
      },
      {
        phraseEn: "I'm from...",
        meaningFa: "من اهل ... هستم.",
        toneFa: "خنثی و صمیمی",
        impliedMeaningFa: "برای معرفی کشور یا شهر مبدا در مکالمه‌های آشنایی به کار می‌رود.",
        exampleEn: "I'm from Shiraz, Iran.",
      },
      {
        phraseEn: "I live in...",
        meaningFa: "من در ... زندگی می‌کنم.",
        toneFa: "روزمره و روشن",
        impliedMeaningFa: "محل سکونت فعلی (شهر، محله یا شمارهٔ واحد) را بدون دادن جزئیات خصوصی اضافه بیان می‌کند.",
        exampleEn: "I live in Austin now, near downtown.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در آمریکا سلام و احوالپرسی اولیه کوتاه، مثبت و معمولاً با نام کوچک انجام می‌شود. عبارت «How are you?» در بسیاری از موقعیت‌ها یک فرمول سلام است، نه یک سؤال واقعی دربارهٔ مشکلات جسمی یا روحی.",
      expectationsFa:
        "طرف مقابل انتظار دارد پاسخ کوتاهی مثل «Good, thanks. And you?» بدهید، لبخند ملایمی بزنید و خود را ساده و روشن معرفی کنید. در محیط‌های نیمه‌رسمی و حتی با بسیاری از همکاران و استادان، پس از دعوت یا شنیدن نام کوچک، صدا زدن با نام کوچک عادی است.",
      nonverbalFa:
        "لبخند کوتاه، تماس چشمی مستقیم (حدود ۲ تا ۳ ثانیه) و حفظ فاصلهٔ شخصی حدود یک طول دست. در محیط رسمی یا کاری دست دادن محکم و کوتاه رایج است؛ میان همسایه‌ها و همکلاسی‌ها یک تکان سر یا لبخند کافی است.",
      persianContrastFa:
        "در فارسی احوالپرسی می‌تواند چند مرحله‌ای باشد و شامل پرسیدن حال خانواده یا تعارف‌های طولانی شود؛ اما در آمریکا ورود مستقیم به معرفی کوتاه و پرهیز از تعارف اضافه نشانهٔ احترام به وقت طرف مقابل است.",
      exceptionsFa:
        "در محیط‌های بسیار رسمی، پزشکی، حقوقی یا خطاب به افراد مسن‌تر، بهتر است ابتدا از عنوان (Dr. / Mr. / Ms. + نام خانوادگی) استفاده کنید تا خود فرد بگوید: «Please call me...». همچنین اگر دوست صمیمی شما بپرسد «How are you really doing?» یعنی واقعاً می‌خواهد بشنود.",
      quiz: [
        {
          id: "a1-01-q1",
          promptEn: "A coworker passes you in the hallway and says, 'Hey! How are you?'",
          promptFa: "همکارتان در راهرو از کنارتان رد می‌شود و می‌گوید: «Hey! How are you?» بهترین پاسخ چیست؟",
          options: [
            {
              textEn: "Good, thanks! How about you?",
              isBest: true,
              feedbackFa: "عالی! کوتاه، مثبت و دقیقاً مطابق الگوی سلام راهرویی در فرهنگ آمریکایی است.",
            },
            {
              textEn: "Actually, I slept badly and I have a headache today.",
              isBest: false,
              feedbackFa: "برای یک سلام کوتاه در راهرو بیش از حد شخصی و مفصل است و ممکن است طرف مقابل را غافلگیر کند.",
            },
            {
              textEn: "I am fine, thank you very much, and how is your dear family?",
              isBest: false,
              feedbackFa: "بیش از حد رسمی و ترجمه‌شده از تعارف فارسی است؛ پرسیدن حال خانواده در سلام راهرویی عادی نیست.",
            },
          ],
        },
        {
          id: "a1-01-q2",
          promptEn: "You meet your new classmate David for the first time.",
          promptFa: "برای اولین بار همکلاسی جدیدتان دیوید را می‌بینید. کدام معرفی طبیعی‌تر است؟",
          options: [
            {
              textEn: "Hi David, I'm Nima. Nice to meet you!",
              isBest: true,
              feedbackFa: "کاملاً طبیعی، صمیمی و متناسب با رابطهٔ همکلاسی است.",
            },
            {
              textEn: "Good morning Mr. David. I am honored to see you.",
              isBest: false,
              feedbackFa: "هم عنوان Mr. با نام کوچک غلط است و هم لحن آن برای کلاس درس بیش از حد رسمی و کتابی است.",
            },
            {
              textEn: "Yes, I am Nima. Where do you work and are you married?",
              isBest: false,
              feedbackFa: "پرسیدن وضعیت تأهل در اولین برخورد وارد حریم خصوصی می‌شود و خوشایند نیست.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "در انگلیسی آمریکایی روزمره، کلمات سلام به هم وصل می‌شوند و واکه‌های بدون تکیه کوتاه و نرم ادا می‌شوند؛ لحن در پایان سلام کمی بالارونده و گرم است.",
      reductions: [
        {
          writtenEn: "How are you?",
          spokenLikeEn: "How're ya?",
          tipFa: "«are» به صدای کوتاه «ər» و «you» در گفتار سریع به «ya» نزدیک می‌شود.",
        },
        {
          writtenEn: "Nice to meet you.",
          spokenLikeEn: "Nice ta meecha.",
          tipFa: "«to» خفیف می‌شود و اتصال «t + y» در «meet you» صدایی شبیه «ch» ایجاد می‌کند.",
        },
        {
          writtenEn: "I am from...",
          spokenLikeEn: "I'm frəm...",
          tipFa: "همیشه از شکل کوتاه «I'm» استفاده کنید و «from» را نرم و سریع بگویید.",
        },
      ],
      drillSentences: [
        "Hi! How're ya doing today?",
        "I'm Sara. Nice to meet you!",
        "I'm from Tehran, and I live in Seattle now.",
      ],
    },
    roleplay: {
      instructionFa:
        "سه موقعیت مختلف را با لحن مناسب تمرین کنید: همسایه (صمیمی)، همکار جدید (نیمه‌رسمی و حرفه‌ای) و غریبه در صف یا لابی (مؤدبانه و کوتاه).",
      roles: [
        {
          id: "a1-01-r1",
          labelFa: "همسایهٔ جدید در راهرو",
          toneFa: "صمیمی و راحت",
          scenarioPromptFa: "تازه به آپارتمان آمده‌اید و همسایه‌تان در راهرو به شما سلام می‌کند.",
          turns: [
            {
              partnerEn: "Hey! Are you new in the building? How are you?",
              hintFa: "پاسخ کوتاه و مثبت بدهید و تأیید کنید تازه‌وارد هستید.",
              sampleReplyEn: "Hi! I'm good, thanks. Yes, I just moved in yesterday!",
            },
            {
              partnerEn: "Awesome! I'm Chris, right next door. Nice to meet you.",
              hintFa: "ابراز خوشوقتی کنید و اسم و شمارهٔ واحد یا محل سکونتتان را بگویید.",
              sampleReplyEn: "Nice to meet you, Chris! I'm Mina. I live in 4A.",
            },
            {
              partnerEn: "Where did you move from?",
              hintFa: "با «I'm from...» کوتاه و روشن پاسخ دهید.",
              sampleReplyEn: "I'm from Iran, and I just moved here from Boston.",
            },
          ],
        },
        {
          id: "a1-01-r2",
          labelFa: "همکار جدید در روز اول کار",
          toneFa: "نیمه‌رسمی و حرفه‌ای",
          scenarioPromptFa: "روز اول کارتان در شرکت است و یکی از همکاران به میز شما می‌آید.",
          turns: [
            {
              partnerEn: "Hello! Welcome to the team. I'm Rachel.",
              hintFa: "سلام مؤدبانه بدهید، خود را معرفی کنید و از آشنایی ابراز خوشوقتی کنید.",
              sampleReplyEn: "Hello, Rachel! I'm Ali. Nice to meet you.",
            },
            {
              partnerEn: "How are you settling in so far?",
              hintFa: "پاسخ مثبت و کوتاه بدهید و حال او را هم بپرسید.",
              sampleReplyEn: "Pretty well, thank you! How are you doing today?",
            },
            {
              partnerEn: "Doing great! Do you live close to the office?",
              hintFa: "با «I live in...» محله یا فاصلهٔ تقریبی را بگویید.",
              sampleReplyEn: "I live in Midtown, about fifteen minutes away.",
            },
          ],
        },
        {
          id: "a1-01-r3",
          labelFa: "همکلاسی یا غریبه در کارگاه",
          toneFa: "دوستانه و کوتاه",
          scenarioPromptFa: "پیش از شروع کلاس، فردی که کنارتان نشسته سر صحبت را باز می‌کند.",
          turns: [
            {
              partnerEn: "Hi! Is this seat taken?",
              hintFa: "با روی خوش بگویید خالی است و سلام کنید.",
              sampleReplyEn: "Hi! No, go right ahead.",
            },
            {
              partnerEn: "Thanks! I'm Sam. What's your name?",
              hintFa: "نام خود را بگویید و عبارت «Nice to meet you» را اضافه کنید.",
              sampleReplyEn: "I'm Reza. Nice to meet you, Sam.",
            },
            {
              partnerEn: "Nice to meet you too, Reza. Where are you from?",
              hintFa: "اهل کجا بودن و محل زندگی فعلی‌تان را کوتاه بیان کنید.",
              sampleReplyEn: "I'm from Iran, and I live here in San Diego now.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "معرفی خود را در سه موقعیت جداگانه (۱. همسایهٔ جدید، ۲. مدیر یا همکار در روز اول کار، ۳. همکلاسی جدید) با صدای بلند ضبط کنید و تفاوت لحن Hi و Hello را در هر سه مقایسه کنید.",
      targetMinutes: 6,
      checklistFa: [
        "در هر سه موقعیت از عبارت مناسب سطح رسمیت (Hi یا Hello) استفاده کردم.",
        "به «How are you?» پاسخ کوتاه و طبیعی دادم و سؤال را برگرداندم.",
        "جملات «Nice to meet you»، «I'm from...» و «I live in...» را روان ادا کردم.",
        "در طول ضبط، سرعت طبیعی و لحن گرم و لبخنددار را حفظ کردم.",
      ],
    },
    notebookTemplate: {
      situation: "سلام و معرفی اولیه در راهرو، محل کار یا کلاس",
      relationship: "همسایه، همکار جدید، همکلاسی یا غریبه",
      goal: "ایجاد حس خوب در ۳۰ ثانیهٔ اول و معرفی کوتاه بدون تکلف",
      naturalPhrase: "Hi! I'm [Name]. Nice to meet you. I'm from... and I live in...",
      tone: "گرم، مثبت، کوتاه؛ غیررسمی با همسایه/همکلاسی و نیمه‌رسمی با همکار",
      nonverbal: "لبخند ملایم، تماس چشمی ۲–۳ ثانیه‌ای، دست دادن کوتاه در موقعیت رسمی",
      impliedMeaning: "«How are you?» اغلب فقط سلام است، نه دعوت به توضیح مشکلات شخصی.",
      culturalDifference: "در آمریکا استفاده سریع از نام کوچک و کوتاهی احوالپرسی نشانهٔ صمیمیت و احترام به وقت است، نه بی‌ادبی.",
      exceptionsAndDiversity: "با افراد مسن‌تر یا در محیط‌های بسیار رسمی تا زمانی که خودشان نگویند، با عنوان رسمی خطاب کنید.",
    },
  },
  {
    id: "a1-02",
    level: "A1",
    lessonNumber: 2,
    globalNumber: 2,
    subGroupFa: "شروع ارتباط و آشنایی اولیه",
    titleFa: "صحبت کوتاه و روزمره",
    titleEn: "Small Talk",
    culturalThemes: ["etiquette", "social-relations", "work-culture"],
    situation: {
      settingFa: "آسانسور اداری، صف فروشگاه یا کنار دستگاه قهوه در محل کار",
      relationshipFa: "همکار، غریبه در صف یا آشنای روزمره",
      goalFa: "شکستن سکوت معذب‌کننده با گفت‌وگوی سبک، ایمن و کوتاه دربارهٔ روز، هوا یا کار",
      summaryFa:
        "مهدی و همکارش لیسا در آسانسور ساختمان اداری هم‌مسیر می‌شوند. در کمتر از یک دقیقه دربارهٔ شلوغی روز و هوای خوب بیرون صحبت کوتاهی می‌کنند و با حس مثبت از هم جدا می‌شوند.",
      dialogue: [
        {
          speaker: "Lisa",
          roleFa: "همکار در آسانسور",
          textEn: "Hey Mehdi! How's your day going?",
          translationFa: "سلام مهدی! روزت چطور می‌گذره؟",
          toneNoteFa: "عبارت بسیار رایج برای شروع اسمال‌تاک بدون ورود به جزئیات سنگین.",
        },
        {
          speaker: "Mehdi",
          roleFa: "کارمند",
          textEn: "Pretty busy today, but good! How about you?",
          translationFa: "امروز خیلی شلوغه، ولی خوبه! شما چطور؟",
          toneNoteFa: "«Pretty busy» صادقانه اما سبک و مثبت است؛ برگرداندن سؤال مکالمه را متعادل نگه می‌دارد.",
        },
        {
          speaker: "Lisa",
          roleFa: "همکار در آسانسور",
          textEn: "Same here. At least it's nice weather today.",
          translationFa: "منم همین‌طور. حداقل هوای امروز خیلی خوبه.",
          toneNoteFa: "آب‌وهوا امن‌ترین و پرکاربردترین موضوع اسمال‌تاک در آمریکاست.",
        },
        {
          speaker: "Mehdi",
          roleFa: "کارمند",
          textEn: "Yeah, it really is! Any plans for the weekend?",
          translationFa: "آره واقعاً! برای آخر هفته برنامه‌ای دارید؟",
          toneNoteFa: "سؤال دربارهٔ آخر هفته بسیار دوستانه است، به شرطی که پیگیر جزئیات شخصی نشوید.",
        },
        {
          speaker: "Lisa",
          roleFa: "همکار در آسانسور",
          textEn: "Just relaxing at home. Well, this is my floor—have a good one!",
          translationFa: "فقط استراحت تو خونه. خب این طبقهٔ منه—روز خوبی داشته باشی!",
          toneNoteFa: "پایان سریع و طبیعی به محض رسیدن به طبقه.",
        },
      ],
      observationQuestionFa:
        "چرا لیسا و مهدی با وجود اینکه دوست صمیمی نیستند، در آسانسور با هم حرف می‌زنند و موضوعاتشان را محدود به شلوغی روز، هوا و آخر هفته نگه می‌دارند؟",
    },
    functionalPhrases: [
      {
        phraseEn: "How's your day going?",
        meaningFa: "روزت چطور می‌گذره؟",
        toneFa: "دوستانه و روزمره، مناسب محل کار و فروشگاه",
        impliedMeaningFa: "شروع مکالمهٔ کوتاه برای ایجاد فضای صمیمی؛ پاسخ یک‌جمله‌ای کافی است.",
        exampleEn: "Hi there! How's your day going so far?",
      },
      {
        phraseEn: "Nice weather today, isn't it?",
        meaningFa: "امروز هوا خیلی خوبه، نه؟",
        toneFa: "سبک و عمومی، مناسب حتی با غریبه‌ها",
        impliedMeaningFa: "نشانهٔ خوش‌رویی است و راه را برای دو جمله گفت‌وگوی کوتاه باز می‌کند.",
        exampleEn: "Nice weather today! Finally feels like spring.",
      },
      {
        phraseEn: "Pretty busy today.",
        meaningFa: "امروز حسابی سرم شلوغه / روز پرکاریه.",
        toneFa: "طبیعی و رایج در محیط کار",
        impliedMeaningFa: "پاسخ کوتاه و استاندارد که بدون گلایه‌کردن زیاد نشان می‌دهد فعال و مشغول هستید.",
        exampleEn: "Pretty busy today, lots of meetings.",
      },
      {
        phraseEn: "How about you?",
        meaningFa: "شما چطور؟ / برای تو چطوره؟",
        toneFa: "صمیمی و تعاملی",
        impliedMeaningFa: "توپ مکالمه را مؤدبانه به سمت طرف مقابل می‌اندازد تا گفت‌وگو یک‌طرفه نماند.",
        exampleEn: "I'm just grabbing a coffee. How about you?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "صحبت کوتاه (Small Talk) در آمریکا نشانهٔ ادب، خوش‌رویی و کاهش تنش در فضاهای مشترک است. گرم بودن در یک گفت‌وگوی کوتاه به‌معنای شکل‌گیری دوستی نزدیک یا تعهد اجتماعی نیست.",
      expectationsFa:
        "در آسانسور، صف صندوق یا پیش از شروع جلسه، سکوت کامل و اخم ممکن است سرد به نظر برسد. دو تا چهار جمله دربارهٔ موضوعات خنثی (هوا، قهوه، آخر هفته، شلوغی صف) کافی است و پس از آن هر کس به کار خود می‌رسد.",
      nonverbalFa:
        "حالت چهرهٔ باز، تکان سر هنگام گوش دادن و حفظ فاصلهٔ راحت در صف یا آسانسور. نگاه خیره طولانی در آسانسور رایج نیست؛ اغلب کوتاه به طرف مقابل نگاه می‌کنند و بعد رو به در می‌ایستند.",
      persianContrastFa:
        "بسیاری از فارسی‌زبانان ممکن است صمیمیت سریع آمریکایی‌ها در اسمال‌تاک را نشانهٔ صمیمیت عمیق بدانند و بعد از سردی بعدی تعجب کنند، یا برعکس آن را «تظاهر» تلقی کنند؛ در حالی که این صرفاً یک مهارت ادب اجتماعی برای راحت کردن فضاست.",
      exceptionsFa:
        "در شهرهای بسیار پرشتاب مثل نیویورک، مردم در مترو یا پیاده‌رو کمتر با غریبه‌ها اسمال‌تاک می‌کنند و ممکن است فقط در فروشگاه یا محیط کار این کار را انجام دهند. همچنین از موضوعات حساس مثل سیاست، درآمد، سن یا ظاهر بدن در اسمال‌تاک دوری کنید.",
      quiz: [
        {
          id: "a1-02-q1",
          promptEn: "A friendly cashier says, 'How's your day going?' while scanning your groceries.",
          promptFa: "صندوقدار خوش‌رو هنگام اسکن خریدها می‌پرسد: «How's your day going?» بهترین واکنش چیست؟",
          options: [
            {
              textEn: "Pretty good, thanks! How about you? Busy day?",
              isBest: true,
              feedbackFa: "عالی! گرم، کوتاه و دقیقاً هماهنگ با آداب گفت‌وگوی کوتاه در صف فروشگاه است.",
            },
            {
              textEn: "Why are you asking? Do we know each other?",
              isBest: false,
              feedbackFa: "این پاسخ تدافعی و بی‌ادبانه به نظر می‌رسد؛ سؤال صندوقدار صرفاً ادب روزمره است.",
            },
            {
              textEn: "Stay completely silent and avoid eye contact.",
              isBest: false,
              feedbackFa: "سکوت کامل در برابر سلام صندوقدار در فرهنگ آمریکایی سرد و ناخوشایند تلقی می‌شود.",
            },
          ],
        },
        {
          id: "a1-02-q2",
          promptEn: "Which topic is safest for a one-minute small talk with a coworker in the elevator?",
          promptFa: "کدام موضوع برای یک دقیقه اسمال‌تاک با همکار در آسانسور امن‌تر و طبیعی‌تر است؟",
          options: [
            {
              textEn: "The sunny weather and plans for the weekend.",
              isBest: true,
              feedbackFa: "درست است! هوا و برنامه‌های عمومی آخر هفته بهترین موضوعات سبک و بی‌خطر هستند.",
            },
            {
              textEn: "Asking how much rent they pay for their apartment.",
              isBest: false,
              feedbackFa: "سؤال دربارهٔ اجاره، حقوق یا مسائل مالی در آمریکا کاملاً خصوصی محسوب می‌شود.",
            },
            {
              textEn: "Commenting that they look tired and gained weight.",
              isBest: false,
              feedbackFa: "نظر دادن دربارهٔ خستگی یا وزن افراد در فرهنگ آمریکایی بسیار نامناسب است.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "در عبارت‌های اسمال‌تاک، تکیه روی کلمهٔ کلیدی (day، weather، busy) قرار می‌گیرد و عبارت «How about you?» سریع و پیوسته ادا می‌شود.",
      reductions: [
        {
          writtenEn: "How is your day going?",
          spokenLikeEn: "How'z yer day goin'?",
          tipFa: "«your» کوتاه شده و شبیه «yer» شنیده می‌شود و «g» آخر «going» در گفتار روزمره حذف می‌شود.",
        },
        {
          writtenEn: "How about you?",
          spokenLikeEn: "How 'bout you? / How 'boucha?",
          tipFa: "صدای «a» در ابتدای «about» تقریباً حذف می‌شود و دو کلمهٔ آخر به هم می‌چسبند.",
        },
        {
          writtenEn: "Pretty busy",
          spokenLikeEn: "Priddy busy",
          tipFa: "در لهجهٔ آمریکایی «tt» بین دو مصوت به صدای نرم شبیه «د» (flap T) تبدیل می‌شود.",
        },
      ],
      drillSentences: [
        "Hey, how's your day going?",
        "Pretty busy today! How about you?",
        "Nice weather today—any plans for the weekend?",
      ],
    },
    roleplay: {
      instructionFa:
        "اسمال‌تاک را در سه فضای پرتکرار تمرین کنید: آسانسور محل کار، صف فروشگاه و کنار دستگاه قهوه.",
      roles: [
        {
          id: "a1-02-r1",
          labelFa: "همکار در آسانسور",
          toneFa: "دوستانه و کوتاه",
          scenarioPromptFa: "صبح دوشنبه در آسانسور شرکت یکی از همکاران را می‌بینید.",
          turns: [
            {
              partnerEn: "Morning! How's your day going so far?",
              hintFa: "با «Pretty busy» یا «Pretty good» جواب بدهید و سؤال را برگردانید.",
              sampleReplyEn: "Morning! Pretty busy today, but good. How about you?",
            },
            {
              partnerEn: "Same, Monday mornings are always full. Nice weather today, though!",
              hintFa: "با او هم‌نظر شوید و یک جمله کوتاه دربارهٔ هوا اضافه کنید.",
              sampleReplyEn: "Yeah, it's really nice out today! So sunny.",
            },
            {
              partnerEn: "Well, I'm getting off here. Have a good one!",
              hintFa: "کوتاه و با انرژی خوب خداحافظی کنید.",
              sampleReplyEn: "Thanks, you too! See you later.",
            },
          ],
        },
        {
          id: "a1-02-r2",
          labelFa: "غریبه در صف فروشگاه",
          toneFa: "خوش‌رو و سبک",
          scenarioPromptFa: "در صف صندوق سوپرمارکت ایستاده‌اید و نفر کناری سر صحبت را باز می‌کند.",
          turns: [
            {
              partnerEn: "Whoa, it's pretty busy today, huh?",
              hintFa: "تأیید کنید که فروشگاه شلوغ است.",
              sampleReplyEn: "Yeah, really busy today! I think everyone came at the same time.",
            },
            {
              partnerEn: "Right? At least it's nice weather outside.",
              hintFa: "تأیید کنید و جملهٔ کوتاهی دربارهٔ آخر هفته یا هوا بگویید.",
              sampleReplyEn: "Totally! Great weather for a walk later.",
            },
            {
              partnerEn: "For sure. Have a nice weekend!",
              hintFa: "تشکر کنید و آرزوی آخر هفتهٔ خوب را برگردانید.",
              sampleReplyEn: "Thank you, you too!",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک گفت‌وگوی یک‌دقیقه‌ای (دو نقش) دربارهٔ آب‌وهوا، شلوغی کار و برنامهٔ آخر هفته بسازید و با صدای بلند تمرین کنید تا بدون مکث طولانی پیش برود.",
      targetMinutes: 5,
      checklistFa: [
        "مکالمه را با «How's your day going?» یا «Nice weather today» شروع کردم.",
        "از «Pretty busy today» و «How about you?» برای تعادل گفت‌وگو استفاده کردم.",
        "هیچ سؤال خصوصی یا سنگینی وارد اسمال‌تاک نکردم.",
        "مکالمه را در حدود یک دقیقه و با پایان کوتاه و مثبت تمام کردم.",
      ],
    },
    notebookTemplate: {
      situation: "اسمال‌تاک در آسانسور، صف فروشگاه یا محل کار",
      relationship: "همکار، صندوقدار یا غریبهٔ خوش‌رو",
      goal: "ایجاد فضای صمیمی و رفع سکوت معذب‌کننده در کمتر از یک دقیقه",
      naturalPhrase: "How's your day going? / Pretty busy today. How about you? / Nice weather today!",
      tone: "سبک، خوش‌بینانه، کوتاه و بی‌ادعا",
      nonverbal: "لبخند کوتاه، تکان سر، حفظ فاصلهٔ مناسب در صف",
      impliedMeaning: "خوش‌برخوردی در اسمال‌تاک به معنی دوستی نزدیک نیست؛ فقط ادب روزمره است.",
      culturalDifference: "در فرهنگ آمریکایی سکوت کامل در مواجههٔ چهره‌به‌چهره گاهی سرد تلقی می‌شود و اسمال‌تاک پل ارتباطی امنی است.",
      exceptionsAndDiversity: "در شهرهای بسیار شلوغ مثل نیویورک، در حمل‌ونقل عمومی اسمال‌تاک کمتر است؛ همیشه به زبان بدن طرف مقابل دقت کنید.",
    },
  },
  {
    id: "a1-03",
    level: "A1",
    lessonNumber: 3,
    globalNumber: 3,
    subGroupFa: "نیازهای روزمره در شهر",
    titleFa: "سفارش غذا و نوشیدنی",
    titleEn: "Ordering Food and Drinks",
    culturalThemes: ["consumer-culture", "food-family", "politeness"],
    situation: {
      settingFa: "کافهٔ محلی، پیشخوان فست‌فود یا رستوران نشسته",
      relationshipFa: "مشتری و باریستا یا پیشخدمت (Server)",
      goalFa: "سفارش مؤدبانه و روشن نوشیدنی و غذا، پاسخ به سؤال‌های معمول (سایز، اینجا یا بیرون‌بر) و پرسیدن دربارهٔ منو و صورتحساب",
      summaryFa:
        "نگار وارد یک کافهٔ شلوغ می‌شود و می‌خواهد یک لاتهٔ گرم و یک ساندویچ صبحانه سفارش دهد. باریستا دربارهٔ اندازه و صرف در محل یا بیرون‌بر می‌پرسد.",
      dialogue: [
        {
          speaker: "Barista",
          roleFa: "باریستا",
          textEn: "Hi! What can I get for you today?",
          translationFa: "سلام! امروز چی براتون بیارم؟",
          toneNoteFa: "شروع استاندارد و صمیمی در کافه‌ها و فست‌فودهای آمریکا.",
        },
        {
          speaker: "Negar",
          roleFa: "مشتری",
          textEn: "Hi! Can I get a medium latte and a turkey sandwich, please?",
          translationFa: "سلام! می‌شه لطفاً یک لاتهٔ متوسط و یک ساندویچ بوقلمون بدید؟",
          toneNoteFa: "«Can I get... please?» طبیعی‌ترین و مؤدبانه‌ترین فرم سفارش در کافه است.",
        },
        {
          speaker: "Barista",
          roleFa: "باریستا",
          textEn: "Sure thing! Is that for here or to go?",
          translationFa: "حتماً! همین‌جا میل می‌کنید یا بیرون‌بر باشه؟",
          toneNoteFa: "«For here or to go?» تقریباً در هر کافه و فست‌فود شنیده می‌شود.",
        },
        {
          speaker: "Negar",
          roleFa: "مشتری",
          textEn: "To go, please. And I'd like oat milk in the latte, if you have it.",
          translationFa: "بیرون‌بر لطفاً. و اگر دارید توی لاته شیر جو دوسر می‌خوام.",
          toneNoteFa: "«I'd like...» کمی مؤدبانه‌تر است و برای سفارش‌های سفارشی عالی عمل می‌کند.",
        },
        {
          speaker: "Barista",
          roleFa: "باریستا",
          textEn: "No problem. That'll be $11.50. You can tap your card right here.",
          translationFa: "مشکلی نیست. جمعاً ۱۱ دلار و ۵۰ سنت می‌شه. می‌تونید کارتتون رو همین‌جا بزنید.",
          toneNoteFa: "در کافه و فست‌فود پرداخت معمولاً همان لحظه سر پیشخوان انجام می‌شود.",
        },
      ],
      observationQuestionFa:
        "چرا نگار به‌جای گفتن «Give me a coffee» از «Can I get...» و «I'd like...» همراه با «please» استفاده کرد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Can I get a coffee, please?",
        meaningFa: "می‌شه لطفاً یک قهوه بدید؟",
        toneFa: "طبیعی، روزمره و مؤدبانه (عالی برای کافه و فست‌فود)",
        impliedMeaningFa: "درخواست مؤدبانه و رایج آمریکایی؛ هرگز از «Give me» که لحن دستوری دارد استفاده نکنید.",
        exampleEn: "Hi, can I get a small iced coffee, please?",
      },
      {
        phraseEn: "I'd like...",
        meaningFa: "مایلم / ... می‌خوام.",
        toneFa: "مؤدبانه و مناسب هم کافه و هم رستوران نشسته",
        impliedMeaningFa: "نرم‌ترین و شیک‌ترین شکل بیان انتخاب خود از روی منو است.",
        exampleEn: "I'd like the grilled chicken salad and a glass of water.",
      },
      {
        phraseEn: "For here or to go?",
        meaningFa: "همین‌جا میل می‌کنید یا بیرون‌بر؟",
        toneFa: "سؤال استاندارد کارکنان کافه و فست‌فود",
        impliedMeaningFa: "پاسخ کوتاه «For here, please» یا «To go, please» کافی است.",
        exampleEn: "Is your order for here or to go?",
      },
      {
        phraseEn: "Could I have the menu / check, please?",
        meaningFa: "می‌شه لطفاً منو / صورتحساب رو بیارید؟",
        toneFa: "بسیار مؤدبانه، مخصوص رستوران نشسته",
        impliedMeaningFa: "در رستوران نشسته پس از صرف غذا، معمولاً خودتان یا با اشارهٔ مؤدبانه صورتحساب (check) را می‌خواهید.",
        exampleEn: "Excuse me, could I have the menu, please?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "نحوهٔ سفارش در آمریکا به نوع مکان بستگی دارد: در کافه و فست‌فود پای پیشخوان سفارش می‌دهید و همان‌جا پول را می‌پردازید؛ در رستوران نشسته (Sit-down restaurant) منتظر می‌مانید میزبان (Host) شما را سر میز بنشاند و پیشخدمت (Server) سفارشتان را بگیرد.",
      expectationsFa:
        "استفاده از «please» و «thank you» با کارکنان خدمات بسیار مهم است. همچنین به یاد داشته باشید قیمت روی منو معمولاً بدون مالیات فروش (tax) است و در رستوران نشسته، انعام (tip) حدود ۱۵ تا ۲۰ درصد بخش اصلی درآمد پیشخدمت محسوب می‌شود.",
      nonverbalFa:
        "در کافه هنگام سفارش به باریستا نگاه کنید و وقتی سفارش آماده شد اسمتان را صدا می‌زنند. در رستوران نشسته برای صدا زدن پیشخدمت بشکن نزنید و داد نزنید؛ تماس چشمی و بالا آوردن آرام دست کافی است.",
      persianContrastFa:
        "در ایران ممکن است مستقیماً بنشینید یا سر میز با صدای بلند پیشخدمت را صدا بزنید و مالیات و انعام اجباری در کار نباشد؛ در آمریکا رعایت صف پیشخوان، گفتن «please» و آگاهی از تفاوت tax و tip در صورتحساب بسیار مهم است.",
      exceptionsFa:
        "در بسیاری از کافه‌ها صفحهٔ پرداخت گزینه‌های انعام (۱۵٪، ۱۸٪، ۲۰٪ یا No Tip) را نشان می‌دهد؛ برای سفارش‌های سادهٔ بیرون‌بر در پیشخوان، انعام اختیاری است و فشار اجتماعی آن مانند رستوران نشسته نیست.",
      quiz: [
        {
          id: "a1-03-q1",
          promptEn: "You are ordering a sandwich at a busy cafe counter. Which sentence sounds polite and natural?",
          promptFa: "پای پیشخوان یک کافهٔ شلوغ می‌خواهید ساندویچ سفارش دهید. کدام جمله طبیعی و مؤدبانه است؟",
          options: [
            {
              textEn: "Hi! Can I get a veggie sandwich to go, please?",
              isBest: true,
              feedbackFa: "عالی! دقیقاً همان جمله‌ای است که در کافه‌های آمریکا روزمره و مؤدبانه به کار می‌رود.",
            },
            {
              textEn: "Give me one veggie sandwich quickly.",
              isBest: false,
              feedbackFa: "«Give me» و «quickly» لحن دستوری و تند دارد و در فرهنگ خدمات آمریکا بی‌ادبانه است.",
            },
            {
              textEn: "I want that you bring me a sandwich now.",
              isBest: false,
              feedbackFa: "هم از نظر ساختاری غیرطبیعی است و هم لحن آن خشک و غیرمؤدبانه به نظر می‌رسد.",
            },
          ],
        },
        {
          id: "a1-03-q2",
          promptEn: "You walk into a sit-down restaurant and see a sign: 'Please Wait to Be Seated.' What should you do?",
          promptFa: "وارد یک رستوران نشسته می‌شوید و تابلوی «Please Wait to Be Seated» را می‌بینید. چه کار باید بکنید؟",
          options: [
            {
              textEn: "Wait at the entrance until the host greets you and shows you to a table.",
              isBest: true,
              feedbackFa: "درست است! در رستوران‌های نشستهٔ آمریکا میزبان شما را راهنمایی می‌کند تا تقسیم کار پیشخدمت‌ها به‌هم نریزد.",
            },
            {
              textEn: "Walk past the sign and sit at any empty table you like.",
              isBest: false,
              feedbackFa: "نشستن خودسرانه در این رستوران‌ها خلاف عرف است و ممکن است مدت‌ها کسی سراغتان نیاید.",
            },
            {
              textEn: "Go straight to the kitchen door and order your food.",
              isBest: false,
              feedbackFa: "در رستوران نشسته سفارش همیشه سر میز توسط پیشخدمت ثبت می‌شود.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "در سفارش غذا، عبارت‌های «Can I get» و «I'd like» به‌صورت روان و یک‌تکه ادا می‌شوند و روی نام غذا و سایز تکیه گذاشته می‌شود.",
      reductions: [
        {
          writtenEn: "Can I get a...",
          spokenLikeEn: "K'n I gedda...",
          tipFa: "«Can» کوتاه می‌شود و «get a» با flap T به «gedda» تبدیل می‌شود.",
        },
        {
          writtenEn: "For here or to go?",
          spokenLikeEn: "Fer here er ta go?",
          tipFa: "حروف اضافه و ربط (for, or, to) بسیار کوتاه و بدون تکیه خوانده می‌شوند.",
        },
        {
          writtenEn: "Could I have...",
          spokenLikeEn: "Coulda have / K'd I have...",
          tipFa: "«Could I» به هم وصل می‌شود و نرم ادا می‌گردد.",
        },
      ],
      drillSentences: [
        "Hi, can I get a medium coffee, please?",
        "I'd like the soup and a salad, for here.",
        "Excuse me, could I have the menu and some water?",
      ],
    },
    roleplay: {
      instructionFa:
        "تفاوت لحن و مراحل سفارش را در سه مکان واقعی (کافه، فست‌فود و رستوران نشسته) تمرین کنید.",
      roles: [
        {
          id: "a1-03-r1",
          labelFa: "کافهٔ محلی (Coffee Shop)",
          toneFa: "صمیمی و سریع",
          scenarioPromptFa: "صبح است و می‌خواهید یک قهوهٔ بیرون‌بر سفارش دهید.",
          turns: [
            {
              partnerEn: "Hi! What can I get started for you?",
              hintFa: "با «Can I get...» نوشیدنی و سایز آن را سفارش دهید.",
              sampleReplyEn: "Hi! Can I get a large iced latte, please?",
            },
            {
              partnerEn: "Sure! For here or to go? Any food with that?",
              hintFa: "بگویید بیرون‌بر می‌خواهید و یک خوراکی هم اضافه کنید یا مؤدبانه رد کنید.",
              sampleReplyEn: "To go, please. And I'd like a blueberry muffin, too.",
            },
            {
              partnerEn: "Great, can I get a name for the order?",
              hintFa: "اسم کوچک خود را واضح بگویید و تشکر کنید.",
              sampleReplyEn: "It's Arman. Thank you!",
            },
          ],
        },
        {
          id: "a1-03-r2",
          labelFa: "رستوران نشسته (Sit-down Restaurant)",
          toneFa: "مؤدبانه و آرام",
          scenarioPromptFa: "میزبان شما را سر میز نشانده و پیشخدمت برای گرفتن سفارش می‌آید.",
          turns: [
            {
              partnerEn: "Hi, welcome in! Can I start you off with something to drink?",
              hintFa: "یک نوشیدنی بخواهید و در صورت نیاز منو را درخواست کنید.",
              sampleReplyEn: "Hi! Could I have a glass of water, please? And could I have the menu too?",
            },
            {
              partnerEn: "Of course, here you go. Are you ready to order, or do you need a minute?",
              hintFa: "با «I'd like...» غذای اصلی خود را سفارش دهید.",
              sampleReplyEn: "I'm ready! I'd like the pasta with tomato sauce, please.",
            },
            {
              partnerEn: "Sounds great. Anything else I can bring you?",
              hintFa: "مؤدبانه بگویید همین کافی است و تشکر کنید.",
              sampleReplyEn: "That's all for now, thank you!",
            },
          ],
        },
        {
          id: "a1-03-r3",
          labelFa: "فست‌فود (Fast-Food Counter)",
          toneFa: "کوتاه و شفاف",
          scenarioPromptFa: "در صف فست‌فود نوبت شما شده است و می‌خواهید یک منوی کمبو بگیرید.",
          turns: [
            {
              partnerEn: "Next in line! How can I help you?",
              hintFa: "شماره یا نام غذا را با «Can I get...» بگویید.",
              sampleReplyEn: "Hi! Can I get a chicken burger meal, please?",
            },
            {
              partnerEn: "What drink would you like with that? And for here or to go?",
              hintFa: "نوشیدنی و «for here» یا «to go» را مشخص کنید.",
              sampleReplyEn: "I'd like lemonade, and it's for here, please.",
            },
            {
              partnerEn: "That'll be $12.40. Here's your receipt!",
              hintFa: "تشکر کنید و اگر سوالی دربارهٔ تحویل سفارش دارید بپرسید.",
              sampleReplyEn: "Thank you so much!",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "سه سفارش متفاوت (۱. کافه، ۲. فست‌فود، ۳. رستوران نشسته) را طراحی و با صدای بلند اجرا کنید؛ در هر کدام سایز یا نوع غذا، بیرون‌بر/در محل و درخواست منو یا صورتحساب را بگنجانید.",
      targetMinutes: 7,
      checklistFa: [
        "به‌جای «Give me» از «Can I get...» و «I'd like...» به همراه «please» استفاده کردم.",
        "به سؤال «For here or to go?» پاسخ کوتاه و دقیق دادم.",
        "در سناریوی رستوران نشسته، درخواست منو و صورتحساب (check) را مؤدبانه بیان کردم.",
        "تفاوت پرداخت در پیشخوان با پرداخت و انعام در رستوران نشسته را رعایت کردم.",
      ],
    },
    notebookTemplate: {
      situation: "سفارش غذا و نوشیدنی در کافه، فست‌فود و رستوران نشسته",
      relationship: "مشتری و باریستا / صندوقدار / پیشخدمت",
      goal: "سفارش دقیق و مؤدبانه با رعایت آداب هر نوع مکان",
      naturalPhrase: "Can I get a...? / I'd like..., please. / For here or to go? / Could I have the menu?",
      tone: "مؤدبانه و روشن؛ سریع در کافه و آرام‌تر در رستوران نشسته",
      nonverbal: "لبخند، تماس چشمی با کارمند، بالا آوردن آرام دست در رستوران (بدون بشکن زدن)",
      impliedMeaning: "درخواست مؤدبانه نشانهٔ احترام به کارکنان خدمات است و کیفیت سرویس را بهتر می‌کند.",
      culturalDifference: "مالیات روی قیمت منو اضافه می‌شود و در رستوران نشسته انعام ۱۵–۲۰٪ بخش اصلی درآمد پیشخدمت است.",
      exceptionsAndDiversity: "در کافه‌ها و فودتراک‌ها انعام پای پیشخوان اختیاری است و برخی رستوران‌ها برای گروه‌های بزرگ انعام را خودکار اضافه می‌کنند.",
    },
  },
  {
    id: "a1-04",
    level: "A1",
    lessonNumber: 4,
    globalNumber: 4,
    subGroupFa: "نیازهای روزمره در شهر",
    titleFa: "خرید در فروشگاه",
    titleEn: "Shopping",
    culturalThemes: ["consumer-culture", "politeness", "etiquette"],
    situation: {
      settingFa: "فروشگاه لباس، سوپرمارکت یا داروخانه و فروشگاه لوازم ضروری",
      relationshipFa: "مشتری و فروشنده یا کارمند فروشگاه",
      goalFa: "پرسیدن قیمت، سایز، محل کالا، روش پرداخت و استفاده از آزادی «فقط نگاه کردن» بدون معذب شدن",
      summaryFa:
        "پریسا در یک فروشگاه لباس دنبال ژاکت است. ابتدا وقتی فروشنده پیشنهاد کمک می‌دهد با آرامش می‌گوید فقط نگاه می‌کند و بعد دربارهٔ سایز بزرگ‌تر، قیمت و پرداخت با کارت می‌پرسد.",
      dialogue: [
        {
          speaker: "Sales Associate",
          roleFa: "فروشنده",
          textEn: "Hi there! Let me know if you need help finding anything.",
          translationFa: "سلام! اگر برای پیدا کردن چیزی کمک خواستید حتماً بهم بگید.",
          toneNoteFa: "خوش‌آمدگویی بسیار رایج در فروشگاه‌های آمریکا؛ هدف آن فشار برای خرید نیست.",
        },
        {
          speaker: "Parisa",
          roleFa: "مشتری",
          textEn: "Thanks, I'm just looking right now.",
          translationFa: "ممنون، فعلاً فقط دارم نگاه می‌کنم.",
          toneNoteFa: "عبارت طلایی و کاملاً مؤدبانه برای داشتن فضای شخصی هنگام خرید.",
        },
        {
          speaker: "Parisa",
          roleFa: "مشتری",
          textEn: "Excuse me—do you have this jacket in a larger size? And how much is this?",
          translationFa: "ببخشید، این ژاکت رو سایز بزرگ‌ترش رو دارید؟ و قیمتش چنده؟",
          toneNoteFa: "شروع با «Excuse me» بهترین راه جلب توجه فروشنده است.",
        },
        {
          speaker: "Sales Associate",
          roleFa: "فروشنده",
          textEn: "Let me check—yes, we have a large right here. It's $45 plus tax.",
          translationFa: "بذارید چک کنم—بله، سایز لارج همین‌جاست. ۴۵ دلار به‌علاوهٔ مالیاته.",
          toneNoteFa: "اشاره به «plus tax» در قیمت‌گذاری آمریکا کاملاً عادی است.",
        },
        {
          speaker: "Parisa",
          roleFa: "مشتری",
          textEn: "Great, I'll take it! Can I pay by card? Also, can I return it if it doesn't fit?",
          translationFa: "عالیه، برش می‌دارم! می‌تونم با کارت پرداخت کنم؟ و اگر اندازه نبود می‌شه مرجوعش کرد؟",
          toneNoteFa: "پرسیدن دربارهٔ رسید و شرایط مرجوعی پیش از پرداخت کاملاً مرسوم است.",
        },
      ],
      observationQuestionFa:
        "چرا گفتن «I'm just looking» در فروشگاه‌های آمریکا کاملاً مؤدبانه و رایج است و فروشنده از شنیدن آن ناراحت نمی‌شود؟",
    },
    functionalPhrases: [
      {
        phraseEn: "How much is this?",
        meaningFa: "قیمت این چنده؟",
        toneFa: "ساده، مستقیم و روزمره",
        impliedMeaningFa: "قیمت‌ها در فروشگاه‌های آمریکا ثابت هستند و چانه زدن در فروشگاه‌های عادی مرسوم نیست.",
        exampleEn: "Excuse me, how much is this backpack?",
      },
      {
        phraseEn: "Do you have a larger size?",
        meaningFa: "سایز بزرگ‌ترش رو دارید؟",
        toneFa: "مؤدبانه و واضح",
        impliedMeaningFa: "می‌توانید جای «larger» از «smaller» یا رنگ دیگر مثل «in black» استفاده کنید.",
        exampleEn: "I like these shoes. Do you have a larger size?",
      },
      {
        phraseEn: "Where can I find...?",
        meaningFa: "... رو کجا می‌تونم پیدا کنم؟",
        toneFa: "کاربردی و مؤدبانه برای سوپرمارکت و فروشگاه‌های بزرگ",
        impliedMeaningFa: "کارکنان معمولاً شمارهٔ راهرو (aisle) را می‌گویند یا شما را همراهی می‌کنند.",
        exampleEn: "Excuse me, where can I find olive oil?",
      },
      {
        phraseEn: "Can I pay by card?",
        meaningFa: "می‌تونم با کارت پرداخت کنم؟",
        toneFa: "رایج و روشن پای صندوق",
        impliedMeaningFa: "کارت بانکی و پرداخت لمسی (Apple Pay/tap) تقریباً همه‌جا پذیرفته می‌شود؛ برخی جاها اصلاً پول نقد نمی‌گیرند.",
        exampleEn: "Can I pay by card, or is it cash only?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در فرهنگ خرید آمریکایی، مشتری آزادی کامل دارد بدون خرید کردن فقط نگاه کند («I'm just looking»). همچنین سیستم رسید (receipt) و مرجوعی (return policy) بسیار شفاف و پرکاربرد است.",
      expectationsFa:
        "فروشنده‌ها معمولاً هنگام ورود به شما سلام می‌کنند تا بدانید در دسترس هستند. اگر کمکی نمی‌خواهید، با لبخند بگویید «Thanks, I'm just looking». هنگام پرداخت، می‌توانید بپرسید آیا رسید چاپی می‌خواهید یا ایمیلی، و مهلت مرجوعی معمولاً ۱۴ تا ۳۰ روز است.",
      nonverbalFa:
        "لبخند کوتاه در پاسخ به سلام فروشنده. اگر نیازی به کمک دارید، با تماس چشمی نزدیک شوید و بگویید «Excuse me»؛ معمولاً فروشنده تا وقتی نخواهید دنبالتان راه نمی‌افتد.",
      persianContrastFa:
        "برخلاف بسیاری از مغازه‌های ایران که چانه‌زنی ممکن است رایج باشد یا خروج بدون خرید کمی معذب‌کننده به نظر برسد، در آمریکا قیمت‌ها مقطوع است، چانه‌زدن در فروشگاه‌های زنجیره‌ای غیرعادی است، اما مرجوع کردن کالای استفاده‌نشده با رسید کاملاً عادی است.",
      exceptionsFa:
        "در بازارهای محلی دست‌دوم (flea markets) یا خرید ماشین و فروش‌های خانگی (garage sales) چانه‌زنی مؤدبانه ممکن است پذیرفته شود، اما در سوپرمارکت‌ها و فروشگاه‌های لباس نه. کالاهای «Final Sale» قابل مرجوع کردن نیستند.",
      quiz: [
        {
          id: "a1-04-q1",
          promptEn: "A store worker greets you: 'Hi, finding everything okay?' You don't need help yet.",
          promptFa: "کارمند فروشگاه می‌پرسد: «Hi, finding everything okay?» فعلاً کمکی نمی‌خواهید. بهترین پاسخ چیست؟",
          options: [
            {
              textEn: "Yes, thanks! I'm just looking for now.",
              isBest: true,
              feedbackFa: "کاملاً طبیعی و مؤدبانه! فروشنده با احترام به شما فضا می‌دهد.",
            },
            {
              textEn: "Leave me alone, I don't want to buy anything.",
              isBest: false,
              feedbackFa: "بیش از حد تند و غیرمؤدبانه است؛ کارمند فقط وظیفهٔ خوش‌آمدگویی خود را انجام می‌دهد.",
            },
            {
              textEn: "Can you give me a 30% discount on this shirt?",
              isBest: false,
              feedbackFa: "چانه‌زنی در فروشگاه‌های معمولی آمریکا مرسوم نیست و فروشنده اختیاری برای تخفیف شخصی ندارد.",
            },
          ],
        },
        {
          id: "a1-04-q2",
          promptEn: "You want to find toothpaste in a large grocery store. What is the best way to ask an employee?",
          promptFa: "در یک سوپرمارکت بزرگ دنبال خمیردندان هستید. بهترین شکل پرسیدن از کارمند چیست؟",
          options: [
            {
              textEn: "Excuse me, where can I find toothpaste?",
              isBest: true,
              feedbackFa: "عالی! کوتاه، مؤدبانه و مستقیم به هدف می‌زند.",
            },
            {
              textEn: "Hey you! Toothpaste where?",
              isBest: false,
              feedbackFa: "«Hey you» بی‌ادبانه است و جمله لحن دستوری دارد.",
            },
            {
              textEn: "Sorry to bother your precious time, I am looking for something small.",
              isBest: false,
              feedbackFa: "بیش از حد طولانی و تعارفی است و نام کالا را هم نمی‌گوید.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "در سؤالات خرید، کلمهٔ پرسشی و نام کالا یا سایز تکیه می‌گیرند و «Excuse me» با لحن نرم و کمی کشیده ادا می‌شود.",
      reductions: [
        {
          writtenEn: "How much is this?",
          spokenLikeEn: "How much-iz this?",
          tipFa: "«much» و «is» به هم وصل می‌شوند و روان خوانده می‌شوند.",
        },
        {
          writtenEn: "Do you have...",
          spokenLikeEn: "D'ya have... / Do ya have...",
          tipFa: "در گفتار روزمره «Do you» بسیار سریع و کوتاه مثل «D'ya» شنیده می‌شود.",
        },
        {
          writtenEn: "Where can I find...",
          spokenLikeEn: "Where k'n I find...",
          tipFa: "«can» کوتاه می‌شود و تکیه روی «Where» و «find» می‌افتد.",
        },
      ],
      drillSentences: [
        "Thanks, I'm just looking right now.",
        "Excuse me, where can I find the bread?",
        "How much is this, and can I pay by card?",
      ],
    },
    roleplay: {
      instructionFa:
        "خرید را در دو محیط متفاوت تمرین کنید: فروشگاه لباس (سایز و مرجوعی) و سوپرمارکت (پیدا کردن کالا و پرداخت).",
      roles: [
        {
          id: "a1-04-r1",
          labelFa: "فروشگاه لباس",
          toneFa: "مؤدبانه و راحت",
          scenarioPromptFa: "دنبال یک سویشرت هستید و می‌خواهید سایز، قیمت و شرایط مرجوعی را چک کنید.",
          turns: [
            {
              partnerEn: "Hi! Welcome in. Looking for anything specific today?",
              hintFa: "ابتدا بگویید فقط نگاه می‌کنید یا دنبال یک سویشرت هستید.",
              sampleReplyEn: "Hi! Thanks, I'm just looking for a warm sweater.",
            },
            {
              partnerEn: "Great, sweaters are right over here. Let me know if you need a size.",
              hintFa: "سایز بزرگ‌تر و قیمت آن را بپرسید.",
              sampleReplyEn: "Actually, do you have this blue one in a larger size? And how much is this?",
            },
            {
              partnerEn: "Yes, here's an XL, and it's $35. You have 30 days to return it with the receipt.",
              hintFa: "ابراز رضایت کنید و دربارهٔ پرداخت با کارت بپرسید.",
              sampleReplyEn: "Perfect, I'll take it! Can I pay by card?",
            },
          ],
        },
        {
          id: "a1-04-r2",
          labelFa: "سوپرمارکت و لوازم ضروری",
          toneFa: "سریع و کاربردی",
          scenarioPromptFa: "در سوپرمارکت دنبال دو قلم جنس هستید و بعد پای صندوق می‌روید.",
          turns: [
            {
              partnerEn: "Hi there, can I help you find something?",
              hintFa: "با «Where can I find...?» جای یک کالای ضروری را بپرسید.",
              sampleReplyEn: "Yes, please! Where can I find bottled water and paper towels?",
            },
            {
              partnerEn: "Water is in aisle 4, and paper towels are in aisle 7.",
              hintFa: "تشکر کنید و اگر سوال دیگری دربارهٔ قیمت دارید بپرسید.",
              sampleReplyEn: "Got it, thank you so much!",
            },
            {
              partnerEn: "(At checkout) That'll be $18.25. Would you like a bag and your receipt?",
              hintFa: "بگویید با کارت می‌پردازید و رسید را می‌خواهید.",
              sampleReplyEn: "Can I pay by card? And yes, I'd like the receipt, please.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "خرید ۵ محصول مختلف (مثلاً تی‌شرت، کفش، شیر، شامپو و شارژر) را شبیه‌سازی کنید: برای هر کدام یک جملهٔ خرید بسازید که شامل پرسیدن مکان، سایز، قیمت، گفتن «I'm just looking» و پرداخت با کارت و درخواست رسید باشد.",
      targetMinutes: 7,
      checklistFa: [
        "عبارت «I'm just looking» را با لحن خوش‌رو تمرین کردم.",
        "برای پیدا کردن کالا از «Where can I find...?» استفاده کردم.",
        "قیمت و سایز را با «How much is this?» و «Do you have a larger size?» پرسیدم.",
        "پای صندوق دربارهٔ پرداخت با کارت و رسید/مرجوعی سؤال کردم.",
      ],
    },
    notebookTemplate: {
      situation: "خرید لباس، مواد غذایی و لوازم ضروری در فروشگاه",
      relationship: "مشتری و فروشنده / صندوقدار",
      goal: "یافتن کالا، پرسیدن سایز و قیمت، و پرداخت راحت با آگاهی از رسید و مرجوعی",
      naturalPhrase: "I'm just looking. / How much is this? / Do you have a larger size? / Where can I find...? / Can I pay by card?",
      tone: "مؤدبانه، مستقیم و بدون فشار",
      nonverbal: "لبخند کوتاه به فروشنده، استفاده از «Excuse me» پیش از پرسش",
      impliedMeaning: "«I'm just looking» به فروشنده پیام می‌دهد نیازی به همراهی نیست و کاملاً محترمانه است.",
      culturalDifference: "چانه‌زنی در فروشگاه‌های عادی مرسوم نیست، مالیات در صندوق اضافه می‌شود، اما مرجوعی با رسید بسیار رایج و آسان است.",
      exceptionsAndDiversity: "در برخی فروشگاه‌ها پرداخت فقط با کارت (cashless) است و کالاهای «Final Sale» قابل بازگشت نیستند.",
    },
  },
  {
    id: "a1-05",
    level: "A1",
    lessonNumber: 5,
    globalNumber: 5,
    subGroupFa: "نیازهای روزمره در شهر",
    titleFa: "پرسیدن آدرس و حمل‌ونقل",
    titleEn: "Directions and Transportation",
    culturalThemes: ["etiquette", "regional-culture", "politeness"],
    situation: {
      settingFa: "ایستگاه اتوبوس، ورودی مترو یا پیاده‌رو در مرکز شهر",
      relationshipFa: "عابر غریبه، رانندهٔ اتوبوس یا کارمند ایستگاه",
      goalFa: "پرسیدن مسیر به ایستگاه یا مقصد و مطمئن شدن از درستی خط اتوبوس یا قطار با ادب و سرعت مناسب",
      summaryFa:
        "کیان می‌خواهد با اتوبوس به کتابخانهٔ مرکزی برود اما مطمئن نیست در ایستگاه درستی ایستاده است. پیش از سوار شدن، مؤدبانه از یک عابر و سپس از رانندهٔ اتوبوس سؤال می‌کند.",
      dialogue: [
        {
          speaker: "Kian",
          roleFa: "مسافر",
          textEn: "Excuse me, where is the nearest subway station?",
          translationFa: "ببخشید، نزدیک‌ترین ایستگاه مترو کجاست؟",
          toneNoteFa: "شروع مؤدبانه با «Excuse me» وقتی می‌خواهید غریبه‌ای را متوقف کنید ضروری است.",
        },
        {
          speaker: "Passerby",
          roleFa: "عابر",
          textEn: "Go straight two blocks and turn left on Main Street. You can't miss it.",
          translationFa: "دو چهارراه مستقیم برید و توی خیابان Main بپیچید چپ. راحت پیداش می‌کنید.",
          toneNoteFa: "در آمریکا مسیرها اغلب با تعداد بلوک (blocks) و نام خیابان گفته می‌شوند.",
        },
        {
          speaker: "Kian",
          roleFa: "مسافر",
          textEn: "Thanks! And how do I get to the Central Library from here? Is this the right bus?",
          translationFa: "ممنون! از اینجا چطور به کتابخانهٔ مرکزی برم؟ این اتوبوس درستیه؟",
          toneNoteFa: "سؤال مستقیم و شفاف تا وقت غریبه گرفته نشود.",
        },
        {
          speaker: "Bus Driver",
          roleFa: "رانندهٔ اتوبوس",
          textEn: "Yep! Hop on and tap your card.",
          translationFa: "آره! بفرما بالا و کارتت رو بزن.",
          toneNoteFa: "پاسخ کوتاه و غیررسمی راننده که در شهرهای آمریکا رایج است.",
        },
        {
          speaker: "Kian",
          roleFa: "مسافر",
          textEn: "Does this stop at Park Avenue, too?",
          translationFa: "این توی Park Avenue هم توقف داره؟",
          toneNoteFa: "پرسش کوتاه و مؤدبانه پیش از حرکت اتوبوس.",
        },
      ],
      observationQuestionFa:
        "چرا کیان قبل از طرح سؤال از غریبه «Excuse me» گفت و سؤالش را کوتاه و مشخص مطرح کرد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "How do I get to...?",
        meaningFa: "چطور به ... برسم؟",
        toneFa: "رایج، واضح و استاندارد",
        impliedMeaningFa: "مسیر پیاده یا وسیلهٔ نقلیهٔ مناسب برای رسیدن به یک مقصد مشخص را می‌پرسد.",
        exampleEn: "Excuse me, how do I get to the train station?",
      },
      {
        phraseEn: "Is this the right bus?",
        meaningFa: "این اتوبوس درستیه؟",
        toneFa: "کاربردی و کوتاه، مناسب دم در اتوبوس یا ایستگاه",
        impliedMeaningFa: "برای اطمینان سریع از جهت یا شماره خط پیش از سوار شدن به کار می‌رود.",
        exampleEn: "Hi, is this the right bus for downtown?",
      },
      {
        phraseEn: "Where is the nearest station?",
        meaningFa: "نزدیک‌ترین ایستگاه کجاست؟",
        toneFa: "مؤدبانه و روشن",
        impliedMeaningFa: "می‌توانید به جای «station» از «bus stop» یا «subway station» استفاده کنید.",
        exampleEn: "Excuse me, where is the nearest subway station?",
      },
      {
        phraseEn: "Does this stop at...?",
        meaningFa: "این (اتوبوس/قطار) در ... توقف داره؟",
        toneFa: "سریع و دقیق، مناسب پرسیدن از راننده یا مسافر دیگر",
        impliedMeaningFa: "مطمئن می‌شوید خط سریع‌السیر (express) ایستگاه مورد نظر شما را رد نمی‌کند.",
        exampleEn: "Excuse me, does this stop at 5th Street?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "هنگام پرسیدن آدرس از غریبه‌ها در آمریکا، ادب در کوتاه و شفاف بودن سؤال است. همچنین رعایت صف در ایستگاه اتوبوس و اجازه دادن به پیاده شدن مسافران قبل از سوار شدن در مترو و قطار یک قاعدهٔ جدی است.",
      expectationsFa:
        "به کسی که هدفون در گوش دارد یا در حال دویدن است ترجیحاً نزدیک نشوید؛ از فردی بپرسید که ایستاده یا سرعتش آرام است. در مترو همیشه کنار در بایستید تا مسافران داخل اول پیاده شوند. با رانندهٔ اتوبوس کوتاه سلام کنید و هنگام پیاده شدن از در عقب معمولاً می‌گویند «Thank you!».",
      nonverbalFa:
        "حفظ فاصلهٔ مناسب هنگام توقف یک غریبه (حدود یک متر)، استفاده از تماس چشمی مؤدبانه و نشان ندادن نقشهٔ گوشی بیش از حد نزدیک به صورت فرد مقابل.",
      persianContrastFa:
        "در ایران ممکن است فردی مسیر طولانی را همراه شما بیاید یا با جزئیات زیاد توضیح دهد؛ در آمریکا راهنمایی معمولاً کوتاه، دقیق و بر پایهٔ blocks و جهت‌ها (north/south/left/right) است و پس از تشکر سریع هر کس به راه خود می‌رود.",
      exceptionsFa:
        "حمل‌ونقل عمومی در آمریکا به‌شدت وابسته به شهر است: شهرهایی مثل نیویورک، شیکاگو، بوستون و واشینگتن دی‌سی مترو و اتوبوس گسترده دارند، اما در بسیاری از شهرهای دیگر (مثل لس‌آنجلس یا شهرهای تگزاس) رانندگی و تاکسی اینترنتی (Uber/Lyft) بسیار رایج‌تر از اتوبوس و قطار است.",
      quiz: [
        {
          id: "a1-05-q1",
          promptEn: "The subway train doors open and people are getting off. What should you do?",
          promptFa: "درهای قطار مترو باز می‌شود و مسافران در حال پیاده شدن هستند. کار درست چیست؟",
          options: [
            {
              textEn: "Step to the side of the doors and wait until everyone gets off before boarding.",
              isBest: true,
              feedbackFa: "کاملاً درست! ایستادن کنار در و اولویت دادن به پیاده شدن مسافران از مهم‌ترین آداب مترو است.",
            },
            {
              textEn: "Push inside right away so you can get a seat.",
              isBest: false,
              feedbackFa: "هل دادن و سد راه پیاده شدن دیگران در فرهنگ حمل‌ونقل آمریکا بسیار ناپسند است.",
            },
            {
              textEn: "Stand right in the middle of the open doorway and ask where the train goes.",
              isBest: false,
              feedbackFa: "ایستادن وسط در باعث بسته شدن مسیر و تأخیر قطار می‌شود.",
            },
          ],
        },
        {
          id: "a1-05-q2",
          promptEn: "You need to ask a stranger on the street for directions to the museum. How should you start?",
          promptFa: "در خیابان می‌خواهید آدرس موزه را از یک غریبه بپرسید. بهترین شروع چیست؟",
          options: [
            {
              textEn: "Excuse me, how do I get to the City Museum?",
              isBest: true,
              feedbackFa: "عالی! مؤدبانه، واضح و با احترام به وقت عابر.",
            },
            {
              textEn: "Tap their shoulder hard and say, 'Museum!'",
              isBest: false,
              feedbackFa: "لمس کردن غریبه‌ها و دستور دادن تک‌کلمه‌ای در آمریکا بسیار ناخوشایند است.",
            },
            {
              textEn: "Follow them quietly for a block before speaking.",
              isBest: false,
              feedbackFa: "دنبال کردن غریبه حس ناامنی ایجاد می‌کند؛ همیشه از فاصلهٔ محترمانه با «Excuse me» شروع کنید.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "در جملات مسیرپرسی، کلمات جهت‌دهنده و نام ایستگاه‌ها با صدای واضح‌تر ادا می‌شوند تا در شلوغی خیابان یا ایستگاه به‌درستی شنیده شوند.",
      reductions: [
        {
          writtenEn: "How do I get to...",
          spokenLikeEn: "How d'I get ta...",
          tipFa: "«do I» خیلی سریع به هم می‌چسبد و «get to» کوتاه می‌شود.",
        },
        {
          writtenEn: "Where is the...",
          spokenLikeEn: "Where'z the...",
          tipFa: "«Where is» تقریباً همیشه به «Where's» کوتاه می‌شود.",
        },
        {
          writtenEn: "Does this stop at...",
          spokenLikeEn: "D'z this stop-at...",
          tipFa: "«Does» کوتاه می‌شود و «stop at» پیوسته خوانده می‌شود.",
        },
      ],
      drillSentences: [
        "Excuse me, where's the nearest train station?",
        "How do I get to the library from here?",
        "Is this the right bus, and does this stop at Oak Street?",
      ],
    },
    roleplay: {
      instructionFa:
        "مسیرپرسی را با سه نقش مختلف تمرین کنید: عابر در پیاده‌رو، رانندهٔ اتوبوس و کارمند ایستگاه قطار.",
      roles: [
        {
          id: "a1-05-r1",
          labelFa: "عابر در پیاده‌رو",
          toneFa: "مؤدبانه و کوتاه",
          scenarioPromptFa: "از ایستگاه قطار بیرون آمده‌اید و می‌خواهید مسیر موزهٔ شهر را بپرسید.",
          turns: [
            {
              partnerEn: "Oh, hi—yes?",
              hintFa: "با «Excuse me» عذرخواهی کنید و مسیر موزه را بپرسید.",
              sampleReplyEn: "Excuse me, how do I get to the Art Museum from here?",
            },
            {
              partnerEn: "Walk straight three blocks, then turn right on Elm Street.",
              hintFa: "برای اطمینان کوتاه تکرار کنید یا بپرسید چقدر پیاده‌روی دارد.",
              sampleReplyEn: "Three blocks straight and right on Elm Street. Is it about ten minutes?",
            },
            {
              partnerEn: "Yep, maybe seven or eight minutes. You'll see a big white building.",
              hintFa: "صمیمانه تشکر کنید و خداحافظی کنید.",
              sampleReplyEn: "Thank you so much! Have a great day.",
            },
          ],
        },
        {
          id: "a1-05-r2",
          labelFa: "رانندهٔ اتوبوس",
          toneFa: "سریع و دقیق",
          scenarioPromptFa: "اتوبوس شماره ۲۴ رسیده و می‌خواهید قبل از سوار شدن از مسیر آن مطمئن شوید.",
          turns: [
            {
              partnerEn: "Morning! Going downtown?",
              hintFa: "بپرسید آیا این اتوبوس درست برای مرکز شهر یا مقصد شماست.",
              sampleReplyEn: "Good morning! Is this the right bus for Union Station?",
            },
            {
              partnerEn: "Yes it is! Come on up.",
              hintFa: "دربارهٔ توقف در یک ایستگاه میانی یا نزدیک مقصد بپرسید.",
              sampleReplyEn: "Great! Does this stop at Main Street, too?",
            },
            {
              partnerEn: "Sure does—that's two stops before Union Station.",
              hintFa: "تشکر کنید و بگویید عالی است.",
              sampleReplyEn: "Awesome, thank you!",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک مسیرپرسی کامل از لحظهٔ خروج از ایستگاه مترو یا اتوبوس تا رسیدن به مقصد (مثلاً کتابخانه یا پارک) اجرا کنید: ابتدا از یک عابر نزدیک‌ترین ایستگاه اتوبوس را بپرسید، سپس از راننده خط و ایستگاه توقف را چک کنید.",
      targetMinutes: 6,
      checklistFa: [
        "پیش از پرسیدن از غریبه از «Excuse me» استفاده کردم.",
        "هر چهار عبارت کلیدی درس را در جای درست به کار بردم.",
        "مسیر شنیده‌شده را کوتاه برای اطمینان تکرار کردم.",
        "در پایان با لحن گرم تشکر کردم و وقت طرف مقابل را نگرفتم.",
      ],
    },
    notebookTemplate: {
      situation: "پرسیدن آدرس و استفاده از اتوبوس و قطار در شهر",
      relationship: "مسافر با غریبه، رانندهٔ اتوبوس یا کارمند ایستگاه",
      goal: "پیدا کردن سریع و مؤدبانهٔ ایستگاه و اطمینان از درستی مسیر",
      naturalPhrase: "Excuse me, how do I get to...? / Is this the right bus? / Where is the nearest station? / Does this stop at...?",
      tone: "مؤدبانه، واضح و سریع",
      nonverbal: "حفظ فاصله هنگام پرسش از غریبه، ایستادن در صف و کنار در برای پیاده شدن مسافران",
      impliedMeaning: "کوتاه پرسیدن و سریع تشکر کردن نشانهٔ احترام به وقت عابران در شهر است.",
      culturalDifference: "مسیرها معمولاً با تعداد block و نام خیابان بیان می‌شوند و در مترو اولویت مطلق با پیاده شدن مسافران است.",
      exceptionsAndDiversity: "در شهرهای بزرگ شرق آمریکا مترو محور اصلی است، اما در بسیاری از شهرهای دیگر خودرو و سرویس‌های اشتراکی رایج‌ترند.",
    },
  },
  {
    id: "a1-06",
    level: "A1",
    lessonNumber: 6,
    globalNumber: 6,
    subGroupFa: "برنامه‌ریزی و زندگی روزمره",
    titleFa: "ساعت، تاریخ و قرار ملاقات",
    titleEn: "Time and Appointments",
    culturalThemes: ["time-planning", "work-culture", "etiquette"],
    situation: {
      settingFa: "تعیین وقت مطب یا اداره، هماهنگی جلسهٔ کوتاه یا قرار قهوه با دوست",
      relationshipFa: "منشی دفتر/کلینیک، همکار یا دوست",
      goalFa: "تعیین ساعت و تاریخ قرار با قالب تاریخ آمریکایی و اعلام مؤدبانهٔ تغییر یا تأخیر احتمالی",
      summaryFa:
        "رامین با مطب دندان‌پزشکی تماس می‌گیرد تا یک وقت معاینه بگیرد و سپس با همکارش دربارهٔ تغییر ساعت یک قرار کوتاه در روز جمعه هماهنگ می‌کند.",
      dialogue: [
        {
          speaker: "Receptionist",
          roleFa: "منشی کلینیک",
          textEn: "Good morning, Oak Dental Clinic. How can I help you?",
          translationFa: "صبح بخیر، کلینیک دندان‌پزشکی اوک. چطور می‌تونم کمکتون کنم؟",
          toneNoteFa: "پاسخ استاندارد و حرفه‌ای در تماس‌های اداری و کلینیک‌ها.",
        },
        {
          speaker: "Ramin",
          roleFa: "مراجعه‌کننده",
          textEn: "Hi, I'd like to make an appointment for a checkup. Are you available on Friday?",
          translationFa: "سلام، می‌خوام برای معاینه وقت بگیرم. جمعه وقت خالی دارید؟",
          toneNoteFa: "شفاف و مستقیم؛ سریع هدف تماس و روز پیشنهادی را می‌گوید.",
        },
        {
          speaker: "Receptionist",
          roleFa: "منشی کلینیک",
          textEn: "Let's see—Friday is 04/12, right? What time works for you?",
          translationFa: "بذارید ببینم—جمعه ۱۲ آوریل می‌شه، درسته؟ چه ساعتی براتون مناسبه؟",
          toneNoteFa: "دقت کنید 04/12 در آمریکا یعنی ماه چهارم (آوریل)، روز دوازدهم!",
        },
        {
          speaker: "Ramin",
          roleFa: "مراجعه‌کننده",
          textEn: "Can we meet at 2:30 PM?",
          translationFa: "می‌تونیم ساعت ۲:۳۰ بعدازظهر قرار بذاریم؟",
          toneNoteFa: "در مکالمه با همکار یا دوست «Can we meet at...» و در کلینیک «Does 2:30 PM work?» بسیار طبیعی است.",
        },
        {
          speaker: "Receptionist",
          roleFa: "منشی کلینیک",
          textEn: "2:30 works great. Please call us ahead of time if you need to reschedule or if you're running late.",
          translationFa: "ساعت ۲:۳۰ عالیه. اگر نیاز به تغییر وقت داشتید یا دیر می‌رسید لطفاً زودتر بهمون خبر بدید.",
          toneNoteFa: "تأکید فرهنگی آمریکا بر اطلاع‌رسانی پیشاپیش در صورت تأخیر یا لغو.",
        },
      ],
      observationQuestionFa:
        "چرا در آمریکا نوشتن تاریخ 04/12 ممکن است برای تازه‌واردان باعث اشتباه در روز قرار ملاقات شود؟",
    },
    functionalPhrases: [
      {
        phraseEn: "What time works for you?",
        meaningFa: "چه ساعتی براتون مناسبه؟",
        toneFa: "بسیار طبیعی و محترمانه (هم کاری و هم دوستانه)",
        impliedMeaningFa: "به طرف مقابل اختیار می‌دهد زمان راحت خود را پیشنهاد دهد.",
        exampleEn: "I'm free Tuesday afternoon. What time works for you?",
      },
      {
        phraseEn: "Are you available on Friday?",
        meaningFa: "روز جمعه وقت دارید / آزاد هستید؟",
        toneFa: "مؤدبانه و کمی رسمی‌تر از «Are you free?»",
        impliedMeaningFa: "برای هماهنگی قرارهای اداری، کاری یا مطب عالی است.",
        exampleEn: "Are you available on Friday morning around 10?",
      },
      {
        phraseEn: "Can we meet at...?",
        meaningFa: "می‌تونیم ساعت ... همدیگه رو ببینیم؟",
        toneFa: "صمیمی و روشن برای قرار دوستانه یا همکاران",
        impliedMeaningFa: "پیشنهاد مستقیم یک ساعت مشخص برای نهایی کردن قرار.",
        exampleEn: "Can we meet at 3:00 PM at the coffee shop?",
      },
      {
        phraseEn: "I'm running a few minutes late.",
        meaningFa: "چند دقیقه دیر می‌رسم.",
        toneFa: "مؤدبانه و مسئولانه",
        impliedMeaningFa: "فرستادن این پیام قبل از ساعت قرار، نشان‌دهندهٔ احترام جدی به وقت طرف مقابل است.",
        exampleEn: "Sorry, traffic is heavy—I'm running about ten minutes late.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "وقت‌شناسی در فرهنگ آمریکایی نشانهٔ مستقیم احترام و قابل اعتماد بودن است. تاریخ‌ها در آمریکا با قالب ماه/روز/سال (MM/DD/YYYY) نوشته می‌شوند و هرگونه تأخیر یا تغییر برنامه باید هرچه زودتر اطلاع داده شود.",
      expectationsFa:
        "برای قرار کاری، اداری یا پزشکی ۵ تا ۱۰ دقیقه زودتر حاضر شوید. اگر حتی ۱۰ دقیقه دیر می‌رسید، پیش از زمان قرار پیام بدهید یا تماس بگیرید. بسیاری از مطب‌ها در صورت لغو قرار کمتر از ۲۴ ساعت قبل، جریمه (cancellation fee) می‌گیرند.",
      nonverbalFa:
        "در قرارها نگاه کردن مداوم به ساعت ممکن است نشانهٔ عجله تلقی شود، اما چک کردن تقویم گوشی هنگام تعیین وقت (Let me check my calendar) کاملاً عادی و حرفه‌ای است.",
      persianContrastFa:
        "در ایران ممکن است در قرارهای دوستانه ۱۵ دقیقه تأخیر طبیعی تلقی شود یا تاریخ به‌صورت روز/ماه/سال نوشته شود؛ در آمریکا اشتباه در MM/DD/YYYY می‌تواند قرار را به ماه اشتباهی بیندازد و دیر رسیدن بدون خبر دادن بسیار ناخوشایند است.",
      exceptionsFa:
        "در مهمانی‌های خانگی غیررسمی (مثل house party) رسیدن ۱۰ تا ۱۵ دقیقه بعد از ساعت شروع معمولاً عادی است، اما برای شام رسمی، مصاحبه، کلاس، مطب و قرار دونفره همیشه رأس ساعت برسید.",
      quiz: [
        {
          id: "a1-06-q1",
          promptEn: "Your clinic reminder says: 'Appointment on 03/08 at 10:00 AM.' When is your appointment in the U.S.?",
          promptFa: "پیامک کلینیک در آمریکا نوشته: «Appointment on 03/08 at 10:00 AM». قرار شما چه روزی است؟",
          options: [
            {
              textEn: "March 8th at 10:00 in the morning.",
              isBest: true,
              feedbackFa: "دقیقاً! در قالب آمریکایی MM/DD/YYYY عدد اول ماه (March) و عدد دوم روز (8th) است.",
            },
            {
              textEn: "August 3rd at 10:00 in the morning.",
              isBest: false,
              feedbackFa: "این قالب اروپایی/بریتانیایی (DD/MM) است و در آمریکا باعث از دست رفتن قرار می‌شود.",
            },
            {
              textEn: "March 8th at 10:00 at night.",
              isBest: false,
              feedbackFa: "AM به معنی صبح (پیش از ظهر) است؛ شب با PM نشان داده می‌شود.",
            },
          ],
        },
        {
          id: "a1-06-q2",
          promptEn: "You are stuck in traffic and will arrive 15 minutes late to meet your friend for coffee. What should you do?",
          promptFa: "در ترافیک گیر کرده‌اید و ۱۵ دقیقه دیر به قرار قهوه با دوستتان می‌رسید. چه کار باید بکنید؟",
          options: [
            {
              textEn: "Text them right away: 'So sorry, I'm running about 15 minutes late!'",
              isBest: true,
              feedbackFa: "عالی! اطلاع‌رسانی سریع و شفاف نشانهٔ احترام به وقت دوستتان است.",
            },
            {
              textEn: "Say nothing and just arrive 15 minutes late—15 minutes isn't much.",
              isBest: false,
              feedbackFa: "در آمریکا بی‌خبر گذاشتن طرف مقابل برای ۱۵ دقیقه بی‌توجهی به وقت او محسوب می‌شود.",
            },
            {
              textEn: "Cancel the whole meeting without texting so you don't feel embarrassed.",
              isBest: false,
              feedbackFa: "نیامدن بدون خبر (no-show) بدترین رفتار در فرهنگ قرار ملاقات آمریکایی است.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "در بیان ساعت و تاریخ، اعداد ترتیبی (fourth, twelfth) و تمایز AM/PM باید شفاف ادا شوند؛ همچنین عبارت «works for you» پیوسته و روان خوانده می‌شود.",
      reductions: [
        {
          writtenEn: "What time works for you?",
          spokenLikeEn: "Wha' time works fer ya?",
          tipFa: "«t» آخر «What» نرم می‌شود و «for you» به «fer ya» کوتاه می‌گردد.",
        },
        {
          writtenEn: "Are you available...",
          spokenLikeEn: "Ar-ya available...",
          tipFa: "«Are you» سریع به هم وصل می‌شود و تکیه روی بخش دوم کلمهٔ «a-VAIL-able» است.",
        },
        {
          writtenEn: "Can we meet at...",
          spokenLikeEn: "K'n we meed-at...",
          tipFa: "«meet at» با flap T به هم متصل می‌شود.",
        },
      ],
      drillSentences: [
        "Are you available on Friday, March eighth?",
        "What time works for you—two or three PM?",
        "Can we meet at 4:30? I'll text you if I'm running late.",
      ],
    },
    roleplay: {
      instructionFa:
        "تعیین وقت و تغییر ساعت قرار را در دو موقعیت (مطب/اداره و قرار دوستانه) تمرین کنید.",
      roles: [
        {
          id: "a1-06-r1",
          labelFa: "تعیین وقت در اداره یا کلینیک",
          toneFa: "رسمی و دقیق",
          scenarioPromptFa: "تماس می‌گیرید تا برای هفتهٔ آینده یک وقت مشاوره یا معاینه بگیرید.",
          turns: [
            {
              partnerEn: "Hello, City Health Center. How can I help you today?",
              hintFa: "بگویید می‌خواهید وقت بگیرید و دربارهٔ روز جمعه بپرسید.",
              sampleReplyEn: "Hi! I'd like to schedule an appointment. Are you available on Friday?",
            },
            {
              partnerEn: "We have openings on Friday, 05/09, in the morning. What time works for you?",
              hintFa: "ساعت مورد نظرتان را با AM/PM مشخص کنید.",
              sampleReplyEn: "Does 10:30 AM work?",
            },
            {
              partnerEn: "10:30 AM on May 9th is confirmed. Please let us know 24 hours ahead if you need to change it.",
              hintFa: "تشکر کنید و تاریخ و ساعت را کوتاه تأیید کنید.",
              sampleReplyEn: "Got it—Friday, May 9th at 10:30 AM. Thank you!",
            },
          ],
        },
        {
          id: "a1-06-r2",
          labelFa: "تغییر ساعت قرار با دوست",
          toneFa: "دوستانه و مسئولانه",
          scenarioPromptFa: "با دوستتان قرار ساعت ۴ دارید اما کارتان طول کشیده و می‌خواهید زمان را تغییر دهید.",
          turns: [
            {
              partnerEn: "Hey! Are we still on for 4:00 PM today?",
              hintFa: "عذرخواهی کوتاه کنید و بپرسید آیا امکان جابه‌جایی به ۵:۰۰ هست.",
              sampleReplyEn: "Hey! Sorry, my meeting is running late. Can we meet at 5:00 PM instead?",
            },
            {
              partnerEn: "Hmm, 5:00 is a bit tight for me. What about tomorrow?",
              hintFa: "بپرسید فردا چه ساعتی برایش مناسب است.",
              sampleReplyEn: "Tomorrow works! What time works for you?",
            },
            {
              partnerEn: "How about 3:30 PM at the park cafe?",
              hintFa: "تأیید کنید و از درک و انعطافش تشکر کنید.",
              sampleReplyEn: "3:30 PM sounds great! Thanks for understanding.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "دو پیام صوتی کوتاه ضبط کنید: اولی برای تعیین یک وقت در اداره یا کلینیک (با ذکر تاریخ به سبک آمریکایی و ساعت دقیق)، و دومی برای تغییر وقت یا اعلام ۱۰ دقیقه تأخیر به یک دوست یا همکار.",
      targetMinutes: 6,
      checklistFa: [
        "از «Are you available on...?»، «What time works for you?» و «Can we meet at...?» استفاده کردم.",
        "تاریخ را به‌درستی با قالب آمریکایی (ماه سپس روز) بیان کردم.",
        "در پیام تغییر وقت یا تأخیر، کوتاه عذرخواهی کردم و ساعت جایگزین دقیق دادم.",
        "AM و PM را واضح و بدون ابهام مشخص کردم.",
      ],
    },
    notebookTemplate: {
      situation: "تعیین وقت اداری، کلینیک یا قرار دوستانه و اعلام تغییر برنامه",
      relationship: "منشی، همکار یا دوست",
      goal: "هماهنگی دقیق ساعت و تاریخ و حفظ اعتماد با اطلاع‌رسانی به‌موقع",
      naturalPhrase: "What time works for you? / Are you available on Friday? / Can we meet at...? / I'm running a few minutes late.",
      tone: "روشن، محترمانه و مسئولانه",
      nonverbal: "چک کردن تقویم هنگام توافق؛ حاضر شدن ۵ دقیقه زودتر در قرارهای رسمی",
      impliedMeaning: "خبر دادن پیشاپیش دربارهٔ تأخیر یا تغییر وقت به اندازهٔ خودِ وقت‌شناسی ارزشمند است.",
      culturalDifference: "قالب تاریخ آمریکا ماه/روز/سال (MM/DD/YYYY) است و بی‌خبر دیر رسیدن در قرارها بی‌احترامی تلقی می‌شود.",
      exceptionsAndDiversity: "در مهمانی‌های غیررسمی ۱۰–۱۵ دقیقه دیرتر آمدن ممکن است عادی باشد، اما در قرارهای کاری، پزشکی و دونفره نه.",
    },
  },
  {
    id: "a1-07",
    level: "A1",
    lessonNumber: 7,
    globalNumber: 7,
    subGroupFa: "برنامه‌ریزی و زندگی روزمره",
    titleFa: "در خانه و با همسایه",
    titleEn: "At Home and With Neighbors",
    culturalThemes: ["social-relations", "privacy", "etiquette"],
    situation: {
      settingFa: "جلوی در خانه یا آپارتمان و فضای پذیرایی خانهٔ همسایه",
      relationshipFa: "همسایهٔ جدید و همسایهٔ قدیمی",
      goalFa: "آشنایی گرم با همسایه، درخواست کمک کوچک و رعایت آداب ورود به خانه در فرهنگ آمریکایی",
      summaryFa:
        "امیر به‌تازگی به خانهٔ جدیدی نقل مکان کرده و درِ خانهٔ همسایه‌اش اما را می‌زند تا خودش را معرفی کند و دربارهٔ روز جمع‌آوری زباله‌ها بپرسد. اما او را برای یک چای کوتاه به داخل دعوت می‌کند.",
      dialogue: [
        {
          speaker: "Amir",
          roleFa: "همسایهٔ جدید",
          textEn: "Hi! I'm Amir—I'm your new neighbor next door.",
          translationFa: "سلام! من امیرم—همسایهٔ جدیدتون در خانهٔ بغلی.",
          toneNoteFa: "معرفی کوتاه و دوستانه در همان روزهای اول باعث ایجاد رابطهٔ امن همسایگی می‌شود.",
        },
        {
          speaker: "Emma",
          roleFa: "همسایه",
          textEn: "Oh, hi Amir! Welcome to the neighborhood! Come on in for a minute.",
          translationFa: "اوه سلام امیر! به محله خوش اومدید! یه دقیقه بفرمایید تو.",
          toneNoteFa: "«Come on in» دعوت گرم و بسیار رایج آمریکایی برای ورود به خانه است.",
        },
        {
          speaker: "Amir",
          roleFa: "همسایهٔ جدید",
          textEn: "Thanks! Should I take my shoes off?",
          translationFa: "ممنون! کفش‌هام رو دربیارم؟",
          toneNoteFa: "پرسیدن این سؤال در ورودی خانهٔ آمریکایی‌ها بهترین و باادب‌ترین عادت است.",
        },
        {
          speaker: "Emma",
          roleFa: "همسایه",
          textEn: "Yes, please—you can leave them by the door. Make yourself comfortable!",
          translationFa: "بله لطفاً—می‌تونید همین‌جا کنار در بذارید. راحت باشید!",
          toneNoteFa: "«Make yourself comfortable» یعنی حس راحتی کنید و روی مبل بنشینید.",
        },
        {
          speaker: "Amir",
          roleFa: "همسایهٔ جدید",
          textEn: "Thank you! Could you help me with one quick thing? What day is trash pickup?",
          translationFa: "ممنون! می‌تونید توی یه موضوع کوچیک کمکم کنید؟ روز بردن زباله‌ها چه روزیه؟",
          toneNoteFa: "درخواست راهنمایی کوتاه دربارهٔ قوانین محله راهی عالی برای هم‌صحبتی با همسایه است.",
        },
      ],
      observationQuestionFa:
        "چرا امیر قبل از ورود به خانهٔ اما پرسید «Should I take my shoes off?» و خودش حدس نزد که کفش درآوردن لازم است یا نه؟",
    },
    functionalPhrases: [
      {
        phraseEn: "I'm your new neighbor.",
        meaningFa: "من همسایهٔ جدید شما هستم.",
        toneFa: "گرم، شفاف و دوستانه",
        impliedMeaningFa: "به‌سرعت دلیل حضور شما جلوی در را روشن می‌کند و حس اطمینان می‌دهد.",
        exampleEn: "Hi! I'm Lara—I'm your new neighbor in apartment 204.",
      },
      {
        phraseEn: "Come on in!",
        meaningFa: "بفرمایید داخل!",
        toneFa: "صمیمی و مهمان‌نوازانه",
        impliedMeaningFa: "دعوت واقعی برای وارد شدن به خانه؛ در فرهنگ آمریکایی معمولاً نیازی به سه بار تعارف کردن قبل از ورود نیست.",
        exampleEn: "Hey, good to see you! Come on in!",
      },
      {
        phraseEn: "Make yourself comfortable.",
        meaningFa: "راحت باشید (مثل خونهٔ خودتون).",
        toneFa: "گرم و استاندارد هنگام میزبانی",
        impliedMeaningFa: "می‌توانید بنشینید و اگر آب یا قهوه تعارف شد، صادقانه بله یا نه بگویید.",
        exampleEn: "Have a seat and make yourself comfortable. Can I get you some water?",
      },
      {
        phraseEn: "Could you help me?",
        meaningFa: "می‌تونید کمکم کنید؟",
        toneFa: "مؤدبانه و محترمانه",
        impliedMeaningFa: "برای کمک‌های کوچک همسایگی (مثل راهنمایی دربارهٔ پارکینگ، پست یا جابه‌جا کردن یک جعبه) بسیار طبیعی است.",
        exampleEn: "Excuse me, could you help me hold the door for a second?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "روابط همسایگی در آمریکا بر «احترام به حریم خصوصی همراه با خوش‌برخوردی» بنا شده است. سلام کردن در راهرو یا حیاط، تحویل گرفتن بسته در مواقع ضروری و کمک‌های کوچک رایج است، اما سر زدن سرزده و طولانی بدون هماهنگی معمولاً پسندیده نیست.",
      expectationsFa:
        "در خانه‌های آمریکایی قانون کفش یکسان نیست: برخی خانواده‌ها (به‌ویژه در مناطق سردسیر یا خانواده‌های مهاجر) کفش را دم در درمی‌آورند، اما برخی دیگر با کفش وارد می‌شوند. همیشه دم در بپرسید: «Should I take my shoes off?» و اگر میزبان چیزی تعارف کرد، با تعارف زیاد رد نکنید—اگر می‌خواهید بگویید «Yes, please».",
      nonverbalFa:
        "وقتی همسایه را در حیاط یا راهرو می‌بینید، لبخند و دست تکان دادن کوتاه (a quick wave) نشانهٔ همسایگی خوب است. همچنین به فاصلهٔ شخصی و ساعات آرامش شبانه (quiet hours) احترام بگذارید.",
      persianContrastFa:
        "در ایران رفت‌وآمدهای بی‌خبر بین همسایه‌ها یا اصرار میزبان روی پذیرایی بیشتر است و درآوردن کفش تقریباً همگانی است؛ در آمریکا اگر بگویید «No, thank you» میزبان معمولاً اصرار نمی‌کند و قانون کفش از خانه‌ای به خانهٔ دیگر فرق دارد.",
      exceptionsFa:
        "در حومه‌های شهر (suburbs) و شهرهای کوچک، همسایه‌ها ممکن است بیشتر با هم معاشرت کنند و حتی شیرینی خوش‌آمدگویی بیاورند؛ در برج‌های بزرگ شهری، روابط معمولاً به سلام گرم در آسانسور محدود می‌ماند.",
      quiz: [
        {
          id: "a1-07-q1",
          promptEn: "Your American neighbor invites you in for coffee and asks, 'Would you like a cup of coffee?' You actually want one.",
          promptFa: "همسایهٔ آمریکایی شما را دعوت کرده و می‌پرسد: «Would you like a cup of coffee?» واقعاً قهوه می‌خواهید. چه بگویید؟",
          options: [
            {
              textEn: "Yes, please! That would be great.",
              isBest: true,
              feedbackFa: "عالی! در آمریکا پاسخ صادقانه و مستقیم بهترین کار است، چون میزبان ممکن است دوباره اصرار نکند.",
            },
            {
              textEn: "Oh no, please don't trouble yourself! (hoping they ask three times)",
              isBest: false,
              feedbackFa: "میزبان پاسخ «نه» شما را جدی می‌گیرد و دیگر قهوه نمی‌آورد!",
            },
            {
              textEn: "Walk into their kitchen without asking and make it yourself.",
              isBest: false,
              feedbackFa: "ورود بدون اجازه به آشپزخانه یا باز کردن یخچال در اولین دیدار خلاف احترام به حریم شخصی است.",
            },
          ],
        },
        {
          id: "a1-07-q2",
          promptEn: "You step inside your neighbor's home for the first time and aren't sure about shoes.",
          promptFa: "برای اولین بار وارد خانهٔ همسایه‌تان می‌شوید و نمی‌دانید باید کفش دربیاورید یا نه. بهترین کار چیست؟",
          options: [
            {
              textEn: "Look near the door and ask politely, 'Should I take my shoes off?'",
              isBest: true,
              feedbackFa: "بهترین رفتار! هم باادب است و هم به تنوع قوانین خانه‌های آمریکا احترام می‌گذارد.",
            },
            {
              textEn: "Keep your muddy boots on and walk straight onto the living room rug.",
              isBest: false,
              feedbackFa: "بی‌توجهی به تمیزی خانه و قانون احتمالی میزبان ناخوشایند است.",
            },
            {
              textEn: "Refuse to enter the house because you aren't sure.",
              isBest: false,
              feedbackFa: "یک سؤال پنج‌کلمه‌ای مسئله را کاملاً حل می‌کند.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "عبارت‌های خوش‌آمدگویی مانند «Come on in» و «Make yourself comfortable» پیوسته و با لحن گرم و پایین‌روندهٔ مطمئن ادا می‌شوند.",
      reductions: [
        {
          writtenEn: "Come on in!",
          spokenLikeEn: "C'mon in!",
          tipFa: "هر سه کلمه مثل یک کلمهٔ پیوسته ادا می‌شوند و تکیه روی «in» است.",
        },
        {
          writtenEn: "Could you help me?",
          spokenLikeEn: "Couldja help me?",
          tipFa: "اتصال «d + y» در «Could you» صدای نرم «ج» می‌سازد.",
        },
        {
          writtenEn: "Comfortable",
          spokenLikeEn: "CUMF-ter-bul / CUMF-ta-bul",
          tipFa: "در انگلیسی آمریکایی این کلمه معمولاً سه هجا تلفظ می‌شود، نه چهار هجا.",
        },
      ],
      drillSentences: [
        "Hi! I'm your new neighbor next door.",
        "Come on in and make yourself comfortable!",
        "Could you help me with a quick question about the building?",
      ],
    },
    roleplay: {
      instructionFa:
        "آشنایی با همسایه را در دو نقش (مهمان/همسایهٔ جدید و میزبان) تمرین کنید.",
      roles: [
        {
          id: "a1-07-r1",
          labelFa: "همسایهٔ جدید (آشنایی و درخواست کمک)",
          toneFa: "گرم و محترمانه",
          scenarioPromptFa: "در راهرو یا جلوی در با همسایه‌تان آشنا می‌شوید و یک سؤال کوتاه دربارهٔ ساختمان می‌پرسید.",
          turns: [
            {
              partnerEn: "Hi! I don't think we've met yet. I'm David.",
              hintFa: "خود را به‌عنوان همسایهٔ جدید معرفی کنید.",
              sampleReplyEn: "Hi David! I'm Neda—I'm your new neighbor in 2B. Nice to meet you!",
            },
            {
              partnerEn: "Welcome! Let me know if you need anything.",
              hintFa: "با «Could you help me?» یک سؤال کوتاه دربارهٔ لباسشویی یا پارکینگ بپرسید.",
              sampleReplyEn: "Thanks! Actually, could you help me with one thing? Where is the laundry room?",
            },
            {
              partnerEn: "It's right downstairs by the elevator. Come on in sometime if you want coffee!",
              hintFa: "تشکر کنید و از خوش‌آمدگویی او استقبال کنید.",
              sampleReplyEn: "That's so kind, thank you! See you around!",
            },
          ],
        },
        {
          id: "a1-07-r2",
          labelFa: "میزبانی کوتاه در خانهٔ خودتان",
          toneFa: "مهمان‌نواز و صمیمی",
          scenarioPromptFa: "همسایه‌تان یک بستهٔ پستی که اشتباهاً درِ خانه‌اش گذاشته بودند برایتان آورده است.",
          turns: [
            {
              partnerEn: "Hi! I think your package got delivered to my door by mistake.",
              hintFa: "تشکر کنید و او را با «Come on in» برای یک دقیقه به داخل دعوت کنید.",
              sampleReplyEn: "Oh, thank you so much! Come on in for a second!",
            },
            {
              partnerEn: "Thanks! Should I take my shoes off?",
              hintFa: "قانون خانهٔ خود را مؤدبانه بگویید و عبارت «Make yourself comfortable» را به کار ببرید.",
              sampleReplyEn: "No need, you're fine! Make yourself comfortable. Can I get you some tea or water?",
            },
            {
              partnerEn: "Water sounds great, thanks! Your place looks really nice.",
              hintFa: "تشکر کوتاه کنید و از همسایگی‌تان ابراز خوشحالی کنید.",
              sampleReplyEn: "Thanks! I'm really glad to have such nice neighbors.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک مکالمهٔ کامل آشنایی با همسایه (معرفی به‌عنوان همسایهٔ جدید، دعوت به داخل، پرسیدن دربارهٔ کفش و یک درخواست کمک کوچک) بنویسید و با صدای بلند اجرا کنید.",
      targetMinutes: 6,
      checklistFa: [
        "از «I'm your new neighbor» برای معرفی شفاف استفاده کردم.",
        "عبارت‌های «Come on in» و «Make yourself comfortable» را طبیعی ادا کردم.",
        "قانون کفش را با سؤال «Should I take my shoes off?» رعایت کردم.",
        "درخواست کمک را کوتاه و مؤدبانه با «Could you help me?» مطرح کردم.",
      ],
    },
    notebookTemplate: {
      situation: "آشنایی با همسایه، ورود به خانه و کمک‌های کوچک محلی",
      relationship: "همسایهٔ جدید و همسایهٔ مجاور",
      goal: "ساخت رابطهٔ دوستانهٔ همسایگی با حفظ حریم شخصی",
      naturalPhrase: "I'm your new neighbor. / Come on in! / Make yourself comfortable. / Could you help me?",
      tone: "گرم، محترمانه و بدون مزاحمت",
      nonverbal: "لبخند و دست تکان دادن کوتاه در راهرو؛ مکث دم در برای پرسیدن دربارهٔ کفش",
      impliedMeaning: "پاسخ صادقانه به تعارف میزبان (Yes, please یا No, thanks) طبیعی است و تعارف طولانی مرسوم نیست.",
      culturalDifference: "قانون کفش در خانه‌های آمریکا یکسان نیست و سر زدن بی‌خبر کمتر از ایران رایج است.",
      exceptionsAndDiversity: "در حومه‌ها همسایه‌ها معمولاً صمیمی‌ترند و در آپارتمان‌های شهرهای بزرگ رابطه کوتاه‌تر و خصوصی‌تر است.",
    },
  },
  {
    id: "a1-08",
    level: "A1",
    lessonNumber: 8,
    globalNumber: 8,
    subGroupFa: "برنامه‌ریزی و زندگی روزمره",
    titleFa: "معرفی خانواده و زندگی شخصی",
    titleEn: "Family and Personal Life",
    culturalThemes: ["food-family", "privacy", "society-identity"],
    situation: {
      settingFa: "کلاس زبان، ناهار کاری یا گفت‌وگوی آشنایی با یک دوست جدید",
      relationshipFa: "همکلاسی، همکار یا آشنای تازه",
      goalFa: "صحبت راحت دربارهٔ خانواده، هم‌خانه‌ها و سرگرمی‌ها با رعایت حریم خصوصی و بدون پیش‌فرض دربارهٔ ساختار خانوادهٔ دیگران",
      summaryFa:
        "در کلاس زبان انگلیسی، النا و همکلاسی‌اش تایلر در یک فعالیت دونفره دربارهٔ زندگی شخصی، خانواده و سرگرمی‌های آخر هفته‌شان صحبت می‌کنند.",
      dialogue: [
        {
          speaker: "Tyler",
          roleFa: "همکلاسی",
          textEn: "So, Elena, do you live with family here?",
          translationFa: "خب النا، اینجا با خانواده زندگی می‌کنی؟",
          toneNoteFa: "سؤالی باز و بی‌قضاوت که فرض نمی‌کند فرد متأهل یا مجرد است.",
        },
        {
          speaker: "Elena",
          roleFa: "همکلاسی",
          textEn: "I'm married, so I live with my husband. Back home, I have two siblings—a brother and a sister.",
          translationFa: "من متأهلم، برای همین با همسرم زندگی می‌کنم. توی کشورم دو تا خواهر و برادر دارم—یک برادر و یک خواهر.",
          toneNoteFa: "کلمهٔ «siblings» برای اشارهٔ کلی به خواهر و برادر بسیار کاربردی است.",
        },
        {
          speaker: "Tyler",
          roleFa: "همکلاسی",
          textEn: "That's nice! I live with two roommates, and my mom lives in another state.",
          translationFa: "چه خوب! من با دو تا هم‌خونه زندگی می‌کنم و مادرم توی یه ایالت دیگه زندگی می‌کنه.",
          toneNoteFa: "زندگی مستقل بزرگسالان با هم‌خانه (roommates) یا دور از والدین در آمریکا بسیار رایج است.",
        },
        {
          speaker: "Elena",
          roleFa: "همکلاسی",
          textEn: "What do you do for fun on weekends?",
          translationFa: "آخر هفته‌ها برای سرگرمی چیکار می‌کنی؟",
          toneNoteFa: "پرسیدن دربارهٔ سرگرمی همیشه ایمن‌تر و راحت‌تر از سؤالات خصوصی دربارهٔ ازدواج یا بچه است.",
        },
        {
          speaker: "Tyler",
          roleFa: "همکلاسی",
          textEn: "I enjoy hiking and cooking. How about you?",
          translationFa: "از کوهنوردی و آشپزی لذت می‌برم. تو چطور؟",
          toneNoteFa: "«I enjoy + فعل ingدار» ساختاری بسیار طبیعی برای بیان علایق است.",
        },
      ],
      observationQuestionFa:
        "چرا در فرهنگ آمریکایی بهتر است دربارهٔ سرگرمی‌ها بپرسیم و دربارهٔ متأهل بودن یا داشتن فرزند پیش‌فرض نداشته باشیم؟",
    },
    functionalPhrases: [
      {
        phraseEn: "I live with...",
        meaningFa: "من با ... زندگی می‌کنم.",
        toneFa: "خنثی و روزمره",
        impliedMeaningFa: "برای معرفی همراهان محل سکونت (همسر، خانواده، هم‌خانه یا حتی حیوان خانگی) به کار می‌رود.",
        exampleEn: "I live with my parents right now, or I live with a roommate.",
      },
      {
        phraseEn: "I'm married. / I'm single.",
        meaningFa: "متأهلم / مجردم.",
        toneFa: "ساده و اختیاری (وقتی خودتان مایل به بیان هستید)",
        impliedMeaningFa: "شما آزادید این اطلاعات را در صورت تمایل بگویید، اما در آمریکا کسی موظف به پاسخ دادن دربارهٔ وضعیت تأهل نیست.",
        exampleEn: "I'm married, and we have a small dog.",
      },
      {
        phraseEn: "I have two siblings.",
        meaningFa: "دو تا خواهر/برادر دارم.",
        toneFa: "طبیعی و جامع",
        impliedMeaningFa: "معادل انگلیسی «خواهر و برادر» بدون نیاز به تفکیک اولیه.",
        exampleEn: "I have two siblings—an older sister and a younger brother.",
      },
      {
        phraseEn: "I enjoy...",
        meaningFa: "از ... لذت می‌برم / ... دوست دارم.",
        toneFa: "گرم و کمی طبیعی‌تر از تکرار همیشگی «I like»",
        impliedMeaningFa: "پس از آن اسم یا فعل ingدار (مثل reading، hiking) می‌آید.",
        exampleEn: "I enjoy playing soccer and watching movies.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "ساختار خانواده‌ها در آمریکا بسیار متنوع است: خانواده‌های هسته‌ای، تک‌والد، زوج‌های بدون فرزند، هم‌خانه‌ها، افراد مجرد مستقل و خانواده‌های چندنسلی. بنابراین فرض نکردن وضعیت خانوادگی دیگران و احترام به حریم خصوصی اصل کلیدی است.",
      expectationsFa:
        "تا زمانی که فرد خودش دربارهٔ همسر، شریک زندگی یا فرزندانش صحبت نکرده، پرسیدن «چرا ازدواج نکردی؟» یا «بچه نداری؟» نامناسب است. در مقابل، صحبت دربارهٔ سرگرمی‌ها (hobbies)، حیوانات خانگی، فیلم و سفر کاملاً باز و دلنشین است.",
      nonverbalFa:
        "گوش دادن علاقه‌مندانه و واکنش مثبت ساده مثل «That's awesome!» یا «Sounds fun!» بدون تعجب یا قضاوت دربارهٔ سبک زندگی فرد مقابل.",
      persianContrastFa:
        "در فرهنگ ایرانی پرسیدن دربارهٔ ازدواج، تعداد فرزندان یا زندگی با والدین ممکن است از سر صمیمیت و محبت باشد؛ اما در آمریکا این پرسش‌ها، به‌ویژه در محیط کار یا آشنایی تازه، نقض حریم خصوصی به شمار می‌روند.",
      exceptionsFa:
        "وقتی با یک دوست نزدیک صمیمی‌تر می‌شوید، صحبت دربارهٔ خانواده بسیار طبیعی و گرم می‌شود. همچنین در میان بسیاری از خانواده‌های آمریکایی (به‌خصوص با پیشینه‌های فرهنگی گوناگون) زندگی چندنسلی یا نزدیک به والدین هم رایج است.",
      quiz: [
        {
          id: "a1-08-q1",
          promptEn: "You are chatting with a new coworker in her 30s during lunch. Which question is appropriate?",
          promptFa: "هنگام ناهار با همکار جدید سی‌ساله‌تان گپ می‌زنید. کدام سؤال مناسب است؟",
          options: [
            {
              textEn: "What do you enjoy doing outside of work?",
              isBest: true,
              feedbackFa: "عالی! سؤالی دوستانه، باز و کاملاً محترمانه نسبت به حریم خصوصی.",
            },
            {
              textEn: "Why aren't you married yet? Don't you want kids?",
              isBest: false,
              feedbackFa: "این سؤال بسیار خصوصی و قضاوت‌آمیز است و در محیط کار کاملاً نامناسب محسوب می‌شود.",
            },
            {
              textEn: "Do you still live with your parents at your age?",
              isBest: false,
              feedbackFa: "لحن قضاوت‌آمیز دارد و دربارهٔ شرایط شخصی و مالی فرد کنجکاوی نامناسب می‌کند.",
            },
          ],
        },
        {
          id: "a1-08-q2",
          promptEn: "A classmate says, 'I live with my partner and our cat.' What is a natural response?",
          promptFa: "همکلاسی‌تان می‌گوید: «I live with my partner and our cat.» پاسخ طبیعی و محترمانه چیست؟",
          options: [
            {
              textEn: "Oh, nice! What's your cat's name?",
              isBest: true,
              feedbackFa: "بسیار طبیعی و صمیمی! بدون پیش‌فرض دربارهٔ ساختار خانواده، مکالمه را گرم ادامه می‌دهد.",
            },
            {
              textEn: "Partner? Do you mean husband or business partner? Why don't you say?",
              isBest: false,
              feedbackFa: "اصرار برای شفاف‌سازی روابط شخصی افراد در آمریکا بی‌ادبانه است.",
            },
            {
              textEn: "Why don't you have children instead of a cat?",
              isBest: false,
              feedbackFa: "دخالت مستقیم در انتخاب‌های شخصی فرد است و باعث ناراحتی می‌شود.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "در معرفی زندگی شخصی، صدای «v» در «live» و «have» نرم و دقیق ادا می‌شود و پس از «I enjoy» پایان «-ing» روان و بدون مکث خوانده می‌شود.",
      reductions: [
        {
          writtenEn: "I live with my...",
          spokenLikeEn: "I liv-with my...",
          tipFa: "«live» (با صدای کوتاه i مثل sit، نه leave) سریع به «with» وصل می‌شود.",
        },
        {
          writtenEn: "What do you enjoy...",
          spokenLikeEn: "Whadda ya enjoy...",
          tipFa: "«What do you» در گفتار روزمره به «Whadda ya» کوتاه می‌شود.",
        },
        {
          writtenEn: "I have two siblings.",
          spokenLikeEn: "I've two siblings / I hav two siblings.",
          tipFa: "تکیه روی عدد «two» و بخش اول «SIB-lings» قرار می‌گیرد.",
        },
      ],
      drillSentences: [
        "I live with my family, and I have two siblings.",
        "I'm married, and we enjoy hiking on weekends.",
        "What do you enjoy doing in your free time?",
      ],
    },
    roleplay: {
      instructionFa:
        "معرفی کوتاه خود، خانواده و سرگرمی‌ها را با دو هم‌صحبت (همکلاسی و همکار) تمرین کنید.",
      roles: [
        {
          id: "a1-08-r1",
          labelFa: "همکلاسی در کلاس زبان",
          toneFa: "دوستانه و صمیمی",
          scenarioPromptFa: "در تمرین دونفرهٔ کلاس، دربارهٔ محل زندگی و خانواده صحبت می‌کنید.",
          turns: [
            {
              partnerEn: "Hi! Tell me a little about yourself—who do you live with?",
              hintFa: "با «I live with...» کوتاه توضیح دهید (یا بگویید تنها زندگی می‌کنید).",
              sampleReplyEn: "I live with my brother here. Back in Iran, I have two siblings and my parents.",
            },
            {
              partnerEn: "Oh cool! Do you have any hobbies you enjoy?",
              hintFa: "با «I enjoy...» دو سرگرمی خود را بگویید و سؤال را برگردانید.",
              sampleReplyEn: "I enjoy reading and riding my bike. How about you?",
            },
            {
              partnerEn: "I enjoy photography and baking. Maybe we can study together sometime!",
              hintFa: "با روی خوش استقبال کنید.",
              sampleReplyEn: "That sounds great! I'd love that.",
            },
          ],
        },
        {
          id: "a1-08-r2",
          labelFa: "همکار در زمان استراحت ناهار",
          toneFa: "گرم ولی با حفظ حریم حرفه‌ای",
          scenarioPromptFa: "در اتاق استراحت با همکاری آشنا می‌شوید و کمی از علایق شخصی صحبت می‌کنید.",
          turns: [
            {
              partnerEn: "Do you have family nearby, or did you move here on your own?",
              hintFa: "به‌قدر راحتی خود پاسخ دهید (مثلاً متأهل بودن یا زندگی با هم‌خانه).",
              sampleReplyEn: "I'm married, so I moved here with my spouse last year.",
            },
            {
              partnerEn: "Nice! How do you both like the city so far?",
              hintFa: "نکتهٔ مثبتی بگویید و یکی از سرگرمی‌هایتان را با «I enjoy...» اضافه کنید.",
              sampleReplyEn: "We really like it! I enjoy walking in the parks and trying new cafes.",
            },
            {
              partnerEn: "There are so many great parks here! I live with my dog, so we go every weekend.",
              hintFa: "واکنش دوستانه و کوتاه نشان دهید.",
              sampleReplyEn: "Aw, that's awesome! What kind of dog do you have?",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک معرفی کوتاه ۴۵ تا ۶۰ ثانیه‌ای از خود، وضعیت زندگی، خانواده و دو سرگرمی مورد علاقه‌تان آماده و ضبط کنید، طوری که صمیمی باشد اما وارد جزئیات خصوصی اضافه نشود.",
      targetMinutes: 6,
      checklistFa: [
        "از «I live with...» یا «I live alone» به‌درستی استفاده کردم.",
        "به‌قدر دلخواه دربارهٔ خانواده («I have ... siblings» یا «I'm married/single») توضیح دادم.",
        "حداقل دو سرگرمی را با ساختار «I enjoy + verb-ing» بیان کردم.",
        "در پایان یک سؤال ایمن و محترمانه برای طرف مقابل اضافه کردم.",
      ],
    },
    notebookTemplate: {
      situation: "معرفی خانواده، محل زندگی و سرگرمی‌ها در جمع دوستانه یا کاری",
      relationship: "همکلاسی، همکار یا آشنای جدید",
      goal: "معرفی صمیمی خود و شنیدن دربارهٔ دیگران بدون پیش‌فرض و دخالت در حریم خصوصی",
      naturalPhrase: "I live with... / I'm married. / I have two siblings. / I enjoy...",
      tone: "گرم، باز و بدون قضاوت",
      nonverbal: "گوش دادن مشتاقانه و واکنش مثبت بدون تعجب نسبت به سبک زندگی متفاوت",
      impliedMeaning: "گفت‌وگو دربارهٔ hobbies امن‌ترین راه صمیمی شدن است؛ جزئیات خانوادگی فقط به میل خود فرد بیان می‌شود.",
      culturalDifference: "سؤال مستقیم دربارهٔ علت مجرد بودن یا نداشتن فرزند در آمریکا نقض حریم خصوصی است.",
      exceptionsAndDiversity: "خانواده‌های آمریکایی ساختارهای بسیار گوناگونی دارند؛ واژه‌هایی مثل siblings و partner بسیار کاربردی‌اند.",
    },
  },
  {
    id: "a1-09",
    level: "A1",
    lessonNumber: 9,
    globalNumber: 9,
    subGroupFa: "حل مسئله و تعامل‌های خدماتی",
    titleFa: "درخواست کمک",
    titleEn: "Asking for Help",
    culturalThemes: ["politeness", "etiquette", "social-relations"],
    situation: {
      settingFa: "گم کردن وسیله در ایستگاه یا فروشگاه، نفهمیدن توضیح سریع کارمند یا نیاز به راهنمایی",
      relationshipFa: "کارمند، مسئول اطلاعات، همکار یا عابر",
      goalFa: "درخواست مؤدبانهٔ کمک و جرئت پرسیدن دوباره هنگام نفهمیدن، بدون خجالت یا تظاهر به فهمیدن",
      summaryFa:
        "سینا کلیدهایش را در کتابخانه جا گذاشته و وقتی مسئول میز اطلاعات سریع توضیح می‌دهد که بخش اشیای گمشده کجاست، سینا متوجه نمی‌شود و مؤدبانه می‌خواهد که تکرار کند.",
      dialogue: [
        {
          speaker: "Sina",
          roleFa: "مراجعه‌کننده",
          textEn: "Excuse me, could you help me? I think I lost my keys near the reading room.",
          translationFa: "ببخشید، می‌تونید کمکم کنید؟ فکر کنم کلیدهام رو نزدیک سالن مطالعه گم کردم.",
          toneNoteFa: "بیان کوتاه و مستقیم مشکل بعد از «Could you help me?» کار را سریع پیش می‌برد.",
        },
        {
          speaker: "Librarian",
          roleFa: "کتابدار",
          textEn: "Oh no! Let's check Lost and Found—go down the hall past the stairs to desk two.",
          translationFa: "وای نه! بذارید بخش اشیای گمشده رو چک کنیم—ته راهرو بعد از پله‌ها، میز شماره دو.",
          toneNoteFa: "توضیح سریع و طبیعی یک بومی‌زبان که ممکن است برای سطح A1 تند باشد.",
        },
        {
          speaker: "Sina",
          roleFa: "مراجعه‌کننده",
          textEn: "I'm sorry, could you repeat that? I'm not sure I understand.",
          translationFa: "ببخشید، می‌شه دوباره بگید؟ مطمئن نیستم درست متوجه شدم.",
          toneNoteFa: "صادقانه و بسیار محترمانه؛ در آمریکا این جمله نشانهٔ دقت است، نه ضعف.",
        },
        {
          speaker: "Librarian",
          roleFa: "کتابدار",
          textEn: "Of course! Walk straight down this hallway, pass the stairs, and ask at desk two.",
          translationFa: "البته! همین راهرو رو مستقیم برید، از پله‌ها رد بشید و از میز شماره دو بپرسید.",
          toneNoteFa: "وقتی مؤدبانه بخواهید تکرار کنند، اکثر افراد با حوصله و شمرده‌تر توضیح می‌دهند.",
        },
        {
          speaker: "Sina",
          roleFa: "مراجعه‌کننده",
          textEn: "Got it—straight down the hall, desk two. Thank you so much for your help!",
          translationFa: "متوجه شدم—مستقیم ته راهرو، میز دو. خیلی ممنون از کمکتون!",
          toneNoteFa: "تکرار کوتاه کلیدواژه‌ها مطمئن می‌سازد سوءتفاهمی نمانده است.",
        },
      ],
      observationQuestionFa:
        "اگر سینا به جای پرسیدن دوباره، از روی خجالت لبخند می‌زد و می‌گفت «Yes, yes» چه اتفاقی می‌افتاد و فرهنگ آمریکایی این رفتار را چطور می‌بیند؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Could you help me?",
        meaningFa: "می‌تونید کمکم کنید؟",
        toneFa: "مؤدبانه و مناسب همهٔ موقعیت‌ها (از غریبه تا همکار)",
        impliedMeaningFa: "شکل نرم و محترمانه برای شروع درخواست کمک؛ در آمریکا درخواست کمک نشانهٔ ضعف نیست.",
        exampleEn: "Excuse me, could you help me with this machine?",
      },
      {
        phraseEn: "Could you repeat that?",
        meaningFa: "می‌شه لطفاً اون رو تکرار کنید؟",
        toneFa: "بسیار مؤدبانه و طبیعی (بسیار بهتر از «What?»)",
        impliedMeaningFa: "به‌روشنی نشان می‌دهد می‌خواهید دقیق بفهمید و به حرف طرف مقابل اهمیت می‌دهید.",
        exampleEn: "Sorry, it's a little noisy here—could you repeat that, please?",
      },
      {
        phraseEn: "I'm not sure I understand.",
        meaningFa: "مطمئن نیستم درست متوجه شده باشم.",
        toneFa: "محترمانه، آرام و غیرتدافعی",
        impliedMeaningFa: "نرم‌تر از «I don't understand» است و طرف مقابل را تشویق می‌کند ساده‌تر توضیح دهد.",
        exampleEn: "I'm not sure I understand this form. Where do I sign?",
      },
      {
        phraseEn: "Could you speak a little slower, please?",
        meaningFa: "می‌شه لطفاً کمی آروم‌تر صحبت کنید؟",
        toneFa: "مؤدبانه و بسیار کاربردی برای زبان‌آموزان",
        impliedMeaningFa: "اکثر آمریکایی‌ها وقتی این درخواست را بشنوند با روی خوش سرعت خود را کم می‌کنند.",
        exampleEn: "Excuse me, could you speak a little slower, please? I'm still learning English.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در فرهنگ ارتباطی آمریکا، شفافیت از تعارف مهم‌تر است: پرسیدن دوباره وقتی چیزی را متوجه نشده‌اید بسیار بهتر از تظاهر به فهمیدن است. درخواست کمک مؤدبانه نشانهٔ ناتوانی یا خجالت نیست، بلکه نشانهٔ مسئولیت‌پذیری است.",
      expectationsFa:
        "اگر توضیح کارمند، استاد یا همکار را نفهمیدید، همان لحظه با لحن آرام بگویید «Could you repeat that?» یا «I'm not sure I understand». تظاهر به فهمیدن و سپس انجام دادن کار اشتباه در محیط کار یا اداره مشکل بزرگ‌تری ایجاد می‌کند.",
      nonverbalFa:
        "حالت صورت آرام و توجه‌دار (کمی جلو آوردن سر هنگام گوش دادن)، بدون عذرخواهی‌های پی‌درپی و عصبی؛ یک «Sorry» کوتاه همراه با «please» کاملاً کافی است.",
      persianContrastFa:
        "گاهی به‌خاطر رودربایستی یا نگرانی از مزاحمت، ترجیح می‌دهیم «بله، فهمیدم» بگوییم و بعد خودمان حدس بزنیم؛ در فرهنگ آمریکایی این کار دقیقاً برعکس انتظار است و پرسش روشن بسیار ارزشمندتر تلقی می‌شود.",
      exceptionsFa:
        "در تماس‌های تلفنی با مراکز شلوغ یا زمانی که فرد خیلی عجله دارد، بهتر است دقیقاً بگویید کدام بخش را نفهمیدید (مثلاً «Could you repeat the room number?») تا کمک سریع‌تر و دقیق‌تر باشد.",
      quiz: [
        {
          id: "a1-09-q1",
          promptEn: "A bank clerk gives you fast instructions about a form, and you didn't catch the last part. What should you do?",
          promptFa: "کارمند بانک دستورالعمل یک فرم را سریع می‌گوید و قسمت آخر را نمی‌فهمید. بهترین کار چیست؟",
          options: [
            {
              textEn: "Say politely, 'I'm not sure I understand the last part. Could you repeat that?'",
              isBest: true,
              feedbackFa: "عالی! دقیق، محترمانه و مانع از اشتباه در پر کردن فرم می‌شود.",
            },
            {
              textEn: "Smile, say 'Okay, thank you,' and guess what to write on the form.",
              isBest: false,
              feedbackFa: "تظاهر به فهمیدن باعث اشتباه و اتلاف وقت خودتان و کارمند می‌شود.",
            },
            {
              textEn: "Say loudly, 'What?! Speak clearly!'",
              isBest: false,
              feedbackFa: "«What?!» و لحن دستوری در فرهنگ آمریکایی تند و بی‌ادبانه به نظر می‌رسد.",
            },
          ],
        },
        {
          id: "a1-09-q2",
          promptEn: "You can't figure out how to use the ticket machine at a train station. How do you ask a station worker for help?",
          promptFa: "نمی‌دانید چطور از دستگاه بلیط ایستگاه قطار استفاده کنید. چطور از کارمند ایستگاه کمک می‌خواهید؟",
          options: [
            {
              textEn: "Excuse me, could you help me? I'm not sure how this ticket machine works.",
              isBest: true,
              feedbackFa: "کاملاً طبیعی و مؤدبانه! مشکل را روشن بیان می‌کند تا کارمند فوراً کمک کند.",
            },
            {
              textEn: "Fix this machine for me right now.",
              isBest: false,
              feedbackFa: "لحن دستوری دارد و مشکل را هم درست توضیح نمی‌دهد.",
            },
            {
              textEn: "Stand next to the machine hoping someone notices and offers help.",
              isBest: false,
              feedbackFa: "در فرهنگ آمریکایی کمک خواستن مستقیم و مؤدبانه کاملاً عادی و سریع‌تر است.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "در جملات درخواست کمک، لحن پایانی کمی بالارونده و نرم است تا سؤال محترمانه شنیده شود نه دستوری.",
      reductions: [
        {
          writtenEn: "Could you repeat that?",
          spokenLikeEn: "Couldja repeat that?",
          tipFa: "«Could you» به هم وصل می‌شود و تکیه روی «PEAT» در «repeat» است.",
        },
        {
          writtenEn: "I'm not sure I understand.",
          spokenLikeEn: "I'm not shur-I understand.",
          tipFa: "«sure I» پیوسته خوانده می‌شود و لحن نرم و آرام نگه داشته می‌شود.",
        },
        {
          writtenEn: "Could you help me?",
          spokenLikeEn: "Couldja help me?",
          tipFa: "کلمهٔ «help» واضح و با تکیهٔ ملایم ادا می‌شود.",
        },
      ],
      drillSentences: [
        "Excuse me, could you help me for a second?",
        "Sorry, could you repeat that a little slower?",
        "I'm not sure I understand—where is the Lost and Found?",
      ],
    },
    roleplay: {
      instructionFa:
        "درخواست کمک را در سه موقعیت واقعی تمرین کنید: گم کردن وسیله، نفهمیدن توضیح سریع و نیاز به راهنمایی با دستگاه یا فرم.",
      roles: [
        {
          id: "a1-09-r1",
          labelFa: "گم کردن وسیله در فروشگاه",
          toneFa: "آرام و مؤدبانه",
          scenarioPromptFa: "کیف پول یا چترتان را در فروشگاه جا گذاشته‌اید و به میز خدمات مراجعه می‌کنید.",
          turns: [
            {
              partnerEn: "Hi, how can I help you today?",
              hintFa: "با «Could you help me?» بگویید وسیله‌تان را گم کرده‌اید.",
              sampleReplyEn: "Hi, could you help me? I think I left my umbrella near the checkout.",
            },
            {
              partnerEn: "Let me check—is it a black one? Oh, customer service in the back might have it.",
              hintFa: "بگویید متوجه مسیر نشدید و مؤدبانه بخواهید تکرار کند.",
              sampleReplyEn: "I'm sorry, could you repeat that? I'm not sure I understand where to go.",
            },
            {
              partnerEn: "No problem! Go to the customer service desk right next to the exit.",
              hintFa: "تأیید کنید و تشکر نمایید.",
              sampleReplyEn: "Got it, right next to the exit. Thank you so much!",
            },
          ],
        },
        {
          id: "a1-09-r2",
          labelFa: "نفهمیدن توضیح همکار",
          toneFa: "صادقانه و حرفه‌ای",
          scenarioPromptFa: "همکارتان سریع دربارهٔ محل فایل یا اتاق جلسه توضیح داده و متوجه نشده‌اید.",
          turns: [
            {
              partnerEn: "Just drop the folder in room 4B before noon, okay?",
              hintFa: "صادقانه بگویید مطمئن نیستید درست فهمیدید و بخواهید تکرار کند.",
              sampleReplyEn: "Sorry, I'm not sure I understand. Could you repeat the room number?",
            },
            {
              partnerEn: "Sure! Room 4B—right across from the kitchen—before 12:00.",
              hintFa: "برای اطمینان خلاصه تکرار کنید و تشکر نمایید.",
              sampleReplyEn: "Room 4B across from the kitchen, before noon. Thanks for clarifying!",
            },
            {
              partnerEn: "Anytime! Let me know if you need anything else.",
              hintFa: "پاسخ کوتاه و مثبت بدهید.",
              sampleReplyEn: "Will do, appreciate it!",
            },
          ],
        },
        {
          id: "a1-09-r3",
          labelFa: "درخواست راهنمایی از کارمند ایستگاه",
          toneFa: "واضح و محترمانه",
          scenarioPromptFa: "دستگاه بلیط مترو کارتتان را قبول نمی‌کند و کمک می‌خواهید.",
          turns: [
            {
              partnerEn: "Hey there, need a hand?",
              hintFa: "با «Could you help me?» مشکل را کوتاه توضیح دهید.",
              sampleReplyEn: "Yes, please! Could you help me? My card isn't working on this machine.",
            },
            {
              partnerEn: "Oh, tap it on the blue circle on the right instead of inserting it.",
              hintFa: "اگر سریع بود بخواهید آرام‌تر بگوید یا نشان دهد.",
              sampleReplyEn: "Could you speak a little slower, please? Tap on the blue circle here?",
            },
            {
              partnerEn: "Yep, right there! See? All set.",
              hintFa: "با خوشحالی تشکر کنید.",
              sampleReplyEn: "Oh, that worked! Thank you so much!",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "سه مشکل واقعی (۱. گم کردن وسیله، ۲. نفهمیدن توضیح یک فرم، ۳. نیاز به راهنمایی با یک دستگاه) را برای سه فرد متفاوت (کارمند فروشگاه، منشی اداره و همکار) با صدای بلند توضیح دهید و در یکی از آن‌ها درخواست تکرار کنید.",
      targetMinutes: 7,
      checklistFa: [
        "در هر سه موقعیت با «Excuse me, could you help me?» شروع کردم.",
        "مشکل را در یک تا دو جملهٔ ساده و روشن توضیح دادم.",
        "حداقل یک بار از «Could you repeat that?» و «I'm not sure I understand» استفاده کردم.",
        "از تظاهر به فهمیدن پرهیز کردم و در پایان تشکر گرم داشتم.",
      ],
    },
    notebookTemplate: {
      situation: "درخواست کمک هنگام گم کردن وسیله، نفهمیدن توضیح یا نیاز به راهنمایی",
      relationship: "کارمند، مسئول اطلاعات، همکار یا عابر",
      goal: "حل دقیق مشکل با پرسش روشن و درخواست تکرار بدون خجالت",
      naturalPhrase: "Could you help me? / Could you repeat that? / I'm not sure I understand. / Could you speak a little slower, please?",
      tone: "آرام، محترمانه و صادقانه",
      nonverbal: "توجه کامل هنگام گوش دادن، تکان سر هنگام فهمیدن، بدون اضطراب یا عذرخواهی افراطی",
      impliedMeaning: "پرسیدن دوباره نشانهٔ مسئولیت‌پذیری و احترام به درستی کار است، نه ضعف زبانی.",
      culturalDifference: "در آمریکا شفافیت بر رودربایستی اولویت دارد؛ تظاهر به فهمیدن می‌تواند باعث مشکل جدی شود.",
      exceptionsAndDiversity: "در مکان‌های شلوغ بهتر است دقیقاً بخش نامفهوم (مثل عدد یا نام خیابان) را برای تکرار مشخص کنید.",
    },
  },
  {
    id: "a1-10",
    level: "A1",
    lessonNumber: 10,
    globalNumber: 10,
    subGroupFa: "حل مسئله و تعامل‌های خدماتی",
    titleFa: "مکالمه در فروشگاه و خدمات عمومی",
    titleEn: "Customer Service",
    culturalThemes: ["consumer-culture", "politeness", "work-culture"],
    situation: {
      settingFa: "میز خدمات مشتریان (Customer Service)، داروخانه، پست یا تماس تلفنی با فروشگاه",
      relationshipFa: "مشتری و کارمند خدمات مشتریان",
      goalFa: "پرسیدن دربارهٔ ساعت کاری، موجودی کالا، قیمت و درخواست بررسی از کارمند با الگوی کوتاه و دوستانهٔ خدمات آمریکا",
      summaryFa:
        "مریم با یک فروشگاه لوازم خانگی تماس می‌گیرد تا مطمئن شود امروز باز هستند و کتری برقی مورد نظرش را موجود دارند. کارمند با لحن دوستانه موجودی انبار را بررسی می‌کند.",
      dialogue: [
        {
          speaker: "Employee",
          roleFa: "کارمند فروشگاه",
          textEn: "Thank you for calling HomePlus! This is Ben. How can I help you?",
          translationFa: "ممنون از تماستون با هوم‌پلاس! بن صحبت می‌کنم. چطور می‌تونم کمکتون کنم؟",
          toneNoteFa: "الگوی استاندارد و خوش‌برخورد پاسخ‌گویی خدمات مشتریان در آمریکا.",
        },
        {
          speaker: "Maryam",
          roleFa: "مشتری",
          textEn: "Hi Ben! Are you open today, and what time do you close?",
          translationFa: "سلام بن! امروز باز هستید و ساعت چند می‌بندید؟",
          toneNoteFa: "خطاب کردن کارمند با اسمی که تازه گفته، ارتباط را دوستانه و مؤدبانه می‌کند.",
        },
        {
          speaker: "Employee",
          roleFa: "کارمند فروشگاه",
          textEn: "Yes, we're open until 8:00 PM tonight!",
          translationFa: "بله، امشب تا ساعت ۸ باز هستیم!",
          toneNoteFa: "پاسخ کوتاه، مثبت و شفاف.",
        },
        {
          speaker: "Maryam",
          roleFa: "مشتری",
          textEn: "Great! Do you have the silver electric kettle in stock? Could you check for me?",
          translationFa: "عالیه! کتری برقی نقره‌ای رو موجود دارید؟ می‌شه برام چک کنید؟",
          toneNoteFa: "«Could you check for me?» درخواست بسیار مؤدبانه برای بررسی سیستم یا انبار است.",
        },
        {
          speaker: "Employee",
          roleFa: "کارمند فروشگاه",
          textEn: "Sure, hold on one second... Yep, we have three left! I can hold one at the front desk if you'd like.",
          translationFa: "حتماً، یک لحظه گوشی دستتون باشه... بله، سه تا مونده! اگر بخواید می‌تونم یکی رو میز جلو براتون نگه دارم.",
          toneNoteFa: "ارائهٔ راه‌حل اضافی (مثل نگه داشتن کالا) بخشی از فرهنگ خدمات‌محور آمریکاست.",
        },
      ],
      observationQuestionFa:
        "کارمند فروشگاه با لحن بسیار دوستانه صحبت می‌کند؛ آیا این صمیمیت به معنی غیررسمی بودن کامل است یا همچنان باید پاسخ‌های مشتری کوتاه و مؤدبانه باشد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Are you open today?",
        meaningFa: "امروز باز هستید؟",
        toneFa: "ساده و پرکاربرد، به‌ویژه در تعطیلات و یکشنبه‌ها",
        impliedMeaningFa: "بسیاری از فروشگاه‌ها در تعطیلات رسمی ساعت کاری متفاوتی دارند؛ پرسیدن آن بسیار رایج است.",
        exampleEn: "Hi, are you open today for the holiday?",
      },
      {
        phraseEn: "Do you have this in stock?",
        meaningFa: "این کالا رو موجود دارید؟",
        toneFa: "طبیعی و دقیق در فروشگاه و تماس تلفنی",
        impliedMeaningFa: "وقتی قفسه خالی است یا قبل از رفتن به فروشگاه می‌پرسید، از این عبارت استفاده می‌کنید.",
        exampleEn: "Excuse me, do you have this blender in stock?",
      },
      {
        phraseEn: "Could you check for me?",
        meaningFa: "می‌تونید لطفاً برام بررسی کنید؟",
        toneFa: "بسیار مؤدبانه و محترمانه",
        impliedMeaningFa: "کارمند را محترمانه دعوت می‌کند در سیستم یا انبار (in the back) نگاه کند.",
        exampleEn: "I don't see my size here—could you check for me?",
      },
      {
        phraseEn: "What time do you close?",
        meaningFa: "ساعت چند می‌بندید؟",
        toneFa: "روزمره و کاربردی",
        impliedMeaningFa: "برای برنامه‌ریزی مراجعهٔ به‌موقع؛ رفتن به فروشگاه دو دقیقه قبل از بستن معمولاً ناخوشایند است.",
        exampleEn: "Thanks! And what time do you close on Sundays?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "خدمات مشتریان در آمریکا مبتنی بر الگوی دوستانه، سریع و راه‌حل‌محور است. کارکنان آموزش دیده‌اند با لبخند، نام کوچک و جملات مثبت («Of course!», «Happy to help!») پاسخ دهند و مشتری نیز با ادب، کوتاهی و تشکر متقابل برخورد می‌کند.",
      expectationsFa:
        "اگر مشکلی با کالا یا قیمت دارید، آرام و محترمانه توضیح دهید؛ داد زدن یا لحن تند معمولاً نتیجهٔ عکس می‌دهد. در پایان کار، شنیدن جملهٔ «Anything else I can help you with?» بسیار رایج است که با «No, that's all, thank you!» پاسخ داده می‌شود.",
      nonverbalFa:
        "صبر و آرامش در صف میز خدمات (Customer Service)، لبخند و تماس چشمی هنگام صحبت با کارمند و استفاده نکردن از تلفن همراه هنگام رسیدن نوبتتان.",
      persianContrastFa:
        "گاهی خوش‌برخوردی زیاد کارکنان خدمات در آمریکا («Have a wonderful day!») برای تازه‌واردان عجیب یا اغراق‌آمیز به نظر می‌رسد، اما این استاندارد حرفه‌ای خدمات است و پاسخ کوتاه و گرم بهترین واکنش به آن است.",
      exceptionsFa:
        "در ادارات دولتی شلوغ (مثل DMV یا پست) برخورد ممکن است رسمی‌تر و سریع‌تر از فروشگاه‌های خصوصی باشد، اما همان الگوی سؤال کوتاه، واضح و مؤدبانه همچنان بهترین نتیجه را می‌دهد.",
      quiz: [
        {
          id: "a1-10-q1",
          promptEn: "The shelf for your favorite cereal is empty. How do you ask a store worker if they have more?",
          promptFa: "قفسهٔ غلات مورد نظرتان خالی است. چطور از کارمند فروشگاه می‌پرسید آیا هنوز موجود دارند؟",
          options: [
            {
              textEn: "Excuse me, do you have more of this in stock? Could you check for me?",
              isBest: true,
              feedbackFa: "عالی! مؤدبانه، واضح و کاملاً هماهنگ با الگوی خدمات در آمریکا.",
            },
            {
              textEn: "Why is this shelf empty? Go to the back and bring me one.",
              isBest: false,
              feedbackFa: "لحن سرزنش‌آمیز و دستوری در محیط‌های خدماتی آمریکا بسیار نامناسب است.",
            },
            {
              textEn: "You have no food here!",
              isBest: false,
              feedbackFa: "هم غیرمؤدبانه است و هم مشخص نمی‌کند دنبال چه کالایی هستید.",
            },
          ],
        },
        {
          id: "a1-10-q2",
          promptEn: "A customer service agent finishes helping you and says, 'Is there anything else I can help you with today?'",
          promptFa: "کارمند خدمات کارتان را انجام داده و می‌پرسد: «Is there anything else I can help you with today?» چه پاسخی بدهید؟",
          options: [
            {
              textEn: "No, that's all! Thank you so much for your help.",
              isBest: true,
              feedbackFa: "کاملاً طبیعی، کوتاه و مؤدبانه!",
            },
            {
              textEn: "Hang up the phone immediately without saying anything.",
              isBest: false,
              feedbackFa: "قطع کردن بدون تشکر و خداحافظی بی‌ادبانه محسوب می‌شود.",
            },
            {
              textEn: "Why are you asking? I already told you my question.",
              isBest: false,
              feedbackFa: "این یک جملهٔ استاندارد ادب در پایان مکالمهٔ خدمات است، نه فراموشی کارمند.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "در مکالمات خدماتی و تلفنی، وضوح کلمات کلیدی (open, close, in stock, check) اهمیت زیادی دارد؛ لحن سؤالات بله/خیر در انتها کمی بالا می‌رود.",
      reductions: [
        {
          writtenEn: "Could you check for me?",
          spokenLikeEn: "Couldja check fer me?",
          tipFa: "«Could you» به «Couldja» و «for» به «fer» کوتاه می‌شود.",
        },
        {
          writtenEn: "Do you have this in stock?",
          spokenLikeEn: "D'ya have this in stock?",
          tipFa: "تکیه روی کلمهٔ «stock» در پایان جمله است.",
        },
        {
          writtenEn: "What time do you close?",
          spokenLikeEn: "Wha' time d'ya close?",
          tipFa: "«do you» سریع و نرم ادا می‌شود و «close» واضح گفته می‌شود.",
        },
      ],
      drillSentences: [
        "Hi, are you open today, and what time do you close?",
        "Excuse me, do you have this charger in stock?",
        "Could you check for me? Thank you so much!",
      ],
    },
    roleplay: {
      instructionFa:
        "بازی نقش مشتری و کارمند را در دو حالت (حضوری در فروشگاه و تماس تلفنی) تمرین کنید.",
      roles: [
        {
          id: "a1-10-r1",
          labelFa: "مشتری در فروشگاه (بررسی موجودی و قیمت)",
          toneFa: "دوستانه و مؤدبانه",
          scenarioPromptFa: "کالایی را روی قفسه پیدا نمی‌کنید و از کارمند کمک می‌خواهید.",
          turns: [
            {
              partnerEn: "Hi there! Can I help you with anything?",
              hintFa: "دربارهٔ موجودی یک کالا بپرسید و بخواهید برایتان چک کند.",
              sampleReplyEn: "Hi! Do you have this desk lamp in stock? Could you check for me?",
            },
            {
              partnerEn: "Let me look it up... Yes, we have two in the back! Let me grab one for you.",
              hintFa: "تشکر کنید و قیمت آن را هم بپرسید.",
              sampleReplyEn: "Thank you so much! Could you also check the price for me?",
            },
            {
              partnerEn: "It's $24.99. Anything else I can help you with today?",
              hintFa: "کوتاه بگویید همین کافی است و تشکر کنید.",
              sampleReplyEn: "No, that's all! I really appreciate your help.",
            },
          ],
        },
        {
          id: "a1-10-r2",
          labelFa: "کارمند خدمات (پاسخ به مشتری تلفنی)",
          toneFa: "خوش‌برخورد و راه‌حل‌محور",
          scenarioPromptFa: "این بار نقش کارمند فروشگاه را بازی کنید و به تماس یک مشتری پاسخ دهید.",
          turns: [
            {
              partnerEn: "Hi! Are you open today?",
              hintFa: "با خوش‌رویی تأیید کنید و ساعت بسته شدن را هم بگویید.",
              sampleReplyEn: "Hi! Yes, we're open today until 7:00 PM. How can I help you?",
            },
            {
              partnerEn: "Great! Do you have winter gloves in stock? Could you check for me?",
              hintFa: "کوتاه بخواهید صبر کند و سپس موجودی را اطلاع دهید.",
              sampleReplyEn: "Of course, one second please... Yes, we have plenty in stock in aisle 3!",
            },
            {
              partnerEn: "Awesome, I'll stop by around five. Thanks!",
              hintFa: "با جملهٔ دوستانهٔ پایانی بدرقه‌اش کنید.",
              sampleReplyEn: "Sounds great, see you then! Have a good day!",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک بازی نقش دوطرفه (مشتری و کارمند) طراحی و اجرا کنید که شامل پرسیدن ساعت کاری، موجودی کالا، درخواست بررسی و پایان مؤدبانهٔ مکالمه باشد.",
      targetMinutes: 6,
      checklistFa: [
        "در نقش مشتری از «Are you open today?»، «Do you have this in stock?» و «Could you check for me?» استفاده کردم.",
        "در نقش کارمند لحن دوستانه، کوتاه و راه‌حل‌محور داشتم.",
        "پاسخ‌های کوتاه و مؤدبانه در پایان مکالمه («No, that's all, thanks!») را تمرین کردم.",
        "از لحن دستوری یا گلایه‌آمیز پرهیز کردم.",
      ],
    },
    notebookTemplate: {
      situation: "تماس یا مراجعهٔ حضوری به فروشگاه و خدمات عمومی",
      relationship: "مشتری و کارمند خدمات مشتریان",
      goal: "گرفتن اطلاعات دقیق دربارهٔ ساعت کاری، قیمت و موجودی با تعامل خوش‌رو و کوتاه",
      naturalPhrase: "Are you open today? / What time do you close? / Do you have this in stock? / Could you check for me?",
      tone: "دوستانه، کوتاه، شفاف و مؤدبانه",
      nonverbal: "لبخند، رعایت صف، کنار گذاشتن گوشی هنگام صحبت با کارمند",
      impliedMeaning: "جملات گرم کارمند استاندارد خدمات حرفه‌ای است و برخورد محترمانهٔ مشتری کمک سریع‌تر می‌آورد.",
      culturalDifference: "در فرهنگ خدمات آمریکا، پاسخ‌گویی راه‌حل‌محور و ادب متقابل بسیار پررنگ است.",
      exceptionsAndDiversity: "در مراکز دولتی شلوغ لحن ممکن است کوتاه‌تر و رسمی‌تر از فروشگاه‌های خصوصی باشد.",
    },
  },
  {
    id: "a1-11",
    level: "A1",
    lessonNumber: 11,
    globalNumber: 11,
    subGroupFa: "گفت‌وگوهای روزمره و پایان ارتباط",
    titleFa: "هوا، فصل‌ها و برنامهٔ روزانه",
    titleEn: "Weather and Daily Plans",
    culturalThemes: ["social-relations", "regional-culture", "etiquette"],
    situation: {
      settingFa: "ورودی ساختمان، کافه یا پیام کوتاه صبحگاهی با دوست یا همکار",
      relationshipFa: "دوست یا همکار",
      goalFa: "شروع طبیعی مکالمهٔ غیررسمی با موضوع آب‌وهوا و ربط دادن آن به برنامه‌های روز یا فردا",
      summaryFa:
        "صبح یک روز سرد زمستانی در بوستون، دارا و دوستش کلوئی کنار ایستگاه قطار هم را می‌بینند. مکالمه با شوخی کوتاه دربارهٔ سرما شروع می‌شود و به برنامه‌های امروز و فردا می‌رسد.",
      dialogue: [
        {
          speaker: "Chloe",
          roleFa: "دوست",
          textEn: "Whoa, it's freezing outside today!",
          translationFa: "وای، امروز بیرون یخبندونه!",
          toneNoteFa: "«It's freezing» بسیار طبیعی‌تر و زنده‌تر از «It is very cold» است.",
        },
        {
          speaker: "Dara",
          roleFa: "دوست",
          textEn: "I know, right? Yesterday it was pretty warm, and now it's winter again!",
          translationFa: "آره واقعاً! دیروز هوا نسبتاً گرم بود، الان دوباره زمستون شده!",
          toneNoteFa: "«I know, right?» یکی از محبوب‌ترین عبارات تأیید غیررسمی در انگلیسی آمریکایی است.",
        },
        {
          speaker: "Chloe",
          roleFa: "دوست",
          textEn: "So, what are you up to today?",
          translationFa: "خب، امروز چیکارا می‌کنی / برنامه‌ت چیه؟",
          toneNoteFa: "عبارت بسیار رایج و صمیمی برای پرسیدن برنامهٔ روز یا آخر هفته.",
        },
        {
          speaker: "Dara",
          roleFa: "دوست",
          textEn: "I have class until two, then I'm going to study at home. Looks like it might snow later.",
          translationFa: "تا ساعت دو کلاس دارم، بعدش می‌رم خونه درس بخونم. به نظر می‌رسه بعداً برف بیاد.",
          toneNoteFa: "استفاده از «Looks like...» برای پیش‌بینی روزمرهٔ هوا بسیار آمریکایی است.",
        },
        {
          speaker: "Chloe",
          roleFa: "دوست",
          textEn: "Smart move! Stay warm, and let's grab coffee tomorrow if it clears up.",
          translationFa: "کار هوشمندانه‌ایه! گرم بپوش، اگر فردا هوا صاف شد بریم قهوه بخوریم.",
          toneNoteFa: "«Stay warm!» خداحافظی بسیار رایج و مهربانانه در روزهای سرد است.",
        },
      ],
      observationQuestionFa:
        "چگونه دارا و کلوئی از یک جملهٔ ساده دربارهٔ سرما خیلی طبیعی به پرسیدن دربارهٔ برنامهٔ امروز و قرار فردا رسیدند؟",
    },
    functionalPhrases: [
      {
        phraseEn: "It's freezing outside!",
        meaningFa: "بیرون یخبندونه / خیلی سرده!",
        toneFa: "غیررسمی و پرانرژی",
        impliedMeaningFa: "به‌معنای سرمای شدید است، حتی اگر دما دقیقاً زیر صفر نباشد.",
        exampleEn: "Grab your coat—it's freezing outside!",
      },
      {
        phraseEn: "It's pretty warm today.",
        meaningFa: "امروز هوا نسبتاً گرم و مطبوعه.",
        toneFa: "روزمره و طبیعی",
        impliedMeaningFa: "کلمهٔ «pretty» در انگلیسی آمریکایی یعنی «نسبتاً / خیلی» (معادل quite) و بسیار پرکاربرد است.",
        exampleEn: "It's pretty warm today, around 75 degrees.",
      },
      {
        phraseEn: "What are you up to today?",
        meaningFa: "امروز چیکارا می‌کنی؟ / برنامه‌ت چیه؟",
        toneFa: "صمیمی و راحت (عالی برای دوست و همکار)",
        impliedMeaningFa: "سؤالی دوستانه برای اطلاع از برنامهٔ روز یا عصر؛ پاسخ کوتاه و کلی کافی است.",
        exampleEn: "Hey! What are you up to today after work?",
      },
      {
        phraseEn: "Looks like it might rain later.",
        meaningFa: "به نظر میاد بعداً بارون بیاد.",
        toneFa: "غیررسمی و رایج",
        impliedMeaningFa: "به شکل طبیعی موضوع هوا را به انتخاب برنامه (مثل ماندن در خانه یا بردن چتر) وصل می‌کند.",
        exampleEn: "Take an umbrella—looks like it might rain later.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "آب‌وهوا پرکاربردترین موضوع شروع مکالمهٔ غیررسمی در آمریکاست، چون تجربهٔ مشترک همه است و هیچ بار خصوصی یا حساس ندارد. معمولاً بعد از دو جمله دربارهٔ هوا، مکالمه به شکل طبیعی به برنامه‌های روزانه یا آخر هفته هدایت می‌شود.",
      expectationsFa:
        "دقت کنید در آمریکا دما با فارنهایت (°F) بیان می‌شود نه سانتی‌گراد! برای نمونه ۷۰ درجهٔ فارنهایت هوای بهاری مطبوع است (حدود ۲۱ درجهٔ سانتی‌گراد)، ۳۲ درجه نقطهٔ انجماد است و ۹۰ درجه خیلی گرم است. دانستن حدود فارنهایت کمک می‌کند در مکالمات روزمره غافلگیر نشوید.",
      nonverbalFa:
        "حالت چهرهٔ هماهنگ با حس هوا (مثلاً جمع کردن شانه‌ها در سرما یا لبخند در روز آفتابی) مکالمه را زنده و طبیعی می‌کند.",
      persianContrastFa:
        "برای فارسی‌زبانان شنیدن «It's 70 degrees today» ممکن است ابتدا ترسناک به نظر برسد! همچنین در انگلیسی آمریکایی به جای «very cold» یا «very hot» بیشتر از عبارت‌های توصیفی مثل «freezing»، «chilly»، «pretty warm» و «boiling» استفاده می‌شود.",
      exceptionsFa:
        "آب‌وهوا در ایالت‌های مختلف آمریکا به‌شدت متفاوت است: در کالیفرنیای جنوبی تغییر هوا کم است و حتی کمی باران سوژهٔ صحبت می‌شود، در حالی که در میدوست (مثل شیکاگو) و شمال شرق، برف و باد بخش همیشگی گفت‌وگوی زمستانی است.",
      quiz: [
        {
          id: "a1-11-q1",
          promptEn: "Your coworker says, 'It's going to be 72 degrees and sunny tomorrow!' How should you react?",
          promptFa: "همکارتان می‌گوید: «فردا ۷۲ درجه و آفتابیه!» واکنش طبیعی در آمریکا چیست؟",
          options: [
            {
              textEn: "Oh nice! That's perfect weather for a walk.",
              isBest: true,
              feedbackFa: "عالی! ۷۲ درجهٔ فارنهایت یعنی حدود ۲۲ درجهٔ سانتی‌گراد—یک روز بسیار مطبوع و عالی!",
            },
            {
              textEn: "72 degrees?! That's dangerously hot—we will all melt!",
              isBest: false,
              feedbackFa: "این سوءتفاهم به‌خاطر سانتی‌گراد است؛ در فارنهایت ۷۲ درجه هوای بهاری عالی محسوب می‌شود.",
            },
            {
              textEn: "Better wear your heavy winter coat!",
              isBest: false,
              feedbackFa: "برای ۷۲ درجهٔ فارنهایت تی‌شرت یا لباس سبک مناسب است، نه پالتوی زمستانی.",
            },
          ],
        },
        {
          id: "a1-11-q2",
          promptEn: "A friend texts you on Saturday morning: 'Hey! What are you up to today?' What are they asking?",
          promptFa: "دوستتان صبح شنبه پیام می‌دهد: «Hey! What are you up to today?» منظورش چیست؟",
          options: [
            {
              textEn: "They are casually asking about your plans for the day.",
              isBest: true,
              feedbackFa: "درست است! یک راه صمیمی برای پرسیدن برنامهٔ امروز (و شاید پیشنهاد یک دیدار).",
            },
            {
              textEn: "They are asking what floor of the building you are on.",
              isBest: false,
              feedbackFa: "«up to» در اینجا یک اصطلاح به معنای «مشغول چه کاری هستی / برنامه‌ات چیست» است.",
            },
            {
              textEn: "They are accusing you of doing something wrong.",
              isBest: false,
              feedbackFa: "با لحن دوستانه این جمله کاملاً مثبت و صمیمی است.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "کلمات توصیفی هوا (freezing, pretty warm) با حس و تکیهٔ واضح ادا می‌شوند و عبارت «What are you up to» بسیار پیوسته و سریع خوانده می‌شود.",
      reductions: [
        {
          writtenEn: "What are you up to?",
          spokenLikeEn: "Whadda ya up to?",
          tipFa: "«What are you» در گفتار روزمره مثل «Whadda ya» شنیده می‌شود.",
        },
        {
          writtenEn: "It is pretty warm.",
          spokenLikeEn: "It's priddy warm.",
          tipFa: "«tt» در «pretty» نرم و شبیه «د» ادا می‌شود.",
        },
        {
          writtenEn: "Going to...",
          spokenLikeEn: "Gonna...",
          tipFa: "برای بیان برنامهٔ روزمره (I'm gonna go to the park)، «going to» تقریباً همیشه «gonna» تلفظ می‌شود.",
        },
      ],
      drillSentences: [
        "Whoa, it's freezing outside today!",
        "It's pretty warm today—what are you up to?",
        "Looks like it might rain tomorrow, so I'm gonna stay home.",
      ],
    },
    roleplay: {
      instructionFa:
        "گفت‌وگو دربارهٔ آب‌وهوا و برنامهٔ روزانه را با دو نقش (همکار در صبح و دوست برای آخر هفته) تمرین کنید.",
      roles: [
        {
          id: "a1-11-r1",
          labelFa: "همکار در صبح یک روز سرد",
          toneFa: "دوستانه و پرانرژی",
          scenarioPromptFa: "در ورودی دفتر با همکارتان دربارهٔ سرمای صبح و برنامهٔ بعد از کار صحبت می‌کنید.",
          turns: [
            {
              partnerEn: "Brrr! Can you believe how cold it is this morning?",
              hintFa: "با «It's freezing outside» هم‌نظر شوید.",
              sampleReplyEn: "I know, right? It's freezing outside today!",
            },
            {
              partnerEn: "Definitely! What are you up to today after work?",
              hintFa: "برنامهٔ ساده‌تان را بگویید و سؤال را برگردانید.",
              sampleReplyEn: "I'm gonna cook some hot soup and watch a movie. How about you?",
            },
            {
              partnerEn: "Probably the same! Stay warm out there.",
              hintFa: "کوتاه و گرم جواب بدهید.",
              sampleReplyEn: "Thanks, you too! Stay warm!",
            },
          ],
        },
        {
          id: "a1-11-r2",
          labelFa: "دوست در یک روز آفتابی و بهاری",
          toneFa: "صمیمی و راحت",
          scenarioPromptFa: "هوا گرم و خوب شده و با دوستتان دربارهٔ برنامهٔ امروز و فردا حرف می‌زنید.",
          turns: [
            {
              partnerEn: "Hey! It's pretty warm today, isn't it?",
              hintFa: "تأیید کنید و از دوستتان بپرسید امروز چه برنامه‌ای دارد.",
              sampleReplyEn: "Yeah, it's really nice out! What are you up to today?",
            },
            {
              partnerEn: "I'm going to the park this afternoon. What about tomorrow?",
              hintFa: "برنامهٔ فردا و وضعیت احتمالی هوا را بگویید.",
              sampleReplyEn: "Looks like it might rain tomorrow, so I'm planning to go to a museum.",
            },
            {
              partnerEn: "Oh, fun! Let me know if you want company!",
              hintFa: "با خوشحالی استقبال کنید.",
              sampleReplyEn: "Sure! I'll text you tonight.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک مکالمهٔ کوتاه (۴۵ تا ۶۰ ثانیه) دربارهٔ آب‌وهوای امروز و برنامهٔ فردایتان ضبط کنید و از عبارت‌های «It's freezing outside» یا «It's pretty warm today» و «What are you up to today?» استفاده کنید.",
      targetMinutes: 6,
      checklistFa: [
        "مکالمه را به‌طور طبیعی با یک نظر کوتاه دربارهٔ آب‌وهوا شروع کردم.",
        "از «What are you up to today?» برای پرسیدن برنامه استفاده کردم.",
        "برنامهٔ امروز و فردا را با توجه به هوا (مثلاً باران یا آفتاب) توضیح دادم.",
        "تلفظ طبیعی «pretty» و «gonna» را رعایت کردم.",
      ],
    },
    notebookTemplate: {
      situation: "گفت‌وگوی غیررسمی دربارهٔ هوا، فصل‌ها و برنامهٔ روزانه",
      relationship: "همکار یا دوست",
      goal: "شروع آسان مکالمه با موضوع هوا و انتقال طبیعی آن به برنامه‌های روز",
      naturalPhrase: "It's freezing outside. / It's pretty warm today. / What are you up to today? / Looks like it might rain.",
      tone: "صمیمی، سبک و روزمره",
      nonverbal: "لبخند یا واکنش طبیعی به سرما و گرما؛ لحن پرانرژی",
      impliedMeaning: "صحبت دربارهٔ هوا پل طبیعی برای پرسیدن برنامهٔ روزانه یا پیشنهاد قرار است.",
      culturalDifference: "دما در آمریکا با فارنهایت بیان می‌شود (۷۰°F معتدل و ۳۲°F یخبندان است) و توصیف‌هایی مثل freezing/chilly رایج‌ترند.",
      exceptionsAndDiversity: "تنوع آب‌وهوا در ایالت‌های آمریکا بسیار بالاست؛ در مناطق سرد «Stay warm» و در مناطق گرم «Stay cool» بسیار رایج است.",
    },
  },
  {
    id: "a1-12",
    level: "A1",
    lessonNumber: 12,
    globalNumber: 12,
    subGroupFa: "گفت‌وگوهای روزمره و پایان ارتباط",
    titleFa: "پایان دادن به مکالمه",
    titleEn: "Ending Conversations",
    culturalThemes: ["etiquette", "politeness", "time-planning"],
    situation: {
      settingFa: "راهروی محل کار، فروشگاه، دم در همسایه یا پایان یک گفت‌وگو با آشنای جدید",
      relationshipFa: "همکار، فروشنده، همسایه یا آشنای جدید",
      goalFa: "پایان دادن شفاف، گرم و مؤدبانه به مکالمه بدون احساس خجالت یا بی‌ادبی وقتی باید به کار بعدی برسید",
      summaryFa:
        "سهراب در یک رویداد محلی با آشنای جدیدی به نام هانا چند دقیقه صحبت کرده و حالا باید به اتوبوسش برسد. با یک علامت روشن و لحن گرم مکالمه را تمام می‌کند.",
      dialogue: [
        {
          speaker: "Sohrab",
          roleFa: "شرکت‌کننده",
          textEn: "Well, I've got to get going—my bus is in ten minutes.",
          translationFa: "خب، من دیگه باید برم—اتوبوسم ده دقیقهٔ دیگه‌ست.",
          toneNoteFa: "«Well, ...» و ذکر کوتاه دلیل، نشانهٔ واضح و محترمانهٔ پایان مکالمه است.",
        },
        {
          speaker: "Hannah",
          roleFa: "آشنای جدید",
          textEn: "Oh, of course! Don't miss it.",
          translationFa: "اوه حتماً! از دستش نده.",
          toneNoteFa: "در آمریکا طرف مقابل معمولاً بی‌معطلی و با درک کامل به برنامهٔ شما احترام می‌گذارد.",
        },
        {
          speaker: "Sohrab",
          roleFa: "شرکت‌کننده",
          textEn: "It was really nice talking to you, Hannah!",
          translationFa: "خیلی از هم‌صحبتی باهات خوشحال شدم هانا!",
          toneNoteFa: "جمع‌بندی گرم که حس مثبت گفت‌وگو را ماندگار می‌کند.",
        },
        {
          speaker: "Hannah",
          roleFa: "آشنای جدید",
          textEn: "You too, Sohrab! Have a good one, and see you around!",
          translationFa: "منم همین‌طور سهراب! روز خوبی داشته باشی، باز هم می‌بینمت!",
          toneNoteFa: "«Have a good one» یکی از پرکاربردترین خداحافظی‌های آمریکایی برای هر ساعتی از روز است.",
        },
        {
          speaker: "Sohrab",
          roleFa: "شرکت‌کننده",
          textEn: "Thanks, you too! Bye!",
          translationFa: "ممنون، تو هم همین‌طور! خداحافظ!",
          toneNoteFa: "پایان سریع بدون کش دادن مکالمه.",
        },
      ],
      observationQuestionFa:
        "چرا سهراب خیلی مستقیم گفت «I've got to get going» و هانا نه تنها ناراحت نشد، بلکه او را تشویق کرد که به اتوبوسش برسد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "It was nice talking to you.",
        meaningFa: "از هم‌صحبتی با شما خوشحال شدم.",
        toneFa: "گرم و مؤدبانه، مناسب همکار، همسایه و آشنای جدید",
        impliedMeaningFa: "به‌روشنی پیام می‌دهد مکالمه به پایان رسیده و تجربهٔ خوشایندی بوده است.",
        exampleEn: "Well, I should head back to my desk. It was nice talking to you!",
      },
      {
        phraseEn: "Have a good one!",
        meaningFa: "روز/عصر خوبی داشته باشی!",
        toneFa: "دوستانه، روزمره و بسیار آمریکایی (مناسب فروشنده، همسایه و همکار)",
        impliedMeaningFa: "کلمهٔ «one» به روز، عصر یا آخر هفته اشاره دارد و تقریباً در هر ساعتی قابل استفاده است.",
        exampleEn: "Thanks for the coffee! Have a good one!",
      },
      {
        phraseEn: "See you around!",
        meaningFa: "باز هم همو می‌بینیم!",
        toneFa: "صمیمی و سبک، مناسب همسایه، همکلاسی یا همکار",
        impliedMeaningFa: "به معنای تعیین قرار مشخص نیست؛ فقط یک خداحافظی دوستانه است.",
        exampleEn: "Alright, take care—see you around!",
      },
      {
        phraseEn: "I've got to get going.",
        meaningFa: "من دیگه باید برم.",
        toneFa: "طبیعی و محترمانه (در گفتار: I gotta get going)",
        impliedMeaningFa: "اعلام شفاف اینکه باید به کار بعدی برسید؛ همراه با لبخند هیچ‌گونه بی‌ادبی ندارد.",
        exampleEn: "Well, I've got to get going. I have a class at three.",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در فرهنگ آمریکایی، پایان دادن مستقیم و مؤدبانه به مکالمه برای رسیدن به کار بعدی کاملاً عادی است و بی‌ادبی تلقی نمی‌شود. فرمول طلایی سه‌مرحله‌ای است: ۱) نشانهٔ حرکت («Well, I've got to get going»)، ۲) جملهٔ مثبت («It was nice talking to you»)، ۳) خداحافظی کوتاه («Have a good one!»).",
      expectationsFa:
        "پس از گفتن جملهٔ خداحافظی، واقعاً حرکت کنید و موضوع جدیدی باز نکنید. همچنین عبارت‌هایی مثل «See you around» یا «We should get coffee sometime» اغلب خداحافظی دوستانه‌اند و الزاماً به معنای قرار قطعی نیستند مگر اینکه روز و ساعت تعیین شود.",
      nonverbalFa:
        "کمی عقب رفتن، برداشتن کیف یا نگاه کوتاه به ساعت پیش از گفتن «Well...»، و لبخند گرم و تکان دادن کوتاه دست در لحظهٔ جدا شدن.",
      persianContrastFa:
        "در ایران خداحافظی گاهی چندمرحله‌ای است و گفتن مستقیم «باید برم» ممکن است کمی خشک به نظر برسد؛ اما در آمریکا شفاف بودن دربارهٔ برنامهٔ بعدی و کوتاه نگه داشتن خداحافظی نشانهٔ پختگی اجتماعی و احترام به وقت هر دو طرف است.",
      exceptionsFa:
        "در برخی مناطق (مثل میدوست یا جنوب آمریکا) اصطلاحاً «Midwest goodbye» وجود دارد که در جمع‌های خانوادگی یا دوستان صمیمی خداحافظی ممکن است چند دقیقه طول بکشد؛ اما در محل کار، فروشگاه و با آشنایان جدید، پایان سریع و گرم استاندارد است.",
      quiz: [
        {
          id: "a1-12-q1",
          promptEn: "You've been chatting with a coworker by the coffee machine, and your meeting starts in 5 minutes. What should you say?",
          promptFa: "کنار دستگاه قهوه با همکارتان گپ می‌زنید و ۵ دقیقهٔ دیگر جلسه دارید. بهترین جمله چیست؟",
          options: [
            {
              textEn: "Well, I've got to get going—I have a meeting in five minutes. It was nice talking to you!",
              isBest: true,
              feedbackFa: "عالی! دقیقاً مطابق فرمول سه‌مرحله‌ای پایان محترمانه در فرهنگ آمریکایی است.",
            },
            {
              textEn: "Stay and keep talking until you are 10 minutes late to your meeting.",
              isBest: false,
              feedbackFa: "دیر رسیدن به جلسه به‌خاطر رودربایستی در محیط کار آمریکا غیرحرفه‌ای است.",
            },
            {
              textEn: "Just turn around and walk away while they are mid-sentence.",
              isBest: false,
              feedbackFa: "رفتن بدون علامت خداحافظی بی‌ادبانه است؛ همیشه یک جملهٔ گرم پایانی بگویید.",
            },
          ],
        },
        {
          id: "a1-12-q2",
          promptEn: "You finish paying at a neighborhood bakery and the cashier says, 'Have a good one!' What is the best reply?",
          promptFa: "در نانوایی محله پول را پرداخت کرده‌اید و صندوقدار می‌گوید: «Have a good one!» بهترین پاسخ چیست؟",
          options: [
            {
              textEn: "Thanks, you too!",
              isBest: true,
              feedbackFa: "ساده، گرم و صددرصد طبیعی!",
            },
            {
              textEn: "Have a good what? One bread?",
              isBest: false,
              feedbackFa: "«Have a good one» اصطلاح ثابت به معنای «روز خوبی داشته باشید» است.",
            },
            {
              textEn: "It was an honor doing business with you today, sir.",
              isBest: false,
              feedbackFa: "برای یک نانوایی محلی بیش از حد رسمی و کتابی است.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "کلمهٔ «Well» در شروع خداحافظی کمی کشیده می‌شود تا سیگنال پایان بدهد، و در گفتار روزمره «I've got to» تقریباً همیشه «I gotta» ادا می‌شود.",
      reductions: [
        {
          writtenEn: "I've got to get going.",
          spokenLikeEn: "I gotta get goin'.",
          tipFa: "«got to» به «gotta» کوتاه می‌شود و «g» آخر «going» حذف می‌گردد.",
        },
        {
          writtenEn: "Have a good one!",
          spokenLikeEn: "Hav-a good-one!",
          tipFa: "هر چهار کلمه روان به هم وصل می‌شوند و تکیه روی «good» است.",
        },
        {
          writtenEn: "See you around!",
          spokenLikeEn: "See ya 'round!",
          tipFa: "«you» به «ya» تبدیل می‌شود و صدای «a» در «around» بسیار کوتاه است.",
        },
      ],
      drillSentences: [
        "Well, I've got to get going—my class starts soon.",
        "It was really nice talking to you! See you around!",
        "Thanks so much! Have a good one!",
      ],
    },
    roleplay: {
      instructionFa:
        "سه سبک مختلف پایان دادن به مکالمه را تمرین کنید: فروشنده (خیلی کوتاه)، همکار/همسایه (گرم و سریع) و آشنای جدید (صمیمی و محترمانه).",
      roles: [
        {
          id: "a1-12-r1",
          labelFa: "خداحافظی با همکار پیش از جلسه",
          toneFa: "حرفه‌ای و گرم",
          scenarioPromptFa: "چند دقیقه با همکارتان گپ زدید و حالا باید به میزتان برگردید.",
          turns: [
            {
              partnerEn: "Yeah, that new coffee shop down the street is awesome!",
              hintFa: "کوتاه تأیید کنید و با «Well, I've got to get going» سیگنال پایان بدهید.",
              sampleReplyEn: "I'll definitely try it! Well, I've got to get going—I have a call at two.",
            },
            {
              partnerEn: "Oh sure, go ahead! Good luck with your call.",
              hintFa: "با «It was nice talking to you» مکالمه را گرم جمع‌بندی کنید.",
              sampleReplyEn: "Thanks! It was nice talking to you.",
            },
            {
              partnerEn: "You too! See you around.",
              hintFa: "خداحافظی کوتاه و مثبت بگویید.",
              sampleReplyEn: "See you around! Have a good one!",
            },
          ],
        },
        {
          id: "a1-12-r2",
          labelFa: "خداحافظی با فروشنده در کافه",
          toneFa: "سریع و خوش‌رو",
          scenarioPromptFa: "قهوه‌تان را گرفته‌اید و می‌خواهید کافه را ترک کنید.",
          turns: [
            {
              partnerEn: "Here's your latte! Anything else I can get you?",
              hintFa: "تشکر کنید و بگویید همین کافی است.",
              sampleReplyEn: "No, that's all—thank you so much!",
            },
            {
              partnerEn: "No problem! Have a good one!",
              hintFa: "آرزوی روز خوب را برگردانید.",
              sampleReplyEn: "Thanks, you too! Have a great day!",
            },
            {
              partnerEn: "Take care!",
              hintFa: "خداحافظی کوتاه نهایی بگویید.",
              sampleReplyEn: "Bye!",
            },
          ],
        },
        {
          id: "a1-12-r3",
          labelFa: "خداحافظی با آشنای جدید یا همسایه",
          toneFa: "صمیمی و راحت",
          scenarioPromptFa: "در پارک با یکی از همسایه‌ها یا آشنایان تازه صحبت کرده‌اید و می‌خواهید به خانه برگردید.",
          turns: [
            {
              partnerEn: "It's been such a nice afternoon out here.",
              hintFa: "تأیید کنید و دلیل کوتاه رفتنتان را بگویید.",
              sampleReplyEn: "It really has! Well, I've got to get going—I need to make dinner.",
            },
            {
              partnerEn: "Totally understand! It was really nice meeting you.",
              hintFa: "ابراز خوشحالی از هم‌صحبتی کنید و «See you around» بگویید.",
              sampleReplyEn: "It was nice talking to you too! See you around the neighborhood.",
            },
            {
              partnerEn: "For sure! Have a good evening!",
              hintFa: "خداحافظی گرم و کوتاه بگویید.",
              sampleReplyEn: "You too! Bye!",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "سه نوع پایان مکالمهٔ متفاوت اجرا و ضبط کنید: ۱) خداحافظی سریع با فروشنده، ۲) پایان دادن مؤدبانه به گپ با همکار برای رسیدن به جلسه، ۳) خداحافظی گرم با همسایه یا آشنای جدید.",
      targetMinutes: 6,
      checklistFa: [
        "در هر سه موقعیت لحن متناسب با رابطه را انتخاب کردم.",
        "برای رفتن به کار بعدی از «Well, I've got to get going» همراه با دلیل کوتاه استفاده کردم.",
        "از «It was nice talking to you»، «Have a good one» و «See you around» به‌درستی بهره بردم.",
        "بعد از جملهٔ خداحافظی مکالمه را طولانی و کش‌دار نکردم.",
      ],
    },
    notebookTemplate: {
      situation: "پایان دادن به مکالمه با همکار، فروشنده، همسایه یا آشنای جدید",
      relationship: "همکار، فروشنده، همسایه یا آشنای تازه",
      goal: "خروج مؤدبانه، شفاف و با حس خوب بدون رودربایستی اضافه",
      naturalPhrase: "Well, I've got to get going. / It was nice talking to you. / Have a good one! / See you around!",
      tone: "گرم، شفاف و بدون عذرخواهی افراطی",
      nonverbal: "کمی آماده شدن برای حرکت، لبخند و دست تکان دادن کوتاه",
      impliedMeaning: "پایان دادن به گفت‌وگو برای رسیدن به برنامهٔ بعدی نشانهٔ احترام به زمان است، نه بی‌ادبی.",
      culturalDifference: "برخلاف خداحافظی‌های چندمرحله‌ای در فارسی، در آمریکا یک جملهٔ گرم و خروج سریع طبیعی‌ترین شکل است.",
      exceptionsAndDiversity: "در جمع‌های خانوادگی یا دوستان صمیمی (به‌ویژه در میدوست) خداحافظی ممکن است کمی طولانی‌تر باشد.",
    },
  },
];

export const A1_CAPSTONE: CultureCapstoneProject = {
  id: "a1-capstone",
  level: "A1",
  titleFa: "مدیریت یک روز ساده در محیط آمریکایی",
  titleEn: "Managing a Simple Day in the U.S.",
  summaryFa:
    "در پروژهٔ پایانی سطح A1، مهارت‌های هر ۱۲ درس را در قالب یک روز واقعی در شهری آمریکایی به هم پیوند می‌دهید: از سلام صبحگاهی با همسایه و سفارش قهوه در کافه تا خرید اقلام ضروری، پرسیدن مسیر و هماهنگی ساعت، و در نهایت خداحافظی مؤدبانه در پایان روز.",
  durationFa: "۲۵ تا ۳۵ دقیقه (اجرای پیوستهٔ ۵ سناریو)",
  scenarios: [
    {
      id: "a1-cap-01",
      titleFa: "۱. سلام صبحگاهی با همسایه و صحبت کوتاه دربارهٔ هوا",
      settingFa: "راهروی آپارتمان یا جلوی در ساختمان، ساعت ۸:۳۰ صبح",
      rolesFa: "شما (همسایهٔ جدید) و همسایهٔ واحد بغلی",
      keyExpressionsEn: [
        "Hi! How are you?",
        "I'm your new neighbor.",
        "It's freezing outside / It's pretty warm today.",
        "How's your day going?",
      ],
      culturalFocusFa:
        "پاسخ کوتاه و مثبت به «How are you?»، معرفی با نام کوچک، استفاده از آب‌وهوا برای اسمال‌تاک و رعایت فاصلهٔ شخصی.",
      promptFa:
        "از آپارتمان بیرون می‌آیید و همسایه‌تان را می‌بینید. سلام کنید، کوتاه خود را معرفی کنید، دو جمله دربارهٔ هوا و برنامهٔ روزتان بگویید و دوستانه به راه بیفتید.",
    },
    {
      id: "a1-cap-02",
      titleFa: "۲. سفارش قهوه و صبحانه در کافهٔ محلی",
      settingFa: "پیشخوان کافهٔ شلوغ در مسیر کار یا کلاس",
      rolesFa: "شما (مشتری) و باریستا",
      keyExpressionsEn: [
        "Can I get a coffee, please?",
        "I'd like...",
        "To go, please.",
        "Can I pay by card?",
      ],
      culturalFocusFa:
        "سفارش مؤدبانه بدون «Give me»، پاسخ سریع به «For here or to go?» و پرداخت روان پای پیشخوان با ادب و لبخند.",
      promptFa:
        "نوبت شما پای پیشخوان است. یک نوشیدنی با سایز مشخص و یک خوراکی بیرون‌بر سفارش دهید، اگر سؤالی دربارهٔ شیر یا قیمت دارید بپرسید و با کارت پرداخت کنید.",
    },
    {
      id: "a1-cap-03",
      titleFa: "۳. خرید در فروشگاه و تعامل با خدمات مشتریان",
      settingFa: "فروشگاه لوازم ضروری یا لباس در زمان ناهار",
      rolesFa: "شما (مشتری) و کارمند فروشگاه",
      keyExpressionsEn: [
        "Thanks, I'm just looking.",
        "Where can I find...?",
        "Do you have this in stock?",
        "Could you check for me?",
      ],
      culturalFocusFa:
        "راحتی در گفتن «I'm just looking»، پرسش شفاف دربارهٔ مکان و موجودی کالا، و آگاهی از مالیات و رسید مرجوعی.",
      promptFa:
        "ابتدا به خوش‌آمدگویی فروشنده پاسخ دهید، سپس جای یک محصول را بپرسید، از کارمند بخواهید موجودی سایز یا مدل دیگری را چک کند و دربارهٔ قیمت و رسید بپرسید.",
    },
    {
      id: "a1-cap-04",
      titleFa: "۴. پرسیدن مسیر ایستگاه و هماهنگی ساعت قرار",
      settingFa: "پیاده‌رو نزدیک ایستگاه اتوبوس/مترو و یک تماس کوتاه برای قرار عصر",
      rolesFa: "شما (مسافر)، عابر/رانندهٔ اتوبوس و دوستتان",
      keyExpressionsEn: [
        "Excuse me, how do I get to...?",
        "Is this the right bus?",
        "Could you repeat that?",
        "Can we meet at...? / I'm running a few minutes late.",
      ],
      culturalFocusFa:
        "پرسش کوتاه از غریبه با «Excuse me»، جرئت درخواست تکرار هنگام نفهمیدن، و اطلاع‌رسانی سریع در صورت تأخیر.",
      promptFa:
        "از یک عابر مسیر نزدیک‌ترین ایستگاه را بپرسید و اگر سریع گفت بخواهید تکرار کند؛ از راننده بپرسید اتوبوس در ایستگاهتان توقف دارد یا نه، و به دوستتان خبر دهید ۵ دقیقه دیر می‌رسید یا ساعت قرار را تأیید کنید.",
    },
    {
      id: "a1-cap-05",
      titleFa: "۵. گپ کوتاه دربارهٔ خانواده/علایق و خداحافظی مؤدبانه",
      settingFa: "دیدار کوتاه عصرگاهی با یک همکلاسی یا آشنای جدید",
      rolesFa: "شما و همکلاسی یا آشنای تازه",
      keyExpressionsEn: [
        "I live with... / I enjoy...",
        "Well, I've got to get going.",
        "It was nice talking to you.",
        "Have a good one! / See you around!",
      ],
      culturalFocusFa:
        "حفظ حریم خصوصی در گفت‌وگوی شخصی و پایان دادن شفاف و گرم به مکالمه بدون رودربایستی اضافه.",
      promptFa:
        "کوتاه دربارهٔ محل زندگی و یکی از سرگرمی‌هایتان صحبت کنید، یک سؤال ایمن از طرف مقابل بپرسید و سپس برای رسیدن به برنامهٔ شب به‌طور محترمانه مکالمه را تمام کنید.",
    },
  ],
  checklistFa: [
    "در هر ۵ سناریو لحن را متناسب با رابطه (همسایه، باریستا، فروشنده، غریبه و آشنا) تنظیم کردم.",
    "در تمام درخواست‌ها از ساختارهای مؤدبانه (Can I get / Could you / please) استفاده کردم.",
    "در صورت نفهمیدن توضیح، به‌جای تظاهر به فهمیدن مؤدبانه درخواست تکرار کردم.",
    "نکات کلیدی فرهنگی (پاسخ کوتاه به How are you، آزادی I'm just looking، وقت‌شناسی و خداحافظی شفاف) را رعایت کردم.",
    "تمام ۵ سناریو را با صدای بلند اجرا کردم و نکات مهم را در دفترچهٔ فرهنگی خود ثبت نمودم.",
  ],
};
