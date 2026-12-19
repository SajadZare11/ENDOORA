import type { WritingSession } from "./types";

export const B1_B2_WRITING_SESSIONS: WritingSession[] = [
  // ==================== B1 – Intermediate ====================
  {
    id: "b1-01-impact-of-social-media",
    level: "B1",
    topicNumber: 1,
    titleEn: "The Impact of Social Media",
    titleFa: "تأثیر شبکه‌های اجتماعی",
    genreFa: "مقاله چندپاراگرافی (مزایا، معایب و نظر شخصی)",
    durationMinutes: 50,
    minWords: 130,
    maxWords: 150,
    taskFa: "درباره تأثیر شبکه‌های اجتماعی بر زندگی افراد بنویس.",
    taskPromptEn: "Write a multi-paragraph essay (130–150 words) discussing the advantages, disadvantages, and your overall view on social media.",
    ideaGeneration: {
      instructionFa: "سه مزیت و سه عیب شبکه‌های اجتماعی را یادداشت کن.",
      guidingQuestionsEn: [
        "What are three genuine benefits of social media for communication, learning, or work?",
        "What are three drawbacks such as addiction, comparison, or misinformation?",
        "Which example best illustrates a positive or negative effect?",
        "On balance, do you think its impact is mostly helpful or harmful?",
      ],
      starterChips: ["instant communication", "educational content", "small business promotion", "time-wasting scrolling", "social comparison", "spread of fake news"],
    },
    planning: {
      instructionFa: "مقدمه، مزایا، معایب و نظر نهایی خودت را سازماندهی کن.",
      structureNoteFa: "در B1 متن را به ۳ یا ۴ پاراگراف کوتاه تقسیم کن تا هر پاراگراف فقط یک ایده اصلی (Topic Sentence) داشته باشد.",
      outlineFields: [
        { id: "intro", labelEn: "Introduction", labelFa: "مقدمه و معرفی موضوع", placeholderEn: "Social media has reshaped how people communicate and share information every day." },
        { id: "pros", labelEn: "Body 1: Advantages", labelFa: "بدنه ۱: مزایا همراه با مثال", placeholderEn: "On the one hand, platforms help families stay connected and allow students to access free learning communities." },
        { id: "cons", labelEn: "Body 2: Disadvantages", labelFa: "بدنه ۲: معایب همراه با مثال", placeholderEn: "On the other hand, excessive scrolling can waste hours and cause anxiety through unrealistic comparisons." },
        { id: "opinion", labelEn: "Conclusion & Final Opinion", labelFa: "نتیجه‌گیری و موضع نهایی", placeholderEn: "In my view, social media is a useful tool if users set clear daily boundaries." },
      ],
    },
    firstDraft: {
      instructionFa: "یک متن ۱۳۰ تا ۱۵۰ کلمه‌ای بنویس.",
      draftTipFa: "بین هر پاراگراف یک خط فاصله بگذار و سعی کن بدون توقف برای ویرایش، هر ۴ بخش را کامل کنی.",
    },
    languageDevelopment: {
      instructionFa: "از linking words، modal verbs، relative clauses و واژگان مرتبط با رسانه استفاده کن.",
      registerNoteFa: "لحن نیمه‌رسمی و متوازن (Semi-formal)؛ از قضاوت‌های احساسی افراطی پرهیز کن.",
      vocabItems: [
        { phrase: "stay connected", meaningFa: "در ارتباط ماندن", exampleEn: "Social platforms help migrants stay connected with relatives." },
        { phrase: "mindless scrolling", meaningFa: "اسکرول کردن بی‌هدف", exampleEn: "Mindless scrolling reduces concentration and sleep quality." },
        { phrase: "unrealistic expectations", meaningFa: "انتظارات غیرواقعی", exampleEn: "Edited photos often create unrealistic expectations." },
        { phrase: "misinformation", meaningFa: "اطلاعات نادرست", exampleEn: "Misinformation spreads quickly when users do not check sources." },
        { phrase: "set healthy boundaries", meaningFa: "تعیین مرزهای سالم", exampleEn: "Users should set healthy boundaries for screen time." },
      ],
      grammarFocus: [
        { pattern: "Linking words: On the one hand / On the other hand / Furthermore / However", noteFa: "نشان دادن گذار منطقی بین مزایا و معایب." },
        { pattern: "Modal verbs: can, may, might, should", noteFa: "بیان احتمال و توصیه بدون جزم‌گرایی (Excessive use may lead to anxiety)." },
        { pattern: "Relative clauses: platforms which connect..., people who spend...", noteFa: "ساخت جملات پیچیده‌تر و حرفه‌ای‌تر در سطح B1." },
      ],
      cohesiveDevices: ["On the one hand", "For instance", "On the other hand", "However", "In conclusion"],
    },
    editing: {
      instructionFa: "بررسی کن که هر پاراگراف یک ایده اصلی داشته باشد و مثال‌ها با ادعاها ارتباط داشته باشند.",
      checklistFa: [
        "متن دارای پاراگراف‌بندی مشخص (مقدمه، مزایا، معایب، نتیجه‌گیری) است.",
        "هر پاراگراف با یک Topic Sentence واضح شروع می‌شود.",
        "مثال‌ها مستقیماً از ادعاهای همان پاراگراف پشتیبانی می‌کنند.",
        "طول متن در بازه ۱۳۰ تا ۱۵۰ کلمه و موضع نهایی روشن است.",
      ],
    },
    finalWriting: {
      instructionFa: "متن نهایی را با موضع مشخص و استدلال‌های متوازن بازنویسی کن.",
      modelAnswerEn:
        "Social media has become an essential part of modern life, transforming how people communicate and access information.\n\nOn the one hand, these platforms offer major benefits. They allow friends and families who live far apart to stay connected instantly. Moreover, students and small businesses can learn new skills or promote their work without spending a large budget.\n\nOn the other hand, social media has serious drawbacks when people use it without limits. Mindless scrolling can waste hours every day and reduce productivity. In addition, comparing oneself to edited lifestyles may cause stress and lower self-confidence.\n\nIn conclusion, although social media carries real risks, its impact depends on how we use it. If users set healthy boundaries and choose quality content, social media can remain a valuable tool rather than a distraction.",
      modelStructuralNotesFa: [
        "چهار پاراگراف دقیق و کوتاه: مقدمه ← مزایا ← معایب ← نتیجه‌گیری و موضع شخصی.",
        "استفاده طبیعی از On the one hand / On the other hand، relative clause (who live far apart) و modal verbs (can, may).",
        "۱۳۹ کلمه با توازن کامل میان دو دیدگاه و نتیجه‌گیری شرطی.",
      ],
    },
  },
  {
    id: "b1-02-success-failure-personal-growth",
    level: "B1",
    topicNumber: 2,
    titleEn: "Success, Failure and Personal Growth",
    titleFa: "موفقیت، شکست و رشد فردی",
    genreFa: "متن روایی-تحلیلی (Reflective Essay)",
    durationMinutes: 50,
    minWords: 130,
    maxWords: 150,
    taskFa: "توضیح بده شکست چگونه می‌تواند به رشد فردی کمک کند.",
    taskPromptEn: "Explain how failure can contribute to personal growth (130–150 words), combining an example with analysis and a clear conclusion.",
    ideaGeneration: {
      instructionFa: "تجربه شکست، درس‌های آموخته‌شده، تغییر رفتار و موفقیت بعدی را بررسی کن.",
      guidingQuestionsEn: [
        "What is a specific setback or failure you (or someone you know) experienced?",
        "What mistakes had led to that failure?",
        "What practical habit or mindset changed afterward?",
        "How did that lesson lead to later improvement or resilience?",
      ],
      starterChips: ["failed an important exam", "poor preparation", "learned from mistakes", "changed my study routine", "built resilience", "succeed on the second try"],
    },
    planning: {
      instructionFa: "از یک تجربه یا مثال شروع کن، سپس تحلیل و نتیجه‌گیری ارائه بده.",
      structureNoteFa: "مراقب باش متن فقط خاطره نباشد! پاراگراف ۱ تجربه، پاراگراف ۲ تحلیل رابطه شکست و رشد، پاراگراف ۳ نتیجه‌گیری کلی.",
      outlineFields: [
        { id: "story", labelEn: "Paragraph 1: Experience / Example", labelFa: "پاراگراف ۱: روایت کوتاه یک تجربه شکست", placeholderEn: "Two years ago, I failed an English speaking test because I had not practised regularly." },
        { id: "analysis", labelEn: "Paragraph 2: Analysis & Change", labelFa: "پاراگراف ۲: تحلیل درس آموخته‌شده و تغییر رفتار", placeholderEn: "Instead of giving up, I analysed my weaknesses and started practising aloud for twenty minutes daily." },
        { id: "conclusion", labelEn: "Paragraph 3: Broader Conclusion", labelFa: "پاراگراف ۳: نتیجه‌گیری درباره رشد فردی", placeholderEn: "If we treat failure as feedback rather than defeat, it becomes a stepping stone to lasting growth." },
      ],
    },
    firstDraft: {
      instructionFa: "یک متن ۱۳۰ تا ۱۵۰ کلمه‌ای بنویس.",
      draftTipFa: "رویداد قبلی را با Past Perfect (had not prepared) به نتیجه بعدی وصل کن و سپس تحلیل خودت را بنویس.",
    },
    languageDevelopment: {
      instructionFa: "روی Past Perfect، conditionals، gerunds/infinitives و واژگان رشد فردی تمرکز کن.",
      registerNoteFa: "لحن تأملی، صادقانه و تحلیلی (Reflective & Semi-formal).",
      vocabItems: [
        { phrase: "stepping stone", meaningFa: "سکوی پرتاب / پله پیشرفت", exampleEn: "A setback can become a stepping stone to success." },
        { phrase: "build resilience", meaningFa: "تاب‌آوری ساختن", exampleEn: "Facing challenges helps young people build resilience." },
        { phrase: "reflect on mistakes", meaningFa: "تأمل کردن روی اشتباهات", exampleEn: "Taking time to reflect on mistakes prevents repeating them." },
        { phrase: "give up / keep going", meaningFa: "تسلیم شدن / ادامه دادن", exampleEn: "Instead of giving up, she changed her strategy." },
        { phrase: "valuable feedback", meaningFa: "بازخورد ارزشمند", exampleEn: "Failure often provides valuable feedback." },
      ],
      grammarFocus: [
        { pattern: "Past Perfect: had + past participle", noteFa: "بیان علتی که قبل از شکست رخ داده بود (because I had underestimated the exam)." },
        { pattern: "First / Second Conditionals: If we view..., we will... / If I hadn't...", noteFa: "بیان نتیجه منطقی تغییر نگرش نسبت به شکست." },
        { pattern: "Gerunds & Infinitives: avoid making, decide to improve, instead of quitting", noteFa: "تسلط بر فعل‌های نیازمند -ing یا to + verb." },
      ],
      cohesiveDevices: ["At first", "Because", "Instead of", "As a result", "Ultimately"],
    },
    editing: {
      instructionFa: "بررسی کن که متن فقط روایت یک اتفاق نباشد و تحلیل و نتیجه‌گیری هم داشته باشد.",
      checklistFa: [
        "حداقل نیمی از متن به تحلیل و درس‌های رشد فردی اختصاص دارد، نه صرفاً تعریف خاطره.",
        "از Past Perfect، جملات شرطی و Gerund/Infinitive درست استفاده کرده‌ام.",
        "رابطه میان شکست ← یادگیری ← تغییر رفتار ← رشد کاملاً شفاف است.",
        "طول متن بین ۱۳۰ تا ۱۵۰ کلمه است.",
      ],
    },
    finalWriting: {
      instructionFa: "متن را طوری بازنویسی کن که رابطه شکست، یادگیری و رشد مشخص باشد.",
      modelAnswerEn:
        "Most people fear failure, yet setbacks often teach lessons that easy success cannot. Two years ago, I failed an important language exam because I had relied only on memorising rules instead of practising daily. At first, I felt deeply disappointed and considered giving up.\n\nHowever, reflecting on that mistake completely changed my habits. I realised that failing did not mean lacking ability; it simply showed that my method was ineffective. I decided to create a realistic study schedule and ask for honest feedback. Six months later, I passed with a much stronger score.\n\nUltimately, failure promotes personal growth when it pushes us to adapt. If we treat mistakes as valuable feedback rather than permanent defeat, every setback helps us build resilience and move closer to lasting success.",
      modelStructuralNotesFa: [
        "ترکیب عالی روایت کوتاه (پاراگراف ۱) با تحلیل تغییر رفتار (پاراگراف ۲) و جمع‌بندی مفهومی (پاراگراف ۳).",
        "کاربرد دقیق Past Perfect (had relied)، Gerunds (considered giving up, reflecting, lacking) و شرطی (If we treat...).",
        "۱۳۷ کلمه با خط فکری واضح از شکست تا رشد.",
      ],
    },
  },
  {
    id: "b1-03-future-of-education",
    level: "B1",
    topicNumber: 3,
    titleEn: "The Future of Education",
    titleFa: "آینده آموزش و فناوری",
    genreFa: "مقاله پیش‌بینی و دیدگاه",
    durationMinutes: 50,
    minWords: 140,
    maxWords: 160,
    taskFa: "درباره آینده آموزش و نقش فناوری بنویس.",
    taskPromptEn: "Write an essay (140–160 words) about the future of education and the role of technology: current state, likely changes, and your view.",
    ideaGeneration: {
      instructionFa: "هوش مصنوعی، کلاس آنلاین، معلم، یادگیری شخصی‌سازی‌شده و آموزش سنتی را بررسی کن.",
      guidingQuestionsEn: [
        "How is education already changing today because of digital tools?",
        "How might AI and online platforms personalise learning in the next ten years?",
        "Will human teachers still be necessary? Why?",
        "What is your balanced prediction for schools of the future?",
      ],
      starterChips: ["AI tutors", "personalised learning paths", "hybrid classrooms", "human mentorship", "equal access", "digital divide"],
    },
    planning: {
      instructionFa: "وضعیت فعلی، تغییرات احتمالی و نظر شخصی خود را سازماندهی کن.",
      structureNoteFa: "سه پاراگراف منظم: وضعیت امروز آموزش ← پیش‌بینی‌های آینده (با لحن واقع‌بینانه) ← نظر شخصی درباره نقش معلم و فناوری.",
      outlineFields: [
        { id: "present", labelEn: "Current Situation", labelFa: "وضعیت فعلی آموزش و ورود فناوری", placeholderEn: "Today, traditional classrooms still dominate, yet online courses and digital apps are growing rapidly." },
        { id: "changes", labelEn: "Future Changes (Predictions)", labelFa: "تغییرات احتمالی آینده (هوش مصنوعی و شخصی‌سازی)", placeholderEn: "By 2035, students will be using AI tutors that adapt lessons to each learner's speed." },
        { id: "opinion", labelEn: "Personal View & Conclusion", labelFa: "نظر شخصی درباره نقش معلم و جمع‌بندی", placeholderEn: "In my opinion, technology will support education, but human teachers will remain irreplaceable for motivation and empathy." },
      ],
    },
    firstDraft: {
      instructionFa: "یک متن ۱۴۰ تا ۱۶۰ کلمه‌ای بنویس.",
      draftTipFa: "بین واقعیت امروز، پیش‌بینی‌های آینده و نظر شخصی خودت تمایز زبانی بگذار.",
    },
    languageDevelopment: {
      instructionFa: "از Future Perfect، Future Continuous، modal verbs و واژگان آموزشی استفاده کن.",
      registerNoteFa: "لحن نیمه‌رسمی و تحلیلی مناسب مقالات آینده‌پژوهی.",
      vocabItems: [
        { phrase: "personalised learning", meaningFa: "یادگیری شخصی‌سازی‌شده", exampleEn: "Software enables personalised learning for every student." },
        { phrase: "blended / hybrid model", meaningFa: "مدل ترکیبی (حضوری و آنلاین)", exampleEn: "Many universities will adopt a hybrid model." },
        { phrase: "curriculum", meaningFa: "برنامه درسی", exampleEn: "Future curricula will focus more on problem-solving." },
        { phrase: "human mentorship", meaningFa: "راهنمایی و مربی‌گری انسانی", exampleEn: "Technology cannot replace genuine human mentorship." },
        { phrase: "bridge the gap", meaningFa: "پر کردن شکاف", exampleEn: "Online resources may bridge the gap for rural students." },
      ],
      grammarFocus: [
        { pattern: "Future Continuous: will be + verb-ing", noteFa: "توصیف روندهای در حال اجرا در آینده (Students will be collaborating online)." },
        { pattern: "Future Perfect: will have + past participle", noteFa: "توصیف تغییراتی که تا یک زمان مشخص کامل شده‌اند (By 2035, schools will have integrated AI tools)." },
        { pattern: "Prediction modals: will likely, may, might, could", noteFa: "تفکیک پیش‌بینی محتمل از واقعیت قطعی." },
      ],
      cohesiveDevices: ["Currently", "Over the next decade", "In addition", "Nevertheless", "In my view"],
    },
    editing: {
      instructionFa: "تفاوت پیش‌بینی، واقعیت و نظر شخصی را مشخص کن.",
      checklistFa: [
        "واقعیت فعلی (Present)، پیش‌بینی آینده (Future/Modals) و نظر شخصی (In my opinion/I believe) به‌وضوح تفکیک شده‌اند.",
        "حداقل یک Future Continuous یا Future Perfect درست در متن به کار رفته است.",
        "ادعاهای آینده با دلیل پشتیبانی شده‌اند و صرفاً خیال‌پردازی نیستند.",
        "طول متن بین ۱۴۰ تا ۱۶۰ کلمه است.",
      ],
    },
    finalWriting: {
      instructionFa: "یک متن منطقی بنویس که پیش‌بینی‌هایش با دلیل پشتیبانی شوند.",
      modelAnswerEn:
        "Currently, education is shifting rapidly from textbook-only classrooms toward flexible digital environments. Many learners already attend online courses and use interactive applications to practise skills outside school.\n\nOver the next decade, technology will likely transform learning even further. By 2035, most schools will have integrated artificial intelligence tools that track individual weaknesses, and students will be following personalised study plans at their own pace. Virtual labs may also allow learners in remote areas to perform science experiments that were once too expensive.\n\nNevertheless, I believe technology will not replace human teachers. While algorithms can grade tests and explain facts efficiently, only teachers can inspire curiosity, offer emotional support, and guide teamwork. Therefore, the most effective future education will combine smart digital tools with strong human mentorship.",
      modelStructuralNotesFa: [
        "تمایز روشن میان وضعیت فعلی (Currently)، پیش‌بینی مستدل (will likely / will have integrated / will be following / may) و نظر شخصی (I believe).",
        "کاربرد دقیق Future Perfect و Future Continuous در بافت طبیعی.",
        "۱۴۲ کلمه با استدلال منطقی برای هر پیش‌بینی.",
      ],
    },
  },
  {
    id: "b1-04-consumer-behavior",
    level: "B1",
    topicNumber: 4,
    titleEn: "Consumer Behavior",
    titleFa: "رفتار مصرف‌کننده",
    genreFa: "متن تحلیلی علت و معلولی",
    durationMinutes: 50,
    minWords: 140,
    maxWords: 160,
    taskFa: "توضیح بده مردم چرا محصولات مختلف را خریداری می‌کنند.",
    taskPromptEn: "Explain why people buy different products (140–160 words), grouping key factors and explaining cause-and-effect with concrete examples.",
    ideaGeneration: {
      instructionFa: "قیمت، تبلیغات، برند، کیفیت، نیاز و تأثیر اجتماعی را بررسی کن.",
      guidingQuestionsEn: [
        "What practical factors (need, price, durability) guide everyday purchases?",
        "How do advertising and brand image influence people's choices?",
        "How do social media reviews or friends affect buying decisions?",
        "Can you give one specific product example (e.g., phones or clothing)?",
      ],
      starterChips: ["value for money", "brand loyalty", "peer influence", "emotional marketing", "online reviews", "impulse buying"],
    },
    planning: {
      instructionFa: "عوامل مؤثر را دسته‌بندی و برای هرکدام یک مثال مشخص انتخاب کن.",
      structureNoteFa: "عوامل را در دو دسته کلان سازماندهی کن: ۱) عوامل منطقی/عملی (نیاز، قیمت، کیفیت) و ۲) عوامل روانی/اجتماعی (تبلیغات، برند، نظرات دیگران).",
      outlineFields: [
        { id: "intro", labelEn: "Introduction", labelFa: "مقدمه درباره تصمیم‌های خرید", placeholderEn: "Consumers' buying decisions are shaped by both practical needs and subtle psychological influences." },
        { id: "practical", labelEn: "Category 1: Practical Factors", labelFa: "دسته اول: عوامل عملی (قیمت و کیفیت) + مثال", placeholderEn: "Firstly, price and quality play a major role; for instance, families compare warranties before buying appliances." },
        { id: "social", labelEn: "Category 2: Marketing & Social Influence", labelFa: "دسته دوم: تبلیغات، برند و تأثیر اجتماعی + مثال", placeholderEn: "Secondly, buyers are heavily influenced by advertisements and online reviews, which often lead to impulse purchases." },
        { id: "conclusion", labelEn: "Conclusion", labelFa: "نتیجه‌گیری تحلیلی", placeholderEn: "Therefore, understanding these triggers helps consumers make smarter choices." },
      ],
    },
    firstDraft: {
      instructionFa: "یک متن ۱۴۰ تا ۱۶۰ کلمه‌ای بنویس.",
      draftTipFa: "به‌جای فهرست کردن چند کلمه پشت سر هم، برای هر عامل توضیح بده «چگونه» باعث خرید می‌شود.",
    },
    languageDevelopment: {
      instructionFa: "روی passive voice، comparatives، cause-and-effect expressions و collocations تمرکز کن.",
      registerNoteFa: "لحن تحلیلی و عینی (Objective & Semi-formal).",
      vocabItems: [
        { phrase: "purchasing decision", meaningFa: "تصمیم خرید", exampleEn: "Customer reviews strongly shape purchasing decisions." },
        { phrase: "value for money", meaningFa: "ارزش در برابر هزینه", exampleEn: "Most buyers look for good value for money." },
        { phrase: "brand loyalty", meaningFa: "وفاداری به برند", exampleEn: "Consistent quality creates strong brand loyalty." },
        { phrase: "impulse buying", meaningFa: "خرید هیجانی و بدون برنامه", exampleEn: "Flash discounts often trigger impulse buying." },
        { phrase: "social proof", meaningFa: "تأیید اجتماعی (نظرات دیگران)", exampleEn: "Five-star ratings act as powerful social proof." },
      ],
      grammarFocus: [
        { pattern: "Passive voice: are influenced by, are designed to, is driven by", noteFa: "استفاده از مجهول برای بیان عینی‌تر و آکادمیک‌تر رفتار مصرف‌کننده." },
        { pattern: "Cause & effect: lead to, result in, because of, due to, consequently", noteFa: "توضیح دقیق رابطه علت و معلولی به جای شمارش ساده." },
        { pattern: "Comparatives: more durable than, less expensive than", noteFa: "مقایسه انگیزه‌های خرید." },
      ],
      cohesiveDevices: ["Firstly", "As a result", "In addition", "Due to", "Consequently", "In short"],
    },
    editing: {
      instructionFa: "بررسی کن که متن فقط فهرست عوامل نباشد و رابطه علت و معلولی را توضیح دهد.",
      checklistFa: [
        "عوامل در دسته‌های منطقی گروه‌بندی شده‌اند و متن صرفاً یک لیست خشک نیست.",
        "حداقل دو ساختار Passive Voice و دو ساختار Cause & Effect درست استفاده شده است.",
        "برای هر دسته حداقل یک مثال ملموس ارائه شده است.",
        "طول متن بین ۱۴۰ تا ۱۶۰ کلمه است.",
      ],
    },
    finalWriting: {
      instructionFa: "یک متن تحلیلی ساده با مثال‌های مشخص ارائه کن.",
      modelAnswerEn:
        "People rarely buy products for a single reason; instead, purchasing decisions are driven by a combination of practical needs and psychological triggers.\n\nOn a practical level, price and durability strongly affect what consumers choose. Because household budgets are limited, buyers often look for the best value for money. For example, someone purchasing a laptop usually compares battery life and warranty length before paying, since a more reliable device saves money over time.\n\nHowever, buying behaviour is also heavily influenced by advertising, brand image, and social pressure. Clever marketing campaigns are designed to connect a product with status or happiness. Consequently, shoppers may choose an expensive branded jacket over a cheaper alternative simply due to peer recommendations or positive online reviews.\n\nIn short, while real needs start the process, marketing and social influence often determine the final choice.",
      modelStructuralNotesFa: [
        "دسته‌بندی روشن عوامل به دو محور عملی (پاراگراف ۲) و روانی/اجتماعی (پاراگراف ۳).",
        "به‌کارگیری طبیعی Passive Voice (are driven by, is influenced by, are designed to) و علت و معلول (Because, since, Consequently, due to).",
        "۱۴۹ کلمه با مثال‌های مشخص (لپ‌تاپ و کاپشن برند).",
      ],
    },
  },
  {
    id: "b1-05-urban-life-modern-cities",
    level: "B1",
    topicNumber: 5,
    titleEn: "Urban Life and Modern Cities",
    titleFa: "زندگی شهری و شهرهای مدرن",
    genreFa: "مقاله مقایسه‌ای (Compare & Contrast)",
    durationMinutes: 50,
    minWords: 150,
    maxWords: 180,
    taskFa: "زندگی در شهرهای بزرگ را با شهرهای کوچک مقایسه کن.",
    taskPromptEn: "Compare living in big cities with living in small towns (150–180 words) across clear criteria, ending with your evaluation.",
    ideaGeneration: {
      instructionFa: "هزینه زندگی، فرصت شغلی، آلودگی، امکانات و روابط اجتماعی را مقایسه کن.",
      guidingQuestionsEn: [
        "How do job opportunities, education, and services differ between big cities and small towns?",
        "How do housing costs, traffic, and pollution compare?",
        "How is community life and pace of living different?",
        "Which environment suits your current stage of life better, and why?",
      ],
      starterChips: ["career opportunities", "cost of living", "traffic congestion", "sense of community", "cultural amenities", "slower pace of life"],
    },
    planning: {
      instructionFa: "هر دو نوع شهر را از نظر چند معیار مشخص بررسی کن.",
      structureNoteFa: "مقایسه معیارمحور (Point-by-Point): پاراگراف ۲ فرصت‌ها و امکانات، پاراگراف ۳ هزینه، محیط‌زیست و روابط اجتماعی، پاراگراف ۴ نتیجه‌گیری.",
      outlineFields: [
        { id: "intro", labelEn: "Introduction", labelFa: "مقدمه و طرح مقایسه", placeholderEn: "Choosing between a bustling metropolis and a quiet small town involves clear trade-offs." },
        { id: "opportunities", labelEn: "Criterion 1: Jobs & Amenities", labelFa: "معیار ۱: فرصت‌های شغلی و امکانات", placeholderEn: "Big cities offer wider career paths and modern healthcare, whereas small towns have fewer specialised jobs." },
        { id: "lifestyle", labelEn: "Criterion 2: Cost, Environment & Community", labelFa: "معیار ۲: هزینه زندگی، آلودگی و روابط اجتماعی", placeholderEn: "Despite their convenience, large cities suffer from high rent and pollution, while small towns provide closer friendships." },
        { id: "conclusion", labelEn: "Preference / Evaluation", labelFa: "ارزیابی و ترجیح نهایی", placeholderEn: "Overall, big cities suit career growth, yet small towns often offer healthier daily balance." },
      ],
    },
    firstDraft: {
      instructionFa: "یک متن ۱۵۰ تا ۱۸۰ کلمه‌ای بنویس.",
      draftTipFa: "در هر پاراگراف هر دو طرف مقایسه را کنار هم قرار بده تا متن متوازن بماند.",
    },
    languageDevelopment: {
      instructionFa: "از comparative structures، whereas، while، despite و however استفاده کن.",
      registerNoteFa: "لحن متعادل و مقایسه‌ای؛ هر دو محیط را منصفانه بررسی کن.",
      vocabItems: [
        { phrase: "cost of living", meaningFa: "هزینه زندگی", exampleEn: "The cost of living is significantly higher in capitals." },
        { phrase: "traffic congestion", meaningFa: "ترافیک سنگین", exampleEn: "Daily traffic congestion wastes commuters' energy." },
        { phrase: "sense of community", meaningFa: "حس همبستگی و صمیمیت محلی", exampleEn: "Small towns usually maintain a stronger sense of community." },
        { phrase: "pace of life", meaningFa: "ریتم و سرعت زندگی", exampleEn: "Many families prefer the calmer pace of life outside big cities." },
        { phrase: "trade-off", meaningFa: "موازنه / بده‌بستان (مزایا در برابر معایب)", exampleEn: "Every location involves a practical trade-off." },
      ],
      grammarFocus: [
        { pattern: "Contrast clauses: whereas / while + subject + verb", noteFa: "مقایسه مستقیم در یک جمله (Big cities provide variety, whereas small towns offer peace)." },
        { pattern: "Despite + noun / -ing (NOT despite + clause)", noteFa: "دقت در ساختار: Despite the high rent (نه Despite the rent is high)." },
        { pattern: "Intensified comparatives: far more affordable, significantly cleaner", noteFa: "دقیق‌تر کردن مقایسه با قیدهای شدت." },
      ],
      cohesiveDevices: ["Whereas", "While", "Despite", "However", "In contrast", "Overall"],
    },
    editing: {
      instructionFa: "بررسی کن که مقایسه متوازن باشد و فقط یک طرف را توصیف نکرده باشی.",
      checklistFa: [
        "هر دو طرف مقایسه (شهر بزرگ و شهر کوچک) در معیارهای یکسان بررسی شده‌اند.",
        "ساختار whereas / while / despite / however از نظر گرامری کاملاً درست است.",
        "نتیجه‌گیری شامل ارزیابی یا ترجیح روشن و مستدل من است.",
        "طول متن بین ۱۵۰ تا ۱۸۰ کلمه است.",
      ],
    },
    finalWriting: {
      instructionFa: "متن را با یک نتیجه‌گیری روشن درباره ترجیح یا ارزیابی خودت تمام کن.",
      modelAnswerEn:
        "Deciding whether to live in a major city or a small town depends on what a person values most, as both lifestyles involve clear advantages and drawbacks.\n\nIn terms of career growth and facilities, large cities are far more attractive. They offer diverse job markets, major universities, and better hospitals, whereas small towns often provide limited employment choices. However, these urban opportunities come at a high price. Housing and everyday expenses are significantly higher in big cities, while small towns remain much more affordable.\n\nEnvironmental quality and social relationships also differ sharply. Despite having exciting entertainment venues, modern cities frequently struggle with air pollution, noise, and daily traffic congestion. In contrast, small towns enjoy cleaner air, a calmer pace of life, and a stronger sense of community where neighbours genuinely know one another.\n\nOverall, while big cities are ideal for building a career during one's twenties, I personally prefer medium-sized or smaller towns for long-term well-being and everyday peace.",
      modelStructuralNotesFa: [
        "مقایسه متوازن و معیارمحور در دو پاراگراف بدنه (شغل/هزینه و محیط‌زیست/روابط اجتماعی).",
        "کاربرد بی‌نقص whereas، However، while، Despite + -ing و In contrast.",
        "۱۶۹ کلمه با نتیجه‌گیری شفاف درباره ترجیح شخصی.",
      ],
    },
  },

  // ==================== B2 – Upper-Intermediate ====================
  {
    id: "b2-01-ai-and-human-intelligence",
    level: "B2",
    topicNumber: 1,
    titleEn: "Artificial Intelligence and Human Intelligence",
    titleFa: "هوش مصنوعی و هوش انسانی",
    genreFa: "مقاله استدلالی (Argumentative Essay)",
    durationMinutes: 50,
    minWords: 200,
    maxWords: 220,
    taskFa: "آیا هوش مصنوعی می‌تواند جایگزین هوش انسانی شود؟",
    taskPromptEn: "Can artificial intelligence replace human intelligence? Write a balanced argumentative essay (200–220 words) with two main arguments, a counter-argument, and a clear stance.",
    ideaGeneration: {
      instructionFa: "توانایی‌های AI، خلاقیت انسانی، تفکر انتقادی و محدودیت‌های فناوری را بررسی کن.",
      guidingQuestionsEn: [
        "In which tasks does AI clearly outperform humans (speed, pattern recognition, data processing)?",
        "What aspects of human intelligence remain difficult to replicate (moral judgment, empathy, lived experience)?",
        "What is the strongest counter-argument claiming AI will eventually surpass humans?",
        "How would you refute or qualify that counter-argument?",
      ],
      starterChips: ["pattern recognition", "emotional intelligence", "ethical accountability", "complement rather than replace", "algorithmic bias", "creative originality"],
    },
    planning: {
      instructionFa: "موضع خود را مشخص کن؛ سپس دو استدلال اصلی، یک دیدگاه مخالف و پاسخ خودت را طراحی کن.",
      structureNoteFa: "در B2 ساختار استاندارد مقاله استدلالی را بساز: مقدمه و Thesis ← بدنه ۱ (دو استدلال اصلی یا استدلال ۱) ← بدنه ۲ (دیدگاه مخالف + پاسخ/تعدیل) ← نتیجه‌گیری.",
      outlineFields: [
        { id: "thesis", labelEn: "Introduction & Thesis Statement", labelFa: "مقدمه و موضع اصلی (Thesis)", placeholderEn: "Although AI excels at data-driven tasks, it is unlikely to fully replace human intelligence." },
        { id: "arg1", labelEn: "Main Argument 1: Empathy & Ethics", labelFa: "استدلال اصلی ۱ (قضاوت اخلاقی و همدلی)", placeholderEn: "Human intelligence involves moral responsibility and emotional nuance that algorithms merely simulate." },
        { id: "arg2", labelEn: "Main Argument 2: Context & Originality", labelFa: "استدلال اصلی ۲ (درک بافت و خلاقیت اصیل)", placeholderEn: "AI recombines existing patterns, whereas humans generate meaning from lived social context." },
        { id: "counter", labelEn: "Counter-Argument & Rebuttal", labelFa: "دیدگاه مخالف و پاسخ مستدل تو", placeholderEn: "Critics argue that AI already outperforms experts in medicine and coding; yet those tools still require human oversight." },
        { id: "conclusion", labelEn: "Conclusion", labelFa: "نتیجه‌گیری متوازن", placeholderEn: "Ultimately, AI is best viewed as a powerful collaborator rather than a complete substitute." },
      ],
    },
    firstDraft: {
      instructionFa: "یک essay حدود ۲۰۰ تا ۲۲۰ کلمه‌ای بنویس.",
      draftTipFa: "ادعاهای مطلق مثل «AI can never do anything creative» ننویس؛ از زبان محتاطانه (hedging) استفاده کن.",
    },
    languageDevelopment: {
      instructionFa: "از concession، hedging، advanced linking expressions و واژگان تخصصی AI استفاده کن.",
      registerNoteFa: "لحن رسمی، منطقی و علمی (Formal / Semi-academic) بدون محاوره‌گویی.",
      vocabItems: [
        { phrase: "augment rather than replace", meaningFa: "تقویت کردن به جای جایگزینی", exampleEn: "Smart systems tend to augment rather than replace skilled professionals." },
        { phrase: "moral accountability", meaningFa: "مسئولیت‌پذیری اخلاقی", exampleEn: "Legal decisions demand genuine moral accountability." },
        { phrase: "pattern recognition", meaningFa: "تشخیص الگو", exampleEn: "Machine learning excels at large-scale pattern recognition." },
        { phrase: "contextual judgment", meaningFa: "قضاوت مبتنی بر بافت و موقعیت", exampleEn: "Complex negotiations rely heavily on contextual judgment." },
        { phrase: "human oversight", meaningFa: "نظارت انسانی", exampleEn: "Automated diagnoses still require careful human oversight." },
      ],
      grammarFocus: [
        { pattern: "Concession: Admittedly..., While it is true that..., Even though...", noteFa: "پذیرش هوشمندانه بخشی از دیدگاه مخالف پیش از پاسخ دادن به آن." },
        { pattern: "Hedging: is unlikely to, tends to, appears to, to a large extent", noteFa: "دوری از تعمیم‌های قطعی و غیرعلمی." },
        { pattern: "Advanced linkers: Nevertheless, Furthermore, By contrast, Consequently", noteFa: "انسجام حرفه‌ای بین پاراگراف‌ها و استدلال‌ها." },
      ],
      cohesiveDevices: ["Admittedly", "Nevertheless", "Furthermore", "By contrast", "Ultimately"],
    },
    editing: {
      instructionFa: "بررسی کن که ادعاها بیش از حد قطعی نباشند و مثال‌ها واقعاً از استدلال‌ها پشتیبانی کنند.",
      checklistFa: [
        "موضع مقاله در Thesis روشن است و کل مقاله از آن دفاع می‌کند.",
        "حداقل یک دیدگاه مخالف (Counter-argument) مطرح و به‌صورت منطقی پاسخ داده شده است.",
        "از Hedging (unlikely, tends to, may) برای پرهیز از ادعاهای افراطی استفاده کرده‌ام.",
        "طول مقاله حدود ۲۰۰ تا ۲۲۰ کلمه و لحن آن رسمی و یکدست است.",
      ],
    },
    finalWriting: {
      instructionFa: "مقاله‌ای بنویس که موضع مشخص و استدلال‌های متوازن داشته باشد.",
      modelAnswerEn:
        "Rapid advances in artificial intelligence have sparked intense debate over whether machines could eventually replace human intelligence. While AI already outperforms people in narrow analytical fields, it is unlikely to substitute for the full depth of human cognition.\n\nFirst, human intelligence is deeply tied to emotional understanding and moral accountability. A doctor or judge does not merely process statistics; they weigh cultural context, empathy, and ethical consequences. Although algorithms can simulate polite language, they lack genuine consciousness and cannot bear responsibility for harmful outcomes. Second, human creativity stems from lived experience and purposeful questioning, whereas current AI systems largely recombine patterns from existing data.\n\nAdmittedly, proponents argue that machine learning is advancing rapidly, already matching specialists in medical imaging and software coding. Nevertheless, even in these impressive domains, AI functions most safely under human oversight, since unexpected real-world edge cases still expose brittle algorithmic errors.\n\nUltimately, artificial intelligence is far more likely to augment human capability than to replace it. By handling repetitive analysis at scale, machines can free humans to focus on ethical judgment, interpersonal care, and original thinking.",
      modelStructuralNotesFa: [
        "Thesis دقیق همراه با Hedging (is unlikely to substitute).",
        "دو استدلال منسجم در بدنه ۱ (همدلی/مسئولیت اخلاقی و خلاقیت مبتنی بر تجربه زیسته) + دیدگاه مخالف و پاسخ دقیق با Admittedly / Nevertheless در بدنه ۲.",
        "۱۹۵ کلمه رسمی، متعادل و کاملاً در تراز B2.",
      ],
    },
  },
  {
    id: "b2-02-privacy-in-digital-age",
    level: "B2",
    topicNumber: 2,
    titleEn: "Privacy in the Digital Age",
    titleFa: "حریم خصوصی در عصر دیجیتال",
    genreFa: "مقاله مسئله و راه‌حل (Problem–Solution Essay)",
    durationMinutes: 50,
    minWords: 190,
    maxWords: 220,
    taskFa: "آیا حفظ حریم خصوصی در عصر دیجیتال هنوز امکان‌پذیر است؟",
    taskPromptEn: "Is preserving privacy still possible in the digital age? Write an essay (~200 words) introducing the issue, explaining threats, and proposing concrete solutions.",
    ideaGeneration: {
      instructionFa: "جمع‌آوری داده، نظارت آنلاین، شبکه‌های اجتماعی، امنیت و آزادی فردی را بررسی کن.",
      guidingQuestionsEn: [
        "How is personal data routinely collected by apps, websites, and smart devices?",
        "What is the difference between privacy, security, and personal data?",
        "Why do people often surrender privacy voluntarily for convenience?",
        "What realistic legal and personal measures can still protect privacy?",
      ],
      starterChips: ["data harvesting", "targeted advertising", "informed consent", "strict data legislation", "end-to-end encryption", "digital literacy"],
    },
    planning: {
      instructionFa: "مسئله را معرفی کن، عوامل تهدیدکننده را توضیح بده و راه‌حل‌های احتمالی ارائه کن.",
      structureNoteFa: "مقدمه با موضع واقع‌بینانه (حفظ کامل سخت است اما حفاظت معنادار ممکن است) ← بدنه ۱ تهدیدها ← بدنه ۲ راه‌حل‌های قانونی و فردی ← نتیجه‌گیری.",
      outlineFields: [
        { id: "intro", labelEn: "Introduction & Stance", labelFa: "معرفی مسئله و موضع", placeholderEn: "Although complete anonymity is rare today, meaningful digital privacy remains achievable with strong safeguards." },
        { id: "threats", labelEn: "Body 1: Key Threats", labelFa: "بدنه ۱: عوامل تهدیدکننده حریم خصوصی", placeholderEn: "Personal data is constantly harvested through tracking cookies, social media habits, and vague privacy agreements." },
        { id: "solutions", labelEn: "Body 2: Practical Solutions", labelFa: "بدنه ۲: راه‌حل‌های قانونی و فردی", placeholderEn: "Governments must enforce strict data-protection laws, while users should adopt encryption and limit app permissions." },
        { id: "conclusion", labelEn: "Conclusion", labelFa: "نتیجه‌گیری منطقی", placeholderEn: "Privacy is not dead, provided that regulation and digital awareness evolve alongside technology." },
      ],
    },
    firstDraft: {
      instructionFa: "یک essay حدود ۲۰۰ کلمه‌ای بنویس.",
      draftTipFa: "بین حریم خصوصی (privacy)، امنیت سایبری (security) و داده‌های شخصی (personal data) دقت مفهومی داشته باش.",
    },
    languageDevelopment: {
      instructionFa: "از passive constructions، conditional sentences، nominalisation و واژگان حقوقی و فناوری استفاده کن.",
      registerNoteFa: "لحن رسمی و حقوقی-تحلیلی با پرهیز از ترس‌افکنی یا تعمیم‌های بی‌سند.",
      vocabItems: [
        { phrase: "data collection / harvesting", meaningFa: "جمع‌آوری گسترده داده", exampleEn: "Unchecked data collection erodes public trust." },
        { phrase: "informed consent", meaningFa: "رضایت آگاهانه", exampleEn: "Companies should obtain clear informed consent before tracking users." },
        { phrase: "regulatory framework", meaningFa: "چارچوب قانونی و نظارتی", exampleEn: "A strict regulatory framework can curb corporate misuse." },
        { phrase: "digital footprint", meaningFa: "ردپای دیجیتال", exampleEn: "Every search and purchase expands a person's digital footprint." },
        { phrase: "end-to-end encryption", meaningFa: "رمزنگاری سرتاسری", exampleEn: "Messaging platforms rely on end-to-end encryption to protect security." },
      ],
      grammarFocus: [
        { pattern: "Passive constructions: is continuously tracked, must be regulated, are sold to", noteFa: "تمرکز روی فرآیندها و سیستم‌ها در نگارش رسمی." },
        { pattern: "Conditionals: Unless governments enforce..., Provided that users...", noteFa: "بیان شرط‌های تحقق راه‌حل‌ها." },
        { pattern: "Nominalisation: collect -> collection, regulate -> regulation, protect -> protection", noteFa: "ارتقای سبک از محاوره‌ای به نیمه‌آکادمیک B2." },
      ],
      cohesiveDevices: ["While", "Consequently", "To address this", "Provided that", "In conclusion"],
    },
    editing: {
      instructionFa: "تفاوت privacy، security و personal data را درست رعایت کن و از تعمیم‌های بی‌پشتوانه بپرهیز.",
      checklistFa: [
        "تفاوت privacy (کنترل بر دیده شدن)، security (محافظت فنی از نفوذ) و personal data (اطلاعات فردی) دقیق رعایت شده است.",
        "از Passive، جملات شرطی و Nominalisation به‌صورت طبیعی استفاده کرده‌ام.",
        "راه‌حل‌ها مشخص و عملی هستند (قانون‌گذاری + اقدام فردی).",
        "طول مقاله حدود ۲۰۰ کلمه و بدون تعمیم افراطی است.",
      ],
    },
    finalWriting: {
      instructionFa: "مقاله‌ای با راه‌حل‌های مشخص و نتیجه‌گیری منطقی بنویس.",
      modelAnswerEn:
        "In an era of smartphones and cloud services, many people question whether digital privacy still exists. Although total online anonymity has become rare, meaningful protection of personal privacy remains possible if both institutions and individuals take deliberate action.\n\nThe primary threat comes from the silent, large-scale collection of personal data. Whenever users browse websites or accept lengthy app permissions, their location, habits, and preferences are routinely tracked and monetised for targeted advertising. Even when strong technical security prevents external hackers from stealing accounts, commercial surveillance still erodes individual autonomy.\n\nTo address this challenge, coordinated solutions are required. First, governments must enforce strict regulatory frameworks—similar to modern data-protection laws—that limit unnecessary data retention and require genuine informed consent. Second, citizens should build stronger digital habits by using end-to-end encryption, reviewing app permissions, and minimizing the personal details they share publicly.\n\nIn conclusion, digital privacy has been weakened, yet it is not lost. Provided that enforceable legislation is paired with informed public awareness, individuals can still enjoy modern convenience without sacrificing control over their personal lives.",
      modelStructuralNotesFa: [
        "تفکیک دقیق بین personal data، technical security و individual privacy در بدنه ۱.",
        "کاربرد استادانه Passive (are routinely tracked, has been weakened)، Nominalisation (collection, retention, legislation) و Conditional (Provided that).",
        "۱۹۵ کلمه با دو لایه راه‌حل روشن و نتیجه‌گیری منطقی.",
      ],
    },
  },
  {
    id: "b2-03-consumerism-and-happiness",
    level: "B2",
    topicNumber: 3,
    titleEn: "Consumerism and Happiness",
    titleFa: "مصرف‌گرایی و خوشبختی",
    genreFa: "مقاله تحلیلی-استدلالی (Opinion Essay)",
    durationMinutes: 50,
    minWords: 200,
    maxWords: 230,
    taskFa: "آیا خرید بیشتر باعث خوشبختی بیشتر می‌شود؟",
    taskPromptEn: "Does buying more things lead to greater happiness? Write an opinion essay (200–230 words) defending a central claim with two developed reasons and examples.",
    ideaGeneration: {
      instructionFa: "مصرف‌گرایی، رضایت کوتاه‌مدت، نیازهای واقعی، فشار اجتماعی و سلامت روان را بررسی کن.",
      guidingQuestionsEn: [
        "Up to what point does material comfort genuinely improve well-being?",
        "Why does the excitement of buying non-essential goods fade so quickly?",
        "How does social comparison or advertising fuel endless dissatisfaction?",
        "What contributes more reliably to long-term happiness than possessions?",
      ],
      starterChips: ["basic material needs", "short-lived satisfaction", "hedonic treadmill", "social comparison", "financial stress", "meaningful relationships"],
    },
    planning: {
      instructionFa: "یک ادعای اصلی انتخاب کن و آن را با دو دلیل و مثال پشتیبانی کن.",
      structureNoteFa: "مقدمه با تفکیک نیاز پایه از مصرف‌گرایی ← دلیل ۱ (ماهیت کوتاه‌مدت رضایت خرید + مثال) ← دلیل ۲ (فشار اجتماعی و استرس مالی + مثال) ← نتیجه‌گیری تحلیلی.",
      outlineFields: [
        { id: "claim", labelEn: "Introduction & Central Claim", labelFa: "مقدمه و ادعای اصلی", placeholderEn: "Once basic needs are met, excessive consumption rarely generates lasting happiness." },
        { id: "reason1", labelEn: "Reason 1: Short-Lived Satisfaction", labelFa: "دلیل ۱: ناپایداری لذت خرید + مثال", placeholderEn: "Material purchases offer temporary excitement that quickly fades as consumers adapt to owning them." },
        { id: "reason2", labelEn: "Reason 2: Social Pressure & Financial Anxiety", labelFa: "دلیل ۲: مقایسه اجتماعی و فشار مالی + مثال", placeholderEn: "Constant exposure to luxury trends fosters envy and debt rather than genuine contentment." },
        { id: "conclusion", labelEn: "Analytical Conclusion", labelFa: "نتیجه‌گیری تحلیلی", placeholderEn: "True happiness grows from health, purpose, and connection—not overflowing closets." },
      ],
    },
    firstDraft: {
      instructionFa: "یک متن ۲۰۰ تا ۲۳۰ کلمه‌ای بنویس.",
      draftTipFa: "بین «خوشبختی پایدار (lasting happiness)» و «رضایت لحظه‌ای (temporary satisfaction)» تمایز بگذار.",
    },
    languageDevelopment: {
      instructionFa: "روی abstract nouns، contrast، cause and effect و واژگان آکادمیک تمرکز کن.",
      registerNoteFa: "لحن تحلیلی، دقیق و بدون شعارزدگی اخلاقی.",
      vocabItems: [
        { phrase: "material possessions", meaningFa: "دارایی‌های مادی", exampleEn: "Material possessions rarely cure emotional loneliness." },
        { phrase: "fleeting / short-lived satisfaction", meaningFa: "رضایت گذرا و کوتاه‌مدت", exampleEn: "Upgrading gadgets every year provides only fleeting satisfaction." },
        { phrase: "long-term well-being", meaningFa: "بهزیستی و خوشبختی بلندمدت", exampleEn: "Strong friendships correlate closely with long-term well-being." },
        { phrase: "status anxiety", meaningFa: "اضطراب جایگاه اجتماعی", exampleEn: "Aggressive advertising amplifies status anxiety." },
        { phrase: "financial strain", meaningFa: "فشار مالی", exampleEn: "Unnecessary debt causes chronic financial strain." },
      ],
      grammarFocus: [
        { pattern: "Abstract nouns: fulfilment, contentment, autonomy, consumption, anxiety", noteFa: "استفاده از اسامی انتزاعی دقیق برای بیان مفاهیم روانشناختی و اجتماعی." },
        { pattern: "Contrast structures: Whereas..., Rather than..., Unlike...", noteFa: "مقایسه رضایت کوتاه‌مدت با خوشبختی پایدار." },
        { pattern: "Cause & effect: breed, foster, stem from, give rise to", noteFa: "افعال آکادمیک بیان علت و معلول." },
      ],
      cohesiveDevices: ["Undoubtedly", "However", "Firstly", "Furthermore", "Rather than", "In essence"],
    },
    editing: {
      instructionFa: "بررسی کن که مفاهیم happiness و satisfaction را با هم اشتباه نگرفته باشی.",
      checklistFa: [
        "تفاوت میان satisfaction (رضایت لحظه‌ای از خرید) و happiness (خوشبختی و رضایت عمیق زندگی) روشن است.",
        "ادعای اصلی با دو دلیل مستقل و مثال‌های مشخص پشتیبانی شده است.",
        "از واژگان انتزاعی و ساختارهای تقابل (whereas, rather than) دقیق استفاده کرده‌ام.",
        "طول متن بین ۲۰۰ تا ۲۳۰ کلمه است.",
      ],
    },
    finalWriting: {
      instructionFa: "مقاله را با یک نتیجه‌گیری تحلیلی بازنویسی کن.",
      modelAnswerEn:
        "Modern advertising frequently equates owning more goods with living a better life. Undoubtedly, adequate income is essential to satisfy basic needs such as housing, nutrition, and healthcare. Beyond that threshold, however, accumulating material possessions rarely translates into lasting happiness.\n\nFirstly, buying non-essential items usually produces only fleeting satisfaction rather than enduring fulfilment. When someone purchases the latest smartphone or designer watch, the initial thrill fades within weeks as the object becomes ordinary. Consequently, consumers feel compelled to chase the next upgrade in a repetitive cycle that never brings permanent peace of mind.\n\nFurthermore, a consumerist mindset often undermines mental health through social comparison and financial strain. Because marketing campaigns constantly showcase idealised lifestyles, individuals begin measuring their self-worth by what they own. For instance, people who borrow money to afford luxury trends frequently experience chronic stress, which actively erodes their daily well-being.\n\nIn essence, while material comfort removes hardship, true happiness stems from meaningful relationships, personal purpose, and mental calm. Distinguishing short-lived consumer satisfaction from genuine fulfilment allows people to invest their time and money in experiences that truly enrich life.",
      modelStructuralNotesFa: [
        "تفکیک دقیق نیازهای پایه از مصرف‌گرایی و همچنین تفکیک دقیق fleeting satisfaction از enduring happiness/fulfilment.",
        "دو دلیل مستحکم همراه با مثال ملموس (گوشی/ساعت جدید و قرض برای خرید لوکس).",
        "۲۰۲ کلمه با واژگان انتزاعی دقیق و نتیجه‌گیری تحلیلی.",
      ],
    },
  },
  {
    id: "b2-04-changing-nature-of-work",
    level: "B2",
    topicNumber: 4,
    titleEn: "The Changing Nature of Work",
    titleFa: "ماهیت متغیر کار و اشتغال",
    genreFa: "مقاله تحلیل فرصت‌ها و چالش‌ها",
    durationMinutes: 50,
    minWords: 200,
    maxWords: 230,
    taskFa: "فناوری چگونه ماهیت کار و اشتغال را تغییر می‌دهد؟",
    taskPromptEn: "How is technology changing the nature of work and employment? Write an essay (200–230 words) examining both opportunities and negative consequences.",
    ideaGeneration: {
      instructionFa: "دورکاری، اتوماسیون، مشاغل جدید، بیکاری و مهارت‌های آینده را بررسی کن.",
      guidingQuestionsEn: [
        "How have remote work and digital tools created new flexibility and careers?",
        "Which routine jobs are most vulnerable to automation?",
        "What new challenges (burnout, blurred boundaries, skill gaps) arise from digital work?",
        "How must workers and education systems adapt?",
      ],
      starterChips: ["remote and hybrid work", "routine automation", "lifelong reskilling", "global talent pool", "job displacement", "work-life boundaries"],
    },
    planning: {
      instructionFa: "تغییرات را به فرصت‌ها و چالش‌ها تقسیم کن و موضع خودت را مشخص کن.",
      structureNoteFa: "مقدمه و موضع ← بدنه ۱ فرصت‌ها (انعطاف‌پذیری، مشاغل جدید) ← بدنه ۲ چالش‌ها (اتوماسیون، شکاف مهارتی، فرسودگی) ← نتیجه‌گیری راهبردی.",
      outlineFields: [
        { id: "intro", labelEn: "Introduction & Thesis", labelFa: "مقدمه و موضع درباره تحول بازار کار", placeholderEn: "Technological innovation is reshaping workplaces, offering remarkable flexibility while disrupting traditional career stability." },
        { id: "opportunities", labelEn: "Body 1: Opportunities", labelFa: "بدنه ۱: فرصت‌ها (دورکاری و مشاغل جدید)", placeholderEn: "Remote collaboration allows professionals to access global markets, while new roles in data and green tech are emerging." },
        { id: "challenges", labelEn: "Body 2: Challenges & Risks", labelFa: "بدنه ۲: چالش‌ها (اتوماسیون و شکاف مهارتی)", placeholderEn: "At the same time, repetitive tasks are being automated, putting less-skilled workers at risk if retraining is unavailable." },
        { id: "conclusion", labelEn: "Conclusion", labelFa: "نتیجه‌گیری متعادل", placeholderEn: "Adaptability and continuous reskilling will determine who benefits from the modern economy." },
      ],
    },
    firstDraft: {
      instructionFa: "یک متن ۲۰۰ تا ۲۳۰ کلمه‌ای بنویس.",
      draftTipFa: "رابطه فناوری و بازار کار را دقیق توضیح بده و از پیش‌بینی‌های قطعی مثل «همه مشاغل نابود می‌شوند» دوری کن.",
    },
    languageDevelopment: {
      instructionFa: "از future forms، passive voice، conditionals و واژگان بازار کار استفاده کن.",
      registerNoteFa: "لحن رسمی، واقع‌بینانه و حرفه‌ای (Labour market analysis).",
      vocabItems: [
        { phrase: "job displacement", meaningFa: "جابجایی یا حذف برخی مشاغل", exampleEn: "Automation may cause temporary job displacement in manufacturing." },
        { phrase: "lifelong reskilling", meaningFa: "بازآموزی مهارتی مادام‌العمر", exampleEn: "Rapid change makes lifelong reskilling indispensable." },
        { phrase: "work-life boundaries", meaningFa: "مرز بین کار و زندگی شخصی", exampleEn: "Remote work can blur healthy work-life boundaries." },
        { phrase: "labour market", meaningFa: "بازار کار", exampleEn: "Digital fluency is increasingly rewarded in the labour market." },
        { phrase: "repetitive tasks", meaningFa: "وظایف تکراری و روتین", exampleEn: "Software now handles many repetitive administrative tasks." },
      ],
      grammarFocus: [
        { pattern: "Future forms: will increasingly require, is likely to reshape", noteFa: "بیان روندهای آینده بازار کار با دقت و احتیاط." },
        { pattern: "Passive voice: are being automated, can be performed remotely", noteFa: "توصیف تحولات ساختاری مشاغل." },
        { pattern: "Conditionals: If employers invest in retraining..., Unless workers adapt...", noteFa: "نشان دادن شرط مدیریت پیامدهای منفی." },
      ],
      cohesiveDevices: ["On the positive side", "At the same time", "However", "Unless", "In conclusion"],
    },
    editing: {
      instructionFa: "رابطه میان فناوری و تغییرات شغلی را دقیق توضیح بده؛ از پیش‌بینی‌های قطعی و بدون دلیل پرهیز کن.",
      checklistFa: [
        "هم فرصت‌ها و هم چالش‌ها با توضیحات دقیق (نه ادعاهای کلی) بررسی شده‌اند.",
        "پیش‌بینی‌ها محتاطانه و مستدل هستند (likely to, may, could).",
        "از ساختارهای Future، Passive و Conditional به‌درستی استفاده شده است.",
        "طول متن بین ۲۰۰ تا ۲۳۰ کلمه است.",
      ],
    },
    finalWriting: {
      instructionFa: "مقاله‌ای بنویس که هم فرصتها و هم پیامدهای منفی را بررسی کند.",
      modelAnswerEn:
        "Digital technology and automation are fundamentally reshaping how modern work is organised. While these innovations unlock unprecedented flexibility and new industries, they also introduce significant economic and psychological challenges that require careful management.\n\nOn the positive side, digital connectivity has expanded career possibilities. Because many knowledge-based roles can now be performed remotely, professionals are no longer restricted to local job markets, and parents or people in smaller towns can participate more easily in the global economy. Furthermore, technological growth continues to create entirely new fields, from cybersecurity to renewable-energy engineering, while relieving employees of tedious, repetitive tasks.\n\nAt the same time, the disruption carries serious risks. Routine clerical and manufacturing positions are increasingly being automated, which could lead to job displacement if affected workers lack affordable retraining. Even among remote professionals, constant connectivity often blurs work-life boundaries and increases the risk of burnout.\n\nIn conclusion, technology is neither purely beneficial nor purely destructive for employment. If governments and employers invest in lifelong reskilling and fair workplace protections, societies will be far better positioned to capture the opportunities of modern work while cushioning its negative effects.",
      modelStructuralNotesFa: [
        "تحلیل هم‌زمان فرصت‌ها (دورکاری، بازار جهانی، مشاغل نو) و چالش‌ها (اتوماسیون مشاغل روتین، شکاف بازآموزی، فرسودگی).",
        "استفاده دقیق از Passive (can be performed, are being automated)، Conditional (If governments... will be) و لحن غیرقطعی.",
        "۱۹۸ کلمه با ساختار استاندارد B2.",
      ],
    },
  },
  {
    id: "b2-05-freedom-of-speech-misinformation",
    level: "B2",
    topicNumber: 5,
    titleEn: "Freedom of Speech and Misinformation",
    titleFa: "آزادی بیان و اطلاعات نادرست",
    genreFa: "مقاله استدلالی پیچیده (Balanced Discussion Essay)",
    durationMinutes: 50,
    minWords: 220,
    maxWords: 250,
    taskFa: "آیا آزادی بیان باید محدودیت داشته باشد؟",
    taskPromptEn: "Should freedom of speech have limits? Write a balanced essay (220–250 words) weighing both sides and defining clear criteria for limits.",
    ideaGeneration: {
      instructionFa: "آزادی بیان، مسئولیت اجتماعی، اطلاعات نادرست، سانسور و آسیب اجتماعی را بررسی کن.",
      guidingQuestionsEn: [
        "Why is freedom of speech essential for democracy, science, and accountability?",
        "How does protected opinion differ from deliberate misinformation or incitement to harm?",
        "What is the danger of giving governments broad power to censor speech?",
        "What clear, transparent criteria should define acceptable limits?",
      ],
      starterChips: ["cornerstone of democracy", "incitement to violence", "public health harm", "risk of censorship", "transparent legal standards", "media literacy"],
    },
    planning: {
      instructionFa: "موضع خود را مشخص کن، استدلال‌های موافق و مخالف را بسنج و معیار محدودیت را توضیح بده.",
      structureNoteFa: "مقدمه و Thesis ← بدنه ۱ اهمیت آزادی بیان و خطر سانسور ← بدنه ۲ ضرورت محدودیت‌های دقیق برای آسیب عینی (نه اختلاف نظر) + معیارها ← نتیجه‌گیری.",
      outlineFields: [
        { id: "thesis", labelEn: "Introduction & Thesis", labelFa: "مقدمه و موضع دقیق", placeholderEn: "While freedom of speech is vital to open societies, narrow, transparent limits are necessary to prevent tangible harm." },
        { id: "pro_free", labelEn: "Body 1: Value of Free Speech & Censorship Risk", labelFa: "بدنه ۱: ارزش آزادی بیان و خطر سوءاستفاده از سانسور", placeholderEn: "Open debate enables citizens to challenge injustice; overly broad restrictions risk silencing legitimate criticism." },
        { id: "limits", labelEn: "Body 2: Justified Limits & Clear Criteria", labelFa: "بدنه ۲: معیارهای منطقی محدودیت (آسیب و تحریک)", placeholderEn: "However, speech that directly incites violence, fraud, or dangerous medical falsehoods crosses into social harm." },
        { id: "conclusion", labelEn: "Balanced Conclusion", labelFa: "نتیجه‌گیری متعادل", placeholderEn: "Limits must remain strictly defined by law and paired with public media literacy rather than arbitrary censorship." },
      ],
    },
    firstDraft: {
      instructionFa: "یک essay حدود ۲۲۰ تا ۲۵۰ کلمه‌ای بنویس.",
      draftTipFa: "بین «ابراز نظر متفاوت»، «انتشار اطلاعات نادرست» و «تحریک به آسیب» تفاوت مفهومی دقیق قائل شو.",
    },
    languageDevelopment: {
      instructionFa: "از complex clauses، concessive structures، precise vocabulary و hedging استفاده کن.",
      registerNoteFa: "لحن رسمی، حقوقی-اخلاقی و کاملاً متعادل.",
      vocabItems: [
        { phrase: "tangible harm", meaningFa: "آسیب عینی و ملموس", exampleEn: "Legal restrictions should target speech that causes tangible harm." },
        { phrase: "incitement to violence", meaningFa: "تحریک به خشونت", exampleEn: "Most legal systems distinguish opinion from incitement to violence." },
        { phrase: "arbitrary censorship", meaningFa: "سانسور سلیقه‌ای", exampleEn: "Vague laws can easily turn into arbitrary censorship." },
        { phrase: "media literacy", meaningFa: "سواد رسانه‌ای", exampleEn: "Strengthening media literacy reduces the reach of false rumours." },
        { phrase: "deliberate disinformation", meaningFa: "اطلاعات نادرست عمدی", exampleEn: "Deliberate disinformation during crises endangers public safety." },
      ],
      grammarFocus: [
        { pattern: "Concessive structures: Even though..., Much as..., While it is vital that...", noteFa: "ایجاد توازن میان دو ارزش مهم (آزادی و مسئولیت اجتماعی)." },
        { pattern: "Complex relative & noun clauses: What makes censorship risky is that...", noteFa: "ارائه استدلال‌های دقیق و چندلایه در سطح B2." },
        { pattern: "Precise modals & hedging: ought to be restricted only when, may otherwise enable", noteFa: "پرهیز از افراط در هر دو جهت." },
      ],
      cohesiveDevices: ["Even though", "However", "Crucially", "At the same time", "Ultimately"],
    },
    editing: {
      instructionFa: "بررسی کن که آزادی بیان، انتشار اطلاعات نادرست و تحریک به آسیب را از نظر مفهومی تفکیک کرده باشی.",
      checklistFa: [
        "سه مفهوم آزادی بیان، اطلاعات نادرست و تحریک به آسیب به‌وضوح از هم تفکیک شده‌اند.",
        "معیار مشخص و منطقی برای محدودیت (آسیب مستقیم و قانون شفاف) تعریف شده است.",
        "هر دو طرف بحث (ارزش آزادی بیان و ضرورت مسئولیت اجتماعی) منصفانه سنجیده شده‌اند.",
        "طول مقاله بین ۲۲۰ تا ۲۵۰ کلمه است.",
      ],
    },
    finalWriting: {
      instructionFa: "مقاله‌ای متعادل بنویس که موضع مشخص و معیارهای منطقی داشته باشد.",
      modelAnswerEn:
        "Freedom of speech is widely regarded as a cornerstone of open and accountable societies, yet the rapid spread of online falsehoods has renewed debate over whether expression should ever be restricted. While broad protection for open debate is indispensable, narrow and clearly defined limits are justified when speech causes direct, tangible harm.\n\nProponents of unrestricted expression rightly warn that giving authorities sweeping power to police ideas invites arbitrary censorship. Throughout history, unpopular political or scientific views were often dismissed as dangerous before later proving valuable. Even when individuals voice misguided opinions, open discussion and public education are generally healthier remedies than state suppression.\n\nCrucially, however, expressing a controversial opinion is fundamentally different from inciting violence, committing fraud, or spreading deliberate medical disinformation during a public crisis. When false claims directly endanger lives or provoke hatred against vulnerable groups, freedom of expression collides with the rights and safety of others. In such cases, restrictions ought to apply—provided that they rely on transparent legal standards, independent courts, and demonstrable harm rather than political convenience.\n\nUltimately, healthy societies must protect vigorous debate while refusing to treat harmful incitement as protected speech. Combining strict, narrow legal boundaries with stronger media literacy offers the most balanced way to defend both liberty and social responsibility.",
      modelStructuralNotesFa: [
        "تفکیک مفهومی دقیق میان unpopular opinions (باید آزاد بماند)، deliberate disinformation و inciting violence (قابل محدودسازی با معیار قانونی).",
        "ارائه معیارهای روشن محدودیت (transparent legal standards, independent courts, demonstrable harm).",
        "۲۲۷ کلمه با ساختارهای concessive و واژگان دقیق سطح B2.",
      ],
    },
  },
];
