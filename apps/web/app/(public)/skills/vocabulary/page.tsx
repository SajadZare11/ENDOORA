"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PublicShell } from "@/components/marketing/PublicShell";
import {
  ALL_VOCAB_TOPICS,
  FINAL_FORMULA_FA,
  FOUR_CORE_PRINCIPLES,
  PAUL_NATION_NOTE_FA,
  PRACTICAL_SUCCESS_TARGETS_FA,
  RECOMMENDED_VOCAB_RESOURCES,
  SIX_GOLDEN_PRINCIPLES_FA,
  SRS_SCHEDULE_ITEMS,
  VOCAB_DAILY_STEPS,
  VOCAB_EVALUATION_CRITERIA,
  VOCAB_LEVELS,
  WEEKLY_STUDY_PLAN,
  buildVocabAssessmentPrompt,
  getVocabLevelMeta,
  getVocabTopicById,
  getVocabTopicsByLevel,
  type VocabCefrLevel,
} from "@/data/vocabulary";
import {
  LEITNER_SYNC_EVENT,
  getTotalLeitnerSummary,
} from "@/lib/vocabulary/leitner-bridge";
import {
  VOCAB_PROGRESS_EVENT,
  createEmptyVocabStore,
  getLevelVocabStats,
  getOverallVocabStats,
  getTopicProgress,
  loadVocabProgress,
  type VocabProgressStore,
} from "@/lib/vocabulary/progress";
import { VocabularyNotebookPanel } from "@/components/vocabulary/VocabularyNotebookPanel";
import styles from "./vocabulary.module.css";

type HubTab = "curriculum" | "notebook" | "guide";
type GuideAccordionKey =
  | "weekly"
  | "science-srs"
  | "evaluation"
  | "principles-roadmap"
  | "resources";

export default function VocabularyProgramHubPage() {
  const [store, setStore] = useState<VocabProgressStore>(createEmptyVocabStore);
  const [selectedLevel, setSelectedLevel] = useState<VocabCefrLevel>("A1");
  const [activeTab, setActiveTab] = useState<HubTab>("curriculum");
  const [openAccordion, setOpenAccordion] = useState<GuideAccordionKey | null>("weekly");
  const [leitnerTick, setLeitnerTick] = useState(0);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      const loaded = loadVocabProgress();
      setStore(loaded);
      if (loaded.lastActiveLevel) {
        setSelectedLevel(loaded.lastActiveLevel);
      }
    });
    const onProgress = (e: Event) => {
      const custom = e as CustomEvent<VocabProgressStore>;
      setStore(custom.detail ?? loadVocabProgress());
    };
    const onLeitner = () => setLeitnerTick((t) => t + 1);
    window.addEventListener(VOCAB_PROGRESS_EVENT, onProgress);
    window.addEventListener(LEITNER_SYNC_EVENT, onLeitner);
    return () => {
      active = false;
      window.removeEventListener(VOCAB_PROGRESS_EVENT, onProgress);
      window.removeEventListener(LEITNER_SYNC_EVENT, onLeitner);
    };
  }, []);

  const overall = useMemo(
    () => getOverallVocabStats(store, ALL_VOCAB_TOPICS),
    [store]
  );

  const leitnerSummary = useMemo(() => {
    void leitnerTick;
    return getTotalLeitnerSummary();
  }, [leitnerTick]);

  const activeLevelMeta = useMemo(
    () => getVocabLevelMeta(selectedLevel),
    [selectedLevel]
  );

  const levelTopics = useMemo(
    () => getVocabTopicsByLevel(selectedLevel),
    [selectedLevel]
  );

  const levelStats = useMemo(
    () => getLevelVocabStats(store, levelTopics),
    [store, levelTopics]
  );

  const lastTopic = store.lastTopicId
    ? getVocabTopicById(store.lastTopicId)
    : undefined;

  const totalProgramWords = useMemo(
    () => ALL_VOCAB_TOPICS.reduce((acc, t) => acc + t.words.length, 0),
    []
  );

  const hubAiPrompt = useMemo(
    () => buildVocabAssessmentPrompt({ level: selectedLevel }),
    [selectedLevel]
  );

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(hubAiPrompt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      // ignore
    }
  };

  const toggleAccordion = (key: GuideAccordionKey) => {
    setOpenAccordion((curr) => (curr === key ? null : key));
  };

  return (
    <PublicShell locale="fa" currentPath="/skills/vocabulary">
      <div className={styles.container}>
        {/* Top Nav + Quick Bridges */}
        <div className={styles.topNavRow}>
          <Link href="/skills" className={styles.backLink}>
            <span>←</span>
            <span>بازگشت به هاب مهارت‌های زبان ایندورا</span>
          </Link>

          <div className={styles.quickLinksRow}>
            <Link href="/leitner" className={styles.quickPillLink}>
              <span>🗂️</span>
              <span>جعبه لایتنر ({leitnerSummary.totalDue} موعد مرور)</span>
            </Link>
            <Link
              href="/skills/vocabulary/game"
              className={`${styles.quickPillLink} ${styles.quickPillAccent}`}
            >
              <span>🎮</span>
              <span>آرکید سرعتی واژگان</span>
            </Link>
          </div>
        </div>

        {/* Hero Dashboard */}
        <section className={styles.heroCard}>
          <div className={styles.heroTopRow}>
            <div className={styles.heroCopy}>
              <div className={styles.heroBadge}>
                <span>📚</span>
                <span>
                  ۶ سطح CEFR • ۳۶ موضوع روزانه • {totalProgramWords} پرونده واژگانی • متصل به لایتنر
                </span>
              </div>
              <h1 className={styles.heroTitle}>
                برنامه جامع تقویت واژگان انگلیسی از A1 تا C2
              </h1>
              <p className={styles.heroSubtitle}>
                یک سیستم علمی و ثابت ۷۰ دقیقه‌ای بر پایه یادگیری در بافت، بازیابی فعال، مرور فاصله‌دار لایتنر و تولید واقعی زبان؛ ساختار در تمام سطوح یکسان است و عمق موضوعات، هم‌آیی‌ها و ظرافت معنایی از A1 تا C2 رشد می‌کند.
              </p>
            </div>

            <div className={styles.heroStatsGrid}>
              <div className={`${styles.heroStatBox} ${styles.heroStatBoxHighlight}`}>
                <span className={styles.heroStatValue}>
                  {overall.completedTopics} / {overall.totalTopics}
                </span>
                <span className={styles.heroStatLabel}>موضوعات تکمیل‌شده</span>
              </div>
              <div className={styles.heroStatBox}>
                <span className={styles.heroStatValue}>
                  {leitnerSummary.totalLearned}
                </span>
                <span className={styles.heroStatLabel}>واژه در لایتنر</span>
              </div>
              <div className={styles.heroStatBox}>
                <span className={styles.heroStatValue}>
                  {leitnerSummary.totalDue}
                </span>
                <span className={styles.heroStatLabel}>موعد مرور امروز</span>
              </div>
            </div>
          </div>

          <div className={styles.heroProgressBarWrap}>
            <div className={styles.heroProgressLabel}>
              پیشرفت کل برنامه: {overall.percentSteps}% ({overall.completedSteps} از {overall.totalSteps} مرحله)
            </div>
            <div className={styles.progressTrack} aria-label="پیشرفت کل برنامه واژگان">
              <div
                className={styles.progressFill}
                style={{ width: `${overall.percentSteps}%` }}
              />
            </div>
            {lastTopic ? (
              <Link
                href={`/skills/vocabulary/${lastTopic.id}`}
                className={styles.resumeButton}
              >
                <span>ادامه آخرین موضوع ({lastTopic.level})</span>
                <span>←</span>
              </Link>
            ) : (
              ALL_VOCAB_TOPICS[0] && (
                <Link
                  href={`/skills/vocabulary/${ALL_VOCAB_TOPICS[0].id}`}
                  className={styles.resumeButton}
                >
                  <span>شروع اولین موضوع (A1)</span>
                  <span>←</span>
                </Link>
              )
            )}
          </div>
        </section>

        {/* Compact 7-Step Daily Formula Strip (70 min) */}
        <section aria-label="چرخه ۷ مرحله‌ای روزانه (۷۰ دقیقه)" className={styles.methodStrip}>
          {VOCAB_DAILY_STEPS.map((step) => (
            <div key={step.id} className={styles.methodPill}>
              <div className={styles.methodPillTop}>
                <span>
                  {step.icon} مرحله {step.order}
                </span>
                <span>{step.durationMinutes} د</span>
              </div>
              <div className={styles.methodPillTitle}>{step.titleEn}</div>
              <div className={styles.methodPillSub}>{step.titleFa}</div>
            </div>
          ))}
        </section>

        {/* Minimal Workspace Switcher (keeps hub uncluttered) */}
        <div role="tablist" aria-label="بخش‌های صفحه واژگان" className={styles.hubViewTabs}>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "curriculum"}
            className={`${styles.hubViewTabBtn} ${
              activeTab === "curriculum" ? styles.hubViewTabActive : ""
            }`}
            onClick={() => setActiveTab("curriculum")}
          >
            <span>🧭</span>
            <span>مسیر یادگیری و ۳۶ موضوع</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "notebook"}
            className={`${styles.hubViewTabBtn} ${
              activeTab === "notebook" ? styles.hubViewTabActive : ""
            }`}
            onClick={() => setActiveTab("notebook")}
          >
            <span>📒</span>
            <span>دفتر واژگان و لایتنر</span>
            <span className={styles.countBadge}>{leitnerSummary.totalLearned}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "guide"}
            className={`${styles.hubViewTabBtn} ${
              activeTab === "guide" ? styles.hubViewTabActive : ""
            }`}
            onClick={() => setActiveTab("guide")}
          >
            <span>📋</span>
            <span>برنامه هفتگی، اصول علمی و منابع</span>
          </button>
        </div>

        {/* ==================== TAB 1: CURRICULUM (A1-C2 + 36 TOPICS) ==================== */}
        {activeTab === "curriculum" && (
          <>
            {/* CEFR Level Switcher */}
            <nav aria-label="انتخاب سطح CEFR" className={styles.levelTabs}>
              {VOCAB_LEVELS.map((lvl) => {
                const topicsForLvl = getVocabTopicsByLevel(lvl.level);
                const stats = getLevelVocabStats(store, topicsForLvl);
                const isActive = lvl.level === selectedLevel;
                return (
                  <button
                    key={lvl.level}
                    type="button"
                    onClick={() => setSelectedLevel(lvl.level)}
                    className={`${styles.levelTabBtn} ${
                      isActive ? styles.levelTabActive : ""
                    }`}
                    style={{ "--level-accent": lvl.accentColor } as React.CSSProperties}
                  >
                    <span className={styles.levelTabCode}>{lvl.level}</span>
                    <span className={styles.levelTabName}>{lvl.titleEn}</span>
                    <span className={styles.levelTabCount}>
                      {stats.completedTopics}/{stats.totalTopics} موضوع
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Active Level Summary Card */}
            <section
              className={styles.levelHeaderCard}
              style={{ "--level-accent": activeLevelMeta.accentColor } as React.CSSProperties}
            >
              <div className={styles.levelHeaderTop}>
                <div>
                  <span className={styles.levelPartBadge}>
                    {activeLevelMeta.orderLabelFa} • سطح {activeLevelMeta.level} ({activeLevelMeta.titleFa})
                  </span>
                  <h2 className={styles.levelTitleHeading}>
                    سطح {activeLevelMeta.level} – {activeLevelMeta.titleEn}: {activeLevelMeta.mainFocusFa}
                  </h2>
                </div>
                <div className={styles.levelMetaPills}>
                  <span className={styles.levelMetaPill}>
                    🎯 سهمیه روزانه: {activeLevelMeta.dailyTargetUnitsFa}
                  </span>
                  <span className={styles.levelMetaPill}>
                    ✍️ هدف نوشتار: {activeLevelMeta.writingTargetFa}
                  </span>
                  <span className={styles.levelMetaPill}>
                    📊 پیشرفت: {levelStats.percent}%
                  </span>
                </div>
              </div>

              <p className={styles.levelGoalText}>{activeLevelMeta.goalFa}</p>

              <div className={styles.focusTagsRow}>
                {activeLevelMeta.focusPointsFa.map((point) => (
                  <span key={point} className={styles.focusTag}>
                    ✓ {point}
                  </span>
                ))}
              </div>
            </section>

            {/* 6 Topic Cards */}
            <section
              aria-label={`موضوعات سطح ${selectedLevel}`}
              className={styles.topicsGrid}
              style={{ "--level-accent": activeLevelMeta.accentColor } as React.CSSProperties}
            >
              {levelTopics.map((topic) => {
                const prog = getTopicProgress(store, topic.id);
                const doneCount = prog.completedSteps.length;
                const latestEval = prog.evaluations[0];

                return (
                  <article key={topic.id} className={styles.topicCard}>
                    <div>
                      <div className={styles.topicCardTop}>
                        <div className={styles.topicIconWrap}>
                          <span className={styles.topicIconBadge} aria-hidden="true">
                            {topic.icon}
                          </span>
                          <span className={styles.topicNumberBadge}>
                            موضوع {topic.topicNumber} از ۶ • ۷۰ دقیقه
                          </span>
                        </div>
                        {latestEval ? (
                          <span className={styles.topicScoreBadge}>
                            ارزیابی: {latestEval.totalPercent}%
                          </span>
                        ) : (
                          <span className={styles.topicNumberBadge}>
                            {topic.words.length} واژه
                          </span>
                        )}
                      </div>

                      <h3 className={styles.topicTitleEn}>{topic.titleEn}</h3>
                      <p className={styles.topicTitleFa}>{topic.titleFa}</p>

                      <div className={styles.vocabPreviewRow} aria-label="واژگان هدف">
                        {topic.words.slice(0, 6).map((w) => (
                          <span key={w.id} className={styles.vocabChip}>
                            {w.word}
                          </span>
                        ))}
                        {topic.words.length > 6 && (
                          <span className={`${styles.vocabChip} ${styles.vocabChipMore}`}>
                            +{topic.words.length - 6} مورد دیگر
                          </span>
                        )}
                      </div>
                    </div>

                    <div>
                      <div className={styles.stepDotsRow}>
                        <div className={styles.stepDots} aria-hidden="true">
                          {VOCAB_DAILY_STEPS.map((step) => (
                            <span
                              key={step.id}
                              title={`${step.titleEn} (${step.titleFa})`}
                              className={`${styles.stepDot} ${
                                prog.completedSteps.includes(step.id)
                                  ? styles.stepDotDone
                                  : ""
                              }`}
                            />
                          ))}
                        </div>
                        <span className={styles.stepDotText}>
                          {doneCount} از ۷ مرحله
                        </span>
                      </div>

                      <Link
                        href={`/skills/vocabulary/${topic.id}`}
                        className={styles.topicCta}
                      >
                        <span>
                          {doneCount === 0
                            ? "شروع چرخه ۷ مرحله‌ای"
                            : doneCount >= 7
                            ? "مرور و هفته تکرار جدید"
                            : "ادامه تمرین موضوع"}
                        </span>
                        <span>←</span>
                      </Link>
                    </div>
                  </article>
                );
              })}
            </section>
          </>
        )}

        {/* ==================== TAB 2: LEITNER-SYNCED VOCABULARY NOTEBOOK ==================== */}
        {activeTab === "notebook" && (
          <VocabularyNotebookPanel
            allTopics={ALL_VOCAB_TOPICS}
            store={store}
            selectedLevel={selectedLevel}
            onStoreChange={(next) => setStore(next)}
          />
        )}

        {/* ==================== TAB 3: COLLAPSIBLE SCIENTIFIC GUIDE, WEEKLY PLAN & RESOURCES ==================== */}
        {activeTab === "guide" && (
          <section className={styles.accordionList} aria-label="راهنمای کامل، برنامه هفتگی و منابع">
            {/* Accordion 1: Weekly Sat–Fri Plan */}
            <div className={styles.accordionItem}>
              <button
                type="button"
                className={styles.accordionTrigger}
                onClick={() => toggleAccordion("weekly")}
                aria-expanded={openAccordion === "weekly"}
              >
                <span>📅 برنامه هفتگی مطالعه (شنبه تا جمعه) و تکرار موضوعات برای سطح {selectedLevel}</span>
                <span>{openAccordion === "weekly" ? "▲" : "▼"}</span>
              </button>
              {openAccordion === "weekly" && (
                <div className={styles.accordionBody}>
                  <div className={styles.dataTableWrap}>
                    <table className={styles.dataTable}>
                      <thead>
                        <tr>
                          <th>روز</th>
                          <th>موضوع سطح {selectedLevel}</th>
                          <th>تمرکز روزانه</th>
                          <th>نوع</th>
                        </tr>
                      </thead>
                      <tbody>
                        {WEEKLY_STUDY_PLAN.map((row) => {
                          const linkedTopic =
                            typeof row.topicSlot === "number"
                              ? levelTopics[row.topicSlot - 1]
                              : undefined;
                          return (
                            <tr key={row.dayOrder}>
                              <td style={{ fontWeight: 800 }}>{row.dayNameFa}</td>
                              <td>
                                {linkedTopic ? (
                                  <Link
                                    href={`/skills/vocabulary/${linkedTopic.id}`}
                                    style={{ color: "#047857", fontWeight: 750, textDecoration: "none" }}
                                  >
                                    {linkedTopic.icon} موضوع {row.topicSlot}: {linkedTopic.titleFa}
                                  </Link>
                                ) : (
                                  <strong>مرور جامع و ارزیابی هفتگی</strong>
                                )}
                              </td>
                              <td>{row.focusFa}</td>
                              <td>
                                <span className={styles.focusTag}>{row.badgeFa}</span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <div className={styles.formulaBox}>
                    🔄 <strong>قانون تکرار موضوعات در هفته‌های بعد:</strong> موضوع ثابت می‌ماند اما متن، فایل صوتی و جملات جدید می‌شوند (مثلاً Family در هفته اول معرفی اعضا، هفته دوم ویژگی‌های شخصیتی و هفته سوم روابط خانوادگی است). واژگان جدید هر هفته را در تب «دفتر واژگان» به همان موضوع اضافه کن.
                  </div>
                </div>
              )}
            </div>

            {/* Accordion 2: Scientific Principles + SRS Calendar */}
            <div className={styles.accordionItem}>
              <button
                type="button"
                className={styles.accordionTrigger}
                onClick={() => toggleAccordion("science-srs")}
                aria-expanded={openAccordion === "science-srs"}
              >
                <span>🧪 مبنای علمی (۴ اصل کلیدی، چارچوب پل نیشن) و تقویم مرور فاصله‌دار (روز ۰ تا ۳۰)</span>
                <span>{openAccordion === "science-srs" ? "▲" : "▼"}</span>
              </button>
              {openAccordion === "science-srs" && (
                <div className={styles.accordionBody}>
                  <div className={styles.cardsGrid2}>
                    {FOUR_CORE_PRINCIPLES.map((p) => (
                      <div key={p.id} className={styles.infoSubCard}>
                        <h3 className={styles.infoSubCardTitle}>
                          {p.icon} {p.titleFa}{" "}
                          <span style={{ color: "#64748b", fontWeight: 600 }}>({p.titleEn})</span>
                        </h3>
                        <p className={styles.infoSubCardText}>{p.descriptionFa}</p>
                      </div>
                    ))}
                  </div>
                  <p style={{ fontSize: "0.85rem", color: "#334155", lineHeight: 1.75, marginTop: "0.9rem" }}>
                    {PAUL_NATION_NOTE_FA}
                  </p>
                  <div className={styles.cardsGrid3}>
                    {SRS_SCHEDULE_ITEMS.map((item) => (
                      <div key={item.dayLabelFa} className={styles.infoSubCard}>
                        <div className={styles.infoSubCardTitle}>{item.dayLabelFa}</div>
                        <p className={styles.infoSubCardText}>{item.taskFa}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Accordion 3: Day-7 Evaluation Rubric + AI Prompt */}
            <div className={styles.accordionItem}>
              <button
                type="button"
                className={styles.accordionTrigger}
                onClick={() => toggleAccordion("evaluation")}
                aria-expanded={openAccordion === "evaluation"}
              >
                <span>📊 معیار ارزیابی پیشرفت روز هفتم (۷ معیار + هدف ۸۰٪/۷۰٪) و پرامپت AI</span>
                <span>{openAccordion === "evaluation" ? "▲" : "▼"}</span>
              </button>
              {openAccordion === "evaluation" && (
                <div className={styles.accordionBody}>
                  <div className={styles.dataTableWrap}>
                    <table className={styles.dataTable}>
                      <thead>
                        <tr>
                          <th>معیار</th>
                          <th>سؤال ارزیابی</th>
                        </tr>
                      </thead>
                      <tbody>
                        {VOCAB_EVALUATION_CRITERIA.map((c) => (
                          <tr key={c.key}>
                            <td style={{ fontWeight: 800 }}>
                              {c.titleEn} ({c.titleFa})
                            </td>
                            <td>{c.questionFa}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className={styles.infoSubCard} style={{ marginTop: "0.9rem" }}>
                    <h4 className={styles.infoSubCardTitle}>🎯 معیار عملی موفقیت (پیشنهادی برای کنترل کیفیت مطالعه):</h4>
                    <ul style={{ margin: 0, paddingInlineStart: "1.2rem", fontSize: "0.84rem", color: "#334155", lineHeight: 1.8 }}>
                      {PRACTICAL_SUCCESS_TARGETS_FA.map((t, i) => (
                        <li key={i}>{t}</li>
                      ))}
                    </ul>
                  </div>
                  <div style={{ marginTop: "0.9rem", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                    <strong style={{ fontSize: "0.86rem" }}>پرامپت آماده ارزیابی سطح {selectedLevel}:</strong>
                    <button type="button" className={styles.secondaryBtn} onClick={handleCopyPrompt}>
                      {copiedPrompt ? "✓ کپی شد!" : "📋 کپی پرامپت ارزیابی"}
                    </button>
                  </div>
                  <pre className={styles.promptBox} style={{ marginTop: "0.5rem" }}>
                    {hubAiPrompt}
                  </pre>
                </div>
              )}
            </div>

            {/* Accordion 4: 6 Golden Principles + A1->C2 Roadmap */}
            <div className={styles.accordionItem}>
              <button
                type="button"
                className={styles.accordionTrigger}
                onClick={() => toggleAccordion("principles-roadmap")}
                aria-expanded={openAccordion === "principles-roadmap"}
              >
                <span>✨ ۶ اصل طلایی فراموش‌نشدنی و نقشه رشد واژگان A1 تا C2</span>
                <span>{openAccordion === "principles-roadmap" ? "▲" : "▼"}</span>
              </button>
              {openAccordion === "principles-roadmap" && (
                <div className={styles.accordionBody}>
                  <div className={styles.cardsGrid2}>
                    {SIX_GOLDEN_PRINCIPLES_FA.map((p) => (
                      <div key={p.titleFa} className={styles.infoSubCard}>
                        <div className={styles.infoSubCardTitle}>{p.titleFa}</div>
                        <p className={styles.infoSubCardText}>{p.detailFa}</p>
                      </div>
                    ))}
                  </div>
                  <div className={styles.dataTableWrap}>
                    <table className={styles.dataTable}>
                      <thead>
                        <tr>
                          <th>سطح</th>
                          <th>تمرکز اصلی</th>
                          <th>سهمیه روزانه</th>
                          <th>حجم نوشتار</th>
                          <th>محور موضوعات</th>
                        </tr>
                      </thead>
                      <tbody>
                        {VOCAB_LEVELS.map((l) => (
                          <tr key={l.level}>
                            <td style={{ fontWeight: 900, color: l.accentColor }}>{l.level}</td>
                            <td>{l.mainFocusFa}</td>
                            <td>{l.dailyTargetUnitsFa}</td>
                            <td>{l.writingTargetFa}</td>
                            <td>{l.roadmapSummaryFa}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className={styles.formulaBox}>
                    🧭 <strong>فرمول نهایی تو:</strong> {FINAL_FORMULA_FA}
                  </div>
                </div>
              )}
            </div>

            {/* Accordion 5: Curated External Resources */}
            <div className={styles.accordionItem}>
              <button
                type="button"
                className={styles.accordionTrigger}
                onClick={() => toggleAccordion("resources")}
                aria-expanded={openAccordion === "resources"}
              >
                <span>🔗 منابع و ابزارهای پیشنهادی (Oxford, Cambridge, British Council, Anki, LancsLex)</span>
                <span>{openAccordion === "resources" ? "▲" : "▼"}</span>
              </button>
              {openAccordion === "resources" && (
                <div className={styles.accordionBody}>
                  <div className={styles.cardsGrid3}>
                    {RECOMMENDED_VOCAB_RESOURCES.map((res) => (
                      <a
                        key={res.id}
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.infoSubCard}
                        style={{ textDecoration: "none", display: "block" }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.35rem" }}>
                          <span style={{ fontSize: "1.1rem" }}>{res.icon}</span>
                          <span className={styles.focusTag}>{res.badge}</span>
                        </div>
                        <div className={styles.infoSubCardTitle} style={{ direction: "ltr", textAlign: "left" }}>
                          {res.name} ↗
                        </div>
                        <p className={styles.infoSubCardText}>{res.descriptionFa}</p>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </PublicShell>
  );
}
