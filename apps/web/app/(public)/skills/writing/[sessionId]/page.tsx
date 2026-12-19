import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/marketing/PublicShell";
import { WritingPracticeStudio } from "@/components/writing/WritingPracticeStudio";
import {
  ALL_WRITING_SESSIONS,
  getWritingSessionById,
} from "@/data/writing";

export function generateStaticParams() {
  return ALL_WRITING_SESSIONS.map((session) => ({
    sessionId: session.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}): Promise<Metadata> {
  const { sessionId } = await params;
  const session = getWritingSessionById(sessionId);
  if (!session) return {};

  return {
    title: `${session.level}: ${session.titleEn} | برنامه جامع Writing ایندورا`,
    description: `جلسه تمرینی ۶ مرحله‌ای رایتینگ (${session.titleFa}) برای سطح ${session.level} شامل Idea Generation، Planning، First Draft، Language Development، Editing و Final Writing.`,
  };
}

export default async function WritingSessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  const session = getWritingSessionById(sessionId);
  if (!session) {
    notFound();
  }

  return (
    <PublicShell locale="fa" currentPath="/skills/writing">
      <WritingPracticeStudio session={session} />
    </PublicShell>
  );
}
