import type { Metadata } from "next";
import { courseLocale, type CoursePageProps } from "./locale";
import Link from "next/link";
import { PublicShell } from "@/components/marketing/PublicShell";
import styles from "./courses.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({ searchParams }: CoursePageProps): Promise<Metadata> {
  return (await courseLocale(searchParams)) === "en" ? {
    title: "English courses | Endoora",
    description: "Browse published courses, explore each syllabus and find lessons to preview.",
  } : {
    title: "دوره‌های آموزشی تعاملی | ایندورا",
    description:
      "دوره‌های منتشرشده، سرفصل‌ها و درس‌های قابل پیش‌نمایش را ببینید.",
  };
}

interface CourseApiItem {
  id: string;
  slug: string;
  title_fa: string;
  title_en: string;
  description_fa: string;
  description_en: string;
  skill_category: string;
  cefr_level: string;
  target_audience: string;
  is_premium: boolean;
  estimated_hours: number;
  total_modules: number;
}

const EN_AUDIENCE_LABELS: Record<string, string> = {
  school_konkur: "High school and Konkur",
  ielts_academic: "IELTS Academic",
  general_speaking: "Conversation",
  business_pro: "Professional English",
};

const AUDIENCE_LABELS: Record<string, string> = {
  school_konkur: "دبیرستان و کنکور",
  ielts_academic: "آیلتس آکادمیک",
  general_speaking: "مکالمه عمومی",
  business_pro: "زبان تخصصی و کسب‌وکار",
};

async function fetchCourses(): Promise<{ courses: CourseApiItem[]; unavailable: boolean }> {
  const apiBase = (
    process.env.ENDOORA_API_INTERNAL_URL ??
    process.env.NEXT_PUBLIC_API_BASE_URL ??
    "http://127.0.0.1:8000"
  ).replace(/\/+$/, "");

  try {
    const res = await fetch(`${apiBase}/api/courses/`, {
      cache: "no-store",
      headers: { Accept: "application/json", "X-Forwarded-Proto": "https" },
    });
    if (!res.ok) return { courses: [], unavailable: true };
    const data = await res.json();
    const list = Array.isArray(data) ? data : Array.isArray(data?.results) ? data.results : [];
    return { courses: list, unavailable: false };
  } catch {
    return { courses: [], unavailable: true };
  }
}

export default async function CoursesCatalogPage({ searchParams }: CoursePageProps) {
  const locale = await courseLocale(searchParams);
  const isFa = locale === "fa";
  const audience = isFa ? AUDIENCE_LABELS : EN_AUDIENCE_LABELS;
  const { courses, unavailable } = await fetchCourses();

  return (
    <PublicShell locale={locale} currentPath="/courses">
      <div className={styles.container} dir={isFa ? "rtl" : "ltr"}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>{isFa ? "دوره‌های آموزشی ایندورا" : "Endoora courses"}</h1>
            <p className={styles.subtitle}>
              {isFa ? "سرفصل‌ها را بررسی کنید و درس‌های رایگان را امتحان کنید." : "Explore a syllabus and try a free lesson."}
            </p>
          </div>
          <Link
            href={isFa ? "/skills" : "/en/skills"}
            style={{
              color: "var(--color-link)",
              fontWeight: 700,
              textDecoration: "none",
              paddingInline: "var(--space-4)",
              paddingBlock: "var(--space-2)",
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius-control)",
            }}
          >
            {isFa ? "مرکز دانش مهارت‌ها ←" : "Explore skills →"}
          </Link>
        </header>

        {unavailable ? (
          <div
            style={{
              padding: "var(--space-8)",
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius-card)",
              textAlign: "center",
              color: "var(--color-text-muted)",
            }}
          >
            {isFa ? "فهرست دوره‌ها در دسترس نیست. کمی بعد دوباره تلاش کنید." : "Courses are temporarily unavailable. Please reload this page in a moment."}
          </div>
        ) : courses.length === 0 ? (
          <div
            style={{
              padding: "var(--space-8)",
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius-card)",
              textAlign: "center",
              color: "var(--color-text-muted)",
            }}
          >
            {isFa ? "هنوز دوره‌ای در کاتالوگ منتشر نشده است." : "No courses have been published yet."}
          </div>
        ) : (
          <div className={styles.coursesGrid}>
            {courses.map((c) => (
              <Link key={c.slug} href={`/courses/${c.slug}`} className={styles.courseCard}>
                <div className={styles.cardBanner}>
                  <div className={styles.badgeRow}>
                    <span className={styles.cefrBadge}>{c.cefr_level}</span>
                    <span className={styles.audienceBadge}>
                      {audience[c.target_audience] || c.target_audience || c.skill_category}
                    </span>
                    <span style={{ fontSize: "var(--font-size-meta)", fontWeight: 700, color: "var(--color-learning-teal)" }}>
                      {c.is_premium ? (isFa ? "اشتراک ویژه" : "Premium") : (isFa ? "رایگان" : "Free")}
                    </span>
                  </div>
                  <h2 className={styles.courseTitleFa}>{isFa ? c.title_fa : c.title_en || c.title_fa}</h2>
                  {isFa && <div lang="en" className={styles.courseTitleEn}>{c.title_en}</div>}
                </div>

                <div className={styles.cardBody}>
                  <p className={styles.courseDesc}>{isFa ? c.description_fa : c.description_en || c.description_fa}</p>
                  <div style={{ display: "flex", gap: "var(--space-4)", fontSize: "var(--font-size-small)", color: "var(--color-text-muted)" }}>
                    <span>⏱️ {c.estimated_hours} {isFa ? "ساعت آموزش" : c.estimated_hours === 1 ? "hour" : "hours"}</span>
                    <span>📚 {c.total_modules} {isFa ? "فصل آموزشی" : c.total_modules === 1 ? "module" : "modules"}</span>
                  </div>
                </div>

                <div className={styles.cardFooter}>
                  <span style={{ fontWeight: 700, fontSize: "var(--font-size-small)", color: "var(--color-link)" }}>
                    {isFa ? "مشاهده سرفصل‌ها و شروع یادگیری" : "View syllabus"}
                  </span>
                  <span style={{ color: "var(--color-link)" }}>{isFa ? "←" : "→"}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
