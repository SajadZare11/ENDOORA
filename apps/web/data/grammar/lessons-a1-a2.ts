import type { GrammarLesson } from "./types";

export const A1_LESSONS: GrammarLesson[] = [
  {
    id: "a1-01",
    level: "A1",
    lessonNumber: 1,
    globalNumber: 1,
    titleFa: "ساختار پایهٔ جمله و فعل to be",
    titleEn: "Basic Sentence Structure & Verb 'to be'",
    subtopics: [
      "ترتیب کلمات در جملهٔ خبری: فاعل + فعل + مفعول یا مکمل",
      "فعل‌های am / is / are",
      "جملهٔ مثبت، منفی و سؤالی",
      "پاسخ کوتاه: Yes, I am / No, she isn't",
      "شکل کامل و مخفف فعل to be",
    ],
    recommendedMinutes: 60,
    formulaEn: "Subject + am / is / are + Complement | Am / Is / Are + Subject + ...?",
    usageAndLimitsFa:
      "فعل to be برای معرفی هویت، شغل، ملیت، سن، حالت و مکان به کار می‌رود. در انگلیسی جملهٔ خبری تقریباً همیشه با فاعل شروع می‌شود و فعل بلافاصله پس از آن می‌آید.",
    contrastAndExceptionsFa:
      "در پاسخ کوتاه مثبت هرگز از شکل مخفف استفاده نمی‌کنیم (Yes, I am — نه Yes, I'm). برای منفی کردن am فقط شکل I'm not طبیعی است.",
    examples: {
      affirmative: "She is a graphic designer, and we are from Shiraz.",
      negative: "He isn't tired today, and they aren't at home.",
      question: "Are you ready for the class? — Yes, I am.",
      noteFa: "در سؤال بله/خیر، am/is/are قبل از فاعل قرار می‌گیرد.",
    },
    commonMistake: {
      wrong: "She a doctor. / Yes, he's.",
      correct: "She is a doctor. / Yes, he is.",
      reasonFa: "در انگلیسی نمی‌توان فعل to be را حذف کرد و در پاسخ کوتاه مثبت نباید فعل را مخفف نوشت.",
    },
    preTest: {
      promptEn: "Choose the correct short answer: 'Are they in the library?'",
      options: ["Yes, they're.", "Yes, they are.", "Yes, are they.", "Yes, they is."],
      correctIndex: 1,
      explanationFa: "پاسخ کوتاه مثبت به شکل کامل نوشته می‌شود و برای they از are استفاده می‌کنیم.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "جای خالی را با شکل مناسب to be پر کنید.",
        promptEn: "My brother and I ___ students at the same university.",
        answerEn: "are",
        hintFa: "فاعل جمع است (My brother and I = we).",
      },
      {
        kind: "transform",
        instructionFa: "جملهٔ زیر را به حالت سؤالی تبدیل کنید.",
        promptEn: "Your keys are on the desk.",
        answerEn: "Are your keys on the desk?",
        hintFa: "فعل are را به ابتدای جمله منتقل کنید.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Is your parents at work?",
        correct: "Are your parents at work?",
        reasonFa: "parents جمع است، پس باید با Are تطابق داشته باشد.",
      },
      {
        wrong: "I amn't hungry right now.",
        correct: "I'm not hungry right now.",
        reasonFa: "شکل مخفف am not به‌صورت I'm not نوشته می‌شود.",
      },
    ],
    productionPromptFa:
      "در ۵ جمله خودتان، شغل یا رشته، شهر، حال امروز و یکی از دوستانتان را با am/is/are معرفی کنید و دو سؤال ساده هم بنویسید.",
    finalRecallPromptFa:
      "بدون نگاه به جزوه، جدول صرف am/is/are و قاعدهٔ پاسخ کوتاه مثبت را توضیح دهید و ۳ جملهٔ مثبت، منفی و سؤالی بسازید.",
  },
  {
    id: "a1-02",
    level: "A1",
    lessonNumber: 2,
    globalNumber: 2,
    titleFa: "ضمیرهای فاعلی و مفعولی",
    titleEn: "Subject & Object Pronouns",
    subtopics: [
      "Subject pronouns: I, you, he, she, it, we, they",
      "Object pronouns: me, you, him, her, it, us, them",
      "تفاوت جایگاه ضمیر فاعلی و مفعولی",
      "حذف نکردن فاعل در جمله‌های انگلیسی",
    ],
    recommendedMinutes: 60,
    formulaEn: "Subject Pronoun (I/he/she/they) + Verb + Object Pronoun (me/him/her/them)",
    usageAndLimitsFa:
      "ضمیر فاعلی پیش از فعل می‌آید و انجام‌دهندهٔ کار را نشان می‌دهد؛ ضمیر مفعولی پس از فعل یا حرف اضافه (to, for, with) قرار می‌گیرد.",
    contrastAndExceptionsFa:
      "برخلاف فارسی که فاعل در شناسهٔ فعل پنهان می‌شود، در انگلیسی فاعل (به‌ویژه It برای هوا، زمان و اشیا) هرگز حذف نمی‌شود.",
    examples: {
      affirmative: "They know us well, and we often call them.",
      negative: "She doesn't see him every morning.",
      question: "Can you help me with this box?",
      noteFa: "you و it در جایگاه فاعلی و مفعولی شکل یکسانی دارند.",
    },
    commonMistake: {
      wrong: "Is raining today. / Please send the file to I.",
      correct: "It is raining today. / Please send the file to me.",
      reasonFa: "جملهٔ انگلیسی نیاز به فاعل It دارد و بعد از حرف اضافهٔ to باید ضمیر مفعولی me بیاید.",
    },
    preTest: {
      promptEn: "Our teacher always explains the lesson clearly to ___.",
      options: ["we", "us", "our", "they"],
      correctIndex: 1,
      explanationFa: "پس از حرف اضافهٔ to باید ضمیر مفعولی us بیاید.",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "گزینهٔ درست را انتخاب کنید.",
        promptEn: "Sara is my colleague. ___ sits next to ___ in the office.",
        options: ["She / me", "Her / I", "She / I", "Her / me"],
        answerEn: "She / me",
        hintFa: "جای خالی اول فاعل و جای خالی دوم پس از حرف اضافهٔ to است.",
      },
      {
        kind: "fill",
        instructionFa: "ضمیر فاعلی مناسب را در جای خالی قرار دهید.",
        promptEn: "___ is very cold outside today.",
        answerEn: "It",
        hintFa: "برای بیان وضعیت هوا از فاعل صوری It استفاده می‌شود.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Me and Ali are in the same class.",
        correct: "Ali and I are in the same class.",
        reasonFa: "در جایگاه فاعل باید از ضمیر فاعلی I استفاده کرد.",
      },
      {
        wrong: "This bag is heavy. Can you carry?",
        correct: "This bag is heavy. Can you carry it?",
        reasonFa: "فعل carry مفعول می‌خواهد و باید ضمیر it را ذکر کرد.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ اعضای خانواده یا دوستان خود بنویسید که در هر جمله هم یک ضمیر فاعلی و هم یک ضمیر مفعولی به کار رفته باشد.",
    finalRecallPromptFa:
      "تمام ۷ ضمیر فاعلی و معادل مفعولی آن‌ها را از حفظ نام ببرید و توضیح دهید چرا در انگلیسی فاعل حذف نمی‌شود.",
  },
  {
    id: "a1-03",
    level: "A1",
    lessonNumber: 3,
    globalNumber: 3,
    titleFa: "اسم‌ها و جمع بستن",
    titleEn: "Singular, Plural & Basic Countable/Uncountable Nouns",
    subtopics: [
      "اسم مفرد و جمع",
      "جمع با s و es",
      "جمع‌های بی‌قاعده: children, men, women, people",
      "اسم‌های قابل‌شمارش و غیرقابل‌شمارش در سطح مقدماتی",
      "جمع‌های خاص و املای آن‌ها",
    ],
    recommendedMinutes: 60,
    formulaEn: "book → books | box → boxes | city → cities | child → children",
    usageAndLimitsFa:
      "بیشتر اسم‌های قابل‌شمارش با -s جمع بسته می‌شوند. اسم‌های مختوم به s, sh, ch, x, z پسوند -es می‌گیرند و حرف بی‌صدا + y به -ies تبدیل می‌شود.",
    contrastAndExceptionsFa:
      "اسم‌های غیرقابل‌شمارش مانند water، money، advice، information و bread شکل جمع با -s ندارند و همیشه با فعل مفرد می‌آیند.",
    examples: {
      affirmative: "Two women and three children are waiting near the buses.",
      negative: "We don't have much information about those cities.",
      question: "How many boxes are in the kitchen?",
      noteFa: "people، children، men و women بدون s جمع هستند.",
    },
    commonMistake: {
      wrong: "There are many peoples and childs here. / I need some advices.",
      correct: "There are many people and children here. / I need some advice.",
      reasonFa: "people و children جمع بی‌قاعده‌اند و advice غیرقابل‌شمارش است.",
    },
    preTest: {
      promptEn: "Which plural form is completely correct?",
      options: ["watchs", "knifes", "women", "informations"],
      correctIndex: 2,
      explanationFa: "جمع woman برابر women است؛ watches و knives درستند و information غیرقابل‌شمارش است.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "شکل جمع اسم داخل پرانتز را بنویسید.",
        promptEn: "There are four ___ (shelf) and ten ___ (story) in this room.",
        answerEn: "shelves / stories",
        hintFa: "f به ves و حرف بی‌صدا + y به ies تبدیل می‌شود.",
      },
      {
        kind: "choice",
        instructionFa: "کدام جمله از نظر شمارش‌پذیری درست است؟",
        promptEn: "Select the natural sentence:",
        options: [
          "The news are very exciting.",
          "The news is very exciting.",
          "We bought two breads.",
          "She gave me good advices.",
        ],
        answerEn: "The news is very exciting.",
        hintFa: "news با وجود s در ظاهر، اسم غیرقابل‌شمارش و مفرد است.",
      },
    ],
    errorCorrections: [
      {
        wrong: "The childrens are playing with their foots.",
        correct: "The children are playing with their feet.",
        reasonFa: "جمع child برابر children و جمع foot برابر feet است.",
      },
      {
        wrong: "I have two homework today.",
        correct: "I have two homework assignments today.",
        reasonFa: "homework غیرقابل‌شمارش است و عدد مستقیم قبل از آن نمی‌آید.",
      },
    ],
    productionPromptFa:
      "فهرستی از ۵ وسیلهٔ قابل‌شمارش (با شکل جمع) و ۳ اسم غیرقابل‌شمارش در خانهٔ خود را در ۵ جمله توصیف کنید.",
    finalRecallPromptFa:
      "قواعد املایی -es، -ies، -ves و ۵ جمع بی‌قاعده را بدون جزوه بیان کنید.",
  },
  {
    id: "a1-04",
    level: "A1",
    lessonNumber: 4,
    globalNumber: 4,
    titleFa: "حروف تعریف",
    titleEn: "Articles: a, an, the & Zero Article",
    subtopics: [
      "a و an",
      "the",
      "تفاوت کاربرد a/an با the",
      "کاربردهای ابتدایی بدون حرف تعریف",
      "استفاده از حروف تعریف در معرفی اشخاص و اشیا",
    ],
    recommendedMinutes: 60,
    formulaEn: "a + consonant sound | an + vowel sound | the + specific noun | Ø + plural/uncountable general",
    usageAndLimitsFa:
      "a/an برای اسم مفرد قابل‌شمارشِ نامشخص و در اولین اشاره به کار می‌رود. the برای اسم مشخصی است که گوینده و شنونده هر دو می‌دانند کدام مورد است.",
    contrastAndExceptionsFa:
      "معیار انتخاب a یا an صدای اول کلمه است نه حرف نوشتاری (an hour، a university). برای جمع‌ها و اسم‌های کلی (I like music / Cats are cute) حرف تعریف نمی‌آوریم.",
    examples: {
      affirmative: "I bought a notebook and an umbrella. The notebook is blue.",
      negative: "He isn't an engineer; he is a university teacher.",
      question: "Did you lock the front door?",
      noteFa: "در بار دوم اشاره به notebook، چون مشخص شده، از the استفاده می‌کنیم.",
    },
    commonMistake: {
      wrong: "She is teacher. / It takes a hour to get there.",
      correct: "She is a teacher. / It takes an hour to get there.",
      reasonFa: "پیش از شغل مفرد باید a/an آورد و h در hour صامت است پس با صدای مصوت شروع می‌شود.",
    },
    preTest: {
      promptEn: "Choose the correct pair: 'He waited for ___ hour near ___ university.'",
      options: ["a / an", "an / a", "an / an", "a / a"],
      correctIndex: 1,
      explanationFa: "hour با صدای مصوت (/aʊ/) شروع می‌شود (an) اما university با صدای /j/ (a).",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "جای خالی را با a، an، the یا - (بدون حرف تعریف) پر کنید.",
        promptEn: "I see ___ cat in the garden. ___ cat is sleeping under a tree.",
        answerEn: "a / The",
        hintFa: "اشارهٔ اول نامشخص و اشارهٔ دوم مشخص است.",
      },
      {
        kind: "choice",
        instructionFa: "جملهٔ درست را انتخاب کنید.",
        promptEn: "Which sentence expresses a general preference?",
        options: [
          "I love the coffee in general.",
          "I love coffee.",
          "I love a coffee in general.",
          "I love coffees.",
        ],
        answerEn: "I love coffee.",
        hintFa: "در بیان مفهوم کلی اسم‌های غیرقابل‌شمارش، حرف تعریف حذف می‌شود.",
      },
    ],
    errorCorrections: [
      {
        wrong: "My sister wants to be doctor.",
        correct: "My sister wants to be a doctor.",
        reasonFa: "در انگلیسی پیش از نام شغل به‌صورت مفرد حتماً a/an می‌آید.",
      },
      {
        wrong: "The sun rises in east.",
        correct: "The sun rises in the east.",
        reasonFa: "برای جهت‌های اصلی و پدیده‌های یکتا از the استفاده می‌شود.",
      },
    ],
    productionPromptFa:
      "اتاق یا محل کار خود را در ۵ جمله توصیف کنید و در دو جمله ابتدا شیئی را با a/an معرفی و سپس با the دربارهٔ آن توضیح دهید.",
    finalRecallPromptFa:
      "تفاوت a/an، the و حذف حرف تعریف را با مثال توضیح دهید و دو مثال از استثنای صدای اول (hour / university) بزنید.",
  },
  {
    id: "a1-05",
    level: "A1",
    lessonNumber: 5,
    globalNumber: 5,
    titleFa: "صفات ملکی و مالکیت",
    titleEn: "Possessive Adjectives, 's & Whose",
    subtopics: [
      "my, your, his, her, its, our, their",
      "مالکیت با 's و s'",
      "تفاوت its و it's",
      "سؤال با whose",
      "تفاوت صفت ملکی و ضمیر ملکی",
    ],
    recommendedMinutes: 60,
    formulaEn: "Possessive Adj + Noun | Singular Noun + 's | Plural -s + ' | Whose + Noun...?",
    usageAndLimitsFa:
      "صفات ملکی (my, your, his...) همیشه قبل از اسم می‌آیند، در حالی که ضمایر ملکی (mine, yours, hers...) به‌تنهایی جایگزین اسم می‌شوند.",
    contrastAndExceptionsFa:
      "its صفت ملکی برای غیرانسان است (The cat drank its milk) ولی it's مخفف it is یا it has است. برای جمع باقاعده مثل parents فقط آپاستروف پس از s می‌گذاریم: my parents' house.",
    examples: {
      affirmative: "That is Mina's laptop, and this bag is mine.",
      negative: "It's not our car; its color is different.",
      question: "Whose jacket is on the chair?",
      noteFa: "در جمع بی‌قاعده مانند children همچنان از 's استفاده می‌کنیم: children's books.",
    },
    commonMistake: {
      wrong: "The dog wagged it's tail. / This book is my.",
      correct: "The dog wagged its tail. / This book is mine.",
      reasonFa: "برای مالکیت از its (بدون آپاستروف) و بدون اسم از ضمیر ملکی mine استفاده می‌کنیم.",
    },
    preTest: {
      promptEn: "___ phone is ringing on the table?",
      options: ["Who's", "Whose", "Whom", "Who"],
      correctIndex: 1,
      explanationFa: "برای پرسش دربارهٔ مالکیت از Whose استفاده می‌کنیم؛ Who's مخفف Who is است.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "جای خالی را با its یا it's پر کنید.",
        promptEn: "Look at that café. ___ very cozy and ___ coffee is amazing.",
        answerEn: "It's / its",
        hintFa: "اولین مورد = It is و دومین مورد صفت ملکی است.",
      },
      {
        kind: "transform",
        instructionFa: "با استفاده از مالکیت 's یا s' کوتاه‌تر بنویسید.",
        promptEn: "The car of my parents is white.",
        answerEn: "My parents' car is white.",
        hintFa: "parents جمع مختوم به s است.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Who's keys are these?",
        correct: "Whose keys are these?",
        reasonFa: "برای پرسیدن مالک اشیا از Whose استفاده می‌شود.",
      },
      {
        wrong: "This is ours house.",
        correct: "This is our house.",
        reasonFa: "پیش از اسم باید صفت ملکی our بیاید نه ضمیر ملکی ours.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ وسایل اعضای خانواده و دوستانتان با استفاده از 's، s'، its و یک سؤال با Whose بنویسید.",
    finalRecallPromptFa:
      "تفاوت its/it's، صفت ملکی/ضمیر ملکی و جایگاه آپاستروف در اسم مفرد و جمع را توضیح دهید.",
  },
  {
    id: "a1-06",
    level: "A1",
    lessonNumber: 6,
    globalNumber: 6,
    titleFa: "اشاره به اشخاص و اشیا",
    titleEn: "Demonstratives (this/that/these/those) & one/ones",
    subtopics: [
      "this, that, these, those",
      "مفرد و جمع در اسم‌های اشاره",
      "نزدیک و دور",
      "تطبیق فعل و اسم اشاره",
      "one و ones در جایگزینی اسم، در حد مقدماتی",
    ],
    recommendedMinutes: 60,
    formulaEn: "this/that + singular + is | these/those + plural + are | the red one / the blue ones",
    usageAndLimitsFa:
      "this (نزدیک) و that (دور) برای مفرد، و these (نزدیک) و those (دور) برای جمع به کار می‌روند. برای پرهیز از تکرار اسم قابل‌شمارش از one (مفرد) و ones (جمع) استفاده می‌کنیم.",
    contrastAndExceptionsFa:
      "در مکالمهٔ تلفنی و معرفی افراد نیز از this استفاده می‌شود (This is Sara speaking / This is my brother).",
    examples: {
      affirmative: "These shoes are comfortable, but I prefer those black ones.",
      negative: "This shirt isn't my size; give me the larger one.",
      question: "Who is that man standing near the gate?",
      noteFa: "فعل همیشه با مفرد یا جمع بودن اسم اشاره تطابق دارد.",
    },
    commonMistake: {
      wrong: "This books are interesting. / I like the green shoes, not the red one.",
      correct: "These books are interesting. / I like the green shoes, not the red ones.",
      reasonFa: "books و shoes جمع هستند، بنابراین باید These و ones به کار برود.",
    },
    preTest: {
      promptEn: "Look at ___ mountains far away!",
      options: ["this", "that", "these", "those"],
      correctIndex: 3,
      explanationFa: "mountains جمع و دور است، پس those انتخاب درست است.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "جای خالی را با one یا ones پر کنید.",
        promptEn: "Which mug is yours? — The blue ___ on the top shelf.",
        answerEn: "one",
        hintFa: "mug مفرد است.",
      },
      {
        kind: "choice",
        instructionFa: "جملهٔ درست را انتخاب کنید.",
        promptEn: "Introducing a friend standing next to you:",
        options: [
          "These is my friend Reza.",
          "This is my friend Reza.",
          "Those is my friend Reza.",
          "That are my friend Reza.",
        ],
        answerEn: "This is my friend Reza.",
        hintFa: "معرفی فرد نزدیک با This is انجام می‌شود.",
      },
    ],
    errorCorrections: [
      {
        wrong: "That apples look very fresh.",
        correct: "Those apples look very fresh.",
        reasonFa: "apples جمع است و برای اشارهٔ دور باید Those به کار رود.",
      },
      {
        wrong: "These is my favorite photographs.",
        correct: "These are my favorite photographs.",
        reasonFa: "اسم اشارهٔ جمع These با فعل جمع are می‌آید.",
      },
    ],
    productionPromptFa:
      "در ۵ جمله اشیای نزدیک و دور در اتاق خود را با this/that/these/those مقایسه کنید و حداقل دو بار از one/ones استفاده کنید.",
    finalRecallPromptFa:
      "جدول ۴ حالتهٔ نزدیک/دور و مفرد/جمع را از حافظه بگویید و کاربرد one/ones را مثال بزنید.",
  },
  {
    id: "a1-07",
    level: "A1",
    lessonNumber: 7,
    globalNumber: 7,
    titleFa: "ساختار have و have got",
    titleEn: "Possession with 'have' and 'have got'",
    subtopics: [
      "مالکیت با have و have got",
      "شکل مثبت، منفی و سؤالی",
      "تفاوت have و has",
      "کاربرد have در خانواده، ویژگی‌ها و دارایی‌ها",
      "تفاوت کاربردهای have got و have",
    ],
    recommendedMinutes: 60,
    formulaEn: "S + have/has + N (Do/Does... have?) | S + have/has got + N (Have/Has... got?)",
    usageAndLimitsFa:
      "هر دو برای بیان مالکیت، روابط خانوادگی، ویژگی‌های ظاهری و بیماری‌های ساده به کار می‌روند. have در انگلیسی آمریکایی و رسمی رایج‌تر است و have got در مکالمهٔ بریتانیایی پرکاربرد است.",
    contrastAndExceptionsFa:
      "برای فعالیت‌هایی مثل صبحانه خوردن یا دوش گرفتن (have breakfast, have a shower) هرگز از have got استفاده نمی‌کنیم! همچنین در منفی/سؤالی کردن، دو ساختار را با هم قاطی نکنید.",
    examples: {
      affirmative: "She has two brothers, and she's got a great sense of humor.",
      negative: "I don't have a car. / I haven't got a car.",
      question: "Do you have time now? / Have you got a pen?",
      noteFa: "در پاسخ کوتاه: Yes, I do (برای have) و Yes, I have (برای have got).",
    },
    commonMistake: {
      wrong: "Do you have got a bike? / I have got breakfast at 7.",
      correct: "Have you got a bike? (or Do you have a bike?) / I have breakfast at 7.",
      reasonFa: "سؤال have got با Have ساخته می‌شود و برای وعده‌های غذایی فقط have به کار می‌رود.",
    },
    preTest: {
      promptEn: "Which question is grammatically correct?",
      options: [
        "Does she has a laptop?",
        "Has she got a laptop?",
        "Do she have a laptop?",
        "Has she a laptop got?",
      ],
      correctIndex: 1,
      explanationFa: "در ساختار have got فعل کمکی Has قبل از فاعل می‌آید و got پس از فاعل می‌ماند.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جمله را با ساختار don't/doesn't have منفی کنید.",
        promptEn: "He has a lot of free time.",
        answerEn: "He doesn't have a lot of free time.",
        hintFa: "بعد از doesn't شکل سادهٔ have می‌آید.",
      },
      {
        kind: "choice",
        instructionFa: "گزینهٔ درست را انتخاب کنید.",
        promptEn: "We usually ___ dinner at 8 p.m.",
        options: ["have got", "have", "has got", "having"],
        answerEn: "have",
        hintFa: "برای خوردن وعدهٔ غذایی از have got استفاده نمی‌شود.",
      },
    ],
    errorCorrections: [
      {
        wrong: "She haven't got any sisters.",
        correct: "She hasn't got any sisters.",
        reasonFa: "برای سوم‌شخص مفرد she باید از has/hasn't استفاده کرد.",
      },
      {
        wrong: "Does your apartment has a balcony?",
        correct: "Does your apartment have a balcony?",
        reasonFa: "پس از Does فعل اصلی به صورت ساده (have) می‌آید.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ خانواده، وسایل و ویژگی‌های خود بنویسید (۳ جمله با have و ۲ جمله با have got) و یک جمله هم با have برای کار روزمره (مثل have coffee).",
    finalRecallPromptFa:
      "تفاوت منفی و سؤالی کردن have با have got و موردی که have got مجاز نیست را توضیح دهید.",
  },
  {
    id: "a1-08",
    level: "A1",
    lessonNumber: 8,
    globalNumber: 8,
    titleFa: "ساختار there is و there are",
    titleEn: "Existential 'there is' and 'there are'",
    subtopics: [
      "وجود داشتن اشیا و اشخاص",
      "there is / there are در جملات مثبت، منفی و سؤالی",
      "there isn't any و there aren't any",
      "تفاوت there is با it is",
      "معرفی مکان و اشیای موجود در آن",
    ],
    recommendedMinutes: 60,
    formulaEn: "There is + singular/uncountable | There are + plural | Is/Are there ...?",
    usageAndLimitsFa:
      "برای بیان وجود داشتن چیزی یا کسی در یک مکان برای نخستین بار از there is / there are استفاده می‌کنیم. پس از معرفی آن چیز، برای توصیفش از it is / they are استفاده می‌کنیم.",
    contrastAndExceptionsFa:
      "در جملات منفی و سؤالی با اسم جمع یا غیرقابل‌شمارش معمولاً از any استفاده می‌شود: There isn't any milk / Are there any chairs?",
    examples: {
      affirmative: "There is a quiet café near my house. It is very cozy.",
      negative: "There isn't any sugar left, and there aren't any cups here.",
      question: "Are there any parks in your neighborhood?",
      noteFa: "there is را می‌توان به there's مخفف کرد ولی there are معمولاً در نوشتار رسمی مخفف نمی‌شود.",
    },
    commonMistake: {
      wrong: "Have a bank near here. / It is a book on the desk.",
      correct: "There is a bank near here. / There is a book on the desk.",
      reasonFa: "در انگلیسی برای «وجود دارد» هرگز از have یا it is استفاده نمی‌کنیم.",
    },
    preTest: {
      promptEn: "___ any milk in the fridge?",
      options: ["Are there", "Is there", "Have there", "Is it"],
      correctIndex: 1,
      explanationFa: "milk غیرقابل‌شمارش است، پس با Is there می‌آید.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "با there is / there are / it is کامل کنید.",
        promptEn: "___ a nice bookstore on this street. ___ open until 9 p.m.",
        answerEn: "There is / It is",
        hintFa: "جملهٔ اول وجود کتاب‌فروشی را اعلام و جملهٔ دوم آن را توصیف می‌کند.",
      },
      {
        kind: "transform",
        instructionFa: "جملهٔ زیر را با any منفی کنید.",
        promptEn: "There are some apples in the bowl.",
        answerEn: "There aren't any apples in the bowl.",
        hintFa: "در حالت منفی some به any تبدیل می‌شود.",
      },
    ],
    errorCorrections: [
      {
        wrong: "There is many students in the hall.",
        correct: "There are many students in the hall.",
        reasonFa: "students جمع است، پس باید There are به کار رود.",
      },
      {
        wrong: "In my city have three museums.",
        correct: "There are three museums in my city.",
        reasonFa: "ترجمهٔ تحت‌اللفظی فارسی «دارد» با have نادرست است؛ باید There are آورد.",
      },
    ],
    productionPromptFa:
      "محله یا اتاق مطالعهٔ خود را در ۵ جمله با there is، there are، there isn't any و it is توصیف کنید.",
    finalRecallPromptFa:
      "تفاوت there is با it is را با دو جملهٔ پیوسته توضیح دهید.",
  },
  {
    id: "a1-09",
    level: "A1",
    lessonNumber: 9,
    globalNumber: 9,
    titleFa: "حال ساده: جملات مثبت",
    titleEn: "Present Simple: Affirmative",
    subtopics: [
      "Present Simple",
      "کاربرد برای عادت‌ها، واقعیت‌ها و برنامه‌های معمول",
      "ساخت فعل برای he / she / it",
      "قواعد s و es و تغییر y به ies",
      "قیدهای زمان معمول",
    ],
    recommendedMinutes: 60,
    formulaEn: "I/You/We/They + V1 | He/She/It + V1 + -s/-es/-ies",
    usageAndLimitsFa:
      "حال ساده برای عادت‌های روزمره، واقعیت‌های علمی و ثابت، وضعیت‌های پایدار و برنامه‌های تکراری به کار می‌رود.",
    contrastAndExceptionsFa:
      "برای he/she/it: افعال مختوم به o, s, sh, ch, x پسوند -es می‌گیرند (goes, watches)، بی‌صدا + y به -ies تبدیل می‌شود (studies) اما باصدا + y فقط -s می‌گیرد (plays). شکل سوم‌شخص have برابر has است.",
    examples: {
      affirmative: "He wakes up at 6:30, studies English, and goes to work by bus.",
      negative: "Water boils at 100°C. (حقیقت علمی — همیشه مثبت و ثابت)",
      question: "Every morning, my sister drinks green tea.",
      noteFa: "فراموش کردن -s سوم‌شخص مفرد یکی از پرتکرارترین خطاهای سطح A1 است.",
    },
    commonMistake: {
      wrong: "My father work in a hospital and watchs the news.",
      correct: "My father works in a hospital and watches the news.",
      reasonFa: "فاعل سوم‌شخص مفرد است: work → works و watch → watches.",
    },
    preTest: {
      promptEn: "Nadia ___ English every evening and ___ a movie on Fridays.",
      options: ["study / watch", "studies / watches", "studys / watchs", "studies / watch"],
      correctIndex: 1,
      explanationFa: "study → studies (بی‌صدا + y) و watch → watches (مختوم به ch).",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "فعل‌های داخل پرانتز را برای he/she صرف کنید.",
        promptEn: "She ___ (have) a quick breakfast and ___ (carry) her laptop to work.",
        answerEn: "has / carries",
        hintFa: "have → has و carry → carries.",
      },
      {
        kind: "choice",
        instructionFa: "کدام گزینه از نظر املایی درست است؟",
        promptEn: "He ___ football every weekend.",
        options: ["plaies", "plays", "playes", "play"],
        answerEn: "plays",
        hintFa: "پیش از y حرف صدادار a وجود دارد، پس فقط s اضافه می‌شود.",
      },
    ],
    errorCorrections: [
      {
        wrong: "My friend live in Tabriz and teachs math.",
        correct: "My friend lives in Tabriz and teaches math.",
        reasonFa: "هر دو فعل سوم‌شخص مفرد هستند و teach با ch تمام می‌شود (teaches).",
      },
      {
        wrong: "The train leave at 8 a.m. every day.",
        correct: "The train leaves at 8 a.m. every day.",
        reasonFa: "the train معادل it است پس فعل leaves می‌شود.",
      },
    ],
    productionPromptFa:
      "برنامهٔ روزانهٔ یکی از اعضای خانواده یا دوستان خود را (با ضمیر he یا she) در ۵ تا ۶ جمله بنویسید.",
    finalRecallPromptFa:
      "۳ قاعدهٔ املایی افزودن s/es/ies را توضیح دهید و ۵ فعل با فاعل she صرف کنید.",
  },
  {
    id: "a1-10",
    level: "A1",
    lessonNumber: 10,
    globalNumber: 10,
    titleFa: "حال ساده: منفی و سؤالی",
    titleEn: "Present Simple: Negative & Questions",
    subtopics: [
      "do و does",
      "don't و doesn't",
      "ساخت سؤال بله/خیر",
      "سؤال با what, where, when, why, who, how",
      "پاسخ کوتاه و ترتیب کلمات در سؤال",
    ],
    recommendedMinutes: 60,
    formulaEn: "S + don't/doesn't + V1 | (Wh-) + do/does + S + V1?",
    usageAndLimitsFa:
      "برای منفی و سؤالی کردن تمام افعال اصلی در حال ساده (به‌جز to be) از فعل کمکی do/does استفاده می‌کنیم. ترتیب کلمات در سؤال: کلمهٔ پرسشی + do/does + فاعل + شکل سادهٔ فعل.",
    contrastAndExceptionsFa:
      "پس از does و doesn't، پسوند -s از فعل اصلی حذف می‌شود! (Does he like — نه Does he likes).",
    examples: {
      affirmative: "Where do you live, and what does your sister do?",
      negative: "He doesn't drink coffee, and we don't watch TV late.",
      question: "Does she work on Saturdays? — No, she doesn't.",
      noteFa: "در پاسخ کوتاه از همان فعل کمکی do/does استفاده می‌کنیم، نه از فعل اصلی.",
    },
    commonMistake: {
      wrong: "Where you live? / She doesn't likes spicy food.",
      correct: "Where do you live? / She doesn't like spicy food.",
      reasonFa: "در سؤال حال ساده فعل کمکی do لازم است و بعد از doesn't فعل ساده می‌آید.",
    },
    preTest: {
      promptEn: "Choose the correct question:",
      options: [
        "What time does the bank opens?",
        "What time the bank opens?",
        "What time does the bank open?",
        "What time do the bank open?",
      ],
      correctIndex: 2,
      explanationFa: "the bank مفرد است (does) و فعل اصلی بدون s می‌آید (open).",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جمله را به سؤال با Where تبدیل کنید.",
        promptEn: "She works in an architecture studio.",
        answerEn: "Where does she work?",
        hintFa: "Where + does + she + شکل سادهٔ فعل.",
      },
      {
        kind: "fill",
        instructionFa: "با don't یا doesn't کامل کنید.",
        promptEn: "This laptop ___ turn on, and I ___ know why.",
        answerEn: "doesn't / don't",
        hintFa: "this laptop = it → doesn't.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Do your brother plays guitar?",
        correct: "Does your brother play guitar?",
        reasonFa: "برای your brother (سوم‌شخص مفرد) از Does و فعل سادهٔ play استفاده می‌کنیم.",
      },
      {
        wrong: "Why you don't call him?",
        correct: "Why don't you call him?",
        reasonFa: "در جملهٔ سؤالی، فعل کمکی قبل از فاعل قرار می‌گیرد.",
      },
    ],
    productionPromptFa:
      "۵ سؤال برای مصاحبه با یک هم‌کلاسی (با what, where, when, why و یک سؤال بله/خیر) و ۳ جملهٔ منفی دربارهٔ عادت‌هایی که ندارید بنویسید.",
    finalRecallPromptFa:
      "الگوی ترتیب کلمات سؤال‌های Wh در حال ساده را بگویید و توضیح دهید پس از does چه اتفاقی برای فعل اصلی می‌افتد.",
  },
  {
    id: "a1-11",
    level: "A1",
    lessonNumber: 11,
    globalNumber: 11,
    titleFa: "قیدهای تکرار و بسامد",
    titleEn: "Adverbs & Expressions of Frequency",
    subtopics: [
      "always, usually, often, sometimes, rarely, never",
      "جایگاه قید پیش از فعل اصلی و پس از to be",
      "عبارت‌های once a week و every day",
      "تفاوت جایگاه قید در جمله‌های مختلف",
    ],
    recommendedMinutes: 60,
    formulaEn: "S + Adverb + Main Verb | S + to be + Adverb | Sentence + once a week / every day",
    usageAndLimitsFa:
      "قیدهای بسامد نشان می‌دهند یک کار چند وقت یک‌بار انجام می‌شود. جای استاندارد آن‌ها پیش از فعل اصلی و پس از فعل to be است.",
    contrastAndExceptionsFa:
      "عبارت‌های چندکلمه‌ای مانند every day، twice a week و on Mondays معمولاً در پایان جمله می‌آیند. با never هرگز don't/doesn't نمی‌آوریم (دو منفی در انگلیسی معیار غلط است).",
    examples: {
      affirmative: "I usually read before bed, and I am always on time.",
      negative: "She never eats fast food. (نه: doesn't never eat)",
      question: "How often do you exercise? — Three times a week.",
      noteFa: "sometimes و usually گاهی برای تأکید در ابتدای جمله نیز قرار می‌گیرند.",
    },
    commonMistake: {
      wrong: "He is late never. / I go always to the gym.",
      correct: "He is never late. / I always go to the gym.",
      reasonFa: "قید تکرار پس از is و پیش از فعل اصلی go قرار می‌گیرد.",
    },
    preTest: {
      promptEn: "Which sentence has the correct word order?",
      options: [
        "They are always friendly.",
        "They always are friendly.",
        "They friendly are always.",
        "Always they are friendly.",
      ],
      correctIndex: 0,
      explanationFa: "قید تکرار پس از فعل to be قرار می‌گیرد.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "قید داخل پرانتز را در جای درست جمله قرار دهید.",
        promptEn: "We drink tea after lunch. (usually)",
        answerEn: "We usually drink tea after lunch.",
        hintFa: "پیش از فعل اصلی drink.",
      },
      {
        kind: "choice",
        instructionFa: "جملهٔ درست را انتخاب کنید.",
        promptEn: "Choose the natural negative frequency sentence:",
        options: [
          "He doesn't never smoke.",
          "He never smokes.",
          "He smokes never.",
          "Never he doesn't smoke.",
        ],
        answerEn: "He never smokes.",
        hintFa: "never خودش بار منفی دارد و نیاز به doesn't ندارد.",
      },
    ],
    errorCorrections: [
      {
        wrong: "She visits her grandparents every a week.",
        correct: "She visits her grandparents every week. (or once a week)",
        reasonFa: "پس از every حرف تعریف a نمی‌آید.",
      },
      {
        wrong: "I don't rarely watch movies.",
        correct: "I rarely watch movies.",
        reasonFa: "rarely مفهوم نیمه‌منفی دارد و با don't ترکیب نمی‌شود.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ عادت‌های هفتگی خود با always, usually, sometimes, never و یک عبارت مانند twice a week بنویسید (حداقل یک جمله با فعل to be).",
    finalRecallPromptFa:
      "قانون جایگاه قید تکرار را با فعل اصلی، فعل to be و عبارت‌های چندکلمه‌ای مثل once a week توضیح دهید.",
  },
  {
    id: "a1-12",
    level: "A1",
    lessonNumber: 12,
    globalNumber: 12,
    titleFa: "حال استمراری",
    titleEn: "Present Continuous",
    subtopics: [
      "Present Continuous",
      "ساختار am/is/are + verb-ing",
      "قواعد اضافه کردن ing",
      "جملهٔ مثبت، منفی و سؤالی",
      "کاربرد برای اتفاق در حال وقوع و موقعیت موقت",
    ],
    recommendedMinutes: 60,
    formulaEn: "S + am/is/are + V-ing | S + am/is/are + not + V-ing | Am/Is/Are + S + V-ing?",
    usageAndLimitsFa:
      "برای کاری که دقیقاً در لحظهٔ صحبت در جریان است (right now) یا موقعیت‌های موقت در دورهٔ فعلی (this week / these days) به کار می‌رود.",
    contrastAndExceptionsFa:
      "قواعد املایی ing: حذف e ساکت (make → making)، دو برابر شدن حرف بی‌صدای پایانی در الگوی CVC تک‌هجایی (sit → sitting, run → running)، و تبدیل ie به y (lie → lying).",
    examples: {
      affirmative: "I am writing an email right now, and she is staying with her aunt this week.",
      negative: "They aren't listening to music at the moment.",
      question: "What are you cooking? It smells great!",
      noteFa: "هرگز فعل کمکی am/is/are را قبل از V-ing جا نیندازید.",
    },
    commonMistake: {
      wrong: "She working in the garden now. / He is writeing a letter.",
      correct: "She is working in the garden now. / He is writing a letter.",
      reasonFa: "ساختار حال استمراری به is نیاز دارد و e پایانی write قبل از ing حذف می‌شود.",
    },
    preTest: {
      promptEn: "Look! The children ___ in the yard.",
      options: ["runing", "are running", "is running", "running"],
      correctIndex: 1,
      explanationFa: "children جمع است (are) و در run حرف n دو برابر می‌شود (running).",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "جمله را با حال استمراری کامل کنید.",
        promptEn: "Please be quiet. The baby ___ (sleep) and I ___ (make) a phone call.",
        answerEn: "is sleeping / am making",
        hintFa: "e در make حذف می‌شود.",
      },
      {
        kind: "transform",
        instructionFa: "به شکل سؤالی تبدیل کنید.",
        promptEn: "They are waiting for the bus.",
        answerEn: "Are they waiting for the bus?",
        hintFa: "Are را پیش از they بیاورید.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Are you study for the exam right now?",
        correct: "Are you studying for the exam right now?",
        reasonFa: "پس از Are برای زمان استمراری باید V-ing بیاید.",
      },
      {
        wrong: "He is swiming in the pool.",
        correct: "He is swimming in the pool.",
        reasonFa: "swim الگوی CVC دارد و m دو برابر می‌شود.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ کارهایی که همین الان اطرافتان در حال وقوع است و کارهای موقتی که این هفته انجام می‌دهید بنویسید.",
    finalRecallPromptFa:
      "فرمول حال استمراری و ۳ قاعدهٔ املایی افزودن -ing را از حافظه توضیح دهید.",
  },
  {
    id: "a1-13",
    level: "A1",
    lessonNumber: 13,
    globalNumber: 13,
    titleFa: "تفاوت حال ساده و حال استمراری",
    titleEn: "Present Simple vs. Present Continuous",
    subtopics: [
      "عادت در برابر فعالیت در حال انجام",
      "تغییر معنی جمله با تغییر زمان",
      "عبارت‌های زمانی مانند now، usually، at the moment",
      "آشنایی مقدماتی با فعل‌های حالتی مانند know و like",
    ],
    recommendedMinutes: 60,
    formulaEn: "Routine/Fact → Present Simple | Now/Temporary → Present Continuous | Stative Verbs → Simple",
    usageAndLimitsFa:
      "حال ساده برای کارهای همیشگی و روتین (usually, every day) است؛ حال استمراری برای کارهای لحظه‌ای یا موقت (now, at the moment, today).",
    contrastAndExceptionsFa:
      "افعال حالتی (Stative verbs) مثل know، like، love، want، need، understand، believe معمولاً حالت استمراری نمی‌گیرند (I know the answer — نه I am knowing).",
    examples: {
      affirmative: "I usually drive to work, but today I am taking the metro.",
      negative: "She doesn't understand this word right now. (فعل حالتی)",
      question: "Do you work here, or are you just visiting today?",
      noteFa: "تغییر زمان، معنای جمله را از «شغل/عادت» به «اتفاق لحظه‌ای» تغییر می‌دهد.",
    },
    commonMistake: {
      wrong: "I am knowing him well. / Usually I am drinking tea in the morning.",
      correct: "I know him well. / Usually I drink tea in the morning.",
      reasonFa: "know فعل حالتی است و usually نشانهٔ عادت (حال ساده) است.",
    },
    preTest: {
      promptEn: "Ali ___ coffee every morning, but today he ___ tea.",
      options: ["is drinking / drinks", "drinks / is drinking", "drinks / drinks", "drink / is drinking"],
      correctIndex: 1,
      explanationFa: "every morning عادت است (drinks) و today موقعیت موقت (is drinking).",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "گزینهٔ صحیح را انتخاب کنید.",
        promptEn: "Excuse me, I ___ this grammar rule now.",
        options: ["am understanding", "understand", "understanding", "understands"],
        answerEn: "understand",
        hintFa: "understand یک فعل حالتی (stative) است.",
      },
      {
        kind: "fill",
        instructionFa: "زمان درست فعل را بنویسید.",
        promptEn: "Listen! Someone ___ (play) the piano. She always ___ (practice) at 6 p.m.",
        answerEn: "is playing / practices",
        hintFa: "Listen! نشانهٔ لحظهٔ حال و always نشانهٔ عادت است.",
      },
    ],
    errorCorrections: [
      {
        wrong: "She is wanting a new bicycle.",
        correct: "She wants a new bicycle.",
        reasonFa: "want فعل حالتی است و در حال استمراری به کار نمی‌رود.",
      },
      {
        wrong: "Look! It rains heavily outside.",
        correct: "Look! It is raining heavily outside.",
        reasonFa: "کلمهٔ Look! نشان می‌دهد باران همین لحظه در حال باریدن است.",
      },
    ],
    productionPromptFa:
      "۵ جفت جمله بنویسید که در هر جفت، عادت همیشگی خودتان (حال ساده) را با کار موقت امروزتان (حال استمراری) مقایسه کنید.",
    finalRecallPromptFa:
      "تفاوت حال ساده و حال استمراری را توضیح دهید و ۵ فعل حالتی را نام ببرید که معمولاً -ing نمی‌گیرند.",
  },
  {
    id: "a1-14",
    level: "A1",
    lessonNumber: 14,
    globalNumber: 14,
    titleFa: "توانایی، اجازه و درخواست ساده",
    titleEn: "Ability, Permission & Simple Requests with 'can'",
    subtopics: [
      "can و can't",
      "توانایی و ناتوانی",
      "درخواست اجازه",
      "درخواست مؤدبانهٔ ساده با can",
      "پاسخ مثبت و منفی به درخواست‌ها",
    ],
    recommendedMinutes: 60,
    formulaEn: "S + can/can't + V1 (bare infinitive) | Can + S + V1...?",
    usageAndLimitsFa:
      "فعل وجهی can برای بیان مهارت و توانایی، گرفتن یا دادن اجازه و درخواست ساده به کار می‌رود. برای تمام فاعل‌ها شکل یکسانی دارد.",
    contrastAndExceptionsFa:
      "پس از can هرگز to نمی‌آید و برای he/she/it هم s نمی‌گیرد (She can swim — نه She cans to swim). در سؤال و منفی به do/does نیاز نیست.",
    examples: {
      affirmative: "She can speak three languages, and you can park here.",
      negative: "I can't play the violin yet.",
      question: "Can I open the window? — Sure, go ahead. / Sorry, it's a bit cold.",
      noteFa: "برای پاسخ منفی مؤدبانه به درخواست معمولاً دلیل کوتاه می‌آوریم.",
    },
    commonMistake: {
      wrong: "He cans to drive. / Do you can help me?",
      correct: "He can drive. / Can you help me?",
      reasonFa: "can فعل وجهی است؛ نه s می‌گیرد، نه to و نه فعل کمکی do.",
    },
    preTest: {
      promptEn: "Choose the correct sentence:",
      options: [
        "She can to cook very well.",
        "Can you pass me the salt, please?",
        "Does he can swim?",
        "They cans speak French.",
      ],
      correctIndex: 1,
      explanationFa: "درخواست مؤدبانه با Can + subject + bare verb ساخته می‌شود.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "درخواست زیر را با can مؤدبانه بپرسید.",
        promptEn: "Borrow your dictionary.",
        answerEn: "Can I borrow your dictionary, please?",
        hintFa: "با Can I ... شروع کنید.",
      },
      {
        kind: "fill",
        instructionFa: "با can یا can't و فعل مناسب کامل کنید.",
        promptEn: "It's too dark in here. I ___ (see) anything.",
        answerEn: "can't see",
        hintFa: "به دلیل تاریکی، توانایی دیدن وجود ندارد.",
      },
    ],
    errorCorrections: [
      {
        wrong: "My brother can plays chess.",
        correct: "My brother can play chess.",
        reasonFa: "پس از can همیشه شکل سادهٔ فعل بدون s می‌آید.",
      },
      {
        wrong: "I don't can come tonight.",
        correct: "I can't come tonight.",
        reasonFa: "منفی can به‌صورت can't (یا cannot) است نه don't can.",
      },
    ],
    productionPromptFa:
      "۳ مهارت که بلدید (can)، ۲ کاری که هنوز بلد نیستید (can't) و ۲ درخواست اجازهٔ روزمره با پاسخ مؤدبانه بنویسید.",
    finalRecallPromptFa:
      "سه کاربرد اصلی can و دو خطای رایج فارسی‌زبانان پس از can را بدون جزوه توضیح دهید.",
  },
  {
    id: "a1-15",
    level: "A1",
    lessonNumber: 15,
    globalNumber: 15,
    titleFa: "دستور دادن و پیشنهاد ساده",
    titleEn: "Imperatives & Suggestions with 'Let's'",
    subtopics: [
      "Imperative sentences",
      "فعل در ابتدای جمله",
      "دستور مثبت و منفی با don't",
      "Let's برای پیشنهاد",
      "کاربردهای سادهٔ please",
    ],
    recommendedMinutes: 60,
    formulaEn: "V1 (+ Object)! | Don't + V1! | Let's (+ not) + V1!",
    usageAndLimitsFa:
      "جملهٔ امری برای دادن دستور، راهنمایی مسیر، دستور پخت و هشدار به کار می‌رود و بدون فاعل مستقیم با شکل سادهٔ فعل شروع می‌شود. برای پیشنهاد گروهی از Let's استفاده می‌کنیم.",
    contrastAndExceptionsFa:
      "افزودن please در ابتدا یا انتهای جملهٔ امری لحن را مؤدبانه‌تر می‌کند. منفی Let's برابر Let's not + V1 است.",
    examples: {
      affirmative: "Open your books to page ten, please. Let's start the activity.",
      negative: "Don't forget your passport! Let's not stay out too late.",
      question: "Let's take a short break, shall we?",
      noteFa: "فعل to be هم در جملهٔ امری به شکل سادهٔ Be می‌آید: Be careful! / Don't be late!",
    },
    commonMistake: {
      wrong: "No touch that wire! / Let's to go home.",
      correct: "Don't touch that wire! / Let's go home.",
      reasonFa: "امر منفی با Don't ساخته می‌شود و بعد از Let's حرف to نمی‌آید.",
    },
    preTest: {
      promptEn: "Choose the correct negative imperative:",
      options: ["Not be late!", "Don't be late!", "Doesn't be late!", "No be late!"],
      correctIndex: 1,
      explanationFa: "امر منفی حتی برای فعل be با Don't ساخته می‌شود.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "جمله‌های راهنما را با شکل امری کامل کنید.",
        promptEn: "___ (turn) left at the corner and ___ (not/miss) the green sign.",
        answerEn: "Turn / don't miss",
        hintFa: "امر مثبت با V1 و امر منفی با don't + V1.",
      },
      {
        kind: "transform",
        instructionFa: "پیشنهاد زیر را با Let's بنویسید.",
        promptEn: "We can practice speaking together.",
        answerEn: "Let's practice speaking together.",
        hintFa: "Let's + شکل سادهٔ فعل.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Please to sit down here.",
        correct: "Please sit down here.",
        reasonFa: "در جملهٔ امری پیش از فعل to نمی‌آوریم.",
      },
      {
        wrong: "Let's don't argue about this.",
        correct: "Let's not argue about this.",
        reasonFa: "شکل استاندارد منفی پیشنهاد گروهی Let's not + V1 است.",
      },
    ],
    productionPromptFa:
      "۳ دستورالعمل ساده برای یک مهمان در خانه (با please و don't) و ۲ پیشنهاد دوستانه با Let's بنویسید.",
    finalRecallPromptFa:
      "نحوهٔ ساخت امر مثبت، امر منفی و پیشنهاد مثبت/منفی با Let's را بدون جزوه بیان کنید.",
  },
  {
    id: "a1-16",
    level: "A1",
    lessonNumber: 16,
    globalNumber: 16,
    titleFa: "حروف اضافهٔ مکان و زمان",
    titleEn: "Prepositions of Place & Time",
    subtopics: [
      "in, on, at",
      "under, over, behind, in front of",
      "next to, between, near",
      "at 5 o'clock، on Monday، in July",
      "تفاوت حروف اضافهٔ مکان و زمان",
    ],
    recommendedMinutes: 60,
    formulaEn: "Time: at (clock/night) | on (days/dates) | in (months/years/seasons) — Place: in / on / at / next to / between",
    usageAndLimitsFa:
      "در زمان: at برای ساعت دقیق و لحظه (at 5 o'clock, at night)، on برای روز و تاریخ (on Monday, on May 3rd)، و in برای بازه‌های بزرگ‌تر (in July, in 2026, in the morning). در مکان: in (داخل فضای بسته/شهر)، on (روی سطح/خیابان)، at (نقطهٔ مشخص).",
    contrastAndExceptionsFa:
      "به استثناهای رایج دقت کنید: at night، at the weekend (UK) / on the weekend (US)، اما in the morning / in the afternoon / in the evening. پیش از this, next, last, every حرف اضافه نمی‌آوریم (next Monday — نه on next Monday).",
    examples: {
      affirmative: "The meeting is at 9 a.m. on Tuesday in Room 4.",
      negative: "The café isn't behind the bank; it's next to the pharmacy.",
      question: "Is the cat under the table or between the two chairs?",
      noteFa: "between معمولاً برای بین دو چیز به کار می‌رود.",
    },
    commonMistake: {
      wrong: "My birthday is in Friday. / We met on 7 o'clock.",
      correct: "My birthday is on Friday. / We met at 7 o'clock.",
      reasonFa: "برای روزهای هفته on و برای ساعت دقیق at استفاده می‌شود.",
    },
    preTest: {
      promptEn: "Our flight leaves ___ 6:30 a.m. ___ Monday ___ July.",
      options: ["at / on / in", "on / at / in", "in / on / at", "at / in / on"],
      correctIndex: 0,
      explanationFa: "ساعت → at، روز هفته → on، ماه → in.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "جای خالی را با in، on یا at پر کنید.",
        promptEn: "She studies ___ the morning, works ___ the office, and rests ___ night.",
        answerEn: "in / at / at",
        hintFa: "in the morning و at night الگوهای ثابت هستند.",
      },
      {
        kind: "choice",
        instructionFa: "حرف اضافهٔ مکان درست را انتخاب کنید.",
        promptEn: "The post office is ___ the bank and the bakery.",
        options: ["between", "under", "on", "at"],
        answerEn: "between",
        hintFa: "بین دو مکان از between استفاده می‌شود.",
      },
    ],
    errorCorrections: [
      {
        wrong: "See you in next Wednesday!",
        correct: "See you next Wednesday!",
        reasonFa: "پیش از next، last، this و every حرف اضافهٔ زمان نمی‌آوریم.",
      },
      {
        wrong: "The keys are on the drawer.",
        correct: "The keys are in the drawer.",
        reasonFa: "داخل کشو یک فضای بسته است، پس in درست است.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ زمان کلاس‌ها یا کارهای خود (با at, on, in) و مکان وسایل روی میزتان (با next to, between, under, in front of) بنویسید.",
    finalRecallPromptFa:
      "هرم زمانی at/on/in را با مثال توضیح دهید و بگویید چه زمانی پیش از روز هفته حرف اضافه نمی‌آوریم.",
  },
  {
    id: "a1-17",
    level: "A1",
    lessonNumber: 17,
    globalNumber: 17,
    titleFa: "صفات و قیدهای ساده",
    titleEn: "Basic Adjectives & Adverbs",
    subtopics: [
      "جایگاه صفت قبل از اسم و بعد از فعل‌های ربطی",
      "very و really",
      "تفاوت صفت و قید در مثال‌های ساده",
      "صفات توصیفی رایج",
      "ترتیب ابتدایی صفت و اسم",
    ],
    recommendedMinutes: 60,
    formulaEn: "Adjective + Noun | Linking Verb + Adjective | Action Verb + Adverb (-ly)",
    usageAndLimitsFa:
      "صفت اسم را توصیف می‌کند و در انگلیسی پیش از اسم (a quiet room) یا پس از فعل‌های ربطی مثل be/look/feel می‌آید. قید حالت چگونگی انجام فعل را توصیف می‌کند و اغلب با -ly ساخته می‌شود (carefully, slowly).",
    contrastAndExceptionsFa:
      "صفات در انگلیسی جمع بسته نمی‌شوند (red apples — نه reds apples). قیدِ good برابر well است و fast و hard در نقش صفت و قید شکل یکسانی دارند.",
    examples: {
      affirmative: "She is a really careful driver and always drives carefully.",
      negative: "This soup isn't very hot, and he doesn't speak loudly.",
      question: "Does your brother play the guitar well?",
      noteFa: "very و really پیش از صفت یا قید برای تشدید معنا قرار می‌گیرند.",
    },
    commonMistake: {
      wrong: "I bought a car new. / She sings very good.",
      correct: "I bought a new car. / She sings very well.",
      reasonFa: "در انگلیسی صفت قبل از اسم می‌آید و برای توصیف فعل sing باید قید well آورد.",
    },
    preTest: {
      promptEn: "He explained the solution very ___.",
      options: ["clear", "clearly", "clears", "clearer"],
      correctIndex: 1,
      explanationFa: "برای توصیف چگونگی انجام فعل explain به قید clearly نیاز است.",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "صفت یا قید درست را انتخاب کنید.",
        promptEn: "My sister is a ___ runner, and she runs really ___.",
        options: ["fast / fastly", "fast / fast", "fastly / fast", "faster / fastly"],
        answerEn: "fast / fast",
        hintFa: "کلمهٔ fastly در انگلیسی وجود ندارد؛ fast هم صفت است هم قید.",
      },
      {
        kind: "transform",
        instructionFa: "کلمات را با ترتیب درست مرتب کنید.",
        promptEn: "very / an / movie / it / interesting / is",
        answerEn: "It is a very interesting movie.",
        hintFa: "به تطابق a با very توجه کنید (a very interesting movie).",
      },
    ],
    errorCorrections: [
      {
        wrong: "These are nices photos.",
        correct: "These are nice photos.",
        reasonFa: "صفت در انگلیسی هرگز علامت جمع s نمی‌گیرد.",
      },
      {
        wrong: "You look happily today!",
        correct: "You look happy today!",
        reasonFa: "پس از فعل ربطی look (به معنای به نظر رسیدن) صفت می‌آید نه قید.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ دوستان یا محیط زندگی خود بنویسید که در آن‌ها هم صفت قبل از اسم و هم قید حالت (مانند well, slowly, carefully) به کار رفته باشد.",
    finalRecallPromptFa:
      "تفاوت جایگاه صفت و قید و ۳ قید بی‌قاعده (well, fast, hard) را بدون جزوه توضیح دهید.",
  },
  {
    id: "a1-18",
    level: "A1",
    lessonNumber: 18,
    globalNumber: 18,
    titleFa: "اتصال جمله‌ها و نگارش پایه",
    titleEn: "Connecting Sentences & Basic Writing Mechanics",
    subtopics: [
      "and, but, or, because",
      "اتصال دو جملهٔ ساده",
      "ترتیب کلمات در جمله",
      "حروف بزرگ، نقطه و علامت سؤال",
      "ساخت پاراگراف بسیار کوتاه",
      "مرور کامل زمان حال، to be، ضمایر و حروف تعریف",
    ],
    recommendedMinutes: 60,
    formulaEn: "Clause 1 + and / but / or / because + Clause 2",
    usageAndLimitsFa:
      "and برای اضافه کردن ایده، but برای تضاد، or برای انتخاب و because برای بیان دلیل به کار می‌روند. رعایت حروف بزرگ (آغاز جمله، ضمیر I، روزها، ماه‌ها و نام‌های خاص) و نقطه‌گذاری خوانایی متن را تضمین می‌کند.",
    contrastAndExceptionsFa:
      "در انگلیسی ضمیر I در هر جای جمله همیشه با حرف بزرگ نوشته می‌شود. بین دو جملهٔ مستقل بدون حرف ربط فقط کاما نگذارید؛ یا نقطه بگذارید یا از and/but استفاده کنید.",
    examples: {
      affirmative: "I love walking to work because the air is fresh, and I listen to podcasts.",
      negative: "She wants to join us, but she doesn't have time today.",
      question: "Do you prefer tea or coffee in the morning?",
      noteFa: "پیش از and و but هنگام اتصال دو جملهٔ کامل معمولاً یک کاما قرار می‌گیرد.",
    },
    commonMistake: {
      wrong: "i live in tehran, my sister lives in rasht",
      correct: "I live in Tehran, and my sister lives in Rasht.",
      reasonFa: "حروف بزرگ در I و نام شهرها، وجود حرف ربط and و نقطهٔ پایان جمله ضروری است.",
    },
    preTest: {
      promptEn: "We stayed indoors ___ it was raining heavily.",
      options: ["but", "or", "because", "and"],
      correctIndex: 2,
      explanationFa: "جملهٔ دوم علت ماندن در خانه را بیان می‌کند، پس because درست است.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "حرف ربط مناسب (and / but / or / because) را قرار دهید.",
        promptEn: "I study English every night ___ I want to travel, ___ sometimes I feel tired.",
        answerEn: "because / but",
        hintFa: "بخش اول علت است و بخش دوم تضاد.",
      },
      {
        kind: "transform",
        instructionFa: "جمله را از نظر حروف بزرگ و نقطه‌گذاری اصلاح کنید.",
        promptEn: "do you and ali play tennis on fridays",
        answerEn: "Do you and Ali play tennis on Fridays?",
        hintFa: "آغاز جمله، نام شخص، روز هفته و علامت سؤال را اصلاح کنید.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Because I am tired. I want to sleep.",
        correct: "I want to sleep because I am tired.",
        reasonFa: "بند because به‌تنهایی یک جملهٔ کامل نیست و باید به جملهٔ اصلی وصل شود.",
      },
      {
        wrong: "My name is sara and i am from iran.",
        correct: "My name is Sara, and I am from Iran.",
        reasonFa: "نام افراد، کشورها و ضمیر I همیشه با حرف بزرگ نوشته می‌شوند.",
      },
    ],
    productionPromptFa:
      "پاراگراف پایانی سطح A1 (۶۰ تا ۸۰ کلمه): خودتان، روتین روزانه و علایقتان را با استفاده از and، but، or، because، زمان حال ساده و حال استمراری بنویسید.",
    finalRecallPromptFa:
      "کاربرد ۴ حرف ربط پایه و ۴ قانون اصلی حروف بزرگ و نقطه‌گذاری در انگلیسی را بدون جزوه توضیح دهید.",
  },
];

export const A2_LESSONS: GrammarLesson[] = [
  {
    id: "a2-01",
    level: "A2",
    lessonNumber: 1,
    globalNumber: 19,
    titleFa: "گذشتهٔ فعل to be",
    titleEn: "Past Simple of 'to be' & 'there was/were'",
    subtopics: [
      "was و were",
      "جملهٔ مثبت، منفی و سؤالی",
      "پاسخ کوتاه",
      "there was و there were",
      "بیان موقعیت‌ها و شرایط گذشته",
    ],
    recommendedMinutes: 60,
    formulaEn: "I/He/She/It + was(n't) | You/We/They + were(n't) | There was/were ...",
    usageAndLimitsFa:
      "گذشتهٔ am/is برابر was و گذشتهٔ are برابر were است. برای توصیف مکان، وضعیت، احساسات و وجود اشیا در گذشته به کار می‌رود.",
    contrastAndExceptionsFa:
      "برای منفی و سؤالی کردن was/were هرگز از did استفاده نمی‌کنیم! (Were you home? — نه Did you were home?).",
    examples: {
      affirmative: "The concert was amazing, and there were hundreds of people.",
      negative: "She wasn't at the meeting, and there wasn't any traffic.",
      question: "Were you tired after the trip? — Yes, I was.",
      noteFa: "you چه مفرد و چه جمع باشد همیشه با were می‌آید.",
    },
    commonMistake: {
      wrong: "Did you were at school yesterday? / There was many cars.",
      correct: "Were you at school yesterday? / There were many cars.",
      reasonFa: "was/were بدون did سؤالی می‌شود و برای اسم جمع از there were استفاده می‌کنیم.",
    },
    preTest: {
      promptEn: "___ there a good restaurant near your old hotel?",
      options: ["Were", "Was", "Did", "Had"],
      correctIndex: 1,
      explanationFa: "a good restaurant مفرد است، پس Was there درست است.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "با was / wasn't / were / weren't کامل کنید.",
        promptEn: "The exams ___ difficult, so we ___ stressed at all.",
        answerEn: "weren't / weren't",
        hintFa: "هر دو فاعل جمع هستند و معنای جمله منفی است.",
      },
      {
        kind: "transform",
        instructionFa: "جمله را به سؤال بله/خیر تبدیل کنید.",
        promptEn: "There were two cafés on this street.",
        answerEn: "Were there two cafés on this street?",
        hintFa: "Were را پیش از there قرار دهید.",
      },
    ],
    errorCorrections: [
      {
        wrong: "My parents was very happy with the result.",
        correct: "My parents were very happy with the result.",
        reasonFa: "parents جمع است و با were می‌آید.",
      },
      {
        wrong: "He didn't was ready.",
        correct: "He wasn't ready.",
        reasonFa: "منفی was برابر wasn't است نه didn't was.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ آخرین سفر یا آخر هفتهٔ گذشتهٔ خود با استفاده از was، were، wasn't و there was/were بنویسید.",
    finalRecallPromptFa:
      "قانون صرف was/were و دلیل استفاده نکردن از did در کنار آن‌ها را توضیح دهید.",
  },
  {
    id: "a2-02",
    level: "A2",
    lessonNumber: 2,
    globalNumber: 20,
    titleFa: "گذشتهٔ ساده: افعال باقاعده",
    titleEn: "Past Simple: Regular Verbs (-ed)",
    subtopics: [
      "Past Simple",
      "اضافه کردن ed",
      "قواعد املایی افعال باقاعده",
      "تلفظ پسوند ed",
      "بیان اتفاقات تمام‌شده در گذشته",
    ],
    recommendedMinutes: 60,
    formulaEn: "S + Verb-ed (played / watched / studied / stopped)",
    usageAndLimitsFa:
      "گذشتهٔ ساده برای اتفاقاتی به کار می‌رود که در زمان مشخصی در گذشته شروع شده و تمام شده‌اند. افعال باقاعده برای تمام فاعل‌ها با افزودن -ed ساخته می‌شوند.",
    contrastAndExceptionsFa:
      "تلفظ -ed سه حالت دارد: /t/ پس از صداهای بی‌واک (worked, watched)، /d/ پس از صداهای واک‌دار (played, lived)، و /ɪd/ فقط پس از صدای t یا d (wanted, needed).",
    examples: {
      affirmative: "Yesterday I finished my project, cleaned my desk, and called my friend.",
      negative: "She stayed home and studied for two hours.",
      question: "Notice the spelling: plan → planned, carry → carried, dance → danced.",
      noteFa: "تلفظ /ɪd/ تنها پس از t و d رخ می‌دهد؛ worked یک‌هجایی است نه دوهجایی!",
    },
    commonMistake: {
      wrong: "He stoped the car and tryed to fix it.",
      correct: "He stopped the car and tried to fix it.",
      reasonFa: "stop الگوی CVC دارد (stopped) و در try حرف بی‌صدا + y به ied تبدیل می‌شود (tried).",
    },
    preTest: {
      promptEn: "In which verb is '-ed' pronounced as an extra syllable /ɪd/?",
      options: ["worked", "played", "decided", "watched"],
      correctIndex: 2,
      explanationFa: "فعل decide به صدای /d/ ختم می‌شود، پس decided به شکل /ɪd/ تلفظ می‌شود.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "شکل گذشتهٔ باقاعدهٔ افعال را بنویسید.",
        promptEn: "We ___ (visit) the museum and ___ (enjoy) every exhibit.",
        answerEn: "visited / enjoyed",
        hintFa: "در enjoy پیش از y مصوت o است پس y تغییر نمی‌کند.",
      },
      {
        kind: "choice",
        instructionFa: "املای درست را انتخاب کنید.",
        promptEn: "She ___ all the heavy bags upstairs.",
        options: ["carryed", "carried", "carred", "carryd"],
        answerEn: "carried",
        hintFa: "بی‌صدا + y → ied.",
      },
    ],
    errorCorrections: [
      {
        wrong: "They planed a surprise party last Friday.",
        correct: "They planned a surprise party last Friday.",
        reasonFa: "در فعل تک‌هجایی plan حرف n دو برابر می‌شود.",
      },
      {
        wrong: "She liveed in Isfahan five years ago.",
        correct: "She lived in Isfahan five years ago.",
        reasonFa: "افعال مختوم به e فقط d می‌گیرند.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ کارهایی که دیروز انجام دادید با حداقل ۵ فعل باقاعده بنویسید و تلفظ -ed هرکدام (/t/، /d/ یا /ɪd/) را مشخص کنید.",
    finalRecallPromptFa:
      "۳ قاعدهٔ املایی و ۳ حالت تلفظی پسوند -ed را بدون جزوه با مثال توضیح دهید.",
  },
  {
    id: "a2-03",
    level: "A2",
    lessonNumber: 3,
    globalNumber: 21,
    titleFa: "گذشتهٔ ساده: افعال بی‌قاعده",
    titleEn: "Past Simple: Irregular Verbs, Negatives & Questions",
    subtopics: [
      "شکل دوم افعال بی‌قاعده",
      "افعال پرکاربرد مانند went، saw، bought و took",
      "منفی با didn't",
      "سؤال با did",
      "استفاده از شکل سادهٔ فعل پس از did",
    ],
    recommendedMinutes: 60,
    formulaEn: "S + V2 (went/saw) | S + didn't + V1 | Did + S + V1?",
    usageAndLimitsFa:
      "افعال بی‌قاعده شکل دوم اختصاصی دارند (go → went, see → saw, buy → bought, take → took) که فقط در جملهٔ مثبت به کار می‌رود.",
    contrastAndExceptionsFa:
      "مهم‌ترین قانون: در جملهٔ منفی و سؤالی با did / didn't، فعل اصلی همیشه به شکل ساده (V1) برمی‌گردد! (Did you go? — نه Did you went?).",
    examples: {
      affirmative: "We went to the market, bought fresh fruit, and took the bus home.",
      negative: "He didn't see the message and didn't go to the party.",
      question: "Did you buy those tickets yesterday? — Yes, I did.",
      noteFa: "یادگیری افعال بی‌قاعده در گروه‌های هم‌وزن (buy/bring/think → bought/brought/thought) سرعت حفظ را دو برابر می‌کند.",
    },
    commonMistake: {
      wrong: "Did she went to work? / I didn't saw him.",
      correct: "Did she go to work? / I didn't see him.",
      reasonFa: "پس از did و didn't همیشه شکل سادهٔ فعل (go, see) به کار می‌رود.",
    },
    preTest: {
      promptEn: "Where ___ you ___ that jacket?",
      options: ["did / bought", "did / buy", "were / buy", "do / bought"],
      correctIndex: 1,
      explanationFa: "در سؤال گذشتهٔ ساده از did + فاعل + شکل سادهٔ فعل (buy) استفاده می‌شود.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "جمله‌ها را با گذشتهٔ ساده کامل کنید.",
        promptEn: "I ___ (write) the report last night, but I ___ (not/send) it yet.",
        answerEn: "wrote / didn't send",
        hintFa: "شکل دوم write برابر wrote است و منفی با didn't + V1 ساخته می‌شود.",
      },
      {
        kind: "transform",
        instructionFa: "جملهٔ زیر را به سؤال با What تبدیل کنید.",
        promptEn: "She bought a blue backpack.",
        answerEn: "What did she buy?",
        hintFa: "What + did + she + شکل سادهٔ buy.",
      },
    ],
    errorCorrections: [
      {
        wrong: "He didn't took his umbrella.",
        correct: "He didn't take his umbrella.",
        reasonFa: "پس از didn't باید شکل سادهٔ take بیاید.",
      },
      {
        wrong: "We goed to the beach and swimmed.",
        correct: "We went to the beach and swam.",
        reasonFa: "go و swim بی‌قاعده‌اند: went و swam.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ یک روز خاطره‌انگیز با افعال بی‌قاعده (مثبت، منفی با didn't و یک سؤال با did) بنویسید.",
    finalRecallPromptFa:
      "شکل دوم ۱۰ فعل بی‌قاعدهٔ پرکاربرد را از حافظه بگویید و قاعدهٔ فعل پس از did/didn't را توضیح دهید.",
  },
  {
    id: "a2-04",
    level: "A2",
    lessonNumber: 4,
    globalNumber: 22,
    titleFa: "قیدها و عبارات زمانی گذشته",
    titleEn: "Past Time Expressions & Sequencing",
    subtopics: [
      "yesterday، last week، ago، in 2020",
      "جایگاه عبارات زمانی",
      "ترتیب بیان چند اتفاق در گذشته",
      "تفاوت عبارت‌های زمان مشخص و نامشخص",
    ],
    recommendedMinutes: 60,
    formulaEn: "Past Simple + yesterday / last [week/night] / [duration] ago / in [year]",
    usageAndLimitsFa:
      "عبارت‌های زمان مشخص گذشته نشان می‌دهند اتفاق دقیقاً چه زمانی تمام شده است. معمولاً در پایان جمله (یا با کاما در آغاز جمله برای تأکید) قرار می‌گیرند.",
    contrastAndExceptionsFa:
      "پیش از yesterday و last هیچ حرف اضافه‌ای نمی‌آوریم (last night — نه in last night). کلمهٔ ago همیشه بعد از مدت زمان می‌آید (two days ago — نه ago two days).",
    examples: {
      affirmative: "First, I graduated in 2020. Two months later, I moved to a new city.",
      negative: "We didn't go out last night because it rained heavily.",
      question: "How long ago did you start learning English?",
      noteFa: "برای ترتیب زمانی داستان از first، then، after that و finally استفاده می‌کنیم.",
    },
    commonMistake: {
      wrong: "I saw him before three days. / We met in last week.",
      correct: "I saw him three days ago. / We met last week.",
      reasonFa: "برای «سه روز پیش» از three days ago استفاده می‌شود و قبل از last حرف اضافه نمی‌آید.",
    },
    preTest: {
      promptEn: "She left the office ___.",
      options: ["ago ten minutes", "ten minutes ago", "before ten minutes", "in ten minutes ago"],
      correctIndex: 1,
      explanationFa: "ago همیشه بلافاصله پس از مدت زمان می‌آید.",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "عبارت زمانی درست را انتخاب کنید.",
        promptEn: "We visited our relatives ___.",
        options: ["in last summer", "last summer", "at last summer", "on last summer"],
        answerEn: "last summer",
        hintFa: "پیش از last حرف اضافه نمی‌آید.",
      },
      {
        kind: "fill",
        instructionFa: "با in، ago یا last کامل کنید.",
        promptEn: "They opened this café ___ 2019, and I went there two weeks ___.",
        answerEn: "in / ago",
        hintFa: "قبل از سال in و پس از مدت زمان ago.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Yesterday night I watched a great documentary.",
        correct: "Last night I watched a great documentary.",
        reasonFa: "برای «دیشب» از last night استفاده می‌کنیم، نه yesterday night.",
      },
      {
        wrong: "I started this job since two years ago.",
        correct: "I started this job two years ago.",
        reasonFa: "since و ago با هم ترکیب نمی‌شوند.",
      },
    ],
    productionPromptFa:
      "۵ نقطهٔ مهم در زندگی یا ماه گذشتهٔ خود را با استفاده از in [year]، last ...، ago و ترتیب‌دهنده‌های first/then/finally روایت کنید.",
    finalRecallPromptFa:
      "تفاوت last night با yesterday evening و جایگاه ago را بدون جزوه توضیح دهید.",
  },
  {
    id: "a2-05",
    level: "A2",
    lessonNumber: 5,
    globalNumber: 23,
    titleFa: "گذشتهٔ استمراری",
    titleEn: "Past Continuous",
    subtopics: [
      "Past Continuous",
      "was/were + verb-ing",
      "جملهٔ مثبت، منفی و سؤالی",
      "کاربرد برای فعالیت در حال انجام در زمان گذشته",
      "قواعد املایی ing",
    ],
    recommendedMinutes: 60,
    formulaEn: "S + was/were + V-ing | S + wasn't/weren't + V-ing | Was/Were + S + V-ing?",
    usageAndLimitsFa:
      "گذشتهٔ استمراری برای توصیف فعالیتی به کار می‌رود که در لحظه یا بازه‌ای مشخص در گذشته در حال جریان بوده است (مثلاً ساعت ۸ دیشب) و نیز برای ترسیم فضای پس‌زمینهٔ یک داستان.",
    contrastAndExceptionsFa:
      "همانند حال استمراری، افعال حالتی مثل know، want و belong معمولاً در گذشتهٔ استمراری استفاده نمی‌شوند.",
    examples: {
      affirmative: "At 9 p.m. yesterday, I was reading a novel and my brother was studying.",
      negative: "They weren't paying attention during the announcement.",
      question: "What were you doing at 7 o'clock this morning?",
      noteFa: "تطابق was (مفرد) و were (جمع + you) اینجا هم الزامی است.",
    },
    commonMistake: {
      wrong: "We was walking home. / What you were doing?",
      correct: "We were walking home. / What were you doing?",
      reasonFa: "برای we از were استفاده می‌کنیم و در سؤال were قبل از فاعل می‌آید.",
    },
    preTest: {
      promptEn: "At midnight, the wind ___ loudly outside.",
      options: ["was blowing", "were blowing", "blowing", "was blow"],
      correctIndex: 0,
      explanationFa: "the wind مفرد است و ساختار گذشتهٔ استمراری was + V-ing می‌باشد.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "با گذشتهٔ استمراری کامل کنید.",
        promptEn: "At 4 p.m., Sara ___ (prepare) dinner and the kids ___ (draw) pictures.",
        answerEn: "was preparing / were drawing",
        hintFa: "e در prepare حذف می‌شود و kids جمع است.",
      },
      {
        kind: "transform",
        instructionFa: "جمله را منفی کنید.",
        promptEn: "He was driving too fast.",
        answerEn: "He wasn't driving too fast.",
        hintFa: "was → wasn't.",
      },
    ],
    errorCorrections: [
      {
        wrong: "She were sitting in the front row.",
        correct: "She was sitting in the front row.",
        reasonFa: "برای she باید was به کار رود.",
      },
      {
        wrong: "Was they waiting for us?",
        correct: "Were they waiting for us?",
        reasonFa: "برای they از Were استفاده می‌شود.",
      },
    ],
    productionPromptFa:
      "توصیف کنید دیروز ساعت ۸ صبح، ۲ بعدازظهر و ۹ شب خودتان و اطرافیانتان مشغول چه کاری بودید (۵ جمله).",
    finalRecallPromptFa:
      "کاربرد و ساختار مثبت، منفی و سؤالی گذشتهٔ استمراری را بدون جزوه توضیح دهید.",
  },
  {
    id: "a2-06",
    level: "A2",
    lessonNumber: 6,
    globalNumber: 24,
    titleFa: "تفاوت گذشتهٔ ساده و گذشتهٔ استمراری",
    titleEn: "Past Simple vs. Past Continuous (when / while)",
    subtopics: [
      "اتفاق کوتاه در برابر فعالیت ادامه‌دار",
      "کاربرد when و while",
      "ساخت جمله‌های روایی",
      "اتفاقی که فعالیت دیگری را قطع می‌کند",
    ],
    recommendedMinutes: 75,
    formulaEn: "Past Continuous (long action) + when + Past Simple (short interruption) | while + Past Continuous",
    usageAndLimitsFa:
      "گذشتهٔ ساده اتفاقی را نشان می‌دهد که در گذشته رخ داده و تمام شده است؛ گذشتهٔ استمراری فعالیتی را نشان می‌دهد که در زمان مشخصی در گذشته در جریان بوده است. وقتی یک اتفاق کوتاه، فعالیت ادامه‌داری را قطع می‌کند، هر دو زمان کنار هم می‌آیند.",
    contrastAndExceptionsFa:
      "پس از while معمولاً گذشتهٔ استمراری (فعالیت طولانی) و پس از when اغلب گذشتهٔ ساده (اتفاق کوتاه قطع‌کننده) می‌آید. اگر دو اتفاق کوتاه پشت سر هم رخ دهند، هر دو گذشتهٔ ساده هستند.",
    examples: {
      affirmative: "I was watching TV when my friend called. (تماس دوست اتفاق کوتاه و تماشای تلویزیون فعالیت ادامه‌دار است)",
      negative: "I watched TV last night. / I was watching TV at 8 p.m.",
      question: "What were you doing when the power went out?",
      noteFa: "این دقیقاً درس نمونهٔ اجرا در بخش ۸ برنامهٔ جامع گرامر است!",
    },
    commonMistake: {
      wrong: "I was see him yesterday. / When I arrived, they watched TV.",
      correct: "I saw him yesterday. / When I arrived, they were watching TV.",
      reasonFa: "پس از was/were فعل ساده نمی‌آید و فعالیت در حال جریان هنگام رسیدن باید استمراری باشد.",
    },
    preTest: {
      promptEn: "I ___ TV when my friend ___.",
      options: [
        "watched / was calling",
        "was watching / called",
        "was watch / called",
        "watched / called",
      ],
      correctIndex: 1,
      explanationFa: "تماشای تلویزیون فعالیت ادامه‌دار (was watching) و تماس دوست اتفاق کوتاه قطع‌کننده (called) است.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "بین Past Simple و Past Continuous انتخاب کنید.",
        promptEn: "While she ___ (walk) to the station, she ___ (find) a lost wallet.",
        answerEn: "was walking / found",
        hintFa: "پس از while فعالیت ادامه‌دار و پیدا کردن کیف پول اتفاق کوتاه است.",
      },
      {
        kind: "choice",
        instructionFa: "گزینهٔ درست را انتخاب کنید.",
        promptEn: "When the teacher entered the room, the students ___ quietly.",
        options: ["read", "were reading", "was reading", "are reading"],
        answerEn: "were reading",
        hintFa: "دانش‌آموزان پیش از ورود معلم مشغول خواندن بودند.",
      },
    ],
    errorCorrections: [
      {
        wrong: "I was see him yesterday.",
        correct: "I saw him yesterday.",
        reasonFa: "پس از was نمی‌توان شکل سادهٔ فعل آورد؛ این یک اتفاق تمام‌شده در گذشته است (Past Simple).",
      },
      {
        wrong: "When I arrived, they watched TV.",
        correct: "When I arrived, they were watching TV.",
        reasonFa: "تماشای تلویزیون فعالیتی بود که هنگام رسیدن من در جریان بود، پس گذشتهٔ استمراری لازم است.",
      },
      {
        wrong: "She were sleeping.",
        correct: "She was sleeping.",
        reasonFa: "برای ضمیر مفرد she باید was به کار رود نه were.",
      },
    ],
    productionPromptFa:
      "یک داستان ۱۲۰ تا ۱۵۰ کلمه‌ای دربارهٔ اتفاقی غیرمنتظره بنویسید و حداقل پنج بار از هر دو زمان Past Simple و Past Continuous استفاده کنید.",
    finalRecallPromptFa:
      "بدون نگاه به جزوه، قاعدهٔ تفاوت Past Simple و Past Continuous را در دو دقیقه توضیح دهید و پنج جملهٔ جدید بسازید.",
  },
  {
    id: "a2-07",
    level: "A2",
    lessonNumber: 7,
    globalNumber: 25,
    titleFa: "آینده با will",
    titleEn: "Future with 'will'",
    subtopics: [
      "will و won't",
      "پیش‌بینی و تصمیم لحظه‌ای",
      "قول دادن و پیشنهاد کمک",
      "سؤال با will",
      "تفاوت will با حال ساده در عبارت‌های زمانی آینده",
    ],
    recommendedMinutes: 60,
    formulaEn: "S + will / won't + V1 | Will + S + V1? | when/if + Present Simple, S + will + V1",
    usageAndLimitsFa:
      "will برای تصمیم‌های آنی و لحظه‌ای (I'll answer the phone)، پیش‌بینی‌های مبتنی بر نظر شخصی (I think it will rain)، قول دادن و پیشنهاد کمک به کار می‌رود.",
    contrastAndExceptionsFa:
      "در بندهای زمانی آینده (پس از when, before, after, as soon as) هرگز will نمی‌آوریم بلکه از حال ساده استفاده می‌کنیم: I'll call you when I arrive.",
    examples: {
      affirmative: "Don't worry, I'll help you carry those bags.",
      negative: "I won't forget your birthday, I promise.",
      question: "Will people live on Mars in 2050?",
      noteFa: "منفی will برابر won't است و بعد از آن شکل سادهٔ فعل بدون to می‌آید.",
    },
    commonMistake: {
      wrong: "I will call you when I will get home. / She will goes tomorrow.",
      correct: "I will call you when I get home. / She will go tomorrow.",
      reasonFa: "پس از when در زمان آینده حال ساده می‌آید و پس از will فعل بدون s است.",
    },
    preTest: {
      promptEn: "The phone is ringing! — Okay, I ___ it.",
      options: ["am going to answer", "will answer", "answer", "answered"],
      correctIndex: 1,
      explanationFa: "تصمیم لحظه‌ای در زمان صحبت با will بیان می‌شود.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "جمله را با will و زمان مناسب بند زمانی کامل کنید.",
        promptEn: "She ___ (send) the email as soon as she ___ (finish) the report.",
        answerEn: "will send / finishes",
        hintFa: "پس از as soon as حال ساده می‌آید.",
      },
      {
        kind: "transform",
        instructionFa: "قول زیر را با won't بنویسید.",
        promptEn: "I promise not to tell anyone your secret.",
        answerEn: "I promise I won't tell anyone your secret.",
        hintFa: "won't + tell.",
      },
    ],
    errorCorrections: [
      {
        wrong: "He will to arrive at noon.",
        correct: "He will arrive at noon.",
        reasonFa: "پس از فعل وجهی will حرف to نمی‌آید.",
      },
      {
        wrong: "I won't be late when I will leave early.",
        correct: "I won't be late if/when I leave early.",
        reasonFa: "در بند زمانی/شرطی آینده از حال ساده استفاده می‌کنیم.",
      },
    ],
    productionPromptFa:
      "۵ جمله بنویسید: یک تصمیم لحظه‌ای، یک پیش‌بینی دربارهٔ آینده، یک قول، یک پیشنهاد کمک و یک جمله با when + حال ساده.",
    finalRecallPromptFa:
      "۴ کاربرد اصلی will و قانون عبارت‌های زمانی آینده را بدون جزوه بیان کنید.",
  },
  {
    id: "a2-08",
    level: "A2",
    lessonNumber: 8,
    globalNumber: 26,
    titleFa: "آینده با be going to",
    titleEn: "Future with 'be going to'",
    subtopics: [
      "ساختار am/is/are going to",
      "برنامه و قصد قبلی",
      "پیش‌بینی بر اساس شواهد",
      "جملهٔ مثبت، منفی و سؤالی",
      "تفاوت ابتدایی will و going to",
    ],
    recommendedMinutes: 60,
    formulaEn: "S + am/is/are + going to + V1 | Am/Is/Are + S + going to + V1?",
    usageAndLimitsFa:
      "be going to دو کاربرد کلیدی دارد: ۱) برنامه و قصدی که از قبل تصمیمش را گرفته‌ایم؛ ۲) پیش‌بینی آینده بر اساس شواهد قابل مشاهده در لحظهٔ حال (مثل ابرهای سیاه در آسمان).",
    contrastAndExceptionsFa:
      "تفاوت با will: اگر همین لحظه تصمیم گرفتید → will؛ اگر از قبل قصد و برنامه داشتید → be going to. در نوشتار رسمی از gonna پرهیز کنید.",
    examples: {
      affirmative: "Look at those dark clouds! It is going to rain soon.",
      negative: "We aren't going to buy a new car this year.",
      question: "What are you going to study next semester?",
      noteFa: "فراموش نکنید که am/is/are بخش ضروری ساختار است.",
    },
    commonMistake: {
      wrong: "I going to visit my uncle. / Look out! The glass will fall!",
      correct: "I am going to visit my uncle. / Look out! The glass is going to fall!",
      reasonFa: "فعل to be الزامی است و پیش‌بینی با شاهد عینی با going to بیان می‌شود.",
    },
    preTest: {
      promptEn: "I bought the paint yesterday. I ___ my bedroom this weekend.",
      options: ["will paint", "am going to paint", "paint", "going to paint"],
      correctIndex: 1,
      explanationFa: "خرید رنگ نشان می‌دهد تصمیم از قبل گرفته شده است (am going to paint).",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "گزینهٔ دقیق‌تر را انتخاب کنید.",
        promptEn: "Watch out! That boy is riding too fast. He ___!",
        options: ["will fall", "is going to fall", "falls", "fell"],
        answerEn: "is going to fall",
        hintFa: "شاهد واضح و عینی در لحظهٔ حال وجود دارد.",
      },
      {
        kind: "transform",
        instructionFa: "جمله را سؤالی کنید.",
        promptEn: "They are going to move to Shiraz.",
        answerEn: "Are they going to move to Shiraz?",
        hintFa: "Are را پیش از they بیاورید.",
      },
    ],
    errorCorrections: [
      {
        wrong: "She is going to visits her doctor.",
        correct: "She is going to visit her doctor.",
        reasonFa: "پس از going to شکل سادهٔ فعل بدون s می‌آید.",
      },
      {
        wrong: "Are you going buy that jacket?",
        correct: "Are you going to buy that jacket?",
        reasonFa: "حرف to بخشی از ساختار going to است.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ برنامه‌های ماه آیندهٔ خود (با going to) و یک پیش‌بینی بر اساس شواهد بنویسید.",
    finalRecallPromptFa:
      "دو کاربرد اصلی be going to و تفاوت آن با will را با مثال توضیح دهید.",
  },
  {
    id: "a2-09",
    level: "A2",
    lessonNumber: 9,
    globalNumber: 27,
    titleFa: "حال استمراری برای آینده",
    titleEn: "Present Continuous for Future Arrangements",
    subtopics: [
      "Present Continuous for future arrangements",
      "برنامه‌های هماهنگ‌شده",
      "استفاده از زمان و مکان برای روشن کردن برنامه",
      "تفاوت آن با will و going to",
    ],
    recommendedMinutes: 60,
    formulaEn: "S + am/is/are + V-ing + Future Time/Place Expression",
    usageAndLimitsFa:
      "وقتی برنامه‌ای در آینده قطعی شده و هماهنگی لازم (وقت گرفتن، خرید بلیت یا قرار گذاشتن با فرد دیگر) انجام شده باشد، از حال استمراری همراه با قید زمان آینده استفاده می‌کنیم.",
    contrastAndExceptionsFa:
      "برخلاف going to که برای قصد شخصی هم به کار می‌رود، حال استمراری برای آینده فقط برای برنامه‌های قابل کنترل و هماهنگ‌شده است (نمی‌توان گفت It is raining tomorrow به معنای پیش‌بینی).",
    examples: {
      affirmative: "I'm meeting Dr. Karimi at 10 a.m. tomorrow.",
      negative: "We aren't flying to Mashhad on Friday anymore.",
      question: "What are you doing this Saturday evening?",
      noteFa: "ذکر زمان آینده (tomorrow, next week, at 6 p.m.) ابهام با لحظهٔ حال را از بین می‌برد.",
    },
    commonMistake: {
      wrong: "Look at the sky — it's raining in five minutes. / I meet my dentist at 5 tomorrow.",
      correct: "Look at the sky — it's going to rain in five minutes. / I'm meeting my dentist at 5 tomorrow.",
      reasonFa: "آب‌وهوا برنامهٔ هماهنگ‌شده نیست (going to) اما قرار دندان‌پزشک هماهنگ شده است (am meeting).",
    },
    preTest: {
      promptEn: "We've already booked the table. We ___ dinner at 8 p.m. tonight.",
      options: ["are having", "will have", "had", "have"],
      correctIndex: 0,
      explanationFa: "رزرو میز نشان‌دهندهٔ برنامهٔ قطعی و هماهنگ‌شده است.",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "کدام جمله یک قرار هماهنگ‌شده در آینده است؟",
        promptEn: "Select the sentence about a fixed future arrangement:",
        options: [
          "I'm seeing my advisor on Thursday at 3 p.m.",
          "I think I'll buy a book someday.",
          "She is going to learn Spanish eventually.",
          "It is going to snow tonight.",
        ],
        answerEn: "I'm seeing my advisor on Thursday at 3 p.m.",
        hintFa: "زمان مشخص و هماهنگی با شخص دیگر.",
      },
      {
        kind: "fill",
        instructionFa: "با حال استمراری برای آینده کامل کنید.",
        promptEn: "My cousins ___ (arrive) from Tehran next Tuesday morning.",
        answerEn: "are arriving",
        hintFa: "cousins جمع است.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Are you come to the workshop tomorrow?",
        correct: "Are you coming to the workshop tomorrow?",
        reasonFa: "ساختار حال استمراری به V-ing نیاز دارد.",
      },
      {
        wrong: "I'm sure our team is winning the match next month.",
        correct: "I'm sure our team will win the match next month.",
        reasonFa: "نتیجهٔ مسابقه پیش‌بینی است نه قرار هماهنگ‌شده.",
      },
    ],
    productionPromptFa:
      "۵ قرار یا برنامهٔ هماهنگ‌شده در تقویم هفتهٔ آیندهٔ خود را با حال استمراری و ذکر زمان و مکان دقیق بنویسید.",
    finalRecallPromptFa:
      "تفاوت سه‌گانهٔ will، going to و Present Continuous برای آینده را با سه مثال روشن توضیح دهید.",
  },
  {
    id: "a2-10",
    level: "A2",
    lessonNumber: 10,
    globalNumber: 28,
    titleFa: "حال کامل: ساختار و کاربرد پایه",
    titleEn: "Present Perfect Simple: Form & Core Uses",
    subtopics: [
      "Present Perfect Simple",
      "have/has + past participle",
      "شکل سوم افعال باقاعده و بی‌قاعده",
      "جملهٔ مثبت، منفی و سؤالی",
      "تجربه‌های زندگی بدون ذکر زمان دقیق",
    ],
    recommendedMinutes: 75,
    multiSessionRecommended: true,
    formulaEn: "S + have/has + V3 (past participle) | Have/Has + S + V3?",
    usageAndLimitsFa:
      "حال کامل پلی بین گذشته و حال است: برای تجربه‌های زندگی (بدون ذکر زمان دقیق)، اتفاقاتی که نتیجهٔ آن‌ها اکنون دیده می‌شود و وضعیت‌هایی که تا امروز ادامه دارند به کار می‌رود.",
    contrastAndExceptionsFa:
      "شکل سوم افعال بی‌قاعده (seen, written, eaten, been, taken) را با شکل دوم اشتباه نگیرید. در حال کامل زمان مشخصِ تمام‌شده مثل yesterday نمی‌آید.",
    examples: {
      affirmative: "I have visited Yazd twice, and she has written two short books.",
      negative: "We haven't tried Japanese food.",
      question: "Have you seen my glasses anywhere?",
      noteFa: "در مکالمه معمولاً I've / she's / they've به کار می‌رود.",
    },
    commonMistake: {
      wrong: "She has went to the library. / I have saw that film.",
      correct: "She has gone to the library. / I have seen that film.",
      reasonFa: "پس از have/has همیشه شکل سوم فعل (gone, seen) می‌آید نه شکل دوم.",
    },
    preTest: {
      promptEn: "My brother ___ never ___ a horse.",
      options: ["have / rode", "has / ridden", "has / rode", "is / ridden"],
      correctIndex: 1,
      explanationFa: "برای مفرد has و شکل سوم ride برابر ridden است.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "با حال کامل پر کنید.",
        promptEn: "They ___ (finish) the design, and he ___ (break) his old record.",
        answerEn: "have finished / has broken",
        hintFa: "شکل سوم break برابر broken است.",
      },
      {
        kind: "transform",
        instructionFa: "جمله را به سؤال بله/خیر تبدیل کنید.",
        promptEn: "She has read this article.",
        answerEn: "Has she read this article?",
        hintFa: "Has را به اول جمله منتقل کنید.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Have you ever ate sushi?",
        correct: "Have you ever eaten sushi?",
        reasonFa: "شکل سوم eat برابر eaten است.",
      },
      {
        wrong: "He have lived here for five years.",
        correct: "He has lived here for five years.",
        reasonFa: "برای he از has استفاده می‌شود.",
      },
    ],
    productionPromptFa:
      "۵ تجربهٔ مهم زندگی خود (۳ مورد مثبت و ۲ مورد منفی) را بدون ذکر تاریخ دقیق با Present Perfect بنویسید.",
    finalRecallPromptFa:
      "فرمول حال کامل و شکل سوم ۸ فعل بی‌قاعدهٔ پرکاربرد را بدون جزوه بیان کنید.",
  },
  {
    id: "a2-11",
    level: "A2",
    lessonNumber: 11,
    globalNumber: 29,
    titleFa: "حال کامل با قیدهای پرکاربرد",
    titleEn: "Present Perfect with ever, never, just, already, yet, for, since",
    subtopics: [
      "ever و never",
      "just، already، yet",
      "کاربرد for و since در سطح مقدماتی",
      "تفاوت جایگاه قیدها",
      "ساخت سؤال دربارهٔ تجربه‌ها",
    ],
    recommendedMinutes: 75,
    multiSessionRecommended: true,
    formulaEn: "have/has + just/already/never/ever + V3 | haven't/Have... + V3 + yet | for + duration | since + starting point",
    usageAndLimitsFa:
      "ever (در سؤال تجربه)، never (در جملهٔ مثبت با معنای منفی)، just (همین الان)، already (پیش از انتظار در مثبت)، و yet (هنوز در پایان منفی و سؤال). for مدت زمان و since نقطهٔ شروع را نشان می‌دهد.",
    contrastAndExceptionsFa:
      "for + طول زمان (for three years, for two hours) اما since + نقطهٔ آغاز (since 2021, since Monday, since I was a child).",
    examples: {
      affirmative: "She has already finished her essay, and he has just arrived.",
      negative: "I haven't replied to that email yet.",
      question: "Have you ever lived abroad? How long have you known him?",
      noteFa: "جایگاه yet تقریباً همیشه در انتهای جملهٔ منفی یا سؤالی است.",
    },
    commonMistake: {
      wrong: "I have lived here since five years. / Have you finished already? (به معنای خنثی) / I haven't yet finished it.",
      correct: "I have lived here for five years. / Have you finished yet? / I haven't finished it yet.",
      reasonFa: "برای مدت زمان از for استفاده می‌کنیم و yet معمولاً در انتهای جمله می‌آید.",
    },
    preTest: {
      promptEn: "We have been friends ___ high school.",
      options: ["for", "since", "ago", "already"],
      correctIndex: 1,
      explanationFa: "high school نقطهٔ شروع در گذشته است، پس since درست است.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "با just، already یا yet کامل کنید.",
        promptEn: "Don't wake him up — he has ___ fallen asleep. Have you eaten dinner ___?",
        answerEn: "just / yet",
        hintFa: "اتفاق بسیار تازه = just؛ پایان سؤال = yet.",
      },
      {
        kind: "choice",
        instructionFa: "گزینهٔ درست را انتخاب کنید.",
        promptEn: "She has worked at this hospital ___ six months.",
        options: ["since", "for", "ago", "from"],
        answerEn: "for",
        hintFa: "six months طول مدت زمان است.",
      },
    ],
    errorCorrections: [
      {
        wrong: "I haven't never been to Mashhad.",
        correct: "I have never been to Mashhad.",
        reasonFa: "never خودش جمله را منفی می‌کند؛ نباید دو منفی آورد.",
      },
      {
        wrong: "He has studied English for 2022.",
        correct: "He has studied English since 2022.",
        reasonFa: "2022 نقطهٔ آغاز زمان است (since).",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ خودتان بنویسید که در آن‌ها از ever، never، just، already، yet، for و since استفاده شده باشد.",
    finalRecallPromptFa:
      "جایگاه دقیق ۵ قید (ever/never/just/already/yet) و تفاوت for با since را توضیح دهید.",
  },
  {
    id: "a2-12",
    level: "A2",
    lessonNumber: 12,
    globalNumber: 30,
    titleFa: "حال کامل در برابر گذشتهٔ ساده",
    titleEn: "Present Perfect vs. Past Simple",
    subtopics: [
      "تجربه در برابر اتفاق در زمان مشخص",
      "finished time و unfinished time",
      "تفاوت been و gone",
      "کاربرد today، this week و yesterday",
      "تشخیص زمان مناسب از روی بافت جمله",
    ],
    recommendedMinutes: 75,
    multiSessionRecommended: true,
    formulaEn: "Unfinished time / No specific time → Present Perfect | Finished time (yesterday/last year) → Past Simple",
    usageAndLimitsFa:
      "وقتی زمان تمام شده است (yesterday, last week, in 2018, when I was ten) فقط Past Simple به کار می‌رود. وقتی زمان هنوز تمام نشده (today, this week, so far) یا زمان مهم نیست، از Present Perfect استفاده می‌کنیم.",
    contrastAndExceptionsFa:
      "تفاوت been و gone: She has been to Paris (رفته و برگشته است) در برابر She has gone to Paris (رفته و هنوز آنجاست).",
    examples: {
      affirmative: "I have read three chapters this week. Yesterday I read chapter three.",
      negative: "He hasn't called today, and he didn't call yesterday either.",
      question: "Have you ever visited Kish? — Yes, I went there in 2023.",
      noteFa: "در مکالمه اغلب سؤال کلی با Present Perfect شروع می‌شود و جزئیات با Past Simple ادامه می‌یابد.",
    },
    commonMistake: {
      wrong: "I have seen him yesterday. / Where is Sara? She has been to the bank.",
      correct: "I saw him yesterday. / Where is Sara? She has gone to the bank.",
      reasonFa: "با زمان تمام‌شدهٔ yesterday باید Past Simple آورد و وقتی سارا هنوز برنگشته، gone درست است.",
    },
    preTest: {
      promptEn: "— Where is Amir? — He ___ to the supermarket. He'll be back soon.",
      options: ["has been", "has gone", "went", "was"],
      correctIndex: 1,
      explanationFa: "امیر الان در خانه نیست و هنوز برنگشته است (has gone).",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "زمان مناسب (Past Simple یا Present Perfect) را قرار دهید.",
        promptEn: "I ___ (lose) my keys! I ___ (put) them on the table ten minutes ago.",
        answerEn: "have lost / put",
        hintFa: "نتیجه الان مهم است (have lost) ولی ten minutes ago زمان مشخص گذشته است (put).",
      },
      {
        kind: "choice",
        instructionFa: "گزینهٔ درست را انتخاب کنید.",
        promptEn: "She ___ three cups of coffee already today.",
        options: ["drank", "has drunk", "drinks", "was drinking"],
        answerEn: "has drunk",
        hintFa: "today زمان ناتمام است و already آمده است.",
      },
    ],
    errorCorrections: [
      {
        wrong: "We have moved to this apartment last year.",
        correct: "We moved to this apartment last year.",
        reasonFa: "last year زمان تمام‌شده است و باید Past Simple به کار رود.",
      },
      {
        wrong: "Did you ever eat Turkish baklava?",
        correct: "Have you ever eaten Turkish baklava?",
        reasonFa: "پرسش دربارهٔ تجربهٔ کلی زندگی در انگلیسی استاندارد با Present Perfect بیان می‌شود.",
      },
    ],
    productionPromptFa:
      "۳ گفت‌وگوی کوتاه دوخطی بنویسید که خط اول دربارهٔ تجربه (Present Perfect) و خط دوم دربارهٔ زمان دقیق آن (Past Simple) باشد + ۲ جمله برای تفاوت been و gone.",
    finalRecallPromptFa:
      "تفاوت زمان تمام‌شده و ناتمام و فرق دقیق been و gone را بدون جزوه توضیح دهید.",
  },
  {
    id: "a2-13",
    level: "A2",
    lessonNumber: 13,
    globalNumber: 31,
    titleFa: "صفات تفضیلی و عالی",
    titleEn: "Comparative & Superlative Adjectives",
    subtopics: [
      "Comparative و Superlative",
      "پسوندهای er و est",
      "more و most",
      "صفات بی‌قاعده: better، worse، best و worst",
      "than و the",
      "مقایسه با less و least",
    ],
    recommendedMinutes: 60,
    formulaEn: "Short adj: -er than / the -est | Long adj: more/less + adj + than / the most/least + adj",
    usageAndLimitsFa:
      "صفت تفضیلی برای مقایسهٔ دو چیز (با than) و صفت عالی برای برترین مورد در یک گروه سه یا چندتایی (با the) به کار می‌رود.",
    contrastAndExceptionsFa:
      "هرگز more و -er را هم‌زمان نیاورید (more bigger غلط است!). صفات بی‌قاعده: good → better → best، bad → worse → worst، far → farther/further → farthest/furthest.",
    examples: {
      affirmative: "This route is faster than the highway, and it is the most scenic option.",
      negative: "The second test was less difficult than the first one.",
      question: "Which city is the oldest in your country?",
      noteFa: "صفات دوهجایی مختوم به y معمولاً با -ier / -iest ساخته می‌شوند: busy → busier → the busiest.",
    },
    commonMistake: {
      wrong: "She is more taller than me. / This is best movie of the year.",
      correct: "She is taller than me. / This is the best movie of the year.",
      reasonFa: "more و -er با هم نمی‌آیند و پیش از صفت عالی حرف تعریف the الزامی است.",
    },
    preTest: {
      promptEn: "Today's weather is much ___ than yesterday's.",
      options: ["badder", "more bad", "worse", "worst"],
      correctIndex: 2,
      explanationFa: "تفضیلی بی‌قاعدهٔ bad برابر worse است.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "شکل تفضیلی یا عالی درست را بنویسید.",
        promptEn: "That cafe is ___ (cozy) than this one, and its cake is the ___ (good) in town.",
        answerEn: "cozier / best",
        hintFa: "cozy → cozier و good → best.",
      },
      {
        kind: "choice",
        instructionFa: "جملهٔ درست را انتخاب کنید.",
        promptEn: "Choose the correct comparison:",
        options: [
          "This hotel is the less expensive of the three.",
          "This hotel is the least expensive of the three.",
          "This hotel is least expensive than the other.",
          "This hotel is more cheaper.",
        ],
        answerEn: "This hotel is the least expensive of the three.",
        hintFa: "در مقایسهٔ سه مورد از صفت عالی (the least) استفاده می‌کنیم.",
      },
    ],
    errorCorrections: [
      {
        wrong: "English is more easy than I thought.",
        correct: "English is easier than I thought.",
        reasonFa: "easy دوهجایی مختوم به y است و به شکل easier درمی‌آید.",
      },
      {
        wrong: "He is the most smartest student in class.",
        correct: "He is the smartest student in class.",
        reasonFa: "most و -est هم‌زمان به کار نمی‌روند.",
      },
    ],
    productionPromptFa:
      "سه شهر، فیلم یا ابزار یادگیری را در ۵ جمله با تفضیلی، عالی، less/least و حداقل یک صفت بی‌قاعده مقایسه کنید.",
    finalRecallPromptFa:
      "قواعد صفات کوتاه، بلند، مختوم به y و ۳ صفت بی‌قاعده را بدون جزوه بیان کنید.",
  },
  {
    id: "a2-14",
    level: "A2",
    lessonNumber: 14,
    globalNumber: 32,
    titleFa: "مقایسه و درجهٔ صفت",
    titleEn: "Comparison with as...as, too, enough & Degree Modifiers",
    subtopics: [
      "as ... as",
      "not as ... as",
      "too و enough",
      "much، a little، far در مقایسه",
      "very و really",
      "تفاوت صفت‌های قابل و غیرقابل درجه‌بندی در حد مقدماتی",
    ],
    recommendedMinutes: 60,
    formulaEn: "(not) as + adj + as | too + adj | adj + enough | enough + noun | much/far/a little + comparative",
    usageAndLimitsFa:
      "as ... as برابری و not as ... as نابرابری را نشان می‌دهد. too به معنای «بیش از حدِ مطلوب» (بار منفی) و enough به معنای «به اندازهٔ کافی» است.",
    contrastAndExceptionsFa:
      "به جایگاه enough دقت کنید: بعد از صفت (warm enough) اما قبل از اسم (enough time)! همچنین پیش از صفت تفضیلی به جای very از much / far / a little استفاده می‌کنیم (much better — نه very better).",
    examples: {
      affirmative: "This laptop is much lighter than my old one, and it's fast enough for editing.",
      negative: "The exam wasn't as hard as I expected, but I didn't have enough time.",
      question: "Is the water warm enough, or is it too cold to swim?",
      noteFa: "صفات غیرقابل درجه‌بندی مثل freezing یا exhausted با absolutely/really می‌آیند، نه very.",
    },
    commonMistake: {
      wrong: "He is enough tall to reach it. / This book is very better.",
      correct: "He is tall enough to reach it. / This book is much better.",
      reasonFa: "enough بعد از صفت می‌آید و برای تشدید صفت تفضیلی much به کار می‌رود نه very.",
    },
    preTest: {
      promptEn: "We can't buy that house; it is ___ expensive and we don't have ___ money.",
      options: ["too / enough", "enough / too", "very / too", "much / enough"],
      correctIndex: 0,
      explanationFa: "too پیش از صفت و enough پیش از اسم می‌آید.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جمله را با not as ... as بازنویسی کنید بدون تغییر معنا.",
        promptEn: "Tehran is bigger than Shiraz.",
        answerEn: "Shiraz is not as big as Tehran.",
        hintFa: "بین as ... as صفت ساده می‌آید نه تفضیلی.",
      },
      {
        kind: "fill",
        instructionFa: "با much یا very کامل کنید.",
        promptEn: "This exercise is ___ easier than the previous one, though the last part is ___ tricky.",
        answerEn: "much / very",
        hintFa: "پیش از تفضیلی much و پیش از صفت ساده very.",
      },
    ],
    errorCorrections: [
      {
        wrong: "My phone is as newer as yours.",
        correct: "My phone is as new as yours.",
        reasonFa: "میان as ... as همیشه شکل سادهٔ صفت قرار می‌گیرد.",
      },
      {
        wrong: "The coffee is very boiling!",
        correct: "The coffee is absolutely boiling! (or very hot)",
        reasonFa: "boiling صفت غیرقابل درجه‌بندی است و با very نمی‌آید.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ دو مکان یا وسیله با استفاده از as...as، not as...as، too، enough و much/far + comparative بنویسید.",
    finalRecallPromptFa:
      "تفاوت جایگاه enough با صفت و اسم، و دلیل غلط بودن very better را بدون جزوه توضیح دهید.",
  },
  {
    id: "a2-15",
    level: "A2",
    lessonNumber: 15,
    globalNumber: 33,
    titleFa: "کمیت‌سنج‌ها و تعیین‌کننده‌ها",
    titleEn: "Quantifiers & Determiners",
    subtopics: [
      "much و many",
      "a lot of و lots of",
      "a few و few",
      "a little و little",
      "some و any",
      "no و none",
      "کاربرد با اسم‌های قابل‌شمارش و غیرقابل‌شمارش",
    ],
    recommendedMinutes: 60,
    formulaEn: "Countable plural: many, (a) few | Uncountable: much, (a) little | Both: some, any, a lot of, no",
    usageAndLimitsFa:
      "many و (a) few برای اسم‌های جمع قابل‌شمارش، much و (a) little برای غیرقابل‌شمارش، و a lot of / some / any / no برای هر دو به کار می‌روند.",
    contrastAndExceptionsFa:
      "تفاوت ظریف و مهم: a few / a little لحن مثبت دارد (کمی اما کافی)؛ few / little بدون a لحن منفی دارد (بسیار کم و ناکافی). no پیش از اسم می‌آید ولی none جایگزین اسم می‌شود.",
    examples: {
      affirmative: "I have a few good ideas and a little free time tonight.",
      negative: "There isn't much milk left, and there are no eggs in the fridge.",
      question: "How many books did you buy? — None.",
      noteFa: "در جملات مثبت، a lot of از much طبیعی‌تر است (I have a lot of work — نه much work).",
    },
    commonMistake: {
      wrong: "There are much people here. / I have a few money.",
      correct: "There are many (or a lot of) people here. / I have a little money.",
      reasonFa: "people قابل‌شمارش جمع و money غیرقابل‌شمارش است.",
    },
    preTest: {
      promptEn: "We only have ___ minutes left, so please hurry!",
      options: ["a little", "a few", "much", "little"],
      correctIndex: 1,
      explanationFa: "minutes اسم جمع قابل‌شمارش است، پس a few درست است.",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "گزینهٔ متناسب با معنا را انتخاب کنید.",
        promptEn: "He has very ___ patience, so he gets angry quickly.",
        options: ["a little", "little", "few", "many"],
        answerEn: "little",
        hintFa: "patience غیرقابل‌شمارش است و جمله معنای ناکافی (منفی) دارد.",
      },
      {
        kind: "fill",
        instructionFa: "با no یا none کامل کنید.",
        promptEn: "I wanted to buy tickets, but there were ___ tickets left — literally ___!",
        answerEn: "no / none",
        hintFa: "قبل از اسم no و به‌تنهایی none.",
      },
    ],
    errorCorrections: [
      {
        wrong: "How much chairs do we need?",
        correct: "How many chairs do we need?",
        reasonFa: "chairs قابل‌شمارش است و با How many می‌آید.",
      },
      {
        wrong: "There aren't no buses after midnight.",
        correct: "There are no buses after midnight. (or There aren't any buses...)",
        reasonFa: "در انگلیسی معیار دو منفی (aren't + no) در یک بند غلط است.",
      },
    ],
    productionPromptFa:
      "محتویات آشپزخانه یا کیف خود را در ۵ جمله با much/many، a few/few، a little/little، a lot of و no/none توصیف کنید.",
    finalRecallPromptFa:
      "تفاوت a few با few، تفاوت a little با little و تفاوت no با none را بدون جزوه توضیح دهید.",
  },
  {
    id: "a2-16",
    level: "A2",
    lessonNumber: 16,
    globalNumber: 34,
    titleFa: "افعال وجهی برای الزام و توصیه",
    titleEn: "Modals of Obligation, Necessity & Advice",
    subtopics: [
      "must و mustn't",
      "have to و don't have to",
      "should و shouldn't",
      "need to و don't need to",
      "تفاوت ممنوعیت با نبود ضرورت",
      "توصیه، الزام و مسئولیت",
    ],
    recommendedMinutes: 60,
    formulaEn: "must/should + V1 | have to / need to + V1 | mustn't (prohibition) ≠ don't have to (no necessity)",
    usageAndLimitsFa:
      "must و have to الزام، should توصیهٔ خیرخواهانه، و need to ضرورت را بیان می‌کنند. mustn't یعنی «ممنوع است»، اما don't have to / don't need to یعنی «اجباری نیست (اختیاری است)».",
    contrastAndExceptionsFa:
      "این مهم‌ترین تمایز درس است: You mustn't park here (پارک کردن ممنوع است) در برابر You don't have to come early (لازم نیست زود بیایی، ولی اگر بیایی اشکالی ندارد).",
    examples: {
      affirmative: "You must wear a seatbelt, and you should drink more water.",
      negative: "You mustn't use your phone during the exam, but you don't have to bring a dictionary.",
      question: "Do we have to submit the form today?",
      noteFa: "گذشتهٔ must برای الزام برابر had to است (نه musted).",
    },
    commonMistake: {
      wrong: "Tomorrow is a holiday, so I mustn't go to work. / You should to rest.",
      correct: "Tomorrow is a holiday, so I don't have to go to work. / You should rest.",
      reasonFa: "در روز تعطیل «اجباری نیست» (don't have to) نه «ممنوع است»؛ پس از should حرف to نمی‌آید.",
    },
    preTest: {
      promptEn: "The entrance is free today! You ___ buy a ticket.",
      options: ["mustn't", "don't have to", "shouldn't", "must"],
      correctIndex: 1,
      explanationFa: "رایگان بودن یعنی ضرورتی به خرید بلیت نیست (don't have to).",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "بین mustn't و don't have to انتخاب کنید.",
        promptEn: "This door is an emergency exit. You ___ block it.",
        options: ["don't have to", "mustn't", "don't need to", "haven't to"],
        answerEn: "mustn't",
        hintFa: "مسدود کردن خروجی اضطراری ممنوع است.",
      },
      {
        kind: "fill",
        instructionFa: "جای خالی را با should یا shouldn't پر کنید.",
        promptEn: "You look exhausted. You ___ take a break and ___ stay up late tonight.",
        answerEn: "should / shouldn't",
        hintFa: "توصیهٔ مثبت و منفی.",
      },
    ],
    errorCorrections: [
      {
        wrong: "She musts finish this report by 5.",
        correct: "She must finish this report by 5.",
        reasonFa: "افعال وجهی هرگز s سوم‌شخص نمی‌گیرند.",
      },
      {
        wrong: "Does he has to wear a uniform?",
        correct: "Does he have to wear a uniform?",
        reasonFa: "پس از Does فعل have به شکل ساده برمی‌گردد.",
      },
    ],
    productionPromptFa:
      "۵ قانون یا توصیه برای یک دانش‌آموز جدید در کلاس زبان با must، mustn't، have to، don't have to و should بنویسید.",
    finalRecallPromptFa:
      "تفاوت mustn't و don't have to را با دو مثال واضح از زندگی روزمره توضیح دهید.",
  },
  {
    id: "a2-17",
    level: "A2",
    lessonNumber: 17,
    globalNumber: 35,
    titleFa: "افعال وجهی برای توانایی و درخواست",
    titleEn: "Modals of Ability, Permission & Polite Requests (can/could/may)",
    subtopics: [
      "can، could و may",
      "توانایی حال و گذشته",
      "درخواست مؤدبانه",
      "اجازه دادن و اجازه خواستن",
      "تفاوت لحن رسمی و غیررسمی",
    ],
    recommendedMinutes: 60,
    formulaEn: "Present ability: can | Past general ability: could | Polite request/permission: Could/May + I/you + V1?",
    usageAndLimitsFa:
      "can برای توانایی حال و درخواست دوستانه، could برای توانایی کلی در گذشته و درخواست مؤدبانه‌تر، و may برای درخواست یا دادن اجازهٔ رسمی به کار می‌روند.",
    contrastAndExceptionsFa:
      "در درخواست مؤدبانه، could و may زمان گذشته نیستند بلکه سطح ادب و رسمیت را بالا می‌برند. در پاسخ به May I...? معمولاً از Yes, you may / Yes, of course استفاده می‌کنیم.",
    examples: {
      affirmative: "When I was six, I could swim well, and now I can also dive.",
      negative: "She couldn't attend the workshop yesterday.",
      question: "Could you explain that again? / May I leave a few minutes early?",
      noteFa: "ترتیب رسمیت از خودمانی به رسمی: Can I... → Could I... → May I...",
    },
    commonMistake: {
      wrong: "May you open the window? / When I was young, I can run very fast.",
      correct: "Could you open the window? / When I was young, I could run very fast.",
      reasonFa: "برای درخواست از مخاطب (you) از Could you استفاده می‌شود نه May you؛ و برای گذشته could لازم است.",
    },
    preTest: {
      promptEn: "Which request is the most polite and formal when asking a professor?",
      options: [
        "Can I ask a question?",
        "May I ask a question, Professor?",
        "May you answer me?",
        "I can ask a question?",
      ],
      correctIndex: 1,
      explanationFa: "May I ... رسمی‌ترین و مؤدبانه‌ترین شکل اجازه خواستن است.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "با can / could / couldn't کامل کنید.",
        promptEn: "Last year I ___ speak English fluently, but now I ___ hold a conversation.",
        answerEn: "couldn't / can",
        hintFa: "تضاد ناتوانی گذشته با توانایی حال.",
      },
      {
        kind: "transform",
        instructionFa: "درخواست زیر را با Could مؤدبانه‌تر کنید.",
        promptEn: "Send me the slides.",
        answerEn: "Could you send me the slides, please?",
        hintFa: "Could you + V1 + please?",
      },
    ],
    errorCorrections: [
      {
        wrong: "Could I to borrow your charger?",
        correct: "Could I borrow your charger?",
        reasonFa: "پس از could حرف to نمی‌آید.",
      },
      {
        wrong: "May you help me carry this?",
        correct: "Could you help me carry this?",
        reasonFa: "May معمولاً با فاعل I/we برای اجازه به کار می‌رود نه با you برای درخواست.",
      },
    ],
    productionPromptFa:
      "۵ جمله بنویسید: دو توانایی که در کودکی داشتید/نداشتید (could/couldn't) و سه درخواست در سه سطح لحن (دوستانه، مؤدبانه، رسمی).",
    finalRecallPromptFa:
      "تفاوت can، could و may را از نظر زمان و سطح رسمیت توضیح دهید.",
  },
  {
    id: "a2-18",
    level: "A2",
    lessonNumber: 18,
    globalNumber: 36,
    titleFa: "مصدر و gerund مقدماتی",
    titleEn: "Basic Infinitives & Gerunds",
    subtopics: [
      "verb + to-infinitive",
      "verb + -ing",
      "افعال رایج هر گروه",
      "infinitive برای بیان هدف",
      "like، love، enjoy، want، need و hope",
      "تفاوت ساختار فعل اصلی و فعل مکمل",
    ],
    recommendedMinutes: 60,
    formulaEn: "want/need/hope/decide + to-V1 | enjoy/finish/avoid + V-ing | to + V1 (purpose)",
    usageAndLimitsFa:
      "وقتی فعلی پس از فعل دیگر می‌آید، شکل آن به فعل اول بستگی دارد: افعالی مثل want, need, hope, plan, decide مصدر با to می‌گیرند؛ افعالی مثل enjoy, finish, mind, suggest اسم مصدر (-ing) می‌گیرند. همچنین to + V1 هدف انجام کار را بیان می‌کند.",
    contrastAndExceptionsFa:
      "برای بیان هدف در انگلیسی از to + verb استفاده می‌کنیم نه for + verb (I went there to buy bread — نه for buy / for buying bread).",
    examples: {
      affirmative: "I enjoy reading mystery novels, and I hope to write one someday.",
      negative: "She doesn't want to miss the train, so she left early to arrive on time.",
      question: "Do you mind closing the window?",
      noteFa: "پس از حروف اضافه (مثل good at, interested in) همیشه شکل -ing می‌آید.",
    },
    commonMistake: {
      wrong: "I enjoy to cook. / He came here for study engineering.",
      correct: "I enjoy cooking. / He came here to study engineering.",
      reasonFa: "فعل enjoy همیشه -ing می‌گیرد و بیان هدف با مصدر to + V1 انجام می‌شود.",
    },
    preTest: {
      promptEn: "She went to the library ___ a quiet place to study.",
      options: ["for find", "to find", "finding", "find"],
      correctIndex: 1,
      explanationFa: "برای بیان هدف انجام کار از مصدر با to استفاده می‌شود.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "شکل درست فعل (to-V1 یا V-ing) را بنویسید.",
        promptEn: "We decided ___ (travel) by train because we enjoy ___ (watch) the scenery.",
        answerEn: "to travel / watching",
        hintFa: "decide + to-V1 و enjoy + V-ing.",
      },
      {
        kind: "choice",
        instructionFa: "گزینهٔ درست را انتخاب کنید.",
        promptEn: "I really need ___ my grammar before the interview.",
        options: ["improving", "to improve", "improve", "for improve"],
        answerEn: "to improve",
        hintFa: "need + to-infinitive.",
      },
    ],
    errorCorrections: [
      {
        wrong: "He finished to paint the wall.",
        correct: "He finished painting the wall.",
        reasonFa: "فعل finish همیشه با gerund (-ing) می‌آید.",
      },
      {
        wrong: "I use this app for practice listening.",
        correct: "I use this app to practice listening.",
        reasonFa: "بیان هدف یک عمل با مصدر to practice انجام می‌شود.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ اهداف یادگیری و سرگرمی‌های خود با enjoy، want، hope، decide و یک مصدر بیان هدف (to + verb) بنویسید.",
    finalRecallPromptFa:
      "۵ فعل با to-infinitive، ۵ فعل با -ing و قاعدهٔ بیان هدف را بدون جزوه نام ببرید.",
  },
  {
    id: "a2-19",
    level: "A2",
    lessonNumber: 19,
    globalNumber: 37,
    titleFa: "ضمیرها و بندهای موصولی",
    titleEn: "Reflexive/Indefinite Pronouns & Defining Relative Clauses",
    subtopics: [
      "reflexive pronouns: myself، yourself و غیره",
      "each other",
      "somebody، anybody، nobody، everybody",
      "defining relative clauses",
      "who، which، that و where",
      "مرجع ضمیر در جمله",
    ],
    recommendedMinutes: 75,
    formulaEn: "Reflexive: myself/themselves | Noun + who/which/that/where + clause",
    usageAndLimitsFa:
      "ضمایر انعکاسی وقتی فاعل و مفعول یکی هستند به کار می‌روند (I taught myself). each other عمل متقابل بین دو نفر است. بند موصولی تعریفی (who برای شخص، which برای شیء، that برای هر دو، where برای مکان) اسم را مشخص می‌کند.",
    contrastAndExceptionsFa:
      "somebody/everybody/nobody همیشه فعل مفرد می‌گیرند! (Everybody is ready — نه Everybody are ready). در بند موصولی، ضمیر تکراری مفعول را حذف کنید (the book that I read — نه that I read it).",
    examples: {
      affirmative: "That's the café where we met, and she is the teacher who helped us.",
      negative: "Nobody knows the password, so we have to figure it out ourselves.",
      question: "Did you and Amir help each other with the project?",
      noteFa: "تفاوت they looked at themselves (در آینه به خودشان) با they looked at each other (به یکدیگر).",
    },
    commonMistake: {
      wrong: "Everybody are here. / This is the movie that I watched it last night.",
      correct: "Everybody is here. / This is the movie that I watched last night.",
      reasonFa: "everybody فعل مفرد می‌گیرد و در بند موصولی ضمیر تکراری it حذف می‌شود.",
    },
    preTest: {
      promptEn: "This is the town ___ my grandparents grew up.",
      options: ["which", "who", "where", "what"],
      correctIndex: 2,
      explanationFa: "برای اشاره به مکانِ وقوع عمل (in which) از where استفاده می‌کنیم.",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "گزینهٔ درست را انتخاب کنید.",
        promptEn: "Sara and Nima send messages to ___ every day.",
        options: ["themselves", "each other", "himself", "yourself"],
        answerEn: "each other",
        hintFa: "عمل متقابل میان دو نفر است.",
      },
      {
        kind: "fill",
        instructionFa: "با who، which یا where کامل کنید.",
        promptEn: "A dentist is a person ___ takes care of teeth, and a brush is a tool ___ we use daily.",
        answerEn: "who / which",
        hintFa: "شخص → who، شیء → which.",
      },
    ],
    errorCorrections: [
      {
        wrong: "He cut him while cooking.",
        correct: "He cut himself while cooking.",
        reasonFa: "وقتی فاعل و مفعول یک شخص باشند، ضمیر انعکاسی himself لازم است.",
      },
      {
        wrong: "The person which called you is waiting outside.",
        correct: "The person who (or that) called you is waiting outside.",
        reasonFa: "برای انسان از which استفاده نمی‌شود.",
      },
    ],
    productionPromptFa:
      "۵ جمله بنویسید شامل یک ضمیر انعکاسی، یک each other، یک جمله با everybody و دو بند موصولی با who و where.",
    finalRecallPromptFa:
      "تفاوت themselves با each other و خطای رایج تکرار ضمیر در بندهای موصولی را توضیح دهید.",
  },
  {
    id: "a2-20",
    level: "A2",
    lessonNumber: 20,
    globalNumber: 38,
    titleFa: "ساختار جمله و اتصال بندها",
    titleEn: "Simple Conditionals, Connectors & Indirect Questions",
    subtopics: [
      "zero conditional",
      "first conditional",
      "if و when در جمله‌های شرطی ساده",
      "because، so، although و when",
      "سؤال غیرمستقیم ساده",
      "حروف اضافهٔ پس از صفت و فعل",
      "ترتیب قیدها و مرور کلی ساختار جمله",
    ],
    recommendedMinutes: 75,
    formulaEn: "Zero: If + V1, V1 | First: If + V1, will + V1 | Indirect Q: Could you tell me where + S + V?",
    usageAndLimitsFa:
      "شرطی صفر برای حقایق همیشگی و شرطی اول برای نتایج محتمل در آینده است. although تضاد، so نتیجه و because علت را وصل می‌کنند. در سؤال غیرمستقیم، پس از بخش آغازین ترتیب کلمات خبری (فاعل + فعل) می‌شود.",
    contrastAndExceptionsFa:
      "در انگلیسی although و but هرگز در یک جمله با هم نمی‌آیند! همچنین در سؤال غیرمستقیم do/does حذف می‌شود: Could you tell me where the bank is? (نه where is the bank?).",
    examples: {
      affirmative: "If it rains tomorrow, we will stay home. Although I was tired, I finished the lesson.",
      negative: "She is interested in history, so she doesn't miss museum tours.",
      question: "Could you tell me what time the train leaves?",
      noteFa: "حروف اضافهٔ ثابت پرکاربرد: interested in، good at، afraid of، listen to، wait for.",
    },
    commonMistake: {
      wrong: "Although it was cold, but we went out. / Do you know where is the station?",
      correct: "Although it was cold, we went out. / Do you know where the station is?",
      reasonFa: "although و but با هم نمی‌آیند و در سؤال غیرمستقیم ترتیب جمله خبری است.",
    },
    preTest: {
      promptEn: "Do you know where ___?",
      options: [
        "does she live",
        "she lives",
        "lives she",
        "is she live",
      ],
      correctIndex: 1,
      explanationFa: "در سؤال غیرمستقیم ترتیب کلمات خبری (فاعل + فعل) است.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "جملهٔ شرطی اول را کامل کنید.",
        promptEn: "If you ___ (study) consistently, you ___ (pass) the A2 level easily.",
        answerEn: "study / will pass",
        hintFa: "بند if حال ساده و بند نتیجه will + V1.",
      },
      {
        kind: "choice",
        instructionFa: "حرف اضافهٔ درست را انتخاب کنید.",
        promptEn: "He is really good ___ solving math puzzles.",
        options: ["in", "at", "on", "for"],
        answerEn: "at",
        hintFa: "ترکیب ثابت: good at + noun/V-ing.",
      },
    ],
    errorCorrections: [
      {
        wrong: "If I will see her, I will tell her.",
        correct: "If I see her, I will tell her.",
        reasonFa: "در بند if شرطی اول از حال ساده استفاده می‌کنیم نه will.",
      },
      {
        wrong: "Can you tell me how much does this cost?",
        correct: "Can you tell me how much this costs?",
        reasonFa: "در سؤال غیرمستقیم does حذف شده و فعل با فاعل تطابق می‌گیرد.",
      },
    ],
    productionPromptFa:
      "پاراگراف جمع‌بندی سطح A2 (۱۰۰ کلمه): برنامه‌های آیندهٔ خود را با یک شرطی اول، یک although، یک so و دو سؤال غیرمستقیم بنویسید.",
    finalRecallPromptFa:
      "فرمول شرطی صفر و اول، قاعدهٔ although/but و ترتیب کلمات سؤال غیرمستقیم را بدون جزوه بیان کنید.",
  },
];
