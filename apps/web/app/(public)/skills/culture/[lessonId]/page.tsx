import { CultureSession } from "@/components/culture/CultureSession";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/marketing/PublicShell";
import { CultureCapstoneStudio } from "@/components/culture/CultureCapstoneStudio";
import { CulturePracticeStudio } from "@/components/culture/CulturePracticeStudio";
import {
  ALL_CULTURE_CAPSTONES,
  ALL_CULTURE_LESSONS,
  getCultureCapstoneById,
  getCultureLessonById,
} from "@/data/culture";

export function generateStaticParams() {
  return [
    ...ALL_CULTURE_LESSONS.map((lesson) => ({ lessonId: lesson.id })),
    ...ALL_CULTURE_CAPSTONES.map((capstone) => ({ lessonId: capstone.id })),
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}): Promise<Metadata> {
  const { lessonId } = await params;

  const lesson = getCultureLessonById(lessonId);
  if (lesson) {
    return {
      title: `${lesson.level} درس ${lesson.lessonNumber}: ${lesson.titleFa} | فرهنگ آمریکایی ایندورا`,
      description: `آموزش موقعیتی ۷ مرحله‌ای (${lesson.titleEn}) برای سطح ${lesson.level} شامل دیالوگ واقعی آمریکایی، زبان کاربردی، تحلیل فرهنگی و کاربردشناختی، تلفظ، نقش‌آفرینی و دفتر فرهنگ.`,
    };
  }

  const capstone = getCultureCapstoneById(lessonId);
  if (capstone) {
    return {
      title: `پروژه پایان سطح ${capstone.level}: ${capstone.titleFa} | فرهنگ آمریکایی ایندورا`,
      description: capstone.summaryFa,
    };
  }

  return {};
}

export default async function CultureLessonRoutePage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;

  const lesson = getCultureLessonById(lessonId);
  if (lesson) {
    return (
      <PublicShell locale="fa" currentPath="/skills/culture">
        <CultureSession>
          <CulturePracticeStudio lesson={lesson} />
        </CultureSession>
      </PublicShell>
    );
  }

  const capstone = getCultureCapstoneById(lessonId);
  if (capstone) {
    return (
      <PublicShell locale="fa" currentPath="/skills/culture">
        <CultureSession>
          <CultureCapstoneStudio capstone={capstone} />
        </CultureSession>
      </PublicShell>
    );
  }

  notFound();
}
