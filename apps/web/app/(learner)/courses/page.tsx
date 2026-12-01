import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/components/marketing/PublicShell";
import styles from "./courses.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "دوره‌های آموزشی تعاملی | ایندورا",
  description:
    "کاتالوگ جامع دوره‌های زبان انگلیسی، آمادگی آیلتس و کنکور سراسری با سیلابس مدولار و ویدئوهای تعاملی.",
};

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
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return { courses: [], unavailable: true };
    const data = await res.json();
    const list = Array.isArray(data) ? data : Array.isArray(data?.results) ? data.results : [];
    return { courses: list, unavailable: false };
  } catch {
    return { courses: [], unavailable: true };
  }
}

export default async function CoursesCatalogPage() {
  const { courses, unavailable } = await fetchCourses();

  return (
    <PublicShell locale="fa" currentPath="/courses">
      <div className={styles.container} dir="rtl">
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>دوره‌های آموزشی ایندورا</h1>
            <p className={styles.subtitle}>
              دوره‌های مدولار با سرفصل‌های ساختاریافته، ویدئوهای آموزشی، تمرین‌های تعاملی و پیش‌نمایش رایگان جلسه اول.
            </p>
          </div>
          <Link
            href="/skills"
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
            مرکز دانش مهارت‌ها ←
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
            سرویس کاتالوگ دوره‌ها در حال حاضر در دسترس نیست. لطفاً چند لحظه دیگر صفحه را بارگذاری مجدد کنید.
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
            هنوز دوره‌ای در کاتالوگ منتشر نشده است.
          </div>
        ) : (
          <div className={styles.coursesGrid}>
            {courses.map((c) => (
              <Link key={c.slug} href={`/courses/${c.slug}`} className={styles.courseCard}>
                <div className={styles.cardBanner}>
                  <div className={styles.badgeRow}>
                    <span className={styles.cefrBadge}>{c.cefr_level}</span>
                    <span className={styles.audienceBadge}>
                      {AUDIENCE_LABELS[c.target_audience] || c.target_audience || c.skill_category}
                    </span>
                    <span style={{ fontSize: "var(--font-size-meta)", fontWeight: 700, color: "var(--color-learning-teal)" }}>
                      ✓ پیش‌نمایش رایگان
                    </span>
                  </div>
                  <h2 className={styles.courseTitleFa}>{c.title_fa}</h2>
                  <div className={styles.courseTitleEn}>{c.title_en}</div>
                </div>

                <div className={styles.cardBody}>
                  <p className={styles.courseDesc}>{c.description_fa}</p>
                  <div style={{ display: "flex", gap: "var(--space-4)", fontSize: "var(--font-size-small)", color: "var(--color-text-muted)" }}>
                    <span>⏱️ {c.estimated_hours} ساعت آموزش</span>
                    <span>📚 {c.total_modules} فصل آموزشی</span>
                  </div>
                </div>

                <div className={styles.cardFooter}>
                  <span style={{ fontWeight: 700, fontSize: "var(--font-size-small)", color: "var(--color-link)" }}>
                    مشاهده سرفصل‌ها و شروع یادگیری
                  </span>
                  <span style={{ color: "var(--color-link)" }}>←</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
