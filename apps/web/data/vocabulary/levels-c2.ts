import type { VocabTopicSession } from "./types";

export const VOCAB_C2_TOPICS: VocabTopicSession[] = [
  {
    id: "c2-1-rhetoric-argumentation-nuance",
    level: "C2",
    topicNumber: 1,
    icon: "🗣️",
    titleEn: "Rhetoric, Argumentation and Nuance",
    titleFa: "بلاغت، استدلال و ظرافت معنایی",
    shortDescFa:
      "تسلط بر افعال و صفات بسیار دقیق استدلال، ارزیابی ادعاها، نقد مغالطه‌ها و تعدیل ظریف گزاره‌های علمی و تحلیلی",
    expectedOutcomeFa:
      "توانایی بیان و ارزیابی استدلال‌ها با دقت معنایی بسیار بالا.",
    reading: {
      titleEn: "The Discipline of Intellectual Precision in Public Argument",
      sourceNoteFa: "مقاله تحلیلی به سبک The Times Literary Supplement و نشریات نقد فکری (سطح C2)",
      paragraphsEn: [
        "Mature argumentation rarely unfolds as an all-or-nothing skirmish in which one side triumphs completely and the other collapses in defeat. Persuasive essayists know when to concede a valid counter-point without surrendering their overarching thesis, and when to qualify an ambitious generalization so that it remains intellectually tenable under scrutiny. By contrast, sweeping rhetoric built on ambiguous premises or fallacious leaps of logic may electrify a partisan crowd briefly, yet it seldom survives dispassionate examination.",
        "Equally decisive is knowing what evidence can legitimately bear. A meticulous critic does not attempt to refute an entire theory merely because a single dataset proves inconclusive; rather, she distinguishes between claims that independent studies corroborate and conclusions that remain wholly unwarranted. When researchers fail to substantiate bold causal assertions with transparent proof, they inadvertently undermine their own credibility far more severely than any external opponent could.",
        "Ultimately, what renders an argument genuinely compelling is not the volume of its certainty, but the exactitude of its calibration. Naming precisely where proof ends and conjecture begins—refusing both dogmatic overstatement and evasive vagueness—is the defining craft of C2-level prose."
      ],
      gistQuestionFa:
        "نویسنده چه تفاوتی میان بلاغت هیجانی و استدلال دقیق و قانع‌کننده قائل می‌شود و چرا پذیرشِ سنجیدهٔ محدودیت‌ها (concede و qualify) اعتبار نویسنده را افزایش می‌دهد؟"
    },
    listening: {
      titleEn: "Academic Colloquium: Evaluating a Contested Economic Thesis",
      instructionFa:
        "به گفت‌وگوی دو منتقد دانشگاهی درباره یک کتاب جنجالی گوش دهید و به تمایز دقیق concede/acknowledge، refute/rebut و substantiate/corroborate توجه نمایید.",
      script: [
        {
          speaker: "Moderator",
          textEn:
            "Professor Ward, you praised the opening chapters of Dr. Kovács's monograph, yet your review stops short of endorsing her central conclusion. Why?"
        },
        {
          speaker: "Prof. Ward",
          textEn:
            "I readily concede that her archival synthesis is compelling, and several municipal ledgers corroborate her timeline. Where I hesitate is the leap to a universal fiscal law—that claim struck me as unwarranted."
        },
        {
          speaker: "Dr. Kovács",
          textEn:
            "That's a fair challenge, though I did qualify the thesis in chapter five. The evidence from maritime republics is admittedly inconclusive, yet I wouldn't call the broader correlation fallacious."
        },
        {
          speaker: "Prof. Ward",
          textEn:
            "Fair enough—perhaps 'fallacious' overreaches, and I cannot definitively refute your mechanism. Still, key terms like 'mercantile autonomy' remain slightly ambiguous, which tends to undermine the comparative chapters."
        },
        {
          speaker: "Dr. Kovács",
          textEn:
            "I appreciate that distinction. Tightening those definitions and adding customs records from Antwerp should substantiate the comparison and keep the model tenable."
        },
        {
          speaker: "Moderator",
          textEn:
            "Notice how sharp—yet remarkably constructive—scholarly disagreement becomes when every verb is chosen with precision."
        },
        {
          speaker: "Prof. Ward",
          textEn:
            "Indeed. Good critique isn't about scoring rhetorical points; it's about testing which claims genuinely hold weight."
        }
      ],
      shadowingSentences: [
        "Skilled essayists concede valid objections while carefully qualifying their overarching thesis.",
        "A single inconclusive dataset rarely suffices to refute a well-developed theoretical model.",
        "Independent archival records corroborate the timeline, yet the broader causal claim remains unwarranted.",
        "Ambiguous definitions and fallacious analogies quickly undermine an otherwise compelling argument.",
        "Without transparent primary evidence to substantiate its premises, the proposal is no longer tenable."
      ]
    },
    extractionTipsFa:
      "در این درس بر قدرت دقیق هر فعل و صفت متمرکز شوید: درجه قطعیت و موضع گوینده را برای هر کلمه یادداشت کنید (پذیرش، تعدیل، تقویت، رد کامل، یا بی‌اعتبارسازی تدریجی).",
    analysisFocusFa:
      "تفاوت دقیق concede و acknowledge، refute و rebut، و substantiate و corroborate.",
    sentencePracticeFa:
      "یک استدلال رایج درباره هوش مصنوعی یا آموزش عالی را نقد کنید و در ۴ جمله از جفت‌های دقیق concede/qualify، corroborate/substantiate و fallacious/unwarranted استفاده نمایید.",
    speaking: {
      instructionFa:
        "به مدت ۳ تا ۵ دقیقه یک ادعای جنجالی در حوزه سیاست، اقتصاد یا فناوری را مانند یک منتقد خبره بررسی و داوری کنید؛ نقاط قوت آن را بپذیرید، ادعاهای شتاب‌زده را تعدیل کنید و ضعف‌های استدلالی را دقیق نام ببرید. حداقل ۸ واژه هدف را به کار ببرید.",
      minMinutes: 3,
      maxMinutes: 5,
      guidingQuestionsEn: [
        "When does conceding a point strengthen rather than weaken your own argument?",
        "Why is it rhetorically risky to claim you have 'refuted' a position when the evidence is merely inconclusive?",
        "How can ambiguous terminology quietly turn a plausible hypothesis into a fallacious inference?",
        "What distinguishes evidence that merely corroborates a narrative from proof that substantiates a causal claim?"
      ]
    },
    writing: {
      instructionFa:
        "یک نقد استدلالی منسجم (۲۴۰ تا ۳۴۰ کلمه) درباره یک سرمقاله یا ادعای پرطرفدار معاصر بنویسید؛ بخش‌های قانع‌کننده آن را بسنجید، تعمیم‌های بی‌پشتوانه را تعدیل یا رد کنید و نشان دهید کدام بخش استدلال قابل دفاع (tenable) است. حداقل ۹ واژه هدف را به کار ببرید.",
      targetWordsMin: 240,
      targetWordsMax: 340,
      starterHintEn:
        "While one must readily concede that the editorial identifies a compelling symptom of institutional decline, its sweeping prescription rests on premises that prove scarcely tenable..."
    },
    weeklyRotationAnglesFa: [
      "هفته اول: نقد ساختار استدلالی یک سرمقاله معتبر از نشریاتی مانند The Economist یا Aeon",
      "هفته دوم: تمرین تبدیل یک متن جدلی و احساسی به نقدی خونسرد، دقیق و تعدیل‌شده در سطح C2",
      "هفته سوم: تحلیل مغالطه‌های رایج در مناظره‌های عمومی با تفکیک دقیق refute، rebut و undermine"
    ],
    words: [
      {
        id: "vocab-c2-1-concede",
        word: "Concede",
        partOfSpeech: "verb",
        partOfSpeechFa: "فعل",
        ipa: "/kənˈsiːd/",
        meaningFa: "با وجود مقاومت یا به نشانه انصاف اذعان کردن؛ واگذار کردن امتیازی در استدلال",
        englishDefinition:
          "To admit—often reluctantly or strategically in debate—that a point, criticism, or opponent's claim is true or valid.",
        wordFamily: [
          "Concession (n)",
          "Concessive (adj)",
          "Unconceded (adj)"
        ],
        collocations: [
          "readily concede that",
          "be forced to concede",
          "concede a point",
          "concede defeat"
        ],
        grammarPattern: "concede + that-clause / concede + [point/ground] + to [opponent]",
        synonyms: ["grant", "yield", "admit"],
        nuanceNoteFa:
          "تفاوت دقیق: «acknowledge» صرفاً به رسمیت شناختن یک واقعیت به‌صورت خنثی است، اما «concede» حس «عقب‌نشینی سنجیده یا پذیرشِ ناگزیرِ یک امتیاز به نفع استدلال رقیب» را منتقل می‌کند و در مناظره بسیار ظریف‌تر است.",
        antonyms: ["contest", "dispute", "maintain adamantly"],
        register: "formal",
        contextExample:
          "Even the policy's fiercest architects eventually conceded that its rollout had disproportionately burdened rural clinics.",
        contextTranslationFa:
          "حتی سرسخت‌ترین معماران این سیاست سرانجام اذعان کردند که اجرای آن فشار نامتناسبی بر کلینیک‌های روستایی وارد کرده است.",
        gapSentenceEn:
          "While she defended the study's main thesis, she was forced to ______ that the control group was too small.",
        gapAnswer: "concede",
        situationHintFa:
          "وقتی در بحث یا نقد علمی، به‌ناچار یا از سر انصاف درستیِ یکی از ایرادهای طرف مقابل را می‌پذیرید"
      },
      {
        id: "vocab-c2-1-refute",
        word: "Refute",
        partOfSpeech: "verb",
        partOfSpeechFa: "فعل",
        ipa: "/rɪˈfjuːt/",
        meaningFa: "با برهان و شواهد قطعی رد و ابطال کردن",
        englishDefinition:
          "To prove conclusively, through compelling evidence or rigorous logic, that a statement, accusation, or theory is false.",
        wordFamily: [
          "Refutation (n)",
          "Irrefutable (adj)",
          "Refutable (adj)"
        ],
        collocations: [
          "decisively refute",
          "conclusively refute a claim",
          "attempt to refute",
          "refute an allegation"
        ],
        grammarPattern: "refute + [claim / theory / hypothesis / allegation]",
        synonyms: ["disprove", "invalidate", "demolish"],
        nuanceNoteFa:
          "تفاوت حیاتی C2: در زبان دقیق، «refute» یعنی «اثبات نادرستیِ یک ادعا با دلیل محکم» (نه صرفاً انکار کردن آن، که «deny» است). در مقابل، «rebut» یعنی ارائه پاسخ و استدلال متقابل در مناظره یا دادگاه، بدون آنکه لزوماً ابطال قطعی اثبات شده باشد.",
        antonyms: ["validate", "prove", "substantiate"],
        register: "academic",
        contextExample:
          "High-resolution satellite telemetry decisively refuted earlier claims that glacial retreat had plateaued.",
        contextTranslationFa:
          "سنجش از دور ماهواره‌ای با وضوح بالا به‌طور قاطع ادعاهای پیشین مبنی بر توقف عقب‌نشینی یخچال‌ها را ابطال کرد.",
        gapSentenceEn:
          "The newly unearthed financial ledgers completely ______ the minister's version of events.",
        gapAnswer: "refute",
        situationHintFa:
          "اثبات کردنِ نادرستی یک ادعا یا نظریه با شواهد قاطع، نه صرفاً رد لفظی آن"
      },
      {
        id: "vocab-c2-1-substantiate",
        word: "Substantiate",
        partOfSpeech: "verb",
        partOfSpeechFa: "فعل",
        ipa: "/səbˈstæn.ʃi.eɪt/",
        meaningFa: "با شواهد محکم و مستند اثبات و پشتیبانی کردن",
        englishDefinition:
          "To provide concrete, verifiable evidence that establishes the truth or validity of a claim, allegation, or argument.",
        wordFamily: [
          "Substantiation (n)",
          "Unsubstantiated (adj)",
          "Substantive (adj)"
        ],
        collocations: [
          "substantiate an allegation",
          "fail to substantiate",
          "substantiate a thesis with data",
          "unsubstantiated rumour"
        ],
        grammarPattern: "substantiate + [claim/charge/argument] + with + [evidence]",
        synonyms: ["verify", "document", "bear out"],
        nuanceNoteFa:
          "تفاوت دقیق: «substantiate» یعنی ارائه شواهد کافی و مستند برای اثبات اصل یک ادعا، اما «corroborate» یعنی وقتی یک منبع مستقلِ دوم می‌آید و روایتی یا یافته‌ای را که قبلاً مطرح شده تأیید و تقویت می‌کند.",
        antonyms: ["disprove", "leave unsubstantiated", "contradict"],
        register: "formal",
        contextExample:
          "Investigative reporters must substantiate every sensitive allegation with independent documentation before publication.",
        contextTranslationFa:
          "خبرنگاران تحقیقی باید پیش از انتشار، هر اتهام حساسی را با مستندات مستقل اثبات کنند.",
        gapSentenceEn:
          "Because the whistleblower could not ______ the figures with internal memos, the inquiry stalled.",
        gapAnswer: "substantiate",
        situationHintFa:
          "ارائه مدارک و داده‌های محکم برای اینکه یک ادعا از حد حرف فراتر برود و ثابت شود"
      },
      {
        id: "vocab-c2-1-qualify",
        word: "Qualify",
        partOfSpeech: "verb",
        partOfSpeechFa: "فعل",
        ipa: "/ˈkwɒl.ɪ.faɪ/",
        meaningFa: "مقید و تعدیل کردن یک ادعا؛ افزودن شرط و استثنا برای دقیق‌تر کردن گزاره",
        englishDefinition:
          "To moderate, limit, or make an assertion more precise by adding conditions, caveats, or exceptions so that it is not overly sweeping.",
        wordFamily: [
          "Qualification (n)",
          "Qualified (adj)",
          "Unqualified (adj)"
        ],
        collocations: [
          "qualify a statement",
          "heavily qualified praise",
          "qualify an overarching claim",
          "without qualification"
        ],
        grammarPattern: "qualify + [claim/endorsement/remark] + by noting / with [caveat]",
        synonyms: ["temper", "moderate", "hedge"],
        nuanceNoteFa:
          "این معنای C2 از «qualify» کاملاً با معنای رایج «واجد شرایط شدن» متفاوت است! در نقد و نگارش علمی، «a qualified endorsement» یعنی حمایتِ مشروط و محتاطانه، نه حمایتِ متخصصانه.",
        antonyms: ["overstate", "generalize sweepingly", "state unconditionally"],
        register: "academic",
        contextExample:
          "The economist felt obliged to qualify her optimistic forecast by noting that energy prices remained unpredictable.",
        contextTranslationFa:
          "اقتصاددان خود را ملزم دانست پیش‌بینی خوش‌بینانه‌اش را با این قید تعدیل کند که قیمت انرژی همچنان غیرقابل‌پیش‌بینی است.",
        gapSentenceEn:
          "To avoid sounding dogmatic, you should ______ your conclusion by specifying the historical periods it covers.",
        gapAnswer: "qualify",
        situationHintFa:
          "کم کردن از مطلق‌گویی یک جمله و افزودن قید و شرط برای دقیق‌تر شدن استدلال"
      },
      {
        id: "vocab-c2-1-undermine",
        word: "Undermine",
        partOfSpeech: "verb",
        partOfSpeechFa: "فعل",
        ipa: "/ˌʌn.dəˈmaɪn/",
        meaningFa: "از درون سست کردن، تضعیف کردن و اعتبار یا بنیاد یک استدلال یا نهاد را فرسودن",
        englishDefinition:
          "To weaken, erode, or compromise the foundation, credibility, or effectiveness of an argument, institution, or relationship, often gradually or indirectly.",
        wordFamily: [
          "Undermining (n/adj)",
          "Undermined (adj)"
        ],
        collocations: [
          "undermine credibility",
          "severely undermine an argument",
          "undermine public trust",
          "undermine the premise of"
        ],
        grammarPattern: "undermine + [authority / thesis / legitimacy / confidence]",
        synonyms: ["erode", "subvert", "weaken"],
        nuanceNoteFa:
          "برخلاف «refute» که یک ادعا را رو در رو و به‌طور قطعی باطل می‌کند، «undermine» پایه‌های اعتبار یا انسجام یک استدلال را به‌تدریج یا از طریق تناقض‌های درونی سست و بی‌اثر می‌سازد.",
        antonyms: ["bolster", "reinforce", "buttress"],
        register: "formal",
        contextExample:
          "Relying on cherry-picked anecdotes severely undermined an otherwise thoughtful critique of urban zoning.",
        contextTranslationFa:
          "تکیه بر حکایت‌های گزینشی به‌شدت نقدی را که در سایر بخش‌ها عمیق بود درباره منطقه‌بندی شهری تضعیف کرد.",
        gapSentenceEn:
          "Undisclosed conflicts of interest inevitably ______ reader confidence in a study's conclusions.",
        gapAnswer: "undermine",
        situationHintFa:
          "تضعیف کردنِ اعتبار یا ستون‌های اصلی یک استدلال یا نهاد به شکل تدریجی یا غیرمستقیم"
      },
      {
        id: "vocab-c2-1-corroborate",
        word: "Corroborate",
        partOfSpeech: "verb",
        partOfSpeechFa: "فعل",
        ipa: "/kəˈrɒb.ə.reɪt/",
        meaningFa: "تأیید و پشتیبانی مستقل کردن؛ هم‌خوانی یک شاهد یا داده دوم با ادعای نخست",
        englishDefinition:
          "To confirm or lend independent support to an existing statement, witness account, or scientific finding through separate evidence.",
        wordFamily: [
          "Corroboration (n)",
          "Corroborative (adj)",
          "Uncorroborated (adj)"
        ],
        collocations: [
          "independently corroborate",
          "corroborate a witness's account",
          "corroborating evidence",
          "corroborate earlier findings"
        ],
        grammarPattern: "corroborate + [testimony / hypothesis / account / finding]",
        synonyms: ["confirm independently", "bear out", "back up"],
        nuanceNoteFa:
          "«corroborate» همیشه بر «استقلالِ منبع دوم» تأکید دارد؛ اگر همان شخص حرف خودش را تکرار کند corroborate نکرده است، بلکه شاهد یا آزمایش مجزایی باید ادعای اولیه را هم‌راستا و تأیید کند.",
        antonyms: ["contradict", "belie", "refute"],
        register: "formal",
        contextExample:
          "Tree-ring chronologies independently corroborated nineteenth-century travellers' accounts of a prolonged regional drought.",
        contextTranslationFa:
          "گاه‌شماری حلقه‌های درخت به‌طور مستقل روایت‌های سفرنامه‌نویسان قرن نوزدهم درباره خشکسالی طولانی منطقه‌ای را تأیید کرد.",
        gapSentenceEn:
          "No third-party flight logs have emerged to ______ the spokesperson's timeline of the incident.",
        gapAnswer: "corroborate",
        situationHintFa:
          "وقتی یک مدرک یا شاهد مستقلِ دیگر می‌آید و صحت روایت یا یافته قبلی را تأیید می‌کند"
      },
      {
        id: "vocab-c2-1-fallacious",
        word: "Fallacious",
        partOfSpeech: "adjective",
        partOfSpeechFa: "صفت",
        ipa: "/fəˈleɪ.ʃəs/",
        meaningFa: "مغالطه‌آمیز؛ مبتنی بر استدلال نادرست، خطای منطقی یا پیش‌فرض گمراه‌کننده",
        englishDefinition:
          "Based on a mistaken belief or flawed logical reasoning that may appear persuasive on the surface but fails under scrutiny.",
        wordFamily: [
          "Fallacy (n)",
          "Fallaciously (adv)",
          "Fallaciousness (n)"
        ],
        collocations: [
          "a fallacious argument",
          "fallacious reasoning",
          "expose a fallacious premise",
          "fallacious analogy"
        ],
        grammarPattern: "a fallacious + [argument/inference/comparison/assumption]",
        synonyms: ["specious", "logically flawed", "erroneous"],
        nuanceNoteFa:
          "«false» فقط به نادرست بودن واقعیت اشاره دارد، اما «fallacious» مشخصاً به «ساختار استدلالی معیوب و مغالطه‌آمیز» (مثل قیاس مع‌الفارق یا مغالطه شیب لغزنده) اشاره می‌کند که گاهی ظاهر فریبنده‌ای دارد.",
        antonyms: ["cogent", "sound", "logically rigorous"],
        register: "academic",
        contextExample:
          "Equating a sovereign state's currency-issuing budget with a household credit card is a widely criticized fallacious analogy.",
        contextTranslationFa:
          "یکسان انگاشتن بودجه یک دولتِ ناشر پول با کارت اعتباری یک خانوار، قیاسی مغالطه‌آمیز است که بارها نقد شده است.",
        gapSentenceEn:
          "The essay dismantles the ______ assumption that rapid technological adoption automatically guarantees civic progress.",
        gapAnswer: "fallacious",
        situationHintFa:
          "استدلال یا قیاسی که ظاهر قانع‌کننده‌ای دارد اما از نظر منطقی دچار مغالطه است"
      },
      {
        id: "vocab-c2-1-inconclusive",
        word: "Inconclusive",
        partOfSpeech: "adjective",
        partOfSpeechFa: "صفت",
        ipa: "/ˌɪn.kənˈkluː.sɪv/",
        meaningFa: "غیرقطعی، ناتمام؛ فاقد شواهد کافی برای رسیدن به یک نتیجه یا حکم نهایی",
        englishDefinition:
          "Not leading to a firm, definitive verdict or clear resolution because the available evidence remains mixed or insufficient.",
        wordFamily: [
          "Conclude (v)",
          "Conclusive (adj)",
          "Inconclusively (adv)",
          "Inconclusiveness (n)"
        ],
        collocations: [
          "prove inconclusive",
          "inconclusive evidence",
          "inconclusive trial results",
          "remain frustratingly inconclusive"
        ],
        grammarPattern: "be / prove / remain + inconclusive (on/regarding + [question])",
        synonyms: ["indecisive", "unresolved", "ambivalent"],
        nuanceNoteFa:
          "«inconclusive» به معنای «اشتباه بودن فرضیه» نیست! بلکه با دقت علمی نشان می‌دهد داده‌های فعلی نه فرضیه را اثبات می‌کنند و نه آن را رد؛ و نیازمند پژوهش بیشترند.",
        antonyms: ["conclusive", "definitive", "decisive"],
        register: "academic",
        contextExample:
          "Early clinical trials of the compound proved inconclusive, prompting researchers to redesign dosage protocols.",
        contextTranslationFa:
          "کارآزمایی‌های بالینی اولیه این ترکیب غیرقطعی از آب درآمد و پژوهشگران را بر آن داشت پروتکل‌های دُز مصرفی را بازطراحی کنند.",
        gapSentenceEn:
          "After months of forensic testing, investigators admitted the chemical analysis remained ______.",
        gapAnswer: "inconclusive",
        situationHintFa:
          "وقتی نتیجه آزمایش یا تحقیق نه چیزی را ثابت می‌کند و نه رد می‌کند و تکلیف روشن نمی‌شود"
      },
      {
        id: "vocab-c2-1-compelling",
        word: "Compelling",
        partOfSpeech: "adjective",
        partOfSpeechFa: "صفت",
        ipa: "/kəmˈpel.ɪŋ/",
        meaningFa: "بسیار قانع‌کننده و نافذ؛ استدلالی که به‌سختی می‌توان در برابر قوت آن مقاومت کرد",
        englishDefinition:
          "Evoking intense intellectual conviction or attention through powerful logic, vivid evidence, or persuasive clarity.",
        wordFamily: [
          "Compel (v)",
          "Compellingly (adv)",
          "Compulsion (n)"
        ],
        collocations: [
          "a compelling case",
          "compelling evidence",
          "offer a compelling rationale",
          "intellectually compelling"
        ],
        grammarPattern: "a compelling + [argument / case / reason / narrative] + for/to [verb]",
        synonyms: ["cogent", "persuasive", "forceful"],
        nuanceNoteFa:
          "«compelling» یک پله بالاتر و غنی‌تر از «convincing» یا «persuasive» است؛ نه‌تنها عقل را قانع می‌کند بلکه چنان قدرت و شفافیتی دارد که مخاطب را وادار به تأمل جدی یا پذیرش می‌سازد.",
        antonyms: ["unconvincing", "feeble", "tenuous"],
        register: "formal",
        contextExample:
          "Her comparative analysis of Nordic transit funding made a compelling case for dedicated municipal rail bonds.",
        contextTranslationFa:
          "تحلیل تطبیقی او از تأمین مالی حمل‌ونقل کشورهای شمال اروپا استدلالی بسیار قانع‌کننده به نفع اوراق اختصاصی راه‌آهن شهری ارائه داد.",
        gapSentenceEn:
          "The panel agreed that without a ______ economic rationale, voters would reject the proposed toll.",
        gapAnswer: "compelling",
        situationHintFa:
          "توصیف استدلال، دلیل یا شواهدی که فوق‌العاده قوی، مستحکم و قانع‌کننده است"
      },
      {
        id: "vocab-c2-1-tenable",
        word: "Tenable",
        partOfSpeech: "adjective",
        partOfSpeechFa: "صفت",
        ipa: "/ˈten.ə.bəl/",
        meaningFa: "قابل دفاع و استوار؛ موضعی یا نظریه‌ای که در برابر نقد منطقی تاب می‌آورد",
        englishDefinition:
          "Capable of being defended, sustained, or maintained logically against reasoned criticism or contrary evidence.",
        wordFamily: [
          "Untenable (adj)",
          "Tenability (n)"
        ],
        collocations: [
          "intellectually tenable",
          "no longer tenable",
          "a tenable hypothesis",
          "render a position untenable"
        ],
        grammarPattern: "remain / prove / be scarcely + tenable (in light of + [evidence])",
        synonyms: ["defensible", "sustainable", "maintainable"],
        nuanceNoteFa:
          "«tenable» (و به‌ویژه متضاد بسیار پرکاربردش «untenable») دقیقاً برای سنجش دوامِ یک موضع فکری یا سیاسی به کار می‌رود: موضعی که شاید صددرصد اثبات نشده باشد، اما همچنان به‌طور معقولی قابل دفاع است.",
        antonyms: ["untenable", "indefensible", "unsustainable"],
        register: "academic",
        contextExample:
          "Once the leaked emissions data became public, the company's claim of carbon neutrality was no longer tenable.",
        contextTranslationFa:
          "به محض علنی‌شدن داده‌های افشاشده انتشار کربن، ادعای شرکت درباره خنثی بودن کربنی دیگر قابل دفاع نبود.",
        gapSentenceEn:
          "In light of recent archaeological excavations, the old migration timeline is scarcely ______.",
        gapAnswer: "tenable",
        situationHintFa:
          "آیا یک نظریه یا موضع پس از شنیدن نقدها و شواهد جدید هنوز قابل دفاع و حفظ کردن است؟"
      },
      {
        id: "vocab-c2-1-ambiguous",
        word: "Ambiguous",
        partOfSpeech: "adjective",
        partOfSpeechFa: "صفت",
        ipa: "/æmˈbɪɡ.ju.əs/",
        meaningFa: "مبهم، دوپهلو؛ عبارتی یا موضعی که پذیرای بیش از یک تفسیر متعارض است",
        englishDefinition:
          "Open to more than one distinct interpretation; lacking precision or clarity, whether accidentally or by deliberate rhetorical design.",
        wordFamily: [
          "Ambiguity (n)",
          "Ambiguously (adv)",
          "Unambiguous (adj)"
        ],
        collocations: [
          "deliberately ambiguous",
          "ambiguous wording",
          "morally ambiguous",
          "remain strikingly ambiguous"
        ],
        grammarPattern: "ambiguous + about/regarding [issue]; an ambiguous + [clause/phrase/signal]",
        synonyms: ["equivocal", "open to interpretation", "amphibological"],
        nuanceNoteFa:
          "تفاوت ظریف C2: «vague» یعنی کدر، کلی‌گو و فاقد مرز دقیق (مثل «مقداری پول»)، اما «ambiguous» یعنی دارای دو یا چند معنای مشخص و متمایز که معلوم نیست کدام‌یک مدنظر است (مثل قراردادهای دیپلماتیک دوپهلو). همچنین آن را با «ambivalent» (دوسوگرایی احساسی درونی) اشتباه نگیرید.",
        antonyms: ["unambiguous", "explicit", "unequivocal"],
        register: "formal",
        contextExample:
          "Diplomats sometimes rely on constructively ambiguous phrasing to secure an initial ceasefire while deferring territorial disputes.",
        contextTranslationFa:
          "دیپلمات‌ها گاهی به عبارت‌پردازیِ مبهمِ سازنده تکیه می‌کنند تا ضمن به تعویق انداختن اختلافات مرزی، آتش‌بس اولیه را محقق سازند.",
        gapSentenceEn:
          "The treaty's ______ language on maritime borders left both governments claiming legal victory.",
        gapAnswer: "ambiguous",
        situationHintFa:
          "جمله یا بندی که می‌توان از آن دو برداشت کاملاً متفاوت کرد"
      },
      {
        id: "vocab-c2-1-unwarranted",
        word: "Unwarranted",
        partOfSpeech: "adjective",
        partOfSpeechFa: "صفت",
        ipa: "/ʌnˈwɒr.ən.tɪd/",
        meaningFa: "ناروا، بی‌پشتوانه و بی‌توجیه؛ ادعا یا واکنشی که شواهد یا موقعیت آن را توجیه نمی‌کند",
        englishDefinition:
          "Not justified by the available evidence, facts, or circumstances; excessive or lacking a reasonable basis.",
        wordFamily: [
          "Warrant (v/n)",
          "Warranted (adj)",
          "Unwarrantedly (adv)"
        ],
        collocations: [
          "an unwarranted assumption",
          "unwarranted optimism",
          "unwarranted extrapolation",
          "wholly unwarranted criticism"
        ],
        grammarPattern: "an unwarranted + [leap / inference / intrusion / generalization]",
        synonyms: ["unjustified", "groundless", "unfounded"],
        nuanceNoteFa:
          "در استدلال علمی، «unwarranted» ظریف‌تر و مودبانه‌تر از «wrong» یا «ridiculous» است؛ نشان می‌دهد حتی اگر داده اولیه درست باشد، جهش نتیجه‌گیری نویسنده (extrapolation) فاقد مجوز منطقی است.",
        antonyms: ["warranted", "justified", "well-founded"],
        register: "formal",
        contextExample:
          "Extrapolating nationwide voting trends from a single online poll represents a wholly unwarranted statistical leap.",
        contextTranslationFa:
          "تعمیم روندهای رأی‌دهی سراسر کشور از یک نظرسنجی آنلاینِ منفرد، جهشی آماری و کاملاً بی‌پشتوانه است.",
        gapSentenceEn:
          "The committee concluded that the sudden panic over battery shortages was largely ______.",
        gapAnswer: "unwarranted",
        situationHintFa:
          "نتیجه‌گیری، خوش‌بینی یا انتقادی که شواهد موجود هیچ مجوز و توجیهی برای آن نمی‌دهند"
      }
    ]
  },
  {
    id: "c2-2-literature-advanced-criticism",
    level: "C2",
    topicNumber: 2,
    icon: "📚",
    titleEn: "Literature and Advanced Literary Criticism",
    titleFa: "ادبیات و نقد ادبی پیشرفته",
    shortDescFa:
      "واژگان تخصصی نقد ادبی برای تحلیل تمثیل، طنز اجتماعی، زیرمتن، بن‌مایه، تلمیح، تقابل، ناهماهنگی و لایه‌های پنهان روایت",
    expectedOutcomeFa:
      "توانایی درک و تحلیل زبان ادبی و لایه‌های پنهان متن.",
    reading: {
      titleEn: "Reading Beneath the Surface: Subtext, Irony and Structural Tension in Modern Fiction",
      sourceNoteFa: "مقاله نقد ادبی به سبک The New York Review of Books (سطح C2)",
      paragraphsEn: [
        "Great fiction rarely declares its deepest preoccupations directly; instead, it invites the attentive reader to decode layers of subtext humming quietly beneath seemingly polite dialogue. In modern novels, a morally complex protagonist often inhabits a state of sustained ambivalence, torn between loyalty to inherited traditions and disillusionment with their decay. Through subtle foreshadowing—a casual remark, a recurring weather pattern, or an apparently trivial heirloom—the novelist prepares the emotional terrain long before catastrophe breaks open.",
        "Structural power in literary prose frequently arises from deliberate juxtaposition and tonal dissonance. Placing a glittering civic banquet directly beside a quiet scene of deprivation sharpens the work's moral edge far more effectively than overt editorializing ever could. Where sustained symbolism and a recurring motif anchor the text's emotional architecture, classical allusion expands its resonance, placing local characters in silent conversation with myth and history.",
        "Some writers push indirectness further still, crafting an entire political allegory whose surface fable conceals an incisive critique of power, or turning to biting satire to expose institutional hypocrisy. Across all these forms, dramatic and situational irony remain indispensable—creating a widening chasm between what characters believe they command and the harsher truths the narrative quietly reveals."
      ],
      gistQuestionFa:
        "به باور نویسنده، رمان‌های برجسته چگونه بدون شعارزدگی و توضیح مستقیم، عمق اخلاقی و انتقادی خود را از طریق زیرمتن، تقابل و آیرونی می‌آفرینند؟"
    },
    listening: {
      titleEn: "Literary Review Broadcast: Unpacking a Contemporary Dystopian Novel",
      instructionFa:
        "به گفت‌وگوی دو منتقد ادبی در رادیو فرهنگی گوش دهید و به تمایز دقیق irony/sarcasm، allegory/metaphor و motif/symbol توجه کنید.",
      script: [
        {
          speaker: "Presenter",
          textEn:
            "On Critics' Table tonight, we're examining Hannah Lind's novel 'The Glass Ledger'. Samira, many reviewers called it a political allegory—do you read it that way?"
        },
        {
          speaker: "Samira",
          textEn:
            "Partially, yes, though reducing it to a neat allegory misses its psychological ambivalence. The protagonist isn't a heroic rebel; she's an archivist complicit in the very system she quietly mocks."
        },
        {
          speaker: "Julian",
          textEn:
            "What struck me most was the razor-sharp subtext in the committee scenes. Lind blends deadpan satire with situational irony—characters celebrate 'total transparency' while literally shredding ledgers."
        },
        {
          speaker: "Presenter",
          textEn:
            "And what about the recurring image of cracked mirrors and frost throughout the book?"
        },
        {
          speaker: "Samira",
          textEn:
            "Glass functions as a haunting motif rather than a single static symbol, while the opening winter storm offers eerie foreshadowing of the final collapse."
        },
        {
          speaker: "Julian",
          textEn:
            "Add to that her startling juxtaposition of bureaucratic memos with biblical allusion—that deliberate dissonance keeps the reader unsettled from the first page to the last."
        },
        {
          speaker: "Presenter",
          textEn:
            "A masterclass in how dense symbolism and tonal control elevate political fiction into enduring literature."
        }
      ],
      shadowingSentences: [
        "Attentive readers look past surface dialogue to decode the emotional subtext beneath.",
        "Through subtle foreshadowing and a haunting recurring motif, the novelist builds quiet dread.",
        "The stark juxtaposition of bureaucratic memos and lyrical passages creates intentional tonal dissonance.",
        "Unlike a single metaphor, an extended allegory sustains a parallel moral meaning across the entire work.",
        "Biting satire and dramatic irony expose the protagonist's deep ambivalence toward institutional power."
      ]
    },
    extractionTipsFa:
      "در نقد ادبی، ترکیب صفت + اصطلاح ادبی بسیار کلیدی است: biting satire، dramatic irony، subtle foreshadowing، recurring motif، stark juxtaposition، rich subtext و classical allusion.",
    analysisFocusFa:
      "تفاوت irony و sarcasm، allegory و metaphor، و motif و symbol.",
    sentencePracticeFa:
      "یک رمان، نمایشنامه یا فیلم شناخته‌شده را در ۴ جمله نقد کنید و در آن‌ها تمایز allegory/metaphor، motif/symbol و irony/sarcasm را به‌دقت نشان دهید.",
    speaking: {
      instructionFa:
        "مانند یک منتقد ادبی، به مدت ۳ تا ۵ دقیقه یک رمان، داستان کوتاه یا فیلم عمیق را تحلیل کنید؛ از شخصیت اصلی و دوسوگرایی او، زیرمتن، بن‌مایه، تقابل و طنز یا آیرونی اثر سخن بگویید. حداقل ۸ واژه هدف را به کار ببرید.",
      minMinutes: 3,
      maxMinutes: 5,
      guidingQuestionsEn: [
        "How does an extended allegory differ structurally from an isolated metaphor or symbolism?",
        "Why does subtle subtext often create stronger dramatic tension than explicit exposition?",
        "How can a recurring motif evolve in meaning over the course of a novel?",
        "In what ways do juxtaposition and dissonance sharpen social satire?"
      ]
    },
    writing: {
      instructionFa:
        "یک یادداشت نقد ادبی (۲۴۰ تا ۳۴۰ کلمه) درباره یک اثر ادبی یا سینمایی برجسته (یا درباره هنر خوانش عمیق داستان مدرن) بنویسید و نقش زیرمتن، آیرونی، بن‌مایه، تقابل و تلمیح را تحلیل کنید. حداقل ۹ واژه هدف را به کار ببرید.",
      targetWordsMin: 240,
      targetWordsMax: 340,
      starterHintEn:
        "What elevates enduring literature above mere plot summary is its mastery of subtext, dissonance, and structural irony..."
    },
    weeklyRotationAnglesFa: [
      "هفته اول: تحلیل یک رمان تمثیلی-انتقادی (مانند مزرعه حیوانات یا ۱۹۸۴) با تمرکز بر allegory و satire",
      "هفته دوم: بررسی نقش زیرمتن، پیش‌آگهی و دوسوگرایی شخصیت اصلی در یک داستان کوتاه مدرن",
      "هفته سوم: مقایسه کارکرد بن‌مایه (motif)، نماد (symbolism) و تلمیح (allusion) در شعر یا سینما"
    ],
    words: [
      {
        id: "vocab-c2-2-allegory",
        word: "Allegory",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˈæl.ɪ.ɡər.i/",
        meaningFa: "تمثیل گسترده؛ روایتی که کل شخصیت‌ها و رویدادهای آن معنایی اخلاقی، سیاسی یا فلسفی در لایه دوم دارند",
        englishDefinition:
          "An extended literary, dramatic, or visual narrative in which characters, settings, and events systematically represent abstract moral, political, or philosophical ideas.",
        wordFamily: [
          "Allegorical (adj)",
          "Allegorically (adv)",
          "Allegorize (v)"
        ],
        collocations: [
          "a political allegory",
          "read as an allegory for",
          "thinly veiled allegory",
          "moral allegory"
        ],
        grammarPattern: "an allegory + of / for + [historical event / abstract concept]",
        synonyms: ["extended fable", "parable", "symbolic narrative"],
        nuanceNoteFa:
          "تفاوت دقیق: «metaphor» (استعاره) معمولاً در سطح یک عبارت یا تصویر موضعی عمل می‌کند، اما «allegory» یک ساختار کلان است که سراسر داستان، شخصیت‌ها و طرح روایت به‌طور نظام‌مند بر یک لایه معنایی دوم منطبق می‌شوند.",
        antonyms: ["literal chronicle", "strict realism"],
        register: "literary",
        contextExample:
          "Orwell's 'Animal Farm' operates simultaneously as an accessible barnyard fable and a blistering political allegory of revolutionary betrayal.",
        contextTranslationFa:
          "«مزرعه حیوانات» اورول هم‌زمان به عنوان یک قصه ساده حیوانات و یک تمثیل سیاسی تند از خیانت به انقلاب عمل می‌کند.",
        gapSentenceEn:
          "Critics interpreted the novel's crumbling lighthouse as an extended ______ for imperial decline.",
        gapAnswer: "allegory",
        situationHintFa:
          "داستان یا نمایشنامه‌ای که سراسر آن نماینده و آینه‌ای از یک واقعیت سیاسی یا اخلاقی عمیق‌تر است"
      },
      {
        id: "vocab-c2-2-irony",
        word: "Irony",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˈaɪ.rə.ni/",
        meaningFa: "آیرونی، طنز موقعیت یا نمایشی؛ شکاف عمیق میان ظاهر/انتظار و حقیقت پنهان در روایت",
        englishDefinition:
          "A literary and rhetorical contrast between appearance and reality, expectation and outcome, or what characters believe and what the audience knows to be true.",
        wordFamily: [
          "Ironic (adj)",
          "Ironically (adv)",
          "Ironist (n)"
        ],
        collocations: [
          "dramatic irony",
          "situational irony",
          "tragic irony",
          "laced with quiet irony"
        ],
        grammarPattern: "the irony of + [situation]; steeped in / tinged with + irony",
        synonyms: ["paradoxical twist", "incongruity", "tragic reversal"],
        nuanceNoteFa:
          "تفاوت بنیادین: در نقد ادبی، «irony» اغلب اصلاً شوخ‌طبعی یا کنایه گزنده نیست؛ بلکه شکافی تراژیک یا تأمل‌برانگیز میان آگاهی مخاطب و غفلت شخصیت (dramatic irony) یا میان نیت و نتیجه (situational irony) است، در حالی که «sarcasm» همیشه طعنه‌آمیز، کلامی و معمولاً نیش‌دار است.",
        antonyms: ["literal sincerity", "predictable outcome"],
        register: "literary",
        contextExample:
          "Sophocles sustains unbearable dramatic irony throughout 'Oedipus Rex', as the audience knows the king is investigating his own crime.",
        contextTranslationFa:
          "سوفوکل در سراسر «ادیپ شهریار» آیرونی نمایشی طاقت‌فرسایی ایجاد می‌کند، زیرا تماشاگر می‌داند پادشاه در حال تحقیق درباره جنایت خود است.",
        gapSentenceEn:
          "The tragic ______ of the final chapter lies in the hero sacrificing everything to prevent a fate he unwittingly accelerates.",
        gapAnswer: "irony",
        situationHintFa:
          "تضاد عمیق و اغلب تلخ میان آنچه شخصیت داستان تصور می‌کند و حقیقتی که مخاطب می‌بیند"
      },
      {
        id: "vocab-c2-2-satire",
        word: "Satire",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˈsæt.aɪər/",
        meaningFa: "هجونامه و طنز انتقادی؛ به سخره گرفتن حماقت‌ها، فساد و ریاکاری اجتماعی با هدف نقد و اصلاح",
        englishDefinition:
          "A literary genre or mode that uses wit, exaggeration, irony, and ridicule to expose and critique human folly, hypocrisy, or institutional abuse.",
        wordFamily: [
          "Satirical (adj)",
          "Satirist (n)",
          "Satirize (v)",
          "Satirically (adv)"
        ],
        collocations: [
          "biting social satire",
          "incisive political satire",
          "veiled satire",
          "masterpiece of satire"
        ],
        grammarPattern: "a satire + of / on + [society/politics]; deploy satire to + [verb]",
        synonyms: ["lampoon", "social parody", "caustic critique"],
        nuanceNoteFa:
          "«comedy» صرفاً برای سرگرمی و خنداندن است و «parody» سبک یک اثر خاص را تقلید می‌کند، اما «satire» همیشه یک «هدف انتقادیِ اخلاقی یا سیاسی» در پس طنز خود دارد (مثل آثار سوییفت یا عبید زاکانی).",
        antonyms: ["panegyric", "eulogy", "earnest tribute"],
        register: "literary",
        contextExample:
          "Jonathan Swift's 'A Modest Proposal' remains the supreme benchmark of deadpan satire directed at colonial callousness.",
        contextTranslationFa:
          "«پیشنهادی متواضعانه» جاناتان سوییفت همچنان معیار برتر طنز انتقادیِ خشک و بی‌لبخند علیه سنگدلی استعماری است.",
        gapSentenceEn:
          "Beneath its playful dialogue, the play delivers a blistering ______ of corporate buzzwords and media vanity.",
        gapAnswer: "satire",
        situationHintFa:
          "اثر ادبی یا نمایشی که با طنز گزنده، فساد، ریاکاری یا حماقت اجتماعی را به نقد می‌کشد"
      },
      {
        id: "vocab-c2-2-foreshadowing",
        word: "Foreshadowing",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/fɔːˈʃæd.əʊ.ɪŋ/",
        meaningFa: "پیش‌آگهی یا زمینه‌چینی روایی؛ نشانه‌های ظریفی که از پیش مخاطب را برای رخداد آینده آماده می‌کنند",
        englishDefinition:
          "A narrative technique in which an author plants subtle hints, images, or remarks early in a text to signal later developments or catastrophes.",
        wordFamily: [
          "Foreshadow (v)",
          "Foreshadowed (adj)"
        ],
        collocations: [
          "subtle foreshadowing",
          "ominous foreshadowing",
          "serve as foreshadowing for",
          "heavy-handed foreshadowing"
        ],
        grammarPattern: "foreshadowing of + [event/tragedy]; employ / weave in + foreshadowing",
        synonyms: ["narrative prefiguring", "omen", "structural anticipation"],
        nuanceNoteFa:
          "پیش‌آگهی خوب (subtle foreshadowing) در خوانش اول کاملاً طبیعی به نظر می‌رسد و تنها در بازخوانی یا لحظه اوج معنایش آشکار می‌شود؛ اگر بیش از حد آشکار باشد به آن «telegraphing» یا «heavy-handed foreshadowing» می‌گویند.",
        antonyms: ["narrative surprise", "deus ex machina", "retrospective reveal"],
        register: "literary",
        contextExample:
          "The dead canary discovered in the opening scene offers chilling foreshadowing of the domestic suffocation that unfolds later.",
        contextTranslationFa:
          "قناری مرده‌ای که در صحنه آغازین کشف می‌شود، پیش‌آگهی تکان‌دهنده‌ای از خفقان خانگی است که در ادامه داستان رخ می‌دهد.",
        gapSentenceEn:
          "On a second reading, the narrator's casual remark about the rusted lock stands out as brilliant ______.",
        gapAnswer: "foreshadowing",
        situationHintFa:
          "سرنخ‌های ظریف و زودهنگام نویسنده در متن که خواننده را ناخودآگاه آماده اتفاق بعدی می‌کند"
      },
      {
        id: "vocab-c2-2-ambivalence",
        word: "Ambivalence",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/æmˈbɪv.ə.ləns/",
        meaningFa: "دوسوگرایی عاطفی یا اخلاقی؛ تجربه هم‌زمان دو احساس یا گرایش متضاد نسبت به یک موضوع",
        englishDefinition:
          "The simultaneous coexistence of conflicting feelings, attitudes, or moral impulses toward a person, tradition, or choice.",
        wordFamily: [
          "Ambivalent (adj)",
          "Ambivalently (adv)"
        ],
        collocations: [
          "deep-seated ambivalence",
          "moral ambivalence",
          "ambivalence toward modernity",
          "capture the protagonist's ambivalence"
        ],
        grammarPattern: "ambivalence + toward / about / regarding + [subject]",
        synonyms: ["conflictedness", "emotional duality", "torn allegiance"],
        nuanceNoteFa:
          "خطای بسیار رایج حتی در سطح C1: «ambivalence» به معنای «بی‌تفاوتی» (indifference) نیست و به معنای «ابهام زبانی» (ambiguity) هم نیست! «ambivalence» یعنی داشتنِ دو احساسِ قوی اما متضاد در یک زمان (مثل هم عشق و هم رنجش نسبت به وطن یا خانواده).",
        antonyms: ["certitude", "unequivocal devotion", "indifference"],
        register: "literary",
        contextExample:
          "The memoir's emotional resonance stems from the author's candid ambivalence toward the austere city that both shaped and stifled her.",
        contextTranslationFa:
          "طنین عاطفی این خاطرات از دوسوگرایی صادقانه نویسنده نسبت به شهر سخت‌گیری برمی‌خیزد که هم او را پرورد و هم خفه‌اش کرد.",
        gapSentenceEn:
          "Rather than portraying exile as pure tragedy, the poet conveys a poignant ______ about leaving home.",
        gapAnswer: "ambivalence",
        situationHintFa:
          "احساس دوگانه و متضاد هم‌زمان (مثلاً هم دلبستگی و هم گریز) نسبت به یک فرد یا میراث"
      },
      {
        id: "vocab-c2-2-subtext",
        word: "Subtext",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˈsʌb.tekst/",
        meaningFa: "زیرمتن؛ معنای ناگفته، تنش پنهان یا نیت واقعی در پس گفت‌وگو و سطح آشکار متن",
        englishDefinition:
          "The implicit, unspoken meaning, emotional tension, or ideological current operating beneath the explicit surface of dialogue or narration.",
        wordFamily: [
          "Subtextual (adj)",
          "Text (n)",
          "Textual (adj)"
        ],
        collocations: [
          "charged subtext",
          "decode the subtext",
          "political subtext",
          "rich emotional subtext"
        ],
        grammarPattern: "the subtext of + [scene/dialogue]; laden with / beneath the surface lies + subtext",
        synonyms: ["unspoken undercurrent", "implicit layer", "latent meaning"],
        nuanceNoteFa:
          "در نمایشنامه‌نویسی (به‌ویژه چخوف و پینتر) و داستان کوتاه مدرن، «subtext» دقیقاً همان چیزی است که شخصیت‌ها «نمی‌گویند» اما از سکوت‌ها، تغییر موضوع و لحن جملات عادی‌شان حس می‌شود.",
        antonyms: ["explicit exposition", "surface text", "literal meaning"],
        register: "literary",
        contextExample:
          "In Chekhov's plays, characters talk casually about tea and weather while an aching subtext of regret saturates every pause.",
        contextTranslationFa:
          "در نمایشنامه‌های چخوف، شخصیت‌ها به‌ظاهر درباره چای و آب‌وهوا حرف می‌زنند در حالی که زیرمتنی دردناک از حسرت هر مکث را پر کرده است.",
        gapSentenceEn:
          "An inexperienced actor may read the dinner-table lines literally and miss the hostile ______ between the siblings.",
        gapAnswer: "subtext",
        situationHintFa:
          "حرف‌ها، کینه‌ها یا احساسات ناگفته‌ای که زیر لایه ظاهراً مودبانه یک مکالمه جریان دارد"
      },
      {
        id: "vocab-c2-2-motif",
        word: "Motif",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/məʊˈtiːf/",
        meaningFa: "بن‌مایه؛ تصویر، صدا، عبارت یا الگوی تکرارشونده که ساختار و درون‌مایه اثر را به هم پیوند می‌دهد",
        englishDefinition:
          "A distinctive recurring image, phrase, sound, object, or structural element in a literary work that accumulates thematic meaning through repetition.",
        wordFamily: [
          "Leitmotif (n)"
        ],
        collocations: [
          "a recurring motif",
          "central visual motif",
          "weave a motif throughout",
          "echo an earlier motif"
        ],
        grammarPattern: "the motif of + [water / exile / clocks]; function as a recurring motif",
        synonyms: ["recurring thread", "thematic echo", "leitmotif"],
        nuanceNoteFa:
          "تفاوت کلیدی: «symbol» می‌تواند حتی یک بار ظاهر شود و نماینده یک مفهوم انتزاعی مشخص باشد، اما «motif» لزوماً «تکرارشونده» است و در طول اثر با دگرگونی تدریجی، وحدت ساختاری و ضرب‌آهنگِ درون‌مایه (theme) را می‌سازد.",
        antonyms: ["isolated detail", "one-off ornament"],
        register: "literary",
        contextExample:
          "The recurring motif of fog and muffled bells binds the novel's disparate urban chapters into a single atmosphere of disorientation.",
        contextTranslationFa:
          "بن‌مایه تکرارشونده مه و ناقوس‌های خفه، فصل‌های پراکنده شهری رمان را در فضایی واحد از سرگشتگی به هم پیوند می‌دهد.",
        gapSentenceEn:
          "Across all four movements of the novel, broken clocks appear as a haunting ______ of stalled memory.",
        gapAnswer: "motif",
        situationHintFa:
          "عنصر، تصویر یا صدایی که بارها در طول داستان یا فیلم تکرار می‌شود و بار معنایی می‌گیرد"
      },
      {
        id: "vocab-c2-2-allusion",
        word: "Allusion",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/əˈluː.ʒən/",
        meaningFa: "تلمیح و اشاره ظریف؛ ارجاع غیرمستقیم به اسطوره، تاریخ، کتاب مقدس یا اثری ادبی دیگر",
        englishDefinition:
          "A brief, indirect reference within a text to a well-known historical event, myth, figure, or earlier literary work that enriches meaning by association.",
        wordFamily: [
          "Allude (v)",
          "Allusive (adj)",
          "Allusively (adv)"
        ],
        collocations: [
          "classical allusion",
          "biblical allusion",
          "subtle literary allusion",
          "packed with veiled allusions"
        ],
        grammarPattern: "an allusion to + [myth/text/figure]; allude to + [something]",
        synonyms: ["intertextual reference", "oblique echo", "indirect citation"],
        nuanceNoteFa:
          "«allusion» (/əˈluː.ʒən/) را هرگز با «illusion» (/ɪˈluː.ʒən/ به معنای توهم) اشتباه نگیرید! همچنین تلمیح برخلاف نقل‌قول مستقیم (quotation)، متکی بر حافظه فرهنگی خواننده برای کشف پیوند است.",
        antonyms: ["explicit citation", "direct quotation"],
        register: "literary",
        contextExample:
          "T. S. Eliot's 'The Waste Land' layers dense classical and mythological allusion to contrast ancient ritual with post-war exhaustion.",
        contextTranslationFa:
          "«سرزمین هرز» تی. اس. الیوت لایه‌های متراکمی از تلمیح‌های کلاسیک و اسطوره‌ای را بر هم می‌نشاند تا آیین باستان را در برابر فرسودگی پساجنگ قرار دهد.",
        gapSentenceEn:
          "Readers unfamiliar with Greek tragedy might miss the title's subtle ______ to Antigone.",
        gapAnswer: "allusion",
        situationHintFa:
          "اشاره غیرمستقیم و ظریف نویسنده به یک اسطوره، شعر قدیمی یا رویداد تاریخی مشهور"
      },
      {
        id: "vocab-c2-2-protagonist",
        word: "Protagonist",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/prəˈtæɡ.ə.nɪst/",
        meaningFa: "شخصیت محوری (پروتاگونیست)؛ کاراکتر اصلی که کنش و دگرگونی روایت حول او می‌چرخد",
        englishDefinition:
          "The central character of a narrative, drama, or film whose choices, internal conflicts, and trajectory drive the plot forward.",
        wordFamily: [
          "Antagonist (n)",
          "Protagonism (n)"
        ],
        collocations: [
          "a flawed protagonist",
          "an unreliable protagonist",
          "the novel's central protagonist",
          "alienated protagonist"
        ],
        grammarPattern: "the protagonist of + [novel/drama]; follow the protagonist through + [arc]",
        synonyms: ["central figure", "lead character", "focal character"],
        nuanceNoteFa:
          "نکته مهم نقد ادبی: «protagonist» لزوماً «hero» (قهرمان اخلاقی و نیکوکار) نیست! یک شخصیت محوری می‌تواند ضدقهرمان (anti-hero) یا حتی فردی اخلاقاً سقوط‌کرده مثل مکبث باشد.",
        antonyms: ["antagonist", "foil", "minor character"],
        register: "literary",
        contextExample:
          "By denying her protagonist easy moral absolution, the novelist compels readers to confront the ambiguity of survival.",
        contextTranslationFa:
          "رمان‌نویس با دریغ کردن بخشایش اخلاقی آسان از شخصیت محوری خود، خوانندگان را وادار می‌کند با ابهام بقا روبه‌رو شوند.",
        gapSentenceEn:
          "Unlike traditional Victorian heroes, the story's ______ is passive, indecisive, and deeply self-deceiving.",
        gapAnswer: "protagonist",
        situationHintFa:
          "شخصیت اصلی و کانونی داستان یا نمایشنامه (حتی اگر قهرمان مثبت نباشد)"
      },
      {
        id: "vocab-c2-2-juxtaposition",
        word: "Juxtaposition",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˌdʒʌk.stə.pəˈzɪʃ.ən/",
        meaningFa: "هم‌نشینی تقابلی؛ قرار دادن دو صحنه، تصویر یا لحن متضاد در کنار هم برای خلق معنای تازه",
        englishDefinition:
          "The deliberate placement of two contrasting scenes, images, characters, or registers side by side to highlight differences and generate interpretive tension.",
        wordFamily: [
          "Juxtapose (v)",
          "Juxtaposed (adj)"
        ],
        collocations: [
          "stark juxtaposition",
          "jarring juxtaposition",
          "ironic juxtaposition",
          "through the juxtaposition of"
        ],
        grammarPattern: "the juxtaposition of + [A] + with / and / against + [B]",
        synonyms: ["contrasting placement", "collision of images", "side-by-side contrast"],
        nuanceNoteFa:
          "«juxtaposition» قوی‌تر از «comparison» است، زیرا نویسنده هیچ توضیح مستقیمی نمی‌دهد؛ صرفِ کنار هم گذاشتنِ ناگهانی دو صحنه متضاد، جرقه قضاوت و معنا را در ذهن خواننده می‌زند.",
        antonyms: ["uniformity", "seamless blending", "homogeneity"],
        register: "literary",
        contextExample:
          "The film's stark juxtaposition of a solemn cathedral baptism with coordinated gang violence remains one of cinema's most haunting sequences.",
        contextTranslationFa:
          "هم‌نشینی تقابلی و تکان‌دهنده یک غسل تعمید باشکوه در کلیسا با خشونت سازمان‌یافته در فیلم، همچنان یکی از ماندگارترین سکانس‌های سینماست.",
        gapSentenceEn:
          "By placing wedding invitations alongside casualty lists, the poet achieves an unsettling ______.",
        gapAnswer: "juxtaposition",
        situationHintFa:
          "کنار هم قرار دادنِ عمدی دو تصویر یا صحنه کاملاً متضاد برای برجسته‌کردن شکاف میان آن‌ها"
      },
      {
        id: "vocab-c2-2-dissonance",
        word: "Dissonance",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˈdɪs.ə.nəns/",
        meaningFa: "ناهمخوانی و تنش آوایی یا لحنی؛ ناهماهنگی عمدی که حس اضطراب یا شکاف درونی می‌آفریند",
        englishDefinition:
          "A deliberate lack of harmony—whether tonal, emotional, stylistic, or cognitive—that creates artistic tension, unease, or critical distance.",
        wordFamily: [
          "Dissonant (adj)",
          "Dissonantly (adv)",
          "Consonance (n)"
        ],
        collocations: [
          "tonal dissonance",
          "cognitive dissonance",
          "jarring stylistic dissonance",
          "deliberate emotional dissonance"
        ],
        grammarPattern: "dissonance between + [tone/style A] and [content B]",
        synonyms: ["discordance", "friction", "tonal clash"],
        nuanceNoteFa:
          "در نقد ادبی مدرن، «dissonance» اغلب یک نقص فنی نیست بلکه انتخابی هنرمندانه است (مثلاً روایت یک فاجعه با زبانِ سرد و اداری) تا آسایش خواننده بر هم بخورد. در روان‌شناسی نیز ترکیب «cognitive dissonance» بسیار پرکاربرد است.",
        antonyms: ["harmony", "consonance", "tonal unity"],
        register: "literary",
        contextExample:
          "The chilling dissonance between the narrator's breezy, polite tone and the brutality he describes intensifies the reader's horror.",
        contextTranslationFa:
          "ناهمخوانی هولناک میان لحن سبک و مودبانه راوی و خشونتی که توصیف می‌کند، وحشت خواننده را دوچندان می‌سازد.",
        gapSentenceEn:
          "Critics praised the director's bold use of ______—pairing cheerful folk tunes with bleak industrial landscapes.",
        gapAnswer: "dissonance",
        situationHintFa:
          "ناهمسازی و تضاد لحنی یا عاطفی که عمداً در متن یا فیلم حس تنش و ناآرامی می‌آفریند"
      },
      {
        id: "vocab-c2-2-symbolism",
        word: "Symbolism",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˈsɪm.bəl.ɪ.zəm/",
        meaningFa: "نمادپردازی؛ استفاده از اشیا، رنگ‌ها و تصاویر ملموس برای دلالت بر مفاهیم انتزاعی و لایه‌های عمیق",
        englishDefinition:
          "The artistic use of concrete objects, actions, colours, or landscapes to evoke broader abstract ideas, psychological states, or cultural values.",
        wordFamily: [
          "Symbol (n)",
          "Symbolic (adj)",
          "Symbolize (v)",
          "Symbolist (n/adj)"
        ],
        collocations: [
          "layered symbolism",
          "heavy-handed symbolism",
          "rich religious symbolism",
          "invest an object with symbolism"
        ],
        grammarPattern: "the symbolism of + [object/image]; imbued with / steeped in + symbolism",
        synonyms: ["emblematic meaning", "figurative resonance", "signification"],
        nuanceNoteFa:
          "برخلاف «allegory» که در آن هر عنصر معمولاً یک معادل دقیق و یک‌به‌یک دارد، «symbolism» بازتر، چندمعنایی‌تر و شاعرانه‌تر است و به خواننده اجازه می‌دهد تداعی‌های متنوعی از یک نماد دریافت کند.",
        antonyms: ["literalism", "plain denotation"],
        register: "literary",
        contextExample:
          "Rather than forcing heavy-handed symbolism, the novella lets the slowly silting harbour speak quietly for the town's waning ambitions.",
        contextTranslationFa:
          "داستان بلند به‌جای تحمیل نمادپردازی تصنعی، می‌گذارد بندرگاهی که به‌آرامی پر از گل‌ولای می‌شود به‌آرامی از افول آرزوهای شهر سخن بگوید.",
        gapSentenceEn:
          "Scholars have long debated the layered ______ of the green light across the bay in 'The Great Gatsby'.",
        gapAnswer: "symbolism",
        situationHintFa:
          "بار معناییِ انتزاعی و چندلایه که به یک شیء، مکان یا تصویر در اثر هنری بخشیده می‌شود"
      }
    ]
  },
  {
    id: "c2-3-historiography-collective-memory",
    level: "C2",
    topicNumber: 3,
    icon: "🏺",
    titleEn: "Historiography and Collective Memory",
    titleFa: "تاریخ‌نگاری و حافظه جمعی",
    shortDescFa:
      "واژگان پیشرفته تاریخ‌نگاری انتقادی برای نقد روایت‌های تاریخی، تحلیل اسناد آرشیوی، بازنگری تاریخی، زمان‌پریشی و حافظه جمعی",
    expectedOutcomeFa:
      "توانایی نقد روایت‌های تاریخی و تحلیل اسناد و منابع.",
    reading: {
      titleEn: "How the Past Is Written: Archives, Memory and the Craft of Historiography",
      sourceNoteFa: "مقاله تاریخ‌نگاری به سبک نشریه Past & Present (سطح C2)",
      paragraphsEn: [
        "History is never a mere inventory of settled dates; it is a disciplined act of reconstruction governed by historiography—the critical study of how historians select evidence, frame questions, and craft a coherent historical narrative. To anchor that narrative responsibly, scholars rely first on every surviving primary source and piece of archival evidence, from tax rolls and diplomatic ciphers to handwritten letters and court testimony. Yet even a contemporaneous chronicle reflects the blind spots of its author, obliging researchers to read documents both for what they affirm and for what they silently omit.",
        "Equally treacherous is the temptation of anachronism—imposing modern moral vocabularies or political categories onto societies that never conceived of themselves in those terms. Careful restoration of historical context guards against this distortion, exposing how interpretive bias can colour both original witnesses and retrospective commentators writing decades after the event. When newly declassified archives overturn an entrenched orthodoxy, legitimate scholarly revisionism serves as the lifeblood of historical inquiry rather than an assault on truth.",
        "Complicating the historian's task further is the powerful gravitational pull of collective memory. Public monuments, school syllabi, and national commemorations inevitably simplify ambiguous eras into emotionally resonant stories—reminding us that what a society chooses to remember, and what it agrees to forget, tells us as much about the present as about the past."
      ],
      gistQuestionFa:
        "تفاوت میان تاریخ‌نگاری علمی (بر پایه اسناد و بافت تاریخی) با حافظه جمعی چیست و چرا بازنگری تاریخی (revisionism) معتبر بخشی ضروری از پژوهش تاریخی است؟"
    },
    listening: {
      titleEn: "History Department Colloquium: Declassified Archives and Collective Memory",
      instructionFa:
        "به گفت‌وگوی دو مورخ درباره بازگشایی اسناد آرشیوی گوش دهید و به تمایز primary/secondary sources، retrospective/contemporaneous و revisionism/falsification دقت کنید.",
      script: [
        {
          speaker: "Chair",
          textEn:
            "Dr. Alvarez, your book challenges the accepted historical narrative of the 1954 trade talks. Critics in the press have already labelled it 'revisionism'. How do you respond?"
        },
        {
          speaker: "Dr. Alvarez",
          textEn:
            "I take scholarly revisionism as a compliment! Historiography evolves whenever fresh archival evidence surfaces. We aren't engaging in falsification; we're correcting older accounts using newly unsealed diplomatic cables."
        },
        {
          speaker: "Prof. Mensah",
          textEn:
            "And that highlights why distinguishing a primary source from later retrospective memoirs matters so much. Memoirs written thirty years afterward inevitably filter events through hindsight and interpretive bias."
        },
        {
          speaker: "Chair",
          textEn:
            "Still, aren't contemporaneous letters and parliamentary testimony shaped by political pressures of their own moment?"
        },
        {
          speaker: "Dr. Alvarez",
          textEn:
            "Absolutely—which is why placing every document inside its exact historical context prevents anachronism. You cross-check private diaries against official minutes."
        },
        {
          speaker: "Prof. Mensah",
          textEn:
            "The real friction arises when archival findings collide with cherished collective memory. Societies cling to tidy heroic stories even when the paper trail proves far messier."
        },
        {
          speaker: "Chair",
          textEn:
            "Which makes rigorous, source-driven historiography more vital than ever."
        }
      ],
      shadowingSentences: [
        "Rigorous historiography tests every historical narrative against verifiable archival evidence.",
        "Comparing contemporaneous records with retrospective memoirs helps historians detect interpretive bias.",
        "Legitimate scholarly revisionism refines our understanding whenever a new primary source emerges.",
        "Careful attention to historical context protects scholars from slipping into careless anachronism.",
        "Public monuments often reflect selective collective memory rather than the messy testimony of the archive."
      ]
    },
    extractionTipsFa:
      "ترکیب‌های تخصصی نقد منابع تاریخی را کنار هم یادداشت کنید: corroborate archival evidence، guard against anachronism، place in historical context، challenge the dominant historical narrative و interrogate a primary source.",
    analysisFocusFa:
      "تفاوت primary و secondary sources، retrospective و contemporaneous، و revisionism و falsification.",
    sentencePracticeFa:
      "درباره نقد یک روایت تاریخی مشهور یا فیلم تاریخی ۴ جمله بنویسید که تمایز primary/secondary source، contemporaneous/retrospective و revisionism/anachronism را به‌دقت نشان دهد.",
    speaking: {
      instructionFa:
        "به مدت ۳ تا ۵ دقیقه درباره چگونگی شکل‌گیری روایت‌های تاریخی، تفاوت تاریخ‌نگاری مستند با حافظه جمعی، و خطر زمان‌پریشی و سوگیری تفسیری در خوانش گذشته صحبت کنید. حداقل ۸ واژه هدف را به کار ببرید.",
      minMinutes: 3,
      maxMinutes: 5,
      guidingQuestionsEn: [
        "Why do historians treat contemporaneous diaries differently from retrospective autobiographies?",
        "Where is the boundary between evidence-based historical revisionism and ideological falsification?",
        "How does collective memory shape public debates over monuments, museums, and history curricula?",
        "Why is avoiding anachronism so challenging when evaluating moral norms in distant historical contexts?"
      ]
    },
    writing: {
      instructionFa:
        "یک مقاله تحلیلی (۲۴۰ تا ۳۴۰ کلمه) درباره این پرسش بنویسید: «وقتی شواهد آرشیوی تازه با حافظه جمعی و روایت رسمیِ پذیرفته‌شده تعارض پیدا می‌کنند، مسئولیت مورخ چیست؟» حداقل ۹ واژه هدف را به کار ببرید.",
      targetWordsMin: 240,
      targetWordsMax: 340,
      starterHintEn:
        "Because collective memory prizes emotional coherence over documentary complexity, fresh archival evidence frequently unsettles the established historical narrative..."
    },
    weeklyRotationAnglesFa: [
      "هفته اول: نقد یک فیلم یا سریال تاریخی از منظر زمان‌پریشی (anachronism) و بافت تاریخی",
      "هفته دوم: بررسی نقش اسناد آرشیوی تازه منتشرشده در بازنگری تاریخ قرن بیستم",
      "هفته سوم: مقایسه شهادت شفاهی (oral testimony) و اسناد رسمی دولتی از نظر سوگیری تفسیری"
    ],
    words: [
      {
        id: "vocab-c2-3-revisionism",
        word: "Revisionism",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/rɪˈvɪʒ.ən.ɪ.zəm/",
        meaningFa: "بازنگری‌گرایی تاریخی؛ بازخوانی و اصلاح روایت‌های تاریخی تثبیت‌شده بر پایه شواهد یا پرسش‌های تازه",
        englishDefinition:
          "The re-examination and reinterpretation of established historical narratives in light of newly discovered evidence or fresh analytical perspectives.",
        wordFamily: [
          "Revise (v)",
          "Revisionist (n/adj)",
          "Revision (n)"
        ],
        collocations: [
          "historical revisionism",
          "scholarly revisionism",
          "ideological revisionism",
          "wave of revisionism"
        ],
        grammarPattern: "engage in / distinguish scholarly + revisionism + from [denialism/falsification]",
        synonyms: ["reinterpretation", "historiographical reassessment"],
        nuanceNoteFa:
          "تمایز حیاتی C2: در زبان روزنامه‌نگاری، «revisionism» گاهی بار منفیِ تحریف دارد، اما در تاریخ‌نگاری آکادمیک، «scholarly revisionism» امری مشروع و ضروری برای اصلاح خطاهای گذشته بر مبنای اسناد جدید است و کاملاً با «historical falsification/denialism» (جعل و انکار عمدی) تفاوت دارد.",
        antonyms: ["historiographical orthodoxy", "dogmatic consensus"],
        register: "academic",
        contextExample:
          "Far from being ideological distortion, evidence-driven revisionism has overturned numerous colonial myths about pre-modern African trade.",
        contextTranslationFa:
          "بازنگری‌گراییِ مبتنی بر شواهد، به‌دور از تحریف ایدئولوژیک، بسیاری از افسانه‌های استعماری درباره تجارت آفریقای پیشامدرن را واژگون کرده است.",
        gapSentenceEn:
          "Opening former state archives in the 1990s sparked a productive wave of diplomatic ______.",
        gapAnswer: "revisionism",
        situationHintFa:
          "بازبینی و بازنویسی علمی یک روایت تاریخی قدیمی پس از یافتن اسناد و دیدگاه‌های تازه"
      },
      {
        id: "vocab-c2-3-historical-narrative",
        word: "Historical Narrative",
        partOfSpeech: "phrase",
        partOfSpeechFa: "عبارت اسمی",
        ipa: "/hɪˈstɒr.ɪ.kəl ˈnær.ə.tɪv/",
        meaningFa: "روایت تاریخی؛ ساختار داستانی و علّی که به رویدادهای پراکنده گذشته معنا و پیوستگی می‌بخشد",
        englishDefinition:
          "A structured, interpretive account that weaves selected past events into a coherent sequence with causation, significance, and perspective.",
        wordFamily: [
          "History (n)",
          "Historical (adj)",
          "Narrate (v)",
          "Narrative (n/adj)"
        ],
        collocations: [
          "dominant historical narrative",
          "contest a historical narrative",
          "construct a historical narrative",
          "competing historical narratives"
        ],
        grammarPattern: "shape / challenge / dismantle + a historical narrative",
        synonyms: ["historiographical account", "master narrative", "chronicled framing"],
        nuanceNoteFa:
          "به کار بردن «historical narrative» به‌جای «history» تأکید می‌کند که گذشته به خودی خود قصه‌ای واحد نیست؛ بلکه مورخان، دولت‌ها و جوامع از میان انبوه وقایع، روایت‌هایی انتخابی و گاه رقیب می‌سازند.",
        antonyms: ["raw chronology", "uninterpreted chronicle"],
        register: "academic",
        contextExample:
          "Including women's guild petitions fundamentally reshaped the dominant historical narrative of early European industrialization.",
        contextTranslationFa:
          "گنجاندن دادخواست‌های صنفی زنان، روایت تاریخی غالب درباره صنعتی‌شدن اولیه اروپا را به‌طور بنیادین دگرگون کرد.",
        gapSentenceEn:
          "Post-conflict truth commissions often struggle to reconcile deeply polarized ______s.",
        gapAnswer: "historical narrative",
        situationHintFa:
          "چارچوب روایی و تفسیری که از رویدادهای گذشته ساخته و در کتاب‌ها یا حافظه عمومی تثبیت می‌شود"
      },
      {
        id: "vocab-c2-3-collective-memory",
        word: "Collective Memory",
        partOfSpeech: "phrase",
        partOfSpeechFa: "عبارت اسمی",
        ipa: "/kəˈlek.tɪv ˈmem.ər.i/",
        meaningFa: "حافظه جمعی؛ مجموعه خاطرات، نمادها و برداشت‌های مشترک یک جامعه از گذشته خود",
        englishDefinition:
          "The shared pool of memories, commemorations, trauma, and cultural representations of the past held and transmitted by a social group.",
        wordFamily: [
          "Collective (adj)",
          "Memory (n)",
          "Memorable (adj)",
          "Commemorate (v)"
        ],
        collocations: [
          "seared into collective memory",
          "shape collective memory",
          "fade from collective memory",
          "selective collective memory"
        ],
        grammarPattern: "etched in / preserved in / excluded from + collective memory",
        synonyms: ["cultural remembrance", "public memory", "shared recollection"],
        nuanceNoteFa:
          "در مطالعات موریس هالبواکس و تاریخ‌نگاری مدرن، «collective memory» با «academic history» متفاوت است: حافظه جمعی عاطفی، هویت‌ساز و گزینشی است، در حالی که تاریخ‌نگاری انتقادی می‌کوشد حتی بخش‌های ناخوشایند و فراموش‌شده را بازیابی کند.",
        antonyms: ["collective amnesia", "archival historiography (contrast)"],
        register: "academic",
        contextExample:
          "Although the 1918 influenza claimed tens of millions of lives, it remained oddly muted in Western collective memory compared with the First World War.",
        contextTranslationFa:
          "اگرچه آنفولانزای ۱۹۱۸ جان ده‌ها میلیون نفر را گرفت، در مقایسه با جنگ جهانی اول به طرز عجیبی در حافظه جمعی غرب کم‌رنگ باقی ماند.",
        gapSentenceEn:
          "Public memorials do not merely record the past; they actively curate a nation's ______.",
        gapAnswer: "collective memory",
        situationHintFa:
          "آنچه یک ملت یا جامعه به شکل مشترک از گذشته به یاد می‌آورد، بزرگ می‌دارد یا فراموش می‌کند"
      },
      {
        id: "vocab-c2-3-archival-evidence",
        word: "Archival Evidence",
        partOfSpeech: "phrase",
        partOfSpeechFa: "عبارت اسمی",
        ipa: "/ɑːˈkaɪ.vəl ˈev.ɪ.dəns/",
        meaningFa: "شواهد آرشیوی؛ اسناد، نامه‌ها، دفاتر و مدارک محفوظ در بایگانی‌ها برای راستی‌آزمایی تاریخ",
        englishDefinition:
          "Original documentary records—such as ledgers, correspondence, treaties, and administrative files—preserved in archives and used to verify historical claims.",
        wordFamily: [
          "Archive (n/v)",
          "Archival (adj)",
          "Archivist (n)",
          "Evidence (n)"
        ],
        collocations: [
          "unearth archival evidence",
          "sparse archival evidence",
          "corroborate with archival evidence",
          "newly declassified archival evidence"
        ],
        grammarPattern: "draw upon / verify against / lack + archival evidence",
        synonyms: ["documentary record", "manuscript proof", "repository holdings"],
        nuanceNoteFa:
          "مورخان حرفه‌ای می‌دانند که «archival evidence» خود نیز ممکن است دچار «سوگیری بقا» باشد—زیرا حکومت‌ها و نخبگان بیشتر اسناد تولید و نگهداری کرده‌اند تا گروه‌های حاشیه‌ای.",
        antonyms: ["oral folklore", "unverified hearsay"],
        register: "academic",
        contextExample:
          "Without surviving archival evidence from provincial customs houses, estimates of seventeenth-century silk volumes remain tentative.",
        contextTranslationFa:
          "بدون شواهد آرشیویِ باقی‌مانده از گمرک‌خانه‌های ایالتی، برآوردها از حجم تجارت ابریشم قرن هفدهم همچنان غیرقطعی می‌ماند.",
        gapSentenceEn:
          "The biographer spent four years in municipal basements cross-checking family legends against ______.",
        gapAnswer: "archival evidence",
        situationHintFa:
          "مدارک و اسناد مکتوب و تاریخی نگهداری‌شده در بایگانی‌های ملی، قضایی یا خصوصی"
      },
      {
        id: "vocab-c2-3-anachronism",
        word: "Anachronism",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/əˈnæk.rə.nɪ.zəm/",
        meaningFa: "زمان‌پریشی؛ قرار دادن شیء، مفهوم یا قضاوت یک عصر در دوره‌ای تاریخی که هنوز وجود نداشته است",
        englishDefinition:
          "The error of placing an object, custom, concept, or modern value system in a historical period to which it does not chronologically belong.",
        wordFamily: [
          "Anachronistic (adj)",
          "Anachronistically (adv)"
        ],
        collocations: [
          "glaring anachronism",
          "conceptual anachronism",
          "guard against anachronism",
          "guilty of anachronism"
        ],
        grammarPattern: "anachronism in + [text/film]; avoid / slip into + anachronism",
        synonyms: ["chronological error", "presentism (related)", "temporal misplacement"],
        nuanceNoteFa:
          "در سطح C2، «anachronism» فقط اشتباه ظاهری در فیلم‌ها (مثل ساعت مچی در روم باستان) نیست؛ مهم‌تر از آن «conceptual anachronism» است، یعنی نسبت دادن مفاهیم مدرن (مثل ناسیونالیسم قرن نوزدهمی) به امپراتوری‌های باستان.",
        antonyms: ["historical fidelity", "period authenticity"],
        register: "academic",
        contextExample:
          "Describing medieval merchant guilds as 'free-market corporations' commits a serious conceptual anachronism.",
        contextTranslationFa:
          "توصیف اصناف بازرگانی قرون وسطی به عنوان «شرکت‌های بازار آزاد» مرتکب نوعی زمان‌پریشی مفهومی جدی می‌شود.",
        gapSentenceEn:
          "Critics faulted the drama not for costume errors, but for the ______ of giving seventeenth-century courtiers modern therapy vocabulary.",
        gapAnswer: "anachronism",
        situationHintFa:
          "فرافکنی ابزارها، مفاهیم یا واژگان دنیای امروز به یک دوره تاریخی قدیمی‌تر"
      },
      {
        id: "vocab-c2-3-contemporaneous",
        word: "Contemporaneous",
        partOfSpeech: "adjective",
        partOfSpeechFa: "صفت",
        ipa: "/kənˌtem.pəˈreɪ.ni.əs/",
        meaningFa: "هم‌عصر و هم‌زمان با رویداد؛ سند یا روایتی که دقیقاً در همان مقطع وقوع حادثه پدید آمده است",
        englishDefinition:
          "Existing, occurring, or recorded at the exact same historical period as the event under examination.",
        wordFamily: [
          "Contemporary (adj/n)",
          "Contemporaneously (adv)"
        ],
        collocations: [
          "contemporaneous account",
          "contemporaneous records",
          "contemporaneous with",
          "contemporaneous witness"
        ],
        grammarPattern: "contemporaneous + with + [event/era]; a contemporaneous + [diary/report]",
        synonyms: ["coeval", "concurrent", "period-specific"],
        nuanceNoteFa:
          "تفاوت بسیار دقیق: «contemporary» می‌تواند به معنای «امروزی و معاصر ما» باشد و ایجاد ابهام کند، اما «contemporaneous» در تاریخ‌نگاری و حقوق کاملاً دقیق است و یعنی «هم‌زمان با خودِ آن رویداد تاریخی» (در تقابل با retrospective که سال‌ها بعد نوشته شده).",
        antonyms: ["retrospective", "posthumous", "subsequent"],
        register: "academic",
        contextExample:
          "Contemporaneous merchant letters offer an immediacy that polished memoirs composed forty years later rarely preserve.",
        contextTranslationFa:
          "نامه‌های هم‌زمانِ بازرگانان بی‌واسطه‌گی و طراوتی دارند که خاطرات پیراسته‌ای که چهل سال بعد نوشته شده‌اند به‌ندرت حفظ می‌کنند.",
        gapSentenceEn:
          "Courts and historians alike place high evidentiary weight on ______ notes written immediately after a meeting.",
        gapAnswer: "contemporaneous",
        situationHintFa:
          "سند، یادداشت یا گزارشی که دقیقاً در زمان وقوع رویداد ثبت شده، نه سال‌ها بعد"
      },
      {
        id: "vocab-c2-3-retrospective",
        word: "Retrospective",
        partOfSpeech: "adjective",
        partOfSpeechFa: "صفت",
        ipa: "/ˌret.rəˈspek.tɪv/",
        meaningFa: "گذشته‌نگر و پسینی؛ نگاه یا روایتی که پس از گذشت زمان و با آگاهی از پایان ماجرا به گذشته بازمی‌گردد",
        englishDefinition:
          "Looking back upon, evaluating, or reconstructing past events from a later vantage point, often shaped by hindsight.",
        wordFamily: [
          "Retrospect (n)",
          "Retrospection (n)",
          "Retrospectively (adv)"
        ],
        collocations: [
          "retrospective account",
          "retrospective rationalization",
          "retrospective lens",
          "in retrospect"
        ],
        grammarPattern: "a retrospective + [memoir / assessment / analysis / justification]",
        synonyms: ["hindsight-shaped", "backward-looking", "ex post facto"],
        nuanceNoteFa:
          "در تاریخ‌نگاری، روایت‌های «retrospective» (مانند خاطرات سیاستمداران پس از بازنشستگی) همواره با خطر «خطای پسینی» (hindsight bias) و توجیه تصمیم‌های گذشته روبه‌رو هستند.",
        antonyms: ["contemporaneous", "prospective", "anticipatory"],
        register: "formal",
        contextExample:
          "Many statesmen's retrospective memoirs impose tidy strategic foresight onto decisions that were actually improvised in panic.",
        contextTranslationFa:
          "بسیاری از خاطرات پسینیِ دولتمردان، دوراندیشی راهبردیِ مرتبی را به تصمیم‌هایی نسبت می‌دهند که در واقع در اوج هراس و به‌طور بداهه گرفته شده بودند.",
        gapSentenceEn:
          "Viewed through a ______ lens, the financial crash looked inevitable, though few contemporaries saw it coming.",
        gapAnswer: "retrospective",
        situationHintFa:
          "بازنگری به گذشته از جایگاه امروز و پس از آنکه نتیجه ماجرا معلوم شده است"
      },
      {
        id: "vocab-c2-3-historiography",
        word: "Historiography",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/hɪˌstɒr.iˈɒɡ.rə.fi/",
        meaningFa: "تاریخ‌نگاری؛ علم روش‌شناسی نگارش تاریخ و مطالعه تحول دیدگاه‌های مورخان درباره یک موضوع",
        englishDefinition:
          "The study of the methods, assumptions, and changing interpretive traditions through which historians research and write about the past.",
        wordFamily: [
          "Historiographical (adj)",
          "Historiographer (n)",
          "Historian (n)"
        ],
        collocations: [
          "modern historiography",
          "historiographical turn",
          "survey the historiography of",
          "critical historiography"
        ],
        grammarPattern: "the historiography of + [era/topic]; contribute to + historiography",
        synonyms: ["history of historical writing", "historical methodology"],
        nuanceNoteFa:
          "تفاوت کلیدی: «history» خودِ رویدادهای گذشته یا گزارش آن‌هاست، اما «historiography» یعنی «تاریخِ تاریخ‌نگاری»—یعنی بررسی اینکه مورخان نسل‌های مختلف چگونه و با چه روش و زاویه‌ای همان رویداد را روایت کرده‌اند.",
        antonyms: ["uncritical chronicling"],
        register: "academic",
        contextExample:
          "Every doctoral dissertation in history opens by mapping the existing historiography to show where prior interpretations diverge.",
        contextTranslationFa:
          "هر رساله دکتری تاریخ با ترسیم تاریخ‌نگاری موجود آغاز می‌شود تا نشان دهد تفسیرهای پیشین در کجا از یکدیگر جدا می‌شوند.",
        gapSentenceEn:
          "Post-colonial ______ shifted scholarly attention away from imperial capitals toward local archives and vernacular sources.",
        gapAnswer: "historiography",
        situationHintFa:
          "مطالعه روش‌ها، مکاتب و دگرگونی شیوه نوشتن تاریخ در طول زمان"
      },
      {
        id: "vocab-c2-3-testimony",
        word: "Testimony",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˈtes.tɪ.mə.ni/",
        meaningFa: "شهادت و گواهی؛ روایت دست‌اول شاهد عینی یا بازمانده که هم در تاریخ شفاهی و هم در دادگاه مستند قرار می‌گیرد",
        englishDefinition:
          "A formal oral or written statement given by a witness or survivor attesting to lived events, used as legal or historical evidence.",
        wordFamily: [
          "Testify (v)",
          "Testimonial (n/adj)",
          "Testator (n)"
        ],
        collocations: [
          "eyewitness testimony",
          "oral testimony",
          "sworn testimony",
          "corroborate survivor testimony"
        ],
        grammarPattern: "testimony + of [witness] / to [fact]; bear testimony to + [something]",
        synonyms: ["witness account", "attestation", "deposition"],
        nuanceNoteFa:
          "در تاریخ شفاهی، «testimony» صرفاً یک «خاطره شخصی» (recollection) نیست؛ بلکه بار اخلاقی و حقوقیِ «گواهی دادن از سوی شاهد یا بازمانده» را دارد و اغلب در کنار اسناد آرشیوی بررسی می‌شود.",
        antonyms: ["hearsay", "speculation", "silence"],
        register: "formal",
        contextExample:
          "Recording oral testimony from elderly dockworkers preserved labour practices that never appeared in official port registries.",
        contextTranslationFa:
          "ضبط شهادت شفاهی کارگران سالمند اسکله، روال‌های کاری‌ای را حفظ کرد که هرگز در دفاتر رسمی بندر ثبت نشده بودند.",
        gapSentenceEn:
          "Historians cross-referenced survivor ______ with municipal transport logs to reconstruct the evacuation route.",
        gapAnswer: "testimony",
        situationHintFa:
          "روایت و گواهی مستقیم شاهد عینی یا بازمانده یک رویداد تاریخی یا حقوقی"
      },
      {
        id: "vocab-c2-3-primary-source",
        word: "Primary Source",
        partOfSpeech: "phrase",
        partOfSpeechFa: "عبارت اسمی",
        ipa: "/ˈpraɪ.mər.i sɔːs/",
        meaningFa: "منبع دست‌اول؛ سند، اثر، نامه یا شیء به‌جامانده مستقیم از خود دوره تاریخی مورد پژوهش",
        englishDefinition:
          "An original document, artefact, recording, or firsthand account created during the period being studied, offering direct unmediated evidence.",
        wordFamily: [
          "Primary (adj)",
          "Source (n)",
          "Secondary source (n)"
        ],
        collocations: [
          "interrogate a primary source",
          "ground an argument in primary sources",
          "untapped primary source",
          "primary source analysis"
        ],
        grammarPattern: "rely on / cross-examine / cite + a primary source",
        synonyms: ["firsthand document", "original artefact", "direct record"],
        nuanceNoteFa:
          "تفاوت بنیادین: «primary source» سند مستقیمِ خودِ آن دوره است (معاهده، نامه، عکس، آمار)، اما «secondary source» تحلیل و تفسیر بعدیِ مورخان درباره آن اسناد (مقاله یا کتاب تاریخی) است. هر منبع دست‌اول نیز باید از نظر سوگیری نقد شود.",
        antonyms: ["secondary source", "tertiary synthesis"],
        register: "academic",
        contextExample:
          "A nineteenth-century census ledger serves as an invaluable primary source for tracking urban migration patterns.",
        contextTranslationFa:
          "دفتر سرشماری قرن نوزدهم به عنوان منبعی دست‌اول و ارزشمند برای ردیابی الگوهای مهاجرت شهری به کار می‌رود.",
        gapSentenceEn:
          "Undergraduate seminars train students to read every ______ critically rather than taking its claims at face value.",
        gapAnswer: "primary source",
        situationHintFa:
          "مدرک، نامه، عکس یا سندی که مستقیماً از زمان وقوع حادثه باقی مانده نه تحلیل مورخان بعدی"
      },
      {
        id: "vocab-c2-3-interpretive-bias",
        word: "Interpretive Bias",
        partOfSpeech: "phrase",
        partOfSpeechFa: "عبارت اسمی",
        ipa: "/ɪnˈtɜː.prə.tɪv ˈbaɪ.əs/",
        meaningFa: "سوگیری تفسیری؛ گرایش ناآگاهانه یا ایدئولوژیک پژوهشگر یا شاهد در جهت دادن به معنای اسناد",
        englishDefinition:
          "The systematic tendency to read, select, or weigh ambiguous historical or empirical evidence in ways that confirm pre-existing beliefs or agendas.",
        wordFamily: [
          "Interpret (v)",
          "Interpretation (n)",
          "Interpretive (adj)",
          "Bias (n/v)"
        ],
        collocations: [
          "account for interpretive bias",
          "unconscious interpretive bias",
          "coloured by interpretive bias",
          "minimize interpretive bias"
        ],
        grammarPattern: "free from / susceptible to / reveal + interpretive bias",
        synonyms: ["hermeneutic slant", "confirmation tilt", "analytical partiality"],
        nuanceNoteFa:
          "«interpretive bias» با دروغ‌پردازی عمدی فرق دارد: ممکن است دو مورخ صادق دقیقاً همان سند آرشیوی را بخوانند، اما پیش‌فرض‌های فکری هر یک موجب سوگیری تفسیری متفاوتی در وزن‌دهی به شواهد شود.",
        antonyms: ["analytical impartiality", "reflexive objectivity"],
        register: "academic",
        contextExample:
          "Even scrupulous historians must guard against interpretive bias when translating loaded political terms from an unfamiliar era.",
        contextTranslationFa:
          "حتی مورخان بسیار وسواسی نیز هنگام ترجمه اصطلاحات سیاسیِ باردار از دوره‌ای ناآشنا باید مراقب سوگیری تفسیری باشند.",
        gapSentenceEn:
          "Peer review by scholars from diverse traditions helps expose hidden ______ in national histories.",
        gapAnswer: "interpretive bias",
        situationHintFa:
          "تأثیر پیش‌فرض‌ها و باورهای قبلی مورخ یا مفسر بر نحوه خوانش و معنابخشی به اسناد"
      },
      {
        id: "vocab-c2-3-historical-context",
        word: "Historical Context",
        partOfSpeech: "phrase",
        partOfSpeechFa: "عبارت اسمی",
        ipa: "/hɪˈstɒr.ɪ.kəl ˈkɒn.tekst/",
        meaningFa: "بافت تاریخی؛ شرایط سیاسی، اقتصادی، فرهنگی و فکریِ ویژه‌ای که یک رویداد یا متن در آن پدید آمده است",
        englishDefinition:
          "The specific social, political, intellectual, and material circumstances of a time and place that shape how events and texts were understood.",
        wordFamily: [
          "Context (n)",
          "Contextual (adj)",
          "Contextualize (v)",
          "Decontextualize (v)"
        ],
        collocations: [
          "situate within its historical context",
          "strip of historical context",
          "broader historical context",
          "reconstruct the historical context"
        ],
        grammarPattern: "in / within / divorced from + its historical context",
        synonyms: ["period milieu", "socio-historical backdrop", "temporal setting"],
        nuanceNoteFa:
          "درک «historical context» به معنای توجیه اخلاقی اشتباهات گذشته نیست؛ بلکه شرط فهم دقیق انگیزه‌ها، امکانات و معنای واقعی واژگان در آن دوره است (contextualization vs. exoneration).",
        antonyms: ["decontextualized reading", "ahistorical abstraction"],
        register: "academic",
        contextExample:
          "Read outside its eighteenth-century historical context, the pamphlet's guarded praise of parliamentary privilege appears baffling.",
        contextTranslationFa:
          "اگر این رساله بیرون از بافت تاریخی قرن هجدهم خوانده شود، ستایش محتاطانه آن از امتیاز پارلمانی گیج‌کننده به نظر می‌رسد.",
        gapSentenceEn:
          "Quoting a nineteenth-century speech without explaining its ______ risks distorting what its audience understood.",
        gapAnswer: "historical context",
        situationHintFa:
          "فضای فکری، اجتماعی و سیاسیِ زمان وقوع یک رویداد که بدون آن متن یا کنش درست فهمیده نمی‌شود"
      }
    ]
  },
  {
    id: "c2-4-philosophy-of-science-uncertainty",
    level: "C2",
    topicNumber: 4,
    icon: "🌌",
    titleEn: "Philosophy of Science and Uncertainty",
    titleFa: "فلسفه علم و عدم قطعیت",
    shortDescFa:
      "واژگان دقیق معرفت‌شناسی و فلسفه علم برای تحلیل ابطال‌پذیری، چرخش پارادایمی، استنتاج، تکرارپذیری و بیان ظریف درجات اطمینان علمی",
    expectedOutcomeFa:
      "توانایی بیان دقیق درجات اطمینان و ارزیابی ادعاهای علمی.",
    reading: {
      titleEn: "Living With Provisional Truth: Epistemology, Rigour and Scientific Change",
      sourceNoteFa: "مقاله فلسفه علم به سبک نشریه Aeon و British Journal for the Philosophy of Science (سطح C2)",
      paragraphsEn: [
        "Public trust in science often founders on a misleading caricature: the belief that scientific inquiry delivers immutable dogma rather than disciplined, provisional knowledge. Modern epistemology starts from a humbler yet far sturdier premise. Because every empirical measurement carries irreducible uncertainty, scientific progress depends less on declaring final certainty than on strengthening the evidentiary basis behind each explanatory inference and subjecting every claim to stringent methodological rigour.",
        "In Karl Popper's classic formulation, what distinguishes a genuine scientific theory from a merely speculative assertion is falsifiability—the willingness to specify observations that could prove the theory wrong. Even an elegant model with high intuitive plausibility must demonstrate both a coherent causal mechanism and independent replicability across laboratories before scientists treat it as settled. When anomalies accumulate that existing frameworks can no longer absorb without ad-hoc patches, science occasionally undergoes a sweeping paradigm shift, recasting the very questions researchers think to ask.",
        "Recognizing that scientific conclusions remain provisional does not diminish their authority; on the contrary, it explains why science earns rational confidence. A discipline built to expose its own blind spots, quantify uncertainty, and revise assumptions in light of superior evidence is far more trustworthy than any creed that claims infallibility."
      ],
      gistQuestionFa:
        "چرا موقتی و قابل‌بازنگری بودن (provisional) دانش علمی نه نشانه ضعف، بلکه منبع اصلی اعتبار معرفتی آن است و ابطال‌پذیری و تکرارپذیری چه نقشی در این فرآیند دارند؟"
    },
    listening: {
      titleEn: "Philosophy of Science Symposium: Replication Crises and Paradigm Shifts",
      instructionFa:
        "به گفت‌وگوی سمپوزیوم فلسفه علم گوش دهید و به تمایز دقیق plausibility/probability، inference/assumption و speculation/hypothesis توجه نمایید.",
      script: [
        {
          speaker: "Moderator",
          textEn:
            "Dr. Sato, the recent replicability crisis in behavioural science has alarmed the public. Does it signal a failure of scientific epistemology?"
        },
        {
          speaker: "Dr. Sato",
          textEn:
            "Quite the opposite—it shows methodological rigour working as intended. When independent labs test replicability and find weak effects, they expose claims that rested on a thin evidentiary basis."
        },
        {
          speaker: "Prof. Becker",
          textEn:
            "I agree, though we should also examine how easily speculative ideas get packaged as mature hypotheses. High narrative plausibility can fool reviewers even when the underlying causal mechanism is barely sketched."
        },
        {
          speaker: "Moderator",
          textEn:
            "How should scientists communicate uncertainty without making rigorous inference sound like guesswork?"
        },
        {
          speaker: "Dr. Sato",
          textEn:
            "By being candid that all empirical models are provisional—and explaining falsifiability clearly. An inference grounded in calibrated data differs fundamentally from an untested assumption."
        },
        {
          speaker: "Prof. Becker",
          textEn:
            "And when persistent anomalies force a genuine paradigm shift, we aren't watching science collapse; we're watching it graduate to a deeper explanatory framework."
        },
        {
          speaker: "Moderator",
          textEn:
            "So precision about what we know—and how confidently we know it—remains the true hallmark of scientific maturity."
        }
      ],
      shadowingSentences: [
        "Scientific epistemology treats even well-tested theories as disciplined, provisional knowledge rather than dogma.",
        "Falsifiability separates testable scientific hypotheses from purely speculative conjectures.",
        "Intuitive plausibility is no substitute for a verified causal mechanism and independent replicability.",
        "Communicating uncertainty transparently strengthens rather than weakens the evidentiary basis of research.",
        "Sustained methodological rigour prepares the ground when stubborn anomalies trigger a paradigm shift."
      ]
    },
    extractionTipsFa:
      "هم‌آیی‌های دقیق فلسفه علم را استخراج کنید: meet the criterion of falsifiability، trigger a paradigm shift، draw a warranted inference، rest on a fragile evidentiary basis و remain strictly provisional.",
    analysisFocusFa:
      "تفاوت plausibility و probability، inference و assumption، و speculation و hypothesis.",
    sentencePracticeFa:
      "درباره یک نظریه نوظهور (مثلاً در اخترفیزیک، علوم اعصاب یا هوش مصنوعی) ۴ جمله دقیق بنویسید و تمایز plausibility/probability، inference/assumption و speculation/hypothesis را آشکار کنید.",
    speaking: {
      instructionFa:
        "به مدت ۳ تا ۵ دقیقه درباره ماهیت دانش علمی، بحران تکرارپذیری، تفاوت فرضیه ابطال‌پذیر با گمانه‌زنی و چگونگی بیان صادقانه عدم قطعیت برای عموم صحبت کنید. حداقل ۸ واژه هدف را به کار ببرید.",
      minMinutes: 3,
      maxMinutes: 5,
      guidingQuestionsEn: [
        "Why does Karl Popper's criterion of falsifiability remain central when separating science from speculative claims?",
        "How does intuitive plausibility differ from quantified statistical probability?",
        "Why do some members of the public misread scientific uncertainty and provisional conclusions as institutional failure?",
        "What distinguishes a routine methodological revision from a genuine Kuhn-style paradigm shift?"
      ]
    },
    writing: {
      instructionFa:
        "یک جستار فلسفی-علمی (۲۴۰ تا ۳۴۰ کلمه) بنویسید و توضیح دهید چگونه معرفت‌شناسی علمی می‌تواند هم‌زمان موقتی بودن دانش و عدم قطعیت را بپذیرد و در عین حال در برابر ادعاهای گمانه‌زنانه و بی‌اساس استوار بماند. حداقل ۹ واژه هدف را به کار ببرید.",
      targetWordsMin: 240,
      targetWordsMax: 340,
      starterHintEn:
        "Paradoxically, the intellectual authority of modern science derives not from claims of finality, but from an epistemology built around falsifiability, replicability, and provisional inference..."
    },
    weeklyRotationAnglesFa: [
      "هفته اول: تحلیل یک چرخش پارادایمی تاریخی (مانند گذار از فیزیک نیوتنی به نسبیت یا تکتونیک صفحه‌ای)",
      "هفته دوم: بررسی بحران تکرارپذیری (replicability) در روان‌شناسی و پزشکی و نقش سخت‌گیری روش‌شناختی",
      "هفته سوم: ارتباط عمومی علم در بحران‌ها (مانند همه‌گیری یا تغییر اقلیم) با بیان دقیق عدم قطعیت"
    ],
    words: [
      {
        id: "vocab-c2-4-epistemology",
        word: "Epistemology",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ɪˌpɪs.təˈmɒl.ə.dʒi/",
        meaningFa: "معرفت‌شناسی؛ شاخه‌ای از فلسفه که ماهیت دانش، معیارهای توجیه و حدود شناخت انسانی را بررسی می‌کند",
        englishDefinition:
          "The branch of philosophy investigating the nature, sources, justification, and limits of human knowledge and rational belief.",
        wordFamily: [
          "Epistemic (adj)",
          "Epistemological (adj)",
          "Epistemologist (n)"
        ],
        collocations: [
          "scientific epistemology",
          "epistemic humility",
          "epistemological assumptions",
          "questions of epistemology"
        ],
        grammarPattern: "the epistemology of + [science/history/testimony]; rooted in + epistemology",
        synonyms: ["theory of knowledge", "knowledge philosophy"],
        nuanceNoteFa:
          "در متون سطح C2، صفت «epistemic» بسیار پرکاربرد است (مثلاً «epistemic humility» یعنی فروتنی معرفتی، یا «epistemic gap» یعنی شکاف شناختی). «epistemology» را با «ontology» (هستی‌شناسی: چه چیزهایی وجود دارند) تفکیک کنید.",
        antonyms: ["ontology (complementary contrast)", "dogmatism"],
        register: "academic",
        contextExample:
          "Contemporary epistemology examines not only individual justification, but also how scientific communities validate shared knowledge.",
        contextTranslationFa:
          "معرفت‌شناسی معاصر نه‌تنها توجیه فردی، بلکه نحوه اعتبارسنجی دانش مشترک توسط جوامع علمی را نیز بررسی می‌کند.",
        gapSentenceEn:
          "Debates over whether machine-learning black boxes generate genuine understanding raise urgent questions in ______.",
        gapAnswer: "epistemology",
        situationHintFa:
          "پژوهش فلسفی درباره این پرسش که «چگونه می‌دانیم آنچه می‌دانیم درست و موجه است؟»"
      },
      {
        id: "vocab-c2-4-falsifiability",
        word: "Falsifiability",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˌfɔːl.sɪ.faɪ.əˈbɪl.ə.ti/",
        meaningFa: "ابطال‌پذیری؛ قابلیت یک نظریه برای آنکه در اصل بتوان آزمایش یا مشاهده‌ای متصور شد که آن را رد کند",
        englishDefinition:
          "The logical capacity of a scientific hypothesis or theory to be tested and potentially proven false by conceivable empirical observation.",
        wordFamily: [
          "Falsify (v)",
          "Falsifiable (adj)",
          "Unfalsifiable (adj)",
          "Falsification (n)"
        ],
        collocations: [
          "criterion of falsifiability",
          "test for falsifiability",
          "lack falsifiability",
          "empirical falsifiability"
        ],
        grammarPattern: "meet / satisfy / fail the test of + falsifiability",
        synonyms: ["refutability", "empirical testability"],
        nuanceNoteFa:
          "هشدار مفهومی بسیار مهم: «falsifiable» به معنای «نادرست یا جعلی» نیست! در فلسفه علم کارل پوپر، «falsifiability» یک امتیاز و شرط علمی بودن است؛ یعنی نظریه آن‌قدر دقیق و جسور است که پیش‌بینی‌های قابل‌آزمون می‌دهد و اگر خلافش دیده شود رد می‌شود (در حالی که «falsification of data» یعنی جعل داده).",
        antonyms: ["unfalsifiability", "immunized dogma"],
        register: "academic",
        contextExample:
          "Critics argued that certain versions of multiverse cosmology struggle with falsifiability because no current experiment could disconfirm them.",
        contextTranslationFa:
          "منتقدان استدلال کردند برخی نسخه‌های کیهان‌شناسی چندجهانی با مسئله ابطال‌پذیری دست‌به‌گریبان‌اند، زیرا هیچ آزمایش فعلی نمی‌تواند آن‌ها را رد کند.",
        gapSentenceEn:
          "A prophecy vague enough to fit any outcome fails the fundamental scientific standard of ______.",
        gapAnswer: "falsifiability",
        situationHintFa:
          "معیار پوپر برای تفکیک علم از شبه‌علم: آیا می‌توان آزمایشی طراحی کرد که در صورت نادرست بودن، فرضیه را رد کند؟"
      },
      {
        id: "vocab-c2-4-paradigm-shift",
        word: "Paradigm Shift",
        partOfSpeech: "phrase",
        partOfSpeechFa: "عبارت اسمی",
        ipa: "/ˈpær.ə.daɪm ʃɪft/",
        meaningFa: "چرخش پارادایمی؛ دگرگونی بنیادین در چارچوب نظری و پیش‌فرض‌های حاکم بر یک علم",
        englishDefinition:
          "A fundamental, revolutionary transformation in the foundational concepts, explanatory frameworks, and experimental practices of a scientific discipline.",
        wordFamily: [
          "Paradigm (n)",
          "Paradigmatic (adj)",
          "Shift (n/v)"
        ],
        collocations: [
          "trigger a paradigm shift",
          "undergo a paradigm shift",
          "Kuhnian paradigm shift",
          "represent a genuine paradigm shift"
        ],
        grammarPattern: "a paradigm shift + in [discipline] / from [old model] to [new model]",
        synonyms: ["scientific revolution", "conceptual upheaval", "epistemic rupture"],
        nuanceNoteFa:
          "واژه «paradigm shift» (برگرفته از توماس کوهن) در تبلیغات تجاری به‌شدت کلیشه‌ای شده است؛ در نگارش C2 آن را فقط برای تحولات عمیقِ چارچوب فکری به کار ببرید، نه هر به‌روزرسانی ساده محصول.",
        antonyms: ["incremental refinement", "normal science"],
        register: "academic",
        contextExample:
          "The acceptance of plate tectonics in the 1960s marked a textbook paradigm shift that unified previously disconnected geological puzzles.",
        contextTranslationFa:
          "پذیرش تکتونیک صفحه‌ای در دهه ۱۹۶۰ چرخش پارادایمیِ نمونه‌واری بود که معماهای زمین‌شناسیِ پیش‌تر گسسته را یکپارچه کرد.",
        gapSentenceEn:
          "Discovering that ulcers were primarily caused by bacteria rather than stress prompted a dramatic ______ in gastroenterology.",
        gapAnswer: "paradigm shift",
        situationHintFa:
          "انقلاب فکری عمیقی که کل الگوی مسلط و پرسش‌های بنیادین یک رشته علمی را عوض می‌کند"
      },
      {
        id: "vocab-c2-4-inference",
        word: "Inference",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˈɪn.fər.əns/",
        meaningFa: "استنتاج؛ نتیجه‌گیری منطقی یا آماری که از شواهد و مقدمات موجود استخراج می‌شود",
        englishDefinition:
          "A reasoned conclusion drawn logically or probabilistically from available observations, data, or premises rather than direct perception alone.",
        wordFamily: [
          "Infer (v)",
          "Inferential (adj)",
          "Inferred (adj)"
        ],
        collocations: [
          "causal inference",
          "draw a valid inference",
          "statistical inference",
          "inference to the best explanation"
        ],
        grammarPattern: "draw / make + an inference + from [evidence]; infer [conclusion] from [data]",
        synonyms: ["deduction", "extrapolation", "reasoned conclusion"],
        nuanceNoteFa:
          "تفاوت بسیار مهم: «inference» نتیجه‌ای است که بر پایه شواهد و استدلال از داده‌ها بیرون کشیده می‌شود، در حالی که «assumption» پیش‌فرضی است که بدون اثباتِ قبلی در ابتدای استدلال پذیرفته می‌شود. همچنین «infer» (استنتاج کردن) را با «imply» (دلالت ضمنی داشتن) اشتباه نگیرید.",
        antonyms: ["untested assumption", "direct observation (contrast)"],
        register: "academic",
        contextExample:
          "Palaeoclimatologists rely on careful statistical inference from Antarctic ice cores to reconstruct ancient atmospheric carbon levels.",
        contextTranslationFa:
          "دیرینه‌اقلیم‌شناسان برای بازسازی سطوح کربن جوّ باستان به استنتاج آماری دقیق از مغزه‌های یخی قطب جنوب تکیه می‌کنند.",
        gapSentenceEn:
          "Bayesian statistics provides a formal framework for updating a scientific ______ as fresh observations arrive.",
        gapAnswer: "inference",
        situationHintFa:
          "استخراج یک نتیجه‌گیری مستدل و منطقی از دل داده‌ها و شواهد موجود"
      },
      {
        id: "vocab-c2-4-uncertainty",
        word: "Uncertainty",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ʌnˈsɜː.tən.ti/",
        meaningFa: "عدم قطعیت؛ بازه نامعلوم خطا، محدودیت دانش یا پیش‌بینی‌ناپذیریِ ذاتاً موجود در مدل‌های علمی",
        englishDefinition:
          "The quantifiable or structural limit of precision in scientific measurement, prediction, or knowledge due to incomplete data or complex systems.",
        wordFamily: [
          "Uncertain (adj)",
          "Certainty (n)",
          "Uncertainly (adv)"
        ],
        collocations: [
          "quantify uncertainty",
          "irreducible uncertainty",
          "margin of uncertainty",
          "decision-making under uncertainty"
        ],
        grammarPattern: "uncertainty + surrounding / regarding / over + [outcome]; embrace / narrow + uncertainty",
        synonyms: ["indeterminacy", "epistemic ambiguity", "probabilistic spread"],
        nuanceNoteFa:
          "در علم، «uncertainty» به معنای «جهل مطلق یا بی‌اعتمادی» نیست؛ بلکه دانشمندان آن را با بازه‌های اطمینان (confidence intervals) دقیقاً اندازه‌گیری می‌کنند (تفاوت epistemic uncertainty ناشی از کمبود داده با aleatory uncertainty ناشی از تصادفی‌بودن ذاتی).",
        antonyms: ["certitude", "determinism", "infallibility"],
        register: "academic",
        contextExample:
          "Climate projections publish explicit ranges of uncertainty so coastal engineers can plan for both median and tail-risk sea-level rise.",
        contextTranslationFa:
          "پیش‌بینی‌های اقلیمی بازه‌های صریحی از عدم قطعیت را منتشر می‌کنند تا مهندسان ساحلی هم برای سناریوی میانه و هم ریسک‌های حدی بالاآمدن سطح دریا برنامه‌ریزی کنند.",
        gapSentenceEn:
          "Honest scientific briefings distinguish clearly between settled mechanisms and remaining pockets of ______.",
        gapAnswer: "uncertainty",
        situationHintFa:
          "حدود نامطمئن و قابل‌اندازه‌گیری در پیش‌بینی‌ها و اندازه‌گیری‌های علمی"
      },
      {
        id: "vocab-c2-4-plausibility",
        word: "Plausibility",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˌplɔː.zəˈbɪl.ə.ti/",
        meaningFa: "پذیرفتنی‌بودن و معقولیتِ ظاهری یا نظری؛ سازگاری یک فرضیه با دانش و منطقِ موجود",
        englishDefinition:
          "The quality of seeming reasonable, coherent, and compatible with established background knowledge, even prior to conclusive proof.",
        wordFamily: [
          "Plausible (adj)",
          "Implausible (adj)",
          "Plausibly (adv)"
        ],
        collocations: [
          "biological plausibility",
          "initial plausibility",
          "lend plausibility to",
          "surface plausibility"
        ],
        grammarPattern: "the plausibility of + [hypothesis/scenario]; possess / lack + plausibility",
        synonyms: ["credibility", "theoretical coherence", "believability"],
        nuanceNoteFa:
          "تفاوت دقیق C2: «plausibility» کیفی است و می‌پرسد آیا یک فرضیه با دانش و سازوکارهای شناخته‌شده جور درمی‌آید و معقول به نظر می‌رسد؛ اما «probability» عددی و ریاضی است و احتمال وقوع یک پیشامد را می‌سنجد. بسیاری از فرضیه‌های بسیار plausible بعدها با آزمایش رد شده‌اند.",
        antonyms: ["implausibility", "absurdity"],
        register: "academic",
        contextExample:
          "An epidemiological link carries far greater weight when laboratory studies establish biological plausibility alongside statistical correlation.",
        contextTranslationFa:
          "یک پیوند همه‌گیرشناختی زمانی وزن بسیار بیشتری می‌یابد که مطالعات آزمایشگاهی پذیرفتنی‌بودن زیستی را در کنار همبستگی آماری نشان دهند.",
        gapSentenceEn:
          "While the conspiracy theory possessed a superficial narrative ______, it collapsed under elementary fact-checking.",
        gapAnswer: "plausibility",
        situationHintFa:
          "معقول و پذیرفتنی به نظر رسیدن یک فرضیه از نظر سازگاری با منطق و دانش قبلی (پیش از اثبات عددی)"
      },
      {
        id: "vocab-c2-4-evidentiary-basis",
        word: "Evidentiary Basis",
        partOfSpeech: "phrase",
        partOfSpeechFa: "عبارت اسمی",
        ipa: "/ˌev.ɪˈden.ʃər.i ˈbeɪ.sɪs/",
        meaningFa: "پایه و پشتوانه شواهدی؛ مجموعه داده‌ها و مستنداتی که یک ادعا یا نظریه بر آن بنا شده است",
        englishDefinition:
          "The collective body of verifiable empirical data, records, and experimental results upon which a claim, guideline, or judgment rests.",
        wordFamily: [
          "Evidence (n)",
          "Evidentiary (adj)",
          "Evidential (adj)",
          "Basis (n)"
        ],
        collocations: [
          "a solid evidentiary basis",
          "lack a sufficient evidentiary basis",
          "rest on a fragile evidentiary basis",
          "strengthen the evidentiary basis"
        ],
        grammarPattern: "on a sound / thin + evidentiary basis; the evidentiary basis for + [claim/policy]",
        synonyms: ["empirical grounding", "documentary foundation", "evidential footing"],
        nuanceNoteFa:
          "«evidentiary basis» در هر دو گفتمانِ علمی و حقوقی بسیار فاخر و دقیق است؛ به‌جای عبارت ساده‌تر «enough proof»، ساختارِ پشتوانه‌دار بودن یک حکم یا توصیه علمی را می‌سنجد.",
        antonyms: ["unfounded conjecture", "anecdotal footing"],
        register: "academic",
        contextExample:
          "The medical board revised its dietary guidelines once large-scale cohort studies expanded the evidentiary basis for fibre intake.",
        contextTranslationFa:
          "هیئت پزشکی پس از آنکه مطالعات هم‌گروهیِ گسترده پشتوانه شواهدیِ مصرف فیبر را گسترش دادند، دستورالعمل‌های تغذیه‌ای خود را بازنگری کرد.",
        gapSentenceEn:
          "Regulators rejected the supplement's health claims on the grounds that they lacked a credible ______.",
        gapAnswer: "evidentiary basis",
        situationHintFa:
          "تکیه‌گاه مستند و تجربی که یک توصیه پزشکی، علمی یا حقوقی بر آن استوار شده است"
      },
      {
        id: "vocab-c2-4-methodological-rigour",
        word: "Methodological Rigour",
        partOfSpeech: "phrase",
        partOfSpeechFa: "عبارت اسمی",
        ipa: "/ˌmeθ.ə.dəˈlɒdʒ.ɪ.kəl ˈrɪɡ.ər/",
        meaningFa: "سخت‌گیری و دقت روش‌شناختی؛ پایبندی بی‌تنازل به استانداردهای دقیق طراحی، کنترل خطا و تحلیل علمی",
        englishDefinition:
          "Strict adherence to systematic, transparent, and bias-minimizing standards throughout experimental design, data collection, and statistical analysis.",
        wordFamily: [
          "Method (n)",
          "Methodology (n)",
          "Rigour / Rigor (n)",
          "Rigorous (adj)"
        ],
        collocations: [
          "maintain methodological rigour",
          "compromise methodological rigour",
          "praise the methodological rigour of",
          "uncompromising methodological rigour"
        ],
        grammarPattern: "with / lacking + methodological rigour; uphold + methodological rigour",
        synonyms: ["analytical discipline", "procedural exactitude", "scientific stringency"],
        nuanceNoteFa:
          "املای بریتانیایی «rigour» و آمریکایی «rigor» هر دو استانداردند (باید در یک متن یکدست بمانند). این ترکیب بر «انضباط و سخت‌گیری بی‌اغماض در روش» تأکید دارد و یکی از بالاترین تحسین‌ها در داوری علمی است.",
        antonyms: ["methodological laxity", "sloppy execution"],
        register: "academic",
        contextExample:
          "Pre-registering hypotheses before collecting data has become a hallmark of methodological rigour in experimental psychology.",
        contextTranslationFa:
          "پیش‌ثبت فرضیه‌ها پیش از جمع‌آوری داده‌ها به یکی از نشانه‌های سخت‌گیری روش‌شناختی در روان‌شناسی آزمایشی تبدیل شده است.",
        gapSentenceEn:
          "Speeding up vaccine trials during an emergency must never come at the expense of ______.",
        gapAnswer: "methodological rigour",
        situationHintFa:
          "وسواس، شفافیت و رعایت بی‌نقص استانداردهای علمی در تمام مراحل اجرای پژوهش"
      },
      {
        id: "vocab-c2-4-provisional",
        word: "Provisional",
        partOfSpeech: "adjective",
        partOfSpeechFa: "صفت",
        ipa: "/prəˈvɪʒ.ən.əl/",
        meaningFa: "موقتی و قابل‌بازنگری؛ معتبر در پرتو شواهد کنونی اما گشوده به اصلاح در برابر داده‌های آینده",
        englishDefinition:
          "Accepted or arranged for the present on the basis of current evidence, yet explicitly open to revision as superior data or models emerge.",
        wordFamily: [
          "Provisionally (adv)",
          "Provisionality (n)"
        ],
        collocations: [
          "provisional consensus",
          "provisional findings",
          "remain strictly provisional",
          "provisional explanation"
        ],
        grammarPattern: "be / remain / treat as + provisional (pending + [further evidence])",
        synonyms: ["tentative", "contingent", "subject to revision"],
        nuanceNoteFa:
          "در فلسفه علم، «provisional» از «tentative» دقیق‌تر است: «tentative» گاهی حس تردید و ناپختگی دارد، اما «provisional» نشان می‌دهد یک مدل می‌تواند بسیار قوی و کارآمد باشد و در عین حال به لحاظ اصولی همیشه پذیرای اصلاح با شواهد بهتر باقی بماند.",
        antonyms: ["definitive", "immutable", "final"],
        register: "academic",
        contextExample:
          "Even highly successful physical models are treated as provisional approximations within their tested domains of energy and scale.",
        contextTranslationFa:
          "حتی مدل‌های فیزیکی بسیار موفق نیز در محدوده‌های آزموده‌شده انرژی و مقیاس خود به عنوان تقریب‌های موقتی و قابل‌بازنگری تلقی می‌شوند.",
        gapSentenceEn:
          "The archaeological dating remains ______ until radiocarbon tests on the surrounding charcoal layer are completed.",
        gapAnswer: "provisional",
        situationHintFa:
          "نتیجه یا توافق علمی که فعلاً بهترین توضیح موجود است اما با داده‌های تازه قابل اصلاح است"
      },
      {
        id: "vocab-c2-4-speculative",
        word: "Speculative",
        partOfSpeech: "adjective",
        partOfSpeechFa: "صفت",
        ipa: "/ˈspek.jə.lə.tɪv/",
        meaningFa: "گمانه‌زنانه، حدسی؛ مبتنی بر حدس و تخمین فکری بدون پشتوانه تجربی کافی",
        englishDefinition:
          "Based on conjecture, theoretical extrapolation, or imaginative guesswork rather than firm empirical proof or testable data.",
        wordFamily: [
          "Speculate (v)",
          "Speculation (n)",
          "Speculatively (adv)"
        ],
        collocations: [
          "highly speculative",
          "purely speculative claim",
          "speculative conjecture",
          "venture into speculative territory"
        ],
        grammarPattern: "be / remain + largely / purely + speculative",
        synonyms: ["conjectural", "unverified", "hypothetical (looser)"],
        nuanceNoteFa:
          "تفاوت ظریف C2: «hypothesis» یک پیش‌بینی ساختاریافته، مبتنی بر نظریه و آماده آزمون تجربی است، اما «speculation / speculative claim» حدسِ آزاد و گمانه‌زنیِ فراتر از شواهد موجود است (که در مراحل ابتدایی ایده‌پردازی مفید است اما نباید به جای نتیجه علمی جا زده شود).",
        antonyms: ["empirical", "verified", "well-documented"],
        register: "academic",
        contextExample:
          "While the paper's experimental section is meticulous, its closing remarks about consciousness drift into highly speculative territory.",
        contextTranslationFa:
          "در حالی که بخش آزمایشگاهی مقاله بسیار دقیق است، ملاحظات پایانی آن درباره آگاهی به قلمروی به‌شدت گمانه‌زنانه کشیده می‌شود.",
        gapSentenceEn:
          "Without fossil intermediates, any reconstruction of the creature's social behaviour remains purely ______.",
        gapAnswer: "speculative",
        situationHintFa:
          "ادعا یا سناریویی که بیشتر بر حدس و تخیل نظری تکیه دارد تا شواهد آزموده‌شده"
      },
      {
        id: "vocab-c2-4-causal-mechanism",
        word: "Causal Mechanism",
        partOfSpeech: "phrase",
        partOfSpeechFa: "عبارت اسمی",
        ipa: "/ˈkɔː.zəl ˈmek.ə.nɪ.zəm/",
        meaningFa: "سازوکار علّی؛ زنجیره مشخص و قابل‌توضیحِ فرآیندهایی که نشان می‌دهد «چگونه» یک علت به معلول می‌انجامد",
        englishDefinition:
          "The underlying physical, biological, or social pathway explaining precisely how and why a cause produces an observed effect.",
        wordFamily: [
          "Cause (n/v)",
          "Causal (adj)",
          "Mechanism (n)",
          "Mechanistic (adj)"
        ],
        collocations: [
          "identify the causal mechanism",
          "elucidate a causal mechanism",
          "plausible causal mechanism",
          "underlying causal mechanism"
        ],
        grammarPattern: "uncover / specify / trace + the causal mechanism (linking [A] to [B])",
        synonyms: ["explanatory pathway", "generative process", "mechanistic link"],
        nuanceNoteFa:
          "در علم، صرفاً نشان دادن همبستگی (A با B می‌آید) کافی نیست؛ کشف «causal mechanism» یعنی باز کردن جعبه سیاه و توضیح دقیق مراحل میانی که A را به B تبدیل می‌کند.",
        antonyms: ["black-box correlation", "coincidental link"],
        register: "academic",
        contextExample:
          "Epidemiologists tracked the correlation for years before molecular biologists finally elucidated the exact causal mechanism linking the toxin to cellular damage.",
        contextTranslationFa:
          "همه‌گیرشناسان سال‌ها این همبستگی را رصد کردند تا سرانجام زیست‌شناسان مولکولی سازوکار علّیِ دقیقِ پیونددهنده این سم به آسیب سلولی را روشن ساختند.",
        gapSentenceEn:
          "Even when statistical models detect a robust pattern, scientists remain cautious until a plausible ______ is identified.",
        gapAnswer: "causal mechanism",
        situationHintFa:
          "پاسخ به پرسش «دقیقاً از چه مسیر و فرآیندی علت A موجب نتیجه B می‌شود؟»"
      },
      {
        id: "vocab-c2-4-replicability",
        word: "Replicability",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˌrep.lɪ.kəˈbɪl.ə.ti/",
        meaningFa: "تکرارپذیری؛ قابلیت دستیابی به نتایج هم‌سو هنگام تکرار مستقل آزمایش با داده‌های تازه",
        englishDefinition:
          "The extent to which independent researchers obtain consistent results when they repeat a study's protocol using newly collected data.",
        wordFamily: [
          "Replicate (v)",
          "Replicable (adj)",
          "Replication (n)",
          "Irreplicable (adj)"
        ],
        collocations: [
          "replicability crisis",
          "test for replicability",
          "ensure independent replicability",
          "high degree of replicability"
        ],
        grammarPattern: "the replicability of + [findings/experiments]; strengthen / verify + replicability",
        synonyms: ["independent repeatability", "experimental reproducibility (closely related)"],
        nuanceNoteFa:
          "تفاوت تخصصیِ بسیار ظریف در روش‌شناسی مدرن: «reproducibility» یعنی با «همان داده‌ها و کدِ پژوهش اصلی» به همان عدد برسیم، اما «replicability» سخت‌گیرانه‌تر است و یعنی آزمایش را دوباره با «داده‌ها و نمونه‌های تازه» در آزمایشگاهی دیگر تکرار کنیم و باز هم همان نتیجه را بگیریم.",
        antonyms: ["irreplicability", "one-off anomaly"],
        register: "academic",
        contextExample:
          "Open-science reforms—including shared code and larger sample sizes—were introduced specifically to improve the replicability of behavioural trials.",
        contextTranslationFa:
          "اصلاحات علم باز—از جمله اشتراک‌گذاری کد و نمونه‌های بزرگ‌تر—مشخصاً برای بهبود تکرارپذیری آزمایش‌های رفتاری معرفی شدند.",
        gapSentenceEn:
          "A headline discovery enters scientific consensus only after independent teams confirm its ______.",
        gapAnswer: "replicability",
        situationHintFa:
          "آیا آزمایشگاه دیگری با اجرای مستقل همان روش و داده‌های جدید به همان نتیجه می‌رسد؟"
      }
    ]
  },
  {
    id: "c2-5-applied-ethics-moral-dilemmas",
    level: "C2",
    topicNumber: 5,
    icon: "⚖️",
    titleEn: "Applied Ethics and Moral Dilemmas",
    titleFa: "اخلاق کاربردی و تعارض‌های ارزشی",
    shortDescFa:
      "واژگان فلسفه اخلاق کاربردی برای بررسی فایده‌گرایی، وظیفه‌گرایی، عاملیت اخلاقی، خودمختاری، رضایت آگاهانه، اجبار و عدالت توزیعی",
    expectedOutcomeFa:
      "توانایی بررسی دقیق و چندجانبه مسائل فلسفی و اخلاقی.",
    reading: {
      titleEn: "When Principles Collide: Navigating Competing Values in Applied Ethics",
      sourceNoteFa: "مقاله اخلاق کاربردی به سبک Journal of Applied Philosophy (سطح C2)",
      paragraphsEn: [
        "Hard moral choices rarely pit clear virtue against unmistakable vice; more often, they force societies to adjudicate among competing values that each command genuine respect. In medical triage, data governance, and climate policy alike, policymakers constantly oscillate between utilitarianism—which evaluates actions by their aggregate welfare outcomes—and deontology, which insists that certain duties and rights remain inviolable regardless of projected gains. At the core of this friction lies the recognition of every individual's inherent worth and moral agency, qualities that forbid treating persons merely as instruments for collective convenience.",
        "Respecting human dignity in practice turns heavily on protecting personal autonomy and securing genuine, informed consent. Yet subtle forms of economic pressure or institutional asymmetry can blur the boundary between reasoned persuasion and covert coercion, rendering nominal agreement ethically hollow. Similarly, allocating scarce medical treatments or decarbonization costs raises acute questions of distributive justice—demanding transparent ethical justification rather than opaque technocratic calculation.",
        "Faced with cultural diversity and rapid technological disruption, some observers retreat into comfortable ethical relativism, concluding that no cross-cultural moral standard can hold. Applied ethicists resist that resignation: weighing moral implications rigorously does not require pretending every dilemma has an effortless answer, only insisting that our choices remain accountable to reason, fairness, and human dignity."
      ],
      gistQuestionFa:
        "چرا تعارض میان فایده‌گرایی و وظیفه‌گرایی در اخلاق کاربردی (مانند پزشکی یا سیاست اقلیمی) این‌قدر بنیادین است و چگونه اجبار پنهان می‌تواند خودمختاری و رضایت را توخالی کند؟"
    },
    listening: {
      titleEn: "Bioethics Seminar: Opt-Out Organ Donation, Autonomy and Consent",
      instructionFa:
        "به مناظره سمینار اخلاق زیستی گوش دهید و به تمایز دقیق moral/ethical، autonomy/independence و coercion/persuasion توجه نمایید.",
      script: [
        {
          speaker: "Moderator",
          textEn:
            "Tonight we're debating presumed-consent organ donation policies. Dr. Okafor, from the standpoint of utilitarianism, isn't saving thousands of lives a decisive ethical justification?"
        },
        {
          speaker: "Dr. Okafor",
          textEn:
            "Aggregate outcomes matter enormously, and improving access to transplants also speaks to distributive justice. Still, we cannot ignore the moral implications if citizens fail to realize they've been enrolled automatically."
        },
        {
          speaker: "Prof. Lindholm",
          textEn:
            "Precisely. From a framework rooted in deontology, bodily integrity reflects each person's inherent worth. Treating silence as consent risks eroding genuine autonomy and moral agency."
        },
        {
          speaker: "Moderator",
          textEn:
            "Wait—if opting out takes two minutes online, can a default setting fairly be called coercion rather than gentle persuasion?"
        },
        {
          speaker: "Prof. Lindholm",
          textEn:
            "It isn't overt coercion, no—yet unequal digital literacy creates subtle pressure on vulnerable groups. That's a classic clash of competing values: collective welfare versus explicit individual consent."
        },
        {
          speaker: "Dr. Okafor",
          textEn:
            "And notice that societies weigh those values differently without necessarily collapsing into crude ethical relativism. Public education and effortless opt-out safeguards can honour both solidarity and autonomy."
        },
        {
          speaker: "Moderator",
          textEn:
            "An illuminating demonstration of how applied ethics balances principled duties against real-world consequences."
        }
      ],
      shadowingSentences: [
        "Applied ethics frequently confronts competing values where utilitarianism and deontology yield opposing prescriptions.",
        "Recognizing each person's inherent worth requires safeguarding moral agency and informed consent.",
        "Subtle institutional pressure can blur the delicate boundary between reasoned persuasion and hidden coercion.",
        "Fairly allocating scarce healthcare resources demands transparent ethical justification grounded in distributive justice.",
        "Weighing complex moral implications across cultures need not degenerate into uncritical ethical relativism."
      ]
    },
    extractionTipsFa:
      "فعل‌ها و صفات دقیق فلسفه اخلاق را کنار هر مفهوم ذخیره کنید: uphold personal autonomy، obtain informed consent، weigh moral implications، honour inherent worth، offer ethical justification و adjudicate competing values.",
    analysisFocusFa:
      "تفاوت moral و ethical، autonomy و independence، و coercion و persuasion.",
    sentencePracticeFa:
      "درباره یک معضل اخلاقی معاصر (مثل ویرایش ژنتیکی، نظارت دیجیتال یا سهمیه‌بندی منابع درمانی) ۴ جمله بنویسید که تمایز moral/ethical، autonomy/independence و coercion/persuasion را آشکار سازد.",
    speaking: {
      instructionFa:
        "به مدت ۳ تا ۵ دقیقه یک تعارض اخلاقی واقعی (مانند اخلاق پزشکی، هوش مصنوعی یا عدالت اقلیمی) را هم از دریچه فایده‌گرایی و هم از دریچه وظیفه‌گرایی تحلیل کنید و از مفاهیم خودمختاری، رضایت و عدالت توزیعی بهره ببرید. حداقل ۸ واژه هدف را به کار ببرید.",
      minMinutes: 3,
      maxMinutes: 5,
      guidingQuestionsEn: [
        "How do utilitarianism and deontology reach different verdicts on sacrificing individual rights for collective benefit?",
        "Why is autonomy philosophically richer than mere financial or physical independence?",
        "Where does legitimate public-health persuasion cross the line into subtle coercion?",
        "How should societies apply distributive justice when allocating scarce medical or environmental resources?"
      ]
    },
    writing: {
      instructionFa:
        "یک مقاله اخلاق کاربردی (۲۴۰ تا ۳۴۰ کلمه) درباره یک دوراهی ارزشی معاصر (مانند واکسیناسیون اجباری، جمع‌آوری داده‌های پزشکی برای پژوهش، یا سهمیه‌بندی بودجه درمان) بنویسید و با ارجاع به فایده‌گرایی، وظیفه‌گرایی، رضایت آگاهانه و عدالت توزیعی موضع خود را مستدل توجیه کنید. حداقل ۹ واژه هدف را به کار ببرید.",
      targetWordsMin: 240,
      targetWordsMax: 340,
      starterHintEn:
        "Few policy arenas expose the tension between utilitarianism and deontology more starkly than situations where collective welfare collides with individual autonomy..."
    },
    weeklyRotationAnglesFa: [
      "هفته اول: تحلیل معضل خودروهای خودران یا الگوریتم‌های پزشکی از دو منظر فایده‌گرایی و وظیفه‌گرایی",
      "هفته دوم: بررسی مرز ظریف میان اقناع (persuasion)، تلنگر رفتاری (nudging) و اجبار (coercion) در سیاست‌های عمومی",
      "هفته سوم: تحلیل عدالت توزیعی در تقسیم هزینه‌های گذار اقلیمی میان کشورهای ثروتمند و در حال توسعه"
    ],
    words: [
      {
        id: "vocab-c2-5-utilitarianism",
        word: "Utilitarianism",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/juːˌtɪl.ɪˈteə.ri.ən.ɪ.zəm/",
        meaningFa: "فایده‌گرایی؛ مکتب اخلاقی که درستی عمل را بر اساس بیشینه‌سازی سود و رفاه جمعی می‌سنجد",
        englishDefinition:
          "A consequentialist ethical theory holding that the morally right action is the one that maximizes overall well-being and minimizes aggregate suffering.",
        wordFamily: [
          "Utilitarian (adj/n)",
          "Utility (n)"
        ],
        collocations: [
          "classical utilitarianism",
          "act vs. rule utilitarianism",
          "through the lens of utilitarianism",
          "critique of utilitarianism"
        ],
        grammarPattern: "grounded in / evaluated under + utilitarianism",
        synonyms: ["consequentialist welfare ethics", "greatest-happiness principle"],
        nuanceNoteFa:
          "در فلسفه اخلاق، نقد کلاسیک به «utilitarianism» (به‌ویژه نوع خام آن) این است که ممکن است حقوق یک اقلیت را فدای سود اکثریت کند؛ از همین رو فیلسوفان میان «act utilitarianism» و «rule utilitarianism» (فایده‌گرایی قاعده‌محور) تمایز می‌گذارند.",
        antonyms: ["deontology", "rights-based absolutism"],
        register: "academic",
        contextExample:
          "Public-health budgeting often leans toward utilitarianism by prioritizing low-cost vaccinations that prevent the highest number of deaths.",
        contextTranslationFa:
          "بودجه‌بندی سلامت عمومی اغلب با اولویت‌دادن به واکسیناسیون‌های کم‌هزینه‌ای که بیشترین تعداد مرگ‌ومیر را پیشگیری می‌کنند، به سوی فایده‌گرایی متمایل می‌شود.",
        gapSentenceEn:
          "Critics of strict ______ argue that maximizing aggregate welfare cannot justify violating an innocent person's basic rights.",
        gapAnswer: "utilitarianism",
        situationHintFa:
          "نظریه اخلاقیِ نتیجه‌گرا که معیار درستی را «بیشترین خیر برای بیشترین شمار انسان‌ها» می‌داند"
      },
      {
        id: "vocab-c2-5-deontology",
        word: "Deontology",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˌdiː.ɒnˈtɒl.ə.dʒi/",
        meaningFa: "وظیفه‌گرایی اخلاقی؛ مکتبی که درستی عمل را بر پایه پایبندی به وظیفه و اصول ذاتی می‌سنجد نه پیامدها",
        englishDefinition:
          "An ethical framework—closely associated with Immanuel Kant—that judges the morality of actions by their adherence to binding duties and rules rather than their consequences.",
        wordFamily: [
          "Deontological (adj)",
          "Deontologist (n)",
          "Deontologically (adv)"
        ],
        collocations: [
          "Kantian deontology",
          "deontological constraints",
          "rooted in deontology",
          "conflict between utilitarianism and deontology"
        ],
        grammarPattern: "from the perspective of + deontology; deontological + [duty/principle]",
        synonyms: ["duty-based ethics", "rule-bound moral philosophy"],
        nuanceNoteFa:
          "برخلاف فایده‌گرایی که به «نتیجه نهایی» نگاه می‌کند، «deontology» (برگرفته از واژه یونانی deon به معنای وظیفه) بر «ذات عمل، نیت و احترام بی‌قیدوشرط به کرامت انسانی» تأکید دارد و برخی اعمال (مانند شکنجه یا فریب) را فارغ از سود احتمالی‌شان ممنوع می‌داند.",
        antonyms: ["utilitarianism", "pure consequentialism"],
        register: "academic",
        contextExample:
          "Medical confidentiality codes draw heavily on deontology, forbidding doctors from breaching patient privacy merely to streamline administrative efficiency.",
        contextTranslationFa:
          "آیین‌نامه‌های رازداری پزشکی به‌شدت بر وظیفه‌گرایی تکیه دارند و پزشکان را از نقض حریم خصوصی بیمار صرفاً برای تسهیل کارایی اداری بازمی‌دارند.",
        gapSentenceEn:
          "According to Kantian ______, lying remains morally wrong even when a falsehood promises a convenient short-term outcome.",
        gapAnswer: "deontology",
        situationHintFa:
          "اخلاق وظیفه‌محور کانتی که انجام تکلیف و احترام به اصول اخلاقی را مقدم بر سود و زیان پیامدها می‌داند"
      },
      {
        id: "vocab-c2-5-moral-agency",
        word: "Moral Agency",
        partOfSpeech: "phrase",
        partOfSpeechFa: "عبارت اسمی",
        ipa: "/ˈmɒr.əl ˈeɪ.dʒən.si/",
        meaningFa: "عاملیت اخلاقی؛ ظرفیت درک درست و نادرست، انتخاب آگاهانه و پذیرش مسئولیت اخلاقی اعمال",
        englishDefinition:
          "The capacity of an individual to deliberate ethically, make autonomous moral choices, and be held legitimately responsible for those actions.",
        wordFamily: [
          "Moral (adj)",
          "Morality (n)",
          "Agent (n)",
          "Agency (n)"
        ],
        collocations: [
          "exercise moral agency",
          "diminish moral agency",
          "presuppose moral agency",
          "questions of moral agency"
        ],
        grammarPattern: "possess / respect / undermine + moral agency",
        synonyms: ["ethical responsibility capacity", "normative personhood"],
        nuanceNoteFa:
          "در فلسفه فناوری و حقوق، «moral agency» معیار تمایز انسان از ابزار است: یک سیستم هوش مصنوعی می‌تواند تصمیم‌های پیچیده بگیرد اما فاقد «عاملیت اخلاقی» است و نمی‌تواند به‌معنای واقعی مسئولیت اخلاقی بپذیرد.",
        antonyms: ["moral passivity", "non-agency", "automaton status"],
        register: "academic",
        contextExample:
          "Excessively paternalistic policies risk infantilizing citizens by narrowing the space in which they can exercise genuine moral agency.",
        contextTranslationFa:
          "سیاست‌های بیش‌ازحد قیم‌مآبانه با تنگ‌کردن فضایی که شهروندان می‌توانند در آن عاملیت اخلاقی واقعی اعمال کنند، خطر کودک‌انگاری شهروندان را در پی دارند.",
        gapSentenceEn:
          "Philosophers emphasize that autonomous weapons cannot bear blame because algorithms lack genuine ______.",
        gapAnswer: "moral agency",
        situationHintFa:
          "توانایی آگاهانه یک انسان برای تشخیص اخلاقی، تصمیم‌گیری آزادانه و مسئولیت‌پذیری در قبال آن"
      },
      {
        id: "vocab-c2-5-ethical-relativism",
        word: "Ethical Relativism",
        partOfSpeech: "phrase",
        partOfSpeechFa: "عبارت اسمی",
        ipa: "/ˈeθ.ɪ.kəl ˈrel.ə.tɪ.vɪ.zəm/",
        meaningFa: "نسبی‌گرایی اخلاقی؛ این دیدگاه که هیچ معیار اخلاقی عینی و جهان‌شمولی وجود ندارد و درستی صرفاً تابع فرهنگ یا فرد است",
        englishDefinition:
          "The meta-ethical view that moral truths are not universal or objective, but vary entirely according to cultural conventions or individual perspectives.",
        wordFamily: [
          "Ethics (n)",
          "Ethical (adj)",
          "Relativism (n)",
          "Relativist (n/adj)"
        ],
        collocations: [
          "lapse into ethical relativism",
          "critique of ethical relativism",
          "cultural ethical relativism",
          "reject crude ethical relativism"
        ],
        grammarPattern: "distinguish [moral pluralism] from + ethical relativism",
        synonyms: ["moral subjectivism (individual form)", "normative relativism"],
        nuanceNoteFa:
          "تفاوت دقیق: «moral» بیشتر به باورها، وجدان و ارزش‌های درونی فردی یا اجتماعی درباره خیر و شر اشاره دارد، اما «ethical» اغلب به نظام‌های مدون، فلسفی یا حرفه‌ای (مثل اخلاق پزشکی و حقوقی) برمی‌گردد. همچنین «ethical relativism» (انکار هر معیار عینی) را با «value pluralism» (پذیرش تنوع ارزش‌های معتبر در عین دفاع از اصول بنیادین) اشتباه نگیرید.",
        antonyms: ["moral universalism", "moral realism", "ethical objectivism"],
        register: "academic",
        contextExample:
          "Critics note that strict ethical relativism makes it philosophically impossible to condemn systemic oppression in another era or society.",
        contextTranslationFa:
          "منتقدان یادآور می‌شوند که نسبی‌گرایی اخلاقیِ سخت‌گیرانه، محکوم کردن ستم ساختاری در یک دوره یا جامعه دیگر را از نظر فلسفی ناممکن می‌سازد.",
        gapSentenceEn:
          "Acknowledging legitimate disagreement over customs does not compel philosophers to accept full-blown ______.",
        gapAnswer: "ethical relativism",
        situationHintFa:
          "دیدگاهی که هیچ حقیقت اخلاقی جهان‌شمولی را نمی‌پذیرد و همه قضاوت‌های ارزشی را نسبی می‌داند"
      },
      {
        id: "vocab-c2-5-autonomy",
        word: "Autonomy",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ɔːˈtɒn.ə.mi/",
        meaningFa: "خودمختاری و خودآیینی اخلاقی؛ حق و توان فرد برای تصمیم‌گیری آگاهانه و آزادانه درباره زندگی خود",
        englishDefinition:
          "The moral and rational capacity of a person to govern their own choices freely, free from manipulative control or undue interference.",
        wordFamily: [
          "Autonomous (adj)",
          "Autonomously (adv)"
        ],
        collocations: [
          "patient autonomy",
          "respect personal autonomy",
          "infringe upon autonomy",
          "bodily autonomy"
        ],
        grammarPattern: "autonomy over + [decisions/body]; safeguard / compromise + autonomy",
        synonyms: ["self-determination", "self-governance", "moral sovereignty"],
        nuanceNoteFa:
          "تفاوت ظریف C2: «independence» یعنی بی‌نیازی عملی یا مالی از دیگران (که در بیماری یا پیری کاهش می‌یابد)، اما «autonomy» مفهومی فلسفی و اخلاقی به معنای «خودآیینی و حق تعیین سرنوشت بر اساس ارزش‌های خود» است—حتی یک بیمارِ نیازمند مراقبت همچنان دارای autonomy است.",
        antonyms: ["paternalism", "heteronomy", "subjugation"],
        register: "academic",
        contextExample:
          "Modern bioethics places patient autonomy at the centre of clinical practice, replacing the older paternalistic model of unquestioned medical authority.",
        contextTranslationFa:
          "اخلاق زیستی مدرن خودمختاری بیمار را در کانون طبابت بالینی قرار می‌دهد و جایگزین الگوی قیم‌مآبانه قدیمیِ اقتدار بی‌چون‌وچرای پزشک می‌شود.",
        gapSentenceEn:
          "Manipulative interface patterns known as 'dark patterns' are criticized because they subvert user ______.",
        gapAnswer: "autonomy",
        situationHintFa:
          "حق و ظرفیت اخلاقی انسان برای انتخاب آزادانه و آگاهانه درباره بدن، داده‌ها و مسیر زندگی خود"
      },
      {
        id: "vocab-c2-5-consent",
        word: "Consent",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/kənˈsent/",
        meaningFa: "رضایت آگاهانه؛ موافقت آزادانه، شفاف و بدون فشار فرد پس از آگاهی کامل از ریسک‌ها و پیامدها",
        englishDefinition:
          "Voluntary, informed, and uncoerced agreement given by a competent individual permitting a specific action, treatment, or use of personal data.",
        wordFamily: [
          "Consent (v)",
          "Consensual (adj)",
          "Non-consensual (adj)",
          "Consenting (adj)"
        ],
        collocations: [
          "informed consent",
          "explicit consent",
          "withdraw consent",
          "meaningful consent"
        ],
        grammarPattern: "obtain / grant / revoke + consent (to + [procedure/use]); without the consent of",
        synonyms: ["informed assent", "voluntary authorization", "express agreement"],
        nuanceNoteFa:
          "در اخلاق کاربردی، هر «بله»ای به معنای «meaningful/informed consent» نیست! برای اعتبار اخلاقیِ رضایت سه شرط لازم است: ۱) آگاهی واقعی (نه متن‌های ۵۰ صفحه‌ای نامفهوم)، ۲) صلاحیت تصمیم‌گیری و ۳) نبودِ فشار یا اجبار.",
        antonyms: ["coercion", "refusal", "non-consensual imposition"],
        register: "formal",
        contextExample:
          "Burying data-sharing permissions inside dense legal jargon reduces digital consent to an empty formality.",
        contextTranslationFa:
          "دفن کردن مجوزهای اشتراک‌گذاری داده درون اصطلاحات حقوقیِ پیچیده، رضایت دیجیتال را به یک تشریفات توخالی تقلیل می‌دهد.",
        gapSentenceEn:
          "Clinical researchers are ethically barred from enrolling participants without obtaining documented, informed ______.",
        gapAnswer: "consent",
        situationHintFa:
          "موافقت آزادانه و مبتنی بر آگاهی کامل بیمار، پژوهش‌شونده یا کاربر پیش از هر اقدام"
      },
      {
        id: "vocab-c2-5-coercion",
        word: "Coercion",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/kəʊˈɜː.ʃən/",
        meaningFa: "اجبار و اکراه؛ وادار کردن فرد به انجام کاری از طریق تهدید، مجازات یا فشار نامتناسب و سلب انتخاب آزاد",
        englishDefinition:
          "The practice of compelling someone to act against their will through threats, penalties, intimidation, or overwhelming structural pressure.",
        wordFamily: [
          "Coerce (v)",
          "Coercive (adj)",
          "Coercively (adv)",
          "Uncoerced (adj)"
        ],
        collocations: [
          "subtle economic coercion",
          "state coercion",
          "free from coercion",
          "border on coercion"
        ],
        grammarPattern: "under coercion; resort to / resist + coercion; coerce [someone] into + [gerund]",
        synonyms: ["duress", "compulsion", "intimidation"],
        nuanceNoteFa:
          "تفاوت بنیادین: در «persuasion» (اقناع)، استدلال ارائه می‌شود و فرد همچنان می‌تواند آزادانه و بی‌خطر بگوید «نه»؛ اما در «coercion» (اجبار)، هزینه «نه گفتن» به‌قدری سنگین یا تهدیدآمیز می‌شود که آزادی انتخاب و رضایت واقعی از بین می‌رود.",
        antonyms: ["persuasion", "voluntary choice", "free consent"],
        register: "formal",
        contextExample:
          "Ethicists warn that offering steep cash payments to impoverished volunteers for high-risk drug trials may cross into subtle economic coercion.",
        contextTranslationFa:
          "اخلاق‌شناسان هشدار می‌دهند که پرداخت مبالغ سنگین نقدی به داوطلبان فقیر برای کارآزمایی‌های دارویی پرخطر ممکن است وارد قلمرو اجبار اقتصادی پنهان شود.",
        gapSentenceEn:
          "Any confession extracted under psychological ______ lacks both legal standing and moral validity.",
        gapAnswer: "coercion",
        situationHintFa:
          "تحت فشار، تهدید یا اکراه قرار دادن فرد به‌گونه‌ای که اختیار واقعی برای مخالفت نداشته باشد"
      },
      {
        id: "vocab-c2-5-moral-implications",
        word: "Moral Implications",
        partOfSpeech: "phrase",
        partOfSpeechFa: "عبارت اسمی",
        ipa: "/ˈmɒr.əl ˌɪm.plɪˈkeɪ.ʃənz/",
        meaningFa: "پیامدها و دلالت‌های اخلاقی؛ اثرات ارزشی و انسانیِ مستقیم و غیرمستقیم یک تصمیم یا فناوری",
        englishDefinition:
          "The ethical consequences, obligations, and value-laden repercussions that follow—often indirectly—from a policy, innovation, or action.",
        wordFamily: [
          "Moral (adj)",
          "Imply (v)",
          "Implication (n)",
          "Implicit (adj)"
        ],
        collocations: [
          "far-reaching moral implications",
          "grapple with the moral implications of",
          "overlook the moral implications",
          "profound moral implications"
        ],
        grammarPattern: "the moral implications of + [technology/policy/choice]",
        synonyms: ["ethical repercussions", "normative fallout", "moral ramifications"],
        nuanceNoteFa:
          "«consequences» اغلب به نتایج ملموس و بیرونی اشاره دارد، اما «moral implications» هم پیامدهای عملی و هم «دلالت‌های ضمنیِ ارزشی» (اینکه یک عمل درباره جایگاه انسان و عدالت چه پیامی می‌فرستد) را در بر می‌گیرد.",
        antonyms: ["moral neutrality", "value-free outcome"],
        register: "academic",
        contextExample:
          "Biotechnologists can now edit heritable genes faster than international bodies can deliberate on the long-term moral implications.",
        contextTranslationFa:
          "زیست‌فناوران اکنون سریع‌تر از آنکه نهادهای بین‌المللی بتوانند درباره پیامدهای اخلاقی بلندمدت آن بیندیشند، قادر به ویرایش ژن‌های ارثی هستند.",
        gapSentenceEn:
          "Engineering curricula increasingly require students to examine the ______ of automated surveillance systems.",
        gapAnswer: "moral implications",
        situationHintFa:
          "تبعات و پرسش‌های اخلاقی عمیقی که در پی یک نوآوری، قانون یا تصمیم بزرگ پدید می‌آیند"
      },
      {
        id: "vocab-c2-5-inherent-worth",
        word: "Inherent Worth",
        partOfSpeech: "phrase",
        partOfSpeechFa: "عبارت اسمی",
        ipa: "/ɪnˈher.ənt wɜːθ/",
        meaningFa: "ارزش ذاتی؛ کرامت و ارزش بی‌قیدوشرط هر انسان فارغ از سودمندی، بهره‌وری یا جایگاه اجتماعی او",
        englishDefinition:
          "The intrinsic, unconditional value belonging to every human being by virtue of their existence and dignity, independent of utility or achievement.",
        wordFamily: [
          "Inhere (v)",
          "Inherent (adj)",
          "Inherently (adv)",
          "Worth (n)"
        ],
        collocations: [
          "affirm the inherent worth of",
          "inherent worth and dignity",
          "recognize inherent worth",
          "violate human inherent worth"
        ],
        grammarPattern: "the inherent worth of + [every individual/human life]",
        synonyms: ["intrinsic dignity", "unconditional value", "inviolable worth"],
        nuanceNoteFa:
          "در فلسفه اخلاق، «inherent/intrinsic worth» نقطه مقابل «instrumental value» (ارزش ابزاری) است: اشیا به خاطر کارایی‌شان ارزش ابزاری دارند، اما انسان‌ها به خودی خود دارای ارزش ذاتی هستند.",
        antonyms: ["instrumental value", "commodification"],
        register: "formal",
        contextExample:
          "Disability-rights ethicists insist that healthcare allocation must honour every person's inherent worth rather than scoring lives by economic productivity.",
        contextTranslationFa:
          "اخلاق‌شناسان حقوق افراد دارای معلولیت تأکید می‌کنند که تخصیص خدمات درمانی باید ارزش ذاتی هر انسان را گرامی بدارد نه آنکه به جان‌ها بر اساس بهره‌وری اقتصادی امتیاز دهد.",
        gapSentenceEn:
          "International human-rights charters begin by affirming the equal and ______ of every human being.",
        gapAnswer: "inherent worth",
        situationHintFa:
          "کرامت و ارزش درونی انسان که وابسته به ثروت، سن، توانمندی یا سودمندی او نیست"
      },
      {
        id: "vocab-c2-5-distributive-justice",
        word: "Distributive Justice",
        partOfSpeech: "phrase",
        partOfSpeechFa: "عبارت اسمی",
        ipa: "/dɪˈstrɪb.jə.tɪv ˈdʒʌs.tɪs/",
        meaningFa: "عدالت توزیعی؛ انصاف در نحوه تقسیم منابع کمیاب، فرصت‌ها، هزینه‌ها و منافع در جامعه",
        englishDefinition:
          "The branch of moral and political philosophy concerned with the fair allocation of scarce resources, opportunities, burdens, and benefits across society.",
        wordFamily: [
          "Distribute (v)",
          "Distributive (adj)",
          "Distribution (n)",
          "Justice (n)"
        ],
        collocations: [
          "principles of distributive justice",
          "demands of distributive justice",
          "climate distributive justice",
          "theories of distributive justice"
        ],
        grammarPattern: "questions / criteria / theories of + distributive justice",
        synonyms: ["allocative fairness", "equitable resource sharing"],
        nuanceNoteFa:
          "«distributive justice» (عدالت در تقسیم منابع و فرصت‌ها) را از «retributive justice» (عدالت کیفری و مجازات متناسب با جرم) و «procedural justice» (عدالت در روند تصمیم‌گیری و دادرسی) تفکیک کنید.",
        antonyms: ["allocative injustice", "arbitrary privilege"],
        register: "academic",
        contextExample:
          "John Rawls's thought experiment of the 'veil of ignorance' transformed twentieth-century debates over distributive justice.",
        contextTranslationFa:
          "آزمایش فکری «پرده بی‌خبری» جان راولز مباحث قرن بیستم درباره عدالت توزیعی را متحول کرد.",
        gapSentenceEn:
          "Deciding which nations should finance global climate adaptation is fundamentally a question of ______.",
        gapAnswer: "distributive justice",
        situationHintFa:
          "چگونه منابع محدود (واکسن، بودجه، فرصت‌ها) و هزینه‌ها باید منصفانه میان اعضای جامعه تقسیم شوند"
      },
      {
        id: "vocab-c2-5-competing-values",
        word: "Competing Values",
        partOfSpeech: "phrase",
        partOfSpeechFa: "عبارت اسمی",
        ipa: "/kəmˈpiː.tɪŋ ˈvæl.juːz/",
        meaningFa: "ارزش‌های رقیب و متعارض؛ دو یا چند اصل اخلاقی ارزشمند که تحقق کامل یکی دیگری را محدود می‌کند",
        englishDefinition:
          "Two or more legitimate moral principles or civic ideals that pull in opposing directions within a single decision, requiring principled trade-offs.",
        wordFamily: [
          "Compete (v)",
          "Competing (adj)",
          "Value (n/v)"
        ],
        collocations: [
          "reconcile competing values",
          "navigate competing values",
          "tension among competing values",
          "balance competing values"
        ],
        grammarPattern: "adjudicate / strike a balance between + competing values",
        synonyms: ["conflicting principles", "normative tensions", "value trade-offs"],
        nuanceNoteFa:
          "کاربرد این عبارت نشانه بلوغ فکری در سطح C2 است: به‌جای سیاه‌وسفید دیدن مسائل، نشان می‌دهید دو ارزش هر دو معتبرند (مثل آزادی بیان و حفاظت از حریم خصوصی) اما در یک موقعیت مشخص با هم اصطکاک دارند.",
        antonyms: ["aligned principles", "uncontested priority"],
        register: "academic",
        contextExample:
          "Constitutional courts constantly adjudicate competing values, such as press freedom against an accused citizen's right to a fair trial.",
        contextTranslationFa:
          "دادگاه‌های قانون اساسی پیوسته میان ارزش‌های رقیب داوری می‌کنند، مانند آزادی مطبوعات در برابر حق متهم برای محاکمه منصفانه.",
        gapSentenceEn:
          "Responsible public leadership requires explaining honestly how a policy balances ______ rather than pretending trade-offs do not exist.",
        gapAnswer: "competing values",
        situationHintFa:
          "تعارض دو اصل اخلاقیِ هر دو ارزشمند (مثلاً شفافیت در برابر حریم خصوصی) در یک تصمیم"
      },
      {
        id: "vocab-c2-5-ethical-justification",
        word: "Ethical Justification",
        partOfSpeech: "phrase",
        partOfSpeechFa: "عبارت اسمی",
        ipa: "/ˈeθ.ɪ.kəl ˌdʒʌs.tɪ.fɪˈkeɪ.ʃən/",
        meaningFa: "توجیه اخلاقی مستدل؛ ارائه دلایل اصولی و قابل‌دفاع برای اثبات مشروعیت اخلاقی یک عمل یا سیاست",
        englishDefinition:
          "A rigorous, principled moral rationale offered to demonstrate why a particular action, restriction, or policy is ethically permissible or required.",
        wordFamily: [
          "Justify (v)",
          "Justification (n)",
          "Justifiable (adj)",
          "Ethical (adj)"
        ],
        collocations: [
          "provide a compelling ethical justification",
          "lack ethical justification",
          "scrutinize the ethical justification for",
          "robust ethical justification"
        ],
        grammarPattern: "ethical justification + for [policy/intervention/exception]",
        synonyms: ["moral rationale", "normative defence", "principled warrant"],
        nuanceNoteFa:
          "«ethical justification» را با «rationalization» (توجیه‌تراشی پسینی برای کار غلط) اشتباه نگیرید؛ justification استدلال شفاف و سنجش‌پذیر بر پایه اصول اخلاقی است که در برابر نقد عمومی تاب می‌آورد.",
        antonyms: ["moral arbitrariness", "self-serving rationalization"],
        register: "academic",
        contextExample:
          "Any temporary suspension of civil liberties during a catastrophe demands a rigorous, publicly debated ethical justification.",
        contextTranslationFa:
          "هرگونه تعلیق موقت آزادی‌های مدنی در هنگام فاجعه مستلزم توجیه اخلاقی سخت‌گیرانه و مورد بحث عمومی است.",
        gapSentenceEn:
          "The review board rejected the deceptive psychology experiment because its minor academic benefit offered no adequate ______.",
        gapAnswer: "ethical justification",
        situationHintFa:
          "استدلال اصولی و قابل دفاع برای نشان دادن اینکه چرا یک تصمیم یا محدودیت از نظر اخلاقی موجه است"
      }
    ]
  },
  {
    id: "c2-6-sociolinguistics-humour-register",
    level: "C2",
    topicNumber: 6,
    icon: "🎭",
    titleEn: "Sociolinguistics, Humour and Register",
    titleFa: "جامعه‌شناسی زبان، طنز و تفاوت‌های سبکی",
    shortDescFa:
      "تسلط بر انعطاف سبکی، سطح رسمیت، اصطلاح‌مندی طبیعی، تلویح کاربردشناختی، حسن‌تعبیر، کم‌گویی، اغراق، طعنه و بازی‌های زبانی",
    expectedOutcomeFa:
      "درک ظرافت‌های اجتماعی زبان و انتخاب سبک متناسب با موقعیت و مخاطب.",
    reading: {
      titleEn: "The Art of Saying What You Don't Say: Register, Wit and Pragmatic Agility",
      sourceNoteFa: "مقاله جامعه‌شناسی زبان و سبک‌شناسی (سطح C2)",
      paragraphsEn: [
        "Mastery of a language at its highest tier is measured less by the sheer size of one's dictionary than by command of register and natural idiomaticity. A fluent diplomat knows instinctively when to replace a relaxed colloquialism with measured parliamentary prose—and equally when stiff, overly formal phrasing would alienate an informal audience. Beneath grammatical correctness lies a dense layer of pragmatic implication: listeners constantly infer social hierarchy, warmth, hesitation, or veiled annoyance from what a speaker softens, exaggerates, or leaves artfully unsaid.",
        "Nowhere is this pragmatic agility more visible than in humour and indirectness. Across English-speaking cultures, understatement—describing a catastrophic storm as 'a bit brisk'—frequently collides with theatrical hyperbole deployed for comic punch. In delicate political or corporate settings, speakers routinely reach for a polished euphemism ('rightsizing' instead of mass layoffs) to cushion unwelcome news, whereas comic writers delight in nimble wordplay and the sly double entendre, packing two rival meanings into a single innocent-sounding phrase.",
        "Yet indirect speech also walks a razor's edge. Subtle verbal irony invites an attentive listener to share an unspoken wink, whereas biting sarcasm weaponizes apparent praise to wound or mock. Similarly, whispered innuendo can insinuate criticism or scandal while granting the speaker plausible deniability. Navigating these tonal shifts effortlessly—matching wit, warmth, and formality to the exact room—is the unmistakable signature of C2 linguistic mastery."
      ],
      gistQuestionFa:
        "چرا در سطح C2 انعطاف سبکی (register) و درک تلویح کاربردشناختی مهم‌تر از صرفِ حفظ لغات دشوار است و ابزارهایی مانند کم‌گویی، حسن‌تعبیر، طعنه و کنایه چه کارکردهای اجتماعی متفاوتی دارند؟"
    },
    listening: {
      titleEn: "Language & Society Radio: British Understatement, Sarcasm and Register Shifts",
      instructionFa:
        "به برنامه رادیویی جامعه‌شناسی زبان گوش دهید و به تمایز دقیق irony/sarcasm، understatement/euphemism و innuendo/double entendre و تغییر لحن گویندگان دقت کنید.",
      script: [
        {
          speaker: "Host",
          textEn:
            "Dr. Brennan, many advanced learners ace academic essays yet still get tripped up in office banter. Why is spoken humour so elusive?"
        },
        {
          speaker: "Dr. Brennan",
          textEn:
            "Because everyday wit runs on register shifts, idiomaticity, and pragmatic implication. A British colleague saying 'That went slightly sideways' is using dry understatement to mean the whole pitch collapsed."
        },
        {
          speaker: "Maya",
          textEn:
            "And tone is everything! The exact same sentence—'Brilliant idea'—can convey playful verbal irony among close friends or cutting sarcasm in a tense boardroom."
        },
        {
          speaker: "Host",
          textEn:
            "What about corporate language, where nobody ever seems to say anything plainly?"
        },
        {
          speaker: "Dr. Brennan",
          textEn:
            "That's the kingdom of the euphemism—calling layoffs 'streamlining'—whereas tabloid headlines lean on cheeky wordplay, hyperbole, and the occasional double entendre to grab attention."
        },
        {
          speaker: "Maya",
          textEn:
            "Even trickier is innuendo, where someone hints at a scandal without stating it outright—or slipping a casual colloquialism into a formal briefing for comic contrast."
        },
        {
          speaker: "Host",
          textEn:
            "So true proficiency means reading the social room as fluently as you read the grammar."
        }
      ],
      shadowingSentences: [
        "True C2 proficiency hinges on effortless command of register and natural idiomaticity.",
        "Listeners continuously decode pragmatic implication from what a speaker softens or leaves unsaid.",
        "Dry British understatement and theatrical hyperbole achieve comic effect from opposite ends of the scale.",
        "While a corporate euphemism softens unpleasant facts, biting sarcasm disguises mockery as mock praise.",
        "Clever wordplay and sly double entendre delight audiences, whereas malicious innuendo insinuates without proof."
      ]
    },
    extractionTipsFa:
      "برای هر اصطلاح در این درس، یک «نمونه جمله واقعی انگلیسی» با لحن دقیقش (رسمی، طنزآمیز، کنایه‌دار یا محاوره‌ای) کنار هم‌آیی‌ها ذخیره کنید تا تفاوت لحن در ذهنتان تثبیت شود.",
    analysisFocusFa:
      "تفاوت irony و sarcasm، understatement و euphemism، و innuendo و double entendre و تغییر لحن رسمی/دوستانه/طعنه‌آمیز.",
    sentencePracticeFa:
      "یک موقعیت واحد (مثلاً شکست خوردن یک جلسه کاری یا یک شام فاجعه‌بار) را در ۴ جمله با ۴ سبک مختلف بیان کنید: ۱) با euphemism رسمی، ۲) با understatement خشک، ۳) با hyperbole طنزآمیز و ۴) با یک colloquialism دوستانه.",
    speaking: {
      instructionFa:
        "به مدت ۳ تا ۵ دقیقه درباره نقش لحن، طنز، کنایه و تغییر سطح رسمیت در ارتباطات میان‌فرهنگی صحبت کنید و مثال‌هایی از تفاوت understatement/euphemism و irony/sarcasm بزنید. حداقل ۸ واژه هدف را به کار ببرید.",
      minMinutes: 3,
      maxMinutes: 5,
      guidingQuestionsEn: [
        "Why can failing to match register cause social friction even when a speaker's grammar is flawless?",
        "How does polite euphemism differ in intent from humorous understatement?",
        "What cues help listeners distinguish affectionate verbal irony from hostile sarcasm?",
        "Why do wordplay, double entendre, and colloquialisms pose the toughest challenge for literary translators?"
      ]
    },
    writing: {
      instructionFa:
        "یک جستار سبک‌شناسانه و جذاب (۲۴۰ تا ۳۴۰ کلمه) درباره این موضوع بنویسید: «چرا تسلط واقعی بر یک زبان تنها به دایره واژگان محدود نمی‌شود، بلکه در درک سطح رسمیت، تلویح کاربردشناختی، طنز و لایه‌های غیرمستقیم معنا آشکار می‌گردد؟» حداقل ۹ واژه هدف را به کار ببرید.",
      targetWordsMin: 240,
      targetWordsMax: 340,
      starterHintEn:
        "Flawless syntax alone rarely makes a speaker sound truly at home in a language; genuine mastery reveals itself through instinctive shifts in register, idiomaticity, and pragmatic implication..."
    },
    weeklyRotationAnglesFa: [
      "هفته اول: تمرین بازنویسی یک پیام واحد در سه سطح رسمیت (دیپلماتیک، دوستانه محاوره‌ای، و طنزآمیز با کم‌گویی)",
      "هفته دوم: تحلیل زبان حسن‌تعبیر (euphemism) و تلویح کاربردشناختی در بیانیه‌های شرکتی و دیپلماتیک",
      "هفته سوم: بررسی چالش ترجمه بازی‌های زبانی (wordplay)، کنایه و دوپهلویی میان فارسی و انگلیسی"
    ],
    words: [
      {
        id: "vocab-c2-6-register",
        word: "Register",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˈredʒ.ɪ.stər/",
        meaningFa: "سطح رسمیت و گونه موقعیتی زبان؛ انتخاب واژگان و ساختار متناسب با مخاطب، بافت و هدف",
        englishDefinition:
          "The level of formality, technicality, and stylistic tone a speaker or writer selects to fit a particular social setting, audience, and purpose.",
        wordFamily: [
          "Register (v)",
          "Multi-register (adj)"
        ],
        collocations: [
          "shift register seamlessly",
          "inappropriate register",
          "formal academic register",
          "clash of registers"
        ],
        grammarPattern: "switch / calibrate / pitch + register (to + [audience/context])",
        synonyms: ["stylistic level", "sociolinguistic tone", "formality band"],
        nuanceNoteFa:
          "خطای رایج زبان‌آموزان پیشرفته، «register clash» است—مثلاً آوردن یک عبارت کاملاً محاوره‌ای وسط مقاله دانشگاهی، یا استفاده از واژگان خشک کتابی در گپ دوستانه. انعطاف در «register» مهم‌ترین شاخص تسلط C2 است.",
        antonyms: ["monotone style", "register mismatch"],
        register: "academic",
        contextExample:
          "Comedians frequently generate laughter through a deliberate clash of register, describing mundane kitchen disasters in elevated legal prose.",
        contextTranslationFa:
          "کمدین‌ها اغلب با ایجاد تضاد عمدی در سطح رسمیت خنده می‌آفرینند و فاجعه‌های پیش‌پاافتاده آشپزخانه را با نثر فاخر حقوقی توصیف می‌کنند.",
        gapSentenceEn:
          "Translators must capture not only dictionary meaning, but also the exact social ______ of the original dialogue.",
        gapAnswer: "register",
        situationHintFa:
          "تطبیق میزان رسمیت، صمیمیت یا تخصصی‌بودن زبان با موقعیت و مخاطب"
      },
      {
        id: "vocab-c2-6-idiomaticity",
        word: "Idiomaticity",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˌɪd.i.ə.məˈtɪs.ə.ti/",
        meaningFa: "اصطلاح‌مندی و طبیعی‌بودن بومی زبان؛ کاربرد ترکیبات و هم‌آیی‌هایی که دقیقاً به گوش گویشور بومی طبیعی می‌نشینند",
        englishDefinition:
          "The quality of sounding effortlessly natural and native-like through the accurate use of conventional phrasing, collocations, and fixed expressions.",
        wordFamily: [
          "Idiom (n)",
          "Idiomatic (adj)",
          "Idiomatically (adv)",
          "Unidiomatic (adj)"
        ],
        collocations: [
          "high degree of idiomaticity",
          "natural idiomaticity",
          "sacrifice idiomaticity",
          "achieve authentic idiomaticity"
        ],
        grammarPattern: "the idiomaticity of + [phrasing/translation]",
        synonyms: ["native-like naturalness", "collocational authenticity"],
        nuanceNoteFa:
          "هشدار C2: «idiomaticity» به معنای پُر کردن جمله از ضرب‌المثل‌های قدیمی (مثل raining cats and dogs) نیست! بلکه یعنی انتخاب طبیعی‌ترین هم‌آیی و صورت‌بندی بومی (مثلاً «heavy rain» نه «strong rain»، یا «lodge a complaint» نه «do a complaint»).",
        antonyms: ["literalism", "translationese", "awkward phrasing"],
        register: "academic",
        contextExample:
          "Machine translations often preserve literal accuracy while falling short on the subtle idiomaticity that makes editorial prose sing.",
        contextTranslationFa:
          "ترجمه‌های ماشینی اغلب دقت تحت‌اللفظی را حفظ می‌کنند، اما در اصطلاح‌مندی ظریفی که به نثر سرمقاله جان می‌بخشد کم می‌آورند.",
        gapSentenceEn:
          "Overly literal phrasing can sound grammatically flawless yet still lack genuine ______.",
        gapAnswer: "idiomaticity",
        situationHintFa:
          "طبیعی، روان و بومی به گوش رسیدنِ عبارت‌ها و هم‌آیی‌ها در زبان مقصد"
      },
      {
        id: "vocab-c2-6-pragmatic-implication",
        word: "Pragmatic Implication",
        partOfSpeech: "phrase",
        partOfSpeechFa: "عبارت اسمی",
        ipa: "/præɡˈmæt.ɪk ˌɪm.plɪˈkeɪ.ʃən/",
        meaningFa: "تلویح کاربردشناختی؛ معنای غیرمستقیم و مقصود واقعی گوینده که از بافت مکالمه فهمیده می‌شود نه از ظاهر کلمات",
        englishDefinition:
          "The unstated meaning or communicative intention a listener infers from context, tone, and conversational norms rather than literal wording.",
        wordFamily: [
          "Pragmatics (n)",
          "Pragmatic (adj)",
          "Imply (v)",
          "Implicature (n)"
        ],
        collocations: [
          "decode pragmatic implication",
          "miss the pragmatic implication",
          "subtle pragmatic implication",
          "carry a clear pragmatic implication"
        ],
        grammarPattern: "the pragmatic implication of + [utterance/silence/remark]",
        synonyms: ["conversational implicature", "contextual inference", "unstated intent"],
        nuanceNoteFa:
          "نمونه کلاسیک در کاربردشناسی زبان: اگر مدیر در پاسخ به پیشنهاد شما بگوید «That's certainly one way to look at it»، معنای ظاهری جمله خنثی است، اما «pragmatic implication» آن مخالفت مودبانه یا تردید جدی است.",
        antonyms: ["literal denotation", "explicit statement"],
        register: "academic",
        contextExample:
          "When a British diplomat calls a proposal 'courageous', the pragmatic implication is almost invariably that it would be politically suicidal.",
        contextTranslationFa:
          "وقتی یک دیپلمات بریتانیایی طرحی را «جسورانه» می‌نامد، تلویح کاربردشناختی آن تقریباً همیشه این است که از نظر سیاسی خودکشی خواهد بود.",
        gapSentenceEn:
          "Understanding polite refusals across cultures depends heavily on reading ______ rather than literal words.",
        gapAnswer: "pragmatic implication",
        situationHintFa:
          "مقصود پنهان و واقعی گوینده در یک موقعیت اجتماعی که فراتر از معنای لغوی کلمات است"
      },
      {
        id: "vocab-c2-6-euphemism",
        word: "Euphemism",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˈjuː.fə.mɪ.zəm/",
        meaningFa: "حُسن‌تعبیر؛ جایگزین کردن واژه‌ای نرم، مودبانه یا غیرمستقیم به‌جای عبارتی تلخ، ناخوشایند یا تابو",
        englishDefinition:
          "A mild, polite, or indirect word or phrase substituted for one considered too harsh, blunt, embarrassing, or politically sensitive.",
        wordFamily: [
          "Euphemistic (adj)",
          "Euphemistically (adv)",
          "Dysphemism (n)"
        ],
        collocations: [
          "corporate euphemism",
          "polite euphemism",
          "hide behind a euphemism",
          "thinly disguised euphemism"
        ],
        grammarPattern: "a euphemism for + [blunt reality]; couch [something] in euphemisms",
        synonyms: ["polite circumlocution", "softened phrasing", "sanitized label"],
        nuanceNoteFa:
          "تفاوت بسیار مهم: «euphemism» برای «نرم کردن، پنهان کردن یا قابل‌تحمل کردن» یک واقعیت تلخ یا حساس به کار می‌رود (مثلاً collateral damage به‌جای civilian deaths)، در حالی که «understatement» شدت یک پدیده را عمداً کوچک‌تر جلوه می‌دهد—اغلب برای طنز، فروتنی یا اثرگذاری بلاغی.",
        antonyms: ["dysphemism", "bluntness", "plain speaking"],
        register: "formal",
        contextExample:
          "Press releases routinely deploy corporate euphemisms such as 'workforce optimization' to soften the announcement of mass redundancies.",
        contextTranslationFa:
          "بیانیه‌های مطبوعاتی به‌طور معمول از حسن‌تعبیرهای شرکتی مانند «بهینه‌سازی نیروی کار» برای تلطیف خبر اخراج‌های گسترده استفاده می‌کنند.",
        gapSentenceEn:
          "'Passed away' is a gentle social ______, whereas 'enhanced interrogation' is a politically evasive one.",
        gapAnswer: "euphemism",
        situationHintFa:
          "به‌کارگیری واژه ملایم یا آراسته برای پوشاندن یا مودبانه بیان کردن یک حقیقت تلخ یا ناخوشایند"
      },
      {
        id: "vocab-c2-6-understatement",
        word: "Understatement",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˌʌn.dəˈsteɪt.mənt/",
        meaningFa: "کم‌گویی و فروکاست عمدی؛ بیان یک رویداد عظیم یا فاجعه‌بار با عباراتی به‌عمد کوچک و خونسردانه",
        englishDefinition:
          "The deliberate presentation of something as far smaller, milder, or less significant than it truly is—often for dry humour, restraint, or ironic emphasis.",
        wordFamily: [
          "Understate (v)",
          "Understated (adj)"
        ],
        collocations: [
          "dry understatement",
          "master of understatement",
          "the understatement of the year",
          "classic British understatement"
        ],
        grammarPattern: "with characteristic understatement; to say [X] is an understatement",
        synonyms: ["meiosis (rhetoric)", "restraint", "litotes (related)"],
        nuanceNoteFa:
          "در فرهنگ زبانی انگلیسی (به‌ویژه بریتانیا)، «understatement» اغلب اثرگذاریِ بیشتری از اغراق دارد؛ مثلاً وقتی وسط سیل شدید می‌گویند «It's a bit damp out», شنونده از تضاد میان واقعیت و خونسردی جمله لبخند می‌زند.",
        antonyms: ["hyperbole", "exaggeration", "overstatement"],
        register: "formal",
        contextExample:
          "Calling a three-hour power outage during the championship final 'a minor technical hiccup' was the understatement of the evening.",
        contextTranslationFa:
          "نامیدن قطعی برق سه‌ساعته در میانه فینال قهرمانی به عنوان «یک اختلال فنی جزئی» کم‌گوییِ برجسته آن شب بود.",
        gapSentenceEn:
          "Dry ______ is a hallmark of deadpan comedy, letting the audience supply the true scale of the disaster.",
        gapAnswer: "understatement",
        situationHintFa:
          "کوچک و خونسردانه جلوه دادن یک اتفاق خیلی بزرگ یا بد، معمولاً برای طنز خشک یا تأکید غیرمستقیم"
      },
      {
        id: "vocab-c2-6-hyperbole",
        word: "Hyperbole",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/haɪˈpɜː.bəl.i/",
        meaningFa: "اغراق بلاغی؛ بزرگ‌نمایی عمدی و غیرواقعی برای تأکید شدید عاطفی یا ایجاد طنز",
        englishDefinition:
          "Deliberate, extravagant exaggeration used for rhetorical emphasis, dramatic intensity, or comic effect rather than literal truth.",
        wordFamily: [
          "Hyperbolic (adj)",
          "Hyperbolically (adv)"
        ],
        collocations: [
          "rhetorical hyperbole",
          "comic hyperbole",
          "prone to hyperbole",
          "dismiss as mere hyperbole"
        ],
        grammarPattern: "border on / descend into / rely on + hyperbole",
        synonyms: ["extravagant exaggeration", "overstatement", "grandiose inflation"],
        nuanceNoteFa:
          "به تلفظ بسیار مهم این واژه توجه کنید: چهار هجا دارد (/haɪˈpɜː.bəl.i/) و نباید مثل «hyper-bowl» تلفظ شود! در طنز و ادبیات کارکرد مثبت دارد، اما در نثر علمی و تحلیلی زیاده‌روی در آن اعتبار نویسنده را مخدوش می‌کند.",
        antonyms: ["understatement", "measured restraint", "literal precision"],
        register: "formal",
        contextExample:
          "Strip away the breathless marketing hyperbole, and the new smartphone offers only a modest improvement in battery endurance.",
        contextTranslationFa:
          "اگر اغراق‌های پرهیاهوی بازاریابی را کنار بزنید، گوشی هوشمند جدید تنها بهبود متوسطی در دوام باتری ارائه می‌دهد.",
        gapSentenceEn:
          "Claiming that a delayed train 'ruined civilization forever' is an obvious instance of playful ______.",
        gapAnswer: "hyperbole",
        situationHintFa:
          "بزرگ‌نمایی آشکار و عمدی برای خنداندن، تأکید هیجانی یا تبلیغات پرطمطراق"
      },
      {
        id: "vocab-c2-6-sarcasm",
        word: "Sarcasm",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˈsɑː.kæz.əm/",
        meaningFa: "طعنه و ریشخند نیش‌دار؛ بیان ظاهراً مثبت یا ستایش‌آمیز با هدف کنایه زدن، تحقیر یا انتقاد گزنده",
        englishDefinition:
          "Sharp, often mocking verbal irony in which a speaker says the opposite of what they mean specifically to ridicule, criticize, or express contempt.",
        wordFamily: [
          "Sarcastic (adj)",
          "Sarcastically (adv)"
        ],
        collocations: [
          "biting sarcasm",
          "dripping with sarcasm",
          "heavily laced with sarcasm",
          "thinly veiled sarcasm"
        ],
        grammarPattern: "spoken with / tinged with / resort to + sarcasm",
        synonyms: ["caustic mockery", "scornful gibe", "acidic wit"],
        nuanceNoteFa:
          "تفاوت کلیدی: هر «sarcasm» نوعی «verbal irony» است، اما هر «irony» طعنه (sarcasm) نیست! «sarcasm» همیشه کلامی است، یک هدف مشخص برای نیش زدن دارد و بار عاطفیِ تند، کنایه‌دار یا تمسخرآمیز در آن نهفته است.",
        antonyms: ["sincerity", "earnest praise", "good-natured candour"],
        register: "neutral",
        contextExample:
          "'What a visionary scheduling triumph,' she muttered with biting sarcasm as the third consecutive meeting ran past midnight.",
        contextTranslationFa:
          "هنگامی که سومین جلسه پیاپی از نیمه‌شب گذشت، با طعنه‌ای گزنده زیر لب گفت: «چه شاهکار آینده‌نگرانه‌ای در زمان‌بندی!»",
        gapSentenceEn:
          "In written emails without vocal intonation, playful ______ is frequently misread as genuine hostility.",
        gapAnswer: "sarcasm",
        situationHintFa:
          "تعریف یا تأیید ظاهری که با لحن نیش‌دار برای مسخره کردن یا گلایه تند گفته می‌شود"
      },
      {
        id: "vocab-c2-6-irony",
        word: "Irony",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˈaɪ.rə.ni/",
        meaningFa: "کنایه کلامی و آیرونی ظریف؛ بیان غیرمستقیم که با فاصله‌گذاری هوشمندانه، معنای متفاوتی را به شنونده هم‌دل منتقل می‌کند",
        englishDefinition:
          "A nuanced rhetorical stance in which surface wording subtly diverges from intended meaning, inviting an alert listener to recognize a witty or paradoxical contrast.",
        wordFamily: [
          "Ironic (adj)",
          "Ironically (adv)",
          "Ironist (n)"
        ],
        collocations: [
          "verbal irony",
          "gentle self-deprecating irony",
          "deadpan irony",
          "sense of irony"
        ],
        grammarPattern: "spoken with quiet irony; appreciate the irony of + [situation]",
        synonyms: ["wry detachment", "sly reversal", "witty incongruity"],
        nuanceNoteFa:
          "در جامعه‌شناسی زبان، «verbal irony» نسبت به «sarcasm» بسیار خونسردتر، ظریف‌تر و گاه خودانتقادی (self-deprecating) است؛ هدف آن الزاماً آزردن مخاطب نیست، بلکه ایجاد یک پیوند ذهنی هوشمندانه با شنونده نکته‌سنج است.",
        antonyms: ["literalism", "earnestness", "flat directness"],
        register: "formal",
        contextExample:
          "With gentle self-deprecating irony, the celebrated linguist began her keynote by mispronouncing her own book's title.",
        contextTranslationFa:
          "زبان‌شناس سرشناس با آیرونی ملایم و خودانتقادی، سخنرانی کلیدی خود را با تلفظ اشتباه عنوان کتاب خودش آغاز کرد.",
        gapSentenceEn:
          "The columnist's trademark style relies on quiet verbal ______ rather than loud partisan invective.",
        gapAnswer: "irony",
        situationHintFa:
          "کنایه و شوخ‌طبعی ظریف و غیرتهاجمی که بر فاصله میان ظاهر جمله و نیت هوشمندانه گوینده تکیه دارد"
      },
      {
        id: "vocab-c2-6-double-entendre",
        word: "Double Entendre",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˌduː.bəl ɒnˈtɑːn.drə/",
        meaningFa: "ایهام و عبارت دوپهلو؛ جمله‌ای که هم‌زمان یک معنای ظاهراً ساده و یک معنای دوم طنزآمیز یا شیطنت‌آمیز دارد",
        englishDefinition:
          "A word or phrase deliberately constructed to carry two simultaneous meanings—typically one literal and innocent, and the other witty, sly, or risqué.",
        wordFamily: [
          "Double entendres (n pl)"
        ],
        collocations: [
          "a sly double entendre",
          "playful double entendre",
          "rely on double entendre",
          "unintentional double entendre"
        ],
        grammarPattern: "a clever / veiled + double entendre",
        synonyms: ["intentional ambiguity", "two-layered pun", "sly dual meaning"],
        nuanceNoteFa:
          "تفاوت دقیق: «double entendre» یک بازی کلامی دوپهلو در یک عبارت مشخص است (اغلب طنزآمیز، نمایشی یا کمی گستاخانه)، اما «innuendo» معمولاً یک طعنه یا القای غیرمستقیمِ منفی درباره شخصیت یا عمل یک فرد است بدون اینکه الزاماً بازی لفظی خنده‌داری در کار باشد.",
        antonyms: ["unambiguous phrasing", "single literal meaning"],
        register: "literary",
        contextExample:
          "Shakespeare's comedies bristle with rapid-fire double entendre that delighted groundlings while slipping past solemn censors.",
        contextTranslationFa:
          "کمدی‌های شکسپیر سرشار از عبارت‌های دوپهلوی تندوتیز است که تماشاگران عامی را به وجد می‌آورد و از زیر تیغ سانسورچیان خشک می‌گذشت.",
        gapSentenceEn:
          "The witty playwright slipped a clever ______ into the butler's farewell line, drawing knowing laughter from the front row.",
        gapAnswer: "double entendre",
        situationHintFa:
          "عبارت دوپهلویی که در ظاهر کاملاً مؤدبانه و عادی است اما معنای دومی زیرپوستی و شوخ‌طبعانه دارد"
      },
      {
        id: "vocab-c2-6-colloquialism",
        word: "Colloquialism",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/kəˈləʊ.kwi.ə.lɪ.zəm/",
        meaningFa: "عبارت محاوره‌ای و گفتاری؛ واژه یا اصطلاحی که در گفت‌وگوی روزمره طبیعی است اما در نثر رسمی به کار نمی‌رود",
        englishDefinition:
          "An informal word, expression, or conversational turn of phrase characteristic of everyday spoken speech rather than formal writing.",
        wordFamily: [
          "Colloquial (adj)",
          "Colloquially (adv)"
        ],
        collocations: [
          "regional colloquialism",
          "peppered with colloquialisms",
          "avoid colloquialisms in academic prose",
          "colourful colloquialism"
        ],
        grammarPattern: "employ / strip out / preserve + colloquialisms",
        synonyms: ["everyday vernacular", "conversational idiom", "informal expression"],
        nuanceNoteFa:
          "تفاوت ظریف: «colloquialism» از «slang» گسترده‌تر و پذیرفته‌تر است؛ همه نسل‌ها در گفت‌وگوی عادی از colloquialism استفاده می‌کنند (مثل «grab a bite» یا «sort of»), در حالی که «slang» اغلب محدود به یک زیرفرهنگ یا نسل خاص است و سریع‌تر از مد می‌افتد.",
        antonyms: ["formalism", "archaic diction", "elevated prose"],
        register: "academic",
        contextExample:
          "Although lively colloquialisms give podcast interviews warmth and immediacy, editors usually prune them from peer-reviewed manuscripts.",
        contextTranslationFa:
          "اگرچه عبارت‌های محاوره‌ای زنده به مصاحبه‌های پادکستی گرما و صمیمیت می‌بخشند، ویراستاران معمولاً آن‌ها را از مقالات داوری‌شده حذف می‌کنند.",
        gapSentenceEn:
          "The novelist captured the rhythm of working-class Dublin through carefully observed local ______s.",
        gapAnswer: "colloquialism",
        situationHintFa:
          "اصطلاح یا عبارت رایج در گفت‌وگوی روزمره و خودمانی که برای متن رسمی دانشگاهی مناسب نیست"
      },
      {
        id: "vocab-c2-6-innuendo",
        word: "Innuendo",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˌɪn.juˈen.dəʊ/",
        meaningFa: "کنایه و القای غیرمستقیم (معمولاً بدگمانانه یا تلویحی)؛ تهمت یا اشاره زیرپوستی بدون بیان صریح",
        englishDefinition:
          "An oblique, allusive remark or insinuation—typically derogatory, suggestive, or accusatory—that hints at something unsavoury without stating it openly.",
        wordFamily: [
          "Innuendoes / Innuendos (n pl)"
        ],
        collocations: [
          "malicious innuendo",
          "political innuendo",
          "rely on rumour and innuendo",
          "veiled innuendo"
        ],
        grammarPattern: "resorting to / fuelled by / dismiss as + innuendo",
        synonyms: ["insinuation", "veiled smear", "oblique suggestion"],
        nuanceNoteFa:
          "در گفتمان سیاسی و رسانه‌ای، «innuendo» اغلب بار منفی دارد؛ گوینده با طرح پرسش‌های مشکوک یا اشاره‌های دوپهلو سوءظن ایجاد می‌کند اما چون ادعای صریح نکرده، از مسئولیت حقوقی تهمت می‌گریزد.",
        antonyms: ["explicit accusation", "direct candour", "transparent evidence"],
        register: "formal",
        contextExample:
          "Defamation lawyers pointed out that the broadcast relied heavily on sinister innuendo rather than verifiable financial evidence.",
        contextTranslationFa:
          "وکلای پرونده افترا اشاره کردند که برنامه پخش‌شده به‌جای شواهد مالی قابل‌راستی‌آزمایی، به‌شدت بر القائات و کنایه‌های شوم تکیه کرده است.",
        gapSentenceEn:
          "Serious investigative journalism demands documented proof rather than whispered ______.",
        gapAnswer: "innuendo",
        situationHintFa:
          "اشاره زیرپوستی و غیرمستقیم برای القای شک، طعنه یا رسوایی بدون به زبان آوردن صریح آن"
      },
      {
        id: "vocab-c2-6-wordplay",
        word: "Wordplay",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˈwɜːd.pleɪ/",
        meaningFa: "بازی با کلمات؛ بهره‌گیری هوشمندانه از جناس، چندمعنایی، وزن و تداعی واژگان برای خلق طنز یا زیبایی",
        englishDefinition:
          "The witty, inventive manipulation of words—through puns, homophones, dual meanings, or rhythmic twists—to amuse, surprise, or sharpen rhetoric.",
        wordFamily: [
          "Word (n)",
          "Playful (adj)",
          "Pun (n)"
        ],
        collocations: [
          "clever wordplay",
          "dazzling linguistic wordplay",
          "untranslatable wordplay",
          "headline wordplay"
        ],
        grammarPattern: "engage in / delight in / hinge on + wordplay",
        synonyms: ["verbal wit", "punning", "lexical dexterity"],
        nuanceNoteFa:
          "«wordplay» چتر گسترده‌تری از «pun» است: pun صرفاً جناس یا بازی روی تشابه آوایی/معنایی دو واژه است، اما «wordplay» شامل جناس، قلب حروف، بازآفرینی اصطلاحات ثابت و تمام بازی‌های خلاقانه با فرم و معنای زبان می‌شود.",
        antonyms: ["prosaic literalism", "dry matter-of-factness"],
        register: "neutral",
        contextExample:
          "Literary translators often have to invent an entirely new joke in the target language to preserve the sparkling wordplay of the original.",
        contextTranslationFa:
          "مترجمان ادبی اغلب ناچارند شوخی کاملاً تازه‌ای در زبان مقصد بیافرینند تا بازی با کلماتِ درخشانِ متن اصلی را حفظ کنند.",
        gapSentenceEn:
          "The magazine's covers are celebrated for pairing razor-sharp visual satire with witty ______.",
        gapAnswer: "wordplay",
        situationHintFa:
          "استفاده خلاقانه و هوشمندانه از جناس، چندمعنایی و آهنگ واژگان برای شوخی یا تیترهای جذاب"
      }
    ]
  }
];
