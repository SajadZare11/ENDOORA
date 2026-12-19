import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/marketing/PublicShell";
import { GrammarLessonStudio } from "@/components/grammar/GrammarLessonStudio";
import {
  ALL_GRAMMAR_LESSONS,
  getGrammarLessonById,
} from "@/data/grammar";

export function generateStaticParams() {
  return ALL_GRAMMAR_LESSONS.map((lesson) => ({
    lessonId: lesson.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}): Promise<Metadata> {
  const { lessonId } = await params;
  const lesson = getGrammarLessonById(lessonId);
  if (!lesson) return {};

  return {
    title: `${lesson.level} درس ${lesson.lessonNumber}: ${lesson.titleFa} | برنامهٔ جامع گرامر ایندورا`,
    description: `استودیو ۷ مرحله‌ای درس «${lesson.titleFa}» (${lesson.titleEn}) سطح ${lesson.level}: سنجش اولیه، فهم قاعده، مثال‌ها، تمرین کنترل‌شده، اصلاح خطا، تولید شخصی، آزمون بدون جزوه و برگهٔ گرامر.`,
  };
}

export default async function GrammarLessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const lesson = getGrammarLessonById(lessonId);
  if (!lesson) {
    notFound();
  }

  return (
    <PublicShell locale="fa" currentPath="/skills/grammar">
      <GrammarLessonStudio lesson={lesson} />
    </PublicShell>
  );
}
