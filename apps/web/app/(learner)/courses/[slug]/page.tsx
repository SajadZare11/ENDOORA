import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { courseLocale, type CoursePageProps } from "../locale";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/marketing/PublicShell";
import styles from "../courses.module.css";

export const dynamic = "force-dynamic";

interface SyllabusLesson {
  id: string;
  title_fa: string;
  title_en: string;
  order: number;
  duration_minutes: number;
  is_free_preview: boolean;
  is_locked: boolean;
  is_completed: boolean;
}

interface SyllabusModule {
  id: string;
  title_fa: string;
  title_en: string;
  order: number;
  description_fa: string;
  lessons: SyllabusLesson[];
}

interface CourseSyllabusResponse {
  id: string;
  slug: string;
  title_fa: string;
  title_en: string;
  description_fa: string;
  description_en: string;
  cefr_level: string;
  estimated_hours: number;
  is_premium: boolean;
  is_user_entitled: boolean;
  author_name: string;
  source_attribution: string;
  modules: SyllabusModule[];
  enrollment: { progress_percent: number } | null;
}

async function fetchCourseSyllabus(slug: string): Promise<CourseSyllabusResponse | null> {
  const apiBase = (
    process.env.ENDOORA_API_INTERNAL_URL ??
    process.env.NEXT_PUBLIC_API_BASE_URL ??
    "http://127.0.0.1:8000"
  ).replace(/\/+$/, "");

  try {
    const cookieStore = await cookies();
    const cookieHeader = cookieStore.toString();
    const res = await fetch(`${apiBase}/api/courses/${encodeURIComponent(slug)}/`, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "X-Forwarded-Proto": "https",
        ...(cookieHeader ? { Cookie: cookieHeader } : {}),
      },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params, searchParams,
}: CoursePageProps & {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const locale = await courseLocale(searchParams);
  const isFa = locale === "fa";
  const course = await fetchCourseSyllabus(slug);
  if (!course) {
    return { title: isFa ? "جزئیات دوره | ایندورا" : "Course details | Endoora" };
  }
  return {
    title: isFa ? `${course.title_fa} | دوره‌های ایندورا` : `${course.title_en || course.title_fa} | Endoora`,
    description: isFa ? course.description_fa : course.description_en || course.description_fa,
  };
}

export default async function CourseDetailPage({
  params, searchParams,
}: CoursePageProps & {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const locale = await courseLocale(searchParams);
  const isFa = locale === "fa";
  const course = await fetchCourseSyllabus(slug);
  if (!course) notFound();

  return (
    <PublicShell locale={locale} currentPath="/courses">
      <div className={styles.container} dir={isFa ? "rtl" : "ltr"}>
        <Link
          href="/courses"
          style={{
            color: "var(--color-link)",
            fontWeight: 700,
            textDecoration: "none",
            display: "inline-block",
            marginBottom: "var(--space-4)",
          }}
        >
          {isFa ? "بازگشت به کاتالوگ دوره‌ها" : "← Back to courses"}
        </Link>

        <header className={styles.header}>
          <div>
            <div style={{ display: "flex", gap: "var(--space-2)", marginBottom: "var(--space-2)" }}>
              <span className={styles.cefrBadge}>{course.cefr_level}</span>
              <span className={styles.audienceBadge}>{course.estimated_hours} {isFa ? "ساعت محتوا" : course.estimated_hours === 1 ? "hour" : "hours"}</span>
            </div>
            <h1 className={styles.title}>{isFa ? course.title_fa : course.title_en || course.title_fa}</h1>
            <div
              style={{
                color: "var(--color-text-muted)",
                fontFamily: "var(--font-family-latin)",
                direction: "ltr",
                textAlign: "right",
                marginBottom: "var(--space-3)",
              }}
            >
              {isFa && <span lang="en">{course.title_en}</span>}
            </div>
            <p className={styles.subtitle}>{isFa ? course.description_fa : course.description_en || course.description_fa}</p>
            {course.enrollment && <p role="status">{isFa ? "پیشرفت دوره" : "Course progress"} <bdi>{course.enrollment.progress_percent}%</bdi></p>}
          </div>
        </header>

        {/* Modules Syllabus List */}
        <section style={{ marginBlockEnd: "var(--space-10)" }}>
          <h2 style={{ fontSize: "var(--font-size-h2)", fontWeight: 800, marginBottom: "var(--space-4)" }}>
            {isFa ? "سرفصل‌های آموزشی دوره" : "Course syllabus"}
          </h2>

          <div style={{ display: "grid", gap: "var(--space-6)" }}>
            {course.modules.map((module) => (
              <div
                key={module.id}
                style={{
                  background: "var(--color-surface)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "var(--radius-card)",
                  padding: "var(--space-5)",
                  boxShadow: "var(--shadow-subtle)",
                }}
              >
                <h3 style={{ fontSize: "var(--font-size-h3)", fontWeight: 700, marginBottom: "var(--space-1)" }}>
                  {isFa ? module.title_fa : module.title_en || module.title_fa}
                </h3>
                <div
                  style={{
                    fontSize: "var(--font-size-small)",
                    color: "var(--color-text-muted)",
                    direction: "ltr",
                    textAlign: "right",
                    fontFamily: "var(--font-family-latin)",
                    marginBottom: "var(--space-4)",
                  }}
                >
                  {isFa && <span lang="en">{module.title_en}</span>}
                </div>

                <div style={{ display: "grid", gap: "var(--space-3)", flexWrap: "wrap" }}>
                  {module.lessons.map((lesson) => (
                    <div
                      key={lesson.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "var(--space-3) var(--space-4)",
                        background: "var(--color-surface-subtle)",
                        borderRadius: "var(--radius-control)",
                        flexWrap: "wrap",
                        gap: "var(--space-2)",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", flexWrap: "wrap" }}>
                        <span>{lesson.is_locked ? "🔒" : lesson.is_completed ? (isFa ? "✓ تکمیل شده" : "✓ Completed") : "🟢"}</span>
                        <strong style={{ fontSize: "var(--font-size-small)" }}>{isFa ? lesson.title_fa : lesson.title_en || lesson.title_fa}</strong>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", flexWrap: "wrap" }}>
                        <span style={{ fontSize: "var(--font-size-meta)", color: "var(--color-text-muted)" }}>
                          {lesson.duration_minutes} {isFa ? "دقیقه" : "min"}
                        </span>
                        {lesson.is_free_preview ? (
                          <span style={{ fontSize: "var(--font-size-meta)", color: "var(--color-learning-teal)", fontWeight: 700 }}>
                            {isFa ? "پیش‌نمایش رایگان" : "Free preview"}
                          </span>
                        ) : lesson.is_locked ? (
                          <span style={{ fontSize: "var(--font-size-meta)", color: "var(--color-achievement-amber)", fontWeight: 700 }}>
                            {isFa ? "اشتراک ویژه" : "Premium"}
                          </span>
                        ) : (
                          <span style={{ fontSize: "var(--font-size-meta)", color: "var(--color-learning-teal)", fontWeight: 700 }}>
                            {isFa ? "باز شده" : "Unlocked"}
                          </span>
                        )}
                        <Link
                          href={`/courses/${course.slug}/lessons/${lesson.id}`}
                          style={{
                            paddingInline: "var(--space-3)",
                            paddingBlock: "var(--space-1)",
                            background: lesson.is_free_preview ? "var(--color-action)" : "var(--color-surface)",
                            color: lesson.is_free_preview ? "var(--color-white)" : "var(--color-text)",
                            border: "1px solid var(--color-border)",
                            borderRadius: "var(--radius-control)",
                            fontSize: "var(--font-size-small)",
                            fontWeight: 700,
                            textDecoration: "none",
                          }}
                        >
                          {lesson.is_completed ? (isFa ? "مرور درس" : "Review lesson")
                            : lesson.is_free_preview ? (isFa ? "شروع رایگان" : "Start free")
                            : (isFa ? "مشاهده درس" : "View lesson")}
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Author and attribution footer */}
        <footer
          style={{
            padding: "var(--space-4)",
            background: "var(--color-surface-subtle)",
            borderRadius: "var(--radius-card)",
            fontSize: "var(--font-size-small)",
            color: "var(--color-text-muted)",
          }}
        >
          <div>
            <strong>{isFa ? "تألیف و نظارت علمی" : "Author"} </strong>
            {course.author_name}
          </div>
          <div style={{ marginTop: "0.25rem" }}>
            <strong>{isFa ? "منبع و مجوز" : "Source and license"} </strong>
            <bdi>{course.source_attribution}</bdi>
          </div>
        </footer>
      </div>
    </PublicShell>
  );
}
