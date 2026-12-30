"use client";
import { useEffect, useState } from "react";
import { endooraApi } from "@/lib/endoora-api";
import type { LearnerHome } from "@/lib/learner-dashboard";

type Lesson = {
  id: string;
  title_fa: string;
  title_en: string;
  is_locked: boolean;
  is_completed: boolean;
  duration_minutes: number;
};
type Course = { modules: { lessons: Lesson[] }[] };

export function useCourseTask(course: LearnerHome["active_course"]) {
  const slug = typeof course?.slug === "string" ? encodeURIComponent(course.slug) : "";
  const completed = Number(course?.progress_percent) >= 100;
  const [next, setNext] = useState<{ slug: string; lesson: Lesson }>();
  useEffect(() => {
    if (!slug || completed) return;
    const controller = new AbortController();
    void endooraApi<Course>(`/courses/${slug}/`, { signal: controller.signal })
      .then(({ modules }) => {
        const lesson = modules.flatMap((module) => module.lessons).find((l) => !l.is_completed && !l.is_locked);
        if (!controller.signal.aborted && lesson) setNext({ slug, lesson });
      }).catch(() => { /* Keep the course link when the syllabus is unavailable. */ });
    return () => controller.abort();
  }, [slug, completed]);

  if (!slug || completed) return null;
  const title = String(course?.title_fa || course?.title_en || "دوره من");
  const lesson = next?.slug === slug ? next.lesson : null;
  const duration = lesson && lesson.duration_minutes > 0 ? ` · ${lesson.duration_minutes.toLocaleString("fa-IR")} دقیقه` : "";
  return {
    minutes: lesson?.duration_minutes,
    icon: "learn" as const, label: "ادامه دورهٔ من",
    title: lesson?.title_fa || lesson?.title_en || title,
    detail: lesson ? title + duration : "فهرست درس‌ها و پیشرفت دوره را ببین.",
    button: lesson ? "ادامه درس" : "ادامه دوره",
    href: `/courses/${slug}` + (lesson ? `/lessons/${encodeURIComponent(lesson.id)}` : ""),
  };
}
