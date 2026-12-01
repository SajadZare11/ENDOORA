import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import type { LessonData, QuizQuestion } from "@endoora/contracts";
import { getLessonById, getLessonBySlug } from "@/lib/lessons";
import { LessonPlayer } from "@/components/learning/LessonPlayer";

export const dynamic = "force-dynamic";

interface BackendQuizItem {
  prompt_fa?: string;
  prompt_en?: string;
  options?: string[];
  correct_index?: number;
  explanation_fa?: string;
  explanation_en?: string;
}

interface BackendLessonDetail {
  id: string;
  course_slug: string;
  course_title_fa: string;
  course_title_en: string;
  title_fa: string;
  title_en: string;
  duration_minutes: number;
  is_free_preview: boolean;
  is_locked: boolean;
  content_body_fa: string;
  content_body_en: string;
  transcript_fa?: string;
  transcript_en?: string;
  quiz_data?: BackendQuizItem[];
  paywall_info?: {
    plan_name: string;
    display_price_toman: number;
    cta_url: string;
    message_fa: string;
    message_en: string;
  } | null;
}

async function fetchBackendLesson(slug: string, lessonId: string): Promise<BackendLessonDetail | null> {
  const apiBase = (
    process.env.ENDOORA_API_INTERNAL_URL ??
    process.env.NEXT_PUBLIC_API_BASE_URL ??
    "http://127.0.0.1:8000"
  ).replace(/\/+$/, "");

  try {
    const cookieStore = await cookies();
    const cookieHeader = cookieStore.toString();
    const res = await fetch(
      `${apiBase}/api/courses/${encodeURIComponent(slug)}/lessons/${encodeURIComponent(lessonId)}/`,
      {
        cache: "no-store",
        headers: {
          Accept: "application/json",
          ...(cookieHeader ? { Cookie: cookieHeader } : {}),
        },
      }
    );
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; lessonId: string }>;
}): Promise<Metadata> {
  const { slug, lessonId } = await params;

  const backendLesson = await fetchBackendLesson(slug, lessonId);
  if (backendLesson) {
    return {
      title: `${backendLesson.title_fa} | ${backendLesson.course_title_fa}`,
      description: backendLesson.title_en,
    };
  }

  const jsonLesson = (await getLessonById(lessonId)) || (await getLessonBySlug(lessonId));
  if (jsonLesson) {
    return {
      title: `${jsonLesson.title.fa} | ${jsonLesson.title.en} - ایندورا`,
      description: jsonLesson.grammar.explanation_fa,
    };
  }

  return {};
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ slug: string; lessonId: string }>;
}) {
  const { slug, lessonId } = await params;

  const backendLesson = await fetchBackendLesson(slug, lessonId);
  if (backendLesson) {
    if (backendLesson.is_locked) {
      return (
        <main
          dir="rtl"
          style={{
            maxWidth: "46rem",
            marginInline: "auto",
            paddingBlock: "3rem",
            paddingInline: "1.25rem",
          }}
        >
          <Link href={`/courses/${backendLesson.course_slug}`} style={{ color: "var(--color-link)", fontWeight: 700, textDecoration: "none" }}>
            ← بازگشت به سرفصل‌های دوره
          </Link>
          <section
            style={{
              marginTop: "1.5rem",
              padding: "2rem",
              borderRadius: "var(--radius-card)",
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
            }}
          >
            <h1 style={{ marginTop: 0 }}>{backendLesson.title_fa}</h1>
            <p style={{ color: "var(--color-text-muted)" }}>{backendLesson.content_body_fa}</p>
            <div
              style={{
                marginTop: "1.5rem",
                padding: "1.25rem",
                borderRadius: "var(--radius-control)",
                background: "var(--color-surface-subtle)",
                border: "1px solid var(--color-border)",
              }}
            >
              <p style={{ marginTop: 0, fontWeight: 700 }}>
                {backendLesson.paywall_info?.message_fa ||
                  "این درس مخصوص اعضای ویژه ایندورا است."}
              </p>
              <Link
                href={backendLesson.paywall_info?.cta_url || "/account"}
                style={{
                  display: "inline-block",
                  padding: "0.65rem 1.25rem",
                  borderRadius: "var(--radius-control)",
                  background: "var(--color-action)",
                  color: "var(--color-white)",
                  fontWeight: 700,
                  textDecoration: "none",
                }}
              >
                فعال‌سازی اشتراک ویژه
              </Link>
            </div>
          </section>
        </main>
      );
    }

    const quizItems: QuizQuestion[] = Array.isArray(backendLesson.quiz_data)
      ? backendLesson.quiz_data
          .filter((item) => Array.isArray(item.options) && item.options.length > 0)
          .map((item, idx) => ({
            type: "multiple_choice" as const,
            id: `q_${backendLesson.id}_${idx}`,
            prompt: {
              en: item.prompt_en || item.prompt_fa || "Question",
              fa: item.prompt_fa || item.prompt_en || "سؤال",
            },
            options: item.options || [],
            correctIndex: Number(item.correct_index ?? 0),
            explanation: {
              fa: item.explanation_fa || item.explanation_en || "",
            },
          }))
      : [];

    const adaptedLesson: LessonData = {
      id: backendLesson.id,
      slug: `${backendLesson.course_slug}_${backendLesson.id}`,
      level: "B1",
      title: {
        en: backendLesson.title_en,
        fa: backendLesson.title_fa,
      },
      durationMinutes: backendLesson.duration_minutes || 15,
      vocabulary: [],
      grammar: {
        title: {
          en: backendLesson.title_en,
          fa: backendLesson.title_fa,
        },
        explanation_fa: backendLesson.content_body_fa || "",
        rules: [],
        examples: [
          {
            en: backendLesson.content_body_en || backendLesson.title_en,
            fa: backendLesson.content_body_fa || backendLesson.title_fa,
          },
        ],
      },
      reading: {
        title: {
          en: backendLesson.title_en,
          fa: backendLesson.title_fa,
        },
        sentences: [
          {
            id: "s1",
            en: backendLesson.content_body_en || backendLesson.transcript_en || backendLesson.title_en,
            fa: backendLesson.content_body_fa || backendLesson.transcript_fa || backendLesson.title_fa,
            vocabulary: [],
          },
        ],
      },
      quiz: quizItems,
    };

    return (
      <LessonPlayer
        lesson={adaptedLesson}
        courseSlug={backendLesson.course_slug}
        courseTitleFa={backendLesson.course_title_fa}
      />
    );
  }

  const jsonLesson = (await getLessonById(lessonId)) || (await getLessonBySlug(lessonId));
  if (jsonLesson) {
    return <LessonPlayer lesson={jsonLesson} courseSlug={slug} />;
  }

  notFound();
}
