import type { ReadingSession } from "./types";

export const B1_B2_READING_SESSIONS: ReadingSession[] = [
  // ==================== B1 – Intermediate ====================
  {
    id: "b1-1-impact-of-social-media",
    level: "B1",
    topicNumber: 1,
    titleEn: "The Impact of Social Media",
    titleFa: "تأثیر شبکه‌های اجتماعی",
    textTypeEn: "Opinion Article",
    textTypeFa: "مقاله تحلیلی-نظری",
    durationMinutes: 40,
    targetWordRangeFa: "۲۵۰ تا ۳۵۰ کلمه",
    passage: {
      titleEn: "Connected Yet Alone? Rethinking Our Social Media Habits",
      subtitleEn: "Opinion Article • CEFR B1",
      paragraphs: [
        "Over the past decade, social media platforms have transformed how billions of people communicate, learn, and follow daily news. Supporters rightly point out that these networks can raise awareness about charity campaigns, connect niche communities, and help small businesses reach new customers. Yet when we look closely at everyday behaviour, it becomes clear that constant digital interaction often has an impact on our mental well-being that we rarely acknowledge.",
        "One major shift involves the quality of personal relationships. While messaging apps allow friends who live in different cities to stay updated, many users now substitute quick reactions and emojis for meaningful face-to-face conversations. Even when families sit in the same room, phones frequently interrupt real dialogue and reduce emotional closeness.",
        "Another subtle challenge is social comparison. Because users are constantly exposed to carefully edited photos of vacations, promotions, and luxury lifestyles, they begin measuring their ordinary lives against other people's highlight reels. Young adults, in particular, may post content mainly to seek approval through likes and follower counts, which ties self-esteem to unpredictable online feedback.",
        "Furthermore, algorithms designed to maximize screen time tend to reward emotional posts over accurate reporting. As a result, sensational headlines spread misinformation far faster than careful corrections can catch up, leaving readers confused and polarized.",
        "The solution is not abandoning social media altogether, which would be unrealistic in a connected economy. Instead, users should adopt intentional habits: turning off non-essential notifications, following educational accounts, setting daily time limits, and protecting screen-free hours for real human conversation. Only when we treat social platforms as tools rather than lifestyles can we enjoy their benefits without paying a heavy psychological price.",
      ],
    },
    preReading: {
      instructionFa: "پیش از خواندن مقاله، به این سؤالات پاسخ بده و پیش‌بینی کن نویسنده چه موضعی خواهد داشت:",
      questions: [
        "How much time do people spend on social media?",
        "Does social media improve communication?",
        "What problems can it create?",
      ],
      predictionPromptFa: "۵ کلمه کلیدی یا فرضیه درباره موضع نویسنده در این مقاله بنویس:",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "مقاله درباره تأثیر شبکه‌های اجتماعی را پیوسته بخوان و ساختار پاراگراف‌ها را تشخیص بده.",
      focusPointsFa: [
        "موضوع اصلی مقاله را مشخص کن.",
        "موضع کلی نویسنده را پیدا کن (کاملاً مخالف، کاملاً موافق یا متعادل و انتقادی؟).",
        "پاراگراف‌های اصلی را به ترتیب شناسایی کن.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال زیر پاسخ بده و سپس برای هر پاراگراف یک عنوان کوتاه انگلیسی بنویس.",
      questions: [
        {
          id: "q1",
          questionEn: "What is the central argument?",
          sampleAnswerEn: "Social media offers real benefits, but unmanaged use harms relationships, self-esteem, and information quality, so users need intentional habits.",
          evidenceQuoteEn: "Only when we treat social platforms as tools rather than lifestyles can we enjoy their benefits without paying a heavy psychological price.",
        },
        {
          id: "q2",
          questionEn: "How does social media influence relationships?",
          sampleAnswerEn: "It replaces meaningful face-to-face conversations with quick reactions and emojis, and interrupts dialogue even when families are together.",
          evidenceQuoteEn: "many users now substitute quick reactions and emojis for meaningful face-to-face conversations. Even when families sit in the same room, phones frequently interrupt real dialogue.",
        },
        {
          id: "q3",
          questionEn: "Why do people compare themselves to others?",
          sampleAnswerEn: "Because they are constantly exposed to edited photos of vacations, promotions, and luxury lifestyles—other people's highlight reels.",
          evidenceQuoteEn: "Because users are constantly exposed to carefully edited photos of vacations, promotions, and luxury lifestyles, they begin measuring their ordinary lives against other people's highlight reels.",
        },
        {
          id: "q4",
          questionEn: "What examples does the writer provide?",
          sampleAnswerEn: "Charity campaigns, small businesses, families using phones in the same room, edited vacation photos, likes/follower counts, and sensational headlines.",
          evidenceQuoteEn: "charity campaigns... phones frequently interrupt real dialogue... carefully edited photos of vacations... sensational headlines spread misinformation.",
        },
        {
          id: "q5",
          questionEn: "What solution does the writer suggest?",
          sampleAnswerEn: "Adopting intentional habits: disabling non-essential notifications, following educational accounts, setting time limits, and keeping screen-free hours.",
          evidenceQuoteEn: "turning off non-essential notifications, following educational accounts, setting daily time limits, and protecting screen-free hours for real human conversation.",
        },
      ],
      extraTaskFa: "برای هر ۵ پاراگراف مقاله یک عنوان کوتاه انگلیسی (Paragraph Heading) بنویس.",
      extraTaskSampleEn: "P1: Benefits vs. Hidden Psychological Cost | P2: Shallow Digital Relationships | P3: Social Comparison & Seeking Approval | P4: Algorithms & Misinformation | P5: Practical Habits for Healthy Use.",
    },
    vocabulary: {
      instructionFa: "پنج عبارت کلیدی زیر را بررسی کن و با هرکدام یک جمله سطح B1 بساز.",
      items: [
        { phrase: "Have an impact on", meaningFa: "تأثیر گذاشتن بر", matchVariants: ["has an impact on", "have an impact on"] },
        { phrase: "Be exposed to", meaningFa: "در معرض قرار گرفتن", matchVariants: ["are constantly exposed to", "exposed to"] },
        { phrase: "Seek approval", meaningFa: "به دنبال تأیید بودن", matchVariants: ["seek approval"] },
        { phrase: "Spread misinformation", meaningFa: "انتشار اطلاعات نادرست", matchVariants: ["spread misinformation"] },
        { phrase: "Raise awareness", meaningFa: "افزایش آگاهی", matchVariants: ["raise awareness"] },
      ],
      grammarFocusTitleFa: "عبارات ربطی، Present Perfect، جملات موصولی (Relative Clauses) و افعال عبارتی",
      grammarFocusPointsFa: [
        "Present Perfect برای روندهای ادامه دار تا امروز: have transformed how billions of people communicate",
        "Relative Clauses: friends who live in different cities / which ties self-esteem to... / that we rarely acknowledge",
        "عبارات ربطی بین پاراگراف‌ها: Yet, While, Furthermore, As a result, Instead",
        "افعال عبارتی: point out, catch up, turn off",
      ],
      grammarMiniGuideFa: "نویسنده در این مقاله با ربط‌دهنده‌هایی مثل Yet، Furthermore و Instead خواننده را مرحله‌به‌مرحله از توصیف مشکل به سوی راه‌حل هدایت می‌کند.",
    },
    criticalReading: {
      instructionFa: "استدلال و بی‌طرفی نویسنده را نقد کن:",
      questions: [
        {
          questionEn: "Is the writer objective or biased?",
          guidanceFa: "نویسنده ابتدا به مزایا اشاره می‌کند، اما چند درصد مقاله را به آسیب‌ها اختصاص داده است؟",
        },
        {
          questionEn: "Are the examples sufficient?",
          guidanceFa: "آیا شواهد پژوهشی یا آماری آورده شده یا صرفاً مشاهدات عمومی است؟",
        },
        {
          questionEn: "Does the conclusion follow logically from the arguments?",
          guidanceFa: "آیا راه‌حل‌های فردی (مثل خاموش کردن اعلان) می‌تواند مشکل الگوریتم‌ها و اطلاعات نادرست را حل کند؟",
        },
        {
          questionEn: "What counterargument could challenge the writer?",
          guidanceFa: "مثلاً اینکه مسئولیت اصلی بر عهده طراحی پلتفرم‌ها و قوانین است نه فقط خودکنترلی کاربران.",
        },
      ],
    },
    retelling: {
      instructionFa: "مقاله را بدون نگاه کردن به متن در ۸ تا ۱۰ جمله خلاصه کن. موضع نویسنده و دو دلیل اصلی او را بیان کن.",
      connectors: ["The author argues that", "First", "Furthermore", "As a result", "To solve this"],
    },
  },
  {
    id: "b1-2-success-failure-personal-growth",
    level: "B1",
    topicNumber: 2,
    titleEn: "Success, Failure and Personal Growth",
    titleFa: "موفقیت، شکست و رشد فردی",
    textTypeEn: "Personal Essay",
    textTypeFa: "جستار شخصی",
    durationMinutes: 40,
    targetWordRangeFa: "۲۵۰ تا ۳۵۰ کلمه",
    passage: {
      titleEn: "What Failing Twice Taught Me About Real Progress",
      subtitleEn: "Personal Essay • CEFR B1",
      paragraphs: [
        "For most of my early twenties, I believed that success meant reaching a major milestone quickly and without visible mistakes. Whenever I watched accomplished musicians or entrepreneurs, I assumed they had simply been born with extraordinary talent. That illusion collapsed three years ago when I applied for a graduate design fellowship I had prepared for over six months—and received a polite rejection email.",
        "Although I felt deeply disappointed at first, reviewing the selection committee's feedback forced me to confront an uncomfortable truth. I had spent weeks polishing minor visual details while ignoring the core research question. Instead of blaming the judges, I decided to take responsibility for my weak preparation. Learning to accept honest criticism proved far harder than working long hours, yet it was the first real turning point in my growth.",
        "Six months later, I submitted a revised portfolio to a smaller studio and faced another rejection. Even though quitting seemed tempting, I noticed something encouraging: my second application had reached the final interview stage. Each attempt had exposed specific gaps in my thinking and pushed me to overcome obstacles I would never have noticed on my own.",
        "Many capable people give up early not because they lack potential, but because they treat a single setback as permanent proof of inability. When we view failure as data rather than a verdict on our identity, we gradually learn from setbacks and develop resilience.",
        "Last autumn, I finally earned a place in an international design programme. Looking back, I now define success less as a spotless record and more as the willingness to keep refining your craft while you pursue a goal. Talent may open a door, but steady reflection after failure is what helps you walk through it.",
      ],
    },
    preReading: {
      instructionFa: "پیش از خواندن جستار، به تعریف خودت از موفقیت و نقش شکست فکر کن:",
      questions: [
        "How do people define success?",
        "Can failure be beneficial?",
        "Is persistence more important than talent?",
      ],
      predictionPromptFa: "۵ کلمه انگلیسی مرتبط با شکست، پشتکار و رشد فردی حدس بزن:",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "مقاله درباره رابطه شکست و رشد فردی را بخوان و تجربه شخصی را از نتیجه‌گیری عمومی جدا کن.",
      focusPointsFa: [
        "هنگام خواندن به تفاوت میان تجربه شخصی نویسنده و نتیجه‌گیری عمومی او توجه کن.",
        "تغییر دیدگاه نویسنده از پاراگراف اول تا پاراگراف آخر را دنبال کن.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال زیر درباره جستار پاسخ بده:",
      questions: [
        {
          id: "q1",
          questionEn: "How does the writer define success?",
          sampleAnswerEn: "Less as a spotless record and more as the willingness to keep refining your craft while pursuing a goal.",
          evidenceQuoteEn: "I now define success less as a spotless record and more as the willingness to keep refining your craft while you pursue a goal.",
        },
        {
          id: "q2",
          questionEn: "What role does failure play?",
          sampleAnswerEn: "Failure acts as data that exposes gaps in thinking and pushes a person to grow and build resilience.",
          evidenceQuoteEn: "Each attempt had exposed specific gaps in my thinking... When we view failure as data rather than a verdict on our identity, we gradually learn from setbacks.",
        },
        {
          id: "q3",
          questionEn: "Which examples support the main argument?",
          sampleAnswerEn: "The writer's first rejection from a graduate design fellowship and a second rejection from a smaller studio where they reached the final interview.",
          evidenceQuoteEn: "when I applied for a graduate design fellowship... and received a polite rejection email. Six months later, I submitted a revised portfolio to a smaller studio and faced another rejection.",
        },
        {
          id: "q4",
          questionEn: "Why do some people give up?",
          sampleAnswerEn: "Because they treat a single setback as permanent proof of their inability rather than useful feedback.",
          evidenceQuoteEn: "Many capable people give up early not because they lack potential, but because they treat a single setback as permanent proof of inability.",
        },
        {
          id: "q5",
          questionEn: "What lessons can readers learn?",
          sampleAnswerEn: "Take responsibility for weak preparation, treat criticism as data, and combine persistence with steady reflection.",
          evidenceQuoteEn: "Talent may open a door, but steady reflection after failure is what helps you walk through it.",
        },
      ],
      extraTaskFa: "تفاوت «تجربه شخصی نویسنده» و «ادعای عمومی او درباره همه انسان‌ها» را در دو جمله بنویس.",
      extraTaskSampleEn: "Personal experience: Failing two design applications helped the writer improve and get accepted later. General claim: Treating failure as data builds resilience for anyone pursuing a goal.",
    },
    vocabulary: {
      instructionFa: "پنج عبارت کلیدی رشد فردی را بررسی کن و با هرکدام جمله بساز.",
      items: [
        { phrase: "Learn from setbacks", meaningFa: "از ناکامی‌ها درس گرفتن", matchVariants: ["learn from setbacks"] },
        { phrase: "Overcome obstacles", meaningFa: "غلبه بر موانع", matchVariants: ["overcome obstacles"] },
        { phrase: "Pursue a goal", meaningFa: "دنبال کردن هدف", matchVariants: ["pursue a goal"] },
        { phrase: "Develop resilience", meaningFa: "تاب‌آوری را تقویت کردن", matchVariants: ["develop resilience"] },
        { phrase: "Take responsibility", meaningFa: "مسئولیت پذیرفتن", matchVariants: ["take responsibility"] },
      ],
      grammarFocusTitleFa: "ساختارهای Gerund و Infinitive، ماضی بعید (Past Perfect) و جملات اعطایی (Concession)",
      grammarFocusPointsFa: [
        "Gerund (فعل ing به‌عنوان اسم): reviewing the feedback, blaming the judges, Learning to accept, quitting",
        "Infinitive (to + فعل): forced me to confront, decided to take responsibility, pushed me to overcome",
        "Past Perfect (had + p.p.) برای اتفاق پیش از گذشته دیگر: had prepared, had spent, had reached, had exposed",
        "Concession (تضاد/اعطا): Although I felt deeply disappointed..., Even though quitting seemed tempting...",
      ],
      grammarMiniGuideFa: "ماضی بعید (had + قسمت سوم فعل) نشان می‌دهد کاری قبل از اتفاق اصلی در گذشته انجام شده بود: I had prepared for six months before I received the rejection.",
    },
    criticalReading: {
      instructionFa: "محدودیت‌های استدلال نویسنده را تحلیل کن:",
      questions: [
        {
          questionEn: "Is the writer generalizing from personal experience?",
          guidanceFa: "آیا تجربه یک فرد در طراحی لزوماً برای همه حوزه‌ها (مثل کسب‌وکار با ریسک مالی بالا) صادق است؟",
        },
        {
          questionEn: "Does the writer distinguish between failure and lack of preparation?",
          guidanceFa: "در پاراگراف دوم نویسنده اعتراف می‌کند آمادگی‌اش ضعیف بوده؛ آیا این دو مفهوم در ادامه جدا مانده‌اند؟",
        },
        {
          questionEn: "Can persistence sometimes be harmful?",
          guidanceFa: "چه زمانی پافشاری روی یک هدف اشتباه باعث اتلاف زمان یا فرسودگی می‌شود؟",
        },
      ],
    },
    retelling: {
      instructionFa: "استدلال اصلی مقاله را بدون نگاه کردن به متن خلاصه کن و یک مثال مخالف برای آن ارائه بده.",
      connectors: ["Although", "At first", "However", "On the other hand"],
    },
  },
  {
    id: "b1-3-future-of-education",
    level: "B1",
    topicNumber: 3,
    titleEn: "The Future of Education",
    titleFa: "آینده آموزش و نقش فناوری",
    textTypeEn: "Analytical Article",
    textTypeFa: "مقاله تحلیلی",
    durationMinutes: 40,
    targetWordRangeFa: "۲۵۰ تا ۳۵۰ کلمه",
    passage: {
      titleEn: "Classrooms of Tomorrow: How Technology Is Reshaping Learning",
      subtitleEn: "Analytical Article • CEFR B1",
      paragraphs: [
        "For more than a century, formal education followed a standardized factory model: thirty students sat in rows, read the same textbook at the same speed, and memorized facts for identical exams. Today, rapid digital innovation is forcing schools and universities to adapt to change faster than at any point in modern history.",
        "One of the most promising shifts is personalized learning. Adaptive software and AI tutors can analyze a student's answers in real time, identify weak areas, and adjust the difficulty of exercises automatically. A learner who struggles with algebra can receive extra step-by-step practice, while a classmate who masters the topic quickly can move ahead without feeling bored. When used thoughtfully, these tools can significantly improve educational outcomes.",
        "At the same time, simply owning powerful tablets or AI platforms will not guarantee deeper understanding. Because basic facts can now be searched in seconds, memorization alone is no longer enough. Schools must help students acquire knowledge actively and develop critical thinking so they can question unreliable sources, collaborate on complex problems, and make ethical judgments.",
        "This shift also raises important limitations. Not all families have reliable internet access or quiet study spaces, which means poorly planned technology policies could widen the gap between wealthy and underfunded schools. Moreover, automated systems cannot sense a student's anxiety, spark curiosity through humor, or model empathy.",
        "Consequently, teachers will not be replaced by algorithms; instead, their role is evolving from information lecturers into mentors and learning coaches. Over the next decade, the most successful classrooms are likely to blend smart digital tools with strong human guidance.",
      ],
    },
    preReading: {
      instructionFa: "پیش از خواندن مقاله، درباره آینده مدرسه، معلمان و هوش مصنوعی فکر کن:",
      questions: [
        "Will AI change the role of teachers?",
        "Is memorization still important?",
        "What skills should modern education develop?",
      ],
      predictionPromptFa: "۵ کلمه انگلیسی مرتبط با آینده آموزش و فناوری حدس بزن:",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "مقاله درباره آینده آموزش و نقش فناوری را بخوان و تغییرات کلیدی را تشخیص بده.",
      focusPointsFa: [
        "مدل سنتی آموزش را با مدل جدید مقایسه کن.",
        "ببین نویسنده چه نقشی برای معلم در آینده پیش‌بینی می‌کند.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال زیر درباره مقاله پاسخ بده:",
      questions: [
        {
          id: "q1",
          questionEn: "What changes are taking place in education?",
          sampleAnswerEn: "Education is moving away from a standardized factory model toward adaptive digital tools, personalized learning, and active skill development.",
          evidenceQuoteEn: "formal education followed a standardized factory model... Today, rapid digital innovation is forcing schools and universities to adapt to change.",
        },
        {
          id: "q2",
          questionEn: "How can technology personalize learning?",
          sampleAnswerEn: "Adaptive software and AI tutors analyze answers in real time, detect weak areas, and automatically adjust exercise difficulty.",
          evidenceQuoteEn: "Adaptive software and AI tutors can analyze a student's answers in real time, identify weak areas, and adjust the difficulty of exercises automatically.",
        },
        {
          id: "q3",
          questionEn: "What limitations are discussed?",
          sampleAnswerEn: "Unequal internet access and study spaces can widen inequality, and automated systems lack emotional awareness, humor, and empathy.",
          evidenceQuoteEn: "Not all families have reliable internet access or quiet study spaces... Moreover, automated systems cannot sense a student's anxiety... or model empathy.",
        },
        {
          id: "q4",
          questionEn: "What is the teacher's changing role?",
          sampleAnswerEn: "Teachers are shifting from information lecturers into mentors and learning coaches.",
          evidenceQuoteEn: "teachers will not be replaced by algorithms; instead, their role is evolving from information lecturers into mentors and learning coaches.",
        },
        {
          id: "q5",
          questionEn: "What future developments are predicted?",
          sampleAnswerEn: "Over the next decade, the most successful classrooms will likely combine smart digital tools with strong human guidance.",
          evidenceQuoteEn: "Over the next decade, the most successful classrooms are likely to blend smart digital tools with strong human guidance.",
        },
      ],
      extraTaskFa: "نقش فناوری و نقش معلم انسانی را در دو ستون کوتاه مقایسه کن.",
      extraTaskSampleEn: "Technology: analyzes answers, adjusts difficulty, offers instant practice. Human teachers: mentor students, notice anxiety, spark curiosity, and model empathy.",
    },
    vocabulary: {
      instructionFa: "پنج عبارت آموزشی زیر را یاد بگیر و برای هرکدام جمله جدید بساز.",
      items: [
        { phrase: "Adapt to change", meaningFa: "سازگار شدن با تغییر", matchVariants: ["adapt to change"] },
        { phrase: "Personalized learning", meaningFa: "یادگیری شخصی‌سازی‌شده", matchVariants: ["personalized learning"] },
        { phrase: "Acquire knowledge", meaningFa: "کسب دانش", matchVariants: ["acquire knowledge"] },
        { phrase: "Develop critical thinking", meaningFa: "توسعه تفکر انتقادی", matchVariants: ["develop critical thinking"] },
        { phrase: "Educational outcomes", meaningFa: "نتایج آموزشی", matchVariants: ["educational outcomes"] },
      ],
      grammarFocusTitleFa: "مجهول (Passive Voice)، افعال مدال، پیش‌بینی آینده و Relative Clauses",
      grammarFocusPointsFa: [
        "Passive Voice با مدال: can now be searched, will not be replaced by algorithms",
        "Future Predictions: will not guarantee, could widen the gap, are likely to blend",
        "Relative Clauses: A learner who struggles with algebra / which means poorly planned policies...",
      ],
      grammarMiniGuideFa: "در مقالات تحلیلی برای پیش‌بینی محتاطانه به‌جای جملات قطعی از are likely to، could و can significantly استفاده می‌شود.",
    },
    criticalReading: {
      instructionFa: "پیش‌بینی‌ها و فرضیه‌های نویسنده را نقد کن:",
      questions: [
        {
          questionEn: "Does the author overestimate technology?",
          guidanceFa: "آیا نرم‌افزارهای تطبیقی همیشه به یادگیری عمیق‌تر منجر می‌شوند یا گاهی باعث وابستگی و تقلب می‌شوند؟",
        },
        {
          questionEn: "Are there practical limitations?",
          guidanceFa: "هزینه آموزش معلمان، حریم خصوصی دانش‌آموزان و بودجه مدارس دولتی چطور؟",
        },
        {
          questionEn: "Is there enough evidence to support the predictions?",
          guidanceFa: "آیا نام مطالعه‌ای یا داده‌ای از مدارس واقعی ذکر شده است؟",
        },
      ],
    },
    retelling: {
      instructionFa: "سه تغییر احتمالی در آینده آموزش را بدون نگاه کردن به متن توضیح بده و اهمیت هرکدام را بیان کن.",
      connectors: ["First", "In addition", "However", "Consequently"],
    },
  },
  {
    id: "b1-4-consumer-behavior",
    level: "B1",
    topicNumber: 4,
    titleEn: "Consumer Behavior",
    titleFa: "رفتار مصرف‌کننده و خرید هیجانی",
    textTypeEn: "Magazine Article",
    textTypeFa: "مقاله مجله‌ای",
    durationMinutes: 40,
    targetWordRangeFa: "۲۵۰ تا ۳۵۰ کلمه",
    passage: {
      titleEn: "Why We Buy Things We Never Planned to Own",
      subtitleEn: "Magazine Article • CEFR B1",
      paragraphs: [
        "Have you ever walked into a supermarket for a bottle of milk and walked out with three extra snacks and a scented candle? Psychologists call this habit impulse buying—making an unplanned purchase driven by emotion rather than genuine need. Studying consumer behavior reveals that our wallets are rarely guided by pure logic.",
        "Every purchasing decision is shaped by subtle environmental triggers. In physical stores, essential items are often placed at the very back so shoppers must pass dozens of colourful displays first. Online shops use similar techniques: one-click checkout buttons, countdown timers, and alerts claiming that 'only two items remain in stock' create a sense of urgency that pushes buyers to act before thinking.",
        "Advertising also plays a powerful role. Rather than listing simple product facts, modern campaigns attach brands to feelings of confidence, belonging, or adventure. Even shoppers who believe they ignore commercials can still be influenced by repeated logos, influencer reviews, and carefully curated social feeds.",
        "Discounts are perhaps the most effective trigger of all. When a jacket is marked down by forty percent, the brain focuses on the money apparently saved rather than the money actually spent. Over time, repeated impulse purchases can create serious financial pressure and fill homes with unused objects.",
        "Fortunately, simple habits can help shoppers make informed choices. If you wait twenty-four hours before buying non-essential items, the emotional urge usually fades. Writing a strict shopping list, unsubscribing from promotional emails, and calculating how many hours of work a product costs are practical strategies that return control to the buyer.",
      ],
    },
    preReading: {
      instructionFa: "درباره تجربه‌های خرید هیجانی و تأثیر تبلیغات و تخفیف‌ها فکر کن:",
      questions: [
        "Why do people buy unnecessary products?",
        "Does advertising influence decisions?",
        "What makes a product attractive?",
      ],
      predictionPromptFa: "۵ کلمه انگلیسی مرتبط با خرید، تبلیغات و تخفیف حدس بزن:",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "مقاله درباره رفتار مصرف‌کنندگان و خریدهای هیجانی را بخوان و عوامل اصلی خرید ناگهانی را بشناس.",
      focusPointsFa: [
        "تعریف impulse buying و تکنیک‌های فروشگاه‌ها را پیدا کن.",
        "راهکارهای کنترل خرید را در پاراگراف آخر ببین.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال زیر درباره رفتار مصرف‌کننده پاسخ بده:",
      questions: [
        {
          id: "q1",
          questionEn: "What is impulse buying?",
          sampleAnswerEn: "Making an unplanned purchase driven by emotion rather than genuine need.",
          evidenceQuoteEn: "impulse buying—making an unplanned purchase driven by emotion rather than genuine need.",
        },
        {
          id: "q2",
          questionEn: "Which factors influence purchasing decisions?",
          sampleAnswerEn: "Store layout, colourful displays, one-click checkouts, countdown timers, scarcity alerts, emotional advertising, and discounts.",
          evidenceQuoteEn: "essential items are often placed at the very back... one-click checkout buttons, countdown timers, and alerts... Advertising... Discounts.",
        },
        {
          id: "q3",
          questionEn: "How does advertising affect consumers?",
          sampleAnswerEn: "It links products to feelings like confidence or belonging, and influences buyers through repeated logos and influencer reviews.",
          evidenceQuoteEn: "modern campaigns attach brands to feelings of confidence, belonging, or adventure... repeated logos, influencer reviews, and carefully curated social feeds.",
        },
        {
          id: "q4",
          questionEn: "Why do discounts encourage spending?",
          sampleAnswerEn: "Because the brain focuses on the money seemingly saved instead of the money actually being spent.",
          evidenceQuoteEn: "the brain focuses on the money apparently saved rather than the money actually spent.",
        },
        {
          id: "q5",
          questionEn: "What strategies can reduce unnecessary purchases?",
          sampleAnswerEn: "Waiting 24 hours before buying, using a shopping list, unsubscribing from promo emails, and calculating cost in work hours.",
          evidenceQuoteEn: "If you wait twenty-four hours... Writing a strict shopping list, unsubscribing from promotional emails, and calculating how many hours of work a product costs.",
        },
      ],
      extraTaskFa: "تفاوت تکنیک‌های فروشگاه‌های فیزیکی و فروشگاه‌های آنلاین را در دو خط بنویس.",
      extraTaskSampleEn: "Physical stores place essentials at the back behind colourful displays; online shops use one-click checkouts, countdown timers, and low-stock alerts.",
    },
    vocabulary: {
      instructionFa: "پنج عبارت کلیدی اقتصاد رفتاری زیر را یاد بگیر و جمله بساز.",
      items: [
        { phrase: "Purchasing decision", meaningFa: "تصمیم خرید", matchVariants: ["purchasing decision"] },
        { phrase: "Consumer behavior", meaningFa: "رفتار مصرف‌کننده", matchVariants: ["consumer behavior"] },
        { phrase: "Be influenced by", meaningFa: "تحت تأثیر قرار گرفتن", matchVariants: ["be influenced by"] },
        { phrase: "Financial pressure", meaningFa: "فشار مالی", matchVariants: ["financial pressure"] },
        { phrase: "Make informed choices", meaningFa: "انتخاب آگاهانه کردن", matchVariants: ["make informed choices"] },
      ],
      grammarFocusTitleFa: "ساختارهای علت و معلول (Cause & Effect)، مجهول و جملات شرطی",
      grammarFocusPointsFa: [
        "Cause & Effect: so shoppers must pass... / create a sense of urgency that pushes buyers...",
        "Passive Voice: is shaped by subtle triggers, are often placed, can still be influenced by, is marked down",
        "Zero/First Conditional: If you wait twenty-four hours..., the emotional urge usually fades.",
      ],
      grammarMiniGuideFa: "در تحلیل علت و معلول از افعال کنشی مانند shape، trigger، push و create و ساختار مجهول (is shaped by / be influenced by) برای نشان دادن تأثیر محیط بر فرد استفاده می‌شود.",
    },
    criticalReading: {
      instructionFa: "منابع و عمومیت مقاله را بسنج:",
      questions: [
        {
          questionEn: "Does the author rely on research or personal observations?",
          guidanceFa: "عبارت Psychologists call و the brain focuses بدون ذکر منبع دقیق، چقدر مستند است؟",
        },
        {
          questionEn: "Are the claims supported?",
          guidanceFa: "آیا مثال‌های ارائه‌شده (مثل تخفیف ۴۰ درصدی) منطقی و قابل‌تجربه هستند؟",
        },
        {
          questionEn: "Is the advice applicable to everyone?",
          guidanceFa: "مثلاً قانون انتظار ۲۴ ساعته برای خریدهای فوری یا اقلام ضروری با تخفیف محدود همیشه کار می‌کند؟",
        },
      ],
    },
    retelling: {
      instructionFa: "فرایند شکل‌گیری یک تصمیم خرید (از محرک تا کنترل خرید) را بدون نگاه کردن به متن از ابتدا تا انتها توضیح بده.",
      connectors: ["First", "Because", "As a result", "However, if you"],
    },
  },
  {
    id: "b1-5-urban-life-modern-cities",
    level: "B1",
    topicNumber: 5,
    titleEn: "Urban Life and Modern Cities",
    titleFa: "زندگی شهری و شهرهای مدرن",
    textTypeEn: "Comparative Article",
    textTypeFa: "مقاله مقایسه‌ای",
    durationMinutes: 40,
    targetWordRangeFa: "۲۵۰ تا ۳۵۰ کلمه",
    passage: {
      titleEn: "Big Cities or Small Towns? Weighing the Trade-Offs of Urbanization",
      subtitleEn: "Comparative Article • CEFR B1",
      paragraphs: [
        "More than half of the world's population now lives in metropolitan areas, and rapid urbanization shows few signs of slowing down. People move to large cities primarily in search of wider career opportunities, specialized universities, and higher salaries. Compared with small towns, major cities also offer richer cultural life—from museums and concerts to international restaurants and diverse professional networks.",
        "In terms of daily convenience, large cities often enjoy stronger public infrastructure, including major hospitals, high-speed rail links, and frequent flights. For ambitious young professionals, being close to leading companies and mentors can accelerate career growth far faster than working in an isolated region.",
        "Nevertheless, urban living comes with serious costs that reduce living standards for many families. Severe traffic congestion wastes hours each week, while rising rents make affordable housing increasingly difficult to find near job centres. Crowded streets, constant noise, and smaller apartments also leave many residents longing for the calmer pace and stronger community ties found in smaller towns.",
        "Rapid city expansion places heavy strain on the environment as well. Dense construction replaces green spaces with concrete, increasing summer heat, energy consumption, and air pollution. Without careful planning, fast-growing megacities struggle to manage water supplies and public waste effectively.",
        "Urban planners argue that the choice does not have to be an extreme one. By expanding clean rail systems, creating neighborhood parks, supporting remote work in medium-sized towns, and building mixed-income housing, governments can make big cities more livable while helping smaller towns remain economically vibrant, connected, and attractive to younger generations.",
      ],
    },
    preReading: {
      instructionFa: "مزایا و چالش‌های زندگی در کلان‌شهرها و شهرهای کوچک را مقایسه کن:",
      questions: [
        "Why do people move to large cities?",
        "What are the disadvantages of urban life?",
        "Are small towns better places to live?",
      ],
      predictionPromptFa: "۵ کلمه انگلیسی مرتبط با شهرنشینی و مقایسه شهر بزرگ و کوچک حدس بزن:",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "مقاله مقایسه‌ای درباره زندگی شهری و شهرهای کوچک را بخوان و دو کفه ترازو را ببین.",
      focusPointsFa: [
        "دلایل مهاجرت به شهرهای بزرگ را از معایب آن تفکیک کن.",
        "به راه‌حل میانه در پاراگراف آخر دقت کن.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال زیر درباره زندگی شهری پاسخ بده:",
      questions: [
        {
          id: "q1",
          questionEn: "Why do people move to cities?",
          sampleAnswerEn: "For wider career opportunities, specialized universities, higher salaries, cultural life, and better infrastructure.",
          evidenceQuoteEn: "People move to large cities primarily in search of wider career opportunities, specialized universities, and higher salaries.",
        },
        {
          id: "q2",
          questionEn: "What economic opportunities are mentioned?",
          sampleAnswerEn: "Wider career opportunities, higher salaries, diverse professional networks, and proximity to leading companies and mentors.",
          evidenceQuoteEn: "wider career opportunities... higher salaries... diverse professional networks... being close to leading companies and mentors can accelerate career growth.",
        },
        {
          id: "q3",
          questionEn: "What problems do urban residents face?",
          sampleAnswerEn: "Severe traffic congestion, rising rents and scarce affordable housing, crowded streets, noise, and smaller apartments.",
          evidenceQuoteEn: "Severe traffic congestion wastes hours each week, while rising rents make affordable housing increasingly difficult to find... Crowded streets, constant noise, and smaller apartments.",
        },
        {
          id: "q4",
          questionEn: "How does urbanization affect the environment?",
          sampleAnswerEn: "Concrete replaces green spaces, increasing summer heat, energy use, air pollution, and pressure on water and waste systems.",
          evidenceQuoteEn: "Dense construction replaces green spaces with concrete, increasing summer heat, energy consumption, and air pollution.",
        },
        {
          id: "q5",
          questionEn: "What solutions are proposed?",
          sampleAnswerEn: "Expanding clean rail systems, creating parks, supporting remote work in mid-sized towns, and building mixed-income housing.",
          evidenceQuoteEn: "By expanding clean rail systems, creating neighborhood parks, supporting remote work in medium-sized towns, and building mixed-income housing...",
        },
      ],
      extraTaskFa: "سه مزیت شهر بزرگ و سه مزیت شهر کوچک را بر اساس متن بنویس.",
      extraTaskSampleEn: "Big cities: jobs/salaries, universities/culture, major hospitals & transit. Small towns: calmer pace, stronger community ties, less congestion & lower housing pressure.",
    },
    vocabulary: {
      instructionFa: "پنج عبارت کلیدی شهرسازی را بررسی کن و با هرکدام جمله بساز.",
      items: [
        { phrase: "Urbanization", meaningFa: "شهرنشینی", matchVariants: ["urbanization"] },
        { phrase: "Living standards", meaningFa: "سطح زندگی", matchVariants: ["living standards"] },
        { phrase: "Traffic congestion", meaningFa: "ترافیک سنگین", matchVariants: ["traffic congestion"] },
        { phrase: "Public infrastructure", meaningFa: "زیرساخت عمومی", matchVariants: ["public infrastructure"] },
        { phrase: "Affordable housing", meaningFa: "مسکن مقرون‌به‌صرفه", matchVariants: ["affordable housing"] },
      ],
      grammarFocusTitleFa: "ساختارهای مقایسه‌ای، Relative Clauses و نشانگرهای گفتمانی (Discourse Markers)",
      grammarFocusPointsFa: [
        "Comparative Structures: Compared with small towns, richer cultural life, far faster than, more livable",
        "Discourse Markers: primarily, In terms of, Nevertheless, as well, while",
        "Relative Clauses: serious costs that reduce living standards / community ties [that are] found in smaller towns",
      ],
      grammarMiniGuideFa: "در مقالات مقایسه‌ای از عباراتی مانند Compared with...، In terms of...، Nevertheless و while برای جابه‌جایی منظم میان دو دیدگاه استفاده می‌شود.",
    },
    criticalReading: {
      instructionFa: "منصفانه بودن مقایسه را بررسی کن:",
      questions: [
        {
          questionEn: "Does the author present both perspectives fairly?",
          guidanceFa: "آیا چالش‌های شهرهای کوچک (مثل کمبود شغل یا خدمات درمانی) به اندازه چالش‌های شهرهای بزرگ توضیح داده شده‌اند؟",
        },
        {
          questionEn: "Which arguments are stronger?",
          guidanceFa: "کدام بخش متن ملموس‌تر و مستدل‌تر است: مزایای اقتصادی یا فشارهای مسکن و محیط‌زیست؟",
        },
        {
          questionEn: "Are the proposed solutions realistic?",
          guidanceFa: "آیا دورکاری برای همه مشاغل (مثل صنعت، درمان و خدمات) امکان‌پذیر است؟",
        },
      ],
    },
    retelling: {
      instructionFa: "دو محیط زندگی (کلان‌شهر و شهر کوچک) را بدون نگاه کردن به متن مقایسه کن و نتیجه‌گیری نویسنده را توضیح بده.",
      connectors: ["Compared with", "In terms of", "Nevertheless", "In conclusion"],
    },
  },

  // ==================== B2 – Upper-Intermediate ====================
  {
    id: "b2-1-ai-and-human-intelligence",
    level: "B2",
    topicNumber: 1,
    titleEn: "Artificial Intelligence and Human Intelligence",
    titleFa: "هوش مصنوعی و هوش انسانی",
    textTypeEn: "Analytical and Argumentative Article",
    textTypeFa: "مقاله تحلیلی و استدلالی",
    durationMinutes: 40,
    targetWordRangeFa: "۴۰۰ تا ۵۵۰ کلمه",
    passage: {
      titleEn: "Beyond Speed: Why Computational Power Is Not Human Understanding",
      subtitleEn: "Analytical and Argumentative Article • CEFR B2",
      paragraphs: [
        "Whenever an artificial intelligence system defeats a grandmaster at chess, passes a medical licensing exam, or generates fluent essays in seconds, headlines routinely declare that machines have matched—or surpassed—the human mind. Yet this popular narrative rests on a narrow definition of intelligence. While modern AI systems demonstrate extraordinary computational efficiency in narrow, pattern-rich domains, they remain fundamentally different from human reasoning, which is grounded in lived experience, social context, and flexible judgment.",
        "To appreciate the distinction, it is useful to examine how each form of intelligence operates. Contemporary machine-learning models excel at detecting statistical regularities across billions of data points. Given a well-defined objective and massive training sets, algorithms can diagnose certain retinal diseases or translate technical documents faster and more consistently than any individual human. However, this impressive performance is largely statistical prediction rather than genuine comprehension. A language model can summarize a treatise on grief without ever having felt loss, and a vision system can misclassify a stop sign simply because a few small stickers alter pixel patterns.",
        "Human cognitive capability, by contrast, is remarkably data-efficient and deeply embodied. A child needs only a handful of examples to recognize a dog in unfamiliar lighting, infer a speaker's sarcasm from a subtle pause, or adapt an old rule to a brand-new moral dilemma. Crucially, human intelligence relies on contextual understanding—the ability to integrate unwritten cultural norms, emotional cues, and common sense when information is incomplete or contradictory. Where formal rules break down, humans can step back and ask whether the goal itself is sensible.",
        "Confusing statistical mastery with human-like judgment carries serious ethical implications. When institutions deploy automated scoring tools in hiring, lending, or criminal sentencing, historical biases embedded in training data may be amplified under an illusion of mathematical neutrality. Because an algorithm cannot take moral accountability for a harmful decision, delegating high-stakes judgment entirely to machines risks eroding human responsibility.",
        "None of this suggests that artificial intelligence should be dismissed; on the contrary, AI is already proving indispensable as an analytical partner. In climate modeling, early cancer screening, and multilingual education, machine systems routinely surface subtle patterns that even dedicated teams of specialists could spend years uncovering manually. The most productive path forward is not to treat machines as replacements for human minds, but as complementary instruments. By pairing algorithmic speed with human empathy, contextual judgment, and ethical oversight, societies can harness the strengths of both forms of intelligence without mistaking calculation for wisdom.",
      ],
    },
    preReading: {
      instructionFa: "پیش از خواندن مقاله، به تفاوت‌های هوش انسانی و هوش ماشینی فکر کن و موضع احتمالی نویسنده را پیش‌بینی کن:",
      questions: [
        "What distinguishes human intelligence from machine intelligence?",
        "Can AI outperform humans in every cognitive task?",
        "What assumptions do people make about intelligence?",
      ],
      predictionPromptFa: "۵ کلمه یا مفهوم کلیدی که انتظار داری در استدلال این مقاله ببینی بنویس:",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "مقاله B2 درباره رابطه هوش مصنوعی و هوش انسانی را بخوان و ساختار استدلال را کشف کن.",
      focusPointsFa: [
        "جمله Thesis Statement (ادعای محوری) را پیدا کن.",
        "ساختار استدلال (تضاد عملکرد ماشین و انسان ← پیامدهای اخلاقی ← نتیجه‌گیری) را مشخص کن.",
        "به جزئیات فنی غیرضروری وابسته نشو.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال زیر پاسخ بده و سپس ساختار مقاله را به شکل Claim / Evidence / Explanation / Conclusion بازسازی کن.",
      questions: [
        {
          id: "q1",
          questionEn: "What is the author's central claim?",
          sampleAnswerEn: "Although AI has remarkable computational efficiency in pattern-based tasks, it is fundamentally different from human reasoning and should complement rather than replace human judgment.",
          evidenceQuoteEn: "While modern AI systems demonstrate extraordinary computational efficiency in narrow, pattern-rich domains, they remain fundamentally different from human reasoning.",
        },
        {
          id: "q2",
          questionEn: "How does the author distinguish human and artificial intelligence?",
          sampleAnswerEn: "AI relies on statistical prediction over massive data, whereas human intelligence is data-efficient, embodied, and grounded in contextual understanding and flexible judgment.",
          evidenceQuoteEn: "Contemporary machine-learning models excel at detecting statistical regularities... Human cognitive capability, by contrast, is remarkably data-efficient and deeply embodied.",
        },
        {
          id: "q3",
          questionEn: "What evidence is presented?",
          sampleAnswerEn: "AI diagnosing retinal diseases or summarizing grief without feeling it, vision systems fooled by stickers on a stop sign, children learning from few examples, and biased hiring/lending algorithms.",
          evidenceQuoteEn: "a vision system can misclassify a stop sign simply because a few small stickers alter pixel patterns... A child needs only a handful of examples to recognize a dog...",
        },
        {
          id: "q4",
          questionEn: "What limitations of AI are mentioned?",
          sampleAnswerEn: "Lack of genuine comprehension, vulnerability to minor input changes, amplification of historical data biases, and inability to take moral accountability.",
          evidenceQuoteEn: "this impressive performance is largely statistical prediction rather than genuine comprehension... an algorithm cannot take moral accountability for a harmful decision.",
        },
        {
          id: "q5",
          questionEn: "What conclusion does the author reach?",
          sampleAnswerEn: "Societies should pair AI's algorithmic speed with human empathy, contextual judgment, and ethical oversight as complementary tools.",
          evidenceQuoteEn: "By pairing algorithmic speed with human empathy, contextual judgment, and ethical oversight, societies can harness the strengths of both forms of intelligence.",
        },
      ],
      extraTaskFa: "ساختار مقاله را در ۴ بخش Claim، Evidence، Explanation و Conclusion بازسازی کن.",
      extraTaskSampleEn: "Claim: AI calculation ≠ human understanding. Evidence: retinal diagnosis & stop-sign stickers vs. child learning & biased hiring tools. Explanation: statistical prediction lacks lived context and moral accountability. Conclusion: combine AI speed with human oversight.",
    },
    vocabulary: {
      instructionFa: "پنج عبارت دانشگاهی زیر را تحلیل کن و برای هرکدام یک جمله بساز.",
      items: [
        { phrase: "Cognitive capability", meaningFa: "توانایی شناختی", matchVariants: ["cognitive capability"] },
        { phrase: "Computational efficiency", meaningFa: "کارایی محاسباتی", matchVariants: ["computational efficiency"] },
        { phrase: "Human reasoning", meaningFa: "استدلال انسانی", matchVariants: ["human reasoning"] },
        { phrase: "Contextual understanding", meaningFa: "درک بافت", matchVariants: ["contextual understanding"] },
        { phrase: "Ethical implications", meaningFa: "پیامدهای اخلاقی", matchVariants: ["ethical implications"] },
      ],
      grammarFocusTitleFa: "اسم‌سازی (Nominalization)، محتاط‌گویی (Hedging)، مجهول و جملات مرکب",
      grammarFocusPointsFa: [
        "Nominalization: computational efficiency, statistical prediction, moral accountability, ethical oversight",
        "Hedging (بیان علمی محتاطانه): largely, may be amplified, risks eroding, certain retinal diseases",
        "Complex Clauses با While / Because / When / By + -ing",
      ],
      grammarMiniGuideFa: "در متون تحلیلی B2 به‌جای ادعاهای مطلق از Hedging استفاده می‌شود (may be amplified، is largely statistical) و ایده‌ها با اسم‌سازی (Nominalization) فشرده و رسمی بیان می‌شوند.",
    },
    criticalReading: {
      instructionFa: "استدلال نویسنده را موشکافانه ارزیابی کن:",
      questions: [
        {
          questionEn: "Does the author distinguish correlation from causation?",
          guidanceFa: "در بحث سوگیری داده‌ها و کاهش مسئولیت انسانی، آیا رابطه علّی به‌دقت تفکیک شده است؟",
        },
        {
          questionEn: "Are the examples representative?",
          guidanceFa: "مثال برچسب روی تابلوی ایست به مدل‌های قدیمی‌تر اشاره دارد؛ آیا همچنان نماینده بهترین سیستم‌های امروزی است؟",
        },
        {
          questionEn: "Which assumptions remain unproven?",
          guidanceFa: "این فرض که «درک واقعی» حتماً نیازمند تجربه زیسته و احساسات است تا چه حد اثبات‌شده است؟",
        },
        {
          questionEn: "What alternative explanation is possible?",
          guidanceFa: "ممکن است هوش انسانی هم نوعی پردازش الگوی پیچیده باشد که صرفاً با سخت‌افزار زیستی کار می‌کند.",
        },
      ],
    },
    retelling: {
      instructionFa: "استدلال نویسنده را بدون نگاه کردن به متن در ۱۰ تا ۱۲ جمله بازسازی کن و در پایان یک نقد کوتاه از خودت ارائه بده.",
      connectors: ["The author contends that", "By contrast", "Furthermore", "Nevertheless", "A potential critique is"],
    },
  },
  {
    id: "b2-2-privacy-digital-age",
    level: "B2",
    topicNumber: 2,
    titleEn: "Privacy in the Digital Age",
    titleFa: "حریم خصوصی در عصر دیجیتال",
    textTypeEn: "Investigative Article",
    textTypeFa: "گزارش تحلیلی-تحقیقی",
    durationMinutes: 40,
    targetWordRangeFa: "۴۰۰ تا ۵۵۰ کلمه",
    passage: {
      titleEn: "The Hidden Price of 'Free': Inside the Modern Data Economy",
      subtitleEn: "Investigative Article • CEFR B2",
      paragraphs: [
        "Every time a commuter checks a weather app, searches for symptoms of a headache, or taps a loyalty card at a pharmacy, a quiet transaction takes place. Most digital platforms appear free at the point of use, yet behind the clean interfaces operates an expansive surveillance ecosystem. Companies routinely harvest location histories, browsing patterns, device identifiers, voice recordings, and even typing rhythms, assembling a detailed digital footprint that often reveals more about an individual than their closest friends know.",
        "The primary driver behind this collection is commercial prediction. By combining datasets purchased from data brokers with real-time behavioural tracking, technology firms and advertisers can infer income brackets, political leanings, health vulnerabilities, and moments of emotional stress. These profiles are used not only to personalize news feeds and recommend products, but also to optimize dynamic pricing and targeted persuasion campaigns. For example, two shoppers searching for the exact same hotel room or insurance plan may quietly see different quotes based on their inferred urgency or zip code.",
        "Critics warn that unchecked data exploitation poses risks far more serious than irritating advertisements. Once sensitive personal records are stored across dozens of third-party servers, breaches become almost inevitable, exposing citizens to identity theft, financial fraud, and insurance discrimination. Equally troubling is the chilling effect on free inquiry: people who suspect their searches and messages are permanently logged may hesitate to explore unconventional ideas or seek confidential medical help.",
        "In response, several jurisdictions have introduced stricter regulatory frameworks, such as Europe's General Data Protection Regulation (GDPR). These laws mandate clearer data protection standards, require companies to minimize data retention, and grant citizens the right to inspect or erase their records. However, enforcement remains uneven. Lengthy legal policies written in dense jargon make genuine informed consent nearly impossible; faced with a wall of forty-page terms, most users simply click 'Accept All' to reach a webpage.",
        "While stronger legislation and independent audits are essential, individual users also bear a share of responsibility. Reviewing app permissions, limiting cross-site tracking, using privacy-focused browsers, and questioning why a flashlight app requests GPS coordinates can significantly reduce unnecessary exposure. At the same time, privacy advocates emphasize that personal vigilance has clear limits: ordinary citizens should not have to become cybersecurity engineers merely to read the news, book a train ticket, or communicate safely with relatives. Protecting privacy in the twenty-first century cannot rely solely on cautious individuals or slow-moving laws; it requires reshaping the business incentives that treat human attention and personal history as raw commodities.",
      ],
    },
    preReading: {
      instructionFa: "پیش از خواندن گزارش تحقیقی، به رابطه خدمات رایگان آنلاین و داده‌های شخصی فکر کن:",
      questions: [
        "How much personal information do companies collect?",
        "Can online services function without collecting data?",
        "What is the difference between privacy and security?",
      ],
      predictionPromptFa: "۵ کلمه انگلیسی مرتبط با حریم خصوصی، داده و قانون‌گذاری حدس بزن:",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "گزارش تحلیلی درباره حریم خصوصی و جمع‌آوری داده را بخوان و ذی‌نفعان مختلف بحث را شناسایی کن.",
      focusPointsFa: [
        "انواع داده‌های جمع‌آوری‌شده و انگیزه تجاری شرکت‌ها را مشخص کن.",
        "تفاوت راهکارهای قانونی (دولت‌ها) و مسئولیت کاربران را ببین.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال زیر درباره گزارش پاسخ بده:",
      questions: [
        {
          id: "q1",
          questionEn: "What kinds of personal data are collected?",
          sampleAnswerEn: "Location histories, browsing patterns, device identifiers, voice recordings, typing rhythms, searches, and loyalty-card purchases.",
          evidenceQuoteEn: "Companies routinely harvest location histories, browsing patterns, device identifiers, voice recordings, and even typing rhythms.",
        },
        {
          id: "q2",
          questionEn: "Why do companies collect this information?",
          sampleAnswerEn: "For commercial prediction: inferring traits like income or stress to personalize feeds, optimize dynamic pricing, and run targeted persuasion campaigns.",
          evidenceQuoteEn: "The primary driver behind this collection is commercial prediction... to personalize news feeds... optimize dynamic pricing and targeted persuasion campaigns.",
        },
        {
          id: "q3",
          questionEn: "What risks are identified?",
          sampleAnswerEn: "Data breaches leading to identity theft, fraud, and insurance discrimination, plus a chilling effect on free inquiry and confidential help-seeking.",
          evidenceQuoteEn: "exposing citizens to identity theft, financial fraud, and insurance discrimination. Equally troubling is the chilling effect on free inquiry.",
        },
        {
          id: "q4",
          questionEn: "What regulatory approaches are discussed?",
          sampleAnswerEn: "Frameworks like GDPR that set data protection standards, limit retention, and give users rights to inspect or erase records—though enforcement and consent remain weak.",
          evidenceQuoteEn: "strict regulatory frameworks, such as Europe's General Data Protection Regulation (GDPR)... require companies to minimize data retention, and grant citizens the right to inspect or erase their records.",
        },
        {
          id: "q5",
          questionEn: "What responsibilities do users have?",
          sampleAnswerEn: "Reviewing app permissions, limiting cross-site tracking, using privacy-focused browsers, and questioning unnecessary permission requests.",
          evidenceQuoteEn: "Reviewing app permissions, limiting cross-site tracking, using privacy-focused browsers, and questioning why a flashlight app requests GPS coordinates.",
        },
      ],
      extraTaskFa: "مسئله حریم خصوصی را در سه خط کوتاه از دیدگاه (۱) شرکت‌ها، (۲) دولت‌ها و (۳) کاربران خلاصه کن.",
      extraTaskSampleEn: "Companies: monetize behavioural predictions via 'free' apps. Governments: pass laws like GDPR but struggle with enforcement. Users: click 'Accept All' easily, yet can trim permissions and tracking.",
    },
    vocabulary: {
      instructionFa: "پنج عبارت تخصصی حریم خصوصی را بررسی کن و جمله بساز.",
      items: [
        { phrase: "Data exploitation", meaningFa: "بهره‌برداری از داده", matchVariants: ["data exploitation"] },
        { phrase: "Informed consent", meaningFa: "رضایت آگاهانه", matchVariants: ["informed consent"] },
        { phrase: "Digital footprint", meaningFa: "ردپای دیجیتال", matchVariants: ["digital footprint"] },
        { phrase: "Regulatory framework", meaningFa: "چارچوب نظارتی", matchVariants: ["regulatory frameworks", "regulatory framework"] },
        { phrase: "Data protection", meaningFa: "حفاظت از داده", matchVariants: ["data protection", "Data Protection"] },
      ],
      grammarFocusTitleFa: "گروه‌های اسمی پیچیده (Complex Noun Phrases)، ساختارهای مجهول و افعال مدال استنتاجی",
      grammarFocusPointsFa: [
        "Complex Noun Phrases: real-time behavioural tracking, lengthy legal policies written in dense jargon, unchecked data exploitation",
        "Passive Constructions: are stored across dozens of third-party servers, are permanently logged, are used not only to...",
        "Modal Verbs of Deduction & Possibility: can infer, may hesitate, cannot rely solely on",
      ],
      grammarMiniGuideFa: "در متون تحقیقی B2 اطلاعات زیاد در گروه‌های اسمی فشرده جمع می‌شود (مثلاً lengthy legal policies written in dense jargon) که یادگیری شکستن آن‌ها سرعت درک مطلب را دوچندان می‌کند.",
    },
    criticalReading: {
      instructionFa: "زاویه دید و کاستی‌های این گزارش تحقیقی را نقد کن:",
      questions: [
        {
          questionEn: "Is the report independent or commercially influenced?",
          guidanceFa: "لحن انتقادی نسبت به اکوسیستم نظارتی و تبلیغات هدفمند چه موضعی را نشان می‌دهد؟",
        },
        {
          questionEn: "Does the author distinguish privacy risks from security risks?",
          guidanceFa: "در پاراگراف سوم نشت داده (امنیت) و اثر بازدارنده نظارت (حریم خصوصی) کنار هم آمده‌اند؛ آیا مرزشان روشن است؟",
        },
        {
          questionEn: "Are the proposed regulations enforceable?",
          guidanceFa: "چگونه یک کشور می‌تواند شرکت‌های چندملیتی خارج از مرزهایش را وادار به رعایت قانون کند؟",
        },
        {
          questionEn: "Which stakeholders are missing?",
          guidanceFa: "مثلاً کسب‌وکارهای کوچک که به تبلیغات هدفمند وابسته‌اند یا پژوهشگران سلامت که از داده‌های ناشناس سود می‌برند.",
        },
      ],
    },
    retelling: {
      instructionFa: "مسئله حریم خصوصی را بدون نگاه کردن به متن از دیدگاه کاربران، شرکت‌ها و دولت‌ها خلاصه کن.",
      connectors: ["From the companies' perspective", "For users", "Meanwhile, governments", "Ultimately"],
    },
  },
  {
    id: "b2-3-consumerism-and-happiness",
    level: "B2",
    topicNumber: 3,
    titleEn: "Consumerism and Happiness",
    titleFa: "مصرف‌گرایی و خوشبختی",
    textTypeEn: "Critical Essay",
    textTypeFa: "جستار انتقادی",
    durationMinutes: 40,
    targetWordRangeFa: "۴۰۰ تا ۵۵۰ کلمه",
    passage: {
      titleEn: "The Treadmill of More: Why Material Abundance Rarely Delivers Lasting Joy",
      subtitleEn: "Critical Essay • CEFR B2",
      paragraphs: [
        "Modern economies rely heavily on a quiet promise: that the next upgrade—a sleeker phone, a larger apartment, a more prestigious car—will finally make us content. Yet decades of behavioral economics and positive psychology suggest a far more complicated relationship between wealth and happiness. Once basic needs such as housing, healthcare, and financial security are met, accumulating additional material possessions produces sharply diminishing returns in life satisfaction.",
        "Psychologists define materialism as the belief that acquiring goods is a primary route to personal fulfillment and self-worth. Although enjoying comfortable objects is entirely natural, strongly materialistic habits tend to correlate with lower psychological well-being, higher anxiety, and weaker social bonds. One reason lies in a phenomenon known as hedonic adaptation: the excitement of a new purchase fades remarkably fast, resetting our baseline expectations and leaving us restless for the next acquisition.",
        "Equally powerful is the role of social status. In consumer cultures, possessions rarely serve purely functional purposes; they operate as public signals of success and identity. Because status is inherently relative, chasing it traps individuals in an unwinnable race. When a neighbourhood's average standard of living rises, an item that once felt luxurious quickly looks ordinary. As a result, people guided primarily by extrinsic motivation—seeking praise, envy, or visible prestige—often feel less satisfied than peers driven by curiosity, mastery, or community contribution.",
        "Longitudinal surveys across both wealthy and developing nations consistently reinforce this pattern. Studies tracking households over several years show that spending money on shared experiences, time-saving services, or generous acts tends to generate more durable happiness than purchasing solitary luxury goods. Experiences age into cherished stories and strengthen friendships, whereas objects sit quietly on shelves and depreciate. Even modest rituals—such as hosting a simple dinner for close friends or taking a weekend walk in nature—consistently outlast the short-lived thrill of unboxing an expensive gadget.",
        "Admittedly, critiques of consumerism must avoid romanticizing poverty. For families struggling to pay rent or afford nutritious meals, additional income brings profound and immediate relief, dramatically improving both health and peace of mind. Similarly, certain material purchases—a reliable bicycle, a musical instrument, or a quiet study desk—actively support meaningful habits, social connection, and creative mastery over many years. The problem is therefore not material comfort itself, but compulsive consumption marketed as an emotional cure-all. Even so, recognizing the difference between genuine material security and manufactured desire invites a vital question: are we buying things to improve our lives, or to quiet insecurities that no product was ever built to heal?",
      ],
    },
    preReading: {
      instructionFa: "پیش از خواندن جستار انتقادی، به رابطه دارایی، جایگاه اجتماعی و رضایت از زندگی فکر کن:",
      questions: [
        "Does owning more possessions increase happiness?",
        "What is materialism?",
        "Why do people associate status with consumption?",
      ],
      predictionPromptFa: "۵ کلمه یا مفهوم روان‌شناختی مرتبط با مصرف‌گرایی و خوشبختی حدس بزن:",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "مقاله درباره رابطه مصرف‌گرایی، رضایت از زندگی و هویت اجتماعی را بخوان و مسیر استدلال را بشناس.",
      focusPointsFa: [
        "تعریف materialism و مکانیزم‌های روان‌شناختی (hedonic adaptation و status) را پیدا کن.",
        "محدودیتی که نویسنده در پاراگراف آخر می‌پذیرد را ببین.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال زیر درباره جستار پاسخ بده:",
      questions: [
        {
          id: "q1",
          questionEn: "What relationship does the author identify?",
          sampleAnswerEn: "Once basic needs are met, buying more material goods yields sharply diminishing returns in happiness and can even harm well-being.",
          evidenceQuoteEn: "Once basic needs such as housing, healthcare, and financial security are met, accumulating additional material possessions produces sharply diminishing returns in life satisfaction.",
        },
        {
          id: "q2",
          questionEn: "How is materialism defined?",
          sampleAnswerEn: "As the belief that acquiring goods is a primary route to personal fulfillment and self-worth.",
          evidenceQuoteEn: "Psychologists define materialism as the belief that acquiring goods is a primary route to personal fulfillment and self-worth.",
        },
        {
          id: "q3",
          questionEn: "What psychological mechanisms are discussed?",
          sampleAnswerEn: "Hedonic adaptation (excitement fades fast and resets expectations), relative social status competition, and extrinsic motivation.",
          evidenceQuoteEn: "hedonic adaptation: the excitement of a new purchase fades remarkably fast... status is inherently relative... extrinsic motivation.",
        },
        {
          id: "q4",
          questionEn: "What evidence supports the argument?",
          sampleAnswerEn: "Decades of behavioral economics, positive psychology, and longitudinal household surveys showing experiences and generosity beat luxury objects.",
          evidenceQuoteEn: "Longitudinal surveys across both wealthy and developing nations... spending money on shared experiences, time-saving services, or generous acts tends to generate more durable happiness.",
        },
        {
          id: "q5",
          questionEn: "What limitations does the author acknowledge?",
          sampleAnswerEn: "Critiques of consumerism must not romanticize poverty, because extra income brings vital relief to families struggling with basic needs.",
          evidenceQuoteEn: "Admittedly, critiques of consumerism must avoid romanticizing poverty. For families struggling to pay rent or afford nutritious meals, additional income brings profound and immediate relief.",
        },
      ],
      extraTaskFa: "تفاوت میان «نیازهای واقعی (امنیت مادی)» و «نیازهای القاشده» را بر اساس مقاله در دو جمله بنویس.",
      extraTaskSampleEn: "Genuine needs cover housing, health, and security, which deeply boost peace of mind. Manufactured desires chase relative status and fade quickly through hedonic adaptation.",
    },
    vocabulary: {
      instructionFa: "پنج عبارت کلیدی روان‌شناسی و اقتصاد زیر را یاد بگیر و جمله بساز.",
      items: [
        { phrase: "Material possessions", meaningFa: "دارایی‌های مادی", matchVariants: ["material possessions"] },
        { phrase: "Psychological well-being", meaningFa: "سلامت روانی", matchVariants: ["psychological well-being"] },
        { phrase: "Social status", meaningFa: "جایگاه اجتماعی", matchVariants: ["social status"] },
        { phrase: "Diminishing returns", meaningFa: "بازده نزولی", matchVariants: ["diminishing returns"] },
        { phrase: "Extrinsic motivation", meaningFa: "انگیزه بیرونی", matchVariants: ["extrinsic motivation"] },
      ],
      grammarFocusTitleFa: "اسم‌های انتزاعی، جملات اعطایی (Concessive Clauses) و زبان ارزیابانه",
      grammarFocusPointsFa: [
        "Abstract Nouns: fulfillment, restlessness, insecurity, abundance, generosity, relief",
        "Concessive Clauses: Although enjoying comfortable objects is natural... / Admittedly, critiques... / Even so...",
        "Evaluative Language: sharply diminishing, unwinnable race, cherished stories, manufactured desire",
      ],
      grammarMiniGuideFa: "استفاده از قید Admittedly و عبارت Even so در پاراگراف پایانی یکی از نشانه‌های نگارش قوی B2/C1 است: نویسنده پیشاپیش نقد مخاطب را می‌پذیرد و سپس ادعای خود را محکم‌تر می‌کند.",
    },
    criticalReading: {
      instructionFa: "اعتبار روش‌شناختی و فرهنگی جستار را نقد کن:",
      questions: [
        {
          questionEn: "Does the author confuse correlation with causation?",
          guidanceFa: "در پاراگراف دوم آمده مادی‌گرایی با اضطراب همبستگی (correlate) دارد؛ آیا شاید افراد مضطرب بیشتر به خرید پناه می‌برند؟",
        },
        {
          questionEn: "Is happiness measured objectively?",
          guidanceFa: "نظرسنجی‌های خودگزارشی (self-reported surveys) چقدر قابل‌اتکا و یکسان در همه افرادند؟",
        },
        {
          questionEn: "Could cultural differences change the conclusion?",
          guidanceFa: "در جوامع جمع‌گرا، خرید کالا برای خانواده ممکن است نشانه مراقبت باشد نه صرفاً خودخواهی.",
        },
        {
          questionEn: "What counterargument deserves consideration?",
          guidanceFa: "مثلاً اینکه برخی کالاها (آلات موسیقی، ابزار کار، کتابخانه) خودشان منبع تجربه و شکوفایی بلندمدت هستند.",
        },
      ],
    },
    retelling: {
      instructionFa: "استدلال مقاله را بدون نگاه کردن به متن خلاصه کن و تفاوت میان نیازهای واقعی و نیازهای القاشده را توضیح بده.",
      connectors: ["Although", "Because", "As a result", "Admittedly", "Even so"],
    },
  },
  {
    id: "b2-4-changing-nature-of-work",
    level: "B2",
    topicNumber: 4,
    titleEn: "The Changing Nature of Work",
    titleFa: "دگرگونی ماهیت کار و بازار اشتغال",
    textTypeEn: "Economic Analysis",
    textTypeFa: "تحلیل اقتصادی",
    durationMinutes: 40,
    targetWordRangeFa: "۴۰۰ تا ۵۵۰ کلمه",
    passage: {
      titleEn: "Automation, Remote Careers, and the New Architecture of Employment",
      subtitleEn: "Economic Analysis • CEFR B2",
      paragraphs: [
        "Across much of the industrialized world, the traditional career ladder—entering one firm after graduation and retiring forty years later—is quietly dissolving. Two simultaneous forces are reshaping the global labor market: rapid advances in automation and the normalization of digital, location-independent work. Together, they are altering not only which jobs exist, but also how skills are valued and how careers are structured.",
        "Industries heavy in routine, predictable tasks have felt the earliest shockwaves. Automated warehouses, self-checkout kiosks, algorithmic bookkeeping, and AI-assisted customer support have dramatically boosted economic productivity, allowing companies to process far larger volumes of output with fewer staff. Historically, technological revolutions eventually generated new categories of work, and today demand is surging for data analysts, renewable-energy technicians, cybersecurity specialists, and healthcare providers.",
        "Yet the transition period is rarely painless. Workforce displacement falls disproportionately on low-skilled and mid-level clerical workers whose tasks can be codified into software or delegated to robotics. If displaced employees cannot transition quickly into growing sectors, regional unemployment widens and wage polarization deepens: high-skill analytical and interpersonal roles command premium pay, while precarious gig work expands at the bottom of the income scale.",
        "Meanwhile, hybrid and remote employment patterns have widened geographic flexibility for knowledge workers, enabling talented professionals outside major capitals to collaborate globally. Still, remote arrangements also introduce subtle divides. Workers in manufacturing, hospitality, and logistics cannot perform their jobs from a laptop, and junior employees working remotely sometimes miss the informal mentorship that accelerates early career learning. Organizations therefore face a delicate managerial challenge: building fair evaluation systems that reward measurable results rather than physical presence at a desk while keeping distributed teams connected and supported.",
        "Economists increasingly agree that reskilling must become a continuous public priority rather than a one-time crisis measure. Historically, formal education concentrated almost all investment in the first two decades of life, assuming a single diploma would sustain a worker until retirement. In a rapidly shifting digital economy, however, narrow technical routines can lose relevance within five years, while capabilities such as complex communication, adaptive problem-solving, and cross-disciplinary collaboration grow ever more valuable. Recommended policies include portable training stipends funded jointly by governments and employers, modular vocational certificates aligned with emerging industries, and stronger social safety nets that protect workers during career transitions. If institutions invest proactively in lifelong learning, automation could liberate workers from repetitive drudgery; if they fail to adapt, technological gains risk concentrating wealth in ever fewer hands.",
      ],
    },
    preReading: {
      instructionFa: "پیش از خواندن تحلیل اقتصادی، درباره اتوماسیون، دورکاری و مهارت‌های آینده فکر کن:",
      questions: [
        "How is automation changing employment?",
        "Will remote work become dominant?",
        "Which skills are becoming more valuable?",
      ],
      predictionPromptFa: "۵ کلمه اقتصادی مرتبط با بازار کار و اتوماسیون حدس بزن:",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "مقاله درباره تغییرات بازار کار، اقتصاد دیجیتال و اتوماسیون را بخوان و نیروهای اصلی تغییر را بشناس.",
      focusPointsFa: [
        "دو نیروی اصلی تغییر بازار کار (اتوماسیون و کار دیجیتال) را دنبال کن.",
        "گروه‌های برنده، گروه‌های آسیب‌پذیر و سیاست‌های پیشنهادی را تفکیک کن.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال زیر درباره تحلیل اقتصادی پاسخ بده:",
      questions: [
        {
          id: "q1",
          questionEn: "Which industries are most affected?",
          sampleAnswerEn: "Industries heavy in routine tasks such as warehousing, retail checkouts, bookkeeping, and customer support are hit earliest, while data, clean energy, cybersecurity, and healthcare are growing.",
          evidenceQuoteEn: "Automated warehouses, self-checkout kiosks, algorithmic bookkeeping, and AI-assisted customer support... demand is surging for data analysts, renewable-energy technicians, cybersecurity specialists, and healthcare providers.",
        },
        {
          id: "q2",
          questionEn: "How does automation influence productivity?",
          sampleAnswerEn: "It dramatically boosts economic productivity by letting companies handle larger output volumes with fewer staff.",
          evidenceQuoteEn: "have dramatically boosted economic productivity, allowing companies to process far larger volumes of output with fewer staff.",
        },
        {
          id: "q3",
          questionEn: "What happens to low-skilled workers?",
          sampleAnswerEn: "They face disproportionate workforce displacement, regional unemployment, wage polarization, and expansion of precarious gig work.",
          evidenceQuoteEn: "Workforce displacement falls disproportionately on low-skilled and mid-level clerical workers... precarious gig work expands at the bottom of the income scale.",
        },
        {
          id: "q4",
          questionEn: "What role does reskilling play?",
          sampleAnswerEn: "Reskilling must be a continuous lifelong priority so displaced workers can move into emerging sectors instead of being left behind.",
          evidenceQuoteEn: "reskilling must become a continuous public priority rather than a one-time crisis measure.",
        },
        {
          id: "q5",
          questionEn: "What policies are recommended?",
          sampleAnswerEn: "Portable training stipends co-funded by governments and employers, modular vocational certificates, and stronger social safety nets.",
          evidenceQuoteEn: "portable training stipends funded jointly by governments and employers, modular vocational certificates... and stronger social safety nets.",
        },
      ],
      extraTaskFa: "دو مزیت و دو شکاف ایجادشده توسط دورکاری (Remote Work) را در متن استخراج کن.",
      extraTaskSampleEn: "Benefits: geographic flexibility and global collaboration outside major capitals. Divides: non-remote jobs (logistics, hospitality) are excluded, and junior staff may lose informal mentorship.",
    },
    vocabulary: {
      instructionFa: "پنج عبارت اقتصادی زیر را یاد بگیر و برای هرکدام جمله بساز.",
      items: [
        { phrase: "Labor market", meaningFa: "بازار کار", matchVariants: ["labor market"] },
        { phrase: "Workforce displacement", meaningFa: "جابه‌جایی نیروی کار", matchVariants: ["Workforce displacement", "workforce displacement"] },
        { phrase: "Reskilling", meaningFa: "بازآموزی مهارت", matchVariants: ["reskilling"] },
        { phrase: "Economic productivity", meaningFa: "بهره‌وری اقتصادی", matchVariants: ["economic productivity"] },
        { phrase: "Employment patterns", meaningFa: "الگوهای اشتغال", matchVariants: ["employment patterns"] },
      ],
      grammarFocusTitleFa: "جملات شرطی، ساختار مجهول و اسم‌سازی (Nominalization)",
      grammarFocusPointsFa: [
        "Conditional Sentences: If displaced employees cannot transition... / If institutions invest proactively..., automation could liberate...; if they fail to adapt, technological gains risk...",
        "Passive Voice: are valued, are structured, can be codified, funded jointly by",
        "Nominalization: normalization, polarization, workforce displacement, geographic flexibility",
      ],
      grammarMiniGuideFa: "در پاراگراف آخر یک ساختار شرطی موازی بسیار مؤثر به کار رفته است (If institutions invest...; if they fail...) که دو سناریوی متضاد آینده را کنار هم قرار می‌دهد.",
    },
    criticalReading: {
      instructionFa: "فرض‌ها و واقع‌بینی اقتصادی تحلیل را بسنج:",
      questions: [
        {
          questionEn: "Are the economic predictions supported by data?",
          guidanceFa: "آیا آمار نرخ بیکاری یا درصد مشاغل در معرض خطر ارائه شده یا تحلیل صرفاً کیفی است؟",
        },
        {
          questionEn: "Does the author account for regional differences?",
          guidanceFa: "مقاله در جمله اول به «جهان صنعتی» اشاره می‌کند؛ وضعیت کشورهای در حال توسعه چه تفاوتی دارد؟",
        },
        {
          questionEn: "Who benefits and who loses?",
          guidanceFa: "مالکان سرمایه و متخصصان رده‌بالا در برابر کارگران غیرماهر و کارمندان اداری.",
        },
        {
          questionEn: "Are the proposed policies financially realistic?",
          guidanceFa: "تأمین بودجه کمک‌هزینه‌های آموزشی و شبکه‌های حمایتی از چه منبعی (مثلاً مالیات بر اتوماسیون) ممکن است؟",
        },
      ],
    },
    retelling: {
      instructionFa: "رابطه اتوماسیون، اشتغال و مهارت‌آموزی را بدون نگاه کردن به متن در یک خلاصه تحلیلی توضیح بده.",
      connectors: ["Two major forces", "On the one hand", "However", "Therefore, if"],
    },
  },
  {
    id: "b2-5-freedom-of-speech-misinformation",
    level: "B2",
    topicNumber: 5,
    titleEn: "Freedom of Speech and Misinformation",
    titleFa: "آزادی بیان و اطلاعات نادرست",
    textTypeEn: "Argumentative Essay",
    textTypeFa: "مقاله استدلالی",
    durationMinutes: 40,
    targetWordRangeFa: "۴۰۰ تا ۵۵۰ کلمه",
    passage: {
      titleEn: "Drawing the Line: Protecting Free Expression in an Era of Viral Falsehoods",
      subtitleEn: "Argumentative Essay • CEFR B2",
      paragraphs: [
        "Freedom of expression has long stood as a cornerstone of democratic principles, enabling citizens to debate policy, criticize power, and challenge prevailing orthodoxy without fear of punishment. Yet the digital era has confronted open societies with an unprecedented dilemma: what happens when viral falsehoods undermine public health, incite violence, or erode trust in elections? While free speech must remain vigorously protected, an unregulated information ecosystem that rewards deliberate deception is not a triumph of liberty—it is a threat to democracy itself.",
        "To think clearly about this tension, we must distinguish ordinary misinformation—inaccurate claims shared by mistake—from coordinated disinformation, which is fabricated intentionally to deceive or manipulate audiences. Honest errors are an unavoidable feature of open inquiry and are best corrected through debate, journalism, and scientific revision. Coordinated disinformation campaigns, however, exploit algorithmic amplification and fake accounts to drown out factual reporting before truth can even circulate. When automated networks flood local forums with fabricated crisis rumours or doctored video clips, ordinary citizens lose the shared factual baseline required to argue productively.",
        "Critics of intervention raise a powerful counterargument: once governments or corporations gain the authority to police speech, who decides what counts as truth? History offers sobering warnings of regimes that silenced political dissidents under the convenient label of 'false news.' Even well-intentioned moderators frequently make mistakes on emerging scientific questions where expert consensus is still evolving. Granting any single institution a monopoly over truth is undeniably dangerous.",
        "Nonetheless, acknowledging the peril of censorship does not force us into total paralysis. There is a meaningful difference between state censorship of unpopular opinions and transparent content moderation aimed at demonstrable harm. Rather than banning controversial political viewpoints, platforms and lawmakers can focus on verifiable mechanisms: dismantling bot networks, requiring clear labels on paid or synthetic media, slowing down viral forwarding of unverified claims, and ensuring independent appeals processes that preserve public accountability.",
        "In the end, defending free expression requires more than removing every guardrail; it demands conditions in which honest debate can actually survive. Public libraries, independent investigative journalism, and transparent disclosure of algorithmic ranking systems all strengthen civic trust without silencing unpopular speech. Equally vital is early education in critical reading so citizens learn to inspect primary sources, distinguish verifiable evidence from rumor, and resist emotionally manipulative headlines before forwarding them. By targeting deceptive tactics rather than dissenting ideas—and by investing in media literacy so citizens can verify claims themselves—democracies can confront disinformation without surrendering the very freedoms they seek to protect.",
      ],
    },
    preReading: {
      instructionFa: "پیش از خواندن مقاله استدلالی، درباره مرز آزادی بیان و اطلاعات نادرست فکر کن:",
      questions: [
        "Should misinformation be restricted?",
        "Who decides what counts as misinformation?",
        "Is freedom of speech absolute?",
      ],
      predictionPromptFa: "۵ کلمه انگلیسی مرتبط با آزادی بیان، سانسور و اطلاعات نادرست حدس بزن:",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "مقاله استدلالی درباره آزادی بیان و اطلاعات نادرست را بخوان و نحوه پاسخ به استدلال مخالف را ببین.",
      focusPointsFa: [
        "تفاوت misinformation و disinformation را در پاراگراف دوم پیدا کن.",
        "استدلال مخالف در پاراگراف سوم و پاسخ نویسنده در پاراگراف چهارم را مشخص کن.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال زیر درباره ساختار استدلال مقاله پاسخ بده:",
      questions: [
        {
          id: "q1",
          questionEn: "What position does the author defend?",
          sampleAnswerEn: "Free speech must be protected, but targeted, transparent measures against deliberate disinformation tactics are necessary to keep democratic debate healthy.",
          evidenceQuoteEn: "By targeting deceptive tactics rather than dissenting ideas... democracies can confront disinformation without surrendering the very freedoms they seek to protect.",
        },
        {
          id: "q2",
          questionEn: "How is misinformation defined?",
          sampleAnswerEn: "Misinformation is inaccurate claims shared by mistake, as opposed to disinformation, which is intentionally fabricated to deceive.",
          evidenceQuoteEn: "we must distinguish ordinary misinformation—inaccurate claims shared by mistake—from coordinated disinformation, which is fabricated intentionally to deceive.",
        },
        {
          id: "q3",
          questionEn: "What risks are identified?",
          sampleAnswerEn: "Viral falsehoods can harm public health, incite violence, and erode election trust, while unchecked speech policing risks political censorship and silencing dissent.",
          evidenceQuoteEn: "undermine public health, incite violence, or erode trust in elections... regimes that silenced political dissidents under the convenient label of 'false news.'",
        },
        {
          id: "q4",
          questionEn: "What counterarguments are discussed?",
          sampleAnswerEn: "Who decides truth? Regimes abuse 'false news' labels to silence opponents, and even well-meaning moderators err when scientific consensus is still evolving.",
          evidenceQuoteEn: "who decides what counts as truth? History offers sobering warnings... Even well-intentioned moderators frequently make mistakes on emerging scientific questions.",
        },
        {
          id: "q5",
          questionEn: "How does the author distinguish regulation from censorship?",
          sampleAnswerEn: "Censorship bans unpopular opinions, whereas transparent content moderation targets verifiable deceptive tactics (bots, unlabeled synthetic media) with independent appeals.",
          evidenceQuoteEn: "There is a meaningful difference between state censorship of unpopular opinions and transparent content moderation aimed at demonstrable harm... dismantling bot networks, requiring clear labels... ensuring independent appeals.",
        },
      ],
      extraTaskFa: "موضع نویسنده و مهم‌ترین اعتراض (Counterargument) را در دو جمله کنار هم بنویس.",
      extraTaskSampleEn: "Author's position: Target deceptive mechanisms like bots and synthetic media without banning dissenting viewpoints. Main objection: Any institution given power to judge truth may abuse it or make errors.",
    },
    vocabulary: {
      instructionFa: "پنج عبارت کلیدی حوزه رسانه و دموکراسی را بررسی کن و جمله بساز.",
      items: [
        { phrase: "Freedom of expression", meaningFa: "آزادی بیان", matchVariants: ["Freedom of expression", "freedom of expression"] },
        { phrase: "Disinformation", meaningFa: "اطلاعات نادرست عمدی", matchVariants: ["disinformation"] },
        { phrase: "Content moderation", meaningFa: "مدیریت محتوا", matchVariants: ["content moderation"] },
        { phrase: "Public accountability", meaningFa: "پاسخگویی عمومی", matchVariants: ["public accountability"] },
        { phrase: "Democratic principles", meaningFa: "اصول دموکراتیک", matchVariants: ["democratic principles"] },
      ],
      grammarFocusTitleFa: "جملات اعطایی (Concession)، استدلال مخالف، افعال گزارش و جملات پیچیده",
      grammarFocusPointsFa: [
        "Concession & Counterargument: While free speech must remain..., Critics raise a powerful counterargument..., Nonetheless, acknowledging the peril...",
        "Reporting & Stance Verbs: raise, warn, argue, claim, distinguish, acknowledge",
        "Complex Sentences با ساختارهای تقابلی: Rather than banning..., platforms can focus on...",
      ],
      grammarMiniGuideFa: "الگوی طلایی مقاله استدلالی در این متن دیده می‌شود: طرح موضع ← تعریف دقیق مفاهیم ← ارائه منصفانه اعتراض مخالف (Counterargument) ← پاسخ متمایز با Nonetheless ← جمع‌بندی.",
    },
    criticalReading: {
      instructionFa: "انسجام درونی و پیامدهای پیشنهاد نویسنده را نقد کن:",
      questions: [
        {
          questionEn: "Is the author's position internally consistent?",
          guidanceFa: "آیا تفکیک «تکنیک فریبنده» از «دیدگاه جنجالی» در عمل همیشه واضح و بدون ابهام است؟",
        },
        {
          questionEn: "Does the article distinguish factual errors from deliberate deception?",
          guidanceFa: "چگونه یک ناظر می‌تواند مطمئن شود کسی عمداً دروغ گفته نه از روی اشتباه؟",
        },
        {
          questionEn: "Are the proposed restrictions proportionate?",
          guidanceFa: "حذف ربات‌ها و برچسب‌گذاری رسانه مصنوعی تا چه حد به آزادی بیان آسیب می‌زند یا نمی‌زند؟",
        },
        {
          questionEn: "What potential unintended consequences exist?",
          guidanceFa: "مثلاً کند کردن ارسال پیام‌ها در زمان بحران‌های فوری (زلزله یا سیل) چه خطری ممکن است داشته باشد؟",
        },
      ],
    },
    retelling: {
      instructionFa: "موضع نویسنده و مهم‌ترین اعتراض به آن را بدون نگاه کردن به متن توضیح بده و نتیجه‌گیری خودت را اضافه کن.",
      connectors: ["The author argues that", "Critics, however, point out", "Nonetheless", "In my view"],
    },
  },
];
