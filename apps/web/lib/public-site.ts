import type { Metadata } from "next";

export type PublicLocale = "fa" | "en";

export const BRAND_MOTTO = "A new door to your English";
export const LEGAL_POLICY_VERSION = "2026-11-27-v1";

export const PUBLIC_BASE_URL = (
  process.env.ENDOORA_PUBLIC_URL ?? "https://endoora.ir"
).replace(/\/$/, "");

export const LAUNCH_PLAN = {
  name: "Premium",
  durationDays: 90,
  displayPriceFa: "۴۲۰٬۰۰۰ تومان",
  displayPriceEn: "420,000 toman",
  noteFa: "قیمت اولیه برای دوره راه‌اندازی است و از بخش مدیریت سیستم قابل تنظیم است.",
  noteEn: "This is the launch-plan display price, centrally managed through administrator configuration.",
} as const;

export async function getLaunchPricingPlan(): Promise<{
  name: string;
  durationDays: number;
  displayPriceFa: string;
  displayPriceEn: string;
  noteFa: string;
  noteEn: string;
}> {
  try {
    const res = await fetch(`${PUBLIC_BASE_URL}/api/marketplace/plans/`, {
      next: { revalidate: 60 },
    });
    if (res.ok) {
      const data = await res.json();
      if (data.plans && data.plans.length > 0) {
        const p = data.plans[0];
        const num = Number(p.price_toman_number || p.price_toman);
        return {
          name: p.name_fa || LAUNCH_PLAN.name,
          durationDays: p.duration_days || LAUNCH_PLAN.durationDays,
          displayPriceFa: `${num.toLocaleString("fa-IR")} تومان`,
          displayPriceEn: `${num.toLocaleString("en-US")} toman`,
          noteFa: p.note_fa || LAUNCH_PLAN.noteFa,
          noteEn: p.note_en || LAUNCH_PLAN.noteEn,
        };
      }
    }
  } catch {
    // Fallback to static baseline if offline or during build
  }
  return LAUNCH_PLAN;
}

export type PublicPageKey =
  | "how-it-works"
  | "placement"
  | "teachers"
  | "classes"
  | "learn"
  | "skills"
  | "ielts"
  | "culture"
  | "resources"
  | "pricing"
  | "help"
  | "about"
  | "contact"
  | "status";

export type FeatureKey =
  | "learner-twin"
  | "daily-mission"
  | "mistake-genome"
  | "writing-mentor"
  | "roleplay-voice"
  | "teachers-classes"
  | "ielts-practice"
  | "premium";

export type LegalKey =
  | "privacy"
  | "terms"
  | "accessibility"
  | "refund"
  | "ai-limitations"
  | "copyright";

type CopyBlock = {
  eyebrow: string;
  title: string;
  summary: string;
  sections: Array<{ title: string; body: string }>;
};

type Localized<T> = Record<PublicLocale, T>;

export const homeCopy: Localized<{
  heroTitle: string;
  heroSummary: string;
  placementCta: string;
  startCta: string;
  trustTitle: string;
  trustBody: string;
  loopTitle: string;
  loopSteps: string[];
  featureTitle: string;
  waitlistTitle: string;
  waitlistBody: string;
}> = {
  fa: {
    heroTitle: "مسیر یادگیری انگلیسی، متصل و شخصی‌سازی‌شده",
    heroSummary:
      "Endoora برای زبان‌آموز ایرانی طراحی می‌شود: تعیین سطح، برنامه شخصی، تمرین روزانه، تحلیل اشتباه‌ها، ارتباط با مدرس و سنجش پیشرفت در یک مسیر واحد.",
    placementCta: "آشنایی با تعیین سطح",
    startCta: "شروع مسیر یادگیری",
    trustTitle: "اعتماد قبل از هیجان",
    trustBody:
      "Endoora نتیجه یا نمره رسمی IELTS/CEFR را تضمین نمی‌کند. قابلیت‌های هوش مصنوعی با محدودیت‌های روشن، شواهد قابل بررسی و امکان بازخورد انسانی ارائه می‌شوند.",
    loopTitle: "چرخه اصلی Endoora",
    loopSteps: [
      "۱. ورود و هدف‌گذاری آموزشی",
      "۲. آزمون تعیین سطح ۶ مهارتی",
      "۳. کارنامه تحلیلی CEFR",
      "۴. مسیر اختصاصی و کتاب آموزشی",
      "۵. ثبت‌نام در کلاس آنلاین زنده",
      "۶. ماموریت روزانه انطباقی (تکلیف + SRS)",
      "۷. آزمایشگاه‌های تمرین عمیق AI",
    ],
    featureTitle: "قابلیت‌های اصلی که به همین چرخه وصل می‌شوند",
    waitlistTitle: "برای شروع نسخه اولیه خبرم کن",
    waitlistBody:
      "ایمیل شما فقط برای اطلاع‌رسانی پیش‌راه‌اندازی Endoora استفاده می‌شود. هیچ ابزار تحلیل اختیاری قبل از رضایت شما فعال نیست.",
  },
  en: {
    heroTitle: "A connected, personalized path to better English",
    heroSummary:
      "Endoora is being built for Iranian English learners: placement, a personal plan, daily practice, mistake evidence, qualified teachers, and progress measurement in one connected loop.",
    placementCta: "Explore placement",
    startCta: "Start the learning path",
    trustTitle: "Trust before hype",
    trustBody:
      "Endoora does not guarantee official IELTS or CEFR outcomes. AI features are presented with explicit limitations, inspectable evidence, and human-review foundations where appropriate.",
    loopTitle: "The Endoora learning loop",
    loopSteps: [
      "1. Onboarding & Goal Profiling",
      "2. 6-Skill Diagnostic Placement",
      "3. CEFR Diagnostic Report",
      "4. Personalized Path & Textbook Mapping",
      "5. Live Online Class Enrollment",
      "6. Adaptive Daily Mission (Homework + SRS)",
      "7. AI Labs & Deep Practice",
    ],
    featureTitle: "Core features connected to the same loop",
    waitlistTitle: "Tell me when early access opens",
    waitlistBody:
      "Your email is used only for Endoora prelaunch updates. No optional third-party analytics are activated before consent.",
  },
};

export const publicPages: Record<PublicPageKey, Localized<CopyBlock>> = {
  "how-it-works": {
    fa: {
      eyebrow: "چطور کار می‌کند",
      title: "چرخه ۷ مرحله‌ای یادگیری Endoora: از شناخت دقیق تا تسلط کامل",
      summary: "Endoora فرآیند یادگیری زبان انگلیسی را در یک چرخه پیوسته و هوشمند متحد کرده است: ارزیابی، نقشه راه با کتاب‌های استاندارد، کلاس زنده تعاملی، تمرین روزانه اولویت‌دار و آزمایشگاه‌های عمیق هوش مصنوعی.",
      sections: [
        {
          title: "۱. ورود و هدف‌گذاری آموزشی (Onboarding & Profiling)",
          body: "شناخت رده سنی (خردسال ۴-۷، کودک و نوجوان ۸-۱۲، بزرگسال) و هدف اصلی یادگیری (مکالمه عمومی، آزمون‌های بین‌المللی آیلتس/تافل یا مهاجرت) برای شخصی‌سازی از نخستین قدم.",
        },
        {
          title: "۲. آزمون جامع تعیین سطح ۶ مهارتی (6-Skill Placement)",
          body: "ارزیابی چندبُعدی و تطبیقی در مهارت‌های دستور زبان، واژگان، خواندن، شنیداری، گفتاری و نگارش بدون حدس و بدون داده ساختگی.",
        },
        {
          title: "۳. گزارش تحلیلی سطح و کارنامه CEFR (Diagnostic Report)",
          body: "ارائه نمودار تحلیلی نقاط قوت و نیاز به رشد بر مبنای تراز استاندارد بین‌المللی CEFR از مبتدی (A1) تا پیشرفته (C2).",
        },
        {
          title: "۴. مسیر اختصاصی و انتخاب خودکار کتاب آموزشی (Personalized Path & Books)",
          body: "سیستم بر اساس سطح دقیق زبان‌آموز، معتبرترین کتاب درسی استاندارد را اختصاص می‌دهد (American English File Starter تا 5، Family & Friends، Oxford Discover یا منابع تخصصی Cambridge IELTS و Barron's TOEFL) و نمودار مسیر پیشرفت، سرفصل‌ها، گرامر و اهداف مکالمه را نمایش می‌دهد.",
        },
        {
          title: "۵. ثبت‌نام در کلاس آنلاین زنده و اتصال به مدرس (Live Class Enrollment)",
          body: "زبان‌آموز روزها و سانس‌های زمانی آزاد خود و فرمت ترجیحی (انفرادی خصوصی یا گروهی تا ۳ همکلاسی، حداکثر ۴ نفر) را ثبت می‌کند. درخواست به استخر کلاس‌های داشبورد مدرسان ارسال شده و گروه‌های همسطح به‌طور هوشمند تشکیل می‌شوند. مدرس پس از هر جلسه، گزارش تدریس و تکالیف را ثبت می‌کند.",
        },
        {
          title: "۶. ماموریت روزانه انطباقی (Adaptive Daily Mission)",
          body: "تمرین روزانه کوتاه و متمرکز که اولویت اول آن تکالیف کلاسی محول‌شده توسط مدرس در جلسه آنلاین اخیر است، همراه با مرور فاصله‌دار واژگان جدید با الگوریتم SRS.",
        },
        {
          title: "۷. آزمایشگاه‌های هوش مصنوعی و تمرین عمیق (AI Labs & Deep Practice)",
          body: "تمرین نامحدود در مربی نگارش هوشمند (Writing Mentor)، آزمایشگاه صوت و تلفظ (Voice Lab)، شبیه‌ساز مکالمه زنده (AI Roleplay) و تمرین بر اساس ژنوم اشتباهات پرتکرار (Mistake Genome).",
        },
      ],
    },
    en: {
      eyebrow: "How it works",
      title: "The 7-Step Endoora Learning Loop: From Diagnostics to Mastery",
      summary: "Endoora integrates English learning into a unified, evidence-based loop: diagnostic placement, automated textbook mapping, live interactive classes, prioritized daily missions, and AI-powered practice labs.",
      sections: [
        {
          title: "1. Onboarding & Goal Profiling",
          body: "Establish learner age brackets (young learners 4–7, 8–12, or adult) and core goals (General English, IELTS, TOEFL, or migration) to calibrate the roadmap from day one.",
        },
        {
          title: "2. 6-Skill Diagnostic Placement Test",
          body: "Adaptive evaluation spanning Grammar, Vocabulary, Reading, Listening, Speaking, and Writing without synthetic score guesswork.",
        },
        {
          title: "3. Placement Analysis & CEFR Diagnostic Report",
          body: "Detailed radar skill breakdown benchmarked against the international CEFR standard from Beginner (A1) to Advanced (C2).",
        },
        {
          title: "4. Personalized Path & Automated Textbook Mapping",
          body: "The engine automatically maps the learner's diagnosed level to standard coursebooks (American English File Starter to 5, Family & Friends, Oxford Discover, or Cambridge IELTS/Barron's TOEFL) and generates dynamic graphs of present and future milestones.",
        },
        {
          title: "5. Live Online Class Enrollment & Teacher Matching",
          body: "Learners select weekly availability and preferred class format (1-on-1 private or group with up to 3 classmates, max 4 students). Requests appear in the teacher pool where smart cohorts cluster and teachers log lessons and homework.",
        },
        {
          title: "6. Adaptive Daily Mission",
          body: "Daily bite-sized learning rhythm prioritizing the live teacher's homework from the latest session, integrated with spaced-repetition (SRS) vocabulary consolidation.",
        },
        {
          title: "7. AI Labs & Deep Practice",
          body: "Unbounded interactive practice in the AI Writing Mentor, Voice & Pronunciation Lab, situational AI Roleplay, and Mistake Genome drills.",
        },
      ],
    },
  },
  placement: {
    fa: {
      eyebrow: "تعیین سطح",
      title: "برآورد شفاف سطح، نه ادعای مدرک رسمی",
      summary: "هسته تعیین سطح ایندورا با رویکرد چندمرحله‌ای، شواهد مهارت‌ها و میزان اطمینان برآورد را به صورت شفاف و زنده ارائه می‌دهد.",
      sections: [
        { title: "مهارت‌های چندگانه", body: "گرامر، واژگان، خواندن، شنیدن و تعامل متنی بررسی می‌شوند؛ صدا اختیاری خواهد بود." },
        { title: "قابل ادامه", body: "پاسخ‌ها ذخیره می‌شوند تا قطع اینترنت یا تازه‌سازی صفحه باعث از دست رفتن مسیر نشود." },
        { title: "گزارش توضیح‌پذیر", body: "قدرت‌ها، ضعف‌ها، تعداد شواهد و محدودیت‌های برآورد کنار نتیجه نشان داده می‌شوند." },
      ],
    },
    en: {
      eyebrow: "Placement",
      title: "A transparent level estimate, not an official certificate",
      summary: "Endoora's multi-stage placement engine assesses skills interactively and reports evidence, skill coverage, and confidence levels alongside your estimate.",
      sections: [
        { title: "Multiple skills", body: "Grammar, vocabulary, reading, listening, and text interaction are covered; voice evidence remains optional." },
        { title: "Resumable", body: "Answers are saved so refreshes and weak connections do not destroy progress." },
        { title: "Explainable report", body: "Strengths, weaknesses, evidence counts, and limitations appear next to the result." },
      ],
    },
  },
  teachers: {
    fa: {
      eyebrow: "مدرس‌ها",
      title: "انتخاب مدرس با اطلاعات قابل اعتماد",
      summary: "پروفایل و فرایند تأیید مدرس در فاز Marketplace ساخته می‌شود؛ اطلاعات هویتی خصوصی باقی می‌ماند.",
      sections: [
        { title: "پروفایل بررسی‌شده", body: "تخصص، تجربه، زبان‌ها، محدوده خدمت و وضعیت تأیید به شکل قابل فهم نمایش داده می‌شود." },
        { title: "حریم خصوصی", body: "مدارک تأیید عمومی نمی‌شوند و مدرس فقط به شواهد آموزشی مجاز دسترسی خواهد داشت." },
        { title: "نظر معتبر", body: "بازخورد فقط پس از تعامل واجد شرایط ثبت می‌شود تا خودامتیازدهی و نظر جعلی محدود شود." },
      ],
    },
    en: {
      eyebrow: "Teachers",
      title: "Choose a teacher using relevant trust signals",
      summary: "Teacher profiles and verification are built later in the marketplace phase; identity documents remain private.",
      sections: [
        { title: "Reviewed profile", body: "Specialties, experience, languages, service area, and verification status are shown clearly." },
        { title: "Privacy", body: "Verification documents are not public and teachers only receive authorized learning evidence." },
        { title: "Eligible reviews", body: "Reviews require an eligible completed interaction to reduce fake or self-authored ratings." },
      ],
    },
  },
  classes: {
    fa: {
      eyebrow: "کلاس‌ها",
      title: "کلاس‌های کوچک با ظرفیت و وضعیت روشن",
      summary: "کلاس‌های گروهی با ظرفیت محدود، درخواست مهمان، لیست انتظار هوشمند و ثبت‌نام شفاف تحت نظارت آموزشی.",
      sections: [
        { title: "ظرفیت محدود", body: "کلاس‌ها برای ۱ تا ۶ زبان‌آموز، با برنامه، پیش‌نیاز و ظرفیت شفاف طراحی می‌شوند." },
        { title: "ثبت‌نام امن", body: "ظرفیت و وضعیت پرداخت/تأیید روی سرور کنترل می‌شوند، نه فقط در رابط کاربری." },
        { title: "قوانین روشن", body: "شرایط حضور، لغو، لیست انتظار و درخواست مهمان قبل از تأیید نمایش داده می‌شوند." },
      ],
    },
    en: {
      eyebrow: "Classes",
      title: "Small classes with explicit capacity and state",
      summary: "Small group classes with explicit capacity, scheduling, waitlists, and guided enrollments.",
      sections: [
        { title: "Limited capacity", body: "Classes are designed for 1–6 learners with clear schedules, prerequisites, and capacity." },
        { title: "Safe enrollment", body: "Capacity and payment/approval state are enforced server-side, not only in the UI." },
        { title: "Clear rules", body: "Attendance, cancellation, waitlist, and guest-request rules are shown before confirmation." },
      ],
    },
  },
  learn: {
    fa: {
      eyebrow: "یادگیری",
      title: "محتوای اصلی و مجاز برای شش مهارت",
      summary: "درس‌ها، دوره‌ها و منابع باید اصل، دارای مجوز یا در مالکیت عمومی باشند و به هدف‌های آموزشی ثابت متصل شوند.",
      sections: [
        { title: "مسیر شخصی", body: "محتوا فقط فهرست نمی‌شود؛ بعداً به مسیر، مأموریت و شواهد پیشرفت متصل خواهد شد." },
        { title: "حقوق محتوا", body: "منبع، مالک حقوق و نوع مجوز برای دارایی‌های آموزشی ثبت می‌شود." },
        { title: "دسترسی", body: "متن فارسی RTL و محتوای آموزشی انگلیسی LTR جدا و خوانا باقی می‌مانند." },
      ],
    },
    en: {
      eyebrow: "Learn",
      title: "Original and licensed learning across six skills",
      summary: "Lessons, courses, and resources must be original, licensed, or public-domain and linked to stable learning objectives.",
      sections: [
        { title: "Personal path", body: "Content is not just catalogued; it later connects to paths, missions, and learning evidence." },
        { title: "Content rights", body: "Source, rights owner, and license type are recorded for educational assets." },
        { title: "Readable directions", body: "Persian RTL interface and English LTR learning content remain clearly isolated." },
      ],
    },
  },
  skills: {
    fa: { eyebrow: "مهارت‌ها", title: "شش مهارت، یک نقشه یادگیری", summary: "Listening، Speaking، Reading، Writing، Grammar و Vocabulary به هدف‌های CEFR و تمرین واقعی متصل می‌شوند.", sections: [
      { title: "هدف‌های پایدار", body: "شناسه‌های فنی مستقل از ترجمه هستند تا محتوا و گزارش‌ها با تغییر متن نشکنند." },
      { title: "تمرین متنوع", body: "تمرین‌ها می‌توانند چندگزینه‌ای، جای‌خالی، مرتب‌سازی، پاسخ کوتاه، نوشتن و نقش‌آفرینی باشند." },
      { title: "پیشرفت مبتنی بر شواهد", body: "نمودار یا امتیاز بدون داده واقعی نمایش داده نخواهد شد." },
    ]},
    en: { eyebrow: "Skills", title: "Six skills, one learning map", summary: "Listening, Speaking, Reading, Writing, Grammar, and Vocabulary connect to CEFR-informed objectives and real practice.", sections: [
      { title: "Stable objectives", body: "Machine identifiers remain independent from translations so content and reports stay linked." },
      { title: "Varied practice", body: "Exercises can include MCQ, gaps, ordering, short answers, writing, and roleplay." },
      { title: "Evidence-backed progress", body: "No decorative score or chart is shown without real evidence." },
    ]},
  },
  ielts: {
    fa: {
      eyebrow: "IELTS",
      title: "تمرین شبیه‌سازی‌شده با محتوای اصل و برآورد شفاف",
      summary: "Endoora محتوای کتاب‌های تجاری IELTS را کپی نمی‌کند و برآورد AI را نمره رسمی ممتحن معرفی نخواهد کرد.",
      sections: [
        { title: "Listening و Reading", body: "ساختار زمان‌دار و نمره‌دهی عینی در صورت امکان، با محتوای اصل یا مجاز." },
        { title: "Writing و Speaking", body: "بازخورد AI به شکل بازه، معیار و شواهد ارائه می‌شود و محدودیت‌ها کنار آن می‌آید." },
        { title: "تمرین هدفمند بعدی", body: "الگوهای تأییدشده به تمرین بعدی و Mistake Genome وصل می‌شوند." },
      ],
    },
    en: {
      eyebrow: "IELTS",
      title: "Original simulations with transparent AI estimates",
      summary: "Endoora will not copy commercial IELTS books and will never present AI estimates as official examiner scores.",
      sections: [
        { title: "Listening and Reading", body: "Timed simulation and objective scoring where possible, using original or licensed material." },
        { title: "Writing and Speaking", body: "AI feedback is shown as a range with criteria, evidence, and limitations." },
        { title: "Targeted follow-up", body: "Approved patterns connect to the next practice task and Mistake Genome." },
      ],
    },
  },
  culture: {
    fa: { eyebrow: "فرهنگ و وبلاگ", title: "محتوای فرهنگی برای یادگیری، نه پر کردن سایت", summary: "مقاله‌های فرهنگی باید به هدف آموزشی، منبع و وضعیت حقوق محتوا متصل باشند.", sections: [
      { title: "اصل یا مجاز", body: "محتوا از منابع تجاری بدون اجازه کپی نمی‌شود." },
      { title: "قابل جست‌وجو", body: "مقاله‌ها بعداً با سطح، موضوع و مهارت برچسب‌گذاری می‌شوند." },
      { title: "کاربرد آموزشی", body: "هر مطلب باید امکان تمرین یا اقدام بعدی معنادار داشته باشد." },
    ]},
    en: { eyebrow: "Culture & blog", title: "Cultural content that serves learning", summary: "Culture articles connect to learning goals, sources, and rights metadata instead of simply filling a blog.", sections: [
      { title: "Original or licensed", body: "Commercial material is not copied without permission." },
      { title: "Discoverable", body: "Articles later receive level, topic, and skill metadata." },
      { title: "Learning purpose", body: "Each article should lead to a meaningful practice or next action." },
    ]},
  },
  resources: {
    fa: { eyebrow: "منابع", title: "منابع آموزشی و طرح درس با حقوق روشن", summary: "منابع مدرس و زبان‌آموز با متادیتای مجوز، دسترسی و گزارش تخلف ساخته می‌شوند.", sections: [
      { title: "حقوق و مالکیت", body: "بارگذاری‌کننده باید وضعیت مالکیت یا مجوز را مشخص کند." },
      { title: "دسترسی‌پذیری", body: "فایل‌ها و رسانه‌ها باید متن جایگزین، کپشن یا ترنسکریپت لازم را داشته باشند." },
      { title: "بازبینی", body: "انتشار عمومی از مسیر بررسی محتوا عبور می‌کند." },
    ]},
    en: { eyebrow: "Resources", title: "Teaching resources with explicit rights", summary: "Teacher and learner resources are built with licensing metadata, accessibility fields, and reporting controls.", sections: [
      { title: "Rights", body: "Uploaders must identify ownership or permission status." },
      { title: "Accessibility", body: "Files and media require suitable alt text, captions, or transcripts." },
      { title: "Review", body: "Public publication goes through a content-review workflow." },
    ]},
  },
  pricing: {
    fa: { eyebrow: "قیمت", title: "Premium ساده و شفاف", summary: "برنامه عرضه Premium برای ۹۰ روز و دسترسی عادیِ نامحدود به قابلیت‌های AI طراحی شده است؛ محدودیت منصفانه ضدسوءاستفاده باقی می‌ماند.", sections: [
      { title: "قیمت‌گذاری شفاف", body: "اطلاعات اشتراک و قیمت‌ها به صورت متمرکز و امن از طریق مدیریت سیستم تنظیم می‌شوند." },
      { title: "مصرف منصفانه", body: "نامحدود به معنی استفاده آموزشی عادی است، نه خودکارسازی سوءاستفاده یا مصرف بی‌حد سرویس‌دهنده." },
      { title: "پرداخت امن", body: "فعال‌سازی دسترسی فقط بعد از تأیید سرور-به-سرور ZarinPal در فاز پرداخت انجام می‌شود." },
    ]},
    en: { eyebrow: "Pricing", title: "A simple, transparent Premium plan", summary: "The launch Premium plan is designed for 90 days with unlimited normal-use AI access, while fair-use and abuse controls remain in place.", sections: [
      { title: "One price source", body: "Price and entitlement rules are managed through a centralized source rather than repeating in components or payment code." },
      { title: "Fair use", body: "Unlimited means normal educational use, not automated abuse or unbounded provider spend." },
      { title: "Verified payment", body: "Access is granted only after server-to-server ZarinPal verification in the payment phase." },
    ]},
  },
  help: {
    fa: { eyebrow: "راهنما", title: "پاسخ کوتاه، مسیر پشتیبانی روشن", summary: "مرکز راهنما ابتدا بر سوال‌های واقعی محصول تکیه می‌کند و پشتیبانی AI فقط از دانش تأییدشده پاسخ می‌دهد.", sections: [
      { title: "سوال‌های متداول", body: "پاسخ‌ها باید کوتاه، قابل جست‌وجو و دارای مالک محتوا باشند." },
      { title: "ارجاع انسانی", body: "موضوع‌های مالی، امنیتی و حساس امکان ارجاع به پشتیبانی انسانی خواهند داشت." },
      { title: "حریم خصوصی", body: "پشتیبانی به داده‌ای بیشتر از نیاز پرونده دسترسی نخواهد داشت." },
    ]},
    en: { eyebrow: "Help", title: "Concise answers with a clear support path", summary: "Help content starts from approved product knowledge; AI support is constrained to reviewed information.", sections: [
      { title: "FAQ", body: "Answers remain short, searchable, and content-owned." },
      { title: "Human escalation", body: "Financial, security, and sensitive cases can move to human support." },
      { title: "Privacy", body: "Support receives no more user data than the case requires." },
    ]},
  },
  about: {
    fa: { eyebrow: "درباره Endoora", title: "یک سیستم یادگیری متصل برای زبان‌آموز ایرانی", summary: "ماموریت Endoora ایجاد وابستگی سالم به چرخه یادگیری مفید است، نه افزایش تعداد قابلیت‌ها.", sections: [
      { title: "برای ایران", body: "رابط پیش‌فرض فارسی و RTL است و تصمیم‌های پرداخت، پیامک و زیرساخت باید از ایران قابل استفاده باشند." },
      { title: "برای یادگیری", body: "هر قابلیت اصلی باید یکی از حلقه‌های ارزیابی، تمرین، مدرس یا پیشرفت را تقویت کند." },
      { title: "برای اعتماد", body: "ادعاهای رسمی، گواهی و دقت علمی بدون اعتبارسنجی منتشر نمی‌شوند." },
    ]},
    en: { eyebrow: "About Endoora", title: "A connected learning system for Iranian learners", summary: "Endoora optimizes for a useful learning loop, not for feature count.", sections: [
      { title: "Built for Iran", body: "Persian RTL is the default and payment, SMS, and infrastructure choices must remain usable from Iran." },
      { title: "Built for learning", body: "Each major capability strengthens assessment, practice, teacher, or progress loops." },
      { title: "Built for trust", body: "Official claims, certificates, and scientific-accuracy claims are not published without validation." },
    ]},
  },
  contact: {
    fa: { eyebrow: "تماس", title: "مسیر تماس و پشتیبانی", summary: "کانال‌های پشتیبانی نهایی در فاز عملیات منتشر می‌شوند. تا آن زمان هیچ شماره یا ایمیل ساختگی نمایش داده نمی‌شود.", sections: [
      { title: "پشتیبانی حساب", body: "بازیابی حساب، مدیریت نشست‌ها و امنیت ورود با استانداردهای امنیتی هدایت می‌شوند." },
      { title: "پشتیبانی پرداخت", body: "پس از اتصال پرداخت، وضعیت سفارش و پیگیری از داده تأییدشده نمایش داده می‌شود." },
      { title: "گزارش محتوا", body: "مسیر گزارش نقض کپی‌رایت و محتوای نامناسب در فاز جامعه/عملیات تکمیل می‌شود." },
    ]},
    en: { eyebrow: "Contact", title: "A clear contact and support path", summary: "Final support channels are published during operations setup. No fake phone number or email is shown in the meantime.", sections: [
      { title: "Account support", body: "Account recovery, active sessions, and credential security are fully supported." },
      { title: "Payment support", body: "Once payments exist, order state and follow-up come from verified transaction data." },
      { title: "Content reports", body: "Copyright and safety reporting mature in the community/operations phase." },
    ]},
  },
  status: {
    fa: { eyebrow: "وضعیت سرویس", title: "وضعیت فعلی Endoora", summary: "این پلتفرم در حال توسعه و راه‌اندازی پیوسته است و بخش‌های آن به مرور در دسترس قرار می‌گیرند.", sections: [
      { title: "وب عمومی", body: "پوسته عمومی و پایه‌های استاندارد موتورهای جست‌وجو فعال و تأیید شده‌اند." },
      { title: "حساب کاربری", body: "سیستم احراز هویت، ورود و پروفایل‌های کاربری فعال است." },
      { title: "پرداخت", body: "پرداخت زنده پس از تأیید درگاه رسمی و استانداردهای ارتباطی امن فعال می‌شود." },
    ]},
    en: { eyebrow: "Service status", title: "Current Endoora status", summary: "Endoora is rolling out features through continuous testing and verification.", sections: [
      { title: "Public web", body: "The public marketing shell and search foundation are active and verified." },
      { title: "Accounts", body: "Authentication, user onboarding, and profile systems are operational." },
      { title: "Payments", body: "Live transactions open once payment provider and secure callback verification pass." },
    ]},
  },
};

export const featurePages: Record<FeatureKey, Localized<CopyBlock>> = {
  "learner-twin": {
    fa: { eyebrow: "Validated Beta", title: "Learner Twin توضیح‌پذیر", summary: "یک مدل یادگیرنده که فقط از شواهد آموزشی تأییدشده تغذیه می‌شود و کاربر می‌تواند آن را ببیند، اصلاح کند یا بازنشانی کند.", sections: [
      { title: "شواهد، نه حدس شخصیت", body: "مهارت، واژگان، الگوهای اشتباه و ترجیحات آموزشی ثبت می‌شوند؛ نه تشخیص شخصیت یا سلامت." },
      { title: "تاریخچه", body: "Snapshotها تغییرات را در زمان قابل مشاهده می‌کنند." },
      { title: "کنترل کاربر", body: "کاربر می‌تواند ادعاهای کم‌شواهد را بررسی، اصلاح یا حذف کند." },
    ]},
    en: { eyebrow: "Validated Beta", title: "An explainable Learner Twin", summary: "A learner model fed only by approved educational evidence that users can inspect, correct, or reset.", sections: [
      { title: "Evidence, not personality guesses", body: "Skills, vocabulary, mistake patterns, and learning preferences are tracked—not personality or health diagnoses." },
      { title: "History", body: "Snapshots make changes over time inspectable." },
      { title: "User control", body: "Low-evidence claims can be reviewed, corrected, or removed." },
    ]},
  },
  "daily-mission": {
    fa: { eyebrow: "Production V1", title: "Daily Mission قابل مدیریت", summary: "برنامه روزانه با زمان در دسترس، مرور واژگان، تکلیف مدرس و نقاط ضعف واقعی سازگار می‌شود.", sections: [
      { title: "بودجه زمانی", body: "ماموریت باید در زمان اعلام‌شده کاربر جا شود." },
      { title: "اولویت واقعی", body: "تکلیف نزدیک، مرورهای عقب‌افتاده و نیازهای یادگیری قبل از محتوای تصادفی قرار می‌گیرند." },
      { title: "بدون تنبیه", body: "Skip و Pause دلیل‌دار هستند و از الگوهای دستکاری‌کننده استفاده نمی‌شود." },
    ]},
    en: { eyebrow: "Production V1", title: "A manageable Daily Mission", summary: "Daily planning adapts to available time, vocabulary review, teacher assignments, and real learning needs.", sections: [
      { title: "Time budget", body: "A mission must fit the learner's declared available time." },
      { title: "Real priorities", body: "Deadlines, overdue reviews, and learning needs outrank random content." },
      { title: "No punishment", body: "Skip and Pause remain explicit choices without manipulative engagement patterns." },
    ]},
  },
  "mistake-genome": {
    fa: { eyebrow: "Validated Beta", title: "Mistake Genome بدون برچسب‌زنی دائمی", summary: "اشتباه‌های معتبر به الگو تبدیل می‌شوند فقط وقتی شواهد کافی وجود داشته باشد.", sections: [
      { title: "چند شاهد", body: "یک اشتباه منفرد به‌عنوان الگوی دائمی ثبت نمی‌شود." },
      { title: "قابل اعتراض", body: "زبان‌آموز و مدرس می‌توانند طبقه‌بندی AI را اصلاح کنند." },
      { title: "تمرین هدفمند", body: "الگوهای معتبر به انتخاب تمرین بعدی وصل می‌شوند." },
    ]},
    en: { eyebrow: "Validated Beta", title: "Mistake Genome without permanent labels", summary: "Validated mistakes become patterns only when enough evidence exists.", sections: [
      { title: "Multiple evidence events", body: "A single mistake does not become a permanent learner pattern." },
      { title: "Disputable", body: "Learners and teachers can correct AI classification." },
      { title: "Targeted practice", body: "Approved patterns feed the next useful practice selection." },
    ]},
  },
  "writing-mentor": {
    fa: { eyebrow: "Validated Beta", title: "Writing Mentor برای بازنویسی توسط خود زبان‌آموز", summary: "هدف، جایگزین کردن صدای زبان‌آموز نیست؛ بازخورد، اولویت اصلاح و نمونه بازنویسی برای یادگیری ارائه می‌شود.", sections: [
      { title: "نسخه‌های محفوظ", body: "متن اصلی و نسخه‌های بعدی جدا می‌مانند." },
      { title: "بازخورد اولویت‌دار", body: "به‌جای اصلاح بی‌پایان، مهم‌ترین تغییرهای آموزشی برجسته می‌شوند." },
      { title: "برآورد، نه نمره رسمی", body: "حالت IELTS بازه و محدودیت را نشان می‌دهد." },
    ]},
    en: { eyebrow: "Validated Beta", title: "Writing Mentor that coaches revision", summary: "The goal is not to replace learner voice; feedback, priorities, and example rewrites support learning.", sections: [
      { title: "Version history", body: "Original and revised drafts remain separate." },
      { title: "Prioritized feedback", body: "The system highlights the most educationally useful changes instead of endless correction." },
      { title: "Estimate, not official grade", body: "IELTS mode displays a range and limitations." },
    ]},
  },
  "roleplay-voice": {
    fa: { eyebrow: "Validated Beta", title: "Roleplay و Voice با رضایت و محدودیت روشن", summary: "تمرین مکالمه ابتدا متنی است؛ صدا اختیاری و دارای کنترل حذف و نگهداری خواهد بود.", sections: [
      { title: "سناریوی هدفمند", body: "هر نقش هدف، سطح، واژگان هدف و معیار پایان دارد." },
      { title: "روانی قبل از قطع مداوم", body: "همه خطاها وسط مکالمه تصحیح نمی‌شوند؛ جمع‌بندی بعد از گفتگو انجام می‌شود." },
      { title: "Voice با رضایت", body: "ضبط، نگهداری و حذف صدا شفاف و قابل کنترل است." },
    ]},
    en: { eyebrow: "Validated Beta", title: "Roleplay and voice with explicit consent", summary: "Conversation practice starts with text; voice remains optional with clear retention and deletion controls.", sections: [
      { title: "Goal-based scenarios", body: "Each roleplay has an objective, level, target language, and completion criteria." },
      { title: "Fluency before interruption", body: "Not every error is corrected mid-conversation; a post-session summary protects fluency." },
      { title: "Consent-based voice", body: "Recording, retention, and deletion controls are explicit." },
    ]},
  },
  "teachers-classes": {
    fa: { eyebrow: "Validated Beta", title: "مدرس و کلاس، متصل به شواهد یادگیری", summary: "بازار مدرس باید با تأیید، دسترسی حداقلی، ظرفیت واقعی و وضعیت رزرو روشن ساخته شود.", sections: [
      { title: "تأیید قبل از قابلیت مالی", body: "داشتن نقش Teacher به‌تنهایی مجوز کلاس پولی نمی‌دهد." },
      { title: "دسترسی حداقلی", body: "مدرس فقط داده آموزشی مرتبط با رابطه مجاز را می‌بیند." },
      { title: "رزرو قابل حسابرسی", body: "درخواست، پیشنهاد، رزرو، لغو و اختلاف وضعیت‌های مشخص دارند." },
    ]},
    en: { eyebrow: "Validated Beta", title: "Teachers and classes connected to learning evidence", summary: "Teacher supply is built around verification, least-privilege access, real capacity, and explicit booking state.", sections: [
      { title: "Verification before paid capability", body: "The Teacher role alone does not grant paid-class permission." },
      { title: "Least privilege", body: "Teachers see only educational data authorized by a legitimate relationship." },
      { title: "Auditable booking", body: "Request, offer, booking, cancellation, and dispute states are explicit." },
    ]},
  },
  "ielts-practice": {
    fa: { eyebrow: "Validated Beta", title: "IELTS Practice با برآورد محدود و شفاف", summary: "شبیه‌سازی IELTS به چرخه تمرین و تحلیل اشتباه وصل می‌شود، بدون کپی محتوای تجاری یا معرفی بازخورد AI به‌عنوان نمره رسمی.", sections: [
      { title: "محتوای اصل یا مجاز", body: "متن، صدا و سوال باید تولید Endoora، دارای مجوز یا در مالکیت عمومی باشند." },
      { title: "بازه به‌جای قطعیت", body: "بازخورد Writing و Speaking معیار، شواهد، بازه و محدودیت را کنار هم نشان می‌دهد." },
      { title: "اقدام بعدی", body: "الگوهای تأییدشده به تمرین هدفمند بعدی متصل می‌شوند، نه صرفاً یک صفحه نتیجه." },
    ]},
    en: { eyebrow: "Validated Beta", title: "IELTS Practice with bounded, transparent estimates", summary: "IELTS simulation connects to practice and mistake evidence without copying commercial material or presenting AI feedback as an official score.", sections: [
      { title: "Original or licensed", body: "Text, audio, and questions must be Endoora originals, licensed, or public-domain." },
      { title: "Ranges over certainty", body: "Writing and Speaking feedback displays criteria, evidence, a range, and limitations together." },
      { title: "A useful next action", body: "Approved patterns lead to targeted follow-up practice rather than a dead-end result page." },
    ]},
  },
  premium: {
    fa: { eyebrow: "Production V1", title: "Premium Endoora با قیمت و مصرف قابل توضیح", summary: "Premium به یک منبع قیمت مدیریتی، استحقاق سروری و سیاست مصرف منصفانه متصل می‌شود؛ متن بازاریابی به‌تنهایی دسترسی ایجاد نمی‌کند.", sections: [
      { title: "منبع واحد قیمت", body: "مبلغ نمایش، سفارش و تأیید پرداخت از یک منبع داده می‌آیند." },
      { title: "استحقاق سروری", body: "دسترسی فقط پس از تأیید پرداخت یا اعطای مدیریتی معتبر فعال می‌شود." },
      { title: "مصرف منصفانه", body: "استفاده عادی آموزشی نامحدود از سوءاستفاده خودکار و هزینه کنترل‌نشده جدا می‌شود." },
    ]},
    en: { eyebrow: "Production V1", title: "Endoora Premium with explainable price and usage", summary: "Premium connects to admin-managed pricing, server-side entitlement, and a fair-use policy; marketing copy alone never grants access.", sections: [
      { title: "One price source", body: "Display, order, and payment verification read from one managed data source." },
      { title: "Server-side entitlement", body: "Access activates only after verified payment or a valid administrative grant." },
      { title: "Fair use", body: "Unlimited normal educational use remains distinct from automation abuse and uncontrolled provider cost." },
    ]},
  },
};

export const legalPages: Record<LegalKey, Localized<CopyBlock>> = {
  privacy: {
    fa: { eyebrow: "نسخه رسمی — تاریخ انتشار ۲۰۲۶-۱۱-۲۷ (v1)", title: "حریم خصوصی", summary: "اصول شفاف حفاظت از داده‌ها، کمینه‌سازی جمع‌آوری اطلاعات و احترام به حریم خصوصی یادگیرندگان و مدرسان در پلتفرم آموزشی Endoora.", sections: [
      { title: "داده مورد نیاز", body: "تنها داده‌های ضروری برای احراز هویت، پیشرفت آموزشی، تلفظ و رزرو کلاس با شفافیت کامل جمع‌آوری می‌شوند." },
      { title: "کنترل کاربر", body: "کاربر می‌تواند از بخش «حساب کاربری / داده‌های من» خروجی JSON داده‌های خود را دریافت کند یا درخواست حذف حساب ثبت نماید." },
      { title: "نگهداری", body: "برای فایل‌های صوتی، تمرین‌های نوشتاری، پیام‌ها و تیکت‌های پشتیبانی دوره نگهداری مشخص و پاک‌سازی زمان‌بندی‌شده اعمال می‌شود." },
    ]},
    en: { eyebrow: "Published Policy — 2026-11-27-v1", title: "Privacy", summary: "Transparent data protection, data minimization, and privacy rights for learners and teachers across Endoora.", sections: [
      { title: "Data minimization", body: "Only data required for authentication, learning progress, speech labs, and class bookings is collected and processed." },
      { title: "User controls", body: "Users can export their structured JSON data archive or submit a deletion request directly from their account settings." },
      { title: "Retention", body: "Audio recordings, writing drafts, messages, and support records follow bounded retention and scheduled purge rules." },
    ]},
  },
  terms: {
    fa: { eyebrow: "نسخه رسمی — تاریخ انتشار ۲۰۲۶-۱۱-۲۷ (v1)", title: "شرایط استفاده", summary: "قوانین رسمی استفاده از حساب کاربری، پرداخت‌ها، کلاس‌های زنده، محتوای آموزشی و رفتار مجاز در پلتفرم Endoora.", sections: [
      { title: "حساب و دسترسی", body: "کاربر مسئول امنیت رمز عبور و نشست‌های خود است و دسترسی‌ها بر اساس نقش (زبان‌آموز، استاد، مدیر) کنترل می‌شوند." },
      { title: "استفاده منصفانه", body: "هرگونه سوءاستفاده خودکار، دور زدن محدودیت‌های نرخ، یا ارسال محتوای مغایر قوانین و کرامت انسانی ممنوع است." },
      { title: "محدودیت سرویس", body: "ارزیابی‌های هوشمند جایگزین آزمون رسمی نیستند و تحت قوانین محدودیت هوش مصنوعی پلتفرم ارائه می‌شوند." },
    ]},
    en: { eyebrow: "Published Policy — 2026-11-27-v1", title: "Terms of use", summary: "Published terms governing user accounts, payments, live classrooms, educational content, and acceptable use on Endoora.", sections: [
      { title: "Account and access", body: "Users are responsible for safeguarding credentials and sessions; capabilities follow strict role-based permissions." },
      { title: "Fair use", body: "Automated abuse, rate-limit circumvention, and abusive content are strictly prohibited." },
      { title: "Service limits", body: "AI feedback and CEFR/IELTS indicators are educational aids subject to published AI limitations." },
    ]},
  },
  accessibility: {
    fa: { eyebrow: "نسخه رسمی — تاریخ انتشار ۲۰۲۶-۱۱-۲۷ (v1)", title: "بیانیه دسترسی‌پذیری", summary: "پلتفرم Endoora تجربه‌ای دسترس‌پذیر و منطبق بر استانداردهای WCAG 2.2 AA را در مسیرهای آموزش و تدریس ارائه می‌دهد.", sections: [
      { title: "کیبورد", body: "کنترل‌های اصلی، آزمون‌ها و فرم‌ها با کیبورد و ترتیب فوکوس استاندارد قابل استفاده هستند." },
      { title: "خوانایی", body: "کنتراست رنگ، اندازه اهداف لمسی و بزرگ‌نمایی متن در طراحی پایه و کامپوننت‌های UI رعایت شده‌اند." },
      { title: "دو جهت متن", body: "محتوای RTL فارسی و LTR انگلیسی بدون تداخل چیدمان و شکست معنا کنار هم نمایش داده می‌شوند." },
    ]},
    en: { eyebrow: "Published Policy — 2026-11-27-v1", title: "Accessibility statement", summary: "Endoora targets WCAG 2.2 AA accessibility conformance across all core learning and teaching journeys.", sections: [
      { title: "Keyboard", body: "Core navigation, assessments, and interactive controls operate cleanly via keyboard navigation." },
      { title: "Readability", body: "Color contrast, touch target sizing, and zoom resilience are enforced across the UI kit." },
      { title: "Bidirectional text", body: "Persian RTL and English LTR content coexist reliably without layout breakage." },
    ]},
  },
  refund: {
    fa: { eyebrow: "نسخه رسمی — تاریخ انتشار ۲۰۲۶-۱۱-۲۷ (v1)", title: "بازپرداخت", summary: "سیاست‌های شفاف لغو رزرو، بازپرداخت کیف پول و بررسی درخواست‌های مالی دوره‌ها و کلاس‌های خصوصی در Endoora.", sections: [
      { title: "قابل پیش‌بینی", body: "مبلغ و شرایط استرداد بر اساس وضعیت تراکنش درگاه زرین‌پال یا کیف پول و زمان لغو کلاس به‌صورت قطعی محاسبه می‌شود." },
      { title: "ثبت تاریخچه", body: "تمام بازپرداخت‌ها و تعدیل‌های مالی به صورت رویداد جبرانی تغییرناپذیر در دفتر کل مالی ثبت می‌شوند." },
      { title: "پشتیبانی", body: "درخواست‌های بررسی و اختلاف مالی از طریق بخش تیکت پشتیبانی حساب کاربری ظرف ۴۸ ساعت کاری پیگیری می‌شوند." },
    ]},
    en: { eyebrow: "Published Policy — 2026-11-27-v1", title: "Refund policy", summary: "Transparent rules for cancellation, wallet refunds, and financial adjustments for courses and live bookings on Endoora.", sections: [
      { title: "Predictable", body: "Refund eligibility and amounts are deterministically computed from verified Zarinpal/wallet transaction records and cancellation timing." },
      { title: "Recorded history", body: "Every financial adjustment is appended as an immutable compensating ledger event." },
      { title: "Support", body: "Payment disputes can be escalated through the account support desk with a 48-business-hour SLA." },
    ]},
  },
  "ai-limitations": {
    fa: { eyebrow: "نسخه رسمی — تاریخ انتشار ۲۰۲۶-۱۱-۲۷ (v1)", title: "محدودیت‌های هوش مصنوعی", summary: "خروجی‌های هوش مصنوعی ابزار کمک‌آموزشی هستند و همواره با دامنه دقت، شواهد آموزشی و مسیر گزارش خطا عرضه می‌شوند.", sections: [
      { title: "نمره رسمی نیست", body: "برآوردهای CEFR، تلفظ و باند آیلتس صرفاً راهنمای تمرینی هستند و جایگزین مدرک یا آزمون رسمی نمی‌شوند." },
      { title: "قابل گزارش", body: "کاربر می‌تواند هرگونه بازخورد یا خطای مشکوک را در ژنوم اشتباهات به چالش بکشد یا به پشتیبانی گزارش دهد." },
      { title: "مدل قابل تغییر", body: "معماری دروازه هوش مصنوعی از چندین موتور محلی و سرویس‌دهنده مستقل از یک تأمین‌کننده واحد پشتیبانی می‌کند." },
    ]},
    en: { eyebrow: "Published Policy — 2026-11-27-v1", title: "AI limitations", summary: "AI evaluations are educational aids accompanied by explicit scope notices, evidence context, and dispute paths.", sections: [
      { title: "Not an official score", body: "CEFR, pronunciation, and IELTS band indicators are formative practice estimates rather than official test certificates." },
      { title: "Reportable", body: "Learners can dispute questionable diagnoses in Mistake Genome or flag output via support tickets." },
      { title: "Provider-independent", body: "Endoora separates pedagogy from a single model vendor via local workers and a configurable gateway." },
    ]},
  },
  copyright: {
    fa: { eyebrow: "نسخه رسمی — تاریخ انتشار ۲۰۲۶-۱۱-۲۷ (v1)", title: "کپی‌رایت و درخواست حذف", summary: "تمامی محتوای منتشرشده در Endoora دارای مجوز قانونی استفاده، مالکیت اختصاصی یا مجوز عمومی معتبر است و مسیر رسیدگی حقوقی فعال دارد.", sections: [
      { title: "متادیتای حقوق", body: "مالک اثر، نوع مجوز قانونی، منبع و دوره اعتبار برای دارایی‌های آموزشی در رجیستری محتوا ثبت می‌شود." },
      { title: "گزارش", body: "در صورت هرگونه پرسش یا ادعای حقوقی، درخواست بررسی رسمی از طریق پشتیبانی حقوقی ثبت و پیگیری می‌شود." },
      { title: "رعایت حقوق نشر", body: "بازنشر یا استخراج غیرمجاز محتوای پلتفرم برای استفاده تجاری خارج از مجوز کاربر مجاز نیست." },
    ]},
    en: { eyebrow: "Published Policy — 2026-11-27-v1", title: "Copyright and takedown", summary: "All published instructional materials on Endoora operate under verified legal rights, proprietary authorship, or public licenses.", sections: [
      { title: "Rights metadata", body: "Rights holder, license scope, source attribution, and expiry metadata are tracked in the content registry." },
      { title: "Reporting", body: "Rights inquiries and review requests may be filed directly with the platform legal and support desk." },
      { title: "Authorized use", body: "Unauthorized bulk scraping or commercial redistribution outside personal/classroom study terms is prohibited." },
    ]},
  },
};

export const publicPageKeys = Object.keys(publicPages) as PublicPageKey[];
export const featureKeys = Object.keys(featurePages) as FeatureKey[];
export const legalKeys = Object.keys(legalPages) as LegalKey[];

export function hasEnglishPage(path: string) {
  const parts = path.split("/").filter(Boolean);
  return !parts.length || (parts.length === 1 && (parts[0] === "features" || publicPageKeys.includes(parts[0] as PublicPageKey)))
    || (parts.length === 2 && (parts[0] === "features" || (parts[0] === "legal" && legalKeys.includes(parts[1] as LegalKey))));
}

export function localizedPath(locale: PublicLocale, path: string): string {
  let bare = path.trim();
  if (bare === "/en" || bare === "/en/") {
    bare = "/";
  } else if (bare.startsWith("/en/")) {
    bare = bare.slice(3);
  }
  const normalized = bare === "/" ? "" : bare.startsWith("/") ? bare : `/${bare}`;
  if (locale === "fa") return normalized || "/";
  return hasEnglishPage(normalized) ? `/en${normalized}` : normalized || "/";
}

export function accountPath(
  locale: PublicLocale,
  path: "/auth/login" | "/auth/register",
): string {
  return locale === "fa" ? path : `${path}?locale=en`;
}

export function alternatePath(locale: PublicLocale, path: string): string {
  const targetLocale: PublicLocale = locale === "fa" ? "en" : "fa";
  return localizedPath(targetLocale, path);
}

export function buildMetadata(
  locale: PublicLocale,
  path: string,
  title: string,
  description: string,
  options: { index?: boolean } = {},
): Metadata {
  const current = `${PUBLIC_BASE_URL}${localizedPath(locale, path)}`;
  const faUrl = `${PUBLIC_BASE_URL}${localizedPath("fa", path)}`;
  const enUrl = `${PUBLIC_BASE_URL}${localizedPath("en", path)}`;
  const index = options.index ?? true;

  return {
    title,
    description,
    alternates: {
      canonical: current,
      languages: {
        "fa-IR": faUrl,
        "en": enUrl,
        "x-default": faUrl,
      },
    },
    openGraph: {
      type: "website",
      siteName: "Endoora",
      title,
      description,
      url: current,
      locale: locale === "fa" ? "fa_IR" : "en_US",
      alternateLocale: [locale === "fa" ? "en_US" : "fa_IR"],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: {
      index,
      follow: index,
    },
  };
}
