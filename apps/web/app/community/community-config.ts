export type CommunityPillar = "all" | "qa" | "challenge" | "teachers";

export interface LessonPlanMetadata {
  license_type?: string;
  copyright_attribution?: string;
  file_url?: string;
  file_format?: string;
  grade_level?: string;
}

export interface CommentItem {
  id: string;
  author: string;
  author_name: string;
  author_role?: string;
  is_verified_teacher?: boolean;
  content: string;
  created_at: string;
}

export interface CommunityPost {
  id: string;
  author: string;
  author_name: string;
  author_role: string;
  is_verified_teacher: boolean;
  post_type: string;
  audience: string;
  title_fa: string;
  title_en?: string;
  content_fa: string;
  content_en?: string;
  tags: string[];
  lesson_plan_metadata?: LessonPlanMetadata;
  reactions_count: number;
  comments_count: number;
  has_verified_teacher_reply?: boolean;
  is_user_reacted: boolean;
  is_monthly_featured: boolean;
  editorial_review_notes?: string;
  is_pinned?: boolean;
  created_at: string;
  comments?: CommentItem[];
}

export interface CurrentUserProfile {
  id: string;
  role: string;
  isStaff: boolean;
  isSuperuser: boolean;
  isVerifiedTeacher: boolean;
}

export interface PillarDefinition {
  key: CommunityPillar;
  icon: string;
  titleFa: string;
  badgeFa: string;
  shortDescFa: string;
  ctaFa: string;
}

export interface CurriculumTopic {
  tag: string;
  labelFa: string;
  href: string;
  linkLabelFa: string;
}

export const WEEKLY_CHALLENGE_TAG = "چالش-هفتگی";

export const COMMUNITY_PILLARS: readonly PillarDefinition[] = [
  {
    key: "all",
    icon: "🧭",
    titleFa: "همه گفتگوها",
    badgeFa: "نمای کلی",
    shortDescFa: "جدیدترین پرسش‌های درسی، پاسخ‌های چالش هفتگی و یادداشت‌های آموزشی جامعه ایندورا.",
    ctaFa: "ارسال نوشته جدید",
  },
  {
    key: "qa",
    icon: "🎯",
    titleFa: "رفع اشکال درسی",
    badgeFa: "پاسخ مدرس تأییدشده",
    shortDescFa: "پرسش‌های زبان دوازدهم (تمرین تا ۲۰)، آیلتس و گرامر با برجسته‌سازی پاسخ مدرسان تأییدشده.",
    ctaFa: "پرسیدن سوال درسی",
  },
  {
    key: "challenge",
    icon: "🏆",
    titleFa: "چالش هفتگی",
    badgeFa: "Writing · Speaking · Small Talk",
    shortDescFa: "هر هفته یک تمرین کوتاه و واقعی؛ بهترین پاسخ‌ها توسط تحریریه به‌عنوان منتخب ماه معرفی می‌شوند.",
    ctaFa: "شرکت در چالش این هفته",
  },
  {
    key: "teachers",
    icon: "🎓",
    titleFa: "اتاق اساتید",
    badgeFa: "ویژه مدرسان",
    shortDescFa: "فضای تخصصی مدرسان برای اشتراک طرح درس استاندارد (با لایسنس)، منابع و تجربه تدریس کلاسی.",
    ctaFa: "انتشار طرح درس یا تجربه",
  },
] as const;

export const CURRICULUM_TOPICS: readonly CurriculumTopic[] = [
  {
    tag: "دوازدهم",
    labelFa: "دوازدهم / تمرین تا ۲۰",
    href: "/high-school/grade-12/tamrin20",
    linkLabelFa: "رفتن به تمرین تا ۲۰",
  },
  {
    tag: "IELTS Writing",
    labelFa: "IELTS Writing",
    href: "/ielts",
    linkLabelFa: "بخش آیلتس",
  },
  {
    tag: "IELTS Speaking",
    labelFa: "IELTS Speaking",
    href: "/ielts",
    linkLabelFa: "تمرین اسپیکینگ آیلتس",
  },
  {
    tag: "Small Talk",
    labelFa: "مکالمه و Small Talk",
    href: "/skills/culture",
    linkLabelFa: "فرهنگ و Small Talk",
  },
  {
    tag: "گرامر",
    labelFa: "گرامر کاربردی",
    href: "/skills/grammar",
    linkLabelFa: "درس‌نامه گرامر",
  },
  {
    tag: "واژگان",
    labelFa: "واژگان و مرور",
    href: "/skills/vocabulary",
    linkLabelFa: "مرکز واژگان",
  },
] as const;

export const POST_TYPE_LABELS: Record<string, string> = {
  question: "پرسش درسی",
  learner_post: "پاسخ چالش و نکته مطالعه",
  teacher_experience: "تجربه تدریس اساتید",
  lesson_plan: "طرح درس استاندارد",
  resource: "نقد و معرفی منبع",
};

export const PUBLIC_POST_TYPES = [
  { key: "", label: "همه انواع" },
  { key: "question", label: "پرسش درسی" },
  { key: "learner_post", label: "پاسخ چالش و نکته مطالعه" },
  { key: "teacher_experience", label: "تجربه تدریس اساتید" },
  { key: "lesson_plan", label: "طرح درس استاندارد" },
  { key: "resource", label: "نقد و معرفی منبع" },
] as const;

export const LICENSE_OPTIONS = [
  { value: "cc_by_sa", label: "Creative Commons (CC BY-SA 4.0) — اشتراک‌گذاری با ذکر نام" },
  { value: "cc_by", label: "Creative Commons (CC BY 4.0) — آزاد با ذکر مؤلف" },
  { value: "public_domain", label: "مالکیت عمومی (CC0 / Public Domain)" },
  { value: "educational_fair_use", label: "استفاده آموزشی منصفانه (Educational Fair Use)" },
  { value: "original_editorial", label: "محتوای اختصاصی تحریریه ایندورا" },
] as const;

export const LICENSE_LABELS: Record<string, string> = {
  cc_by_sa: "CC BY-SA 4.0",
  cc_by: "CC BY 4.0",
  public_domain: "Public Domain / CC0",
  educational_fair_use: "Educational Fair Use",
  original_editorial: "تحریریه ایندورا",
};

export const ALLOWED_LESSON_FORMATS = ["pdf", "docx", "epub", "zip", "mp3"] as const;

export const WEEKLY_CHALLENGE_GUIDE = {
  badgeFa: "چالش هفتگی Writing · Speaking · Small Talk",
  titleFa: "سوژه تمرین این هفته: معرفی یک تجربه یادگیری واقعی در ۵ جمله انگلیسی",
  promptEn:
    "Describe one English expression or grammar rule that finally clicked for you, and use it in a short real-life dialogue.",
  tipsFa: [
    "پاسخ انگلیسی خود را کوتاه و طبیعی بنویسید (۴ تا ۷ جمله کافی است).",
    "در بخش فارسی توضیح بدهید کدام نکته یا دام فارسی‌زبان‌ها برایتان چالش بود.",
    "بهترین پاسخ‌های آموزشی هر ماه با بررسی تحریریه در جایگاه «منتخب ماه» قرار می‌گیرند.",
  ],
};

export function canAccessTeacherRoom(user: CurrentUserProfile | null): boolean {
  if (!user) return false;
  return user.role === "teacher" || user.isSuperuser || (user.isStaff && user.role === "administrator");
}

export function isSafeExternalOrLocalUrl(url: string | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith("/")) return !trimmed.startsWith("//");
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
