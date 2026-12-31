"use client";

import React, { useState, useMemo, useSyncExternalStore } from "react";
import { StudyDesk } from "./StudyDesk";
import { CloudHistory } from "./PracticeHistory";
import { getActiveUserId } from "@/lib/client-storage";
import Link from "next/link";

import { ALL_IELTS_EXAMS, filterIeltsExams } from "../../data/ielts/candidate.ts";
import { listAttemptsFromStorage } from "../../lib/ielts-state.ts";
import type {

  IeltsExamCategory,
  IeltsSkill,

} from "@endoora/contracts";
import styles from "./ielts-catalog.module.css";

function subscribeToAttempts(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener("endoora:auth-user-changed", refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener("endoora:auth-user-changed", refresh);
  };
}

function attemptsSnapshot() {
  return JSON.stringify(listAttemptsFromStorage().filter(a=>a.status==="submitted")
    .sort((a,b)=>Date.parse(b.finished_at??b.started_at)-Date.parse(a.finished_at??a.started_at)));
}

export function IELTSCatalog() {
  const owner = useSyncExternalStore(subscribeToAttempts, getActiveUserId, () => undefined);
  const [timed, setTimed] = useState(false);
  const [activeTab, setActiveTab] = useState<"catalog" | "results">("catalog");
  const [selectedSkill, setSelectedSkill] = useState<IeltsSkill | "all">("all");
  const [selectedCategory, setSelectedCategory] = useState<IeltsExamCategory | "all">("all");
  const [selectedSource, setSelectedSource] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const snapshot = useSyncExternalStore(subscribeToAttempts, attemptsSnapshot, () => "[]");
  const recentAttempts = useMemo<ReturnType<typeof listAttemptsFromStorage>>(() => JSON.parse(snapshot), [snapshot]);
  const [expandedExamIds, setExpandedExamIds] = useState<Set<string>>(new Set());

  const toggleAccordion = (examId: string) => {
    setExpandedExamIds((prev) => {
      const next = new Set(prev);
      if (next.has(examId)) {
        next.delete(examId);
      } else {
        next.add(examId);
      }
      return next;
    });
  };

  const filteredExams = useMemo(() => filterIeltsExams({
    category: selectedCategory, skill: selectedSkill, source: selectedSource, searchQuery,
  }), [selectedSkill, selectedCategory, selectedSource, searchQuery]);

  // Compute analytics
  const highestBand = useMemo(() => {
    const scores = recentAttempts
      .map((a) => a.band_score)
      .filter((b): b is number => typeof b === "number");
    return scores.length > 0 ? Math.max(...scores) : null;
  }, [recentAttempts]);

  return (
    <div className={styles.container}>


      {/* Hero Section */}
      <header className={styles.heroSection}>
        <div className={styles.heroContent}>
          <div className={styles.heroKickerRow}>
            <span className={styles.heroKickerBadge}>
              <span>🏛️</span>
              <span lang="en">IELTS-like practice — not official IELTS</span>
            </span>
          </div>
          <h1 className={styles.heroTitle}>تمرین شبیه‌ساز آیلتس</h1>
          <p className={styles.subtitle}>
            مجموعه‌های زیر برای تمرین جداگانهٔ مهارت‌ها هستند. جلد و شمارهٔ آزمون هر چهار مهارت در کارت هر مجموعه آمده است. آزمون‌های هم‌شمارهٔ آکادمیک و جنرال ممکن است شنیداری مشترک داشته باشند. سؤال‌های گفتاری بعضی نسخه‌های هم‌شماره هم یکسان‌اند.
          </p>
          <Link href="/ielts/mock" className={styles.primaryStartExamBtn}>آزمون‌های چهارمهارتی و کارنامه‌ها</Link>
          {/* Quick access tabs */}
          <nav className={styles.topNavTrack} aria-label="بخش‌های آیلتس ایندورا">
            <button
              type="button"
              className={`${styles.navTabBtn} ${activeTab === "catalog" ? styles.navTabActive : ""}`}
              onClick={() => setActiveTab("catalog")}
            >
              <span>📚</span>
              <span>تمرین تک‌مهارتی</span>
              <span className={styles.navTabBadge}>{ALL_IELTS_EXAMS.length}</span>
            </button>
    
            <button
              type="button"
              className={`${styles.navTabBtn} ${activeTab === "results" ? styles.navTabActive : ""}`}
              onClick={() => setActiveTab("results")}
            >
              <span>📋</span>
              <span>کارنامه‌ها و نتایج من</span>
              {recentAttempts.length > 0 && (
                <span className={styles.navTabBadge}>{recentAttempts.length}</span>
              )}
            </button>
    
            <Link href="/ielts/mock" className={styles.navTabBtn}>آزمون کامل آیلتس</Link>

            <Link href="/ielts/practice" className={styles.navTabBtn}>
              تمرین‌های بازبینی‌شده
            </Link>

            <Link href="/ielts/clinics" className={styles.navTabBtn}>
              <span>🎯</span>
              <span>ترفندها و اشتباهات رایج</span>
            </Link>
    
            <Link href="/ielts/writing" className={styles.navTabBtn}>
              <span>✍️</span>
              <span>شبیه‌ساز رایتینگ</span>
            </Link>
    
            <Link href="/ielts/speaking" className={styles.navTabBtn}>
              <span>🎙️</span>
              <span>شبیه‌ساز اسپیکینگ</span>
            </Link>
          </nav>
        </div>
      </header>
      {owner !== undefined && <StudyDesk key={owner ?? "guest"} attempts={recentAttempts} />}
      <CloudHistory />
      {activeTab === "catalog" && <label dir="rtl" style={{display:"block",padding:"12px 0"}}>
        <input type="checkbox" checked={timed} onChange={e=>setTimed(e.target.checked)} />
        {" "}حالت آزمون برای Reading و Listening · زمان بدون توقف و هر فایل فقط یک بار
      </label>}

      {/* VIEW MODE 1: CATALOG MODE */}
      {activeTab === "catalog" && (
        <>
          {/* Segmented Filter & Search Control Bar */}
          <section className={styles.filterContainer} aria-label="فیلترهای هوشمند آزمون">
            <div className={styles.searchRow}>
              <div className={styles.searchInputWrapper}>
                <span className={styles.searchIcon}>🔍</span>
                <input
                  type="search"
                  className={styles.searchInput}
                  placeholder="جستجوی نام یا موضوع تمرین…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className={styles.clearSearchBtn}
                    onClick={() => setSearchQuery("")}
                    aria-label="پاک کردن جستجو"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>

            <div className={styles.filterControlsRow}>
              {/* Category Segment Group (Academic / General) */}
              <div className={styles.categorySegmentGroup} role="group" aria-label="نوع ماژول">
                <button
                  type="button"
                  className={`${styles.segmentBtn} ${
                    selectedCategory === "all" ? styles.segmentBtnActive : ""
                  }`}
                  onClick={() => setSelectedCategory("all")}
                >
                  همه ماژول‌ها
                </button>
                <button
                  type="button"
                  className={`${styles.segmentBtn} ${
                    selectedCategory === "Academic" ? styles.segmentBtnActive : ""
                  }`}
                  onClick={() => setSelectedCategory("Academic")}
                >
                  آکادمیک (Academic)
                </button>
                <button
                  type="button"
                  className={`${styles.segmentBtn} ${
                    selectedCategory === "General" ? styles.segmentBtnActive : ""
                  }`}
                  onClick={() => setSelectedCategory("General")}
                >
                  جنرال ترینینگ (General)
                </button>
              </div>

              {/* Source & Skill Pills */}
              <div className={styles.pillsScrollGroup}>
                {/* Source Filter */}
                <button
                  type="button"
                  className={`${styles.filterPill} ${
                    selectedSource === "all" ? styles.filterPillActive : ""
                  }`}
                  onClick={() => setSelectedSource("all")}
                >
                  همه مجموعه‌ها
                </button>
                <button
                  type="button"
                  className={`${styles.filterPill} ${
                    selectedSource === "cambridge" ? styles.filterPillActive : ""
                  }`}
                  onClick={() => setSelectedSource("cambridge")}
                >
                  <span>📕</span>
                  <span>سری ۱۰ تا ۱۸</span>
                </button>
                <button
                  type="button"
                  className={`${styles.filterPill} ${
                    selectedSource === "recent actual" ? styles.filterPillActive : ""
                  }`}
                  onClick={() => setSelectedSource("recent actual")}
                >
                  <span>⚡</span>
                  <span>سری تکمیلی</span>
                </button>

                {/* Skill Filter */}
                <button
                  type="button"
                  className={`${styles.filterPill} ${
                    selectedSkill === "all" ? styles.filterPillActive : ""
                  }`}
                  onClick={() => setSelectedSkill("all")}
                >
                  همه مهارت‌ها
                </button>
                <button
                  type="button"
                  className={`${styles.filterPill} ${
                    selectedSkill === "listening" ? styles.filterPillActive : ""
                  }`}
                  onClick={() => setSelectedSkill("listening")}
                >
                  🎧 لیسنینگ
                </button>
                <button
                  type="button"
                  className={`${styles.filterPill} ${
                    selectedSkill === "reading" ? styles.filterPillActive : ""
                  }`}
                  onClick={() => setSelectedSkill("reading")}
                >
                  📖 ریدینگ
                </button>
                <button
                  type="button"
                  className={`${styles.filterPill} ${
                    selectedSkill === "writing" ? styles.filterPillActive : ""
                  }`}
                  onClick={() => setSelectedSkill("writing")}
                >
                  ✍️ رایتینگ
                </button>
                <button
                  type="button"
                  className={`${styles.filterPill} ${
                    selectedSkill === "speaking" ? styles.filterPillActive : ""
                  }`}
                  onClick={() => setSelectedSkill("speaking")}
                >
                  🎙️ اسپیکینگ
                </button>
              </div>
            </div>
          </section>

          {/* Minimal Accordion Exam Cards List */}
          <section className={styles.examListContainer} aria-label="فهرست آزمون‌های آیلتس">
            {filteredExams.map((exam) => {
              const isExpanded = expandedExamIds.has(exam.id);
              const lMod = exam.modules.find((m) => m.skill === "listening");
              const rMod = exam.modules.find((m) => m.skill === "reading");
              const wMod = exam.modules.find((m) => m.skill === "writing");
              const sMod = exam.modules.find((m) => m.skill === "speaking");

              return (
                <article key={exam.id} className={styles.examAccordionCard}>
                  {/* Collapsed Header Row */}
                  <div
                    className={styles.cardHeaderRow}
                    onClick={() => toggleAccordion(exam.id)}
                    role="button"
                    tabIndex={0}
                    aria-expanded={isExpanded}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        toggleAccordion(exam.id);
                      }
                    }}
                  >
                    <div className={styles.cardHeaderLeft}>
                      <span className={styles.cambridgeBadge}>{exam.source === "Cambridge" ? "سری " + exam.id.match(/\d+/)?.[0] : "تکمیلی"}</span>
                      <span
                        className={
                          exam.category === "Academic"
                            ? styles.moduleBadgeAcademic
                            : styles.moduleBadgeGeneral
                        }
                      >
                        {exam.category === "Academic" ? "Academic" : "General Training"}
                      </span>
                      <h2 className={styles.cardTitle}>{exam.title}</h2>
                    </div>

                    <div className={styles.cardHeaderRight}>
                      <span className={styles.cardDurationChip}>
                        <span>⏱️</span>
                        <span>{exam.total_duration_minutes} دقیقه</span>
                      </span>

                      <div className={styles.skillsPillGroup}>
                        {lMod && <span className={styles.skillMiniTag} title="Listening">🎧</span>}
                        {rMod && <span className={styles.skillMiniTag} title="Reading">📖</span>}
                        {wMod && <span className={styles.skillMiniTag} title="Writing">✍️</span>}
                        {sMod && <span className={styles.skillMiniTag} title="Speaking">🎙️</span>}
                      </div>

                      <span className={styles.expandChevron}>
                        <span>{isExpanded ? "بستن" : "جزییات و شروع"}</span>
                        <span>{isExpanded ? "▲" : "▼"}</span>
                      </span>
                    </div>
                  </div>

                  {/* Expanded Accordion Drawer */}
                  {isExpanded && (
                    <div className={styles.drawerContent}>
                      <p className={styles.drawerDescription} lang="en" dir="ltr">{exam.description}</p>

                      {/* 4-Module Specifications Grid */}
                      <div className={styles.moduleBreakdownGrid}>
                        <div className={styles.moduleInfoCard}>
                          <div className={styles.moduleIconSquare}>🎧</div>
                          <div>
                            <h3 className={styles.moduleNameTitle}>شنیداری (Listening)</h3>
                            <p className={styles.moduleSpecText}>
                              {lMod ? <><bdi dir="ltr">{lMod.listening_source}</bdi><br />
                                ۴۰ سؤال • ۴ بخش • {lMod.duration_minutes} دقیقه فرصت پاسخ</> : "در این آزمون موجود نیست"}
                            </p>
                          </div>
                        </div>

                        <div className={styles.moduleInfoCard}>
                          <div className={styles.moduleIconSquare}>📖</div>
                          <div>
                            <h3 className={styles.moduleNameTitle}>درک مطلب (Reading)</h3>
                            <p className={styles.moduleSpecText}>
                              {rMod ? <><bdi dir="ltr">{rMod.reading_source}</bdi><br />۴۰ سؤال • ۳ بخش • ۶۰ دقیقه</> : "در این آزمون موجود نیست"}
                            </p>
                          </div>
                        </div>

                        <div className={styles.moduleInfoCard}>
                          <div className={styles.moduleIconSquare}>✍️</div>
                          <div>
                            <h3 className={styles.moduleNameTitle}>نگارش (Writing)</h3>
                            <p className={styles.moduleSpecText}>
                              {wMod ? "تسک ۱ و ۲ • ۶۰ دقیقه" : "در این آزمون موجود نیست"}
                            </p>
                          </div>
                        </div>

                        <div className={styles.moduleInfoCard}>
                          <div className={styles.moduleIconSquare}>🎙️</div>
                          <div>
                            <h3 className={styles.moduleNameTitle}>گفتار (Speaking)</h3>
                            <p className={styles.moduleSpecText}>
                              {sMod ? "پارت‌های ۱ تا ۳ • کیوکارد • ۱۴ دقیقه" : "در این آزمون موجود نیست"}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Actions Row */}
                      <div className={styles.drawerActionsRow}>
                        <div className={styles.skillPracticeGroup}>
                          <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "#64748b" }}>
                            تمرین تک‌مهارتی:
                          </span>
                          {rMod && (selectedSkill === "all" || selectedSkill === "reading") && (
                            <Link
                              href={`/ielts/exam/${exam.id}?skill=reading${timed ? "&mode=exam" : ""}`}
                              className={styles.skillPracticeBtn}
                            >
                              📖 فقط ریدینگ
                            </Link>
                          )}
                          {lMod && (selectedSkill === "all" || selectedSkill === "listening") && (
                            <Link
                              href={`/ielts/exam/${exam.id}?skill=listening${timed ? "&mode=exam" : ""}`}
                              className={styles.skillPracticeBtn}
                            >
                              🎧 فقط لیسنینگ
                            </Link>
                          )}
                          {wMod && (selectedSkill === "all" || selectedSkill === "writing") && (
                            <Link
                              href={`/ielts/writing?examId=${exam.id}`}
                              className={styles.skillPracticeBtn}
                            >
                              ✍️ فقط رایتینگ
                            </Link>
                          )}
                          {sMod && (selectedSkill === "all" || selectedSkill === "speaking") && (
                            <Link
                              href={`/ielts/speaking?examId=${exam.id}`}
                              className={styles.skillPracticeBtn}
                            >
                              🎙️ فقط اسپیکینگ
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </section>

          {filteredExams.length === 0 && (
            <div className={styles.emptyState}>
              <p>هیچ آزمونی با معیارهای فیلتر انتخاب‌شده یافت نشد.</p>
              <button
                type="button"
                className={styles.filterPill}
                style={{ marginTop: "1rem" }}
                onClick={() => {
                  setSelectedCategory("all");
                  setSelectedSource("all");
                  setSelectedSkill("all");
                  setSearchQuery("");
                }}
              >
                پاک کردن تمام فیلترها
              </button>
            </div>
          )}
        </>
      )}

      {/* VIEW MODE 2: MY RESULTS & ANALYTICS MODE */}
      {activeTab === "results" && (
        <section className={styles.resultsTabContainer} aria-label="کارنامه‌های آزمون آزمایشی">
          <p>کارنامه‌های خواندن و شنیدن در مرورگر ذخیره می‌شوند. برای ذخیره در حساب، هنگام ثبت پاسخ‌ها وارد شوید. <Link href="/ielts/history">پیش‌نویس‌های نگارش و گفتار</Link> · <Link href="/ielts/mock">کارنامه‌های آزمون کامل</Link></p>
          {recentAttempts.length > 0 ? (
            <>
              {/* Summary Banner */}
              <div className={styles.resultsSummaryBanner}>
                <div className={styles.resultsStatCard}>
                  <div className={styles.resultsStatVal}>{recentAttempts.length}</div>
                  <div className={styles.resultsStatLabel}>آزمون‌های تکمیل‌شده</div>
                </div>

                <div className={styles.resultsStatCard}>
                  <div className={styles.resultsStatVal} style={{ color: "#38bdf8" }}>
                    {highestBand !== null ? `Band ${highestBand}` : "—"}
                  </div>
                  <div className={styles.resultsStatLabel}>بالاترین باند اسکور</div>
                </div>

                <div className={styles.resultsStatCard}>
                  <div className={styles.resultsStatVal} style={{ color: "#facc15" }}>
                    تخمینی
                  </div>
                  <div className={styles.resultsStatLabel}>نوع نمره</div>
                </div>
              </div>

              {/* Attempts Grid */}
              <div className={styles.resultsGrid}>
                {recentAttempts.map((att) => (
                  <div key={att.id} className={styles.resultItemCard}>
                    <div>
                      <h3 style={{ fontSize: "1rem", fontWeight: 800, margin: "0 0 0.4rem 0" }}>
                        {att.exam_title}
                      </h3>
                      <div style={{ fontSize: "0.825rem", color: "#64748b" }}>
                        مهارت: <strong>{att.skill.toUpperCase()}</strong> • وضعیت:{" "}
                        <span style={{ color: "#10b981", fontWeight: 700 }}>تکمیل‌شده</span>
                      </div>
                      {att.raw_score !== undefined && (
                        <div style={{ fontSize: "0.85rem", fontWeight: 700, marginTop: "0.35rem", color: "#334155" }}>
                          نمره خام: {att.raw_score} از ۴۰
                        </div>
                      )}
                      <Link
                        href={`/ielts/results/${att.id}`}
                        className={styles.viewAnalysisBtn}
                      >
                        <span>📊 مشاهده کارنامه و تحلیل دقیق</span>
                        <span aria-hidden="true">←</span>
                      </Link>
                    </div>

                    <div>
                      {att.band_score !== undefined ? (
                        <div className={styles.resultBandBadge}>Band {att.band_score}</div>
                      ) : (
                        <span style={{ fontSize: "0.9rem", color: "#94a3b8" }}>—</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className={styles.emptyState}>
              <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📋</div>
              <h3 style={{ fontSize: "1.2rem", fontWeight: 800, margin: "0 0 0.5rem 0" }}>
                هنوز کارنامه‌ای ثبت نشده است
              </h3>
              <p style={{ maxWidth: 450, margin: "0 auto 1.5rem auto", color: "#64748b", lineHeight: 1.6 }}>
                با شرکت در اولین تمرین خواندن یا شنیدن، نمره باند، تحلیل نقاط ضعف و کالبدشکافی پاسخ‌های شما
                در این بخش نمایش داده خواهد شد.
              </p>
              <button
                type="button"
                className={styles.primaryStartExamBtn}
                onClick={() => setActiveTab("catalog")}
              >
                <span>ورود به بانک آزمون‌ها و شروع اولین ماک</span>
                <span aria-hidden="true">←</span>
              </button>
            </div>
          )}
        </section>
      )}

      {/* Subtle Footer Disclaimer */}
      <footer className={styles.subtleDisclaimerFooter}>
        <p>
          نمره‌های تمرینی ایندورا تخمینی هستند و اعتبار مدرک رسمی آیلتس را ندارند.
        </p>
      </footer>

    </div>
  );
}
