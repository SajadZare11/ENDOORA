import type { ReadingSession } from "./types";

export const A1_A2_READING_SESSIONS: ReadingSession[] = [
  // ==================== A1 – Beginner ====================
  {
    id: "a1-1-introducing-yourself",
    level: "A1",
    topicNumber: 1,
    titleEn: "Introducing Yourself",
    titleFa: "معرفی خود",
    textTypeEn: "Personal Profile",
    textTypeFa: "پروفایل شخصی",
    durationMinutes: 40,
    targetWordRangeFa: "۸۰ تا ۱۲۰ کلمه",
    passage: {
      titleEn: "Meet Mina: A Designer in Shiraz",
      subtitleEn: "Personal Profile • CEFR A1",
      paragraphs: [
        "Hello! My name is Mina Karimi, and I am twenty-six years old. I come from Tabriz, but now I live in Shiraz with my younger sister. Shiraz is a warm and friendly city, and I really love living here.",
        "I work as a graphic designer in a small creative studio near the city centre. I am good at drawing logos and choosing colours for websites. In my free time, I am interested in photography, baking cakes, and walking in old gardens with my friends.",
        "Right now, I am learning English because I want to work with international clients and travel to Europe next summer.",
      ],
    },
    preReading: {
      instructionFa: "قبل از خواندن متن، به این سؤالات فکر کن و ۵ کلمه احتمالی که انتظار داری در متن ببینی حدس بزن:",
      questions: [
        "What information do people usually include in a personal profile?",
        "What information is important when introducing yourself?",
        "What words do you expect to see in this text?",
      ],
      predictionPromptFa: "۵ کلمه انگلیسی مرتبط با معرفی یک شخص را پیش از خواندن حدس بزن (مثلاً name, live, job...):",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "متن ۸۰ تا ۱۲۰ کلمه‌ای درباره معرفی یک شخص را یک‌بار پیوسته بخوان.",
      focusPointsFa: [
        "در اولین خواندن از دیکشنری استفاده نکن.",
        "سعی کن موضوع کلی متن را بفهمی.",
        "اطلاعات مربوط به نام، سن، شغل و محل زندگی را پیدا کن.",
      ],
    },
    comprehension: {
      instructionFa: "بر اساس متن، به پنج سؤال زیر پاسخ بده و سپس ایده اصلی متن را در یک جمله بنویس.",
      questions: [
        {
          id: "q1",
          questionEn: "What is the person's name?",
          sampleAnswerEn: "Her name is Mina Karimi.",
          evidenceQuoteEn: "My name is Mina Karimi, and I am twenty-six years old.",
        },
        {
          id: "q2",
          questionEn: "Where does the person live?",
          sampleAnswerEn: "She lives in Shiraz with her younger sister.",
          evidenceQuoteEn: "I come from Tabriz, but now I live in Shiraz with my younger sister.",
        },
        {
          id: "q3",
          questionEn: "What is their job?",
          sampleAnswerEn: "She works as a graphic designer in a small creative studio.",
          evidenceQuoteEn: "I work as a graphic designer in a small creative studio near the city centre.",
        },
        {
          id: "q4",
          questionEn: "What do they like doing?",
          sampleAnswerEn: "In her free time, she likes photography, baking cakes, and walking in old gardens with friends.",
          evidenceQuoteEn: "In my free time, I am interested in photography, baking cakes, and walking in old gardens with my friends.",
        },
        {
          id: "q5",
          questionEn: "Why are they learning English?",
          sampleAnswerEn: "She is learning English to work with international clients and travel to Europe next summer.",
          evidenceQuoteEn: "Right now, I am learning English because I want to work with international clients and travel to Europe next summer.",
        },
      ],
      extraTaskFa: "ایده اصلی (Main Idea) متن را در یک جمله کوتاه انگلیسی بنویس.",
      extraTaskSampleEn: "This profile introduces Mina, a 26-year-old graphic designer in Shiraz, her hobbies, and her goal of learning English.",
    },
    vocabulary: {
      instructionFa: "پنج عبارت مهم زیر را در متن بررسی کن و برای هر عبارت یک جمله جدید از خودت بساز.",
      items: [
        { phrase: "Be interested in", meaningFa: "علاقه‌مند بودن", matchVariants: ["am interested in", "is interested in", "interested in"] },
        { phrase: "Work as", meaningFa: "کار کردن به‌عنوان", matchVariants: ["work as"] },
        { phrase: "Come from", meaningFa: "اهل جایی بودن", matchVariants: ["come from"] },
        { phrase: "In my free time", meaningFa: "در اوقات فراغت", matchVariants: ["In my free time", "in my free time"] },
        { phrase: "Be good at", meaningFa: "در چیزی خوب بودن", matchVariants: ["am good at", "is good at", "good at"] },
      ],
      grammarFocusTitleFa: "ساختارهای معرفی با Present Simple و be + صفت",
      grammarFocusPointsFa: [
        "استفاده از am / is / are برای سن، شغل و ویژگی‌ها (I am twenty-six, I am good at...)",
        "حرف اضافه بعد از صفت‌ها: interested in + اسم/فعل ing و good at + اسم/فعل ing",
        "کاربرد Present Continuous برای برنامه‌ها و فعالیت‌های در حال انجام (I am learning English)",
      ],
      grammarMiniGuideFa: "بعد از حروف اضافه مانند in و at اگر فعلی بیاید، حتماً باید شکل ing بگیرد: good at drawing، interested in baking.",
    },
    criticalReading: {
      instructionFa: "به سؤالات زیر با جملات ساده و بر اساس برداشت خودت از متن پاسخ بده:",
      noteFa: "در سطح A1 پاسخ‌ها می‌توانند بسیار ساده و کوتاه باشند.",
      questions: [
        {
          questionEn: "Is the person satisfied with their life?",
          guidanceFa: "به عبارت‌هایی مثل love living here و برنامه‌های مثبتش برای آینده توجه کن.",
        },
        {
          questionEn: "Which information tells you about their personality?",
          guidanceFa: "علایق، کار خلاقانه و اشتیاق به سفر چه ویژگی‌های شخصیتی را نشان می‌دهد؟",
        },
        {
          questionEn: "What additional information would you like to know?",
          guidanceFa: "مثلاً سطح زبان فعلی، خانواده یا نوع پروژه‌های طراحی او.",
        },
      ],
    },
    retelling: {
      instructionFa: "بدون نگاه کردن به متن، شخص موردنظر (مینا) را در ۵ تا ۷ جمله معرفی کن و در پایان پنج عبارت جدید را مرور کن.",
      connectors: ["First", "Also", "In her free time", "Because"],
    },
  },
  {
    id: "a1-2-daily-routine",
    level: "A1",
    topicNumber: 2,
    titleEn: "Daily Routine",
    titleFa: "برنامه روزانه",
    textTypeEn: "Daily Schedule",
    textTypeFa: "برنامه زمان‌بندی روزانه",
    durationMinutes: 40,
    targetWordRangeFa: "۸۰ تا ۱۲۰ کلمه",
    passage: {
      titleEn: "Daniel's Typical Weekday",
      subtitleEn: "Daily Schedule • CEFR A1",
      paragraphs: [
        "Daniel usually wakes up at six thirty on weekdays. First, he drinks a glass of water and gets ready for the day. After a quick breakfast of eggs and tea, he checks his messages and leaves his apartment at seven forty-five.",
        "He goes to work by metro because the traffic is always busy in the morning. At his office, he answers emails and attends team meetings. Around one o'clock, he has lunch with two coworkers at a quiet café and takes a short break outside.",
        "In the evening, Daniel sometimes cooks pasta, reads for twenty minutes, and never uses his phone in bed. Finally, he goes to bed at ten thirty.",
      ],
    },
    preReading: {
      instructionFa: "به فعالیت‌های روزانه فکر کن. کدام فعالیت‌ها معمولاً صبح، ظهر و شب انجام می‌شوند؟",
      questions: [
        "What activities do people usually do in the morning?",
        "What do people do at midday or lunch time?",
        "What activities are common in the evening before sleep?",
      ],
      predictionPromptFa: "۵ کلمه یا فعل مرتبط با برنامه روزانه را حدس بزن (مثلاً wake, breakfast, bus, evening...):",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "متن ۸۰ تا ۱۲۰ کلمه‌ای درباره برنامه روزانه یک شخص را بخوان.",
      focusPointsFa: [
        "هدف اصلی: شناسایی ترتیب فعالیت‌ها و زمان انجام آن‌هاست.",
        "بدون توقف برای دیکشنری تا انتهای متن بخوان.",
      ],
    },
    comprehension: {
      instructionFa: "به سؤالات زیر درباره ترتیب و زمان کارهای دنیل پاسخ بده:",
      questions: [
        {
          id: "q1",
          questionEn: "What time does the person wake up?",
          sampleAnswerEn: "Daniel usually wakes up at 6:30 a.m. on weekdays.",
          evidenceQuoteEn: "Daniel usually wakes up at six thirty on weekdays.",
        },
        {
          id: "q2",
          questionEn: "What do they do after breakfast?",
          sampleAnswerEn: "After breakfast, he checks his messages and leaves his apartment at 7:45.",
          evidenceQuoteEn: "After a quick breakfast of eggs and tea, he checks his messages and leaves his apartment at seven forty-five.",
        },
        {
          id: "q3",
          questionEn: "How do they go to work?",
          sampleAnswerEn: "He goes to work by metro.",
          evidenceQuoteEn: "He goes to work by metro because the traffic is always busy in the morning.",
        },
        {
          id: "q4",
          questionEn: "What do they do in the evening?",
          sampleAnswerEn: "In the evening, he sometimes cooks pasta and reads for twenty minutes.",
          evidenceQuoteEn: "In the evening, Daniel sometimes cooks pasta, reads for twenty minutes, and never uses his phone in bed.",
        },
        {
          id: "q5",
          questionEn: "When do they go to bed?",
          sampleAnswerEn: "He goes to bed at 10:30 p.m.",
          evidenceQuoteEn: "Finally, he goes to bed at ten thirty.",
        },
      ],
      extraTaskFa: "ترتیب زمانی ۴ فعالیت اصلی دنیل از صبح تا شب را در یک خط بنویس.",
      extraTaskSampleEn: "Wakes up (6:30) → Takes the metro to work (7:45) → Has lunch and takes a break (1:00) → Reads and goes to bed (10:30).",
    },
    vocabulary: {
      instructionFa: "پنج عبارت روزمره زیر را بررسی کن و با هرکدام جمله‌ای درباره خودت بساز.",
      items: [
        { phrase: "Wake up", meaningFa: "بیدار شدن", matchVariants: ["wakes up", "wake up"] },
        { phrase: "Get ready", meaningFa: "آماده شدن", matchVariants: ["gets ready", "get ready"] },
        { phrase: "Have lunch", meaningFa: "ناهار خوردن", matchVariants: ["has lunch", "have lunch"] },
        { phrase: "Take a break", meaningFa: "استراحت کردن", matchVariants: ["takes a short break", "takes a break", "take a break"] },
        { phrase: "Go to bed", meaningFa: "خوابیدن", matchVariants: ["goes to bed", "go to bed"] },
      ],
      grammarFocusTitleFa: "زمان حال ساده (Present Simple) و قیدهای تکرار",
      grammarFocusPointsFa: [
        "اضافه شدن s/es به فعل برای سوم شخص مفرد (wakes, checks, goes, has)",
        "جایگاه قیدهای تکرار usually، sometimes، always و never پیش از فعل اصلی و پس از فعل be",
        "حروف اضافه زمان: at six thirty، on weekdays، in the evening",
      ],
      grammarMiniGuideFa: "قیدهای تکرار (usually, sometimes, never) قبل از فعل اصلی می‌آیند (Daniel usually wakes up)، اما بعد از فعل to be قرار می‌گیرند (traffic is always busy).",
    },
    criticalReading: {
      instructionFa: "درباره سبک زندگی دنیل نظر خودت را بنویس:",
      questions: [
        {
          questionEn: "Is this person's routine healthy?",
          guidanceFa: "خواب منظم، استراحت کوتاه و دوری از موبایل در رختخواب چه نشانه‌ای دارد؟ آیا ورزش در برنامه هست؟",
        },
        {
          questionEn: "Which activity takes the most time?",
          guidanceFa: "ساعت شروع و پایان کار اداری او را با بقیه بخش‌های روز مقایسه کن.",
        },
        {
          questionEn: "What would you change about this routine?",
          guidanceFa: "مثلاً اضافه کردن ۳۰ دقیقه پیاده‌روی یا ورزش صبحگاهی.",
        },
      ],
    },
    retelling: {
      instructionFa: "برنامه روزانه شخص را بدون نگاه کردن به متن توضیح بده. از first، then، after that و finally استفاده کن.",
      connectors: ["First", "Then", "After that", "Finally"],
    },
  },
  {
    id: "a1-3-food-and-healthy-eating",
    level: "A1",
    topicNumber: 3,
    titleEn: "Food and Healthy Eating",
    titleFa: "غذا و تغذیه سالم",
    textTypeEn: "Short Informational Text",
    textTypeFa: "متن کوتاه اطلاعاتی",
    durationMinutes: 40,
    targetWordRangeFa: "۱۰۰ تا ۱۳۰ کلمه",
    passage: {
      titleEn: "Simple Steps to a Healthy Diet",
      subtitleEn: "Short Informational Text • CEFR A1",
      paragraphs: [
        "Eating healthy food every day gives your body energy and helps you feel strong. A balanced diet includes some whole grains, lean protein, fruit, and plenty of fresh vegetables. People should eat vegetables because they contain important vitamins and natural fiber.",
        "Water is also essential for good health. Experts say adults should drink enough water—around six to eight glasses each day—especially when the weather is warm. You shouldn't wait until you feel very thirsty.",
        "At the same time, people should limit their sugar intake. You shouldn't eat too many sweet snacks or drink any sugary sodas before sleep. Small daily choices can make a big difference to your health.",
      ],
    },
    preReading: {
      instructionFa: "پیش از خواندن متن، به عادت‌های غذایی سالم و ناسالم فکر کن:",
      questions: [
        "What makes food healthy?",
        "What do people usually eat for breakfast?",
        "Which foods are considered unhealthy?",
      ],
      predictionPromptFa: "۵ کلمه انگلیسی درباره تغذیه سالم حدس بزن (مثلاً vegetables, water, vitamins, sugar...):",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "متن ۱۰۰ تا ۱۳۰ کلمه‌ای درباره غذاهای سالم را پیوسته بخوان و پیام اصلی آن را کشف کن.",
      focusPointsFa: [
        "بدون توقف برای دیکشنری کل متن را یک‌بار مرور کن.",
        "به سه توصیه اصلی نویسنده (غذا، آب، قند) توجه کن.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال درک مطلب زیر بر اساس متن پاسخ بده:",
      questions: [
        {
          id: "q1",
          questionEn: "What is a balanced diet?",
          sampleAnswerEn: "A balanced diet includes whole grains, lean protein, fruit, and plenty of fresh vegetables.",
          evidenceQuoteEn: "A balanced diet includes some whole grains, lean protein, fruit, and plenty of fresh vegetables.",
        },
        {
          id: "q2",
          questionEn: "Why should people eat vegetables?",
          sampleAnswerEn: "Because they contain important vitamins and natural fiber.",
          evidenceQuoteEn: "People should eat vegetables because they contain important vitamins and natural fiber.",
        },
        {
          id: "q3",
          questionEn: "How much water should people drink according to the text?",
          sampleAnswerEn: "Adults should drink around six to eight glasses of water each day.",
          evidenceQuoteEn: "Experts say adults should drink enough water—around six to eight glasses each day—especially when the weather is warm.",
        },
        {
          id: "q4",
          questionEn: "Which foods should people limit?",
          sampleAnswerEn: "People should limit their sugar intake, sweet snacks, and sugary sodas.",
          evidenceQuoteEn: "At the same time, people should limit their sugar intake. You shouldn't eat too many sweet snacks or drink any sugary sodas before sleep.",
        },
        {
          id: "q5",
          questionEn: "What is the main message?",
          sampleAnswerEn: "Small daily choices in food and drink make a big difference to your overall health.",
          evidenceQuoteEn: "Small daily choices can make a big difference to your health.",
        },
      ],
      extraTaskFa: "تفاوت میان غذاهایی که باید بخوریم و غذاهایی که باید محدود کنیم را در دو خط خلاصه کن.",
      extraTaskSampleEn: "Eat more: fresh vegetables, fruit, whole grains, lean protein, and water. Limit: sweet snacks and sugary sodas.",
    },
    vocabulary: {
      instructionFa: "پنج عبارت کلیدی تغذیه را یاد بگیر و برای هرکدام جمله بساز.",
      items: [
        { phrase: "Balanced diet", meaningFa: "رژیم متعادل", matchVariants: ["balanced diet"] },
        { phrase: "Fresh vegetables", meaningFa: "سبزیجات تازه", matchVariants: ["fresh vegetables"] },
        { phrase: "Healthy food", meaningFa: "غذای سالم", matchVariants: ["healthy food"] },
        { phrase: "Drink enough water", meaningFa: "آب کافی نوشیدن", matchVariants: ["drink enough water"] },
        { phrase: "Sugar intake", meaningFa: "میزان مصرف قند", matchVariants: ["sugar intake"] },
      ],
      grammarFocusTitleFa: "ساختارهای توصیه (should / shouldn't) و کمیت‌سنج‌ها (some / any)",
      grammarFocusPointsFa: [
        "کاربرد should + فعل ساده برای توصیه مثبت (People should eat vegetables)",
        "کاربرد shouldn't + فعل ساده برای منع یا پرهیز (You shouldn't eat too many sweet snacks)",
        "تفاوت some در جملات مثبت (some whole grains) و any در جملات منفی (shouldn't drink any sugary sodas)",
      ],
      grammarMiniGuideFa: "بعد از should و shouldn't همیشه فعل به‌شکل ساده (بدون to و بدون s) می‌آید. همچنین some معمولاً در جملات مثبت و any در جملات منفی و سؤالی به کار می‌رود.",
    },
    criticalReading: {
      instructionFa: "توصیه‌های متن را به‌صورت ساده ارزیابی کن:",
      questions: [
        {
          questionEn: "Does the text give practical advice?",
          guidanceFa: "آیا توصیه‌ها (مثل ۶ تا ۸ لیوان آب یا کاهش نوشابه) در زندگی روزمره قابل اجرا هستند؟",
        },
        {
          questionEn: "Is every recommendation explained?",
          guidanceFa: "دلیل خوردن سبزیجات گفته شده، اما آیا دلیل محدود کردن قند به‌طور کامل توضیح داده شده است؟",
        },
        {
          questionEn: "What other healthy habits could be included?",
          guidanceFa: "مثلاً خواب کافی، ورزش منظم یا پخت‌وپز خانگی.",
        },
      ],
    },
    retelling: {
      instructionFa: "سه توصیه مهم متن را بدون نگاه کردن به آن بازگو کن و پنج عبارت جدید را مرور کن.",
      connectors: ["First, people should", "Second", "Finally, you shouldn't"],
    },
  },
  {
    id: "a1-4-my-hometown",
    level: "A1",
    topicNumber: 4,
    titleEn: "My Hometown",
    titleFa: "زادگاه من",
    textTypeEn: "Descriptive Text",
    textTypeFa: "متن توصیفی",
    durationMinutes: 40,
    targetWordRangeFa: "۱۰۰ تا ۱۳۰ کلمه",
    passage: {
      titleEn: "Welcome to Rasht: The City of Rain",
      subtitleEn: "Descriptive Text • CEFR A1",
      paragraphs: [
        "My hometown is Rasht. It is located in northern Iran, close to the Caspian Sea and green mountains. Rasht is a medium-sized city with friendly people and delicious local food.",
        "In the centre of the city, there is a famous main square and a lively traditional bazaar. This square is a popular tourist attraction where families walk in the evening. Next to the main street, there are modern cafés and a large shopping centre. Good public transport makes it easy to travel between different areas.",
        "The weather is often mild and rainy, especially in autumn. I live in a quiet neighbourhood near a small park, and I love the fresh green trees and peaceful atmosphere of my city.",
      ],
    },
    preReading: {
      instructionFa: "به شهر خودت فکر کن. چه مکان‌ها، آب‌وهوا و ویژگی‌هایی در آن وجود دارد؟",
      questions: [
        "What places exist in your city (parks, markets, squares)?",
        "How would you describe the weather in your hometown?",
        "What do visitors usually enjoy about your city?",
      ],
      predictionPromptFa: "۵ کلمه انگلیسی که در توصیف یک شهر انتظار داری ببینی بنویس:",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "متن ۱۰۰ تا ۱۳۰ کلمه‌ای درباره یک شهر را بخوان و تصویر کلی شهر را در ذهنت بساز.",
      focusPointsFa: [
        "موقعیت جغرافیایی، مکان‌های دیدنی و آب‌وهوای شهر را تشخیص بده.",
        "احساس کلی نویسنده نسبت به شهر را پیدا کن.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال زیر درباره شهر توصیف‌شده پاسخ بده:",
      questions: [
        {
          id: "q1",
          questionEn: "Where is the city?",
          sampleAnswerEn: "Rasht is located in northern Iran, close to the Caspian Sea and green mountains.",
          evidenceQuoteEn: "It is located in northern Iran, close to the Caspian Sea and green mountains.",
        },
        {
          id: "q2",
          questionEn: "Is it large or small?",
          sampleAnswerEn: "It is a medium-sized city.",
          evidenceQuoteEn: "Rasht is a medium-sized city with friendly people and delicious local food.",
        },
        {
          id: "q3",
          questionEn: "What places can people visit?",
          sampleAnswerEn: "People can visit the famous main square, a traditional bazaar, modern cafés, a shopping centre, and parks.",
          evidenceQuoteEn: "In the centre of the city, there is a famous main square and a lively traditional bazaar... there are modern cafés and a large shopping centre.",
        },
        {
          id: "q4",
          questionEn: "What is the weather like?",
          sampleAnswerEn: "The weather is often mild and rainy, especially in autumn.",
          evidenceQuoteEn: "The weather is often mild and rainy, especially in autumn.",
        },
        {
          id: "q5",
          questionEn: "What does the writer like about the city?",
          sampleAnswerEn: "The writer loves the fresh green trees and peaceful atmosphere of the city.",
          evidenceQuoteEn: "I love the fresh green trees and peaceful atmosphere of my city.",
        },
      ],
      extraTaskFa: "سه ویژگی مثبت که نویسنده برای شهرش ذکر کرده لیست کن.",
      extraTaskSampleEn: "Friendly people and delicious local food, good public transport, and fresh green trees with a peaceful atmosphere.",
    },
    vocabulary: {
      instructionFa: "پنج عبارت توصیف مکان زیر را یاد بگیر و برای شهر خودت جمله بساز.",
      items: [
        { phrase: "Located in", meaningFa: "واقع‌شده در", matchVariants: ["located in"] },
        { phrase: "Shopping centre", meaningFa: "مرکز خرید", matchVariants: ["shopping centre"] },
        { phrase: "Public transport", meaningFa: "حمل‌ونقل عمومی", matchVariants: ["public transport", "Public transport"] },
        { phrase: "Tourist attraction", meaningFa: "جاذبه گردشگری", matchVariants: ["tourist attraction"] },
        { phrase: "Quiet neighbourhood", meaningFa: "محله آرام", matchVariants: ["quiet neighbourhood"] },
      ],
      grammarFocusTitleFa: "ساختار There is / There are و حروف اضافه مکان",
      grammarFocusPointsFa: [
        "There is برای اسم مفرد (there is a famous main square)",
        "There are برای اسم جمع (there are modern cafés)",
        "حروف اضافه مکان: in northern Iran، close to، in the centre of، next to، near، between",
      ],
      grammarMiniGuideFa: "برای معرفی مکان‌های موجود در یک شهر از There is (مفرد) و There are (جمع) استفاده می‌کنیم و با حروف اضافه مثل next to و near موقعیت دقیق آن‌ها را نشان می‌دهیم.",
    },
    criticalReading: {
      instructionFa: "نگرش نویسنده نسبت به شهر را بررسی کن:",
      questions: [
        {
          questionEn: "Does the writer have a positive opinion?",
          guidanceFa: "آیا نویسنده از مشکلی در شهر نام برده یا فقط ویژگی‌های مثبت گفته است؟",
        },
        {
          questionEn: "Which details support that opinion?",
          guidanceFa: "صفاتی مثل friendly، delicious، lively، peaceful و فعل love را بررسی کن.",
        },
        {
          questionEn: "Would you like to visit this city?",
          guidanceFa: "پاسخ خودت را با یک یا دو دلیل ساده بنویس.",
        },
      ],
    },
    retelling: {
      instructionFa: "شهر توصیف‌شده در متن را بدون نگاه کردن به متن در ۶ جمله معرفی کن.",
      connectors: ["It is located in", "There is", "There are", "The weather is"],
    },
  },
  {
    id: "a1-5-shopping",
    level: "A1",
    topicNumber: 5,
    titleEn: "Shopping",
    titleFa: "خرید و نقد محصول",
    textTypeEn: "Advertisement and Short Review",
    textTypeFa: "آگهی تبلیغاتی و نقد کوتاه مشتری",
    durationMinutes: 40,
    targetWordRangeFa: "۸۰ تا ۱۲۰ کلمه",
    passage: {
      titleEn: "AeroSound Wireless Headphones — Ad & Review",
      subtitleEn: "Advertisement and Short Review • CEFR A1",
      paragraphs: [
        "SPECIAL OFFER: AeroSound Mini Headphones are on sale this week for only $39! They are lighter than most models, offer clear sound, and have a 20-hour battery. Made with high quality materials, they are affordable and perfect for students and travellers.",
        "Customer review (4.5/5 – Reza M.): I bought these headphones last month, and I am very happy with them. The sound is clearer than my old pair, and the ear cushions feel softer. The plastic case feels a bit cheap, so be careful when packing them. Still, at this price, they are definitely worth the money, and I recommend them.",
      ],
    },
    preReading: {
      instructionFa: "به این فکر کن که هنگام خرید چه اطلاعاتی برایت مهم است: قیمت، کیفیت، برند یا ضمانت؟",
      questions: [
        "What information is most important to you when buying a product?",
        "Do you trust advertisements or customer reviews more?",
        "What words do you usually see in online product ads?",
      ],
      predictionPromptFa: "۵ کلمه مرتبط با خرید آنلاین و نقد محصول را حدس بزن (مثلاً price, sale, battery, review...):",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "آگهی محصول و نقد کوتاه مشتری (۸۰ تا ۱۲۰ کلمه) را بخوان و تفاوت لحن دو پاراگراف را ببین.",
      focusPointsFa: [
        "پاراگراف اول آگهی فروشنده و پاراگراف دوم تجربه خریدار واقعی است.",
        "محصول، قیمت و نظر نهایی خریدار را سریع پیدا کن.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال زیر درباره آگهی و نقد مشتری پاسخ بده:",
      questions: [
        {
          id: "q1",
          questionEn: "What product is being advertised?",
          sampleAnswerEn: "AeroSound Mini Wireless Headphones are being advertised.",
          evidenceQuoteEn: "AeroSound Mini Headphones are on sale this week for only $39!",
        },
        {
          id: "q2",
          questionEn: "How much does it cost?",
          sampleAnswerEn: "It costs $39 this week.",
          evidenceQuoteEn: "AeroSound Mini Headphones are on sale this week for only $39!",
        },
        {
          id: "q3",
          questionEn: "What features does it have?",
          sampleAnswerEn: "They are light, offer clear sound, have a 20-hour battery, and are made with high quality materials.",
          evidenceQuoteEn: "They are lighter than most models, offer clear sound, and have a 20-hour battery. Made with high quality materials...",
        },
        {
          id: "q4",
          questionEn: "Does the reviewer recommend it?",
          sampleAnswerEn: "Yes, the reviewer recommends the headphones.",
          evidenceQuoteEn: "Still, at this price, they are definitely worth the money, and I recommend them.",
        },
        {
          id: "q5",
          questionEn: "Why?",
          sampleAnswerEn: "Because the sound is clear, the ear cushions are soft, and they are worth the money for that price.",
          evidenceQuoteEn: "The sound is clearer than my old pair, and the ear cushions feel softer... at this price, they are definitely worth the money.",
        },
      ],
      extraTaskFa: "یک نقطه ضعف که در آگهی نبود اما خریدار به آن اشاره کرد را بنویس.",
      extraTaskSampleEn: "The plastic case feels a bit cheap, so you need to be careful when packing them.",
    },
    vocabulary: {
      instructionFa: "پنج عبارت خرید زیر را یاد بگیر و برای هرکدام یک جمله بساز.",
      items: [
        { phrase: "On sale", meaningFa: "حراج", matchVariants: ["on sale"] },
        { phrase: "Affordable", meaningFa: "مقرون‌به‌صرفه", matchVariants: ["affordable"] },
        { phrase: "High quality", meaningFa: "باکیفیت", matchVariants: ["high quality"] },
        { phrase: "Customer review", meaningFa: "نظر مشتری", matchVariants: ["Customer review", "customer review"] },
        { phrase: "Worth the money", meaningFa: "ارزش پول را داشتن", matchVariants: ["worth the money"] },
      ],
      grammarFocusTitleFa: "صفات توصیفی و صفات مقایسه‌ای (Comparatives)",
      grammarFocusPointsFa: [
        "صفات کوتاه + er + than برای مقایسه (lighter than, clearer than, softer)",
        "صفات توصیفی پیش از اسم (clear sound, plastic case, old pair)",
        "عبارت‌های قیمتی و ارزشی (for only $39, at this price, worth the money)",
      ],
      grammarMiniGuideFa: "برای مقایسه دو کالا با صفات تک‌بخشی، پسوند er و کلمه than به کار می‌بریم: lighter than most models (سبک‌تر از اکثر مدل‌ها)، clearer than my old pair.",
    },
    criticalReading: {
      instructionFa: "تفاوت هدف آگهی و نقد مشتری را تحلیل کن:",
      questions: [
        {
          questionEn: "Is the advertisement trying to persuade readers?",
          guidanceFa: "به علامت تعجب، عبارت SPECIAL OFFER و صفات صرفاً مثبت دقت کن.",
        },
        {
          questionEn: "Is the review positive or negative?",
          guidanceFa: "امتیاز 4.5 از 5 و ترکیب نکات مثبت با یک ایراد کوچک چه تعادلی می‌سازد؟",
        },
        {
          questionEn: "Which information is more useful for a buyer?",
          guidanceFa: "چرا اشاره خریدار به کیفیت قاب پلاستیکی برای تصمیم‌گیری ارزشمند است؟",
        },
      ],
    },
    retelling: {
      instructionFa: "محصول را بدون نگاه کردن به متن معرفی کن و توضیح بده آیا خرید آن را پیشنهاد می‌کنی یا خیر.",
      connectors: ["This product is", "On the positive side", "However", "Overall"],
    },
  },

  // ==================== A2 – Elementary ====================
  {
    id: "a2-1-memorable-travel-experience",
    level: "A2",
    topicNumber: 1,
    titleEn: "A Memorable Travel Experience",
    titleFa: "یک تجربه سفر به‌یادماندنی",
    textTypeEn: "Personal Narrative",
    textTypeFa: "روایت شخصی",
    durationMinutes: 40,
    targetWordRangeFa: "۱۵۰ تا ۲۲۰ کلمه",
    passage: {
      titleEn: "The Unexpected Detour to Masuleh",
      subtitleEn: "Personal Narrative • CEFR A2",
      paragraphs: [
        "Last spring, I decided to take a trip to the mountain village of Masuleh with my cousin Amir. I had looked forward to this weekend for weeks because I needed a break from city noise. On Friday morning, we packed our backpacks and set off early before sunrise.",
        "At first, the drive was smooth and relaxing. Green hills appeared through the mist, and we listened to our favourite music. However, about thirty kilometres before the village, we ran into a problem: one of our tyres went completely flat on a narrow forest road with no mobile signal.",
        "We tried to change the tyre ourselves, but the spare jack was broken. Suddenly, an elderly local farmer stopped his small truck beside us. He smiled, lent us his tools, and helped us fix the wheel in twenty minutes. Then he invited us to his house for hot tea and fresh bread.",
        "Eventually, we arrived in Masuleh in the afternoon, walked along the terraced rooftops, and had a great time. I would definitely visit again, not just for the scenery, but because of the kindness we experienced.",
      ],
    },
    preReading: {
      instructionFa: "قبل از خواندن داستان، به این سؤالات فکر کن و ۵ واژه مرتبط با سفر را حدس بزن:",
      questions: [
        "What makes a trip memorable?",
        "What problems can happen during a journey?",
        "What information do travel stories usually include?",
      ],
      predictionPromptFa: "پنج واژه انگلیسی مرتبط با سفر و ماجراهای جاده‌ای را حدس بزن:",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "داستان سفر یک شخص را بخوان و خط زمانی اتفاقات را دنبال کن.",
      focusPointsFa: [
        "موضوع اصلی داستان را پیدا کن.",
        "ترتیب اتفاقات را در ذهنت مشخص کن.",
        "بدون دیکشنری خواندن را تا انتها ادامه بده.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال زیر پاسخ بده و سپس ترتیب پنج اتفاق داستان را مشخص کن.",
      questions: [
        {
          id: "q1",
          questionEn: "Where did the person travel?",
          sampleAnswerEn: "They travelled to the mountain village of Masuleh.",
          evidenceQuoteEn: "Last spring, I decided to take a trip to the mountain village of Masuleh with my cousin Amir.",
        },
        {
          id: "q2",
          questionEn: "Who did they travel with?",
          sampleAnswerEn: "They travelled with their cousin Amir.",
          evidenceQuoteEn: "I decided to take a trip to the mountain village of Masuleh with my cousin Amir.",
        },
        {
          id: "q3",
          questionEn: "What happened during the journey?",
          sampleAnswerEn: "One of their tyres went flat on a narrow forest road with no signal, and their spare jack was broken, so a local farmer helped them fix it.",
          evidenceQuoteEn: "we ran into a problem: one of our tyres went completely flat... an elderly local farmer stopped his small truck beside us... and helped us fix the wheel.",
        },
        {
          id: "q4",
          questionEn: "What was the most memorable moment?",
          sampleAnswerEn: "Being helped by the kind local farmer who also invited them for hot tea and fresh bread.",
          evidenceQuoteEn: "Then he invited us to his house for hot tea and fresh bread... not just for the scenery, but because of the kindness we experienced.",
        },
        {
          id: "q5",
          questionEn: "Would the person visit that place again?",
          sampleAnswerEn: "Yes, they would definitely visit Masuleh again.",
          evidenceQuoteEn: "I would definitely visit again, not just for the scenery, but because of the kindness we experienced.",
        },
      ],
      extraTaskFa: "ترتیب پنج اتفاق اصلی داستان را از ۱ تا ۵ بنویس.",
      extraTaskSampleEn: "1) Packed and set off early. 2) Had a flat tyre with a broken jack. 3) A local farmer helped fix the wheel. 4) Drank tea and ate bread at the farmer's house. 5) Arrived in Masuleh and walked on the rooftops.",
    },
    vocabulary: {
      instructionFa: "پنج عبارت روایی سفر زیر را یاد بگیر و برای هرکدام یک جمله در زمان گذشته بساز.",
      items: [
        { phrase: "Set off", meaningFa: "راه افتادن", matchVariants: ["set off"] },
        { phrase: "Run into a problem", meaningFa: "با مشکلی مواجه شدن", matchVariants: ["ran into a problem", "run into a problem"] },
        { phrase: "Take a trip", meaningFa: "به سفر رفتن", matchVariants: ["take a trip", "took a trip"] },
        { phrase: "Look forward to", meaningFa: "مشتاق بودن", matchVariants: ["looked forward to", "look forward to"] },
        { phrase: "Have a great time", meaningFa: "اوقات خوشی داشتن", matchVariants: ["had a great time", "have a great time"] },
      ],
      grammarFocusTitleFa: "گذشته ساده (Past Simple)، افعال بی‌قاعده و قیدهای زمانی",
      grammarFocusPointsFa: [
        "افعال بی‌قاعده در متن: set → set، run → ran، go → went، lend → lent، have → had",
        "افعال باقاعده: decided, packed, appeared, stopped, smiled, arrived",
        "قیدهای ترتیب و زمان: Last spring, At first, Suddenly, Then, Eventually",
      ],
      grammarMiniGuideFa: "در روایت‌های شخصی زمان غالب Past Simple است. استفاده از قیدهای زمانی مانند At first، Suddenly و Eventually به خواننده کمک می‌کند نقطه اوج و پایان‌بندی داستان را حس کند.",
    },
    criticalReading: {
      instructionFa: "تجربه نویسنده را عمیق‌تر تحلیل کن:",
      questions: [
        {
          questionEn: "Was the trip successful?",
          guidanceFa: "با وجود پنچر شدن ماشین، چرا نویسنده سفر را موفق و عالی می‌داند؟",
        },
        {
          questionEn: "How did the writer react to unexpected problems?",
          guidanceFa: "آیا تسلیم شدند و برگشتند یا با کمک دیگران ادامه دادند؟",
        },
        {
          questionEn: "What can readers learn from this experience?",
          guidanceFa: "درباره آماده‌سازی تجهیزات خودرو و نیز ارزش مهربانی انسان‌ها در سفر فکر کن.",
        },
      ],
    },
    retelling: {
      instructionFa: "داستان را بدون نگاه کردن به متن با ترتیب زمانی بازگو کن. از at first، then، suddenly و eventually استفاده کن.",
      connectors: ["At first", "Suddenly", "Then", "Eventually"],
    },
  },
  {
    id: "a2-2-technology-in-everyday-life",
    level: "A2",
    topicNumber: 2,
    titleEn: "Technology in Everyday Life",
    titleFa: "فناوری در زندگی روزمره",
    textTypeEn: "Informational Article",
    textTypeFa: "مقاله اطلاعاتی",
    durationMinutes: 40,
    targetWordRangeFa: "۱۵۰ تا ۲۰۰ کلمه",
    passage: {
      titleEn: "Living With Screens: Helpful Tool or Daily Distraction?",
      subtitleEn: "Informational Article • CEFR A2",
      paragraphs: [
        "Today, most people depend on digital devices such as smartphones, laptops, and smartwatches from the moment they wake up. Technology helps us save time in many practical ways. We can pay bills online, check bus schedules in seconds, and keep in touch with family members who live far away.",
        "Technology is also changing the way people study. Students and adults are now using educational apps, video lessons, and online dictionaries to access information faster than ever before. Learning a new language or skill has become much easier and cheaper than it was twenty years ago.",
        "Although these tools bring huge benefits, spending too much time online can create real problems. Excessive screen time often causes tired eyes, poor sleep, and lower concentration during work or study. Because phones send constant notifications, many people check their screens even during family meals.",
        "Overall, technology is a powerful helper when we control it carefully. The key is not to avoid devices completely, but to build healthier daily habits.",
      ],
    },
    preReading: {
      instructionFa: "پیش از خواندن مقاله، درباره نقش دستگاه‌های هوشمند در زندگی روزمره‌ات فکر کن:",
      questions: [
        "Which devices do people use every day?",
        "How has technology changed communication?",
        "Can people live without smartphones?",
      ],
      predictionPromptFa: "۵ کلمه انگلیسی درباره تکنولوژی و زندگی روزمره حدس بزن:",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "متن ۱۵۰ تا ۲۰۰ کلمه‌ای درباره نقش تکنولوژی در زندگی روزمره را بخوان.",
      focusPointsFa: [
        "ایده اصلی مقاله را پیدا کن.",
        "حداقل سه مثال از کاربرد یا تأثیر تکنولوژی در متن شناسایی کن.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال زیر درباره مقاله پاسخ بده:",
      questions: [
        {
          id: "q1",
          questionEn: "Which devices are mentioned?",
          sampleAnswerEn: "Smartphones, laptops, and smartwatches are mentioned.",
          evidenceQuoteEn: "most people depend on digital devices such as smartphones, laptops, and smartwatches.",
        },
        {
          id: "q2",
          questionEn: "How does technology help people?",
          sampleAnswerEn: "It saves time by letting people pay bills online, check schedules, and keep in touch with family far away.",
          evidenceQuoteEn: "We can pay bills online, check bus schedules in seconds, and keep in touch with family members who live far away.",
        },
        {
          id: "q3",
          questionEn: "What problems can excessive screen time cause?",
          sampleAnswerEn: "It can cause tired eyes, poor sleep, lower concentration, and distractions during family meals.",
          evidenceQuoteEn: "Excessive screen time often causes tired eyes, poor sleep, and lower concentration during work or study.",
        },
        {
          id: "q4",
          questionEn: "How do people use technology for learning?",
          sampleAnswerEn: "They use educational apps, video lessons, and online dictionaries to access information faster.",
          evidenceQuoteEn: "Students and adults are now using educational apps, video lessons, and online dictionaries to access information faster than ever before.",
        },
        {
          id: "q5",
          questionEn: "What is the writer's overall opinion?",
          sampleAnswerEn: "Technology is helpful if we control it and build healthier daily habits rather than avoiding it completely.",
          evidenceQuoteEn: "Overall, technology is a powerful helper when we control it carefully. The key is not to avoid devices completely, but to build healthier daily habits.",
        },
      ],
      extraTaskFa: "دو مزیت و دو مشکل تکنولوژی را که در متن آمده مقایسه کن.",
      extraTaskSampleEn: "Benefits: saves time on daily tasks, makes learning faster and cheaper. Problems: tired eyes and poor sleep, constant notifications hurting focus.",
    },
    vocabulary: {
      instructionFa: "پنج عبارت پرکاربرد فناوری زیر را بررسی کن و با هرکدام جمله بساز.",
      items: [
        { phrase: "Keep in touch", meaningFa: "در ارتباط ماندن", matchVariants: ["keep in touch"] },
        { phrase: "Depend on", meaningFa: "وابسته بودن", matchVariants: ["depend on"] },
        { phrase: "Save time", meaningFa: "صرفه‌جویی در زمان", matchVariants: ["save time"] },
        { phrase: "Access information", meaningFa: "دسترسی به اطلاعات", matchVariants: ["access information"] },
        { phrase: "Spend time online", meaningFa: "وقت گذراندن آنلاین", matchVariants: ["spending too much time online", "spend time online"] },
      ],
      grammarFocusTitleFa: "Present Simple، Present Continuous، صفات مقایسه‌ای و because / although",
      grammarFocusPointsFa: [
        "Present Simple برای واقعیت‌های عمومی (Technology helps us save time)",
        "Present Continuous برای تغییرات جاری (Technology is also changing..., Students are now using...)",
        "صفات مقایسه‌ای: faster than, easier and cheaper than, healthier",
        "ربط‌دهنده‌های علت و تضاد: because (دلیل) و although (اگرچه / تضاد)",
      ],
      grammarMiniGuideFa: "با although یک تضاد را معرفی می‌کنیم (Although these tools bring huge benefits, ...) و با because دلیل یک پدیده را بیان می‌کنیم (Because phones send constant notifications, ...).",
    },
    criticalReading: {
      instructionFa: "متوازن بودن دیدگاه نویسنده را ارزیابی کن:",
      questions: [
        {
          questionEn: "Does the writer focus more on advantages or disadvantages?",
          guidanceFa: "تعداد پاراگراف‌های اختصاص‌یافته به مزایا و معایب را بشمار.",
        },
        {
          questionEn: "Are the examples convincing?",
          guidanceFa: "آیا مثال‌هایی مثل اعلان‌های گوشی سر میز غذا برای زندگی واقعی ملموس‌اند؟",
        },
        {
          questionEn: "What important point is missing?",
          guidanceFa: "مثلاً حریم خصوصی، هزینه دستگاه‌ها یا تأثیر بر فعالیت بدنی کودکان.",
        },
      ],
    },
    retelling: {
      instructionFa: "متن را بدون نگاه کردن به آن در یک خلاصه ۵ تا ۷ جمله‌ای بازنویسی کن و نظر خودت را هم اضافه کن.",
      connectors: ["Although", "For example", "However", "In my opinion"],
    },
  },
  {
    id: "a2-3-education-and-learning",
    level: "A2",
    topicNumber: 3,
    titleEn: "Education and Learning",
    titleFa: "آموزش و یادگیری",
    textTypeEn: "Educational Article",
    textTypeFa: "مقاله آموزشی",
    durationMinutes: 40,
    targetWordRangeFa: "۱۵۰ تا ۲۲۰ کلمه",
    passage: {
      titleEn: "Online Classes vs. Traditional Classrooms",
      subtitleEn: "Educational Article • CEFR A2",
      paragraphs: [
        "In recent years, online learning has become much more popular around the world. One major benefit is flexibility: learners can study independently from home and choose their own schedule. Digital platforms also offer rich learning materials, such as recorded videos and interactive quizzes, which students can review anytime.",
        "However, many learners still prefer traditional classrooms. A physical classroom provides a structured learning environment where students can ask immediate questions and discuss ideas face to face. Because teachers can see students' reactions, they can easily notice when someone needs help.",
        "Online learners often face special challenges. Without a teacher standing in front of them, it can be harder to pay attention and avoid home distractions. Some students also feel lonely when they cannot talk to classmates during breaks.",
        "In both methods, personal motivation plays the biggest role. Whether you sit in a classroom or study on a laptop, you can only make progress if you practice regularly and stay curious. The best choice depends on each student's personality and goals.",
      ],
    },
    preReading: {
      instructionFa: "درباره تجربه‌های خودت از کلاس حضوری و آموزش آنلاین فکر کن:",
      questions: [
        "How do people learn new skills?",
        "Is online learning effective?",
        "What makes a good learning environment?",
      ],
      predictionPromptFa: "۵ کلمه انگلیسی مرتبط با یادگیری آنلاین و حضوری حدس بزن:",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "متن درباره تفاوت یادگیری حضوری و آنلاین را یک‌بار سریع بخوان و دیدگاه کلی نویسنده را بیاب.",
      focusPointsFa: [
        "مزایای آموزش آنلاین و کلاس حضوری را از هم تفکیک کن.",
        "به نقش انگیزه (motivation) در پاراگراف آخر دقت کن.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال درک مطلب زیر پاسخ بده:",
      questions: [
        {
          id: "q1",
          questionEn: "What are the benefits of online learning?",
          sampleAnswerEn: "Flexibility to study from home on your own schedule, plus rich digital learning materials that can be reviewed anytime.",
          evidenceQuoteEn: "One major benefit is flexibility: learners can study independently from home and choose their own schedule. Digital platforms also offer rich learning materials...",
        },
        {
          id: "q2",
          questionEn: "Why do some students prefer classrooms?",
          sampleAnswerEn: "Classrooms provide a structured environment for immediate questions, face-to-face discussion, and quick help from teachers.",
          evidenceQuoteEn: "A physical classroom provides a structured learning environment where students can ask immediate questions and discuss ideas face to face.",
        },
        {
          id: "q3",
          questionEn: "What challenges do online learners face?",
          sampleAnswerEn: "It can be harder to pay attention and avoid home distractions, and some students feel lonely without classmates.",
          evidenceQuoteEn: "it can be harder to pay attention and avoid home distractions. Some students also feel lonely when they cannot talk to classmates.",
        },
        {
          id: "q4",
          questionEn: "What role does motivation play?",
          sampleAnswerEn: "Personal motivation plays the biggest role in making progress in both learning methods.",
          evidenceQuoteEn: "In both methods, personal motivation plays the biggest role... you can only make progress if you practice regularly.",
        },
        {
          id: "q5",
          questionEn: "What is the main conclusion?",
          sampleAnswerEn: "The best learning method depends on each student's personality and goals, as long as they practice regularly.",
          evidenceQuoteEn: "The best choice depends on each student's personality and goals.",
        },
      ],
      extraTaskFa: "سه تفاوت کلیدی بین کلاس آنلاین و حضوری را به‌صورت کوتاه یادداشت کن.",
      extraTaskSampleEn: "1) Schedule flexibility vs. fixed structure. 2) Recorded materials vs. live face-to-face discussion. 3) Home distractions/loneliness vs. direct teacher supervision.",
    },
    vocabulary: {
      instructionFa: "پنج عبارت آموزشی زیر را بررسی کن و با هرکدام یک جمله جدید بنویس.",
      items: [
        { phrase: "Learning environment", meaningFa: "محیط یادگیری", matchVariants: ["learning environment"] },
        { phrase: "Study independently", meaningFa: "مستقل مطالعه کردن", matchVariants: ["study independently"] },
        { phrase: "Make progress", meaningFa: "پیشرفت کردن", matchVariants: ["make progress"] },
        { phrase: "Learning materials", meaningFa: "منابع آموزشی", matchVariants: ["learning materials"] },
        { phrase: "Pay attention", meaningFa: "توجه کردن", matchVariants: ["pay attention"] },
      ],
      grammarFocusTitleFa: "افعال مدال (Modal Verbs)، صفات مقایسه‌ای و ساختارهای بیان دلیل",
      grammarFocusPointsFa: [
        "Modal verbs در متن: can (توانایی/امکان) و cannot (عدم امکان)",
        "مقایسه‌ای و عالی: much more popular, harder, the biggest role, the best choice",
        "ساختار بیان دلیل: Because teachers can see..., they can easily notice...",
      ],
      grammarMiniGuideFa: "برای تقویت صفات مقایسه‌ای چندبخشی از much more استفاده می‌شود (much more popular). همچنین از Because برای توضیح علت و از However برای معرفی سوی دیگر بحث بهره می‌بریم.",
    },
    criticalReading: {
      instructionFa: "استدلال مقاله را از زاویه انتقادی بسنج:",
      questions: [
        {
          questionEn: "Which learning method does the writer prefer?",
          guidanceFa: "آیا نویسنده یک روش را برتر می‌داند یا انتخاب را وابسته به فرد می‌داند؟",
        },
        {
          questionEn: "Is the argument balanced?",
          guidanceFa: "بررسی کن آیا هم مزایا و هم چالش‌های هر دو روش بیان شده‌اند یا نه.",
        },
        {
          questionEn: "Would the same method work for every student?",
          guidanceFa: "دانش‌آموزان کم‌سن‌تر با بزرگسالان شاغل چه تفاوتی در نیاز آموزشی دارند؟",
        },
      ],
    },
    retelling: {
      instructionFa: "دو روش یادگیری حضوری و آنلاین را بدون نگاه کردن به متن مقایسه کن و سه تفاوت اصلی آن‌ها را توضیح بده.",
      connectors: ["On the one hand", "On the other hand", "However", "In conclusion"],
    },
  },
  {
    id: "a2-4-friendship-and-relationships",
    level: "A2",
    topicNumber: 4,
    titleEn: "Friendship and Relationships",
    titleFa: "دوستی و روابط سالم",
    textTypeEn: "Advice Article",
    textTypeFa: "مقاله راهنما و توصیه",
    durationMinutes: 40,
    targetWordRangeFa: "۱۵۰ تا ۲۲۰ کلمه",
    passage: {
      titleEn: "How to Build Strong and Lasting Friendships",
      subtitleEn: "Advice Article • CEFR A2",
      paragraphs: [
        "Everyone wants friends they can truly count on during both happy and difficult times. A good friend is honest, patient, and willing to listen without judging. When you keep a promise and show genuine care, people feel safe around you, and trust grows naturally.",
        "Clear communication is the heart of every healthy relationship. Even close friends who usually get along with each other well can experience misunderstandings. Most problems start when people assume the worst or stay silent about their hurt feelings instead of speaking calmly.",
        "If you fall out with a friend, you should not wait too long to talk. First, you have to listen carefully to their side of the story. Second, explain how you feel using calm words instead of blaming them. If both people stay respectful, it will be much easier to make up and move forward.",
        "Remember that strong friendships do not happen by accident. If you invest time, honesty, and kindness, your friendships will grow stronger year after year.",
      ],
    },
    preReading: {
      instructionFa: "درباره معنای دوستی سالم و دلیل بروز سوءتفاهم در روابط فکر کن:",
      questions: [
        "What makes someone a good friend?",
        "Why do friendships sometimes end?",
        "Is trust important in relationships?",
      ],
      predictionPromptFa: "۵ کلمه انگلیسی مرتبط با دوستی و اعتماد حدس بزن (مثلاً trust, honest, listen, promise...):",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "متن درباره ویژگی‌های دوستی سالم را بخوان و توصیه‌های اصلی نویسنده را شناسایی کن.",
      focusPointsFa: [
        "ویژگی‌های دوست خوب و ریشه سوءتفاهم‌ها را پیدا کن.",
        "مراحل حل اختلاف پیشنهادی نویسنده را ببین.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال زیر درباره متن پاسخ بده:",
      questions: [
        {
          id: "q1",
          questionEn: "What are the main qualities of a good friend?",
          sampleAnswerEn: "A good friend is honest, patient, willing to listen without judging, keeps promises, and shows genuine care.",
          evidenceQuoteEn: "A good friend is honest, patient, and willing to listen without judging. When you keep a promise and show genuine care...",
        },
        {
          id: "q2",
          questionEn: "Why is communication important?",
          sampleAnswerEn: "Clear communication is the heart of every healthy relationship and prevents silent misunderstandings.",
          evidenceQuoteEn: "Clear communication is the heart of every healthy relationship.",
        },
        {
          id: "q3",
          questionEn: "What causes misunderstandings?",
          sampleAnswerEn: "Assuming the worst or staying silent about hurt feelings instead of speaking calmly.",
          evidenceQuoteEn: "Most problems start when people assume the worst or stay silent about their hurt feelings instead of speaking calmly.",
        },
        {
          id: "q4",
          questionEn: "How can people solve disagreements?",
          sampleAnswerEn: "Talk without waiting too long, listen to the other person's side, and explain feelings calmly without blaming.",
          evidenceQuoteEn: "you have to listen carefully to their side of the story. Second, explain how you feel using calm words instead of blaming them.",
        },
        {
          id: "q5",
          questionEn: "What advice does the writer give?",
          sampleAnswerEn: "Invest time, honesty, and kindness consistently because strong friendships do not happen by accident.",
          evidenceQuoteEn: "If you invest time, honesty, and kindness, your friendships will grow stronger year after year.",
        },
      ],
      extraTaskFa: "گام‌های آشتی کردن بعد از یک سوءتفاهم را در دو جمله خلاصه کن.",
      extraTaskSampleEn: "Talk early, listen respectfully to the other person's perspective, and share your feelings calmly without blame.",
    },
    vocabulary: {
      instructionFa: "پنج عبارت و فعل عبارتی دوستی را یاد بگیر و برای هرکدام جمله بساز.",
      items: [
        { phrase: "Get along with", meaningFa: "کنار آمدن با", matchVariants: ["get along with"] },
        { phrase: "Count on someone", meaningFa: "روی کسی حساب کردن", matchVariants: ["count on"] },
        { phrase: "Fall out with", meaningFa: "با کسی به اختلاف خوردن", matchVariants: ["fall out with"] },
        { phrase: "Make up", meaningFa: "آشتی کردن", matchVariants: ["make up"] },
        { phrase: "Keep a promise", meaningFa: "به قول وفا کردن", matchVariants: ["keep a promise"] },
      ],
      grammarFocusTitleFa: "افعال عبارتی (Phrasal Verbs)، should / have to و شرطی نوع اول (First Conditional)",
      grammarFocusPointsFa: [
        "افعال عبارتی دو یا سه‌کلمه‌ای: count on, get along with, fall out with, make up",
        "تفاوت should (توصیه) و have to (الزام/ضرورت عملی)",
        "First Conditional (If + Present Simple, will + verb): If you invest time..., your friendships will grow stronger.",
      ],
      grammarMiniGuideFa: "در شرطی نوع اول برای نتایج واقعی و محتمل در آینده، در بخش if زمان حال ساده و در بخش نتیجه will می‌آوریم (If both people stay respectful, it will be easier...).",
    },
    criticalReading: {
      instructionFa: "توصیه‌های این مقاله را به چالش بکش:",
      questions: [
        {
          questionEn: "Is the advice realistic?",
          guidanceFa: "وقتی کسی عصبانی است، چقدر عملی است که بلافاصله آرام صحبت کند؟",
        },
        {
          questionEn: "Does the writer consider both sides?",
          guidanceFa: "آیا متن درباره زمانی که یکی از طرفین رفتار سمی دارد و باید دوستی را تمام کرد حرفی زده است؟",
        },
        {
          questionEn: "Which advice is the most useful?",
          guidanceFa: "کدام توصیه متن در زندگی واقعی خودت بیشترین کاربرد را دارد؟",
        },
      ],
    },
    retelling: {
      instructionFa: "سه ویژگی دوستی سالم را بدون نگاه کردن به متن توضیح بده و برای هرکدام یک مثال از خودت بساز.",
      connectors: ["First", "For example", "In addition", "Finally"],
    },
  },
  {
    id: "a2-5-environmental-problems",
    level: "A2",
    topicNumber: 5,
    titleEn: "Environmental Problems",
    titleFa: "مسائل زیست‌محیطی",
    textTypeEn: "Short News Report",
    textTypeFa: "گزارش خبری کوتاه",
    durationMinutes: 40,
    targetWordRangeFa: "۱۵۰ تا ۲۲۰ کلمه",
    passage: {
      titleEn: "Major Cities Launch New Plan Against Air Pollution and Plastic Waste",
      subtitleEn: "Short News Report • CEFR A2",
      paragraphs: [
        "This week, environmental officials warned that severe air pollution and growing plastic waste are threatening several large cities across the region. Every day, thousands of tonnes of household rubbish are produced, and heavy traffic releases harmful smoke into the air.",
        "According to local health clinics, children and elderly residents are affected the most. During winter inversions, schools are sometimes closed because the air becomes unsafe to breathe. Scientists also explain that burning fossil fuels speeds up climate change and brings hotter, drier summers.",
        "In response, city leaders announced a three-part action plan. First, public buses will be replaced with electric vehicles over the next five years. Second, improved waste management centres are being built so more glass, paper, and plastic can be sorted quickly.",
        "Officials say citizens must also take part. People should recycle materials at home, use reusable bags, and reduce consumption of single-use plastics. If governments and residents work together, urban air and streets will become much cleaner.",
      ],
    },
    preReading: {
      instructionFa: "پیش از خواندن گزارش خبری، به مشکلات محیط‌زیستی شهرها فکر کن:",
      questions: [
        "What environmental problems exist in cities?",
        "What causes air pollution?",
        "How can individuals protect the environment?",
      ],
      predictionPromptFa: "۵ کلمه انگلیسی مرتبط با آلودگی و محیط‌زیست حدس بزن:",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "گزارش کوتاه درباره آلودگی هوا و مصرف پلاستیک را بخوان و مشکل، علت و راه‌حل را پیدا کن.",
      focusPointsFa: [
        "ساختار خبری گزارش (مشکل ← افراد آسیب‌دیده ← راه‌حل دولت ← نقش مردم) را تشخیص بده.",
        "بدون استفاده از دیکشنری متن را کامل بخوان.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال خبری زیر پاسخ بده:",
      questions: [
        {
          id: "q1",
          questionEn: "What is the environmental problem?",
          sampleAnswerEn: "Severe air pollution and growing plastic waste.",
          evidenceQuoteEn: "environmental officials warned that severe air pollution and growing plastic waste are threatening several large cities.",
        },
        {
          id: "q2",
          questionEn: "Where does it happen?",
          sampleAnswerEn: "In several large cities across the region.",
          evidenceQuoteEn: "are threatening several large cities across the region.",
        },
        {
          id: "q3",
          questionEn: "What are its main causes?",
          sampleAnswerEn: "Heavy traffic releasing harmful smoke, daily household rubbish, and burning fossil fuels.",
          evidenceQuoteEn: "thousands of tonnes of household rubbish are produced, and heavy traffic releases harmful smoke... burning fossil fuels speeds up climate change.",
        },
        {
          id: "q4",
          questionEn: "Who is affected?",
          sampleAnswerEn: "Children and elderly residents are affected the most, and schools sometimes have to close.",
          evidenceQuoteEn: "children and elderly residents are affected the most. During winter inversions, schools are sometimes closed.",
        },
        {
          id: "q5",
          questionEn: "What solutions are suggested?",
          sampleAnswerEn: "Electric buses, better waste management centres, recycling at home, reusable bags, and reducing single-use plastic consumption.",
          evidenceQuoteEn: "public buses will be replaced with electric vehicles... improved waste management centres... recycle materials at home, use reusable bags, and reduce consumption.",
        },
      ],
      extraTaskFa: "گزارش را در سه بخش «مشکل / علت / راه‌حل» خلاصه کن.",
      extraTaskSampleEn: "Problem: air pollution & plastic waste. Cause: heavy traffic, rubbish, fossil fuels. Solution: electric buses, better waste centres, citizen recycling & lower consumption.",
    },
    vocabulary: {
      instructionFa: "پنج عبارت کلیدی محیط‌زیستی زیر را یاد بگیر و جمله بساز.",
      items: [
        { phrase: "Air pollution", meaningFa: "آلودگی هوا", matchVariants: ["air pollution"] },
        { phrase: "Waste management", meaningFa: "مدیریت زباله", matchVariants: ["waste management"] },
        { phrase: "Recycle materials", meaningFa: "بازیافت مواد", matchVariants: ["recycle materials"] },
        { phrase: "Climate change", meaningFa: "تغییر اقلیم", matchVariants: ["climate change"] },
        { phrase: "Reduce consumption", meaningFa: "کاهش مصرف", matchVariants: ["reduce consumption"] },
      ],
      grammarFocusTitleFa: "مجهول مقدماتی (Passive Voice)، should / must و شرطی نوع اول",
      grammarFocusPointsFa: [
        "Passive Voice در گزارش‌های خبری: are produced, are affected, are closed, will be replaced, are being built",
        "تفاوت must (الزام قوی: citizens must also take part) و should (توصیه: People should recycle)",
        "First Conditional: If governments and residents work together, urban air... will become much cleaner.",
      ],
      grammarMiniGuideFa: "در اخبار وقتی تمرکز روی «خود اتفاق» مهم‌تر از «انجام‌دهنده» است از ساختار مجهول (be + قسمت سوم فعل) استفاده می‌شود، مانند: schools are sometimes closed.",
    },
    criticalReading: {
      instructionFa: "گزارش خبری را به‌صورت انتقادی بررسی کن:",
      questions: [
        {
          questionEn: "Does the report provide evidence?",
          guidanceFa: "آیا آمار دقیق عددی ارائه شده یا فقط عبارات کلی مثل thousands of tonnes و local health clinics؟",
        },
        {
          questionEn: "Are the suggested solutions practical?",
          guidanceFa: "تبدیل اتوبوس‌ها به برقی در ۵ سال چه هزینه‌ها و زیرساخت‌هایی می‌خواهد؟",
        },
        {
          questionEn: "Who should take the greatest responsibility?",
          guidanceFa: "سهم دولت‌ها و صنایع بزرگ را با سهم شهروندان مقایسه کن.",
        },
      ],
    },
    retelling: {
      instructionFa: "مشکل، علت و راه‌حل موجود در گزارش را بدون نگاه کردن به متن در سه بخش منظم بازگو کن.",
      connectors: ["First, the main problem is", "This is caused by", "To solve this", "If everyone"],
    },
  },
];
