import type { GrammarLesson } from "./types";

export const C1_LESSONS: GrammarLesson[] = [
  {
    id: "c1-01",
    level: "C1",
    lessonNumber: 1,
    globalNumber: 82,
    titleFa: "تسلط پیشرفته بر زمان و نمود",
    titleEn: "Advanced Mastery of Tense & Aspect",
    subtopics: [
      "انتخاب دقیق زمان در روایت و استدلال",
      "تفاوت perfect و continuous در بافت‌های پیچیده",
      "آینده از دیدگاه گذشته",
      "historical present",
      "توالی زمانی در متن‌های طولانی",
      "تفاوت ظریف نتیجه، استمرار و تجربه",
    ],
    recommendedMinutes: 90,
    multiSessionRecommended: true,
    formulaEn: "Historical Present (vivid narrative) | Future-in-the-Past (was to / would / was about to) | Aspectual Shift",
    usageAndLimitsFa:
      "در سطح C1 انتخاب زمان و نمود صرفاً مکانیکی نیست؛ گوینده برای انتقال زاویهٔ دید، فوریت روایت (historical present در خلاصهٔ کتاب/فیلم یا روایت زنده)، یا تقدیر و رویدادهای بعدی در تاریخ (was to become) زمان را آگاهانه انتخاب می‌کند.",
    contrastAndExceptionsFa:
      "ساختار was/were to + V1 برای بیان رویدادهایی که از دیدگاه گذشته قرار بود در آینده رخ دهند (و اغلب سرنوشت‌ساز بودند) در نوشتار رسمی و تاریخی بسیار رایج است: That brief meeting was to change the course of modern physics.",
    examples: {
      affirmative: "In 1928, Fleming notices a mold destroying bacteria — a discovery that was to transform medicine.",
      negative: "We were about to sign the lease when we learned the building had been sold.",
      question: "How does shifting from Past Simple to Present Perfect alter the writer's stance toward a cited study?",
      noteFa: "در مقالات علمی: Smith (2020) argued (تأکید بر مطالعهٔ تاریخی خاص) vs. Recent research has shown (تأکید بر اعتبار کنونی یافته).",
    },
    commonMistake: {
      wrong: "In Chapter 3, the protagonist walked into the vault and finds a coded letter.",
      correct: "In Chapter 3, the protagonist walks into the vault and finds a coded letter.",
      reasonFa: "در کاربرد literary/historical present باید ثبات زمان حال در سراسر خلاصه حفظ شود.",
    },
    preTest: {
      promptEn: "Little did they know that this modest prototype ___ the entire industry within five years.",
      options: ["will reshape", "was to reshape", "has reshaped", "is reshaping"],
      correctIndex: 1,
      explanationFa: "برای بیان آیندهٔ سرنوشت‌ساز از دیدگاه گذشته، ساختار رسمی was to + V1 دقیق‌ترین انتخاب است.",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "کدام زمان در استناد آکادمیک بر مرتبط بودن یافته با بحث امروز تأکید دارد؟",
        promptEn: "Numerous longitudinal studies ___ a clear link between sleep deprivation and cognitive decline.",
        options: ["demonstrated", "have demonstrated", "were demonstrating", "had demonstrated"],
        answerEn: "have demonstrated",
        hintFa: "نتیجهٔ انباشتهٔ پژوهش‌ها که هنوز امروز معتبر است.",
      },
      {
        kind: "fill",
        instructionFa: "با ساختار Future in the Past (was about to / was to) کامل کنید.",
        promptEn: "She ___ (announce) her retirement, but a crisis occurred that ___ (delay) her departure by two years.",
        answerEn: "was about to announce / was to delay",
        hintFa: "عمل در شرف وقوع + پیامد آینده از دیدگاه گذشته.",
      },
    ],
    errorCorrections: [
      {
        wrong: "We were to have been meeting at noon, so we arrived early and had a great talk.",
        correct: "We were to meet at noon, so we arrived early and had a great talk.",
        reasonFa: "ساختار were to have + V3 برای برنامه‌ای است که لغو شد و هرگز انجام نشد!",
      },
      {
        wrong: "Throughout the novel, the author used symbolism while the narrator reflects on memory.",
        correct: "Throughout the novel, the author uses symbolism while the narrator reflects on memory.",
        reasonFa: "در تحلیل ادبی، ثبات در literary present ضروری است.",
      },
    ],
    productionPromptFa:
      "پاراگرافی ۱۰۰ کلمه‌ای دربارهٔ یک کشف علمی یا نقطهٔ عطف تاریخی بنویسید که شامل was to + V1، was about to و تضاد آگاهانهٔ Past Simple و Present Perfect باشد.",
    finalRecallPromptFa:
      "تفاوت was to + V1 با was to have + V3 و کارکرد historical present در تحلیل ادبی و مقالات علمی را توضیح دهید.",
  },
  {
    id: "c1-02",
    level: "C1",
    lessonNumber: 2,
    globalNumber: 83,
    titleFa: "وجهیت و بیان میزان قطعیت",
    titleEn: "Epistemic & Deontic Modality, Hedging & Certainty Gradation",
    subtopics: [
      "epistemic و deontic modality",
      "درجه‌بندی احتمال و اطمینان",
      "modal perfect constructions",
      "hedging با may، might، could و would",
      "بیان الزام با درجات مختلف شدت",
      "انتخاب ساختار مناسب برای احتیاط در ادعا",
    ],
    recommendedMinutes: 90,
    formulaEn: "Epistemic (knowledge/belief): must/may/could/can't + V1/have V3 | Deontic (obligation/permission): must/should/ought to/be required to",
    usageAndLimitsFa:
      "وجهیت معرفتی (epistemic) میزان اطمینان گوینده نسبت به درستی یک گزاره را می‌سنجد (This may well indicate...)؛ وجهیت تکلیفی (deontic) الزام، اجازه و وظیفه را بیان می‌کند. در نوشتار آکادمیک، hedging (احتیاط در ادعا) از تعمیم‌های غیرعلمی و اغراق‌آمیز جلوگیری می‌کند.",
    contrastAndExceptionsFa:
      "عبارت‌های درجه‌بندی دقیق C1: may well / might well (احتمال کاملاً جدی)؛ can't possibly (ناممکن مطلق)؛ would appear to / would seem to (احتیاط حرفه‌ای در نتیجه‌گیری). توجه کنید: He must be tired (epistemic) در برابر You must submit this (deontic).",
    examples: {
      affirmative: "These findings may well suggest a shift in consumer behavior, though further trials would be needed.",
      negative: "The discrepancy cannot solely be attributed to measurement error.",
      question: "Might this approach prove more sustainable in the long term?",
      noteFa: "استفاده از might/could به‌جای will در فرضیه‌های علمی نشان‌دهندهٔ بلوغ تحلیلی در سطح C1 است.",
    },
    commonMistake: {
      wrong: "This study proves beyond doubt that screen time destroys memory. (ادعای بی‌احتیاط) / It may well to succeed.",
      correct: "This study suggests that excessive screen time may impair working memory. / It may well succeed.",
      reasonFa: "در زبان آکادمیک از hedging استفاده می‌شود و پس از may well مصدر بدون to می‌آید.",
    },
    preTest: {
      promptEn: "Which sentence demonstrates effective academic hedging?",
      options: [
        "Remote work always increases productivity for every company.",
        "The data would appear to indicate a moderate rise in remote productivity.",
        "Remote work must definitely be the best model forever.",
        "The data proves 100% that offices are useless.",
      ],
      correctIndex: 1,
      explanationFa: "ساختار would appear to indicate ادعا را علمی، سنجیده و دقیق (hedged) بیان می‌کند.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جملهٔ مطلق زیر را با hedging (may well / could / would seem to) علمی‌تر کنید.",
        promptEn: "Higher fuel taxes force drivers to switch to public transit.",
        answerEn: "Higher fuel taxes may well encourage many drivers to switch to public transit.",
        hintFa: "فعل مطلق force را با may well + encourage ملایم و دقیق کنید.",
      },
      {
        kind: "choice",
        instructionFa: "نقش وجهیت در جملهٔ زیر چیست؟",
        promptEn: "'Applicants are required to submit two references.'",
        options: ["Epistemic possibility", "Deontic obligation", "Epistemic deduction", "Hypothetical hedging"],
        answerEn: "Deontic obligation",
        hintFa: "بیان قانون و الزام اداری → deontic.",
      },
    ],
    errorCorrections: [
      {
        wrong: "The policy might well to reduce congestion in the city center.",
        correct: "The policy might well reduce congestion in the city center.",
        reasonFa: "پس از might well شکل سادهٔ فعل بدون to می‌آید.",
      },
      {
        wrong: "She mustn't have meant to offend anyone.",
        correct: "She can't/couldn't have meant to offend anyone.",
        reasonFa: "استنباط معرفتی منفی در گذشته با can't/couldn't have ساخته می‌شود.",
      },
    ],
    productionPromptFa:
      "۵ جملهٔ تحلیلی دربارهٔ هوش مصنوعی یا آموزش عالی بنویسید که در آن‌ها درجات مختلف قطعیت (cannot solely, may well, would appear to, must have been, is required to) را به کار ببرید.",
    finalRecallPromptFa:
      "تفاوت epistemic و deontic modality و ۳ ابزار کلیدی hedging در نوشتار C1 را توضیح دهید.",
  },
  {
    id: "c1-03",
    level: "C1",
    lessonNumber: 3,
    globalNumber: 84,
    titleFa: "شرطی‌های پیشرفته و وارونه",
    titleEn: "Inverted, Omitted-If & Implied Conditionals",
    subtopics: [
      "شرطی با حذف if",
      "Had I known ...",
      "Were I to ...",
      "Should you need ...",
      "شرط‌های ضمنی",
      "شرطی‌های ترکیبی پیچیده",
      "شرط‌های فرضی با ساختارهای رسمی",
    ],
    recommendedMinutes: 90,
    multiSessionRecommended: true,
    formulaEn: "1st: Should + S + V1,... | 2nd: Were + S + (to V1),... | 3rd: Had + S + V3,... | Implied: But for / Without / Otherwise",
    usageAndLimitsFa:
      "در نوشتار رسمی، تجاری و آکادمیک می‌توان if را حذف کرد و فعل کمکی (Should, Were, Had) را به ابتدای بند شرط آورد. همچنین شرط‌های ضمنی با But for، Without، Provided that و Otherwise بدون آوردن if ساخته می‌شوند.",
    contrastAndExceptionsFa:
      "دو قانون حیاتی در شرطی وارونه: ۱) شکل منفی هرگز مخفف نمی‌شود! (Had I not known... — نه Hadn't I known...)؛ ۲) در شرطی دوم وارونه با فعل اصلی حتماً باید Were + S + to + V1 آورد (Were they to accept... — نه Did they accept...).",
    examples: {
      affirmative: "Should you require further documentation, please contact our office. Had we invested earlier, we would lead the market now.",
      negative: "Were the committee not to approve the grant, the lab would close.",
      question: "But for her timely intervention, the negotiations would have collapsed.",
      noteFa: "عبارت But for + noun phrase معادل دقیق If it weren't for / If it hadn't been for است.",
    },
    commonMistake: {
      wrong: "Hadn't he helped us, we would have failed. / Were I knew the truth, I would tell you.",
      correct: "Had he not helped us, we would have failed. / Were I to know the truth (or Had I known), I would tell you.",
      reasonFa: "در شرطی وارونه منفی مخفف نمی‌شود و پس از Were + S در افعال غیر از be ساختار to + V1 لازم است.",
    },
    preTest: {
      promptEn: "___ the merger to go ahead, several regional offices would close.",
      options: ["Should", "Had", "Were", "Would"],
      correctIndex: 2,
      explanationFa: "وجود to go ahead و نتیجهٔ would close نشان‌دهندهٔ شرطی دوم وارونه با Were است.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جمله را بدون if و با وارونگی رسمی بازنویسی کنید.",
        promptEn: "If you should encounter any technical issues, email support.",
        answerEn: "Should you encounter any technical issues, email support.",
        hintFa: "If حذف می‌شود و Should به ابتدا می‌آید.",
      },
      {
        kind: "transform",
        instructionFa: "جمله را با But for بازنویسی کنید.",
        promptEn: "If it hadn't been for the backup generator, the hospital would have lost power.",
        answerEn: "But for the backup generator, the hospital would have lost power.",
        hintFa: "But for + گروه اسمی.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Hadn't they double-checked the figures, the error would have gone unnoticed.",
        correct: "Had they not double-checked the figures, the error would have gone unnoticed.",
        reasonFa: "در شرطی وارونه، not بعد از فاعل می‌آید و با Had مخفف نمی‌شود.",
      },
      {
        wrong: "Should you will need assistance, let us know.",
        correct: "Should you need assistance, let us know.",
        reasonFa: "پس از Should شکل سادهٔ فعل (need) می‌آید نه will.",
      },
    ],
    productionPromptFa:
      "۵ جملهٔ رسمی بنویسید شامل Should you...، Were [S] to...، Had [S] (not) V3...، یک شرطی ضمنی با But for و یک شرطی ضمنی با Otherwise.",
    finalRecallPromptFa:
      "الگوی هر سه شرطی وارونه، قاعدهٔ منفی‌سازی آن‌ها و ساختار But for را بدون جزوه توضیح دهید.",
  },
  {
    id: "c1-04",
    level: "C1",
    lessonNumber: 4,
    globalNumber: 85,
    titleFa: "وجه التزامی (Subjunctive)",
    titleEn: "The Subjunctive Mood (Mandative & Formulaic)",
    subtopics: [
      "mandative subjunctive",
      "suggest that someone do something",
      "insist، recommend، demand و require",
      "were در فرض‌های غیرواقعی",
      "ساختارهای ثابت و رسمی subjunctive",
      "تفاوت کاربرد در انگلیسی بریتانیایی و آمریکایی",
    ],
    recommendedMinutes: 75,
    formulaEn: "suggest/insist/recommend/demand/vital/essential + that + Subject + (not) + Base Verb (be/go/submit)",
    usageAndLimitsFa:
      "وجه التزامی الزامی (mandative subjunctive) پس از افعال، اسامی و صفات دال بر پیشنهاد، درخواست، ضرورت یا فوریت (demand, recommend, insist, propose, vital, essential, imperative) می‌آید و فعل بدون توجه به زمان یا سوم‌شخص بودن، در شکل پایه (bare infinitive) باقی می‌ماند!",
    contrastAndExceptionsFa:
      "به شکل منفی و مجهول دقت کنید: She insisted that he NOT BE excluded (بدون don't/doesn't!). این ساختار در انگلیسی آمریکایی رسمی بسیار رایج است؛ در انگلیسی بریتانیایی اغلب should + V1 هم به کار می‌رود (recommended that he should apply). ساختارهای ثابت: Be that as it may، Suffice it to say، Far be it from me، Come what may.",
    examples: {
      affirmative: "The board demanded that the director submit a revised budget and that the audit be independent.",
      negative: "It is essential that confidential data not be shared with third parties.",
      question: "Did the guidelines require that every applicant attend an orientation session?",
      noteFa: "حتی وقتی فعل اول گذشته باشد (demanded) و فاعل سوم‌شخص باشد (she)، فعل التزامی تغییر نمی‌کند: He insisted that she remain.",
    },
    commonMistake: {
      wrong: "The doctor recommended that he takes the medicine and doesn't drive.",
      correct: "The doctor recommended that he take the medicine and not drive.",
      reasonFa: "در وجه التزامی s سوم‌شخص حذف می‌شود و منفی فقط با not + base verb (بدون doesn't) ساخته می‌شود.",
    },
    preTest: {
      promptEn: "It is imperative that every member ___ informed before the vote.",
      options: ["is", "be", "was", "to be"],
      correctIndex: 1,
      explanationFa: "پس از It is imperative that در وجه التزامی شکل پایهٔ فعل (be) می‌آید.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "جمله را در وجه التزامی رسمی کامل کنید.",
        promptEn: "The committee proposed that the deadline ___ (extend) and that late entries ___ (not/accept).",
        answerEn: "be extended / not be accepted",
        hintFa: "مجهول التزامی: (not) be + V3.",
      },
      {
        kind: "choice",
        instructionFa: "کدام اصطلاح ثابت التزامی به معنای «با این همه / هرچند چنین باشد» است؟",
        promptEn: "___, we still have to finalize the schedule by Friday.",
        options: ["Be that as it may", "As it will be", "Were that to be", "Let it may be"],
        answerEn: "Be that as it may",
        hintFa: "عبارت ثابت و رسمی Be that as it may.",
      },
    ],
    errorCorrections: [
      {
        wrong: "She insisted that her assistant doesn't cancel the appointment.",
        correct: "She insisted that her assistant not cancel the appointment.",
        reasonFa: "منفی وجه التزامی با not + V1 (بدون doesn't) ساخته می‌شود.",
      },
      {
        wrong: "The contract requires that the tenant pays a deposit in advance.",
        correct: "The contract requires that the tenant pay a deposit in advance.",
        reasonFa: "در وجه التزامی پس از require that فعل بدون s می‌آید (pay).",
      },
    ],
    productionPromptFa:
      "۵ جملهٔ رسمی اداری یا آکادمیک بنویسید با recommend/insist/vital/imperative + that (شامل یک حالت منفی و یک مجهول التزامی) و یک عبارت ثابت مانند Be that as it may.",
    finalRecallPromptFa:
      "قاعدهٔ ساخت وجه التزامی مثبت، منفی و مجهول و تفاوت رایج آن در انگلیسی بریتانیایی و آمریکایی را توضیح دهید.",
  },
  {
    id: "c1-05",
    level: "C1",
    lessonNumber: 5,
    globalNumber: 86,
    titleFa: "وارونگی پیشرفته",
    titleEn: "Advanced Inversion & Stylistic Constraints",
    subtopics: [
      "little، rarely، seldom و never در ابتدای جمله",
      "under no circumstances",
      "not until و only after",
      "no sooner ... than",
      "not only ... but also",
      "وارونگی در بندهای شرطی",
      "محدودیت‌های دستوری و سبکی وارونگی",
    ],
    recommendedMinutes: 90,
    multiSessionRecommended: true,
    formulaEn: "Little did S know... | Under no circumstances should S... | Seldom/Rarely have S... | So + adj + be + S + that...",
    usageAndLimitsFa:
      "در سطح C1، علاوه بر وارونگی‌های پایه، از ساختارهای بلاغی و رسمی مانند Little did I realize...، Under no circumstances / On no account / At no time، و نیز وارونگی پس از So + adjective (So compelling was the evidence that...) و Such + be (Such was the outcry that...) استفاده می‌شود.",
    contrastAndExceptionsFa:
      "محدودیت سبکی مهم: وارونگی ابزار تأکید دراماتیک یا رسمی است؛ استفادهٔ پیاپی از آن در هر جمله متن را مصنوعی و تصنعی می‌کند! همچنین با Little فقط افعال ذهنی مانند know، realize، suspect، imagine طبیعی هستند.",
    examples: {
      affirmative: "Little did the founders anticipate how rapidly the platform would expand.",
      negative: "Under no circumstances should personal credentials be shared over email.",
      question: "So persuasive was her argument that even skeptical members voted in favor.",
      noteFa: "با Only when / Only by / Only if نیز مانند Only after، وارونگی فقط در بند اصلی (بند دوم) رخ می‌دهد.",
    },
    commonMistake: {
      wrong: "Under no circumstances you must open this file. / Only by working together we can succeed.",
      correct: "Under no circumstances must you open this file. / Only by working together can we succeed.",
      reasonFa: "پس از عبارت منفی یا محدودکنندهٔ Only در آغاز جمله، فعل کمکی پیش از فاعل می‌آید.",
    },
    preTest: {
      promptEn: "___ was the storm that dozens of ancient trees were uprooted.",
      options: ["So fierce", "Such fierce", "How fierce", "Too fierce"],
      correctIndex: 0,
      explanationFa: "ساختار So + adjective + be + subject + that (So fierce was the storm that...).",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جمله را با Little did ... بازنویسی کنید.",
        promptEn: "They had no idea that the experiment was being recorded.",
        answerEn: "Little did they know that the experiment was being recorded.",
        hintFa: "Little + did + they + know...",
      },
      {
        kind: "transform",
        instructionFa: "جمله را با Such was ... در ابتدا بازنویسی کنید.",
        promptEn: "The demand for tickets was so overwhelming that the site crashed.",
        answerEn: "Such was the demand for tickets that the site crashed.",
        hintFa: "Such + was + noun phrase + that...",
      },
    ],
    errorCorrections: [
      {
        wrong: "On no account you should disclose the source.",
        correct: "On no account should you disclose the source.",
        reasonFa: "عبارت منفی On no account در آغاز جمله وارونگی ایجاد می‌کند.",
      },
      {
        wrong: "Rarely we have witnessed such consensus across parties.",
        correct: "Rarely have we witnessed such consensus across parties.",
        reasonFa: "پس از Rarely در ابتدای جمله فعل کمکی have قبل از we می‌آید.",
      },
    ],
    productionPromptFa:
      "۵ جملهٔ رسمی یا مطبوعاتی بنویسید با Little did...، Under no circumstances...، Seldom have...، Only by... و So [adj] was ... that...",
    finalRecallPromptFa:
      "ساختارهای Little did، Under no circumstances و So/Such inversion و محدودیت سبکی استفادهٔ بیش‌ازحد از وارونگی را توضیح دهید.",
  },
  {
    id: "c1-06",
    level: "C1",
    lessonNumber: 6,
    globalNumber: 87,
    titleFa: "ساختارهای پیچیدهٔ تأکیدی",
    titleEn: "Complex Clefts, Extraposition, Fronting & Information Structure",
    subtopics: [
      "it-cleft و wh-cleft",
      "pseudo-cleft",
      "extraposition با it و there",
      "fronting و topicalisation",
      "تغییر ترتیب اطلاعات معلوم و جدید",
      "تأکید بر فاعل، مفعول، زمان و مکان",
    ],
    recommendedMinutes: 75,
    formulaEn: "All (that) S + V + is... | The reason why... is that... | Extraposition: It + V + Adj + that/to-V1 | Fronting: [Element], S + V",
    usageAndLimitsFa:
      "در انگلیسی پیشرفته، اطلاعاتِ از پیش معلوم (Given/Theme) در ابتدای جمله و اطلاعات جدید و سنگین (New/Rheme) در انتهای جمله قرار می‌گیرند (اصل End-Weight). ساختارهای Cleft، Extraposition و Fronting دقیقاً برای مدیریت همین جریان اطلاعات به کار می‌روند.",
    contrastAndExceptionsFa:
      "در Extraposition با It فاعل سنگین به پایان جمله منتقل می‌شود (It is striking that nobody questioned the premise — بسیار طبیعی‌تر از That nobody questioned the premise is striking). در reverse pseudo-cleft بخش مورد تأکید اول می‌آید: Consistency is what sets top learners apart.",
    examples: {
      affirmative: "All that remains to be settled is how the funding will be allocated.",
      negative: "It is worth noting that there appears to be no consensus on the timeline.",
      question: "Was it the methodology or the sample size that raised concerns?",
      noteFa: "جمله‌وارهٔ موضوعی (Fronting): That particular claim, however, I find difficult to accept.",
    },
    commonMistake: {
      wrong: "The reason why she left is because she found a better role.",
      correct: "The reason why she left is that she found a better role.",
      reasonFa: "پس از The reason (why) ... is از that استفاده می‌کنیم نه because (پرهیز از حشو در سبک رسمی).",
    },
    preTest: {
      promptEn: "___ the lack of transparency that ultimately eroded public confidence.",
      options: ["What was", "It was", "There was", "All was"],
      correctIndex: 1,
      explanationFa: "تأکید بر فاعل با It-cleft: It was + [focus] + that...",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جمله را با Extraposition (شروع با It...) طبیعی‌تر و سبک‌تر کنید.",
        promptEn: "Whether the reforms will lower inflation remains uncertain.",
        answerEn: "It remains uncertain whether the reforms will lower inflation.",
        hintFa: "It + remains uncertain + whether...",
      },
      {
        kind: "transform",
        instructionFa: "جمله را با All (that) ... is ... بازنویسی کنید.",
        promptEn: "We only need three more volunteers to launch.",
        answerEn: "All (that) we need to launch is three more volunteers.",
        hintFa: "Pseudo-cleft با All.",
      },
    ],
    errorCorrections: [
      {
        wrong: "The reason we delayed the launch is because the server crashed.",
        correct: "The reason we delayed the launch is that the server crashed.",
        reasonFa: "در انگلیسی استاندارد رسمی: The reason ... is that ...",
      },
      {
        wrong: "What I did was I emailed the entire committee.",
        correct: "What I did was (to) email the entire committee.",
        reasonFa: "در wh-cleft پس از was مصدر (با یا بدون to) بسیار دقیق‌تر و رسمی‌تر است.",
      },
    ],
    productionPromptFa:
      "۵ جملهٔ استدلالی بنویسید شامل It-cleft، All-cleft، The reason why...is that...، یک Extraposition با It و یک Fronting برای تأکید.",
    finalRecallPromptFa:
      "اصل Given-New / End-Weight و تفاوت کاربرد Extraposition، Cleft و Fronting را توضیح دهید.",
  },
  {
    id: "c1-07",
    level: "C1",
    lessonNumber: 7,
    globalNumber: 88,
    titleFa: "مجهول و گزارش‌دهی غیرشخصی",
    titleEn: "Impersonal & Reporting Passives in Formal Discourse",
    subtopics: [
      "reporting passive",
      "impersonal passive",
      "It is believed/claimed/expected that ...",
      "subject + passive reporting verb + infinitive",
      "passive perfect infinitives",
      "passive gerunds",
      "تفاوت ساختار مجهول و انتخاب سبک رسمی",
    ],
    recommendedMinutes: 90,
    multiSessionRecommended: true,
    formulaEn: "It is alleged/estimated/widely held that... | S + is alleged to V1 / to be V-ing / to have V3 / to have been V3",
    usageAndLimitsFa:
      "در روزنامه‌نگاری، حقوق و مقالات علمی، مجهول‌های گزارشی غیرشخصی به نویسنده امکان می‌دهند ادعاها، برآوردها و اجماع علمی را بدون نسبت دادن به یک شخص واحد یا بدون پذیرش قطعی صحت ادعا (allegedly / is alleged to) منتقل کند.",
    contrastAndExceptionsFa:
      "چهار نوع مصدر پس از passive reporting verb را دقیق تفکیک کنید: ۱) حال ساده/عادت: to cause؛ ۲) در حال وقوع: to be causing؛ ۳) گذشتهٔ معلوم: to have caused؛ ۴) گذشتهٔ مجهول: to have been caused.",
    examples: {
      affirmative: "The glacier is estimated to have lost nearly 40% of its mass since 1980.",
      negative: "There are thought to be fewer than 200 individuals remaining in the wild.",
      question: "Is the treaty expected to be ratified before the summit concludes?",
      noteFa: "ساختار There is/are believed to be ... یکی از نشانه‌های بارز نگارش سطح C1 است.",
    },
    commonMistake: {
      wrong: "The painting is believed to steal in 1990. / There is expected to be major changes.",
      correct: "The painting is believed to have been stolen in 1990. / There are expected to be major changes.",
      reasonFa: "سرقت در گذشته و مجهول است (to have been stolen) و فعل با major changes جمع تطابق دارد (are).",
    },
    preTest: {
      promptEn: "Three ancient settlements are thought ___ beneath the modern harbor.",
      options: ["to bury", "to be burying", "to have been buried", "being buried"],
      correctIndex: 2,
      explanationFa: "مدفون شدن در گذشته و مجهول بوده است → passive perfect infinitive.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جمله را با فاعل There ... بازنویسی کنید.",
        promptEn: "Experts believe that there are several flaws in the original dataset.",
        answerEn: "There are believed to be several flaws in the original dataset.",
        hintFa: "There are believed to be...",
      },
      {
        kind: "transform",
        instructionFa: "جمله را با فاعل شخصی (The firm) به گزارش مجهول تبدیل کنید.",
        promptEn: "It is alleged that the firm concealed its losses for three years.",
        answerEn: "The firm is alleged to have concealed its losses for three years.",
        hintFa: "concealed گذشته است ← to have concealed.",
      },
    ],
    errorCorrections: [
      {
        wrong: "He is widely rumored that he will step down next month.",
        correct: "He is widely rumored to be stepping down next month. (or It is widely rumored that he will...)",
        reasonFa: "با فاعل شخصی ساختار to-infinitive می‌آید نه that-clause.",
      },
      {
        wrong: "The bridge is thought to collapse during the 1940 earthquake.",
        correct: "The bridge is thought to have collapsed during the 1940 earthquake.",
        reasonFa: "رویداد سال ۱۹۴۰ گذشته است، پس perfect infinitive (to have collapsed) لازم است.",
      },
    ],
    productionPromptFa:
      "۵ جملهٔ خبری یا پژوهشی بسازید با It is widely held that...، S is alleged to have...، S is expected to be V-ing...، passive perfect infinitive و There are thought to be...",
    finalRecallPromptFa:
      "چهار شکل مصدر پس از افعال گزارشی مجهول و ساختار There is/are thought to be را بدون جزوه بیان کنید.",
  },
  {
    id: "c1-08",
    level: "C1",
    lessonNumber: 8,
    globalNumber: 89,
    titleFa: "بندهای غیرصرفی پیشرفته",
    titleEn: "Advanced Non-Finite, Absolute & Verbless Clauses",
    subtopics: [
      "participle clauses",
      "perfect participle clauses",
      "absolute clauses",
      "verbless clauses",
      "dangling participles و اصلاح آن‌ها",
      "non-finite clauses برای فشرده‌سازی جمله",
    ],
    recommendedMinutes: 90,
    multiSessionRecommended: true,
    formulaEn: "Absolute: [Independent Subject] + V-ing/V3/Adj, Main Clause | Verbless: Although/Once/When + Adj/PP, Main Clause | With + N + V-ing/V3",
    usageAndLimitsFa:
      "بند مطلق (Absolute clause) زمانی به کار می‌رود که بند کوتاه‌شده فاعل مستقل خودش را دارد (Weather permitting, we'll sail at dawn / The contract signed, both sides shook hands). بند بی‌فعل (Verbless clause) فعل be و فاعل تکراری را حذف می‌کند (Though brief, her remarks were decisive).",
    contrastAndExceptionsFa:
      "برخلاف participle clause معمولی که فاعل متفاوت آن خطای dangling می‌سازد، آوردن فاعلِ اختصاصی پیش از participle آن را به absolute clause کاملاً درست و ادبی تبدیل می‌کند! همچنین ساختار With + noun + participle (With prices rising steadily, ...) در روزنامه‌نگاری بسیار پرکاربرد است.",
    examples: {
      affirmative: "All things considered, the transition went smoothly, with most teams adapting within a week.",
      negative: "Once damaged, coral reefs take decades to recover.",
      question: "The presentation over, the audience asked several probing questions.",
      noteFa: "عبارت‌های استاندارد غیروابسته مثل Generally speaking، Strictly speaking و Judging from... استثنای پذیرفته‌شدهٔ قانون فاعل مشترک هستند.",
    },
    commonMistake: {
      wrong: "Having analyzed the samples, the conclusion became obvious. / Although tired, the task was completed by him.",
      correct: "Having analyzed the samples, the researchers reached an obvious conclusion. / Although tired, he completed the task.",
      reasonFa: "در هر دو جمله فاعل بند اصلی باید انجام‌دهندهٔ واقعی (the researchers / he) باشد.",
    },
    preTest: {
      promptEn: "___, we will hold the ceremony in the open courtyard.",
      options: ["Weather permits", "Weather permitting", "Permitting weather", "Weather permitted"],
      correctIndex: 1,
      explanationFa: "بند مطلق (absolute clause) استاندارد: Weather permitting (= If the weather permits).",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جمله را با بند مطلق (Absolute clause) فشرده کنید.",
        promptEn: "Because the final vote had been counted, the chairperson announced the winner.",
        answerEn: "The final vote having been counted (or The final vote counted), the chairperson announced the winner.",
        hintFa: "فاعل مستقل (The final vote) + صفت مفعولی.",
      },
      {
        kind: "transform",
        instructionFa: "بند اول را به Verbless clause کوتاه کنید.",
        promptEn: "Although it is expensive to maintain, the historic theater remains a cultural hub.",
        answerEn: "Although expensive to maintain, the historic theater remains a cultural hub.",
        hintFa: "it is حذف می‌شود.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Judging from the footnotes, the essay seems rushed by the student. (دقت: این استثنای مجاز است اما جملهٔ زیر غلط است): Exhausted after the flight, the hotel bed looked inviting.",
        correct: "Exhausted after the flight, I found the hotel bed inviting.",
        reasonFa: "تخت هتل خسته نبوده؛ فاعل اصلی باید I باشد.",
      },
      {
        wrong: "With the deadline approaches fast, we skipped the optional features.",
        correct: "With the deadline approaching fast, we skipped the optional features.",
        reasonFa: "در ساختار With + noun باید از participle (approaching) استفاده کرد نه فعل صرف‌شده.",
      },
    ],
    productionPromptFa:
      "۵ جملهٔ فشردهٔ سطح C1 بنویسید شامل ۲ absolute clause (یکی با With + N + participle)، ۲ verbless clause و ۱ جمله با اصلاح یک dangling participle.",
    finalRecallPromptFa:
      "تفاوت participle clause با absolute clause و نحوهٔ ساخت verbless clause را با مثال توضیح دهید.",
  },
  {
    id: "c1-09",
    level: "C1",
    lessonNumber: 9,
    globalNumber: 90,
    titleFa: "بندهای موصولی پیشرفته و کاهش‌یافته",
    titleEn: "Advanced, Sentential & Participle-Based Relative Clauses",
    subtopics: [
      "reduced relative clauses",
      "sentential relative clauses",
      "preposition + relative pronoun",
      "participle-based relative clauses",
      "تفاوت اطلاعات ضروری و توضیحی",
      "رفع ابهام در مرجع ضمیر موصولی",
    ],
    recommendedMinutes: 75,
    formulaEn: "Noun + to-infinitive (the first/only/last to...) | , in which case / at which point / by which time | Quantifier + of whom/which",
    usageAndLimitsFa:
      "علاوه بر کاهش با V-ing و V3، پس از the first، the last، the only و صفات عالی از مصدر با to برای کاهش بند موصولی استفاده می‌کنیم (She was the first engineer to solve it). ساختارهای پیونددهندهٔ رسمی مانند in which case، at which point و whereby انسجام استدلالی C1 می‌سازند.",
    contrastAndExceptionsFa:
      "مراقب ابهام مرجع در بندهای موصولی باشید: The manager of the division who resigned (آیا مدیر استعفا داد یا بخش؟). با قرار دادن بند موصولی بلافاصله کنار مرجع واقعی یا بازآرایی گروه اسمی ابهام را برطرف کنید.",
    examples: {
      affirmative: "The test may take over an hour, in which case we will reschedule the Q&A.",
      negative: "They introduced a system whereby users can verify credentials offline.",
      question: "Who was the first researcher to propose this model?",
      noteFa: "کلمهٔ whereby (= by which) در تعریف فرآیندها و مقررات رسمی بسیار دقیق و حرفه‌ای است.",
    },
    commonMistake: {
      wrong: "He was the only candidate who passing the final round. / The flight was canceled, in that case we took a train.",
      correct: "He was the only candidate to pass (or who passed) the final round. / The flight was canceled, in which case... (or so we took a train).",
      reasonFa: "پس از the only کاهش با مصدر (to pass) انجام می‌شود و ترکیب رسمی in which case است نه in that case پس از کاما.",
    },
    preTest: {
      promptEn: "We waited until midnight, ___ we decided to cancel the outdoor shoot.",
      options: ["at that point", "at which point", "in which case", "whereby"],
      correctIndex: 1,
      explanationFa: "برای ارجاع به نقطهٔ زمانی پس از کاما از at which point استفاده می‌شود.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "بند موصولی را با مصدر با to کوتاه کنید.",
        promptEn: "Nadia was the last speaker who addressed the assembly.",
        answerEn: "Nadia was the last speaker to address the assembly.",
        hintFa: "the last + noun + to-V1.",
      },
      {
        kind: "fill",
        instructionFa: "با in which case، by which time یا whereby کامل کنید.",
        promptEn: "They created an archive ___ scholars can access digitized letters, unless the server is offline, ___ a mirror site activates.",
        answerEn: "whereby / in which case",
        hintFa: "سیستم/مکانیزم (whereby) و حالت شرطی بعدی (in which case).",
      },
    ],
    errorCorrections: [
      {
        wrong: "The book on the shelf that was written in 1920 belongs to my aunt. (ابهام: قفسه یا کتاب؟)",
        correct: "The 1920 book on the shelf belongs to my aunt. (or The book on the shelf, written in 1920, ...)",
        reasonFa: "نزدیک کردن توصیف به مرجع واقعی ابهام ساختاری را از بین می‌برد.",
      },
      {
        wrong: "She submitted four papers, none of them were rejected.",
        correct: "She submitted four papers, none of which were rejected.",
        reasonFa: "پس از کاما برای پیوند دو بند باید none of which به کار رود نه none of them.",
      },
    ],
    productionPromptFa:
      "۵ جملهٔ رسمی بنویسید شامل the first/only + to-infinitive، یک sentential relative با , at which point یا , in which case، یک جمله با whereby و رفع ابهام یک مرجع.",
    finalRecallPromptFa:
      "کاهش بند موصولی پس از the first/only، کاربرد whereby/in which case و روش رفع ابهام مرجع موصولی را توضیح دهید.",
  },
  {
    id: "c1-10",
    level: "C1",
    lessonNumber: 10,
    globalNumber: 91,
    titleFa: "گروه اسمی پیچیده",
    titleEn: "Academic Complex Noun Phrases, Apposition & Dense Packaging",
    subtopics: [
      "complex noun phrases",
      "multiple pre-modifiers",
      "post-modification",
      "apposition",
      "nominalisation",
      "گروه‌های اسمی آکادمیک",
      "ساختارهای فشرده در زبان علمی و رسمی",
    ],
    recommendedMinutes: 75,
    formulaEn: "[Det + Adv + Adj + Noun-Adj] + HEAD NOUN + [PP / Participle / Infinitive / Appositive / Relative Clause]",
    usageAndLimitsFa:
      "در متون علمی و گزارش‌های تخصصی، بیش از نیمی از محتوای جمله درون گروه‌های اسمی متراکم (Heavy Noun Phrases) بسته‌بندی می‌شود. بدل (Apposition) دو گروه اسمی هم‌مرجع را کنار هم می‌گذارد تا تعریف یا توضیح دقیق بدهد (Dr. Rahimi, the lead epidemiologist, ...).",
    contrastAndExceptionsFa:
      "تفاوت بدل تعریفی (بدون کاما: the physicist Richard Feynman) با بدل توضیحی (با کاما: Richard Feynman, a Nobel Prize winner, ...). مراقب زنجیرهٔ بیش‌ازحد طولانی اسم‌ها قبل از هسته (noun stack) باشید که خوانایی را خراب می‌کند؛ بخشی از آن را به post-modification با of/for منتقل کنید.",
    examples: {
      affirmative: "A rapidly growing body of peer-reviewed evidence, a cornerstone of modern policy, supports early intervention.",
      negative: "The long-delayed urban transit modernization plan failed to address suburban congestion.",
      question: "How does the newly proposed carbon-pricing framework affect energy-intensive industries?",
      noteFa: "فعل جمله همیشه با Head Noun تطابق دارد؛ پیدا کردن هسته در گروه اسمی ۱۲ کلمه‌ای یک مهارت کلیدی در درک مطلب و نگارش C1 است.",
    },
    commonMistake: {
      wrong: "The high-resolution satellite climate data analysis tool design process takes months. (تراکم بیش‌ازحد) / The set of newly calibrated sensors are ready.",
      correct: "The design process for a high-resolution satellite tool to analyze climate data takes months. / The set of newly calibrated sensors is ready.",
      reasonFa: "انباشتن ۸ اسم پشت سر هم خوانایی را می‌شکند و هستهٔ The set مفرد است (is).",
    },
    preTest: {
      promptEn: "Identify the head noun that governs verb agreement: 'The gradual erosion of coastal cliffs caused by rising sea levels ___ local roads.'",
      options: ["threaten", "threatens", "are threatening", "have threatened"],
      correctIndex: 1,
      explanationFa: "اسم هسته The gradual erosion (مفرد) است نه cliffs و نه levels؛ پس threatens درست است.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "دو جمله را با Apposition (بدل توضیحی) در یک جملهٔ روان ادغام کنید.",
        promptEn: "Professor Minaie published a landmark study. She is the director of the robotics lab.",
        answerEn: "Professor Minaie, the director of the robotics lab, published a landmark study.",
        hintFa: "بدل توضیحی بین دو کاما قرار می‌گیرد.",
      },
      {
        kind: "transform",
        instructionFa: "جمله را با فشرده‌سازی گروه اسمی آکادمیک‌تر کنید.",
        promptEn: "Prices for housing have risen sharply, and this has worried young families.",
        answerEn: "The sharp rise in housing prices has worried young families.",
        hintFa: "تبدیل بند به گروه اسمی با pre-/post-modification.",
      },
    ],
    errorCorrections: [
      {
        wrong: "The discovery of several previously unknown manuscripts in the vault have excited historians.",
        correct: "The discovery of several previously unknown manuscripts in the vault has excited historians.",
        reasonFa: "هستهٔ فاعل The discovery مفرد است (has).",
      },
      {
        wrong: "My colleague, who is an experienced architect designed the facade.",
        correct: "My colleague, an experienced architect, designed the facade.",
        reasonFa: "بدل توضیحی نیاز به هر دو کامای آغاز و پایان دارد.",
      },
    ],
    productionPromptFa:
      "۳ جملهٔ آکادمیک بنویسید که هر یک دارای یک گروه اسمی پیچیده (شامل pre-modifier + هسته + post-modifier) باشد و در یکی از آن‌ها از Apposition استفاده کنید.",
    finalRecallPromptFa:
      "اجزای یک گروه اسمی پیچیده، تفاوت بدل با کاما و بدون کاما، و خطر noun stacking را توضیح دهید.",
  },
  {
    id: "c1-11",
    level: "C1",
    lessonNumber: 11,
    globalNumber: 92,
    titleFa: "تکمیل فعل و الگوهای فعلی پیشرفته",
    titleEn: "Advanced Verb Complementation & Catenative Verbs",
    subtopics: [
      "verb complementation",
      "catenative verbs",
      "تفاوت infinitive و gerund پس از افعال خاص",
      "perfect infinitive و perfect gerund",
      "فعل + مفعول + مکمل",
      "کنترل فاعل در بندهای غیرصرفی",
    ],
    recommendedMinutes: 75,
    formulaEn: "Catenative chain: tend to appear to be... | Perception verb + O + V1 (complete) vs. V-ing (in progress) | Possessive/Object + V-ing",
    usageAndLimitsFa:
      "افعال زنجیره‌ای (catenative verbs) به هم متصل می‌شوند (We managed to avoid getting caught). در افعال حسی (see, hear, watch, notice) میان مصدر ساده (تماشای کل عمل از اول تا آخر) و V-ing (دیدن بخشی از عمل در حین وقوع) تفاوت معنایی دقیقی هست.",
    contrastAndExceptionsFa:
      "در انگلیسی رسمی، وقتی gerund فاعلِ متفاوتی دارد از صفت ملکی استفاده می‌شود (I appreciate YOUR taking the time) و در محاوره از ضمیر مفعولی (I appreciate YOU taking the time). همچنین به الگوی رسمی verb + object + to be / adjective توجه کنید: They deemed the proposal viable / consider it to be essential.",
    examples: {
      affirmative: "I heard her play the entire sonata (از اول تا آخر), whereas I saw him jogging past the gate (در حال دویدن).",
      negative: "We deeply resent their having been excluded from the consultation.",
      question: "Would you consider this outcome to be a fair compromise?",
      noteFa: "تفاوت کنترل فاعل: Ali promised Sara to leave (علی می‌رود) در برابر Ali persuaded Sara to leave (سارا می‌رود)!",
    },
    commonMistake: {
      wrong: "The judge considered the evidence as irrelevant. (غیرمعیار) / I couldn't help to laugh.",
      correct: "The judge considered the evidence (to be) irrelevant. / I couldn't help laughing.",
      reasonFa: "consider معمولاً بدون as می‌آید و can't help (نتوانستن جلوی خود را گرفتن) با gerund همراه است.",
    },
    preTest: {
      promptEn: "We watched the street artist ___ a portrait from start to finish.",
      options: ["sketch", "to sketch", "sketched", "having sketched"],
      correctIndex: 0,
      explanationFa: "مشاهدهٔ کل عمل از آغاز تا پایان پس از فعل حسی watch با مصدر بدون to (sketch) بیان می‌شود.",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "تفاوت کنترل فاعل: چه کسی قرار است گزارش را بنویسد؟",
        promptEn: "'Mina promised Reza to draft the summary.' Who will draft it?",
        options: ["Mina", "Reza", "Both", "Unclear"],
        answerEn: "Mina",
        hintFa: "فعل promise کنترل فاعلی (subject control) دارد؛ برخلاف ask/persuade که کنترل مفعولی دارند.",
      },
      {
        kind: "fill",
        instructionFa: "شکل درست پس از فعل را بنویسید.",
        promptEn: "I appreciate your ___ (take) the time to review this, and I can't help ___ (wonder) what comes next.",
        answerEn: "taking / wondering",
        hintFa: "صفت ملکی + gerund و can't help + gerund.",
      },
    ],
    errorCorrections: [
      {
        wrong: "They prevented him to enter the restricted zone.",
        correct: "They prevented him from entering the restricted zone.",
        reasonFa: "الگوی صحیح prevent برابر prevent someone from + V-ing است.",
      },
      {
        wrong: "She was seen enter the building after hours.",
        correct: "She was seen to enter (or entering) the building after hours.",
        reasonFa: "در مجهولِ افعال حسی (was seen / was heard)، مصدر ساده دوباره to می‌گیرد!",
      },
    ],
    productionPromptFa:
      "۵ جمله بسازید شامل جفت معنایی فعل حسی (V1 vs V-ing)، یک مجهول فعل حسی (was seen to...), یک possessive + gerund، یک can't help + V-ing و یک الگوی deem/consider + O + adj.",
    finalRecallPromptFa:
      "تفاوت V1 و V-ing پس از افعال حسی (و حالت مجهول آن‌ها) و تفاوت subject control (promise) با object control (persuade) را توضیح دهید.",
  },
  {
    id: "c1-12",
    level: "C1",
    lessonNumber: 12,
    globalNumber: 93,
    titleFa: "حروف تعریف و تعیین‌کننده‌های ظریف",
    titleEn: "Subtle Articles, Generic/Specific Reference & Quantifier Scope",
    subtopics: [
      "generic و specific reference",
      "کاربرد zero article",
      "تفاوت کاربرد the در اشاره و تعمیم",
      "quantifier scope",
      "all، both، each، every، either و neither",
      "کاربرد تعیین‌کننده‌ها در گروه اسمی پیچیده",
    ],
    recommendedMinutes: 75,
    formulaEn: "Not all / Not every (partial negation) ≠ None / No (total negation) | a/an + abstract noun + modifier (a deep understanding)",
    usageAndLimitsFa:
      "در سطح C1 به ظرافت‌هایی چون دامنهٔ نفی با کمیت‌سنج‌ها (Not all participants agreed = برخی موافق بودند و برخی نه، در برابر No participant agreed = هیچ‌کس موافق نبود) و تبدیل اسم‌های غیرقابل‌شمارش به قابل‌شمارش هنگام تخصیص با صفت (knowledge → a thorough knowledge of syntax) مسلط می‌شوید.",
    contrastAndExceptionsFa:
      "به کاربرد ظریف a/an پیش از نام‌های خاص یا روزها توجه کنید: A Mr. Karimi called (شخصی به نام آقای کریمی که نمی‌شناسم)؛ It happened on a rainy Tuesday. همچنین every other day (یک روز در میان) و each and every (تأکید کامل).",
    examples: {
      affirmative: "She brings a rare sensitivity to the role, though not every critic appreciated the pacing.",
      negative: "Neither of the proposed amendments addresses the underlying funding gap.",
      question: "Does the study refer to knowledge in general or a specialized knowledge of acoustics?",
      noteFa: "تفاوت All the students didn't pass (مبهم در گفتار) با Not all the students passed (دقیق و شفاف در نوشتار C1!).",
    },
    commonMistake: {
      wrong: "All the applicants didn't meet the deadline (وقتی منظور «همه نه، فقط بعضی» است). / She has great understanding of law.",
      correct: "Not all the applicants met the deadline. / She has a great understanding of law.",
      reasonFa: "نفی جزئی با Not all شفاف‌تر است و اسم انتزاعیِ موصوفِ مشخص‌شده (understanding of...) اغلب با a می‌آید.",
    },
    preTest: {
      promptEn: "The role requires ___ deep appreciation of cross-cultural nuance.",
      options: ["Ø", "a", "the", "an"],
      correctIndex: 1,
      explanationFa: "وقتی اسم غیرقابل‌شمارش (appreciation) با صفت و عبارت of توصیف خاص می‌شود، با a می‌آید.",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "کدام جمله معنای «برخی قبول شدند و برخی نه» را بدون ابهام بیان می‌کند؟",
        promptEn: "Choose the unambiguous partial negation:",
        options: [
          "None of the candidates passed.",
          "Not every candidate passed.",
          "Every candidate didn't pass.",
          "No candidate passed.",
        ],
        answerEn: "Not every candidate passed.",
        hintFa: "Not every / Not all نفی جزئی بدون ابهام می‌سازد.",
      },
      {
        kind: "fill",
        instructionFa: "با a، the یا Ø کامل کنید.",
        promptEn: "___ courage is admirable, yet it took ___ extraordinary courage to speak out at ___ summit.",
        answerEn: "Ø / Ø (or an) / the",
        hintFa: "مفهوم کلی بدون حرف تعریف، و summit مشخص‌شده با the.",
      },
    ],
    errorCorrections: [
      {
        wrong: "She goes to the gym every two days once.",
        correct: "She goes to the gym every other day. (or every two days)",
        reasonFa: "برای «یک روز در میان» اصطلاح دقیق every other day است.",
      },
      {
        wrong: "Each of the two proposals have strong merits.",
        correct: "Each of the two proposals has strong merits.",
        reasonFa: "Each همیشه فعل مفرد می‌گیرد.",
      },
    ],
    productionPromptFa:
      "۵ جملهٔ دقیق بنویسید شامل یک نفی جزئی (Not all / Not every)، یک اسم انتزاعی با a + adj + of، یک every other و مقایسهٔ the generic با Ø.",
    finalRecallPromptFa:
      "تفاوت دامنهٔ نفی در Not all vs. None و قاعدهٔ a/an پیش از اسم‌های انتزاعی توصیف‌شده را توضیح دهید.",
  },
  {
    id: "c1-13",
    level: "C1",
    lessonNumber: 13,
    globalNumber: 94,
    titleFa: "ساختارهای علت، نتیجه، تضاد و امتیازدهی",
    titleEn: "Complex Concessive, Causal, Result & Purpose Clauses",
    subtopics: [
      "complex concessive clauses",
      "although، whereas و while",
      "much as و even if",
      "inasmuch as و insofar as",
      "result clauses",
      "purpose clauses",
      "ساختارهای رسمی‌تر برای پیوند ایده‌ها",
    ],
    recommendedMinutes: 75,
    formulaEn: "Much as + S + V,... | Adj/Adv + as/though + S + V,... | Inasmuch as / Insofar as + clause | lest + S + (should) + V1",
    usageAndLimitsFa:
      "ساختارهای امتیازدهی (concessive) در سطح C1 به استدلال ظرافت و انصاف می‌دهند: Much as I admire his work, I disagree with this premise. ساختارهای رسمی علت و محدوده مانند inasmuch as (از آن جهت که) و insofar as (تا آنجایی که) استدلال را دقیق و غیرمطلق می‌کنند.",
    contrastAndExceptionsFa:
      "تفاوت مهم: even though (برای واقعیتی که رخ داده یا درست است) ≠ even if (برای شرطی فرضی، چه رخ بدهد چه ندهد). ساختار وارونهٔ امتیازدهی: Try as he might / Tired though she was, she pressed on. برای هدف منفی رسمی از lest + S + (should) + V1 استفاده می‌شود (بدون not!).",
    examples: {
      affirmative: "Much as we welcome innovation, regulation remains vital insofar as public safety is concerned.",
      negative: "Compelling though the theory sounds, it lacks empirical backing.",
      question: "Would you support the reform even if the short-term costs rose?",
      noteFa: "عبارت‌های رسمی نتیجه: with the result that... / thereby + V-ing (The rule cut waste, thereby lowering costs).",
    },
    commonMistake: {
      wrong: "Even if it rained yesterday, we enjoyed the hike. / She spoke softly lest she shouldn't wake the baby.",
      correct: "Even though it rained yesterday, we enjoyed the hike. / She spoke softly lest she (should) wake the baby.",
      reasonFa: "باران دیروز واقعیت است (even though) و lest خودش معنای «مبادا» (منفی) دارد پس shouldn't غلط است.",
    },
    preTest: {
      promptEn: "___ I respect your enthusiasm, we cannot approve an untested budget.",
      options: ["Much as", "As much", "Insofar as", "Despite"],
      correctIndex: 0,
      explanationFa: "Much as + Subject + Verb (= Although ... very much) ساختار امتیازدهی دقیق C1 است.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جمله را با ساختار Adj + as/though + S + V بازنویسی کنید.",
        promptEn: "Although the evidence seemed convincing, the jury remained divided.",
        answerEn: "Convincing though/as the evidence seemed, the jury remained divided.",
        hintFa: "صفت (Convincing) در ابتدا + though/as + فاعل + فعل.",
      },
      {
        kind: "choice",
        instructionFa: "کدام پیونددهنده به معنای «از آن جهت که / از آنجا که» است؟",
        promptEn: "The study is valuable ___ it highlights previously overlooked regional variations.",
        options: ["inasmuch as", "whereas", "lest", "much as"],
        answerEn: "inasmuch as",
        hintFa: "inasmuch as علت یا زاویهٔ اعتبار یک گزاره را توضیح می‌دهد.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Despite how hard he tried, he couldn't unlock the archive.",
        correct: "No matter how hard he tried (or Hard as he tried), he couldn't unlock the archive.",
        reasonFa: "پس از despite بند کامل با how نمی‌آید.",
      },
      {
        wrong: "The update streamlined checkout, thereby it boosted conversion.",
        correct: "The update streamlined checkout, thereby boosting conversion.",
        reasonFa: "thereby معمولاً با participle (-ing) می‌آید نه بند جدید با فاعل و کاما.",
      },
    ],
    productionPromptFa:
      "۵ جملهٔ استدلالی بنویسید با Much as...، Adj + though + S + V، inasmuch as / insofar as، تفاوت even if / even though و thereby + V-ing.",
    finalRecallPromptFa:
      "تفاوت even though و even if، ساختار Adj+as/though و کاربرد inasmuch as / insofar as / thereby را توضیح دهید.",
  },
  {
    id: "c1-14",
    level: "C1",
    lessonNumber: 14,
    globalNumber: 95,
    titleFa: "قیدهای نگرشی و ساختارهای احتیاطی",
    titleEn: "Stance Adverbials, Disjuncts, Conjuncts, Hedging & Boosting",
    subtopics: [
      "stance adverbials",
      "disjuncts و conjuncts",
      "apparently، arguably و presumably",
      "undoubtedly و unquestionably",
      "certainly در برابر possibly",
      "hedging و boosting",
      "جایگاه قیدهای نگرشی در جمله",
    ],
    recommendedMinutes: 75,
    formulaEn: "Disjunct (writer's attitude to whole clause): Arguably, ... / ..., presumably, ... | Conjunct (logical link): Conversely, / Nevertheless,",
    usageAndLimitsFa:
      "قیدهای نگرشی (disjuncts) موضع، میزان اطمینان یا ارزیابی نویسنده را نسبت به کل جمله نشان می‌دهند (arguably, presumably, ironically, admittedly). قیدهای پیوندی (conjuncts) رابطهٔ منطقی دو جمله را ترسیم می‌کنند (conversely, nonetheless, consequently).",
    contrastAndExceptionsFa:
      "تفاوت دقیق معنایی: apparently (ظاهراً بر اساس شنیده‌ها/شواهد ظاهری)، presumably (به گمان منطقی)، arguably (به‌طور قابل دفاع — بهترین ابزار برای بیان نظر سنجیده)، undoubtedly / unquestionably (boosting برای تقویت ادعای مستدل). جایگاه میانی بین دو کاما لحن بسیار پخته‌ای می‌سازد: This is, arguably, the decisive factor.",
    examples: {
      affirmative: "This transition is, arguably, the most consequential shift in urban design this century.",
      negative: "Presumably, the committee wasn't briefed on the revised forecast; consequently, the vote was postponed.",
      question: "Can we balance boosting (undoubtedly) with hedging (potentially) in the same paragraph?",
      noteFa: "تفاوت جایگاه: Clearly, he misunderstood (از نظر نویسنده روشن است که...) ≠ He spoke clearly (قید حالت: واضح صحبت کرد).",
    },
    commonMistake: {
      wrong: "Undoubtedly, the theory might maybe be correct. (تضاد boosting و hedging) / Apparently, I know for a fact that...",
      correct: "Admittedly, the theory has limitations, yet it remains compelling.",
      reasonFa: "جمع کردن قید قطعیت مطلق (undoubtedly) با تردید (might) تناقض لحن ایجاد می‌کند.",
    },
    preTest: {
      promptEn: "Which stance adverb best introduces a claim that can be defended with evidence, without sounding dogmatic?",
      options: ["Unquestionably", "Arguably", "Ironically", "Literally"],
      correctIndex: 1,
      explanationFa: "arguably یعنی «با استدلال می‌توان گفت» و کلیدی‌ترین قید موضع‌گیری سنجیده در سطح C1 است.",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "تفاوت disjunct و قید حالت را تشخیص دهید: در کدام جمله frankly نگرش گوینده نسبت به کل جمله است؟",
        promptEn: "Identify the sentence where 'frankly' functions as a stance disjunct:",
        options: [
          "She answered every question frankly.",
          "Frankly, the proposal needs a complete overhaul.",
          "He spoke frankly to the reporters.",
          "They discussed the budget frankly.",
        ],
        answerEn: "Frankly, the proposal needs a complete overhaul.",
        hintFa: "در ابتدای جمله با کاما، به معنای «راستش را بخواهید...».",
      },
      {
        kind: "fill",
        instructionFa: "با قید نگرشی مناسب (Admittedly / Presumably / Conversely) کامل کنید.",
        promptEn: "___, the initial cost is high; ___, long-term savings are substantial.",
        answerEn: "Admittedly / conversely (or nevertheless)",
        hintFa: "پذیرش یک ضعف (Admittedly) و سپس تقابل (Conversely).",
      },
    ],
    errorCorrections: [
      {
        wrong: "Hopefully, the report was written yesterday by the analyst. (ابهام سبکی)",
        correct: "Presumably, the analyst completed the report yesterday.",
        reasonFa: "برای گمان منطقی دربارهٔ اتفاقی که افتاده، presumably بسیار دقیق‌تر از hopefully است.",
      },
      {
        wrong: "Unquestionably the data could possibly suggest a minor trend.",
        correct: "The data appears to suggest a modest trend. (or Unquestionably, the data shows a clear trend.)",
        reasonFa: "موضع قید تقویت‌کننده (unquestionably) نباید با قیدهای تردید (could possibly) در تضاد باشد.",
      },
    ],
    productionPromptFa:
      "۵ جملهٔ استدلالی بنویسید با disjunctهای arguably، presumably، admittedly، ironically و conjunctهای conversely یا nonetheless (حداقل یکی در جایگاه میانی بین دو کاما).",
    finalRecallPromptFa:
      "تفاوت disjunct و conjunct و تفاوت ظریف apparently، presumably و arguably را توضیح دهید.",
  },
  {
    id: "c1-15",
    level: "C1",
    lessonNumber: 15,
    globalNumber: 96,
    titleFa: "حذف، جایگزینی و موازی‌سازی",
    titleEn: "Advanced Ellipsis, Substitution & Syntactic Parallelism",
    subtopics: [
      "ellipsis",
      "substitution",
      "auxiliary ellipsis",
      "comparative ellipsis",
      "ساختارهای موازی در بندهای هم‌پایه",
      "حذف در مکالمه در برابر نوشتار رسمی",
      "جلوگیری از ابهام در جمله‌های فشرده",
    ],
    recommendedMinutes: 75,
    formulaEn: "Auxiliary Ellipsis: She hasn't replied, nor has he. | Infinitive to-ellipsis: I'd love to. | Gapping: Ali ordered tea; Sara, coffee.",
    usageAndLimitsFa:
      "حذف دستوری هوشمندانه (ellipsis) متن را چابک و حرفه‌ای می‌کند: حذف فعل پس از فعل کمکی (He said he'd attend, and he did)، حذف پس از to (You don't have to come unless you want to)، و gapping در نوشتار رسمی (One team focuses on hardware; the other, on firmware).",
    contrastAndExceptionsFa:
      "در comparative ellipsis مراقب ابهام باشید! جملهٔ She respects Ali more than Sara دو معنا دارد: «بیشتر از اینکه به سارا احترام بگذارد» یا «بیشتر از اینکه سارا به علی احترام بگذارد». با آوردن فعل کمکی ابهام کاملاً رفع می‌شود: ...more than Sara does / ...more than she does Sara.",
    examples: {
      affirmative: "They promised to publish the audit, and indeed they have done so.",
      negative: "I wouldn't alter the schedule unless we genuinely had to.",
      question: "Do you trust the new algorithm more than your colleagues do?",
      noteFa: "do so جایگزین بسیار شیک و رسمی برای کل گروه فعلیِ پیشین است (Those who wish to apply may do so online).",
    },
    commonMistake: {
      wrong: "He wanted to resign, but he wasn't able. / If you haven't registered yet, please do it so today.",
      correct: "He wanted to resign, but he wasn't able to. / If you haven't registered yet, please do so today.",
      reasonFa: "پس از able/want/need کلمهٔ to باید باقی بماند؛ و در do so ضمیر it اضافه است.",
    },
    preTest: {
      promptEn: "Members who wish to vote remotely may ___ via the secure portal.",
      options: ["do it so", "do so", "make so", "be so"],
      correctIndex: 1,
      explanationFa: "جایگزینی رسمی برای گروه فعلی پیشین (vote remotely) عبارت do so است.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "ابهام مقایسهٔ زیر را با افزودن فعل کمکی رفع کنید (معنا: او بیشتر از اینکه سارا کار می‌کند، کار می‌کند).",
        promptEn: "Nima works longer hours than Sara.",
        answerEn: "Nima works longer hours than Sara does.",
        hintFa: "افزودن does پس از Sara.",
      },
      {
        kind: "transform",
        instructionFa: "تکرار زائد جمله را با do so حذف کنید.",
        promptEn: "We intended to expand into Asia, and we expanded into Asia in 2024.",
        answerEn: "We intended to expand into Asia, and we did so in 2024.",
        hintFa: "did so جایگزین کل عبارت فعلی می‌شود.",
      },
    ],
    errorCorrections: [
      {
        wrong: "She has never visited Norway, and neither I have.",
        correct: "She has never visited Norway, and neither have I.",
        reasonFa: "پس از neither وارونگی فعل کمکی و فاعل (have I) الزامی است.",
      },
      {
        wrong: "I didn't finish the chapter, though I really tried.",
        correct: "I didn't finish the chapter, though I really tried to.",
        reasonFa: "حفظ to در پایان بند به فعل محذوف (finish it) ارجاع روشن می‌دهد.",
      },
    ],
    productionPromptFa:
      "۵ جمله بنویسید شامل do so، حذف پس از to (wanted to / had to)، یک comparative ellipsis رفع‌ابهام‌شده، یک gapping و یک ساختار موازی رسمی.",
    finalRecallPromptFa:
      "کاربرد do so، نحوهٔ رفع ابهام در comparative ellipsis و تفاوت حذف در مکالمه و نوشتار رسمی را توضیح دهید.",
  },
  {
    id: "c1-16",
    level: "C1",
    lessonNumber: 16,
    globalNumber: 97,
    titleFa: "گرامر انگلیسی گفتاری و نوشتاری",
    titleEn: "Spoken vs. Written Grammar (Dislocation, Heads, Tails & Register)",
    subtopics: [
      "dislocation",
      "tails و tags",
      "ellipsis در مکالمه",
      "جمله‌های ناقص اما طبیعی",
      "تفاوت ساختارهای گفتاری و رسمی",
      "تفاوت انتخاب ساختار در مکالمه، مقاله و گزارش",
    ],
    recommendedMinutes: 75,
    formulaEn: "Left Dislocation (Head): That café on the corner, it's amazing! | Right Dislocation (Tail): It's really steep, that hill.",
    usageAndLimitsFa:
      "انگلیسی گفتاری طبیعی گرامرِ سازمان‌یافتهٔ خودش را دارد و نسخهٔ شکستهٔ نوشتار نیست! استفاده از سرجمله‌ها (heads/left dislocation)، دنباله‌ها (tails/right dislocation)، حذف آغازین (situational ellipsis: Got a minute? / Sounds good!) و نشانگرهای گفتمانی (mind you, you know, I mean) مکالمه را کاملاً طبیعی می‌کند.",
    contrastAndExceptionsFa:
      "تسلط C1 یعنی دانستن مرز رجیستر (register): جمله‌ای مثل 'Really tricky, that exam was' در گفت‌وگوی دوستانه کاملاً طبیعی است، اما در مقاله یا گزارش رسمی باید به 'That examination proved particularly challenging' تبدیل شود.",
    examples: {
      affirmative: "Spoken: 'That new intern, she's a quick learner.' | Written: 'The new intern demonstrates rapid adaptability.'",
      negative: "Spoken: 'Didn't expect that, did you?' | Written: 'That outcome was largely unforeseen.'",
      question: "Spoken: 'Fancy grabbing a coffee?' | Written: 'Would you care to join me for coffee?'",
      noteFa: "حذف فاعل و فعل کمکی در ابتدای جمله (Situational ellipsis: 'Been waiting long?') مختص گفتار و پیام‌های غیررسمی است.",
    },
    commonMistake: {
      wrong: "In an academic essay: 'This policy, it's kinda flawed, you know.'",
      correct: "In an academic essay: 'This policy suffers from several structural flaws.'",
      reasonFa: "Left dislocation و پرکننده‌های گفتاری در نوشتار آکادمیک نقض رجیستر محسوب می‌شوند.",
    },
    preTest: {
      promptEn: "Which spoken sentence uses a 'tail' (right dislocation) for emphasis?",
      options: [
        "That mountain pass is freezing in winter.",
        "It's freezing in winter, that mountain pass.",
        "Freezing is the mountain pass in winter.",
        "That mountain pass, freezing.",
      ],
      correctIndex: 1,
      explanationFa: "آوردن ضمیر It در ابتدا و تکرار گروه اسمیِ دقیق در پایان جمله (that mountain pass) یک tail یا right dislocation است.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جملهٔ گفتاری زیر را به سبک نوشتاری رسمی C1 تبدیل کنید.",
        promptEn: "That report we looked at yesterday — turns out it's got loads of mistakes.",
        answerEn: "The report we reviewed yesterday turned out to contain numerous inaccuracies.",
        hintFa: "حذف dislocation و جایگزینی loads of / got با واژگان دقیق.",
      },
      {
        kind: "choice",
        instructionFa: "کدام جمله نمونهٔ situational ellipsis طبیعی در مکالمه است؟",
        promptEn: "Select the natural conversational ellipsis:",
        options: [
          "Seen my keys anywhere?",
          "Keys my seen anywhere?",
          "Have seen my keys anywhere?",
          "Anywhere keys seen?",
        ],
        answerEn: "Seen my keys anywhere?",
        hintFa: "حذف Have you از ابتدای پرسش غیررسمی کاملاً طبیعی است.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Academic report: 'Got to admit, the numbers don't look great, do they?'",
        correct: "Academic report: 'Admittedly, the figures indicate weaker-than-expected performance.'",
        reasonFa: "تبدیل گرامر گفتاری و question tag به ساختار رسمی نوشتاری.",
      },
      {
        wrong: "Casual chat with a close friend: 'Might one inquire as to whether you possess the time?'",
        correct: "Casual chat: 'Got the time?' or 'Do you know what time it is?'",
        reasonFa: "رجیستر بیش‌ازحد رسمی در مکالمهٔ روزمره همان‌قدر غیرطبیعی است که لحن کوچه و بازار در مقاله!",
      },
    ],
    productionPromptFa:
      "۳ پیام مشابه بنویسید و هرکدام را در دو نسخه اجرا کنید: یک‌بار با گرامر گفتاری طبیعی (dislocation / tail / ellipsis) و یک‌بار با گرامر نوشتاری رسمی C1.",
    finalRecallPromptFa:
      "تفاوت head (left dislocation)، tail (right dislocation) و situational ellipsis و مرز کاربرد آن‌ها در گفتار و نوشتار را توضیح دهید.",
  },
  {
    id: "c1-17",
    level: "C1",
    lessonNumber: 17,
    globalNumber: 98,
    titleFa: "ساختارهای پیونددهندهٔ پیشرفته",
    titleEn: "Advanced Clause Linking, Information Flow & Thematic Progression",
    subtopics: [
      "coordination و subordination",
      "correlative constructions",
      "parallel clauses",
      "sentence connectors",
      "ارجاع و انسجام دستوری در متن طولانی",
      "مدیریت اطلاعات و توزیع موضوع و پیام",
    ],
    recommendedMinutes: 75,
    formulaEn: "Theme (Given) → Rheme (New) | Shell Nouns (this approach / such a dilemma) | Correlative: whether...or / no sooner...than / scarcely...when",
    usageAndLimitsFa:
      "انسجام در متن طولانی تنها با چسباندن however و moreover ایجاد نمی‌شود؛ ابزار حرفه‌ای‌تر در سطح C1 استفاده از «اسم‌های پوسته» (Shell Nouns / Encapsulation) مانند this trend، such a shift، this discrepancy برای جمع‌بندی جملهٔ قبلی و پیوند آن به موضوع جملهٔ بعدی است.",
    contrastAndExceptionsFa:
      "الگوی پیشرفت موضوعی (Thematic Progression): اطلاعات جدید در پایان جملهٔ اول (Rheme) به عنوان موضوع آغاز جملهٔ دوم (Theme) تکرار یا خلاصه می‌شود تا خواننده بدون پرش ذهنی متن را دنبال کند.",
    examples: {
      affirmative: "Urban temperatures have risen by 2°C over three decades. This warming trend has placed unprecedented strain on power grids.",
      negative: "Neither the initial audit nor subsequent reviews uncovered fraud; nonetheless, oversight was tightened.",
      question: "How does replacing bare 'This' with 'This discrepancy' improve clarity in long arguments?",
      noteFa: "اجتناب از This تنها در ابتدای جمله (Unattended 'this') یکی از سریع‌ترین راه‌ها برای ارتقای وضوح نگارش آکادمیک است.",
    },
    commonMistake: {
      wrong: "Enrollment dropped by 18% while tuition rose. This concerned the board. (مرجع This کمی گنگ است)",
      correct: "Enrollment dropped by 18% while tuition rose. This widening gap concerned the board.",
      reasonFa: "همراه کردن This با یک shell noun دقیق (This widening gap / This trend) انسجام و دقت را دوچندان می‌کند.",
    },
    preTest: {
      promptEn: "Which follow-up sentence best demonstrates thematic progression using a shell noun?",
      options: [
        "Many commuters switched to cycling. This is good.",
        "Many commuters switched to cycling. This modal shift significantly eased peak-hour congestion.",
        "Many commuters switched to cycling. Furthermore, bicycles have two wheels.",
        "Many commuters switched to cycling, however, traffic changed.",
      ],
      correctIndex: 1,
      explanationFa: "This modal shift جملهٔ قبلی را به‌طور دقیق خلاصه و به ایدهٔ جدید متصل می‌کند.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "This تنها را با یک shell noun دقیق جایگزین کنید.",
        promptEn: "Several factories relocated overseas, leaving hundreds unemployed. This sparked heated debate.",
        answerEn: "Several factories relocated overseas, leaving hundreds unemployed. This wave of job losses sparked heated debate.",
        hintFa: "This + اسم خلاصه‌کننده (shift / trend / wave of job losses).",
      },
      {
        kind: "choice",
        instructionFa: "کدام پیونددهنده رابطهٔ «با وجود آن / با این حال» را به شکل رسمی بیان می‌کند؟",
        promptEn: "The sample was small; ___, the methodology offers a useful blueprint.",
        options: ["consequently", "nonetheless", "moreover", "similarly"],
        answerEn: "nonetheless",
        hintFa: "تضاد و امتیازدهی رسمی.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Not only the policy cut emissions, but also it lowered costs.",
        correct: "Not only did the policy cut emissions, but it also lowered costs.",
        reasonFa: "وارونگی پس از Not only و جایگاه درست also بعد از فاعل it.",
      },
      {
        wrong: "He finished the study, furthermore, he published the raw dataset.",
        correct: "He finished the study; furthermore, he published the raw dataset.",
        reasonFa: "پیش از قید پیوندی furthermore باید نقطه‌ویرگول یا نقطه گذاشت.",
      },
    ],
    productionPromptFa:
      "یک پاراگراف ۱۲۰ کلمه‌ای استدلالی بنویسید که در آن حداقل دو بار از This/Such + shell noun و یک ساختار Theme→Rheme روان استفاده شده باشد.",
    finalRecallPromptFa:
      "مفهوم Shell Nouns، مشکل unattended 'this' و الگوی Theme→Rheme را بدون جزوه توضیح دهید.",
  },
  {
    id: "c1-18",
    level: "C1",
    lessonNumber: 18,
    globalNumber: 99,
    titleFa: "نقطه‌گذاری و کنترل جمله‌های پیچیده",
    titleEn: "Punctuation & Syntactic Control of Complex Sentences",
    subtopics: [
      "semicolon و colon",
      "dash و parentheses",
      "comma در بندهای موصولی و قیدی",
      "comma splice و sentence fragments",
      "ساختارهای موازی و نشانه‌گذاری",
      "رفع ابهام دستوری در نوشتار رسمی",
    ],
    recommendedMinutes: 75,
    formulaEn: "Semicolon (;): links two closely related ICs (or complex list items) | Colon (:): IC + explanation/list/emphasis | Em-dash (—): dramatic aside",
    usageAndLimitsFa:
      "نقطه‌گذاری در سطح C1 بخشی از گرامر است نه تزیین! نقطه‌ویرگول (;) دو بند مستقلِ به‌هم‌پیوسته یا اعضای فهرستی را که خودشان کاما دارند جدا می‌کند. دونقطه (:) پس از یک جملهٔ کامل می‌آید تا توضیح، جمع‌بندی یا فهرست معرفی کند. خط تیرهٔ بلند (—) تأکید دراماتیک و پرانتز ( ) توضیح فرعی کم‌اهمیت‌تر می‌دهد.",
    contrastAndExceptionsFa:
      "قانون طلایی دونقطه: در نوشتار رسمی، پیش از دونقطه باید یک بند مستقل کامل باشد! (We visited three cities: Yazd, Shiraz, and Kashan — درست؛ اما We visited: Yazd, Shiraz, and Kashan — غلط!).",
    examples: {
      affirmative: "The verdict rested on one factor: credibility. Three hubs participated: Tehran, Iran; Vienna, Austria; and Kyoto, Japan.",
      negative: "The trial — though funded generously — yielded no conclusive gains.",
      question: "Can you fix a comma splice in three distinct ways (period, semicolon, conjunction)?",
      noteFa: "تفاوت لحن: پرانتز اطلاعات را زمزمه می‌کند، کاما خنثی است و خط تیرهٔ بلند (em-dash) آن را برجسته می‌کند!",
    },
    commonMistake: {
      wrong: "The study focused on: sleep, stress, and diet. / The battery failed, we aborted the launch.",
      correct: "The study focused on three factors: sleep, stress, and diet. / The battery failed; we aborted the launch.",
      reasonFa: "دونقطه نباید بین حرف اضافه و مفعولش قرار گیرد و دو بند مستقل فقط با کاما وصل نمی‌شوند.",
    },
    preTest: {
      promptEn: "Which sentence uses the colon (:) correctly?",
      options: [
        "The course covers: syntax, semantics, and pragmatics.",
        "The course covers three core areas: syntax, semantics, and pragmatics.",
        "Such as: syntax, semantics, and pragmatics.",
        "Because: the data was incomplete.",
      ],
      correctIndex: 1,
      explanationFa: "پیش از دونقطه یک بند مستقل کامل (The course covers three core areas) قرار گرفته است.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "فهرست دارای کامای زیر را با نقطه‌ویرگول (super-comma) خوانا کنید.",
        promptEn: "Delegates came from Oslo, Norway, Lyon, France, and Nara, Japan.",
        answerEn: "Delegates came from Oslo, Norway; Lyon, France; and Nara, Japan.",
        hintFa: "بین جفت‌های شهر-کشور نقطه‌ویرگول بگذارید.",
      },
      {
        kind: "choice",
        instructionFa: "کدام گزینه یک Sentence Fragment ناخواسته است؟",
        promptEn: "Spot the unintentional sentence fragment:",
        options: [
          "Having revised the draft, she submitted it on time.",
          "Whereas the first prototype struggled under heavy load.",
          "The second prototype excelled; latency dropped by half.",
          "One obstacle remained: funding.",
        ],
        answerEn: "Whereas the first prototype struggled under heavy load.",
        hintFa: "بند وابسته با Whereas بدون بند اصلی یک جملهٔ ناقص (fragment) است.",
      },
    ],
    errorCorrections: [
      {
        wrong: "The deadline was moved up, consequently, everyone worked overtime.",
        correct: "The deadline was moved up; consequently, everyone worked overtime.",
        reasonFa: "جلوگیری از comma splice پیش از قید پیوندی consequently.",
      },
      {
        wrong: "My favorite languages are: Python, TypeScript, and Rust.",
        correct: "My favorite languages are Python, TypeScript, and Rust. (or I have three favorite languages: ...)",
        reasonFa: "بین فعل are و مکمل‌هایش نباید دونقطه گذاشت.",
      },
    ],
    productionPromptFa:
      "پاراگراف جمع‌بندی سطح C1 (۱۵۰ کلمه): دربارهٔ موضوعی تخصصی بنویسید و در آن از یک semicolon، یک colon دقیق، یک جفت em-dash و یک بند توضیحی با کاما بدون هیچ comma splice یا fragment استفاده کنید.",
    finalRecallPromptFa:
      "قانون طلایی colon، دو کاربرد اصلی semicolon و تفاوت لحن کاما، پرانتز و خط تیرهٔ بلند را توضیح دهید.",
  },
];

export const C2_LESSONS: GrammarLesson[] = [
  {
    id: "c2-01",
    level: "C2",
    lessonNumber: 1,
    globalNumber: 100,
    titleFa: "تسلط بر نظام زمان و نمود",
    titleEn: "Subtle Control of Tense, Aspect & Temporal Perspective",
    subtopics: [
      "تفاوت‌های ظریف perfect و continuous",
      "تغییر زاویهٔ دید زمانی",
      "narrative tense shifts",
      "historical present و کاربرد ادبی آن",
      "توالی زمان در متن‌های پیچیده",
      "انتخاب زمان برای تأکید بر فرایند، نتیجه یا تداوم",
    ],
    recommendedMinutes: 90,
    multiSessionRecommended: true,
    formulaEn: "Stative-as-Dynamic (I'm loving / He's being difficult) | Tentativeness Past (I was wondering / Did you want...?) | Narrative Shift",
    usageAndLimitsFa:
      "در سطح C2، افعال حالتی در بافت‌های خاص آگاهانه استمراری می‌شوند تا رفتار موقت، تغییر تدریجی یا تأکید احساسی منتقل کنند (He is being unusually evasive today / I'm understanding this framework better every week). همچنین گذشتهٔ استمراری برای ادب و فاصله‌گذاری حرفه‌ای (I was hoping you might spare a moment) کاربرد کلیدی دارد.",
    contrastAndExceptionsFa:
      "تفاوت ظریف C2: He is selfish (خصیصهٔ ثابت شخصیتی) ≠ He is being selfish (رفتار مقطعی امروز). I think it's fair (عقیده) ≠ I'm thinking of relocating (در حال بررسی). Always + Continuous برای بیان عادت مکررِ آزاردهنده یا تحسین‌برانگیز (She's forever losing her keys / He's always helping newcomers).",
    examples: {
      affirmative: "I was wondering whether you'd had a chance to glance at the draft.",
      negative: "She isn't normally brusque; she's just being defensive because of the audit.",
      question: "Why does the narrator abruptly switch from Past Perfect to Present Simple at the climax?",
      noteFa: "استفاده از Past Continuous + Past Perfect (I was wondering if you'd had...) دو لایهٔ ادب و غیرمستقیم‌گویی می‌سازد.",
    },
    commonMistake: {
      wrong: "He is being tall today. / I am knowing the answer better now.",
      correct: "He is tall. / I am coming to understand (or understanding) the answer better now.",
      reasonFa: "صفات غیرارادی مثل tall استمراری نمی‌شوند؛ فقط رفتارهای ارادی (being stubborn/polite) با be + -ing می‌آیند.",
    },
    preTest: {
      promptEn: "Which sentence correctly uses a progressive form of a normally stative verb to show temporary behavior?",
      options: [
        "She is being a doctor this week.",
        "He is being remarkably patient with the new trainees today.",
        "They are owning a house temporarily.",
        "I am knowing him better since Monday.",
      ],
      correctIndex: 1,
      explanationFa: "is being + صفت رفتاری ارادی (patient) نشان می‌دهد این رفتار ویژهٔ امروز/موقتی است.",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "کدام جمله نهایت ادب و فاصله‌گذاری حرفه‌ای (attitudinal past) را منتقل می‌کند؟",
        promptEn: "Approaching a senior editor with a favor:",
        options: [
          "I wonder if you have time.",
          "I was wondering if you might have a moment to review this.",
          "Do you have a moment to review this?",
          "I am wondering whether you review this.",
        ],
        answerEn: "I was wondering if you might have a moment to review this.",
        hintFa: "گذشتهٔ استمراری + might فاصلهٔ محترمانه ایجاد می‌کند.",
      },
      {
        kind: "fill",
        instructionFa: "جمله را برای بیان عادت مکررِ کلافه‌کننده با always کامل کنید.",
        promptEn: "My neighbor ___ constantly ___ (leave) his bike in front of our doorway!",
        answerEn: "is / leaving",
        hintFa: "Present Continuous + always/constantly/forever.",
      },
    ],
    errorCorrections: [
      {
        wrong: "The baby is being hungry right now.",
        correct: "The baby is hungry right now.",
        reasonFa: "گرسنگی رفتار ارادی نیست که با is being بیان شود.",
      },
      {
        wrong: "She is forever to interrupt during brainstorming sessions.",
        correct: "She is forever interrupting during brainstorming sessions.",
        reasonFa: "ساختار عادت آزاردهنده be + forever/always + V-ing است.",
      },
    ],
    productionPromptFa:
      "۵ جملهٔ ظریف C2 بسازید شامل استمراری کردن آگاهانهٔ یک فعل حالتی (be being + adj / thinking of)، یک درخواست مؤدبانه با attitudinal past، یک always + continuous و یک تغییر آگاهانهٔ زاویهٔ دید زمانی.",
    finalRecallPromptFa:
      "شرایط مجاز استمراری شدن فعل be و افعال حالتی و مفهوم attitudinal past را بدون جزوه توضیح دهید.",
  },
  {
    id: "c2-02",
    level: "C2",
    lessonNumber: 2,
    globalNumber: 101,
    titleFa: "وجهیت و بیان نگرش پیشرفته",
    titleEn: "Nuanced Modality, Stance & Authorial Distancing",
    subtopics: [
      "احتمال، قطعیت، استنباط و تردید",
      "درجات مختلف الزام و توصیه",
      "کاربردهای ظریف modal verbs",
      "modal perfect در متن‌های رسمی و غیررسمی",
      "بیان احتیاط، فاصله‌گذاری و موضع نویسنده",
      "تفاوت انتخاب ساختار بر اساس منظور گوینده",
    ],
    recommendedMinutes: 90,
    formulaEn: "will/would (characteristic habit/assumption) | may/might as well | might have known | can't help but V1 | should (surprise/judgment)",
    usageAndLimitsFa:
      "در C2 کاربردهای کمتر دیده‌شدهٔ افعال وجهی به کار می‌آیند: will برای استنباط معمول (That'll be the courier at the door)، would برای اصرار یا رفتار همیشگی در گذشته (He would say that, wouldn't he!)، و should برای بیان شگفتی یا قضاوت ارزشی پس از صفات (It's ironic that he should say that).",
    contrastAndExceptionsFa:
      "تفاوت ظریف may/might have V3 در گلایه و کنایه (You might have told me earlier! = کاش زودتر گفته بودی، کمی دلخوری دارد!) و ساختار may as well (چون گزینهٔ بهتری نیست، بد نیست این کار را بکنیم).",
    examples: {
      affirmative: "That'll be the courier now. Oddly enough, it's fitting that she should be the one to deliver the keynote.",
      negative: "You might have warned us that the venue had changed! (گلایهٔ محترمانه)",
      question: "Since the train is delayed an hour, we may as well grab a coffee, hadn't we?",
      noteFa: "تفاوت لحن: He won't listen (امتناع ارادی) vs. The lid won't open (مقاومت شیء بی‌جان!).",
    },
    commonMistake: {
      wrong: "You may have told me yesterday! (برای گلایه) / It's surprising that he would be absent (به‌جای should ارزیابی).",
      correct: "You might have told me yesterday! / It's surprising that he should be absent.",
      reasonFa: "در گلایه فقط might/could have به کار می‌رود (نه may have) و در بند ارزشی/تعجبی should بسیار دقیق است.",
    },
    preTest: {
      promptEn: "Which sentence uses 'should' in its formal evaluative/putative sense (expressing surprise or judgment)?",
      options: [
        "You should check your references twice.",
        "It is extraordinary that such a seasoned diplomat should overlook that clause.",
        "The shipment should arrive by Tuesday.",
        "Should you need help, dial zero.",
      ],
      correctIndex: 1,
      explanationFa: "کاربرد putative 'should' پس از صفات تعجب/قضاوت (extraordinary, ironic, odd) نشان‌دهندهٔ نگرش نویسنده است.",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "معنای 'would' در جملهٔ زیر چیست؟",
        promptEn: "'Well, he would defend that policy — he helped draft it!'",
        options: [
          "Past polite request",
          "Typical/predictable behavior (mildly ironic)",
          "Second conditional result",
          "Future in the past",
        ],
        answerEn: "Typical/predictable behavior (mildly ironic)",
        hintFa: "تکیهٔ آوایی روی would نشان می‌دهد این رفتار دقیقاً همان چیزی است که از او انتظار می‌رفت.",
      },
      {
        kind: "fill",
        instructionFa: "با might as well یا won't کامل کنید.",
        promptEn: "This stubborn zip ___ budge, so we ___ use the other suitcase.",
        answerEn: "won't / might as well",
        hintFa: "مقاومت شیء بی‌جان (won't) + راه‌حل جایگزین منطقی (might as well).",
      },
    ],
    errorCorrections: [
      {
        wrong: "The printer doesn't want to connect to Wi-Fi. (طبیعی‌تر در انگلیسی C2)",
        correct: "The printer just won't connect to Wi-Fi.",
        reasonFa: "برای امتناع یا از کار افتادن اشیا، won't فوق‌العاده طبیعی و دقیق است.",
      },
      {
        wrong: "You may as well to finish the chapter tonight.",
        correct: "You may as well finish the chapter tonight.",
        reasonFa: "پس از may/might as well مصدر بدون to می‌آید.",
      },
    ],
    productionPromptFa:
      "۵ جملهٔ C2 بسازید شامل putative should (It's ironic that... should...)، گلایه با might have، مقاومت با won't، استنباط با That'll be و پیشنهاد عملی با may/might as well.",
    finalRecallPromptFa:
      "چهار کاربرد پیشرفتهٔ modal verbs در C2 (putative should، reproachful might have، resistive won't و predictive will) را توضیح دهید.",
  },
  {
    id: "c2-03",
    level: "C2",
    lessonNumber: 3,
    globalNumber: 102,
    titleFa: "شرطی‌های ضمنی و پیچیده",
    titleEn: "Implicit, Literary & Mixed Counterfactual Conditionals",
    subtopics: [
      "implicit conditionals",
      "mixed counterfactuals",
      "inverted conditionals",
      "حذف بند شرط در ساختارهای خاص",
      "شرطی‌های ادبی و رسمی",
      "بیان نتیجهٔ فرضی بدون استفادهٔ مستقیم از if",
    ],
    recommendedMinutes: 90,
    multiSessionRecommended: true,
    formulaEn: "Given + N,... | In the event of... | Assuming/Supposing... | With a bit more luck,... | Were it not for / Had it not been for...",
    usageAndLimitsFa:
      "در سطح C2 بخش بزرگی از استدلال‌های شرطی اصلاً کلمهٔ if ندارند! بند شرط در یک گروه حرف‌اضافه‌ای (With better funding, ... / In your shoes, ... / At a different time, ...)، یک صفت/فعل (Left unchecked, the error would spread) یا یک جملهٔ امری (Scratch the surface, and you'll find...) پنهان می‌شود.",
    contrastAndExceptionsFa:
      "ساختار رسمی Were it not for + N (اگر در حال نبود) و Had it not been for + N (اگر در گذشته نبود) نسخهٔ وارونهٔ دقیق But for هستند. همچنین ساختار ادبی If it weren't for the fact that... اجازه می‌دهد یک بند کامل پس از for بیاید.",
    examples: {
      affirmative: "Left unaddressed, minor discrepancies would soon undermine the entire audit.",
      negative: "Had it not been for the whistleblower's memo, the defect would still be concealed today.",
      question: "In her position, wouldn't you have demanded an independent review?",
      noteFa: "شرط ضمنی در گروه اسمی: A true minimalist would never keep half these gadgets (= If someone were a true minimalist...).",
    },
    commonMistake: {
      wrong: "Were it not for he helped us, we would be lost. / Had it not been for the storm, we arrived on time.",
      correct: "Were it not for his help (or Had it not been for the fact that he helped us), we would be lost. / ...we would have arrived on time.",
      reasonFa: "پس از Were it not for گروه اسمی یا the fact that می‌آید، و بند نتیجهٔ شرطی نیاز به would (have) دارد.",
    },
    preTest: {
      promptEn: "___ to a wider audience, the study might have sparked an immediate policy shift.",
      options: ["Presented", "Presenting", "If presenting", "To present"],
      correctIndex: 0,
      explanationFa: "Past Participle (Presented...) معنای شرطی مجهول ضمنی (= If it had been presented...) می‌سازد.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جملهٔ شرطی را بدون کلمهٔ if با گروه حرف‌اضافه‌ای یا participle بازنویسی کنید.",
        promptEn: "If this algorithm is applied at scale, it could cut energy use by 30%.",
        answerEn: "Applied at scale, this algorithm could cut energy use by 30%.",
        hintFa: "شروع مستقیم با Past Participle (Applied...).",
      },
      {
        kind: "transform",
        instructionFa: "با ساختار رسمی Had it not been for بازنویسی کنید.",
        promptEn: "If the emergency brake hadn't engaged, the train wouldn't have stopped.",
        answerEn: "Had it not been for the emergency brake, the train wouldn't have stopped.",
        hintFa: "Had it not been for + گروه اسمی.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Without your advice yesterday, I will still be confused now.",
        correct: "Without your advice yesterday, I would still be confused now.",
        reasonFa: "نتیجهٔ فرضی غیرواقعی در حال با would be بیان می‌شود نه will be.",
      },
      {
        wrong: "Given more time, the team will have completed the prototype. (در بافت گذشتهٔ غیرواقعی)",
        correct: "Given more time, the team would have completed the prototype.",
        reasonFa: "نتیجهٔ counterfactual گذشته نیازمند would have + V3 است.",
      },
    ],
    productionPromptFa:
      "۵ جملهٔ شرطی بدون کلمهٔ if بسازید: یکی با participle (Left unchecked / Applied...), یکی با Had it not been for، یکی با گروه حرف‌اضافه‌ای (In your shoes / With...), یکی با فاعل فرضی (A stricter editor would...) و یکی با Otherwise.",
    finalRecallPromptFa:
      "پنج روش ساخت شرطی ضمنی بدون استفاده از if و تفاوت Were it not for با Had it not been for را توضیح دهید.",
  },
  {
    id: "c2-04",
    level: "C2",
    lessonNumber: 4,
    globalNumber: 103,
    titleFa: "وارونگی و ترتیب نشان‌دار کلمات",
    titleEn: "Marked Word Order: Locative, Full & Subject-Auxiliary Inversion",
    subtopics: [
      "negative inversion",
      "locative inversion",
      "subject-auxiliary inversion",
      "fronting و topicalisation",
      "left dislocation و right dislocation",
      "جابهجایی اطلاعات برای تأکید یا سبک ادبی",
    ],
    recommendedMinutes: 90,
    multiSessionRecommended: true,
    formulaEn: "Locative/Full Inversion (NO auxiliary do!): [Place/Direction] + Main Verb + Subject | Participle Fronting: Standing at the gate was...",
    usageAndLimitsFa:
      "در وارونگی مکانی و کامل (Locative / Full Inversion)، عبارت مکانی یا صفت/وجه وصفی در ابتدا می‌آید و کل فعل اصلی پیش از فاعل قرار می‌گیرد (بدون فعل کمکی do!): On the hilltop stood an ancient observatory / Attached is the revised contract / Lying beneath the ruins were fragments of frescoes.",
    contrastAndExceptionsFa:
      "قانون طلایی Locative Inversion: اگر فاعل ضمیر شخصی باشد (he, she, it, they)، وارونگی رخ نمی‌دهد! (Here comes the bus — درست؛ Here it comes — درست؛ Here comes it — غلط!). این ساختار برای معرفی فاعلِ جدید و طولانی در پایان جمله (End-Focus) فوق‌العاده ادبی و مؤثر است.",
    examples: {
      affirmative: "Beyond the valley lay a cluster of stone cottages, and among them lived the last weaver.",
      negative: "Equally troubling was the agency's reluctance to release the raw data.",
      question: "Wait — why is 'Down came the rain' grammatical while 'Down came it' is not?",
      noteFa: "در مکاتبات رسمی، Attached is... / Enclosed are... نمونه‌های روزمرهٔ همین وارونگی کامل هستند.",
    },
    commonMistake: {
      wrong: "In the center of the square did stand a marble fountain. / Here comes he!",
      correct: "In the center of the square stood a marble fountain. / Here he comes!",
      reasonFa: "در locative inversion فعل کمکی did نمی‌آید و وقتی فاعل ضمیر است وارونگی انجام نمی‌شود.",
    },
    preTest: {
      promptEn: "Beneath the glossy surface of the report ___ several unresolved contradictions.",
      options: ["lies", "lie", "do lie", "lying"],
      correctIndex: 1,
      explanationFa: "فاعل واقعی در پایان جمله (several unresolved contradictions) جمع است، پس فعل جمع lie می‌آید.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جمله را با Locative Inversion ادبی‌تر کنید.",
        promptEn: "A towering cedar tree stood beside the old stone bridge.",
        answerEn: "Beside the old stone bridge stood a towering cedar tree.",
        hintFa: "عبارت مکانی + فعل اصلی + فاعل.",
      },
      {
        kind: "transform",
        instructionFa: "جمله را با Participle Fronting بازنویسی کنید.",
        promptEn: "Three rare letters were hidden inside the drawer.",
        answerEn: "Hidden inside the drawer were three rare letters.",
        hintFa: "Hidden inside the drawer + were + subject.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Standing near the podium was two Nobel laureates.",
        correct: "Standing near the podium were two Nobel laureates.",
        reasonFa: "فاعل (two Nobel laureates) جمع است، پس were لازم است.",
      },
      {
        wrong: "Out of the shadows stepped he silently.",
        correct: "Out of the shadows he stepped silently.",
        reasonFa: "وقتی فاعل ضمیر شخصی (he) است، وارونگی مکانی انجام نمی‌شود.",
      },
    ],
    productionPromptFa:
      "۵ جمله با ترتیب نشان‌دار بنویسید شامل ۲ locative inversion، ۱ participle/adjective fronting (Equally vital is...)، ۱ ایمیل رسمی با Attached/Enclosed و ۱ نمونه با فاعل ضمیری بدون وارونگی.",
    finalRecallPromptFa:
      "تفاوت Subject-Auxiliary Inversion با Full/Locative Inversion و محدودیت فاعل ضمیری را توضیح دهید.",
  },
  {
    id: "c2-05",
    level: "C2",
    lessonNumber: 5,
    globalNumber: 104,
    titleFa: "تأکید و بلاغت دستوری",
    titleEn: "Grammatical Rhetoric: Advanced Clefts, Rhetorical Questions & Symmetry",
    subtopics: [
      "cleft و pseudo-cleft پیشرفته",
      "extraposition",
      "rhetorical questions",
      "parallel structures",
      "ساختارهای تکراری و متقارن",
      "استفاده از دستور برای برجسته‌کردن تضاد یا نتیجه",
    ],
    recommendedMinutes: 75,
    formulaEn: "It is not X, but rather Y, that... | Tricolon (3 parallel units) | Chiasmus (AB–BA) | Rhetorical Question",
    usageAndLimitsFa:
      "در سطح C2، دستور ابزار بلاغت و اقناع می‌شود. ترکیب It-cleft متضاد (It is not talent alone, but sustained discipline, that yields mastery)، تقارن سه‌گانه (tricolon) و پرسش بلاغی (rhetorical question) به سخنرانی و جستار قدرت اثرگذاری می‌دهند.",
    contrastAndExceptionsFa:
      "تفاوت Cleft ساده با Reverse Pseudo-Cleft برای پیوند به جملهٔ قبل: 'That is precisely what the data fails to capture.' همچنین در تکرار متقارن (anaphora: We must question..., we must test..., we must verify...) باید ریتم و فرم دستوری هر سه واحد یکسان بماند.",
    examples: {
      affirmative: "It is not the scale of the setback, but the speed of our recovery, that defines resilience.",
      negative: "Who among us can honestly claim that unchecked convenience carries no hidden cost?",
      question: "Ask not merely what a tool saves in minutes, but what it alters in attention.",
      noteFa: "تضاد تقارنی (antithesis) در دو بند هم‌وزن یکی از ماندگارترین ساختارهای بلاغی انگلیسی است.",
    },
    commonMistake: {
      wrong: "It is not speed, but being accurate, that matters most. (شکست تقارن)",
      correct: "It is not speed, but accuracy, that matters most.",
      reasonFa: "در تضاد بلاغی، هم‌وزنی کامل دستوری (اسم در برابر اسم: speed vs. accuracy) تأثیر جمله را چندبرابر می‌کند.",
    },
    preTest: {
      promptEn: "Which sentence best uses symmetrical antithesis and cleft focus?",
      options: [
        "It's not about having lots of data, it's when you interpret it well.",
        "It is not the abundance of data, but the rigor of its interpretation, that drives insight.",
        "Data is abundant, and also interpreting it rigorously is driving insight.",
        "What drives insight is not data being abundant but interpretation.",
      ],
      correctIndex: 1,
      explanationFa: "توازن کامل میان the abundance of data و the rigor of its interpretation درون یک It-cleft.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جمله را با It is not X, but Y, that... بازنویسی کنید (با تقارن اسمی).",
        promptEn: "Consistent practice matters more than occasional inspiration.",
        answerEn: "It is not occasional inspiration, but consistent practice, that matters most.",
        hintFa: "هر دو طرف ساختار (adjective + noun) باشند.",
      },
      {
        kind: "transform",
        instructionFa: "ادعای زیر را به یک پرسش بلاغی اثرگذار تبدیل کنید.",
        promptEn: "No serious researcher would ignore contradictory evidence.",
        answerEn: "What serious researcher would willingly ignore contradictory evidence?",
        hintFa: "سؤال بلاغی که پاسخش بدیهی (هیچ‌کس) است.",
      },
    ],
    errorCorrections: [
      {
        wrong: "The policy must be clear, fair, and people should be able to enforce it.",
        correct: "The policy must be clear, fair, and enforceable.",
        reasonFa: "حفظ tricolon متقارن (سه صفت هم‌شکل: clear, fair, enforceable).",
      },
      {
        wrong: "It was not only her eloquence, but also that she prepared thoroughly, which won the debate.",
        correct: "It was not only her eloquence, but also her thorough preparation, that won the debate.",
        reasonFa: "موازی‌سازی دو گروه اسمی + استفاده از that در It-cleft.",
      },
    ],
    productionPromptFa:
      "پاراگرافی ۱۰۰ کلمه‌ای برای آغاز یک سخنرانی یا مقالهٔ تحلیلی بنویسید شامل یک It is not X, but Y, that...، یک tricolon متقارن و یک rhetorical question.",
    finalRecallPromptFa:
      "چگونگی ترکیب Cleft، تقارن دستوری (tricolon/antithesis) و پرسش بلاغی برای اثرگذاری در نوشتار C2 را توضیح دهید.",
  },
  {
    id: "c2-06",
    level: "C2",
    lessonNumber: 6,
    globalNumber: 105,
    titleFa: "بندهای غیرصرفی و ساختارهای فشرده",
    titleEn: "Compressed Non-Finite Clauses & Meaning-Preserving Expansion",
    subtopics: [
      "absolute clauses",
      "perfect participle clauses",
      "dangling modifiers",
      "کنترل فاعل در بندهای غیرصرفی",
      "تفاوت ساختارهای reduced و full clauses",
      "کاهش یا گسترش جمله بدون تغییر معنا",
    ],
    recommendedMinutes: 90,
    multiSessionRecommended: true,
    formulaEn: "Full ↔ Compressed: 'Since the funds had been exhausted...' ↔ 'Funds exhausted,...' | 'If one assumes...' ↔ 'Assuming...'",
    usageAndLimitsFa:
      "مهارت واقعی C2 تنها فشرده‌سازی نیست، بلکه توانایی رفت‌وبرگشت بی‌نقص بین بند کامل (full finite clause) و بند فشرده (non-finite / absolute / verbless) بدون تغییر ظریف‌ترین لایهٔ معنا یا ایجاد ابهام است.",
    contrastAndExceptionsFa:
      "برخی بندهای کوتاه‌شده معنای دوپهلو دارند: 'Having lost the match, he left early' ممکن است هم علت (Because) و هم توالی زمانی (After) باشد؛ اگر در متن حقوقی یا علمی به دقت تک‌معنایی نیاز دارید، بهتر است پیونددهنده را حفظ کنید (After losing... / Because he had lost...).",
    examples: {
      affirmative: "Her credentials verified and the grant approved, Dr. Naderi launched the field study.",
      negative: "Unwilling to compromise on accuracy, yet pressed for time, the editors adopted a two-tier review.",
      question: "When does retaining a subordinator (e.g., 'While acknowledging...') prevent ambiguity?",
      noteFa: "تأکید بر منفی در perfect participle: Not having been notified in advance, they were caught off guard.",
    },
    commonMistake: {
      wrong: "Having been built in 1890, the curator restored the pavilion. / Speaking of budgets, the new printer arrived.",
      correct: "Having been built in 1890, the pavilion required careful restoration by the curator.",
      reasonFa: "موزه‌دار در سال ۱۸۹۰ ساخته نشده! فاعل بند اصلی باید the pavilion باشد.",
    },
    preTest: {
      promptEn: "Which sentence compresses two background facts cleanly using a double absolute clause?",
      options: [
        "The lights dimmed and the curtain rising, fell silent the hall.",
        "The lights dimmed and the curtain rising, the hall fell silent.",
        "Dimming the lights and rising the curtain, the hall fell silent.",
        "Having dimmed the lights, the curtain rose and the hall fell silent.",
      ],
      correctIndex: 1,
      explanationFa: "هر دو بند مطلق فاعل مستقل خود را دارند (The lights dimmed / the curtain rising) و هیچ dangling modifier رخ نداده است.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جملهٔ فشرده را بدون تغییر معنا به بند کامل (Full clause) گسترش دهید.",
        promptEn: "Stripped of its subsidies, the plant could no longer compete.",
        answerEn: "Once/Because it was stripped of its subsidies, the plant could no longer compete.",
        hintFa: "افزودن پیونددهندهٔ دقیق + فاعل + فعل مجهول.",
      },
      {
        kind: "transform",
        instructionFa: "خطای dangling modifier را اصلاح کنید.",
        promptEn: "To verify the hypothesis, three independent trials were run.",
        answerEn: "To verify the hypothesis, the researchers ran three independent trials.",
        hintFa: "فاعل بند اصلی باید انجام‌دهندهٔ فعل مصدر (to verify) باشد.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Written in dense prose, I struggled to follow the preface.",
        correct: "Written in dense prose, the preface was difficult for me to follow.",
        reasonFa: "نویسنده با نثر سنگین نوشته نشده؛ فاعل اصلی باید the preface باشد.",
      },
      {
        wrong: "All factors considering, the merger proved beneficial.",
        correct: "All factors considered, the merger proved beneficial.",
        reasonFa: "عوامل بررسی «شده‌اند» (مجهول → considered).",
      },
    ],
    productionPromptFa:
      "۳ جملهٔ پیچیدهٔ کامل بنویسید و هرکدام را به نسخهٔ فشردهٔ non-finite/absolute تبدیل کنید؛ سپس یک جملهٔ دارای dangling modifier بسازید و خودتان اصلاحش کنید.",
    finalRecallPromptFa:
      "چه زمانی باید پیونددهنده را در بند کوتاه‌شده حفظ کرد و چگونه یک dangling infinitive (مثل To verify...) را اصلاح می‌کنیم؟",
  },
  {
    id: "c2-07",
    level: "C2",
    lessonNumber: 7,
    globalNumber: 106,
    titleFa: "الگوهای پیچیدهٔ infinitive و gerund",
    titleEn: "Complex Non-Finite Complementation, Raising & Control",
    subtopics: [
      "تفاوت‌های معنایی ظریف در verb complementation",
      "raising و control",
      "infinitive با فاعل مستقل",
      "perfect و passive non-finite forms",
      "الگوهای چندمکملی",
      "انتخاب الگو بر اساس معنی و سبک",
    ],
    recommendedMinutes: 90,
    formulaEn: "For + NP + to-V1 (independent subject) | Raising: She seems/is likely to... | Tough-movement: This draft is hard to follow",
    usageAndLimitsFa:
      "ساختار for + subject + to-infinitive به مصدر فاعل مستقل می‌دهد و می‌تواند در جایگاه فاعل، مکمل یا صفت بنشیند (For the treaty to succeed, all signatories must comply). همچنین تمایز raising (He seems to be calm = It seems that he is calm) و control (He tried to be calm ≠ *It tried that he is calm) عمق درک نحوی شما را نشان می‌دهد.",
    contrastAndExceptionsFa:
      "در ساختار Tough-movement (The problem is easy to solve) مفعولِ مصدر (it) هرگز در پایان تکرار نمی‌شود! (The problem is easy to solve it — غلط!). همچنین تفاوت ظریف: I'd prefer to stay vs. I'd prefer it if you stayed vs. I'd prefer you to stay.",
    examples: {
      affirmative: "For a consensus to emerge, both sides must be willing to concede minor points.",
      negative: "This clause is remarkably difficult to interpret without historical context.",
      question: "Did she happen to mention whether the manuscript is ready to be typeset?",
      noteFa: "تفاوت سبکی: Too much was left unsaid for the reconciliation to feel genuine.",
    },
    commonMistake: {
      wrong: "That article was impossible to summarize it in one paragraph. / To him win was unexpected.",
      correct: "That article was impossible to summarize in one paragraph. / For him to win was unexpected.",
      reasonFa: "در ساختار صفت + مصدر (tough-movement) ضمیر it حذف می‌شود و فاعل مستقل مصدر با For + مفعول می‌آید.",
    },
    preTest: {
      promptEn: "___ the initiative to gain traction, local educators must be involved from day one.",
      options: ["To", "For", "That", "With"],
      correctIndex: 1,
      explanationFa: "برای دادن فاعل مستقل (the initiative) به مصدر هدف (to gain)، ساختار For + NP + to-V1 به کار می‌رود.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جمله را با ساختار For + NP + to-infinitive در ابتدا بازنویسی کنید.",
        promptEn: "It was unusual that the committee reversed its own ruling.",
        answerEn: "For the committee to reverse its own ruling was unusual.",
        hintFa: "For + the committee + to reverse...",
      },
      {
        kind: "choice",
        instructionFa: "کدام جمله از نظر الگوی tough-movement صحیح است؟",
        promptEn: "Choose the grammatically accurate sentence:",
        options: [
          "The manual is hard to navigate it.",
          "The manual is hard to navigate.",
          "The manual is hard for navigating it.",
          "It is hard the manual to navigate.",
        ],
        answerEn: "The manual is hard to navigate.",
        hintFa: "مفعول در جایگاه فاعل نشسته پس ضمیر it دوباره نمی‌آید.",
      },
    ],
    errorCorrections: [
      {
        wrong: "She is pleasant to work with her.",
        correct: "She is pleasant to work with.",
        reasonFa: "در ساختار صفت + مصدر، ضمیر مفعولی تکراری (her) در پایان حذف می‌شود.",
      },
      {
        wrong: "He was eager for starting before the others arrived.",
        correct: "He was eager to start before the others arrived.",
        reasonFa: "صفت eager با مصدر با to همراه می‌شود (یا eager for someone to start).",
      },
    ],
    productionPromptFa:
      "۵ جملهٔ C2 بسازید شامل For + NP + to-V1 (در نقش فاعل و هدف)، یک tough-movement با حرف اضافه (easy to deal with)، یک raising verb (happen/turn out to) و یک passive perfect non-finite.",
    finalRecallPromptFa:
      "تفاوت raising و control، ساختار For + NP + to-V1 و دلیل حذف ضمیر پایانی در tough-movement را توضیح دهید.",
  },
  {
    id: "c2-08",
    level: "C2",
    lessonNumber: 8,
    globalNumber: 107,
    titleFa: "گروه اسمی بسیار پیچیده",
    titleEn: "Hyper-Dense Noun Phrases, Noun Complements & Layered Modification",
    subtopics: [
      "nominalisation پیشرفته",
      "multiple layers of modification",
      "appositive structures",
      "noun complements",
      "post-modifying clauses",
      "فشرده‌سازی اطلاعات در نوشتار رسمی",
      "تبدیل ساختارهای فعلی به گروه‌های اسمی دقیق",
    ],
    recommendedMinutes: 90,
    formulaEn: "Noun Complement Clause (that ≠ relative!): the claim/assumption/fact THAT + complete clause",
    usageAndLimitsFa:
      "در سطح C2 تمایز بین «بند متمم اسم» (noun complement clause) و «بند موصولی» (relative clause) حیاتی است: در 'the claim that the fund collapsed'، بندِ پس از that یک جملهٔ کامل است و that قابل جایگزینی با which نیست! در حالی که در 'the claim that/which he made'، جای مفعول خالی است و بند موصولی است.",
    contrastAndExceptionsFa:
      "توانایی ساخت و رمزگشایی گروه‌های اسمی چندلایه (مثلاً: 'the committee's belated recognition of the need for independent oversight') اساس نوشتار اجرایی، حقوقی و پژوهشی است؛ اما همیشه مراقب تعادل بین چگالی اطلاعات و شفافیت فاعل-فعل باشید.",
    examples: {
      affirmative: "The widely held assumption that automation inevitably eliminates net employment has been challenged by recent labor studies.",
      negative: "There is little evidence to support the contention that the two phenomena are causally linked.",
      question: "Why cannot 'which' replace 'that' in 'the belief that language shapes thought'?",
      noteFa: "اسامی متمم‌پذیر کلیدی C2: contention، premise، assertion، assumption، realization، likelihood، prospect (of + V-ing / that...).",
    },
    commonMistake: {
      wrong: "The fact which she resigned surprised no one. / The prospect to expand abroad excited investors.",
      correct: "The fact that she resigned surprised no one. / The prospect of expanding abroad excited investors.",
      reasonFa: "بند متمم اسم فقط با that می‌آید (نه which) و prospect با of + V-ing همراه است.",
    },
    preTest: {
      promptEn: "In which phrase can 'that' NOT be replaced by 'which'?",
      options: [
        "the policy that the senate passed",
        "the rumor that the merger failed",
        "the report that she cited",
        "the flaw that the audit revealed",
      ],
      correctIndex: 1,
      explanationFa: "در the rumor that the merger failed، بند دوم کامل است (noun complement clause) پس فقط that مجاز است.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جملهٔ دو‌بندی را با noun complement clause و nominalisation فشرده کنید.",
        promptEn: "Critics argue that the subsidy distorts prices, and this has delayed approval.",
        answerEn: "The contention that the subsidy distorts prices has delayed approval.",
        hintFa: "The contention/argument that...",
      },
      {
        kind: "fill",
        instructionFa: "با that یا of کامل کنید.",
        promptEn: "The likelihood ___ the treaty will be amended is slim, as is the prospect ___ securing unanimous consent.",
        answerEn: "that / of",
        hintFa: "likelihood + that-clause و prospect + of + V-ing.",
      },
    ],
    errorCorrections: [
      {
        wrong: "The idea which languages evolve randomly is unsupported.",
        correct: "The idea that languages evolve randomly is unsupported.",
        reasonFa: "بند متممِ idea فقط با that پیوند می‌خورد نه which.",
      },
      {
        wrong: "Her refusal of answering the question raised eyebrows.",
        correct: "Her refusal to answer the question raised eyebrows.",
        reasonFa: "اسم refusal همانند فعل refuse با مصدر با to می‌آید.",
      },
    ],
    productionPromptFa:
      "۳ جملهٔ سطح C2 با گروه‌های اسمی چندلایه بنویسید که شامل دو noun complement clause (assumption/contention/premise that...) و یک اسم همراه با of + gerund (prospect of...) باشد.",
    finalRecallPromptFa:
      "آزمون تشخیص noun complement clause از relative clause را با دو مثال دقیق توضیح دهید.",
  },
  {
    id: "c2-09",
    level: "C2",
    lessonNumber: 9,
    globalNumber: 108,
    titleFa: "ظرافت‌های حروف تعریف و ارجاع",
    titleEn: "Subtle Definiteness, Reference & Institutional Zero Article",
    subtopics: [
      "generic reference",
      "specific و non-specific reference",
      "zero article در ساختارهای خاص",
      "reference با تعیین‌کننده‌ها",
      "کاربرد اسم‌ها در مفهوم نهادی و عمومی",
      "تفاوت در اشارهٔ مشخص، نامشخص و کلی",
    ],
    recommendedMinutes: 75,
    formulaEn: "Paired Zero Article: hand in hand / from dusk till dawn | Role/Title without article: elected chair / as spokesperson | Emphatic 'the' (/ðiː/)",
    usageAndLimitsFa:
      "در سطح C2 کنترل حروف تعریف به ریزه‌کاری‌هایی مانند حذف حرف تعریف در جفت‌های موازی (arm in arm, face to face, from cover to cover)، در مناصب یگانه پس از افعال انتصاب (She was appointed chief economist / elected president)، و تفاوت ارجاع مشخص در برابر نامشخصِ جملهٔ واحد می‌رسد.",
    contrastAndExceptionsFa:
      "مثال کلاسیک تفاوت specific و non-specific: 'She wants to marry a musician' می‌تواند به معنای یک نوازندهٔ خاص باشد (specific: who lives in Vienna) یا هر فردی با این شغل (non-specific: any musician). همچنین کاربرد the تأکیدی (تلفظ /ðiː/): 'Is he THE Dr. Ahmadi?' (همان دکتر احمدی مشهور؟).",
    examples: {
      affirmative: "Appointed chief editor at thirty, she rebuilt the journal from scratch, working day and night.",
      negative: "In court, truth and procedure do not always march hand in hand.",
      question: "Did the board elect him chair, or is he merely acting as interim spokesperson?",
      noteFa: "حذف حرف تعریف پس از as برای نقش موقت/تک‌منصبه (as chair) در برابر a برای یکی از چند نفر (as a consultant).",
    },
    commonMistake: {
      wrong: "They elected her the president of the association. / They walked the arm in the arm.",
      correct: "They elected her president of the association. / They walked arm in arm.",
      reasonFa: "پس از elect/appoint برای منصب یگانه و در جفت‌های ثابت موازی حرف تعریف حذف می‌شود.",
    },
    preTest: {
      promptEn: "After ten years at the institute, Dr. Kazemi was appointed ___.",
      options: ["a dean of the faculty", "dean of the faculty", "the a dean of faculty", "deans of the faculty"],
      correctIndex: 1,
      explanationFa: "برای منصب یگانه (dean of the faculty) پس از appoint حرف تعریف معمولاً حذف می‌شود.",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "تفاوت معنایی a/the/Ø را تشخیص دهید: کدام جمله نشان می‌دهد گوینده صرفاً در حال بازدید از ساختمان است نه درمان؟",
        promptEn: "Identify the sentence where the speaker is a visitor, not a patient:",
        options: [
          "He is still in hospital recovering.",
          "She went to the hospital to drop off some books.",
          "They stayed in bed until noon.",
          "The witness appeared in court.",
        ],
        answerEn: "She went to the hospital to drop off some books.",
        hintFa: "در انگلیسی بریتانیایی و کاربرد نهادی، the hospital به ساختمان فیزیکی اشاره دارد.",
      },
      {
        kind: "fill",
        instructionFa: "جمله‌های زیر را با a، the یا Ø کامل کنید.",
        promptEn: "We reviewed the draft from ___ start to ___ finish, and she served as ___ lead counsel.",
        answerEn: "Ø / Ø / Ø",
        hintFa: "جفت موازی (from start to finish) و منصب یگانه پس از as.",
      },
    ],
    errorCorrections: [
      {
        wrong: "The book was translated from the Persian into the English.",
        correct: "The book was translated from Persian into English. (or from the Persian language)",
        reasonFa: "نام زبان‌ها بدون کلمهٔ language حرف تعریف نمی‌گیرند.",
      },
      {
        wrong: "He read the contract from the cover to the cover.",
        correct: "He read the contract from cover to cover.",
        reasonFa: "در عبارت‌های جفتی موازی (cover to cover, door to door) حرف تعریف حذف می‌شود.",
      },
    ],
    productionPromptFa:
      "۵ جملهٔ C2 بنویسید شامل یک منصب یگانه بدون حرف تعریف (appointed/elected)، دو عبارت جفتی با zero article (face to face / from cover to cover)، یک کاربرد the تأکیدی و مقایسهٔ specific/non-specific.",
    finalRecallPromptFa:
      "سه موقعیت حذف حرف تعریف در سطح C2 (مناصب یگانه، جفت‌های موازی و کارکرد نهادی) را توضیح دهید.",
  },
  {
    id: "c2-10",
    level: "C2",
    lessonNumber: 10,
    globalNumber: 109,
    titleFa: "منفی‌سازی و دامنهٔ منفی",
    titleEn: "Scope of Negation, Negative Polarity Items & Litotes",
    subtopics: [
      "scope of negation",
      "negative polarity items",
      "no، not، none و neither",
      "hardly، scarcely و barely",
      "محدودیت کاربرد any و ever",
      "تفاوت معنایی و سبکی ساختارهای منفی",
    ],
    recommendedMinutes: 75,
    formulaEn: "Scope Shift: 'I didn't leave because I was angry' (2 readings!) | Transferred Negation: 'I don't think he'll come' | NPIs: at all, lift a finger, ever, yet, budge an inch",
    usageAndLimitsFa:
      "«دامنهٔ منفی» (Scope of Negation) مشخص می‌کند دقیقاً کدام بخش از جمله منفی شده است! مقایسه کنید: 'I deliberately didn't reply' (عمداً پاسخ ندادم) در برابر 'I didn't deliberately offend him' (عمداً نبود). اقلام قطبیت منفی (NPIs) مانند ever، at all، in the least، lift a finger و until فقط در محیط‌های منفی، نیمه‌منفی (hardly, seldom, without) یا پرسشی ظاهر می‌شوند.",
    contrastAndExceptionsFa:
      "نفی انتقالی (Transferred Negation): در انگلیسی طبیعی با افعال think, believe, suppose, seem نفی به بند اول منتقل می‌شود (I don't suppose they've finished — بسیار طبیعی‌تر از I suppose they haven't finished). همچنین لیتوتس (Litotes / منفیِ دوگانهٔ بلاغی) مثل 'not uncommon' یا 'not without merit' برای احتیاط و تواضع علمی عالی است.",
    examples: {
      affirmative: "Her argument is not without merit, though scarcely anyone noticed the underlying flaw.",
      negative: "He didn't so much as glance at the footnote, nor did he budge an inch during talks.",
      question: "Did she ever say anything remotely resembling a concession?",
      noteFa: "تفاوت ظریف: 'I didn't go because of the rain' (با مکث قبل از because: نرفتم، و علتش باران بود؛ بدون مکث: رفتم، اما نه به خاطر باران!).",
    },
    commonMistake: {
      wrong: "He lifted a finger to help us! (در جملهٔ مثبت) / She didn't hardly sleep last night.",
      correct: "He didn't lift a finger to help us! / She hardly slept last night.",
      reasonFa: "lift a finger یک NPI است که در بافت منفی کار می‌کند و hardly خودش نیمه‌منفی است.",
    },
    preTest: {
      promptEn: "Which sentence correctly uses a Negative Polarity Item (NPI) in a semi-negative environment?",
      options: [
        "He was very happy in the least.",
        "She seldom, if ever, misses a deadline.",
        "They haven't barely finished the audit.",
        "We ever agreed to those terms.",
      ],
      correctIndex: 1,
      explanationFa: "seldom بافت نیمه‌منفی ایجاد می‌کند که با NPI مثل ever کاملاً سازگار است.",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "تفاوت دامنهٔ نفی: کدام جمله به معنای «او عمداً از تماس خودداری کرد» است؟",
        promptEn: "Select the sentence meaning 'She chose on purpose NOT to call':",
        options: [
          "She didn't intentionally call him.",
          "She intentionally didn't call him.",
          "She hardly called him intentionally.",
          "She called him not intentionally.",
        ],
        answerEn: "She intentionally didn't call him.",
        hintFa: "intentionally خارج از دامنهٔ didn't قرار گرفته است.",
      },
      {
        kind: "transform",
        instructionFa: "جمله را با Litotes (منفی دوگانهٔ بلاغی) محتاطانه‌تر کنید.",
        promptEn: "Such delays are fairly common in international shipping.",
        answerEn: "Such delays are not uncommon in international shipping.",
        hintFa: "common → not uncommon.",
      },
    ],
    errorCorrections: [
      {
        wrong: "I couldn't barely hear the speaker from the back row.",
        correct: "I could barely hear the speaker from the back row.",
        reasonFa: "barely خود بار منفی دارد و با couldn't دو منفی نادرست می‌سازد.",
      },
      {
        wrong: "The plan wasn't completely not feasible.",
        correct: "The plan was not entirely unfeasible. (یا ساده‌تر: The plan was partly feasible.)",
        reasonFa: "در لیتوتس از پیشوند منفی (unfeasible / uncommon) استفاده می‌شود نه دو not کنار هم.",
      },
    ],
    productionPromptFa:
      "۵ جملهٔ C2 بسازید شامل یک تضاد scope of negation، دو NPI در محیط منفی/نیمه‌منفی (seldom if ever / not in the least / lift a finger)، یک transferred negation و یک litotes (not without / not uncommon).",
    finalRecallPromptFa:
      "مفهوم Scope of Negation، اقلام NPI و کارکرد بلاغی Litotes را با مثال از حافظه توضیح دهید.",
  },
  {
    id: "c2-11",
    level: "C2",
    lessonNumber: 11,
    globalNumber: 110,
    titleFa: "ساختارهای حذف‌شده و جمله‌های ناقص",
    titleEn: "Stylistic Fragments, Verbless & Elliptical Clauses",
    subtopics: [
      "verbless clauses",
      "elliptical clauses",
      "fragment sentences",
      "حذف فعل کمکی",
      "حذف در پاسخ‌ها و مکالمه",
      "تفاوت حذف دستوری مجاز با جملهٔ ناقصِ نادرست",
    ],
    recommendedMinutes: 75,
    formulaEn: "Intentional Stylistic Fragment (rhythm/punch) ≠ Accidental Fragment (broken syntax) | Verbless Concession: 'If somewhat dated, the text remains vital.'",
    usageAndLimitsFa:
      "در سطوح پایین به زبان‌آموز گفته می‌شود هرگز fragment ننویسد؛ در C2 یاد می‌گیرید چه زمانی یک fragment عمدی در جستار، روزنامه‌نگاری یا روایت اثر بلاغی قدرتمندی می‌سازد ('The outcome? Unprecedented.') و چه زمانی صرفاً خطای نگارشی است.",
    contrastAndExceptionsFa:
      "در بندهای بی‌فعل رسمی (verbless clauses)، کلمهٔ if می‌تواند معنای «هرچند / اگرچه» بدهد: 'The report is thorough, if slightly repetitive.' همچنین حذف در مقایسه‌ها و ساختارهای as-clause: 'As expected, ... / When in doubt, ... / If necessary, ...'.",
    examples: {
      affirmative: "The design is bold, if slightly unconventional. Its impact? Immediate and lasting.",
      negative: "However well-intentioned, hasty reforms rarely endure.",
      question: "Why is 'Which caused a delay.' an error in an academic paper, whereas 'Not a single objection.' works in journalism?",
      noteFa: "تفاوت کلیدی: fragment عمدی برای تأکید کوتاه و آگاهانه است و معنای کامل دارد؛ fragment اشتباهی معمولاً بند وابستهٔ رهاشده (Which... / Because...) است.",
    },
    commonMistake: {
      wrong: "The study surveyed 400 teachers. Which revealed a major gap in training. (خطای fragment)",
      correct: "The study surveyed 400 teachers, which revealed a major gap in training.",
      reasonFa: "بند موصولی جمله‌ای (, which...) نباید با نقطه از جملهٔ پیشین جدا شود.",
    },
    preTest: {
      promptEn: "In 'Her tone was polite, if somewhat distant', what does 'if' mean?",
      options: ["On condition that", "Although / albeit", "Whether", "Because"],
      correctIndex: 1,
      explanationFa: "در بند بی‌فعل (if + صفت/قید)، کلمهٔ if معنای امتیازدهی (although / albeit) دارد.",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "کدام گزینه یک بند بی‌فعل رسمیِ دقیق با albeit است؟",
        promptEn: "Select the accurate sentence with 'albeit':",
        options: [
          "They succeeded, albeit it took three attempts.",
          "They succeeded, albeit after three attempts.",
          "Albeit they tried hard, they failed.",
          "They succeeded, albeit they were tired.",
        ],
        answerEn: "They succeeded, albeit after three attempts.",
        hintFa: "نکتهٔ مهم C2: پس از albeit بند کامل دارای فعل صرف‌شده نمی‌آید، بلکه فقط عبارت/صفت/قید (verbless) می‌آید!",
      },
      {
        kind: "transform",
        instructionFa: "fragment ناخواسته را به جملهٔ پیوستهٔ درست تبدیل کنید.",
        promptEn: "The lab upgraded its sensors. Resulting in far cleaner readings.",
        answerEn: "The lab upgraded its sensors, resulting in far cleaner readings.",
        hintFa: "جایگزینی نقطه با کاما پیش از participle.",
      },
    ],
    errorCorrections: [
      {
        wrong: "The update was effective, albeit it required a full reboot.",
        correct: "The update was effective, albeit requiring a full reboot. (or although it required...)",
        reasonFa: "پس از albeit بند کامل دارای فاعل و فعل صرف‌شده نمی‌آید؛ ساختار بی‌فعل یا participle می‌آید.",
      },
      {
        wrong: "Although thoroughly tested in simulations. The prototype failed outdoors.",
        correct: "Although thoroughly tested in simulations, the prototype failed outdoors.",
        reasonFa: "بند بی‌فعل وابسته باید با کاما به بند اصلی متصل شود نه نقطه.",
      },
    ],
    productionPromptFa:
      "۵ جمله بسازید شامل یک verbless clause با if (= although)، یک جملهٔ دقیق با albeit، یک حذف رسمی با However + adj، یک fragment بلاغی آگاهانه در یک متن مطبوعاتی و اصلاح یک fragment اشتباهی.",
    finalRecallPromptFa:
      "قاعدهٔ دقیق albeit، معنای امتیازدهی if در بند بی‌فعل و مرز بین fragment بلاغی و fragment غلط را توضیح دهید.",
  },
  {
    id: "c2-12",
    level: "C2",
    lessonNumber: 12,
    globalNumber: 111,
    titleFa: "انسجام و ارجاع پیشرفته",
    titleEn: "Advanced Cohesion: Anaphora, Cataphora & Reference Disambiguation",
    subtopics: [
      "anaphora و cataphora",
      "pronoun reference",
      "substitution",
      "ellipsis",
      "coordination و subordination",
      "correlative conjunctions",
      "جلوگیری از ابهام در ارجاع‌های چندگانه",
    ],
    recommendedMinutes: 75,
    formulaEn: "Anaphora (back-reference): The bill passed; it... | Cataphora (forward-reference): Before he spoke, the dean paused | the former / the latter / respectively",
    usageAndLimitsFa:
      "ارجاع پس‌نگر (anaphora) به عنصر قبلی اشاره می‌کند و ارجاع پیش‌نگر (cataphora) ابتدا ضمیر یا عبارت تعلیقی می‌آورد و سپس مرجع را فاش می‌کند ('Here is the irony: ...' / 'When she stepped onto the stage, Dr. Farahani...'). همچنین the former / the latter و respectively برای مدیریت دقیق دو یا چند مرجع هم‌زمان در متون تخصصی کلیدی‌اند.",
    contrastAndExceptionsFa:
      "قانون دقیق the former / the latter: فقط برای دقیقا دو مورد به کار می‌روند! برای سه مورد یا بیشتر باید از the first / the second / the last استفاده کنید. همچنین در respectively تعداد عناصر هر دو فهرست باید کاملاً برابر باشد.",
    examples: {
      affirmative: "Though it appeared modest at first glance, the amendment reshaped both tax law and local governance — affecting the former immediately and the latter over a decade.",
      negative: "To prevent ambiguity, avoid stacking three plural nouns before a single 'they'.",
      question: "In 'Exports to Germany and Japan rose by 8% and 12%, respectively', which country saw 12% growth?",
      noteFa: "Cataphora در مقدمهٔ مقالات و داستان‌ها کنجکاوی و شتاب روایی ایجاد می‌کند.",
    },
    commonMistake: {
      wrong: "We compared Python, Go, and Rust; the latter was the fastest. (وقتی سه مورد هست، the last دقیق‌تر است) / The managers told the interns that they would review their notes.",
      correct: "We compared Python, Go, and Rust; the last was the fastest. / The managers informed the interns that the notes would be reviewed by management.",
      reasonFa: "the latter برای جفت‌های دوتایی است و در ارجاع چندگانه، تغییر ساختار یا تکرار اسم کلیدی ابهام ضمیر را حذف می‌کند.",
    },
    preTest: {
      promptEn: "Which sentence demonstrates cataphoric (forward-looking) reference?",
      options: [
        "Dr. Omidi published the paper after she finished the trials.",
        "Before she even opened the envelope, Dr. Omidi knew the verdict.",
        "The verdict arrived late, and it surprised everyone.",
        "Two options exist; the latter is preferable.",
      ],
      correctIndex: 1,
      explanationFa: "ضمیر she پیش از معرفی مرجعش (Dr. Omidi) آمده است ← Cataphora.",
    },
    controlledPractice: [
      {
        kind: "fill",
        instructionFa: "با the former، the latter و respectively کامل کنید.",
        promptEn: "Between efficiency and equity, ___ prioritizes speed while ___ prioritizes fairness; their metrics are cost and access, ___.",
        answerEn: "the former / the latter / respectively",
        hintFa: "اولی = efficiency، دومی = equity، به ترتیب = respectively.",
      },
      {
        kind: "transform",
        instructionFa: "ابهام ضمیر they را در جملهٔ زیر برطرف کنید.",
        promptEn: "The auditors met with the directors after they discovered errors in the ledgers.",
        answerEn: "After discovering errors in the ledgers, the auditors met with the directors.",
        hintFa: "استفاده از بند غیرصرفی یا بازآرایی جایگاه فاعل.",
      },
    ],
    errorCorrections: [
      {
        wrong: "The proposals addressed speed, cost, and safety; the latter received the largest budget.",
        correct: "The proposals addressed speed, cost, and safety; the last (or safety) received the largest budget.",
        reasonFa: "در فهرست سه‌تایی به جای the latter از the last یا نام مستقیم استفاده می‌شود.",
      },
      {
        wrong: "Ali and Reza submitted two essays, scoring 90% respectively.",
        correct: "Ali and Reza submitted two essays, scoring 88% and 94%, respectively.",
        reasonFa: "respectively نیازمند دو مجموعهٔ هم‌اندازه است تا تناظر یک‌به‌یک برقرار شود.",
      },
    ],
    productionPromptFa:
      "پاراگرافی ۱۰۰ کلمه‌ای بنویسید شامل یک cataphora در جملهٔ آغازین، یک جفت the former / the latter و یک مقایسه با respectively بدون هیچ ابهام مرجع.",
    finalRecallPromptFa:
      "تفاوت anaphora و cataphora، محدودیت عددی the former/the latter و قاعدهٔ تقارن respectively را توضیح دهید.",
  },
  {
    id: "c2-13",
    level: "C2",
    lessonNumber: 13,
    globalNumber: 112,
    titleFa: "گرامر گفتاری و محاوره‌ای",
    titleEn: "Conversational Grammar: Discourse Markers, Tags & Non-Canonical Order",
    subtopics: [
      "discourse markers",
      "tails و tags",
      "dislocation",
      "non-canonical word order",
      "ساختارهای مکالمه‌ای و پاسخ‌های کوتاه",
      "تفاوت دستور معیار با گونه‌های گفتاری",
    ],
    recommendedMinutes: 75,
    formulaEn: "Same-polarity tag (interest/irony): 'So you're moving, are you?' | Discourse markers: mind you, come to think of it, be that as it may, as it were",
    usageAndLimitsFa:
      "در سطح C2 ظرافت‌های گرامر گفتاری بومی را نه تنها می‌فهمید بلکه آگاهانه در موقعیت مناسب به کار می‌برید: تگ‌های هم‌قطب (positive + positive: 'Oh, he said that, did he?' برای تعجب یا کنایه)، نشانگرهای گفتمانی تغییر مسیر (mind you، come to think of it، having said that) و پاسخ‌های کوتاه با فعل کمکی ('You did? / Wouldn't I just!').",
    contrastAndExceptionsFa:
      "تفاوت تگ هم‌قطب با تگ معمولی: 'You're leaving, aren't you?' (پرسش تأییدی خنثی) در برابر 'So you're leaving, are you?' (واکنش عاطفی: شگفتی، کنایه یا نتیجه‌گیری از حرف مخاطب). همچنین mind you (= هرچند باید بگویم که...) لحن گفت‌وگو را بسیار زنده و طبیعی می‌کند.",
    examples: {
      affirmative: "The café is tiny — great espresso, mind you. Come to think of it, it's open till midnight.",
      negative: "So they canceled the meeting without telling us, did they?",
      question: "Lovely weather we're having, isn't it? — Couldn't ask for better!",
      noteFa: "عبارت as it were (= به اصطلاح / گویی) در گفتار فرهیخته برای نرم کردن استعاره بسیار رایج است.",
    },
    commonMistake: {
      wrong: "Misreading 'Oh, you think that's easy, do you?' as a neutral question rather than a challenge/irony.",
      correct: "Recognize positive + positive tags as expressing surprise, skepticism, or playful challenge.",
      reasonFa: "درک بار کاربردشناختی (pragmatic force) تگ‌های هم‌قطب و discourse markers در شنیدار و مکالمهٔ C2 ضروری است.",
    },
    preTest: {
      promptEn: "Which discourse marker naturally introduces a qualifying afterthought in spoken English ('though I should add...')?",
      options: ["Therefore", "Mind you", "Inasmuch as", "Whereby"],
      correctIndex: 1,
      explanationFa: "mind you نشانگر گفتمانی محاوره‌ای بسیار طبیعی برای افزودن یک نکتهٔ تعدیل‌کننده است.",
    },
    controlledPractice: [
      {
        kind: "choice",
        instructionFa: "کارکرد عبارت 'Come to think of it' در مکالمه چیست؟",
        promptEn: "'Come to think of it, I haven't seen Nima since last Tuesday.'",
        options: [
          "Introducing a formal conclusion",
          "Signaling a sudden realization sparked by the conversation",
          "Expressing strict obligation",
          "Contradicting the previous speaker angrily",
        ],
        answerEn: "Signaling a sudden realization sparked by the conversation",
        hintFa: "به معنای «حالا که بهش فکر می‌کنم / راستی...».",
      },
      {
        kind: "fill",
        instructionFa: "تگ هم‌قطب (نشان‌دهندهٔ تعجب) را کامل کنید.",
        promptEn: "Oh, so you finished the entire marathon in under four hours, ___?",
        answerEn: "did you",
        hintFa: "جملهٔ مثبت + تگ مثبت (did you) برای شگفتی و تحسین.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Spoken response to 'I might move to Lisbon': 'You move?' (کم‌طبیعی)",
        correct: "Spoken response: 'Oh, you might, might you?' or 'Really? You are?'",
        reasonFa: "پاسخ‌های بازتابی (echo responses) در انگلیسی گفتاری بر فعل کمکی (might / are / did) تکیه دارند.",
      },
      {
        wrong: "Come to thinking of it, we should leave early.",
        correct: "Come to think of it, we should leave early.",
        reasonFa: "صورت ثابت اصطلاح Come to think of it (با مصدر ساده) است.",
      },
    ],
    productionPromptFa:
      "یک مکالمهٔ ۸ خطی طبیعی بین دو دوست بنویسید که شامل mind you، come to think of it، یک same-polarity tag، یک tail و یک echo response با فعل کمکی باشد.",
    finalRecallPromptFa:
      "کارکرد pragmatic تگ‌های هم‌قطب (positive+positive) و تفاوت ۴ نشانگر گفتمانی محاوره‌ای را توضیح دهید.",
  },
  {
    id: "c2-14",
    level: "C2",
    lessonNumber: 14,
    globalNumber: 113,
    titleFa: "تفاوت‌های گرامری در سبک و گونه‌های انگلیسی",
    titleEn: "Grammar Across Register, Mode & World Englishes (BrE vs. AmE)",
    subtopics: [
      "رسمی در برابر غیررسمی",
      "نوشتاری در برابر گفتاری",
      "تفاوت‌های رایج British و American English",
      "ساختارهای معیار و غیرمعیار",
      "کاربردهای منطقه‌ای و اجتماعی",
      "انتخاب آگاهانهٔ گونهٔ زبانی متناسب با مخاطب",
    ],
    recommendedMinutes: 75,
    formulaEn: "BrE vs AmE: Collective nouns (team are/is) | Present Perfect vs Past with just/already/yet | gotten vs got | on/at the weekend | in/on a street",
    usageAndLimitsFa:
      "در سطح C2 نه تنها تفاوت‌های دستوری انگلیسی بریتانیایی و آمریکایی را می‌شناسید، بلکه در یک متن واحد ثبات (consistency) را حفظ می‌کنید و متناسب با مخاطب (مقالهٔ آکسفورد، ایمیل تجاری نیویورک یا پادکست دوستانه) گونه و رجیستر مناسب را برمی‌گزینید.",
    contrastAndExceptionsFa:
      "تفاوت‌های گرامری کلیدی BrE vs. AmE: ۱) اسم جمعی: The government are (BrE رایج) vs. The government is (AmE معیار)؛ ۲) just/already/yet: در AmE با Past Simple نیز کاملاً معیار است (Did you eat yet?) در حالی که BrE بر Present Perfect تأکید دارد (Have you eaten yet?)؛ ۳) شکل سوم get: gotten (AmE) در برابر got (BrE)؛ ۴) mandative subjunctive (AmE غالب) در برابر should + V1 (BrE رایج)؛ ۵) حروف اضافه: at the weekend / different from-to (BrE) vs. on the weekend / different from-than (AmE).",
    examples: {
      affirmative: "AmE: 'The committee has already gotten the revised memo.' | BrE: 'The committee have already got the revised memo.'",
      negative: "Formal: 'Prior to submitting the application...' | Informal: 'Before you send in the form...'",
      question: "AmE: 'Did you see her yet?' | BrE: 'Have you seen her yet?'",
      noteFa: "نکتهٔ مهم: هر دو گونهٔ BrE و AmE کاملاً استانداردند؛ خطا در «مخلوط کردن بی‌نظم» آن‌ها در یک متن رسمی است!",
    },
    commonMistake: {
      wrong: "Mixing styles in one formal paper: 'The committee have gotten several emails at the weekend on Main Street.'",
      correct: "Consistent AmE: 'The committee has received several emails on the weekend.' / Consistent BrE: 'The committee have received several emails at the weekend.'",
      reasonFa: "حفظ ثبات گونهٔ زبانی (BrE یا AmE) و سطح رسمیت در سراسر یک سند رسمی نشانهٔ تسلط C2 است.",
    },
    preTest: {
      promptEn: "Which sentence is consistently written in standard British English?",
      options: [
        "The staff have already gotten their badges on the weekend.",
        "The staff have just received their badges at the weekend.",
        "Did you already check the timetable on the weekend?",
        "He was in the hospital from Monday through Friday.",
      ],
      correctIndex: 1,
      explanationFa: "تطابق جمع برای staff (have)، کاربرد Present Perfect با just و at the weekend همگی هم‌راستا با BrE هستند.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جملهٔ انگلیسی آمریکایی زیر را به معادل معیار انگلیسی بریتانیایی تبدیل کنید.",
        promptEn: "I just got back from the hospital, and my team has gotten the results on the weekend.",
        answerEn: "I have just got back from hospital, and my team have got the results at the weekend.",
        hintFa: "Present Perfect با just، حذف the در hospital (به‌عنوان بیمار)، got و at the weekend.",
      },
      {
        kind: "choice",
        instructionFa: "در انگلیسی آمریکایی کدام عبارت زمانی به معنای «از دوشنبه تا پایان جمعه (شامل جمعه)» است؟",
        promptEn: "The exhibition runs Monday ___ Friday.",
        options: ["through", "till to", "at", "along"],
        answerEn: "through",
        hintFa: "Monday through Friday در AmE کاملاً استاندارد و شفاف است (در BrE: Monday to Friday inclusive).",
      },
    ],
    errorCorrections: [
      {
        wrong: "Formal legal letter: 'Gonna need you to sign this ASAP.'",
        correct: "Formal legal letter: 'We would be grateful if you could sign and return this document at your earliest convenience.'",
        reasonFa: "تناسب رجیستر با مخاطب و ژانر متن.",
      },
      {
        wrong: "In AmE: 'He has got much better at chess.' (تفاوت معنایی ظریف در AmE: has got = دارد / has gotten = شده است)",
        correct: "In AmE: 'He has gotten much better at chess.' (برای تغییر وضعیت/شدن)",
        reasonFa: "در انگلیسی آمریکایی have got به معنای مالکیت و have gotten به معنای تغییر وضعیت یا دریافت است.",
      },
    ],
    productionPromptFa:
      "یک پیام ۵۰ کلمه‌ای دربارهٔ تغییرات یک پروژه را در دو نسخهٔ کاملاً هم‌ساز بنویسید: یک نسخه به استاندارد American English و یک نسخه به استاندارد British English.",
    finalRecallPromptFa:
      "پنج تفاوت دستوری واقعی بین انگلیسی بریتانیایی و آمریکایی (فراتر از املا و واژگان) را بدون جزوه بیان کنید.",
  },
  {
    id: "c2-15",
    level: "C2",
    lessonNumber: 15,
    globalNumber: 114,
    titleFa: "دستور و سبک‌شناسی",
    titleEn: "Grammar & Stylistics: Rhythm, Cadence & Syntactic Artistry",
    subtopics: [
      "asyndeton و polysyndeton",
      "parallelism و antithesis",
      "fronting برای اثر بلاغی",
      "ساختارهای فشرده و گسترده",
      "جمله‌بندی با ریتم و تأکید متفاوت",
      "اثر انتخاب‌های دستوری بر لحن و معنای متن",
    ],
    recommendedMinutes: 90,
    formulaEn: "Asyndeton (no conjunction: speed/punch): 'Veni, vidi, vici' | Polysyndeton (repeated 'and/or': weight/accumulation) | Periodic vs. Cumulative Sentence",
    usageAndLimitsFa:
      "در سبک‌شناسی (Stylistics)، ساختار دستوری مستقیماً ریتم، تنش و احساس متن را می‌سازد: حذف حروف ربط (asyndeton) شتاب و قاطعیت می‌دهد ('He entered, surveyed the hall, spoke.')؛ تکرار حروف ربط (polysyndeton) سنگینی، انبوهی یا فرسودگی را القا می‌کند ('rain and sleet and bitter wind'). جملهٔ تعلیقی (periodic) بند اصلی را تا پایان نگه می‌دارد تا تنش بسازد؛ جملهٔ انباشتی (cumulative) ابتدا ایدهٔ اصلی را می‌گوید و سپس لایه‌لایه جزئیات می‌افزاید.",
    contrastAndExceptionsFa:
      "تنوع در طول جمله (Sentence length variation) پس از یک جملهٔ بلندِ چندلایه، با یک جملهٔ کوتاهِ کوبنده ('It worked.') به نثر جان و موسیقی می‌دهد. ابزار سبک‌شناسی فقط وقتی می‌درخشد که به خدمت معنا باشد نه خودنمایی.",
    examples: {
      affirmative: "Through weeks of deadlock, through bitter winter nights, through dwindling reserves, the engineers persisted. And then the signal came.",
      negative: "She wanted neither applause nor titles nor ceremony — only clean data.",
      question: "How does shifting from polysyndeton ('dust and heat and silence') to asyndeton ('dust, heat, silence') change the pacing?",
      noteFa: "جملهٔ اول مثال بالا یک Periodic Sentence همراه با Anaphora است که با یک جملهٔ کوتاهِ رهایی‌بخش تمام می‌شود.",
    },
    commonMistake: {
      wrong: "Writing five consecutive 45-word periodic sentences in a row so the reader loses breath and focus.",
      correct: "Alternate complex periodic/cumulative sentences with crisp, short declarative sentences for cadence and clarity.",
      reasonFa: "تناسب ریتم و طول جمله کلید سبک‌شناسی حرفه‌ای است.",
    },
    preTest: {
      promptEn: "Which stylistic device is used in: 'We faced delays and shortages and skepticism and fatigue, yet we delivered'?",
      options: ["Asyndeton", "Polysyndeton", "Ellipsis", "Litotes"],
      correctIndex: 1,
      explanationFa: "تکرار عمدی حرف ربط and برای القای سنگینی و انبوهی موانع، Polysyndeton نام دارد.",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جمله را با Asyndeton کوبنده‌تر و سریع‌تر کنید.",
        promptEn: "The storm struck with fury, and it tore roofs away, and it toppled ancient pines.",
        answerEn: "The storm struck with fury, tore roofs away, toppled ancient pines.",
        hintFa: "حذف حروف ربط and بین بندهای هم‌پایه.",
      },
      {
        kind: "choice",
        instructionFa: "کدام جمله یک Periodic Sentence است (هستهٔ معنایی در پایان جمله فاش می‌شود)؟",
        promptEn: "Identify the periodic sentence:",
        options: [
          "The summit succeeded, bringing together forty nations and yielding a binding accord.",
          "Despite months of deadlock and fierce domestic opposition, the summit finally yielded a binding accord.",
          "The summit yielded a binding accord despite fierce opposition.",
          "Forty nations met at the summit, and they signed an accord.",
        ],
        answerEn: "Despite months of deadlock and fierce domestic opposition, the summit finally yielded a binding accord.",
        hintFa: "خواننده تا آخرین کلمات منتظر نتیجهٔ اصلی می‌ماند.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Overusing inverted fronting in a casual product FAQ: 'Rarely will you encounter, should you restart, a glitch.'",
        correct: "Clear product FAQ: 'If you restart the app, you will rarely encounter a glitch.'",
        reasonFa: "انتخاب سبک‌شناختی باید هم‌تراز با هدف و مخاطب متن باشد.",
      },
      {
        wrong: "Broken antithesis: 'To err is human; forgiving is what divine beings do.'",
        correct: "Balanced antithesis: 'To err is human; to forgive, divine.'",
        reasonFa: "موازی‌سازی دقیق (To err ... ; to forgive ...) به علاوهٔ حذف هوشمندانهٔ is.",
      },
    ],
    productionPromptFa:
      "پاراگرافی ۱۰۰ کلمه‌ای دربارهٔ یک موفقیت سخت بنویسید که شامل یک periodic sentence، یک asyndeton یا polysyndeton آگاهانه، یک antithesis متوازن و یک جملهٔ کوتاهِ پایانی برای تغییر ریتم باشد.",
    finalRecallPromptFa:
      "تفاوت asyndeton و polysyndeton و تفاوت periodic sentence با cumulative sentence را با مثال توضیح دهید.",
  },
  {
    id: "c2-16",
    level: "C2",
    lessonNumber: 16,
    globalNumber: 115,
    titleFa: "ویرایش و تسلط نهایی",
    titleEn: "Master Editing, Disambiguation & Structural Flexibility",
    subtopics: [
      "تشخیص خطاهای ظریف دستوری",
      "اصلاح ابهام ساختاری",
      "punctuation و sentence boundaries",
      "حفظ consistency در زمان و ضمیر",
      "کنترل ساختارهای پیچیده در نوشتار",
      "بازنویسی جمله با چند ساختار دستوری بدون تغییر پیام",
      "تشخیص تفاوت ساختار درست، طبیعی و مناسب بافت",
    ],
    recommendedMinutes: 90,
    multiSessionRecommended: true,
    formulaEn: "3-Tier Mastery Check: Grammatical (درست) → Idiomatic/Natural (طبیعی) → Contextually Optimal (مناسب بافت و مخاطب)",
    usageAndLimitsFa:
      "درس پایانی دوره (درس ۱۱۵ از ۱۱۵) شما را از «نویسندهٔ درست‌نویس» به «ویراستار مسلط» تبدیل می‌کند: توانایی تشخیص خطاهای بسیار ظریف (تطابق دوربرد، ابهام ساختاری، ناهماهنگی رجیستر)، بازنویسی یک پیام واحد با ۳ ساختار کاملاً متفاوت (ساده، فشردهٔ آکادمیک، تأکیدی/بلاغی) و انتخاب بهترین نسخه برای بافت مشخص.",
    contrastAndExceptionsFa:
      "یک جمله ممکن است از نظر کتاب گرامر ۱۰۰٪ «درست» باشد، اما «غیرطبیعی» (unidiomatic) یا «نامتناسب با بافت» باشد! ویرایش حرفه‌ای C2 همیشه هر سه لایه را می‌سنجد: ۱) دقت ساختاری و مرز جمله‌ها؛ ۲) شفافیت مرجع و رفع ابهام؛ ۳) هماهنگی زمان، ضمیر، گونهٔ زبانی و ریتم.",
    examples: {
      affirmative: "Same message, 3 registers: (1) 'Because costs rose, we scaled back.' → (2) 'Rising costs compelled a strategic retrenchment.' → (3) 'It was the surge in operating costs, rather than flagging demand, that prompted the scale-back.'",
      negative: "Ambiguous: 'Visiting relatives can be tiring.' → Clear: 'Having relatives visit us can be tiring.' / 'Going to visit relatives can be tiring.'",
      question: "Before finalizing any text, can you verify: subject-verb agreement across long NPs, tense/pronoun consistency, zero dangling modifiers, and register alignment?",
      noteFa: "تبریک! با تسلط واقعی بر این درس و اجرای تولید نوشتاری و گفتاری نهایی، چرخهٔ ۱۱۵ درسی از A1 تا C2 را به اوج رسانده‌اید.",
    },
    commonMistake: {
      wrong: "The committee reviewed the proposal submitted by the engineers who was concerned about latency, however, they didn't approve it yet.",
      correct: "The committee reviewed the proposal submitted by the engineers who were concerned about latency; however, it has not yet approved the plan.",
      reasonFa: "سه اصلاح هم‌زمان C2: تطابق who were با engineers، رفع comma splice پیش از however، و ثبات ضمیر مفرد it برای committee + زمان Present Perfect با yet.",
    },
    preTest: {
      promptEn: "Which sentence suffers from structural (syntactic) ambiguity?",
      options: [
        "The director praised the analyst who identified the billing error.",
        "We discussed the proposal with the lawyers from London who arrived early.",
        "She saw the man with the telescope.",
        "Having completed the audit, the board published its findings.",
      ],
      correctIndex: 2,
      explanationFa: "جملهٔ 'She saw the man with the telescope' ابهام ساختاری کلاسیک دارد (آیا او با تلسکوپ مرد را دید، یا مردی را دید که تلسکوپ در دست داشت؟).",
    },
    controlledPractice: [
      {
        kind: "transform",
        instructionFa: "جملهٔ زیر را به دو روش کاملاً متفاوت (۱: فشرده با nominalisation و ۲: تأکیدی با It-cleft) بدون تغییر پیام بازنویسی کنید.",
        promptEn: "Because the team communicated openly, they avoided a costly delay.",
        answerEn: "1) Open team communication prevented a costly delay. | 2) It was the team's open communication that prevented a costly delay.",
        hintFa: "تمرین انعطاف ساختاری (structural flexibility) در سطح C2.",
      },
      {
        kind: "transform",
        instructionFa: "ابهام ساختاری جملهٔ زیر را با بازآرایی رفع کنید (معنا: مدیر از طریق ایمیل استعفایش را اعلام کرد).",
        promptEn: "The manager announced he would resign in an email.",
        answerEn: "In an email, the manager announced that he would resign.",
        hintFa: "انتقال عبارت حرف‌اضافه‌ای in an email به کنار فعل announced.",
      },
    ],
    errorCorrections: [
      {
        wrong: "Neither the lead researcher nor her assistants was aware of the flaw, which they only discovered after the paper went to press, therefore a correction was issued.",
        correct: "Neither the lead researcher nor her assistants were aware of the flaw, which came to light only after the paper went to press; therefore, a correction was issued.",
        reasonFa: "تطابق فعل با نزدیک‌ترین فاعل (assistants → were) و رفع comma splice پیش از therefore.",
      },
      {
        wrong: "One should always double-check their citations before you submit a manuscript.",
        correct: "One should always double-check one's citations before submitting a manuscript. (or Writers should always double-check their citations before submitting...)",
        reasonFa: "ثبات ضمیر (pronoun consistency): پرش از one به their و سپس you در نوشتار رسمی غلط است.",
      },
    ],
    productionPromptFa:
      "پروژهٔ نهایی سطح C2 (۱۸۰ تا ۲۲۰ کلمه): یک متن تحلیلی یا سرمقالهٔ کوتاه بنویسید و سپس در یک بخش ویرایشی، دو جمله از متن خودتان را با ۲ ساختار دستوری دیگر (مثلاً وارونگی، بند مطلق یا Cleft) بازنویسی کنید و توضیح دهید چرا نسخهٔ نهایی طبیعی‌ترین و مناسب‌ترین انتخاب برای بافت متن است.",
    finalRecallPromptFa:
      "چک‌لیست ۵ مرحله‌ای ویرایش نهایی C2 (تطابق دوربرد، رفع ابهام، مرز جمله‌ها، ثبات زمان/ضمیر/گونه و انتخاب مناسب بافت) را بدون جزوه بیان کنید.",
  },
];
