import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/marketing/PublicShell";
import { SpeakingPracticeStudio } from "@/components/speaking/SpeakingPracticeStudio";
import {
  ALL_SPEAKING_SESSIONS,
  getSpeakingSessionById,
} from "@/data/speaking";
import { getSpeakingSessionAudio } from "@/lib/speaking/audio-manifest";

export function generateStaticParams() {
  return ALL_SPEAKING_SESSIONS.map((session) => ({
    sessionId: session.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}): Promise<Metadata> {
  const { sessionId } = await params;
  const session = getSpeakingSessionById(sessionId);
  if (!session) return {};

  return {
    title: `${session.level}: ${session.titleEn} | برنامه جامع Speaking ایندورا`,
    description: `جلسه تمرینی ۶ مرحله‌ای اسپیکینگ (${session.titleFa}) برای سطح ${session.level} شامل Listening، Shadowing، Vocabulary، First Speaking، Feedback و Repetition.`,
  };
}

export default async function SpeakingSessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  const session = getSpeakingSessionById(sessionId);
  if (!session) {
    notFound();
  }

  const audioManifest = getSpeakingSessionAudio(session.id);

  return (
    <PublicShell locale="fa" currentPath="/skills/speaking">
      <SpeakingPracticeStudio session={session} audioManifest={audioManifest} />
    </PublicShell>
  );
}
