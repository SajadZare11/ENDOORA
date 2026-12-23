import type { GrammarSentenceSpec } from "./spec-types";

// Keep the meaning and the tested form together. Each tuple produces one circuit.
const timeClauses = [
  ["the train", "left", "the lights went out", "قطار تازه حرکت کرده بود که چراغ‌ها خاموش شدند."],
  ["we", "arrived", "it started to snow", "تازه رسیده بودیم که برف شروع شد."],
  ["she", "spoken", "the room fell silent", "به‌محض اینکه صحبت کرد، سکوت اتاق را فرا گرفت."],
  ["the match", "begun", "rain stopped play", "مسابقه تازه شروع شده بود که باران بازی را متوقف کرد."],
  ["I", "sat down", "the phone rang", "تازه نشسته بودم که تلفن زنگ زد."],
  ["the guests", "departed", "we found the missing keys", "مهمان‌ها تازه رفته بودند که کلیدهای گمشده را پیدا کردیم."],
  ["they", "signed the agreement", "a dispute arose", "هنوز از امضای توافق نگذشته بود که اختلافی پیش آمد."],
  ["the sun", "risen", "the boats set sail", "خورشید تازه طلوع کرده بود که قایق‌ها راه افتادند."],
  ["the curtain", "fallen", "the audience stood up", "به‌محض افتادن پرده، تماشاگران برخاستند."],
  ["he", "opened the letter", "he noticed a mistake", "به‌محض باز کردن نامه متوجه اشتباهی شد."],
  ["the doors", "opened", "the crowd surged forward", "درها تازه باز شده بودند که جمعیت به جلو هجوم برد."],
  ["I", "turned the corner", "I heard a familiar voice", "تازه پیچیده بودم که صدای آشنایی شنیدم."],
  ["the speaker", "finished", "the questions began", "به‌محض تمام شدن صحبت سخنران، پرسش‌ها شروع شدند."],
  ["the storm", "passed", "the children ran outside", "توفان تازه گذشته بود که بچه‌ها بیرون دویدند."],
  ["we", "reached the shore", "the tide turned", "تازه به ساحل رسیده بودیم که جهت جریان آب تغییر کرد."],
  ["the vote", "ended", "the results appeared on screen", "رأی‌گیری تازه تمام شده بود که نتیجه روی صفحه ظاهر شد."],
  ["the baby", "fallen asleep", "the dog barked", "نوزاد تازه خوابیده بود که سگ پارس کرد."],
  ["the team", "returned", "a new assignment arrived", "گروه تازه برگشته بود که مأموریت تازه‌ای رسید."],
  ["she", "submitted the essay", "she spotted a typo", "به‌محض تحویل مقاله، یک غلط تایپی دید."],
  ["the museum", "closed", "the alarm went off", "موزه تازه بسته شده بود که زنگ هشدار به صدا درآمد."],
];

export const TIME_INVERSIONS: GrammarSentenceSpec[] = timeClauses.map(([subject, verb, ending, trans], i) => {
  const prompt = ["No sooner", "Hardly", "Scarcely"][i % 3];
  const link = prompt === "No sooner" ? "than" : "when";
  return {
    prompt, trans,
    steps: [
      { corr: "had " + subject, dist: [subject + " had", "had " + subject + " been to", subject + " has", "did " + subject + " had"] },
      { corr: verb + " " + link, dist: [verb + (link === "than" ? " when" : " than"), "to " + verb + " " + link, verb + " then", "had " + verb + " " + link] },
      { corr: ending + ".", dist: ["that " + ending + ".", "to " + ending + ".", "then that " + ending + ".", "of " + ending + "."] },
    ],
  };
});

const mandates = [
  ["The panel recommended that the city", "adopt", "the revised plan", "هیئت پیشنهاد کرد شهر برنامهٔ بازنگری‌شده را بپذیرد."],
  ["It is essential that each applicant", "submit", "a signed form", "ضروری است هر متقاضی یک فرم امضاشده تحویل دهد."],
  ["The teacher requested that Mia", "read", "the last paragraph", "معلم از میا خواست بند آخر را بخواند."],
  ["The rules require that each member", "attend", "the annual meeting", "طبق مقررات هر عضو باید در جلسهٔ سالانه شرکت کند."],
  ["The board proposed that the school", "extend", "the deadline", "هیئت پیشنهاد کرد مدرسه مهلت را تمدید کند."],
  ["It is vital that the chair", "remain", "impartial throughout the debate", "ضروری است رئیس جلسه در سراسر بحث بی‌طرف بماند."],
  ["The editor insisted that the author", "revise", "the opening chapter", "ویراستار اصرار داشت نویسنده فصل اول را بازنویسی کند."],
  ["The union demanded that management", "publish", "the full report", "اتحادیه خواست مدیریت گزارش کامل را منتشر کند."],
  ["The coach suggested that Leo", "take", "a short break", "مربی پیشنهاد کرد لئو کمی استراحت کند."],
  ["The judge ordered that the witness", "return", "the following day", "قاضی دستور داد شاهد روز بعد برگردد."],
  ["It is important that every student", "receive", "individual feedback", "مهم است هر دانش‌آموز بازخورد فردی بگیرد."],
  ["The committee recommended that the library", "expand", "its digital collection", "کمیته پیشنهاد کرد کتابخانه مجموعهٔ دیجیتال خود را گسترش دهد."],
  ["The organizer requested that each speaker", "limit", "the talk to ten minutes", "برگزارکننده خواست هر سخنران صحبتش را به ده دقیقه محدود کند."],
  ["It is imperative that the director", "address", "the underlying problem", "مدیر باید حتماً به مشکل اصلی رسیدگی کند."],
  ["The contract stipulates that the tenant", "pay", "the rent in advance", "قرارداد مقرر می‌کند که مستأجر اجاره را از پیش بپردازد."],
  ["The curator proposed that the museum", "display", "the original sketch", "مسئول نمایشگاه پیشنهاد کرد موزه طرح اصلی را نمایش دهد."],
  ["The board insisted that the treasurer", "keep", "a separate record", "هیئت اصرار داشت خزانه‌دار سابقه‌ای جداگانه نگه دارد."],
  ["The policy requires that every visitor", "wear", "a name badge", "طبق مقررات هر بازدیدکننده باید نشان نام به لباس بزند."],
  ["The tutor suggested that Sara", "write", "a brief summary", "مدرس پیشنهاد کرد سارا خلاصه‌ای کوتاه بنویسد."],
  ["It is crucial that the report", "reflect", "all relevant findings", "ضروری است گزارش همهٔ یافته‌های مرتبط را بازتاب دهد."],
];

export const MANDATIVES: GrammarSentenceSpec[] = mandates.map(([prompt, verb, end, trans]) => ({
  prompt, trans, steps: [
    { corr: verb, dist: [verb + (verb.endsWith("s") || verb.endsWith("sh") ? "es" : "s"), "to " + verb, "did to " + verb, "will to " + verb] },
    { corr: end + ".", dist: ["of " + end + ".", "that " + end + ".", "for to " + end + ".", "is " + end + "."] },
  ],
}));

const absolutes = [
  ["The meeting", "adjourned", "we left the hall", "پس از پایان جلسه، سالن را ترک کردیم."],
  ["The final vote", "counted", "the chair announced the result", "با شمارش آخرین رأی، رئیس جلسه نتیجه را اعلام کرد."],
  ["The budget", "approved", "work could finally begin", "با تصویب بودجه، سرانجام کار می‌توانست شروع شود."],
  ["All objections", "withdrawn", "the motion passed", "با پس گرفتن همهٔ اعتراض‌ها، پیشنهاد تصویب شد."],
  ["The roads", "cleared", "the buses resumed service", "با بازگشایی جاده‌ها، اتوبوس‌ها دوباره به راه افتادند."],
  ["The dishes", "washed", "we sat down to talk", "پس از شسته شدن ظرف‌ها، نشستیم تا صحبت کنیم."],
  ["Her thesis", "submitted", "Mina took a holiday", "مینا پس از تحویل پایان‌نامه‌اش به تعطیلات رفت."],
  ["The evidence", "reviewed", "the panel reached a decision", "پس از بررسی شواهد، هیئت تصمیم گرفت."],
  ["The tickets", "booked", "we began to pack", "پس از رزرو بلیت‌ها، شروع به بستن چمدان‌ها کردیم."],
  ["The lights", "dimmed", "the orchestra began to play", "با کم شدن نور چراغ‌ها، ارکستر شروع به نواختن کرد."],
  ["All seats", "taken", "the latecomers stood at the back", "چون همهٔ صندلی‌ها پر بودند، کسانی که دیر رسیده بودند انتهای سالن ایستادند."],
  ["The doors", "locked", "the guard went home", "پس از قفل شدن درها، نگهبان به خانه رفت."],
  ["The deadline", "extended", "we had time for revisions", "با تمدید مهلت، برای بازبینی وقت داشتیم."],
  ["The last parcel", "delivered", "the courier returned to the depot", "پس از تحویل آخرین بسته، پیک به مرکز توزیع برگشت."],
  ["The accounts", "settled", "the partners parted amicably", "با تسویهٔ حساب‌ها، شرکا دوستانه از هم جدا شدند."],
  ["The storm warning", "lifted", "the boats left the harbor", "با لغو هشدار توفان، قایق‌ها از بندر خارج شدند."],
  ["The route", "chosen", "we studied the map", "پس از انتخاب مسیر، نقشه را بررسی کردیم."],
  ["The samples", "labeled", "the curator arranged the display", "پس از برچسب‌گذاری نمونه‌ها، مسئول نمایشگاه آن‌ها را چید."],
  ["The main issue", "resolved", "the talks moved on", "با حل مسئلهٔ اصلی، گفت‌وگوها ادامه یافت."],
  ["The agreement", "signed", "both parties issued statements", "پس از امضای توافق، هر دو طرف بیانیه صادر کردند."],
];

export const ABSOLUTES: GrammarSentenceSpec[] = absolutes.map(([prompt, verb, end, trans]) => ({
  prompt, trans, steps: [
    { corr: "having been " + verb + ",", dist: ["having be " + verb + ",", "have been " + verb + ",", "was been " + verb + ",", "having to been " + verb + ","] },
    { corr: end + ".", dist: ["that " + end + ".", "although " + end + ".", "which " + end + ".", "because " + end + "."] },
  ],
}));
