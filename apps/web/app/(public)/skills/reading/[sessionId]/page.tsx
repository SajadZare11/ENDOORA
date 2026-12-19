import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/marketing/PublicShell";
import { ReadingPracticeStudio } from "@/components/reading/ReadingPracticeStudio";
import { ALL_READING_SESSIONS, getReadingSessionById } from "@/data/reading";

export function generateStaticParams() {
  return ALL_READING_SESSIONS.map((session) => ({
    sessionId: session.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}): Promise<Metadata> {
  const { sessionId } = await params;
  const session = getReadingSessionById(sessionId);
  if (!session) return {};

  return {
    title: `${session.level}: ${session.titleEn} | برنامه جامع Reading ایندورا`,
    description: `جلسه تمرینی ۶ مرحله‌ای Reading (${session.titleFa}) برای سطح ${session.level} شامل Pre-reading، First Reading با سنجش WPM، Comprehension، Vocabulary & Language، Critical Reading و Retelling.`,
  };
}

export default async function ReadingSessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  const session = getReadingSessionById(sessionId);
  if (!session) {
    notFound();
  }

  return (
    <PublicShell locale="fa" currentPath="/skills/reading">
      <ReadingPracticeStudio session={session} />
    </PublicShell>
  );
}
