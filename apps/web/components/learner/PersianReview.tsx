"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { endooraApi } from "@/lib/endoora-api";
import { digits } from "@/lib/student-learning";
import { reviewCard } from "@/lib/skills/game-practice";
import { useLearnerHome } from "./LearnerShell";
import { useOptionalStudy } from "./PersianStudy";
import { useSkillsClub } from "./useSkillsClub";
import s from "./persian-learning.module.css";
import r from "./persian-review.module.css";

function ReviewGlyph({ name }: { name: "cards" | "mistakes" | "leitner" | "bank" | "classCards" | "sentences" }) {
  const paths = {
    cards: (
      <>
        <rect x="4" y="5" width="16" height="14" rx="2.5" />
        <path d="M8 9.5h8M8 13.5h5" />
      </>
    ),
    mistakes: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v4.5M12 16h.01" />
      </>
    ),
    leitner: (
      <>
        <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H11v16H6.5A2.5 2.5 0 0 0 4 22.5Z" />
        <path d="M20 6.5A2.5 2.5 0 0 0 17.5 4H13v16h4.5A2.5 2.5 0 0 1 20 22.5Z" />
      </>
    ),
    bank: (
      <>
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
      </>
    ),
    classCards: (
      <>
        <rect x="3" y="7" width="14" height="11" rx="2" />
        <path d="M7 7V5.5A1.5 1.5 0 0 1 8.5 4h10A1.5 1.5 0 0 1 20 5.5v8a1.5 1.5 0 0 1-1.5 1.5H17" />
      </>
    ),
    sentences: (
      <>
        <path d="M4 20h16M5 15l9.5-9.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

type Status = "occasional" | "recurring" | "mastered" | "disputed";
type Evidence = {
  id: number;
  raw_mistake_snippet: string;
  correction_snippet: string;
  explanation_fa: string;
  is_scrubbed: boolean;
};
type Pattern = {
  id: number;
  status: Status;
  title_fa: string;
  title_en: string;
  category: string;
  description_fa?: string;
  l1_interference_note_fa?: string;
  evidence_count: number;
  evidence_records: Evidence[];
};

const pending = (p: Pattern) => p.status === "recurring" || p.status === "occasional";

export function PersianReview({ children, remaining }: { children?: ReactNode; remaining?: number }) {
  const { data } = useLearnerHome();
  const study = useOptionalStudy();
  const skillsClub = useSkillsClub("A1");
  const words = children !== undefined;
  const [patterns, setPatterns] = useState<Pattern[] | null>();
  const [reload, retry] = useState(0);
  const [filter, setFilter] = useState<"pending" | "mastered" | "disputed">("pending");
  const [notice, setNotice] = useState("");
  const [skillReviewOpen, setSkillReviewOpen] = useState(false);
  const [skillAnswerShown, setSkillAnswerShown] = useState(false);
  const [skillRefreshTick, setSkillRefreshTick] = useState(0);
  const [reviewedSkillIds, setReviewedSkillIds] = useState<string[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    void endooraApi<Pattern[]>("/mistakes/patterns/", { signal: controller.signal })
      .then((rows) => { if (!controller.signal.aborted) setPatterns(Array.isArray(rows) ? rows : null); })
      .catch(() => { if (!controller.signal.aborted) setPatterns(null); });
    return () => controller.abort();
  }, [reload]);

  const openCount = patterns?.filter(pending).length;
  const visible = patterns?.filter((p) => filter === "pending" ? pending(p) : p.status === filter);
  const due = words ? remaining : data.srs_due_count;
  const dueSkillCards = skillsClub.dueGameMistakes.filter((card) => !reviewedSkillIds.includes(card.id));
  const activeSkillCard = dueSkillCards[0] ?? null;

  function handleSkillCardRating(cardId: string, recalled: boolean) {
    reviewCard(cardId, recalled);
    setReviewedSkillIds((prev) => [...prev, cardId]);
    setSkillAnswerShown(false);
    setSkillRefreshTick((n) => n + 1);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("endoora:leitner-updated"));
    }
    study?.change({ completed: "practice" });
  }

  return (
    <div className={r.page}>
      <header className={r.header}>
        <div className={r.headerTitle}>
          <h1>مرور امروز</h1>
          <p className={r.headerSubtitle}>
            {words ? "واژه‌های زمان‌بندی‌شده را مرور کن و در حافظه بلندمدت تثبیت کن." : "الگوهای خطای ثبت‌شده را بررسی و برطرف کن."}
          </p>
        </div>
        <Link className={r.headerPill} href="/leitner">
          <ReviewGlyph name="leitner" />
          <span>واژگان من</span>
        </Link>
      </header>

      <nav className={r.switcher} aria-label="انتخاب نوع مرور">
        <Link className={r.switcherTab} href="/review" aria-current={words ? "page" : undefined}>
          <ReviewGlyph name="cards" />
          <span>واژه‌ها</span>
          {due !== undefined && <span className={r.tabCount}>{digits(due)}</span>}
        </Link>
        <Link className={r.switcherTab} href="/mistakes" aria-current={!words ? "page" : undefined}>
          <ReviewGlyph name="mistakes" />
          <span>اشتباهات</span>
          {openCount !== undefined && <span className={r.tabCount}>{digits(openCount)}</span>}
        </Link>
      </nav>

      {words ? children : (
        <div className={s.page}>
          <div className={s.filters} role="group" aria-label="وضعیت اشتباه">
            {([["pending", "نیاز به تمرین"], ["mastered", "یاد گرفتم"], ["disputed", "گزارش‌شده"]] as const).map(([id, label]) =>
              <button key={id} aria-pressed={filter === id} onClick={() => { setFilter(id); setNotice(""); }}>{label}</button>)}
          </div>
          {notice && <p role="status">{notice}</p>}
          {patterns === undefined ? <p role="status">در حال دریافت اشتباهات…</p>
            : patterns === null ? <div role="alert">اشتباهات بارگیری نشدند. <button className={s.link} onClick={() => { setPatterns(undefined); retry(reload + 1); }}>تلاش دوباره</button></div>
            : !visible?.length ? (
              <div className={s.box}>
                <p>{filter === "pending" ? "فعلاً اشتباهی برای مرور نداری." : "در این بخش چیزی ثبت نشده است."}</p>
                <Link className={s.link} href="/learn">ادامه یادگیری</Link>
              </div>
            ) : visible.map((item) => <Correction key={item.id} item={item} onChange={(updated) => {
              setPatterns((rows) => rows?.map((row) => row.id === updated.id ? updated : row));
              setNotice(updated.status === "mastered" ? "به بخش «یاد گرفتم» منتقل شد." : "گزارش ثبت شد.");
            }} />)}
        </div>
      )}

      {skillsClub.allGameMistakes.length > 0 && (
        <section className={r.skillMistakeBanner} aria-label="اشتباهات بازی‌های مهارت‌ها" data-tick={skillRefreshTick}>
          <div className={r.skillMistakeHead}>
            <div>
              <span className={r.skillMistakeBadge}>از بازی‌های بخش مهارت‌ها</span>
              <h2>
                {dueSkillCards.length > 0
                  ? `${digits(dueSkillCards.length)} نکته مهارتی آماده مرور است`
                  : `همه ${digits(skillsClub.allGameMistakes.length)} نکته مهارتی مرور شده‌اند`}
              </h2>
              <p className={r.headerSubtitle}>
                اشتباه‌هایی که هنگام بازی در باشگاه مهارت‌ها ثبت می‌شوند خودکار اینجا برای تثبیت می‌آیند.
              </p>
            </div>
            <div className={r.skillMistakeActions}>
              {dueSkillCards.length > 0 && (
                <button
                  type="button"
                  className={r.primaryBtn}
                  onClick={() => {
                    setSkillReviewOpen((open) => !open);
                    setSkillAnswerShown(false);
                  }}
                >
                  {skillReviewOpen ? "بستن مرور سریع" : "مرور سریع همینجا"}
                </button>
              )}
              <Link href="/learn?tab=skills" className={r.secondaryBtn}>
                باشگاه مهارت‌ها
              </Link>
            </div>
          </div>

          {skillReviewOpen && activeSkillCard && (
            <div className={r.skillMistakeCard}>
              <div className={r.skillMistakeCardMeta}>
                <span className={r.statusPill}>{activeSkillCard.sourceTitle}</span>
                <span className={r.counter}>
                  {digits(dueSkillCards.length)} کارت باقی‌مانده
                </span>
              </div>
              <p className={r.skillMistakePrompt} dir="auto">{activeSkillCard.originalMistake}</p>
              {!skillAnswerShown ? (
                <div className={r.skillMistakeControls}>
                  <button
                    type="button"
                    className={r.primaryBtn}
                    onClick={() => setSkillAnswerShown(true)}
                  >
                    نمایش پاسخ درست
                  </button>
                </div>
              ) : (
                <div className={r.skillMistakeAnswer}>
                  <p className={r.skillMistakeCorrect} dir="auto">{activeSkillCard.correctedText}</p>
                  {activeSkillCard.explanationFa && (
                    <p className={r.skillMistakeNote}>{activeSkillCard.explanationFa}</p>
                  )}
                  <div className={r.skillMistakeControls}>
                    <button
                      type="button"
                      className={r.secondaryBtn}
                      onClick={() => handleSkillCardRating(activeSkillCard.id, false)}
                    >
                      هنوز شک دارم (دوباره بپرس)
                    </button>
                    <button
                      type="button"
                      className={r.primaryBtn}
                      onClick={() => handleSkillCardRating(activeSkillCard.id, true)}
                    >
                      یاد گرفتم ✓
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      <nav className={r.shortcuts} aria-label="دسترسی سریع مرور">
        {words && remaining !== 0 && (
          <Link className={r.shortcutPill} href="/mistakes">
            <ReviewGlyph name="mistakes" />
            <span>{openCount ? `مرور ${digits(openCount)} اشتباه` : "دیدن اشتباهات"}</span>
          </Link>
        )}
        <Link className={r.shortcutPill} href="/learn?tab=skills">
          <ReviewGlyph name="sentences" />
          <span>باشگاه ۶ مهارت</span>
        </Link>
        <Link className={r.shortcutPill} href="/vocabulary">
          <ReviewGlyph name="bank" />
          <span>بانک واژگان حساب</span>
        </Link>
        <Link className={r.shortcutPill} href="/mistakes/leitner">
          <ReviewGlyph name="classCards" />
          <span>فلش‌کارت‌های کلاس</span>
        </Link>
        <Link className={r.shortcutPill} href="/practice-ai">
          <ReviewGlyph name="sentences" />
          <span>تمرین جمله‌سازی</span>
        </Link>
      </nav>
    </div>
  );
}

function Correction({ item, onChange }: { item: Pattern; onChange: (item: Pattern) => void }) {
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reason, setReason] = useState("");
  const record = item.evidence_records?.find((r) => !r.is_scrubbed && r.correction_snippet);
  const note = record?.explanation_fa || item.description_fa || item.l1_interference_note_fa;
  async function update(action: "resolve" | "dispute") {
    if (saving) return;
    setSaving(true);
    setFailed(false);
    try {
      const updated = await endooraApi<Pattern>(`/mistakes/patterns/${item.id}/${action}/`, {
        method: "POST", json: action === "dispute" ? { reason: reason.trim() } : {},
      });
      if (updated?.id !== item.id || updated.status !== (action === "resolve" ? "mastered" : "disputed")) {
        throw new Error("Unconfirmed review");
      }
      onChange(updated);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }
  return (
    <article className={s.box}>
      <div className={s.heading}>
        <h2><bdi>{item.title_fa || item.title_en || "تمرین زبان"}</bdi></h2>
        <span className={s.hint}>{digits(item.evidence_count)} بار ثبت شده</span>
      </div>
      {record?.raw_mistake_snippet && <p dir="auto" className={s.example}>{record.raw_mistake_snippet}</p>}
      <details className={s.disclosure} open={!record || !pending(item)}>
        <summary>{record ? "پاسخ درست و توضیح" : "راهنمای تمرین"}</summary>
        {record && <p className={s.correct} dir="auto">{record.correction_snippet}</p>}
        {note && <p>{note}</p>}
        <div className={s.links}>
          <Link href={item.category === "pronunciation" ? "/pronunciation" : `/practice?skill=${encodeURIComponent(item.category)}`}>تمرین بیشتر</Link>
          {pending(item) && <button className={s.primary} disabled={saving} onClick={() => void update("resolve")}>یاد گرفتم</button>}
        </div>
        {pending(item) && <details className={s.disclosure}>
          <summary>این اشتباه برای من نیست</summary>
          <label>دلیل گزارش (اختیاری)
            <textarea maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
          </label>
          <button disabled={saving} className={s.link} onClick={() => void update("dispute")}>ثبت گزارش</button>
        </details>}
      </details>
      {failed && <p role="alert">تغییر ثبت نشد. دوباره تلاش کن.</p>}
    </article>
  );
}
