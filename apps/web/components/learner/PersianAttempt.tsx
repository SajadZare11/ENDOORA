"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { autosaveLearnerAttempt, fetchLearnerAttempt, submitLearnerAttempt, type AssignmentAttempt, type LearnerAttemptPayload, type LearnerQuestionItem } from "@/lib/teacher-assignments";
import { EndooraApiError } from "@/lib/endoora-api";
import { acknowledgeLearnerFeedback } from "@/lib/teacher-gradebook";
import { scopedLocalStorage, getActiveUserId } from "@/lib/client-storage";
import { digits } from "@/lib/student-learning";
import { reconcileHomework } from "@/lib/student-school";
import { useStudy } from "./PersianStudy";
import s from "./persian-learning.module.css";
import ui from "./school.module.css";

type Answers = Record<string, unknown>;
type Draft = { base: Answers; edits: Answers };
function changedAnswers(error: unknown): Answers | null {
  if (!(error instanceof EndooraApiError) || error.status !== 409) return null;
  const data = error.data as {code?: string; answers?: Answers} | null;
  return data?.code === "answers_changed" && data.answers ? data.answers : null;
}

function answerLabel(q: LearnerQuestionItem, value: unknown) {
  const options = (q.learner_payload?.options || []) as {id: string; text: string}[];
  return options.find(o => o.id === value)?.text || String(value ?? "").trim() || "بدون پاسخ";
}

function restore(key: string, owner: string, payload: LearnerAttemptPayload) {
  const base = {...payload.answers_payload};
  try {
    const draft: Draft = JSON.parse(scopedLocalStorage.getItem(key, owner) || "null");
    if (draft?.base && draft.edits) {
      const ids = new Set(payload.questions.map(q => q.question_version_id));
      draft.edits = Object.fromEntries(Object.entries(draft.edits).filter(([id]) => ids.has(id)));
      return reconcileHomework(draft, base);
    }
  } catch { /* A corrupt local copy should not block the saved attempt. */ }
  return reconcileHomework({base, edits: {}}, base);
}

export function PersianAttempt({ payload, onResult }: {
  payload: LearnerAttemptPayload; onResult: (result: AssignmentAttempt) => void;
}) {
  const {study: {owner}, change} = useStudy();
  const router = useRouter();
  const id = payload.attempt_id;
  const key = "homework_v1_" + id;
  const [initial] = useState(() => restore(key, owner, payload));
  const [comparison, setComparison] = useState(initial);
  const conflicts = comparison.conflicts;
  const conflict = conflicts.length > 0;
  const [updated, setUpdated] = useState(false);
  const [answers, setAnswers] = useState<Answers>({...initial.base, ...initial.edits});
  const [restored, setRestored] = useState(Object.keys(initial.edits).length > 0);
  const [status, setStatus] = useState<"clean" | "pending" | "saving" | "saved" | "failed">(restored ? "pending" : "clean");
  const [local, setLocal] = useState(true);
  const [error, setError] = useState("");
  const [review, setReview] = useState(false);
  const [busy, setBusy] = useState(false);
  const expires = Date.parse(payload.time_limit_expires_at || "");
  const [now, setNow] = useState(() => Date.now());
  const left = Number.isFinite(expires) ? Math.max(0, Math.ceil((expires - now) / 1000)) : null;
  const expired = left === 0;
  const draft = useRef<Draft>({base: initial.base, edits: initial.edits});
  const saving = useRef<Promise<boolean> | null>(null);
  const ending = useRef(false);
  const questions = payload.questions;
  const answered = questions.filter(q => String(answers[q.question_version_id] ?? "").trim()).length;

  const persist = useCallback(() => {
    try {
      if (!Object.keys(draft.current.edits).length) {
        scopedLocalStorage.removeItem(key, owner);
        return;
      }
      const raw = JSON.stringify(draft.current);
      scopedLocalStorage.setItem(key, raw, owner);
      setLocal(scopedLocalStorage.getItem(key, owner) === raw);
    } catch { setLocal(false); }
  }, [key, owner]);

  const refresh = useCallback((remote: Answers) => {
    const merged = reconcileHomework(draft.current, remote);
    draft.current = {base: merged.base, edits: merged.edits};
    setComparison(merged);
    setAnswers({...remote, ...merged.edits});
    setUpdated(true);
    setRestored(false);
    setStatus(Object.keys(merged.edits).length ? "pending" : "saved");
    // Until the learner chooses, keep the pre-conflict baseline on disk for reload.
    if (!merged.conflicts.length) persist();
    return merged.conflicts.length === 0;
  }, [persist]);

  const flush = useCallback(async () => {
    if (saving.current) return saving.current;
    if (conflict || getActiveUserId() !== owner) return false;
    const run = async () => {
      let retries = 0;
      while (Object.keys(draft.current.edits).length) {
        if (Date.now() >= expires || getActiveUserId() !== owner) return false;
        const sent = { ...draft.current.edits };
        setStatus("saving");
        try {
          const result = await autosaveLearnerAttempt(id, sent, draft.current.base);
          if (getActiveUserId() !== owner) return false;
          if (!result.saved) throw new Error();
          const {base, edits} = draft.current;
          draft.current.base = {...base, ...sent};
          for (const k of Object.keys(sent)) if (edits[k] === sent[k]) delete edits[k];
          persist();
        } catch (error) {
          const remote = changedAnswers(error);
          if (remote && getActiveUserId() === owner) {
            if (!refresh(remote)) return false;
            if (++retries <= 2) continue;
          }
          setStatus("failed");
          return false;
        }
      }
      setStatus("saved");
      setError("");
      return true;
    };
    saving.current = run();
    try { return await saving.current; } finally { saving.current = null; }
  }, [conflict, expires, id, owner, persist, refresh]);

  useEffect(() => {
    if (!Number.isFinite(expires)) return;
    const tick = () => setNow(Date.now());
    const timer = setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", tick); };
  }, [expires]);
  useEffect(() => {
    if (expired || conflict || busy || status !== "pending") return;
    const timer = setTimeout(() => void flush(), 700);
    return () => clearTimeout(timer);
  }, [answers, busy, conflict, expired, flush, status]);
  useEffect(() => {
    const retry = () => {
      if (!ending.current && Object.keys(draft.current.edits).length) void flush();
    };
    const warn = (e: BeforeUnloadEvent) => {
      if (Object.keys(draft.current.edits).length) { e.preventDefault(); e.returnValue = true; }
    };
    window.addEventListener("online", retry);
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("online", retry);
      window.removeEventListener("beforeunload", warn);
    };
  }, [flush]);

  function edit(k: string, value: string) {
    if (ending.current || conflict || expired) return;
    setRestored(false);
    setError("");
    draft.current.edits[k] = value;
    persist();
    setAnswers(prev => ({...prev, [k]: value}));
    setStatus("pending");
  }
  async function finish(action: "exit" | "review" | "submit") {
    if (ending.current || conflict || getActiveUserId() !== owner) return;
    ending.current = true;
    setBusy(true);
    setError("");
    try {
      if (saving.current && !(await saving.current)) return;
      if (action === "exit") {
        if (await flush()) router.push("/assignments");
        else setError("ذخیره در حساب تأیید نشد. پیش از خروج دوباره تلاش کن.");
        return;
      }
      if (getActiveUserId() !== owner) return;
      if (action === "review") {
        if (!expired && !(await flush())) return;
        const latest = await fetchLearnerAttempt(id);
        if (getActiveUserId() !== owner) return;
        if (latest.status !== "in_progress") { onResult(latest); return; }
        const remote = latest.answers_payload || {};
        if (questions.some(q => remote[q.question_version_id] !== draft.current.base[q.question_version_id])) {
          if (!refresh(remote)) return;
        }
        toggleReview(true);
        return;
      }
      // Send only unsaved edits. The server checks the exact reviewed snapshot under lock.
      const result = await submitLearnerAttempt(id, draft.current.edits, draft.current.base);
      if (getActiveUserId() !== owner) return;
      draft.current.edits = {};
      persist();
      change({completed: "homework"});
      window.dispatchEvent(new Event("endoora:school-change"));
      onResult(result);
      window.scrollTo(0, 0);
    } catch (error) {
      const remote = changedAnswers(error);
      if (remote && getActiveUserId() === owner) {
        refresh(remote);
        document.getElementById("attempt-title")?.focus();
        return;
      }
      setError(action === "review" ? "دریافت آخرین پاسخ‌ها انجام نشد. اتصال را بررسی کن و دوباره تلاش کن." :
        "ارسال تأیید نشد. وضعیت تکلیف را بررسی کن یا دوباره تلاش کن.");
    } finally {
      ending.current = false;
      setBusy(false);
    }
  }
  function resolve(keepLocal: boolean) {
    const {base, edits} = draft.current;
    if (!keepLocal) for (const k of conflicts) delete edits[k];
    persist();
    setAnswers({...base, ...edits});
    setStatus(Object.keys(edits).length ? "pending" : "saved");
    setComparison({base, edits, conflicts: []});
    setUpdated(false);
    setError("");
    setReview(false);
  }
  function toggleReview(value: boolean) {
    setReview(value);
    document.getElementById("attempt-title")?.focus();
  }
  const pad = (n: number) => n.toLocaleString("fa-IR", { minimumIntegerDigits: 2 });
  const statusText = {clean: "آمادهٔ پاسخ", pending: local ? "روی این دستگاه ذخیره شد" : "ذخیره در انتظار اتصال",
    saving: "در حال ذخیره…", saved: "✓ در حساب ذخیره شد", failed: local ? "فقط در این دستگاه ذخیره شد" : "ذخیره نشد"};
  return <div className={s.page}>
    <h1 id="attempt-title" tabIndex={-1}>{payload.assignment_title}</h1>
    <section className={ui.sticky}>
      <div className={s.heading}>
        <strong>{digits(answered)} از {digits(questions.length)} پاسخ داده شده</strong>
        {left !== null && <b className={left < 300 ? ui.warning : ui.time}>
          {expired ? "زمان تمام شد" : <>زمان باقی‌مانده <bdi dir="ltr">{pad(Math.floor(left / 60))}:{pad(left % 60)}</bdi></>}</b>}
      </div>
      <progress aria-label="پاسخ‌های تکمیل‌شده" max={questions.length || 1} value={answered}/>
      <div role="status" className={ui.save}>{!conflict && statusText[status]}
        {status === "failed" && !expired && <button className={s.link} disabled={busy} onClick={() => void flush()}>تلاش دوباره</button>}
      </div>
    </section>
    {expired && <p role="alert" className={s.box}>زمان پاسخ‌گویی تمام شد. امکان ویرایش نداری. پاسخ‌ها را بررسی کن و برای ثبت وضعیت نهایی ارسال کن.</p>}
    {conflict ? <section className={s.box}><h2>دو نسخه از پاسخ‌ها وجود دارد</h2>
      <p>پاسخ‌ها در دستگاه دیگری تغییر کرده‌اند. کدام نسخه را نگه می‌داری؟</p>
      {questions.map((q, i) => conflicts.includes(q.question_version_id) && <div key={q.question_version_id}>
        <strong>سؤال {digits(i+1)}</strong><p>حساب · <bdi>{answerLabel(q, comparison.base[q.question_version_id])}</bdi></p>
        <p>این دستگاه · <bdi>{answerLabel(q, answers[q.question_version_id])}</bdi></p></div>)}
      <div className={s.links}><button className={s.primary} onClick={() => resolve(false)}>نسخهٔ حساب</button>
        <button className={s.link} onClick={() => resolve(true)}>پاسخ‌های این دستگاه</button></div></section> : <>
    {updated && <p role="alert" className={s.box}>پاسخ‌های دستگاه دیگر دریافت شد. پیش از ارسال، دوباره آن‌ها را بررسی کن.</p>}
    {restored && <p className={s.hint}>آخرین پاسخ‌های این دستگاه بازیابی شد.</p>}
    {!local && status !== "saved" && <p role="alert">ذخیره در این دستگاه ممکن نیست. تا تأیید ذخیره در حساب، صفحه را نبند.</p>}
    {review ? <div className={s.heading}><h2>بررسی پیش از ارسال</h2>
      <strong>{digits(questions.length - answered)} سؤال بی‌پاسخ</strong></div> :
      <p className={s.hint}>تلاش {digits(payload.attempt_number)} · {payload.instructions || "پس از پاسخ‌گویی، پاسخ‌ها را پیش از ارسال بررسی کن."}</p>}
    {questions.map((q, i) => {
      const k = q.question_version_id;
      const value = String(answers[k] ?? "");
      const options = (q.learner_payload?.options || []) as {id:string; text:string}[];
      const fa = q.prompt_fa?.trim();
      const en = q.prompt_en?.trim();
      return <section key={k} className={s.box}>
        <div className={s.heading}><strong>سؤال {digits(i + 1)}</strong><small>{digits(Number(q.points))} نمره</small></div>
        <div id={"q-"+k}>
          {fa && <p dir="auto">{fa}</p>}
          {en && en !== fa && <p dir="ltr" lang="en" className={ui.exercise}>{en}</p>}
        </div>
        {q.custom_instructions && <small dir="auto">{q.custom_instructions}</small>}
        {review ? <p className={value.trim() ? ui.answer : ui.warning} dir="auto">
          {options.find(o => o.id === value)?.text || value.trim() || "بدون پاسخ"}</p> :
          q.question_type === "mcq" && options.length ? <div role="radiogroup" aria-labelledby={"q-"+k}>
            {options.map(o => <label key={o.id} className={ui.option}><input type="radio" name={k} checked={value === o.id || value === o.text}
              onChange={() => edit(k, o.id)} disabled={expired || busy}/><bdi>{o.text}</bdi></label>)}
          </div> : <textarea className={ui.field} aria-labelledby={"q-"+k} dir="auto" rows={3}
            value={value} placeholder="پاسخت را بنویس" onChange={e => edit(k, e.target.value)} disabled={expired || busy}/>}
      </section>;
    })}
    {error && <p className={ui.warning} role="alert">{error}</p>}
    {review && <p>پس از ارسال نمی‌توانی پاسخ‌های این تلاش را تغییر بدهی.</p>}
    <div className={s.links}>
      <button className={s.primary} disabled={busy} onClick={() => void finish(review ? "submit" : "review")}>
        {busy ? "لطفاً صبر کن…" : review ? "ارسال پاسخ‌ها" : "بررسی پاسخ‌ها"}</button>
      {review ? <button className={s.link} disabled={busy} onClick={() => toggleReview(false)}>بازگشت به سؤال‌ها</button> :
        !expired && <button className={s.link} disabled={busy} onClick={() => void finish("exit")}>ذخیره و خروج</button>}
    </div>
    </>}
  </div>;
}

export function PersianResult({result}: {result: AssignmentAttempt}) {
  const [note, setNote] = useState(result.learner_reflection || "");
  const [ack, setAck] = useState(!!result.learner_acknowledged_at);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  async function confirm() {
    setSending(true); setFailed(false);
    try {
      await acknowledgeLearnerFeedback(result.id, note);
      setAck(true);
      window.dispatchEvent(new Event("endoora:school-change"));
    } catch { setFailed(true); } finally { setSending(false); }
  }
  const graded = result.status === "graded";
  return <div className={s.page}>
    <div className={s.heading}><h1>نتیجهٔ تکلیف</h1><Link href="/grades">نمره‌های من</Link></div>
    <section className={s.hero}><div><strong>{result.assignment_title}</strong>
      <h2>{result.status === "timed_out" ? "زمان تلاش تمام شد" : result.feedback_status === "revision_requested" ? "نیاز به اصلاح" :
        graded && result.score_awarded != null ? "نمرهٔ تو · " + digits(Number(result.score_awarded)) : "در انتظار تصحیح"}</h2>
      <p>تلاش {digits(result.attempt_number)}{result.is_late ? " · ارسال با تأخیر" : ""}</p></div>
      {graded && result.percentage != null && <b>{digits(Number(result.percentage))}٪</b>}
    </section>
    {(result.teacher_feedback || result.revision_notes || result.rubric_scores && Object.keys(result.rubric_scores).length > 0) &&
      <section className={s.box}><h2>بازخورد مدرس</h2>
        {result.revision_notes && <p dir="auto">{result.revision_notes}</p>}
        <p dir="auto">{result.teacher_feedback}</p>
        {Object.entries(result.rubric_scores || {}).map(([k,v]) => <p key={k}><bdi>{k}</bdi> · {digits(Number(v))} امتیاز</p>)}
        {ack ? <><strong>✓ بازخورد را دیدی</strong><p dir="auto">{note}</p></> :
          <><label htmlFor="reflection">یادداشت برای مدرس (اختیاری)</label>
          <textarea className={ui.field} id="reflection" dir="auto" value={note} onChange={e => setNote(e.target.value)}/>
          <button className={s.primary} disabled={sending} onClick={() => void confirm()}>تأیید بازخورد و ثبت یادداشت</button>
          {failed && <p role="alert">تأیید ثبت نشد. دوباره تلاش کن.</p>}</>}
      </section>}
    <div className={s.links}><Link href="/assignments">بازگشت به تکالیف</Link>
      {result.feedback_status === "revision_requested" && <Link href={"/assignments/"+result.assignment_id}>بررسی امکان اصلاح</Link>}</div>
  </div>;
}
