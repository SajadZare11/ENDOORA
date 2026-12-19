"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { LEITNER_BOX_META } from "@/data/cefr/types";
import { VOCAB_LEVELS } from "@/data/vocabulary/metadata";
import type {
  VocabCefrLevel,
  VocabPartOfSpeech,
  VocabRegister,
  VocabTopicSession,
} from "@/data/vocabulary/types";
import {
  LEITNER_SYNC_EVENT,
  addCustomNotebookWordToLeitner,
  addDossierWordToLeitner,
  getLeitnerCardForWord,
  getTotalLeitnerSummary,
} from "@/lib/vocabulary/leitner-bridge";
import {
  addCustomNotebookWord,
  buildAnkiTsvExport,
  deleteCustomNotebookWord,
  savePersonalWordNote,
  type VocabProgressStore,
} from "@/lib/vocabulary/progress";
import { playEnglishSpeech } from "@/lib/speech";
import styles from "@/app/(public)/skills/vocabulary/vocabulary.module.css";

interface Props {
  allTopics: VocabTopicSession[];
  store: VocabProgressStore;
  selectedLevel: VocabCefrLevel;
  onStoreChange: (next: VocabProgressStore) => void;
}

interface UnifiedNotebookRow {
  id: string;
  isCustom: boolean;
  word: string;
  level: VocabCefrLevel;
  topicId?: string;
  topicTitleFa: string;
  topicTitleEn: string;
  source: string;
  meaningFa: string;
  englishDefinition: string;
  ipa: string;
  partOfSpeechFa: string;
  wordFamily: string[];
  collocations: string[];
  grammarPattern: string;
  synonyms: string[];
  antonyms: string[];
  register: VocabRegister;
  exampleEn: string;
  gapSentenceEn?: string;
  mySentence: string;
  boxLevel: number | null;
  nextReviewAt?: string;
}

const POS_OPTIONS: { value: VocabPartOfSpeech; labelFa: string }[] = [
  { value: "noun", labelFa: "اسم (Noun)" },
  { value: "verb", labelFa: "فعل (Verb)" },
  { value: "adjective", labelFa: "صفت (Adjective)" },
  { value: "adverb", labelFa: "قید (Adverb)" },
  { value: "phrase", labelFa: "عبارت / هم‌آیی (Phrase)" },
  { value: "other", labelFa: "سایر" },
];

const REGISTER_OPTIONS: { value: VocabRegister; labelFa: string }[] = [
  { value: "neutral", labelFa: "خنثی (Neutral)" },
  { value: "informal", labelFa: "غیررسمی (Informal)" },
  { value: "formal", labelFa: "رسمی (Formal)" },
  { value: "academic", labelFa: "دانشگاهی (Academic)" },
  { value: "literary", labelFa: "ادبی (Literary)" },
  { value: "colloquial", labelFa: "محاوره‌ای (Colloquial)" },
];

export function VocabularyNotebookPanel({
  allTopics,
  store,
  selectedLevel,
  onStoreChange,
}: Props) {
  const [filterLevel, setFilterLevel] = useState<VocabCefrLevel | "ALL">(selectedLevel);
  const [filterScope, setFilterScope] = useState<"in-leitner" | "all-program" | "custom">("in-leitner");
  const [search, setSearch] = useState("");
  const [leitnerTick, setLeitnerTick] = useState(0);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingSentenceId, setEditingSentenceId] = useState<string | null>(null);
  const [draftSentence, setDraftSentence] = useState("");
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  // Add custom word form state
  const [newWord, setNewWord] = useState("");
  const [newLevel, setNewLevel] = useState<VocabCefrLevel>(selectedLevel);
  const [newPos, setNewPos] = useState<VocabPartOfSpeech>("noun");
  const [newRegister, setNewRegister] = useState<VocabRegister>("neutral");
  const [newIpa, setNewIpa] = useState("");
  const [newMeaningFa, setNewMeaningFa] = useState("");
  const [newDefEn, setNewDefEn] = useState("");
  const [newSource, setNewSource] = useState("مقاله / پادکست روزانه");
  const [newCollocations, setNewCollocations] = useState("");
  const [newGrammarPattern, setNewGrammarPattern] = useState("");
  const [newSynonyms, setNewSynonyms] = useState("");
  const [newExampleEn, setNewExampleEn] = useState("");
  const [newMySentence, setNewMySentence] = useState("");

  useEffect(() => {
    const onLeitner = () => setLeitnerTick((t) => t + 1);
    window.addEventListener(LEITNER_SYNC_EVENT, onLeitner);
    return () => window.removeEventListener(LEITNER_SYNC_EVENT, onLeitner);
  }, []);

  const leitnerSummary = useMemo(() => {
    void leitnerTick;
    return getTotalLeitnerSummary();
  }, [leitnerTick]);

  const rows = useMemo<UnifiedNotebookRow[]>(() => {
    void leitnerTick;
    const list: UnifiedNotebookRow[] = [];

    // Custom words added by user
    for (const cw of store.customWords) {
      const card = getLeitnerCardForWord(cw.level, cw.id);
      list.push({
        id: cw.id,
        isCustom: true,
        word: cw.word,
        level: cw.level,
        topicId: cw.topicId,
        topicTitleFa: cw.topicTitleFa || "واژگان استخراجی شخصی",
        topicTitleEn: "Personal Extraction",
        source: cw.source || "یادداشت شخصی",
        meaningFa: cw.meaningFa,
        englishDefinition: cw.englishDefinition,
        ipa: cw.ipa,
        partOfSpeechFa: cw.partOfSpeechFa,
        wordFamily: cw.wordFamily,
        collocations: cw.collocations,
        grammarPattern: cw.grammarPattern,
        synonyms: cw.synonyms,
        antonyms: cw.antonyms,
        register: cw.register,
        exampleEn: cw.exampleEn,
        mySentence: store.personalNotes[cw.id]?.mySentence || cw.mySentence,
        boxLevel: card ? card.boxLevel : null,
        nextReviewAt: card?.nextReviewAt,
      });
    }

    // Program topic words
    for (const topic of allTopics) {
      for (const item of topic.words) {
        const card = getLeitnerCardForWord(topic.level, item.id);
        const note = store.personalNotes[item.id];
        list.push({
          id: item.id,
          isCustom: false,
          word: item.word,
          level: topic.level,
          topicId: topic.id,
          topicTitleFa: topic.titleFa,
          topicTitleEn: topic.titleEn,
          source: note?.source || `موضوع ${topic.topicNumber} سطح ${topic.level}`,
          meaningFa: item.meaningFa,
          englishDefinition: item.englishDefinition,
          ipa: item.ipa,
          partOfSpeechFa: item.partOfSpeechFa,
          wordFamily: item.wordFamily,
          collocations: item.collocations,
          grammarPattern: item.grammarPattern,
          synonyms: item.synonyms,
          antonyms: item.antonyms,
          register: item.register,
          exampleEn: item.contextExample,
          gapSentenceEn: item.gapSentenceEn,
          mySentence: note?.mySentence || "",
          boxLevel: card ? card.boxLevel : null,
          nextReviewAt: card?.nextReviewAt,
        });
      }
    }

    return list;
  }, [allTopics, store.customWords, store.personalNotes, leitnerTick]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (filterLevel !== "ALL" && r.level !== filterLevel) return false;
      if (filterScope === "in-leitner" && r.boxLevel === null && !r.mySentence) return false;
      if (filterScope === "custom" && !r.isCustom) return false;
      if (!q) return true;
      return (
        r.word.toLowerCase().includes(q) ||
        r.meaningFa.toLowerCase().includes(q) ||
        r.englishDefinition.toLowerCase().includes(q) ||
        r.collocations.some((c) => c.toLowerCase().includes(q)) ||
        r.topicTitleFa.toLowerCase().includes(q)
      );
    });
  }, [rows, filterLevel, filterScope, search]);

  const handleCreateCustomWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim() || !newMeaningFa.trim()) return;
    const posLabel =
      POS_OPTIONS.find((p) => p.value === newPos)?.labelFa ?? "سایر";
    const collocs = newCollocations
      .split(/[,،]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const syns = newSynonyms
      .split(/[,،]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const { store: updated, created } = addCustomNotebookWord({
      word: newWord.trim(),
      level: newLevel,
      source: newSource.trim() || "مطالعه آزاد",
      meaningFa: newMeaningFa.trim(),
      englishDefinition: newDefEn.trim() || newMeaningFa.trim(),
      ipa: newIpa.trim(),
      partOfSpeech: newPos,
      partOfSpeechFa: posLabel,
      wordFamily: [],
      collocations: collocs,
      grammarPattern: newGrammarPattern.trim(),
      synonyms: syns,
      antonyms: [],
      register: newRegister,
      exampleEn: newExampleEn.trim(),
      mySentence: newMySentence.trim(),
    });

    addCustomNotebookWordToLeitner({
      id: created.id,
      word: created.word,
      level: created.level,
      meaningFa: created.meaningFa,
      englishDefinition: created.englishDefinition,
      ipa: created.ipa,
      partOfSpeech: created.partOfSpeech,
      partOfSpeechFa: created.partOfSpeechFa,
      exampleEn: created.exampleEn || created.mySentence,
      synonyms: created.synonyms,
    });

    onStoreChange(updated);
    setLeitnerTick((t) => t + 1);
    setNewWord("");
    setNewIpa("");
    setNewMeaningFa("");
    setNewDefEn("");
    setNewCollocations("");
    setNewGrammarPattern("");
    setNewSynonyms("");
    setNewExampleEn("");
    setNewMySentence("");
    setShowAddForm(false);
    setFilterScope("in-leitner");
  };

  const handleExportAnki = () => {
    const sourceRows = filteredRows.length > 0 ? filteredRows : rows.slice(0, 50);
    const tsv = buildAnkiTsvExport(
      sourceRows.map((r) => ({
        word: r.word,
        level: r.level,
        topicTitle: r.topicTitleEn,
        ipa: r.ipa,
        partOfSpeechFa: r.partOfSpeechFa,
        meaningFa: r.meaningFa,
        englishDefinition: r.englishDefinition,
        collocations: r.collocations,
        grammarPattern: r.grammarPattern,
        exampleEn: r.exampleEn,
        mySentence: r.mySentence,
        gapSentenceEn: r.gapSentenceEn,
      }))
    );

    const blob = new Blob([tsv], { type: "text/tab-separated-values;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `endoora-vocabulary-${filterLevel.toLowerCase()}.tsv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setExportNotice(`${sourceRows.length} کارت با فرمت Anki (.tsv) دانلود شد.`);
    setTimeout(() => setExportNotice(null), 3500);
  };

  const handleSendRowToLeitner = (row: UnifiedNotebookRow) => {
    if (row.isCustom) {
      const cw = store.customWords.find((w) => w.id === row.id);
      if (!cw) return;
      addCustomNotebookWordToLeitner({
        id: cw.id,
        word: cw.word,
        level: cw.level,
        meaningFa: cw.meaningFa,
        englishDefinition: cw.englishDefinition,
        ipa: cw.ipa,
        partOfSpeech: cw.partOfSpeech,
        partOfSpeechFa: cw.partOfSpeechFa,
        exampleEn: cw.exampleEn || cw.mySentence,
        synonyms: cw.synonyms,
      });
    } else {
      const topic = allTopics.find((t) => t.id === row.topicId);
      const item = topic?.words.find((w) => w.id === row.id);
      if (!topic || !item) return;
      addDossierWordToLeitner({
        item,
        level: topic.level,
        topicNumber: topic.topicNumber,
        topicTitleEn: topic.titleEn,
      });
    }
    setLeitnerTick((t) => t + 1);
  };

  const activeLevelBoxes =
    filterLevel === "ALL"
      ? null
      : leitnerSummary.byLevel[filterLevel]?.boxCounts ?? null;

  return (
    <section className={styles.studioPanel} aria-label="دفتر واژگان متصل به سیستم لایتنر">
      <div className={styles.panelHeader}>
        <div>
          <h2 className={styles.panelTitle}>
            📒 دفتر واژگان ۱۵ فیلدی (همگام‌سازی زنده با سیستم لایتنر)
          </h2>
          <p className={styles.panelSubtitle}>
            تمام واژگانی که در استودیو مطالعه یا استخراج می‌کنید مستقیماً وارد خانه‌های ۵گانه لایتنر (روزهای ۱، ۳، ۷، ۱۴ و ۳۰) می‌شوند و از صفحه{" "}
            <Link href="/leitner" style={{ color: "#047857", fontWeight: 750 }}>
              /leitner
            </Link>{" "}
            نیز قابل مرور هستند.
          </p>
        </div>

        <div className={styles.audioControlsBar}>
          <button
            type="button"
            className={styles.primaryBtn}
            onClick={() => setShowAddForm((v) => !v)}
          >
            {showAddForm ? "بستن فرم" : "+ ثبت واژه/عبارت جدید"}
          </button>
          <button
            type="button"
            className={styles.secondaryBtn}
            onClick={handleExportAnki}
          >
            📥 خروجی Anki (.tsv)
          </button>
          <Link href="/leitner" className={styles.secondaryBtn}>
            🗂️ باز کردن لایتنر ({leitnerSummary.totalDue} موعد مرور)
          </Link>
        </div>
      </div>

      {exportNotice && (
        <div className={styles.formulaBox} style={{ marginBlockStart: 0, marginBlockEnd: "1rem" }}>
          ✅ {exportNotice}
        </div>
      )}

      {/* Leitner 5-Box Live Overview */}
      {activeLevelBoxes && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            gap: "0.6rem",
            marginBlockEnd: "1.1rem",
          }}
        >
          {([1, 2, 3, 4, 5] as const).map((box) => {
            const meta = LEITNER_BOX_META[box];
            return (
              <div key={box} className={styles.infoSubCard} style={{ padding: "0.7rem 0.85rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "0.78rem", fontWeight: 800 }}>
                    {meta.icon} خانه {box}
                  </span>
                  <strong style={{ fontSize: "1.05rem", color: meta.color }}>
                    {activeLevelBoxes[box] ?? 0}
                  </strong>
                </div>
                <div style={{ fontSize: "0.72rem", color: "#64748b", marginTop: "0.2rem" }}>
                  {meta.intervalDescFa}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Custom Word Form (15-field standard) */}
      {showAddForm && (
        <form
          onSubmit={handleCreateCustomWord}
          className={styles.infoSubCard}
          style={{ marginBlockEnd: "1.25rem", background: "#f0fdf4", borderColor: "#a7f3d0" }}
        >
          <h3 className={styles.infoSubCardTitle} style={{ marginBottom: "0.75rem" }}>
            ثبت واژه یا ترکیب جدید (برای هفته‌های تکرار یا منابع آزاد) + ارسال خودکار به خانه ۱ لایتنر
          </h3>
          <div className={styles.cardsGrid3} style={{ marginBlockStart: 0 }}>
            <div>
              <label className={styles.dossierFieldLabel}>Word / Phrase *</label>
              <input
                className={`${styles.textInput} ${styles.ltrInput}`}
                value={newWord}
                onChange={(e) => setNewWord(e.target.value)}
                placeholder="e.g. reach a decision"
                required
              />
            </div>
            <div>
              <label className={styles.dossierFieldLabel}>معنی فارسی *</label>
              <input
                className={styles.textInput}
                value={newMeaningFa}
                onChange={(e) => setNewMeaningFa(e.target.value)}
                placeholder="مثلاً: به تصمیم رسیدن"
                required
              />
            </div>
            <div>
              <label className={styles.dossierFieldLabel}>سطح CEFR</label>
              <select
                className={styles.selectInput}
                value={newLevel}
                onChange={(e) => setNewLevel(e.target.value as VocabCefrLevel)}
              >
                {VOCAB_LEVELS.map((l) => (
                  <option key={l.level} value={l.level}>
                    {l.level} — {l.titleEn}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={styles.dossierFieldLabel}>نقش دستوری (POS)</label>
              <select
                className={styles.selectInput}
                value={newPos}
                onChange={(e) => setNewPos(e.target.value as VocabPartOfSpeech)}
              >
                {POS_OPTIONS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.labelFa}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={styles.dossierFieldLabel}>سطح رسمیت (Register)</label>
              <select
                className={styles.selectInput}
                value={newRegister}
                onChange={(e) => setNewRegister(e.target.value as VocabRegister)}
              >
                {REGISTER_OPTIONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.labelFa}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={styles.dossierFieldLabel}>تلفظ (IPA)</label>
              <input
                className={`${styles.textInput} ${styles.ltrInput}`}
                value={newIpa}
                onChange={(e) => setNewIpa(e.target.value)}
                placeholder="/dɪˈsɪʒ.ən/"
              />
            </div>
            <div>
              <label className={styles.dossierFieldLabel}>تعریف انگلیسی (به‌ویژه B1+)</label>
              <input
                className={`${styles.textInput} ${styles.ltrInput}`}
                value={newDefEn}
                onChange={(e) => setNewDefEn(e.target.value)}
                placeholder="to make a final choice after thinking"
              />
            </div>
            <div>
              <label className={styles.dossierFieldLabel}>هم‌آیی‌ها (با ویرگول جدا کن)</label>
              <input
                className={`${styles.textInput} ${styles.ltrInput}`}
                value={newCollocations}
                onChange={(e) => setNewCollocations(e.target.value)}
                placeholder="make a decision, difficult decision"
              />
            </div>
            <div>
              <label className={styles.dossierFieldLabel}>الگوی دستوری / حرف اضافه</label>
              <input
                className={`${styles.textInput} ${styles.ltrInput}`}
                value={newGrammarPattern}
                onChange={(e) => setNewGrammarPattern(e.target.value)}
                placeholder="reach a decision on + noun"
              />
            </div>
            <div>
              <label className={styles.dossierFieldLabel}>مترادف‌ها (با ویرگول)</label>
              <input
                className={`${styles.textInput} ${styles.ltrInput}`}
                value={newSynonyms}
                onChange={(e) => setNewSynonyms(e.target.value)}
                placeholder="decide, settle on"
              />
            </div>
            <div>
              <label className={styles.dossierFieldLabel}>منبع استخراج (Source)</label>
              <input
                className={styles.textInput}
                value={newSource}
                onChange={(e) => setNewSource(e.target.value)}
                placeholder="مثلاً: BBC Podcast / هفته دوم"
              />
            </div>
            <div>
              <label className={styles.dossierFieldLabel}>مثال واقعی (Example)</label>
              <input
                className={`${styles.textInput} ${styles.ltrInput}`}
                value={newExampleEn}
                onChange={(e) => setNewExampleEn(e.target.value)}
                placeholder="It took hours to reach a decision."
              />
            </div>
          </div>
          <div style={{ marginTop: "0.75rem" }}>
            <label className={styles.dossierFieldLabel}>جمله شخصی من (My Sentence)</label>
            <input
              className={`${styles.textInput} ${styles.ltrInput}`}
              value={newMySentence}
              onChange={(e) => setNewMySentence(e.target.value)}
              placeholder="I want to reach a decision before Friday."
            />
          </div>
          <div style={{ marginTop: "0.9rem", display: "flex", gap: "0.5rem" }}>
            <button type="submit" className={styles.primaryBtn}>
              ✓ ذخیره در دفتر و ارسال به لایتنر
            </button>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => setShowAddForm(false)}
            >
              انصراف
            </button>
          </div>
        </form>
      )}

      {/* Filters Toolbar */}
      <div
        style={{
          display: "flex",
          gap: "0.6rem",
          flexWrap: "wrap",
          alignItems: "center",
          marginBlockEnd: "1rem",
        }}
      >
        <input
          type="search"
          className={styles.textInput}
          style={{ flex: "1 1 220px" }}
          placeholder="جستجوی کلمه، معنی، هم‌آیی یا موضوع..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className={styles.selectInput}
          style={{ width: "auto", minWidth: "130px" }}
          value={filterLevel}
          onChange={(e) => setFilterLevel(e.target.value as VocabCefrLevel | "ALL")}
        >
          <option value="ALL">همه سطوح (A1–C2)</option>
          {VOCAB_LEVELS.map((l) => (
            <option key={l.level} value={l.level}>
              سطح {l.level}
            </option>
          ))}
        </select>
        <select
          className={styles.selectInput}
          style={{ width: "auto", minWidth: "180px" }}
          value={filterScope}
          onChange={(e) =>
            setFilterScope(e.target.value as "in-leitner" | "all-program" | "custom")
          }
        >
          <option value="in-leitner">فقط واژگان واردشده به لایتنر/دفتر من</option>
          <option value="all-program">همه واژگان برنامه (۴۳۲ پرونده)</option>
          <option value="custom">فقط واژگان شخصی اضافه‌شده</option>
        </select>
      </div>

      {filteredRows.length === 0 ? (
        <div className={styles.infoSubCard} style={{ textAlign: "center", padding: "1.6rem" }}>
          <p style={{ margin: "0 0 0.75rem 0", fontWeight: 700, color: "#334155" }}>
            {filterScope === "in-leitner"
              ? "هنوز واژه‌ای در این سطح به لایتنر یا دفتر شخصی اضافه نکرده‌اید."
              : "واژه‌ای با این فیلتر پیدا نشد."}
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: "0.5rem", flexWrap: "wrap" }}>
            {filterScope === "in-leitner" && (
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => setFilterScope("all-program")}
              >
                نمایش همه واژگان سطح {filterLevel === "ALL" ? "A1–C2" : filterLevel}
              </button>
            )}
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={() => setShowAddForm(true)}
            >
              + افزودن اولین واژه شخصی
            </button>
          </div>
        </div>
      ) : (
        <div className={styles.dataTableWrap}>
          <table className={styles.dataTable}>
            <thead>
              <tr>
                <th>واژه و تلفظ</th>
                <th>معنی و تعریف</th>
                <th>هم‌آیی و الگوی دستوری</th>
                <th>جمله شخصی من</th>
                <th>وضعیت لایتنر</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.slice(0, 80).map((row) => {
                const isEditing = editingSentenceId === row.id;
                return (
                  <tr key={row.id}>
                    <td style={{ direction: "ltr", textAlign: "left", minWidth: "165px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                        <button
                          type="button"
                          className={styles.controlChipBtn}
                          style={{ padding: "0.2rem 0.45rem" }}
                          title="پخش تلفظ"
                          onClick={() => playEnglishSpeech(row.word, { accent: "en-US" })}
                        >
                          🔊
                        </button>
                        <strong>{row.word}</strong>
                      </div>
                      <div style={{ fontSize: "0.75rem", color: "#047857", marginTop: "0.2rem" }}>
                        {row.ipa} · {row.level} · {row.register}
                      </div>
                      <div style={{ fontSize: "0.72rem", color: "#64748b" }}>
                        {row.partOfSpeechFa}
                      </div>
                    </td>
                    <td style={{ minWidth: "180px" }}>
                      <div style={{ fontWeight: 750, color: "#0f172a" }}>{row.meaningFa}</div>
                      <div
                        style={{
                          fontSize: "0.78rem",
                          color: "#475569",
                          direction: "ltr",
                          textAlign: "left",
                          marginTop: "0.2rem",
                        }}
                      >
                        {row.englishDefinition}
                      </div>
                      <div style={{ fontSize: "0.72rem", color: "#64748b", marginTop: "0.2rem" }}>
                        منبع: {row.source}
                      </div>
                    </td>
                    <td style={{ direction: "ltr", textAlign: "left", minWidth: "190px" }}>
                      <div className={styles.chipListLtr}>
                        {row.collocations.slice(0, 3).map((c) => (
                          <span key={c} className={styles.collocationChip} style={{ fontSize: "0.72rem" }}>
                            {c}
                          </span>
                        ))}
                      </div>
                      {row.grammarPattern && (
                        <div style={{ fontSize: "0.75rem", color: "#334155", marginTop: "0.3rem" }}>
                          <code>{row.grammarPattern}</code>
                        </div>
                      )}
                    </td>
                    <td style={{ minWidth: "200px" }}>
                      {isEditing ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                          <input
                            className={`${styles.textInput} ${styles.ltrInput}`}
                            value={draftSentence}
                            onChange={(e) => setDraftSentence(e.target.value)}
                            placeholder="Write your own sentence..."
                          />
                          <div style={{ display: "flex", gap: "0.35rem" }}>
                            <button
                              type="button"
                              className={styles.controlChipBtn}
                              onClick={() => {
                                const next = savePersonalWordNote(row.id, {
                                  mySentence: draftSentence.trim(),
                                });
                                onStoreChange(next);
                                setEditingSentenceId(null);
                              }}
                            >
                              ✓ ذخیره
                            </button>
                            <button
                              type="button"
                              className={styles.controlChipBtn}
                              onClick={() => setEditingSentenceId(null)}
                            >
                              لغو
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <div
                            style={{
                              fontSize: "0.8rem",
                              color: row.mySentence ? "#0f172a" : "#94a3b8",
                              direction: row.mySentence ? "ltr" : "rtl",
                              textAlign: row.mySentence ? "left" : "right",
                            }}
                          >
                            {row.mySentence || "هنوز جمله شخصی ثبت نشده"}
                          </div>
                          <button
                            type="button"
                            className={styles.controlChipBtn}
                            style={{ marginTop: "0.3rem", fontSize: "0.72rem" }}
                            onClick={() => {
                              setEditingSentenceId(row.id);
                              setDraftSentence(row.mySentence);
                            }}
                          >
                            ✏️ {row.mySentence ? "ویرایش جمله" : "افزودن جمله"}
                          </button>
                        </div>
                      )}
                    </td>
                    <td style={{ minWidth: "130px" }}>
                      {row.boxLevel ? (
                        <div>
                          <span className={styles.topicScoreBadge}>
                            خانه {row.boxLevel} از ۵
                          </span>
                          {row.nextReviewAt && (
                            <div style={{ fontSize: "0.7rem", color: "#64748b", marginTop: "0.25rem" }}>
                              مرور بعدی: {new Date(row.nextReviewAt).toLocaleDateString("fa-IR")}
                            </div>
                          )}
                        </div>
                      ) : (
                        <button
                          type="button"
                          className={styles.controlChipBtn}
                          onClick={() => handleSendRowToLeitner(row)}
                        >
                          + ارسال به لایتنر
                        </button>
                      )}
                      {row.isCustom && (
                        <div style={{ marginTop: "0.35rem" }}>
                          <button
                            type="button"
                            className={styles.controlChipBtn}
                            style={{ color: "#b91c1c", borderColor: "#fecaca", fontSize: "0.7rem" }}
                            onClick={() => {
                              const next = deleteCustomNotebookWord(row.id);
                              onStoreChange(next);
                            }}
                          >
                            حذف
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredRows.length > 80 && (
            <p style={{ fontSize: "0.78rem", color: "#64748b", marginTop: "0.6rem" }}>
              نمایش ۸۰ مورد اول از {filteredRows.length} واژه — برای دیدن موارد دقیق‌تر از کادر جستجو یا فیلتر سطح استفاده کنید.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
