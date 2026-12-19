import type { VocabTopicSession } from "./types";

export const VOCAB_B1_TOPICS: VocabTopicSession[] = [
  {
    id: "b1-1-career-and-future-goals",
    level: "B1",
    topicNumber: 1,
    icon: "🚀",
    titleEn: "Career and Future Goals",
    titleFa: "شغل، حرفه و اهداف آینده",
    shortDescFa:
      "برنامه‌ریزی مسیر شغلی، تقویت مهارت‌ها، ارسال درخواست کار و موفقیت در مصاحبه‌های حرفه‌ای",
    expectedOutcomeFa:
      "توضیح برنامه‌های حرفه‌ای و تجربه کاری با واژگان متنوع‌تر.",
    reading: {
      titleEn: "Planning a Meaningful Career Path",
      sourceNoteFa: "مقاله راهنمای توسعه شغلی برای سطح متوسط (B1)",
      paragraphsEn: [
        "Choosing the right career path takes time, self-awareness, and honest planning. Many young professionals feel pressured to find the perfect job immediately after graduation, yet every early role can offer valuable experience. Even when an entry-level position seems simple, it gives you a chance to see how an employer thinks, how teams collaborate, and which responsibilities genuinely motivate you.",
        "To stand out in a competitive job market, you need more than a single university qualification. Consistent skill development—such as learning data tools, improving business communication, or taking short online courses—turns an average candidate into an ambitious one. Before you submit an application, always check the deadline carefully and tailor your résumé to highlight each relevant achievement rather than listing generic duties.",
        "When a company invites you for an interview, treat it as a two-way conversation. Prepare clear stories about challenges you solved and ask thoughtful questions about future growth. Showing genuine curiosity and reliability often leads to a strong first opportunity and, over time, a well-earned promotion within the organization.",
      ],
      gistQuestionFa:
        "به نظر نویسنده، چه عواملی علاوه بر مدرک تحصیلی باعث موفقیت در بازار کار و دریافت ارتقای شغلی می‌شوند؟",
    },
    listening: {
      titleEn: "Coffee Chat with a Career Mentor",
      instructionFa:
        "به گفت‌وگوی سارا و مربی شغلی‌اش درباره تغییر شغل گوش دهید، کلیدواژه‌ها را بشنوید و جملات Shadowing را تکرار کنید.",
      script: [
        {
          speaker: "Sara",
          textEn:
            "Thanks for meeting me, David. I want to apply for a product coordinator role, but I am worried I do not have enough experience yet.",
        },
        {
          speaker: "David",
          textEn:
            "Do not underestimate yourself, Sara. Your customer support background gave you real insight into user problems, and that is a huge achievement.",
        },
        {
          speaker: "Sara",
          textEn:
            "True, and I recently completed a project management qualification online to focus on my skill development.",
        },
        {
          speaker: "David",
          textEn:
            "That shows any employer that you are ambitious and serious about your long-term career path. When is the application deadline?",
        },
        {
          speaker: "Sara",
          textEn:
            "It is next Friday. I want to finish my cover letter by Wednesday so I can ask you for feedback.",
        },
        {
          speaker: "David",
          textEn:
            "Great plan. If they invite you to an interview, we will practice explaining how you handle tight deadlines and team projects.",
        },
        {
          speaker: "Sara",
          textEn:
            "That would mean a lot. This feels like the exact opportunity I need to grow toward a future promotion.",
        },
      ],
      shadowingSentences: [
        "Choosing the right career path takes time and honest planning.",
        "Consistent skill development turns an average candidate into an ambitious one.",
        "Always check the deadline carefully before you submit an application.",
        "Your previous role gave you valuable experience for this new opportunity.",
        "If they invite you to an interview, highlight each relevant achievement.",
      ],
    },
    extractionTipsFa:
      "در این متن به ترکیب‌های فعل + اسم دقت کنید: مثل gain experience، submit an application، meet a deadline و earn a promotion. به جای حفظ کلمه تنها، کل ترکیب را استخراج کنید.",
    analysisFocusFa:
      "خانواده واژگان مانند qualify / qualification / qualified و ترکیب‌هایی مثل gain experience و apply for a position.",
    sentencePracticeFa:
      "درباره شغل فعلی یا شغل رویایی خود ۵ جمله بسازید و حتماً ترکیب‌های apply for، gain experience، meet a deadline و career path را در آن‌ها به کار ببرید.",
    speaking: {
      instructionFa:
        "به مدت ۲ تا ۴ دقیقه درباره مسیر شغلی دلخواه، مهارت‌هایی که در حال یادگیری آن‌ها هستید و تجربه مصاحبه یا کارآموزی خود صحبت کنید.",
      minMinutes: 2,
      maxMinutes: 4,
      guidingQuestionsEn: [
        "What kind of career path interests you most, and why?",
        "Which qualifications or skills are most important in your field?",
        "Tell me about an achievement at work or university that made you proud.",
        "How do you usually prepare for an important job interview or strict deadline?",
      ],
    },
    writing: {
      instructionFa:
        "متنی بین ۹۰ تا ۱۲۵ کلمه درباره اهداف شغلی خود در ۳ سال آینده بنویسید و حداقل ۸ واژه از فهرست این درس را به شکل طبیعی در آن به کار ببرید.",
      targetWordsMin: 90,
      targetWordsMax: 125,
      starterHintEn:
        "Over the next three years, I plan to build a clear career path in... To prepare for this opportunity, I am focusing on...",
    },
    weeklyRotationAnglesFa: [
      "هفته ۱: توصیف مسیر شغلی شخصی و اهداف ۳ سال آینده",
      "هفته ۲: شبیه‌سازی پاسخ به سؤالات متداول مصاحبه شغلی",
      "هفته ۳: نوشتن یک کاورلتر کوتاه و حرفه‌ای برای درخواست کار",
      "هفته ۴: مقایسه کار برای یک کارفرمای بزرگ با راه‌اندازی کسب‌وکار مستقل",
    ],
    words: [
      {
        id: "vocab-b1-1-qualification",
        word: "Qualification",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˌkwɒl.ɪ.fɪˈkeɪ.ʃən/",
        meaningFa: "مدرک تحصیلی یا صلاحیت حرفه‌ای",
        englishDefinition:
          "An official certificate, degree, or skill that shows you are trained to do a particular job.",
        wordFamily: [
          "Qualify (v)",
          "Qualified (adj)",
          "Unqualified (adj)",
          "Disqualify (v)",
        ],
        collocations: [
          "academic qualification",
          "professional qualification",
          "gain a qualification",
          "recognized qualification",
        ],
        grammarPattern: "qualification in + subject / have qualifications for + role",
        synonyms: ["credential", "certification", "degree"],
        nuanceNoteFa:
          "کلمه qualification در انگلیسی بریتانیایی هم به مدارک دانشگاهی و هم به گواهینامه‌های شغلی اشاره دارد؛ در حالی که degree فقط به مدرک دانشگاهی (مثل لیسانس) گفته می‌شود. همچنین توجه کنید صفت آن qualified با حرف اضافه for یا in می‌آید.",
        antonyms: ["disqualification", "inexperience"],
        register: "formal",
        contextExample:
          "She earned a professional qualification in accounting before moving abroad.",
        contextTranslationFa:
          "او پیش از مهاجرت، یک مدرک صلاحیت حرفه‌ای در حسابداری کسب کرد.",
        gapSentenceEn:
          "This teaching role requires a recognized ______ in English language instruction.",
        gapAnswer: "qualification",
        situationHintFa: "مدرک یا گواهی رسمی که نشان می‌دهد برای یک شغل واجد شرایط هستید",
      },
      {
        id: "vocab-b1-1-opportunity",
        word: "Opportunity",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˌɒp.əˈtjuː.nə.ti/",
        meaningFa: "فرصت، موقعیت مناسب",
        englishDefinition:
          "A favorable situation or chance that makes it possible to do something useful or exciting.",
        wordFamily: ["Opportunistic (adj)", "Opportunist (n)"],
        collocations: [
          "job opportunity",
          "seize an opportunity",
          "miss an opportunity",
          "equal opportunity",
        ],
        grammarPattern: "opportunity to + infinitive / opportunity for + noun",
        synonyms: ["chance", "opening", "prospect"],
        nuanceNoteFa:
          "برخلاف chance که می‌تواند به معنای شانس تصادفی یا احتمال هم باشد، opportunity معمولاً به موقعیت مثبت و ارزشمندی اشاره دارد که فرد می‌تواند از آن برای رشد استفاده کند. هم‌آیی رایج آن seize / take / miss an opportunity است (نه catch).",
        antonyms: ["obstacle", "setback"],
        register: "neutral",
        contextExample:
          "Working on the international project was a rare opportunity to learn from senior designers.",
        contextTranslationFa:
          "کار روی پروژه بین‌المللی فرصتی کم‌نظیر برای یادگیری از طراحان ارشد بود.",
        gapSentenceEn:
          "Joining the internship gave me a great ______ to meet industry leaders.",
        gapAnswer: "opportunity",
        situationHintFa: "موقعیت ارزشمندی که امکان پیشرفت یا تجربه جدید را فراهم می‌کند",
      },
      {
        id: "vocab-b1-1-career-path",
        word: "Career Path",
        partOfSpeech: "phrase",
        partOfSpeechFa: "ترکیب اسمی",
        ipa: "/kəˈrɪər pɑːθ/",
        meaningFa: "مسیر شغلی و حرفه‌ای",
        englishDefinition:
          "The sequence of jobs, training, and roles a person follows over their working life.",
        wordFamily: ["Career (n)", "Careerist (n)"],
        collocations: [
          "choose a career path",
          "change career path",
          "clear career path",
          "follow a career path",
        ],
        grammarPattern: "choose / pursue / follow a career path in + field",
        synonyms: ["professional trajectory", "vocation", "career track"],
        nuanceNoteFa:
          "کلمه job به یک شغل مشخص و کوتاه‌مدت اشاره دارد، اما career path نقشه بلندمدت پیشرفت حرفه‌ای در طول سال‌هاست. معمولاً با افعال choose، pursue و follow همراه می‌شود.",
        antonyms: ["dead-end job"],
        register: "neutral",
        contextExample:
          "After trying marketing for two years, he decided to switch to a career path in software engineering.",
        contextTranslationFa:
          "او پس از دو سال تجربه بازاریابی، تصمیم گرفت مسیر شغلی خود را به مهندسی نرم‌افزار تغییر دهد.",
        gapSentenceEn:
          "Talking to mentors helped me choose a clearer ______ after university.",
        gapAnswer: "career path",
        situationHintFa: "روند و نقشه بلندمدت مشاغل و پیشرفت حرفه‌ای یک فرد",
      },
      {
        id: "vocab-b1-1-promotion",
        word: "Promotion",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/prəˈməʊ.ʃən/",
        meaningFa: "ارتقای شغلی، ترفیع",
        englishDefinition:
          "A move to a higher, more responsible, and usually better-paid position within an organization.",
        wordFamily: ["Promote (v)", "Promotional (adj)", "Promoter (n)"],
        collocations: [
          "get a promotion",
          "earn a promotion",
          "apply for a promotion",
          "promotion prospects",
        ],
        grammarPattern: "promotion to + role / be promoted to + position",
        synonyms: ["advancement", "upgrade", "elevation"],
        nuanceNoteFa:
          "واژه promotion دو معنای بسیار پرکاربرد دارد: یکی ارتقای شغلی (در این درس) و دیگری تبلیغ و ترویج محصول در بازاریابی. در بافت شغلی، همیشه get / earn a promotion می‌گوییم و برای فعل آن از be promoted to استفاده می‌کنیم.",
        antonyms: ["demotion"],
        register: "neutral",
        contextExample:
          "Her dedication to the team quickly earned her a promotion to regional manager.",
        contextTranslationFa:
          "تعهد او به تیم به‌سرعت باعث شد ارتقای شغلی به سمت مدیر منطقه‌ای بگیرد.",
        gapSentenceEn:
          "He worked hard all year and finally received a well-deserved ______ to team lead.",
        gapAnswer: "promotion",
        situationHintFa: "رفتن به یک جایگاه شغلی بالاتر با مسئولیت و حقوق بیشتر در شرکت",
      },
      {
        id: "vocab-b1-1-achievement",
        word: "Achievement",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/əˈtʃiːv.mənt/",
        meaningFa: "دستاورد، موفقیت حاصل از تلاش",
        englishDefinition:
          "Something important or difficult that you succeed in doing through effort, skill, or determination.",
        wordFamily: ["Achieve (v)", "Achievable (adj)", "Achiever (n)"],
        collocations: [
          "major achievement",
          "sense of achievement",
          "personal achievement",
          "key achievements",
        ],
        grammarPattern: "an achievement to + infinitive / a sense of achievement",
        synonyms: ["accomplishment", "milestone", "success"],
        nuanceNoteFa:
          "تفاوت ظریف achievement با success در این است که success کلی‌تر است و گاهی نتیجه شانس هم هست، اما achievement همیشه به نتیجه مشخصی اشاره دارد که با تلاش و پشتکار به دست آمده است. ترکیب a sense of achievement (حس رضایت از موفقیت) بسیار طبیعی است.",
        antonyms: ["failure", "defeat"],
        register: "neutral",
        contextExample:
          "Launching the mobile app ahead of schedule was the team's proudest achievement.",
        contextTranslationFa:
          "انتشار اپلیکیشن موبایل زودتر از موعد مقرر، پرافتخارترین دستاورد تیم بود.",
        gapSentenceEn:
          "Finishing my degree while working full time gave me a huge sense of ______.",
        gapAnswer: "achievement",
        situationHintFa: "نتیجه مهم و ارزشمندی که با تلاش و مهارت به دست آورده‌اید",
      },
      {
        id: "vocab-b1-1-application",
        word: "Application",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˌæp.lɪˈkeɪ.ʃən/",
        meaningFa: "درخواست رسمی (شغلی یا تحصیلی)",
        englishDefinition:
          "A formal written request, usually with a form or résumé, asking for a job, course, or grant.",
        wordFamily: ["Apply (v)", "Applicant (n)", "Applicable (adj)"],
        collocations: [
          "job application",
          "submit an application",
          "application form",
          "application process",
        ],
        grammarPattern: "application for + job/role / apply for + position",
        synonyms: ["submission", "request", "candidacy"],
        nuanceNoteFa:
          "دقت کنید که حرف اضافه درست برای فعل آن apply for a job (درخواست برای شغل) و apply to a company (درخواست به یک شرکت) است. همچنین برای ارسال آن از فعل submit یا send an application استفاده می‌کنیم، نه give.",
        antonyms: ["withdrawal"],
        register: "formal",
        contextExample:
          "Over two hundred candidates submitted an application for the junior analyst position.",
        contextTranslationFa:
          "بیش از دویست داوطلب برای سمت تحلیلگر تازه‌کار درخواست ارسال کردند.",
        gapSentenceEn:
          "Please attach your updated résumé before you submit your online ______.",
        gapAnswer: "application",
        situationHintFa: "فرم یا درخواست رسمی که برای گرفتن یک شغل یا پذیرش می‌فرستید",
      },
      {
        id: "vocab-b1-1-interview",
        word: "Interview",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˈɪn.tə.vjuː/",
        meaningFa: "مصاحبه شغلی",
        englishDefinition:
          "A formal meeting in which an employer asks a candidate questions to decide if they are suitable for a job.",
        wordFamily: ["Interview (v)", "Interviewer (n)", "Interviewee (n)"],
        collocations: [
          "job interview",
          "attend an interview",
          "conduct an interview",
          "prepare for an interview",
        ],
        grammarPattern: "have an interview for + role / be invited to an interview",
        synonyms: ["assessment meeting", "screening", "evaluation"],
        nuanceNoteFa:
          "مراقب تفاوت نقش‌ها در خانواده این کلمه باشید: interviewer مصاحبه‌کننده (کارفرما) و interviewee مصاحبه‌شونده (متقاضی کار) است. کارفرما conduct an interview می‌کند و متقاضی attend یا have an interview می‌کند.",
        antonyms: ["unilateral hiring"],
        register: "neutral",
        contextExample:
          "She practiced answering behavioral questions all weekend to feel ready for her interview.",
        contextTranslationFa:
          "او تمام آخر هفته پاسخ به سؤالات رفتاری را تمرین کرد تا برای مصاحبه‌اش آماده باشد.",
        gapSentenceEn:
          "After reviewing my résumé, the HR manager invited me to a second ______.",
        gapAnswer: "interview",
        situationHintFa: "جلسه رسمی پرسش و پاسخ بین کارفرما و متقاضی کار",
      },
      {
        id: "vocab-b1-1-deadline",
        word: "Deadline",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˈded.laɪn/",
        meaningFa: "مهلت نهایی، ضرب‌الاجل",
        englishDefinition:
          "The latest date or time by which a task, project, or application must be completed.",
        wordFamily: ["Deadline-driven (adj)"],
        collocations: [
          "meet a deadline",
          "miss a deadline",
          "tight deadline",
          "extend a deadline",
        ],
        grammarPattern: "deadline for + noun/doing something / work under tight deadlines",
        synonyms: ["cutoff date", "due date", "time limit"],
        nuanceNoteFa:
          "یکی از مهم‌ترین هم‌آیی‌های سطح B1 ترکیب meet a deadline (به موقع تحویل دادن) و miss a deadline (از دست دادن مهلت) است. از افعال غلط مثل catch یا lose برای deadline استفاده نکنید.",
        antonyms: ["open-ended schedule"],
        register: "neutral",
        contextExample:
          "Our design team worked late on Thursday so we could meet the client's tight deadline.",
        contextTranslationFa:
          "تیم طراحی ما پنج‌شنبه تا دیر وقت کار کرد تا بتوانیم مهلت فشرده مشتری را به‌موقع تحویل دهیم.",
        gapSentenceEn:
          "Because of the technical issue, the manager agreed to extend the project ______ by two days.",
        gapAnswer: "deadline",
        situationHintFa: "آخرین زمان مجاز برای تحویل یک کار یا ارسال مدارک",
      },
      {
        id: "vocab-b1-1-skill-development",
        word: "Skill Development",
        partOfSpeech: "phrase",
        partOfSpeechFa: "ترکیب اسمی",
        ipa: "/skɪl dɪˈvel.əp.mənt/",
        meaningFa: "توسعه و پرورش مهارت‌ها",
        englishDefinition:
          "The ongoing process of learning new abilities and improving existing ones for personal or professional growth.",
        wordFamily: [
          "Skill (n)",
          "Skilled (adj)",
          "Skillful (adj)",
          "Develop (v)",
        ],
        collocations: [
          "continuous skill development",
          "invest in skill development",
          "skill development program",
          "focus on skill development",
        ],
        grammarPattern: "invest in / prioritize / focus on skill development",
        synonyms: ["upskilling", "training", "professional growth"],
        nuanceNoteFa:
          "تفاوت skilled و skillful را به خاطر بسپارید: skilled یعنی دارای مهارت و آموزش لازم (مثلاً a skilled technician)، اما skillful به نحوه انجام ماهرانه کار اشاره دارد. همچنین skill development معمولاً غیرقابل شمارش است.",
        antonyms: ["stagnation", "deskilling"],
        register: "formal",
        contextExample:
          "Modern companies often give employees an annual budget for continuous skill development.",
        contextTranslationFa:
          "شرکت‌های مدرن اغلب بودجه سالانه‌ای برای توسعه مستمر مهارت‌ها در اختیار کارکنان می‌گذارند.",
        gapSentenceEn:
          "Setting aside two hours every week for ______ helped him stay competitive in his field.",
        gapAnswer: "skill development",
        situationHintFa: "روند مستمر یادگیری و ارتقای توانایی‌های حرفه‌ای",
      },
      {
        id: "vocab-b1-1-experience",
        word: "Experience",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ɪkˈspɪə.ri.əns/",
        meaningFa: "تجربه کاری، سابقه عملی",
        englishDefinition:
          "Knowledge and practical ability gained over time by doing a particular job or activity.",
        wordFamily: [
          "Experience (v)",
          "Experienced (adj)",
          "Inexperienced (adj)",
        ],
        collocations: [
          "gain experience",
          "work experience",
          "hands-on experience",
          "relevant experience",
        ],
        grammarPattern: "experience in + field / experience of + doing something (uncountable for work)",
        synonyms: ["expertise", "background", "track record"],
        nuanceNoteFa:
          "یک نکته کلیدی گرامری: وقتی experience به معنای «سابقه و تجربه کاری» باشد غیرقابل شمارش است (مثلاً gain valuable experience، نه an experience). اما وقتی به یک اتفاق یا خاطره خاص اشاره کند قابل شمارش است (a memorable experience).",
        antonyms: ["inexperience", "ignorance"],
        register: "neutral",
        contextExample:
          "Volunteering at local events is a practical way for students to gain hands-on experience.",
        contextTranslationFa:
          "داوطلب شدن در رویدادهای محلی راهی عملی برای دانشجویان جهت کسب تجربه عملی است.",
        gapSentenceEn:
          "Although she had limited work ______, her portfolio impressed the hiring committee.",
        gapAnswer: "experience",
        situationHintFa: "دانش و مهارت عملی که از انجام یک کار در طول زمان به دست می‌آید",
      },
      {
        id: "vocab-b1-1-employer",
        word: "Employer",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ɪmˈplɔɪ.ər/",
        meaningFa: "کارفرما",
        englishDefinition:
          "A person, company, or organization that pays people to work for them.",
        wordFamily: [
          "Employ (v)",
          "Employee (n)",
          "Employment (n)",
          "Unemployment (n)",
        ],
        collocations: [
          "potential employer",
          "previous employer",
          "major employer",
          "supportive employer",
        ],
        grammarPattern: "work for an employer / impress a potential employer",
        synonyms: ["company", "boss", "recruiter", "organization"],
        nuanceNoteFa:
          "این دو واژه را هرگز جابه‌جا نکنید: پسوند er- در employer به فرد یا شرکت استخدام‌کننده (کارفرما) اشاره دارد و پسوند ee- در employee به فرد استخدام‌شده (کارمند) اشاره می‌کند.",
        antonyms: ["employee", "worker", "job seeker"],
        register: "neutral",
        contextExample:
          "A good employer values honest communication and supports a healthy work-life balance.",
        contextTranslationFa:
          "یک کارفرمای خوب برای ارتباط صادقانه ارزش قائل است و از تعادل سالم کار و زندگی حمایت می‌کند.",
        gapSentenceEn:
          "Before the interview, research your potential ______ so you understand their mission.",
        gapAnswer: "employer",
        situationHintFa: "شخص یا شرکتی که کارکنان را استخدام می‌کند و حقوق می‌دهد",
      },
      {
        id: "vocab-b1-1-ambitious",
        word: "Ambitious",
        partOfSpeech: "adjective",
        partOfSpeechFa: "صفت",
        ipa: "/æmˈbɪʃ.əs/",
        meaningFa: "بلندپرواز، جاه‌طلب (با هدف بزرگ)",
        englishDefinition:
          "Having a strong desire and determination to achieve success, growth, or difficult goals.",
        wordFamily: ["Ambition (n)", "Ambitiously (adv)", "Unambitious (adj)"],
        collocations: [
          "ambitious goal",
          "ambitious plan",
          "highly ambitious",
          "ambitious professional",
        ],
        grammarPattern: "be ambitious for + noun / ambitious enough to + infinitive",
        synonyms: ["driven", "determined", "aspiring"],
        nuanceNoteFa:
          "واژه ambitious در بافت کاری معمولاً بار معنایی مثبت دارد (باانگیزه و هدفمند)، اما اگر با قیدهایی مثل overly یا ruthlessly بیاید بار منفی (جاه‌طلبی افراطی) پیدا می‌کند. هم برای آدم‌ها و هم برای برنامه‌ها (an ambitious project) به کار می‌رود.",
        antonyms: ["unambitious", "complacent", "lazy"],
        register: "neutral",
        contextExample:
          "Setting an ambitious yet realistic goal keeps the whole department focused.",
        contextTranslationFa:
          "تعیین یک هدف بلندپروازانه اما واقع‌بینانه، کل دپارتمان را متمرکز نگه می‌دارد.",
        gapSentenceEn:
          "She is an ______ young architect who hopes to design sustainable public libraries.",
        gapAnswer: "ambitious",
        situationHintFa: "فرد یا برنامه‌ای که اهداف بزرگ و انگیزه قوی برای موفقیت دارد",
      },
    ],
  },
  {
    id: "b1-2-relationships-and-communication",
    level: "B1",
    topicNumber: 2,
    icon: "🤝",
    titleEn: "Relationships and Communication",
    titleFa: "روابط انسانی و ارتباطات",
    shortDescFa:
      "اعتمادسازی، مدیریت اختلاف‌نظرها، درک متقابل و حفظ روابط سالم در خانواده و اجتماع",
    expectedOutcomeFa:
      "توانایی بیان احساسات، اختلاف‌نظرها و روابط اجتماعی.",
    reading: {
      titleEn: "How Honest Communication Builds Stronger Bonds",
      sourceNoteFa: "مقاله روان‌شناسی ارتباطات برای سطح متوسط (B1)",
      paragraphsEn: [
        "Every healthy relationship—whether with a friend, partner, or colleague—depends on patience and mutual respect. People naturally have different backgrounds and each person brings a unique personality into a conversation. When we feel listened to, it is much easier to build trust and remain open during difficult moments.",
        "However, even close friends sometimes face a disagreement. A small misunderstanding over a text message or a forgotten promise can quickly turn into a heated argument if both sides stop listening. Being sensitive to another person's feelings does not mean hiding your own opinion; rather, it means choosing calm words and trying to resolve a conflict without blaming each other.",
        "Genuine understanding grows when people are confident enough to express their needs clearly and humble enough to apologize when they make a mistake. Having supportive people around you who encourage honest dialogue creates a safe space where problems strengthen the bond instead of breaking it.",
      ],
      gistQuestionFa:
        "چگونه می‌توان از تبدیل شدن یک سوءتفاهم کوچک به یک مشاجره تند جلوگیری کرد؟",
    },
    listening: {
      titleEn: "Clearing Up a Misunderstanding Between Friends",
      instructionFa:
        "به گفت‌وگوی امیر و مینا پس از یک سوءتفاهم گوش دهید و لحن محترمانه آن‌ها را در جملات Shadowing تمرین کنید.",
      script: [
        {
          speaker: "Amir",
          textEn:
            "Hey Mina, do you have a minute? I wanted to apologize for my tone during yesterday's group meeting.",
        },
        {
          speaker: "Mina",
          textEn:
            "Thanks for saying that, Amir. Honestly, I felt a bit hurt because our simple disagreement started sounding like a real argument.",
        },
        {
          speaker: "Amir",
          textEn:
            "You are completely right. I was stressed about the schedule, and I was not sensitive to how tired everyone else was.",
        },
        {
          speaker: "Mina",
          textEn:
            "I think it was mostly a misunderstanding. I actually value your ideas and have a lot of respect for how hard you work.",
        },
        {
          speaker: "Amir",
          textEn:
            "I appreciate how supportive and calm you are being right now. I never want work pressure to damage our trust.",
        },
        {
          speaker: "Mina",
          textEn:
            "Not at all. A strong relationship means we can talk openly and reach a better understanding after a tough day.",
        },
      ],
      shadowingSentences: [
        "Every healthy relationship depends on patience and mutual respect.",
        "A small misunderstanding can quickly turn into a heated argument.",
        "I wanted to apologize for my tone during yesterday's meeting.",
        "Being sensitive to other people's feelings helps build lasting trust.",
        "Confident people can express their needs while remaining kind and supportive.",
      ],
    },
    extractionTipsFa:
      "به افعال همراه با اسم‌های ارتباطی توجه کنید: build trust، resolve a conflict، turn into an argument و show respect. این ترکیب‌ها طبیعی‌ترین راه بیان روابط در انگلیسی هستند.",
    analysisFocusFa:
      "تفاوت conflict، disagreement و argument و ترکیب‌هایی مثل build trust و resolve a conflict.",
    sentencePracticeFa:
      "خاطره‌ای کوتاه درباره حل یک سوءتفاهم بنویسید و از کلمات misunderstanding، apologize، trust، supportive و respect استفاده کنید.",
    speaking: {
      instructionFa:
        "به مدت ۲ تا ۴ دقیقه توضیح دهید چه ویژگی‌هایی یک رابطه دوستانه یا خانوادگی را پایدار می‌کند و هنگام اختلاف‌نظر چه رویکردی دارید.",
      minMinutes: 2,
      maxMinutes: 4,
      guidingQuestionsEn: [
        "What qualities make a friend or colleague truly supportive?",
        "How do you usually handle a disagreement without starting an argument?",
        "Why is it sometimes difficult for people to apologize first?",
        "How does trust grow in a long-term relationship?",
      ],
    },
    writing: {
      instructionFa:
        "متنی بین ۹۰ تا ۱۲۵ کلمه درباره نقش ارتباط صادقانه در حل اختلاف‌ها بنویسید و حداقل ۸ واژه هدف این درس را به کار ببرید.",
      targetWordsMin: 90,
      targetWordsMax: 125,
      starterHintEn:
        "In any close relationship, small disagreements are completely normal. However, the way we communicate during a misunderstanding...",
    },
    weeklyRotationAnglesFa: [
      "هفته ۱: ویژگی‌های یک دوست خوب و راه‌های اعتمادسازی",
      "هفته ۲: مدیریت اختلاف‌نظر در محیط کار و تیم‌های گروهی",
      "هفته ۳: ارتباطات آنلاین و چرایی افزایش سوءتفاهم در پیامک‌ها",
      "هفته ۴: تفاوت شخصیت‌های برون‌گرا و درون‌گرا در روابط اجتماعی",
    ],
    words: [
      {
        id: "vocab-b1-2-relationship",
        word: "Relationship",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/rɪˈleɪ.ʃən.ʃɪp/",
        meaningFa: "رابطه، ارتباط عاطفی یا اجتماعی",
        englishDefinition:
          "The way in which two or more people, groups, or things are connected and behave toward each other.",
        wordFamily: ["Relate (v)", "Related (adj)", "Relative (n/adj)"],
        collocations: [
          "close relationship",
          "healthy relationship",
          "working relationship",
          "maintain a relationship",
        ],
        grammarPattern: "have a good relationship with + someone / relationship between A and B",
        synonyms: ["bond", "connection", "tie"],
        nuanceNoteFa:
          "کلمه relationship فقط به رابطه عاشقانه محدود نیست؛ برای روابط کاری (working relationship)، خانوادگی و دوستانه هم استفاده می‌شود. حرف اضافه آن با افراد with است (a strong relationship with my sister).",
        antonyms: ["estrangement", "isolation"],
        register: "neutral",
        contextExample:
          "Spending quality time together helps families maintain a warm relationship.",
        contextTranslationFa:
          "گذراندن وقت باکیفیت در کنار هم به خانواده‌ها کمک می‌کند رابطه‌ای صمیمی حفظ کنند.",
        gapSentenceEn:
          "Good managers work hard to build a respectful working ______ with their staff.",
        gapAnswer: "relationship",
        situationHintFa: "پیوند و نحوه ارتباط میان دو نفر یا دو گروه",
      },
      {
        id: "vocab-b1-2-trust",
        word: "Trust",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/trʌst/",
        meaningFa: "اعتماد، اطمینان",
        englishDefinition:
          "The firm belief that someone is honest, reliable, and will not intentionally harm or deceive you.",
        wordFamily: [
          "Trust (v)",
          "Trustworthy (adj)",
          "Trusting (adj)",
          "Distrust (n/v)",
        ],
        collocations: [
          "build trust",
          "earn someone's trust",
          "break trust",
          "mutual trust",
        ],
        grammarPattern: "trust in + someone / put your trust in + person",
        synonyms: ["confidence", "faith", "reliance"],
        nuanceNoteFa:
          "تفاوت دو صفت خانواده این کلمه بسیار مهم است: trustworthy یعنی فردی که قابل اعتماد است، اما trusting یعنی فردی که زود به دیگران اعتماد می‌کند. هم‌آیی‌های طلایی آن build trust و break/betray trust هستند.",
        antonyms: ["distrust", "suspicion", "doubt"],
        register: "neutral",
        contextExample:
          "It can take years to build trust, but a single lie can damage it overnight.",
        contextTranslationFa:
          "ساختن اعتماد ممکن است سال‌ها طول بکشد، اما یک دروغ می‌تواند یک‌شبه به آن آسیب بزند.",
        gapSentenceEn:
          "Keeping your promises every day is the simplest way to earn a friend's ______.",
        gapAnswer: "trust",
        situationHintFa: "باور قلبی به صداقت و قابل‌اتکا بودن یک شخص",
      },
      {
        id: "vocab-b1-2-supportive",
        word: "Supportive",
        partOfSpeech: "adjective",
        partOfSpeechFa: "صفت",
        ipa: "/səˈpɔː.tɪv/",
        meaningFa: "حامی، پشتیبان، دلگرم‌کننده",
        englishDefinition:
          "Giving practical help, kindness, and emotional encouragement to someone who needs it.",
        wordFamily: ["Support (v/n)", "Supporter (n)", "Unsupportive (adj)"],
        collocations: [
          "supportive family",
          "supportive environment",
          "emotionally supportive",
          "be supportive of",
        ],
        grammarPattern: "be supportive of + someone/decision",
        synonyms: ["encouraging", "caring", "helpful"],
        nuanceNoteFa:
          "برخلاف helpful که بیشتر به کمک عملی اشاره دارد، supportive هم کمک عملی و هم حمایت عاطفی و همراهی روحی را در بر می‌گیرد. حرف اضافه آن of است (My parents were very supportive of my decision).",
        antonyms: ["unsupportive", "critical", "hostile"],
        register: "neutral",
        contextExample:
          "Having a supportive partner made moving to a new city much less stressful.",
        contextTranslationFa:
          "داشتن شریک زندگی حامی باعث شد نقل‌مکان به یک شهر جدید بسیار کم‌استرس‌تر شود.",
        gapSentenceEn:
          "Her colleagues were wonderfully ______ when she returned to work after her illness.",
        gapAnswer: "supportive",
        situationHintFa: "فردی که در شرایط سخت یا تصمیم‌های مهم پشتیبان و دلگرم‌کننده است",
      },
      {
        id: "vocab-b1-2-disagreement",
        word: "Disagreement",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˌdɪs.əˈɡriː.mənt/",
        meaningFa: "اختلاف‌نظر، عدم توافق",
        englishDefinition:
          "A situation in which people have different opinions about something, not necessarily involving anger.",
        wordFamily: ["Disagree (v)", "Agree (v)", "Agreement (n)"],
        collocations: [
          "minor disagreement",
          "have a disagreement",
          "settle a disagreement",
          "strong disagreement",
        ],
        grammarPattern: "disagreement over/about + topic / disagreement with + person",
        synonyms: ["difference of opinion", "dispute", "dissent"],
        nuanceNoteFa:
          "تفاوت سه واژه کلیدی: disagreement فقط اختلاف‌نظر است و می‌تواند کاملاً آرام و مؤدبانه باشد؛ argument معمولاً با لحن تند، احساسات یا بحث داغ همراه است؛ و conflict به تعارض عمیق‌تر و طولانی‌تر میان افراد یا گروه‌ها اشاره دارد.",
        antonyms: ["agreement", "consensus", "harmony"],
        register: "neutral",
        contextExample:
          "The committee had a brief disagreement about the budget, but they reached a compromise quickly.",
        contextTranslationFa:
          "کمیته اختلاف‌نظر کوتاهی درباره بودجه داشت، اما خیلی زود به توافق میانه رسیدند.",
        gapSentenceEn:
          "A polite ______ about ideas can actually lead to a stronger solution.",
        gapAnswer: "disagreement",
        situationHintFa: "داشتن نظرهای متفاوت درباره یک موضوع بدون لزوماً دعوا کردن",
      },
      {
        id: "vocab-b1-2-argument",
        word: "Argument",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˈɑːɡ.jə.mənt/",
        meaningFa: "مشاجره، بحث تند (و نیز استدلال)",
        englishDefinition:
          "An angry or emotional discussion between people who disagree strongly; also a set of reasons supporting an idea.",
        wordFamily: ["Argue (v)", "Argumentative (adj)", "Arguably (adv)"],
        collocations: [
          "heated argument",
          "have an argument",
          "get into an argument",
          "settle an argument",
        ],
        grammarPattern: "have an argument with + person + about/over + topic",
        synonyms: ["quarrel", "row", "dispute"],
        nuanceNoteFa:
          "در سطح B1 به هر دو معنای argument مسلط شوید: در روابط روزمره یعنی مشاجره (have a heated argument)، ولی در نوشتار علمی و رسمی یعنی استدلال منطقی (a convincing argument). برای مشاجره فعل have یا get into می‌آید، نه make.",
        antonyms: ["agreement", "peace", "reconciliation"],
        register: "neutral",
        contextExample:
          "They got into a loud argument over who was responsible for cleaning the shared kitchen.",
        contextTranslationFa:
          "آن‌ها بر سر اینکه چه کسی مسئول تمیز کردن آشپزخانه مشترک است، وارد مشاجره بلندی شدند.",
        gapSentenceEn:
          "Let us take a short break before this discussion turns into a heated ______.",
        gapAnswer: "argument",
        situationHintFa: "بحث تند و احساسی میان دو نفر که با هم توافق ندارند",
      },
      {
        id: "vocab-b1-2-respect",
        word: "Respect",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/rɪˈspekt/",
        meaningFa: "احترام، ارج‌نهادن",
        englishDefinition:
          "Polite behavior and admiration shown toward someone because of their qualities, rights, or feelings.",
        wordFamily: [
          "Respect (v)",
          "Respectful (adj)",
          "Respectable (adj)",
          "Disrespect (n/v)",
        ],
        collocations: [
          "mutual respect",
          "show respect",
          "earn respect",
          "treat with respect",
        ],
        grammarPattern: "have respect for + someone / treat someone with respect",
        synonyms: ["admiration", "esteem", "regard"],
        nuanceNoteFa:
          "تفاوت دو صفت مشابه را اشتباه نگیرید: respectful یعنی مودب و احترام‌گذار (a respectful tone)، اما respectable یعنی آبرومند و مورد قبول جامعه (a respectable job). حرف اضافه اسم respect همیشه for است.",
        antonyms: ["disrespect", "contempt"],
        register: "neutral",
        contextExample:
          "Mutual respect allows coworkers from different cultures to collaborate smoothly.",
        contextTranslationFa:
          "احترام متقابل به همکاران با فرهنگ‌های مختلف اجازه می‌دهد به‌راحتی با هم همکاری کنند.",
        gapSentenceEn:
          "Even when you disagree with someone, you should always treat them with ______.",
        gapAnswer: "respect",
        situationHintFa: "رفتار محترمانه و ارزش قائل شدن برای احساسات و حقوق دیگران",
      },
      {
        id: "vocab-b1-2-understanding",
        word: "Understanding",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˌʌn.dəˈstæn.dɪŋ/",
        meaningFa: "درک متقابل، تفاهم",
        englishDefinition:
          "The ability to comprehend another person's situation or feelings with sympathy and patience.",
        wordFamily: [
          "Understand (v)",
          "Understandable (adj)",
          "Misunderstand (v)",
        ],
        collocations: [
          "mutual understanding",
          "reach an understanding",
          "deep understanding",
          "show understanding",
        ],
        grammarPattern: "an understanding of + something / reach an understanding with + someone",
        synonyms: ["empathy", "comprehension", "insight"],
        nuanceNoteFa:
          "واژه understanding هم می‌تواند اسم باشد (تفاهم و درک) و هم صفت (مثلاً She is a very understanding teacher به معنای معلمی باملاحظه و فهیم). ترکیب reach an understanding به معنای رسیدن به تفاهم دوطرفه بسیار رایج است.",
        antonyms: ["misunderstanding", "ignorance"],
        register: "neutral",
        contextExample:
          "After an honest two-hour talk, the neighbors finally reached an understanding about the noise.",
        contextTranslationFa:
          "پس از یک گفت‌وگوی صادقانه دو ساعته، همسایه‌ها سرانجام درباره سروصدا به تفاهم رسیدند.",
        gapSentenceEn:
          "Listening carefully without interrupting is the foundation of mutual ______.",
        gapAnswer: "understanding",
        situationHintFa: "فهمیدن شرایط و احساسات طرف مقابل با همدلی و صبوری",
      },
      {
        id: "vocab-b1-2-personality",
        word: "Personality",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˌpɜː.sənˈæl.ə.ti/",
        meaningFa: "شخصیت، منش فردی",
        englishDefinition:
          "The combination of qualities, habits, and attitudes that make a person's character distinct.",
        wordFamily: [
          "Person (n)",
          "Personal (adj)",
          "Personalize (v)",
          "Personally (adv)",
        ],
        collocations: [
          "warm personality",
          "strong personality",
          "personality clash",
          "outgoing personality",
        ],
        grammarPattern: "have a + adj + personality / personality traits",
        synonyms: ["character", "temperament", "nature"],
        nuanceNoteFa:
          "تفاوت personality و character در این است که personality بیشتر به ویژگی‌های اجتماعی و بیرونی فرد (مثل خونگرمی، شوخ‌طبعی یا کم‌حرفی) اشاره دارد، در حالی که character بیشتر به جنبه‌های اخلاقی مانند صداقت و شجاعت مربوط است.",
        antonyms: ["impersonality"],
        register: "neutral",
        contextExample:
          "Her warm personality makes new team members feel welcome on their very first day.",
        contextTranslationFa:
          "شخصیت گرم او باعث می‌شود اعضای جدید تیم از همان روز اول احساس صمیمیت کنند.",
        gapSentenceEn:
          "Although the twins look identical, each brother has a completely different ______.",
        gapAnswer: "personality",
        situationHintFa: "مجموعه ویژگی‌های رفتاری و اخلاقی که هر فرد را منحصربه‌فرد می‌کند",
      },
      {
        id: "vocab-b1-2-sensitive",
        word: "Sensitive",
        partOfSpeech: "adjective",
        partOfSpeechFa: "صفت",
        ipa: "/ˈsen.sə.tɪv/",
        meaningFa: "حساس، بااحساس و دقیق نسبت به احساسات دیگران",
        englishDefinition:
          "Able to notice and care about other people's feelings, or easily upset by criticism or strong emotions.",
        wordFamily: [
          "Sensitivity (n)",
          "Insensitive (adj)",
          "Sensitively (adv)",
        ],
        collocations: [
          "sensitive to",
          "sensitive topic",
          "emotionally sensitive",
          "highly sensitive",
        ],
        grammarPattern: "be sensitive to + feelings/criticism / be sensitive about + topic",
        synonyms: ["empathetic", "perceptive", "delicate"],
        nuanceNoteFa:
          "یکی از رایج‌ترین اشتباهات زبان‌آموزان، جابه‌جا کردن sensitive و sensible است! sensitive یعنی «حساس و بااحساس»، ولی sensible یعنی «عاقل و منطقی». همچنین sensitive to یعنی نسبت به احساسات دیگران هوشیار و باملاحظه بودن.",
        antonyms: ["insensitive", "indifferent", "thick-skinned"],
        register: "neutral",
        contextExample:
          "A good leader is sensitive to the cultural differences within an international team.",
        contextTranslationFa:
          "یک رهبر خوب نسبت به تفاوت‌های فرهنگی در یک تیم بین‌المللی حساس و هوشیار است.",
        gapSentenceEn:
          "Please be ______ to how she feels—she just received some difficult family news.",
        gapAnswer: "sensitive",
        situationHintFa: "کسی که نسبت به احساسات دیگران دقیق و باملاحظه است یا زود می‌رنجد",
      },
      {
        id: "vocab-b1-2-confident",
        word: "Confident",
        partOfSpeech: "adjective",
        partOfSpeechFa: "صفت",
        ipa: "/ˈkɒn.fɪ.dənt/",
        meaningFa: "بااعتمادبه‌نفس، مطمئن",
        englishDefinition:
          "Feeling sure about your own abilities, ideas, or the positive outcome of a situation.",
        wordFamily: [
          "Confidence (n)",
          "Confidently (adv)",
          "Self-confident (adj)",
        ],
        collocations: [
          "feel confident",
          "confident speaker",
          "confident about",
          "quietly confident",
        ],
        grammarPattern: "be confident about/of + noun / be confident that + clause",
        synonyms: ["self-assured", "certain", "poised"],
        nuanceNoteFa:
          "کلمه confident را با confidential اشتباه نگیرید: confident یعنی بااعتمادبه‌نفس و مطمئن، در حالی که confidential یعنی محرمانه! همچنین confident بار مثبت دارد، ولی overconfident یا arrogant به معنای غرور بیش از حد است.",
        antonyms: ["insecure", "shy", "uncertain"],
        register: "neutral",
        contextExample:
          "When you feel confident in yourself, it is easier to listen calmly to constructive feedback.",
        contextTranslationFa:
          "وقتی به خودتان اعتمادبه‌نفس دارید، گوش دادن آرام به بازخورد سازنده آسان‌تر است.",
        gapSentenceEn:
          "After practicing her presentation five times, she felt much more ______ on stage.",
        gapAnswer: "confident",
        situationHintFa: "احساس اطمینان به توانایی‌های خود در گفت‌وگو و جمع",
      },
      {
        id: "vocab-b1-2-apologize",
        word: "Apologize",
        partOfSpeech: "verb",
        partOfSpeechFa: "فعل",
        ipa: "/əˈpɒl.ə.dʒaɪz/",
        meaningFa: "عذرخواهی کردن",
        englishDefinition:
          "To tell someone honestly that you are sorry for hurting them or making a mistake.",
        wordFamily: ["Apology (n)", "Apologetic (adj)", "Unapologetic (adj)"],
        collocations: [
          "sincerely apologize",
          "apologize for",
          "apologize to",
          "owe an apology",
        ],
        grammarPattern: "apologize to + someone + for + noun / verb-ing",
        synonyms: ["say sorry", "make amends", "express regret"],
        nuanceNoteFa:
          "الگوی حروف اضافه این فعل بسیار مهم است: همیشه apologize to someone for something می‌گوییم (مثلاً I apologized to him for being late). هرگز بدون حرف اضافه to نگویید apologize him.",
        antonyms: ["blame", "defend", "excuse"],
        register: "neutral",
        contextExample:
          "He called his sister right away to apologize for missing her birthday dinner.",
        contextTranslationFa:
          "او بلافاصله به خواهرش زنگ زد تا بابت نیامدن به شام تولدش عذرخواهی کند.",
        gapSentenceEn:
          "If you interrupt someone by accident, it is polite to ______ for it immediately.",
        gapAnswer: "apologize",
        situationHintFa: "ابراز پشیمانی رسمی یا دوستانه بابت یک اشتباه یا دلخوری",
      },
      {
        id: "vocab-b1-2-misunderstanding",
        word: "Misunderstanding",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˌmɪs.ʌn.dəˈstæn.dɪŋ/",
        meaningFa: "سوءتفاهم، برداشت نادرست",
        englishDefinition:
          "A failure to understand someone's words, intentions, or actions correctly, often causing confusion or upset.",
        wordFamily: ["Misunderstand (v)", "Understand (v)", "Understanding (n)"],
        collocations: [
          "clear up a misunderstanding",
          "avoid a misunderstanding",
          "minor misunderstanding",
          "cultural misunderstanding",
        ],
        grammarPattern: "a misunderstanding about/over + topic / clear up a misunderstanding",
        synonyms: ["miscommunication", "confusion", "mix-up"],
        nuanceNoteFa:
          "بهترین فعل برای برطرف کردن سوءتفاهم clear up یا resolve a misunderstanding است (نه fix یا clean). پیشوند mis- در انگلیسی به معنای «به اشتباه انجام دادن» است، مثل misread و misinterpret.",
        antonyms: ["clarity", "understanding", "agreement"],
        register: "neutral",
        contextExample:
          "A quick phone call cleared up the misunderstanding before anyone got upset.",
        contextTranslationFa:
          "یک تماس تلفنی کوتاه پیش از آنکه کسی ناراحت شود، سوءتفاهم را برطرف کرد.",
        gapSentenceEn:
          "We arrived at different cafés because of a simple ______ about the address.",
        gapAnswer: "misunderstanding",
        situationHintFa: "برداشت اشتباه از حرف یا پیام کسی که باعث سردرگمی یا دلخوری می‌شود",
      },
    ],
  },
  {
    id: "b1-3-travel-culture-experiences",
    level: "B1",
    topicNumber: 3,
    icon: "🗺️",
    titleEn: "Travel, Culture and Experiences",
    titleFa: "سفر، فرهنگ و تجربه‌های شخصی",
    shortDescFa:
      "توصیف مقصدهای گردشگری، آداب و رسوم محلی، میراث تاریخی و تجربه‌های ماندگار سفر",
    expectedOutcomeFa:
      "توانایی توصیف تجربه‌های سفر و تفاوت‌های فرهنگی.",
    reading: {
      titleEn: "Beyond Sightseeing: The Value of Cultural Travel",
      sourceNoteFa: "مقاله مجله سفر و فرهنگ برای سطح متوسط (B1)",
      paragraphsEn: [
        "When choosing a holiday destination, many travelers look first for a famous tourist attraction or luxury accommodation. While visiting a well-known historical site and photographing a dramatic mountain landscape can be exciting, the most memorable trips usually happen when we slow down and connect with the people who live there.",
        "Every region carries a rich cultural heritage shaped by centuries of art, food, and living tradition. Taking time to explore quiet neighborhoods, taste home-cooked dishes, and respect local customs turns an ordinary vacation into a genuine cultural exchange. Even learning a few polite phrases in the local language shows openness and warmth.",
        "Whether you embark on a long overland journey or a short weekend excursion, travel challenges you to see the world from new angles. Each personal experience abroad teaches flexibility, deepens curiosity, and leaves you with stories that last far longer than any souvenir.",
      ],
      gistQuestionFa:
        "چگونه یک سفر معمولی و گردشگری می‌تواند به یک تبادل فرهنگی واقعی و ماندگار تبدیل شود؟",
    },
    listening: {
      titleEn: "Travel Podcast: Returning from Morocco",
      instructionFa:
        "به مصاحبه پادکست درباره سفر به مراکش گوش دهید و واژگان توصیفی سفر را در تمرین Shadowing تکرار کنید.",
      script: [
        {
          speaker: "Host",
          textEn:
            "Welcome back to World Wanderer! Today, Leyla is telling us about her trip to Morocco. What made it such a memorable destination?",
        },
        {
          speaker: "Leyla",
          textEn:
            "Honestly, the variety amazed me. One day we admired the desert landscape, and the next day we walked through a centuries-old historical site in Fez.",
        },
        {
          speaker: "Host",
          textEn:
            "Did you stay in a standard hotel, or did you try traditional accommodation?",
        },
        {
          speaker: "Leyla",
          textEn:
            "We stayed in a family-run guesthouse. The hosts invited us for mint tea, which is a wonderful local tradition, and it became my favorite cultural exchange.",
        },
        {
          speaker: "Host",
          textEn:
            "That sounds far better than rushing from one crowded tourist attraction to another!",
        },
        {
          speaker: "Leyla",
          textEn:
            "Exactly. Learning about local customs and taking time to explore the old markets gave me a deep respect for the country's heritage.",
        },
        {
          speaker: "Host",
          textEn:
            "It really sounds like a life-changing experience. Thanks for sharing your story with us!",
        },
      ],
      shadowingSentences: [
        "Every region carries a rich cultural heritage shaped by centuries of tradition.",
        "Respecting local customs turns an ordinary trip into a genuine cultural exchange.",
        "We chose family-run accommodation instead of a large modern hotel.",
        "Walking through the ancient historical site was a truly memorable experience.",
        "Taking time to explore quiet neighborhoods lets you discover the real destination.",
      ],
    },
    extractionTipsFa:
      "در این متن به صفت + اسم‌های توصیفی سفر توجه کنید: rich cultural heritage، dramatic landscape، memorable experience و local customs. این ترکیب‌ها توصیف‌های شما را بسیار طبیعی می‌کنند.",
    analysisFocusFa:
      "تفاوت tour، journey، excursion و trip و ترکیب‌هایی مثل explore a destination و rich cultural heritage.",
    sentencePracticeFa:
      "درباره یک شهر یا مکان تاریخی که دیده‌اید ۵ جمله بنویسید و کلمات destination، heritage، local customs، accommodation و memorable را در آن به کار ببرید.",
    speaking: {
      instructionFa:
        "به مدت ۲ تا ۴ دقیقه یکی از به‌یادماندنی‌ترین سفرهای خود را توصیف کنید و درباره فرهنگ، غذا، اقامتگاه و دیدنی‌های آن مقصد بگویید.",
      minMinutes: 2,
      maxMinutes: 4,
      guidingQuestionsEn: [
        "What is the most memorable destination you have ever visited?",
        "Do you prefer visiting famous tourist attractions or exploring quiet local areas?",
        "Why is it important for travelers to respect local customs and traditions?",
        "What kind of accommodation do you usually choose when you travel?",
      ],
    },
    writing: {
      instructionFa:
        "متنی بین ۹۰ تا ۱۲۵ کلمه درباره یک مقصد فرهنگی یا تاریخی در کشور خود یا جهان بنویسید و حداقل ۸ واژه هدف این درس را به کار ببرید.",
      targetWordsMin: 90,
      targetWordsMax: 125,
      starterHintEn:
        "One of the most memorable destinations in my country is... Visitors come from everywhere to explore its rich cultural heritage and...",
    },
    weeklyRotationAnglesFa: [
      "هفته ۱: معرفی یک شهر تاریخی و میراث فرهنگی آن به یک گردشگر خارجی",
      "هفته ۲: مقایسه سفر مستقل با تورهای گروهی (tour vs. trip vs. journey)",
      "هفته ۳: روایت یک تجربه تبادل فرهنگی یا آشنایی با آداب و رسوم جدید",
      "هفته ۴: مزایا و چالش‌های گردشگری انبوه برای مکان‌های تاریخی",
    ],
    words: [
      {
        id: "vocab-b1-3-destination",
        word: "Destination",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˌdes.tɪˈneɪ.ʃən/",
        meaningFa: "مقصد سفر",
        englishDefinition:
          "The place to which someone is traveling or to which something is being sent.",
        wordFamily: ["Destined (adj)"],
        collocations: [
          "tourist destination",
          "popular destination",
          "final destination",
          "explore a destination",
        ],
        grammarPattern: "reach / arrive at a destination / a destination for + travelers",
        synonyms: ["stop", "target location", "holiday spot"],
        nuanceNoteFa:
          "کلمه destination دقیقاً به نقطه پایانی یا هدف سفر اشاره دارد، در حالی که location کلی است. برای رسیدن به مقصد از reach a destination یا arrive at our destination استفاده می‌کنیم.",
        antonyms: ["departure point", "origin"],
        register: "neutral",
        contextExample:
          "Kyoto has become a dream destination for travelers who love gardens and architecture.",
        contextTranslationFa:
          "کیوتو برای مسافرانی که عاشق باغ‌ها و معماری هستند، به مقصدی رویایی تبدیل شده است.",
        gapSentenceEn:
          "After a six-hour train ride through the mountains, we finally reached our ______.",
        gapAnswer: "destination",
        situationHintFa: "شهر یا مکانی که هدف و نقطه پایان سفر شماست",
      },
      {
        id: "vocab-b1-3-landscape",
        word: "Landscape",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˈlænd.skeɪp/",
        meaningFa: "چشم‌انداز، منظره طبیعی",
        englishDefinition:
          "A large area of countryside or natural land as seen from a particular point, including hills, rivers, and fields.",
        wordFamily: ["Landscaping (n)", "Landscaped (adj)"],
        collocations: [
          "dramatic landscape",
          "mountain landscape",
          "rural landscape",
          "urban landscape",
        ],
        grammarPattern: "admire the landscape / a landscape of + features",
        synonyms: ["scenery", "terrain", "vista"],
        nuanceNoteFa:
          "تفاوت landscape و scenery: کلمه scenery غیرقابل شمارش است (natural scenery، نه a scenery) و فقط به زیبایی طبیعی اشاره دارد؛ اما landscape قابل شمارش است (a desert landscape) و حتی برای منظره شهری یا نقاشی منظره هم به کار می‌رود.",
        antonyms: ["interior"],
        register: "neutral",
        contextExample:
          "From the train window, we watched the green landscape slowly turn into rocky desert.",
        contextTranslationFa:
          "از پنجره قطار تماشا کردیم که چگونه چشم‌انداز سرسبز به‌آرامی به بیابان سنگی تبدیل شد.",
        gapSentenceEn:
          "Photographers visit the northern valleys in autumn to capture the colorful ______.",
        gapAnswer: "landscape",
        situationHintFa: "نما و چشم‌انداز گسترده طبیعت مانند کوه، دشت یا کویر",
      },
      {
        id: "vocab-b1-3-heritage",
        word: "Heritage",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˈher.ɪ.tɪdʒ/",
        meaningFa: "میراث فرهنگی و تاریخی",
        englishDefinition:
          "The traditions, buildings, languages, and historical treasures passed down from earlier generations.",
        wordFamily: ["Inherit (v)", "Inheritance (n)", "Heir (n)"],
        collocations: [
          "cultural heritage",
          "rich heritage",
          "world heritage site",
          "preserve heritage",
        ],
        grammarPattern: "preserve / protect + cultural heritage (usually uncountable)",
        synonyms: ["legacy", "ancestry", "patrimony"],
        nuanceNoteFa:
          "تفاوت heritage و inheritance را به خاطر بسپارید: inheritance ارث مادی و مالی است که از یک فرد (مثلاً پدر) به فرزند می‌رسد، اما heritage میراث فرهنگی، هنری و تاریخی یک ملت یا جامعه است و معمولاً به شکل مفرد غیرقابل شمارش می‌آید.",
        antonyms: ["modernity"],
        register: "formal",
        contextExample:
          "Local volunteers are working together to protect the town's architectural heritage.",
        contextTranslationFa:
          "داوطلبان محلی با هم کار می‌کنند تا از میراث معماری شهر محافظت کنند.",
        gapSentenceEn:
          "The ancient bazaar is a vital part of the city's rich cultural ______.",
        gapAnswer: "heritage",
        situationHintFa: "آثار تاریخی، هنر و ارزش‌های فرهنگی که از نسل‌های گذشته باقی مانده است",
      },
      {
        id: "vocab-b1-3-tradition",
        word: "Tradition",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/trəˈdɪʃ.ən/",
        meaningFa: "سنت، رسم دیرینه",
        englishDefinition:
          "A belief, celebration, or way of doing things that has existed in a family or society for a long time.",
        wordFamily: [
          "Traditional (adj)",
          "Traditionally (adv)",
          "Traditionalist (n)",
        ],
        collocations: [
          "family tradition",
          "keep a tradition alive",
          "follow a tradition",
          "long-standing tradition",
        ],
        grammarPattern: "by tradition / in the tradition of / break with tradition",
        synonyms: ["custom", "ritual", "practice"],
        nuanceNoteFa:
          "کلمه tradition معمولاً ریشه عمیق‌تر و نسل‌به‌نسل دارد (مثل آیین‌های نوروزی یا سنت‌های خانوادگی)، در حالی که custom می‌تواند به رفتارهای مرسوم اجتماعی روزمره (مثل درآوردن کفش هنگام ورود به خانه) اشاره کند.",
        antonyms: ["innovation", "modern trend"],
        register: "neutral",
        contextExample:
          "Baking special sweets before the New Year is a family tradition we never skip.",
        contextTranslationFa:
          "پختن شیرینی‌های مخصوص پیش از سال نو یک سنت خانوادگی است که هرگز از آن نمی‌گذریم.",
        gapSentenceEn:
          "Young artisans are finding creative ways to keep this ancient weaving ______ alive.",
        gapAnswer: "tradition",
        situationHintFa: "رسم و آیین دیرینه‌ای که نسل به نسل در یک فرهنگ یا خانواده ادامه یافته است",
      },
      {
        id: "vocab-b1-3-local-customs",
        word: "Local Customs",
        partOfSpeech: "phrase",
        partOfSpeechFa: "ترکیب اسمی",
        ipa: "/ˈləʊ.kəl ˈkʌs.təmz/",
        meaningFa: "آداب و رسوم محلی",
        englishDefinition:
          "The accepted social behaviors, greetings, and everyday practices specific to a particular region or community.",
        wordFamily: ["Custom (n)", "Customary (adj)", "Accustomed (adj)"],
        collocations: [
          "respect local customs",
          "learn about local customs",
          "follow local customs",
          "unfamiliar local customs",
        ],
        grammarPattern: "respect / observe / adapt to local customs",
        synonyms: ["local traditions", "social etiquette", "regional practices"],
        nuanceNoteFa:
          "مراقب تفاوت معنایی کلمه customs باشید: در فرودگاه Customs (معمولاً با حرف بزرگ یا بدون صفت local) به معنای «گمرک» است، اما local customs به معنای «آداب و رسوم محلی» است. همچنین آن را با costume (لباس مبدل یا محلی) اشتباه نگیرید!",
        antonyms: ["foreign habits"],
        register: "neutral",
        contextExample:
          "Reading a brief guide about local customs before a trip helps you avoid awkward moments.",
        contextTranslationFa:
          "خواندن یک راهنمای کوتاه درباره آداب و رسوم محلی پیش از سفر به شما کمک می‌کند از موقعیت‌های معذب‌کننده دوری کنید.",
        gapSentenceEn:
          "When visiting a temple or someone's home abroad, it is polite to respect ______.",
        gapAnswer: "local customs",
        situationHintFa: "رفتارها و رسوم مرسوم مردم یک منطقه در سلام‌کردن، مهمانی یا پوشش",
      },
      {
        id: "vocab-b1-3-explore",
        word: "Explore",
        partOfSpeech: "verb",
        partOfSpeechFa: "فعل",
        ipa: "/ɪkˈsplɔːr/",
        meaningFa: "کاوش کردن، گشت‌وگذار و کشف کردن",
        englishDefinition:
          "To travel around a new area carefully in order to learn about it and discover interesting places.",
        wordFamily: ["Exploration (n)", "Explorer (n)", "Exploratory (adj)"],
        collocations: [
          "explore a city",
          "explore a destination",
          "explore on foot",
          "explore new cultures",
        ],
        grammarPattern: "explore + place / idea (transitive verb, no preposition needed)",
        synonyms: ["discover", "tour", "wander through"],
        nuanceNoteFa:
          "فعل explore مستقیماً مفعول می‌گیرد و به حرف اضافه نیاز ندارد (مثلاً explore the old town، نه explore in the old town). همچنین نسبت به visit حس کنجکاوی، گشت‌وگذار آزادانه و کشف چیزهای تازه را منتقل می‌کند.",
        antonyms: ["ignore", "overlook"],
        register: "neutral",
        contextExample:
          "We rented bicycles early in the morning to explore the quiet coastal villages.",
        contextTranslationFa:
          "صبح زود دوچرخه کرایه کردیم تا روستاهای آرام ساحلی را بگردیم و کشف کنیم.",
        gapSentenceEn:
          "Instead of taking a taxi, we decided to ______ the historic district on foot.",
        gapAnswer: "explore",
        situationHintFa: "گشتن در یک مکان جدید با کنجکاوی برای کشف گوشه‌وکنار آن",
      },
      {
        id: "vocab-b1-3-memorable",
        word: "Memorable",
        partOfSpeech: "adjective",
        partOfSpeechFa: "صفت",
        ipa: "/ˈmem.ər.ə.bəl/",
        meaningFa: "به‌یادماندنی، فراموش‌نشدنی",
        englishDefinition:
          "Worth remembering or easy to remember because it is special, vivid, or emotionally meaningful.",
        wordFamily: ["Memory (n)", "Memorize (v)", "Memorably (adv)"],
        collocations: [
          "memorable trip",
          "memorable experience",
          "truly memorable",
          "most memorable moment",
        ],
        grammarPattern: "be memorable for + noun / make something memorable",
        synonyms: ["unforgettable", "remarkable", "notable"],
        nuanceNoteFa:
          "کلمه memorable را با memorial اشتباه نگیرید: memorable یعنی «به‌یادماندنی» (a memorable evening)، در حالی که memorial یعنی «بنای یادبود» (a war memorial).",
        antonyms: ["forgettable", "ordinary", "unremarkable"],
        register: "neutral",
        contextExample:
          "Watching the sunrise over the valley with local hikers was a truly memorable morning.",
        contextTranslationFa:
          "تماشای طلوع آفتاب بر فراز دره همراه با کوهنوردان محلی، صبحی واقعاً به‌یادماندنی بود.",
        gapSentenceEn:
          "The warmth of the host family made our stay in the village completely ______.",
        gapAnswer: "memorable",
        situationHintFa: "اتفاق یا سفری که به دلیل خاص بودن هرگز از یادتان نمی‌رود",
      },
      {
        id: "vocab-b1-3-experience",
        word: "Experience",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ɪkˈspɪə.ri.əns/",
        meaningFa: "تجربه شخصی، خاطره و اتفاق زندگی",
        englishDefinition:
          "An event, encounter, or activity that happens to you and leaves a lasting impression.",
        wordFamily: [
          "Experience (v)",
          "Experiential (adj)",
          "Experienced (adj)",
        ],
        collocations: [
          "unforgettable experience",
          "first-hand experience",
          "share an experience",
          "travel experience",
        ],
        grammarPattern: "an experience of + noun / have an amazing experience",
        synonyms: ["encounter", "episode", "adventure"],
        nuanceNoteFa:
          "توجه به تفاوت با درس اول: وقتی experience به معنای «یک تجربه یا ماجرای خاص در سفر یا زندگی» باشد قابل شمارش است و با a/an و جمع experiences می‌آید (مثلاً a unique cultural experience).",
        antonyms: ["theory", "imagination"],
        register: "neutral",
        contextExample:
          "Sleeping under the stars in the desert was an experience I will cherish forever.",
        contextTranslationFa:
          "خوابیدن زیر ستاره‌ها در کویر تجربه‌ای بود که برای همیشه گرامی می‌دارم.",
        gapSentenceEn:
          "Cooking dinner with an Italian grandmother was the highlight of my travel ______.",
        gapAnswer: "experience",
        situationHintFa: "اتفاق یا خاطره‌ای که شخصاً در سفر یا زندگی از سر می‌گذرانید",
      },
      {
        id: "vocab-b1-3-accommodation",
        word: "Accommodation",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/əˌkɒm.əˈdeɪ.ʃən/",
        meaningFa: "اقامتگاه، محل اسکان",
        englishDefinition:
          "A place where travelers or students live or stay temporarily, such as a hotel, hostel, or guesthouse.",
        wordFamily: ["Accommodate (v)", "Accommodating (adj)"],
        collocations: [
          "book accommodation",
          "budget accommodation",
          "luxury accommodation",
          "find accommodation",
        ],
        grammarPattern: "book / arrange / look for accommodation (uncountable in British English)",
        synonyms: ["lodging", "housing", "stay"],
        nuanceNoteFa:
          "نکته بسیار مهم املایی و گرامری: این کلمه دو c و دو m دارد! در انگلیسی بریتانیایی و آزمون‌های آیلتس، accommodation غیرقابل شمارش است (پس نمی‌گوییم an accommodation یا accommodations؛ می‌گوییم comfortable accommodation).",
        antonyms: ["homelessness"],
        register: "formal",
        contextExample:
          "It is wise to book your accommodation several weeks in advance during the summer festival.",
        contextTranslationFa:
          "عاقلانه است در طول جشنواره تابستانی، اقامتگاه خود را چند هفته زودتر رزرو کنید.",
        gapSentenceEn:
          "The travel package covers flights, airport transfers, and four nights of ______.",
        gapAnswer: "accommodation",
        situationHintFa: "محل اقامت مسافر مانند هتل، مهمان‌سرا یا بوم‌گردی",
      },
      {
        id: "vocab-b1-3-cultural-exchange",
        word: "Cultural Exchange",
        partOfSpeech: "phrase",
        partOfSpeechFa: "ترکیب اسمی",
        ipa: "/ˈkʌl.tʃər.əl ɪksˈtʃeɪndʒ/",
        meaningFa: "تبادل فرهنگی",
        englishDefinition:
          "The mutual sharing of ideas, traditions, arts, and lifestyles between people from different cultures.",
        wordFamily: ["Culture (n)", "Cultural (adj)", "Exchange (v/n)"],
        collocations: [
          "cultural exchange program",
          "promote cultural exchange",
          "genuine cultural exchange",
          "international cultural exchange",
        ],
        grammarPattern: "participate in / promote a cultural exchange",
        synonyms: ["intercultural dialogue", "cross-cultural sharing"],
        nuanceNoteFa:
          "برخلاف tourism که گاهی یک‌طرفه است، cultural exchange بر «تبادل دوطرفه» تأکید دارد؛ یعنی هم از فرهنگ میزبان یاد می‌گیرید و هم بخشی از فرهنگ خود را به اشتراک می‌گذارید.",
        antonyms: ["cultural isolation"],
        register: "formal",
        contextExample:
          "Hosting international students creates meaningful cultural exchange right inside your own home.",
        contextTranslationFa:
          "میزبانی از دانشجویان بین‌المللی، تبادل فرهنگی معناداری را درست درون خانه شما ایجاد می‌کند.",
        gapSentenceEn:
          "The university launched a ______ program allowing students to spend a semester abroad.",
        gapAnswer: "cultural exchange",
        situationHintFa: "به اشتراک گذاشتن متقابل آداب، زبان و هنر میان دو فرهنگ متفاوت",
      },
      {
        id: "vocab-b1-3-tourist-attraction",
        word: "Tourist Attraction",
        partOfSpeech: "phrase",
        partOfSpeechFa: "ترکیب اسمی",
        ipa: "/ˈtʊə.rɪst əˈtræk.ʃən/",
        meaningFa: "جاذبه گردشگری",
        englishDefinition:
          "A famous place, monument, museum, or natural sight that many visitors travel to see.",
        wordFamily: [
          "Tour (n/v)",
          "Tourism (n)",
          "Attract (v)",
          "Attractive (adj)",
        ],
        collocations: [
          "major tourist attraction",
          "popular tourist attraction",
          "crowded tourist attraction",
          "top tourist attraction",
        ],
        grammarPattern: "a major tourist attraction for + visitors",
        synonyms: ["landmark", "sight", "point of interest"],
        nuanceNoteFa:
          "تفاوت travel، trip، tour، journey و excursion را مرور کنید: trip به کل سفر رفت‌وبرگشت اشاره دارد، journey به مسیر و فرایند حرکت (به‌ویژه طولانی)، tour به گشت هدفمند با راهنما یا توقف در چند نقطه، و excursion به یک گردش کوتاه نیم‌روزه یا یک‌روزه تفریحی.",
        antonyms: ["hidden gem", "off-the-beaten-path spot"],
        register: "neutral",
        contextExample:
          "The historic stone bridge is the city's most photographed tourist attraction.",
        contextTranslationFa:
          "پل سنگی تاریخی، پرعکس‌ترین جاذبه گردشگری این شهر است.",
        gapSentenceEn:
          "We arrived at the museum at 8 a.m. to avoid the crowds at this famous ______.",
        gapAnswer: "tourist attraction",
        situationHintFa: "مکان مشهوری که گردشگران زیادی برای دیدن آن به یک شهر سفر می‌کنند",
      },
      {
        id: "vocab-b1-3-historical-site",
        word: "Historical Site",
        partOfSpeech: "phrase",
        partOfSpeechFa: "ترکیب اسمی",
        ipa: "/hɪˈstɒr.ɪ.kəl saɪt/",
        meaningFa: "مکان یا محوطه تاریخی",
        englishDefinition:
          "An official place where an important event happened in the past or where ancient structures remain preserved.",
        wordFamily: ["History (n)", "Historic (adj)", "Historian (n)"],
        collocations: [
          "ancient historical site",
          "protected historical site",
          "visit a historical site",
          "preserve a historical site",
        ],
        grammarPattern: "visit / preserve / restore a historical site",
        synonyms: ["heritage site", "monument", "archaeological site"],
        nuanceNoteFa:
          "تفاوت ظریف historic و historical: صفت historical یعنی «مربوط به تاریخ و گذشته» (historical site / historical novel)، اما historic یعنی «تاریخی و سرنوشت‌ساز» (a historic decision). همچنین کلمه site (مکان) را با sight (منظره) در املا اشتباه نکنید.",
        antonyms: ["modern landmark"],
        register: "neutral",
        contextExample:
          "Guides ask visitors not to touch the carved walls inside the ancient historical site.",
        contextTranslationFa:
          "راهنمایان از بازدیدکنندگان می‌خواهند به دیوارهای حکاکی‌شده درون محوطه تاریخی دست نزنند.",
        gapSentenceEn:
          "Persepolis is an extraordinary ______ that attracts archaeologists from around the globe.",
        gapAnswer: "historical site",
        situationHintFa: "محوطه یا بنای باستانی که یادگار دوره‌های تاریخی گذشته است",
      },
    ],
  },
  {
    id: "b1-4-health-and-lifestyle",
    level: "B1",
    topicNumber: 4,
    icon: "🥗",
    titleEn: "Health and Lifestyle",
    titleFa: "سلامتی و سبک زندگی",
    shortDescFa:
      "تغذیه متعادل، فعالیت بدنی، سلامت روان، کاهش استرس و تغییر عادت‌های کم‌تحرک",
    expectedOutcomeFa:
      "توانایی بحث درباره عادات و سبک زندگی.",
    reading: {
      titleEn: "Small Habits That Protect Both Body and Mind",
      sourceNoteFa: "مقاله سلامت و سبک زندگی برای سطح متوسط (B1)",
      paragraphsEn: [
        "Many modern office workers spend eight or more hours sitting at a desk, which gradually creates a sedentary lifestyle. Over time, a lack of regular physical activity can lower energy levels and increase the risk of chronic illness. Fortunately, you do not need an extreme workout plan to improve your overall well-being; even a thirty-minute brisk walk each day makes a measurable difference.",
        "Good nutrition is another key pillar of a healthy life. Following a balanced diet rich in vegetables, whole grains, and clean protein helps prevent fatigue and supports long-term immunity. Just as importantly, caring for your mental health requires setting realistic boundaries at work and protecting enough time for restful sleep.",
        "When daily pressure rises, chronic stress can quickly damage both focus and mood. Building a simple evening routine—such as stretching, reading, or turning off screens an hour before bed—can significantly reduce stress. Lasting change rarely comes from sudden willpower; instead, it grows from one small, realistic habit repeated every day.",
      ],
      gistQuestionFa:
        "چرا نویسنده معتقد است تغییرات پایدار در سلامتی از عادت‌های کوچک و روزمره می‌آیند نه برنامه‌های سخت و ناگهانی؟",
    },
    listening: {
      titleEn: "Wellness Radio: Breaking a Sedentary Routine",
      instructionFa:
        "به گفت‌وگوی مجری رادیو با یک مشاور سلامت گوش دهید و عبارت‌های مربوط به عادت‌های سالم را در Shadowing تمرین کنید.",
      script: [
        {
          speaker: "Interviewer",
          textEn:
            "Dr. Karimi, many listeners say they feel exhausted even though they sit in an office all day. Why does that happen?",
        },
        {
          speaker: "Dr. Karimi",
          textEn:
            "Actually, a sedentary workday is one of the main reasons. Without regular physical activity, circulation slows down and stress builds up faster.",
        },
        {
          speaker: "Interviewer",
          textEn:
            "What is the easiest habit someone can start this week to improve their energy?",
        },
        {
          speaker: "Dr. Karimi",
          textEn:
            "Begin with a simple morning routine: drink water, stretch for ten minutes, and eat a breakfast with proper nutrition instead of sugary snacks.",
        },
        {
          speaker: "Interviewer",
          textEn:
            "And how does a balanced diet affect mental health as well as physical fitness?",
        },
        {
          speaker: "Dr. Karimi",
          textEn:
            "Good food stabilizes blood sugar and mood. Combined with light exercise, it helps reduce anxiety and prevent burnout.",
        },
        {
          speaker: "Interviewer",
          textEn:
            "So protecting our well-being is really about small daily choices, not perfection.",
        },
      ],
      shadowingSentences: [
        "Many office workers gradually develop a sedentary lifestyle.",
        "Following a balanced diet helps prevent fatigue and supports immunity.",
        "Building a simple evening routine can significantly reduce daily stress.",
        "Regular physical activity improves both physical fitness and mental health.",
        "Lasting well-being grows from one realistic habit repeated every day.",
      ],
    },
    extractionTipsFa:
      "در این درس به افعال قوی سلامتی توجه کنید: reduce stress، prevent illness، improve well-being، follow a balanced diet و maintain a healthy lifestyle.",
    analysisFocusFa:
      "خانواده واژگانی health / healthy / unhealthy / healthily و ترکیب‌هایی مانند reduce stress و maintain a healthy lifestyle.",
    sentencePracticeFa:
      "برنامه روزانه سالم ایده‌آل خود را در ۵ جمله توصیف کنید و کلمات balanced diet، physical activity، mental health، routine و reduce را در آن به کار ببرید.",
    speaking: {
      instructionFa:
        "به مدت ۲ تا ۴ دقیقه درباره سبک زندگی فعلی خود، عادت‌هایی که می‌خواهید بهبود دهید و روش‌هایتان برای کاهش استرس صحبت کنید.",
      minMinutes: 2,
      maxMinutes: 4,
      guidingQuestionsEn: [
        "How active is your daily routine, and how do you avoid a sedentary lifestyle?",
        "What does a balanced diet look like for you on a typical weekday?",
        "What activities help you protect your mental health and reduce stress?",
        "Which healthy habit have you successfully built—or want to build soon?",
      ],
    },
    writing: {
      instructionFa:
        "متنی بین ۹۰ تا ۱۲۵ کلمه درباره راه‌های حفظ سبک زندگی سالم برای افراد پرمشغله بنویسید و حداقل ۸ واژه از این درس را به کار ببرید.",
      targetWordsMin: 90,
      targetWordsMax: 125,
      starterHintEn:
        "Maintaining a healthy lifestyle can feel challenging with a busy schedule, especially if you have a sedentary job. However, a few small habits...",
    },
    weeklyRotationAnglesFa: [
      "هفته ۱: بررسی عادت‌های روزمره و برنامه تغییر یک عادت ناسالم",
      "هفته ۲: رابطه میان خواب، تغذیه و سلامت روان در زندگی شهری",
      "هفته ۳: راهکارهای عملی برای تحرک بیشتر در مشاغل پشت‌میزی",
      "هفته ۴: مقایسه سبک زندگی نسل امروز با نسل گذشته",
    ],
    words: [
      {
        id: "vocab-b1-4-balanced-diet",
        word: "Balanced Diet",
        partOfSpeech: "phrase",
        partOfSpeechFa: "ترکیب اسمی",
        ipa: "/ˈbæl.ənst ˈdaɪ.ət/",
        meaningFa: "رژیم غذایی متعادل",
        englishDefinition:
          "A way of eating that provides the right variety and proportions of nutrients to keep the body healthy.",
        wordFamily: ["Balance (n/v)", "Diet (n)", "Dietary (adj)", "Dietitian (n)"],
        collocations: [
          "eat a balanced diet",
          "follow a balanced diet",
          "maintain a balanced diet",
          "well-balanced diet",
        ],
        grammarPattern: "eat / follow / maintain a balanced diet",
        synonyms: ["nutritious diet", "healthy eating plan"],
        nuanceNoteFa:
          "واژه diet در انگلیسی فقط به معنای «رژیم لاغری» نیست؛ معنای اصلی آن الگوی تغذیه روزمره است. وقتی می‌گوییم be on a diet یعنی رژیم لاغری گرفتن، اما follow a balanced diet یعنی تغذیه سالم و متعادل داشتن.",
        antonyms: ["poor diet", "unbalanced diet"],
        register: "neutral",
        contextExample:
          "Doctors recommend eating a balanced diet with plenty of fresh fruit, vegetables, and water.",
        contextTranslationFa:
          "پزشکان توصیه می‌کنند رژیم غذایی متعادلی سرشار از میوه تازه، سبزیجات و آب داشته باشید.",
        gapSentenceEn:
          "Skipping meals and living on fast food makes it impossible to maintain a ______.",
        gapAnswer: "balanced diet",
        situationHintFa: "تغذیه متنوعی که همه گروه‌های غذایی لازم را به اندازه کافی دارد",
      },
      {
        id: "vocab-b1-4-physical-activity",
        word: "Physical Activity",
        partOfSpeech: "phrase",
        partOfSpeechFa: "ترکیب اسمی",
        ipa: "/ˈfɪz.ɪ.kəl ækˈtɪv.ə.ti/",
        meaningFa: "فعالیت بدنی، تحرک جسمانی",
        englishDefinition:
          "Any movement of the body that uses energy, including walking, cycling, gardening, or sports.",
        wordFamily: ["Physical (adj)", "Physically (adv)", "Active (adj)"],
        collocations: [
          "regular physical activity",
          "moderate physical activity",
          "lack of physical activity",
          "engage in physical activity",
        ],
        grammarPattern: "engage in / increase / lack physical activity",
        synonyms: ["exercise", "movement", "bodily exertion"],
        nuanceNoteFa:
          "تفاوت physical activity با exercise در این است که exercise معمولاً به تمرین ورزشی برنامه‌ریزی‌شده (مثل باشگاه یا دویدن) اشاره دارد، اما physical activity گسترده‌تر است و پیاده‌روی روزانه، بالا رفتن از پله و کارهای پرتحرک را هم شامل می‌شود.",
        antonyms: ["inactivity", "sedentary behavior"],
        register: "neutral",
        contextExample:
          "Health guidelines advise adults to get at least 150 minutes of moderate physical activity every week.",
        contextTranslationFa:
          "دستورالعمل‌های سلامت به بزرگسالان توصیه می‌کنند هر هفته دست‌کم ۱۵۰ دقیقه فعالیت بدنی متوسط داشته باشند.",
        gapSentenceEn:
          "Taking the stairs instead of the elevator is an easy way to add ______ to your day.",
        gapAnswer: "physical activity",
        situationHintFa: "هر نوع حرکت بدنی و تحرکی که انرژی می‌سوزاند و بدن را فعال نگه می‌دارد",
      },
      {
        id: "vocab-b1-4-mental-health",
        word: "Mental Health",
        partOfSpeech: "phrase",
        partOfSpeechFa: "ترکیب اسمی",
        ipa: "/ˈmen.təl helθ/",
        meaningFa: "سلامت روان",
        englishDefinition:
          "A person's emotional, psychological, and social well-being, affecting how they think, feel, and cope with life.",
        wordFamily: [
          "Mental (adj)",
          "Mentally (adv)",
          "Health (n)",
          "Healthy (adj)",
        ],
        collocations: [
          "protect mental health",
          "mental health support",
          "mental health awareness",
          "poor mental health",
        ],
        grammarPattern: "care for / support / impact someone's mental health",
        synonyms: ["psychological well-being", "emotional health"],
        nuanceNoteFa:
          "در خانواده واژگانی health دقت کنید: health (اسم)، healthy (صفت)، unhealthy (صفت منفی) و healthily (قید، مثلاً eat healthily). همچنین mental health غیرقابل شمارش است و بدون a می‌آید.",
        antonyms: ["mental distress"],
        register: "neutral",
        contextExample:
          "Taking regular breaks from social media can have a positive impact on your mental health.",
        contextTranslationFa:
          "فاصله گرفتن منظم از شبکه‌های اجتماعی می‌تواند تأثیر مثبتی بر سلامت روان شما بگذارد.",
        gapSentenceEn:
          "Schools are now offering counseling services to support students' ______.",
        gapAnswer: "mental health",
        situationHintFa: "وضعیت آرامش فکری، عاطفی و روانی فرد",
      },
      {
        id: "vocab-b1-4-routine",
        word: "Routine",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ruːˈtiːn/",
        meaningFa: "روتین، برنامه منظم روزمره",
        englishDefinition:
          "The usual order and regular way in which you do everyday activities.",
        wordFamily: ["Routinely (adv)", "Routine (adj)"],
        collocations: [
          "daily routine",
          "morning routine",
          "stick to a routine",
          "break a routine",
        ],
        grammarPattern: "establish / follow / stick to a routine",
        synonyms: ["schedule", "pattern", "regimen"],
        nuanceNoteFa:
          "واژه routine می‌تواند هم بار مثبت داشته باشد (نظم و آرامش: a healthy sleep routine) و هم اگر با صفت boring بیاید به معنای یکنواختی خسته‌کننده باشد. ترکیب stick to a routine یعنی به برنامه پایبند ماندن.",
        antonyms: ["chaos", "spontaneity"],
        register: "neutral",
        contextExample:
          "Going to bed at the same time each night helps establish a healthy sleep routine.",
        contextTranslationFa:
          "خوابیدن در ساعت مشخص هر شب به شکل‌گیری یک روتین خواب سالم کمک می‌کند.",
        gapSentenceEn:
          "When you travel across time zones, it is hard to stick to your normal daily ______.",
        gapAnswer: "routine",
        situationHintFa: "ترتیب منظم و تکرارشونده کارهای روزانه",
      },
      {
        id: "vocab-b1-4-stress",
        word: "Stress",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/stres/",
        meaningFa: "استرس، فشار عصبی",
        englishDefinition:
          "Mental or emotional tension caused by demanding, difficult, or overwhelming situations.",
        wordFamily: ["Stress (v)", "Stressful (adj)", "Stressed (adj)"],
        collocations: [
          "reduce stress",
          "manage stress",
          "under stress",
          "work-related stress",
        ],
        grammarPattern: "suffer from stress / be under a lot of stress / cope with stress",
        synonyms: ["tension", "pressure", "strain"],
        nuanceNoteFa:
          "مراقب تفاوت دو صفت باشید: موقعیت یا کار stressful است (a stressful job)، اما آدم‌ها احساس stressed یا stressed out می‌کنند (I feel stressed). برای کاهش آن هم همیشه reduce یا relieve stress می‌گوییم.",
        antonyms: ["relaxation", "calm", "relief"],
        register: "neutral",
        contextExample:
          "Deep breathing exercises are a quick and free way to manage stress during a busy day.",
        contextTranslationFa:
          "تمرین‌های تنفس عمیق راهی سریع و رایگان برای مدیریت استرس در یک روز شلوغ هستند.",
        gapSentenceEn:
          "Listening to calm music after work helps me release ______ and sleep better.",
        gapAnswer: "stress",
        situationHintFa: "فشار روحی و عصبی ناشی از کار زیاد یا نگرانی",
      },
      {
        id: "vocab-b1-4-nutrition",
        word: "Nutrition",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/njuːˈtrɪʃ.ən/",
        meaningFa: "تغذیه (علم و کیفیت مواد مغذی)",
        englishDefinition:
          "The process of getting the right food and nutrients necessary for health, energy, and growth.",
        wordFamily: [
          "Nutrient (n)",
          "Nutritious (adj)",
          "Nutritionist (n)",
          "Malnutrition (n)",
        ],
        collocations: [
          "good nutrition",
          "poor nutrition",
          "nutrition labels",
          "sports nutrition",
        ],
        grammarPattern: "proper / good nutrition (uncountable noun)",
        synonyms: ["nourishment", "dietary intake"],
        nuanceNoteFa:
          "تفاوت واژگان این خانواده: nutrition اسم غیرقابل شمارش (کیفیت تغذیه)، nutrient یعنی ماده مغذی مثل ویتامین و پروتئین (قابل شمارش)، و nutritious یعنی مقوی و مغذی (a nutritious meal).",
        antonyms: ["malnutrition"],
        register: "formal",
        contextExample:
          "Athletes pay close attention to nutrition because food directly fuels recovery and performance.",
        contextTranslationFa:
          "ورزشکاران به تغذیه توجه دقیقی دارند زیرا غذا مستقیماً سوخت ریکاوری و عملکرد را تأمین می‌کند.",
        gapSentenceEn:
          "Reading food labels carefully can teach you a lot about everyday ______.",
        gapAnswer: "nutrition",
        situationHintFa: "کیفیت تغذیه و دریافت مواد مغذی لازم برای بدن",
      },
      {
        id: "vocab-b1-4-habit",
        word: "Habit",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˈhæb.ɪt/",
        meaningFa: "عادت",
        englishDefinition:
          "Something that you do regularly and often automatically without having to think much about it.",
        wordFamily: ["Habitual (adj)", "Habitually (adv)"],
        collocations: [
          "healthy habit",
          "bad habit",
          "break a habit",
          "form a habit",
        ],
        grammarPattern: "get into the habit of + verb-ing / break the habit of + verb-ing",
        synonyms: ["practice", "pattern", "tendency"],
        nuanceNoteFa:
          "تفاوت habit و custom: کلمه habit به عادت فردی اشاره دارد (مثل دیر خوابیدن یا صبح‌ها آب نوشیدن)، در حالی که custom به رسم جمعی و فرهنگی یک جامعه اشاره می‌کند. افعال طبیعی آن form / build / develop و break a habit هستند.",
        antonyms: ["one-off action"],
        register: "neutral",
        contextExample:
          "She got into the habit of preparing healthy lunches on Sunday evenings.",
        contextTranslationFa:
          "او این عادت را در خود ایجاد کرد که عصرهای یکشنبه ناهارهای سالم آماده کند.",
        gapSentenceEn:
          "Checking your phone right before sleep is a hard ______ to break.",
        gapAnswer: "habit",
        situationHintFa: "کاری که به‌طور منظم و خودکار در زندگی روزمره تکرار می‌کنید",
      },
      {
        id: "vocab-b1-4-prevent",
        word: "Prevent",
        partOfSpeech: "verb",
        partOfSpeechFa: "فعل",
        ipa: "/prɪˈvent/",
        meaningFa: "پیشگیری کردن، جلوگیری کردن",
        englishDefinition:
          "To stop something unwanted, such as an illness or problem, from happening.",
        wordFamily: ["Prevention (n)", "Preventive (adj)", "Preventable (adj)"],
        collocations: [
          "prevent illness",
          "prevent injury",
          "prevent burnout",
          "prevent someone from",
        ],
        grammarPattern: "prevent + noun / prevent someone from + verb-ing",
        synonyms: ["stop", "avoid", "avert"],
        nuanceNoteFa:
          "تفاوت مهم با avoid: فعل avoid یعنی «دوری کردن» از چیزی که وجود دارد (avoid junk food)، ولی prevent یعنی «مانع رخ دادن» چیزی شدن (prevent heart disease). ساختار گرامری آن prevent someone from doing something است.",
        antonyms: ["cause", "allow", "encourage"],
        register: "neutral",
        contextExample:
          "Warming up for ten minutes before running helps prevent muscle injuries.",
        contextTranslationFa:
          "گرم کردن بدن به مدت ده دقیقه پیش از دویدن به پیشگیری از آسیب‌های عضلانی کمک می‌کند.",
        gapSentenceEn:
          "Washing your hands frequently is one of the simplest ways to ______ infections.",
        gapAnswer: "prevent",
        situationHintFa: "مانع شدن از بروز یک بیماری، آسیب یا مشکل پیش از وقوع آن",
      },
      {
        id: "vocab-b1-4-reduce",
        word: "Reduce",
        partOfSpeech: "verb",
        partOfSpeechFa: "فعل",
        ipa: "/rɪˈdjuːs/",
        meaningFa: "کاهش دادن، کم کردن",
        englishDefinition:
          "To make something smaller in amount, level, intensity, or frequency.",
        wordFamily: ["Reduction (n)", "Reduced (adj)"],
        collocations: [
          "reduce stress",
          "reduce sugar intake",
          "reduce the risk of",
          "significantly reduce",
        ],
        grammarPattern: "reduce + noun (by + amount / from A to B)",
        synonyms: ["decrease", "lower", "cut down on"],
        nuanceNoteFa:
          "تفاوت reduce و decrease: فعل reduce معمولاً متعدی است و زمانی می‌آید که فرد یا عاملی چیزی را کم می‌کند (reduce stress / reduce salt)، اما decrease هم به صورت لازم (خودبه‌خود کم شدن) و هم متعدی به کار می‌رود. در سبک زندگی، reduce the risk of بسیار پرکاربرد است.",
        antonyms: ["increase", "raise", "boost"],
        register: "neutral",
        contextExample:
          "Cutting back on sugary drinks can significantly reduce the risk of type 2 diabetes.",
        contextTranslationFa:
          "کم کردن نوشیدنی‌های شیرین می‌تواند خطر دیابت نوع ۲ را به‌طور چشمگیری کاهش دهد.",
        gapSentenceEn:
          "Spending twenty minutes outdoors in nature is proven to ______ stress hormones.",
        gapAnswer: "reduce",
        situationHintFa: "کمتر کردن میزان یا شدت یک عامل مثل استرس، قند یا خطر بیماری",
      },
      {
        id: "vocab-b1-4-improve",
        word: "Improve",
        partOfSpeech: "verb",
        partOfSpeechFa: "فعل",
        ipa: "/ɪmˈpruːv/",
        meaningFa: "بهبود بخشیدن، بهتر شدن",
        englishDefinition:
          "To become better or to make something better in quality, performance, or condition.",
        wordFamily: ["Improvement (n)", "Improved (adj)"],
        collocations: [
          "improve sleep quality",
          "improve fitness",
          "improve mood",
          "room for improvement",
        ],
        grammarPattern: "improve + noun / improve on + previous result",
        synonyms: ["enhance", "boost", "upgrade"],
        nuanceNoteFa:
          "فعل improve هم می‌تواند متعدی باشد (Walking improves your mood) و هم لازم (His health improved quickly). اصطلاح there is always room for improvement یعنی «همیشه جای پیشرفت وجود دارد».",
        antonyms: ["worsen", "deteriorate", "decline"],
        register: "neutral",
        contextExample:
          "Drinking enough water during the day can noticeably improve concentration and mood.",
        contextTranslationFa:
          "نوشیدن آب کافی در طول روز می‌تواند تمرکز و خلق‌وخو را به‌طور محسوسی بهبود بخشد.",
        gapSentenceEn:
          "Regular swimming helped ______ both his posture and his lung capacity.",
        gapAnswer: "improve",
        situationHintFa: "بهتر کردن کیفیت خواب، سلامت، تمرکز یا وضعیت بدنی",
      },
      {
        id: "vocab-b1-4-well-being",
        word: "Well-being",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˌwelˈbiː.ɪŋ/",
        meaningFa: "بهزیستی، حال خوب جسمی و روانی",
        englishDefinition:
          "The general state of being comfortable, healthy, happy, and satisfied with life.",
        wordFamily: ["Well (adj/adv)"],
        collocations: [
          "overall well-being",
          "emotional well-being",
          "physical well-being",
          "sense of well-being",
        ],
        grammarPattern: "promote / protect / improve someone's well-being (uncountable)",
        synonyms: ["wellness", "health", "flourishing"],
        nuanceNoteFa:
          "تفاوت well-being با health: کلمه health بیشتر روی نبود بیماری و سلامت جسمی/روانی تمرکز دارد، اما well-being مفهوم گسترده‌تری است و احساس رضایت، آرامش، خوشحالی و کیفیت زندگی را هم در بر می‌گیرد.",
        antonyms: ["distress", "misery", "ill-being"],
        register: "formal",
        contextExample:
          "Strong friendships and meaningful work contribute deeply to long-term well-being.",
        contextTranslationFa:
          "دوستی‌های عمیق و کار معنادار سهم بزرگی در بهزیستی بلندمدت دارند.",
        gapSentenceEn:
          "Companies are beginning to realize that employee ______ is essential for productivity.",
        gapAnswer: "well-being",
        situationHintFa: "احساس کلی سلامت، آرامش و رضایت در جسم و روان",
      },
      {
        id: "vocab-b1-4-sedentary",
        word: "Sedentary",
        partOfSpeech: "adjective",
        partOfSpeechFa: "صفت",
        ipa: "/ˈsed.ən.tər.i/",
        meaningFa: "کم‌تحرک، پشت‌میزی و نشسته",
        englishDefinition:
          "Involving a lot of sitting and very little physical movement or exercise.",
        wordFamily: ["Sedentariness (n)"],
        collocations: [
          "sedentary lifestyle",
          "sedentary job",
          "sedentary behavior",
          "lead a sedentary life",
        ],
        grammarPattern: "lead a sedentary lifestyle / have a sedentary job",
        synonyms: ["inactive", "desk-bound", "stationary"],
        nuanceNoteFa:
          "واژه sedentary دقیق‌تر و علمی‌تر از lazy است! یک برنامه‌نویس یا نویسنده ممکن است بسیار سخت‌کوش باشد اما همچنان a sedentary job یا a sedentary lifestyle داشته باشد؛ بنابراین بار قضاوت اخلاقی ندارد.",
        antonyms: ["active", "energetic", "mobile"],
        register: "formal",
        contextExample:
          "Medical researchers warn that a sedentary lifestyle increases the risk of back pain.",
        contextTranslationFa:
          "پژوهشگران پزشکی هشدار می‌دهند که سبک زندگی کم‌تحرک خطر کمردرد را افزایش می‌دهد.",
        gapSentenceEn:
          "Because she works in a ______ office role, she cycles to work every morning.",
        gapAnswer: "sedentary",
        situationHintFa: "سبک زندگی یا شغلی که بیشتر ساعات آن با نشستن و بی‌تحرکی می‌گذرد",
      },
    ],
  },
  {
    id: "b1-5-media-and-technology",
    level: "B1",
    topicNumber: 5,
    icon: "📱",
    titleEn: "Media and Technology",
    titleFa: "رسانه و فناوری",
    shortDescFa:
      "شبکه‌های اجتماعی، حریم خصوصی، تشخیص اطلاعات معتبر از اخبار نادرست و ارتباطات دیجیتال",
    expectedOutcomeFa:
      "توانایی گفت‌وگو درباره رسانه و فناوری.",
    reading: {
      titleEn: "Staying Smart and Safe in a Digital World",
      sourceNoteFa: "مقاله سواد رسانه‌ای و فناوری برای سطح متوسط (B1)",
      paragraphsEn: [
        "Today, almost every pocket holds a powerful smart device that gives us instant access to news, music, and global communication. Through social media and messaging apps, it has never been easier to keep in touch with relatives abroad or collaborate with teammates across time zones. Every minute, millions of users upload photos, download study guides, and share digital content on their favorite online platform.",
        "Yet this constant flow of information also brings serious challenges. Because anyone can publish a post in seconds, misinformation spreads rapidly—especially when headlines trigger fear or anger. Before sharing a dramatic story, responsible readers pause to check whether the source is truly reliable and supported by independent facts.",
        "Protecting your personal privacy is equally important. Many free websites track browsing habits and collect user data without clear warnings. By using strong passwords, adjusting account settings, and thinking carefully about what we post, we can enjoy modern technology while staying safely in control.",
      ],
      gistQuestionFa:
        "دو چالش اصلی استفاده از رسانه‌های دیجیتال در متن چیست و کاربران چگونه می‌توانند با آن‌ها مقابله کنند؟",
    },
    listening: {
      titleEn: "Tech Talk: Spotting Misinformation Online",
      instructionFa:
        "به گفت‌وگوی دو دوست درباره اخبار شبکه‌های اجتماعی و حریم خصوصی گوش دهید و جملات Shadowing را تکرار کنید.",
      script: [
        {
          speaker: "Reza",
          textEn:
            "Did you see that viral post on social media claiming phones will stop working without a paid update?",
        },
        {
          speaker: "Nadia",
          textEn:
            "Yes, my uncle forwarded it to our family chat! I checked two reliable tech websites and confirmed it is complete misinformation.",
        },
        {
          speaker: "Reza",
          textEn:
            "That happens so often now. It is crazy how fast false information travels on any big online platform.",
        },
        {
          speaker: "Nadia",
          textEn:
            "True, and people also click strange links or download unsafe files onto their device without checking the source.",
        },
        {
          speaker: "Reza",
          textEn:
            "I recently reviewed my privacy settings and stopped letting random apps access my contacts and location.",
        },
        {
          speaker: "Nadia",
          textEn:
            "Smart move. Digital content and instant communication are awesome, as long as we stay critical and protect our privacy.",
        },
      ],
      shadowingSentences: [
        "Every smart device gives us instant access to global communication.",
        "Millions of users upload videos and download digital content every day.",
        "Misinformation spreads rapidly when headlines trigger fear or anger.",
        "Always check whether an online platform or news source is truly reliable.",
        "Adjusting your account settings helps you protect your personal privacy.",
      ],
    },
    extractionTipsFa:
      "به جفت‌های متضاد و هم‌خانواده این درس دقت کنید: upload / download، information / misinformation، access / accessibility و ترکیب‌های کاربردی keep in touch، share information و protect your privacy.",
    analysisFocusFa:
      "تفاوت information و misinformation، و access و accessibility؛ عبارت‌های keep in touch، share information و protect your privacy.",
    sentencePracticeFa:
      "۵ توصیه برای استفاده ایمن و هوشمندانه از اینترنت بنویسید و از کلمات privacy، reliable، misinformation، download و online platform استفاده کنید.",
    speaking: {
      instructionFa:
        "به مدت ۲ تا ۴ دقیقه درباره نقش شبکه‌های اجتماعی در زندگی روزمره، نحوه تشخیص اخبار معتبر و نگرانی‌های حریم خصوصی صحبت کنید.",
      minMinutes: 2,
      maxMinutes: 4,
      guidingQuestionsEn: [
        "Which online platform or device do you rely on most each day?",
        "How do you decide whether a piece of online information is reliable?",
        "Why do you think misinformation spreads so easily on social media?",
        "What steps do you take to protect your privacy online?",
      ],
    },
    writing: {
      instructionFa:
        "متنی بین ۹۰ تا ۱۲۵ کلمه درباره مزایا و خطرات شبکه‌های اجتماعی بنویسید و حداقل ۸ واژه هدف این درس را در متن بگنجانید.",
      targetWordsMin: 90,
      targetWordsMax: 125,
      starterHintEn:
        "Social media and modern devices have transformed human communication by giving us instant access to information. However, we also need to...",
    },
    weeklyRotationAnglesFa: [
      "هفته ۱: فواید و چالش‌های شبکه‌های اجتماعی در روابط و یادگیری",
      "هفته ۲: راه‌های تشخیص اخبار جعلی و اطلاعات نادرست (misinformation)",
      "هفته ۳: حریم خصوصی دیجیتال و محافظت از داده‌های شخصی",
      "هفته ۴: تاثیر تولید محتوای دیجیتال بر مشاغل و رسانه‌های سنتی",
    ],
    words: [
      {
        id: "vocab-b1-5-social-media",
        word: "Social Media",
        partOfSpeech: "phrase",
        partOfSpeechFa: "ترکیب اسمی",
        ipa: "/ˌsəʊ.ʃəl ˈmiː.di.ə/",
        meaningFa: "شبکه‌های اجتماعی، رسانه‌های اجتماعی",
        englishDefinition:
          "Websites and mobile apps that allow users to create, share content, and interact in online communities.",
        wordFamily: ["Social (adj)", "Medium (n)", "Media (n)"],
        collocations: [
          "social media platform",
          "use social media",
          "social media account",
          "post on social media",
        ],
        grammarPattern: "on social media / via social media (takes singular or plural verb; usually uncountable without 'a')",
        synonyms: ["social networks", "online communities"],
        nuanceNoteFa:
          "نکته حرف اضافه: همیشه می‌گوییم on social media (نه in social media). همچنین از آوردن a قبل از آن خودداری کنید؛ اگر منظورتان یک شبکه خاص است بگویید a social media platform.",
        antonyms: ["traditional print media"],
        register: "neutral",
        contextExample:
          "Many small businesses use social media to reach new customers without expensive advertising.",
        contextTranslationFa:
          "بسیاری از کسب‌وکارهای کوچک از شبکه‌های اجتماعی استفاده می‌کنند تا بدون تبلیغات گران به مشتریان جدید برسند.",
        gapSentenceEn:
          "She took a two-week break from ______ to focus on finishing her thesis.",
        gapAnswer: "social media",
        situationHintFa: "پلتفرم‌ها و اپلیکیشن‌هایی که کاربران در آن‌ها محتوا به اشتراک می‌گذارند و تعامل می‌کنند",
      },
      {
        id: "vocab-b1-5-digital-content",
        word: "Digital Content",
        partOfSpeech: "phrase",
        partOfSpeechFa: "ترکیب اسمی",
        ipa: "/ˈdɪdʒ.ɪ.təl ˈkɒn.tent/",
        meaningFa: "محتوای دیجیتال",
        englishDefinition:
          "Any text, audio, video, image, or interactive material created and shared in electronic form.",
        wordFamily: ["Digital (adj)", "Digitize (v)", "Content (n)"],
        collocations: [
          "create digital content",
          "consume digital content",
          "high-quality digital content",
          "digital content creator",
        ],
        grammarPattern: "create / produce / stream digital content (uncountable)",
        synonyms: ["online media", "electronic material"],
        nuanceNoteFa:
          "در معنای «محتوا»، کلمه content غیرقابل شمارش است (digital content، نه digital contents). همچنین به تلفظ دقت کنید: وقتی تکیه روی بخش اول باشد (/ˈkɒn.tent/) اسم است (محتوا)، اما با تکیه روی بخش دوم (/kənˈtent/) صفت به معنای «خشنود و راضی» است!",
        antonyms: ["printed material", "physical media"],
        register: "neutral",
        contextExample:
          "Educational channels produce free digital content that helps learners around the world.",
        contextTranslationFa:
          "کانال‌های آموزشی محتوای دیجیتال رایگان تولید می‌کنند که به یادگیرندگان سراسر جهان کمک می‌کند.",
        gapSentenceEn:
          "Podcasts, blogs, and short tutorials are all popular forms of ______.",
        gapAnswer: "digital content",
        situationHintFa: "متن، ویدیو، صوت یا تصویری که در فضای آنلاین تولید و منتشر می‌شود",
      },
      {
        id: "vocab-b1-5-privacy",
        word: "Privacy",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˈprɪv.ə.si/",
        meaningFa: "حریم خصوصی",
        englishDefinition:
          "The right to keep your personal life, data, and communications safe from unwanted observation or sharing.",
        wordFamily: ["Private (adj)", "Privately (adv)"],
        collocations: [
          "protect your privacy",
          "online privacy",
          "privacy settings",
          "invade someone's privacy",
        ],
        grammarPattern: "respect / protect / invade someone's privacy",
        synonyms: ["confidentiality", "secrecy", "personal space"],
        nuanceNoteFa:
          "به تلفظ دوگانه توجه کنید: در بریتانیایی معمولاً /ˈprɪv.ə.si/ و در آمریکایی /ˈpraɪ.və.si/ تلفظ می‌شود. هم‌آیی‌های پرکاربرد آن protect your privacy، privacy policy و privacy settings هستند.",
        antonyms: ["publicity", "exposure"],
        register: "neutral",
        contextExample:
          "Always review an app's privacy settings before allowing it to access your photos.",
        contextTranslationFa:
          "پیش از آنکه به یک اپلیکیشن اجازه دسترسی به عکس‌هایتان بدهید، همیشه تنظیمات حریم خصوصی آن را بررسی کنید.",
        gapSentenceEn:
          "Strong encryption helps users protect their online ______ from hackers.",
        gapAnswer: "privacy",
        situationHintFa: "حق محفوظ ماندن اطلاعات شخصی و زندگی خصوصی از دسترس دیگران",
      },
      {
        id: "vocab-b1-5-online-platform",
        word: "Online Platform",
        partOfSpeech: "phrase",
        partOfSpeechFa: "ترکیب اسمی",
        ipa: "/ˌɒnˈlaɪn ˈplæt.fɔːm/",
        meaningFa: "پلتفرم آنلاین، سکوی اینترنتی",
        englishDefinition:
          "A digital service or website where users can connect, learn, buy, sell, or share content.",
        wordFamily: ["Platform (n)", "Online (adj/adv)"],
        collocations: [
          "learning online platform",
          "streaming online platform",
          "launch an online platform",
          "use an online platform",
        ],
        grammarPattern: "on an online platform / via an online platform",
        synonyms: ["digital hub", "web service", "portal"],
        nuanceNoteFa:
          "تفاوت website و online platform: وب‌سایت می‌تواند فقط صفحه‌ای برای خواندن اطلاعات باشد، اما online platform فضایی تعاملی است که کاربران روی آن فعالیت می‌کنند، آموزش می‌بینند یا محتوا منتشر می‌کنند (مثل یوتیوب یا پلتفرم‌های آموزشی).",
        antonyms: ["offline venue"],
        register: "neutral",
        contextExample:
          "Our university uses an online platform where students submit assignments and join discussions.",
        contextTranslationFa:
          "دانشگاه ما از یک پلتفرم آنلاین استفاده می‌کند که دانشجویان در آن تکالیف را ارسال و در بحث‌ها شرکت می‌کنند.",
        gapSentenceEn:
          "Freelance designers often showcase their work on a specialized ______.",
        gapAnswer: "online platform",
        situationHintFa: "سرویس یا بستر اینترنتی تعاملی برای آموزش، خرید یا اشتراک محتوا",
      },
      {
        id: "vocab-b1-5-information",
        word: "Information",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˌɪn.fəˈmeɪ.ʃən/",
        meaningFa: "اطلاعات، آگاهی",
        englishDefinition:
          "Facts, details, or knowledge provided or learned about someone or something.",
        wordFamily: [
          "Inform (v)",
          "Informative (adj)",
          "Informed (adj)",
          "Misinformation (n)",
        ],
        collocations: [
          "share information",
          "reliable information",
          "personal information",
          "piece of information",
        ],
        grammarPattern: "information about/on + topic (strictly uncountable!)",
        synonyms: ["data", "facts", "details"],
        nuanceNoteFa:
          "قانون طلایی: کلمه information در انگلیسی هرگز جمع بسته نمی‌شود و a نمی‌گیرد! به جای an information بگویید a piece of information و به جای informations بگویید information. همچنین تفاوتش با misinformation در درستی یا نادرستی داده است.",
        antonyms: ["misinformation", "ignorance"],
        register: "neutral",
        contextExample:
          "Please visit the official website for accurate information about visa requirements.",
        contextTranslationFa:
          "لطفاً برای اطلاعات دقیق درباره شرایط ویزا به وب‌سایت رسمی مراجعه کنید.",
        gapSentenceEn:
          "Before booking a flight, double-check that all your passport ______ is correct.",
        gapAnswer: "information",
        situationHintFa: "داده‌ها و جزئیات واقعی که درباره یک موضوع می‌دانیم یا به اشتراک می‌گذاریم",
      },
      {
        id: "vocab-b1-5-download",
        word: "Download",
        partOfSpeech: "verb",
        partOfSpeechFa: "فعل",
        ipa: "/ˌdaʊnˈləʊd/",
        meaningFa: "دانلود کردن، بارگیری از اینترنت",
        englishDefinition:
          "To copy files, apps, music, or data from the internet or another computer onto your own device.",
        wordFamily: ["Download (n)", "Downloadable (adj)"],
        collocations: [
          "download an app",
          "download a file",
          "free download",
          "download speed",
        ],
        grammarPattern: "download + something + from + source + onto + device",
        synonyms: ["save", "retrieve", "fetch"],
        nuanceNoteFa:
          "حروف اضافه درست را به خاطر بسپارید: از اینترنت روی دستگاه خودتان download from ... onto ... می‌کنید. دقت کنید که نباید آن را با install اشتباه بگیرید: اول فایل را download و بعد آن را install می‌کنید.",
        antonyms: ["upload"],
        register: "neutral",
        contextExample:
          "You can download the podcast episodes over Wi-Fi and listen to them offline on the train.",
        contextTranslationFa:
          "می‌توانید قسمت‌های پادکست را با وای‌فای دانلود کنید و در قطار به‌صورت آفلاین به آن‌ها گوش دهید.",
        gapSentenceEn:
          "Only ______ software from official stores to avoid harmful viruses.",
        gapAnswer: "download",
        situationHintFa: "دریافت و ذخیره فایل یا برنامه از اینترنت روی گوشی یا رایانه خود",
      },
      {
        id: "vocab-b1-5-upload",
        word: "Upload",
        partOfSpeech: "verb",
        partOfSpeechFa: "فعل",
        ipa: "/ˌʌpˈləʊd/",
        meaningFa: "آپلود کردن، بارگذاری در اینترنت",
        englishDefinition:
          "To send files, photos, videos, or documents from your own device to a website, server, or cloud storage.",
        wordFamily: ["Upload (n)"],
        collocations: [
          "upload a video",
          "upload a document",
          "upload photos",
          "upload speed",
        ],
        grammarPattern: "upload + something + to + platform/cloud",
        synonyms: ["post", "publish", "transfer up"],
        nuanceNoteFa:
          "نقطه مقابل download است: هر زمان فایلی از دستگاه شما به سمت اینترنت یا فضای ابری می‌رود، از upload to استفاده می‌کنیم (upload my résumé to the portal).",
        antonyms: ["download"],
        register: "neutral",
        contextExample:
          "It took less than a minute to upload the presentation slides to the shared folder.",
        contextTranslationFa:
          "آپلود کردن اسلایدهای ارائه در پوشه اشتراکی کمتر از یک دقیقه طول کشید.",
        gapSentenceEn:
          "Students must ______ their final essay to the course portal before midnight.",
        gapAnswer: "upload",
        situationHintFa: "ارسال و بارگذاری فایل یا ویدیو از دستگاه خود به اینترنت یا سرور",
      },
      {
        id: "vocab-b1-5-device",
        word: "Device",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/dɪˈvaɪs/",
        meaningFa: "دستگاه، ابزار الکترونیکی",
        englishDefinition:
          "A piece of electronic or mechanical equipment designed for a particular purpose, such as a smartphone or tablet.",
        wordFamily: ["Devise (v)"],
        collocations: [
          "mobile device",
          "smart device",
          "electronic device",
          "connect a device",
        ],
        grammarPattern: "on a device / across multiple devices",
        synonyms: ["gadget", "instrument", "tool"],
        nuanceNoteFa:
          "تفاوت املایی و معنایی device و devise را به خاطر بسپارید: device (با c) اسم است به معنای «دستگاه»، ولی devise (با s) فعل است به معنای «طراحی یا ابداع کردن یک نقشه». همچنین device رسمی‌تر و کلی‌تر از gadget است.",
        antonyms: ["software"],
        register: "neutral",
        contextExample:
          "Cloud apps let you edit the same document smoothly across every device you own.",
        contextTranslationFa:
          "اپلیکیشن‌های ابری به شما اجازه می‌دهند همان سند را به‌راحتی روی همه دستگاه‌هایی که دارید ویرایش کنید.",
        gapSentenceEn:
          "Passengers are asked to switch every electronic ______ to airplane mode during takeoff.",
        gapAnswer: "device",
        situationHintFa: "وسیله یا ابزار الکترونیکی مانند گوشی هوشمند، تبلت یا لپ‌تاپ",
      },
      {
        id: "vocab-b1-5-access",
        word: "Access",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˈæk.ses/",
        meaningFa: "دسترسی",
        englishDefinition:
          "The right, opportunity, or technical ability to reach, enter, or use information, places, or services.",
        wordFamily: ["Access (v)", "Accessible (adj)", "Accessibility (n)"],
        collocations: [
          "internet access",
          "have access to",
          "gain access to",
          "unlimited access",
        ],
        grammarPattern: "have / gain access to + noun (verb: access + noun directly, no 'to'!)",
        synonyms: ["entry", "availability", "reach"],
        nuanceNoteFa:
          "دو نکته کلیدی: ۱) وقتی access اسم باشد با حرف اضافه to می‌آید (access to the internet)، اما وقتی فعل باشد مستقیم مفعول می‌گیرد (access the file، بدون to!). ۲) تفاوت access و accessibility: اولی به «امکان دسترسی» اشاره دارد و دومی (accessibility) به «سهولت استفاده و دسترس‌پذیری طراحی» به‌ویژه برای افراد دارای معلولیت.",
        antonyms: ["restriction", "denial", "blockage"],
        register: "neutral",
        contextExample:
          "High-speed internet access has opened new educational doors for students in rural areas.",
        contextTranslationFa:
          "دسترسی به اینترنت پرسرعت درهای آموزشی تازه‌ای را برای دانش‌آموزان مناطق روستایی باز کرده است.",
        gapSentenceEn:
          "Library members have free ______ to thousands of e-books and academic journals.",
        gapAnswer: "access",
        situationHintFa: "امکان یا اجازه استفاده از اینترنت، فایل یا یک منبع اطلاعاتی",
      },
      {
        id: "vocab-b1-5-communication",
        word: "Communication",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/kəˌmjuː.nɪˈkeɪ.ʃən/",
        meaningFa: "ارتباط، تبادل پیام و اطلاعات",
        englishDefinition:
          "The process of sharing information, thoughts, or feelings through speech, writing, or digital channels.",
        wordFamily: [
          "Communicate (v)",
          "Communicative (adj)",
          "Communicator (n)",
        ],
        collocations: [
          "clear communication",
          "instant communication",
          "communication skills",
          "keep in touch",
        ],
        grammarPattern: "communication with + someone / communication between A and B",
        synonyms: ["interaction", "correspondence", "exchange"],
        nuanceNoteFa:
          "کلمه communication در معنای «مهارت یا فرایند ارتباط» غیرقابل شمارش است (good communication، نه a communication). وقتی جمع بسته شود (communications) معمولاً به شبکه‌ها و فناوری‌های مخابراتی اشاره دارد.",
        antonyms: ["silence", "isolation"],
        register: "neutral",
        contextExample:
          "Video calls make daily communication with family living overseas feel effortless.",
        contextTranslationFa:
          "تماس‌های ویدیویی باعث می‌شوند ارتباط روزانه با خانواده‌ای که در خارج زندگی می‌کنند بی‌دردسر به نظر برسد.",
        gapSentenceEn:
          "Fast internet has transformed international ______ for both businesses and friends.",
        gapAnswer: "communication",
        situationHintFa: "روند تبادل پیام، ایده و گفت‌وگو میان افراد یا سازمان‌ها",
      },
      {
        id: "vocab-b1-5-reliable",
        word: "Reliable",
        partOfSpeech: "adjective",
        partOfSpeechFa: "صفت",
        ipa: "/rɪˈlaɪ.ə.bəl/",
        meaningFa: "قابل اعتماد، موثق، مطمئن",
        englishDefinition:
          "Consistently accurate, trustworthy, or working well when you depend on it.",
        wordFamily: [
          "Rely (v)",
          "Reliability (n)",
          "Unreliable (adj)",
          "Reliably (adv)",
        ],
        collocations: [
          "reliable source",
          "reliable information",
          "reliable connection",
          "highly reliable",
        ],
        grammarPattern: "be reliable / rely on + someone/something",
        synonyms: ["trustworthy", "dependable", "credible"],
        nuanceNoteFa:
          "واژه reliable هم برای انسان‌ها (a reliable colleague)، هم برای ابزارها (a reliable laptop) و هم برای منابع خبری (a reliable news source) به کار می‌رود. برای منابع خبری مترادف نزدیک آن credible است.",
        antonyms: ["unreliable", "doubtful", "untrustworthy"],
        register: "neutral",
        contextExample:
          "Always verify health advice using a reliable medical website rather than random forum posts.",
        contextTranslationFa:
          "همیشه توصیه‌های پزشکی را به جای پست‌های پراکنده انجمن‌ها، با یک وب‌سایت پزشکی موثق راستی‌آزمایی کنید.",
        gapSentenceEn:
          "Journalists must confirm every claim with at least two ______ sources before publishing.",
        gapAnswer: "reliable",
        situationHintFa: "منبع، شخص یا دستگاهی که می‌توان روی دقت و درستی آن حساب کرد",
      },
      {
        id: "vocab-b1-5-misinformation",
        word: "Misinformation",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˌmɪs.ɪn.fəˈmeɪ.ʃən/",
        meaningFa: "اطلاعات نادرست، اخبار گمراه‌کننده",
        englishDefinition:
          "False or inaccurate information that is spread, especially online, regardless of whether the sender intended to deceive.",
        wordFamily: ["Misinform (v)", "Information (n)", "Disinformation (n)"],
        collocations: [
          "spread misinformation",
          "combat misinformation",
          "online misinformation",
          "health misinformation",
        ],
        grammarPattern: "spread / fight / stop misinformation (uncountable)",
        synonyms: ["falsehood", "fake news", "inaccurate claims"],
        nuanceNoteFa:
          "تفاوت دقیق misinformation و disinformation را بدانید: misinformation اطلاعات غلطی است که ممکن است ناآگاهانه هم بازنشر شود، اما disinformation اطلاعات دروغینی است که عامدانه و با هدف فریب ساخته می‌شود. هر دو غیرقابل شمارش‌اند.",
        antonyms: ["accurate information", "verified facts"],
        register: "formal",
        contextExample:
          "Teaching media literacy in schools is one of the best ways to fight online misinformation.",
        contextTranslationFa:
          "آموزش سواد رسانه‌ای در مدارس یکی از بهترین راه‌ها برای مقابله با اطلاعات نادرست آنلاین است.",
        gapSentenceEn:
          "Forwarding unchecked rumors on messaging apps only helps spread ______.",
        gapAnswer: "misinformation",
        situationHintFa: "اخبار و ادعاهای غلطی که به‌سرعت در فضای مجازی دست‌به‌دست می‌شوند",
      },
    ],
  },
  {
    id: "b1-6-society-and-environment",
    level: "B1",
    topicNumber: 6,
    icon: "🌍",
    titleEn: "Society and Environment",
    titleFa: "جامعه و محیط زیست",
    shortDescFa:
      "آلودگی، تغییرات اقلیمی، انرژی‌های تجدیدپذیر، بازیافت و مشارکت اجتماعی در حفاظت از طبیعت",
    expectedOutcomeFa:
      "توانایی توضیح مسائل اجتماعی و محیط‌زیستی.",
    reading: {
      titleEn: "How Local Communities Drive Environmental Protection",
      sourceNoteFa: "مقاله مسائل اجتماعی و محیط زیست برای سطح متوسط (B1)",
      paragraphsEn: [
        "As the global population continues to grow, cities face mounting pressure on water, land, and air quality. Heavy traffic and industrial factories release severe air pollution, while burning fossil fuels speeds up global warming and drives unpredictable climate change. These trends result in hotter summers, water shortages, and serious threats to wildlife.",
        "Solving such large problems requires both government action and active community participation. Transitioning toward renewable energy—such as solar and wind power—can drastically cut harmful emissions, while strict policies for environmental protection and wildlife conservation safeguard natural habitats for future generations.",
        "Everyday citizens also play a powerful role. Simple habits like sorting household waste, supporting local recycling programs, and choosing sustainable products lead to cleaner neighborhoods. Furthermore, volunteering for park cleanups or tree-planting campaigns reminds people that protecting the planet begins right where we live.",
      ],
      gistQuestionFa:
        "بر اساس متن، چگونه هم دولت‌ها و هم شهروندان عادی می‌توانند به حفاظت از محیط زیست کمک کنند؟",
    },
    listening: {
      titleEn: "Neighborhood Podcast: Starting a Green Initiative",
      instructionFa:
        "به گفت‌وگوی دو عضو یک انجمن محلی درباره بازیافت و انرژی پاک گوش دهید و جملات Shadowing را با لحن طبیعی تکرار کنید.",
      script: [
        {
          speaker: "Tara",
          textEn:
            "Hi Sam! I heard you have been volunteering with the new neighborhood environmental protection group.",
        },
        {
          speaker: "Sam",
          textEn:
            "Yes! We started last month because plastic waste in our local park was getting worse as the town's population grew.",
        },
        {
          speaker: "Tara",
          textEn:
            "That is inspiring. What kind of projects is the community working on right now?",
        },
        {
          speaker: "Sam",
          textEn:
            "First, we set up clearer recycling bins at schools and markets. Next, we are hosting workshops on water conservation and sustainable shopping.",
        },
        {
          speaker: "Tara",
          textEn:
            "Do you think small local projects can really help with big issues like air pollution and climate change?",
        },
        {
          speaker: "Sam",
          textEn:
            "Definitely. Local habits create public demand for cleaner transport and renewable energy, which helps slow down global warming over time.",
        },
      ],
      shadowingSentences: [
        "Heavy traffic and factories lead to severe air pollution in big cities.",
        "Burning fossil fuels results in global warming and rapid climate change.",
        "Investing in renewable energy is essential for long-term environmental protection.",
        "Sorting household waste and supporting recycling create cleaner neighborhoods.",
        "Volunteering in your community builds a more sustainable future for everyone.",
      ],
    },
    extractionTipsFa:
      "در این درس علاوه بر واژگان محیط‌زیستی، به فعل‌های علت و معلول دقت کنید: lead to و result in. همچنین ترکیب‌های reduce waste و protect natural resources را یکجا یاد بگیرید.",
    analysisFocusFa:
      "تفاوت pollution و contamination، ترکیب‌های reduce waste و protect natural resources، و عبارت‌های علت و معلول lead to و result in.",
    sentencePracticeFa:
      "۵ جمله علت و معلولی درباره محیط زیست بسازید و در آن‌ها از lead to، result in، pollution، renewable energy و sustainable استفاده کنید.",
    speaking: {
      instructionFa:
        "به مدت ۲ تا ۴ دقیقه درباره مهم‌ترین مشکل زیست‌محیطی شهر خود و کارهایی که مردم و دولت می‌توانند انجام دهند صحبت کنید.",
      minMinutes: 2,
      maxMinutes: 4,
      guidingQuestionsEn: [
        "What are the biggest environmental challenges in your city or region?",
        "How effective are recycling and waste reduction programs where you live?",
        "Why is transitioning to renewable energy important for slowing climate change?",
        "Have you ever participated in community volunteering for a social or green cause?",
      ],
    },
    writing: {
      instructionFa:
        "متنی بین ۹۰ تا ۱۲۵ کلمه درباره نقش شهروندان و دولت در حفاظت از محیط زیست بنویسید و حداقل ۸ واژه هدف این درس را به کار ببرید.",
      targetWordsMin: 90,
      targetWordsMax: 125,
      starterHintEn:
        "As the world's population increases, issues like air pollution and climate change lead to serious challenges. To build a more sustainable community...",
    },
    weeklyRotationAnglesFa: [
      "هفته ۱: آلودگی هوا و راهکارهای کاهش پسماند در شهرهای بزرگ",
      "هفته ۲: گذار به انرژی‌های تجدیدپذیر و مقابله با گرمایش جهانی",
      "هفته ۳: نقش کار داوطلبانه و همبستگی محلی در حل مشکلات اجتماعی",
      "هفته ۴: رشد جمعیت و مدیریت پایدار منابع طبیعی مانند آب",
    ],
    words: [
      {
        id: "vocab-b1-6-pollution",
        word: "Pollution",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/pəˈluː.ʃən/",
        meaningFa: "آلودگی (زیست‌محیطی)",
        englishDefinition:
          "Damage caused to air, water, or soil by harmful substances, chemicals, smoke, or excessive noise.",
        wordFamily: ["Pollute (v)", "Pollutant (n)", "Polluted (adj)"],
        collocations: [
          "air pollution",
          "water pollution",
          "noise pollution",
          "reduce pollution",
        ],
        grammarPattern: "cause / reduce / combat pollution (uncountable)",
        synonyms: ["contamination", "smog", "environmental damage"],
        nuanceNoteFa:
          "تفاوت pollution و contamination: کلمه pollution به آلودگی گسترده محیط زیست (هوا، دریا، خاک، صوت) اشاره دارد، اما contamination به آلوده شدن یک ماده، آب آشامیدنی یا غذا با میکروب یا سم خاص اشاره می‌کند (مثلاً bacterial contamination).",
        antonyms: ["cleanliness", "purity"],
        register: "neutral",
        contextExample:
          "Expanding public transit is one of the fastest ways to lower urban air pollution.",
        contextTranslationFa:
          "گسترش حمل‌ونقل عمومی یکی از سریع‌ترین راه‌ها برای کاهش آلودگی هوای شهری است.",
        gapSentenceEn:
          "Plastic bags dumped into rivers cause severe water ______ and harm marine life.",
        gapAnswer: "pollution",
        situationHintFa: "وارد شدن دود، زباله یا مواد مضر به هوا، آب و خاک",
      },
      {
        id: "vocab-b1-6-climate-change",
        word: "Climate Change",
        partOfSpeech: "phrase",
        partOfSpeechFa: "ترکیب اسمی",
        ipa: "/ˈklaɪ.mət tʃeɪndʒ/",
        meaningFa: "تغییرات اقلیمی",
        englishDefinition:
          "Long-term shifts in global temperatures, rainfall, and weather patterns, largely driven by human activity.",
        wordFamily: ["Climate (n)", "Climatic (adj)"],
        collocations: [
          "fight climate change",
          "impact of climate change",
          "tackle climate change",
          "rapid climate change",
        ],
        grammarPattern: "combat / address / adapt to climate change",
        synonyms: ["global climate shift"],
        nuanceNoteFa:
          "تفاوت weather و climate: کلمه weather به وضعیت کوتاه‌مدت هوا (بارانی یا آفتابی بودن امروز) اشاره دارد، اما climate الگوی درازمدت آب‌وهوای یک منطقه در طول دهه‌هاست. همچنین climate change مفهومی گسترده‌تر از global warming است و خشکسالی و طوفان‌ها را هم شامل می‌شود.",
        antonyms: ["climate stability"],
        register: "neutral",
        contextExample:
          "Farmers in dry regions are already adapting their crops to cope with climate change.",
        contextTranslationFa:
          "کشاورزان در مناطق خشک هم‌اکنون در حال تطبیق محصولات خود برای مقابله با تغییرات اقلیمی هستند.",
        gapSentenceEn:
          "International cooperation is necessary to slow down ______ and protect coastal cities.",
        gapAnswer: "climate change",
        situationHintFa: "دگرگونی بلندمدت الگوهای دما، بارش و آب‌وهوای کره زمین",
      },
      {
        id: "vocab-b1-6-renewable-energy",
        word: "Renewable Energy",
        partOfSpeech: "phrase",
        partOfSpeechFa: "ترکیب اسمی",
        ipa: "/rɪˈnjuː.ə.bəl ˈen.ə.dʒi/",
        meaningFa: "انرژی تجدیدپذیر",
        englishDefinition:
          "Energy collected from natural sources that are constantly replenished, such as sunlight, wind, and flowing water.",
        wordFamily: ["Renew (v)", "Renewable (adj)", "Non-renewable (adj)"],
        collocations: [
          "invest in renewable energy",
          "renewable energy sources",
          "switch to renewable energy",
          "clean renewable energy",
        ],
        grammarPattern: "invest in / switch to / generate renewable energy",
        synonyms: ["clean energy", "green power", "sustainable energy"],
        nuanceNoteFa:
          "این عبارت نقطه مقابل fossil fuels (سوخت‌های فسیلی مثل نفت و زغال‌سنگ) و non-renewable energy است. فعل‌های رایج همراه آن invest in، transition to و rely on هستند.",
        antonyms: ["fossil fuels", "non-renewable energy"],
        register: "neutral",
        contextExample:
          "Installing solar panels allows households to generate their own renewable energy.",
        contextTranslationFa:
          "نصب پنل‌های خورشیدی به خانوارها اجازه می‌دهد انرژی تجدیدپذیر خود را تولید کنند.",
        gapSentenceEn:
          "Wind farms and solar parks are rapidly making ______ more affordable.",
        gapAnswer: "renewable energy",
        situationHintFa: "انرژی پاک و پایان‌ناپذیر مانند انرژی خورشیدی و بادی",
      },
      {
        id: "vocab-b1-6-waste",
        word: "Waste",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/weɪst/",
        meaningFa: "پسماند، زباله، هدررفت",
        englishDefinition:
          "Unwanted materials, leftover food, or packaging thrown away after use; also the careless use of resources.",
        wordFamily: ["Waste (v)", "Wasteful (adj)", "Zero-waste (adj)"],
        collocations: [
          "reduce waste",
          "household waste",
          "food waste",
          "plastic waste",
        ],
        grammarPattern: "reduce / sort / dispose of waste (uncountable)",
        synonyms: ["rubbish", "garbage", "refuse"],
        nuanceNoteFa:
          "کلمه waste نسبت به rubbish (بریتانیایی) و garbage/trash (آمریکایی) رسمی‌تر و گسترده‌تر است؛ هم برای زباله جامد (plastic waste) و هم برای اسراف منابع (food waste / a waste of water) به کار می‌رود.",
        antonyms: ["conservation", "efficiency"],
        register: "neutral",
        contextExample:
          "Planning weekly meals carefully is a simple way for families to cut down on food waste.",
        contextTranslationFa:
          "برنامه‌ریزی دقیق وعده‌های هفتگی راهی ساده برای خانواده‌ها جهت کاهش ضایعات غذایی است.",
        gapSentenceEn:
          "Using reusable bottles and cloth bags helps households significantly reduce plastic ______.",
        gapAnswer: "waste",
        situationHintFa: "زباله، پسماند یا هدررفت غذا و منابع",
      },
      {
        id: "vocab-b1-6-recycling",
        word: "Recycling",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˌriːˈsaɪ.klɪŋ/",
        meaningFa: "بازیافت",
        englishDefinition:
          "The process of collecting and transforming used paper, glass, metal, or plastic into new products.",
        wordFamily: ["Recycle (v)", "Recyclable (adj)", "Recycled (adj)"],
        collocations: [
          "recycling bin",
          "recycling program",
          "paper recycling",
          "encourage recycling",
        ],
        grammarPattern: "promote / improve recycling / separate waste for recycling",
        synonyms: ["reprocessing", "reclaiming"],
        nuanceNoteFa:
          "تفاوت recyclable و recycled را دقت کنید: recyclable یعنی «قابل بازیافت» (recyclable glass)، اما recycled یعنی «ساخته‌شده از مواد بازیافتی» (recycled paper). همچنین recycling به عنوان اسم غیرقابل شمارش می‌آید.",
        antonyms: ["landfilling", "disposal"],
        register: "neutral",
        contextExample:
          "Our municipality collects glass and cardboard for recycling every Tuesday morning.",
        contextTranslationFa:
          "شهرداری ما هر سه‌شنبه صبح شیشه و مقوا را برای بازیافت جمع‌آوری می‌کند.",
        gapSentenceEn:
          "Clear color-coded bins make office ______ much easier for employees.",
        gapAnswer: "recycling",
        situationHintFa: "تفکیک و تبدیل زباله‌هایی مثل کاغذ و پلاستیک به محصولات جدید",
      },
      {
        id: "vocab-b1-6-community",
        word: "Community",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/kəˈmjuː.nə.ti/",
        meaningFa: "جامعه محلی، اجتماع هم‌محله‌ای یا هم‌هدف",
        englishDefinition:
          "A group of people living in the same area or sharing common interests, values, and responsibilities.",
        wordFamily: ["Communal (adj)", "Communicate (v)"],
        collocations: [
          "local community",
          "sense of community",
          "community center",
          "community project",
        ],
        grammarPattern: "within the community / serve the local community",
        synonyms: ["neighborhood", "public", "collective"],
        nuanceNoteFa:
          "تفاوت society و community: کلمه society به کل جامعه در مقیاس کشوری یا انسانی اشاره دارد (modern society)، در حالی که community کوچکتر، صمیمی‌تر و مبتنی بر محله یا علاقه مشترک است (local community / online community).",
        antonyms: ["individual", "isolation"],
        register: "neutral",
        contextExample:
          "Building a shared garden created a stronger sense of community among neighbors.",
        contextTranslationFa:
          "ساختن یک باغچه مشترک، حس همبستگی اجتماعی قوی‌تری میان همسایه‌ها ایجاد کرد.",
        gapSentenceEn:
          "Every member of the local ______ was invited to help design the new public park.",
        gapAnswer: "community",
        situationHintFa: "گروه مردمی که در یک محله زندگی می‌کنند یا هدف اجتماعی مشترکی دارند",
      },
      {
        id: "vocab-b1-6-volunteering",
        word: "Volunteering",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˌvɒl.ənˈtɪə.rɪŋ/",
        meaningFa: "کار داوطلبانه",
        englishDefinition:
          "The act of freely offering your time and effort to help others or support a cause without being paid.",
        wordFamily: ["Volunteer (n/v)", "Voluntary (adj)", "Voluntarily (adv)"],
        collocations: [
          "community volunteering",
          "volunteering program",
          "volunteering experience",
          "get involved in volunteering",
        ],
        grammarPattern: "do volunteering / volunteer to + infinitive / volunteer for + organization",
        synonyms: ["community service", "unpaid service"],
        nuanceNoteFa:
          "دقت کنید: volunteer هم می‌تواند اسم شخص داوطلب باشد (a volunteer) و هم فعل (She volunteered at the shelter). صفت voluntary یعنی اختیاری و داوطلبانه (در برابر mandatory یعنی اجباری).",
        antonyms: ["mandatory service", "paid employment"],
        register: "neutral",
        contextExample:
          "Volunteering at the weekend cleanup gave students a chance to meet neighbors and protect the river.",
        contextTranslationFa:
          "کار داوطلبانه در پاکسازی آخر هفته به دانش‌آموزان فرصت داد همسایه‌ها را بشناسند و از رودخانه محافظت کنند.",
        gapSentenceEn:
          "Many young graduates include ______ on their résumé to show social responsibility.",
        gapAnswer: "volunteering",
        situationHintFa: "اختصاص دادن وقت و انرژی به کارهای خیر یا محیط‌زیستی بدون دریافت دستمزد",
      },
      {
        id: "vocab-b1-6-population",
        word: "Population",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˌpɒp.jəˈleɪ.ʃən/",
        meaningFa: "جمعیت",
        englishDefinition:
          "The total number of people or animals living in a particular country, city, or area.",
        wordFamily: ["Populate (v)", "Populated (adj)", "Overpopulation (n)"],
        collocations: [
          "growing population",
          "urban population",
          "population growth",
          "world population",
        ],
        grammarPattern: "a population of + number / the population is growing",
        synonyms: ["inhabitants", "residents", "demographics"],
        nuanceNoteFa:
          "نکته رایج اشتباه در بیان عدد جمعیت: نگویید The population is big یا many؛ بلکه بگویید a large population یا a growing population. همچنین وقتی می‌گوییم densely populated یعنی پرجمعیت و متراکم.",
        antonyms: ["depopulation"],
        register: "neutral",
        contextExample:
          "Rapid urban population growth often leads to higher housing costs and crowded roads.",
        contextTranslationFa:
          "رشد سریع جمعیت شهری اغلب به افزایش هزینه مسکن و خیابان‌های شلوغ منجر می‌شود.",
        gapSentenceEn:
          "The coastal town has a small winter ______, but thousands of tourists arrive in July.",
        gapAnswer: "population",
        situationHintFa: "تعداد کل ساکنان یک شهر، کشور یا زیستگاه",
      },
      {
        id: "vocab-b1-6-global-warming",
        word: "Global Warming",
        partOfSpeech: "phrase",
        partOfSpeechFa: "ترکیب اسمی",
        ipa: "/ˌɡləʊ.bəl ˈwɔː.mɪŋ/",
        meaningFa: "گرمایش جهانی",
        englishDefinition:
          "The gradual increase in the average temperature of Earth's atmosphere and oceans caused largely by greenhouse gases.",
        wordFamily: ["Global (adj)", "Warm (adj/v)", "Warming (n)"],
        collocations: [
          "slow down global warming",
          "contribute to global warming",
          "effects of global warming",
          "accelerate global warming",
        ],
        grammarPattern: "contribute to / result in / slow down global warming",
        synonyms: ["planetary heating", "atmospheric warming"],
        nuanceNoteFa:
          "تفاوت با climate change: عبارت global warming مشخصاً به افزایش میانگین دمای زمین اشاره دارد، در حالی که climate change تمام پیامدهای ناشی از آن (ذوب شدن یخ‌ها، خشکسالی، تغییر بارش‌ها) را شامل می‌شود.",
        antonyms: ["global cooling"],
        register: "neutral",
        contextExample:
          "Cutting down large forests contributes directly to global warming because fewer trees absorb carbon dioxide.",
        contextTranslationFa:
          "قطع کردن جنگل‌های بزرگ مستقیماً به گرمایش جهانی دامن می‌زند زیرا درختان کمتری دی‌اکسیدکربن جذب می‌کنند.",
        gapSentenceEn:
          "Melting polar ice caps are one of the clearest signs of ______.",
        gapAnswer: "global warming",
        situationHintFa: "افزایش تدریجی میانگین دمای کره زمین بر اثر گازهای گلخانه‌ای",
      },
      {
        id: "vocab-b1-6-conservation",
        word: "Conservation",
        partOfSpeech: "noun",
        partOfSpeechFa: "اسم",
        ipa: "/ˌkɒn.səˈveɪ.ʃən/",
        meaningFa: "حفاظت از طبیعت و صرفه‌جویی در منابع",
        englishDefinition:
          "The careful protection and wise management of wildlife, forests, water, and natural resources.",
        wordFamily: ["Conserve (v)", "Conservationist (n)"],
        collocations: [
          "water conservation",
          "wildlife conservation",
          "energy conservation",
          "conservation effort",
        ],
        grammarPattern: "promote / support + conservation of + resource",
        synonyms: ["preservation", "protection", "stewardship"],
        nuanceNoteFa:
          "این کلمه را هرگز با conversation (مکالمه) اشتباه نگیرید! conservation به معنای حفاظت و نگهداری خردمندانه از منابع طبیعی (آب، حیات وحش، انرژی) است و معمولاً غیرقابل شمارش است.",
        antonyms: ["destruction", "exploitation", "waste"],
        register: "formal",
        contextExample:
          "Water conservation is vital in dry summers when reservoir levels drop sharply.",
        contextTranslationFa:
          "صرفه‌جویی و حفاظت از آب در تابستان‌های خشک که سطح سدها به‌شدت افت می‌کند، حیاتی است.",
        gapSentenceEn:
          "The national park receives funding from ticket sales to support wildlife ______.",
        gapAnswer: "conservation",
        situationHintFa: "نگهداری و استفاده درست از آب، انرژی و زیستگاه‌های طبیعی",
      },
      {
        id: "vocab-b1-6-sustainable",
        word: "Sustainable",
        partOfSpeech: "adjective",
        partOfSpeechFa: "صفت",
        ipa: "/səˈsteɪ.nə.bəl/",
        meaningFa: "پایدار، سازگار با محیط زیست در بلندمدت",
        englishDefinition:
          "Able to continue over a long period without damaging the environment or using up natural resources.",
        wordFamily: [
          "Sustain (v)",
          "Sustainability (n)",
          "Unsustainable (adj)",
          "Sustainably (adv)",
        ],
        collocations: [
          "sustainable development",
          "sustainable lifestyle",
          "sustainable transport",
          "environmentally sustainable",
        ],
        grammarPattern: "a sustainable + noun / be sustainable in the long term",
        synonyms: ["eco-friendly", "viable", "green"],
        nuanceNoteFa:
          "واژه sustainable فقط به محیط زیست محدود نمی‌شود؛ به هر روش، اقتصاد یا عادتی گفته می‌شود که در بلندمدت بدون فرسایش یا آسیب قابل ادامه باشد (مثلاً sustainable habits یا sustainable growth).",
        antonyms: ["unsustainable", "destructive"],
        register: "formal",
        contextExample:
          "Designing walkable cities with reliable trains promotes more sustainable urban transport.",
        contextTranslationFa:
          "طراحی شهرهای پیاده‌محور با قطارهای قابل‌اعتماد، حمل‌ونقل شهری پایدارتری را ترویج می‌دهد.",
        gapSentenceEn:
          "More shoppers are choosing ______ clothing brands that use organic fabrics.",
        gapAnswer: "sustainable",
        situationHintFa: "روش یا محصولی که بدون آسیب زدن به آینده طبیعت قابل ادامه است",
      },
      {
        id: "vocab-b1-6-environmental-protection",
        word: "Environmental Protection",
        partOfSpeech: "phrase",
        partOfSpeechFa: "ترکیب اسمی",
        ipa: "/ɪnˌvaɪ.rənˈmen.təl prəˈtek.ʃən/",
        meaningFa: "حفاظت از محیط زیست",
        englishDefinition:
          "Laws, actions, and practices designed to defend nature, ecosystems, and natural resources from harm.",
        wordFamily: [
          "Environment (n)",
          "Environmental (adj)",
          "Protect (v)",
          "Protection (n)",
        ],
        collocations: [
          "environmental protection laws",
          "environmental protection agency",
          "promote environmental protection",
          "balance growth with environmental protection",
        ],
        grammarPattern: "invest in / prioritize / enforce environmental protection",
        synonyms: ["ecological preservation", "nature conservation"],
        nuanceNoteFa:
          "توجه به تلفظ و املای environment: حرف n دوم در بسیاری از لهجه‌ها خفیف تلفظ می‌شود اما در نوشتن هرگز نباید جا بیفتد (en-vi-ron-ment). ترکیب environmental protection در مقالات رسمی و آیلتس بسیار امتیازآور است.",
        antonyms: ["environmental neglect", "ecological harm"],
        register: "formal",
        contextExample:
          "Strict environmental protection laws require factories to filter wastewater before releasing it.",
        contextTranslationFa:
          "قوانین سختگیرانه حفاظت از محیط زیست کارخانه‌ها را ملزم می‌کند پیش از رهاسازی پساب، آن را تصفیه کنند.",
        gapSentenceEn:
          "Balancing industrial growth with strong ______ is a major challenge for every government.",
        gapAnswer: "environmental protection",
        situationHintFa: "قوانین و اقدامات فردی و دولتی برای محافظت از زمین و منابع طبیعی",
      },
    ],
  },
];
