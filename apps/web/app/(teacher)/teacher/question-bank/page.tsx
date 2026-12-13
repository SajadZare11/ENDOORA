"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, Input } from "@endoora/ui";
import { useTeacherHome } from "../../../../components/teacher/TeacherShell";
import { endooraApi, endooraWithCsrf, getErrorMessage } from "../../../../lib/endoora-api";

interface BrowseQuestionItem {
  id: string;
  question_id: string;
  slug: string;
  version_number: number;
  question_type: string;
  cefr_level: string;
  difficulty: number;
  title_fa: string;
  title_en: string;
  prompt_fa: string;
  prompt_en: string;
  instructions_fa: string;
  instructions_en: string;
  created_at: string;
}

interface PublishedQuestionDetail {
  id: string;
  question_slug: string;
  version_number: number;
  question_type: string;
  display_title: string;
  display_instructions: string;
  prompt_fa: string;
  prompt_en: string;
  cefr_level: string;
  difficulty: number;
  learner_payload?: {
    options?: Array<{ id?: string; label?: string; text?: string; text_fa?: string; text_en?: string } | string>;
    choices?: Array<{ id?: string; label?: string; text?: string; text_fa?: string; text_en?: string } | string>;
  };
  objectives?: Array<{ slug: string; title_fa?: string; title_en?: string }>;
}

interface CheckAnswerResult {
  status?: string;
  score?: number;
  max_score?: number;
  is_correct?: boolean;
  explanation?: string;
}

const CEFR_OPTIONS = ["", "A1", "A2", "B1", "B2", "C1", "C2"] as const;

export default function TeacherQuestionBankPage() {
  const { locale } = useTeacherHome();
  const isFa = locale === "fa";

  const [query, setQuery] = useState("");
  const [cefr, setCefr] = useState("");
  const [qType, setQType] = useState("");
  const [items, setItems] = useState<BrowseQuestionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedDetail, setSelectedDetail] = useState<PublishedQuestionDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [testAnswer, setTestAnswer] = useState("");
  const [checking, setChecking] = useState(false);
  const [checkResult, setCheckResult] = useState<CheckAnswerResult | null>(null);
  const [checkError, setCheckError] = useState<string | null>(null);

  const [searchVersion, setSearchVersion] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set("q", query.trim());
        if (cefr) params.set("cefr", cefr);
        if (qType) params.set("type", qType);
        params.set("limit", "50");
        const data = await endooraApi<BrowseQuestionItem[]>(
          `/teachers/question-bank/browse/?${params.toString()}`, { signal: controller.signal }
        );
        if (!controller.signal.aborted) setItems(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!controller.signal.aborted) {
          setItems([]);
          setError(getErrorMessage(err, isFa ? "fa" : "en"));
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 200);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [cefr, isFa, qType, query, searchVersion]);

  const handleOpenPreview = async (versionId: string) => {
    setLoadingDetail(true);
    setSelectedDetail(null);
    setTestAnswer("");
    setCheckResult(null);
    setCheckError(null);
    try {
      const detail = await endooraApi<PublishedQuestionDetail>(
        `/questions/published/${encodeURIComponent(versionId)}/?lang=${isFa ? "fa" : "en"}`
      );
      setSelectedDetail(detail);
    } catch (err) {
      setCheckError(getErrorMessage(err, isFa ? "fa" : "en"));
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleTestGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDetail || !testAnswer.trim() || checking) return;
    setChecking(true);
    setCheckError(null);
    setCheckResult(null);
    try {
      const res = await endooraWithCsrf(
        `/api/questions/published/${encodeURIComponent(selectedDetail.id)}/check/?lang=${isFa ? "fa" : "en"}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ response: testAnswer.trim() }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || "Check failed");
      }
      setCheckResult(data);
    } catch (err) {
      setCheckError(getErrorMessage(err, isFa ? "fa" : "en"));
    } finally {
      setChecking(false);
    }
  };

  const rawOptions =
    selectedDetail?.learner_payload?.options ||
    selectedDetail?.learner_payload?.choices ||
    [];

  return (
    <div style={{ maxWidth: "68rem", marginInline: "auto", padding: "var(--space-6)" }}>
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "var(--space-4)",
          flexWrap: "wrap",
          marginBlockEnd: "var(--space-6)",
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: "var(--font-size-h1)" }}>
            {isFa ? "بانک سؤال مدرس" : "Teacher Question Bank"}
          </h1>
          <p style={{ marginBlock: "var(--space-2) 0", color: "var(--color-muted)" }}>
            {isFa
              ? "بانک سؤال متمرکز و نسخه‌بندی‌شده Endoora برای ایجاد تکالیف کلاسی و تمرین‌های هدفمند."
              : "Browse published, versioned question bank items for assignments and classroom checks."}
          </p>
        </div>

        <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
          <Link href="/teacher/classes">
            <Button type="button" variant="secondary" size="sm">
              {isFa ? "کلاس‌ها و تکالیف" : "Classes & Assignments"}
            </Button>
          </Link>
        </div>
      </header>

      {/* Filter Toolbar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSearchVersion(v => v + 1);
        }}
        style={{
          display: "flex",
          gap: "var(--space-3)",
          flexWrap: "wrap",
          alignItems: "center",
          padding: "var(--space-4)",
          background: "var(--color-surface)",
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius-card)",
          marginBlockEnd: "var(--space-5)",
        }}
      >
        <Input
          type="text"
          aria-label={isFa ? "جستجوی سؤال" : "Search questions"}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={isFa ? "جستجو بر اساس عنوان، متن یا شناسه..." : "Search title, prompt, or slug..."}
          style={{ flex: "1 1 16rem" }}
        />
        <select
          aria-label="CEFR filter"
          value={cefr}
          onChange={(e) => setCefr(e.target.value)}
          style={{
            padding: "var(--space-2) var(--space-3)",
            borderRadius: "var(--radius-control)",
            border: "1px solid var(--color-border)",
            background: "var(--color-canvas)",
          }}
        >
          {CEFR_OPTIONS.map((level) => (
            <option key={level || "all"} value={level}>
              {level || (isFa ? "همه سطوح CEFR" : "All CEFR Levels")}
            </option>
          ))}
        </select>
        <select
          aria-label="Question type filter"
          value={qType}
          onChange={(e) => setQType(e.target.value)}
          style={{
            padding: "var(--space-2) var(--space-3)",
            borderRadius: "var(--radius-control)",
            border: "1px solid var(--color-border)",
            background: "var(--color-canvas)",
          }}
        >
          <option value="">{isFa ? "همه نوع سؤال‌ها" : "All Types"}</option>
          <option value="mcq">{isFa ? "چندگزینه‌ای (MCQ)" : "MCQ"}</option>
          <option value="multi_select">{isFa ? "چندانتخابی" : "Multi Select"}</option>
          <option value="gap">{isFa ? "جای‌خالی" : "Gap Fill"}</option>
          <option value="short_answer">{isFa ? "پاسخ کوتاه" : "Short Answer"}</option>
          <option value="long_writing">{isFa ? "نوشتار بلند" : "Long Writing"}</option>
        </select>
        <Button type="submit" variant="primary" size="sm" disabled={loading}>
          {isFa ? "جستجو" : "Search"}
        </Button>
      </form>

      {error && (
        <div
          role="alert"
          style={{
            padding: "var(--space-4)",
            borderRadius: "var(--radius-card)",
            background: "var(--color-error-bg)",
            color: "var(--color-error-text)",
            border: "1px solid var(--color-error-red)",
            marginBlockEnd: "var(--space-4)",
          }}
        >
          {error}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(22rem, 1fr))", gap: "var(--space-5)", alignItems: "start" }}>
        {/* Questions List */}
        <section
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-3)",
          }}
        >
          {loading ? (
            <div style={{ padding: "var(--space-6)", textAlign: "center", color: "var(--color-muted)" }}>
              {isFa ? "در حال دریافت سؤالات منتشرشده..." : "Loading published questions..."}
            </div>
          ) : items.length === 0 ? (
            <div
              style={{
                padding: "var(--space-6)",
                textAlign: "center",
                background: "var(--color-surface)",
                border: "1px solid var(--color-border)",
                borderRadius: "var(--radius-card)",
                color: "var(--color-muted)",
              }}
            >
              {isFa ? "هیچ سؤال منتشرشده‌ای با این فیلتر یافت نشد." : "No published questions match your filter."}
            </div>
          ) : (
            items.map((item) => (
              <article
                key={item.id}
                style={{
                  padding: "var(--space-4)",
                  background: "var(--color-surface)",
                  border: selectedDetail?.id === item.id ? "2px solid var(--color-action)" : "1px solid var(--color-border)",
                  borderRadius: "var(--radius-card)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: "var(--space-2)", marginBlockEnd: "var(--space-2)" }}>
                  <span style={{ fontSize: "var(--font-size-meta)", fontWeight: 700, color: "var(--color-link)" }}>
                    {item.cefr_level} · {item.question_type}
                  </span>
                  <span style={{ fontSize: "var(--font-size-meta)", color: "var(--color-muted)" }}>
                    v{item.version_number}
                  </span>
                </div>
                <h2 style={{ margin: "0 0 var(--space-1)", fontSize: "var(--font-size-body)", fontWeight: 700 }}>
                  {isFa ? item.title_fa || item.title_en : item.title_en || item.title_fa}
                </h2>
                <p style={{ margin: "0 0 var(--space-3)", fontSize: "var(--font-size-meta)", color: "var(--color-muted)" }}>
                  {isFa ? item.prompt_fa || item.prompt_en : item.prompt_en || item.prompt_fa}
                </p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <code style={{ fontSize: "0.75rem", color: "var(--color-muted)" }}>{item.slug}</code>
                  <Button type="button" size="sm" variant="secondary" onClick={() => void handleOpenPreview(item.id)}>
                    {isFa ? "پیش‌نمایش و تست" : "Preview & Test"}
                  </Button>
                </div>
              </article>
            ))
          )}
        </section>

        {/* Interactive Preview Pane */}
        <section
          style={{
            padding: "var(--space-5)",
            background: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-card)",
          }}
        >
          {loadingDetail ? (
            <p style={{ color: "var(--color-muted)" }}>
              {isFa ? "در حال بارگیری جزئیات سؤال..." : "Loading question detail..."}
            </p>
          ) : !selectedDetail ? (
            <p style={{ color: "var(--color-muted)", margin: 0 }}>
              {isFa
                ? "یک سؤال را از فهرست برای مشاهده متن کامل، گزینه‌ها و آزمون تصحیح خودکار انتخاب کنید."
                : "Select a question from the list to preview its prompt, choices, and run automated answer checking."}
            </p>
          ) : (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBlockEnd: "var(--space-2)" }}>
                <strong>{selectedDetail.cefr_level} · {selectedDetail.question_type}</strong>
                <span style={{ color: "var(--color-muted)", fontSize: "var(--font-size-meta)" }}>
                  Difficulty {selectedDetail.difficulty}/5
                </span>
              </div>
              <h2 style={{ margin: "0 0 var(--space-2)", fontSize: "var(--font-size-section-title)" }}>
                {selectedDetail.display_title}
              </h2>
              {selectedDetail.display_instructions && (
                <p style={{ fontSize: "var(--font-size-meta)", color: "var(--color-muted)" }}>
                  {selectedDetail.display_instructions}
                </p>
              )}
              <p style={{ padding: "var(--space-3)", background: "var(--color-canvas)", borderRadius: "var(--radius-control)" }}>
                {isFa ? selectedDetail.prompt_fa || selectedDetail.prompt_en : selectedDetail.prompt_en || selectedDetail.prompt_fa}
              </p>

              {rawOptions.length > 0 && (
                <ul style={{ paddingInlineStart: "1.25rem", marginBlockEnd: "var(--space-4)" }}>
                  {rawOptions.map((opt, idx) => {
                    const label =
                      typeof opt === "string"
                        ? opt
                        : opt.text || opt.label || opt.text_fa || opt.text_en || opt.id || String(idx + 1);
                    const val = typeof opt === "string" ? opt : opt.id || label;
                    return (
                      <li key={val + idx} style={{ marginBlockEnd: "var(--space-1)" }}>
                        <code>{val}</code>: {label}
                      </li>
                    );
                  })}
                </ul>
              )}

              <form onSubmit={(e) => void handleTestGrade(e)} style={{ display: "grid", gap: "var(--space-3)" }}>
                <Input
                  type="text"
                  value={testAnswer}
                  onChange={(e) => setTestAnswer(e.target.value)}
                  placeholder={isFa ? "پاسخ نمونه برای بررسی موتور تصحیح..." : "Sample response to test grading..."}
                />
                <Button type="submit" variant="primary" size="sm" disabled={checking || !testAnswer.trim()}>
                  {checking ? (isFa ? "در حال بررسی..." : "Checking...") : isFa ? "آزمایش تصحیح سؤال" : "Check Answer"}
                </Button>
              </form>

              {checkError && (
                <p style={{ color: "var(--color-error-text)", marginBlockStart: "var(--space-3)" }}>
                  {checkError}
                </p>
              )}

              {checkResult && (
                <div
                  style={{
                    marginBlockStart: "var(--space-4)",
                    padding: "var(--space-3)",
                    borderRadius: "var(--radius-control)",
                    background: "var(--color-surface-subtle)",
                    border: "1px solid var(--color-border)",
                  }}
                >
                  <div>
                    <strong>{isFa ? "وضعیت:" : "Status:"}</strong> {checkResult.status || (checkResult.is_correct ? "correct" : "checked")}
                  </div>
                  {typeof checkResult.score === "number" && (
                    <div>
                      <strong>{isFa ? "امتیاز:" : "Score:"}</strong> {checkResult.score} / {checkResult.max_score ?? 1}
                    </div>
                  )}
                  {checkResult.explanation && (
                    <p style={{ marginBlock: "var(--space-2) 0" }}>{checkResult.explanation}</p>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
