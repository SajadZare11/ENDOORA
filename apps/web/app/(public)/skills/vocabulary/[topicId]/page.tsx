import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/marketing/PublicShell";
import { VocabularyPracticeStudio } from "@/components/vocabulary/VocabularyPracticeStudio";
import {
  ALL_VOCAB_TOPICS,
  getVocabTopicById,
} from "@/data/vocabulary";
import { getVocabTopicAudio } from "@/lib/vocabulary/audio-manifest";

export function generateStaticParams() {
  return ALL_VOCAB_TOPICS.map((topic) => ({
    topicId: topic.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ topicId: string }>;
}): Promise<Metadata> {
  const { topicId } = await params;
  const topic = getVocabTopicById(topicId);
  if (!topic) return {};

  return {
    title: `${topic.level}: ${topic.titleEn} | برنامه جامع واژگان ایندورا`,
    description: `چرخه ۷ مرحله‌ای یادگیری واژگان (${topic.titleFa}) در سطح ${topic.level} شامل مرور لایتنر، متن و صوت، استخراج، پرونده واژگانی، بازیابی فعال، تولید زبان و روانی.`,
  };
}

export default async function VocabularyTopicStudioPage({
  params,
}: {
  params: Promise<{ topicId: string }>;
}) {
  const { topicId } = await params;
  const topic = getVocabTopicById(topicId);
  if (!topic) {
    notFound();
  }

  const idx = ALL_VOCAB_TOPICS.findIndex((t) => t.id === topic.id);
  const prevTopicId = idx > 0 ? ALL_VOCAB_TOPICS[idx - 1]?.id : undefined;
  const nextTopicId =
    idx >= 0 && idx < ALL_VOCAB_TOPICS.length - 1
      ? ALL_VOCAB_TOPICS[idx + 1]?.id
      : undefined;

  const audioManifest = getVocabTopicAudio(topic.id);

  return (
    <PublicShell locale="fa" currentPath="/skills/vocabulary">
      <VocabularyPracticeStudio
        topic={topic}
        prevTopicId={prevTopicId}
        nextTopicId={nextTopicId}
        audioManifest={audioManifest}
      />
    </PublicShell>
  );
}
