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
import r from "@/components/learner/persian-review.module.css";
import { digits } from "@/lib/student-learning";
import styles from "../learner-subpages.module.css";

const ratings = { again: 1, hard: 2, good: 3, easy: 4 } as const;
const ratingOrder = ["again", "hard", "good", "easy"] as const;
const ratingLabelsFa: Record<Rating, string> = {
  again: "دوباره",
  hard: "سخت",
  good: "خوب",
  easy: "آسان",
};
const ratingLabelsEn: Record<Rating, string> = {
  again: "Again",
  hard: "Hard",
  good: "Good",
  easy: "Easy",
};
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

const KEY_TO_RATING: Record<string, Rating> = {
  Digit1: "again",
  Digit2: "hard",
  Digit3: "good",
  Digit4: "easy",
  Numpad1: "again",
  Numpad2: "hard",
  Numpad3: "good",
  Numpad4: "easy",
  "1": "again",
  "2": "hard",
  "3": "good",
  "4": "easy",
  "۱": "again",
  "۲": "hard",
  "۳": "good",
  "۴": "easy",
};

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
      .then((items) => { if (!controller.signal.aborted) setCards(items); })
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
        setReviewedCounts((prev) => ({ ...prev, [rating]: prev[rating] + 1 }));
        setShowAnswer(false);
        if (currentIndex + 1 < cards.length) setCurrentIndex(currentIndex + 1);
        else {
          setCompleted(true);
          study?.change({ completed: "words" });
        }
      } else {
        const card = await endooraApi<ReviewCard>(`/srs/items/${currentCard.id}/`, {
          method: "PATCH",
          json: { meaning_fa: editedMeaning.trim() },
        });
        setCards((items) => items.map((item) => (item.id === card.id ? card : item)));
      }
      setIsEditingMeaning(false);
    } catch (err) {
      setError(err instanceof EndooraApiError && [404, 409].includes(err.status) ? "stale" : "save");
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  const saveRef = useRef(save);
  useEffect(() => {
    saveRef.current = save;
  });

  useEffect(() => {
    if (loading || completed || !currentCard || saving || isEditingMeaning || error === "load" || error === "stale") {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;

      if (!showAnswer && event.code === "Space") {
        if (target?.closest("a, button, summary")) return;
        event.preventDefault();
        setShowAnswer(true);
        return;
      }

      if (showAnswer) {
        const rating = KEY_TO_RATING[event.code] ?? KEY_TO_RATING[event.key];
        if (rating) {
          event.preventDefault();
          void saveRef.current(rating);
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [loading, completed, currentCard, saving, isEditingMeaning, error, showAnswer]);

  function handlePlayAudio(word: string) {
    playEnglishSpeech(word, { accent: "en-US", rate: 0.92 });
  }

  function handleStartEdit() {
    if (!currentCard) return;
    setIsEditingMeaning(true);
    setEditedMeaning(currentCard.meaning_fa);
  }

  if (isFa) {
    const progressPercent = cards.length ? ((currentIndex + 1) / cards.length) * 100 : 0;
    const persianContent = (
      <section className={r.stage} aria-label="مرور واژگان">
        {error && (
          <div className={r.alertBox} role="alert">
            <span>
              {error === "save"
                ? "ذخیره تأیید نشد. دوباره تلاش کن."
                : error === "stale"
                  ? "برنامه مرور تغییر کرده است."
                  : "دریافت واژه‌ها انجام نشد."}
            </span>
            <button type="button" onClick={() => window.location.reload()}>
              بارگیری دوباره
            </button>
          </div>
        )}

        {loading ? (
          <div className={r.card}>
            <div className={r.skeletonCard}>
              <span className={r.skeletonBar} style={{ inlineSize: "11rem", blockSize: "2rem" }} aria-hidden="true" />
              <span className={r.skeletonBar} style={{ inlineSize: "7.5rem", blockSize: "1rem" }} aria-hidden="true" />
              <span className={r.skeletonBar} style={{ inlineSize: "9.5rem", blockSize: "2.8rem", marginTop: ".75rem" }} aria-hidden="true" />
              <p className={r.skeletonStatus} role="status">در حال دریافت واژه‌ها…</p>
            </div>
          </div>
        ) : error === "load" || error === "stale" ? null : !cards.length ? (
          <div className={r.card}>
            <div className={r.stateCard}>
              <span className={r.stateEmblem} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </span>
              <h2 className={r.stateTitle} role="status">فعلاً واژه‌ای برای مرور نداری</h2>
              <p className={r.stateDesc}>
                همه واژه‌های زمان‌بندی‌شده امروزت را مرور کرده‌ای یا هنوز واژه‌ای در صف مرور نیست.
              </p>
              <div className={r.stateActions}>
                <Link className={r.primaryBtn} href="/vocabulary">افزودن واژه جدید</Link>
                <Link className={r.secondaryBtn} href="/mistakes">مرور اشتباهات</Link>
              </div>
            </div>
          </div>
        ) : !completed && currentCard ? (
          <>
            <div className={r.progressWrap}>
              <div className={r.progressMeta}>
                <span className={r.counter}>
                  واژه {digits(currentIndex + 1)} از {digits(cards.length)}
                </span>
                <div className={r.progressBadges}>
                  {currentCard.is_leech && (
                    <span className={r.leechPill}>
                      {digits(currentCard.lapse_count)} بار فراموش شده
                    </span>
                  )}
                  <span className={r.statusPill}>
                    {showAnswer ? "میزان یادآوری را انتخاب کن" : "معنی واژه را به یاد بیاور"}
                  </span>
                </div>
              </div>
              <div
                className={r.progressTrack}
                role="progressbar"
                aria-label="جایگاه واژه در مرور"
                aria-valuenow={currentIndex + 1}
                aria-valuemin={1}
                aria-valuemax={cards.length}
              >
                <span className={r.progressFill} style={{ width: `${progressPercent}%` }} />
              </div>
            </div>

            <div className={r.card}>
              <div className={r.termSection}>
                <div className={r.termRow}>
                  <h2 className={r.term} dir="ltr" lang="en">
                    {currentCard.term}
                  </h2>
                  <button
                    type="button"
                    className={r.audioBtn}
                    onClick={() => handlePlayAudio(currentCard.term)}
                    aria-label="پخش تلفظ"
                    title="پخش تلفظ"
                  >
                    <PanelIcon name="audio" />
                  </button>
                </div>

                {(currentCard.phonetic || currentCard.part_of_speech) && (
                  <div className={r.phoneticRow} dir="ltr">
                    {currentCard.phonetic && (
                      <span className={r.phonetic}>{currentCard.phonetic}</span>
                    )}
                    {currentCard.part_of_speech && (
                      <span className={r.posBadge}>{currentCard.part_of_speech}</span>
                    )}
                  </div>
                )}
              </div>

              {!showAnswer ? (
                <div className={r.revealWrap}>
                  <button
                    type="button"
                    className={r.primaryBtn}
                    onClick={() => setShowAnswer(true)}
                  >
                    نمایش معنی
                  </button>
                  <span className={r.kbdHint} aria-hidden="true">
                    <kbd className={r.kbd}>Space</kbd>
                    <span>برای نمایش سریع معنی</span>
                  </span>
                </div>
              ) : (
                <div className={r.answerSection} key={currentCard.id}>
                  {isEditingMeaning ? (
                    <form
                      className={r.editForm}
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!saving && editedMeaning.trim()) void save();
                      }}
                    >
                      <input
                        type="text"
                        className={r.editInput}
                        maxLength={255}
                        aria-label="معنی واژه"
                        value={editedMeaning}
                        onChange={(e) => setEditedMeaning(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Escape") setIsEditingMeaning(false);
                        }}
                        autoFocus
                      />
                      <div className={r.editActions}>
                        <button
                          type="submit"
                          className={r.primaryBtn}
                          disabled={saving || !editedMeaning.trim()}
                        >
                          ذخیره معنی
                        </button>
                        <button
                          type="button"
                          className={r.secondaryBtn}
                          onClick={() => setIsEditingMeaning(false)}
                        >
                          انصراف
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className={r.meaningRow}>
                      <h3 className={r.meaningText}>{currentCard.meaning_fa}</h3>
                      <button
                        type="button"
                        className={r.ghostEditBtn}
                        disabled={saving}
                        onClick={handleStartEdit}
                        title="اصلاح ترجمه"
                      >
                        <PanelIcon name="edit" />
                        <span>ویرایش</span>
                      </button>
                    </div>
                  )}

                  {currentCard.example_sentence && (
                    <div className={r.exampleBox}>
                      <span className={r.exampleLabel}>مثال</span>
                      <p className={r.exampleSentence} dir="ltr" lang="en">
                        &ldquo;{currentCard.example_sentence}&rdquo;
                      </p>
                    </div>
                  )}

                  {(currentCard.collocation_en || currentCard.source_text) && (
                    <div className={r.metaPills}>
                      {currentCard.collocation_en && (
                        <span className={r.metaChip}>
                          <strong>ترکیب رایج:</strong>
                          <span dir="ltr" lang="en">{currentCard.collocation_en}</span>
                        </span>
                      )}
                      {currentCard.source_text && (
                        <span className={r.metaChip}>
                          <strong>منبع:</strong>
                          <span>{currentCard.source_text}</span>
                        </span>
                      )}
                    </div>
                  )}

                  <div className={r.ratingSection}>
                    <p className={r.ratingPrompt}>چقدر خوب یادت بود؟</p>
                    <div className={r.ratings}>
                      {ratingOrder.map((key, idx) => (
                        <button
                          key={key}
                          type="button"
                          className={r.ratingBtn}
                          data-rating={key}
                          disabled={saving || isEditingMeaning}
                          onClick={() => void save(key)}
                        >
                          <span className={r.ratingKey} aria-hidden="true">{idx + 1}</span>
                          <span>{ratingLabelsFa[key]}</span>
                          <span className={r.ratingInterval}>
                            {digits(currentCard.next_intervals[key])} روز دیگر
                          </span>
                        </button>
                      ))}
                    </div>
                    <span className={r.kbdHint} aria-hidden="true">
                      <span>کلیدهای</span>
                      <kbd className={r.kbd}>1</kbd>
                      <span>تا</span>
                      <kbd className={r.kbd}>4</kbd>
                      <span>برای ثبت سریع</span>
                    </span>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className={r.card}>
            <div className={r.stateCard}>
              <span className={r.stateEmblem} data-tone="success" aria-hidden="true">
                <PanelIcon name="check" />
              </span>
              <h2 className={r.stateTitle} role="status">مرور این نوبت تمام شد</h2>
              <p className={r.stateDesc}>
                {digits(cards.length)} واژه برای مرور بعدی زمان‌بندی شد.
              </p>
              <div className={r.resultMetrics}>
                <div className={r.metricTile}>
                  <b>{digits(reviewedCounts.good + reviewedCounts.easy)}</b>
                  <span>خوب و آسان</span>
                </div>
                <div className={r.metricTile} data-tone="amber">
                  <b>{digits(reviewedCounts.again + reviewedCounts.hard)}</b>
                  <span>نیاز به تمرین بیشتر</span>
                </div>
              </div>
              <div className={r.stateActions}>
                <Link className={r.primaryBtn} href="/dashboard">
                  <span>بازگشت به خانه</span>
                  <PanelIcon name="arrow" />
                </Link>
                <button
                  type="button"
                  className={r.secondaryBtn}
                  onClick={() => window.location.reload()}
                >
                  بررسی واژه‌های بعدی
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    );

    return (
      <PersianReview remaining={loading || error ? undefined : completed ? 0 : cards.length - currentIndex}>
        {persianContent}
      </PersianReview>
    );
  }

  const header = (
    <>
      <Link className={styles.backLink} href="/dashboard">
        <span aria-hidden="true">→</span>
        Back to dashboard
      </Link>

      <section className={styles.heroCard}>
        <div className={styles.heroHeader}>
          <div>
            <h1 className={styles.heroTitle}>Spaced Repetition Review (SRS)</h1>
            <p className={styles.heroSubtitle}>
              Recall each word, then rate how easily you remembered it.
            </p>
          </div>
          <span className={`${styles.heroBadge} ${styles.heroBadgeSuccess}`}>
            {!loading && !error && `${completed ? 0 : cards.length - currentIndex} cards remaining`}
          </span>
        </div>

        <div className={styles.actionRow}>
          <Link className={styles.buttonPrimary} href="/vocabulary">
            <span aria-hidden="true">📚</span>
            Vocabulary Bank
          </Link>
          <Link className={styles.buttonSecondary} href="/today">
            Daily Mission
          </Link>
          <Link className={styles.buttonSecondary} href="/practice-ai">
            Practice in Sentences
          </Link>
        </div>
      </section>
    </>
  );

  const flashcards = (
    <section className={styles.card}>
      {error && (
        <div role="alert">
          {error === "save"
            ? "Save not confirmed. Try again."
            : error === "stale"
              ? "This card’s schedule has changed."
              : "Could not load your cards."}
          <Button type="button" onClick={() => window.location.reload()}>
            Reload cards
          </Button>
        </div>
      )}
      {loading ? (
        <p role="status">Loading cards…</p>
      ) : error === "load" || error === "stale" ? null : !cards.length ? (
        <p role="status">No cards are due right now.</p>
      ) : !completed && currentCard ? (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBlockEnd: "var(--space-3)", flexWrap: "wrap", gap: "var(--space-2)" }}>
            <span style={{ fontSize: "var(--font-size-meta)", fontWeight: 700, color: "var(--color-muted)" }}>
              Card {currentIndex + 1} of {cards.length}
            </span>
            <div style={{ display: "flex", gap: "var(--space-2)", alignItems: "center" }}>
              {currentCard.is_leech && (
                <span style={{ padding: "2px 8px", borderRadius: "var(--radius-pill)", background: "var(--color-error-bg)", color: "var(--color-error-text)", fontWeight: 700, fontSize: "0.75rem" }}>
                  ⚠ Leech ({currentCard.lapse_count} lapses)
                </span>
              )}
              <span className={styles.skillLevelBadge}>
                Interval: {currentCard.interval_days}d
              </span>
            </div>
          </div>

          <div className={styles.progressBarContainer}>
            <div
              className={styles.progressBarFill}
              style={{ inlineSize: `${((currentIndex + 1) / cards.length) * 100}%` }}
            />
          </div>

          <div
            style={{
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
              <h2 dir="ltr" style={{ fontSize: "2.25rem", fontWeight: 800, margin: 0, color: "var(--color-text)" }}>
                {currentCard.term}
              </h2>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => handlePlayAudio(currentCard.term)}
                aria-label="Play audio"
              >
                <span aria-hidden="true">🔊</span>
              </Button>
            </div>

            <div dir="ltr" style={{ fontSize: "var(--font-size-body)", fontStyle: "italic", color: "var(--color-endoora-blue)", marginBlockEnd: "var(--space-4)" }}>
              {currentCard.phonetic} • {currentCard.part_of_speech}
            </div>

            {!showAnswer ? (
              <div style={{ marginBlockStart: "var(--space-6)" }}>
                <Button type="button" variant="primary" onClick={() => setShowAnswer(true)}>
                  Show Meaning & Context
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
                      aria-label="Word meaning"
                      value={editedMeaning}
                      onChange={(e) => setEditedMeaning(e.target.value)}
                    />
                    <div style={{ display: "flex", justifyContent: "center", gap: "var(--space-2)" }}>
                      <Button
                        type="button"
                        size="sm"
                        variant="primary"
                        disabled={saving || !editedMeaning.trim()}
                        onClick={() => void save()}
                      >
                        Save Meaning
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => setIsEditingMeaning(false)}
                      >
                        Cancel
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
                      title="Edit translation"
                    >
                      ✏️ Edit
                    </Button>
                  </div>
                )}

                <div style={{ marginBlockEnd: "var(--space-4)", padding: "var(--space-3)", background: "var(--color-surface)", borderRadius: "var(--radius-control)" }}>
                  <span style={{ fontSize: "var(--font-size-meta)", fontWeight: 700, color: "var(--color-muted)", display: "block" }}>
                    Contextual Sentence:
                  </span>
                  <p dir="ltr" style={{ fontWeight: 600, margin: "var(--space-1) 0 0 0", color: "var(--color-text)", fontFamily: "var(--font-family-latin)" }}>
                    &ldquo;{currentCard.example_sentence}&rdquo;
                  </p>
                </div>

                {currentCard.source_text && (
                  <div style={{ marginBlockEnd: "var(--space-4)", fontSize: "var(--font-size-meta)", color: "var(--color-muted)" }}>
                    <strong>Traceable Source: </strong>
                    <span>{currentCard.source_text}</span>
                  </div>
                )}

                <div style={{ marginBlockEnd: "var(--space-5)", fontSize: "var(--font-size-meta)", color: "var(--color-muted)" }}>
                  <strong>Collocation: </strong>
                  <span dir="ltr" style={{ fontWeight: 600, color: "var(--color-text)" }}>
                    {currentCard.collocation_en}
                  </span>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(6.5rem, 1fr))", gap: "var(--space-2)" }}>
                  {ratingOrder.map((key) => (
                    <Button
                      key={key}
                      type="button"
                      disabled={saving || isEditingMeaning}
                      variant={key === "again" ? "destructive" : key === "hard" ? "secondary" : "primary"}
                      onClick={() => void save(key)}
                    >
                      {ratingLabelsEn[key]} ({currentCard.next_intervals[key]}d)
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div style={{ textAlign: "center", padding: "var(--space-6) var(--space-4)" }}>
          <div style={{ fontSize: "3rem", marginBlockEnd: "var(--space-2)" }}>🎉</div>
          <h2 style={{ fontSize: "var(--font-size-page-title)", fontWeight: 800, color: "var(--color-text)", marginBlockEnd: "var(--space-2)" }}>
            Today&apos;s Review Session Complete!
          </h2>
          <p className={styles.heroSubtitle} style={{ marginInline: "auto", marginBlockEnd: "var(--space-6)" }}>
            {cards.length} cards scheduled for their next review.
          </p>

          <div className={styles.statsGrid} style={{ maxInlineSize: "32rem", marginInline: "auto" }}>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>Good or easy</span>
              <span className={styles.statValue} style={{ color: "var(--color-success-text)" }}>
                {reviewedCounts.good + reviewedCounts.easy}
              </span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>Needs Review</span>
              <span className={styles.statValue} style={{ color: "var(--color-warning-text)" }}>
                {reviewedCounts.again + reviewedCounts.hard}
              </span>
            </div>
          </div>

          <div className={styles.actionRow} style={{ justifyContent: "center" }}>
            <Link className={styles.buttonPrimary} href="/dashboard">
              Return to Dashboard
            </Link>
            <Link className={styles.buttonSecondary} href="/vocabulary">
              View Vocabulary Bank
            </Link>
            <Button type="button" variant="secondary" onClick={() => window.location.reload()}>
              Check for more cards
            </Button>
          </div>
        </div>
      )}
    </section>
  );

  return <div className={styles.container}>{header}{flashcards}</div>;
}
