"use client";

import { useEffect, useMemo, useState } from "react";
import { useLearnerHome } from "./LearnerShell";
import { useTwin } from "@/components/twin/useTwin";
import { TWIN_CATALOG } from "@/lib/ai/learner-twin-store";
import { DktEngine, type DktPredictionResult } from "@/lib/dkt-engine/dkt-engine";
import { computeCefrVocabularyRetention } from "@/lib/dkt-engine/cefr-vocab-retention";
import { endooraIndexToCefr } from "@/lib/adaptive-engine";

interface SkillMetric {
  id: "grammar" | "vocabulary" | "reading" | "listening" | "speaking" | "writing";
  nameFa: string;
  nameEn: string;
  cefr: string;
  percent: number;
  evidenceCount: number;
  isCalibrated: boolean;
  practiceHref: string;
  practiceLabelFa: string;
  practiceLabelEn: string;
}

export function useSkillMetrics() {
  const { data } = useLearnerHome();
  const snapshot = useTwin();

  const placementCompleted =
    data.path_steps?.find((step) => step.id === "placement")?.state === "complete";

  // Dynamic DKT predictions (initialized to null to prevent SSR hydration mismatch; loaded on mount via useEffect)
  const [dktPredictions, setDktPredictions] = useState<DktPredictionResult | null>(null);

  useEffect(() => {
    const handleUpdate = () => {
      try {
        setDktPredictions(DktEngine.getInstance().getPredictions());
      } catch {
        // Safe fallback
      }
    };
    handleUpdate();
    window.addEventListener("endoora_twin_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener("endoora_twin_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  // Compute dynamic 6 skills from Learner Twin + DKT-Forget + Leitner SRS
  const dynamicSkills = useMemo<SkillMetric[]>(() => {
    // Baseline defaults (calibrated reference priors)
    const BASELINES = {
      grammar: 68,
      vocabulary: 72,
      reading: 60,
      listening: 65,
      speaking: 54,
      writing: 58,
    };

    // 1. Grammar: DKT 5-domain average + Twin AEF grammar nodes mean
    const grammarDomains = ["tenses", "modals", "conditionals", "passive", "clauses"] as const;
    const dktGrammarSum = grammarDomains.reduce((sum, d) => {
      return sum + (dktPredictions?.domainMastery[d]?.currentRecallProb ?? 0.5);
    }, 0);
    const dktGrammarAvg = dktGrammarSum / grammarDomains.length;
    const dktInteractions = dktPredictions?.totalInteractions ?? 0;

    const grammarNodes = snapshot?.nodes.filter((n) => {
      const cat = TWIN_CATALOG.find((c) => c.skillId === n.skillId);
      return cat?.domain !== "discourse";
    }) ?? [];
    const twinGrammarCount = grammarNodes.reduce((sum, n) => sum + (n.evidenceCount ?? 0), 0);
    const twinGrammarMean = grammarNodes.length
      ? grammarNodes.reduce((sum, n) => sum + n.mean, 0) / grammarNodes.length
      : 0.55;

    const hasGrammarEvidence = dktInteractions > 0 || twinGrammarCount > 0;
    const grammarScore = hasGrammarEvidence
      ? dktInteractions > 0 && twinGrammarCount > 0
        ? 0.5 * dktGrammarAvg + 0.5 * twinGrammarMean
        : dktInteractions > 0
        ? dktGrammarAvg
        : twinGrammarMean
      : placementCompleted
      ? BASELINES.grammar / 100
      : (BASELINES.grammar * 0.7) / 100;
    const grammarPercent = Math.round(grammarScore * 100);
    const grammarEvidenceCount = dktInteractions + twinGrammarCount;

    // 2. Vocabulary: CEFR Leitner SRS retention index + Twin discourse nodes
    let vocabRetention = 0.72;
    let vocabEvidenceCount = 0;
    try {
      const vocabTelemetry = computeCefrVocabularyRetention();
      const masteredOrLearned = Object.values(vocabTelemetry.levels).reduce(
        (sum, l) => sum + l.learnedCount,
        0
      );
      if (masteredOrLearned > 0) {
        vocabRetention = vocabTelemetry.overallRetentionIndex / 100;
        vocabEvidenceCount += masteredOrLearned;
      }
    } catch {
      // Safe fallback
    }

    const vocabNodes = snapshot?.nodes.filter((n) => {
      const cat = TWIN_CATALOG.find((c) => c.skillId === n.skillId);
      return cat?.domain === "discourse";
    }) ?? [];
    const twinVocabCount = vocabNodes.reduce((sum, n) => sum + (n.evidenceCount ?? 0), 0);
    const twinVocabMean = vocabNodes.length
      ? vocabNodes.reduce((sum, n) => sum + n.mean, 0) / vocabNodes.length
      : 0.58;
    if (twinVocabCount > 0) {
      vocabEvidenceCount += twinVocabCount;
      vocabRetention = 0.5 * vocabRetention + 0.5 * twinVocabMean;
    }

    const hasVocabEvidence = vocabEvidenceCount > 0;
    const vocabScore = hasVocabEvidence
      ? vocabRetention
      : placementCompleted
      ? BASELINES.vocabulary / 100
      : (BASELINES.vocabulary * 0.7) / 100;
    const vocabPercent = Math.round(vocabScore * 100);

    // 3. Reading
    const readingBelief = snapshot?.modalityMastery.reading;
    const hasReadingEvidence = (readingBelief?.evidenceCount ?? 0) > 0;
    const readingPercent = hasReadingEvidence
      ? Math.round(readingBelief!.mean * 100)
      : placementCompleted
      ? BASELINES.reading
      : Math.round(BASELINES.reading * 0.7);
    const readingEvidenceCount = readingBelief?.evidenceCount ?? 0;

    // 4. Listening
    const listeningBelief = snapshot?.modalityMastery.listening;
    const hasListeningEvidence = (listeningBelief?.evidenceCount ?? 0) > 0;
    const listeningPercent = hasListeningEvidence
      ? Math.round(listeningBelief!.mean * 100)
      : placementCompleted
      ? BASELINES.listening
      : Math.round(BASELINES.listening * 0.7);
    const listeningEvidenceCount = listeningBelief?.evidenceCount ?? 0;

    // 5. Speaking
    const speakingBelief = snapshot?.modalityMastery.speaking;
    const hasSpeakingEvidence = (speakingBelief?.evidenceCount ?? 0) > 0;
    const speakingPercent = hasSpeakingEvidence
      ? Math.round(speakingBelief!.mean * 100)
      : placementCompleted
      ? BASELINES.speaking
      : Math.round(BASELINES.speaking * 0.7);
    const speakingEvidenceCount = speakingBelief?.evidenceCount ?? 0;

    // 6. Writing
    const writingBelief = snapshot?.modalityMastery.writing;
    const hasWritingEvidence = (writingBelief?.evidenceCount ?? 0) > 0;
    const writingPercent = hasWritingEvidence
      ? Math.round(writingBelief!.mean * 100)
      : placementCompleted
      ? BASELINES.writing
      : Math.round(BASELINES.writing * 0.7);
    const writingEvidenceCount = writingBelief?.evidenceCount ?? 0;

    return [
      {
        id: "grammar",
        nameFa: "دستور زبان (Grammar)",
        nameEn: "Grammar & Structure",
        cefr: hasGrammarEvidence || placementCompleted ? endooraIndexToCefr(grammarPercent) : "—",
        percent: grammarPercent,
        evidenceCount: grammarEvidenceCount,
        isCalibrated: hasGrammarEvidence || placementCompleted,
        practiceHref: "/practice-ai",
        practiceLabelFa: "تمرین هوشمند گرامر (Adaptive Practice)",
        practiceLabelEn: "Grammar Practice",
      },
      {
        id: "vocabulary",
        nameFa: "واژگان (Vocabulary)",
        nameEn: "Vocabulary & Collocations",
        cefr: hasVocabEvidence || placementCompleted ? endooraIndexToCefr(vocabPercent) : "—",
        percent: vocabPercent,
        evidenceCount: vocabEvidenceCount,
        isCalibrated: hasVocabEvidence || placementCompleted,
        practiceHref: "/leitner",
        practiceLabelFa: "مرور واژگان فاصله‌دار (SRS)",
        practiceLabelEn: "SRS Flashcards",
      },
      {
        id: "reading",
        nameFa: "درک مطلب (Reading)",
        nameEn: "Reading Comprehension",
        cefr: hasReadingEvidence || placementCompleted ? endooraIndexToCefr(readingPercent) : "—",
        percent: readingPercent,
        evidenceCount: readingEvidenceCount,
        isCalibrated: hasReadingEvidence || placementCompleted,
        practiceHref: "/placement",
        practiceLabelFa: "خواندن متون تحلیلی",
        practiceLabelEn: "Reading Texts",
      },
      {
        id: "listening",
        nameFa: "شنیداری (Listening)",
        nameEn: "Listening Comprehension",
        cefr: hasListeningEvidence || placementCompleted ? endooraIndexToCefr(listeningPercent) : "—",
        percent: listeningPercent,
        evidenceCount: listeningEvidenceCount,
        isCalibrated: hasListeningEvidence || placementCompleted,
        practiceHref: "/listening",
        practiceLabelFa: "آزمایشگاه صوتی و پادکست",
        practiceLabelEn: "Audio Lab",
      },
      {
        id: "speaking",
        nameFa: "گفتاری (Speaking)",
        nameEn: "Speaking & Articulation",
        cefr: hasSpeakingEvidence || placementCompleted ? endooraIndexToCefr(speakingPercent) : "—",
        percent: speakingPercent,
        evidenceCount: speakingEvidenceCount,
        isCalibrated: hasSpeakingEvidence || placementCompleted,
        practiceHref: "/pronunciation",
        practiceLabelFa: "آزمایشگاه تلفظ عصبی (GOP)",
        practiceLabelEn: "Voice Lab",
      },
      {
        id: "writing",
        nameFa: "نگارش (Writing)",
        nameEn: "Writing & Composition",
        cefr: hasWritingEvidence || placementCompleted ? endooraIndexToCefr(writingPercent) : "—",
        percent: writingPercent,
        evidenceCount: writingEvidenceCount,
        isCalibrated: hasWritingEvidence || placementCompleted,
        practiceHref: "/ielts/writing/ai-evaluator",
        practiceLabelFa: "منتور نگارش و هیت‌مپ معنایی (BERT)",
        practiceLabelEn: "Writing Mentor",
      },
    ];
  }, [snapshot, dktPredictions, placementCompleted]);
  return { dynamicSkills, snapshot, placementCompleted };
}
