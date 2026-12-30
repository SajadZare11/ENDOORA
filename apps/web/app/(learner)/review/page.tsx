"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { endooraApi, EndooraApiError } from "@/lib/endoora-api";
import { Button, Input } from "@endoora/ui";
import { useLearnerHome } from "../../../components/learner/LearnerShell";
import { playEnglishSpeech } from "@/lib/speech";
import { PersianReview } from "@/components/learner/PersianReview";
import { useOptionalStudy } from "@/components/learner/PersianStudy";
import { PanelIcon } from "@/components/learner/PersianPanel";
import faStyles from "@/components/learner/persian-learning.module.css";
import { digits } from "@/lib/student-learning";
import styles from "../learner-subpages.module.css";
const ratings = { again: 1, hard: 2, good: 3, easy: 4 } as const;
type Rating = keyof typeof ratings;
interface ReviewCard {
  id: number;
  term: string;
  phonetic: string;
  part_of_speech: string;
  meaning_fa: string;
  example_sentence: string;
  collocation_en: string;
  interval_days: number;
  lapse_count: number;
  is_leech: boolean;
  source_text: string;
  due_at: string;
  next_intervals: Record<Rating, number>;
}

export default function ReviewPage() {
  const study = useOptionalStudy();
  const { locale } = useLearnerHome();
  const isFa = locale === "fa";

  const [cards, setCards] = useState<ReviewCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<"load" | "save" | "stale" | null>(null);
  const busy = useRef(false);
  useEffect(() => {
    const controller = new AbortController();
    endooraApi<ReviewCard[]>("/srs/today/", { signal: controller.signal })
      .then(items => { if (!controller.signal.aborted) setCards(items); })
      .catch(() => { if (!controller.signal.aborted) setError("load"); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [reviewedCounts, setReviewedCounts] = useState({ again: 0, hard: 0, good: 0, easy: 0 });
  const [isEditingMeaning, setIsEditingMeaning] = useState(false);
  const [editedMeaning, setEditedMeaning] = useState("");

  const currentCard = cards[currentIndex];

  async function save(rating?: Rating) {
    if (!currentCard || busy.current) return;
    busy.current = true;
    setSaving(true);
    setError(null);
    try {
      if (rating) {
        const result = await endooraApi<{ card: ReviewCard; review_id: number }>("/srs/review/", {
          method: "POST",
          json: { item_id: currentCard.id, rating: ratings[rating], expected_due_at: currentCard.due_at },
        });
        if (result.card.id !== currentCard.id || !result.review_id) throw new Error("Review not confirmed");
        setReviewedCounts(prev => ({ ...prev, [rating]: prev[rating] + 1 }));
        setShowAnswer(false);
        if (currentIndex + 1 < cards.length) setCurrentIndex(currentIndex + 1);
        else { setCompleted(true); study?.change({ completed: "words" }); }
      } else {
        const card = await endooraApi<ReviewCard>(`/srs/items/${currentCard.id}/`, {
          method: "PATCH", json: { meaning_fa: editedMeaning.trim() },
        });
        setCards(items => items.map(item => item.id === card.id ? card : item));
      }
      setIsEditingMeaning(false);
    } catch (err) {
      setError(err instanceof EndooraApiError && [404, 409].includes(err.status) ? "stale" : "save");
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  function handlePlayAudio(word: string) {
    playEnglishSpeech(word, { accent: "en-US", rate: 0.92 });
  }

  function handleStartEdit() {
    setIsEditingMeaning(true);
    setEditedMeaning(currentCard.meaning_fa);
  }

  const header = (
    <>
      <Link className={styles.backLink} href="/dashboard">
        <span aria-hidden="true">{isFa ? "←" : "→"}</span>
        {isFa ? "بازگشت به داشبورد" : "Back to dashboard"}
      </Link>

      <section className={styles.heroCard}>
        <div className={styles.heroHeader}>
          <div>
            <h1 className={styles.heroTitle}>
              {isFa ? "مرور هوشمند واژگان (SRS)" : "Spaced Repetition Review (SRS)"}
            </h1>
            <p className={styles.heroSubtitle}>
              {isFa ? "معنی هر واژه را به یاد بیاورید و میزان یادآوری خود را انتخاب کنید." : "Recall each word, then rate how easily you remembered it."}
            </p>
          </div>
          <span className={`${styles.heroBadge} ${styles.heroBadgeSuccess}`}>
            {!loading && !error && (isFa ? `${completed ? 0 : cards.length - currentIndex} کارت در این نوبت` : `${completed ? 0 : cards.length - currentIndex} cards remaining`)}
          </span>
        </div>

        <div className={styles.actionRow}>
          <Link className={styles.buttonPrimary} href="/vocabulary">
            <span aria-hidden="true">📚</span>
            {isFa ? "مدیریت بانک واژگان" : "Vocabulary Bank"}
          </Link>
          <Link className={styles.buttonSecondary} href="/today">
            {isFa ? "مأموریت روزانه" : "Daily Mission"}
          </Link>
          <Link className={styles.buttonSecondary} href="/practice-ai">
            {isFa ? "تمرین در جملات جدید" : "Practice in Sentences"}
          </Link>
        </div>
      </section>

    </>
  );
  const flashcards = (
      <section className={isFa ? faStyles.words : styles.card}>
        {error && <div role="alert">
          {error === "save" ? (isFa ? "ذخیره تأیید نشد. دوباره تلاش کن." : "Save not confirmed. Try again.")
            : error === "stale" ? (isFa ? "برنامه مرور تغییر کرده است." : "This card’s schedule has changed.")
            : (isFa ? "دریافت واژه‌ها انجام نشد." : "Could not load your cards.")}
          <Button type="button" onClick={() => window.location.reload()}>{isFa ? "بارگیری دوباره" : "Reload cards"}</Button>
        </div>}
        {loading ? <p role="status">{isFa ? "در حال دریافت واژه‌ها…" : "Loading cards…"}</p>
          : error === "load" || error === "stale" ? null
          : !cards.length ? isFa ? (
            <div className={faStyles.box}>
              <p role="status">فعلاً واژه‌ای برای مرور نداری.</p>
              <div className={faStyles.links}>
                <Link href="/vocabulary">افزودن واژه</Link><Link href="/mistakes">مرور اشتباهات</Link>
              </div>
            </div>
          ) : <p role="status">No cards are due right now.</p>
          : !completed && currentCard ? (
          <div>
            {/* Header progress & interval */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBlockEnd: "var(--space-3)", flexWrap: "wrap", gap: "var(--space-2)" }}>
              <span style={{ fontSize: "var(--font-size-meta)", fontWeight: 700, color: "var(--color-muted)" }}>
                {isFa ? `واژه ${digits(currentIndex + 1)} از ${digits(cards.length)}` : `Card ${currentIndex + 1} of ${cards.length}`}
              </span>
              <div style={{ display: "flex", gap: "var(--space-2)", alignItems: "center" }}>
                {currentCard.is_leech && (
                  <span style={{ padding: "2px 8px", borderRadius: "var(--radius-pill)", background: "var(--color-error-bg)", color: "var(--color-error-text)", fontWeight: 700, fontSize: "0.75rem" }}>
                    {isFa ? `${digits(currentCard.lapse_count)} بار فراموش شده` : `⚠ Leech (${currentCard.lapse_count} lapses)`}
                  </span>
                )}
                <span className={styles.skillLevelBadge}>
                  {isFa ? "معنی واژه را به یاد بیاور." : `Interval: ${currentCard.interval_days}d`}
                </span>
              </div>
            </div>

            {isFa ? <progress value={currentIndex + 1} max={cards.length} aria-label="جایگاه واژه در مرور" /> : <div className={styles.progressBarContainer}>
              <div
                className={styles.progressBarFill}
                style={{ inlineSize: `${((currentIndex + 1) / cards.length) * 100}%` }}
              />
            </div>}

            {/* Flashcard Box */}
            <div
              className={isFa ? faStyles.flashcard : undefined}
              style={isFa ? undefined : {
                marginBlock: "var(--space-5)",
                padding: "var(--space-6)",
                background: "var(--color-canvas)",
                border: "2px solid var(--color-border)",
                borderRadius: "var(--radius-card)",
                textAlign: "center",
                position: "relative",
              }}
            >
              <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "var(--space-3)", marginBlockEnd: "var(--space-2)" }}>
                <h2 dir="ltr" lang={isFa ? "en" : undefined} style={isFa ? undefined : { fontSize: "2.25rem", fontWeight: 800, margin: 0, color: "var(--color-text)" }}>
                  {currentCard.term}
                </h2>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => handlePlayAudio(currentCard.term)}
                  aria-label={isFa ? "پخش تلفظ" : "Play audio"}
                >
                  {isFa ? <PanelIcon name="audio" /> : <span aria-hidden="true">🔊</span>}
                </Button>
              </div>

              <div dir="ltr" style={{ fontSize: "var(--font-size-body)", fontStyle: "italic", color: "var(--color-endoora-blue)", marginBlockEnd: "var(--space-4)" }}>
                {isFa ? [currentCard.phonetic, currentCard.part_of_speech].filter(Boolean).join(" • ")
                  : <>{currentCard.phonetic} • {currentCard.part_of_speech}</>}
              </div>

              {!showAnswer ? (
                <div style={{ marginBlockStart: "var(--space-6)" }}>
                  <Button
                    type="button"
                    variant="primary"
                    onClick={() => setShowAnswer(true)}
                  >
                    {isFa ? "نمایش معنی" : "Show Meaning & Context"}
                  </Button>
                </div>
              ) : (
                <div style={{ borderTop: "1px solid var(--color-border)", paddingTop: "var(--space-5)", marginTop: "var(--space-4)" }}>
                  {isEditingMeaning ? (
                    <div style={{ maxInlineSize: "28rem", marginInline: "auto", marginBlockEnd: "var(--space-3)" }}>
                      <Input
                        type="text"
                        style={{ marginBlockEnd: "var(--space-2)" }}
                        maxLength={255}
                        aria-label={isFa ? "معنی واژه" : "Word meaning"}
                        value={editedMeaning}
                        onChange={(e) => setEditedMeaning(e.target.value)}
                      />
                      <div style={{ display: "flex", justifyContent: "center", gap: "var(--space-2)" }}>
                        <Button
                          type="button"
                          size="sm"
                          variant="primary"
                          disabled={saving || !editedMeaning.trim()}
                          onClick={() => save()}
                        >
                          {isFa ? "ذخیره معنی" : "Save Meaning"}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={() => setIsEditingMeaning(false)}
                        >
                          {isFa ? "انصراف" : "Cancel"}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "var(--space-2)", marginBlockEnd: "var(--space-3)" }}>
                      <h3 style={{ fontSize: "var(--font-size-section-title)", fontWeight: 700, color: "var(--color-action)", margin: 0 }}>
                        {currentCard.meaning_fa}
                      </h3>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        disabled={saving}
                        onClick={handleStartEdit}
                        title={isFa ? "اصلاح ترجمه" : "Edit translation"}
                      >
                        {isFa ? <><PanelIcon name="edit" /> ویرایش</> : "✏️ Edit"}
                      </Button>
                    </div>
                  )}

                  {(!isFa || currentCard.example_sentence) && <div style={{ marginBlockEnd: "var(--space-4)", padding: "var(--space-3)", background: "var(--color-surface)", borderRadius: "var(--radius-control)" }}>
                    <span style={{ fontSize: "var(--font-size-meta)", fontWeight: 700, color: "var(--color-muted)", display: "block" }}>
                      {isFa ? "مثال" : "Contextual Sentence:"}
                    </span>
                    <p dir="ltr" style={{ fontWeight: 600, margin: "var(--space-1) 0 0 0", color: "var(--color-text)", fontFamily: "var(--font-family-latin)" }}>
                      &ldquo;{currentCard.example_sentence}&rdquo;
                    </p>
                  </div>}

                  {currentCard.source_text && (
                    <div style={{ marginBlockEnd: "var(--space-4)", fontSize: "var(--font-size-meta)", color: "var(--color-muted)" }}>
                      <strong>{isFa ? "منبع واژه · " : "Traceable Source: "}</strong>
                      <span>{currentCard.source_text}</span>
                    </div>
                  )}

                  {(!isFa || currentCard.collocation_en) && <div style={{ marginBlockEnd: "var(--space-5)", fontSize: "var(--font-size-meta)", color: "var(--color-muted)" }}>
                    <strong>{isFa ? "ترکیب رایج · " : "Collocation: "}</strong>
                    <span dir="ltr" style={{ fontWeight: 600, color: "var(--color-text)" }}>
                      {currentCard.collocation_en}
                    </span>
                  </div>}

                  {isFa && <p>چقدر خوب یادت بود؟</p>}
                  <div className={isFa ? faStyles.ratings : undefined} style={isFa ? undefined : { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(6.5rem, 1fr))", gap: "var(--space-2)" }}>
                    {(Object.keys(ratings) as Rating[]).map((key, i) => (
                      <Button key={key} type="button" disabled={saving || isEditingMeaning}
                        variant={isFa ? "secondary" : key === "again" ? "destructive" : key === "hard" ? "secondary" : "primary"}
                        onClick={() => save(key)}>
                        {(isFa ? ["دوباره", "سخت", "خوب", "آسان"] : ["Again", "Hard", "Good", "Easy"])[i]}
                        {isFa ? <small> {digits(currentCard.next_intervals[key])} روز دیگر</small> : ` (${currentCard.next_intervals[key]}d)`}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          isFa ? (
            <div className={faStyles.result}>
              <h2 role="status"><PanelIcon name="check" />مرور این نوبت تمام شد</h2>
              <p>{digits(cards.length)} واژه برای مرور بعدی زمان‌بندی شد.</p>
              <div className={faStyles.metrics}>
                <span><b>{digits(reviewedCounts.good + reviewedCounts.easy)}</b>خوب و آسان</span>
                <span><b>{digits(reviewedCounts.again + reviewedCounts.hard)}</b>نیاز به تمرین بیشتر</span>
              </div>
              <Link className={faStyles.primary} href="/dashboard">بازگشت به خانه<PanelIcon name="arrow" /></Link>
              <button type="button" className={faStyles.link} onClick={() => window.location.reload()}>بررسی واژه‌های بعدی</button>
            </div>
          ) :
          /* Completion Screen */
          <div style={{ textAlign: "center", padding: "var(--space-6) var(--space-4)" }}>
            <div style={{ fontSize: "3rem", marginBlockEnd: "var(--space-2)" }}>🎉</div>
            <h2 style={{ fontSize: "var(--font-size-page-title)", fontWeight: 800, color: "var(--color-text)", marginBlockEnd: "var(--space-2)" }}>
              {isFa ? "مرور نوبت امروز با موفقیت تکمیل شد!" : "Today's Review Session Complete!"}
            </h2>
            <p className={styles.heroSubtitle} style={{ marginInline: "auto", marginBlockEnd: "var(--space-6)" }}>
              {isFa ? `${cards.length} کارت برای مرور بعدی زمان‌بندی شد.` : `${cards.length} cards scheduled for their next review.`}
            </p>

            <div className={styles.statsGrid} style={{ maxInlineSize: "32rem", marginInline: "auto" }}>
              <div className={styles.statItem}>
                <span className={styles.statLabel}>{isFa ? "خوب و آسان" : "Good or easy"}</span>
                <span className={styles.statValue} style={{ color: "var(--color-success-text)" }}>
                  {reviewedCounts.good + reviewedCounts.easy}
                </span>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statLabel}>{isFa ? "نیازمند مرور مجدد" : "Needs Review"}</span>
                <span className={styles.statValue} style={{ color: "var(--color-warning-text)" }}>
                  {reviewedCounts.again + reviewedCounts.hard}
                </span>
              </div>
            </div>

            <div className={styles.actionRow} style={{ justifyContent: "center" }}>
              <Link className={styles.buttonPrimary} href="/dashboard">
                {isFa ? "بازگشت به داشبورد" : "Return to Dashboard"}
              </Link>
              <Link className={styles.buttonSecondary} href="/vocabulary">
                {isFa ? "مشاهده بانک واژگان" : "View Vocabulary Bank"}
              </Link>
              <Button type="button" variant="secondary" onClick={() => window.location.reload()}>{isFa ? "بررسی کارت‌های بعدی" : "Check for more cards"}</Button>
            </div>
          </div>
        )}


      </section>
  );
  if (isFa) return (
    <PersianReview remaining={loading || error ? undefined : completed ? 0 : cards.length - currentIndex}>
      {flashcards}
    </PersianReview>
  );
  return <div className={styles.container}>{header}{flashcards}</div>;
}
