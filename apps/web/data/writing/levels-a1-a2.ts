import type { WritingSession } from "./types";

export const A1_A2_WRITING_SESSIONS: WritingSession[] = [
  // ==================== A1 – Beginner ====================
  {
    id: "a1-01-introducing-yourself",
    level: "A1",
    topicNumber: 1,
    titleEn: "Introducing Yourself",
    titleFa: "معرفی خود",
    genreFa: "پاراگراف معرفی شخصی",
    durationMinutes: 45,
    minWords: 40,
    maxWords: 50,
    taskFa: "خودت را در یک متن کوتاه معرفی کن.",
    taskPromptEn: "Write a short paragraph (40–50 words) introducing yourself, your background, and your interests.",
    ideaGeneration: {
      instructionFa: "نام، سن، محل زندگی، شغل، تحصیلات و علایقت را یادداشت کن.",
      guidingQuestionsEn: [
        "What is your name and how old are you?",
        "Where do you live and what do you do (study or work)?",
        "What are two hobbies or activities you enjoy?",
        "What is one adjective that describes your personality?",
      ],
      starterChips: ["My name is...", "I live in...", "I work as a...", "I study...", "In my free time...", "I am friendly and..."],
    },
    planning: {
      instructionFa: "اطلاعات را به ترتیب معرفی شخصی، تحصیلات، شغل و علایق مرتب کن.",
      structureNoteFa: "در سطح A1 یک پاراگراف منظم بساز: جمله معرفی (Topic sentence)، دو بخش اطلاعات اصلی، یک مثال از علاقه‌مندی و جمله پایانی.",
      outlineFields: [
        { id: "topic", labelEn: "Personal Introduction (Topic Sentence)", labelFa: "معرفی شخصی (نام، سن، شهر)", placeholderEn: "My name is Ali, I am 24 years old, and I live in Shiraz." },
        { id: "support1", labelEn: "Education & Work", labelFa: "تحصیلات و شغل", placeholderEn: "I am a university student and I also work part-time in a bookstore." },
        { id: "support2", labelEn: "Hobbies & Interests", labelFa: "علایق و اوقات فراغت", placeholderEn: "I love reading history books and playing football with my friends." },
        { id: "concluding", labelEn: "Personality / Closing Sentence", labelFa: "جمله پایانی درباره شخصیت یا هدف", placeholderEn: "I am a friendly person and I enjoy meeting new people." },
      ],
    },
    firstDraft: {
      instructionFa: "یک متن ۴۰ تا ۵۰ کلمه‌ای بنویس.",
      draftTipFa: "جمله‌های کوتاه با ساختار Subject + Verb + Object بنویس و فعلاً برای اصلاح وسواس به خرج نده.",
    },
    languageDevelopment: {
      instructionFa: "روی فعل to be، ضمایر ملکی، Present Simple و صفات شخصیتی تمرکز کن.",
      registerNoteFa: "لحن ساده، صمیمی و روزمره (Neutral / Friendly) مناسب معرفی شخصی است.",
      vocabItems: [
        { phrase: "in my free time", meaningFa: "در اوقات فراغتم", exampleEn: "In my free time, I watch movies." },
        { phrase: "university student", meaningFa: "دانشجو", exampleEn: "I am a university student in Tehran." },
        { phrase: "work as a ...", meaningFa: "به عنوان ... کار کردن", exampleEn: "I work as a graphic designer." },
        { phrase: "friendly and hardworking", meaningFa: "خوش‌برخورد و پرتلاش", exampleEn: "My colleagues say I am friendly and hardworking." },
        { phrase: "native city", meaningFa: "شهر زادگاه", exampleEn: "Isfahan is my native city." },
      ],
      grammarFocus: [
        { pattern: "Subject + am / is / are + noun/adjective", noteFa: "کاربرد دقیق فعل to be برای سن، شغل و ویژگی‌ها (I am 23 years old، نه I have 23 years)." },
        { pattern: "Possessive adjectives: my, your, his, her", noteFa: "استفاده از ضمایر ملکی مثل my job، my hometown، my favourite hobby." },
        { pattern: "Present Simple: I live / I work / I enjoy", noteFa: "بیان واقعیت‌های ثابت و عادت‌ها با زمان حال ساده." },
      ],
      cohesiveDevices: ["and", "also", "but", "because"],
    },
    editing: {
      instructionFa: "بررسی کن که فاعل و فعل با هم هماهنگ باشند و از تکرار بیش از حد I am جلوگیری کنی.",
      checklistFa: [
        "فاعل و فعل در همه جملات با هم هماهنگ هستند (I am / He is / My job is).",
        "بیش از حد هر جمله را با «I am...» شروع نکرده‌ام (تنوع با My name is / I live / In my free time).",
        "حرف اول همه جملات و نام شهرها/کشورها با حرف بزرگ نوشته شده است.",
        "طول متن در بازه ۴۰ تا ۵۰ کلمه است.",
      ],
    },
    finalWriting: {
      instructionFa: "متن را بازنویسی کن و تلاش کن بدون نگاه کردن به نسخه اولیه، خودت را دوباره معرفی کنی.",
      recommendBlindRewrite: true,
      modelAnswerEn:
        "Hello! My name is Sara, and I am twenty-five years old. I live in Tabriz with my family. I am an English student, and I also work part-time in a small cafe. In my free time, I enjoy reading novels and cooking pasta. I am a calm and friendly person.",
      modelStructuralNotesFa: [
        "شروع با سلام و معرفی نام و سن بدون تکرار بیش‌ازحد «I am» در ابتدای هر جمله.",
        "رعایت ترتیب منطقی: معرفی شخصی ← تحصیلات و شغل ← علایق ← ویژگی شخصیتی.",
        "طول دقیق ۴۹ کلمه با جملات ساده و کاملاً طبیعی در سطح A1.",
      ],
    },
  },
  {
    id: "a1-02-my-daily-routine",
    level: "A1",
    topicNumber: 2,
    titleEn: "My Daily Routine",
    titleFa: "برنامه روزانه من",
    genreFa: "پاراگراف توصیف روتین روزانه",
    durationMinutes: 45,
    minWords: 50,
    maxWords: 60,
    taskFa: "یک روز معمولی از زندگی خودت را توصیف کن.",
    taskPromptEn: "Describe a typical day in your life in a short paragraph (50–60 words) in chronological order.",
    ideaGeneration: {
      instructionFa: "فعالیت‌های صبح، ظهر، عصر و شب را فهرست کن.",
      guidingQuestionsEn: [
        "What time do you usually wake up and eat breakfast?",
        "What do you do in the morning and afternoon?",
        "How do you relax in the evening?",
        "What time do you usually go to bed?",
      ],
      starterChips: ["wake up at 7 a.m.", "have breakfast", "go to work/class", "have lunch", "study English", "go to bed at 11 p.m."],
    },
    planning: {
      instructionFa: "فعالیت‌ها را به ترتیب زمانی مرتب کن.",
      structureNoteFa: "از صبح تا شب پیش برو تا خواننده به‌راحتی جریان روز تو را دنبال کند.",
      outlineFields: [
        { id: "morning", labelEn: "Morning Routine", labelFa: "فعالیت‌های صبح", placeholderEn: "I usually wake up at 7:00 a.m., wash my face, and eat a quick breakfast." },
        { id: "afternoon", labelEn: "Midday & Afternoon", labelFa: "ظهر و بعدازظهر", placeholderEn: "At 8:30, I go to work. I have lunch at 1:00 p.m. with my coworkers." },
        { id: "evening", labelEn: "Evening Activities", labelFa: "عصر و اوقات استراحت", placeholderEn: "In the evening, I go home, exercise for 30 minutes, and study English." },
        { id: "night", labelEn: "Night & Closing", labelFa: "شب و پایان روز", placeholderEn: "Finally, I read a book and go to bed at 11:00 p.m." },
      ],
    },
    firstDraft: {
      instructionFa: "یک پاراگراف ۵۰ تا ۶۰ کلمه‌ای بنویس.",
      draftTipFa: "ترتیب زمانی را با قیدهای ساده مثل First، Then و After that حفظ کن.",
    },
    languageDevelopment: {
      instructionFa: "روی Present Simple، قیدهای تکرار و عبارت‌های زمانی مانند in the morning و at night تمرکز کن.",
      registerNoteFa: "زبان ساده، شفاف و روان برای روایت کارهای روزمره.",
      vocabItems: [
        { phrase: "wake up early", meaningFa: "زود بیدار شدن", exampleEn: "I always wake up early on weekdays." },
        { phrase: "in the morning / afternoon / evening", meaningFa: "صبح / بعدازظهر / عصر", exampleEn: "I drink coffee in the morning." },
        { phrase: "at night", meaningFa: "شب‌ها", exampleEn: "At night, I listen to calm music." },
        { phrase: "get home", meaningFa: "به خانه رسیدن", exampleEn: "I usually get home at 6:00 p.m." },
        { phrase: "take a short break", meaningFa: "استراحت کوتاه کردن", exampleEn: "After lunch, I take a short break." },
      ],
      grammarFocus: [
        { pattern: "Adverbs of frequency: always, usually, often, sometimes, never", noteFa: "قید تکرار قبل از فعل اصلی می‌آید (I usually wake up) و بعد از فعل to be (I am always busy)." },
        { pattern: "Time prepositions: at 7:00, in the morning, on weekdays", noteFa: "دقت در حرف اضافه زمان: at برای ساعت و night، و in برای بخش‌های روز." },
        { pattern: "Third-person -s (if mentioning family/friends)", noteFa: "اگر درباره اعضای خانواده می‌نویسی، -s سوم‌شخص مفرد را فراموش نکن (My sister makes tea)." },
      ],
      cohesiveDevices: ["First", "Then", "After that", "Later", "Finally"],
    },
    editing: {
      instructionFa: "بررسی کن که افعال سوم‌شخص مفرد s مناسب داشته باشند و ترتیب فعالیت‌ها منطقی باشد.",
      checklistFa: [
        "ترتیب زمانی فعالیت‌ها از صبح تا شب منطقی است.",
        "حروف اضافه زمان (at / in / on) درست استفاده شده‌اند.",
        "افعال سوم‌شخص مفرد (در صورت وجود) دارای s مناسب هستند.",
        "از قیدهای تکرار (usually, always, sometimes) به‌درستی استفاده کرده‌ام.",
      ],
    },
    finalWriting: {
      instructionFa: "یک متن روان درباره برنامه روزانه‌ات بنویس که خواننده بتواند روز تو را تصور کند.",
      modelAnswerEn:
        "I have a simple and busy daily routine. I usually wake up at 7:00 a.m. and have tea and bread for breakfast. At 8:30, I take the bus to my office. I have lunch at 1:00 p.m. In the evening, I get home, rest for a while, and study English. At night, I watch a short video and go to bed at 11:00.",
      modelStructuralNotesFa: [
        "جمله اول (Topic Sentence) تصویر کلی روز را معرفی می‌کند.",
        "توالی دقیق صبح ← ظهر ← عصر ← شب با حروف اضافه زمانی درست (at 7:00، in the evening، at night).",
        "۶۳ کلمه روان با قید تکرار usually و فعل‌های دقیق روزمره.",
      ],
    },
  },
  {
    id: "a1-03-my-favourite-food",
    level: "A1",
    topicNumber: 3,
    titleEn: "My Favourite Food",
    titleFa: "غذای مورد علاقه من",
    genreFa: "پاراگراف توصیفی",
    durationMinutes: 45,
    minWords: 40,
    maxWords: 60,
    taskFa: "غذای موردعلاقه‌ات را معرفی کن.",
    taskPromptEn: "Introduce your favourite food (40–60 words): name, ingredients, taste, preparation, and why you love it.",
    ideaGeneration: {
      instructionFa: "نام غذا، مواد تشکیل‌دهنده، طعم، روش تهیه و دلیل علاقه‌ات را مشخص کن.",
      guidingQuestionsEn: [
        "What is the name of your favourite dish?",
        "What are its main ingredients?",
        "How does it taste (spicy, sour, sweet, savoury)?",
        "When and with whom do you usually eat it?",
      ],
      starterChips: ["traditional dish", "fresh herbs", "delicious and healthy", "cooked slowly", "with rice", "reminds me of home"],
    },
    planning: {
      instructionFa: "ابتدا غذا را معرفی کن، سپس ویژگی‌ها و در پایان دلیل علاقه‌ات را توضیح بده.",
      structureNoteFa: "سه بخش واضح: معرفی غذا، مواد و طعم آن، و دلیل علاقه شخصی تو.",
      outlineFields: [
        { id: "intro", labelEn: "Introduce the Dish", labelFa: "معرفی نام غذا و نوع آن", placeholderEn: "My favourite food is Ghormeh Sabzi, a famous Iranian stew." },
        { id: "ingredients", labelEn: "Ingredients & Preparation", labelFa: "مواد تشکیل‌دهنده و روش پخت", placeholderEn: "It has fresh herbs, red beans, meat, and dried limes." },
        { id: "taste", labelEn: "Taste & Texture", labelFa: "طعم و عطر غذا", placeholderEn: "It smells wonderful and tastes slightly sour and rich." },
        { id: "reason", labelEn: "Why You Love It", labelFa: "دلیل علاقه و جمله پایانی", placeholderEn: "I love it because my mother cooks it every Friday for our family." },
      ],
    },
    firstDraft: {
      instructionFa: "یک متن ۴۰ تا ۶۰ کلمه‌ای بنویس.",
      draftTipFa: "سعی کن با صفت‌های طعمی، غذا را طوری توصیف کنی که برای یک خواننده خارجی هم ملموس باشد.",
    },
    languageDevelopment: {
      instructionFa: "روی Countable/Uncountable Nouns، some/any، صفات توصیفی و like/love/enjoy تمرکز کن.",
      registerNoteFa: "لحن صمیمی و توصیفی با صفات حسی (عطر، طعم و رنگ).",
      vocabItems: [
        { phrase: "fresh ingredients", meaningFa: "مواد اولیه تازه", exampleEn: "Good salads always need fresh ingredients." },
        { phrase: "delicious and savoury", meaningFa: "خوشمزه و خوش‌طعم (غیرشیرین)", exampleEn: "The soup is warm, delicious, and savoury." },
        { phrase: "served with rice", meaningFa: "سرو شده همراه با برنج", exampleEn: "This stew is usually served with white rice." },
        { phrase: "spicy / sour / sweet", meaningFa: "تند / ترش / شیرین", exampleEn: "I like slightly sour dishes." },
        { phrase: "enjoy eating", meaningFa: "از خوردن ... لذت بردن", exampleEn: "I really enjoy eating homemade food." },
      ],
      grammarFocus: [
        { pattern: "Countable vs. Uncountable nouns (some rice, some meat, two tomatoes)", noteFa: "اسامی غیرقابل‌شمارش مثل rice، bread، meat جمع بسته نمی‌شوند و a/an نمی‌گیرند." },
        { pattern: "like / love / enjoy + noun / -ing", noteFa: "بعد از enjoy حتماً فعل با ing می‌آید (I enjoy eating it)." },
        { pattern: "Adjective + Noun order", noteFa: "صفت همیشه قبل از اسم می‌آید (a delicious traditional meal، نه meal delicious)." },
      ],
      cohesiveDevices: ["and", "also", "because", "especially"],
    },
    editing: {
      instructionFa: "کاربرد a/an، جمع بستن اسامی و ترتیب صفات را بررسی کن.",
      checklistFa: [
        "قبل از اسامی غیرقابل‌شمارش (rice, water, meat, cheese) از a/an یا s جمع استفاده نکرده‌ام.",
        "کاربرد a و an قبل از صامت و مصوت دقیق است.",
        "صفات قبل از اسم قرار گرفته‌اند.",
        "دلیل علاقه شخصی‌ام در پایان متن واضح بیان شده است.",
      ],
    },
    finalWriting: {
      instructionFa: "متن نهایی را طوری بنویس که کسی که غذا را نمی‌شناسد، بتواند آن را تصور کند.",
      modelAnswerEn:
        "My favourite food is Ghormeh Sabzi, a traditional Iranian stew. People make it with fresh green herbs, red beans, some meat, and dried limes. It cooks slowly, so it smells amazing and tastes rich and slightly sour. We usually eat it with warm white rice. I love this dish because it brings my whole family together on Fridays.",
      modelStructuralNotesFa: [
        "معرفی شفاف غذا برای مخاطب ناآشنا (a traditional Iranian stew).",
        "استفاده صحیح از اسامی قابل‌شمارش و غیرقابل‌شمارش (beans, limes vs. some meat, rice).",
        "جمع‌بندی احساسی و ملموس درباره دلیل علاقه به غذا (۵۹ کلمه).",
      ],
    },
  },
  {
    id: "a1-04-my-hometown",
    level: "A1",
    topicNumber: 4,
    titleEn: "My Hometown",
    titleFa: "شهر من",
    genreFa: "پاراگراف توصیف مکان",
    durationMinutes: 45,
    minWords: 50,
    maxWords: 60,
    taskFa: "شهر یا محل زندگی‌ات را توصیف کن.",
    taskPromptEn: "Describe your hometown or city in a cohesive paragraph (50–60 words): location, weather, places, and people.",
    ideaGeneration: {
      instructionFa: "مکان‌های مهم، آب‌وهوا، مردم، امکانات و ویژگی‌های شهر را یادداشت کن.",
      guidingQuestionsEn: [
        "Where is your city located, and is it big or small?",
        "What is the weather like during the year?",
        "What famous places, parks, or cafes are there?",
        "What do you like most about the people or atmosphere?",
      ],
      starterChips: ["located in the north/south", "historic bridges", "mild weather", "friendly people", "many parks and cafes", "peaceful atmosphere"],
    },
    planning: {
      instructionFa: "از معرفی کلی شهر به مکان‌ها و ویژگی‌های خاص آن برو.",
      structureNoteFa: "از نمای باز (معرفی کلی شهر و موقعیتش) شروع کن و کم‌کم جزئیات (مکان‌ها، آب‌وهوا، مردم) را اضافه کن.",
      outlineFields: [
        { id: "overview", labelEn: "General Introduction", labelFa: "معرفی کلی شهر و موقعیت", placeholderEn: "My hometown is Shiraz, a beautiful historic city in southern Iran." },
        { id: "places", labelEn: "Important Places", labelFa: "مکان‌های مهم و دیدنی", placeholderEn: "There are many lovely gardens, old bazaars, and cozy cafes." },
        { id: "weather_people", labelEn: "Weather & People", labelFa: "آب‌وهوا و مردم شهر", placeholderEn: "The weather is pleasant in spring, and the people are very warm." },
        { id: "closing", labelEn: "Personal Feeling", labelFa: "جمع‌بندی و احساس شخصی", placeholderEn: "I feel proud of my hometown because it is full of life." },
      ],
    },
    firstDraft: {
      instructionFa: "یک پاراگراف ۵۰ تا ۶۰ کلمه‌ای بنویس.",
      draftTipFa: "برای معرفی مکان‌ها و امکانات شهر از ساختار There is / There are استفاده کن.",
    },
    languageDevelopment: {
      instructionFa: "روی There is/There are، حروف اضافه مکان و صفات توصیفی تمرکز کن.",
      registerNoteFa: "لحن توصیفی و روشن؛ مناسب معرفی یک شهر به گردشگر یا دوست جدید.",
      vocabItems: [
        { phrase: "historic city", meaningFa: "شهر تاریخی", exampleEn: "Yazd is a famous historic city." },
        { phrase: "in the city centre", meaningFa: "در مرکز شهر", exampleEn: "There is a big square in the city centre." },
        { phrase: "friendly and welcoming", meaningFa: "صمیمی و مهمان‌نواز", exampleEn: "Local people are very friendly and welcoming." },
        { phrase: "public transport", meaningFa: "حمل‌ونقل عمومی", exampleEn: "There is good public transport near my house." },
        { phrase: "mild weather", meaningFa: "آب‌وهوای معتدل", exampleEn: "Spring brings mild weather and flowers." },
      ],
      grammarFocus: [
        { pattern: "There is + singular / uncountable | There are + plural", noteFa: "تطابق دقیق فعل: There is a large park / There are many cafes." },
        { pattern: "Prepositions of place: in, near, next to, opposite, between", noteFa: "مشخص کردن جایگاه مکان‌ها با حروف اضافه مکان دقیق." },
        { pattern: "Descriptive adjectives: crowded, peaceful, modern, historic, lively", noteFa: "جایگزینی صفات تکراری مثل nice/good با صفات دقیق‌تر." },
      ],
      cohesiveDevices: ["also", "and", "near", "in addition", "overall"],
    },
    editing: {
      instructionFa: "مطابقت فعل با اسم مفرد و جمع و کاربرد حروف اضافه را بررسی کن.",
      checklistFa: [
        "ساختارهای There is (مفرد) و There are (جمع) کاملاً درست به کار رفته‌اند.",
        "حروف اضافه مکان (in, near, next to) دقیق هستند.",
        "از صفت‌های تکراری (مثل good و nice) بیش از حد استفاده نکرده‌ام.",
        "انسجام بین معرفی کلی شهر و جزئیات برقرار است.",
      ],
    },
    finalWriting: {
      instructionFa: "یک متن منسجم درباره شهر خود بنویس.",
      modelAnswerEn:
        "My hometown is Shiraz, a famous historic city in the south of Iran. It is well known for its poetry, gardens, and pleasant spring weather. In the city centre, there is a lively old bazaar, and there are many peaceful parks and cafes near it. The local people are warm and welcoming. Overall, Shiraz is a wonderful place to live.",
      modelStructuralNotesFa: [
        "شروع با معرفی کلی موقعیت جغرافیایی و شهرت شهر.",
        "کاربرد دقیق هر دو حالت There is (مفرد) و There are (جمع) همراه با حروف اضافه مکان.",
        "پایان‌بندی منسجم با Overall (۶۰ کلمه).",
      ],
    },
  },
  {
    id: "a1-05-shopping",
    level: "A1",
    topicNumber: 5,
    titleEn: "Shopping",
    titleFa: "تجربه خرید",
    genreFa: "پاراگراف تجربه روزمره",
    durationMinutes: 45,
    minWords: 40,
    maxWords: 60,
    taskFa: "تجربه خرید یا خرید موردعلاقه‌ات را توصیف کن.",
    taskPromptEn: "Describe your favourite kind of shopping or a shopping experience (40–60 words): what, where, cost, and priorities.",
    ideaGeneration: {
      instructionFa: "چه چیزی می‌خری؟ از کجا؟ چقدر هزینه می‌کنی؟ چه چیزی برایت مهم است؟",
      guidingQuestionsEn: [
        "What do you usually enjoy buying (clothes, books, tech, groceries)?",
        "Where do you shop: online, local shops, or a shopping mall?",
        "How much do you usually spend, and do you look for discounts?",
        "What matters most to you: price, quality, or comfort?",
      ],
      starterChips: ["bookshop / mall", "online shopping", "reasonable price", "good quality", "try on clothes", "compare prices"],
    },
    planning: {
      instructionFa: "متن را به سه بخش تقسیم کن: نوع خرید، مکان خرید و تجربه شخصی.",
      structureNoteFa: "سه بخش کوتاه و شفاف: چه می‌خری ← از کجا می‌خری ← تجربه و معیار شخصی تو.",
      outlineFields: [
        { id: "type", labelEn: "Type of Shopping", labelFa: "نوع خرید مورد علاقه", placeholderEn: "I really enjoy shopping for books and casual clothes." },
        { id: "place", labelEn: "Where & How Much", labelFa: "مکان خرید و بودجه/قیمت", placeholderEn: "I usually go to a small mall near my home, and I spend about 20 dollars." },
        { id: "experience", labelEn: "Personal Experience & Priority", labelFa: "تجربه شخصی و معیار مهم (کیفیت/قیمت)", placeholderEn: "Quality is important to me, so I check these items carefully before I pay." },
      ],
    },
    firstDraft: {
      instructionFa: "یک متن ۴۰ تا ۶۰ کلمه‌ای بنویس.",
      draftTipFa: "جملات ساده و واضح بنویس و حتماً به قیمت یا معیار انتخاب خود اشاره کن.",
    },
    languageDevelopment: {
      instructionFa: "روی قیمت‌ها، اعداد، this/that، these/those، صفت‌ها و افعال خرید تمرکز کن.",
      registerNoteFa: "زبان روزمره و کاربردی مرتبط با خرید و مقایسه قیمت و کیفیت.",
      vocabItems: [
        { phrase: "reasonable price", meaningFa: "قیمت منصفانه / مناسب", exampleEn: "That shop sells shoes at a reasonable price." },
        { phrase: "pay by card / in cash", meaningFa: "پرداخت با کارت / نقدی", exampleEn: "I always pay by card." },
        { phrase: "on sale / discount", meaningFa: "در حراج / تخفیف", exampleEn: "These jackets are on sale this week." },
        { phrase: "good quality", meaningFa: "کیفیت خوب", exampleEn: "I prefer simple clothes with good quality." },
        { phrase: "shopping centre", meaningFa: "مرکز خرید", exampleEn: "I visit the local shopping centre on weekends." },
      ],
      grammarFocus: [
        { pattern: "Demonstratives: this/that (singular) & these/those (plural)", noteFa: "هماهنگی اشاره‌ها با مفرد و جمع: this shop / these shoes." },
        { pattern: "Shopping verbs: buy, spend, cost, pay for, try on", noteFa: "دقت در کاربرد: It costs 15 dollars / I spend 15 dollars on books." },
        { pattern: "Plural nouns & currencies (dollars, tomans, items)", noteFa: "بعد از اعداد بزرگ‌تر از یک، اسم واحد پول و کالا جمع بسته می‌شود." },
      ],
      cohesiveDevices: ["usually", "because", "so", "also", "for me"],
    },
    editing: {
      instructionFa: "زمان افعال، شکل جمع اسامی و استفاده از واحدهای پولی را بررسی کن.",
      checklistFa: [
        "زمان افعال یکدست است (حال ساده برای عادت، یا گذشته ساده برای یک خرید خاص).",
        "کاربرد this/that (مفرد) و these/those (جمع) دقیق است.",
        "شکل جمع اسامی و واحدهای پولی (مثل dollars / books / clothes) درست نوشته شده است.",
        "هر سه بخش (نوع خرید، مکان، تجربه شخصی) در متن وجود دارد.",
      ],
    },
    finalWriting: {
      instructionFa: "متن نهایی را با جمله‌های ساده و دقیق بنویس.",
      modelAnswerEn:
        "I really enjoy shopping for books and sneakers. I usually visit a local shopping centre near my house on weekends. Those small shops always offer good quality at a reasonable price. I normally spend around thirty dollars a month. For me, comfort and quality are more important than brand names, so I always compare prices before I pay.",
      modelStructuralNotesFa: [
        "پوشش دقیق هر سه بخش: نوع خرید، مکان و هزینه، و تجربه و معیار شخصی.",
        "کاربرد دقیق اشاره جمع (Those small shops)، واحد پول جمع (thirty dollars) و افعال خرید (spend, compare, pay).",
        "۵۹ کلمه ساده، دقیق و کاملاً طبیعی.",
      ],
    },
  },

  // ==================== A2 – Elementary ====================
  {
    id: "a2-01-memorable-travel-experience",
    level: "A2",
    topicNumber: 1,
    titleEn: "A Memorable Travel Experience",
    titleFa: "یک سفر به‌یادماندنی",
    genreFa: "روایت کوتاه گذشته",
    durationMinutes: 45,
    minWords: 80,
    maxWords: 100,
    taskFa: "یک سفر به‌یادماندنی را روایت کن.",
    taskPromptEn: "Narrate a memorable trip you took (80–100 words): destination, timing, companions, key events, and feelings.",
    ideaGeneration: {
      instructionFa: "مقصد، زمان سفر، همراهان، اتفاقات مهم و احساساتت را یادداشت کن.",
      guidingQuestionsEn: [
        "Where and when did you go, and who travelled with you?",
        "How did you get there and what happened first?",
        "What was the most unforgettable moment of the trip?",
        "How did you feel when the trip ended?",
      ],
      starterChips: ["last summer", "went by train/car", "stayed near the sea", "unexpected rain", "took amazing photos", "felt relaxed and grateful"],
    },
    planning: {
      instructionFa: "شروع سفر، اتفاقات اصلی و پایان سفر را به ترتیب زمانی سازماندهی کن.",
      structureNoteFa: "در روایت A2 یک خط داستانی واضح بساز: مقدمه سفر ← دو اتفاق کلیدی ← پایان و حس ماندگار.",
      outlineFields: [
        { id: "start", labelEn: "Beginning of the Trip", labelFa: "شروع سفر (مقصد، زمان، همراهان)", placeholderEn: "Last autumn, I travelled to Rasht with two close friends for three days." },
        { id: "event1", labelEn: "Main Event 1", labelFa: "اتفاق اصلی اول", placeholderEn: "On the first day, we visited the forest and ate delicious local food." },
        { id: "event2", labelEn: "Main Event 2 / Highlight", labelFa: "نقطه اوج یا اتفاق خاص سفر", placeholderEn: "Although it rained heavily on the second day, we laughed and drank hot tea by a lake." },
        { id: "ending", labelEn: "Ending & Feeling", labelFa: "پایان سفر و احساس کلی", placeholderEn: "When we returned home, I felt refreshed because it was my happiest trip." },
      ],
    },
    firstDraft: {
      instructionFa: "یک متن ۸۰ تا ۱۰۰ کلمه‌ای بنویس.",
      draftTipFa: "همه افعال روایت را در زمان گذشته ساده نگه دار و جملهها را با because، so، although و when به هم وصل کن.",
    },
    languageDevelopment: {
      instructionFa: "روی Past Simple، افعال بی‌قاعده، قیدهای زمان و صفات احساسی تمرکز کن.",
      registerNoteFa: "لحن روایی، گرم و ملموس برای تعریف یک خاطره شخصی.",
      vocabItems: [
        { phrase: "unforgettable trip", meaningFa: "سفر فراموش‌نشدنی", exampleEn: "Our visit to Kish was an unforgettable trip." },
        { phrase: "set off early", meaningFa: "زود راه افتادن", exampleEn: "We set off early in the morning to avoid traffic." },
        { phrase: "breathtaking view", meaningFa: "منظره خیره‌کننده", exampleEn: "We saw a breathtaking view from the mountain." },
        { phrase: "local cuisine", meaningFa: "غذای محلی", exampleEn: "We tried fresh local cuisine at a small market." },
        { phrase: "excited / relaxed / amazed", meaningFa: "هیجان‌زده / آرام / شگفت‌زده", exampleEn: "I was amazed by the quiet sunset." },
      ],
      grammarFocus: [
        { pattern: "Irregular Past Simple verbs (went, saw, took, ate, felt, bought)", noteFa: "افعال بی‌قاعده گذشته را دقیق به کار ببر (مثلاً went نه goed)." },
        { pattern: "Connectors: when, because, so, although, but", noteFa: "اتصال دو ایده با جمله‌واره‌های مرکب (Although it rained, we enjoyed the walk)." },
        { pattern: "Past time expressions: last summer, two years ago, on the first day", noteFa: "مشخص کردن زمان دقیق هر مرحله از سفر." },
      ],
      cohesiveDevices: ["Last summer", "First", "When", "Although", "So", "In the end"],
    },
    editing: {
      instructionFa: "زمان افعال و ترتیب اتفاقات را بررسی کن. مطمئن شو خواننده می‌فهمد چه اتفاقی افتاده است.",
      checklistFa: [
        "تمام افعال مربوط به خاطره در زمان گذشته ساده (Past Simple) هستند و اشتباهی به حال ساده برنگشته‌ام.",
        "شکل گذشته افعال بی‌قاعده درست است.",
        "حداقل ۳ کلمه ربط (because, so, although, when) برای اتصال جملات به کار رفته است.",
        "طول متن بین ۸۰ تا ۱۰۰ کلمه است و خط داستانی روشنی دارد.",
      ],
    },
    finalWriting: {
      instructionFa: "متن را با جزئیات کافی و ترتیب زمانی روشن بازنویسی کن.",
      modelAnswerEn:
        "Last spring, I took an unforgettable trip to the north of Iran with my best friends. We set off early by car and arrived at a quiet village near the forest. On the first day, we walked among tall trees and tried delicious local food. Although it rained heavily the next morning, we stayed on the balcony, drank hot tea, and talked for hours. When it was time to leave, nobody wanted to go home. I felt truly relaxed and grateful because that simple trip gave me wonderful memories.",
      modelStructuralNotesFa: [
        "شروع روشن با زمان، مقصد و همراهان (Last spring... with my best friends).",
        "استفاده صحیح از افعال بی‌قاعده (took, set off, drank, felt, gave) و پیونددهنده‌ها (Although, When, because).",
        "۹۱ کلمه با ترتیب زمانی شفاف و پایان احساسی.",
      ],
    },
  },
  {
    id: "a2-02-technology-everyday-life",
    level: "A2",
    topicNumber: 2,
    titleEn: "Technology in My Everyday Life",
    titleFa: "فناوری در زندگی روزمره من",
    genreFa: "پاراگراف توضیحی و متوازن",
    durationMinutes: 45,
    minWords: 80,
    maxWords: 100,
    taskFa: "توضیح بده فناوری چگونه در زندگی روزمره‌ات استفاده می‌شود.",
    taskPromptEn: "Explain how you use technology in your everyday life (80–100 words): main uses, benefits, and one drawback.",
    ideaGeneration: {
      instructionFa: "تلفن همراه، اینترنت، کامپیوتر، اپلیکیشن‌ها و کاربردهایشان را فهرست کن.",
      guidingQuestionsEn: [
        "Which digital devices do you use every day?",
        "How do apps or the internet help you with work, study, or communication?",
        "What is the biggest advantage of these tools for you?",
        "What is one problem or downside you experience with them?",
      ],
      starterChips: ["smartphone and laptop", "messaging apps", "learn English online", "saves time", "online banking", "too much screen time"],
    },
    planning: {
      instructionFa: "ابتدا کاربردهای اصلی، سپس مزایا و در پایان یک مشکل احتمالی را بنویس.",
      structureNoteFa: "سه بخش متوازن: کاربردهای روزمره ← مزایا ← یک چالش یا مشکل (با but/however) + جمع‌بندی.",
      outlineFields: [
        { id: "uses", labelEn: "Main Daily Uses", labelFa: "کاربردهای اصلی در طول روز", placeholderEn: "Every day, I use my smartphone and laptop for studying, messaging, and banking." },
        { id: "benefits", labelEn: "Key Benefits", labelFa: "مزایا و راحتی‌ها", placeholderEn: "Digital tools save a lot of time because I can check maps and watch lessons anywhere." },
        { id: "problem", labelEn: "One Possible Problem", labelFa: "یک مشکل یا عیب احتمالی", placeholderEn: "However, spending too much time on my screen sometimes makes my eyes tired." },
        { id: "closing", labelEn: "Balanced Conclusion", labelFa: "جمع‌بندی کوتاه", placeholderEn: "So I try to use my devices wisely and take breaks." },
      ],
    },
    firstDraft: {
      instructionFa: "یک پاراگراف ۸۰ تا ۱۰۰ کلمه‌ای بنویس.",
      draftTipFa: "به‌جای تکرار مداوم کلمه technology از مترادف‌هایی مثل devices، digital tools، smartphone و apps استفاده کن.",
    },
    languageDevelopment: {
      instructionFa: "روی Present Simple، can/can't، adverbs of frequency و عبارت‌های مربوط به فناوری تمرکز کن.",
      registerNoteFa: "لحن توضیحی و روزمره با واژگان دقیق دیجیتال.",
      vocabItems: [
        { phrase: "digital devices", meaningFa: "دستگاه‌های دیجیتال", exampleEn: "Digital devices make daily tasks faster." },
        { phrase: "stay in touch", meaningFa: "در ارتباط ماندن", exampleEn: "I use messaging apps to stay in touch with my family." },
        { phrase: "save time", meaningFa: "صرفه‌جویی در زمان", exampleEn: "Online shopping saves a lot of time." },
        { phrase: "screen time", meaningFa: "مدت زمان استفاده از صفحه‌نمایش", exampleEn: "Too much screen time can cause headaches." },
        { phrase: "get distracted", meaningFa: "حواس‌پرت شدن", exampleEn: "I sometimes get distracted by phone notifications." },
      ],
      grammarFocus: [
        { pattern: "can / can't + base verb", noteFa: "بیان توانایی و محدودیت (I can join online classes, but I can't focus when notifications pop up)." },
        { pattern: "Adverbs of frequency: always, usually, often, sometimes, rarely", noteFa: "نشان دادن میزان استفاده روزمره." },
        { pattern: "Contrast connectors: but, although, however", noteFa: "ایجاد چرخش منطقی از مزایا به سمت مشکل احتمالی." },
      ],
      cohesiveDevices: ["Every day", "Because", "For example", "However", "Although", "Therefore"],
    },
    editing: {
      instructionFa: "از تکرار واژه technology جلوگیری کن و ارتباط منطقی جمله‌ها را بررسی کن.",
      checklistFa: [
        "واژه technology بیش از ۱–۲ بار تکرار نشده و از جایگزین‌ها (devices, apps, the internet) استفاده کرده‌ام.",
        "کاربردهای اصلی، مزایا و حداقل یک مشکل احتمالی هر سه در متن هستند.",
        "ساختار can/can't با فعل ساده (بدون to) آمده است.",
        "ارتباط منطقی میان جملات با کلمات ربط حفظ شده است.",
      ],
    },
    finalWriting: {
      instructionFa: "یک متن منسجم درباره نقش فناوری در زندگی خودت بنویس.",
      modelAnswerEn:
        "Modern digital tools play a major role in my daily routine. I usually start my morning by checking messages on my smartphone and reading the news online. At work and during study hours, I use my laptop to take notes and join English lessons. These devices save time because I can pay bills and find directions in seconds. However, I sometimes get distracted by social media notifications, and too much screen time makes my eyes tired. Although I cannot imagine life without my phone, I try to limit my usage at night.",
      modelStructuralNotesFa: [
        "پرهیز کامل از تکرار کلمه technology با استفاده از digital tools، smartphone، laptop و devices.",
        "ساختار سه‌بخشی: کاربردهای روزانه ← مزایا ← یک چالش مشخص ← جمع‌بندی متوازن.",
        "۹۶ کلمه دقیق با کاربرد طبیعی can/cannot و قیدهای تکرار.",
      ],
    },
  },
  {
    id: "a2-03-education-and-learning",
    level: "A2",
    topicNumber: 3,
    titleEn: "Education and Learning",
    titleFa: "آموزش و روش یادگیری",
    genreFa: "پاراگراف بیان ترجیح و دلیل",
    durationMinutes: 45,
    minWords: 80,
    maxWords: 100,
    taskFa: "درباره روش یادگیری موردعلاقه‌ات بنویس.",
    taskPromptEn: "Write about your favourite way of learning (80–100 words): introduce the method, give reasons, and include an example.",
    ideaGeneration: {
      instructionFa: "کلاس، معلم، مطالعه، ویدئو، تمرین عملی و یادگیری آنلاین را بررسی کن.",
      guidingQuestionsEn: [
        "How do you learn best: online videos, classroom lessons, reading, or hands-on practice?",
        "Why is this method better for you than other ways?",
        "Can you give one real example of something you learned this way?",
        "What advice would you give to other learners?",
      ],
      starterChips: ["hands-on practice", "online courses", "more flexible than", "learn at my own pace", "take notes", "make mistakes and improve"],
    },
    planning: {
      instructionFa: "روش موردعلاقه را معرفی کن، دلایل انتخاب را بنویس و مثال بزن.",
      structureNoteFa: "موضع خود را همان ابتدا مشخص کن، سپس دو دلیل مقایسه‌ای و یک مثال عینی بیاور.",
      outlineFields: [
        { id: "method", labelEn: "Preferred Learning Method", labelFa: "معرفی روش یادگیری مورد علاقه", placeholderEn: "My favourite way to learn is combining short online videos with practical exercises." },
        { id: "reasons", labelEn: "Reasons for Choice", labelFa: "دلایل انتخاب (مقایسه با روش‌های دیگر)", placeholderEn: "It is more flexible than traditional classes because I can pause and replay difficult parts." },
        { id: "example", labelEn: "Concrete Example", labelFa: "مثال واقعی از تجربه شخصی", placeholderEn: "For example, I learned basic graphic design last year by watching tutorials and creating small projects." },
        { id: "closing", labelEn: "Advice / Concluding Sentence", labelFa: "توصیه یا جمع‌بندی", placeholderEn: "In my opinion, every student should test different methods to find the best one." },
      ],
    },
    firstDraft: {
      instructionFa: "یک متن ۸۰ تا ۱۰۰ کلمه‌ای بنویس.",
      draftTipFa: "با مقایسه‌کردن روش موردعلاقه‌ات با روش‌های دیگر، استدلالت را روشن‌تر کن.",
    },
    languageDevelopment: {
      instructionFa: "روی comparatives، superlatives، should و عبارت‌های بیان ترجیح تمرکز کن.",
      registerNoteFa: "لحن شفاف و محترمانه برای بیان نظر و ترجیح شخصی.",
      vocabItems: [
        { phrase: "at my own pace", meaningFa: "با سرعت و ریتم خودم", exampleEn: "Online courses let me study at my own pace." },
        { phrase: "hands-on practice", meaningFa: "تمرین عملی", exampleEn: "Hands-on practice helps me remember new skills." },
        { phrase: "prefer A to B", meaningFa: "ترجیح دادن A به B", exampleEn: "I prefer interactive videos to long lectures." },
        { phrase: "effective method", meaningFa: "روش مؤثر", exampleEn: "Writing short summaries is a very effective method." },
        { phrase: "keep motivated", meaningFa: "باانگیزه ماندن", exampleEn: "Clear goals help learners keep motivated." },
      ],
      grammarFocus: [
        { pattern: "Comparatives & Superlatives (more flexible than, faster than, the most effective)", noteFa: "مقایسه روش‌ها با صفات تفضیلی و عالی دقیق." },
        { pattern: "should / shouldn't + base verb", noteFa: "ارائه پیشنهاد و توصیه یادگیری." },
        { pattern: "Preference phrases: I prefer..., I would rather..., In my opinion...", noteFa: "تنوع در بیان ترجیح شخصی." },
      ],
      cohesiveDevices: ["Personally", "Because", "Compared to", "For example", "Therefore"],
    },
    editing: {
      instructionFa: "بررسی کن که دلایل به‌روشنی از نظر تو پشتیبانی کنند.",
      checklistFa: [
        "روش موردعلاقه‌ام در همان جمله اول کاملاً مشخص است.",
        "ساختارهای مقایسه‌ای (more ... than / -er than / the most ...) بدون خطا نوشته شده‌اند.",
        "دلایل و مثال واقعی هر دو مستقیماً از انتخاب من پشتیبانی می‌کنند.",
        "بعد از should فعل ساده بدون to آمده است.",
      ],
    },
    finalWriting: {
      instructionFa: "متن را طوری بازنویسی کن که روش یادگیری تو و دلایل انتخابت کاملاً روشن باشند.",
      modelAnswerEn:
        "Personally, I prefer learning through short online videos combined with hands-on practice. For me, this is the most effective method because it is much more flexible than traditional lectures. When a lesson is difficult, I can pause the video, take notes, and study at my own pace. For example, I improved my English writing last year by watching weekly lessons and practising a short paragraph every day. I believe students should not only read textbooks; they should also practise actively so they remember ideas longer.",
      modelStructuralNotesFa: [
        "بیان فوری ترجیح شخصی و استفاده درست از صفت عالی (the most effective) و تفضیلی (more flexible than).",
        "ارائه مثال ملموس شخصی که مستقیماً ادعای اول را ثابت می‌کند.",
        "۹۰ کلمه منسجم با جمع‌بندی کاربردی و استفاده دقیق از should.",
      ],
    },
  },
  {
    id: "a2-04-friendship-and-relationships",
    level: "A2",
    topicNumber: 4,
    titleEn: "Friendship and Relationships",
    titleFa: "دوستی و روابط",
    genreFa: "پاراگراف تعریف و توصیف ویژگی‌ها",
    durationMinutes: 45,
    minWords: 80,
    maxWords: 100,
    taskFa: "ویژگی‌های یک دوست خوب را توضیح بده.",
    taskPromptEn: "Explain the qualities of a good friend (80–100 words): define a good friend and describe three key qualities with examples.",
    ideaGeneration: {
      instructionFa: "اعتماد، صداقت، حمایت، شوخ‌طبعی و احترام را بررسی کن.",
      guidingQuestionsEn: [
        "How would you define a true friend in one sentence?",
        "What are the three most important qualities of a good friend?",
        "How does a supportive friend act during difficult times?",
        "Why is honesty important even when the truth is hard?",
      ],
      starterChips: ["honesty and trust", "good listener", "sense of humour", "respect boundaries", "during hard times", "keep secrets"],
    },
    planning: {
      instructionFa: "ابتدا مفهوم دوست خوب را تعریف کن، سپس سه ویژگی مهم را توضیح بده.",
      structureNoteFa: "تعریف کوتاه در جمله اول ← سه ویژگی متمایز بدون تکرار معنایی + یک مثال برای هرکدام ← جمله پایانی.",
      outlineFields: [
        { id: "definition", labelEn: "Definition of a Good Friend", labelFa: "تعریف دوست خوب (Topic Sentence)", placeholderEn: "A good friend is someone who supports you in both happy and difficult moments." },
        { id: "quality1", labelEn: "Quality 1: Honesty / Trust", labelFa: "ویژگی اول (صداقت و اعتماد)", placeholderEn: "First, a true friend is honest and keeps your secrets safe." },
        { id: "quality2", labelEn: "Quality 2: Support / Empathy", labelFa: "ویژگی دوم (حمایت و گوش دادن)", placeholderEn: "Second, good friends listen carefully when you have a problem." },
        { id: "quality3", labelEn: "Quality 3: Respect / Humour + Closing", labelFa: "ویژگی سوم (احترام یا شوخ‌طبعی) و پایان", placeholderEn: "Finally, they respect your choices and make you laugh when you feel stressed." },
      ],
    },
    firstDraft: {
      instructionFa: "یک متن ۸۰ تا ۱۰۰ کلمه‌ای بنویس.",
      draftTipFa: "برای هر ویژگی یک مثال رفتاری کوتاه بنویس تا متن کلیشه‌ای نشود.",
    },
    languageDevelopment: {
      instructionFa: "روی صفات شخصیتی، relative clauses ساده، because و مثال‌سازی تمرکز کن.",
      registerNoteFa: "لحن صمیمی، روشن و متفکرانه برای توضیح ارزش‌های انسانی.",
      vocabItems: [
        { phrase: "trustworthy / reliable", meaningFa: "قابل‌اعتماد", exampleEn: "A reliable friend keeps their promises." },
        { phrase: "sense of humour", meaningFa: "حس شوخ‌طبعی", exampleEn: "A good sense of humour makes hard days easier." },
        { phrase: "stand by someone", meaningFa: "در کنار کسی ماندن / حمایت کردن", exampleEn: "Real friends stand by you in tough times." },
        { phrase: "tell the truth kindly", meaningFa: "حقیقت را با مهربانی گفتن", exampleEn: "She always tells me the truth kindly." },
        { phrase: "respect differences", meaningFa: "احترام به تفاوت‌ها", exampleEn: "Good friends respect each other's differences." },
      ],
      grammarFocus: [
        { pattern: "Simple relative clauses: someone who..., a person who..., advice that...", noteFa: "ساخت تعریف‌های دقیق‌تر با who و that." },
        { pattern: "Personality adjectives: honest, loyal, supportive, patient, respectful", noteFa: "به‌کارگیری صفات دقیق به‌جای تکرار nice و good." },
        { pattern: "Giving examples: For example, For instance, such as", noteFa: "مستند کردن هر صفت با یک رفتار واقعی." },
      ],
      cohesiveDevices: ["First", "Second", "In addition", "For instance", "Because", "Finally"],
    },
    editing: {
      instructionFa: "از تکرار یک صفت یا یک دلیل خودداری کن.",
      checklistFa: [
        "سه ویژگی انتخاب‌شده با هم متفاوت هستند و هم‌پوشانی تکراری ندارند.",
        "حداقل دو جمله با relative clause ساده (who / that) نوشته‌ام.",
        "صفت‌های تکراری مثل good و nice را با واژگان دقیق‌تر جایگزین کرده‌ام.",
        "برای ویژگی‌ها مثال مشخص رفتاری آورده‌ام.",
      ],
    },
    finalWriting: {
      instructionFa: "متن نهایی را با مثال‌های مشخص و توضیحات روشن بنویس.",
      modelAnswerEn:
        "A true friend is someone who makes your life brighter and stands by you during difficult times. First, a good friend must be trustworthy because friendship depends on trust. For instance, they keep your personal secrets safe. Second, honesty is essential; a real friend tells you the truth kindly when you make a mistake. Finally, a good friend is a patient listener who respects your opinions and shares a warm sense of humour. When you have friends with these qualities, you never feel alone.",
      modelStructuralNotesFa: [
        "شروع با تعریف روشن با استفاده از relative clause ساده (someone who...).",
        "سه ویژگی کاملاً مجزا: اعتماد (trustworthy)، صداقت (honesty) و گوش‌دادن محترمانه/شوخ‌طبعی.",
        "۸۹ کلمه منظم با مثال ملموس و بدون تکرار صفات.",
      ],
    },
  },
  {
    id: "a2-05-environmental-problems",
    level: "A2",
    topicNumber: 5,
    titleEn: "Environmental Problems",
    titleFa: "مشکلات زیست‌محیطی",
    genreFa: "پاراگراف مسئله و راه‌حل (Problem–Solution)",
    durationMinutes: 45,
    minWords: 80,
    maxWords: 100,
    taskFa: "یک مشکل زیست‌محیطی و راه‌حل‌های آن را توضیح بده.",
    taskPromptEn: "Explain one environmental problem and suggest at least two practical solutions (80–100 words).",
    ideaGeneration: {
      instructionFa: "آلودگی هوا، زباله، کمبود آب و قطع درختان را بررسی کن.",
      guidingQuestionsEn: [
        "Which environmental problem is most serious in your city or country?",
        "What are the main causes or negative effects of this problem?",
        "What can ordinary people do in daily life to help?",
        "What should governments or cities do?",
      ],
      starterChips: ["air pollution", "plastic waste", "water shortage", "public transport", "recycle waste", "plant more trees"],
    },
    planning: {
      instructionFa: "مشکل را معرفی کن، دلایل یا پیامدهای آن را بنویس و راه‌حل پیشنهاد بده.",
      structureNoteFa: "ساختار کلاسیک Problem–Solution: معرفی یک مشکل مشخص ← دلیل/پیامد ← دو راه‌حل عملی ← جمله پایانی.",
      outlineFields: [
        { id: "problem", labelEn: "Introduce One Problem", labelFa: "معرفی یک مشکل زیست‌محیطی مشخص", placeholderEn: "Air pollution is one of the most serious environmental problems in big cities." },
        { id: "cause_effect", labelEn: "Causes & Effects", labelFa: "دلایل یا پیامدها", placeholderEn: "It happens because too many people drive private cars, which harms our health." },
        { id: "solution1", labelEn: "Practical Solution 1", labelFa: "راه‌حل عملی اول", placeholderEn: "First, we should use public transport or ride bicycles for short trips." },
        { id: "solution2", labelEn: "Practical Solution 2 & Closing", labelFa: "راه‌حل عملی دوم و جمع‌بندی", placeholderEn: "Second, cities must plant more trees and improve buses so the air becomes cleaner." },
      ],
    },
    firstDraft: {
      instructionFa: "یک متن ۸۰ تا ۱۰۰ کلمه‌ای بنویس.",
      draftTipFa: "به‌جای گفتن کلی همه مشکلات محیط زیست، روی یک مشکل تمرکز کن و حداقل دو راه‌حل واقعی بده.",
    },
    languageDevelopment: {
      instructionFa: "روی should، must، have to، because و عبارت‌های مربوط به محیط زیست تمرکز کن.",
      registerNoteFa: "لحن جدی، مسئولانه و روشن (Semi-formal).",
      vocabItems: [
        { phrase: "air pollution", meaningFa: "آلودگی هوا", exampleEn: "Heavy traffic causes severe air pollution." },
        { phrase: "public transport", meaningFa: "حمل‌ونقل عمومی", exampleEn: "More people should use public transport." },
        { phrase: "plastic waste", meaningFa: "زباله پلاستیکی", exampleEn: "We have to reduce plastic waste in our homes." },
        { phrase: "protect the environment", meaningFa: "حفاظت از محیط زیست", exampleEn: "Small habits help protect the environment." },
        { phrase: "save water / energy", meaningFa: "صرفه‌جویی در آب / انرژی", exampleEn: "Everyone must save water during hot months." },
      ],
      grammarFocus: [
        { pattern: "Modals of obligation & advice: should, must, have to + base verb", noteFa: "تفاوت لحن: should برای پیشنهاد، must و have to برای ضرورت جدی." },
        { pattern: "Cause & Result: because, so, therefore", noteFa: "نشان دادن رابطه مستقیم بین مشکل، علت و اثر راه‌حل." },
        { pattern: "Imperative / We-focus for action", noteFa: "پیشنهاد اقدامات عملی با We should / Governments must." },
      ],
      cohesiveDevices: ["Because", "As a result", "First", "Second", "Therefore", "If we..."],
    },
    editing: {
      instructionFa: "بررسی کن که راه‌حل‌ها واقع‌بینانه و مرتبط با مشکل باشند.",
      checklistFa: [
        "فقط روی یک مشکل اصلی تمرکز کرده‌ام و پراکنده ننوشته‌ام.",
        "حداقل دو راه‌حل عملی و مرتبط با همان مشکل پیشنهاد داده‌ام.",
        "افعال کمکی should / must / have to با شکل ساده فعل آمده‌اند.",
        "طول متن در محدوده ۸۰ تا ۱۰۰ کلمه است.",
      ],
    },
    finalWriting: {
      instructionFa: "یک متن روشن با حداقل دو راه‌حل عملی بنویس.",
      modelAnswerEn:
        "Air pollution is one of the biggest environmental problems in modern cities today. It happens mainly because too many people drive private cars every day, and factories release dirty smoke. As a result, many citizens suffer from breathing problems. To solve this issue, we have to take practical steps. First, people should use public transport, walk, or cycle for short distances. Second, city governments must plant more trees and invest in clean electric buses. If everyone works together, we can protect our health and enjoy cleaner air.",
      modelStructuralNotesFa: [
        "معرفی دقیق مشکل (Air pollution) + علت (private cars, factories) + پیامد (breathing problems).",
        "ارائه دو راه‌حل کاملاً عملی در دو سطح فردی (people should) و شهری (governments must).",
        "۹۳ کلمه با کاربرد طبیعی have to، should، must و As a result.",
      ],
    },
  },
];
