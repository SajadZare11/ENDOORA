import type { CultureCapstoneProject, CultureLesson } from "./types";

export const A2_CULTURE_LESSONS: CultureLesson[] = [
  // =========================================================================
  // Lesson 1 (Global 13): Restaurants & Dining Etiquette
  // =========================================================================
  {
    id: "a2-01",
    level: "A2",
    lessonNumber: 1,
    globalNumber: 13,
    subGroupFa: "تعاملات روزمره و خدمات اجتماعی",
    titleFa: "رستوران و آداب غذا خوردن",
    titleEn: "Restaurants & Dining Etiquette",
    culturalThemes: ["food-family", "etiquette", "consumer-culture"],
    situation: {
      settingFa:
        "یک رستوران معمولیِ دارای میز و گارسون (sit-down restaurant) در شیکاگو؛ زمان شام با یک دوست.",
      relationshipFa:
        "مشتری و گارسون (server)؛ رابطهٔ خدماتی محترمانه، دوستانه و کوتاه.",
      goalFa:
        "اطلاع دادن حساسیت غذایی هنگام سفارش، درخواست تغییر ساده در غذا، گرفتن صورتحساب (check) و تقسیم هزینه (split the check) با محاسبهٔ انعام (tip).",
      summaryFa:
        "در رستوران‌های آمریکا، پرسیدن دربارهٔ مواد تشکیل‌دهندهٔ غذا و درخواست تغییر کوچک (مثل سس جداگانه) کاملاً عادی است. در پایان غذا، مشتری معمولاً خودش check را می‌خواهد و در رستوران‌های با سرویس سر میز، انعام بخش استاندارد هزینهٔ غذا محسوب می‌شود.",
      dialogue: [
        {
          speaker: "Server",
          roleFa: "گارسون",
          textEn:
            "Hi! Welcome in. Do you have any questions about the menu, or are you ready to order?",
          translationFa:
            "سلام! خوش آمدید. دربارهٔ منو سؤالی دارید یا آمادهٔ سفارش دادن هستید؟",
          toneNoteFa:
            "لحن گرم و صمیمی؛ در آمریکا گارسون‌ها معمولاً بسیار غیررسمی ولی مؤدبانه شروع می‌کنند.",
        },
        {
          speaker: "Sara",
          roleFa: "مشتری",
          textEn:
            "Hi! I'm ready, thanks. Just so you know, I'm allergic to peanuts. Does the chicken salad have any nuts in it?",
          translationFa:
            "سلام! بله آماده‌ام، ممنون. فقط برای اطلاع، من به بادام‌زمینی حساسیت دارم. آیا سالاد مرغ داخلش مغز/آجیل دارد؟",
          toneNoteFa:
            "عبارت Just so you know اطلاع‌رسانی مهم را محترمانه و بدون لحن سخت‌گیرانه بیان می‌کند.",
        },
        {
          speaker: "Server",
          roleFa: "گارسون",
          textEn:
            "Good thing you asked—it usually comes with walnuts, so I'll tell the kitchen to leave those off. Anything else?",
          translationFa:
            "خوب شد پرسیدید—معمولاً با گردو سرو می‌شود، پس به آشپزخانه می‌گویم حذفش کنند. چیز دیگری می‌خواهید؟",
          toneNoteFa:
            "در آمریکا حساسیت غذایی جدی گرفته می‌شود و درخواست حذف یک ماده کاملاً طبیعی است.",
        },
        {
          speaker: "Sara",
          roleFa: "مشتری",
          textEn:
            "Could I get the dressing on the side, please? And whenever you get a chance later, could we split the check?",
          translationFa:
            "می‌شود سس را جداگانه بیاورید لطفاً؟ و بعداً هر وقت فرصت داشتید، می‌توانیم صورتحساب را تقسیم کنیم؟",
          toneNoteFa:
            "Whenever you get a chance لحن بسیار مؤدبانه‌ای دارد و فشار زمانی ایجاد نمی‌کند.",
        },
        {
          speaker: "Server",
          roleFa: "گارسون",
          textEn:
            "Of course, no problem at all! I'll put your order right in.",
          translationFa:
            "حتماً، اصلاً مشکلی نیست! سفارشتان را همین الان ثبت می‌کنم.",
          toneNoteFa:
            "No problem at all پاسخ رایج آمریکایی برای نشان دادن همراهی و خوش‌رویی است.",
        },
      ],
      observationQuestionFa:
        "سارا چطور بدون اینکه پرمدعا یا سخت‌گیر به نظر برسد، هم حساسیت غذایی‌اش را گفت و هم درخواست سس جدا و تقسیم صورتحساب را مطرح کرد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "I'd like to make a reservation for two at 7:00.",
        meaningFa: "می‌خواهم یک میز دو نفره برای ساعت ۷ رزرو کنم.",
        toneFa: "محترمانه و استاندارد (مناسب تماس تلفنی یا حضوری)",
        impliedMeaningFa:
          "نشان می‌دهد برنامه‌ریزی کرده‌اید و دنبال تأیید زمان و نام خودتان برای رزرو هستید.",
        exampleEn:
          "Hi, I'd like to make a reservation for four under the name Reza at 7:30 tonight.",
      },
      {
        phraseEn: "I'm allergic to... / Could I get that on the side?",
        meaningFa: "من به ... حساسیت دارم / می‌شود آن را جداگانه بیاورید؟",
        toneFa: "شفاف، مؤدب و کاملاً عادی در رستوران‌های آمریکا",
        impliedMeaningFa:
          "درخواست شخصی‌سازی غذا (customization) در آمریکا بی‌ادبی نیست؛ کارکنان انتظار شنیدن محدودیت‌های غذایی را دارند.",
        exampleEn:
          "I'm allergic to dairy. Could I get the burger without cheese and the sauce on the side?",
      },
      {
        phraseEn: "Could we get the check when you have a moment?",
        meaningFa: "وقتی فرصت داشتید، می‌شود صورتحساب را بیاورید؟",
        toneFa: "مؤدبانه و محترمانه نسبت به وقت گارسون",
        impliedMeaningFa:
          "در انگلیسی آمریکایی معمولاً check می‌گویند (در بریتانیا bill). آوردن check بدون اشارهٔ مشتری گاهی ممکن است حس عجله دادن بدهد، پس مشتری یا منتظر می‌ماند یا خودش مؤدبانه می‌پرسد.",
        exampleEn:
          "Everything was delicious! Could we get the check when you have a moment?",
      },
      {
        phraseEn: "Could we split the check?",
        meaningFa: "می‌توانیم صورتحساب را جداگانه حساب کنیم / تقسیم کنیم؟",
        toneFa: "عادی، شفاف و بی‌تعارف",
        impliedMeaningFa:
          "در آمریکا جدا پرداخت کردن هزینهٔ غذا (going Dutch / splitting the check) میان دوستان و همکاران بسیار رایج است و هیچ بی‌احترامی تلقی نمی‌شود.",
        exampleEn:
          "We're ready to pay. Could we split the check two ways, please?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در رستوران‌های sit-down آمریکا (جایی که گارسون سر میز سفارش می‌گیرد و غذا می‌آورد)، انعام دادن (tipping) یک «پاداش اختیاریِ اضافه» نیست، بلکه بخش اصلی درآمد گارسون‌هاست. استاندارد معمول در سرویس سر میز حدود ۱۵٪ تا ۲۰٪ مبلغ قبل از مالیات (pre-tax) است؛ برای سرویس خیلی خوب معمولاً ۲۰٪ یا بیشتر می‌دهند.",
      expectationsFa:
        "در فست‌فودها و کافی‌شاپ‌های پیشخوانی (counter service)، صفحهٔ پرداخت دیجیتال اغلب گزینهٔ انعام نشان می‌دهد، اما انعام دادن در آنجا اختیاری است یا مبلغ کمتری (مثلاً ۱ دلار یا ۱۰٪) دارد. در سفارش‌های پیک (delivery) و بارتندرها (bartenders) نیز انعام دادن مرسوم است. در رستوران‌های شلوغ، قبل از نشستن باید کنار تابلوی Please wait to be seated منتظر میزبان (host) بمانید.",
      nonverbalFa:
        "برای صدا زدن گارسون دست تکان دادن شدید یا بشکن زدن بی‌ادبی جدی محسوب می‌شود. تماس چشمی کوتاه و یک لبخند یا بالا آوردن آرام دست در حد شانه کافی است.",
      persianContrastFa:
        "در فرهنگ ایرانی، هنگام پرداخت صورتحساب با دوستان اغلب «تعارف» وجود دارد و یک نفر اصرار می‌کند حساب همه را بدهد. در آمریکا، مگر اینکه کسی از قبل بگوید «It's on me» (مهمان من)، فرض طبیعی این است که هرکس سهم خودش را می‌پردازد (split the check) و اصرار بیش‌ازحد برای پرداخت سهم دیگران ممکن است طرف مقابل را معذب کند.",
      exceptionsFa:
        "برخی رستوران‌ها به‌ویژه برای گروه‌های بزرگ (معمولاً ۶ نفر به بالا) یک هزینهٔ سرویس خودکار (automatic gratuity یا service charge، مثلاً ۱۸٪) روی رسید اضافه می‌کنند؛ بنابراین همیشه رسید را نگاه کنید تا دوبار انعام ندهید. همچنین در بعضی ایالت‌ها یا رستوران‌های خاص، مدل «no-tipping» (بدون انعام با قیمت بالاتر غذا) اجرا می‌شود.",
      quiz: [
        {
          id: "a2-01-q1",
          promptEn:
            "You just finished dinner at a sit-down restaurant in Boston with a friend. The service was friendly and prompt. What is the most natural way to handle the bill?",
          promptFa:
            "شامتان در یک رستوران با سرویس سر میز در بوستون با دوستتان تمام شده و سرویس‌دهی خوب و سریع بوده است. طبیعی‌ترین برخورد با صورتحساب چیست؟",
          options: [
            {
              textEn:
                "Ask politely 'Could we split the check?' and leave around 18–20% tip on your share.",
              isBest: true,
              feedbackFa:
                "عالی! تقسیم صورتحساب در آمریکا کاملاً طبیعی است و انعام ۱۸ تا ۲۰ درصد برای سرویس خوب سر میز، استاندارد رایج محسوب می‌شود.",
            },
            {
              textEn:
                "Snap your fingers at the server to bring the bill quickly and skip the tip since food is already expensive.",
              isBest: false,
              feedbackFa:
                "بشکن زدن برای صدا زدن گارسون در آمریکا بسیار بی‌ادبانه است و ندادن انعام در سرویس سر میز معمولاً به معنای نارضایتی شدید تلقی می‌شود.",
            },
            {
              textEn:
                "Insist loudly three times on paying for your friend even after they say they want to pay their own share.",
              isBest: false,
              feedbackFa:
                "یک‌بار پیشنهاد دادن خوب است، اما اصرار زیاد برخلاف الگوی تعارف ایرانی، در آمریکا ممکن است دوستتان را معذب کند.",
            },
          ],
        },
        {
          id: "a2-01-q2",
          promptEn:
            "You order a sandwich at a counter-service cafe and the tablet asks for a 20% tip before you pick it up yourself. How should you view this?",
          promptFa:
            "در یک کافهٔ پیشخوانی ساندویچ سفارش می‌دهید و خودتان تحویل می‌گیرید، اما تبلت پرداخت گزینهٔ انعام ۲۰٪ نشان می‌دهد. بهترین درک از این موقعیت چیست؟",
          options: [
            {
              textEn:
                "You are legally required to tip 20% whenever a tablet shows tip buttons.",
              isBest: false,
              feedbackFa:
                "نادرست است؛ انعام در آمریکا الزام قانونی نیست و در سرویس پیشخوانی (counter service) فشار تبلت‌های جدید به معنی اجبار ۲۰٪ نیست.",
            },
            {
              textEn:
                "Tipping at counter service is optional—you can choose a small tip (like $1 or 10%) or select No Tip without feeling guilty.",
              isBest: true,
              feedbackFa:
                "دقیقاً! تفاوت sit-down service با counter service مهم است؛ در سفارش پیشخوانی انعام اختیاری است و انتخاب مبلغ کم یا No Tip کاملاً پذیرفته است.",
            },
            {
              textEn:
                "You should argue with the cashier about why the tablet asks for a tip.",
              isBest: false,
              feedbackFa:
                "تنظیمات نرم‌افزار پرداخت دست صندوقدار نیست؛ بحث کردن با او فقط فضای ناخوشایند ایجاد می‌کند.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "پیوند کلمات در درخواست‌های مؤدبانه (Could I / Could we) و افتادگی صدای /t/ در عبارت‌های پرتکرار رستوران.",
      reductions: [
        {
          writtenEn: "Could I get...",
          spokenLikeEn: "kuh-dai get / kə-daɪ ɡɛt",
          tipFa:
            "حرف d در Could به I می‌چسبد و شبیه «کودای گِت» با ریتم نرم و یک‌نفس تلفظ می‌شود.",
        },
        {
          writtenEn: "on the side",
          spokenLikeEn: "on-thə side / ɑn ðə saɪd",
          tipFa:
            "کلمهٔ the کوتاه و بی‌تکیه است و تکیهٔ اصلی روی side قرار می‌گیرد.",
        },
        {
          writtenEn: "when you get a chance",
          spokenLikeEn: "when-yuh ged-uh chance",
          tipFa:
            "در انگلیسی آمریکایی، حرف t در get بین دو مصوت به صدای سریع شبیه d (flap t) تبدیل می‌شود.",
        },
      ],
      drillSentences: [
        "Could I get the dressing on the side, please?",
        "Just so you know, I'm allergic to peanuts.",
        "Could we split the check when you get a chance?",
      ],
    },
    roleplay: {
      instructionFa:
        "این سناریو را در سه نقش مختلف (رزرو تلفنی، سفارش با حساسیت غذایی و پایان غذا) اجرا کنید و دقت کنید لحن شما محترمانه، واضح و بدون عجله باشد.",
      roles: [
        {
          id: "a2-01-r1",
          labelFa: "رزرو میز تلفنی",
          toneFa: "مؤدب، شفاف و مختصر",
          scenarioPromptFa:
            "به یک رستوران ایتالیایی زنگ می‌زنید تا برای ساعت ۷:۳۰ شب یک میز دو نفره رزرو کنید.",
          turns: [
            {
              partnerEn: "Bella Pasta, this is Mia speaking. How can I help you?",
              hintFa: "سلام کنید و بگویید برای امشب ساعت ۷:۳۰ میز دو نفره می‌خواهید.",
              sampleReplyEn:
                "Hi Mia! I'd like to make a reservation for two tonight at 7:30, please.",
            },
            {
              partnerEn: "Let me check... Yes, we have a table at 7:30. What name should I put it under?",
              hintFa: "نام خود را بگویید و در صورت نیاز هجی کنید.",
              sampleReplyEn:
                "Under Sara—that's S-A-R-A. Thank you!",
            },
            {
              partnerEn: "Got it, Sara, party of two at 7:30. Anything else I should note?",
              hintFa: "اگر صندلی کنار پنجره یا نکتهٔ حساسیت دارید، خیلی کوتاه اضافه کنید و تشکر کنید.",
              sampleReplyEn:
                "If possible, a quiet table would be great. Thanks so much, see you tonight!",
            },
          ],
        },
        {
          id: "a2-01-r2",
          labelFa: "سفارش و درخواست تغییر در غذا",
          toneFa: "دوستانه و دقیق",
          scenarioPromptFa:
            "سر میز نشسته‌اید؛ نسبت به لبنیات حساسیت دارید و می‌خواهید سس جداگانه باشد.",
          turns: [
            {
              partnerEn: "Hey folks, are you ready to order, or do you need a few more minutes?",
              hintFa: "بگویید آماده‌اید و پیش از انتخاب، دربارهٔ لبنیات بپرسید.",
              sampleReplyEn:
                "We're ready, thanks! Just so you know, I can't have dairy. Does the veggie wrap have cheese in it?",
            },
            {
              partnerEn: "It normally has feta cheese, but we can easily leave it off.",
              hintFa: "تشکر کنید، آن را بدون پنیر سفارش دهید و سس را جداگانه بخواهید.",
              sampleReplyEn:
                "That would be great! Could I get the veggie wrap with no cheese and the dressing on the side?",
            },
            {
              partnerEn: "Absolutely! And what can I get you to drink?",
              hintFa: "یک نوشیدنی ساده (مثلاً آب با لیمو) با لحن مؤدب سفارش دهید.",
              sampleReplyEn: "Just water with lemon for me, please. Thank you!",
            },
          ],
        },
        {
          id: "a2-01-r3",
          labelFa: "گرفتن صورتحساب و تقسیم هزینه",
          toneFa: "مؤدب و صمیمی",
          scenarioPromptFa:
            "شام تمام شده، از غذا راضی هستید و می‌خواهید صورتحساب بین دو نفر تقسیم شود.",
          turns: [
            {
              partnerEn: "How was everything tonight? Can I tempt you with any dessert?",
              hintFa: "از غذا تعریف کنید، دسر را مؤدبانه رد کنید و check را بخواهید.",
              sampleReplyEn:
                "Everything was really good, thank you! We're too full for dessert, so could we get the check when you have a moment?",
            },
            {
              partnerEn: "Sure thing! Are we doing one check or separate?",
              hintFa: "بگویید می‌خواهید صورتحساب را دو قسمت کنید.",
              sampleReplyEn: "Could we split it two ways, please?",
            },
            {
              partnerEn: "No problem, I'll be right back with both checks.",
              hintFa: "تشکر کوتاه و گرم کنید.",
              sampleReplyEn: "Thanks a lot, we appreciate it!",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "بدون نگاه به متن، یک ویس ۹۰ ثانیه‌ای ضبط کنید که در آن ابتدا یک میز دو نفره رزرو می‌کنید، سپس یک غذا را با یک تغییر کوچک (مثل بدون پیاز یا سس جداگانه) سفارش می‌دهید و در پایان صورتحساب را می‌خواهید و توضیح می‌دهید چطور هزینه را تقسیم می‌کنید.",
      targetMinutes: 10,
      checklistFa: [
        "از عبارت طبیعی Could I get... به جای I want استفاده کردم.",
        "حساسیت یا تغییر غذا را شفاف و مؤدبانه بیان کردم.",
        "برای صورتحساب از واژهٔ check (انگلیسی آمریکایی) استفاده کردم.",
        "تفاوت انعام در رستوران sit-down و سرویس پیشخوانی را درست رعایت کردم.",
      ],
    },
    notebookTemplate: {
      situation: "سفارش غذا و پرداخت صورتحساب در رستوران sit-down در آمریکا",
      relationship: "مشتری و گارسون (رابطهٔ خدماتی دوستانه و محترمانه)",
      goal: "بیان حساسیت غذایی، تغییر ساده در سفارش، درخواست check و تقسیم هزینه",
      naturalPhrase:
        "Just so you know, I'm allergic to... / Could I get that on the side? / Could we split the check?",
      tone: "گرم، غیررسمی ولی مؤدبانه (بدون دستور مستقیم)",
      nonverbal:
        "تماس چشمی و لبخند برای صدا زدن گارسون؛ پرهیز از بشکن زدن یا دست تکان دادن شدید",
      impliedMeaning:
        "درخواست check یعنی غذایمان تمام شده و آمادهٔ رفتن هستیم؛ گفتن split the check نشانهٔ خسیسی نیست بلکه روال عادی است.",
      culturalDifference:
        "در ایران تعارف برای پرداخت کل حساب رایج است و انعام الزامی نیست؛ در آمریکا تقسیم حساب عادی و انعام ۱۵ تا ۲۰٪ در سرویس سر میز بخش اصلی درآمد گارسون است.",
      exceptionsAndDiversity:
        "در گروه‌های بزرگ ممکن است gratuity خودکار روی رسید باشد؛ در کافه‌های پیشخوانی انعام اختیاری است و برخی رستوران‌ها سیستم بدون انعام دارند.",
    },
  },

  // =========================================================================
  // Lesson 2 (Global 14): Invitations & Visiting Someone's Home
  // =========================================================================
  {
    id: "a2-02",
    level: "A2",
    lessonNumber: 2,
    globalNumber: 14,
    subGroupFa: "تعاملات روزمره و خدمات اجتماعی",
    titleFa: "قرار دوستانه و دعوت به خانه",
    titleEn: "Invitations & Visiting Someone's Home",
    culturalThemes: ["social-relations", "etiquette", "time-planning"],
    situation: {
      settingFa:
        "پایان یک کلاس ورزشی در سیاتل؛ همکلاسی شما (جردن) شما را برای شام شنبه شب به خانه‌اش دعوت می‌کند.",
      relationshipFa:
        "دوست جدید یا همکلاسی؛ رابطهٔ صمیمی ولی هنوز در حال شکل‌گیری.",
      goalFa:
        "پاسخ شفاف دادن به دعوت (RSVP)، پرسیدن دربارهٔ آوردن خوراکی یا هدیه برای میزبان، و درک آداب زمان رسیدن و کفش درآوردن در خانهٔ آمریکایی.",
      summaryFa:
        "در فرهنگ آمریکا وقتی کسی واقعاً دعوت مشخصی مطرح می‌کند (با روز و ساعت)، پاسخ روشن و به موقع (RSVP) اهمیت زیادی دارد. پرسیدن Can I bring anything? بخشی از ادب مهمانی است و آوردن یک هدیهٔ کوچک برای میزبان (مثل نوشیدنی یا دسر) بسیار خوشایند است.",
      dialogue: [
        {
          speaker: "Jordan",
          roleFa: "میزبان / دوست",
          textEn:
            "Hey, a few of us are getting together for dinner at my place this Saturday around 6:30. Would you like to come over?",
          translationFa:
            "هی، چند نفر از ما این شنبه حدود ۶:۳۰ برای شام خانهٔ من جمع می‌شویم. دوست داری بیایی؟",
          toneNoteFa:
            "چون روز و ساعت مشخص گفته شده، این یک دعوت واقعی است نه یک تعارف کلی.",
        },
        {
          speaker: "Ali",
          roleFa: "مهمان",
          textEn:
            "Oh, that sounds great! Thanks for inviting me. Let me double-check my schedule, and I'll text you tonight to RSVP.",
          translationFa:
            "اوه، عالی به نظر می‌رسد! ممنون که دعوتم کردی. بگذار برنامه‌ام را دوباره چک کنم و امشب پیام می‌دهم تا قطعی خبر بدهم.",
          toneNoteFa:
            "قول دادن برای خبر قطعی در همان شب، حرفه‌ای و قابل اعتماد به نظر می‌رسد.",
        },
        {
          speaker: "Jordan",
          roleFa: "میزبان / دوست",
          textEn:
            "Awesome, just let me know by Thursday so I know how much food to make.",
          translationFa:
            "عالیه، فقط تا پنج‌شنبه خبرم کن که بدانم چقدر غذا درست کنم.",
          toneNoteFa:
            "دلیل عملی RSVP در آمریکا برنامه‌ریزی دقیق غذا و فضاست.",
        },
        {
          speaker: "Ali",
          roleFa: "مهمان",
          textEn:
            "Will do! Also, can I bring anything—maybe a dessert or some drinks?",
          translationFa:
            "حتماً! راستی، می‌توانم چیزی بیاورم—شاید یک دسر یا نوشیدنی؟",
          toneNoteFa:
            "پیشنهاد مشخص (دسر یا نوشیدنی) به میزبان کمک می‌کند راحت‌تر تصمیم بگیرد.",
        },
        {
          speaker: "Jordan",
          roleFa: "میزبان / دوست",
          textEn:
            "You really don't have to, just bring yourself! Well, if you want, a sparkling water or something light is always nice.",
          translationFa:
            "واقعاً لازم نیست، فقط خودت بیا! البته اگر دوست داشتی، آب گازدار یا یک چیز سبک همیشه خوب است.",
          toneNoteFa:
            "حتی وقتی میزبان می‌گوید You don't have to، آوردن یک چیز کوچک مثل نوشیدنی یا شکلات حرکت محترمانه‌ای است.",
        },
      ],
      observationQuestionFa:
        "از کجا متوجه می‌شویم دعوت جردن یک دعوت جدی است و نه جملهٔ تعارفی مثل We should hang out sometime؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Would you like to come over on Saturday?",
        meaningFa: "دوست داری شنبه بیایی خانهٔ ما؟",
        toneFa: "گرم، دوستانه و دعوت‌کننده",
        impliedMeaningFa:
          "فعل come over برای دعوت غیررسمی به خانه بسیار رایج‌تر از visit my house است.",
        exampleEn:
          "Would you like to come over for coffee on Sunday afternoon?",
      },
      {
        phraseEn: "Thanks for inviting me! I'd love to come.",
        meaningFa: "ممنون که دعوتم کردی! خیلی دوست دارم بیایم.",
        toneFa: "صمیمی و مشتاق",
        impliedMeaningFa:
          "هم قدردانی می‌کند و هم پاسخ مثبت قطعی می‌دهد؛ اگر نمی‌توانید بروید، شفاف بگویید: I wish I could, but I already have plans.",
        exampleEn:
          "Thanks so much for inviting me! I'd love to come—what time should I get there?",
      },
      {
        phraseEn: "Can I bring anything?",
        meaningFa: "می‌توانم چیزی بیاورم؟",
        toneFa: "مؤدبانه و مشارکتی",
        impliedMeaningFa:
          "در آمریکا بسیاری از دورهمی‌ها حالت مشارکتی (potluck یا BYOB) دارند؛ پرسیدن این جمله نشان می‌دهد فرهنگ میزبانی را می‌شناسید.",
        exampleEn:
          "I'm looking forward to Saturday! Can I bring anything—a salad or dessert?",
      },
      {
        phraseEn: "Should I take my shoes off?",
        meaningFa: "کفش‌هایم را در بیاورم؟",
        toneFa: "محترمانه و دقیق نسبت به حریم خانه",
        impliedMeaningFa:
          "در آمریکا قانونی یکسان دربارهٔ کفش داخل خانه وجود ندارد؛ پرسیدن این سؤال هنگام ورود همیشه بهترین کار است.",
        exampleEn:
          "Hi! Nice place—should I take my shoes off here?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در آمریکا میان «علاقهٔ اجتماعی کلی» (مثل Let's hang out sometime!) و «دعوت واقعی» (با روز و ساعت مشخص) تفاوت مهمی وجود دارد. وقتی دعوت واقعی می‌گیرید، پاسخ به موقع (RSVP) و اعلام شفافِ آمدن یا نیامدن بسیار مهم است—حتی اگر جواب شما «نه» باشد.",
      expectationsFa:
        "برای مهمانی شام، معمولاً رسیدن سر وقت یا حداکثر ۵ تا ۱۰ دقیقه بعد مناسب است (زیاد زود رسیدن، مثلاً ۱۵ دقیقه قبل، ممکن است میزبان را در حال آماده‌سازی غافلگیر کند). اگر دعوت به یک مهمانی بزرگ‌تر (party) باشد، ۱۰ تا ۱۵ دقیقه تأخیر عادی است. اگر گفته شد BYOB یعنی Bring Your Own Beverage/Beer و اگر Potluck بود یعنی هر مهمان یک ظرف غذا یا پیش‌غذا می‌آورد.",
      nonverbalFa:
        "در ورود به خانه، دست دادن یا بغل کوتاه (بین دوستان نزدیک‌تر) رایج است. همچنین از در زدن و منتظر ماندن، یا پرسیدن قبل از رفتن به اتاق‌های دیگر خانه، احترام به حریم شخصی میزبان نشان داده می‌شود.",
      persianContrastFa:
        "در فرهنگ ایرانی، گفتن «نه» به دعوت ممکن است سخت باشد یا مهمان چند بار تعارف کند قبل از پذیرش غذا. در آمریکا، اگر دعوتی را رد کنید با جملهٔ محترمانه و صادقانه (I'd love to, but I can't make it this weekend) ناراحتی ایجاد نمی‌شود؛ اما گفتن «شاید بیایم» و بعد بدون خبر نیامدن، بی‌احترامی جدی است. همچنین هنگام پذیرایی، اگر یک بار بگویید No thanks, I'm full، میزبان آمریکایی معمولاً اصرار مجدد نمی‌کند!",
      exceptionsFa:
        "در برخی خانواده‌های آمریکایی (به‌ویژه در جنوب یا خانواده‌های مهاجر) اصرار بیشتر برای غذا و پذیرایی دیده می‌شود و در بعضی خانه‌ها (مثل مناطق برفی یا خانواده‌های آسیایی/اروپایی) درآوردن کفش کاملاً الزامی است؛ بنابراین نگاه به کفش‌های کنار در و پرسیدن بهترین راهنماست.",
      quiz: [
        {
          id: "a2-02-q1",
          promptEn:
            "Your American coworker texts: 'We're having a small dinner at 7 PM Friday. Let me know if you can make it!' You already have a family plan. What is the best reply?",
          promptFa:
            "همکار آمریکایی‌تان پیام می‌دهد: «جمعه ساعت ۷ یک شام کوچک داریم. خبر بده اگر می‌توانی بیایی!» شما از قبل برنامهٔ خانوادگی دارید. بهترین پاسخ چیست؟",
          options: [
            {
              textEn:
                "Don't reply so you don't have to say no directly.",
              isBest: false,
              feedbackFa:
                "بی‌پاسخ گذاشتن دعوت در آمریکا بی‌ادبی و بی‌نظمی تلقی می‌شود چون میزبان برای تعداد نفرات برنامه‌ریزی می‌کند.",
            },
            {
              textEn:
                "Reply promptly: 'Thanks so much for inviting me! I already have plans this Friday, so I can't make it, but I'd love to next time.'",
              isBest: true,
              feedbackFa:
                "عالی! تشکر گرم، رد کردن شفاف و محترمانه، و نشان دادن علاقه برای دفعهٔ بعد دقیقاً استاندارد فرهنگی آمریکاست.",
            },
            {
              textEn:
                "Say 'Maybe I'll come!' and just not show up on Friday.",
              isBest: false,
              feedbackFa:
                "پاسخ مبهم دادن و نیامدن بدون اطلاع (flaking) اعتماد اجتماعی را به‌شدت کم می‌کند.",
            },
          ],
        },
        {
          id: "a2-02-q2",
          promptEn:
            "At your friend's house, they ask if you want a second helping of pasta. You actually want more, so what should you say?",
          promptFa:
            "در خانهٔ دوست آمریکایی‌تان می‌پرسد آیا دوباره پاستا می‌خواهید. واقعاً دوست دارید بیشتر بخورید؛ چه بگویید؟",
          options: [
            {
              textEn:
                "Say 'No, thank you, I'm totally fine' and wait for them to insist three times.",
              isBest: false,
              feedbackFa:
                "در آمریکا معمولاً اصرار مجدد (تعارف) وجود ندارد؛ اگر بگویید نه، میزبان حرفتان را جدی می‌گیرد و دیگر تعارف نمی‌کند!",
            },
            {
              textEn:
                "Say warmly: 'Yes, please! It's delicious.'",
              isBest: true,
              feedbackFa:
                "آفرین! پاسخ مستقیم همراه با تعریف از غذا هم مؤدبانه است و هم میزبان را خوشحال می‌کند.",
            },
            {
              textEn:
                "Say nothing and wait for them to put food on your plate.",
              isBest: false,
              feedbackFa:
                "سکوت در پاسخ به سؤال مستقیم می‌تواند باعث سوءتفاهم شود؛ پاسخ روشن و محترمانه بسیار بهتر است.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "ادغام Would you به /wʊdʒə/ و ریتم طبیعی در عبارات دعوت و قدردانی.",
      reductions: [
        {
          writtenEn: "Would you like to...",
          spokenLikeEn: "wuh-juh like-tuh / ˈwʊdʒə laɪk tə",
          tipFa:
            "صدای d در Would و y در you به هم می‌چسبند و شبیه «ووجا» تلفظ می‌شوند.",
        },
        {
          writtenEn: "Thanks for inviting me",
          spokenLikeEn: "thanks fer in-vye-ding me",
          tipFa:
            "در گفتار سریع، for به fer کوتاه می‌شود و t در inviting اغلب نرم (flap t) تلفظ می‌شود.",
        },
        {
          writtenEn: "Let me know",
          spokenLikeEn: "lem-me know / ˈlɛmi noʊ",
          tipFa:
            "در گفتار روزمره Let me تقریباً همیشه به «لِمی» تبدیل می‌شود.",
        },
      ],
      drillSentences: [
        "Would you like to come over for dinner on Saturday?",
        "Thanks for inviting me! Can I bring anything?",
        "Let me double-check my schedule and text you tonight.",
      ],
    },
    roleplay: {
      instructionFa:
        "دعوت به خانه را در دو موقعیت (پذیرفتن دعوت و ورود به خانه، و رد محترمانهٔ دعوت) تمرین کنید.",
      roles: [
        {
          id: "a2-02-r1",
          labelFa: "پذیرش دعوت و هماهنگی خوراکی",
          toneFa: "صمیمی و مشتاق",
          scenarioPromptFa:
            "همسایه‌تان شما را برای عصرانهٔ یکشنبه دعوت می‌کند. می‌خواهید قبول کنید و بپرسید چه چیزی بیاورید.",
          turns: [
            {
              partnerEn:
                "Hey! We're having a small cookout in the backyard this Sunday at 4. Would you like to come over?",
              hintFa: "تشکر کنید و با اشتیاق قبول کنید.",
              sampleReplyEn:
                "Oh, thanks for inviting me! I'd love to come.",
            },
            {
              partnerEn:
                "Great! It's pretty casual, just burgers and some sides.",
              hintFa: "بپرسید چه چیزی می‌توانید بیاورید و یک پیشنهاد بدهید.",
              sampleReplyEn:
                "Sounds awesome! Can I bring anything—maybe a salad or some drinks?",
            },
            {
              partnerEn:
                "Some iced tea or soda would be awesome. See you Sunday around 4!",
              hintFa: "تأیید کنید و خداحافظی گرم داشته باشید.",
              sampleReplyEn:
                "Will do! I'll bring some iced tea. See you Sunday!",
            },
          ],
        },
        {
          id: "a2-02-r2",
          labelFa: "ورود به خانهٔ میزبان",
          toneFa: "مؤدب و گرم",
          scenarioPromptFa:
            "ساعت ۶:۳۵ با یک جعبه شیرینی به خانهٔ دوستتان رسیده‌اید و دم در هستید.",
          turns: [
            {
              partnerEn: "Hey, come on in! So glad you could make it!",
              hintFa: "سلام کنید، هدیهٔ کوچک را تقدیم کنید و دربارهٔ کفش بپرسید.",
              sampleReplyEn:
                "Hi! Thanks again for having me—I brought a little dessert for later. Should I take my shoes off?",
            },
            {
              partnerEn:
                "Aww, you didn't have to! Yes, right by the door is great. Can I get you something to drink?",
              hintFa: "درخواست نوشیدنی را مستقیم و مؤدبانه بپذیرید.",
              sampleReplyEn:
                "Water or iced tea would be great, thank you! Your place is really cozy.",
            },
            {
              partnerEn:
                "Thanks! Make yourself at home, dinner will be ready in about twenty minutes.",
              hintFa: "تشکر کنید و یک کمک کوتاه پیشنهاد دهید.",
              sampleReplyEn:
                "Thank you! Let me know if I can help set the table or anything.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "دو پیام صوتی کوتاه ضبط کنید: در پیام اول یک دوست را برای شام جمعه شب به خانه‌تان دعوت کنید (با زمان و جزئیات مشخص)؛ در پیام دوم به دعوت یک همکار که زمانش با برنامهٔ شما تداخل دارد، محترمانه و روشن پاسخ منفی بدهید.",
      targetMinutes: 10,
      checklistFa: [
        "در دعوت، روز و ساعت مشخص اعلام کردم تا واقعی و جدی باشد.",
        "در پاسخ منفی، اول تشکر کردم، شفاف رد کردم و در را برای دفعهٔ بعد باز گذاشتم.",
        "از عبارات come over و Can I bring anything استفاده کردم.",
        "بدون تعارف اضافه و مبهم صحبت کردم.",
      ],
    },
    notebookTemplate: {
      situation: "دعوت شدن به خانهٔ یک دوست یا همکار در آمریکا و آداب مهمانی",
      relationship: "دوست، همکلاسی یا همسایه (صمیمی و محترمانه)",
      goal: "RSVP شفاف، هماهنگی هدیهٔ میزبان، رسیدن به موقع و رعایت آداب خانه",
      naturalPhrase:
        "Would you like to come over? / Thanks for inviting me! / Can I bring anything? / Should I take my shoes off?",
      tone: "گرم، شفاف و بی‌تعارف",
      nonverbal:
        "رسیدن سر وقت (یا ۵–۱۰ دقیقه بعد)، نگاه کردن به کفش‌های دم در، احترام به فضای خصوصی اتاق‌ها",
      impliedMeaning:
        "وقتی میزبان می‌گوید You don't have to bring anything، آوردن یک چیز سبک مثل نوشیدنی همچنان حرکت خوبی است؛ و اگر یک‌بار غذا را رد کنید معمولاً دیگر اصرار نمی‌کنند.",
      culturalDifference:
        "در ایران تعارف در رد کردن غذا و اصرار میزبان بخشی از احترام است؛ در آمریکا پاسخ «بله» یا «نه» به معنای واقعی گرفته می‌شود و RSVP کردن حتی برای پاسخ منفی ضروری است.",
      exceptionsAndDiversity:
        "خانواده‌های مختلف در آمریکا قوانین متفاوتی برای کفش، رسمی بودن شام و اصرار در پذیرایی دارند (مثلاً در فرهنگ‌های جنوبی یا خانواده‌های مهاجر ممکن است پذیرایی پرحرارت‌تر باشد).",
    },
  },

  // =========================================================================
  // Lesson 3 (Global 15): Phone Calls & Voicemail
  // =========================================================================
  {
    id: "a2-03",
    level: "A2",
    lessonNumber: 3,
    globalNumber: 15,
    subGroupFa: "تعاملات روزمره و خدمات اجتماعی",
    titleFa: "تماس تلفنی و پیامگیر صوتی",
    titleEn: "Phone Calls & Voicemail",
    culturalThemes: ["politeness", "etiquette", "time-planning"],
    situation: {
      settingFa:
        "تماس تلفنی با دفتر یک کلینیک دندان‌پزشکی یا شرکت خدماتی در دنور برای صحبت با فرد مسئول، و یک‌بار هم برخورد با پیامگیر صوتی (voicemail).",
      relationshipFa:
        "تماس‌گیرنده و مسئول پذیرش (receptionist)؛ رابطهٔ کاری-خدماتی کوتاه و هدفمند.",
      goalFa:
        "معرفی خود پشت تلفن، درخواست فرد موردنظر، تحمل انتقال تماس (transfer / hold)، گذاشتن پیام کوتاه و مؤدبانه و پایان درست مکالمه.",
      summaryFa:
        "پشت تلفن زبان بدن و چهره دیده نمی‌شود، بنابراین ساختار روشن و لحن آرام اهمیت دوچندان دارد. در انگلیسی آمریکایی برای معرفی خود پشت تلفن به جای I am Ali می‌گویند This is Ali calling، و در پیامگیر صوتی باید نام، شماره تلفن و دلیل تماس را شمرده و کوتاه گفت.",
      dialogue: [
        {
          speaker: "Receptionist",
          roleFa: "مسئول پذیرش",
          textEn:
            "Good morning, Pine Street Dental, this is Kelly speaking. How may I help you?",
          translationFa:
            "صبح بخیر، دندان‌پزشکی پاین استریت، کلی صحبت می‌کند. چطور می‌توانم کمکتان کنم؟",
          toneNoteFa:
            "شروع استاندارد تلفنی ادارات و کسب‌وکارهای آمریکا: سلام + نام مکان + نام کارمند + پیشنهاد کمک.",
        },
        {
          speaker: "Nima",
          roleFa: "تماس‌گیرنده",
          textEn:
            "Hi Kelly, this is Nima calling. May I speak with Dr. Patel's assistant, Hannah, please?",
          translationFa:
            "سلام کلی، نیما هستم تماس می‌گیرم. می‌توانم با هانا، دستیار دکتر پتل، صحبت کنم لطفاً؟",
          toneNoteFa:
            "استفاده از This is Nima calling به جای I am Nima کاملاً طبیعی و بومی است.",
        },
        {
          speaker: "Receptionist",
          roleFa: "مسئول پذیرش",
          textEn:
            "Sure, let me put you on a brief hold and see if she's available... Oh, it looks like she stepped away from her desk. Would you like to leave a message or be transferred to her voicemail?",
          translationFa:
            "حتماً، اجازه بدهید لحظه‌ای پشت خط بمانید ببینم در دسترس هست یا نه... اوه، به نظر می‌رسد پای میزش نیست. می‌خواهید پیام بگذارید یا به پیامگیر صوتی‌اش وصل شوید؟",
          toneNoteFa:
            "عبارت‌های put you on hold (نگه داشتن پشت خط) و transfer (انتقال تماس) بسیار پرکاربردند.",
        },
        {
          speaker: "Nima",
          roleFa: "تماس‌گیرنده",
          textEn:
            "Could I leave a quick message with you? Please let her know I'm calling about my Thursday appointment, and she can reach me at 303-555-0194.",
          translationFa:
            "می‌شود یک پیام کوتاه پیش شما بگذارم؟ لطفاً به ایشان بگویید دربارهٔ نوبت پنج‌شنبه‌ام تماس گرفتم و می‌توانند با شمارهٔ ۳-۰-۳ ۵-۵-۵ ۰-۱-۹-۴ با من تماس بگیرند.",
          toneNoteFa:
            "ارائهٔ دقیق موضوع و شماره تماس (reach me at...) کار طرف مقابل را سریع و بی‌اشتباه می‌کند.",
        },
        {
          speaker: "Receptionist",
          roleFa: "مسئول پذیرش",
          textEn:
            "Got it, Nima. I'll pass that along as soon as she's back. Have a great day!",
          translationFa:
            "یادداشت کردم نیما. همین که برگشت بهش می‌رسانم. روز خوبی داشته باشید!",
          toneNoteFa:
            "پایان‌بندی گرم و کوتاه؛ در تلفن آمریکایی معمولاً مکالمه با یک جملهٔ مثبت مثل Have a great day تمام می‌شود.",
        },
      ],
      observationQuestionFa:
        "چرا نیما به جای I am Nima گفت This is Nima calling و هنگام گذاشتن پیام دقیقاً چه سه اطلاعاتی را داد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Hi, this is [Name] calling about...",
        meaningFa: "سلام، [نام] هستم، در مورد ... تماس می‌گیرم.",
        toneFa: "حرفه‌ای، شفاف و استاندارد تلفنی",
        impliedMeaningFa:
          "فوری به طرف مقابل می‌گوید چه کسی هستید و چرا زنگ زده‌اید تا وقت هر دو طرف حفظ شود.",
        exampleEn:
          "Hi, this is Mona calling about my internet bill.",
      },
      {
        phraseEn: "May I speak with... / Is [Name] available?",
        meaningFa: "می‌توانم با ... صحبت کنم؟ / آیا [نام] در دسترس هستند؟",
        toneFa: "مؤدبانه و مناسب تماس‌های کاری و خدماتی",
        impliedMeaningFa:
          "بسیار نرم‌تر و محترمانه‌تر از Give me Hannah یا I want to talk to Hannah است.",
        exampleEn:
          "Good afternoon, is Sarah Miller available?",
      },
      {
        phraseEn: "Can I leave a message? / Could you have them call me back?",
        meaningFa: "می‌توانم پیام بگذارم؟ / می‌شود بگویید با من تماس بگیرند؟",
        toneFa: "مؤدب و کارآمد",
        impliedMeaningFa:
          "وقتی فرد در دسترس نیست، به جای قطع کردن ناگهانی، مسیر پیگیری را روشن نگه می‌دارد.",
        exampleEn:
          "No problem—could you have her call me back at 555-0148?",
      },
      {
        phraseEn: "Hi, this is [Name]. Please call me back at [number]. Thanks!",
        meaningFa: "سلام، [نام] هستم. لطفاً با شمارهٔ [شماره] با من تماس بگیرید. ممنون!",
        toneFa: "ساختار استاندارد پیامگیر صوتی (voicemail)",
        impliedMeaningFa:
          "در voicemail باید شماره تلفن را آهسته (و ترجیحاً در پایان یک بار دیگر) گفت تا شنونده بتواند یادداشت کند.",
        exampleEn:
          "Hi Hannah, this is Nima calling about my Thursday appointment. Please call me back at 303-555-0194. Again, that's 303-555-0194. Thanks!",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در آمریکا تماس تلفنی با ادارات، پزشکان و کسب‌وکارها بر پایهٔ «شفافیت و سرعت محترمانه» است. تماس‌گیرنده معمولاً بلافاصله بعد از سلام خودش را معرفی می‌کند و موضوع تماس را می‌گوید. همچنین پیامگیر صوتی (voicemail) بسیار جدی گرفته می‌شود؛ بسیاری از افراد شماره‌های ناشناس را جواب نمی‌دهند و منتظر می‌مانند اگر کار مهمی دارید voicemail بگذارید.",
      expectationsFa:
        "اگر هنگام تماس صدا واضح نیست یا تند صحبت می‌شود، گفتن Sorry, I didn't catch that یا Could you speak a little slower? کاملاً طبیعی و پذیرفته است. در آمریکا شماره تلفن‌ها را به‌صورت گروهی (سه رقم، سه رقم، چهار رقم: ۳-۰-۳ / ۵-۵-۵ / ۰-۱-۹-۴) می‌خوانند نه دوتایی.",
      nonverbalFa:
        "حتی در تماس تلفنی، لبخند زدن هنگام صحبت روی لحن صدا اثر می‌گذارد و آن را دوستانه‌تر می‌کند. قطع نکردن ناگهانی و صبر کردن تا پایان جملهٔ خداحافظی (Thanks, bye!) نشانهٔ احترام است.",
      persianContrastFa:
        "در فارسی شروع تماس گاهی با احوال‌پرسی طولانی («سلام خسته نباشید، ببخشید مزاحم شدم...») همراه است. در تماس‌های خدماتی آمریکا، یک Hi, how are you? کوتاه یا مستقیم رفتن سراغ معرفی و هدف تماس، بسیار طبیعی‌تر است و اصلاً سرد یا بی‌ادبانه به حساب نمی‌آید.",
      exceptionsFa:
        "در میان نسل جوان آمریکا، بسیاری ترجیح می‌دهند به جای تماس تلفنی یا voicemail پیامک (text) بدهند؛ اما در امور رسمی، پزشکی، بانکی و شغلی، تماس تلفنی و voicemail هنوز ابزار اصلی است.",
      quiz: [
        {
          id: "a2-03-q1",
          promptEn:
            "You call a clinic and it goes straight to voicemail. What is the best thing to do?",
          promptFa:
            "به یک کلینیک زنگ می‌زنید و تماس مستقیم به پیامگیر صوتی (voicemail) می‌رود. بهترین کار چیست؟",
          options: [
            {
              textEn:
                "Hang up immediately and call five more times in a row.",
              isBest: false,
              feedbackFa:
                "زنگ زدن پیاپی بدون گذاشتن پیام معمولاً باعث نمی‌شود سریع‌تر جواب بدهند و حتی ممکن است آزاردهنده باشد.",
            },
            {
              textEn:
                "Leave a short, clear message with your name, reason for calling, and phone number spoken slowly.",
              isBest: true,
              feedbackFa:
                "دقیقاً! بسیاری از کلینیک‌ها و دفاتر در آمریکا از روی voicemail با مراجعین تماس می‌گیرند. گفتن آرام و واضح شماره تلفن بسیار مهم است.",
            },
            {
              textEn:
                "Say only 'Please call me back' without your name or number because they have caller ID.",
              isBest: false,
              feedbackFa:
                "همیشه نباید به Caller ID تکیه کرد؛ بسیاری از سیستم‌های تلفنی فقط فایل صوتی پیام را برای منشی ارسال می‌کنند.",
            },
          ],
        },
        {
          id: "a2-03-q2",
          promptEn:
            "The receptionist speaks too fast and you miss the time she mentioned. What should you say?",
          promptFa:
            "مسئول پذیرش خیلی سریع صحبت می‌کند و ساعتی که گفته را متوجه نمی‌شوید. چه بگویید؟",
          options: [
            {
              textEn: "What? Repeat that.",
              isBest: false,
              feedbackFa:
                "این لحن پشت تلفن خشک و دستوری به نظر می‌رسد.",
            },
            {
              textEn:
                "Sorry, I didn't quite catch that. Could you repeat the time a little more slowly?",
              isBest: true,
              feedbackFa:
                "عالی! مؤدبانه، واضح و کاملاً طبیعی در انگلیسی آمریکایی.",
            },
            {
              textEn:
                "Pretend you understood and hang up quickly.",
              isBest: false,
              feedbackFa:
                "تظاهر به فهمیدن باعث اشتباه در نوبت یا از دست دادن زمان مهم می‌شود.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "آهنگ پرسشی ملایم در تماس تلفنی و خواندن شمردهٔ ارقام شماره تلفن به سبک آمریکایی (۳-۳-۴ رقم).",
      reductions: [
        {
          writtenEn: "Can I speak with...",
          spokenLikeEn: "kə-nai speak with",
          tipFa:
            "کلمهٔ Can در حالت بی‌تکیه کوتاه می‌شود و به I می‌چسبد: «کِنای».",
        },
        {
          writtenEn: "put you on hold",
          spokenLikeEn: "puh-chuh on hold / ˈpʊtʃə ɑn hoʊld",
          tipFa:
            "صدای t در put با y در you ادغام شده و شبیه «چ» (puh-chuh) شنیده می‌شود.",
        },
        {
          writtenEn: "call me back",
          spokenLikeEn: "call-me back (با تکیه روی back)",
          tipFa:
            "در فعل‌های دوقسمتی مثل call back، تکیهٔ صوتی روی بخش دوم (back) قرار می‌گیرد.",
        },
      ],
      drillSentences: [
        "Hi, this is Nima calling about my Thursday appointment.",
        "May I speak with Hannah, or could I leave a message?",
        "You can reach me at 303-555-0194. Thanks, have a great day!",
      ],
    },
    roleplay: {
      instructionFa:
        "تماس تلفنی را هم با اپراتور انسانی (همراه با انتقال تماس) و هم در حالت پیامگیر صوتی تمرین کنید.",
      roles: [
        {
          id: "a2-03-r1",
          labelFa: "تماس با پذیرش و انتقال تماس",
          toneFa: "حرفه‌ای و مؤدب",
          scenarioPromptFa:
            "با دفتر اجارهٔ آپارتمان تماس می‌گیرید تا با مدیر ساختمان (Mr. Ortiz) دربارهٔ تعمیر گرمایش صحبت کنید.",
          turns: [
            {
              partnerEn: "Oakview Apartments, this is Ben. How can I help you?",
              hintFa: "سلام کنید، خودتان را معرفی کنید و بخواهید با Mr. Ortiz صحبت کنید.",
              sampleReplyEn:
                "Hi Ben, this is Sara calling from apartment 204. May I speak with Mr. Ortiz, please?",
            },
            {
              partnerEn:
                "Sure, let me transfer you to his office. Can I put you on hold for a second?",
              hintFa: "با روی خوش موافقت کنید.",
              sampleReplyEn: "Of course, take your time. Thank you!",
            },
            {
              partnerEn:
                "Sorry about the wait—he's on another line. Would you like to leave a message?",
              hintFa: "پیام کوتاه با موضوع و شماره تماس بگذارید.",
              sampleReplyEn:
                "Yes, please! Could you let him know the heater in 204 isn't working? He can reach me at 555-0122. Thanks so much!",
            },
          ],
        },
        {
          id: "a2-03-r2",
          labelFa: "گذاشتن پیام روی پیامگیر صوتی (Voicemail)",
          toneFa: "آرام، شمرده و ساختاریافته",
          scenarioPromptFa:
            "به مربی کلاس زبان زنگ زده‌اید که بگویید امروز کمی دیر می‌رسید، اما پیامگیر صوتی جواب می‌دهد.",
          turns: [
            {
              partnerEn:
                "Hi, you've reached Lisa's voicemail. I can't come to the phone right now. Please leave your name, number, and a brief message after the beep. *BEEP*",
              hintFa: "نام، دلیل تماس و زمان رسیدن خود را کوتاه بگویید.",
              sampleReplyEn:
                "Hi Lisa, this is Amir calling from your Tuesday evening class. I'm stuck in traffic, so I'll be about ten minutes late today.",
            },
            {
              partnerEn: "(Voicemail continues recording—give your callback number clearly.)",
              hintFa: "شماره تماس خود را آرام و در قالب ۳-۳-۴ رقم بگویید و یک بار تکرار کنید.",
              sampleReplyEn:
                "If you need to reach me, my number is 415-555-0183. Again, that's 415-555-0183.",
            },
            {
              partnerEn: "(Wrap up the voicemail politely.)",
              hintFa: "عذرخواهی کوتاه، تشکر و خداحافظی کنید.",
              sampleReplyEn:
                "Sorry about that, and I'll see you very soon. Thanks, bye!",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک پیامگیر صوتی ۳۰ تا ۴۵ ثانیه‌ای برای یک مطب پزشک یا شرکت خدماتی ضبط کنید: نام خودتان، موضوع تماس، شماره تلفنتان (شمرده با تکرار) و پایان‌بندی مؤدبانه را بدون نگاه به متن بگویید.",
      targetMinutes: 10,
      checklistFa: [
        "با This is [Name] calling شروع کردم نه I am [Name].",
        "هدف تماس را در یک جملهٔ کوتاه و روشن گفتم.",
        "شماره تلفن را در گروه‌های ۳-۳-۴ رقم، شمرده و قابل یادداشت خواندم.",
        "با لحن آرام و عبارت خداحافظی مناسب (Thanks, have a great day) پایان دادم.",
      ],
    },
    notebookTemplate: {
      situation: "تماس تلفنی با دفتر خدماتی یا گذاشتن پیام روی پیامگیر صوتی در آمریکا",
      relationship: "تماس‌گیرنده و مسئول پذیرش (کاری-خدماتی)",
      goal: "معرفی خود، درخواست فرد موردنظر، پاسخ به hold/transfer و گذاشتن پیام کامل",
      naturalPhrase:
        "Hi, this is [Name] calling about... / May I speak with...? / You can reach me at...",
      tone: "آرام، شمرده، مؤدب و هدفمند",
      nonverbal:
        "لبخند هنگام صحبت (تأثیر بر گرمای صدا)، مکث کوتاه بین بخش‌های شماره تلفن، قطع نکردن ناگهانی",
      impliedMeaning:
        "جواب ندادن به تلفن در آمریکا به معنی بی‌احترامی نیست؛ بسیاری از دفاتر و افراد روی voicemail تکیه می‌کنند و بعداً تماس می‌گیرند.",
      culturalDifference:
        "در فارسی احوال‌پرسی ابتدای تلفن اغلب طولانی‌تر است؛ در تماس خدماتی آمریکایی، ورود سریع و مؤدبانه به موضوع و ارائهٔ شمارهٔ تماس، نشان‌دهندهٔ احترام به وقت طرف مقابل است.",
      exceptionsAndDiversity:
        "در ارتباطات دوستانه و بین نسل جوان، پیامک (texting) بسیار رایج‌تر از تماس تلفنی یا voicemail است، اما در کلینیک‌ها، بانک‌ها و امور کاری هنوز voicemail اصلی است.",
    },
  },

  // =========================================================================
  // Lesson 4 (Global 16): Doctor's Office & Pharmacy
  // =========================================================================
  {
    id: "a2-04",
    level: "A2",
    lessonNumber: 4,
    globalNumber: 16,
    subGroupFa: "اسکان، سلامت و امور مالی",
    titleFa: "مطب پزشک و داروخانه",
    titleEn: "Doctor's Office & Pharmacy",
    culturalThemes: ["civic-institutions", "privacy", "time-planning"],
    situation: {
      settingFa:
        "یک کلینیک مراقبت فوری (urgent care) یا مطب پزشک عمومی در آستین، و سپس تحویل دارو در داروخانه (pharmacy).",
      relationshipFa:
        "بیمار، پرستار/پزشک و داروساز (pharmacist)؛ رابطهٔ تخصصی، محرمانه و دقیق.",
      goalFa:
        "توضیح دقیق علائم و زمان شروع درد، پاسخ به پرسش‌های پرونده و بیمه، و پرسیدن نحوهٔ مصرف دارو در داروخانه.",
      summaryFa:
        "نظام درمانی آمریکا بسیار وابسته به وقت قبلی (appointment)، فرم‌های پروندهٔ پزشکی (intake forms) و کارت بیمه (insurance card) است. نسخه معمولاً به صورت الکترونیکی مستقیم به داروخانهٔ انتخابی شما فرستاده می‌شود و داروساز دربارهٔ مصرف و عوارض راهنمایی می‌کند.",
      dialogue: [
        {
          speaker: "Doctor",
          roleFa: "پزشک",
          textEn:
            "Hi Amir, I'm Dr. Brooks. What brings you in today?",
          translationFa:
            "سلام امیر، من دکتر بروکس هستم. امروز چه مشکلی شما را اینجا آورده؟",
          toneNoteFa:
            "What brings you in today? رایج‌ترین جملهٔ شروع پزشکان آمریکایی است.",
        },
        {
          speaker: "Amir",
          roleFa: "بیمار",
          textEn:
            "Hi Dr. Brooks. I've had a really bad sore throat and a mild fever since Tuesday night.",
          translationFa:
            "سلام دکتر بروکس. از سه‌شنبه شب گلودرد خیلی بدی و یک تب خفیف داشته‌ام.",
          toneNoteFa:
            "استفاده از I've had ... since ... زمان شروع و تداوم علامت را خیلی دقیق نشان می‌دهد.",
        },
        {
          speaker: "Doctor",
          roleFa: "پزشک",
          textEn:
            "I'm sorry you're feeling rough. Are you taking any medications right now, or do you have any drug allergies?",
          translationFa:
            "متأسفم که حالتان خوب نیست. الان دارویی مصرف می‌کنید یا حساسیت دارویی دارید؟",
          toneNoteFa:
            "پزشک‌های آمریکایی معمولاً همدلی کوتاه نشان می‌دهند و بعد سؤالات ایمنی دارویی را دقیق می‌پرسند.",
        },
        {
          speaker: "Amir",
          roleFa: "بیمار",
          textEn:
            "Just some ibuprofen yesterday, and no allergies. Do I need a prescription?",
          translationFa:
            "فقط دیروز کمی ایبوپروفن خوردم، و حساسیتی ندارم. آیا به نسخه نیاز دارم؟",
          toneNoteFa:
            "تفاوت داروی بدون نسخه (over-the-counter / OTC) و داروی نسخه‌ای (prescription) در آمریکا بسیار مهم است.",
        },
        {
          speaker: "Doctor",
          roleFa: "پزشک",
          textEn:
            "Let's do a quick swab test first. If it's bacterial, I'll send a prescription straight to your pharmacy.",
          translationFa:
            "بیایید اول یک تست سریع گلو بگیریم. اگر باکتریایی باشد، نسخه را مستقیم برای داروخانه‌تان می‌فرستم.",
          toneNoteFa:
            "نسخه‌ها در آمریکا معمولاً الکترونیکی (e-prescription) به داروخانهٔ دلخواه بیمار ارسال می‌شوند.",
        },
      ],
      observationQuestionFa:
        "امیر چطور زمان شروع علائمش را بیان کرد و چرا پزشک دربارهٔ داروخانهٔ انتخابی او صحبت کرد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "I'd like to schedule an appointment with Dr. ...",
        meaningFa: "می‌خواهم با دکتر ... وقت ملاقات بگیرم.",
        toneFa: "رسمی-خدماتی و شفاف",
        impliedMeaningFa:
          "در آمریکا بدون وقت قبلی معمولاً فقط به Urgent Care (مراقبت فوری) یا ER (اورژانس بیمارستان) می‌روند، نه مطب پزشک عادی.",
        exampleEn:
          "Hi, I'm a new patient and I'd like to schedule an appointment for a check-up.",
      },
      {
        phraseEn: "I've had a sharp pain in my... since yesterday.",
        meaningFa: "از دیروز درد تیزی در ... داشته‌ام.",
        toneFa: "دقیق و توصیفی",
        impliedMeaningFa:
          "پزشکان معمولاً از مقیاس ۱ تا ۱۰ برای شدت درد می‌پرسند (On a scale of 1 to 10) و صفت‌هایی مثل sharp (تیز)، dull (مبهم) یا aching (کوفتگی) خیلی کمک‌کننده‌اند.",
        exampleEn:
          "I've had a dull pain in my lower back since Monday morning.",
      },
      {
        phraseEn: "I'm here to pick up a prescription under [Name].",
        meaningFa: "آمده‌ام نسخهٔ دارویی به نام [نام] را تحویل بگیرم.",
        toneFa: "عادی و استاندارد در داروخانه",
        impliedMeaningFa:
          "در داروخانه معمولاً نام و تاریخ تولد (date of birth) را برای احراز هویت می‌پرسند.",
        exampleEn:
          "Hi, I'm here to pick up a prescription under Amir Rahimi. My date of birth is April 12, 1995.",
      },
      {
        phraseEn: "Should I take this with food? Are there any side effects?",
        meaningFa: "این دارو را با غذا بخورم؟ عوارض جانبی دارد؟",
        toneFa: "مؤدبانه و هوشیارانه",
        impliedMeaningFa:
          "پرسیدن سؤال از داروساز (pharmacist) در آمریکا حق شماست و رایگان است؛ اغلب خودشان می‌پرسند Do you have any questions for the pharmacist?",
        exampleEn:
          "Should I take these antibiotics with food, and is it okay to drive after taking them?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در آمریکا رفتن به پزشک یک فرایند مرحله‌بندی‌شده است: گرفتن وقت قبلی (appointment)، پر کردن فرم‌های سابقهٔ پزشکی، ارائهٔ کارت بیمه (insurance card) و کارت شناسایی (ID)، و پرداخت سهم بیمار (co-pay). اطلاعات پزشکی شما تحت قانون HIPAA به‌شدت محرمانه است.",
      expectationsFa:
        "باید تفاوت سه مرکز درمانی را بدانید: ۱) Primary Care Doctor (پزشک عمومی، با وقت قبلی)، ۲) Urgent Care (برای مشکلات فوری اما غیرتهدیدکنندهٔ جان مثل گلودرد شدید یا پیچ‌خوردگی، بدون وقت یا وقت همان روز)، ۳) Emergency Room / ER (فقط برای موارد اورژانسی و خطرناک؛ هزینهٔ بسیار بالایی دارد). در داروخانه، داروها اغلب در قوطی‌های نارنجی با برچسب نام شما و دستور دقیق مصرف تحویل داده می‌شوند.",
      nonverbalFa:
        "در مطب و داروخانه، حفظ فاصله از نفر جلویی در صف (حریم خصوصی پزشکی) بسیار مهم است؛ معمولاً خط یا تابلویی روی زمین نوشته Please wait here for privacy.",
      persianContrastFa:
        "در ایران ممکن است بتوان آنتی‌بیوتیک را گاهی راحت‌تر تهیه کرد یا همان روز مستقیم به متخصص مراجعه کرد. در آمریکا آنتی‌بیوتیک بدون نسخهٔ پزشک به هیچ وجه فروخته نمی‌شود و در بسیاری از بیمه‌ها برای دیدن متخصص (specialist) اول باید از پزشک عمومی معرفی‌نامه (referral) بگیرید.",
      exceptionsFa:
        "اگر بیمه ندارید، کلینیک‌های اجتماعی (community health clinics) و داروخانه‌های تخفیف‌دار (مثل GoodRx) گزینه‌های مقرون‌به‌صرفه‌تری ارائه می‌دهند. همچنین بسیاری از کلینیک‌ها امروزه ویزیت آنلاین (telehealth) دارند.",
      quiz: [
        {
          id: "a2-04-q1",
          promptEn:
            "You have a painful earache on a Saturday afternoon, and your primary care doctor's office is closed. It's uncomfortable, but not life-threatening. Where should you usually go in the U.S.?",
          promptFa:
            "عصر شنبه گوش‌درد آزاردهنده‌ای دارید و مطب پزشک عمومی‌تان بسته است. وضعیت تهدیدکنندهٔ جان نیست اما دردناک است. در آمریکا معمولاً کجا باید بروید؟",
          options: [
            {
              textEn: "An Urgent Care clinic.",
              isBest: true,
              feedbackFa:
                "دقیقاً! Urgent Care برای مشکلات فوری اما غیرخطرناک در ساعات غیرکاری یا آخر هفته طراحی شده و بسیار ارزان‌تر و سریع‌تر از ER است.",
            },
            {
              textEn: "The hospital Emergency Room (ER) immediately.",
              isBest: false,
              feedbackFa:
                "ER برای موارد تهدیدکنندهٔ جان (مثل درد قفسه سینه یا تصادف شدید) است و علاوه بر انتظار طولانی، می‌تواند صورتحساب بسیار سنگینی داشته باشد.",
            },
            {
              textEn: "Go to a pharmacy and ask to buy antibiotics without a prescription.",
              isBest: false,
              feedbackFa:
                "در آمریکا آنتی‌بیوتیک‌ها فقط با نسخهٔ پزشک (prescription) عرضه می‌شوند و داروساز اجازهٔ فروش بدون نسخه ندارد.",
            },
          ],
        },
        {
          id: "a2-04-q2",
          promptEn:
            "You are standing in line at the pharmacy pickup counter behind another customer who is talking to the pharmacist. What is the culturally expected behavior?",
          promptFa:
            "در صف تحویل دارو در داروخانه پشت سر مشتری دیگری ایستاده‌اید که دارد با داروساز صحبت می‌کند. رفتار فرهنگی درست چیست؟",
          options: [
            {
              textEn:
                "Stand right next to them at the counter so the pharmacist sees you are next.",
              isBest: false,
              feedbackFa:
                "این کار نقض حریم خصوصی پزشکی است و در آمریکا باعث معذب شدن مشتری و تذکر کارکنان می‌شود.",
            },
            {
              textEn:
                "Wait behind the privacy line (a few feet back) until the counter is free.",
              isBest: true,
              feedbackFa:
                "آفرین! رعایت فاصلهٔ حریم خصوصی (privacy line) در داروخانه‌ها و پذیرش مطب‌های آمریکا بسیار مهم است.",
            },
            {
              textEn:
                "Interrupt quickly to ask if your prescription is ready.",
              isBest: false,
              feedbackFa:
                "قطع کردن گفت‌وگوی داروساز و بیمار دیگر هم بی‌ادبی و هم نقض حریم خصوصی است.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "تلفظ دقیق کلمات کلیدی پزشکی (prescription, symptoms, pharmacy) و کاربرد طبیعی I've had در بیان علائم.",
      reductions: [
        {
          writtenEn: "I've had a...",
          spokenLikeEn: "aiv had-uh / aɪv hædə",
          tipFa:
            "عبارت I have به I've کوتاه می‌شود و had به a می‌چسبد.",
        },
        {
          writtenEn: "What brings you in?",
          spokenLikeEn: "whut brings-yuh in?",
          tipFa:
            "کلمهٔ you بی‌تکیه است و شبیه yuh تلفظ می‌شود؛ تکیه روی brings و in است.",
        },
        {
          writtenEn: "pick up a prescription",
          spokenLikeEn: "pi-kup-uh prə-SKRIP-shən",
          tipFa:
            "تکیه در prescription روی بخش دوم (SKRIP) است و پیشوند pre کوتاه تلفظ می‌شود.",
        },
      ],
      drillSentences: [
        "I've had a sore throat and a mild fever since Tuesday.",
        "I'm here to pick up a prescription under my name.",
        "Should I take this with food, and are there any side effects?",
      ],
    },
    roleplay: {
      instructionFa:
        "این موقعیت را در دو بخش اجرا کنید: اول در مطب پزشک (توضیح علائم و سوابق) و دوم در داروخانه (تحویل نسخه و پرسش از داروساز).",
      roles: [
        {
          id: "a2-04-r1",
          labelFa: "گفت‌وگو در مطب پزشک",
          toneFa: "روشن، صادقانه و دقیق",
          scenarioPromptFa:
            "از سه روز پیش سرفه و سردرد دارید و برای ویزیت به کلینیک رفته‌اید.",
          turns: [
            {
              partnerEn: "Hi there! I'm Nurse Elena. What brings you in today?",
              hintFa: "علائم و زمان شروع آن‌ها را بگویید.",
              sampleReplyEn:
                "Hi Elena. I've had a bad cough and a headache since Friday.",
            },
            {
              partnerEn:
                "Got it. On a scale of 1 to 10, how bad is the headache? And are you allergic to any medications?",
              hintFa: "شدت درد را با عدد بگویید و وضعیت حساسیت دارویی را مشخص کنید.",
              sampleReplyEn:
                "The headache is about a 6 out of 10, mostly at night. And no, I don't have any drug allergies.",
            },
            {
              partnerEn:
                "Okay, the doctor will be right in. Which pharmacy do you usually use in case you need a prescription?",
              hintFa: "نام و خیابان داروخانهٔ نزدیکتان را بگویید و تشکر کنید.",
              sampleReplyEn:
                "I usually go to the CVS on Main Street. Thank you!",
            },
          ],
        },
        {
          id: "a2-04-r2",
          labelFa: "تحویل دارو در داروخانه",
          toneFa: "مؤدب و دقیق",
          scenarioPromptFa:
            "به داروخانه رفته‌اید تا نسخهٔ خود را تحویل بگیرید و دربارهٔ نحوهٔ مصرف بپرسید.",
          turns: [
            {
              partnerEn: "Hi! Are you picking up or dropping off today?",
              hintFa: "بگویید برای تحویل نسخه آمده‌اید و نامتان را بگویید.",
              sampleReplyEn:
                "Hi, I'm picking up a prescription for Sara Karimi.",
            },
            {
              partnerEn: "Great, can you verify your date of birth for me?",
              hintFa: "تاریخ تولد خود را به سبک آمریکایی (ماه، روز، سال) بگویید.",
              sampleReplyEn: "Sure, it's May 8th, 1994.",
            },
            {
              partnerEn:
                "Found it! Your co-pay is $10. Do you have any questions for the pharmacist?",
              hintFa: "دربارهٔ مصرف با غذا و عوارض جانبی بپرسید.",
              sampleReplyEn:
                "Yes, please—should I take this with food, and can it make me drowsy?",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "بدون متن، یک شبیه‌سازی ۹۰ ثانیه‌ای ضبط کنید: ابتدا به کلینیک زنگ بزنید و وقت بگیرید، سپس علائم یک سرماخوردگی یا کمردرد را با زمان شروع و شدت آن (۱ تا ۱۰) توضیح دهید و در نهایت در داروخانه دو سؤال دربارهٔ مصرف دارو بپرسید.",
      targetMinutes: 10,
      checklistFa: [
        "از ساختار I've had ... since ... برای بیان زمان شروع علائم استفاده کردم.",
        "شدت درد و وضعیت حساسیت دارویی را شفاف گفتم.",
        "نام و تاریخ تولد را هنگام تحویل دارو در داروخانه ارائه دادم.",
        "حداقل دو سؤال کاربردی دربارهٔ نحوهٔ مصرف یا عوارض دارو پرسیدم.",
      ],
    },
    notebookTemplate: {
      situation: "ویزیت در کلینیک/مطب پزشک و تحویل دارو از داروخانه در آمریکا",
      relationship: "بیمار، پزشک/پرستار و داروساز (تخصصی و محرمانه)",
      goal: "گرفتن نوبت، بیان دقیق علائم، ارائهٔ اطلاعات بیمه و پرسش دربارهٔ مصرف دارو",
      naturalPhrase:
        "What brings you in today? / I've had... since... / I'm here to pick up a prescription / Should I take this with food?",
      tone: "شفاف، آرام و دقیق",
      nonverbal:
        "رعایت خط حریم خصوصی (privacy line) در پذیرش و داروخانه، همراه داشتن کارت شناسایی و کارت بیمه",
      impliedMeaning:
        "پرسیدن Do you have any questions for the pharmacist? یک تعارف نیست؛ مشاورهٔ داروساز بخشی از سرویس و رایگان است.",
      culturalDifference:
        "در آمریکا نظام وقت قبلی، بیمه، نسخهٔ الکترونیکی و تفکیک Urgent Care از ER بسیار جدی است و آنتی‌بیوتیک بدون نسخه فروخته نمی‌شود.",
      exceptionsAndDiversity:
        "بیمه‌ها قوانین co-pay و referral متفاوتی دارند؛ برای افراد بدون بیمه، کلینیک‌های اجتماعی و سرویس‌های telehealth گزینه‌های جایگزین‌اند.",
    },
  },

  // =========================================================================
  // Lesson 5 (Global 17): Returns, Exchanges & Refunds
  // =========================================================================
  {
    id: "a2-05",
    level: "A2",
    lessonNumber: 5,
    globalNumber: 17,
    subGroupFa: "تعاملات روزمره و خدمات اجتماعی",
    titleFa: "خرید و پس دادن کالا",
    titleEn: "Returns, Exchanges & Refunds",
    culturalThemes: ["consumer-culture", "politeness", "etiquette"],
    situation: {
      settingFa:
        "میز خدمات مشتریان (Customer Service desk) در یک فروشگاه لباس یا لوازم خانگی در مینیاپولیس.",
      relationshipFa:
        "مشتری و کارمند خدمات مشتریان؛ تعامل خدماتی رسمی-دوستانه.",
      goalFa:
        "درخواست پس دادن (return) یا تعویض (exchange) کالا، توضیح کوتاه مشکل، ارائهٔ رسید (receipt) و درک تفاوت refund، exchange و store credit.",
      summaryFa:
        "در فرهنگ مصرف‌گرایی آمریکا، پس دادن و تعویض کالا یک حق کاملاً عادی است و معمولاً بدون بحث یا شرمندگی انجام می‌شود—به شرطی که در بازهٔ زمانی فروشگاه (مثلاً ۳۰ روز) و همراه با رسید یا کارت پرداخت باشد.",
      dialogue: [
        {
          speaker: "Associate",
          roleFa: "کارمند خدمات مشتریان",
          textEn: "Hi! Welcome to Customer Service. How can I help you today?",
          translationFa:
            "سلام! به بخش خدمات مشتریان خوش آمدید. امروز چطور می‌توانم کمکتان کنم؟",
          toneNoteFa:
            "لحن خنثی و آمادهٔ کمک؛ در آمریکا کارمندان از پس آوردن کالا ناراحت نمی‌شوند.",
        },
        {
          speaker: "Mina",
          roleFa: "مشتری",
          textEn:
            "Hi! I bought this jacket last week, and I'd like to return it. It's a little too tight in the shoulders.",
          translationFa:
            "سلام! این ژاکت را هفتهٔ پیش خریدم و می‌خواهم پس بدهم. از قسمت شانه کمی تنگ است.",
          toneNoteFa:
            "توضیح کوتاه و صادقانه بدون نیاز به بهانه‌تراشی طولانی.",
        },
        {
          speaker: "Associate",
          roleFa: "کارمند خدمات مشتریان",
          textEn:
            "No problem at all. Do you have your receipt with you, and would you like to exchange it for a larger size or get a refund?",
          translationFa:
            "اصلاً مشکلی نیست. رسیدتان همراهتان هست؟ و آیا می‌خواهید با سایز بزرگ‌تر تعویض کنید یا پولتان را پس بگیرید؟",
          toneNoteFa:
            "کارمند مستقیماً دو گزینهٔ رایج (exchange یا refund) را پیشنهاد می‌دهد.",
        },
        {
          speaker: "Mina",
          roleFa: "مشتری",
          textEn:
            "Here's the receipt. I actually checked the rack and you're out of the next size up, so a refund back to my card would be great.",
          translationFa:
            "بفرمایید این رسید. راستش رگال را نگاه کردم و سایز بعدی را نداشتید، پس برگشت پول به کارتم عالی می‌شود.",
          toneNoteFa:
            "بیان شفاف و محترمانه؛ back to my card به معنای واریز به همان کارت خرید است.",
        },
        {
          speaker: "Associate",
          roleFa: "کارمند خدمات مشتریان",
          textEn:
            "Sounds good! Go ahead and tap your card here. The refund should show up in 3 to 5 business days.",
          translationFa:
            "عالیه! لطفاً کارتتان را اینجا بزنید. مبلغ بازگشتی طی ۳ تا ۵ روز کاری در حسابتان نشان داده می‌شود.",
          toneNoteFa:
            "بازگشت پول به کارت بانکی در آمریکا معمولاً آنی نیست و چند روز کاری زمان می‌برد.",
        },
      ],
      observationQuestionFa:
        "تفاوت رفتار کارمند فروشگاه در این مکالمه با تجربه‌ای که شاید در برخی فروشگاه‌های سنتی داشته‌اید چیست؟",
    },
    functionalPhrases: [
      {
        phraseEn: "I'd like to return / exchange this, please.",
        meaningFa: "می‌خواهم این کالا را پس بدهم / تعویض کنم لطفاً.",
        toneFa: "شفاف، مؤدب و بدون حالت تدافعی",
        impliedMeaningFa:
          "در آمریکا نیازی نیست با ترس یا عذرخواهی زیاد کالا را پس بدهید؛ این یک فرایند استاندارد است.",
        exampleEn:
          "Hi, I'd like to exchange these shoes for a half size bigger.",
      },
      {
        phraseEn: "It doesn't fit quite right / It's defective.",
        meaningFa: "اندازه‌اش دقیقاً درست نیست / کالا معیوب است.",
        toneFa: "توصیفی و آرام",
        impliedMeaningFa:
          "کارمند معمولاً دلیل را برای ثبت در سیستم می‌پرسد (Changed mind / Didn't fit / Damaged)، نه برای محاکمهٔ شما.",
        exampleEn:
          "I'd like to return this coffee maker—it's defective and won't turn on.",
      },
      {
        phraseEn: "Can I get a refund back to my original payment method?",
        meaningFa: "می‌شود مبلغ را به همان روش پرداخت اولیه‌ام برگردانید؟",
        toneFa: "حرفه‌ای و دقیق",
        impliedMeaningFa:
          "تفاوت refund (بازگشت پول به کارت یا نقد) با store credit (اعتبار خرید فقط در همان فروشگاه) مهم است.",
        exampleEn:
          "Since I have the receipt, can I get a full refund to my card?",
      },
      {
        phraseEn: "What is your return policy?",
        meaningFa: "قوانین پس دادن کالا در فروشگاه شما چیست؟",
        toneFa: "هوشمندانه (مناسب هنگام خرید)",
        impliedMeaningFa:
          "بسیار کاربردی است که قبل از خرید کالاهای گران یا حراجی (final sale) این سؤال را بپرسید.",
        exampleEn:
          "Before I buy this, what is your return policy on sale items?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در آمریکا «سیاست بازگشت کالا» (return policy) بسیار مشتری‌مدار است. فروشگاه‌های بزرگ (مثل Target، Costco یا فروشگاه‌های لباس) معمولاً اجازه می‌دهند کالاهای استفاده‌نشده را ظرف ۳۰ تا ۹۰ روز با رسید پس بدهید و پول کامل (refund) بگیرید، حتی اگر صرفاً نظرتان عوض شده باشد.",
      expectationsFa:
        "سه اصطلاح کلیدی را بشناسید: ۱) Refund: بازگشت پول به کارت یا به‌صورت نقدی. ۲) Exchange: تعویض با سایز، رنگ یا کالای سالم دیگر. ۳) Store Credit: زمانی که رسید ندارید یا مهلت گذشته، فروشگاه به جای پول، یک کارت اعتبار فقط برای خرید از همان فروشگاه می‌دهد. کالاهای دارای برچسب Final Sale یا Clearance معمولاً قابل بازگشت نیستند.",
      nonverbalFa:
        "برخورد آرام، لبخند و داشتن کالا همراه با اتیکت (tags attached) و رسید، کار را ظرف دو دقیقه و بدون هیچ تنشی پیش می‌برد.",
      persianContrastFa:
        "در بسیاری از مغازه‌های ایران، جملهٔ «جنس فروخته‌شده پس گرفته نمی‌شود» رایج است یا مشتری برای تعویض کالا احساس شرمندگی و استرس می‌کند. در آمریکا پس دادن کالا کاملاً قانونی و عادی است، اما انتظار می‌رود لحن مشتری مؤدب باشد و کالا در شرایط قابل فروش (استفاده‌نشده، مگر اینکه خراب باشد) برگردانده شود.",
      exceptionsFa:
        "فروشگاه‌های کوچک محلی (small boutiques) معمولاً قوانین سخت‌گیرانه‌تری دارند و ممکن است فقط exchange یا store credit بدهند. همچنین برای لوازم الکترونیکی گاهی مهلت بازگشت کوتاه‌تر (مثلاً ۱۴ یا ۱۵ روز) است یا هزینهٔ باز کردن جعبه (restocking fee) وجود دارد.",
      quiz: [
        {
          id: "a2-05-q1",
          promptEn:
            "You lost the receipt for a sweater you bought at a big department store, and the tags are still on it. The clerk says they can only offer store credit. What does that mean?",
          promptFa:
            "رسید یک پلیور را که از فروشگاه بزرگ خریده‌اید گم کرده‌اید ولی اتیکتش هنوز وصل است. کارمند می‌گوید فقط می‌توانند store credit بدهند. این یعنی چه؟",
          options: [
            {
              textEn:
                "They will give you cash back right away.",
              isBest: false,
              feedbackFa:
                "بازگشت نقدی یا به کارت همان refund است، نه store credit.",
            },
            {
              textEn:
                "They will put the value on a store gift card that you can spend only at that store.",
              isBest: true,
              feedbackFa:
                "دقیقاً! وقتی رسید ندارید، بسیاری از فروشگاه‌های آمریکا به جای برگشت پول، اعتبار خرید داخلی (store credit) می‌دهند.",
            },
            {
              textEn:
                "You have to pay an extra credit card fee to return it.",
              isBest: false,
              feedbackFa:
                "خیر، store credit به معنی جریمه نیست بلکه اعتبار خرید در همان فروشگاه است.",
            },
          ],
        },
        {
          id: "a2-05-q2",
          promptEn:
            "You bought a blender that stopped working after two days. You bring it back to Customer Service. What is the most effective way to talk to the associate?",
          promptFa:
            "یک مخلوط‌کن خریده‌اید که بعد از دو روز کار نمی‌کند و آن را به خدمات مشتریان برمی‌گردانید. مؤثرترین لحن صحبت با کارمند چیست؟",
          options: [
            {
              textEn:
                "Speak calmly: 'Hi, I bought this blender two days ago, and it stopped working. Here's my receipt—could I exchange it or get a refund?'",
              isBest: true,
              feedbackFa:
                "عالی! آرام، شفاف، بدون حمله به کارمند و با ارائهٔ رسید و درخواست مشخص.",
            },
            {
              textEn:
                "Raise your voice and accuse the clerk of selling broken products.",
              isBest: false,
              feedbackFa:
                "در آمریکا کارمند پشت میز مقصر خرابی کارخانه‌ای نیست؛ لحن تند فقط روند کمک را سخت‌تر می‌کند.",
            },
            {
              textEn:
                "Apologize repeatedly and say it's probably your fault even though the product is defective.",
              isBest: false,
              feedbackFa:
                "نیازی به گردن گرفتن عیب کالا نیست؛ بیان ساده و واقعی مشکل بهترین راه است.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "تلفظ صحیح کلمهٔ receipt (حرف p خوانده نمی‌شود!) و تکیهٔ درست در refund و exchange.",
      reductions: [
        {
          writtenEn: "receipt",
          spokenLikeEn: "ri-SEET / rɪˈsiːt",
          tipFa:
            "حرف p در کلمهٔ receipt کاملاً صامت است و خوانده نمی‌شود؛ تکیه روی بخش دوم است.",
        },
        {
          writtenEn: "I'd like to return it",
          spokenLikeEn: "aid like-tuh ri-turn-it",
          tipFa:
            "کلمات return و it به هم می‌چسبند و t آخر it نرم یا خفه تلفظ می‌شود.",
        },
        {
          writtenEn: "back to my card",
          spokenLikeEn: "back-tuh my card",
          tipFa:
            "کلمهٔ to کوتاه شده و به back وصل می‌شود.",
        },
      ],
      drillSentences: [
        "Hi, I'd like to return this jacket—here's my receipt.",
        "Could I exchange it for a larger size, or get a refund?",
        "What is your return policy on sale items?",
      ],
    },
    roleplay: {
      instructionFa:
        "دو موقعیت خدمات مشتریان را تمرین کنید: یک‌بار با رسید برای کالای معیوب، و یک‌بار بدون رسید برای تعویض یا store credit.",
      roles: [
        {
          id: "a2-05-r1",
          labelFa: "پس دادن کالای معیوب با رسید",
          toneFa: "آرام، شفاف و مؤدب",
          scenarioPromptFa:
            "یک هدفون خریده‌اید که یک گوشش صدا ندارد. با جعبه و رسید به Customer Service رفته‌اید.",
          turns: [
            {
              partnerEn: "Hi there! How can I help you today?",
              hintFa: "سلام کنید، بگویید می‌خواهید هدفون را پس بدهید و مشکلش را کوتاه توضیح دهید.",
              sampleReplyEn:
                "Hi! I bought these headphones a few days ago, and I'd like to return them. The left side doesn't work.",
            },
            {
              partnerEn:
                "Oh, I'm sorry about that! Do you have the receipt, and would you like a replacement or a refund?",
              hintFa: "رسید را بدهید و بگویید تعویض یا بازگشت پول می‌خواهید.",
              sampleReplyEn:
                "Yes, here's the receipt. I'd prefer a refund back to my card, please.",
            },
            {
              partnerEn:
                "Sure thing! Go ahead and insert your card. You'll see it back in 3 to 5 business days.",
              hintFa: "تشکر کنید و خداحافظی گرم داشته باشید.",
              sampleReplyEn: "Great, thanks so much for your help! Have a nice day.",
            },
          ],
        },
        {
          id: "a2-05-r2",
          labelFa: "تعویض هدیه بدون رسید",
          toneFa: "دوستانه و انعطاف‌پذیر",
          scenarioPromptFa:
            "دوستتان برایتان پیراهن هدیه خریده ولی اندازه‌تان نیست و رسید ندارید.",
          turns: [
            {
              partnerEn: "Welcome in! Doing a return or exchange today?",
              hintFa: "بگویید هدیه است، اتیکتش وصل است و می‌خواهید سایزش را عوض کنید.",
              sampleReplyEn:
                "Hi! I got this shirt as a gift, and it's a little too big. I don't have the receipt, though—can I still exchange it?",
            },
            {
              partnerEn:
                "Since the tags are still on, we can definitely do an even exchange for another size, or offer store credit.",
              hintFa: "از این گزینه استقبال کنید و سایز موردنظرتان را بگویید.",
              sampleReplyEn:
                "That's awesome! Could I exchange it for a medium if you have one in stock?",
            },
            {
              partnerEn:
                "Let me grab a medium for you—just need to see a quick photo ID for a no-receipt exchange.",
              hintFa: "با روی خوش کارت شناسایی را نشان دهید و تشکر کنید.",
              sampleReplyEn: "Of course, here you go. Thanks a lot!",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "بدون متن، یک مکالمهٔ ۱ دقیقه‌ای برای میز خدمات مشتریان اجرا و ضبط کنید که در آن یک کالا را پس می‌برید، مشکل را بدون لحن عصبانی توضیح می‌دهید، دربارهٔ تفاوت refund و store credit می‌پرسید و مودبانه کار را تمام می‌کنید.",
      targetMinutes: 10,
      checklistFa: [
        "کلمهٔ receipt را بدون تلفظ حرف p درست ادا کردم.",
        "تفاوت refund، exchange و store credit را درست به کار بردم.",
        "مشکل کالا را کوتاه، واقعی و بدون لحن تند بیان کردم.",
        "درخواست بازگشت پول به روش پرداخت اولیه را شفاف گفتم.",
      ],
    },
    notebookTemplate: {
      situation: "پس دادن یا تعویض کالا در بخش Customer Service یک فروشگاه آمریکایی",
      relationship: "مشتری و کارمند خدمات مشتریان (خدماتی و رسمی-دوستانه)",
      goal: "توضیح کوتاه مشکل کالا، ارائهٔ رسید و دریافت refund، exchange یا store credit",
      naturalPhrase:
        "I'd like to return/exchange this / It's defective / Could I get a refund back to my card? / What is your return policy?",
      tone: "آرام، محترمانه و بدون حالت تدافعی یا شرمندگی",
      nonverbal:
        "لبخند کوتاه، آماده نگه داشتن رسید و کالا با برچسب، پرهیز از بلند کردن صدا",
      impliedMeaning:
        "وقتی کارمند می‌پرسد «چرا برمی‌گردانید؟» صرفاً برای ثبت در سیستم است (مثلاً سالم بودنش برای فروش مجدد)، نه برای مخالفت با شما.",
      culturalDifference:
        "برخلاف بسیاری از فروشگاه‌های سنتی ایران که مرجوع کردن دشوار است، در آمریکا پس دادن کالا با رسید در مهلت مقرر حق عادی مشتری است.",
      exceptionsAndDiversity:
        "فروشگاه‌های کوچک محلی، کالاهای Final Sale و برخی لوازم الکترونیکی قوانین سخت‌گیرانه‌تر، مهلت کوتاه‌تر یا فقط store credit دارند.",
    },
  },

  // =========================================================================
  // Lesson 6 (Global 18): Hotels & Short-Term Stays
  // =========================================================================
  {
    id: "a2-06",
    level: "A2",
    lessonNumber: 6,
    globalNumber: 18,
    subGroupFa: "اسکان، سلامت و امور مالی",
    titleFa: "هتل و اقامت کوتاه‌مدت",
    titleEn: "Hotels & Short-Term Stays",
    culturalThemes: ["consumer-culture", "etiquette", "politeness"],
    situation: {
      settingFa:
        "میز پذیرش (front desk) یک هتل در سان دیگو هنگام ورود (check-in) و سپس تماس با پذیرش برای گزارش یک مشکل کوچک در اتاق.",
      relationshipFa:
        "مهمان و کارمند پذیرش هتل (front desk clerk)؛ تعامل خدماتی محترمانه و حرفه‌ای.",
      goalFa:
        "انجام check-in با کارت شناسایی و کارت بانکی، پرسیدن زمان check-out و صبحانه، درخواست حولهٔ اضافه و گزارش محترمانهٔ مشکل اتاق.",
      summaryFa:
        "در هتل‌های آمریکا هنگام check-in حتی اگر پول اتاق را آنلاین پرداخت کرده باشید، معمولاً کارت اعتباری یا دبیت برای ضمانت خسارت‌های احتمالی (incidentals hold) می‌خواهند. همچنین شناخت تفاوت hotel، motel و short-term rental (مثل Airbnb) به شما کمک می‌کند انتظارات درستی از خدمات و قوانین داشته باشید.",
      dialogue: [
        {
          speaker: "Front Desk",
          roleFa: "کارمند پذیرش هتل",
          textEn:
            "Good afternoon! Welcome to Harbor View Hotel. Are you checking in?",
          translationFa:
            "بعدازظهر بخیر! به هتل هاربر ویو خوش آمدید. برای ورود (check-in) تشریف آوردید؟",
          toneNoteFa:
            "خوش‌آمدگویی گرم و رسمی-دوستانه؛ پذیرش هتل در آمریکا معمولاً بسیار مهمان‌نواز است.",
        },
        {
          speaker: "Darius",
          roleFa: "مهمان",
          textEn:
            "Hi! Yes, I have a reservation for two nights under Darius Moradi.",
          translationFa:
            "سلام! بله، یک رزرو برای دو شب به نام داریوش مرادی دارم.",
          toneNoteFa:
            "استفاده از under [Name] دقیقاً عبارت استاندارد برای اعلام نام رزرو است.",
        },
        {
          speaker: "Front Desk",
          roleFa: "کارمند پذیرش هتل",
          textEn:
            "Great, I see it right here. Could I see a photo ID and a card for incidentals?",
          translationFa:
            "عالیه، همین‌جا می‌بینمش. می‌توانم یک کارت شناسایی عکس‌دار و یک کارت بانکی برای هزینه‌های جانبی ببینم؟",
          toneNoteFa:
            "Incidentals یعنی هزینه‌های جانبی یا ودیعهٔ موقت (مثلاً مینی‌بار یا آسیب احتمالی) که بعد از خروج آزاد می‌شود.",
        },
        {
          speaker: "Darius",
          roleFa: "مهمان",
          textEn:
            "Sure, here you go. Quick question—what time is check-out, and is breakfast included?",
          translationFa:
            "حتماً، بفرمایید. یک سؤال کوتاه—زمان تحویل اتاق (check-out) چه ساعتی است و آیا صبحانه روی اتاق حساب است؟",
          toneNoteFa:
            "Quick question راهی طبیعی و محترمانه برای پرسیدن یک یا دو سؤال عملی است.",
        },
        {
          speaker: "Front Desk",
          roleFa: "کارمند پذیرش هتل",
          textEn:
            "Check-out is at 11 AM, and continental breakfast is served from 6:30 to 9:30 in the lobby. Here are your key cards—you're in room 412.",
          translationFa:
            "تحویل اتاق ساعت ۱۱ صبح است و صبحانهٔ سبک (continental) از ۶:۳۰ تا ۹:۳۰ در لابی سرو می‌شود. بفرمایید کارت‌های اتاق—اتاق شما ۴۱۲ است.",
          toneNoteFa:
            "Continental breakfast یعنی صبحانهٔ سبک‌تر (نان، مافین، میوه، قهوه) در مقابل صبحانهٔ گرم کامل.",
        },
      ],
      observationQuestionFa:
        "چرا کارمند پذیرش با اینکه رزرو داریوش از قبل ثبت شده بود، دوباره کارت بانکی برای incidentals خواست؟",
    },
    functionalPhrases: [
      {
        phraseEn: "I have a reservation under [Name] for two nights.",
        meaningFa: "یک رزرو به نام [نام] برای دو شب دارم.",
        toneFa: "واضح و استاندارد هنگام check-in",
        impliedMeaningFa:
          "فوری به پذیرش کمک می‌کند رزرو شما را در سیستم پیدا کند.",
        exampleEn:
          "Hi, I'm checking in—I have a reservation under Leila Hosseini.",
      },
      {
        phraseEn: "Could we get some extra towels / a late check-out?",
        meaningFa: "می‌شود چند حولهٔ اضافه / زمان تحویل دیرتر (late check-out) داشته باشیم؟",
        toneFa: "مؤدبانه و درخواستی",
        impliedMeaningFa:
          "بسیاری از هتل‌ها اگر اتاق خیلی پر نباشد، ۳۰ تا ۶۰ دقیقه late check-out را رایگان قبول می‌کنند؛ پرسیدن آن کاملاً عادی است.",
        exampleEn:
          "Hi, this is room 412. Could we get two extra towels and another blanket?",
      },
      {
        phraseEn: "I'm sorry to bother you, but the AC in my room isn't working.",
        meaningFa: "ببخشید مزاحم می‌شوم، اما کولر اتاقم کار نمی‌کند.",
        toneFa: "آرام، مؤدب و مشکل‌محور (بدون پرخاشگری)",
        impliedMeaningFa:
          "در هتل‌های آمریکا گزارش آرام مشکل معمولاً سریعاً با فرستادن تعمیرکار (maintenance) یا تعویض اتاق حل می‌شود.",
        exampleEn:
          "Hi, I'm in room 412. The Wi-Fi isn't connecting properly—could someone take a look?",
      },
      {
        phraseEn: "Is there a hold on my card for incidentals?",
        meaningFa: "آیا مبلغی به عنوان ضمانت جانبی روی کارتم مسدود می‌شود؟",
        toneFa: "حرفه‌ای و هوشیارانه",
        impliedMeaningFa:
          "کمک می‌کند غافلگیر نشوید اگر دیدید ۵۰ یا ۱۰۰ دلار موقتاً روی کارت بانکی شما pending شده است.",
        exampleEn:
          "Just checking—how much is the incidentals hold, and when does it drop off?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در آمریکا سه نوع اقامت کوتاه‌مدت رایج وجود دارد که آداب و امکانات متفاوتی دارند: ۱) Hotel (ساختمان با راهروهای داخلی، پذیرش ۲۴ ساعته و خدمات کامل‌تر)، ۲) Motel (معمولاً کنار جاده‌ها و بزرگراه‌ها، پارکینگ جلوی درِ هر اتاق و اقتصادی‌تر)، ۳) Short-term rental (مثل Airbnb یا Vrbo؛ خانه یا آپارتمان شخصی با قوانین میزبان مثل تمیز کردن اولیه، ساعت سکوت و خودتحویلی با کد در).",
      expectationsFa:
        "در هتل‌ها، هنگام check-in معمولاً یک مبلغ ضمانت (security/incidentals hold) روی کارت بانکی مسدود می‌شود و چند روز پس از check-out آزاد می‌گردد. بسیاری از هتل‌های آمریکا امروزه هر روز اتاق را تمیز نمی‌کنند مگر اینکه خودتان بخواهید (به دلیل صرفه‌جویی محیط‌زیستی). گذاشتن تابلوی Do Not Disturb روی دستگیرهٔ در بسیار جدی گرفته می‌شود.",
      nonverbalFa:
        "در هتل‌ها، برای باربر (bellhop) حدود ۲ تا ۵ دلار و برای نظافتچی اتاق (housekeeping) حدود ۲ تا ۵ دلار در روز روی میز همراه با یادداشت کوتاه «Thank you!» انعام گذاشتن مرسوم است (البته در Airbnb انعام رایج نیست چون معمولاً cleaning fee جداگانه پرداخت می‌شود).",
      persianContrastFa:
        "در برخی هتل‌های ایران ممکن است پاسپورت یا کارت ملی تا زمان خروج نزد پذیرش بماند. در آمریکا پذیرش فقط کارت شناسایی شما را نگاه و ثبت می‌کند و بلافاصله پس می‌دهد؛ اما کارت بانکی را برای incidentals در سیستم ثبت می‌کند.",
      exceptionsFa:
        "در اقامتگاه‌های Airbnb یا Vrbo، «check-out instructions» (مثل گذاشتن ظرف‌ها در ماشین ظرفشویی یا بردن زباله) از هر میزبان به میزبان دیگر فرق دارد و بهتر است شب قبل از خروج، قوانین آن میزبان را در اپلیکیشن بخوانید.",
      quiz: [
        {
          id: "a2-06-q1",
          promptEn:
            "You already paid for your hotel room online, but at check-in the clerk asks for your credit card 'for incidentals.' Why?",
          promptFa:
            "پول اتاق هتل را آنلاین پرداخت کرده‌اید، اما هنگام ورود کارمند کارت بانکی شما را «برای incidentals» می‌خواهد. چرا؟",
          options: [
            {
              textEn:
                "They lost your online payment and are charging you twice.",
              isBest: false,
              feedbackFa:
                "معمولاً به معنی پرداخت دوباره نیست؛ بلکه یک مسدودی موقت (hold) برای ضمانت هزینه‌های جانبی است.",
            },
            {
              textEn:
                "It's a standard temporary security hold for potential room charges or damages, which is released after check-out.",
              isBest: true,
              feedbackFa:
                "دقیقاً! این روال کاملاً عادی در هتل‌های آمریکاست و اگر هزینهٔ اضافه‌ای نکنید، چند روز بعد از خروج آزاد می‌شود.",
            },
            {
              textEn:
                "It's mandatory to buy room service and hotel breakfast.",
              isBest: false,
              feedbackFa:
                "خیر، هیچ الزامی به استفاده از سرویس اتاق یا صبحانهٔ پولی وجود ندارد.",
            },
          ],
        },
        {
          id: "a2-06-q2",
          promptEn:
            "You notice the shower in your hotel room only has cold water. What is the best way to handle it?",
          promptFa:
            "متوجه می‌شوید دوش اتاق هتلتان فقط آب سرد دارد. بهترین کار چیست؟",
          options: [
            {
              textEn:
                "Stay silent all weekend and leave an angry 1-star review after you leave.",
              isBest: false,
              feedbackFa:
                "در فرهنگ خدماتی آمریکا انتظار می‌رود مشکل را همان موقع گزارش دهید تا هتل فرصت حل کردن آن یا تعویض اتاق را داشته باشد.",
            },
            {
              textEn:
                "Call the front desk politely: 'Hi, I'm in room 412. There doesn't seem to be any hot water in the shower—could someone check it out or could we switch rooms?'",
              isBest: true,
              feedbackFa:
                "عالی! مؤدبانه، واضح و راه‌حل‌محور؛ هتل‌های آمریکا معمولاً سریع تعمیرکار می‌فرستند یا اتاقتان را عوض می‌کنند.",
            },
            {
              textEn:
                "Go down to the lobby and yell at the front desk clerk in front of other guests.",
              isBest: false,
              feedbackFa:
                "فریاد زدن روی کارمند پذیرش نتیجه‌ای جز تنش ندارد و لحن حرفه‌ای و آرام بسیار مؤثرتر است.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "تکیهٔ درست در check-in / check-out (اسم در برابر فعل) و تلفظ طبیعی عبارت‌های خدماتی هتل.",
      reductions: [
        {
          writtenEn: "checking in / check-out",
          spokenLikeEn: "check-ing IN / CHECK-out",
          tipFa:
            "در حالت فعل (checking in) تکیه روی in است، اما وقتی به عنوان اسم (check-out time) به کار می‌رود تکیه روی CHECK قرار می‌گیرد.",
        },
        {
          writtenEn: "Could I get some...",
          spokenLikeEn: "kuh-dai get-səm",
          tipFa:
            "کلمهٔ some در حالت غیرتأکیدی به səm کوتاه می‌شود.",
        },
        {
          writtenEn: "isn't working",
          spokenLikeEn: "iz-ən wur-king",
          tipFa:
            "در انگلیسی آمریکایی، حرف t در isn't اغلب خیلی نرم یا با مکث گلویی (glottal stop) تلفظ می‌شود.",
        },
      ],
      drillSentences: [
        "Hi, I have a reservation under Darius for two nights.",
        "Quick question—what time is check-out tomorrow?",
        "Could we get two extra towels sent up to room 412?",
      ],
    },
    roleplay: {
      instructionFa:
        "دو موقعیت اقامتی را تمرین کنید: یکی check-in در هتل و پرسش دربارهٔ امکانات، و دیگری تماس با پذیرش برای گزارش یک مشکل اتاق.",
      roles: [
        {
          id: "a2-06-r1",
          labelFa: "ورود (Check-in) و پرسش دربارهٔ امکانات",
          toneFa: "گرم و مؤدب",
          scenarioPromptFa:
            "تازه به هتل رسیده‌اید، می‌خواهید کلید بگیرید و دربارهٔ پارکینگ و Wi-Fi بپرسید.",
          turns: [
            {
              partnerEn: "Welcome! Checking in today?",
              hintFa: "سلام کنید و نام رزرو خود را بگویید.",
              sampleReplyEn:
                "Hi! Yes, I have a reservation under Mina Alavi for three nights.",
            },
            {
              partnerEn:
                "I've got you right here. Can I see your ID and a card for the $50 incidentals hold?",
              hintFa: "مدارک را بدهید و دربارهٔ رمز وای‌فای و پارکینگ بپرسید.",
              sampleReplyEn:
                "Sure, here they are. Also, is parking free for guests, and how do I connect to the Wi-Fi?",
            },
            {
              partnerEn:
                "Parking is $15 a night, and the Wi-Fi password is right inside your key folder. Enjoy your stay!",
              hintFa: "تشکر کنید و اگر نیاز به زمان خروج دارید کوتاه تأیید کنید.",
              sampleReplyEn:
                "Got it, thanks so much! Have a great evening.",
            },
          ],
        },
        {
          id: "a2-06-r2",
          labelFa: "گزارش مشکل اتاق و درخواست حوله",
          toneFa: "آرام و شفاف",
          scenarioPromptFa:
            "از تلفن اتاق به پذیرش زنگ می‌زنید چون کولر خیلی صدا می‌دهد و حولهٔ اضافه می‌خواهید.",
          turns: [
            {
              partnerEn: "Front desk, this is Carlos speaking. How can I help?",
              hintFa: "شماره اتاق را بگویید و مشکل کولر را آرام توضیح دهید.",
              sampleReplyEn:
                "Hi Carlos, this is room 308. Sorry to bother you, but the air conditioner is making a really loud noise.",
            },
            {
              partnerEn:
                "Oh, sorry about that! I can send maintenance up in ten minutes, or we can move you to a quiet room down the hall.",
              hintFa: "گزینهٔ دلخواهتان را مؤدبانه انتخاب کنید و حولهٔ اضافه بخواهید.",
              sampleReplyEn:
                "Having maintenance take a quick look would be great. Also, could we get two extra bath towels when they come up?",
            },
            {
              partnerEn:
                "Absolutely, I'll send both right away. Let us know if you need anything else!",
              hintFa: "تشکر گرم کنید.",
              sampleReplyEn: "Thanks a lot, I really appreciate it!",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک مکالمهٔ ۱ دقیقه‌ای ضبط کنید که در آن ابتدا در یک هتل یا اقامتگاه کوتاه‌مدت check-in می‌کنید (نام رزرو، سؤال دربارهٔ check-out و incidentals) و سپس تماس می‌گیرید تا یک مشکل سادهٔ اتاق (مثل کلید کارتی که کار نمی‌کند یا نبودن حوله) را گزارش دهید.",
      targetMinutes: 10,
      checklistFa: [
        "نام رزرو را با ساختار under [Name] اعلام کردم.",
        "سؤال دربارهٔ check-out یا صبحانه را با لحن محترمانه (Quick question...) پرسیدم.",
        "مشکل اتاق را آرام، واضح و بدون لحن عصبی گزارش کردم.",
        "تفاوت hotel، motel و short-term rental را می‌دانم.",
      ],
    },
    notebookTemplate: {
      situation: "ورود به هتل، درخواست امکانات و گزارش مشکل اتاق در سفر داخل آمریکا",
      relationship: "مهمان و کارمند پذیرش هتل (خدماتی و محترمانه)",
      goal: "انجام check-in، درک incidentals hold، درخواست حوله/late check-out و حل آرام مشکلات اتاق",
      naturalPhrase:
        "I have a reservation under... / What time is check-out? / Could we get some extra towels? / Sorry to bother you, but the AC isn't working.",
      tone: "آرام، خوش‌برخورد و راه‌حل‌محور",
      nonverbal:
        "آماده داشتن ID و کارت بانکی، توجه به تابلوی Do Not Disturb، لبخند و لحن آرام هنگام گزارش مشکل",
      impliedMeaning:
        "درخواست کارت برای incidentals به معنی بی‌اعتمادی یا شارژ اضافه نیست؛ یک ضمانت موقت استاندارد است.",
      culturalDifference:
        "در آمریکا پاسپورت شما را نزد پذیرش نگه نمی‌دارند، ولی روی کارت بانکی ضمانت موقت (hold) می‌گذارند و گزارش فوری مشکل اتاق به پذیرش کاملاً عادی و مورد انتظار است.",
      exceptionsAndDiversity:
        "قوانین هتل، متل و Airbnb متفاوت است؛ در Airbnb معمولاً پذیرش حضوری وجود ندارد و دستورالعمل‌های تمیزکاری و خروج هر میزبان مخصوص خود اوست.",
    },
  },

  // =========================================================================
  // Lesson 7 (Global 19): Renting an Apartment
  // =========================================================================
  {
    id: "a2-07",
    level: "A2",
    lessonNumber: 7,
    globalNumber: 19,
    subGroupFa: "اسکان، سلامت و امور مالی",
    titleFa: "اجارهٔ خانه و آپارتمان",
    titleEn: "Renting an Apartment",
    culturalThemes: ["civic-institutions", "consumer-culture", "privacy"],
    situation: {
      settingFa:
        "بازدید از یک آپارتمان یک‌خوابه (apartment tour) در آتلانتا همراه با مدیر ساختمان یا صاحب‌خانه.",
      relationshipFa:
        "مستأجر احتمالی (prospective tenant) و مدیر ملک یا صاحب‌خانه (property manager / landlord)؛ تعامل رسمی-حرفه‌ای و قراردادی.",
      goalFa:
        "پرسیدن دربارهٔ مبلغ اجاره، ودیعه (security deposit)، هزینه‌های آب‌وبرق‌گاز (utilities)، مدت قرارداد (lease) و نحوهٔ درخواست تعمیرات.",
      summaryFa:
        "اجارهٔ خانه در آمریکا کاملاً مبتنی بر قرارداد مکتوب (lease)، بررسی اعتبار مالی و سابقه (credit check & background check) و قوانین مشخص ساختمان است. پرسیدن سؤال‌های شفاف دربارهٔ utilities، پارکینگ، حیوان خانگی و تعمیرات قبل از امضای قرارداد نشانهٔ مستأجر مسئولیت‌پذیر است.",
      dialogue: [
        {
          speaker: "Property Manager",
          roleFa: "مدیر ساختمان",
          textEn:
            "So this is the living room and kitchen. What do you think so far?",
          translationFa:
            "خب این اتاق نشیمن و آشپزخانه است. تا اینجا نظرتان چیست؟",
          toneNoteFa:
            "مدیران ساختمان معمولاً هنگام بازدید فرصت می‌دهند سؤال‌های کلیدی‌تان را بپرسید.",
        },
        {
          speaker: "Omid",
          roleFa: "متقاضی اجاره",
          textEn:
            "It gets great natural light! Could you tell me which utilities are included in the rent?",
          translationFa:
            "نور طبیعی خیلی خوبی دارد! ممکن است بگویید کدام هزینه‌های آب، برق و گاز روی اجاره حساب شده؟",
          toneNoteFa:
            "شروع با یک نکتهٔ مثبت و سپس پرسیدن سؤال مالی، لحنی حرفه‌ای و دلنشین می‌سازد.",
        },
        {
          speaker: "Property Manager",
          roleFa: "مدیر ساختمان",
          textEn:
            "Water and trash are included, and tenants pay for electricity and internet. It's a 12-month lease.",
          translationFa:
            "آب و زباله شامل اجاره است، و مستأجرها برق و اینترنت را پرداخت می‌کنند. قرارداد هم ۱۲ ماهه است.",
          toneNoteFa:
            "اصطلاحات tenants (مستأجران) و 12-month lease (اجاره‌نامهٔ یک‌ساله) پایهٔ اجاره‌نشینی در آمریکا هستند.",
        },
        {
          speaker: "Omid",
          roleFa: "متقاضی اجاره",
          textEn:
            "Got it. And how much is the security deposit? Also, how do maintenance requests work if something breaks?",
          translationFa:
            "متوجه شدم. و مبلغ ودیعه (security deposit) چقدر است؟ همچنین اگر چیزی خراب شود، درخواست تعمیرات چطور انجام می‌شود؟",
          toneNoteFa:
            "پرسیدن دربارهٔ maintenance نشان می‌دهد مستأجر دقیق و آگاهی هستید.",
        },
        {
          speaker: "Property Manager",
          roleFa: "مدیر ساختمان",
          textEn:
            "The security deposit is equal to one month's rent, and it's refundable when you move out. For repairs, you just submit a request through our online portal.",
          translationFa:
            "ودیعه معادل یک ماه اجاره است و هنگام تخلیه قابل برگشت است. برای تعمیرات هم کافی است از طریق پورتال آنلاین ما درخواست ثبت کنید.",
          toneNoteFa:
            "در مجتمع‌های آپارتمانی آمریکا، پرداخت اجاره و ثبت تعمیرات اغلب از طریق پورتال آنلاین انجام می‌شود.",
        },
      ],
      observationQuestionFa:
        "امید قبل از تصمیم‌گیری دربارهٔ اجاره، کدام چهار موضوع مالی و عملی را از مدیر ساختمان پرسید؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Which utilities are included in the rent?",
        meaningFa: "کدام هزینه‌های آب، برق، گاز و اینترنت شامل اجاره می‌شود؟",
        toneFa: "حرفه‌ای و بسیار ضروری",
        impliedMeaningFa:
          "قیمت درج‌شده در آگهی اغلب فقط اجارهٔ پایه است؛ utilities (برق، گاز، اینترنت، آب، زباله) می‌تواند ۱۵۰ تا ۳۰۰ دلار در ماه اضافه کند.",
        exampleEn:
          "Does the monthly rent include water and heating, or are utilities separate?",
      },
      {
        phraseEn: "How much is the security deposit, and is it refundable?",
        meaningFa: "مبلغ ودیعه چقدر است و آیا قابل برگشت است؟",
        toneFa: "شفاف و دقیق",
        impliedMeaningFa:
          "باید تفاوت security deposit (قابل برگشت در صورت سالم تحویل دادن خانه) را با application fee یا move-in fee (غیرقابل برگشت) بدانید.",
        exampleEn:
          "Besides the first month's rent and security deposit, are there any other move-in fees?",
      },
      {
        phraseEn: "What are the lease terms and building rules?",
        meaningFa: "شرایط قرارداد اجاره و قوانین ساختمان چیست؟",
        toneFa: "رسمی و مسئولانه",
        impliedMeaningFa:
          "شامل مدت قرارداد (مثلاً ۱۲ ماهه یا month-to-month)، قوانین مهمان، ساعات سکوت (quiet hours)، سیگار و حیوان خانگی (pet policy) است.",
        exampleEn:
          "Before I apply, could I review the lease terms and quiet-hours policy?",
      },
      {
        phraseEn: "I'd like to submit a maintenance request—the sink is leaking.",
        meaningFa: "می‌خواهم درخواست تعمیرات ثبت کنم—سینک نشتی دارد.",
        toneFa: "واضح، مودبانه و مستند",
        impliedMeaningFa:
          "در آمریکا بهتر است مشکلات تعمیراتی را سریع و مکتوب (پورتال یا ایمیل) گزارش دهید تا هم زودتر حل شود و هم هنگام تخلیه به حساب خسارت شما نرود.",
        exampleEn:
          "Hi, I'm the tenant in 3B. The kitchen faucet is leaking—could maintenance take a look this week?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در آمریکا اجاره‌نشینی یک رابطهٔ حقوقی روشن میان landlord (صاحب‌خانه/مدیریت) و tenant (مستأجر) است که همه چیز در قرارداد مکتوب (lease) تعیین می‌شود. معمولاً علاوه بر اجارهٔ ماه اول، یک ودیعه (security deposit) معادل ۱ ماه اجاره پرداخت می‌شود و متقاضی باید درآمد (اغلب ۲.۵ تا ۳ برابر اجاره) و سابقهٔ اعتباری (credit score) ارائه دهد.",
      expectationsFa:
        "هرگز نباید صرفاً روی قول شفاهی حساب کرد؛ هر توافقی (مثل اجازهٔ نصب قفسه یا تاریخ تخلیه) باید مکتوب باشد. هنگام ورود به خانه (move-in)، عکس گرفتن از هر خط‌وخشی و پر کردن فرم move-in checklist بسیار مهم است تا هنگام خروج (move-out) از ودیعهٔ شما کم نشود. همچنین در بسیاری از ایالت‌ها، صاحب‌خانه حق ندارد بدون اطلاع قبلی (معمولاً ۲۴ ساعت قبل) وارد آپارتمان شما شود، مگر در شرایط اضطراری.",
      nonverbalFa:
        "در بازدید خانه، رسیدن سر وقت، پرسیدن سؤال‌های منظم و احترام به حریم وسایل مستأجر فعلی (اگر خانه هنوز خالی نشده) تصویر بسیار خوبی از شما می‌سازد.",
      persianContrastFa:
        "در ایران مدل «رهن و اجاره» (پول پیش بسیار بالا و اجارهٔ کمتر) رایج است؛ در آمریکا رهن به آن شکل وجود ندارد و معمولاً اجارهٔ کامل ماهانه + ودیعه‌ای حدود ۱ ماه اجاره (security deposit) پرداخت می‌شود. همچنین در آمریکا بسیاری از آپارتمان‌ها بدون مبل (unfurnished) اما دارای یخچال، اجاق گاز و گاهی ماشین ظرفشویی هستند.",
      exceptionsFa:
        "اگر تازه‌وارد هستید و هنوز credit history در آمریکا ندارید، بسیاری از صاحب‌خانه‌ها با دریافت نامهٔ شغلی (offer letter)، مدارک بانکی، ضامن (co-signer/guarantor) یا ودیعهٔ کمی بیشتر همکاری می‌کنند. قوانین حمایت از مستأجر در ایالت‌ها و شهرهای مختلف (مثلاً نیویورک یا کالیفرنیا در برابر تگزاس) تفاوت زیادی دارد.",
      quiz: [
        {
          id: "a2-07-q1",
          promptEn:
            "You are moving into your new apartment in the U.S. and notice a small crack in the bathroom mirror and a stain on the carpet. What is the smartest thing to do?",
          promptFa:
            "در حال اسباب‌کشی به آپارتمان جدیدتان در آمریکا هستید و یک ترک کوچک روی آینهٔ حمام و لکه روی موکت می‌بینید. هوشمندانه‌ترین کار چیست؟",
          options: [
            {
              textEn:
                "Ignore it since it's minor and you didn't cause it.",
              isBest: false,
              feedbackFa:
                "اگر ثبتش نکنید، ممکن است هنگام تخلیهٔ خانه آن را به حساب خسارت شما بگذارند و از security deposit کم کنند.",
            },
            {
              textEn:
                "Take dated photos and report them in writing on the move-in inspection checklist right away.",
              isBest: true,
              feedbackFa:
                "عالی! مستندسازی کتبی و عکس هنگام ورود (move-in inspection) مهم‌ترین راه برای محافظت از ودیعهٔ (security deposit) شماست.",
            },
            {
              textEn:
                "Try to replace the mirror yourself without telling the landlord.",
              isBest: false,
              feedbackFa:
                "تغییر یا تعمیر خودسرانه بدون اجازهٔ landlord ممکن است خلاف مفاد lease باشد.",
            },
          ],
        },
        {
          id: "a2-07-q2",
          promptEn:
            "An apartment listing says: '$1,500/mo, 12-month lease, water included, tenant pays electric & gas.' What does this mean?",
          promptFa:
            "در آگهی آپارتمانی نوشته شده: «$1,500/mo, 12-month lease, water included, tenant pays electric & gas». معنی آن چیست؟",
          options: [
            {
              textEn:
                "You can leave any month you want without penalty and all bills are free.",
              isBest: false,
              feedbackFa:
                "خیر، 12-month lease یعنی تعهد یک‌ساله است و برق و گاز را مستأجر جداگانه می‌پردازد.",
            },
            {
              textEn:
                "Rent is $1,500 per month for one year; water is covered, but you must set up and pay your own electricity and gas bills.",
              isBest: true,
              feedbackFa:
                "دقیقاً! دانستن اینکه کدام utilities جداگانه پرداخت می‌شوند برای بودجه‌بندی واقعی ضروری است.",
            },
            {
              textEn:
                "The landlord pays electricity and gas, and you only pay for water.",
              isBest: false,
              feedbackFa:
                "برعکس است؛ water included یعنی آب روی اجاره است، ولی برق و گاز بر عهدهٔ مستأجر (tenant) است.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "تلفظ دقیق واژگان کلیدی اجاره (lease، deposit، utilities، maintenance) و لحن پرسشی محترمانه در بازدید.",
      reductions: [
        {
          writtenEn: "utilities",
          spokenLikeEn: "yoo-TIL-ə-deez / juːˈtɪlɪtiz",
          tipFa:
            "تکیه روی بخش دوم (TIL) است و حرف t در انگلیسی آمریکایی نرم و شبیه d تلفظ می‌شود.",
        },
        {
          writtenEn: "maintenance",
          spokenLikeEn: "MAINT-nəns / ˈmeɪntənəns",
          tipFa:
            "در گفتار طبیعی آمریکایی این کلمه دو هجایی-سریع شبیه «مِینت‌نِنس» تلفظ می‌شود.",
        },
        {
          writtenEn: "What do you think?",
          spokenLikeEn: "whuh-duh-yuh think?",
          tipFa:
            "عبارت What do you در گفتار طبیعی به یک صدای سریع «وادایا» کوتاه می‌شود.",
        },
      ],
      drillSentences: [
        "Could you tell me which utilities are included in the rent?",
        "How much is the security deposit, and is it refundable?",
        "Hi, I'd like to submit a maintenance request for apartment 204.",
      ],
    },
    roleplay: {
      instructionFa:
        "دو موقعیت واقعی مستأجری را اجرا کنید: بازدید از آپارتمان (سؤال دربارهٔ شرایط قرارداد) و گزارش مشکل تعمیراتی به صاحب‌خانه.",
      roles: [
        {
          id: "a2-07-r1",
          labelFa: "بازدید آپارتمان و پرسش دربارهٔ قرارداد",
          toneFa: "حرفه‌ای، دقیق و خوش‌برخورد",
          scenarioPromptFa:
            "در حال بازدید از یک آپارتمان هستید و می‌خواهید دربارهٔ utilities، ودیعه و قوانین حیوان خانگی/پارکینگ بپرسید.",
          turns: [
            {
              partnerEn:
                "Thanks for coming to tour the apartment! Do you have any questions about the unit or the lease?",
              hintFa: "ابتدا یک نظر مثبت بدهید و دربارهٔ utilities و مدت قرارداد بپرسید.",
              sampleReplyEn:
                "Thanks for showing me around—the kitchen is really nice! Which utilities are included in the rent, and how long is the lease?",
            },
            {
              partnerEn:
                "It's a 12-month lease. Trash and water are included; electric and Wi-Fi are separate.",
              hintFa: "دربارهٔ مبلغ security deposit و پارکینگ بپرسید.",
              sampleReplyEn:
                "Got it. How much is the security deposit, and is parking included or extra?",
            },
            {
              partnerEn:
                "The deposit is one month's rent, refundable, and one parking spot is included. Would you like an application link?",
              hintFa: "ابراز علاقه کنید و بپرسید چه مدارکی لازم است.",
              sampleReplyEn:
                "Yes, please! What documents do I need for the application?",
            },
          ],
        },
        {
          id: "a2-07-r2",
          labelFa: "گزارش مشکل تعمیراتی به صاحب‌خانه",
          toneFa: "محترمانه و روشن",
          scenarioPromptFa:
            "دو ماه است در خانه ساکنید و لولهٔ زیر سینک آشپزخانه چکه می‌کند. با صاحب‌خانه تماس می‌گیرید.",
          turns: [
            {
              partnerEn: "Hi, this is Mark. Everything okay at the apartment?",
              hintFa: "سلام کنید، مشکل نشتی را دقیق بگویید و اطلاع دهید فعلاً سطل گذاشته‌اید.",
              sampleReplyEn:
                "Hi Mark, this is Sara from unit 2B. Everything's good overall, except the pipe under the kitchen sink started leaking this morning. I put a bucket under it for now.",
            },
            {
              partnerEn:
                "Thanks for letting me know right away! I can send a plumber tomorrow afternoon—does between 1 and 3 PM work?",
              hintFa: "زمان مناسب خود را تأیید کنید یا دربارهٔ اجازهٔ ورود توضیح دهید.",
              sampleReplyEn:
                "Yes, between 1 and 3 PM works great—I'll be home then.",
            },
            {
              partnerEn:
                "Perfect, I'll text you when the plumber is on the way.",
              hintFa: "تشکر گرم کنید.",
              sampleReplyEn: "Sounds great, thanks so much for handling it quickly!",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "بدون نگاه به متن، یک چک‌لیست صوتی ۱ دقیقه‌ای اجرا کنید که انگار روبه‌روی مدیر ساختمان ایستاده‌اید و ۵ سؤال کلیدی دربارهٔ اجارهٔ یک آپارتمان (utilities، security deposit، مدت lease، قوانین ساختمان و نحوهٔ درخواست maintenance) را با لحنی طبیعی و حرفه‌ای می‌پرسید.",
      targetMinutes: 10,
      checklistFa: [
        "واژگان landlord، tenant، lease، security deposit و utilities را درست به کار بردم.",
        "سؤال‌هایم را با لحن مؤدبانه (Could you tell me... / How does... work?) پرسیدم.",
        "دربارهٔ نحوهٔ گزارش تعمیرات (maintenance request) سؤال کردم.",
        "تفاوت ودیعهٔ قابل برگشت با هزینه‌های غیرقابل برگشت را می‌دانم.",
      ],
    },
    notebookTemplate: {
      situation: "بازدید آپارتمان، بررسی شرایط قرارداد و درخواست تعمیرات در آمریکا",
      relationship: "مستأجر (tenant) و صاحب‌خانه یا مدیر ملک (landlord / property manager)",
      goal: "پرسش دربارهٔ اجاره، ودیعه، utilities، قوانین ساختمان و روند maintenance",
      naturalPhrase:
        "Which utilities are included? / How much is the security deposit? / What are the lease terms? / I'd like to submit a maintenance request.",
      tone: "حرفه‌ای، دقیق، مودب و مکتوب‌محور",
      nonverbal:
        "حضور به موقع در بازدید، یادداشت‌برداری، عکس گرفتن و مستندسازی در روز ورود (move-in)",
      impliedMeaning:
        "پرسیدن سؤال‌های دقیق دربارهٔ قرارداد نشانهٔ سخت‌گیری منفی نیست؛ نشان می‌دهد مستأجری منظم و قابل اعتماد هستید.",
      culturalDifference:
        "در آمریکا سیستم رهن سنگین ایرانی وجود ندارد؛ قرارداد مکتوب (lease)، بررسی اعتبار مالی (credit check) و اطلاع قبلی صاحب‌خانه برای ورود بسیار جدی است.",
      exceptionsAndDiversity:
        "قوانین مستأجری از ایالتی به ایالت دیگر متفاوت است؛ برای تازه‌واردان بدون credit score گاهی نامهٔ کاری یا ضامن (co-signer) پذیرفته می‌شود.",
    },
  },

  // =========================================================================
  // Lesson 8 (Global 20): Banking & Everyday Money
  // =========================================================================
  {
    id: "a2-08",
    level: "A2",
    lessonNumber: 8,
    globalNumber: 20,
    subGroupFa: "اسکان، سلامت و امور مالی",
    titleFa: "بانک و امور مالی روزمره",
    titleEn: "Banking & Everyday Money",
    culturalThemes: ["consumer-culture", "civic-institutions", "privacy"],
    situation: {
      settingFa:
        "شعبهٔ یک بانک محلی در فینیکس؛ نشستن پشت میز کارمند بانک (banker) برای افتتاح حساب و پرسش دربارهٔ کارت و کارمزدها.",
      relationshipFa:
        "مشتری و کارمند بانک (personal banker)؛ رابطهٔ رسمی، دقیق و محرمانه.",
      goalFa:
        "افتتاح حساب جاری (checking account)، پرسیدن دربارهٔ هزینهٔ ماهانه (monthly fee)، درک تفاوت debit card و credit card، و پرسش دربارهٔ یک تراکنش یا موجودی (balance).",
      summaryFa:
        "در آمریکا تقریباً همهٔ پرداخت‌های روزمره با کارت بانکی و اپلیکیشن انجام می‌شود و شناخت تفاوت checking و savings account، تفاوت debit card و credit card و کارمزدهای احتمالی (مثل monthly fee یا overdraft fee) برای مدیریت مالی روزمره حیاتی است.",
      dialogue: [
        {
          speaker: "Banker",
          roleFa: "کارمند بانک",
          textEn:
            "Hi! Welcome to First Valley Bank. How can I help you today?",
          translationFa:
            "سلام! به بانک فرست ولی خوش آمدید. امروز چطور می‌توانم کمکتان کنم؟",
          toneNoteFa:
            "برخورد دوستانه ولی حرفه‌ای؛ در بانک‌های آمریکا معمولاً از شما می‌خواهند بنشینید و مدارک را آرام بررسی می‌کنند.",
        },
        {
          speaker: "Ramin",
          roleFa: "مشتری",
          textEn:
            "Hi! I'd like to open a checking account, and I have a few questions about fees and debit cards.",
          translationFa:
            "سلام! می‌خواهم یک حساب جاری (checking account) باز کنم و چند سؤال دربارهٔ کارمزدها و کارت‌های دبیت دارم.",
          toneNoteFa:
            "بیان دقیق نوع حساب و سؤال‌هایتان از ابتدا، گفت‌وگو را بسیار منظم می‌کند.",
        },
        {
          speaker: "Banker",
          roleFa: "کارمند بانک",
          textEn:
            "I'd be happy to help with that! Our basic checking account has no monthly fee as long as you keep a minimum balance or set up direct deposit.",
          translationFa:
            "با کمال میل کمکتان می‌کنم! حساب جاری پایهٔ ما تا زمانی که حداقل موجودی را نگه دارید یا واریز مستقیم حقوق (direct deposit) تنظیم کنید، کارمزد ماهانه ندارد.",
          toneNoteFa:
            "عبارت‌های monthly fee، minimum balance و direct deposit در بانکداری روزمرهٔ آمریکا بسیار کلیدی‌اند.",
        },
        {
          speaker: "Ramin",
          roleFa: "مشتری",
          textEn:
            "That sounds good. Also, do I get a debit card right away, and how do I check my balance or dispute a charge if there's an error?",
          translationFa:
            "خوب به نظر می‌رسد. راستی، کارت دبیت را همان موقع می‌گیرم؟ و چطور موجودی‌ام را چک کنم یا اگر تراکنش اشتباهی بود اعتراض (dispute) ثبت کنم؟",
          toneNoteFa:
            "فعل dispute a charge اصطلاح دقیق و بسیار کاربردی برای اعتراض به تراکنش ناآشناست.",
        },
        {
          speaker: "Banker",
          roleFa: "کارمند بانک",
          textEn:
            "We mail your debit card within five business days, and you can check your balance or report any unfamiliar transaction right in our mobile app.",
          translationFa:
            "کارت دبیتتان را ظرف پنج روز کاری برایتان پست می‌کنیم، و می‌توانید موجودی‌تان را چک کنید یا هر تراکنش ناآشنایی را مستقیم در اپلیکیشن موبایل گزارش دهید.",
          toneNoteFa:
            "در آمریکا ارسال کارت بانکی از طریق پست (mail) کاملاً رایج است و فعال‌سازی در اپلیکیشن یا تلفن انجام می‌شود.",
        },
      ],
      observationQuestionFa:
        "رامین دقیقاً دربارهٔ چه نکاتی از حساب بانکی سؤال پرسید تا بعداً دچار هزینهٔ غیرمنتظره نشود؟",
    },
    functionalPhrases: [
      {
        phraseEn: "I'd like to open a checking / savings account.",
        meaningFa: "می‌خواهم یک حساب جاری / پس‌انداز باز کنم.",
        toneFa: "رسمی و استاندارد بانکی",
        impliedMeaningFa:
          "Checking برای خرج‌های روزمره و پرداخت قبوض است؛ Savings برای پس‌انداز با سود بیشتر و برداشت کمتر.",
        exampleEn:
          "Hi, I'm new in town and I'd like to open a basic checking account.",
      },
      {
        phraseEn: "Are there any monthly maintenance fees or minimum balance requirements?",
        meaningFa: "آیا کارمزد ماهانه یا شرط حداقل موجودی وجود دارد؟",
        toneFa: "هوشیارانه و شفاف",
        impliedMeaningFa:
          "پرسیدن دربارهٔ feeها در آمریکا کاملاً طبیعی است و از کسر شدن هزینه‌های ناگهانی (مثل ۱۲ دلار در ماه) جلوگیری می‌کند.",
        exampleEn:
          "How can I avoid the monthly maintenance fee on this account?",
      },
      {
        phraseEn: "I see an unfamiliar charge on my statement. I'd like to dispute it.",
        meaningFa: "یک برداشت ناآشنا در صورتحسابم می‌بینم. می‌خواهم به آن اعتراض کنم.",
        toneFa: "آرام، جدی و مستند",
        impliedMeaningFa:
          "بانک‌های آمریکا روند مشخصی برای پیگیری تراکنش‌های اشتباه یا کلاهبرداری (fraud/dispute) دارند.",
        exampleEn:
          "Hi, I'm calling about a $45 charge from yesterday that I don't recognize.",
      },
      {
        phraseEn: "What's my current balance, and is that transaction still pending?",
        meaningFa: "موجودی فعلی من چقدر است و آیا آن تراکنش هنوز در حالت معلق (pending) است؟",
        toneFa: "دقیق و کاربردی",
        impliedMeaningFa:
          "تفاوت pending (هنوز نهایی نشده) و posted (نهایی شده) در بررسی موجودی کارت بسیار مهم است.",
        exampleEn:
          "My balance looks lower than expected—is the hotel hold still pending?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در نظام مالی آمریکا شناخت تفاوت debit card و credit card بسیار حیاتی است: کارت debit مستقیم از پول داخل حساب checking شما کم می‌کند؛ کارت credit در واقع اعتبار قرضی ماهانه است که اگر آخر ماه کامل پرداخت کنید سودی ندارد و باعث ساخته شدن امتیاز اعتباری (credit score) شما می‌شود—امتیازی که برای اجارهٔ خانه، وام و حتی برخی کارها ضروری است.",
      expectationsFa:
        "به دو کارمزد مهم دقت کنید: ۱) Monthly maintenance fee (کارمزد ماهانه که اغلب با direct deposit یا حداقل موجودی حذف می‌شود)، ۲) Overdraft fee (اگر با debit card بیشتر از موجودی حساب خرج کنید، بانک ممکن است حدود ۳۰ تا ۳۵ دلار جریمه کم کند؛ می‌توانید گزینهٔ overdraft protection را بررسی یا غیرفعال کنید). همچنین اپلیکیشن‌های انتقال پول بین دوستان مثل Zelle، Venmo و Cash App بسیار پرکاربردند.",
      nonverbalFa:
        "در بانک و کنار دستگاه ATM، حفظ فاصلهٔ حریم خصوصی (چند قدم عقب‌تر از نفر جلویی) بسیار مهم است و هرگز رمز (PIN) یا شمارهٔ تأمین اجتماعی (SSN) را با صدای بلند در جمع نمی‌گویند.",
      persianContrastFa:
        "در ایران کارت بانکی معمولاً همان لحظه در شعبه چاپ می‌شود و سیستم «امتیاز اعتباری credit score» به شکل آمریکایی محور خرید روزمره نیست. در آمریکا کارت‌ها معمولاً طی ۵ تا ۷ روز کاری به آدرس خانه پست می‌شوند و مدیریت مسئولانهٔ credit card بخش کلیدی زندگی مالی است.",
      exceptionsFa:
        "در آمریکا علاوه بر بانک‌های بزرگ تجاری (مثل Chase یا Bank of America)، اتحادیه‌های اعتباری محلی (Credit Unions) و بانک‌های آنلاین (online banks) وجود دارند که اغلب کارمزد کمتر و خدمات محلی‌تری ارائه می‌دهند.",
      quiz: [
        {
          id: "a2-08-q1",
          promptEn:
            "What is the main difference between a debit card and a credit card in everyday U.S. banking?",
          promptFa:
            "تفاوت اصلی بین debit card و credit card در بانکداری روزمرهٔ آمریکا چیست؟",
          options: [
            {
              textEn:
                "A debit card takes money directly from your checking account, while a credit card lets you borrow up to a limit and pay a monthly bill (which also helps build credit history).",
              isBest: true,
              feedbackFa:
                "دقیقاً! درک این تفاوت هم از بدهی ناخواسته جلوگیری می‌کند و هم به ساخت credit score کمک می‌کند.",
            },
            {
              textEn:
                "A debit card can only be used online, and a credit card can only be used at ATMs.",
              isBest: false,
              feedbackFa:
                "نادرست است؛ هر دو در فروشگاه‌ها و خرید آنلاین کاربرد دارند و معمولاً برای برداشت نقد از ATM از debit card استفاده می‌شود.",
            },
            {
              textEn:
                "There is no difference; they are just two names for the same card.",
              isBest: false,
              feedbackFa:
                "تفاوت مالی و حقوقی آن‌ها بسیار مهم است (از جمله سود، امنیت خرید و اثر روی امتیاز اعتباری).",
            },
          ],
        },
        {
          id: "a2-08-q2",
          promptEn:
            "You notice a $38 charge on your banking app from a store you have never visited. What should you do?",
          promptFa:
            "در اپلیکیشن بانکی‌تان یک برداشت ۳۸ دلاری از فروشگاهی می‌بینید که هرگز آنجا نرفته‌اید. چه باید بکنید؟",
          options: [
            {
              textEn:
                "Wait a few months to see if it disappears on its own.",
              isBest: false,
              feedbackFa:
                "تأخیر در گزارش تراکنش ناآشنا ممکن است مهلت پیگیری کلاهبرداری را سخت‌تر کند.",
            },
            {
              textEn:
                "Contact your bank promptly (by phone or app) to report an unfamiliar charge and ask to dispute it.",
              isBest: true,
              feedbackFa:
                "آفرین! بانک‌های آمریکا بخش اختصاصی fraud/dispute دارند و اطلاع‌رسانی سریع از حساب شما محافظت می‌کند.",
            },
            {
              textEn:
                "Post your full card number on social media to ask if anyone recognizes the store.",
              isBest: false,
              feedbackFa:
                "هرگز اطلاعات کارت یا حساب بانکی را عمومی منتشر نکنید.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "تلفظ دقیق واژگان بانکی (checking، balance، debit، fee، dispute) و تفاوت تلفظ debit / debt.",
      reductions: [
        {
          writtenEn: "debit card",
          spokenLikeEn: "DEB-it card (با تلفظ b)",
          tipFa:
            "برخلاف کلمهٔ debt (بدهی) که حرف b خوانده نمی‌شود، در debit حرف b واضح تلفظ می‌شود: «دِبیت».",
        },
        {
          writtenEn: "checking account",
          spokenLikeEn: "check-ing ə-KOWNT",
          tipFa:
            "تکیه در account روی بخش دوم (KOWNT) است و بخش اول کوتاه و نرم است.",
        },
        {
          writtenEn: "I'd like to open a...",
          spokenLikeEn: "aid like-tuh oh-pən-uh",
          tipFa:
            "کلمات open و a به هم متصل می‌شوند و ریتم طبیعی می‌سازند.",
        },
      ],
      drillSentences: [
        "Hi, I'd like to open a checking account with no monthly fee.",
        "Is there a minimum balance requirement to avoid fees?",
        "I see an unfamiliar charge on my statement and I'd like to dispute it.",
      ],
    },
    roleplay: {
      instructionFa:
        "دو موقعیت بانکی را تمرین کنید: افتتاح حساب در شعبه و تماس تلفنی برای پرسش دربارهٔ یک تراکنش اشتباه.",
      roles: [
        {
          id: "a2-08-r1",
          labelFa: "افتتاح حساب جاری در شعبهٔ بانک",
          toneFa: "رسمی، آرام و دقیق",
          scenarioPromptFa:
            "به شعبهٔ بانک رفته‌اید تا حساب checking باز کنید و مطمئن شوید کارمزد پنهانی ندارد.",
          turns: [
            {
              partnerEn:
                "Good morning! Are you looking to open an account with us today?",
              hintFa: "سلام کنید و بگویید می‌خواهید checking account باز کنید.",
              sampleReplyEn:
                "Good morning! Yes, I'd like to open a checking account, please.",
            },
            {
              partnerEn:
                "Great! We have a standard checking account and a student account. What questions do you have?",
              hintFa: "دربارهٔ monthly fee و حداقل موجودی (minimum balance) بپرسید.",
              sampleReplyEn:
                "Are there any monthly fees or minimum balance requirements for the standard account?",
            },
            {
              partnerEn:
                "There's no fee if you have direct deposit from your job, or keep at least $500 in the account. Would you like to get started?",
              hintFa: "تأیید کنید و بپرسید چه مدارکی لازم دارید.",
              sampleReplyEn:
                "That works for me! What ID or documents do you need from me?",
            },
          ],
        },
        {
          id: "a2-08-r2",
          labelFa: "پرسش دربارهٔ تراکنش ناآشنا در حساب",
          toneFa: "آرام، جدی و شفاف",
          scenarioPromptFa:
            "در صورتحساب کارتتان یک برداشت ۲۹ دلاری تکراری دیده‌اید و با پشتیبانی بانک تماس می‌گیرید.",
          turns: [
            {
              partnerEn:
                "Thank you for calling Valley Bank support. My name is Dana. How can I help you?",
              hintFa: "خودتان را معرفی کنید و بگویید دربارهٔ یک تراکنش تکراری تماس گرفته‌اید.",
              sampleReplyEn:
                "Hi Dana, this is Sara. I was checking my balance and noticed a $29 charge that went through twice yesterday.",
            },
            {
              partnerEn:
                "Let me pull up your account. I see one is posted and the other is still pending. If it doesn't drop off by tomorrow, we can dispute it.",
              hintFa: "تشکر کنید و بپرسید اگر نهایی شد چطور باید اقدام کنید.",
              sampleReplyEn:
                "Oh, good to know! If the second one posts tomorrow, should I call back or dispute it in the app?",
            },
            {
              partnerEn:
                "You can tap the transaction right in the app and select 'Dispute Charge,' or give us a quick call.",
              hintFa: "قدردانی و خداحافظی محترمانه کنید.",
              sampleReplyEn: "Got it, thank you so much for your help! Have a nice day.",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "یک پیام صوتی ۱ دقیقه‌ای بدون متن ضبط کنید: ابتدا توضیح دهید چرا به شعبهٔ بانک آمده‌اید (افتتاح checking account)، دو سؤال دربارهٔ کارمزد و کارت debit بپرسید، و در بخش دوم وانمود کنید با پشتیبانی بانک تماس گرفته‌اید تا دربارهٔ یک تراکنش ناآشنا سؤال کنید.",
      targetMinutes: 10,
      checklistFa: [
        "تفاوت checking و savings و همچنین debit card و credit card را درست بیان کردم.",
        "عبارت‌های monthly fee، minimum balance و current balance را به کار بردم.",
        "برای اعتراض به تراکنش ناآشنا از اصطلاح طبیعی dispute a charge استفاده کردم.",
        "لحن آرام، حرفه‌ای و دقیق بانکی را حفظ کردم.",
      ],
    },
    notebookTemplate: {
      situation: "افتتاح حساب، بررسی کارمزد و پیگیری تراکنش در بانک آمریکایی",
      relationship: "مشتری و کارمند یا پشتیبانی بانک (رسمی، دقیق و محرمانه)",
      goal: "افتتاح حساب مناسب، درک fees و balance، و گزارش یا dispute کردن تراکنش اشتباه",
      naturalPhrase:
        "I'd like to open a checking account / Are there any monthly fees? / I'd like to dispute an unfamiliar charge.",
      tone: "آرام، شفاف و حرفه‌ای",
      nonverbal:
        "رعایت فاصلهٔ حریم خصوصی در صف بانک و ATM، پرهیز از بیان بلند اطلاعات شخصی یا رمز",
      impliedMeaning:
        "پرسیدن دقیق دربارهٔ fees و pending charges در آمریکا نشانهٔ سواد مالی است، نه بی‌اعتمادی به بانک.",
      culturalDifference:
        "در آمریکا کارت بانکی معمولاً پست می‌شود (نه صدور آنی)، و استفادهٔ درست از credit card برای ساختن credit score نقش اساسی در زندگی دارد.",
      exceptionsAndDiversity:
        "بانک‌های بزرگ، اتحادیه‌های اعتباری (credit unions) و بانک‌های آنلاین قوانین کارمزد و حداقل موجودی متفاوتی دارند؛ همچنین برای دانشجویان و تازه‌واردان حساب‌های ویژه وجود دارد.",
    },
  },

  // =========================================================================
  // Lesson 9 (Global 21): School & Classroom Communication
  // =========================================================================
  {
    id: "a2-09",
    level: "A2",
    lessonNumber: 9,
    globalNumber: 21,
    subGroupFa: "آموزش، کار و فرهنگ عمومی",
    titleFa: "مدرسه و محیط آموزشی",
    titleEn: "School & Classroom Communication",
    culturalThemes: ["academic-culture", "politeness", "time-planning"],
    situation: {
      settingFa:
        "پایان یک کلاس کالج محلی (community college) یا کلاس زبان در پورتلند؛ صحبت کوتاه دانشجو با استاد (instructor) پس از کلاس.",
      relationshipFa:
        "دانشجو/دانش‌آموز و استاد یا معلم (instructor / professor / teacher)؛ محترمانه اما صمیمی و دسترس‌پذیر.",
      goalFa:
        "پرسیدن سؤال دربارهٔ تکلیف (assignment)، اطلاع دادن دربارهٔ غیبت یا مشکل در کلاس، و هماهنگی برای ساعات پاسخگویی (office hours).",
      summaryFa:
        "در کلاس‌های آمریکا مشارکت فعال (participation)، پرسیدن سؤال هنگام نفهمیدن و ارتباط زودهنگام با معلم یا استاد (به جای سکوت تا روز امتحان) بسیار تشویق می‌شود. استفاده از syllabus (طرح درس) و office hours بخشی اساسی از فرهنگ آموزشی آمریکاست.",
      dialogue: [
        {
          speaker: "Student (Neda)",
          roleFa: "دانشجو",
          textEn:
            "Hi Professor Lee, do you have a quick minute? I had a question about Friday's assignment.",
          translationFa:
            "سلام پروفسور لی، یک دقیقه فرصت دارید؟ یک سؤال دربارهٔ تکلیف روز جمعه داشتم.",
          toneNoteFa:
            "Do you have a quick minute? شروع بسیار محترمانه‌ای است که به وقت استاد احترام می‌گذارد.",
        },
        {
          speaker: "Instructor",
          roleFa: "استاد / معلم",
          textEn:
            "Sure, Neda! What can I help you with?",
          translationFa:
            "حتماً ندا! چه کمکی از دستم برمی‌آید؟",
          toneNoteFa:
            "اساتید در آمریکا معمولاً از سؤال پرسیدن دانشجو استقبال می‌کنند چون نشانهٔ پیگیری و علاقه است.",
        },
        {
          speaker: "Student (Neda)",
          roleFa: "دانشجو",
          textEn:
            "I missed Tuesday's class because I had a doctor's appointment. I got the notes from a classmate, but I wasn't sure if we need to bring a printed copy of the worksheet.",
          translationFa:
            "کلاس سه‌شنبه را به خاطر وقت پزشک از دست دادم. جزوه را از یکی از همکلاسی‌ها گرفتم، اما مطمئن نبودم آیا باید نسخهٔ چاپی کاربرگ را بیاوریم یا نه.",
          toneNoteFa:
            "نکتهٔ کلیدی: ندا اول نشان داد که خودش جزوه را از همکلاسی گرفته، نه اینکه بپرسد «آیا چیز مهمی از دست دادم؟».",
        },
        {
          speaker: "Instructor",
          roleFa: "استاد / معلم",
          textEn:
            "Thanks for letting me know—and great job getting the notes! You can just upload it online by 5 PM Friday.",
          translationFa:
            "ممنون که اطلاع دادی—و آفرین که جزوه را گرفتی! فقط کافی است تا ساعت ۵ عصر جمعه آنلاین آپلودش کنی.",
          toneNoteFa:
            "مسئولیت‌پذیری دانشجو در جبران غیبت در آمریکا بسیار تحسین می‌شود.",
        },
        {
          speaker: "Student (Neda)",
          roleFa: "دانشجو",
          textEn:
            "Awesome, thank you! If I get stuck on part two, can I stop by your office hours tomorrow?",
          translationFa:
            "عالیه، ممنون! اگر روی بخش دوم گیر کردم، می‌توانم فردا در ساعات پاسخگویی (office hours) خدمتتان برسم؟",
          toneNoteFa:
            "فعل stop by your office hours بسیار طبیعی و رایج در محیط‌های آموزشی آمریکاست.",
        },
      ],
      observationQuestionFa:
        "چرا استاد از اینکه ندا گفت «جزوه را از همکلاسی گرفتم» خوشش آمد؟ این چه تفاوتی با پرسیدن «Did I miss anything important?» دارد؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Could you go over that last point one more time?",
        meaningFa: "ممکن است آن نکتهٔ آخر را یک بار دیگر توضیح بدهید؟",
        toneFa: "مؤدبانه و مشارکتی در کلاس",
        impliedMeaningFa:
          "در کلاس‌های آمریکا پرسیدن وقتی موضوعی مبهم است نشانهٔ ضعف نیست؛ نشانهٔ توجه و یادگیری فعال است.",
        exampleEn:
          "Excuse me, could you go over the difference between those two terms one more time?",
      },
      {
        phraseEn: "I'm going to be absent on Thursday—what should I do to stay caught up?",
        meaningFa: "پنج‌شنبه غایب خواهم بود—چه کار کنم که از درس عقب نمانم؟",
        toneFa: "مسئولانه و پیشگیرانه",
        impliedMeaningFa:
          "به جای پرسیدن «آیا چیز مهمی درس می‌دهید؟» (که ممکن است بی‌احترامی به کلاس به نظر برسد)، روی عقب نماندن (stay caught up) تمرکز می‌کند.",
        exampleEn:
          "Hi Professor, I have to miss Monday's class for a family event. How can I stay caught up on the reading?",
      },
      {
        phraseEn: "I checked the syllabus, and I just wanted to clarify the due date.",
        meaningFa: "طرح درس (syllabus) را چک کردم، فقط می‌خواستم تاریخ تحویل را دقیق مطمئن شوم.",
        toneFa: "حرفه‌ای و دقیق",
        impliedMeaningFa:
          "نشان می‌دهد قبل از پرسیدن از استاد، خودتان منبع اصلی کلاس (syllabus) را خوانده‌اید.",
        exampleEn:
          "I checked the syllabus, and I just wanted to clarify whether the quiz is on Monday or Wednesday.",
      },
      {
        phraseEn: "Can I stop by your office hours to ask a few questions?",
        meaningFa: "می‌توانم در ساعات پاسخگویی به اتاقتان سر بزنم تا چند سؤال بپرسم؟",
        toneFa: "محترمانه و استاندارد دانشگاهی/کلاسی",
        impliedMeaningFa:
          "Office hours دقیقاً برای کمک فردی به دانشجوها تعیین شده‌اند و رفتن به آن‌ها کاملاً تشویق می‌شود.",
        exampleEn:
          "I'm having a little trouble with chapter 4—can I stop by your office hours on Wednesday?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در فرهنگ آموزشی آمریکا، کلاس یک گفت‌وگوی دوطرفه است نه صرفاً سخنرانی یک‌طرفهٔ معلم. بخش مهمی از نمرهٔ بسیاری از کلاس‌ها به «مشارکت کلاسی» (class participation) اختصاص دارد؛ یعنی دست بلند کردن، نظر دادن، کار گروهی و پرسیدن سؤال.",
      expectationsFa:
        "در ابتدای ترم، استاد سندی به نام Syllabus می‌دهد که شامل تاریخ تمام تکالیف، امتحانات، قوانین غیبت و ساعات office hours است؛ اساتید انتظار دارند قبل از پرسیدن سؤال‌های بدیهی، syllabus را بخوانید. همچنین اگر مشکلی پیش می‌آید (بیماری، سردرگمی در تکلیف، یا نیاز به مهلت بیشتر)، هرچه زودتر و قبل از موعد تحویل (deadline) به استاد اطلاع دهید.",
      nonverbalFa:
        "در کلاس‌های آمریکا، دست بلند کردن برای اجازهٔ صحبت، تماس چشمی با معلم و همکلاسی هنگام صحبت، و تکان دادن سر برای نشان دادن توجه رایج است. در بسیاری از کلاس‌ها معلم با اسم کوچک یا Professor/Mr./Ms. صدا زده می‌شود—بهتر است روز اول ببینید خودشان چطور خود را معرفی می‌کنند.",
      persianContrastFa:
        "در برخی کلاس‌های سنتی ایران، زیاد سؤال پرسیدن یا مخالفت آرام با یک نکته ممکن است پررویی یا مزاحمت تلقی شود، و برای خطاب کردن معلم همیشه از عنوان رسمی «استاد» یا «آقا/خانم معلم» استفاده می‌شود. در آمریکا، سکوت کامل در تمام ترم ممکن است به عنوان بی‌علاقگی برداشت شود و بسیاری از مربیان بزرگسالان (مثلاً کلاس‌های زبان یا کالج) حتی از شما می‌خواهند آن‌ها را با نام کوچک صدا بزنید.",
      exceptionsFa:
        "در مدارس ابتدایی و دبیرستان (K–12)، معلم‌ها معمولاً با Mr./Ms./Mrs. + نام خانوادگی صدا زده می‌شوند، اما در دانشگاه‌ها و کلاس‌های بزرگسالان برخی اساتید می‌گویند Please call me Sarah و برخی دیگر ترجیح می‌دهند Dr. یا Professor [Last Name] بگویند.",
      quiz: [
        {
          id: "a2-09-q1",
          promptEn:
            "You had to miss yesterday's class because you were sick. What is the best thing to say or email to your instructor?",
          promptFa:
            "دیروز به دلیل بیماری نتوانستید سر کلاس بروید. بهترین جمله یا ایمیل به استاد/معلم کدام است؟",
          options: [
            {
              textEn: "Hi, I missed class yesterday. Did we do anything important?",
              isBest: false,
              feedbackFa:
                "جملهٔ «آیا کار مهمی کردیم؟» یکی از جملات ناخوشایند برای اساتید در آمریکاست چون انگار کلاسشان بی‌اهمیت بوده است!",
            },
            {
              textEn:
                "Hi Professor, I missed yesterday's class due to illness. I already checked the syllabus and got notes from a classmate—is there anything else I should review to stay caught up?",
              isBest: true,
              feedbackFa:
                "عالی! هم مسئولیت‌پذیری نشان می‌دهد، هم احترام به کلاس و هم پیش‌قدمی برای جبران درس.",
            },
            {
              textEn:
                "Say nothing and hope the instructor doesn't notice you missed the homework too.",
              isBest: false,
              feedbackFa:
                "ارتباط زودهنگام و شفاف با استاد همیشه شانس همکاری و راهنمایی را بالا می‌برد.",
            },
          ],
        },
        {
          id: "a2-09-q2",
          promptEn:
            "You don't understand how to do a homework problem, and it's due in three days. What is the culturally expected step in a U.S. classroom?",
          promptFa:
            "نمی‌فهمید چطور یکی از تمرین‌های تکلیف را حل کنید و سه روز تا موعد تحویل باقی مانده. رفتار مورد انتظار در سیستم آموزشی آمریکا چیست؟",
          options: [
            {
              textEn:
                "Wait until after the deadline and tell the teacher it was too confusing.",
              isBest: false,
              feedbackFa:
                "اطلاع دادن بعد از deadline معمولاً پذیرفته نمی‌شود و فرصت کمک گرفتن را از بین می‌برد.",
            },
            {
              textEn:
                "Visit the instructor's office hours or send a polite email now explaining what you tried and where you got stuck.",
              isBest: true,
              feedbackFa:
                "دقیقاً! استفاده از office hours و توضیح اینکه تا کجا پیش رفته‌اید، دقیقاً همان چیزی است که معلمان آمریکایی دوست دارند.",
            },
            {
              textEn:
                "Copy the exact answers from a classmate so you don't bother the teacher.",
              isBest: false,
              feedbackFa:
                "کپی کردن تکلیف (plagiarism/cheating) در مدارس و دانشگاه‌های آمریکا بسیار جدی و دارای جریمهٔ سنگین است.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "تلفظ دقیق واژگان کلاسی (syllabus، assignment، clarify، office hours) و پیوند کلمات در درخواست کمک.",
      reductions: [
        {
          writtenEn: "Do you have a minute?",
          spokenLikeEn: "d'yuh have-uh minute? / djə hævə ˈmɪnɪt",
          tipFa:
            "عبارت Do you در گفتار طبیعی آمریکایی به «دِیو» یا «جِ» خیلی کوتاه می‌شود.",
        },
        {
          writtenEn: "go over it",
          spokenLikeEn: "go-WOH-ver-it",
          tipFa:
            "بین مصوت o در go و over یک صدای نرم /w/ شنیده می‌شود تا پیوند روان شود.",
        },
        {
          writtenEn: "assignment",
          spokenLikeEn: "ə-SINE-mənt",
          tipFa:
            "حرف g در assignment صامت است و خوانده نمی‌شود؛ تکیه روی بخش دوم (SINE) است.",
        },
      ],
      drillSentences: [
        "Hi Professor, do you have a quick minute to clarify the assignment?",
        "Could you go over that last example one more time?",
        "Can I stop by your office hours tomorrow afternoon?",
      ],
    },
    roleplay: {
      instructionFa:
        "دو گفت‌وگوی آموزشی را تمرین کنید: سؤال دربارهٔ تکلیف پس از کلاس و توضیح یک مشکل در کلاس یا درخواست راهنمایی در office hours.",
      roles: [
        {
          id: "a2-09-r1",
          labelFa: "صحبت کوتاه با معلم بعد از کلاس دربارهٔ غیبت",
          toneFa: "محترمانه و مسئولانه",
          scenarioPromptFa:
            "فردا قرار است برای کار اداری مهمی نتوانید سر کلاس بیایید و امروز بعد از کلاس به معلم اطلاع می‌دهید.",
          turns: [
            {
              partnerEn: "Great class today, everyone! Oh, hi—did you need something?",
              hintFa: "مودبانه بپرسید آیا یک دقیقه وقت دارد و دربارهٔ غیبت فردا بگویید.",
              sampleReplyEn:
                "Hi Ms. Parker, do you have a quick minute? I wanted to let you know I won't be able to make it to class tomorrow because of an appointment.",
            },
            {
              partnerEn:
                "Thanks for telling me in advance! We're going over chapter 5 and starting a short writing task.",
              hintFa: "بگویید از همکلاسی جزوه می‌گیرید و بپرسید تاریخ تحویل تمرین کی است.",
              sampleReplyEn:
                "I'll definitely get the notes from a classmate. Could I clarify when the writing task is due?",
            },
            {
              partnerEn:
                "It's due next Monday, and I'll post the worksheet online tomorrow afternoon.",
              hintFa: "تشکر گرم کنید و خداحافظی کنید.",
              sampleReplyEn:
                "Awesome, thank you so much! I'll check online and see you on Thursday.",
            },
          ],
        },
        {
          id: "a2-09-r2",
          labelFa: "توضیح مشکل در کلاس و درخواست کمک در Office Hours",
          toneFa: "صادقانه و پیگیر",
          scenarioPromptFa:
            "در کلاس تند صحبت کردن گروه برایتان کمی سخت بوده و می‌خواهید از استاد راهنمایی بگیرید.",
          turns: [
            {
              partnerEn: "Hey, come on in! Glad you stopped by office hours. What's on your mind?",
              hintFa: "تشکر کنید و توضیح دهید کدام بخش درس یا کار گروهی برایتان چالش داشته است.",
              sampleReplyEn:
                "Thanks for meeting with me! I'm enjoying the class, but sometimes I have trouble keeping up during fast group discussions.",
            },
            {
              partnerEn:
                "I'm really glad you told me—that's super common! It might help if I share the discussion questions a day early so you can jot down a few ideas.",
              hintFa: "استقبال و تشکر کنید و دربارهٔ نحوهٔ مشارکت بهتر بپرسید.",
              sampleReplyEn:
                "That would help a lot, thank you! Do you have any tips on how I can jump into group conversations more easily?",
            },
            {
              partnerEn:
                "Yes—even a short comment like 'I agree with that point because...' counts great for participation!",
              hintFa: "قدردانی کنید و قرار بگذارید جلسهٔ بعد امتحانش کنید.",
              sampleReplyEn:
                "That makes total sense. I'll try that in Thursday's class—thanks again!",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "بدون متن، یک گفتار ۱ دقیقه‌ای ضبط کنید که انگار بعد از کلاس با معلم/استادتان صحبت می‌کنید: ابتدا برای یک غیبت پیش‌رو یا گذشته محترمانه اطلاع دهید، نشان دهید syllabus را خوانده‌اید، یک سؤال مشخص دربارهٔ تکلیف بپرسید و برای office hours هماهنگ کنید.",
      targetMinutes: 10,
      checklistFa: [
        "از گفتن جملهٔ نامناسب Did I miss anything important? پرهیز کردم.",
        "از عبارات طبیعی stay caught up، clarify و office hours استفاده کردم.",
        "نشان دادم خودم پیگیر جزوه یا syllabus بوده‌ام.",
        "با لحن محترمانه اما صمیمی و بدون ترس از سؤال پرسیدن صحبت کردم.",
      ],
    },
    notebookTemplate: {
      situation: "ارتباط با معلم یا استاد دربارهٔ تکلیف، غیبت و چالش کلاسی در آمریکا",
      relationship: "دانشجو/دانش‌آموز و استاد (محترمانه، باز و مشارکتی)",
      goal: "اطلاع‌رسانی به موقع دربارهٔ غیبت، رفع ابهام تکلیف و استفاده از office hours",
      naturalPhrase:
        "Do you have a quick minute? / How can I stay caught up? / I checked the syllabus, and I wanted to clarify... / Can I stop by your office hours?",
      tone: "محترمانه، مسئولانه و پیش‌قدم",
      nonverbal:
        "دست بلند کردن در کلاس، تماس چشمی، یادداشت‌برداری و استفاده از نام/عنوانی که استاد معرفی کرده",
      impliedMeaning:
        "سؤال پرسیدن و رفتن به office hours در آمریکا نشانهٔ ضعف نیست؛ نشانهٔ جدیت و علاقه به یادگیری است.",
      culturalDifference:
        "برخلاف مدل استادمحور و کم‌سؤال‌تر، در آمریکا مشارکت فعال کلاسی نمره دارد و ارتباط مستقیم و پیشگیرانه با استاد بخشی از موفقیت تحصیلی است.",
      exceptionsAndDiversity:
        "میزان رسمیت عنوان استاد (اسم کوچک در برابر Dr./Professor) بسته به مدرسه، دانشگاه، رشته و شخصیت فرد متفاوت است؛ همیشه از معرفی خود استاد الگو بگیرید.",
    },
  },

  // =========================================================================
  // Lesson 10 (Global 22): Entry-Level Workplace Basics
  // =========================================================================
  {
    id: "a2-10",
    level: "A2",
    lessonNumber: 10,
    globalNumber: 22,
    subGroupFa: "آموزش، کار و فرهنگ عمومی",
    titleFa: "محیط کار مقدماتی",
    titleEn: "Entry-Level Workplace Basics",
    culturalThemes: ["work-culture", "politeness", "social-relations"],
    situation: {
      settingFa:
        "هفتهٔ اول یک شغل مقدماتی (مثلاً در فروشگاه، کافی‌شاپ یا دفتر اداری) در دالاس؛ گفت‌وگو با سرپرست شیفت (supervisor) دربارهٔ وظایف و پیشرفت کار.",
      relationshipFa:
        "کارمند تازه‌وارد و سرپرست مستقیم (shift supervisor)؛ رابطهٔ کاری دوستانه ولی حرفه‌ای و نتیجه‌محور.",
      goalFa:
        "معرفی کوتاه خود به همکاران، پرسیدن سؤال روشن دربارهٔ وظایف، درخواست توضیح مجدد بدون خجالت، و دادن گزارش کوتاه پیشرفت (status update).",
      summaryFa:
        "در محیط کار آمریکا حتی در سطوح مقدماتی، پرسیدن سؤال در ابتدای کار بسیار بهتر از حدس زدن و اشتباه کردن است. شناخت نقش‌های coworker (همکار هم‌سطح)، supervisor (سرپرست مستقیم روزمره) و manager (مدیر بخش یا شعبه) کمک می‌کند بدانید هر موضوع را با چه کسی و با چه لحنی مطرح کنید.",
      dialogue: [
        {
          speaker: "Supervisor",
          roleFa: "سرپرست مستقیم",
          textEn:
            "Hey Sam! How's your first week going so far? Let me know if anything feels unclear.",
          translationFa:
            "سلام سام! هفتهٔ اولت تا اینجا چطور پیش رفته؟ اگر چیزی نامشخص است حتماً بهم بگو.",
          toneNoteFa:
            "در محیط کار آمریکا، سرپرست‌ها معمولاً با اسم کوچک و لحن صمیمی صحبت می‌کنند اما همچنان مسئول ارزیابی کار هستند.",
        },
        {
          speaker: "Sam",
          roleFa: "کارمند تازه‌وارد",
          textEn:
            "Hi Chris, it's going really well, thanks! Everyone's been super helpful. Quick question—I finished restocking the front shelves. What would you like me to focus on next?",
          translationFa:
            "سلام کریس، خیلی خوب پیش می‌رود، ممنون! همه خیلی کمک کردند. یک سؤال کوتاه—چیدمان قفسه‌های جلو را تمام کردم. می‌خواهید بعدی روی چه کاری تمرکز کنم؟",
          toneNoteFa:
            "گزارش کوتاه از کار تمام‌شده + پرسیدن اولویت بعدی، نشان‌دهندهٔ ابتکار عمل (initiative) است.",
        },
        {
          speaker: "Supervisor",
          roleFa: "سرپرست مستقیم",
          textEn:
            "Awesome, thanks for knocking that out so fast! Could you help Mia check in the new delivery in the back?",
          translationFa:
            "عالیه، ممنون که این‌قدر سریع انجامش دادی! می‌توانی به میا در ثبت بار جدید در انبار پشت کمک کنی؟",
          toneNoteFa:
            "اصطلاح knock that out یعنی کاری را سریع و کامل انجام دادن؛ بسیار رایج در محیط کار آمریکایی.",
        },
        {
          speaker: "Sam",
          roleFa: "کارمند تازه‌وارد",
          textEn:
            "Sure thing! Just to make sure I do it right—should I scan each box first, or check the packing list first?",
          translationFa:
            "حتماً! فقط برای اینکه مطمئن شوم درست انجام می‌دهم—اول هر جعبه را اسکن کنم یا اول لیست بسته را چک کنم؟",
          toneNoteFa:
            "عبارت Just to make sure I do it right بسیار حرفه‌ای است و نشان می‌دهد به کیفیت کار اهمیت می‌دهید.",
        },
        {
          speaker: "Supervisor",
          roleFa: "سرپرست مستقیم",
          textEn:
            "Good question—check the packing list first, then scan them in. Give me a shout if you run into any issues!",
          translationFa:
            "سؤال خوبی بود—اول لیست را چک کن، بعد اسکن کن. اگر به مشکلی برخوردی صدام بزن!",
          toneNoteFa:
            "Give me a shout یک عبارت خودمانی-کاری به معنی «بهم خبر بده / صدام بزن» است.",
        },
      ],
      observationQuestionFa:
        "سام با گفتن «Just to make sure I do it right...» چه تصویری از خودش پیش سرپرست ساخت؟",
    },
    functionalPhrases: [
      {
        phraseEn: "Hi, I'm [Name]—I just started this week. Nice to meet you!",
        meaningFa: "سلام، من [نام] هستم—همین هفته شروع کردم. از آشنایی با شما خوشوقتم!",
        toneFa: "گرم، باز و مناسب آشنایی با همکاران (coworkers)",
        impliedMeaningFa:
          "معرفی پیش‌دستانهٔ خود در هفتهٔ اول روابط تیمی را بسیار سریع‌تر و راحت‌تر می‌کند.",
        exampleEn:
          "Hi, I'm Tara—I just joined the front desk team this week. What's your name?",
      },
      {
        phraseEn: "Just to make sure I do this right, could you walk me through...?",
        meaningFa: "فقط برای اینکه مطمئن شوم درست انجامش می‌دهم، ممکن است مراحل ... را برایم توضیح دهید؟",
        toneFa: "حرفه‌ای، دقیق و یادگیرنده",
        impliedMeaningFa:
          "نشان می‌دهد هدف شما درست انجام دادن کار است، نه شانه خالی کردن از مسئولیت.",
        exampleEn:
          "Just to make sure I do this right, could you walk me through closing out the register?",
      },
      {
        phraseEn: "Quick update: I finished [X], and I'm working on [Y] next.",
        meaningFa: "یک گزارش سریع: کار [X] را تمام کردم و الان روی [Y] کار می‌کنم.",
        toneFa: "کارآمد، شفاف و حرفه‌ای",
        impliedMeaningFa:
          "سرپرستان آمریکایی گزارش‌های کوتاه و واضح (quick updates) را بسیار دوست دارند چون نیازی به حدس زدن وضعیت کار ندارند.",
        exampleEn:
          "Quick update: I finished organizing the files, and I'm starting on the inventory list now.",
      },
      {
        phraseEn: "What's the top priority right now?",
        meaningFa: "الان مهم‌ترین اولویت چیست؟",
        toneFa: "هوشمندانه و نتیجه‌محور",
        impliedMeaningFa:
          "وقتی چند کار هم‌زمان دارید، پرسیدن دربارهٔ اولویت از سرپرست نشان‌دهندهٔ مدیریت زمان حرفه‌ای است.",
        exampleEn:
          "I have both the customer emails and the order list—what's the top priority right now?",
      },
    ],
    culturalContext: {
      coreNormFa:
        "در محیط کار آمریکا، سلسله‌مراتب اغلب در ظاهر غیررسمی است (همه یکدیگر را با اسم کوچک صدا می‌زنند و شوخی می‌کنند)، اما نقش‌ها همچنان مشخص‌اند: Coworker همکار هم‌سطح شماست؛ Supervisor سرپرست مستقیم کارهای روزمره و شیفت‌هاست؛ و Manager مدیر بالاترِ تیم، بودجه، برنامه‌ریزی کلان و استخدام/ارزیابی است.",
      expectationsFa:
        "دو اصل طلایی در کار مقدماتی آمریکا: ۱) وقت‌شناسی (On time means ready to start working at your shift time، نه تازه وارد پارکینگ شدن!). ۲) شفافیت و ابتکار عمل (اگر کاری تمام شد، بی‌کار روی گوشی ننشینید؛ گزارش کوتاه بدهید و بپرسید What's next? یا به همکار کمک کنید). اگر نمی‌دانید کاری چطور انجام می‌شود، بپرسید و یادداشت بردارید تا مجبور نشوید همان سؤال را پنج بار تکرار کنید.",
      nonverbalFa:
        "دست دادن محکم در معرفی اول، تماس چشمی مستقیم، حالت چهرهٔ باز و کنار گذاشتن تلفن همراه در طول شیفت از مهم‌ترین نشانه‌های حرفه‌ای‌گری در محیط کار آمریکاست.",
      persianContrastFa:
        "در برخی محیط‌های کاری ایران، مدیر را با «آقای مهندس/جناب مدیر» و لحن بسیار رسمی صدا می‌زنند و شاید کارمند تازه‌وارد از پرسیدن سؤال خجالت بکشد. در آمریکا حتی به مدیر ارشد هم معمولاً با اسم کوچک (Hi David) سلام می‌کنند، اما صمیمی بودن اسم به معنی نادیده گرفتن وظایف یا دیر آمدن نیست.",
      exceptionsFa:
        "میزان رسمیت در محیط کار آمریکا به صنعت و منطقه بستگی دارد: یک کافه یا استارتاپ در کالیفرنیا بسیار غیررسمی است، اما یک شرکت حقوقی، بانک یا بیمارستان پوشش رسمی‌تر و ساختار اداری دقیق‌تری دارد.",
      quiz: [
        {
          id: "a2-10-q1",
          promptEn:
            "It's your third day at a new job, and you finished your assigned task 30 minutes before the end of your shift. What is the best thing to do?",
          promptFa:
            "روز سوم کار جدیدتان است و کار محول‌شده را ۳۰ دقیقه زودتر از پایان شیفت تمام کرده‌اید. بهترین کار چیست؟",
          options: [
            {
              textEn:
                "Sit in the back room on your phone until it's time to clock out.",
              isBest: false,
              feedbackFa:
                "استفاده از گوشی در زمان شیفت بدون اجازه در محیط کار آمریکا یکی از سریع‌ترین راه‌ها برای ایجاد برداشت منفی است.",
            },
            {
              textEn:
                "Give your supervisor a quick update and ask: 'I just finished the shelves—what would you like me to help with next?'",
              isBest: true,
              feedbackFa:
                "عالی! نشان دادن ابتکار عمل (initiative) و گزارش پیشرفت، دقیقاً چیزی است که سرپرستان آمریکایی تحسین می‌کنند.",
            },
            {
              textEn:
                "Leave 30 minutes early without telling anyone since your task is done.",
              isBest: false,
              feedbackFa:
                "ترک محل کار قبل از پایان شیفت بدون هماهنگی با supervisor تخلف جدی محسوب می‌شود.",
            },
          ],
        },
        {
          id: "a2-10-q2",
          promptEn:
            "Your supervisor gives you instructions for a new task, but you missed one detail. What is the most professional response?",
          promptFa:
            "سرپرستتان دستورالعمل کار جدیدی را توضیح می‌دهد اما یک جزئیات را متوجه نمی‌شوید. حرفه‌ای‌ترین واکنش چیست؟",
          options: [
            {
              textEn:
                "Nod and say 'Got it!' even though you're unsure, then try to guess.",
              isBest: false,
              feedbackFa:
                "حدس زدن در کار می‌تواند باعث اشتباه پرهزینه شود؛ سرپرستان ترجیح می‌دهند همان لحظه بپرسید.",
            },
            {
              textEn:
                "Ask clearly: 'Just to make sure I do this right, could you repeat that last step? Let me jot it down.'",
              isBest: true,
              feedbackFa:
                "آفرین! پرسیدن همراه با یادداشت‌برداری (jot it down) نشان‌دهندهٔ دقت و مسئولیت‌پذیری بالاست.",
            },
            {
              textEn:
                "Complain that they explained it too quickly.",
              isBest: false,
              feedbackFa:
                "سرزنش کردن سرپرست لحن دفاعی ایجاد می‌کند؛ درخواست تکرار با لحن مثبت بسیار حرفه‌ای‌تر است.",
            },
          ],
        },
      ],
    },
    pronunciation: {
      focusFa:
        "ریتم طبیعی در جملات کاری کوتاه (Quick update / Sure thing) و ادغام want to / would you like me to.",
      reductions: [
        {
          writtenEn: "What would you like me to...",
          spokenLikeEn: "whut wuh-juh like-me-tuh",
          tipFa:
            "عبارت would you به «ووجا» و me to به «میدا» یا «میتا» پیوند می‌خورد.",
        },
        {
          writtenEn: "walk me through",
          spokenLikeEn: "walk-me through (با تکیه روی walk و through)",
          tipFa:
            "در عبارت walk me through (قدم‌به‌قدم توضیح دادن)، حرف l در walk خوانده نمی‌شود.",
        },
        {
          writtenEn: "knock it out",
          spokenLikeEn: "nah-kid-out",
          tipFa:
            "صدای k در knock به it و حرف t در it به out می‌چسبد (با flap t نرم).",
        },
      ],
      drillSentences: [
        "Hi, I'm Sam—I just started this week. Nice to meet you!",
        "Just to make sure I do this right, could you walk me through this step?",
        "Quick update: I finished the morning checklist. What's the top priority next?",
      ],
    },
    roleplay: {
      instructionFa:
        "این موقعیت را در دو نقش اجرا کنید: معرفی به همکار جدید (coworker) و گزارش پیشرفت همراه با سؤال از سرپرست (supervisor).",
      roles: [
        {
          id: "a2-10-r1",
          labelFa: "آشنایی روز اول با همکار (Coworker)",
          toneFa: "صمیمی، باز و حرفه‌ای",
          scenarioPromptFa:
            "روز اول کارتان است و در اتاق استراحت (break room) یکی از همکاران را می‌بینید.",
          turns: [
            {
              partnerEn: "Hey! I don't think we've met yet—I'm Devon.",
              hintFa: "سلام کنید، خودتان را معرفی کنید و بگویید تازه شروع کرده‌اید.",
              sampleReplyEn:
                "Hi Devon, I'm Ali! I just started on the customer support team today. Nice to meet you!",
            },
            {
              partnerEn:
                "Welcome to the team! How's training going so far?",
              hintFa: "پاسخ مثبت کوتاه بدهید و یک سؤال دوستانه دربارهٔ نقش همکارتان بپرسید.",
              sampleReplyEn:
                "Thanks! It's a lot to learn, but everyone's been super welcoming. How long have you worked here?",
            },
            {
              partnerEn:
                "About two years now. Let me know if you ever need help with the system!",
              hintFa: "تشکر گرم کنید.",
              sampleReplyEn:
                "I really appreciate that, Devon! I'll definitely take you up on that.",
            },
          ],
        },
        {
          id: "a2-10-r2",
          labelFa: "گزارش پیشرفت و پرسیدن اولویت از سرپرست (Supervisor)",
          toneFa: "کارآمد، مؤدب و پیگیر",
          scenarioPromptFa:
            "کار اولتان تمام شده و برای کار بعدی یک ابهام کوچک دارید.",
          turns: [
            {
              partnerEn: "Hey! How's that inventory sheet coming along?",
              hintFa: "گزارش کوتاه بدهید که تمام شده و بپرسید اولویت بعدی چیست.",
              sampleReplyEn:
                "Quick update: I just finished the inventory sheet and saved it in the shared folder. What would you like me to focus on next?",
            },
            {
              partnerEn:
                "Nice! Could you organize the new customer folders and email the summary to our manager, Rachel?",
              hintFa: "موافقت کنید و برای اطمینان از جزئیات، یک سؤال کوتاه بپرسید.",
              sampleReplyEn:
                "Sure thing! Just to make sure I do it right—should I organize the folders by last name or by date?",
            },
            {
              partnerEn:
                "By last name, please. Let me know once you've sent it over!",
              hintFa: "تأیید کنید و با انرژی مثبت مکالمه را ببندید.",
              sampleReplyEn: "Got it, by last name. I'll send you a quick update as soon as it's done!",
            },
          ],
        },
      ],
    },
    independentTask: {
      taskFa:
        "بدون متن، یک شبیه‌سازی ۱ دقیقه‌ای ضبط کنید: اول خودتان را به یک coworker معرفی کنید، سپس به supervisor گزارش پیشرفت یک کار را بدهید، یک سؤال شفاف برای درست انجام دادن کار بعدی بپرسید و دربارهٔ اولویت (top priority) سؤال کنید.",
      targetMinutes: 10,
      checklistFa: [
        "تفاوت نقش coworker، supervisor و manager را در لحن و موضوع رعایت کردم.",
        "از عبارات طبیعی Quick update و Just to make sure I do this right استفاده کردم.",
        "به جای حدس زدن، سؤال مشخص و سازنده پرسیدم.",
        "ابتکار عمل (پرسیدن اولویت بعدی) را نشان دادم.",
      ],
    },
    notebookTemplate: {
      situation: "روزهای اول کار در یک محیط کاری مقدماتی در آمریکا",
      relationship: "همکار (coworker)، سرپرست (supervisor) و مدیر (manager)",
      goal: "معرفی حرفه‌ای، پرسیدن شفاف دربارهٔ وظایف و ارائهٔ گزارش کوتاه پیشرفت",
      naturalPhrase:
        "Hi, I'm [Name]—I just started this week / Just to make sure I do this right... / Quick update: I finished... / What's the top priority?",
      tone: "دوستانه در ظاهر اما دقیق، وقت‌شناس و نتیجه‌محور",
      nonverbal:
        "دست دادن مطمئن، تماس چشمی، یادداشت‌برداری از آموزش‌ها، استفاده نکردن از موبایل در شیفت",
      impliedMeaning:
        "صدا زدن سرپرست با اسم کوچک نشانهٔ نبودن سلسله‌مراتب نیست؛ کارایی، وقت‌شناسی و گزارش روشن همچنان معیار اصلی‌اند.",
      culturalDifference:
        "در آمریکا زبان محیط کار غیررسمی‌تر از بسیاری محیط‌های اداری ایران است، اما پرسیدن سؤالِ روشن و اعلام پیشرفتِ کوتاه به‌جای سکوت، نشانهٔ حرفه‌ای بودن است.",
      exceptionsAndDiversity:
        "فرهنگ محیط کار بین بخش‌های خدماتی، استارتاپ‌ها، شرکت‌های مالی و مراکز درمانی از نظر پوشش، سرعت و میزان رسمیت بسیار متفاوت است.",
    },
  },
  {
    id: "a2-11",
    level: "A2",
    lessonNumber: 11,
    globalNumber: 23,
    subGroupFa: "زندگی روزمره و حل مسئله",
    titleFa: "عذرخواهی و جبران خسارت",
    titleEn: "Making Amends for a Broken Mug",
    culturalThemes: [
      "etiquette",
      "social-relations"
    ],
    situation: {
      settingFa: "آشپزخانهٔ مشترک، کنار ظرف‌شویی",
      relationshipFa: "هم‌خانه‌ای که لیوانش شکسته و هم‌خانه‌ای که لیوان را شکسته",
      goalFa: "پذیرفتن اشتباه و پیدا کردن راه جبران",
      summaryFa: "لیوانی شکسته است و صاحب آن به جای جایگزین، تکه‌های همان لیوان را می‌خواهد.",
      dialogue: [
        {
          speaker: "Casey",
          roleFa: "هم‌خانه‌ای که لیوانش شکسته",
          textEn: "Have you seen my blue mug?",
          translationFa: "لیوان آبی من را دیدی؟"
        },
        {
          speaker: "Jordan",
          roleFa: "هم‌خانه‌ای که لیوان را شکسته",
          textEn: "I’m sorry. I broke it this morning.",
          translationFa: "متأسفم. صبح شکستمش.",
          toneNoteFa: "جدی و آرام"
        },
        {
          speaker: "Casey",
          roleFa: "هم‌خانه‌ای که لیوانش شکسته",
          textEn: "Oh. My sister made that one.",
          translationFa: "اوه. آن را خواهرم ساخته بود."
        },
        {
          speaker: "Jordan",
          roleFa: "هم‌خانه‌ای که لیوان را شکسته",
          textEn: "I didn’t know. Can I get you another one?",
          translationFa: "نمی‌دانستم. می‌توانم یکی دیگر برایت بخرم؟",
          toneNoteFa: "پیشنهادی"
        },
        {
          speaker: "Casey",
          roleFa: "هم‌خانه‌ای که لیوانش شکسته",
          textEn: "Thanks, but I’d like to keep the pieces.",
          translationFa: "ممنون، ولی می‌خواهم تکه‌هایش را نگه دارم."
        },
        {
          speaker: "Jordan",
          roleFa: "هم‌خانه‌ای که لیوان را شکسته",
          textEn: "Of course. They’re in a box. What can I do?",
          translationFa: "حتماً. توی یک جعبه‌اند. چه کاری از دستم برمی‌آید؟",
          toneNoteFa: "همدلانه"
        },
        {
          speaker: "Casey",
          roleFa: "هم‌خانه‌ای که لیوانش شکسته",
          textEn: "Can you take the box to the pottery shop with me?",
          translationFa: "می‌توانی با من جعبه را به کارگاه سفال ببری؟"
        },
        {
          speaker: "Jordan",
          roleFa: "هم‌خانه‌ای که لیوان را شکسته",
          textEn: "Yes. I’m free after four.",
          translationFa: "بله. بعد از چهار آزادم."
        }
      ],
      observationQuestionFa: "وقتی جردن می‌گوید «What can I do?»، چه انتظاری دارد؟ از جملهٔ قبل یا بعد شاهد بیاورید."
    },
    functionalPhrases: [
      {
        phraseEn: "I’m sorry.",
        meaningFa: "متأسفم.",
        toneFa: "جدی و آرام",
        impliedMeaningFa: "مسئولیت اتفاق را می‌پذیرم.",
        exampleEn: "I’m sorry. I broke it this morning."
      },
      {
        phraseEn: "Can I get you another one?",
        meaningFa: "یکی دیگر برایت بگیرم؟",
        toneFa: "پیشنهادی",
        impliedMeaningFa: "می‌خواهم جبران کنم، ولی انتخاب با توست.",
        exampleEn: "I didn’t know. Can I get you another one?"
      },
      {
        phraseEn: "What can I do?",
        meaningFa: "چه کمکی می‌توانم بکنم؟",
        toneFa: "همدلانه",
        impliedMeaningFa: "راه جبران را تو پیشنهاد بده.",
        exampleEn: "Of course. They’re in a box. What can I do?"
      }
    ],
    culturalContext: {
      coreNormFa: "پیش از توضیح علت، خود اتفاق را روشن بگویید. شیء دست‌ساز شاید ارزش عاطفی داشته باشد.",
      expectationsFa: "به جای تصمیم گرفتن برای صاحب وسیله، قبل از کنار گذاشتن تکه‌ها نظرش را بپرسید.",
      nonverbalFa: "بعد از شنیدن نام خواهر مکث کنید و به پاسخ فرصت بدهید.",
      persianContrastFa: "«قابلت را ندارد» ممکن است از سر محبت گفته شود. اینجا به خواستهٔ مشخص طرف گوش دهید.",
      exceptionsFa: "کسی دیگر شاید فقط هزینهٔ جایگزین را بخواهد. حدس نزنید.",
      quiz: [
        {
          id: "a2-11-response",
          promptEn: "Your friend wants to keep the pieces. What do you say?",
          promptFa: "دوستتان تکه‌ها را می‌خواهد. چه می‌گویید؟",
          options: [
            {
              textEn: "I’ll buy two. Forget the old one.",
              isBest: false,
              feedbackFa: "اصرار به خرید جای گوش دادن را می‌گیرد."
            },
            {
              textEn: "I saved them for you. Where should I put them?",
              isBest: true,
              feedbackFa: "خواسته‌اش را جدی می‌گیرید."
            },
            {
              textEn: "It was just a cup.",
              isBest: false,
              feedbackFa: "ارزش عاطفی را نادیده می‌گیرید."
            }
          ]
        },
        {
          id: "a2-11-intent",
          promptEn: "Which expression from the exchange best conveys this intention?",
          promptFa: "کدام عبارت این منظور را می‌رساند؟ «راه جبران را تو پیشنهاد بده.»",
          options: [
            {
              textEn: "I’m sorry.",
              isBest: false,
              feedbackFa: "متأسفم. — مسئولیت اتفاق را می‌پذیرم."
            },
            {
              textEn: "Can I get you another one?",
              isBest: false,
              feedbackFa: "یکی دیگر برایت بگیرم؟ — می‌خواهم جبران کنم، ولی انتخاب با توست."
            },
            {
              textEn: "What can I do?",
              isBest: true,
              feedbackFa: "چه کمکی می‌توانم بکنم؟ — راه جبران را تو پیشنهاد بده."
            }
          ]
        }
      ]
    },
    pronunciation: {
      focusFa: "به پیوند آواها و تکیه در «broke it» و «can I» گوش دهید. یک بار آهسته و یک بار در سرعت مکالمه بگویید.",
      reductions: [
        {
          writtenEn: "broke it",
          spokenLikeEn: "broke‿it",
          tipFa: "صدای آخر broke را به واکهٔ بعد بچسبانید."
        },
        {
          writtenEn: "can I",
          spokenLikeEn: "can‿I",
          tipFa: "در پیشنهاد، بین دو واژه مکث نکنید."
        }
      ],
      drillSentences: [
        "I’m sorry. I broke it this morning.",
        "I didn’t know. Can I get you another one?",
        "Of course. They’re in a box. What can I do?"
      ]
    },
    roleplay: {
      instructionFa: "ابتدا بدون دیدن پاسخ نمونه به نوبت‌های طرف مقابل جواب دهید. سپس نقش‌ها را عوض کنید و با واژه‌های خودتان به توافق یا جمع‌بندی برسید.",
      roles: [
        {
          id: "a2-11-role-1",
          labelFa: "هم‌خانه‌ای که لیوان را شکسته",
          toneFa: "جدی و آرام",
          scenarioPromptFa: "نقش هم‌خانه‌ای که لیوان را شکسته را بازی کنید. هدف شما پذیرفتن اشتباه و پیدا کردن راه جبران است.",
          turns: [
            {
              partnerEn: "Have you seen my blue mug?",
              hintFa: "مسئولیت اتفاق را می‌پذیرم.",
              sampleReplyEn: "I’m sorry. I broke it this morning."
            },
            {
              partnerEn: "Oh. My sister made that one.",
              hintFa: "می‌خواهم جبران کنم، ولی انتخاب با توست.",
              sampleReplyEn: "I didn’t know. Can I get you another one?"
            },
            {
              partnerEn: "Thanks, but I’d like to keep the pieces.",
              hintFa: "راه جبران را تو پیشنهاد بده.",
              sampleReplyEn: "Of course. They’re in a box. What can I do?"
            },
            {
              partnerEn: "Can you take the box to the pottery shop with me?",
              hintFa: "بله. بعد از چهار آزادم.",
              sampleReplyEn: "Yes. I’m free after four."
            }
          ]
        },
        {
          id: "a2-11-role-2",
          labelFa: "هم‌خانه‌ای که لیوانش شکسته",
          toneFa: "پیشنهادی",
          scenarioPromptFa: "این بار شما هم‌خانه‌ای که لیوانش شکسته هستید. گفت‌وگو را با جملهٔ «Have you seen my blue mug?» آغاز کنید. در پایان راه دیگری پیشنهاد دهید.",
          turns: [
            {
              partnerEn: "I’m sorry. I broke it this morning.",
              hintFa: "اوه. آن را خواهرم ساخته بود.",
              sampleReplyEn: "Oh. My sister made that one."
            },
            {
              partnerEn: "I didn’t know. Can I get you another one?",
              hintFa: "ممنون، ولی می‌خواهم تکه‌هایش را نگه دارم.",
              sampleReplyEn: "Thanks, but I’d like to keep the pieces."
            },
            {
              partnerEn: "Of course. They’re in a box. What can I do?",
              hintFa: "می‌توانی با من جعبه را به کارگاه سفال ببری؟",
              sampleReplyEn: "Can you take the box to the pottery shop with me?"
            }
          ]
        }
      ]
    },
    independentTask: {
      taskFa: "کتاب امانتی دوستتان خیس شده است. مکالمه را دو بار اجرا کنید. بار دوم دوستتان کتاب نو نمی‌خواهد.",
      targetMinutes: 10,
      checklistFa: [
        "اتفاق را دقیق گفتم.",
        "بدون بهانه عذر خواستم.",
        "برای جبران اجازه گرفتم."
      ]
    },
    notebookTemplate: {
      situation: "آشپزخانهٔ مشترک، کنار ظرف‌شویی",
      relationship: "هم‌خانه‌ای که لیوانش شکسته و هم‌خانه‌ای که لیوان را شکسته",
      goal: "پذیرفتن اشتباه و پیدا کردن راه جبران",
      naturalPhrase: "What can I do?",
      tone: "همدلانه",
      nonverbal: "بعد از شنیدن نام خواهر مکث کنید و به پاسخ فرصت بدهید.",
      impliedMeaning: "راه جبران را تو پیشنهاد بده.",
      culturalDifference: "«قابلت را ندارد» ممکن است از سر محبت گفته شود. اینجا به خواستهٔ مشخص طرف گوش دهید.",
      exceptionsAndDiversity: "کسی دیگر شاید فقط هزینهٔ جایگزین را بخواهد. حدس نزنید."
    }
  },
  {
    id: "a2-12",
    level: "A2",
    lessonNumber: 12,
    globalNumber: 24,
    subGroupFa: "زندگی روزمره و حل مسئله",
    titleFa: "تحویل گرفتن بسته",
    titleEn: "Picking Up a Package",
    culturalThemes: [
      "consumer-culture",
      "privacy"
    ],
    situation: {
      settingFa: "پیشخوان تحویل بسته در ساختمان",
      relationshipFa: "مسئول پیشخوان و ساکن ساختمان",
      goalFa: "تشخیص دو بستهٔ هم‌نام با حداقل اطلاعات",
      summaryFa: "دو بسته با یک نام خانوادگی و دو شمارهٔ شبیه به هم رسیده‌اند. ساکن پیش از بردن بسته برچسب را می‌خواند.",
      dialogue: [
        {
          speaker: "Casey",
          roleFa: "مسئول پیشخوان",
          textEn: "Hi. Are you here for a package?",
          translationFa: "سلام. برای بسته آمده‌اید؟"
        },
        {
          speaker: "Jordan",
          roleFa: "ساکن ساختمان",
          textEn: "Yes. I’m here to pick up a box for Lee.",
          translationFa: "بله. برای گرفتن جعبه‌ای به نام لی آمده‌ام.",
          toneNoteFa: "معمولی"
        },
        {
          speaker: "Casey",
          roleFa: "مسئول پیشخوان",
          textEn: "I have two boxes for Lee. What’s your unit number?",
          translationFa: "دو جعبه به نام لی دارم. شمارهٔ واحدتان چیست؟"
        },
        {
          speaker: "Jordan",
          roleFa: "ساکن ساختمان",
          textEn: "It’s 14. Do you need to see my ID?",
          translationFa: "چهارده. لازم است کارتم را ببینید؟",
          toneNoteFa: "همکارانه"
        },
        {
          speaker: "Casey",
          roleFa: "مسئول پیشخوان",
          textEn: "Yes, please. Is this your box?",
          translationFa: "بله، لطفاً. این جعبهٔ شماست؟"
        },
        {
          speaker: "Jordan",
          roleFa: "ساکن ساختمان",
          textEn: "That says 40. Mine is 14.",
          translationFa: "روی آن نوشته چهل. مال من چهارده است.",
          toneNoteFa: "اصلاحی و آرام"
        },
        {
          speaker: "Casey",
          roleFa: "مسئول پیشخوان",
          textEn: "Good catch. Here’s the one for 14.",
          translationFa: "خوب دقت کردید. این هم بستهٔ واحد چهارده."
        },
        {
          speaker: "Jordan",
          roleFa: "ساکن ساختمان",
          textEn: "That’s it. Thank you!",
          translationFa: "خودش است. ممنون!"
        }
      ],
      observationQuestionFa: "وقتی جردن می‌گوید «pick up»، چه انتظاری دارد؟ از جملهٔ قبل یا بعد شاهد بیاورید."
    },
    functionalPhrases: [
      {
        phraseEn: "pick up",
        meaningFa: "تحویل گرفتن",
        toneFa: "معمولی",
        impliedMeaningFa: "برای بردن چیزی آمده‌ام که قبلاً رسیده است.",
        exampleEn: "Yes. I’m here to pick up a box for Lee."
      },
      {
        phraseEn: "Do you need to see my ID?",
        meaningFa: "لازم است کارتم را ببینید؟",
        toneFa: "همکارانه",
        impliedMeaningFa: "قبل از نشان دادن مدرک، روش تحویل را می‌پرسم.",
        exampleEn: "It’s 14. Do you need to see my ID?"
      },
      {
        phraseEn: "Mine is 14.",
        meaningFa: "مال من چهارده است.",
        toneFa: "اصلاحی و آرام",
        impliedMeaningFa: "دو شماره شبیه هم شنیده شده‌اند.",
        exampleEn: "That says 40. Mine is 14."
      }
    ],
    culturalContext: {
      coreNormFa: "برای پیشگیری از اشتباه، فقط مشخصهٔ لازم را مقایسه کنید. اصلاح عدد سرزنش فرد نیست.",
      expectationsFa: "نام و شمارهٔ واحد را تطبیق دهید و اگر عدد اشتباه است پیش از خروج توضیح بخواهید.",
      nonverbalFa: "به شماره روی برچسب اشاره کنید و نوشته‌های دیگر را بلند نخوانید.",
      persianContrastFa: "به جای «همان بالایی» شمارهٔ دقیق واحد را بگویید تا نشانی برای هر دو روشن باشد.",
      exceptionsFa: "بعضی ساختمان‌ها کد تحویل دارند. ابتدا روش همان محل را بپرسید.",
      quiz: [
        {
          id: "a2-12-response",
          promptEn: "The number is hard to hear. What could you ask?",
          promptFa: "شماره را درست نشنیده‌اید. چه می‌پرسید؟",
          options: [
            {
              textEn: "Did you say fourteen or forty?",
              isBest: true,
              feedbackFa: "دو گزینهٔ محتمل را روشن می‌کنید."
            },
            {
              textEn: "Can I open both boxes?",
              isBest: false,
              feedbackFa: "باز کردن بستهٔ فرد دیگر لازم نیست."
            },
            {
              textEn: "What did the other Lee buy?",
              isBest: false,
              feedbackFa: "محتوای بسته خصوصی است."
            }
          ]
        },
        {
          id: "a2-12-intent",
          promptEn: "Which expression from the exchange best conveys this intention?",
          promptFa: "کدام عبارت این منظور را می‌رساند؟ «برای بردن چیزی آمده‌ام که قبلاً رسیده است.»",
          options: [
            {
              textEn: "pick up",
              isBest: true,
              feedbackFa: "تحویل گرفتن — برای بردن چیزی آمده‌ام که قبلاً رسیده است."
            },
            {
              textEn: "Do you need to see my ID?",
              isBest: false,
              feedbackFa: "لازم است کارتم را ببینید؟ — قبل از نشان دادن مدرک، روش تحویل را می‌پرسم."
            },
            {
              textEn: "Mine is 14.",
              isBest: false,
              feedbackFa: "مال من چهارده است. — دو شماره شبیه هم شنیده شده‌اند."
            }
          ]
        }
      ]
    },
    pronunciation: {
      focusFa: "به پیوند آواها و تکیه در «fourteen» و «forty» گوش دهید. یک بار آهسته و یک بار در سرعت مکالمه بگویید.",
      reductions: [
        {
          writtenEn: "fourteen",
          spokenLikeEn: "four-TEEN",
          tipFa: "برای رفع ابهام هجای دوم را برجسته کنید."
        },
        {
          writtenEn: "forty",
          spokenLikeEn: "FOR-ty",
          tipFa: "تکیه روی هجای اول است. هر دو عدد را پشت سر هم بگویید."
        }
      ],
      drillSentences: [
        "Yes. I’m here to pick up a box for Lee.",
        "It’s 14. Do you need to see my ID?",
        "That says 40. Mine is 14."
      ]
    },
    roleplay: {
      instructionFa: "ابتدا بدون دیدن پاسخ نمونه به نوبت‌های طرف مقابل جواب دهید. سپس نقش‌ها را عوض کنید و با واژه‌های خودتان به توافق یا جمع‌بندی برسید.",
      roles: [
        {
          id: "a2-12-role-1",
          labelFa: "ساکن ساختمان",
          toneFa: "معمولی",
          scenarioPromptFa: "نقش ساکن ساختمان را بازی کنید. هدف شما تشخیص دو بستهٔ هم‌نام با حداقل اطلاعات است.",
          turns: [
            {
              partnerEn: "Hi. Are you here for a package?",
              hintFa: "برای بردن چیزی آمده‌ام که قبلاً رسیده است.",
              sampleReplyEn: "Yes. I’m here to pick up a box for Lee."
            },
            {
              partnerEn: "I have two boxes for Lee. What’s your unit number?",
              hintFa: "قبل از نشان دادن مدرک، روش تحویل را می‌پرسم.",
              sampleReplyEn: "It’s 14. Do you need to see my ID?"
            },
            {
              partnerEn: "Yes, please. Is this your box?",
              hintFa: "دو شماره شبیه هم شنیده شده‌اند.",
              sampleReplyEn: "That says 40. Mine is 14."
            },
            {
              partnerEn: "Good catch. Here’s the one for 14.",
              hintFa: "خودش است. ممنون!",
              sampleReplyEn: "That’s it. Thank you!"
            }
          ]
        },
        {
          id: "a2-12-role-2",
          labelFa: "مسئول پیشخوان",
          toneFa: "همکارانه",
          scenarioPromptFa: "این بار شما مسئول پیشخوان هستید. گفت‌وگو را با جملهٔ «Hi. Are you here for a package?» آغاز کنید. در پایان راه دیگری پیشنهاد دهید.",
          turns: [
            {
              partnerEn: "Yes. I’m here to pick up a box for Lee.",
              hintFa: "دو جعبه به نام لی دارم. شمارهٔ واحدتان چیست؟",
              sampleReplyEn: "I have two boxes for Lee. What’s your unit number?"
            },
            {
              partnerEn: "It’s 14. Do you need to see my ID?",
              hintFa: "بله، لطفاً. این جعبهٔ شماست؟",
              sampleReplyEn: "Yes, please. Is this your box?"
            },
            {
              partnerEn: "That says 40. Mine is 14.",
              hintFa: "خوب دقت کردید. این هم بستهٔ واحد چهارده.",
              sampleReplyEn: "Good catch. Here’s the one for 14."
            }
          ]
        }
      ]
    },
    independentTask: {
      taskFa: "مسئول تحویل و صاحب بسته باشید. این بار شماره‌های شانزده و شصت اشتباه شده‌اند.",
      targetMinutes: 10,
      checklistFa: [
        "علت مراجعه را گفتم.",
        "تفاوت دو عدد را شنیدنی کردم.",
        "برچسب درست را تأیید کردم."
      ]
    },
    notebookTemplate: {
      situation: "پیشخوان تحویل بسته در ساختمان",
      relationship: "مسئول پیشخوان و ساکن ساختمان",
      goal: "تشخیص دو بستهٔ هم‌نام با حداقل اطلاعات",
      naturalPhrase: "pick up",
      tone: "معمولی",
      nonverbal: "به شماره روی برچسب اشاره کنید و نوشته‌های دیگر را بلند نخوانید.",
      impliedMeaning: "برای بردن چیزی آمده‌ام که قبلاً رسیده است.",
      culturalDifference: "به جای «همان بالایی» شمارهٔ دقیق واحد را بگویید تا نشانی برای هر دو روشن باشد.",
      exceptionsAndDiversity: "بعضی ساختمان‌ها کد تحویل دارند. ابتدا روش همان محل را بپرسید."
    }
  },
  {
    id: "a2-13",
    level: "A2",
    lessonNumber: 13,
    globalNumber: 25,
    subGroupFa: "زندگی روزمره و حل مسئله",
    titleFa: "تغییر ایستگاه اتوبوس",
    titleEn: "The Bus Stop Has Moved",
    culturalThemes: [
      "time-planning",
      "civic-institutions"
    ],
    situation: {
      settingFa: "کنار تابلو ایستگاه موقت در خیابان مِین",
      relationshipFa: "مسافر محلی و مسافری که مسیر را نمی‌شناسد",
      goalFa: "پرسیدن مسیر جایگزین و بازگویی نشانی",
      summaryFa: "خط شش امروز در محل معمول نمی‌ایستد. مسافر برای تشخیص سمت درست خیابان به نشانه نیاز دارد.",
      dialogue: [
        {
          speaker: "Casey",
          roleFa: "مسافر محلی",
          textEn: "Are you waiting for the number six?",
          translationFa: "منتظر خط شش هستید؟"
        },
        {
          speaker: "Jordan",
          roleFa: "مسافری که مسیر را نمی‌شناسد",
          textEn: "Yes. Does it still stop here?",
          translationFa: "بله. هنوز اینجا می‌ایستد؟",
          toneNoteFa: "پرسشی"
        },
        {
          speaker: "Casey",
          roleFa: "مسافر محلی",
          textEn: "Not today. The stop is on King Street.",
          translationFa: "امروز نه. ایستگاه در خیابان کینگ است."
        },
        {
          speaker: "Jordan",
          roleFa: "مسافری که مسیر را نمی‌شناسد",
          textEn: "Which side of the street?",
          translationFa: "کدام طرف خیابان؟",
          toneNoteFa: "کوتاه و روشن"
        },
        {
          speaker: "Casey",
          roleFa: "مسافر محلی",
          textEn: "The side with the library. Are you going downtown?",
          translationFa: "سمت کتابخانه. به مرکز شهر می‌روید؟"
        },
        {
          speaker: "Jordan",
          roleFa: "مسافری که مسیر را نمی‌شناسد",
          textEn: "Yes. So I wait by the library, right?",
          translationFa: "بله. پس کنار کتابخانه منتظر بمانم، درست است؟",
          toneNoteFa: "تأییدی"
        },
        {
          speaker: "Casey",
          roleFa: "مسافر محلی",
          textEn: "Right. Look for the yellow sign.",
          translationFa: "درست است. دنبال تابلوی زرد بگردید."
        },
        {
          speaker: "Jordan",
          roleFa: "مسافری که مسیر را نمی‌شناسد",
          textEn: "Great. Thanks for your help.",
          translationFa: "عالی شد. ممنون از کمکتان."
        }
      ],
      observationQuestionFa: "وقتی جردن می‌گوید «Which side of the street?»، چه انتظاری دارد؟ از جملهٔ قبل یا بعد شاهد بیاورید."
    },
    functionalPhrases: [
      {
        phraseEn: "Does it still stop here?",
        meaningFa: "هنوز اینجا توقف دارد؟",
        toneFa: "پرسشی",
        impliedMeaningFa: "می‌خواهم بدانم اطلاعات قبلی هنوز درست است یا نه.",
        exampleEn: "Yes. Does it still stop here?"
      },
      {
        phraseEn: "Which side of the street?",
        meaningFa: "کدام سمت خیابان؟",
        toneFa: "کوتاه و روشن",
        impliedMeaningFa: "اسم خیابان کافی نیست و به نشانه نیاز دارم.",
        exampleEn: "Which side of the street?"
      },
      {
        phraseEn: "by the library",
        meaningFa: "کنار کتابخانه",
        toneFa: "تأییدی",
        impliedMeaningFa: "می‌خواهم مکان دقیق را دوباره بررسی کنم.",
        exampleEn: "Yes. So I wait by the library, right?"
      }
    ],
    culturalContext: {
      coreNormFa: "در پرسش خیابانی یک سؤال کوتاه و یک نشانهٔ دیدنی معمولاً از توضیح بلند مفیدتر است.",
      expectationsFa: "مقصد را هم بگویید چون اتوبوس‌های دو جهت ممکن است در دو طرف خیابان بایستند.",
      nonverbalFa: "کنار مسیر بایستید تا راه عابران باز بماند.",
      persianContrastFa: "«همین‌جا» در هر دو زبان به جای گوینده بستگی دارد. نام ساختمان از اشارهٔ تنها روشن‌تر است.",
      exceptionsFa: "ممکن است مسافر محلی هم از تغییر مسیر مطمئن نباشد. نوشتهٔ تابلوی موقت را بررسی کنید.",
      quiz: [
        {
          id: "a2-13-response",
          promptEn: "You need a landmark. What do you ask?",
          promptFa: "یک نشانهٔ دیدنی می‌خواهید. چه می‌پرسید؟",
          options: [
            {
              textEn: "Is it next to the library?",
              isBest: true,
              feedbackFa: "مکان را به نشانه وصل می‌کنید."
            },
            {
              textEn: "How much is a ticket?",
              isBest: false,
              feedbackFa: "دربارهٔ قیمت می‌پرسید."
            },
            {
              textEn: "Is the library open?",
              isBest: false,
              feedbackFa: "ساعت کار را می‌پرسید و مکان همچنان مبهم است."
            }
          ]
        },
        {
          id: "a2-13-intent",
          promptEn: "Which expression from the exchange best conveys this intention?",
          promptFa: "کدام عبارت این منظور را می‌رساند؟ «اسم خیابان کافی نیست و به نشانه نیاز دارم.»",
          options: [
            {
              textEn: "Does it still stop here?",
              isBest: false,
              feedbackFa: "هنوز اینجا توقف دارد؟ — می‌خواهم بدانم اطلاعات قبلی هنوز درست است یا نه."
            },
            {
              textEn: "Which side of the street?",
              isBest: true,
              feedbackFa: "کدام سمت خیابان؟ — اسم خیابان کافی نیست و به نشانه نیاز دارم."
            },
            {
              textEn: "by the library",
              isBest: false,
              feedbackFa: "کنار کتابخانه — می‌خواهم مکان دقیق را دوباره بررسی کنم."
            }
          ]
        }
      ]
    },
    pronunciation: {
      focusFa: "به پیوند آواها و تکیه در «stop here» و «look for» گوش دهید. یک بار آهسته و یک بار در سرعت مکالمه بگویید.",
      reductions: [
        {
          writtenEn: "stop here",
          spokenLikeEn: "stop HERE",
          tipFa: "تکیه بر here محل را مشخص می‌کند."
        },
        {
          writtenEn: "look for",
          spokenLikeEn: "LOOK fər",
          tipFa: "در گفتار پیوسته for کوتاه می‌شود."
        }
      ],
      drillSentences: [
        "Yes. Does it still stop here?",
        "Which side of the street?",
        "Yes. So I wait by the library, right?"
      ]
    },
    roleplay: {
      instructionFa: "ابتدا بدون دیدن پاسخ نمونه به نوبت‌های طرف مقابل جواب دهید. سپس نقش‌ها را عوض کنید و با واژه‌های خودتان به توافق یا جمع‌بندی برسید.",
      roles: [
        {
          id: "a2-13-role-1",
          labelFa: "مسافری که مسیر را نمی‌شناسد",
          toneFa: "پرسشی",
          scenarioPromptFa: "نقش مسافری که مسیر را نمی‌شناسد را بازی کنید. هدف شما پرسیدن مسیر جایگزین و بازگویی نشانی است.",
          turns: [
            {
              partnerEn: "Are you waiting for the number six?",
              hintFa: "می‌خواهم بدانم اطلاعات قبلی هنوز درست است یا نه.",
              sampleReplyEn: "Yes. Does it still stop here?"
            },
            {
              partnerEn: "Not today. The stop is on King Street.",
              hintFa: "اسم خیابان کافی نیست و به نشانه نیاز دارم.",
              sampleReplyEn: "Which side of the street?"
            },
            {
              partnerEn: "The side with the library. Are you going downtown?",
              hintFa: "می‌خواهم مکان دقیق را دوباره بررسی کنم.",
              sampleReplyEn: "Yes. So I wait by the library, right?"
            },
            {
              partnerEn: "Right. Look for the yellow sign.",
              hintFa: "عالی شد. ممنون از کمکتان.",
              sampleReplyEn: "Great. Thanks for your help."
            }
          ]
        },
        {
          id: "a2-13-role-2",
          labelFa: "مسافر محلی",
          toneFa: "کوتاه و روشن",
          scenarioPromptFa: "این بار شما مسافر محلی هستید. گفت‌وگو را با جملهٔ «Are you waiting for the number six?» آغاز کنید. در پایان راه دیگری پیشنهاد دهید.",
          turns: [
            {
              partnerEn: "Yes. Does it still stop here?",
              hintFa: "امروز نه. ایستگاه در خیابان کینگ است.",
              sampleReplyEn: "Not today. The stop is on King Street."
            },
            {
              partnerEn: "Which side of the street?",
              hintFa: "سمت کتابخانه. به مرکز شهر می‌روید؟",
              sampleReplyEn: "The side with the library. Are you going downtown?"
            },
            {
              partnerEn: "Yes. So I wait by the library, right?",
              hintFa: "درست است. دنبال تابلوی زرد بگردید.",
              sampleReplyEn: "Right. Look for the yellow sign."
            }
          ]
        }
      ]
    },
    independentTask: {
      taskFa: "ایستگاه کنار بانک به روبه‌روی پارک منتقل شده است. برای همکلاسی‌تان پیام صوتی راهنما بفرستید.",
      targetMinutes: 10,
      checklistFa: [
        "شمارهٔ خط را آوردم.",
        "نشانه و سمت خیابان را گفتم.",
        "محل قبلی را از جدید جدا کردم."
      ]
    },
    notebookTemplate: {
      situation: "کنار تابلو ایستگاه موقت در خیابان مِین",
      relationship: "مسافر محلی و مسافری که مسیر را نمی‌شناسد",
      goal: "پرسیدن مسیر جایگزین و بازگویی نشانی",
      naturalPhrase: "Which side of the street?",
      tone: "کوتاه و روشن",
      nonverbal: "کنار مسیر بایستید تا راه عابران باز بماند.",
      impliedMeaning: "اسم خیابان کافی نیست و به نشانه نیاز دارم.",
      culturalDifference: "«همین‌جا» در هر دو زبان به جای گوینده بستگی دارد. نام ساختمان از اشارهٔ تنها روشن‌تر است.",
      exceptionsAndDiversity: "ممکن است مسافر محلی هم از تغییر مسیر مطمئن نباشد. نوشتهٔ تابلوی موقت را بررسی کنید."
    }
  },
  {
    id: "a2-14",
    level: "A2",
    lessonNumber: 14,
    globalNumber: 26,
    subGroupFa: "زندگی روزمره و حل مسئله",
    titleFa: "درخواست آرام‌تر شدن صدای موسیقی",
    titleEn: "A Quieter Evening Next Door",
    culturalThemes: [
      "politeness",
      "privacy"
    ],
    situation: {
      settingFa: "راهروی ساختمان در یک شب شلوغ",
      relationshipFa: "همسایهٔ میزبان و همسایه‌ای که صبح زود بیدار می‌شود",
      goalFa: "درخواست مشخص دربارهٔ صدا و تأیید نتیجه",
      summaryFa: "موسیقی از دیوار مشترک شنیده می‌شود. همسایه می‌خواهد صبح زود بیدار شود و میزبان می‌خواهد مهمانی ادامه پیدا کند.",
      dialogue: [
        {
          speaker: "Casey",
          roleFa: "همسایهٔ میزبان",
          textEn: "Hi, is everything okay?",
          translationFa: "سلام، همه چیز خوب است؟"
        },
        {
          speaker: "Jordan",
          roleFa: "همسایه‌ای که صبح زود بیدار می‌شود",
          textEn: "Hi. Do you have a minute?",
          translationFa: "سلام. یک دقیقه وقت دارید؟",
          toneNoteFa: "آرام"
        },
        {
          speaker: "Casey",
          roleFa: "همسایهٔ میزبان",
          textEn: "Sure. What’s up?",
          translationFa: "حتماً. چه خبر؟"
        },
        {
          speaker: "Jordan",
          roleFa: "همسایه‌ای که صبح زود بیدار می‌شود",
          textEn: "I get up at five. Could you turn the music down a little?",
          translationFa: "ساعت پنج بیدار می‌شوم. می‌شود صدای موسیقی را کمی کم کنید؟",
          toneNoteFa: "درخواستی"
        },
        {
          speaker: "Casey",
          roleFa: "همسایهٔ میزبان",
          textEn: "Sorry! Is the TV loud too?",
          translationFa: "ببخشید! صدای تلویزیون هم بلند است؟"
        },
        {
          speaker: "Jordan",
          roleFa: "همسایه‌ای که صبح زود بیدار می‌شود",
          textEn: "No, just the music. Thanks for asking.",
          translationFa: "نه، فقط موسیقی. ممنون که پرسیدید.",
          toneNoteFa: "اطمینان‌بخش"
        },
        {
          speaker: "Casey",
          roleFa: "همسایهٔ میزبان",
          textEn: "How’s that? I moved the speaker too.",
          translationFa: "حالا چطور است؟ بلندگو را هم جابه‌جا کردم."
        },
        {
          speaker: "Jordan",
          roleFa: "همسایه‌ای که صبح زود بیدار می‌شود",
          textEn: "Much better. Have a good night!",
          translationFa: "خیلی بهتر شد. شب خوبی داشته باشید!"
        }
      ],
      observationQuestionFa: "وقتی جردن می‌گوید «just the music»، چه انتظاری دارد؟ از جملهٔ قبل یا بعد شاهد بیاورید."
    },
    functionalPhrases: [
      {
        phraseEn: "Do you have a minute?",
        meaningFa: "یک دقیقه وقت دارید؟",
        toneFa: "آرام",
        impliedMeaningFa: "موضوع کوتاهی دارم و برای شروع اجازه می‌گیرم.",
        exampleEn: "Hi. Do you have a minute?"
      },
      {
        phraseEn: "turn the music down",
        meaningFa: "صدای موسیقی را کم کردن",
        toneFa: "درخواستی",
        impliedMeaningFa: "کم کردن صدا کافی است و لازم نیست مهمانی تمام شود.",
        exampleEn: "I get up at five. Could you turn the music down a little?"
      },
      {
        phraseEn: "just the music",
        meaningFa: "فقط موسیقی",
        toneFa: "اطمینان‌بخش",
        impliedMeaningFa: "مشکل را به یک صدا محدود می‌کنم.",
        exampleEn: "No, just the music. Thanks for asking."
      }
    ],
    culturalContext: {
      coreNormFa: "اثر صدا را از قضاوت دربارهٔ همسایه جدا کنید و تغییری عملی بخواهید.",
      expectationsFa: "میان کم کردن صدا و خاموش کردن کامل دستگاه تفاوت بگذارید.",
      nonverbalFa: "با فاصله از در بایستید و پس از درخواست برای پاسخ صبر کنید.",
      persianContrastFa: "در فارسی ممکن است با «شرمنده که مزاحم شدم» شروع کنیم. یک اجازهٔ کوتاه هم می‌تواند همان کار را بکند.",
      exceptionsFa: "اگر گفت‌وگوی حضوری مناسب نیست، یک یادداشت کوتاه یا پیام را انتخاب کنید.",
      quiz: [
        {
          id: "a2-14-response",
          promptEn: "The music is softer now. How do you close?",
          promptFa: "صدا کمتر شده است. چگونه گفت‌وگو را می‌بندید؟",
          options: [
            {
              textEn: "That helps a lot. Thanks!",
              isBest: true,
              feedbackFa: "نتیجهٔ مثبت را تأیید می‌کنید."
            },
            {
              textEn: "You’re always too loud.",
              isBest: false,
              feedbackFa: "به جای نتیجه دربارهٔ شخصیت قضاوت می‌کنید."
            },
            {
              textEn: "Turn the TV off too.",
              isBest: false,
              feedbackFa: "درخواست تازه‌ای می‌آورید که نیازی به آن نبود."
            }
          ]
        },
        {
          id: "a2-14-intent",
          promptEn: "Which expression from the exchange best conveys this intention?",
          promptFa: "کدام عبارت این منظور را می‌رساند؟ «مشکل را به یک صدا محدود می‌کنم.»",
          options: [
            {
              textEn: "Do you have a minute?",
              isBest: false,
              feedbackFa: "یک دقیقه وقت دارید؟ — موضوع کوتاهی دارم و برای شروع اجازه می‌گیرم."
            },
            {
              textEn: "turn the music down",
              isBest: false,
              feedbackFa: "صدای موسیقی را کم کردن — کم کردن صدا کافی است و لازم نیست مهمانی تمام شود."
            },
            {
              textEn: "just the music",
              isBest: true,
              feedbackFa: "فقط موسیقی — مشکل را به یک صدا محدود می‌کنم."
            }
          ]
        }
      ]
    },
    pronunciation: {
      focusFa: "به پیوند آواها و تکیه در «could you» و «get up» گوش دهید. یک بار آهسته و یک بار در سرعت مکالمه بگویید.",
      reductions: [
        {
          writtenEn: "could you",
          spokenLikeEn: "could-ja",
          tipFa: "در گفتار سریع مرز دو واژه نرم می‌شود."
        },
        {
          writtenEn: "get up",
          spokenLikeEn: "get‿up",
          tipFa: "آخر get را بی‌وقفه به up وصل کنید."
        }
      ],
      drillSentences: [
        "Hi. Do you have a minute?",
        "I get up at five. Could you turn the music down a little?",
        "No, just the music. Thanks for asking."
      ]
    },
    roleplay: {
      instructionFa: "ابتدا بدون دیدن پاسخ نمونه به نوبت‌های طرف مقابل جواب دهید. سپس نقش‌ها را عوض کنید و با واژه‌های خودتان به توافق یا جمع‌بندی برسید.",
      roles: [
        {
          id: "a2-14-role-1",
          labelFa: "همسایه‌ای که صبح زود بیدار می‌شود",
          toneFa: "آرام",
          scenarioPromptFa: "نقش همسایه‌ای که صبح زود بیدار می‌شود را بازی کنید. هدف شما درخواست مشخص دربارهٔ صدا و تأیید نتیجه است.",
          turns: [
            {
              partnerEn: "Hi, is everything okay?",
              hintFa: "موضوع کوتاهی دارم و برای شروع اجازه می‌گیرم.",
              sampleReplyEn: "Hi. Do you have a minute?"
            },
            {
              partnerEn: "Sure. What’s up?",
              hintFa: "کم کردن صدا کافی است و لازم نیست مهمانی تمام شود.",
              sampleReplyEn: "I get up at five. Could you turn the music down a little?"
            },
            {
              partnerEn: "Sorry! Is the TV loud too?",
              hintFa: "مشکل را به یک صدا محدود می‌کنم.",
              sampleReplyEn: "No, just the music. Thanks for asking."
            },
            {
              partnerEn: "How’s that? I moved the speaker too.",
              hintFa: "خیلی بهتر شد. شب خوبی داشته باشید!",
              sampleReplyEn: "Much better. Have a good night!"
            }
          ]
        },
        {
          id: "a2-14-role-2",
          labelFa: "همسایهٔ میزبان",
          toneFa: "درخواستی",
          scenarioPromptFa: "این بار شما همسایهٔ میزبان هستید. گفت‌وگو را با جملهٔ «Hi, is everything okay?» آغاز کنید. در پایان راه دیگری پیشنهاد دهید.",
          turns: [
            {
              partnerEn: "Hi. Do you have a minute?",
              hintFa: "حتماً. چه خبر؟",
              sampleReplyEn: "Sure. What’s up?"
            },
            {
              partnerEn: "I get up at five. Could you turn the music down a little?",
              hintFa: "ببخشید! صدای تلویزیون هم بلند است؟",
              sampleReplyEn: "Sorry! Is the TV loud too?"
            },
            {
              partnerEn: "No, just the music. Thanks for asking.",
              hintFa: "حالا چطور است؟ بلندگو را هم جابه‌جا کردم.",
              sampleReplyEn: "How’s that? I moved the speaker too."
            }
          ]
        }
      ]
    },
    independentTask: {
      taskFa: "همسایه‌تان هنگام تماس تصویری شما تمرین گیتار دارد. یک بازهٔ بیست‌دقیقه‌ای پیشنهاد دهید و راه دیگری هم بپذیرید.",
      targetMinutes: 10,
      checklistFa: [
        "زمان دقیق گفتم.",
        "درخواستم عملی بود.",
        "نتیجه را تأیید کردم."
      ]
    },
    notebookTemplate: {
      situation: "راهروی ساختمان در یک شب شلوغ",
      relationship: "همسایهٔ میزبان و همسایه‌ای که صبح زود بیدار می‌شود",
      goal: "درخواست مشخص دربارهٔ صدا و تأیید نتیجه",
      naturalPhrase: "just the music",
      tone: "اطمینان‌بخش",
      nonverbal: "با فاصله از در بایستید و پس از درخواست برای پاسخ صبر کنید.",
      impliedMeaning: "مشکل را به یک صدا محدود می‌کنم.",
      culturalDifference: "در فارسی ممکن است با «شرمنده که مزاحم شدم» شروع کنیم. یک اجازهٔ کوتاه هم می‌تواند همان کار را بکند.",
      exceptionsAndDiversity: "اگر گفت‌وگوی حضوری مناسب نیست، یک یادداشت کوتاه یا پیام را انتخاب کنید."
    }
  },
];

export const A2_CAPSTONE: CultureCapstoneProject = {
  "id": "a2-capstone",
  "level": "A2",
  "titleFa": "یک هفته در محلهٔ تازه",
  "titleEn": "A Week in a New Neighborhood",
  "summaryFa": "در شش گفت‌وگوی کوتاه برای کارهای هفته برنامه بریزید. در هر مکالمه یک جزئیات را دوباره بررسی کنید.",
  "durationFa": "۲۰ تا ۳۰ دقیقه",
  "scenarios": [
    {
      "id": "a2-cap-01",
      "titleFa": "خرید برای خانه",
      "settingFa": "فروشگاه نزدیک خانه",
      "rolesFa": "مشتری و فروشنده",
      "keyExpressionsEn": [
        "Excuse me, where can I find the rice?",
        "How much is this bag?"
      ],
      "culturalFocusFa": "شروع مؤدبانه و درخواست روشن",
      "promptFa": "جای برنج را بپرسید. قیمت دو بسته را مقایسه کنید و بگویید کدام را می‌خواهید."
    },
    {
      "id": "a2-cap-02",
      "titleFa": "وقت گرفتن",
      "settingFa": "پذیرش یک درمانگاه فرضی",
      "rolesFa": "مراجع و مسئول پذیرش",
      "keyExpressionsEn": [
        "Is there an opening on Monday?",
        "Did you say ten fifteen?"
      ],
      "culturalFocusFa": "پرسیدن دوبارهٔ ساعت بدون خجالت",
      "promptFa": "وقت صبح بخواهید. اگر نوبت پر است، زمان دیگری بگیرید و روز و ساعت را تکرار کنید."
    },
    {
      "id": "a2-cap-03",
      "titleFa": "پیام تلفنی",
      "settingFa": "پست صوتی کتابخانه",
      "rolesFa": "عضو و کتابدار",
      "keyExpressionsEn": [
        "This is Sam calling about a book.",
        "Could you call me back?"
      ],
      "culturalFocusFa": "پیام کوتاه با دلیل تماس مشخص",
      "promptFa": "برای تمدید یک کتاب پیام بگذارید و راه تماس ساختگی بدهید. سپس در نقش کتابدار جواب دهید."
    },
    {
      "id": "a2-cap-04",
      "titleFa": "دعوت به شام",
      "settingFa": "گفت‌وگو با همسایه",
      "rolesFa": "مهمان و میزبان",
      "keyExpressionsEn": [
        "Thanks for inviting me!",
        "Can I bring anything?"
      ],
      "culturalFocusFa": "هماهنگی پیش از مهمانی",
      "promptFa": "دعوت پنجشنبه را بپذیرید، ساعت را بپرسید و پیشنهاد کنید چیزی بیاورید."
    },
    {
      "id": "a2-cap-05",
      "titleFa": "تغییر شیفت",
      "settingFa": "کافهٔ محل کار",
      "rolesFa": "دو همکار",
      "keyExpressionsEn": [
        "Could we swap shifts on Friday?",
        "No problem if you can’t."
      ],
      "culturalFocusFa": "آزاد گذاشتن طرف مقابل برای رد درخواست",
      "promptFa": "درخواست جابه‌جایی شیفت کنید. همکار نمی‌تواند. از او تشکر کنید و راه دیگری پیشنهاد دهید."
    },
    {
      "id": "a2-cap-06",
      "titleFa": "تعویض خرید",
      "settingFa": "پیشخوان خدمات مشتریان",
      "rolesFa": "خریدار و کارمند",
      "keyExpressionsEn": [
        "I bought this yesterday.",
        "Could I exchange it for a smaller one?"
      ],
      "culturalFocusFa": "تمرکز روی راه‌حل",
      "promptFa": "توضیح دهید چرا پیراهن اندازه نیست. دربارهٔ تعویض بپرسید و نتیجه را تأیید کنید."
    }
  ],
  "checklistFa": [
    "در هر مکالمه هدفم را گفتم.",
    "روز، قیمت یا ساعت را دوباره بررسی کردم.",
    "مؤدبانه تشکر و خداحافظی کردم."
  ]
};
