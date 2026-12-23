"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { endooraApi, EndooraApiError } from "@/lib/endoora-api";
import { usePracticeDraftSave } from "@/lib/use-practice-draft-save";
import { MANDATORY_IELTS_DISCLAIMER_TEXT } from "@/lib/ielts";
import { PublicShell } from "@/components/marketing/PublicShell";
import { IeltsAuthGate } from "./IeltsAuthGate";
import styles from "./reviewed-practice.module.css";

type Answers = Record<string, string | string[]>;
type Question = {
  id: string; number: number; prompt: string; instructions: string;
  options: (string | { id: string; text: string })[]; multiple: boolean;
};
type Section = {
  skill: string; instructions: string; audio: string;
  tasks: { id: string; part: number; audio?: string; title: string; text: string; image: string; questions: Question[] }[];
};
type Objective = { correct: number; total: number; band: number };
type Base = { id: string; title: string; recorded: number[] };
type Active = Base & { current: Section; revision: number; now: string; deadline: string; answers: Answers };
type Report = Base & {
  scores: { listening: Objective; reading: Objective; writing?: number; speaking?: number; overall?: number };
  feedback: string; answers: Record<string, Answers>; sections: Section[];
};
type Catalog = {
  tests: { id: string; title: string; minutes: number }[];
  history: { id: string; title: string; started: string; finished: string | null; reviewed: boolean }[];
};
const base = "/ielts/mocks/";

function Recording({ attempt, part, saved, onBusy }: {
  attempt: string; part: number; saved: boolean; onBusy: (busy: boolean) => void;
}) {
  const path = base + attempt + "/audio/" + part + "/";
  const [source, setSource] = useState(saved ? "/backend/api" + path : "");
  const recorder = useRef<MediaRecorder | null>(null);
  const mounted = useRef(false);
  const [pending, setPending] = useState<Blob | null>(null);
  const [state, setState] = useState<"ready" | "request" | "recording" | "saving" | "error">("ready");

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      const current = recorder.current;
      if (current) {
        current.onstop = null;
        current.stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  async function upload(blob: Blob) {
    setState("saving");
    const form = new FormData();
    form.append("audio", blob, "response");
    try {
      await endooraApi(path, { method: "POST", body: form });
      setSource("/backend/api" + path + "?v=" + Date.now());
      setPending(null);
      setState("ready");
      onBusy(false);
    } catch {
      setPending(blob);
      setState("error");
    }
  }

  async function start() {
    setState("request");
    onBusy(true);
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      const media = new MediaRecorder(stream);
      recorder.current = media;
      const chunks: Blob[] = [];
      media.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      media.onstop = () => {
        media.stream.getTracks().forEach(track => track.stop());
        if (chunks.length) void upload(new Blob(chunks, { type: media.mimeType || chunks[0].type }));
        else {
          setState("error");
          onBusy(false);
        }
      };
      media.onerror = () => {
        media.onstop = null;
        media.stream.getTracks().forEach(track => track.stop());
        setState("error");
        onBusy(false);
      };
      media.start();
      setState("recording");
    } catch {
      stream?.getTracks().forEach(track => track.stop());
      setState("error");
      onBusy(false);
    }
  }

  return <div>
    {source && <audio controls preload="metadata" aria-label={"Recorded answer " + part} src={source} />}
    {state === "recording"
      ? <button onClick={() => { setState("saving"); recorder.current?.stop(); }}>توقف و ذخیره صدا</button>
      : <button disabled={state === "request" || state === "saving" || !!pending} onClick={start}>
          {source ? "ضبط جایگزین" : "ضبط پاسخ"} {part}
        </button>}
    {state === "saving" && <span role="status">در حال ذخیره صدا…</span>}
    {state === "error" && <p role="alert">{pending ? "فایل ذخیره نشد." : "ضبط انجام نشد. دسترسی به میکروفون را بررسی کنید."}</p>}
    {pending && <button onClick={() => upload(pending)}>تلاش دوباره برای ذخیره صدا</button>}
  </div>;
}

function QuestionInput({ item, value, change }: {
  item: Question; value?: string | string[]; change: (answer: string | string[]) => void;
}) {
  const selected = Array.isArray(value) ? value : [];
  return <fieldset lang="en" dir="ltr">
    <legend>{item.number}. {item.prompt}</legend>
    <p>{item.instructions}</p>
    {item.options.length ? item.options.map((option, index) => {
      const label = typeof option === "string" ? option : option.text;
      const id = typeof option === "string" ? option.split(/[.)] /)[0] : option.id;
      return <label key={index}>
        <input type={item.multiple ? "checkbox" : "radio"} name={item.id}
          checked={item.multiple ? selected.includes(id) : value === id}
          onChange={event => {
            if (!item.multiple) change(id);
            else change(event.target.checked ? [...selected, id] : selected.filter(key => key !== id));
          }} /> {label}
      </label>;
    }) : <input aria-label={"Answer " + item.number} maxLength={500}
        value={Array.isArray(value) ? value.join(", ") : value ?? ""}
        onChange={event => change(item.multiple ? event.target.value.split(",").map(v => v.trim()) : event.target.value)} />}
  </fieldset>;
}

function Countdown({ attempt, expire }: { attempt: Active; expire: () => void }) {
  const onExpire = useEffectEvent(expire);
  const [end] = useState(() => Date.now() + Date.parse(attempt.deadline) - Date.parse(attempt.now));
  const [left, setLeft] = useState(() => Math.ceil((end - Date.now()) / 1000));
  useEffect(() => {
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(remaining);
      if (!remaining) {
        window.clearInterval(timer);
        onExpire();
      }
    }, 500);
    return () => window.clearInterval(timer);
  }, [end]);
  return <p role="timer" className={styles.clock}>زمان باقی‌مانده <bdi>{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</bdi></p>;
}

function Exam({ attempt, onNext, reload }: {
  attempt: Active; onNext: (next: Active | Report) => void; reload: () => void;
}) {
  const section = attempt.current;
  const [answers, setAnswers] = useState(attempt.answers);
  const [revision, setRevision] = useState(attempt.revision);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [busyParts, setBusyParts] = useState<number[]>([]);
  const [unsavedAudio, setUnsavedAudio] = useState(false);
  const [conflict, setConflict] = useState(false);
  const confirmation = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const path = base + attempt.id + "/";
  useEffect(() => { heading.current?.focus(); }, []);
  useEffect(() => {
    if (!busyParts.length) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [busyParts]);

  function failure(error: unknown) {
    if (error instanceof EndooraApiError && error.status === 409) setConflict(true);
    else setMessage("ذخیره یا ارسال انجام نشد. دوباره تلاش کنید.");
  }
  const save = usePracticeDraftSave({
    payload: { answers, revision, action: "save" },
    initialKey: sending || conflict ? null : JSON.stringify(attempt.answers),
    contentKey: JSON.stringify(answers),
    save: async payload => {
      try {
        return await endooraApi<{revision: number}>(path, { method: "POST", json: payload });
      } catch (error) {
        failure(error);
        throw error;
      }
    },
    onSaved: result => { setRevision(result.revision); setMessage(""); },
  });
  const locked = sending || conflict;
  const blocked = locked || busyParts.length > 0 || save.busy;
  async function advance() {
    if (blocked) return;
    confirmation.current?.close();
    setSending(true);
    try {
      const next = await endooraApi<Active | Report>(path, {
        method: "POST", json: { action: "advance", revision, answers },
      });
      onNext(next);
    } catch (error) {
      failure(error);
      setSending(false);
    }
  }
  function answer(id: string, value: string | string[]) {
    setAnswers(previous => ({ ...previous, [id]: value }));
  }
  return <>
    <h1 ref={heading} tabIndex={-1} lang="en" dir="ltr">{attempt.title} · {section.skill}</h1>
    <Countdown attempt={attempt} expire={() => {
      if (busyParts.length) {
        setConflict(true);
        setUnsavedAudio(true);
      } else reload();
    }} />
    <p lang="en" dir="ltr">{section.instructions}</p>
    {section.audio && <audio controls src={section.audio} aria-label="Listening passage"
      onError={() => setMessage("فایل شنیداری در دسترس نیست. بارگذاری مجدد را امتحان کنید.")} />}
    {section.skill === "speaking" && <p>با توقف ضبط، صدا در حساب شما برای بررسی ارزیاب ذخیره می‌شود. برای ارزیابی گفتار، صدا لازم است.</p>}
    <fieldset disabled={locked} className={styles.section}>
      <legend>پاسخ‌ها</legend>
      {section.tasks.map(task => <section key={task.id}>
        <h2 lang="en" dir="ltr">{task.title}</h2>
        <p lang="en" dir="ltr" style={{ whiteSpace: "pre-wrap" }}>{task.text}</p>
        {task.audio && <audio controls preload="metadata" src={task.audio} aria-label={"Listening part " + task.part}
          onError={() => setMessage("صدای این قسمت در دسترس نیست. اتصال را بررسی کنید.")} />}
        {task.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={task.image} alt={task.title} style={{ maxWidth: "100%" }} />
        )}
        {section.skill === "reading" || section.skill === "listening"
          ? task.questions.map(item => <QuestionInput key={item.id} item={item} value={answers[item.id]}
              change={value => answer(item.id, value)} />)
          : <>
            {task.questions.map(q => <p key={q.id} dir="ltr" lang="en">{q.prompt}</p>)}
            {section.skill === "speaking" && !unsavedAudio && <Recording attempt={attempt.id} part={task.part}
              saved={attempt.recorded.includes(task.part)}
              onBusy={busy => setBusyParts(parts => busy ? [...parts, task.part] : parts.filter(p => p !== task.part))} />}
            <label lang="en" dir="ltr">{section.skill === "writing" ? "Writing task" : "Transcript"} {task.part}
              <textarea maxLength={20000} value={answers[task.id] ?? ""} onChange={event => answer(task.id, event.target.value)} />
            </label>
          </>}
      </section>)}
    </fieldset>
    <p role="status">{save.state === "pending" && "در انتظار ذخیره…"}{save.busy && "در حال ذخیره…"}
      {save.state === "saved" && "پاسخ‌ها ذخیره شدند."}</p>
    {message && <p role="alert">{message}</p>}
    {unsavedAudio && <p role="alert">زمان ضبط پایان یافته است. فایل‌های تأییدنشده در کارنامه ثبت نمی‌شوند.</p>}
    {conflict && <p role="alert">زمان بخش تمام شده یا نسخه دیگری ثبت شده است. <button onClick={reload}>بازخوانی</button></p>}
    <button disabled={locked || !save.canSave} onClick={save.retry}>ذخیره پاسخ‌ها</button>
    <button disabled={blocked} onClick={() => confirmation.current?.showModal()}>
      {section.skill === "speaking" ? "پایان آزمون" : "بخش بعدی"}
    </button>
    <dialog ref={confirmation} aria-labelledby="advance-title">
      <h2 id="advance-title">پاسخ‌های این بخش نهایی شوند؟</h2>
      <p>پس از تأیید، امکان تغییر پاسخ‌های این بخش وجود ندارد. پاسخ خالی امتیاز ندارد.</p>
      <button onClick={() => confirmation.current?.close()}>بازگشت</button>
      <button disabled={blocked} onClick={advance}>تأیید و ادامه</button>
    </dialog>
  </>;
}

function Results({ report }: { report: Report }) {
  const { scores } = report;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  return <>
    <h1 ref={heading} tabIndex={-1}>کارنامه تمرینی</h1>
    <p lang="en" dir="ltr">{report.title}</p>
    {(["listening", "reading"] as const).map(skill => <p key={skill} dir="ltr" lang="en">
      {skill}: {scores[skill].correct}/{scores[skill].total} · Estimated band {scores[skill].band}
    </p>)}
    {scores.overall === undefined ? <p role="status">در انتظار ارزیابی نگارش و گفتار</p> : <>
      <p lang="en" dir="ltr">Writing {scores.writing} · Speaking {scores.speaking} · Estimated overall band {scores.overall}</p>
      <p dir="auto">{report.feedback}</p>
    </>}
    {report.sections.map(section => <details key={section.skill}>
      <summary lang="en">{section.skill}</summary>
      {section.tasks.map(task => {
        const answers = report.answers[section.skill] ?? {};
        return <div key={task.id} lang="en" dir="ltr">
          <h3>{task.title}</h3>
          {task.questions.map(q => <p key={q.id}>{q.prompt} · {String(answers[q.id] ?? "—")}</p>)}
          <p>{answers[task.id]}</p>
          {section.skill === "speaking" && report.recorded.includes(task.part) &&
            <audio controls preload="none" aria-label={"Recorded answer " + task.part}
              src={`/backend/api/ielts/mocks/${report.id}/audio/${task.part}/`} />}
        </div>;
      })}
    </details>)}
    <Link href="/ielts/mock">بازگشت به آزمون‌ها</Link>
  </>;
}

export function FullMock() {
  const id = useSearchParams().get("attempt");
  return <MockPage key={id} id={id} />;
}

function MockPage({ id }: { id: string | null }) {
  const router = useRouter();
  const [data, setData] = useState<Catalog | Active | Report | null>(null);
  const [error, setError] = useState("");
  const [authRequired, setAuthRequired] = useState(false);
  const [starting, setStarting] = useState(false);
  const [version, setVersion] = useState(0);
  const returnPath = id ? `/ielts/mock?attempt=${encodeURIComponent(id)}` : "/ielts/mock";

  function reload() {
    setData(null);
    setError("");
    setAuthRequired(false);
    setVersion(value => value + 1);
  }

  useEffect(() => {
    const controller = new AbortController();
    endooraApi<Catalog | Active | Report>(id ? base + encodeURIComponent(id) + "/" : base, { signal: controller.signal })
      .then(value => { if (!controller.signal.aborted) setData(value); })
      .catch(err => {
        if (controller.signal.aborted) return;
        if (err instanceof EndooraApiError && (err.status === 401 || err.status === 403)) {
          setAuthRequired(true);
        } else {
          setError("دریافت اطلاعات آزمون ممکن نشد. اتصال اینترنت یا وضعیت سرور را بررسی کرده و دوباره تلاش کنید.");
        }
      });
    return () => controller.abort();
  }, [id, version]);

  async function start(test: string) {
    setStarting(true);
    try {
      const attempt = await endooraApi<Base>(base, { method: "POST", json: { test } });
      router.push("/ielts/mock?attempt=" + attempt.id);
    } catch (err) {
      setStarting(false);
      if (err instanceof EndooraApiError && (err.status === 401 || err.status === 403)) {
        setAuthRequired(true);
      } else {
        setError("شروع آزمون ممکن نشد. لطفاً دوباره تلاش کنید.");
      }
    }
  }

  if (authRequired) {
    return (
      <PublicShell locale="fa" currentPath="/ielts/mock">
        <IeltsAuthGate
          mode="auth"
          title="برای شرکت در آزمون کامل آیلتس وارد شوید"
          description={
            id
              ? "برای مشاهده یا ادامه این آزمون ماک و ذخیره پاسخ‌ها، ابتدا وارد حساب کاربری خود شوید."
              : "برای مشاهده فهرست آزمون‌های کامل آیلتس، ثبت زمان و ذخیره پاسخ‌ها در حساب خود، وارد شوید یا حساب رایگان بسازید."
          }
          returnPath={returnPath}
        />
      </PublicShell>
    );
  }

  if (error) {
    return (
      <PublicShell locale="fa" currentPath="/ielts/mock">
        <IeltsAuthGate
          mode="error"
          title="دریافت آزمون ممکن نشد"
          description={error}
          returnPath={returnPath}
          onRetry={reload}
        />
      </PublicShell>
    );
  }

  return (
    <PublicShell locale="fa" currentPath="/ielts/mock">
      <main className={styles.page} lang="fa" dir="rtl">
        <p role="note">{MANDATORY_IELTS_DISCLAIMER_TEXT}</p>
        {!data ? <p role="status">در حال دریافت…</p>
          : "tests" in data ? <>
            <h1>آزمون کامل آیلتس</h1>
            <p>شنیداری، خواندن، نگارش و گفتار به‌ترتیب اجرا می‌شوند. زمان در صورت بستن صفحه ادامه دارد. نگارش و گفتار را ارزیاب بررسی می‌کند.</p>
            {!data.tests.length && <p>پس از تأیید محتوای هر چهار بخش، آزمون اینجا نمایش داده می‌شود.</p>}
            {data.tests.map(test => <div key={test.id}>
              <bdi>{test.title}</bdi> · {test.minutes} دقیقه
              <button disabled={starting} onClick={() => start(test.id)}>شروع یا ادامه آزمون</button>
            </div>)}
            <h2>آزمون‌های من</h2>
            {data.history.map(attempt => <p key={attempt.id}>
              <Link href={"/ielts/mock?attempt=" + attempt.id}>
                <bdi>{attempt.title}</bdi> · {new Date(attempt.started).toLocaleString("fa-IR")} ·
                {attempt.finished ? attempt.reviewed ? " کارنامه" : " در انتظار بررسی" : " ادامه"}
              </Link>
            </p>)}
            <Link href="/ielts">تمرین‌های آیلتس</Link>
          </> : "current" in data ? <Exam key={data.current.skill} attempt={data} onNext={setData} reload={reload} />
            : <Results report={data} />}
      </main>
    </PublicShell>
  );
}
