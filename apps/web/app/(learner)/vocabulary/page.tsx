"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useLearnerHome } from "../../../components/learner/LearnerShell";
import { endooraApi, getErrorMessage } from "../../../lib/endoora-api";
import { Button, Input } from "@endoora/ui";
import styles from "./vocabulary.module.css";

interface VocabCandidate {
  id: string;
  term: string;
  lemma: string;
  partOfSpeech: string;
  meaningFa: string;
  phonetic: string;
  sourceText: string;
  sourceType: string;
}

interface VocabCard {
  id: string;
  term: string;
  lemma: string;
  partOfSpeech: string;
  meaningFa: string;
  phonetic: string;
  exampleSentence: string;
  collocationEn: string;
  sourceType: string;
  status: "new" | "learning" | "review" | "mastered";
  intervalDays: number;
  repetition: number;
  lapseCount: number;
  isLeech: boolean;
}

interface RawSrsCandidate {
  id: number | string;
  term: string;
  lemma?: string;
  part_of_speech?: string;
  meaning_fa?: string;
  phonetic?: string;
  source_text?: string;
  source_type?: string;
}

interface RawSrsItem {
  id: number | string;
  term: string;
  lemma?: string;
  part_of_speech?: string;
  meaning_fa?: string;
  phonetic?: string;
  example_sentence?: string;
  collocation_en?: string;
  source_type?: string;
  status?: string;
  interval_days?: number;
  repetition?: number;
  lapse_count?: number;
  is_leech?: boolean;
}

function mapCandidate(raw: RawSrsCandidate): VocabCandidate {
  return {
    id: String(raw.id),
    term: raw.term,
    lemma: raw.lemma || raw.term,
    partOfSpeech: raw.part_of_speech || "",
    meaningFa: raw.meaning_fa || "",
    phonetic: raw.phonetic || "",
    sourceText: raw.source_text || "",
    sourceType: raw.source_type || "activity",
  };
}

function normalizeStatus(value?: string): VocabCard["status"] {
  if (value === "learning" || value === "review" || value === "mastered") return value;
  return "new";
}

function mapCard(raw: RawSrsItem): VocabCard {
  return {
    id: String(raw.id),
    term: raw.term,
    lemma: raw.lemma || raw.term,
    partOfSpeech: raw.part_of_speech || "",
    meaningFa: raw.meaning_fa || "",
    phonetic: raw.phonetic || "",
    exampleSentence: raw.example_sentence || "",
    collocationEn: raw.collocation_en || "",
    sourceType: raw.source_type || "activity",
    status: normalizeStatus(raw.status),
    intervalDays: Number(raw.interval_days ?? 1),
    repetition: Number(raw.repetition ?? 0),
    lapseCount: Number(raw.lapse_count ?? 0),
    isLeech: Boolean(raw.is_leech),
  };
}

export default function VocabularyHubPage() {
  const { locale } = useLearnerHome();
  const isFa = locale === "fa";

  const [activeTab, setActiveTab] = useState<"inbox" | "deck" | "extract" | "leeches">("inbox");
  const [candidates, setCandidates] = useState<VocabCandidate[]>([]);
  const [cards, setCards] = useState<VocabCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [deckFilter, setDeckFilter] = useState<"all" | "learning" | "review" | "mastered" | "leeches">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [extractText, setExtractText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [editMeaningText, setEditMeaningText] = useState("");
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  const loadVocabulary = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [itemsRes, candsRes] = await Promise.all([
        endooraApi<RawSrsItem[]>("/srs/items/"),
        endooraApi<RawSrsCandidate[]>("/srs/candidates/"),
      ]);
      setCards(Array.isArray(itemsRes) ? itemsRes.map(mapCard) : []);
      setCandidates(Array.isArray(candsRes) ? candsRes.map(mapCandidate) : []);
    } catch (err) {
      setLoadError(getErrorMessage(err, isFa ? "fa" : "en"));
    } finally {
      setLoading(false);
    }
  }, [isFa]);

  useEffect(() => {
    void loadVocabulary();
  }, [loadVocabulary]);

  const handlePlayAudio = (term: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(term);
      utter.lang = "en-US";
      utter.rate = 0.9;
      window.speechSynthesis.speak(utter);
    }
  };

  const handleApprove = async (candId: string) => {
    const cand = candidates.find((c) => c.id === candId);
    if (!cand || submitting) return;
    setSubmitting(true);
    setStatusError(null);
    try {
      const created = await endooraApi<RawSrsItem>(`/srs/candidates/${candId}/approve/`, {
        method: "POST",
        json: {},
      });
      setCards((prev) => [mapCard(created), ...prev]);
      setCandidates((prev) => prev.filter((c) => c.id !== candId));
      setStatusFeedback(
        isFa
          ? `واژه "${cand.term}" با موفقیت به کارت‌های فعال SRS اضافه شد.`
          : `Word "${cand.term}" approved and added to your SRS review deck.`
      );
    } catch (err) {
      setStatusError(getErrorMessage(err, isFa ? "fa" : "en"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleIgnore = async (candId: string) => {
    if (submitting) return;
    setSubmitting(true);
    setStatusError(null);
    try {
      await endooraApi(`/srs/candidates/${candId}/ignore/`, {
        method: "POST",
        json: {},
      });
      setCandidates((prev) => prev.filter((c) => c.id !== candId));
      setStatusFeedback(
        isFa ? "واژه از صندوق ورودی حذف شد." : "Candidate dismissed from inbox."
      );
    } catch (err) {
      setStatusError(getErrorMessage(err, isFa ? "fa" : "en"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleExtractSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!extractText.trim() || submitting) return;
    setSubmitting(true);
    setStatusError(null);
    try {
      const res = await endooraApi<{ extracted_count: number; candidates: RawSrsCandidate[] }>("/srs/extract/", {
        method: "POST",
        json: {
          text: extractText.trim(),
          source_type: "custom_extraction",
        },
      });
      const added = Array.isArray(res.candidates) ? res.candidates.map(mapCandidate) : [];
      setCandidates((prev) => {
        const existingIds = new Set(prev.map((c) => c.id));
        const fresh = added.filter((c) => !existingIds.has(c.id));
        return [...fresh, ...prev];
      });
      setExtractText("");
      setActiveTab("inbox");
      setStatusFeedback(
        isFa
          ? `${res.extracted_count ?? added.length} واژه جدید استخراج و به صندوق ورودی اضافه شد.`
          : `${res.extracted_count ?? added.length} candidate words extracted to your inbox.`
      );
    } catch (err) {
      setStatusError(getErrorMessage(err, isFa ? "fa" : "en"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (card: VocabCard) => {
    setEditingCardId(card.id);
    setEditMeaningText(card.meaningFa);
  };

  const handleSaveEdit = async (cardId: string) => {
    if (submitting) return;
    setSubmitting(true);
    setStatusError(null);
    try {
      const updated = await endooraApi<RawSrsItem>(`/srs/items/${cardId}/`, {
        method: "PATCH",
        json: { meaning_fa: editMeaningText },
      });
      const mapped = mapCard(updated);
      setCards((prev) => prev.map((c) => (c.id === cardId ? mapped : c)));
      setEditingCardId(null);
      setStatusFeedback(
        isFa ? "معنی کارت با موفقیت اصلاح شد." : "Card meaning updated successfully."
      );
    } catch (err) {
      setStatusError(getErrorMessage(err, isFa ? "fa" : "en"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCard = async (cardId: string) => {
    if (submitting) return;
    setSubmitting(true);
    setStatusError(null);
    try {
      await endooraApi(`/srs/items/${cardId}/`, {
        method: "DELETE",
      });
      setCards((prev) => prev.filter((c) => c.id !== cardId));
      setStatusFeedback(
        isFa
          ? "کارت واژه و بافت متنی شخصی آن به طور کامل حذف شد."
          : "Card and associated personal context permanently removed."
      );
    } catch (err) {
      setStatusError(getErrorMessage(err, isFa ? "fa" : "en"));
    } finally {
      setSubmitting(false);
    }
  };

  const filteredCards = cards.filter((card) => {
    const matchesFilter =
      deckFilter === "all" ||
      (deckFilter === "leeches" ? card.isLeech : card.status === deckFilter);
    const matchesSearch =
      searchQuery.trim() === "" ||
      card.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
      card.meaningFa.includes(searchQuery);
    return matchesFilter && matchesSearch;
  });

  const dueCount = cards.filter((c) => c.status !== "mastered").length;
  const leechCount = cards.filter((c) => c.isLeech).length;

  return (
    <div className={styles.container}>
      <Link className={styles.backLink} href="/dashboard">
        <span aria-hidden="true">{isFa ? "←" : "→"}</span>
        {isFa ? "بازگشت به داشبورد" : "Back to dashboard"}
      </Link>

      {/* Hero Section */}
      <section className={styles.heroCard}>
        <div className={styles.heroHeader}>
          <div>
            <h1 className={styles.heroTitle}>
              {isFa ? "مدیریت واژگان و مرور فاصله‌دار (SRS)" : "Vocabulary Bank & SRS Review"}
            </h1>
            <p className={styles.heroSubtitle}>
              {isFa
                ? "واژگان جدید از رایتینگ‌ها، مکالمات و تکالیف شما شناسایی می‌شوند و پس از تأیید شما، با الگوریتم علمی تکرار فاصله‌دار به حافظه بلندمدت سپرده می‌شوند."
                : "Vocabulary surfaces from your actual writing, roleplay, and lessons. Approve items into your personal SRS deck for evidence-grounded long-term retention."}
            </p>
          </div>
          <span className={`${styles.heroBadge} ${dueCount > 0 ? styles.heroBadgeWarning : styles.heroBadgeSuccess}`}>
            {isFa ? `${dueCount} کارت موعد مرور` : `${dueCount} Cards Due`}
          </span>
        </div>

        <div className={styles.actionRow}>
          <Link className={styles.buttonPrimary} href="/review">
            <span aria-hidden="true">🔄</span>
            {isFa ? "شروع مرور هوشمند امروز" : "Start SRS Review Session"}
          </Link>
          <Link className={styles.buttonSecondary} href="/today">
            {isFa ? "مأموریت روزانه" : "Daily Mission"}
          </Link>
        </div>
      </section>

      {loadError && (
        <div
          role="alert"
          style={{
            padding: "var(--space-4)",
            borderRadius: "var(--radius-card)",
            background: "var(--color-error-bg)",
            color: "var(--color-error-text)",
            border: "1px solid var(--color-error-red)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "var(--space-3)",
            marginBlockEnd: "var(--space-4)",
          }}
        >
          <span>{loadError}</span>
          <Button type="button" size="sm" variant="secondary" onClick={() => void loadVocabulary()}>
            {isFa ? "تلاش مجدد" : "Retry"}
          </Button>
        </div>
      )}

      {/* Stats Ribbon */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>{isFa ? "کل واژگان ثبت‌شده" : "Total Cards"}</span>
          <span className={styles.statValue}>{loading ? "…" : cards.length}</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>{isFa ? "موعد مرور امروز" : "Due Today"}</span>
          <span className={styles.statValue} style={{ color: "var(--color-warning-text)" }}>{loading ? "…" : dueCount}</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>{isFa ? "در حال یادگیری" : "In Learning"}</span>
          <span className={styles.statValue}>{loading ? "…" : cards.filter((c) => c.status === "learning").length}</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>{isFa ? "به حافظه سپرده‌شده" : "Mastered"}</span>
          <span className={styles.statValue} style={{ color: "var(--color-success-text)" }}>{loading ? "…" : cards.filter((c) => c.status === "mastered").length}</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>{isFa ? "کارت‌های پرخطا (Leech)" : "Leeches"}</span>
          <span className={styles.statValue} style={{ color: leechCount > 0 ? "var(--color-error-text)" : "inherit" }}>
            {loading ? "…" : leechCount}
          </span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>{isFa ? "صندوق تأیید نشده" : "Inbox Pending"}</span>
          <span className={styles.statValue}>{loading ? "…" : candidates.length}</span>
        </div>
      </div>

      {statusError && (
        <div
          role="alert"
          style={{
            padding: "var(--space-3) var(--space-4)",
            borderRadius: "var(--radius-control)",
            background: "var(--color-error-bg)",
            color: "var(--color-error-text)",
            border: "1px solid var(--color-error-red)",
            fontWeight: 600,
            fontSize: "var(--font-size-meta)",
            marginBlockEnd: "var(--space-4)",
          }}
        >
          {statusError}
        </div>
      )}

      {statusFeedback && (
        <div
          role="status"
          style={{
            padding: "var(--space-3) var(--space-4)",
            borderRadius: "var(--radius-control)",
            background: "var(--color-info-bg)",
            color: "var(--color-info-text)",
            border: "1px solid var(--color-border)",
            fontWeight: 600,
            fontSize: "var(--font-size-meta)",
            marginBlockEnd: "var(--space-4)",
          }}
        >
          {statusFeedback}
        </div>
      )}

      {/* Tab Bar */}
      <nav className={styles.tabNav} aria-label="Vocabulary sections">
        <Button type="button" size="sm" variant={activeTab === "inbox" ? "primary" : "secondary"} onClick={() => setActiveTab("inbox")}>
          {isFa ? `صندوق ورودی (${candidates.length})` : `Candidate Inbox (${candidates.length})`}
        </Button>
        <Button type="button" size="sm" variant={activeTab === "deck" ? "primary" : "secondary"} onClick={() => setActiveTab("deck")}>
          {isFa ? `بانک واژگان فعال (${cards.length})` : `Active Deck (${cards.length})`}
        </Button>
        <Button type="button" size="sm" variant={activeTab === "extract" ? "primary" : "secondary"} onClick={() => setActiveTab("extract")}>
          {isFa ? "استخراج و ثبت واژه" : "Extract & Add"}
        </Button>
        <Button type="button" size="sm" variant={activeTab === "leeches" ? "primary" : "secondary"} onClick={() => setActiveTab("leeches")}>
          {isFa ? `بازیابی پرخطاها (${leechCount})` : `Leech Recovery (${leechCount})`}
        </Button>
      </nav>

      {/* TAB 1: Candidate Inbox */}
      {activeTab === "inbox" && (
        <section>
          <div style={{ marginBlockEnd: "var(--space-4)" }}>
            <h2 style={{ fontSize: "var(--font-size-section-title)", fontWeight: 700, margin: 0 }}>
              {isFa ? "واژگان پیشنهادی استخراج‌شده از فعالیت شما" : "Extracted Candidate Vocabulary"}
            </h2>
            <p style={{ color: "var(--color-muted)", fontSize: "var(--font-size-meta)", marginBlockStart: "var(--space-1)" }}>
              {isFa
                ? "برخلاف سیستم‌های سنتی، ایندورا هر واژه‌ای را خودکار ذخیره نمی‌کند. واژگانی که مایلید به خاطر بسپارید را تأیید کنید."
                : "Endoora requires learner approval to prevent deck bloat. Save only words you want to actively internalize."}
            </p>
          </div>

          {loading ? (
            <div style={{ textAlign: "center", padding: "var(--space-8)", background: "var(--color-surface)", borderRadius: "var(--radius-card)", border: "1px solid var(--color-border)", color: "var(--color-muted)" }}>
              {isFa ? "در حال بارگیری صندوق واژگان..." : "Loading candidate inbox..."}
            </div>
          ) : candidates.length === 0 ? (
            <div style={{ textAlign: "center", padding: "var(--space-8)", background: "var(--color-surface)", borderRadius: "var(--radius-card)", border: "1px solid var(--color-border)" }}>
              <span style={{ fontSize: "2rem", display: "block", marginBlockEnd: "var(--space-2)" }}>✨</span>
              <h3 style={{ fontSize: "var(--font-size-body)", fontWeight: 700 }}>
                {isFa ? "صندوق ورودی شما خالی است." : "Candidate inbox is clear."}
              </h3>
              <p style={{ color: "var(--color-muted)", fontSize: "var(--font-size-meta)", maxInlineSize: "28rem", marginInline: "auto" }}>
                {isFa
                  ? "با نوشتن انشا در بخش رایتینگ یا انجام مکالمه در رول‌پلی، کلمات جدید به این بخش وارد خواهند شد."
                  : "Practice writing essays or conversational roleplay to surface new candidate words."}
              </p>
            </div>
          ) : (
            <div className={styles.cardGrid}>
              {candidates.map((cand) => (
                <div key={cand.id} className={styles.vocabCard}>
                  <div>
                    <div className={styles.cardTop}>
                      <span className={styles.sourceBadge}>{cand.sourceType}</span>
                      <span className={styles.wordPhonetic}>{cand.phonetic}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", marginBlock: "var(--space-2)" }}>
                      <h3 className={styles.wordTerm}>{cand.term}</h3>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => handlePlayAudio(cand.term)}
                        aria-label="Play audio"
                      >
                        🔊
                      </Button>
                    </div>
                    {cand.meaningFa && <p className={styles.meaningFa}>{cand.meaningFa}</p>}

                    {cand.sourceText && (
                      <div className={styles.contextBox}>
                        <span>{isFa ? "جمله اصلی شما:" : "Source Sentence:"}</span>
                        <p className={styles.contextSentence}>&ldquo;{cand.sourceText}&rdquo;</p>
                      </div>
                    )}
                  </div>

                  <div style={{ display: "flex", gap: "var(--space-2)", marginBlockStart: "var(--space-3)" }}>
                    <Button
                      type="button"
                      size="sm"
                      variant="primary"
                      style={{ flex: 1 }}
                      disabled={submitting}
                      onClick={() => void handleApprove(cand.id)}
                    >
                      {isFa ? "تأیید و افزودن به مرور" : "Approve Card"}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      disabled={submitting}
                      onClick={() => void handleIgnore(cand.id)}
                    >
                      {isFa ? "صرف‌نظر" : "Ignore"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: Active Deck */}
      {activeTab === "deck" && (
        <section>
          <div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap", marginBlockEnd: "var(--space-4)", alignItems: "center" }}>
            <Input
              type="text"
              style={{ maxInlineSize: "20rem" }}
              placeholder={isFa ? "جستجو در واژگان یا معنی فارسی..." : "Search term or meaning..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <div style={{ display: "flex", gap: "var(--space-1)", flexWrap: "wrap" }}>
              {(["all", "learning", "review", "mastered", "leeches"] as const).map((filter) => (
                <Button
                  key={filter}
                  type="button"
                  size="sm"
                  variant={deckFilter === filter ? "primary" : "secondary"}
                  onClick={() => setDeckFilter(filter)}
                >
                  {filter === "all"
                    ? isFa ? "همه کارت‌ها" : "All"
                    : filter === "learning"
                    ? isFa ? "در حال یادگیری" : "Learning"
                    : filter === "review"
                    ? isFa ? "موعد مرور" : "Due for Review"
                    : filter === "mastered"
                    ? isFa ? "تثبیت‌شده" : "Mastered"
                    : isFa ? "پرخطا (Leeches)" : "Leeches"}
                </Button>
              ))}
            </div>
          </div>

          {loading ? (
            <div style={{ textAlign: "center", padding: "var(--space-8)", background: "var(--color-surface)", borderRadius: "var(--radius-card)", border: "1px solid var(--color-border)", color: "var(--color-muted)" }}>
              {isFa ? "در حال بارگیری بانک واژگان..." : "Loading vocabulary deck..."}
            </div>
          ) : filteredCards.length === 0 ? (
            <div style={{ textAlign: "center", padding: "var(--space-8)", background: "var(--color-surface)", borderRadius: "var(--radius-card)", border: "1px solid var(--color-border)" }}>
              <p style={{ color: "var(--color-muted)", margin: 0 }}>
                {isFa ? "واژه‌ای با این مشخصات یافت نشد." : "No cards match this criteria."}
              </p>
            </div>
          ) : (
            <div className={styles.cardGrid}>
              {filteredCards.map((card) => (
                <div key={card.id} className={`${styles.vocabCard} ${card.isLeech ? styles.vocabCardLeech : ""}`}>
                  <div>
                    <div className={styles.cardTop}>
                      <span
                        className={`${styles.statusPill} ${
                          card.isLeech
                            ? styles.statusPillLeech
                            : card.status === "mastered"
                            ? styles.statusPillMastered
                            : card.status === "learning"
                            ? styles.statusPillLearning
                            : styles.statusPillReview
                        }`}
                      >
                        {card.isLeech
                          ? isFa ? "⚠ پرخطا (Leech)" : "⚠ Leech"
                          : card.status === "mastered"
                          ? isFa ? "تثبیت‌شده" : "Mastered"
                          : isFa ? `فاصله: ${card.intervalDays} روز` : `Interval: ${card.intervalDays}d`}
                      </span>
                      <span className={styles.wordPhonetic}>{card.phonetic}</span>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", marginBlock: "var(--space-2)" }}>
                      <h3 className={styles.wordTerm}>{card.term}</h3>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => handlePlayAudio(card.term)}
                        aria-label="Play audio"
                      >
                        🔊
                      </Button>
                    </div>

                    {editingCardId === card.id ? (
                      <div style={{ marginBlock: "var(--space-2)" }}>
                        <Input
                          type="text"
                          value={editMeaningText}
                          onChange={(e) => setEditMeaningText(e.target.value)}
                        />
                        <div style={{ display: "flex", gap: "var(--space-2)" }}>
                          <Button type="button" size="sm" variant="primary" disabled={submitting} onClick={() => void handleSaveEdit(card.id)}>
                            {isFa ? "ذخیره" : "Save"}
                          </Button>
                          <Button type="button" size="sm" variant="secondary" onClick={() => setEditingCardId(null)}>
                            {isFa ? "انصراف" : "Cancel"}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className={styles.meaningFa}>{card.meaningFa}</p>
                    )}

                    {card.exampleSentence && (
                      <div className={styles.contextBox}>
                        <span>{isFa ? "مثال در بافت جمله:" : "Contextual Example:"}</span>
                        <p className={styles.contextSentence}>&ldquo;{card.exampleSentence}&rdquo;</p>
                      </div>
                    )}

                    {card.collocationEn && (
                      <div style={{ fontSize: "var(--font-size-meta)", color: "var(--color-muted)", marginBlockStart: "var(--space-2)" }}>
                        <strong>{isFa ? "ترکیب همنشین: " : "Collocation: "}</strong>
                        <span dir="ltr">{card.collocationEn}</span>
                      </div>
                    )}
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--color-border)", paddingTop: "var(--space-3)", marginBlockStart: "var(--space-2)" }}>
                    <Button type="button" size="sm" variant="secondary" onClick={() => handleStartEdit(card)}>
                      {isFa ? "ویرایش معنی" : "Edit Meaning"}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      disabled={submitting}
                      onClick={() => void handleDeleteCard(card.id)}
                    >
                      {isFa ? "حذف" : "Delete"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: Extract & Add */}
      {activeTab === "extract" && (
        <section className={styles.formCard}>
          <h2 style={{ fontSize: "var(--font-size-section-title)", fontWeight: 700, margin: 0 }}>
            {isFa ? "استخراج هوشمند واژگان از متن انگلیسی" : "Extract Vocabulary from English Text"}
          </h2>
          <p style={{ color: "var(--color-muted)", fontSize: "var(--font-size-meta)", marginBlockStart: "var(--space-1)", marginBlockEnd: "var(--space-4)" }}>
            {isFa
              ? "یک پاراگراف از متنی که مطالعه کرده‌اید یا انشایی که نوشته‌اید را وارد کنید تا کلمات کلیدی با جمله مرجع شناسایی و به صندوق تأیید شما منتقل شوند."
              : "Paste any reading passage or essay paragraph to extract contextual vocabulary with traceable sentences."}
          </p>

          <form onSubmit={(e) => void handleExtractSubmit(e)}>
            <label htmlFor="extractInput" style={{ fontWeight: 700, fontSize: "var(--font-size-meta)", display: "block" }}>
              {isFa ? "متن انگلیسی مرجع:" : "English Source Passage:"}
            </label>
            <textarea
              id="extractInput"
              className={styles.textarea}
              placeholder="e.g. Cognitive resilience enables language learners to navigate ambiguous grammatical structures with confidence..."
              value={extractText}
              onChange={(e) => setExtractText(e.target.value)}
              required
            />

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <Button type="submit" variant="primary" disabled={submitting}>
                <span aria-hidden="true">⚡</span>
                {submitting
                  ? isFa ? "در حال استخراج..." : "Extracting..."
                  : isFa ? "استخراج واژگان کاندید" : "Extract Candidate Words"}
              </Button>
            </div>
          </form>
        </section>
      )}

      {/* TAB 4: Leech Recovery */}
      {activeTab === "leeches" && (
        <section>
          <div style={{ marginBlockEnd: "var(--space-4)" }}>
            <h2 style={{ fontSize: "var(--font-size-section-title)", fontWeight: 700, margin: 0 }}>
              {isFa ? "بازیابی واژگان پرخطا (Leech Recovery)" : "Leech Word Recovery"}
            </h2>
            <p style={{ color: "var(--color-muted)", fontSize: "var(--font-size-meta)", marginBlockStart: "var(--space-1)" }}>
              {isFa
                ? "واژگانی که بیش از ۴ بار در آزمون‌های تکرار با خطا مواجه شده‌اند (Leech) نباید با فلش‌کارت‌های تکراری وقت شما را هدر دهند. این واژگان به تمرین در جمله‌سازی یا بررسی با مدرس اختصاص داده می‌شوند."
                : "Cards with 4+ lapses are flagged as leeches. Repeated flashcard attempts waste cognitive capacity; instead, practice them via targeted sentence synthesis."}
            </p>
          </div>

          {cards.filter((c) => c.isLeech).length === 0 ? (
            <div style={{ textAlign: "center", padding: "var(--space-8)", background: "var(--color-surface)", borderRadius: "var(--radius-card)", border: "1px solid var(--color-border)" }}>
              <span style={{ fontSize: "2rem", display: "block", marginBlockEnd: "var(--space-2)" }}>🎉</span>
              <h3 style={{ fontSize: "var(--font-size-body)", fontWeight: 700 }}>
                {isFa ? "هیچ کارت پرخطایی در جعبه شما وجود ندارد!" : "Zero leeches in your deck!"}
              </h3>
              <p style={{ color: "var(--color-muted)", fontSize: "var(--font-size-meta)" }}>
                {isFa
                  ? "حافظه بلندمدت شما در شرایط پایدار قرار دارد و کلمات به موقع یادآوری شده‌اند."
                  : "Your recall intervals are calibrated cleanly without persistent memory bottlenecks."}
              </p>
            </div>
          ) : (
            <div className={styles.cardGrid}>
              {cards
                .filter((c) => c.isLeech)
                .map((card) => (
                  <div key={card.id} className={`${styles.vocabCard} ${styles.vocabCardLeech}`}>
                    <div>
                      <div className={styles.cardTop}>
                        <span className={`${styles.statusPill} ${styles.statusPillLeech}`}>
                          {isFa ? `${card.lapseCount} بار لغزش حافظه` : `${card.lapseCount} Memory Lapses`}
                        </span>
                        <span className={styles.wordPhonetic}>{card.phonetic}</span>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", marginBlock: "var(--space-2)" }}>
                        <h3 className={styles.wordTerm}>{card.term}</h3>
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={() => handlePlayAudio(card.term)}
                          aria-label="Play audio"
                        >
                          🔊
                        </Button>
                      </div>

                      <p className={styles.meaningFa}>{card.meaningFa}</p>

                      <div className={styles.contextBox}>
                        <span>{isFa ? "راهکار پیشنهادی الگوریتم:" : "Recommended Pedagogical Action:"}</span>
                        <p style={{ margin: "var(--space-1) 0 0 0", fontWeight: 600, color: "var(--color-error-text)" }}>
                          {isFa
                            ? "از این واژه در انشای رایتینگ آینده استفاده کنید یا با مدرس خود تمرین نمایید."
                            : "Construct an active sentence in the Writing Mentor or request teacher guidance."}
                        </p>
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: "var(--space-2)", marginBlockStart: "var(--space-3)" }}>
                      <Link
                        className={styles.buttonPrimary}
                        href="/writing"
                        style={{ flex: 1, padding: "var(--space-2)", fontSize: "var(--font-size-meta)", textDecoration: "none" }}
                      >
                        {isFa ? "تمرین در رایتینگ" : "Practice in Writing"}
                      </Link>
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        disabled={submitting}
                        onClick={() => void handleDeleteCard(card.id)}
                      >
                        {isFa ? "حذف کارت" : "Remove"}
                      </Button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </section>
      )}

      {/* Educational Notice - Product Constitution Rule #8 */}
      <footer className={styles.disclaimer}>
        {isFa
          ? "سامانه تکرار فاصله‌دار ایندورا (SRS) بر مبنای الگوریتم SM-2 بهینه‌سازی شده برای یادگیرندگان ایرانی طراحی شده است. فواصل مرور به صورت کاملاً شفاف و بدون وعده‌های اغراق‌آمیز حافظه فوتوگرافیک محاسبه می‌گردد."
          : "Endoora's Spaced Repetition System operates on empirical cognitive intervals. Next review dates are transparently displayed without false photographic memory guarantees."}
      </footer>
    </div>
  );
}
