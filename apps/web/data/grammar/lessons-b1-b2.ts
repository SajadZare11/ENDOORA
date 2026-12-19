import type { GrammarLesson } from "./types";

export const B1_LESSONS: GrammarLesson[] = [
  {
    id: "b1-01",
    level: "B1",
    lessonNumber: 1,
    globalNumber: 39,
    titleFa: "حال کامل استمراری",
    titleEn: "Present Perfect Continuous",
    subtopics: [
      "Present Perfect Continuous",
      "have/has been + verb-ing",
      "فعالیتی که در گذشته شروع شده و ادامه داشته است",
      "مدت زمان فعالیت",
      "تفاوت حال کامل ساده و استمراری",
    ],
    recommendedMinutes: 75,
    multiSessionRecommended: true,
    formulaEn: "S + have/has + been + V-ing | How long have/has + S + been + V-ing?",
    usageAndLimitsFa:
      "برای تأکید بر تداوم و مدت زمان فعالیتی که در گذشته آغاز شده و تا لحظهٔ حال ادامه داشته یا اثرش همین الان پیداست (مثل خستگی یا زمین خیس) به کار می‌رود.",
    contrastAndExceptionsFa:
      "حال کامل ساده بر نتیجه و تعداد (how many / how much) تأکید دارد (I have read 30 pages)، اما حال کامل استمراری بر فرایند و مدت (how long) تأکید می‌کند (I have been reading for two hours). با افعال حالتی مثل know فقط حال کامل ساده می‌آید.",
    examples: {
      affirmative: "She has been studying for three hours, and she has finished two chapters.",
      negative: "We haven't been sleeping well this week.",
      question: "How long have you been waiting for the bus?",
      noteFa: "برای بیان خستگی یا نتیجهٔ مستقیم فعالیت اخیر: You look tired — Have you been running?",
    },
    commonMistake: {
      wrong: "I am living here since 2020. / I have been knowing him for five years.",
      correct: "I have been living here since 2020. / I have known him for five years.",
      reasonFa: "تداوم از گذشته تا حال با have been + V-ing می‌آید و know فعل حالتی است.",
    },
    preTest: {
      promptEn: "Look at the wet streets! It ___ all morning.",
      options: ["is raining", "has been raining", "rained", "has rain"],
      correctIndex: 1,
      explanationFa: "تداوم بارش تا همین لحظه و اثر مشهود آن با Present Perfect Continuous بیان می‌شود.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "بین حال کامل ساده و حال کامل استمراری انتخاب کنید.",
        promptEn: "He ___ (write) emails since 9 a.m., and so far he ___ (send) twelve of them.",
        answerEn: "has been writing / has sent",
        hintFa: "مدت فعالیت استمراری و تعداد تکمیل‌شده ساده است.",
      },
      {
        kind: "choice",
        instructionFa: "جملهٔ صحیح را انتخاب کنید.",
        promptEn: "Which question is natural?",
        options: [
          "How long are you learning English?",
          "How long have you been learning English?",
          "How long have you been knowing Sara?",
          "How many pages have you been reading?",
        ],
        answerEn: "How long have you been learning English?",
        hintFa: "پرسش دربارهٔ مدت فعالیت تا اکنون با have you been + V-ing ساخته می‌شود.",
      },
    ],
    errorCorrections: [
      {
        wrong: "She has been owning this car since 2021.",
        correct: "She has owned this car since 2021.",
        reasonFa: "own یک فعل حالتی (مالکیت) است و در حالت استمراری نمی‌آید.",
      },
      {
        wrong: "How long have you waiting here?",
        correct: "How long have you been waiting here?",
        reasonFa: "فعل کمکی been بخش ضروری ساختار است.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ مهارت‌ها و عادت‌هایی بنویسید که از مدتی پیش شروع کرده‌اید و هنوز ادامه می‌دهید؛ در دو جمله نتیجه (حال کامل ساده) و مدت (استمراری) را کنار هم بیاورید.",
    finalRecallPromptFa:
      "تفاوت تمرکز حال کامل ساده و حال کامل استمراری را توضیح دهید و دو مثال از تضاد how long و how many بزنید.",
  },
  {
    id: "b1-02",
    level: "B1",
    lessonNumber: 2,
    globalNumber: 40,
    titleFa: "گذشتهٔ کامل",
    titleEn: "Past Perfect Simple",
    subtopics: [
      "Past Perfect Simple",
      "had + past participle",
      "اتفاق پیش از اتفاق دیگر در گذشته",
      "کاربرد before، after، by the time و already",
      "تفاوت گذشتهٔ ساده و گذشتهٔ کامل",
    ],
    recommendedMinutes: 75,
    multiSessionRecommended: true,
    formulaEn: "S + had (not) + V3 (earlier past) ... before / by the time + Past Simple (later past)",
    usageAndLimitsFa:
      "گذشتهٔ کامل «گذشته در گذشته» است و نشان می‌دهد کدام اتفاق پیش از اتفاق دیگر در گذشته رخ داده است.",
    contrastAndExceptionsFa:
      "وقتی ترتیب وقایع به‌وضوح با before یا after مشخص است، گذشتهٔ ساده هم گاهی پذیرفته است، اما با by the time و when استفاده از had + V3 تفاوت معنایی دقیقی ایجاد می‌کند.",
    examples: {
      affirmative: "By the time we reached the station, the train had already left.",
      negative: "I hadn't met her before the conference last month.",
      question: "Had you finished dinner before they arrived?",
      noteFa: "had برای تمام ضمایر فاعلی ثابت است و به صورت 'd مخفف می‌شود.",
    },
    commonMistake: {
      wrong: "When I got home, my brother already cooked dinner. / After he had went out, it rained.",
      correct: "When I got home, my brother had already cooked dinner. / After he had gone out, it rained.",
      reasonFa: "اتفاق زودتر با had + V3 می‌آید و شکل سوم go برابر gone است.",
    },
    preTest: {
      promptEn: "She was nervous on the plane because she ___ never ___ before.",
      options: ["has / flown", "had / flown", "was / flying", "did / fly"],
      correctIndex: 1,
      explanationFa: "نخستین تجربه نسبت به لحظه‌ای در گذشته (was nervous) با Past Perfect بیان می‌شود.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "فعل‌ها را در زمان گذشتهٔ ساده و گذشتهٔ کامل قرار دهید.",
        promptEn: "When we ___ (arrive) at the cinema, the film ___ already ___ (start).",
        answerEn: "arrived / had / started",
        hintFa: "شروع فیلم پیش از رسیدن ما بوده است.",
      },
      {
        kind: "transform",
        instructionFa: "دو جمله را با By the time به هم وصل کنید.",
        promptEn: "They cleaned the kitchen. Then the guests arrived.",
        answerEn: "By the time the guests arrived, they had cleaned the kitchen.",
        hintFa: "اتفاق اول had cleaned و اتفاق دوم arrived.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Before I moved here, I have lived in Shiraz.",
        correct: "Before I moved here, I had lived in Shiraz.",
        reasonFa: "پیش از یک نقطهٔ گذشته (moved) باید از had lived استفاده کرد نه have lived.",
      },
      {
        wrong: "By the time the rain had stopped, we got wet.",
        correct: "By the time the rain stopped, we had gotten wet.",
        reasonFa: "پس از By the time گذشتهٔ ساده می‌آید و اتفاق پیشین had + V3 می‌گیرد.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ اتفاقاتی در گذشته بنویسید که وقتی به جایی رسیدید یا کاری را شروع کردید، اتفاق دیگری از قبل افتاده بود (با by the time, already, never...before).",
    finalRecallPromptFa:
      "نقش Past Perfect روی خط زمان را توضیح دهید و دو جمله با تفاوت معنایی When I arrived, he left / he had left بسازید.",
  },
  {
    id: "b1-03",
    level: "B1",
    lessonNumber: 3,
    globalNumber: 41,
    titleFa: "زمان‌های روایی گذشته",
    titleEn: "Narrative Tenses (Past Simple, Continuous & Perfect)",
    subtopics: [
      "Past Simple",
      "Past Continuous",
      "Past Perfect",
      "ترتیب و رابطهٔ رویدادها",
      "توصیف پس‌زمینه و اتفاق اصلی",
      "ساخت داستان منسجم",
    ],
    recommendedMinutes: 75,
    multiSessionRecommended: true,
    formulaEn: "Background (Past Continuous) + Main Events (Past Simple) + Earlier Backstory (Past Perfect)",
    usageAndLimitsFa:
      "در روایت داستان، سه زمان گذشته نقش‌های مکمل دارند: Past Continuous صحنه و پس‌زمینه را می‌سازد، Past Simple خط اصلی داستان را جلو می‌برد و Past Perfect به رویدادهای پیشین فلش‌بک می‌زند.",
    contrastAndExceptionsFa:
      "پرهیز از تکرار یکنواخت Past Simple باعث طبیعی شدن داستان می‌شود، اما نباید همهٔ جمله‌ها را بی‌دلیل استمراری یا کامل کرد؛ هر زمان فقط کارکرد خودش را دارد.",
    examples: {
      affirmative: "The sun was setting as we drove into the village. Someone had left a lantern by the gate.",
      negative: "He wasn't expecting anyone because he hadn't told a soul about his cabin.",
      question: "Where were you heading when you realized you had forgotten your passport?",
      noteFa: "در پاراگراف روایی، جملهٔ اول اغلب با Past Continuous فضا را ترسیم می‌کند.",
    },
    commonMistake: {
      wrong: "It rained and people walked fast when I realized I lost my keys.",
      correct: "It was raining and people were walking fast when I realized I had lost my keys.",
      reasonFa: "پس‌زمینهٔ هوا (was raining)، رویداد اصلی (realized) و اتفاق پیشین (had lost).",
    },
    preTest: {
      promptEn: "While I ___ for my flight, I noticed I ___ my charger at home.",
      options: [
        "waited / left",
        "was waiting / had left",
        "had waited / was leaving",
        "was waiting / left",
      ],
      correctIndex: 1,
      explanationFa: "پس‌زمینه (was waiting)، اتفاق اصلی (noticed) و اتفاق پیشین (had left).",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "داستان کوتاه زیر را با سه زمان روایی کامل کنید.",
        promptEn: "Birds ___ (sing) outside when Ali ___ (open) the letter his uncle ___ (send) a week earlier.",
        answerEn: "were singing / opened / had sent",
        hintFa: "پس‌زمینه / رویداد اصلی / پیش‌رویداد.",
      },
      {
        kind: "choice",
        instructionFa: "کدام زمان برای فلش‌بک در میانهٔ داستان مناسب است؟",
        promptEn: "She smiled as soon as she recognized the voice — they ___ at university years before.",
        options: ["met", "were meeting", "had met", "have met"],
        answerEn: "had met",
        hintFa: "آشنایی سال‌ها پیش از لحظهٔ لبخند رخ داده است.",
      },
    ],
    errorCorrections: [
      {
        wrong: "The wind blew hard and I walked home when the streetlights suddenly were going off.",
        correct: "The wind was blowing hard and I was walking home when the streetlights suddenly went off.",
        reasonFa: "باد و پیاده‌روی پس‌زمینه‌اند (استمراری) و خاموش شدن چراغ‌ها اتفاق ناگهانی (ساده).",
      },
      {
        wrong: "He couldn't enter the building because he forgot his access card.",
        correct: "He couldn't enter the building because he had forgotten his access card.",
        reasonFa: "فراموش کردن کارت پیش از لحظهٔ ورود اتفاق افتاده است.",
      },
    ],
    productionPromptFa:
      "یک داستان ۱۵۰ کلمه‌ای دربارهٔ یک سفر یا سوءتفاهم جالب بنویسید که هر سه زمان Past Simple، Past Continuous و Past Perfect به‌وضوح در آن نقش داشته باشند.",
    finalRecallPromptFa:
      "نقش هر یک از سه زمان روایی در داستان‌نویسی را توضیح دهید و یک مینی‌داستان ۳ جمله‌ای بسازید.",
  },
  {
    id: "b1-04",
    level: "B1",
    lessonNumber: 4,
    globalNumber: 42,
    titleFa: "مرور و گسترش ساختارهای آینده",
    titleEn: "Future Forms Review & Future Time Clauses",
    subtopics: [
      "will و going to",
      "Present Continuous برای برنامهٔ قطعی",
      "Present Simple برای جدول زمانی",
      "آینده در بندهای زمانی",
      "when، as soon as، until، before و after",
    ],
    recommendedMinutes: 60,
    formulaEn: "Timetable: Present Simple | Arrangement: Present Continuous | Plan: going to | Instant/Prediction: will | Time clause: Present Simple",
    usageAndLimitsFa:
      "برای برنامه‌های رسمی و جدول‌های زمانی ثابت (قطار، پرواز، شروع کلاس، فیلم) از Present Simple برای آینده استفاده می‌کنیم: The train leaves at 7:15 tomorrow.",
    contrastAndExceptionsFa:
      "پس از پیونددهنده‌های زمانی when، as soon as، until، before، after و once برای اشاره به آینده، هرگز will نمی‌آوریم؛ از حال ساده (یا حال کامل برای تأکید بر اتمام) استفاده می‌کنیم.",
    examples: {
      affirmative: "My flight departs at 6 a.m., so I'll text you as soon as I land.",
      negative: "We won't start the meeting until everyone arrives.",
      question: "What time does the exhibition open tomorrow?",
      noteFa: "استفاده از Present Perfect در بند زمانی (as soon as you have finished) بر کامل شدن کار اول تأکید دارد.",
    },
    commonMistake: {
      wrong: "Don't leave until I will return. / What time is the train leaving tomorrow? (برای جدول رسمی)",
      correct: "Don't leave until I return. / What time does the train leave tomorrow?",
      reasonFa: "پس از until حال ساده می‌آید و جدول زمانی رسمی با Present Simple بیان می‌شود.",
    },
    preTest: {
      promptEn: "I'll wait right here until the rain ___.",
      options: ["will stop", "stops", "stopped", "is going to stop"],
      correctIndex: 1,
      explanationFa: "در بند زمانی آینده پس از until از حال ساده (stops) استفاده می‌کنیم.",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "گزینهٔ درست را بر اساس کارکرد آینده انتخاب کنید.",
        promptEn: "According to the schedule, the next seminar ___ at 10:30 on Monday.",
        options: ["begins", "will beginning", "is going to beginning", "began"],
        answerEn: "begins",
        hintFa: "جدول زمانی ثابت با حال ساده بیان می‌شود.",
      },
      {
        kind: "fill",
        instructionFa: "با زمان مناسب کامل کنید.",
        promptEn: "As soon as she ___ (hear) the news, she ___ (call) us immediately.",
        answerEn: "hears / will call",
        hintFa: "بند زمانی حال ساده و بند اصلی will.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Before you will submit the essay, check the punctuation.",
        correct: "Before you submit the essay, check the punctuation.",
        reasonFa: "پس از before در زمان آینده will نمی‌آید.",
      },
      {
        wrong: "When I will graduate, I am going to start my own studio.",
        correct: "When I graduate, I am going to start my own studio.",
        reasonFa: "بند زمانی آینده همیشه با حال ساده ساخته می‌شود.",
      },
    ],
    productionPromptFa:
      "برنامهٔ یک سفر آینده را در ۵ جمله بنویسید که شامل هر چهار ساختار آینده (will, going to, Present Continuous, Present Simple) و دو بند زمانی (as soon as, until) باشد.",
    finalRecallPromptFa:
      "چهار شکل بیان آینده و فهرست ۵ پیونددهندهٔ زمانی که بعد از آن‌ها will نمی‌آید را بیان کنید.",
  },
  {
    id: "b1-05",
    level: "B1",
    lessonNumber: 5,
    globalNumber: 43,
    titleFa: "افعال وجهی برای الزام، اجازه و توصیه",
    titleEn: "Modals of Obligation, Permission & Advice (Extended)",
    subtopics: [
      "must، have to و should",
      "ought to",
      "be allowed to",
      "don't have to در برابر mustn't",
      "needn't",
      "تفاوت الزام، ضرورت و توصیه",
    ],
    recommendedMinutes: 60,
    formulaEn: "ought to + V1 | be allowed to + V1 | needn't + V1 (= don't have to + V1)",
    usageAndLimitsFa:
      "ought to معادل رسمی‌تر و اخلاقی‌تر should است. be allowed to برای بیان مجاز بودن در تمام زمان‌ها (گذشته: was allowed to، آینده: will be allowed to) به کار می‌رود. needn't بدون to نبود ضرورت را بیان می‌کند.",
    contrastAndExceptionsFa:
      "تفاوت ظریف must (الزام درونی یا قانون نوشتاری) با have to (الزام بیرونی). به ساختار needn't دقت کنید: You needn't worry (بدون to) در برابر You don't need to worry (با to).",
    examples: {
      affirmative: "You ought to back up your files regularly, and guests are allowed to use the lounge.",
      negative: "You needn't print the ticket; a digital copy is fine.",
      question: "Were you allowed to bring notes into the test?",
      noteFa: "برای گذشته و آیندهٔ can در معنای اجازه از was/were allowed to و will be allowed to استفاده می‌کنیم.",
    },
    commonMistake: {
      wrong: "You needn't to apologize. / He ought study harder.",
      correct: "You needn't apologize. / He ought to study harder.",
      reasonFa: "پس از needn't حرف to نمی‌آید اما پس از ought حرف to الزامی است.",
    },
    preTest: {
      promptEn: "Students ___ use calculators during last week's exam.",
      options: ["weren't allowed to", "mustn't to", "didn't ought to", "needn't to"],
      correctIndex: 0,
      explanationFa: "برای بیان اجازه یا ممنوعیت در زمان گذشته از wasn't/weren't allowed to استفاده می‌کنیم.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جمله را با needn't بازنویسی کنید.",
        promptEn: "It isn't necessary for you to wait for me.",
        answerEn: "You needn't wait for me.",
        hintFa: "needn't + شکل سادهٔ فعل بدون to.",
      },
      {
        kind: "choice",
        instructionFa: "گزینهٔ درست را انتخاب کنید.",
        promptEn: "You ___ apologize to her; it was clearly your mistake.",
        options: ["ought to", "ought", "needn't to", "are allowed"],
        answerEn: "ought to",
        hintFa: "توصیهٔ اخلاقی با ought to + V1.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Visitors don't allowed to take flash photos.",
        correct: "Visitors aren't allowed to take flash photos.",
        reasonFa: "ساختار be allowed to با فعل to be (am/is/are) منفی می‌شود.",
      },
      {
        wrong: "She needn't to buy any snacks.",
        correct: "She needn't buy any snacks. (or doesn't need to buy)",
        reasonFa: "needn't فعل وجهی است و to نمی‌گیرد.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ قوانین مدرسه یا محیط کار سابق و فعلی خود با ought to، be allowed to، needn't، mustn't و don't have to بنویسید.",
    finalRecallPromptFa:
      "تفاوت ساختاری needn't با don't need to و کاربرد be allowed to در زمان گذشته و آینده را توضیح دهید.",
  },
  {
    id: "b1-06",
    level: "B1",
    lessonNumber: 6,
    globalNumber: 44,
    titleFa: "افعال وجهی برای احتمال و استنباط",
    titleEn: "Modals of Possibility & Deduction (Present)",
    subtopics: [
      "may، might و could",
      "must برای نتیجه‌گیری منطقی",
      "can't برای ناممکن بودن",
      "درجهٔ اطمینان و احتمال",
      "تفاوت حدس، امکان و استنباط",
    ],
    recommendedMinutes: 60,
    formulaEn: "Certain (95%+): must be | Possible (30–60%): may/might/could be | Impossible (0%): can't be",
    usageAndLimitsFa:
      "هنگام استنباط منطقی در زمان حال بر اساس شواهد، از must (حتماً همین‌طور است)، may/might/could (شاید) و can't (محال است) استفاده می‌کنیم.",
    contrastAndExceptionsFa:
      "نکتهٔ طلایی: متضاد must در معنای استنباط منطقی، can't است نه mustn't! (He's been working for 12 hours; he must be exhausted / That can't be true — نه That mustn't be true).",
    examples: {
      affirmative: "The lights are on, so someone must be home. It might be Sara.",
      negative: "That can't be Ali's car — his car is silver, not red.",
      question: "Could they be stuck in traffic right now?",
      noteFa: "برای استنباط دربارهٔ کاری که همین لحظه در جریان است: modal + be + V-ing (She must be sleeping).",
    },
    commonMistake: {
      wrong: "He mustn't be at home because his car isn't outside. / It can rains later.",
      correct: "He can't be at home because his car isn't outside. / It may/might/could rain later.",
      reasonFa: "برای استنباط منفی از can't استفاده می‌شود و برای احتمال آینده از may/might/could (نه can).",
    },
    preTest: {
      promptEn: "She hasn't eaten since breakfast. She ___ be starving!",
      options: ["can't", "must", "might not", "mustn't"],
      correctIndex: 1,
      explanationFa: "نتیجه‌گیری منطقی قوی بر اساس شواهد با must بیان می‌شود.",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "فعل وجهی استنباطی درست را انتخاب کنید.",
        promptEn: "You just saw him in Tehran ten minutes ago, so that ___ be him in Shiraz!",
        options: ["mustn't", "can't", "may not", "shouldn't"],
        answerEn: "can't",
        hintFa: "ناممکن بودن منطقی با can't بیان می‌شود.",
      },
      {
        kind: "fill",
        instructionFa: "جمله را با استنباط استمراری کامل کنید.",
        promptEn: "No one is answering the phone. They ___ (have) a meeting right now.",
        answerEn: "might be having / must be having",
        hintFa: "ساختار modal + be + V-ing.",
      },
    ],
    errorCorrections: [
      {
        wrong: "This bill mustn't be right — we only ordered two teas!",
        correct: "This bill can't be right — we only ordered two teas!",
        reasonFa: "برای بیان «محال است درست باشد» از can't استفاده می‌کنیم نه mustn't.",
      },
      {
        wrong: "Don't call him; he might is sleeping.",
        correct: "Don't call him; he might be sleeping.",
        reasonFa: "پس از might شکل سادهٔ be می‌آید.",
      },
    ],
    productionPromptFa:
      "۵ موقعیت روزمره (مثل چراغ روشن، پاسخ ندادن تلفن، خستگی یک دوست) را با طیف must، may/might/could و can't تحلیل کنید.",
    finalRecallPromptFa:
      "طیف اطمینان (must → may/might/could → can't) را توضیح دهید و بگویید چرا mustn't برای استنباط منفی به کار نمی‌رود.",
  },
  {
    id: "b1-07",
    level: "B1",
    lessonNumber: 7,
    globalNumber: 45,
    titleFa: "شرطی نوع صفر، اول و دوم",
    titleEn: "Zero, First & Second Conditionals + unless",
    subtopics: [
      "Zero Conditional",
      "First Conditional",
      "Second Conditional",
      "if و unless",
      "احتمال واقعی در برابر موقعیت فرضی",
      "زمان فعل در هر نوع شرطی",
    ],
    recommendedMinutes: 75,
    multiSessionRecommended: true,
    formulaEn: "0: If + V1, V1 | 1st: If + V1, will + V1 | 2nd: If + V2/were, would/could + V1 | unless = if...not",
    usageAndLimitsFa:
      "شرطی صفر برای قوانین کلی و عادت‌ها، شرطی اول برای موقعیت‌های واقعی و محتمل در آینده، و شرطی دوم برای موقعیت‌های غیرواقعی، خیالی یا بسیار بعید در حال و آینده به کار می‌رود.",
    contrastAndExceptionsFa:
      "در شرطی دوم، شکل گذشتهٔ فعل (knew, had, were) به زمان گذشته اشاره ندارد بلکه غیرواقعی بودن در زمان حال/آینده را نشان می‌دهد! در عبارت نصیحت If I were you همیشه were به کار می‌رود. unless به معنای if ... not است و بعد از آن جملهٔ مثبت می‌آید.",
    examples: {
      affirmative: "If I had more free time, I would learn Japanese. If you heat ice, it melts.",
      negative: "Unless you leave now, you'll miss the opening speech.",
      question: "What would you do if you won a scholarship abroad?",
      noteFa: "اگر بند if در ابتدای جمله بیاید کاما می‌گذاریم؛ اگر در بخش دوم بیاید کاما لازم نیست.",
    },
    commonMistake: {
      wrong: "If I would have money, I would buy it. / Unless you don't hurry, we'll be late.",
      correct: "If I had money, I would buy it. / Unless you hurry, we'll be late.",
      reasonFa: "در بند if شرطی دوم would نمی‌آید و unless خود منفی است پس don't اضافه است.",
    },
    preTest: {
      promptEn: "If I ___ you, I would accept that job offer immediately.",
      options: ["am", "were", "would be", "had been"],
      correctIndex: 1,
      explanationFa: "در شرطی دوم برای توصیه از ساختار استاندارد If I were you استفاده می‌شود.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "جملهٔ شرطی دوم را کامل کنید.",
        promptEn: "If she ___ (live) closer to work, she ___ (not/spend) two hours in traffic.",
        answerEn: "lived / wouldn't spend",
        hintFa: "بند شرط Past Simple و بند نتیجه would(n't) + V1.",
      },
      {
        kind: "transform",
        instructionFa: "جمله را با unless بازنویسی کنید.",
        promptEn: "If you don't practice daily, your speaking won't improve.",
        answerEn: "Unless you practice daily, your speaking won't improve.",
        hintFa: "If ... don't → Unless + فعل مثبت.",
      },
    ],
    errorCorrections: [
      {
        wrong: "If he would study harder, he would pass.",
        correct: "If he studied harder, he would pass.",
        reasonFa: "در بند if شرطی دوم از گذشتهٔ ساده استفاده می‌کنیم نه would.",
      },
      {
        wrong: "We won't go hiking unless it doesn't stop raining.",
        correct: "We won't go hiking unless it stops raining.",
        reasonFa: "unless = if not؛ استفاده از doesn't معنا را برعکس می‌کند.",
      },
    ],
    productionPromptFa:
      "۶ جمله بنویسید: ۲ شرطی صفر، ۲ شرطی اول (یکی با unless) و ۲ شرطی دوم دربارهٔ رؤیاها یا شرایط فرضی خودتان.",
    finalRecallPromptFa:
      "فرمول و تفاوت معنایی شرطی‌های صفر، اول و دوم و کاربرد unless را بدون جزوه توضیح دهید.",
  },
  {
    id: "b1-08",
    level: "B1",
    lessonNumber: 8,
    globalNumber: 46,
    titleFa: "جملات مجهول مقدماتی",
    titleEn: "Introduction to Passive Voice (Present & Past Simple)",
    subtopics: [
      "Passive Voice",
      "ساختار be + past participle",
      "مجهول در حال ساده و گذشتهٔ ساده",
      "بیان عامل با by",
      "تبدیل معلوم به مجهول",
      "کاربرد مجهول در خبر و گزارش",
    ],
    recommendedMinutes: 60,
    formulaEn: "Present Passive: am/is/are + V3 | Past Passive: was/were + V3 (+ by agent)",
    usageAndLimitsFa:
      "وقتی مفعول یا نتیجهٔ کار از انجام‌دهنده مهم‌تر است، یا انجام‌دهنده ناشناس، بدیهی یا در گزارش رسمی غیرضروری است، از ساختار مجهول استفاده می‌کنیم.",
    contrastAndExceptionsFa:
      "فقط وقتی عامل (by ...) اطلاعات جدید و مهمی اضافه می‌کند آن را می‌آوریم (The bridge was designed by a young architect). عباراتی مثل by someone / by people معمولاً حذف می‌شوند.",
    examples: {
      affirmative: "English is spoken worldwide, and this museum was built in 1937.",
      negative: "The tickets weren't refunded after the event was canceled.",
      question: "Where are these smartphones manufactured?",
      noteFa: "فقط افعال متعدی (مفعول‌پذیر) می‌توانند مجهول شوند؛ افعالی مثل arrive و happen هرگز مجهول نمی‌شوند.",
    },
    commonMistake: {
      wrong: "The accident was happened at midnight. / This cake made by my mom.",
      correct: "The accident happened at midnight. / This cake was made by my mom.",
      reasonFa: "happen فعل لازم است و مجهول نمی‌شود؛ جملهٔ دوم به فعل کمکی was نیاز دارد.",
    },
    preTest: {
      promptEn: "Over two million copies of this novel ___ last year.",
      options: ["sold", "were sold", "was sold", "are sold"],
      correctIndex: 1,
      explanationFa: "copies جمع و زمان گذشته (last year) است، پس were sold درست است.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جملهٔ معلوم زیر را به مجهول تبدیل کنید.",
        promptEn: "A local artist painted this mural in 2022.",
        answerEn: "This mural was painted by a local artist in 2022.",
        hintFa: "مفعول (This mural) فاعل جدید می‌شود + was + V3.",
      },
      {
        kind: "fill",
        instructionFa: "جمله را با مجهول حال ساده کامل کنید.",
        promptEn: "Fresh bread ___ (bake) here every morning, and online orders ___ (deliver) within an hour.",
        answerEn: "is baked / are delivered",
        hintFa: "bread غیرقابل‌شمارش مفرد و orders جمع است.",
      },
    ],
    errorCorrections: [
      {
        wrong: "The package was deliver yesterday afternoon.",
        correct: "The package was delivered yesterday afternoon.",
        reasonFa: "در مجهول همیشه شکل سوم فعل (delivered) پس از be می‌آید.",
      },
      {
        wrong: "A strange event was occurred last night.",
        correct: "A strange event occurred last night.",
        reasonFa: "occur مانند happen مفعول ندارد و مجهول نمی‌شود.",
      },
    ],
    productionPromptFa:
      "۵ جملهٔ خبری یا توصیفی دربارهٔ یک بنای تاریخی، یک محصول یا یک خبر اخیر با مجهول حال ساده و گذشتهٔ ساده بنویسید.",
    finalRecallPromptFa:
      "فرمول مجهول حال و گذشتهٔ ساده، زمان ذکر یا حذف by و دو فعلی که مجهول نمی‌شوند را توضیح دهید.",
  },
  {
    id: "b1-09",
    level: "B1",
    lessonNumber: 9,
    globalNumber: 47,
    titleFa: "گفتار غیرمستقیم: جمله‌های خبری",
    titleEn: "Reported Speech: Statements & Backshift",
    subtopics: [
      "Reported Speech",
      "say و tell",
      "تغییر ضمایر و عبارت‌های زمانی و مکانی",
      "backshift",
      "تغییر زمان‌ها در نقل قول غیرمستقیم",
      "مواردی که تغییر زمان ضروری نیست",
    ],
    recommendedMinutes: 75,
    formulaEn: "say (that) + clause | tell + person + (that) + clause | Tense Backshift: V1 → V2, V2 → had V3, will → would",
    usageAndLimitsFa:
      "برای نقل حرف دیگران بدون نقل‌قول مستقیم، معمولاً زمان فعل یک پله به عقب می‌رود (backshift) و ضمایر و قیدهای زمان/مکان (today → that day, here → there, tomorrow → the next day) متناسب با زاویهٔ دید گوینده تغییر می‌کنند.",
    contrastAndExceptionsFa:
      "تفاوت حیاتی say و tell: پس از tell حتماً مفعول شخصی می‌آید (She told me that...) اما پس از say مفعول مستقیم شخصی نمی‌آید (She said that... / She said to me that...). اگر گفته هنوز حقیقتی زنده و برقرار باشد یا فعل گزارش در زمان حال باشد (She says...), backshift ضروری نیست.",
    examples: {
      affirmative: "He told me that he was working on a new book and would finish it the next month.",
      negative: "She said (that) she hadn't seen the message.",
      question: "Direct: 'I live here.' → Reported: She said she lived there.",
      noteFa: "کلمهٔ that پس از say و tell قابل حذف است.",
    },
    commonMistake: {
      wrong: "He said me that he is busy. / She told that she would come.",
      correct: "He told me that he was busy. / She said that she would come.",
      reasonFa: "say مفعول شخصی مستقیم نمی‌گیرد و tell بدون مفعول شخصی نمی‌آید.",
    },
    preTest: {
      promptEn: "Direct: 'We have booked the tickets.' → They told us that they ___ the tickets.",
      options: ["have booked", "had booked", "booked", "would book"],
      correctIndex: 1,
      explanationFa: "در backshift، زمان Present Perfect به Past Perfect (had booked) تبدیل می‌شود.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جملهٔ زیر را به گفتار غیرمستقیم تبدیل کنید.",
        promptEn: "Mina said, 'I will call you tomorrow.'",
        answerEn: "Mina said that she would call me the next day.",
        hintFa: "I → she، will → would، you → me، tomorrow → the next day.",
      },
      {
        kind: "choice",
        instructionFa: "گزینهٔ درست را انتخاب کنید.",
        promptEn: "Our manager ___ us that the deadline had been extended.",
        options: ["said", "told", "spoke", "talked"],
        answerEn: "told",
        hintFa: "بلافاصله مفعول شخصی us آمده است.",
      },
    ],
    errorCorrections: [
      {
        wrong: "She said me she couldn't join us.",
        correct: "She told me she couldn't join us. (or She said to me...)",
        reasonFa: "پس از say مستقیماً ضمیر مفعولی me نمی‌آید.",
      },
      {
        wrong: "He told that he had lost his keys yesterday.",
        correct: "He said that he had lost his keys the day before.",
        reasonFa: "فعل tell نیاز به شنونده دارد و yesterday در نقل غیرمستقیم به the day before تبدیل می‌شود.",
      },
    ],
    productionPromptFa:
      "۵ جمله از آخرین گفت‌وگویی که با دوست یا همکارتان داشتید را به شکل گفتار غیرمستقیم (با say، tell و backshift) بازنویسی کنید.",
    finalRecallPromptFa:
      "تفاوت ساختاری say و tell و جدول backshift برای ۵ زمان اصلی را بدون جزوه بیان کنید.",
  },
  {
    id: "b1-10",
    level: "B1",
    lessonNumber: 10,
    globalNumber: 48,
    titleFa: "گفتار غیرمستقیم: سؤال و دستور",
    titleEn: "Reported Questions & Reported Commands",
    subtopics: [
      "Reported Questions",
      "سؤال‌های بله/خیر با if و whether",
      "سؤال‌های wh در گفتار غیرمستقیم",
      "Reported Commands",
      "tell و ask + object + infinitive",
      "ترتیب کلمات در سؤال غیرمستقیم",
    ],
    recommendedMinutes: 75,
    formulaEn: "Yes/No Q: asked (me) if/whether + S + V | Wh-Q: asked (me) + wh- + S + V | Command: told/asked + O + (not) to V1",
    usageAndLimitsFa:
      "در نقل سؤال، علامت سؤال حذف می‌شود و ترتیب کلمات به حالت خبری (فاعل + فعل) برمی‌گردد. برای سؤال بله/خیر از if/whether و برای دستور یا درخواست از tell/ask + شخص + (not) to + فعل استفاده می‌کنیم.",
    contrastAndExceptionsFa:
      "در سؤال غیرمستقیم هرگز فعل کمکی do/does/did را نگه نمی‌داریم (He asked where I lived — نه where did I live).",
    examples: {
      affirmative: "She asked me where I worked and whether I enjoyed my job.",
      negative: "The doctor told him not to lift heavy objects for two weeks.",
      question: "Direct: 'Can you send the file?' → He asked me to send the file.",
      noteFa: "در دستور منفی، not دقیقاً پیش از to قرار می‌گیرد: told us not to panic.",
    },
    commonMistake: {
      wrong: "He asked me where did I buy it. / She told me to not be late.",
      correct: "He asked me where I had bought it. / She told me not to be late.",
      reasonFa: "ترتیب سؤال غیرمستقیم خبری است (بدون did) و منفی مصدر به صورت not to است.",
    },
    preTest: {
      promptEn: "Direct: 'Are you coming to the seminar?' → She asked me ___ to the seminar.",
      options: [
        "if was I coming",
        "whether I was coming",
        "that I was coming",
        "was I coming",
      ],
      correctIndex: 1,
      explanationFa: "سؤال بله/خیر با if/whether و ترتیب خبری (I was coming) گزارش می‌شود.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "دستور زیر را به شکل غیرمستقیم گزارش کنید.",
        promptEn: "The librarian said to us, 'Don't talk loudly in the reading room.'",
        answerEn: "The librarian told us not to talk loudly in the reading room.",
        hintFa: "told + us + not to + V1.",
      },
      {
        kind: "transform",
        instructionFa: "سؤال زیر را گزارش کنید.",
        promptEn: "He asked, 'What time does the workshop start?'",
        answerEn: "He asked what time the workshop started.",
        hintFa: "does حذف می‌شود و ترتیب خبری + backshift اعمال می‌شود.",
      },
    ],
    errorCorrections: [
      {
        wrong: "She asked me did I like the movie.",
        correct: "She asked me if/whether I liked the movie.",
        reasonFa: "در سؤال بله/خیر غیرمستقیم if/whether می‌آید و did حذف می‌شود.",
      },
      {
        wrong: "My coach asked me that I run faster.",
        correct: "My coach asked me to run faster.",
        reasonFa: "درخواست و دستور با ask/tell + object + to-infinitive ساخته می‌شود.",
      },
    ],
    productionPromptFa:
      "۵ جمله از یک مصاحبه یا ویزیت پزشک (۲ سؤال بله/خیر، ۱ سؤال wh، ۱ دستور مثبت و ۱ دستور منفی) را به گفتار غیرمستقیم تبدیل کنید.",
    finalRecallPromptFa:
      "قواعد نقل سؤال بله/خیر، سؤال Wh و دستور مثبت/منفی را بدون جزوه توضیح دهید.",
  },
  {
    id: "b1-11",
    level: "B1",
    lessonNumber: 11,
    globalNumber: 49,
    titleFa: "جملات موصولی پیشرفته‌تر",
    titleEn: "Defining vs. Non-Defining Relative Clauses",
    subtopics: [
      "defining و non-defining relative clauses",
      "who، whom، which، whose، that و where",
      "استفاده از کاما در بندهای توضیحی",
      "حذف ضمیر موصولی در برخی ساختارها",
      "مرجع ضمیر موصولی و ابهام‌های احتمالی",
    ],
    recommendedMinutes: 75,
    formulaEn: "Defining (no commas, that OK, object pronoun optional) | Non-defining (, who/which/whose ..., NO that, NO omission)",
    usageAndLimitsFa:
      "بند موصولی تعریفی (defining) اطلاعات ضروری برای شناسایی اسم می‌دهد و کاما ندارد. بند توضیحی (non-defining) اطلاعات اضافی می‌دهد و حتماً بین دو کاما قرار می‌گیرد.",
    contrastAndExceptionsFa:
      "در بندهای non-defining (دارای کاما) هرگز نمی‌توان از that استفاده کرد و ضمیر موصولی هم قابل حذف نیست! ضمیر موصولی فقط در بند defining و زمانی که نقش مفعول داشته باشد حذف می‌شود: The book (that) I recommended.",
    examples: {
      affirmative: "My sister, who lives in Canada, is visiting us next month.",
      negative: "The student whose laptop broke didn't miss the deadline.",
      question: "Is this the colleague (whom/who) you mentioned yesterday?",
      noteFa: "تفاوت معنایی کاما: My brother who lives in Tehran (بیش از یک برادر دارم) در برابر My brother, who lives in Tehran, ... (فقط یک برادر دارم).",
    },
    commonMistake: {
      wrong: "Shiraz, that is famous for its gardens, attracts many tourists.",
      correct: "Shiraz, which is famous for its gardens, attracts many tourists.",
      reasonFa: "در بند موصولی توضیحی (پس از کاما) استفاده از that مجاز نیست.",
    },
    preTest: {
      promptEn: "Dr. Alavi, ___ research won an international prize, will speak today.",
      options: ["who", "whose", "that", "which"],
      correctIndex: 1,
      explanationFa: "برای بیان مالکیت (پژوهشِ او) از whose استفاده می‌کنیم.",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "در کدام جمله می‌توان ضمیر موصولی را حذف کرد؟",
        promptEn: "Select the sentence where the relative pronoun can be omitted:",
        options: [
          "The woman who called you is outside.",
          "The novel that I borrowed from you is brilliant.",
          "London, which I visited in 2022, was vibrant.",
          "The author whose book we read lives nearby.",
        ],
        answerEn: "The novel that I borrowed from you is brilliant.",
        hintFa: "در بند defining، ضمیر موصولی مفعولی (I borrowed [it]) قابل حذف است.",
      },
      {
        kind: "fill",
        instructionFa: "ضمیر موصولی مناسب و در صورت نیاز کاما قرار دهید.",
        promptEn: "My smartphone ___ I bought three years ago still works smoothly.",
        answerEn: ", which ... ,",
        hintFa: "My smartphone از قبل مشخص است پس بند non-defining با کاما و which لازم است.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Our office, that was renovated last year, has a bright lounge.",
        correct: "Our office, which was renovated last year, has a bright lounge.",
        reasonFa: "پس از کاما در بند غیرتعریفی باید which به کار رود نه that.",
      },
      {
        wrong: "The hotel where we stayed in was quiet.",
        correct: "The hotel where we stayed was quiet. (or ...which we stayed in...)",
        reasonFa: "where خود شامل حرف اضافه (in which) است؛ آوردن in دوباره غلط است.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ شهر، کتاب‌ها و افراد مهم زندگی خود بنویسید شامل ۲ بند defining (یکی با حذف ضمیر)، ۲ بند non-defining با کاما و ۱ جمله با whose.",
    finalRecallPromptFa:
      "سه تفاوت کلیدی بین defining و non-defining relative clauses را بدون جزوه بیان کنید.",
  },
  {
    id: "b1-12",
    level: "B1",
    lessonNumber: 12,
    globalNumber: 50,
    titleFa: "الگوهای gerund و infinitive",
    titleEn: "Gerund & Infinitive Patterns + Meaning Changes",
    subtopics: [
      "فعل + ing",
      "فعل + to-infinitive",
      "فعل + object + infinitive",
      "stop، remember، forget، try و regret",
      "تفاوت تغییر معنی در برخی الگوها",
      "افعال دارای حرف اضافه و gerund",
    ],
    recommendedMinutes: 75,
    formulaEn: "remember/forget/stop/try/regret + V-ing (past/action itself) ≠ + to-V1 (purpose/duty/attempt)",
    usageAndLimitsFa:
      "برخی افعال با تغییر gerund به to-infinitive کاملاً تغییر معنا می‌دهند! همچنین ساختار verb + object + to-infinitive (advise/allow/encourage/persuade someone to do) در سطح B1 بسیار پرکاربرد است.",
    contrastAndExceptionsFa:
      "stop smoking (سیگار را ترک کرد) ≠ stop to smoke (ایستاد تا سیگار بکشد). remember locking (قفل کردن در گذشته را به یاد می‌آورد) ≠ remember to lock (یادت باشد قفل کنی). try restarting (امتحان کردن یک راه‌حل) ≠ try to lift (تلاش فیزیکی/سخت). پس از حروف اضافه همیشه gerund می‌آید (look forward to seeing you).",
    examples: {
      affirmative: "I remember meeting him in 2021, and please remember to lock the door tonight.",
      negative: "She stopped checking her phone every minute to focus better.",
      question: "Have you tried restarting your router? Did they advise you to apply?",
      noteFa: "در look forward to، به دلیل اینکه to حرف اضافه است، بعد از آن همیشه V-ing می‌آید!",
    },
    commonMistake: {
      wrong: "I look forward to hear from you. / He stopped to smoke two years ago (به معنای ترک سیگار).",
      correct: "I look forward to hearing from you. / He stopped smoking two years ago.",
      reasonFa: "to در look forward to حرف اضافه است (hearing) و ترک عادت با stop + V-ing بیان می‌شود.",
    },
    preTest: {
      promptEn: "On the way home, we stopped ___ some fresh bread.",
      options: ["buying", "to buy", "buy", "for buying"],
      correctIndex: 1,
      explanationFa: "توقف کردن «به‌منظور» انجام کاری با stop + to-infinitive بیان می‌شود.",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "با توجه به معنا گزینهٔ درست را انتخاب کنید.",
        promptEn: "I'll never forget ___ the northern lights for the first time.",
        options: ["to see", "seeing", "see", "saw"],
        answerEn: "seeing",
        hintFa: "خاطرهٔ اتفاقی که در گذشته رخ داده با forget + V-ing بیان می‌شود.",
      },
      {
        kind: "fill",
        instructionFa: "جمله‌ها را کامل کنید.",
        promptEn: "My mentor encouraged me ___ (apply) and I apologized for ___ (be) late.",
        answerEn: "to apply / being",
        hintFa: "encourage + O + to-V1 و apologize for + V-ing.",
      },
    ],
    errorCorrections: [
      {
        wrong: "She suggested me to take a taxi.",
        correct: "She suggested taking a taxi. (or ...suggested that I take a taxi.)",
        reasonFa: "فعل suggest الگوی suggest someone to do ندارد!",
      },
      {
        wrong: "I regret telling you that your application was rejected.",
        correct: "I regret to tell you that your application was rejected.",
        reasonFa: "اعلام خبر ناخوشایند رسمی با regret to inform/tell بیان می‌شود.",
      },
    ],
    productionPromptFa:
      "۳ جفت جمله برای نشان دادن تغییر معنا در stop، remember و try بنویسید + ۲ جمله با verb + preposition + gerund (مثل insist on, look forward to).",
    finalRecallPromptFa:
      "تفاوت معنایی gerund و infinitive پس از stop، remember، forget، try و regret را بدون جزوه توضیح دهید.",
  },
  {
    id: "b1-13",
    level: "B1",
    lessonNumber: 13,
    globalNumber: 51,
    titleFa: "عادت‌ها و وضعیت‌های گذشته و حال",
    titleEn: "used to, would, be used to & get used to",
    subtopics: [
      "used to",
      "would برای عادت‌های گذشته",
      "be used to + noun/gerund",
      "get used to + noun/gerund",
      "تفاوت عادت گذشته با سازگار شدن در زمان حال",
    ],
    recommendedMinutes: 60,
    formulaEn: "Past habit/state: used to + V1 | Past action only: would + V1 | Familiar/Adapting: be/get used to + Noun/V-ing",
    usageAndLimitsFa:
      "used to برای عادت‌ها و وضعیت‌های گذشته که دیگر برقرار نیستند به کار می‌رود. would فقط برای عادت‌های عملی گذشته (نه وضعیت‌ها) استفاده می‌شود. be used to یعنی «عادت داشتن (برایم عادی است)» و get used to یعنی «در حال عادت کردن».",
    contrastAndExceptionsFa:
      "نکتهٔ کلیدی: پس از used to شکل سادهٔ فعل می‌آید (I used to live)، اما در be/get used to کلمهٔ to حرف اضافه است پس Noun یا V-ing می‌آید (I'm used to waking up early). همچنین نمی‌توان گفت I would live in Shiraz برای وضعیت!",
    examples: {
      affirmative: "I used to live in a small town, and every summer we would ride our bikes to the river.",
      negative: "She isn't used to driving in heavy snow yet, but she's getting used to it.",
      question: "Did you use to play any instruments as a child?",
      noteFa: "در سؤال و منفی با did، حرف d از used حذف می‌شود: didn't use to / Did you use to?",
    },
    commonMistake: {
      wrong: "I am used to wake up at 6. / When I was a kid, I would have a red bike.",
      correct: "I am used to waking up at 6. / When I was a kid, I used to have a red bike.",
      reasonFa: "be used to با V-ing می‌آید و have (مالکیت/وضعیت) با would نمی‌آید.",
    },
    preTest: {
      promptEn: "At first the noise bothered me, but now I ___ living near the station.",
      options: ["used to", "am used to", "would", "use to"],
      correctIndex: 1,
      explanationFa: "عادی شدن یک وضعیت فعلی با be used to + V-ing بیان می‌شود.",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "کدام جمله نادرست است؟",
        promptEn: "Identify the INCORRECT sentence about the past:",
        options: [
          "My grandfather would tell us stories every evening.",
          "We used to own a tiny bookstore.",
          "We would own a tiny bookstore.",
          "Did you use to enjoy math?",
        ],
        answerEn: "We would own a tiny bookstore.",
        hintFa: "own یک فعل حالتی/وضعیتی است و با would برای عادت گذشته نمی‌آید.",
      },
      {
        kind: "fill",
        instructionFa: "با used to، be used to یا get used to کامل کنید.",
        promptEn: "I ___ (drink) four coffees a day, but now I'm trying to ___ (drink) herbal tea.",
        answerEn: "used to drink / get used to drinking",
        hintFa: "عادت گذشته + فرآیند سازگار شدن.",
      },
    ],
    errorCorrections: [
      {
        wrong: "She didn't used to like spicy food.",
        correct: "She didn't use to like spicy food.",
        reasonFa: "پس از didn't فعل به شکل سادهٔ use to برمی‌گردد.",
      },
      {
        wrong: "He quickly got used to speak in public.",
        correct: "He quickly got used to speaking in public.",
        reasonFa: "پس از get used to باید V-ing (یا اسم) آورد.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ تفاوت زندگی پنج سال پیش و امروزتان بنویسید که شامل used to، would، didn't use to، be used to و get used to باشد.",
    finalRecallPromptFa:
      "تفاوت ساختاری و معنایی چهار ساختار used to، would، be used to و get used to را بدون جزوه بیان کنید.",
  },
  {
    id: "b1-14",
    level: "B1",
    lessonNumber: 14,
    globalNumber: 52,
    titleFa: "ساختارهای so، such، too و enough",
    titleEn: "Result & Degree Clauses: so, such, too, enough",
    subtopics: [
      "so + adjective/adverb",
      "such + noun phrase",
      "too + adjective",
      "adjective + enough",
      "enough + noun",
      "so ... that و such ... that",
    ],
    recommendedMinutes: 60,
    formulaEn: "so + adj/adv (+ that...) | such + (a/an) + adj + noun (+ that...) | too + adj + to-V1 | adj + enough + to-V1",
    usageAndLimitsFa:
      "so پیش از صفت یا قید تنها می‌آید و such پیش از گروه اسمی (صفت + اسم). هر دو با that نتیجهٔ شدت یک ویژگی را بیان می‌کنند. too و enough نیز همراه با to-infinitive امکان یا عدم امکان انجام کار را نشان می‌دهند.",
    contrastAndExceptionsFa:
      "استثنای مهم: با کمیت‌سنج‌های many، much، few و little از so استفاده می‌کنیم نه such! (so many people، so much noise — اما such a lot of people).",
    examples: {
      affirmative: "It was such an inspiring lecture that everyone applauded for minutes.",
      negative: "The explanation was so clear that nobody had any doubts.",
      question: "Is the room quiet enough for you to record your podcast?",
      noteFa: "در such + اسم جمع یا غیرقابل‌شمارش، حرف a/an حذف می‌شود: such lovely weather / such kind people.",
    },
    commonMistake: {
      wrong: "It was so a hot day. / There were such many tourists.",
      correct: "It was such a hot day. / There were so many tourists.",
      reasonFa: "قبل از گروه اسمی a hot day از such و قبل از many از so استفاده می‌کنیم.",
    },
    preTest: {
      promptEn: "They gave us ___ helpful advice that we solved the issue in an hour.",
      options: ["so", "such", "such a", "too"],
      correctIndex: 1,
      explanationFa: "advice غیرقابل‌شمارش است، پس such بدون a می‌آید.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "با so، such یا such a/an پر کنید.",
        promptEn: "The box was ___ heavy that I couldn't lift it; it was ___ heavy box!",
        answerEn: "so / such a",
        hintFa: "صفت تنها → so؛ صفت + اسم مفرد قابل‌شمارش → such a.",
      },
      {
        kind: "transform",
        instructionFa: "جمله را با too ... to بازنویسی کنید.",
        promptEn: "The tea is so hot that I can't drink it.",
        answerEn: "The tea is too hot for me to drink.",
        hintFa: "too + adj + (for me) + to + V1.",
      },
    ],
    errorCorrections: [
      {
        wrong: "She speaks such fluently that everyone thinks she's a native speaker.",
        correct: "She speaks so fluently that everyone thinks she's a native speaker.",
        reasonFa: "پیش از قید fluently باید so به کار رود نه such.",
      },
      {
        wrong: "He didn't work carefully enough for passing the audit.",
        correct: "He didn't work carefully enough to pass the audit.",
        reasonFa: "الگوی استاندارد enough + to-infinitive است.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ یک فیلم، سفر یا چالش اخیر بنویسید که شامل so...that، such a...that، so many/much، too...to و enough to باشد.",
    finalRecallPromptFa:
      "تفاوت so و such، جایگاه a/an و استثنای many/much/few/little را بدون جزوه توضیح دهید.",
  },
  {
    id: "b1-15",
    level: "B1",
    lessonNumber: 15,
    globalNumber: 53,
    titleFa: "سؤال‌های پیچیده‌تر",
    titleEn: "Indirect, Tag, Negative, Subject/Object & Embedded Questions",
    subtopics: [
      "indirect questions",
      "question tags",
      "negative questions",
      "subject questions و object questions",
      "embedded questions",
      "پاسخ کوتاه و ساختارهای تأییدی",
    ],
    recommendedMinutes: 75,
    formulaEn: "Subject Q: Who called you? | Object Q: Who did you call? | Tag: Positive, negative? / Negative, positive?",
    usageAndLimitsFa:
      "در سؤال فاعلی (Who broke the vase?) خود Who فاعل است پس do/did نمی‌آید. در question tags جملهٔ مثبت تگ منفی و جملهٔ منفی تگ مثبت می‌گیرد. سؤال‌های توکار (embedded) بخشی از یک جملهٔ خبری یا سؤالی دیگرند و ترتیب خبری دارند.",
    contrastAndExceptionsFa:
      "تگ‌های خاص که باید حفظ کنید: I am late, aren't I? | Let's go, shall we? | Open the door, will you? | Nobody called, did they? (چون nobody منفی و از نظر ضمیر جمع they است).",
    examples: {
      affirmative: "You've met Reza before, haven't you? — I wonder where he works now.",
      negative: "Didn't you receive my email? (بیان تعجب یا انتظار پاسخ مثبت)",
      question: "Who invited Sara? (سؤال فاعلی) vs. Who did Sara invite? (سؤال مفعولی)",
      noteFa: "در پاسخ به سؤال منفی، Yes به معنای «بله، انجام دادم» و No به معنای «نه، انجام ندادم» است (برخلاف فارسی!).",
    },
    commonMistake: {
      wrong: "Who did break the window? / I'm right, amn't I? / I don't know what does it mean.",
      correct: "Who broke the window? / I'm right, aren't I? / I don't know what it means.",
      reasonFa: "در سؤال فاعلی did نمی‌آید، تگ I am برابر aren't I است و سؤال توکار ترتیب خبری دارد.",
    },
    preTest: {
      promptEn: "Nobody noticed the typo in the slide, ___?",
      options: ["didn't they", "did they", "did he", "didn't he"],
      correctIndex: 1,
      explanationFa: "nobody معنای منفی دارد (پس تگ مثبت می‌شود) و با ضمیر they ارجاع داده می‌شود.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "question tag مناسب را بنویسید.",
        promptEn: "Let's review the notes, ___? And you won't forget the deadline, ___?",
        answerEn: "shall we / will you",
        hintFa: "Let's → shall we؛ won't → will you.",
      },
      {
        kind: "choice",
        instructionFa: "کدام گزینه یک Subject Question درست است؟",
        promptEn: "Ask about the person who designed this website:",
        options: [
          "Who did design this website?",
          "Who designed this website?",
          "Who was design this website?",
          "Whom designed this website?",
        ],
        answerEn: "Who designed this website?",
        hintFa: "وقتی دربارهٔ فاعل می‌پرسیم فعل کمکی did نمی‌آوریم.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Could you tell me if is the museum open on Mondays?",
        correct: "Could you tell me if the museum is open on Mondays?",
        reasonFa: "در سؤال غیرمستقیم ترتیب کلمات خبری است (the museum is).",
      },
      {
        wrong: "She rarely complains, doesn't she?",
        correct: "She rarely complains, does she?",
        reasonFa: "rarely جمله را منفی می‌کند، پس تگ باید مثبت (does she) باشد.",
      },
    ],
    productionPromptFa:
      "۵ جمله بسازید: ۱ سؤال فاعلی، ۱ سؤال مفعولی، ۱ سؤال توکار با I wonder...، ۱ سؤال منفی تعجبی و ۱ جمله با question tag خاص.",
    finalRecallPromptFa:
      "تفاوت subject question و object question و ۴ تگ استثنایی (I'm / Let's / Nobody / rarely) را توضیح دهید.",
  },
  {
    id: "b1-16",
    level: "B1",
    lessonNumber: 16,
    globalNumber: 54,
    titleFa: "صفات و قیدهای پیشرفته‌تر",
    titleEn: "Adjective Order, -ed/-ing Adjectives & Adverb Placement",
    subtopics: [
      "adjective و adverb",
      "adjective order",
      "bored و boring و سایر صفت‌های ed/ing",
      "قیدهای شدت و درجه",
      "adverbs of manner، frequency و degree",
      "جایگاه قید در جمله",
    ],
    recommendedMinutes: 60,
    formulaEn: "Order: Opinion → Size → Age → Shape → Color → Origin → Material → Purpose (OSASCOMP) | -ed (feeling) vs. -ing (cause)",
    usageAndLimitsFa:
      "صفات مختوم به -ing ویژگی یا علت ایجاد احساس را توصیف می‌کنند (an exhausting day) و صفات -ed احساسِ فرد را نشان می‌دهند (I feel exhausted). وقتی چند صفت قبل از اسم می‌آیند، ترتیب طبیعی OSASCOMP رعایت می‌شود.",
    contrastAndExceptionsFa:
      "در انگلیسی میان فعل و مفعول مستقیم معمولاً قید نمی‌آوریم (She speaks English fluently — نه She speaks fluently English). قیدهای درجه (quite, fairly, extremely) قبل از صفت/قید می‌آیند.",
    examples: {
      affirmative: "She bought a lovely small antique wooden writing desk.",
      negative: "I wasn't bored at all because the documentary was genuinely fascinating.",
      question: "Did he explain the instructions clearly enough?",
      noteFa: "تفاوت hard (سخت/زیاد: He works hard) با hardly (به‌ندرت/تقریباً نه: He hardly works).",
    },
    commonMistake: {
      wrong: "I am very boring in this lecture. / She speaks very well English.",
      correct: "I am very bored in this lecture. / She speaks English very well.",
      reasonFa: "احساس فرد با bored بیان می‌شود و قید حالت بین فعل و مفعول قرار نمی‌گیرد.",
    },
    preTest: {
      promptEn: "Choose the natural adjective order:",
      options: [
        "a leather black Italian jacket",
        "a stylish black Italian leather jacket",
        "an Italian stylish leather black jacket",
        "a black stylish Italian leather jacket",
      ],
      correctIndex: 1,
      explanationFa: "ترتیب صحیح: نظر (stylish) ← رنگ (black) ← مبدأ (Italian) ← جنس (leather).",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "شکل درست صفت (-ed یا -ing) را بنویسید.",
        promptEn: "The puzzle was so ___ (confuse) that even the teacher looked ___ (confuse).",
        answerEn: "confusing / confused",
        hintFa: "معما علت است (confusing) و معلم صاحب احساس (confused).",
      },
      {
        kind: "choice",
        instructionFa: "جملهٔ با جایگاه قید درست را انتخاب کنید.",
        promptEn: "Select the natural sentence:",
        options: [
          "He finished quickly his homework.",
          "He quickly finished his homework.",
          "Quickly he finished his homework yesterday at home always.",
          "He finished his homework hardly.",
        ],
        answerEn: "He quickly finished his homework.",
        hintFa: "قید حالت می‌تواند قبل از فعل اصلی یا بعد از مفعول بیاید، اما نه بین فعل و مفعول.",
      },
    ],
    errorCorrections: [
      {
        wrong: "The news was very shocked to everyone.",
        correct: "The news was very shocking to everyone.",
        reasonFa: "خبر علت ایجاد شوک است پس shocking درست است.",
      },
      {
        wrong: "She drives carefully the car in the rain.",
        correct: "She drives the car carefully in the rain.",
        reasonFa: "بین فعل و مفعول (drives the car) قید حالت قرار نمی‌گیرد.",
      },
    ],
    productionPromptFa:
      "۵ جمله بنویسید شامل ۳ جفت صفت -ed/-ing، یک گروه اسمی با سه صفت به ترتیب OSASCOMP و دو قید حالت و درجه در جایگاه صحیح.",
    finalRecallPromptFa:
      "تفاوت صفات -ed/-ing، ترتیب استاندارد صفات و قانون قرار ندادن قید بین فعل و مفعول را توضیح دهید.",
  },
  {
    id: "b1-17",
    level: "B1",
    lessonNumber: 17,
    globalNumber: 55,
    titleFa: "حروف تعریف، تعیین‌کننده‌ها و ضمیرها",
    titleEn: "Articles, Distributives (each/every/both/either/neither) & Pronouns",
    subtopics: [
      "کاربرد دقیق‌تر a، an و the",
      "zero article",
      "each، every، both، either و neither",
      "all، most و none",
      "indefinite pronouns",
      "مرجع ضمیر و جلوگیری از تکرار",
    ],
    recommendedMinutes: 60,
    formulaEn: "both + plural | either/neither + singular noun | neither of + plural noun + singular/plural verb | each/every + singular",
    usageAndLimitsFa:
      "both، either و neither منحصراً برای دو مورد به کار می‌روند؛ all، every و none برای سه مورد یا بیشتر. each فردبه‌فرد را برجسته می‌کند و every گروه را یکجا می‌بیند.",
    contrastAndExceptionsFa:
      "تفاوت all/most با all of/most of: وقتی اسم کلی است of نمی‌آوریم (Most people agree)، اما وقتی اسم تعیین‌کننده دارد (the, my, these) از of استفاده می‌کنیم (Most of the students in this class).",
    examples: {
      affirmative: "Both options are practical, and each participant receives a certificate.",
      negative: "Neither hotel was available, so we tried a guesthouse instead.",
      question: "Have you read either of those two articles?",
      noteFa: "در انگلیسی رسمی، neither of + plural noun با فعل مفرد می‌آید (Neither of them is ready).",
    },
    commonMistake: {
      wrong: "Most of people like music. / Neither of the two answers are not right.",
      correct: "Most people like music. / Neither of the two answers is right.",
      reasonFa: "برای معنای کلی of حذف می‌شود و neither خود منفی است.",
    },
    preTest: {
      promptEn: "There are two doors, and you can use ___ of them.",
      options: ["every", "either", "all", "none"],
      correctIndex: 1,
      explanationFa: "برای «هر کدام از دو مورد» از either استفاده می‌کنیم.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "با each، both، either یا neither کامل کنید.",
        promptEn: "I liked ___ shirts, but ___ of them was in my size!",
        answerEn: "both / neither",
        hintFa: "دو پیراهن: هر دو را پسندیدم اما هیچ‌کدام سایزم نبود.",
      },
      {
        kind: "choice",
        instructionFa: "جملهٔ صحیح را انتخاب کنید.",
        promptEn: "Which sentence uses zero article / determiners accurately?",
        options: [
          "Every students must sign the sheet.",
          "Every student must sign the sheet.",
          "All of books are expensive nowadays.",
          "Both of car were parked outside.",
        ],
        answerEn: "Every student must sign the sheet.",
        hintFa: "پس از every و each همیشه اسم مفرد و فعل مفرد می‌آید.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Each of the players have a unique number.",
        correct: "Each of the players has a unique number.",
        reasonFa: "هستهٔ فاعل Each (مفرد) است، پس فعل مفرد has می‌گیرد.",
      },
      {
        wrong: "He goes to the university by the bus.",
        correct: "He goes to university by bus.",
        reasonFa: "برای کارکرد نهادی university/school/hospital و وسایل نقلیه پس از by حرف تعریف حذف می‌شود.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ دو گزینهٔ تحصیلی یا شغلی با both، either، neither، each/every و most/most of بنویسید.",
    finalRecallPromptFa:
      "تفاوت both/either/neither (برای دو مورد) با all/every/none و قانون حذف of در most people را توضیح دهید.",
  },
  {
    id: "b1-18",
    level: "B1",
    lessonNumber: 18,
    globalNumber: 56,
    titleFa: "اسم‌ها و گروه‌های اسمی",
    titleEn: "Compound Nouns, Collective Nouns & Noun Phrases",
    subtopics: [
      "compound nouns",
      "جمع‌های بی‌قاعده",
      "اسم‌های جمعی",
      "اسم‌های قابل‌شمارش و غیرقابل‌شمارش",
      "noun phrases",
      "صفت‌ها و تعیین‌کننده‌ها در گروه اسمی",
      "مالکیت و عبارت‌های of",
    ],
    recommendedMinutes: 60,
    formulaEn: "Determiner + Modifier(s) + Noun Modifier (singular!) + Head Noun | 's (people/time) vs. of (things/formal)",
    usageAndLimitsFa:
      "در اسم‌های مرکب (compound nouns) مانند a shoe shop یا a five-minute break، اسم اول نقش صفت دارد و تقریباً همیشه مفرد می‌ماند. اسم‌های جمعی (team, family, staff) بسته به واحد دیدن یا افراد درونش فعل مفرد یا جمع (به‌ویژه در UK) می‌گیرند.",
    contrastAndExceptionsFa:
      "برای اشخاص، حیوانات و عبارت‌های زمانی از 's استفاده می‌کنیم (today's meeting, a week's holiday) و برای اشیای بی‌جان معمولاً از of یا اسم مرکب (the leg of the table / the table leg).",
    examples: {
      affirmative: "We took a ten-minute break after today's budget meeting.",
      negative: "The luggage wasn't heavy, and the furniture fit easily in the van.",
      question: "Where is the entrance to the city library?",
      noteFa: "کلمات luggage، furniture، equipment، research و accommodation همگی غیرقابل‌شمارش‌اند (برای شمارش: a piece of furniture).",
    },
    commonMistake: {
      wrong: "a two-hours drive / a shoes store / many furnitures",
      correct: "a two-hour drive / a shoe store / a lot of furniture",
      reasonFa: "اسم توصیف‌کننده در ترکیب (two-hour, shoe) مفرد می‌ماند و furniture غیرقابل‌شمارش است.",
    },
    preTest: {
      promptEn: "We stayed at a ___ hotel near the coast.",
      options: ["five-stars", "five-star", "five stars", "fives-star"],
      correctIndex: 1,
      explanationFa: "در صفت مرکب پیش از اسم، عدد + اسم مفرد با خط تیره می‌آید (five-star).",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "اسم‌های مرکب و غیرقابل‌شمارش را درست بنویسید.",
        promptEn: "They bought three pieces of ___ (equipment) for a ___ (three / day) expedition.",
        answerEn: "equipment / three-day",
        hintFa: "equipment جمع بسته نمی‌شود و three-day مفرد می‌ماند.",
      },
      {
        kind: "choice",
        instructionFa: "کدام عبارت مالکیت طبیعی‌تر است؟",
        promptEn: "Choose the most natural phrase:",
        options: [
          "the roof of the car",
          "the car's roof's color",
          "the meeting of tomorrow",
          "a holiday of two weeks's",
        ],
        answerEn: "the roof of the car",
        hintFa: "برای بخش‌های اشیا ساختار of (یا car roof) بسیار طبیعی است.",
      },
    ],
    errorCorrections: [
      {
        wrong: "She gave me a twenty-dollars bill.",
        correct: "She gave me a twenty-dollar bill.",
        reasonFa: "twenty-dollar پیش از bill نقش صفت دارد و مفرد می‌ماند.",
      },
      {
        wrong: "All the laboratory equipments are brand new.",
        correct: "All the laboratory equipment is brand new.",
        reasonFa: "equipment غیرقابل‌شمارش است و بدون s با فعل مفرد می‌آید.",
      },
    ],
    productionPromptFa:
      "۵ جمله بنویسید که شامل ۲ صفت/اسم مرکب عددی (مثل a ten-minute walk)، ۲ اسم غیرقابل‌شمارش مهم (equipment/furniture/research) و ۱ ترکیب مالکیت زمانی (yesterday's ...) باشد.",
    finalRecallPromptFa:
      "چرا در a five-star hotel کلمهٔ star مفرد می‌ماند و ۵ اسم غیرقابل‌شمارش پرخطا در انگلیسی چیستند؟",
  },
  {
    id: "b1-19",
    level: "B1",
    lessonNumber: 19,
    globalNumber: 57,
    titleFa: "حروف اضافه و افعال چندبخشی",
    titleEn: "Prepositional Combinations & Phrasal Verbs",
    subtopics: [
      "verb + preposition",
      "adjective + preposition",
      "noun + preposition",
      "phrasal verbs",
      "تفاوت phrasal verb و prepositional verb",
      "جایگاه مفعول در افعال چندبخشی",
      "حروف اضافهٔ زمان، مکان و جهت",
    ],
    recommendedMinutes: 75,
    formulaEn: "Separable Phrasal Verb: turn off the light / turn the light off / turn it off (NOT turn off it!)",
    usageAndLimitsFa:
      "افعال عبارتی (phrasal verbs) ترکیبی از فعل + قید/حرف اضافه با معنای جدیدند (give up, turn down, figure out). در افعال عبارتی جداشدنی، اگر مفعول ضمیر باشد (it, them, him) حتماً باید بین فعل و جزء دوم قرار گیرد!",
    contrastAndExceptionsFa:
      "در افعال حرف‌اضافه‌ای جدا‌نشدنی (prepositional verbs) مثل look after، depend on و wait for، مفعول همیشه بعد از حرف اضافه می‌آید (look after her — نه look her after).",
    examples: {
      affirmative: "Please turn the volume down, or turn it down completely.",
      negative: "Our plan depends on the weather; we can't rely on luck alone.",
      question: "Did you figure out the solution? — Yes, I figured it out!",
      noteFa: "ترکیب‌های اسم/صفت + حرف اضافه را یکجا یاد بگیرید: reason for، solution to، proud of، keen on، responsible for.",
    },
    commonMistake: {
      wrong: "Here is your coat; put on it. / It depends of your decision.",
      correct: "Here is your coat; put it on. / It depends on your decision.",
      reasonFa: "مفعول ضمیری بین put و on می‌آید و حرف اضافهٔ depend همیشه on است.",
    },
    preTest: {
      promptEn: "The music is too loud. Could you please ___?",
      options: ["turn down it", "turn it down", "it turn down", "down turn it"],
      correctIndex: 1,
      explanationFa: "در phrasal verb جداشدنی، ضمیر مفعولی (it) حتماً وسط قرار می‌گیرد.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "حرف اضافهٔ درست را قرار دهید.",
        promptEn: "She is responsible ___ the design and very proud ___ her team's solution ___ the problem.",
        answerEn: "for / of / to",
        hintFa: "responsible for / proud of / solution to.",
      },
      {
        kind: "choice",
        instructionFa: "کدام گزینه با فعل جدانشدنی look after درست است؟",
        promptEn: "Don't worry about the plants; I'll ___.",
        options: ["look them after", "look after them", "them look after", "after look them"],
        answerEn: "look after them",
        hintFa: "look after جدانشدنی است، پس ضمیر پس از after می‌آید.",
      },
    ],
    errorCorrections: [
      {
        wrong: "They called off it because of the storm.",
        correct: "They called it off because of the storm.",
        reasonFa: "call off جداشدنی است و ضمیر it باید بین call و off بیاید.",
      },
      {
        wrong: "What is the reason of this delay?",
        correct: "What is the reason for this delay?",
        reasonFa: "حرف اضافهٔ صحیح reason برابر for است.",
      },
    ],
    productionPromptFa:
      "۵ جمله بسازید شامل ۲ فعل عبارتی جداشدنی با ضمیر مفعولی (مثل pick it up, figure it out)، ۱ فعل جدانشدنی (look after / depend on) و ۲ ترکیب صفت/اسم + حرف اضافه.",
    finalRecallPromptFa:
      "قانون جایگاه ضمیر مفعولی در phrasal verbs جداشدنی و تفاوت آن با prepositional verbs را توضیح دهید.",
  },
  {
    id: "b1-20",
    level: "B1",
    lessonNumber: 20,
    globalNumber: 58,
    titleFa: "بندهای علت، نتیجه، هدف و تضاد",
    titleEn: "Clauses of Cause, Result, Purpose & Contrast",
    subtopics: [
      "because، since و as",
      "so و therefore",
      "although، even though و though",
      "in order to و so that",
      "while و whereas",
      "اتصال بندهای مستقل و وابسته",
    ],
    recommendedMinutes: 75,
    formulaEn: "Cause: because/since/as + clause | Purpose: in order to + V1 / so that + S + modal | Contrast: although/even though/whereas + clause",
    usageAndLimitsFa:
      "since و as مانند because علت را بیان می‌کنند اما لحن رسمی‌تر یا ملایم‌تری دارند. in order to برای بیان هدف با فعل ساده و so that با بند کامل (معمولاً با can/could/will/would) می‌آید. while و whereas برای مقایسهٔ دو ویژگی متضاد کنار هم عالی هستند.",
    contrastAndExceptionsFa:
      "تفاوت ساختاری بسیار مهم: although/even though + بند کامل (Although it rained)، اما despite / in spite of + اسم یا V-ing (Despite the rain). همچنین therefore قید ربطی است و با نقطه یا نقطه‌ویرگول می‌آید نه صرفاً کاما.",
    examples: {
      affirmative: "I left early in order to catch the train, so that I wouldn't miss the opening.",
      negative: "Even though the budget was tight, the event succeeded; therefore, we'll repeat it.",
      question: "Why does Ali prefer mornings, whereas his sister works best at night?",
      noteFa: "so that برای زمانی که فاعل جملهٔ اول و هدف متفاوتند ضروری است: I spoke slowly so that they could take notes.",
    },
    commonMistake: {
      wrong: "I came early so that to get a good seat. / Although he studied, but he failed.",
      correct: "I came early in order to get a good seat. (or ...so that I could get...) / Although he studied, he failed.",
      reasonFa: "پس از so that بند کامل می‌آید نه مصدر با to، و although با but ترکیب نمی‌شود.",
    },
    preTest: {
      promptEn: "She turned off notifications ___ she could focus on writing.",
      options: ["in order to", "so that", "because of", "whereas"],
      correctIndex: 1,
      explanationFa: "پس از جای خالی بند کامل (she could focus) آمده است، پس so that درست است.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "با in order to، so that یا whereas کامل کنید.",
        promptEn: "He takes the train ___ avoid traffic, ___ his colleague drives every day.",
        answerEn: "in order to / whereas",
        hintFa: "بخش اول هدف با مصدر و بخش دوم تقابل دو عادت است.",
      },
      {
        kind: "transform",
        instructionFa: "دو جمله را با Even though ترکیب کنید.",
        promptEn: "The hike was exhausting. Everyone reached the summit.",
        answerEn: "Even though the hike was exhausting, everyone reached the summit.",
        hintFa: "بدون استفاده از but.",
      },
    ],
    errorCorrections: [
      {
        wrong: "It rained heavily, therefore, we postponed the match.",
        correct: "It rained heavily; therefore, we postponed the match.",
        reasonFa: "پیش از therefore بین دو جملهٔ مستقل باید نقطه‌ویرگول (;) یا نقطه گذاشت.",
      },
      {
        wrong: "I wrote it down in order to I wouldn't forget.",
        correct: "I wrote it down so that I wouldn't forget. (or in order not to forget)",
        reasonFa: "پس از in order to فقط مصدر ساده می‌آید نه بند دارای فاعل.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ انتخاب‌های شغلی یا روش مطالعهٔ خود با استفاده از since، therefore، even though، in order to / so that و whereas بنویسید.",
    finalRecallPromptFa:
      "تفاوت ساختاری in order to با so that و قاعدهٔ نقطه‌گذاری therefore را بدون جزوه توضیح دهید.",
  },
  {
    id: "b1-21",
    level: "B1",
    lessonNumber: 21,
    globalNumber: 59,
    titleFa: "ترکیب جمله‌ها و پیوستگی متن",
    titleEn: "Sentence Synthesis, Cohesion & Punctuation",
    subtopics: [
      "coordination و subordination",
      "and، but، or، nor و yet",
      "however، therefore و moreover",
      "جملهٔ ساده، مرکب و پیچیده",
      "ارجاع ضمیر و پیوستگی بین جمله‌ها",
      "علائم نگارشی در جمله‌های چندبخشی",
    ],
    recommendedMinutes: 75,
    formulaEn: "Compound: IC, + FANBOYS + IC | Complex: DC, + IC | Conjunctive Adverb: IC; however/moreover, + IC",
    usageAndLimitsFa:
      "همپایگی (coordination) دو ایدهٔ هم‌وزن را با FANBOYS (for, and, nor, but, or, yet, so) پیوند می‌دهد. وابستگی (subordination) یک ایده را به ایدهٔ اصلی وابسته می‌کند (because, although, when). ترکیب این سه نوع جمله متن را پخته و روان می‌کند.",
    contrastAndExceptionsFa:
      "به خطای comma splice توجه کنید: پیوند دو جملهٔ مستقل فقط با کاما (I studied hard, however I was nervous) غلط است! باید نوشت: I studied hard; however, I was nervous.",
    examples: {
      affirmative: "The prototype was fast; moreover, it used far less memory than previous versions.",
      negative: "He neither called nor sent a message, yet we weren't worried.",
      question: "Can you spot which clause is independent and which is dependent?",
      noteFa: "برای پیوستگی متن، از ارجاع دقیق ضمایر (this approach, such methods, they) بدون ابهام مرجع استفاده کنید.",
    },
    commonMistake: {
      wrong: "The hotel was expensive, however, the service was poor.",
      correct: "The hotel was expensive; however, the service was poor.",
      reasonFa: "however حرف ربط همپایه نیست بلکه قید ربطی است و پیش از آن نقطه‌ویرگول یا نقطه لازم است.",
    },
    preTest: {
      promptEn: "Which sentence is punctuated correctly?",
      options: [
        "We missed the bus, therefore we walked.",
        "We missed the bus; therefore, we walked.",
        "Although we missed the bus; we arrived on time.",
        "We missed the bus, however we walked.",
      ],
      correctIndex: 1,
      explanationFa: "پیش از therefore بین دو بند مستقل نقطه‌ویرگول و پس از آن کاما قرار می‌گیرد.",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "نوع ساختار جمله را تشخیص دهید.",
        promptEn: "'Although the path was steep, we kept climbing, and we reached the top before noon.'",
        options: ["Simple", "Compound", "Complex", "Compound-Complex"],
        answerEn: "Compound-Complex",
        hintFa: "یک بند وابسته (Although...) و دو بند مستقل (we kept... / we reached...).",
      },
      {
        kind: "transform",
        instructionFa: "خطای comma splice را اصلاح کنید.",
        promptEn: "The report is thorough, moreover, its charts are very clear.",
        answerEn: "The report is thorough; moreover, its charts are very clear.",
        hintFa: "کاما قبل از moreover را به نقطه‌ویرگول تبدیل کنید.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Sara told Mina that she had won the prize. (ابهام مرجع)",
        correct: "Sara told Mina, 'You have won the prize!' (or Sara congratulated Mina on winning the prize.)",
        reasonFa: "ضمیر she ممکن است هم به سارا و هم به مینا اشاره کند؛ ابهام مرجع باید برطرف شود.",
      },
      {
        wrong: "Because the server crashed, so we lost the draft.",
        correct: "Because the server crashed, we lost the draft.",
        reasonFa: "because و so در یک جملهٔ دو‌بندی هم‌زمان به کار نمی‌روند.",
      },
    ],
    productionPromptFa:
      "پاراگراف پایانی سطح B1 (۱۲۰ تا ۱۵۰ کلمه): دربارهٔ یک موضوع مورد علاقه (مثلاً مزایا و معایب کار از راه دور) بنویسید و در آن از هر سه نوع جمله (ساده، مرکب، پیچیده) و دو قید ربطی (however / moreover / therefore) با نقطه‌گذاری دقیق استفاده کنید.",
    finalRecallPromptFa:
      "تفاوت coordination با subordination و قاعدهٔ نقطه‌گذاری however/therefore/moreover را بدون جزوه توضیح دهید.",
  },
];

export const B2_LESSONS: GrammarLesson[] = [
  {
    id: "b2-01",
    level: "B2",
    lessonNumber: 1,
    globalNumber: 60,
    titleFa: "زمان‌های کامل و استمراری پیشرفته",
    titleEn: "Advanced Perfect & Continuous Aspects",
    subtopics: [
      "Present Perfect Simple و Continuous",
      "Past Perfect Simple و Continuous",
      "تفاوت مدت، نتیجه و تجربه",
      "تأکید بر فرایند یا نتیجه",
      "انتخاب زمان با توجه به زاویهٔ دید گوینده",
    ],
    recommendedMinutes: 75,
    multiSessionRecommended: true,
    formulaEn: "Past Perfect Continuous: S + had been + V-ing (duration/cause up to a past point)",
    usageAndLimitsFa:
      "در سطح B2 انتخاب میان نمود ساده و استمراری در زمان‌های کامل بیانگر زاویهٔ دید گوینده است: آیا روی تکمیل و نتیجهٔ ملموس تمرکز دارد (Simple) یا بر تلاش، تداوم و علت قابل مشاهدهٔ یک وضعیت (Continuous)؟",
    contrastAndExceptionsFa:
      "Past Perfect Continuous (had been working) علت خستگی یا تداوم کار تا لحظه‌ای در گذشته را نشان می‌دهد؛ اما اگر تعداد دفعات یا تکمیل قطعی مطرح باشد باید از Past Perfect Simple (had written three drafts) استفاده کرد.",
    examples: {
      affirmative: "Her eyes were red because she had been staring at the screen for hours.",
      negative: "By June, we hadn't been running the campaign long enough to see profits.",
      question: "How long had they been negotiating before they finally signed the deal?",
      noteFa: "تفاوت ظریف: Who has eaten my cake? (کل کیک تمام شده) vs. Who has been eating my cake? (بخشی از آن هنوز مانده!).",
    },
    commonMistake: {
      wrong: "He had been breaking his arm before the trip. / She has been writing five reports today.",
      correct: "He had broken his arm before the trip. / She has written five reports today.",
      reasonFa: "اتفاق لحظه‌ای (break) و شمارش نتیجهٔ کامل‌شده (five reports) با نمود ساده می‌آیند.",
    },
    preTest: {
      promptEn: "When the rescue team arrived, the hikers ___ in the cave for nearly twelve hours.",
      options: ["waited", "had been waiting", "have been waiting", "were waited"],
      correctIndex: 1,
      explanationFa: "تداوم انتظار تا لحظه‌ای مشخص در گذشته (arrived) با Past Perfect Continuous بیان می‌شود.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "شکل درست Past Perfect Simple یا Continuous را بنویسید.",
        promptEn: "They were exhausted because they ___ (drive) all night and ___ (cover) 700 kilometers.",
        answerEn: "had been driving / had covered",
        hintFa: "تداوم و علت خستگی (استمراری) در برابر مسافت طی‌شده (ساده).",
      },
      {
        kind: "choice",
        instructionFa: "کدام جمله نشان می‌دهد کتاب هنوز تمام نشده است؟",
        promptEn: "Which sentence implies the speaker is still reading the book?",
        options: [
          "I have read that biography.",
          "I have been reading that biography.",
          "I had read that biography.",
          "I read that biography.",
        ],
        answerEn: "I have been reading that biography.",
        hintFa: "نمود استمراری بر فرایند ناتمام تأکید دارد.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Before she moved to London, she has been studying French for years.",
        correct: "Before she moved to London, she had been studying French for years.",
        reasonFa: "مرجع زمانی در گذشته است (moved)، پس had been studying لازم است.",
      },
      {
        wrong: "I had been knowing the truth long before he confessed.",
        correct: "I had known the truth long before he confessed.",
        reasonFa: "know فعل حالتی است و استمراری نمی‌شود.",
      },
    ],
    productionPromptFa:
      "۵ جمله بنویسید که در آن‌ها زاویهٔ دید فرایند و نتیجه را در زمان حال کامل و گذشتهٔ کامل با هم مقایسه کنید.",
    finalRecallPromptFa:
      "تفاوت معنایی have eaten / have been eating و کاربرد Past Perfect Continuous را بدون جزوه توضیح دهید.",
  },
  {
    id: "b2-02",
    level: "B2",
    lessonNumber: 2,
    globalNumber: 61,
    titleFa: "ساختارهای آیندهٔ پیشرفته",
    titleEn: "Future Continuous, Future Perfect & Future in the Past",
    subtopics: [
      "Future Continuous",
      "Future Perfect",
      "Future Perfect Continuous",
      "زمان آینده از دیدگاه گذشته (Future in the Past)",
      "کاربرد by، by the time و in",
      "مقایسهٔ ساختارهای آینده",
    ],
    recommendedMinutes: 75,
    multiSessionRecommended: true,
    formulaEn: "will be V-ing | will have V3 | will have been V-ing | Future in Past: would V1 / was going to V1",
    usageAndLimitsFa:
      "Future Continuous فعالیتی در جریان در نقطه‌ای از آینده (This time tomorrow, I'll be flying) را نشان می‌دهد. Future Perfect کاری را بیان می‌کند که تا پیش از یک موعد آینده تمام شده است (By 2028, we'll have graduated). Future in the Past نیت یا پیش‌بینی آینده از دیدگاه گذشته را نشان می‌دهد (I knew it would rain / I was going to call you).",
    contrastAndExceptionsFa:
      "تفاوت کلیدی by (تا پیش از آن زمان → Future Perfect) و at (در آن لحظه → Future Continuous). Future Perfect Continuous روی طول مدت تا یک نقطهٔ آینده تأکید می‌کند (By May, I'll have been teaching here for 10 years).",
    examples: {
      affirmative: "By the end of this year, she will have completed all 115 grammar lessons.",
      negative: "Don't call at 8 p.m. — I'll be attending an online workshop then.",
      question: "How long will you have been living here by next autumn?",
      noteFa: "was/were going to اغلب برای برنامه‌های لغو یا تغییر یافته در گذشته به کار می‌رود.",
    },
    commonMistake: {
      wrong: "By next Friday, I will finish the project. (کم‌دقت) / By 2030, I will have been finishing.",
      correct: "By next Friday, I will have finished the project.",
      reasonFa: "با by + زمان آینده برای بیان تکمیل کار، Future Perfect (will have + V3) دقیق‌ترین ساختار است.",
    },
    preTest: {
      promptEn: "By the time you wake up tomorrow, we ___ already ___ in Istanbul.",
      options: ["will / land", "will / have landed", "will be / landing", "are / landing"],
      correctIndex: 1,
      explanationFa: "تکمیل کار پیش از یک نقطهٔ آینده با will have + V3 بیان می‌شود.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "با Future Continuous یا Future Perfect کامل کنید.",
        promptEn: "This time next week, I ___ (sit) on a beach, and I ___ (forget) all about work!",
        answerEn: "will be sitting / will have forgotten",
        hintFa: "فعالیت در جریان در آن لحظه / نتیجهٔ تکمیل‌شده تا آن لحظه.",
      },
      {
        kind: "choice",
        instructionFa: "جملهٔ Future in the Past درست را انتخاب کنید.",
        promptEn: "I ___ text you last night, but my battery died.",
        options: ["am going to", "was going to", "will have", "will be"],
        answerEn: "was going to",
        hintFa: "قصد انجام کاری در گذشته که عملی نشد با was/were going to بیان می‌شود.",
      },
    ],
    errorCorrections: [
      {
        wrong: "By December, he will work at this company for five years.",
        correct: "By December, he will have been working (or will have worked) at this company for five years.",
        reasonFa: "ذکر مدت زمان (for five years) تا یک نقطهٔ آینده نیازمند Future Perfect (Continuous) است.",
      },
      {
        wrong: "I knew that the exam will be challenging.",
        correct: "I knew that the exam would be challenging.",
        reasonFa: "آینده از دیدگاه فعل گذشتهٔ knew با would بیان می‌شود.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ چشم‌انداز یک‌ساله و پنج‌سالهٔ خود با Future Continuous، Future Perfect، Future Perfect Continuous و یک جملهٔ Future in the Past بنویسید.",
    finalRecallPromptFa:
      "تفاوت سه زمان پیشرفتهٔ آینده و دو کاربرد Future in the Past را بدون جزوه توضیح دهید.",
  },
  {
    id: "b2-03",
    level: "B2",
    lessonNumber: 3,
    globalNumber: 62,
    titleFa: "ترکیب زمان‌ها و توالی زمانی",
    titleEn: "Tense Consistency & Sequence of Tenses",
    subtopics: [
      "tense consistency",
      "sequence of tenses",
      "زمان‌های روایت و گزارش",
      "هم‌زمانی و تقدم اتفاقات",
      "عبارت‌های زمانی پیچیده",
      "تفاوت زمان دستوری و زمان واقعی",
    ],
    recommendedMinutes: 75,
    formulaEn: "Main clause Past → Subordinate clause aligns (Past Simple = simultaneous / Past Perfect = prior / would = subsequent)",
    usageAndLimitsFa:
      "توالی زمانی (Sequence of Tenses) مانع پرش‌های ناگهانی و بی‌دلیل بین زمان حال و گذشته در یک پاراگراف می‌شود. تغییر زمان فقط زمانی مجاز است که زمان واقعی رویداد تغییر کند یا حقیقتی همیشگی بیان شود.",
    contrastAndExceptionsFa:
      "تفاوت زمان دستوری (tense) با زمان واقعی (time): در جملهٔ If I had time tomorrow، فعل had از نظر دستوری گذشته است اما به زمان واقعی آینده اشاره دارد!",
    examples: {
      affirmative: "She realized that she had misread the schedule and would need to leave earlier.",
      negative: "Galileo argued that the Earth revolves around the Sun. (حقیقت همیشگی)",
      question: "Once the data has been verified, we will publish the findings.",
      noteFa: "در بیان هم‌زمانی، تقدم و تأخر در روایت گذشته، مثلث Past Simple / Past Perfect / would ستون فقرات انسجام زمانی است.",
    },
    commonMistake: {
      wrong: "He walked into the room, opens the window, and sat down.",
      correct: "He walked into the room, opened the window, and sat down.",
      reasonFa: "تغییر ناگهانی از گذشته به حال (opens) در میانهٔ یک روایت، ثبات زمانی (tense consistency) را می‌شکند.",
    },
    preTest: {
      promptEn: "She promised that she ___ the slides as soon as she ___ the edits.",
      options: [
        "will send / finishes",
        "would send / had finished",
        "sent / will finish",
        "would send / will finish",
      ],
      correctIndex: 1,
      explanationFa: "توالی زمانی پس از فعل گذشتهٔ promised: would send (تأخر) و had finished (تقدم بر ارسال).",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "پاراگراف را با حفظ ثبات و توالی زمانی کامل کنید.",
        promptEn: "When the manager discovered that sales ___ (drop), she decided the team ___ (launch) a new plan.",
        answerEn: "had dropped / would launch",
        hintFa: "افت فروش پیش از کشف (تقدم) و اجرای طرح پس از تصمیم (تأخر).",
      },
      {
        kind: "choice",
        instructionFa: "در کدام جمله تغییر زمان به حال ساده مجاز و دقیق است؟",
        promptEn: "Select the sentence with a justified tense shift:",
        options: [
          "Yesterday I went to the café and order a latte.",
          "Our biology teacher explained that whales are mammals.",
          "He told me he lives there in 1995.",
          "When we arrived, the concert starts.",
        ],
        answerEn: "Our biology teacher explained that whales are mammals.",
        hintFa: "حقیقت علمی و همیشگی می‌تواند در زمان حال ساده بماند.",
      },
    ],
    errorCorrections: [
      {
        wrong: "After he finished the draft, he realizes he missed a section.",
        correct: "After he had finished the draft, he realized he had missed a section.",
        reasonFa: "ثبات زمانی گذشته در کل جمله باید حفظ شود.",
      },
      {
        wrong: "She hoped that her brother will arrive before dinner.",
        correct: "She hoped that her brother would arrive before dinner.",
        reasonFa: "پس از فعل گذشتهٔ hoped، آینده از دیدگاه گذشته با would بیان می‌شود.",
      },
    ],
    productionPromptFa:
      "یک گزارش ۱۰۰ کلمه‌ای دربارهٔ یک تصمیم مهم در گذشته بنویسید که در آن تقدم (Past Perfect)، هم‌زمانی (Past Simple/Continuous)، تأخر (would) و یک حقیقت همیشگی (Present Simple) به‌درستی کنار هم نشسته باشند.",
    finalRecallPromptFa:
      "سه محور توالی زمانی (هم‌زمانی، تقدم، تأخر) و تفاوت زمان دستوری با زمان واقعی را توضیح دهید.",
  },
  {
    id: "b2-04",
    level: "B2",
    lessonNumber: 4,
    globalNumber: 63,
    titleFa: "افعال وجهی کامل",
    titleEn: "Modal Perfect Constructions (Past Deduction, Regret & Criticism)",
    subtopics: [
      "must have + past participle",
      "might/may/could have",
      "can't/couldn't have",
      "should have و shouldn't have",
      "needn't have در برابر didn't need to",
      "would have",
      "استنباط، انتقاد، حسرت و احتمال در گذشته",
    ],
    recommendedMinutes: 75,
    multiSessionRecommended: true,
    formulaEn: "must/might/can't/should/would/needn't + have + V3",
    usageAndLimitsFa:
      "افعال وجهی کامل برای قضاوت، استنباط، انتقاد یا حسرت دربارهٔ اتفاقات گذشته به کار می‌روند: must have (حتماً شده)، can't/couldn't have (محال است شده باشد)، might/could have (شاید شده یا ممکن بود بشود)، should have (باید می‌کردی اما نکردی).",
    contrastAndExceptionsFa:
      "تفاوت بسیار مهم B2: needn't have done (کار را انجام دادی، اما بعداً معلوم شد لازم نبود!) در برابر didn't need to do (لازم نبود انجام دهی، پس احتمالاً اصلاً انجام ندادی).",
    examples: {
      affirmative: "The roads are flooded; it must have rained heavily overnight.",
      negative: "You shouldn't have spoken so harshly, and he can't have forgotten our address.",
      question: "Could she have taken the earlier train by mistake?",
      noteFa: "You needn't have brought all those snacks! (آورده‌ای، ممنون، ولی زحمت کشیدی لازم نبود).",
    },
    commonMistake: {
      wrong: "He must forgot his wallet. / She can't went there alone. / You should tell me yesterday.",
      correct: "He must have forgotten his wallet. / She can't have gone there alone. / You should have told me yesterday.",
      reasonFa: "برای استنباط و انتقاد دربارهٔ گذشته ساختار modal + have + V3 الزامی است.",
    },
    preTest: {
      promptEn: "I bought three loaves of bread, and then saw the freezer was full! I ___ any bread.",
      options: ["didn't need to buy", "needn't have bought", "mustn't have bought", "couldn't have bought"],
      correctIndex: 1,
      explanationFa: "کار (خرید نان) انجام شده اما بعداً معلوم شده غیرضروری بوده است → needn't have + V3.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "با فعل وجهی کامل مناسب پر کنید.",
        promptEn: "She was in Shiraz all week, so you ___ (not/see) her in Tehran yesterday!",
        answerEn: "can't have seen / couldn't have seen",
        hintFa: "ناممکن بودن منطقی در گذشته.",
      },
      {
        kind: "transform",
        instructionFa: "حسرت زیر را با should have بازنویسی کنید.",
        promptEn: "I regret not backing up my hard drive.",
        answerEn: "I should have backed up my hard drive.",
        hintFa: "should have + V3.",
      },
    ],
    errorCorrections: [
      {
        wrong: "He mustn't have left early because his coat is still here.",
        correct: "He can't have left early because his coat is still here.",
        reasonFa: "استنباط منفی در گذشته با can't/couldn't have بیان می‌شود نه mustn't have.",
      },
      {
        wrong: "You would have tell me if you needed help.",
        correct: "You should have told me if you needed help.",
        reasonFa: "سرزنش/توصیهٔ گذشته با should have + V3 ساخته می‌شود.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ یک روز پرماجرا یا اشتباه گذشته بنویسید که شامل must have، can't have، might have، should(n't) have و needn't have باشد.",
    finalRecallPromptFa:
      "تفاوت دقیق needn't have done با didn't need to do و کاربردهای must/can't/should have را بدون جزوه توضیح دهید.",
  },
  {
    id: "b2-05",
    level: "B2",
    lessonNumber: 5,
    globalNumber: 64,
    titleFa: "ظرافت‌های معنایی افعال وجهی",
    titleEn: "Nuanced Modality: had better, would rather, supposed/bound/likely to, dare",
    subtopics: [
      "ought to و had better",
      "would rather و would sooner",
      "be supposed to",
      "be bound to و be likely to",
      "need و dare به‌عنوان فعل وجهی و فعل اصلی",
      "تفاوت لحن، الزام و میزان اطمینان",
    ],
    recommendedMinutes: 75,
    formulaEn: "had better (not) + V1 | would rather + V1 / + S + V2 | be supposed/bound/likely to + V1",
    usageAndLimitsFa:
      "had better هشدار یا توصیهٔ فوری با پیامد منفی احتمالی است (نه مقایسه!). would rather ترجیح را بیان می‌کند. be supposed to بیانگر انتظار یا قانون است (اغلب زمانی که خلافش رخ می‌دهد). be bound to قطعیت بسیار بالا و be likely to احتمال قوی را نشان می‌دهد.",
    contrastAndExceptionsFa:
      "نکتهٔ کلیدی would rather: وقتی فاعل یکی است → I'd rather stay home (V1)؛ اما وقتی ترجیح می‌دهید شخص دیگری کاری بکند → I'd rather you stayed home (Past Simple برای حال/آینده!). منفی had better برابر had better not است (نه hadn't better).",
    examples: {
      affirmative: "You'd better leave now or you'll miss the bus. She's bound to succeed.",
      negative: "You'd better not ignore that warning. He didn't dare (to) interrupt.",
      question: "Aren't we supposed to submit the proposal by noon?",
      noteFa: "need و dare می‌توانند هم مانند فعل اصلی (doesn't dare to go) و هم مانند فعل وجهی (dare not go) صرف شوند.",
    },
    commonMistake: {
      wrong: "You had better to check the lock. / I'd rather you don't smoke here.",
      correct: "You had better check the lock. / I'd rather you didn't smoke here.",
      reasonFa: "پس از had better حرف to نمی‌آید و در would rather + فاعل دوم، فعل به گذشته می‌رود.",
    },
    preTest: {
      promptEn: "I'd rather you ___ anyone about the contract until it's signed.",
      options: ["don't tell", "didn't tell", "not tell", "won't tell"],
      correctIndex: 1,
      explanationFa: "وقتی پس از would rather فاعل جدید (you) می‌آید، برای زمان حال/آینده از Past Simple (didn't tell) استفاده می‌کنیم.",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "گزینهٔ متناسب با معنا را انتخاب کنید.",
        promptEn: "With all the practice she's done, she is ___ pass with flying colors.",
        options: ["supposed to", "bound to", "had better", "would sooner"],
        answerEn: "bound to",
        hintFa: "بیان قطعیت بسیار بالا در نتیجه.",
      },
      {
        kind: "transform",
        instructionFa: "جمله را با had better not بازنویسی کنید.",
        promptEn: "It would be risky to drive in this fog.",
        answerEn: "We had better not drive in this fog.",
        hintFa: "had better not + V1.",
      },
    ],
    errorCorrections: [
      {
        wrong: "You hadn't better forget your ID card.",
        correct: "You had better not forget your ID card.",
        reasonFa: "منفی had better با افزودن not بعد از better ساخته می‌شود.",
      },
      {
        wrong: "The train is suppose to arrive at 6.",
        correct: "The train is supposed to arrive at 6.",
        reasonFa: "شکل صفت مفعولی supposed (با d) الزامی است.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ یک پروژه یا سفر بنویسید که شامل had better (not)، would rather (+ فاعل دوم)، be supposed to، be bound to و be likely to باشد.",
    finalRecallPromptFa:
      "تفاوت ساختاری would rather با یک فاعل در برابر دو فاعل و معنای دقیق had better و be bound to را توضیح دهید.",
  },
  {
    id: "b2-06",
    level: "B2",
    lessonNumber: 6,
    globalNumber: 65,
    titleFa: "شرطی نوع سوم و شرطی ترکیبی",
    titleEn: "Third Conditional & Mixed Conditionals",
    subtopics: [
      "Third Conditional",
      "Mixed Conditionals",
      "شرط‌های فرضی گذشته و نتیجهٔ حال",
      "شرط‌های فرضی حال و نتیجهٔ گذشته",
      "تغییر ترتیب بند شرط و نتیجه",
      "کاربردهای واقعی و غیرواقعی شرط",
    ],
    recommendedMinutes: 90,
    multiSessionRecommended: true,
    formulaEn: "3rd: If + had V3, would have V3 | Mixed (Past→Now): If + had V3, would V1 (now) | Mixed (Now→Past): If + V2, would have V3",
    usageAndLimitsFa:
      "شرطی سوم دربارهٔ گذشتهٔ غیرقابل‌تغییر (اگر این‌طور شده بود، آن‌طور می‌شد) است. شرطی ترکیبی دو زمان مختلف را به هم وصل می‌کند: ۱) شرط گذشته → نتیجهٔ الان (اگر پارسال آن شغل را قبول کرده بودم، الان اینجا نبودم)؛ ۲) وضعیت دائمی/حال → نتیجهٔ گذشته (اگر از پرواز نمی‌ترسیدم، تابستان پارسال با شما آمده بودم).",
    contrastAndExceptionsFa:
      "قیدهای زمان مانند now، today در بند نتیجه نشان می‌دهند جمله Mixed Conditional (گذشته ← حال) است نه شرطی سوم محض!",
    examples: {
      affirmative: "If I had accepted that scholarship, I would be living in Zurich now.",
      negative: "If she weren't so afraid of heights, she would have climbed the tower with us yesterday.",
      question: "Would you have moved abroad if you had received the offer?",
      noteFa: "در بند نتیجه می‌توان به‌جای would از could (توانایی) یا might (احتمال) نیز استفاده کرد.",
    },
    commonMistake: {
      wrong: "If I would have known, I would have helped. / If he had studied medicine, he would have been a doctor now.",
      correct: "If I had known, I would have helped. / If he had studied medicine, he would be a doctor now.",
      reasonFa: "در بند if هرگز would have نمی‌آید و برای نتیجهٔ زمان حال (now) از would + V1 استفاده می‌کنیم.",
    },
    preTest: {
      promptEn: "If we had taken the shortcut, we ___ stuck in this traffic right now!",
      options: ["wouldn't have been", "wouldn't be", "won't be", "weren't"],
      correctIndex: 1,
      explanationFa: "شرط گذشته (had taken) با نتیجهٔ زمان حال (right now) ← Mixed Conditional (wouldn't be).",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "شرطی ترکیبی (وضعیت کلی ← نتیجهٔ گذشته) را کامل کنید.",
        promptEn: "If he ___ (speak) German fluently, he ___ (get) that job in Berlin last month.",
        answerEn: "spoke / would have gotten",
        hintFa: "ویژگی همیشگی (Past Simple) ← نتیجه در گذشته (would have + V3).",
      },
      {
        kind: "transform",
        instructionFa: "موقعیت واقعی را به شرطی نوع سوم تبدیل کنید.",
        promptEn: "I didn't set an alarm, so I missed the interview.",
        answerEn: "If I had set an alarm, I wouldn't have missed the interview.",
        hintFa: "شرط منفی به مثبت و نتیجهٔ مثبت به منفی برعکس می‌شود.",
      },
    ],
    errorCorrections: [
      {
        wrong: "If she would have left earlier, she wouldn't have missed the flight.",
        correct: "If she had left earlier, she wouldn't have missed the flight.",
        reasonFa: "در بند شرط نوع سوم باید had + V3 بیاید نه would have.",
      },
      {
        wrong: "If I had invested in that startup in 2018, I would have been rich today.",
        correct: "If I had invested in that startup in 2018, I would be rich today.",
        reasonFa: "قید today نتیجهٔ حال را نشان می‌دهد، پس would be درست است.",
      },
    ],
    productionPromptFa:
      "۶ جمله بنویسید: ۲ شرطی نوع سوم، ۲ شرطی ترکیبی (گذشته ← حال) و ۲ شرطی ترکیبی (ویژگی حال ← نتیجهٔ گذشته) دربارهٔ تصمیم‌های واقعی یا فرضی زندگی خودتان.",
    finalRecallPromptFa:
      "فرمول شرطی نوع سوم و هر دو نوع شرطی ترکیبی را با مثال واضح از حافظه توضیح دهید.",
  },
  {
    id: "b2-07",
    level: "B2",
    lessonNumber: 7,
    globalNumber: 66,
    titleFa: "ساختارهای wish و موقعیت‌های غیرواقعی",
    titleEn: "Unreal Past: wish, if only, it's (high) time & would rather",
    subtopics: [
      "wish + past simple",
      "wish + past perfect",
      "wish + would",
      "if only",
      "it's time و it's high time",
      "would rather در موقعیت‌های فرضی",
      "تفاوت آرزو، پشیمانی و انتقاد",
    ],
    recommendedMinutes: 75,
    formulaEn: "Present wish: wish + V2/were | Past regret: wish + had V3 | Annoyance/Change: wish + would V1 | It's (high) time + S + V2",
    usageAndLimitsFa:
      "wish + Past Simple آرزوی تغییر وضعیت فعلی است؛ wish + Past Perfect پشیمانی از گذشته است؛ wish + would گلایه از عادت آزاردهندهٔ دیگران یا آب‌وهوا است. if only همین ساختارها را با بار احساسی قوی‌تر بیان می‌کند.",
    contrastAndExceptionsFa:
      "دو قانون طلایی: ۱) با wish + would فاعل دو بند نمی‌تواند یکی باشد (I wish I would... غلط است؛ بگویید I wish I could...)! ۲) پس از It's (high) time + subject حتماً فعل گذشته می‌آید (It's high time we left) اما به اکنون اشاره دارد.",
    examples: {
      affirmative: "I wish I spoke Spanish fluently, and if only I had started learning it years ago!",
      negative: "I wish my neighbor wouldn't play loud music at midnight.",
      question: "Isn't it high time we updated our resume?",
      noteFa: "تفاوت It's time to go (کلی) با It's high time we went (تأکید بر اینکه الان هم دیر شده است!).",
    },
    commonMistake: {
      wrong: "I wish I have a bigger desk. / I wish I would be taller. / It's high time we go.",
      correct: "I wish I had a bigger desk. / I wish I were taller. / It's high time we went.",
      reasonFa: "در آرزوی حال و پس از It's high time + subject از گذشتهٔ غیرواقعی (Unreal Past) استفاده می‌کنیم.",
    },
    preTest: {
      promptEn: "If only I ___ to your advice before buying that used car!",
      options: ["listened", "had listened", "would listen", "listen"],
      correctIndex: 1,
      explanationFa: "پشیمانی از اتفاق تمام‌شده در گذشته با Past Perfect (had listened) بیان می‌شود.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "شکل درست فعل را پس از wish / it's high time بنویسید.",
        promptEn: "I wish it ___ (stop) raining, and it's high time they ___ (fix) this roof.",
        answerEn: "would stop / fixed",
        hintFa: "گلایه از هوا (would stop) و تأکید بر فوریت (Past Simple).",
      },
      {
        kind: "choice",
        instructionFa: "کدام جملهٔ wish از نظر دستوری درست است؟",
        promptEn: "Select the grammatically accurate sentence:",
        options: [
          "I wish I would know the answer.",
          "I wish I knew the answer.",
          "I wish she will call me.",
          "If only he didn't go yesterday.",
        ],
        answerEn: "I wish I knew the answer.",
        hintFa: "آرزوی وضعیت فعلی (دانستن) با Past Simple می‌آید و با فاعل یکسان would نمی‌آید.",
      },
    ],
    errorCorrections: [
      {
        wrong: "I wish I would have more free time.",
        correct: "I wish I had more free time.",
        reasonFa: "برای وضعیت فعلی و با فاعل یکسان، Past Simple (had) درست است.",
      },
      {
        wrong: "She wishes she didn't quit her music lessons five years ago.",
        correct: "She wishes she hadn't quit her music lessons five years ago.",
        reasonFa: "حسرت دربارهٔ گذشته (five years ago) نیازمند Past Perfect است.",
      },
    ],
    productionPromptFa:
      "۵ جمله بنویسید: یک آرزوی حال (wish + V2)، یک حسرت گذشته (wish + had V3)، یک گلایه (wish + would)، یک جمله با if only و یک جمله با It's high time.",
    finalRecallPromptFa:
      "سه ساختار wish، دلیل غلط بودن I wish I would be... و ساختار It's high time را بدون جزوه بیان کنید.",
  },
  {
    id: "b2-08",
    level: "B2",
    lessonNumber: 8,
    globalNumber: 67,
    titleFa: "مجهول پیشرفته",
    titleEn: "Advanced Passive Voice & Reporting Passives",
    subtopics: [
      "مجهول در زمان‌های مختلف",
      "passive infinitive و passive gerund",
      "get-passive",
      "مجهول با دو مفعول",
      "ساختارهای It is said that ...",
      "He is believed to ...",
      "کاربرد مجهول در زبان رسمی و آکادمیک",
    ],
    recommendedMinutes: 90,
    multiSessionRecommended: true,
    formulaEn: "be being V3 | have been V3 | to be V3 / being V3 | It is said that... | S + is believed to V1 / to have V3",
    usageAndLimitsFa:
      "در سطح B2 مجهول به تمام زمان‌ها (is being built, has been approved, will be announced)، مصدر/اسم مصدر مجهول (to be invited / being interrupted) و مجهول‌های گزارشی رسمی در اخبار و مقالات گسترش می‌یابد.",
    contrastAndExceptionsFa:
      "تفاوت It is said that he lives there با He is said to live there (برای حال) و He is believed to have lived there (برای گذشته!). get-passive (got promoted, got stuck) لحن محاوره‌ای‌تر دارد و اغلب برای اتفاقات ناگهانی یا غیرمنتظره به کار می‌رود.",
    examples: {
      affirmative: "The bridge is being repaired, and the project is expected to be completed by autumn.",
      negative: "Nobody likes being ignored, and the suspect is believed not to have acted alone.",
      question: "Were the applicants given enough time to prepare?",
      noteFa: "در افعال دو‌مفعولی (give, offer, send)، مجهول با مفعول شخصی طبیعی‌تر است: She was offered a scholarship.",
    },
    commonMistake: {
      wrong: "He is said that he is rich. / The room is cleaning right now.",
      correct: "It is said that he is rich. (or He is said to be rich.) / The room is being cleaned right now.",
      reasonFa: "با فاعل شخصی ساختار to-infinitive می‌آید و مجهول استمراری به being نیاز دارد.",
    },
    preTest: {
      promptEn: "The ancient manuscript is believed ___ more than 800 years ago.",
      options: ["to write", "to be written", "to have been written", "being written"],
      correctIndex: 2,
      explanationFa: "رویداد گذشته (800 years ago) در حالت مجهول ← passive perfect infinitive (to have been written).",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جمله را با فاعل شخصی (The CEO) به مجهول گزارشی تبدیل کنید.",
        promptEn: "It is reported that the CEO is resigning next week.",
        answerEn: "The CEO is reported to be resigning next week.",
        hintFa: "is reported + to be + V-ing.",
      },
      {
        kind: "fill",
        instructionFa: "با passive gerund یا passive infinitive کامل کنید.",
        promptEn: "She hates ___ (interrupt), and she hopes ___ (select) for the fellowship.",
        answerEn: "being interrupted / to be selected",
        hintFa: "hate + being V3 و hope + to be V3.",
      },
    ],
    errorCorrections: [
      {
        wrong: "All the forms have already submitted.",
        correct: "All the forms have already been submitted.",
        reasonFa: "مجهول حال کامل نیازمند been است.",
      },
      {
        wrong: "It is thought the painting to be a forgery.",
        correct: "It is thought that the painting is a forgery. (or The painting is thought to be a forgery.)",
        reasonFa: "It is thought با بند that می‌آید، نه مصدر با to.",
      },
    ],
    productionPromptFa:
      "۵ جملهٔ خبری یا آکادمیک بسازید شامل مجهول حال استمراری/کامل، یک passive gerund، یک get-passive، یک مجهول دومفعولی و یک جفت It is believed that / S is believed to.",
    finalRecallPromptFa:
      "نحوهٔ تبدیل It is said that... به ساختار شخصی برای زمان حال و زمان گذشته را بدون جزوه توضیح دهید.",
  },
  {
    id: "b2-09",
    level: "B2",
    lessonNumber: 9,
    globalNumber: 68,
    titleFa: "ساختارهای causative",
    titleEn: "Causative Structures (have/get something done, make/let/allow)",
    subtopics: [
      "have something done",
      "get something done",
      "have someone do something",
      "get someone to do something",
      "make، let و allow",
      "کاربردهای سببی برای خدمات، اجبار و اجازه",
    ],
    recommendedMinutes: 75,
    formulaEn: "have/get + Object + V3 | have + person + V1 | get + person + to-V1 | make/let + person + V1 | allow + person + to-V1",
    usageAndLimitsFa:
      "وقتی کاری را خودمان انجام نمی‌دهیم بلکه به متخصص یا فرد دیگری می‌سپاریم، از have/get something done استفاده می‌کنیم (I had my car repaired). همچنین have something done برای اتفاقات ناخوشایند نیز به کار می‌رود (He had his phone stolen).",
    contrastAndExceptionsFa:
      "به حضور یا نبود to دقت کنید: have/make/let someone DO (بدون to)، اما get/allow/force someone TO DO (با to). در حالت مجهولِ make حرف to برمی‌گردد: They were made to wait!",
    examples: {
      affirmative: "We're having the roof inspected tomorrow, and I got my brother to help me move.",
      negative: "The rules don't let visitors enter early, and they don't allow anyone to film.",
      question: "Where do you usually get your laptop serviced?",
      noteFa: "تفاوت I cut my hair (خودم کوتاه کردم) با I had my hair cut (آرایشگر کوتاه کرد).",
    },
    commonMistake: {
      wrong: "I had repaired my watch. / She made me to rewrite the essay. / He got his friend fix the bike.",
      correct: "I had my watch repaired. / She made me rewrite the essay. / He got his friend to fix the bike.",
      reasonFa: "در causative مفعول بین have و V3 قرار می‌گیرد؛ make بدون to و get someone با to می‌آید.",
    },
    preTest: {
      promptEn: "We finally got the technician ___ the server before noon.",
      options: ["fix", "to fix", "fixed", "fixing"],
      correctIndex: 1,
      explanationFa: "الگوی get + person همیشه با to-infinitive (to fix) می‌آید.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "با ساختار have something done بازنویسی کنید.",
        promptEn: "A professional photographer took our family portrait.",
        answerEn: "We had our family portrait taken (by a professional photographer).",
        hintFa: "had + our family portrait + V3.",
      },
      {
        kind: "choice",
        instructionFa: "گزینهٔ درست را برای مجهول فعل make انتخاب کنید.",
        promptEn: "The passengers were made ___ at the gate for two hours.",
        options: ["wait", "to wait", "waiting", "waited"],
        answerEn: "to wait",
        hintFa: "در حالت مجهولِ make حرف to برمی‌گردد (be made to do).",
      },
    ],
    errorCorrections: [
      {
        wrong: "My boss let me to leave early on Thursday.",
        correct: "My boss let me leave early on Thursday.",
        reasonFa: "فعل let همیشه مصدر بدون to می‌گیرد.",
      },
      {
        wrong: "She had her passport steal at the airport.",
        correct: "She had her passport stolen at the airport.",
        reasonFa: "در ساختار have something done شکل سوم فعل (stolen) الزامی است.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ خدماتی که اخیرأ گرفته‌اید یا کارهایی که از دیگران خواسته‌اید با have/get sth done، have sb do، get sb to do و make/let/allow بنویسید.",
    finalRecallPromptFa:
      "تفاوت ۵ ساختار have sth done، have sb do، get sb to do، make/let و مجهولِ make را بدون جزوه بیان کنید.",
  },
  {
    id: "b2-10",
    level: "B2",
    lessonNumber: 10,
    globalNumber: 69,
    titleFa: "گزارش‌دهی و افعال گزارشی",
    titleEn: "Reporting Verbs & Complementation Patterns",
    subtopics: [
      "say، tell، explain و admit",
      "deny، suggest، recommend و insist",
      "accuse، warn، remind و persuade",
      "verb + that-clause",
      "verb + gerund",
      "verb + object + infinitive",
      "تغییر ساختار نقل قول مستقیم به غیرمستقیم",
    ],
    recommendedMinutes: 75,
    formulaEn: "admit/deny/suggest + V-ing | remind/warn/persuade + O + to-V1 | accuse + O + of V-ing | insist + on V-ing / that...",
    usageAndLimitsFa:
      "در سطح B2 به جای تکرار مداوم say و tell، از افعال گزارشی دقیق استفاده می‌کنیم که هم محتوا و هم نیت گوینده (انکار، هشدار، متقاعد کردن، پیشنهاد، اتهام) را در یک فعل منتقل می‌کنند.",
    contrastAndExceptionsFa:
      "به الگوهای پرخطا توجه کنید: explain something TO someone (نه explain someone)؛ suggest + V-ing / that-clause (نه suggest someone to do)؛ accuse someone OF + V-ing؛ apologize FOR + V-ing؛ warn someone (not) to do / against V-ing.",
    examples: {
      affirmative: "She admitted making a mistake, and he persuaded the board to revise the plan.",
      negative: "He denied leaking the document and warned us not to trust rumors.",
      question: "Did they accuse him of copying the report, or did he insist on checking the source?",
      noteFa: "افعال admit، deny، suggest و recommend هم با gerund و هم با that-clause می‌آیند.",
    },
    commonMistake: {
      wrong: "He explained me the rule. / She accused him for stealing. / He recommended me to read it.",
      correct: "He explained the rule to me. / She accused him of stealing. / He recommended reading it (or ...that I read it).",
      reasonFa: "explain مفعول شخصی مستقیم نمی‌گیرد، accuse حرف اضافهٔ of می‌گیرد و recommend الگوی sb to do ندارد.",
    },
    preTest: {
      promptEn: "The witness denied ___ anywhere near the building that night.",
      options: ["to be", "being", "be", "that to be"],
      correctIndex: 1,
      explanationFa: "فعل deny با gerund (being) یا that-clause به کار می‌رود.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جملهٔ مستقیم را با فعل remind گزارش کنید.",
        promptEn: "'Don't forget to attach the PDF,' Sara said to me.",
        answerEn: "Sara reminded me to attach the PDF.",
        hintFa: "remind + object + to-infinitive.",
      },
      {
        kind: "fill",
        instructionFa: "حرف اضافه و شکل درست فعل را بنویسید.",
        promptEn: "They insisted ___ (pay) the bill and apologized ___ (arrive) late.",
        answerEn: "on paying / for arriving",
        hintFa: "insist on + V-ing و apologize for + V-ing.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Could you explain us how this algorithm works?",
        correct: "Could you explain to us how this algorithm works?",
        reasonFa: "پس از explain پیش از شخص حتماً حرف اضافهٔ to می‌آید.",
      },
      {
        wrong: "She suggested us to take the earlier flight.",
        correct: "She suggested taking the earlier flight. (or ...suggested that we take...)",
        reasonFa: "suggest ساختار object + to-infinitive ندارد.",
      },
    ],
    productionPromptFa:
      "۵ جملهٔ مستقیم کوتاه بنویسید و هر یک را با یک فعل گزارشی متفاوت (admit, deny, remind, accuse, insist/persuade) بازنویسی کنید.",
    finalRecallPromptFa:
      "چهار گروه الگوی افعال گزارشی (gerund، O+to-V1، preposition+gerund، that-clause) را با ۲ مثال برای هر گروه نام ببرید.",
  },
  {
    id: "b2-11",
    level: "B2",
    lessonNumber: 11,
    globalNumber: 70,
    titleFa: "بندهای موصولی پیچیده",
    titleEn: "Complex & Reduced Relative Clauses",
    subtopics: [
      "preposition + relative pronoun",
      "whom، whose، which و where",
      "reduced relative clauses",
      "non-defining clauses",
      "عبارت‌های توضیحی با which",
      "حذف ضمیر موصولی و محدودیت‌های آن",
    ],
    recommendedMinutes: 75,
    formulaEn: "Formal: prep + whom/which | Sentential: Clause, which + singular verb | Reduced: Noun + V-ing (active) / V3 (passive)",
    usageAndLimitsFa:
      "در نوشتار رسمی حرف اضافه پیش از ضمیر موصولی قرار می‌گیرد (the colleague with whom I worked / the policy to which she referred). همچنین کاما + which می‌تواند به کل جملهٔ قبلی ارجاع دهد (He arrived on time, which surprised everyone).",
    contrastAndExceptionsFa:
      "پس از حرف اضافه هرگز نمی‌توان از who یا that استفاده کرد؛ فقط whom (برای شخص) و which (برای غیرشخص) مجازند! در کاهش بند موصولی: اگر فعل معلوم باشد → V-ing (the woman sitting there) و اگر مجهول باشد → V3 (the data collected yesterday).",
    examples: {
      affirmative: "The report published yesterday revealed errors, which prompted an immediate review.",
      negative: "The person to whom the letter was addressed no longer lives here.",
      question: "Are the candidates waiting outside ready for the interview?",
      noteFa: "به ساختار کمیت‌سنج + of whom/which توجه کنید: We interviewed ten people, three of whom were hired.",
    },
    commonMistake: {
      wrong: "The team with who I worked was great. / He missed the flight, that ruined our plans.",
      correct: "The team with whom I worked was great. / He missed the flight, which ruined our plans.",
      reasonFa: "پس از حرف اضافه whom می‌آید و برای ارجاع به کل جملهٔ قبلی فقط , which مجاز است.",
    },
    preTest: {
      promptEn: "She submitted twenty proposals, most of ___ were accepted.",
      options: ["them", "which", "that", "what"],
      correctIndex: 1,
      explanationFa: "برای پیوند با کاما بدون حرف ربط، ضمیر موصولی which (نه them) لازم است.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "بند موصولی را به شکل reduced relative clause کوتاه کنید.",
        promptEn: "The students who were selected for the finals will travel next week.",
        answerEn: "The students selected for the finals will travel next week.",
        hintFa: "who were حذف می‌شود و صفت مفعولی selected باقی می‌ماند.",
      },
      {
        kind: "choice",
        instructionFa: "جملهٔ رسمی درست را انتخاب کنید.",
        promptEn: "Select the formally accurate relative clause:",
        options: [
          "The criteria on that we agreed are clear.",
          "The criteria on which we agreed are clear.",
          "The criteria on what we agreed are clear.",
          "The criteria which we agreed are clear.",
        ],
        answerEn: "The criteria on which we agreed are clear.",
        hintFa: "پس از حرف اضافهٔ on فقط which مجاز است.",
      },
    ],
    errorCorrections: [
      {
        wrong: "The book writing by Dr. Nouri became a bestseller.",
        correct: "The book written by Dr. Nouri became a bestseller.",
        reasonFa: "کتاب نوشته شده (مجهول)، پس در کاهش بند باید V3 (written) آورد.",
      },
      {
        wrong: "They have three advisors, two of them speak French.",
        correct: "They have three advisors, two of whom speak French.",
        reasonFa: "با کاما بین دو بند باید ضمیر موصولی whom آورد (یا نقطه/نقطه‌ویرگول گذاشت).",
      },
    ],
    productionPromptFa:
      "۵ جملهٔ رسمی بسازید شامل prep + whom/which، یک reduced active، یک reduced passive، یک عبارت توضیحی (, which...) و یک ساختار some/most of whom/which.",
    finalRecallPromptFa:
      "قواعد حرف اضافه قبل از ضمیر موصولی، کاهش بند معلوم/مجهول و کاربرد , which جمله‌ای را توضیح دهید.",
  },
  {
    id: "b2-12",
    level: "B2",
    lessonNumber: 12,
    globalNumber: 71,
    titleFa: "بندهای participle",
    titleEn: "Participle Clauses (Present, Past & Perfect)",
    subtopics: [
      "present participle clauses",
      "past participle clauses",
      "perfect participle clauses",
      "کاهش بندهای وابسته",
      "بیان علت، زمان و شرایط با participle",
      "ارتباط فاعل بند کوتاه‌شده با فاعل جمله",
    ],
    recommendedMinutes: 90,
    multiSessionRecommended: true,
    formulaEn: "V-ing, S+V (active/simultaneous) | V3, S+V (passive) | Having + V3, S+V (completed earlier)",
    usageAndLimitsFa:
      "بندهای participle جمله‌های وابستهٔ زمانی، علّی و شرطی را بسیار فشرده، شیوا و آکادمیک می‌کنند: Knowing the risks, she proceeded carefully (= Because she knew...). Having finished his degree, he applied abroad (= After he had finished...).",
    contrastAndExceptionsFa:
      "قانون طلایی کنترل فاعل: فاعل پنهان بند participle حتماً باید با فاعل بند اصلی یکی باشد! در غیر این صورت خطای Dangling Participle رخ می‌دهد (Walking down the street, the building looked tall — انگار ساختمان راه می‌رفته!).",
    examples: {
      affirmative: "Having reviewed all the evidence, the committee reached a unanimous decision.",
      negative: "Not knowing where to turn, we checked the offline map.",
      question: "Built in the 17th century, the bridge still carries daily foot traffic.",
      noteFa: "برای منفی کردن بند participle، کلمهٔ Not دقیقاً در آغاز بند می‌آید (Not having slept...).",
    },
    commonMistake: {
      wrong: "Driving through the mountains, the scenery amazed us.",
      correct: "Driving through the mountains, we were amazed by the scenery.",
      reasonFa: "مناظر رانندگی نمی‌کردند! فاعل بند اصلی باید we باشد تا با Driving تطابق داشته باشد.",
    },
    preTest: {
      promptEn: "___ all his savings on the venture, he decided to look for investors.",
      options: ["Spending", "Spent", "Having spent", "Have spent"],
      correctIndex: 2,
      explanationFa: "اتمام عمل اول پیش از تصمیم‌گیری با Perfect Participle (Having spent) نشان داده می‌شود.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "بند اول را به Past Participle Clause کاهش دهید.",
        promptEn: "Because it was designed for extreme cold, the tent survived the blizzard.",
        answerEn: "Designed for extreme cold, the tent survived the blizzard.",
        hintFa: "معنای مجهول → شروع مستقیم با V3 (Designed...).",
      },
      {
        kind: "choice",
        instructionFa: "کدام جمله فاقد خطای dangling participle است؟",
        promptEn: "Choose the sentence with matching subjects:",
        options: [
          "Opening the envelope, the check fell onto the floor.",
          "Exhausted by the climb, the view rewarded the hikers.",
          "Having checked the locks, Sara turned off the porch light.",
          "Hurrying to catch the train, my umbrella broke.",
        ],
        answerEn: "Having checked the locks, Sara turned off the porch light.",
        hintFa: "سارا هم قفل‌ها را چک کرده و هم چراغ را خاموش کرده است.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Walking into the café, a familiar song caught my attention.",
        correct: "Walking into the café, I noticed a familiar song.",
        reasonFa: "آهنگ وارد کافه نشده؛ فاعل جملهٔ اصلی باید I باشد.",
      },
      {
        wrong: "Having not received a reply, he called the office.",
        correct: "Not having received a reply, he called the office.",
        reasonFa: "در بند participle منفی، Not پیش از having قرار می‌گیرد.",
      },
    ],
    productionPromptFa:
      "۵ جمله بسازید شامل Present Participle (علت یا هم‌زمانی)، Past Participle (مجهول)، Perfect Participle (تقدم زمانی) و یک بند participle منفی با Not.",
    finalRecallPromptFa:
      "تفاوت سه نوع participle clause و مفهوم خطای dangling participle را با مثال توضیح دهید.",
  },
  {
    id: "b2-13",
    level: "B2",
    lessonNumber: 13,
    globalNumber: 72,
    titleFa: "مصدر و gerund پیشرفته",
    titleEn: "Advanced Infinitives & Gerunds (Perfect & Passive Forms)",
    subtopics: [
      "perfect infinitive",
      "passive infinitive",
      "perfect gerund",
      "passive gerund",
      "verb + object + infinitive",
      "verb + preposition + gerund",
      "تفاوت معنی در الگوهای remember، regret، stop و go on",
    ],
    recommendedMinutes: 75,
    formulaEn: "Perfect Inf: to have V3 | Passive Inf: to be V3 | Perfect Gerund: having V3 | Passive Gerund: being V3",
    usageAndLimitsFa:
      "شکل‌های کامل (to have done / having done) زمانی به کار می‌روند که عملِ مصدر یا اسم مصدر پیش از زمان فعل اصلی رخ داده باشد (He seems to have forgotten / She admitted having misled them). شکل‌های مجهول (to be done / being done) دریافت‌کننده بودن فاعل را نشان می‌دهند.",
    contrastAndExceptionsFa:
      "تفاوت go on: go on talking (به همان کار ادامه داد) ≠ go on to explain (پس از اتمام کار قبلی، به مرحله یا موضوع بعدی رفت). همچنین mean + V-ing (مستلزم بودن) ≠ mean + to-V1 (قصد داشتن).",
    examples: {
      affirmative: "She appears to have solved the bug, and he went on to present the results.",
      negative: "He denied having been informed about the policy change.",
      question: "Does taking this role mean relocating to another city?",
      noteFa: "ترکیب perfect + passive نیز ممکن است: to have been invited / having been warned.",
    },
    commonMistake: {
      wrong: "He claimed to finish the work yesterday. / I didn't mean hurting your feelings.",
      correct: "He claimed to have finished the work yesterday. / I didn't mean to hurt your feelings.",
      reasonFa: "ادعای اتمام کار پیش از زمان فعل claim با perfect infinitive می‌آید و قصد داشتن با mean + to-V1.",
    },
    preTest: {
      promptEn: "After summarizing the data, the speaker went on ___ three policy recommendations.",
      options: ["proposing", "to propose", "having proposed", "being proposed"],
      correctIndex: 1,
      explanationFa: "رفتن به مرحلهٔ بعدی یک سخنرانی با go on + to-infinitive بیان می‌شود.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "شکل کامل یا مجهول درست را بنویسید.",
        promptEn: "They seem ___ (miss) the earlier train, and nobody enjoys ___ (keep) waiting.",
        answerEn: "to have missed / being kept",
        hintFa: "اتفاق گذشته پس از seem و حس ناخوشایند مجهول پس از enjoy.",
      },
      {
        kind: "choice",
        instructionFa: "گزینهٔ درست را بر اساس معنا انتخاب کنید.",
        promptEn: "Accepting a freelance career often means ___ irregular hours.",
        options: ["to work", "working", "to have worked", "worked"],
        answerEn: "working",
        hintFa: "mean به معنای «مستلزم بودن / به معنای ... بودن» با gerund می‌آید.",
      },
    ],
    errorCorrections: [
      {
        wrong: "She is proud of having select for the national team.",
        correct: "She is proud of having been selected for the national team.",
        reasonFa: "انتخاب شدن مجهول است (having been selected).",
      },
      {
        wrong: "I'm glad to meet you at the conference last year.",
        correct: "I'm glad to have met you at the conference last year.",
        reasonFa: "ملاقات در گذشته (last year) رخ داده، پس perfect infinitive (to have met) دقیق است.",
      },
    ],
    productionPromptFa:
      "۵ جمله بسازید شامل perfect infinitive، perfect gerund، passive gerund و جفت معنایی go on + V-ing / to-V1 و mean + V-ing / to-V1.",
    finalRecallPromptFa:
      "چهار شکل پیشرفتهٔ مصدر/gerund و تفاوت معنایی go on و mean را بدون جزوه بیان کنید.",
  },
  {
    id: "b2-14",
    level: "B2",
    lessonNumber: 14,
    globalNumber: 73,
    titleFa: "بندهای اسمی و سؤال‌های توکار",
    titleEn: "Noun Clauses & Embedded Wh-/Whether Clauses",
    subtopics: [
      "noun clauses",
      "that-clauses",
      "wh-clauses",
      "whether و if",
      "embedded questions",
      "what-clauses",
      "نقش بند اسمی به‌عنوان فاعل، مفعول و مکمل",
    ],
    recommendedMinutes: 75,
    formulaEn: "Subject: What/That/Whether + clause + Singular Verb | Object: Verb + that/wh-/whether/if + S + V",
    usageAndLimitsFa:
      "بند اسمی یک جملهٔ کامل است که دقیقاً در جایگاه یک اسم می‌نشیند: فاعل جمله (What you said matters)، مفعول فعل (I understand why they left) یا مکمل (The truth is that we need more time).",
    contrastAndExceptionsFa:
      "نکات کلیدی B2: ۱) وقتی بند اسمی فاعل جمله است، از whether استفاده می‌کنیم نه if (Whether he agrees remains unclear — نه If he agrees remains...). ۲) در ابتدای جمله، that قابل حذف نیست (That she succeeded surprised us). ۳) what به معنای the thing(s) that است و خودش مرجع دارد (What I need — نه The thing what I need).",
    examples: {
      affirmative: "What impressed the judges most was how calmly she answered tough questions.",
      negative: "Whether they approve the budget or not doesn't change our timeline.",
      question: "The question is whether we have enough data to draw a conclusion.",
      noteFa: "وقتی بند اسمی فاعل بسیار طولانی شود، در انگلیسی طبیعی از فاعل صوری It استفاده می‌کنیم: It is surprising that she resigned.",
    },
    commonMistake: {
      wrong: "If she comes or not is uncertain. / What I need it is quiet.",
      correct: "Whether she comes or not is uncertain. / What I need is quiet.",
      reasonFa: "در جایگاه فاعل و پیش از or not فقط whether مجاز است و ضمیر اضافهٔ it حذف می‌شود.",
    },
    preTest: {
      promptEn: "___ we can finish by Friday depends entirely on the test results.",
      options: ["If", "Whether", "What", "That what"],
      correctIndex: 1,
      explanationFa: "در جایگاه فاعل جمله برای بیان تردید (آیا) فقط Whether صحیح است.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "بند اسمی را با that، what یا whether کامل کنید.",
        promptEn: "___ matters most is ___ we learn from our mistakes, regardless of ___ others agree.",
        answerEn: "What / that / whether",
        hintFa: "آنچه مهم است (What) + اینکه (that) + پس از حرف اضافه فقط whether.",
      },
      {
        kind: "transform",
        instructionFa: "جمله را با شروع کردن با What ... بازنویسی کنید.",
        promptEn: "Her honesty surprised everyone.",
        answerEn: "What surprised everyone was her honesty.",
        hintFa: "What + verb + was + noun phrase.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Everything what he told us turned out to be accurate.",
        correct: "Everything (that) he told us turned out to be accurate. (or What he told us...)",
        reasonFa: "پس از everything از that استفاده می‌شود نه what.",
      },
      {
        wrong: "She won the award surprised all of us.",
        correct: "That she won the award surprised all of us.",
        reasonFa: "در جایگاه فاعل جمله نمی‌توان کلمهٔ That را حذف کرد.",
      },
    ],
    productionPromptFa:
      "۵ جمله بسازید که بند اسمی در آن‌ها نقش فاعل (با What و Whether)، مفعول (با wh-clause) و مکمل پس از is (با that-clause) داشته باشد.",
    finalRecallPromptFa:
      "سه موردی که فقط whether (و نه if) مجاز است و تفاوت کاربرد that با what را توضیح دهید.",
  },
  {
    id: "b2-15",
    level: "B2",
    lessonNumber: 15,
    globalNumber: 74,
    titleFa: "وارونگی و ترتیب غیرمعمول کلمات",
    titleEn: "Negative & Restrictive Inversion",
    subtopics: [
      "inversion با so و neither",
      "وارونگی پس از قیدهای منفی",
      "not only ... but also",
      "no sooner ... than",
      "hardly/scarcely ... when",
      "only after و not until",
      "کاربرد وارونگی برای تأکید",
    ],
    recommendedMinutes: 90,
    multiSessionRecommended: true,
    formulaEn: "Negative/Restrictive Adverbial + Auxiliary + Subject + Main Verb",
    usageAndLimitsFa:
      "وقتی قید یا عبارت منفی/محدودکننده برای تأکید در ابتدای جمله می‌آید، جای فاعل و فعل کمکی مانند جملهٔ سؤالی وارونه می‌شود (Never have I seen... / Not only did she win...).",
    contrastAndExceptionsFa:
      "دو نکتهٔ پرتکرار در آزمون‌ها: ۱) جفت‌های ثابت: No sooner ... THAN و Hardly/Scarcely ... WHEN! ۲) در Only after و Not until، وارونگی در بند دوم (بند اصلی) رخ می‌دهد، نه در بند اول! (Not until he arrived DID we start — نه Not until did he arrive).",
    examples: {
      affirmative: "Not only did the team meet the deadline, but they also reduced costs by 15%.",
      negative: "No sooner had we sat down than the fire alarm went off.",
      question: "Only after reading the fine print did I notice the hidden fee.",
      noteFa: "در مکالمهٔ روزمره نیز وارونگی کوتاه با So و Neither بسیار رایج است: I love jazz — So do I! / I haven't been there — Neither have I.",
    },
    commonMistake: {
      wrong: "Hardly had I arrived than it started snowing. / Not until did she call I felt relieved.",
      correct: "Hardly had I arrived when it started snowing. / Not until she called did I feel relieved.",
      reasonFa: "جفت Hardly برابر when است و با Not until وارونگی در بند اصلی اتفاق می‌افتد.",
    },
    preTest: {
      promptEn: "No sooner ___ the presentation ___ the projector shut down.",
      options: [
        "had she started / when",
        "had she started / than",
        "she had started / than",
        "did she start / then",
      ],
      correctIndex: 1,
      explanationFa: "No sooner با وارونگی (had she started) و جفت than همراه می‌شود.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جمله را با Not only در ابتدا بازنویسی کنید.",
        promptEn: "The app translates text and corrects pronunciation.",
        answerEn: "Not only does the app translate text, but it also corrects pronunciation.",
        hintFa: "Not only + does + the app + translate...",
      },
      {
        kind: "transform",
        instructionFa: "جمله را با Only after در ابتدا بازنویسی کنید.",
        promptEn: "I realized the truth only after I spoke to her.",
        answerEn: "Only after I spoke to her did I realize the truth.",
        hintFa: "وارونگی در بند اصلی (did I realize) انجام می‌شود.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Never I have experienced such warm hospitality.",
        correct: "Never have I experienced such warm hospitality.",
        reasonFa: "پس از Never در آغاز جمله باید فعل کمکی have قبل از I بیاید.",
      },
      {
        wrong: "Hardly he had left the office when the client called.",
        correct: "Hardly had he left the office when the client called.",
        reasonFa: "پس از Hardly در ابتدای جمله وارونگی (had he left) الزامی است.",
      },
    ],
    productionPromptFa:
      "۵ جملهٔ تأکیدی با Not only...but also، No sooner...than، Hardly...when، Only after و یک پاسخ با So/Neither بنویسید.",
    finalRecallPromptFa:
      "فرمول وارونگی منفی، جفت‌های No sooner / Hardly و محل دقیق وارونگی در Not until / Only after را توضیح دهید.",
  },
  {
    id: "b2-16",
    level: "B2",
    lessonNumber: 16,
    globalNumber: 75,
    titleFa: "ساختارهای تأکیدی",
    titleEn: "Emphasis: Cleft Sentences, Fronting & Emphatic 'do'",
    subtopics: [
      "cleft sentences",
      "it-cleft",
      "what-cleft و pseudo-cleft",
      "fronting",
      "do برای تأکید",
      "تغییر جایگاه اجزای جمله برای برجسته کردن اطلاعات",
    ],
    recommendedMinutes: 75,
    formulaEn: "It-cleft: It is/was + [Focus] + that/who + clause | What-cleft: What + clause + is/was + [Focus] | Emphatic do: S + do/does/did + V1",
    usageAndLimitsFa:
      "ساختارهای تأکیدی به شما اجازه می‌دهند بدون بالا بردن صدا، نورافکن معنایی جمله را دقیقاً روی یک جزء (فاعل، زمان، علت یا عمل) بیندازید.",
    contrastAndExceptionsFa:
      "در جملات مثبت، افزودن do/does/did قبل از فعل ساده برای تأکید یا رد یک سوءتفاهم عالی است (I DO appreciate your help! / She DID send the file!). همچنین برای تأکید بر یک عمل از What ... do is (to) + V1 استفاده می‌کنیم.",
    examples: {
      affirmative: "It was Sara who spotted the accounting error, not the auditor.",
      negative: "What we really need right now is a clear priority list.",
      question: "He did warn us about the delay, didn't he?",
      noteFa: "در Fronting بخش مهم به اول جمله می‌آید: Strange as it may sound, the simplest fix worked best.",
    },
    commonMistake: {
      wrong: "What I want is going on vacation. (کم‌طبیعی‌تر) / He did told me the truth.",
      correct: "What I want is to go on vacation. / He did tell me the truth.",
      reasonFa: "پس از did تأکیدی همیشه شکل سادهٔ فعل (tell) می‌آید.",
    },
    preTest: {
      promptEn: "___ the lack of clear deadlines that slowed the project down.",
      options: ["What was", "It was", "There was", "That was"],
      correctIndex: 1,
      explanationFa: "الگوی It-cleft با It was + [focus] + that ساخته می‌شود.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "روی کلمهٔ «پشتکار او (her persistence)» با It-cleft تأکید کنید.",
        promptEn: "Her persistence earned her the fellowship.",
        answerEn: "It was her persistence that earned her the fellowship.",
        hintFa: "It was + focus + that...",
      },
      {
        kind: "transform",
        instructionFa: "جمله را با What-cleft بازنویسی کنید.",
        promptEn: "I love the quiet atmosphere of this library.",
        answerEn: "What I love about this library is its quiet atmosphere.",
        hintFa: "What I love ... is ...",
      },
    ],
    errorCorrections: [
      {
        wrong: "It was in 2021 when I first met him.",
        correct: "It was in 2021 that I first met him.",
        reasonFa: "در It-cleft رسمی پس از عبارت حرف‌اضافه‌ای زمان (in 2021) از that استفاده می‌شود نه when.",
      },
      {
        wrong: "She does works very hard on her pronunciation.",
        correct: "She does work very hard on her pronunciation.",
        reasonFa: "پس از does تأکیدی فعل ساده بدون s می‌آید.",
      },
    ],
    productionPromptFa:
      "۵ جمله برای برجسته کردن یک نکتهٔ مهم در بحث یا مقاله بنویسید: ۲ جمله با It-cleft، ۲ جمله با What-cleft و ۱ جمله با do/did تأکیدی.",
    finalRecallPromptFa:
      "تفاوت It-cleft، What-cleft، Fronting و emphatic do را با مثال از حافظه توضیح دهید.",
  },
  {
    id: "b2-17",
    level: "B2",
    lessonNumber: 17,
    globalNumber: 76,
    titleFa: "حروف تعریف و کمیت‌سنج‌های پیشرفته",
    titleEn: "Advanced Articles & Quantifier Scope",
    subtopics: [
      "تفاوت کاربرد دقیق a و the",
      "zero article در مفاهیم کلی",
      "generic reference و specific reference",
      "all، both، either، neither",
      "each و every",
      "few و a few، little و a little",
      "مقدار و دامنهٔ ارجاع اسم",
    ],
    recommendedMinutes: 75,
    formulaEn: "Generic: Plural Ø (Dolphins are...) / The + Singular (The dolphin is...) / A + Singular (A dolphin is...)",
    usageAndLimitsFa:
      "در سطح B2 باید تفاوت ارجاع کلی (generic) و ارجاع مشخص (specific) را با دقت کنترل کنید: Education transforms societies (کلی) در برابر The education she received in childhood shaped her values (مشخص‌شده با بند توصیفی).",
    contrastAndExceptionsFa:
      "برای طبقهٔ اجتماعی یا گروهی از افراد از the + adjective استفاده می‌کنیم که همیشه فعل جمع می‌گیرد (The elderly deserve respect / The unemployed need support). همچنین در مفاهیم نهادی: in prison (به‌عنوان زندانی) ≠ in the prison (ساختمان زندان).",
    examples: {
      affirmative: "The smartphone has transformed modern communication, though smartphones also distract us.",
      negative: "Very few studies have examined the long-term impact of the policy.",
      question: "Does the hospital have enough specialists to treat the injured?",
      noteFa: "تفاوت few (تقریباً هیچ — منفی) با quite a few (تعداد قابل توجهی!).",
    },
    commonMistake: {
      wrong: "The technology is changing the life quickly. / The rich has more opportunities.",
      correct: "Technology is changing life quickly. / The rich have more opportunities.",
      reasonFa: "مفاهیم کلی غیرقابل‌شمارش بدون the می‌آیند و the + صفت جمع محسوب می‌شود (have).",
    },
    preTest: {
      promptEn: "___ patience is essential, but ___ patience she showed yesterday was extraordinary.",
      options: ["The / Ø", "Ø / the", "A / the", "Ø / Ø"],
      correctIndex: 1,
      explanationFa: "مورد اول مفهوم کلی صبر (Ø) و مورد دوم صبر مشخصِ دیروز او (the) است.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "با the یا Ø (بدون حرف تعریف) پر کنید.",
        promptEn: "___ music helps many students focus, especially ___ music composed for film.",
        answerEn: "Ø / the",
        hintFa: "موسیقی به‌طور کلی در برابر نوع خاصی از موسیقی.",
      },
      {
        kind: "choice",
        instructionFa: "جملهٔ درست را انتخاب کنید.",
        promptEn: "Choose the accurate generic reference:",
        options: [
          "The tigers are endangered species.",
          "The tiger is an endangered species.",
          "Tiger is an endangered species.",
          "The elderly needs better transit.",
        ],
        answerEn: "The tiger is an endangered species.",
        hintFa: "برای اشارهٔ علمی/گونه‌ای به یک جانور: The + اسم مفرد + فعل مفرد (یا اسم جمع بدون the).",
      },
    ],
    errorCorrections: [
      {
        wrong: "He went to the school to study when he was seven.",
        correct: "He went to school to study when he was seven.",
        reasonFa: "برای کارکرد اصلی مدرسه (تحصیل) حرف تعریف حذف می‌شود.",
      },
      {
        wrong: "There is a little hope left; the project will probably be canceled.",
        correct: "There is little hope left; the project will probably be canceled.",
        reasonFa: "بافت جمله منفی و ناامیدکننده است، پس little (بدون a) درست است.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ یک موضوع اجتماعی یا علمی بنویسید که تضاد ارجاع کلی (Ø) و مشخص (the)، یک ساختار the + adjective و تفاوت little/a little یا few/a few را نشان دهد.",
    finalRecallPromptFa:
      "سه روش ارجاع کلی (generic reference)، کاربرد the + صفت و تفاوت in hospital / in the hospital را توضیح دهید.",
  },
  {
    id: "b2-18",
    level: "B2",
    lessonNumber: 18,
    globalNumber: 77,
    titleFa: "ساختارهای مقایسه‌ای پیشرفته",
    titleEn: "Advanced Comparatives & Proportional Clauses",
    subtopics: [
      "the more ... the more",
      "as ... as و not so ... as",
      "less و least",
      "by far، much و considerably",
      "nowhere near و not nearly",
      "comparative clauses",
      "مقایسهٔ تدریجی و چندمرحله‌ای",
    ],
    recommendedMinutes: 75,
    formulaEn: "The + comparative..., the + comparative... | by far + superlative | considerably/far/nowhere near + comparative / as...as",
    usageAndLimitsFa:
      "ساختار دوگانهٔ The more..., the more... رابطهٔ علت و معلولی تدریجی را بیان می‌کند (The sooner we start, the faster we'll finish). برای دقت در شدت تفاوت از اصلاح‌گرهای پیشرفته مانند considerably، marginally، by far و nowhere near استفاده می‌کنیم.",
    contrastAndExceptionsFa:
      "به ترکیب دقیق دقت کنید: by far با صفت عالی می‌آید (by far the best option)؛ nowhere near و not nearly با as ... as می‌آیند (nowhere near as complex as...). مقایسهٔ تدریجی: more and more / faster and faster.",
    examples: {
      affirmative: "The more carefully you edit your drafts, the clearer your arguments become.",
      negative: "This version is nowhere near as reliable as the previous release.",
      question: "Isn't this by far the most thorough analysis we've seen this year?",
      noteFa: "در عبارت‌های کوتاه، فعل حتی قابل حذف است: The sooner, the better!",
    },
    commonMistake: {
      wrong: "More you practice, better you get. / It is by far better than the old one (کم‌دقت‌تر از عالی).",
      correct: "The more you practice, the better you get. / It is far better than the old one (or by far the best).",
      reasonFa: "وجود the در هر دو بخش ساختار تناسبی الزامی است و by far معمولاً با صفت عالی می‌آید.",
    },
    preTest: {
      promptEn: "The exam was ___ as difficult as the mock tests had been.",
      options: ["by far", "nowhere near", "considerably", "much"],
      correctIndex: 1,
      explanationFa: "پیش از ساختار as ... as از nowhere near / not nearly استفاده می‌شود.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جمله را با ساختار The ..., the ... بازنویسی کنید.",
        promptEn: "If you speak faster, it becomes harder to understand you.",
        answerEn: "The faster you speak, the harder it becomes to understand you.",
        hintFa: "The + تفضیلی اول ...، the + تفضیلی دوم ...",
      },
      {
        kind: "choice",
        instructionFa: "اصلاح‌گر مناسب برای صفت تفضیلی را انتخاب کنید.",
        promptEn: "Renewable energy has become ___ cheaper over the last decade.",
        options: ["by far", "considerably", "nowhere near", "very"],
        answerEn: "considerably",
        hintFa: "considerably پیش از صفت تفضیلی می‌نشیند.",
      },
    ],
    errorCorrections: [
      {
        wrong: "The harder she worked, the more successful she became more.",
        correct: "The harder she worked, the more successful she became.",
        reasonFa: "بخش تفضیلی (the more successful) به ابتدای بند منتقل شده و نباید دوباره در آخر تکرار شود.",
      },
      {
        wrong: "This bridge is nowhere near longer than the old one.",
        correct: "This bridge is nowhere near as long as the old one.",
        reasonFa: "nowhere near با الگوی as ... as می‌آید.",
      },
    ],
    productionPromptFa:
      "۵ جمله دربارهٔ فناوری، یادگیری یا محیط زیست بنویسید شامل The more...the more، مقایسهٔ تدریجی (more and more)، by far + superlative، considerably + comparative و nowhere near as...as.",
    finalRecallPromptFa:
      "ساختار تناسبی The...the... و تفاوت محیط کاربرد by far، considerably و nowhere near را توضیح دهید.",
  },
  {
    id: "b2-19",
    level: "B2",
    lessonNumber: 19,
    globalNumber: 78,
    titleFa: "توصیف پیشرفته با صفت و قید",
    titleEn: "Gradable vs. Non-Gradable Adjectives, Intensifiers & Compounds",
    subtopics: [
      "gradable و non-gradable adjectives",
      "adverbs of degree",
      "modifiers و intensifiers",
      "compound adjectives",
      "participial adjectives",
      "ترتیب چند صفت",
      "تفاوت کاربرد صفت و قید در ساختارهای پیچیده",
    ],
    recommendedMinutes: 75,
    formulaEn: "Gradable: very/extremely/fairly + cold | Extreme/Non-gradable: absolutely/utterly/completely + freezing | Compound: well-known / thought-provoking",
    usageAndLimitsFa:
      "صفات درجه‌پذیر (tired, cold, interesting) با قیدهایی مثل very، extremely، slightly و fairly می‌آیند؛ اما صفات حدی یا مطلق (exhausted, freezing, fascinating, impossible) با absolutely، completely، totally و utterly همراه می‌شوند.",
    contrastAndExceptionsFa:
      "قیدهای really و pretty/quite می‌توانند با هر دو دسته بیایند، اما معنای quite تغییر می‌کند! quite good = «نسبتاً خوب» (با صفت درجه‌پذیر)، ولی quite impossible = «کاملاً غیرممکن» (با صفت غیرقابل درجه‌بندی)!",
    examples: {
      affirmative: "It was an utterly fascinating, thought-provoking, well-researched documentary.",
      negative: "The proposal isn't completely impossible, just slightly overly ambitious.",
      question: "Are you feeling fairly confident or totally overwhelmed before the talk?",
      noteFa: "صفات مرکب پیش از اسم خط تیره می‌گیرند (a well-known author) اما پس از فعل بدون خط تیره می‌آیند (The author is well known).",
    },
    commonMistake: {
      wrong: "The view was very breathtaking. / I'm absolutely tired.",
      correct: "The view was absolutely breathtaking. / I'm very tired (or absolutely exhausted).",
      reasonFa: "breathtaking صفت حدی است (با absolutely) و tired درجه‌پذیر است (با very).",
    },
    preTest: {
      promptEn: "After the twelve-hour hike, we were ___ exhausted.",
      options: ["very", "utterly", "fairly", "slightly"],
      correctIndex: 1,
      explanationFa: "exhausted صفت حدی/غیرقابل درجه‌بندی است و با utterly/absolutely همراه می‌شود.",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "جفت قید و صفت درست را انتخاب کنید.",
        promptEn: "Her explanation was ___ crystal clear.",
        options: ["very", "fairly", "completely", "a bit"],
        answerEn: "completely",
        hintFa: "crystal clear معنای مطلق دارد.",
      },
      {
        kind: "fill",
        instructionFa: "صفت مرکب بسازید (با V3 یا V-ing).",
        promptEn: "A decision that saves time is a ___ decision; a book that is written well is a ___ book.",
        answerEn: "time-saving / well-written",
        hintFa: "مفعول + V-ing و قید + V3.",
      },
    ],
    errorCorrections: [
      {
        wrong: "That was a very terrified experience.",
        correct: "That was an absolutely terrifying experience.",
        reasonFa: "تجربه عامل ترس است (terrifying) و صفت حدی است پس با absolutely می‌آید.",
      },
      {
        wrong: "This software is extremely unique.",
        correct: "This software is truly unique. (or completely unique)",
        reasonFa: "unique از نظر سنتی مطلق است و با truly/completely دقیق‌تر از extremely می‌آید.",
      },
    ],
    productionPromptFa:
      "۵ جملهٔ توصیفی دربارهٔ یک کتاب، شهر یا رویداد با ۳ جفت intensifier + صفت حدی و ۲ صفت مرکب (مثل thought-provoking, time-consuming) بنویسید.",
    finalRecallPromptFa:
      "تفاوت صفات gradable و non-gradable و تغییر معنای quite در کنار این دو دسته را توضیح دهید.",
  },
  {
    id: "b2-20",
    level: "B2",
    lessonNumber: 20,
    globalNumber: 79,
    titleFa: "حروف اضافه و ساختارهای چندکلمه‌ای",
    titleEn: "Complex Prepositions & Phrasal-Prepositional Verbs",
    subtopics: [
      "complex prepositions",
      "prepositional phrases",
      "phrasal-prepositional verbs",
      "حروف اضافه در بندهای موصولی",
      "تفاوت کاربرد رسمی و غیررسمی",
      "جایگاه حرف اضافه در جمله",
    ],
    recommendedMinutes: 75,
    formulaEn: "Complex Prep + Noun/V-ing (in spite of, due to, on behalf of, with regard to) | 3-part Verb: put up with, come up with, look forward to",
    usageAndLimitsFa:
      "حروف اضافهٔ مرکب (in addition to، owing to، on account of، in favor of، by means of) دقت و انسجام نوشتار رسمی را به شدت افزایش می‌دهند. افعال سه‌بخشی (phrasal-prepositional verbs) مثل come up with، catch up with، get away with و live up to همیشه جدانشدنی‌اند.",
    contrastAndExceptionsFa:
      "در انگلیسی رسمی می‌توان حرف اضافه را پیش از whom/which آورد (the issue with which we are dealing)، اما در مکالمهٔ طبیعی قرار گرفتن حرف اضافه در پایان بند کاملاً درست و رایج است (the issue we're dealing with). هرگز حرف اضافه را دوبار تکرار نکنید!",
    examples: {
      affirmative: "On behalf of the entire team, we came up with a plan in accordance with the new rules.",
      negative: "In spite of the setbacks, the product lived up to everyone's expectations.",
      question: "How long can we put up with these frequent outages?",
      noteFa: "پس از تمام حروف اضافهٔ مرکب (مثل in addition to، instead of، apart from) در صورت آمدن فعل، حتماً شکل -ing می‌آید.",
    },
    commonMistake: {
      wrong: "In spite of it rained, we went out. / The topic about which we talked about was vital.",
      correct: "In spite of the rain (or In spite of the fact that it rained), we went out. / The topic about which we talked was vital.",
      reasonFa: "پس از in spite of اسم یا V-ing می‌آید نه بند کامل؛ و حرف اضافه نباید دوبار تکرار شود.",
    },
    preTest: {
      promptEn: "___ working full-time, she is also completing her master's thesis.",
      options: ["In addition", "In addition to", "Moreover", "Despite to"],
      correctIndex: 1,
      explanationFa: "پیش از اسم مصدر (working) حرف اضافهٔ مرکب In addition to لازم است.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "فعل سه‌بخشی مناسب را کامل کنید.",
        promptEn: "We need to come ___ a better solution and make ___ the lost time.",
        answerEn: "up with / up for",
        hintFa: "come up with (ایده یافتن) و make up for (جبران کردن).",
      },
      {
        kind: "choice",
        instructionFa: "کدام گزینه از نظر ساختاری درست است؟",
        promptEn: "Select the grammatically correct sentence:",
        options: [
          "Despite of the delay, the guests stayed calm.",
          "In spite of the delay, the guests stayed calm.",
          "Due to it was foggy, flights stopped.",
          "With regard of your email, we agree.",
        ],
        answerEn: "In spite of the delay, the guests stayed calm.",
        hintFa: "despite هرگز of نمی‌گیرد؛ with regard to درست است نه of.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Despite of feeling tired, he finished the chapter.",
        correct: "Despite feeling tired, he finished the chapter.",
        reasonFa: "despite به‌تنهایی می‌آید و of نمی‌گیرد (یا باید گفت In spite of).",
      },
      {
        wrong: "I can't put up this noise with any longer.",
        correct: "I can't put up with this noise any longer.",
        reasonFa: "افعال سه‌بخشی همیشه جدانشدنی‌اند.",
      },
    ],
    productionPromptFa:
      "۵ جملهٔ حرفه‌ای بنویسید با ۳ حرف اضافهٔ مرکب (in addition to, on behalf of, due to / in spite of) و ۲ فعل سه‌بخشی (come up with, live up to, put up with).",
    finalRecallPromptFa:
      "تفاوت despite و in spite of، قاعدهٔ فعل پس از حروف اضافهٔ مرکب و ویژگی جدانشدنی بودن افعال سه‌بخشی را توضیح دهید.",
  },
  {
    id: "b2-21",
    level: "B2",
    lessonNumber: 21,
    globalNumber: 80,
    titleFa: "اسم‌سازی و گروه‌های اسمی پیچیده",
    titleEn: "Nominalisation & Complex Noun Phrases",
    subtopics: [
      "nominalisation",
      "تبدیل فعل و صفت به اسم",
      "compound noun phrases",
      "pre-modification و post-modification",
      "گروه‌های اسمی طولانی",
      "فشرده‌سازی اطلاعات با اسم‌سازی",
    ],
    recommendedMinutes: 75,
    formulaEn: "Clause → Noun Phrase: 'People rapidly urbanized cities' → 'The rapid urbanisation of cities'",
    usageAndLimitsFa:
      "اسم‌سازی (Nominalisation) فرآیند تبدیل افعال و صفات به اسم است (decide → decision, grow → growth, reliable → reliability). این تکنیک اطلاعات را فشرده می‌کند، لحن را عینی و آکادمیک می‌سازد و امکان بحث دربارهٔ مفاهیم انتزاعی را فراهم می‌آورد.",
    contrastAndExceptionsFa:
      "در گروه اسمی پیچیده، اطلاعات پیش از اسم هسته (pre-modification: صفات و اسم‌های توصیفی) و پس از اسم هسته (post-modification: عبارات حرف‌اضافه‌ای، بندهای موصولی و participle) قرار می‌گیرند. مراقب باشید اسم‌سازی بیش‌ازحد متن را سنگین و مبهم نکند!",
    examples: {
      affirmative: "The rapid expansion of remote work has reshaped urban housing demand.",
      negative: "A lack of transparent communication often leads to employee dissatisfaction.",
      question: "How did the sudden implementation of the new tariff affect small exporters?",
      noteFa: "تطابق فعل همیشه با «اسم هسته» (Head Noun) است نه اسمِ درون عبارت حرف‌اضافه‌ای: The quality of these products IS high.",
    },
    commonMistake: {
      wrong: "The growth of digital platforms have changed journalism.",
      correct: "The growth of digital platforms has changed journalism.",
      reasonFa: "اسم هستهٔ فاعل The growth (مفرد) است نه platforms، پس فعل مفرد has می‌آید.",
    },
    preTest: {
      promptEn: "The rapid ___ of coastal wetlands ___ a serious threat to migratory birds.",
      options: [
        "disappear / pose",
        "disappearance / poses",
        "disappearing / pose",
        "disappearance / pose",
      ],
      correctIndex: 1,
      explanationFa: "شکل اسمی disappearance مفرد است و با فعل مفرد poses تطابق دارد.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جملهٔ زیر را با اسم‌سازی به سبک آکادمیک بازنویسی کنید.",
        promptEn: "Because the company failed to test the update, users lost trust.",
        answerEn: "The company's failure to test the update led to a loss of user trust.",
        hintFa: "failed → failure، lost → a loss of.",
      },
      {
        kind: "fill",
        instructionFa: "فعل را با اسم هسته تطابق دهید.",
        promptEn: "The accuracy of the measurements taken across all twelve stations ___ (be) verified.",
        answerEn: "was / has been",
        hintFa: "اسم هسته The accuracy مفرد است.",
      },
    ],
    errorCorrections: [
      {
        wrong: "The introduction of stricter safety regulations were welcomed by engineers.",
        correct: "The introduction of stricter safety regulations was welcomed by engineers.",
        reasonFa: "هستهٔ فاعل The introduction مفرد است.",
      },
      {
        wrong: "We discussed about the improve of the system.",
        correct: "We discussed the improvement of the system.",
        reasonFa: "discuss بدون about می‌آید و اسمِ improve برابر improvement است.",
      },
    ],
    productionPromptFa:
      "۳ جملهٔ محاوره‌ای ساده بنویسید و هرکدام را با nominalisation و pre-/post-modification به جمله‌های فشردهٔ آکادمیک تبدیل کنید.",
    finalRecallPromptFa:
      "کارکرد nominalisation، اجزای گروه اسمی پیچیده و قاعدهٔ تطابق فعل با اسم هسته را توضیح دهید.",
  },
  {
    id: "b2-22",
    level: "B2",
    lessonNumber: 22,
    globalNumber: 81,
    titleFa: "انسجام دستوری متن",
    titleEn: "Grammatical Cohesion: Ellipsis, Substitution & Parallelism",
    subtopics: [
      "ellipsis",
      "substitution با one، ones، so و do",
      "ساختارهای موازی (parallelism)",
      "correlative conjunctions",
      "ارجاع و پیوستگی بین بندها",
      "نقطه‌گذاری در جمله‌های پیچیده",
    ],
    recommendedMinutes: 75,
    formulaEn: "Substitution: one/ones (noun), do/does/did (verb), so/not (clause) | Parallelism: both A and B / not only A but also B (same grammatical form!)",
    usageAndLimitsFa:
      "برای پرهیز از تکرار ملال‌آور در متن، از حذف دستوری (ellipsis) و جایگزینی (substitution: I hope so / She works harder than I do / the green ones) استفاده می‌کنیم. در ساختارهای موازی (parallelism)، تمام موارد فهرست یا دو سوی حروف ربط جفتی باید هم‌شکل دستوری باشند.",
    contrastAndExceptionsFa:
      "با حروف ربط جفتی (both...and، either...or، neither...nor، not only...but also) اگر بعد از جزء اول صفت آمد، بعد از جزء دوم هم باید صفت بیاید! همچنین پس از think/hope/expect/suppose برای جایگزینی بند مثبت از so (I think so) و برای منفی از not (I hope not / I don't think so) استفاده می‌کنیم.",
    examples: {
      affirmative: "The study aims to measure impact, identify bottlenecks, and propose scalable solutions.",
      negative: "Will the flight be delayed? — I certainly hope not, though my colleague thinks so.",
      question: "Did she finish on time? — Yes, she wanted to, and she did.",
      noteFa: "در either...or و neither...nor فعل با نزدیک‌ترین فاعل تطابق می‌گیرد: Neither the manager nor the employees were notified.",
    },
    commonMistake: {
      wrong: "She likes hiking, swimming, and to read novels. / I hope no.",
      correct: "She likes hiking, swimming, and reading novels. / I hope not.",
      reasonFa: "در فهرست موازی همه باید -ing باشند و منفی جایگزینی بند I hope not است نه I hope no.",
    },
    preTest: {
      promptEn: "The new policy is not only cost-effective ___.",
      options: [
        "but also it saves time",
        "but also time-saving",
        "and also saving time",
        "but it also saves time effectively",
      ],
      correctIndex: 1,
      explanationFa: "پس از not only صفت (cost-effective) آمده؛ برای موازی‌سازی دقیق، پس از but also نیز صفت (time-saving) می‌آید.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "خطای موازی‌سازی (parallelism) را اصلاح کنید.",
        promptEn: "Good editors check for clarity, accuracy, and whether the tone is consistent.",
        answerEn: "Good editors check for clarity, accuracy, and consistency of tone.",
        hintFa: "هر سه مورد را به گروه اسمی هم‌شکل تبدیل کنید.",
      },
      {
        kind: "fill",
        instructionFa: "با جایگزینی (so / not / do / ones) کامل کنید.",
        promptEn: "I prefer the darker ___ to the light ones, and my sister ___ too.",
        answerEn: "ones / does",
        hintFa: "جایگزینی اسم جمع (ones) و جایگزینی فعل حال ساده (does).",
      },
    ],
    errorCorrections: [
      {
        wrong: "He neither called his office nor did he email his clients.",
        correct: "He neither called his office nor emailed his clients.",
        reasonFa: "دو سوی neither ... nor باید هم‌ساختار باشند (called ... emailed).",
      },
      {
        wrong: "Is it going to rain? — I'm afraid no.",
        correct: "Is it going to rain? — I'm afraid not. (یا اگر باران نامطلوب است: I'm afraid so.)",
        reasonFa: "برای جایگزینی بند منفی از not و برای مثبت از so استفاده می‌شود نه no.",
      },
    ],
    productionPromptFa:
      "پاراگراف جمع‌بندی سطح B2 (۱۵۰ کلمه): تحلیلی کوتاه دربارهٔ مهارت یادگیری بنویسید که شامل یک ساختار موازی سه‌تایی، یک حرف ربط جفتی (not only...but also / neither...nor) و دو مورد substitution/ellipsis باشد.",
    finalRecallPromptFa:
      "قانون parallelism در حروف ربط جفتی و تفاوت کاربرد so، not، do و one(s) در جایگزینی را توضیح دهید.",
  },
];
