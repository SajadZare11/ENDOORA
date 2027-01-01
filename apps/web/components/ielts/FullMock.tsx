"use client";

import Link from "next/link";
import { ListeningSheet } from "./ListeningSheet";
import { Feedback } from "./Feedback";
import { MockProgress, ScoreOverview } from "./MockProgress";
import type { HistoryRow, Scores } from "@/lib/ielts-progress";
import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";
import { getActiveUserId } from "@/lib/client-storage";
import { useRouter, useSearchParams } from "next/navigation";
import { endooraApi, EndooraApiError } from "@/lib/endoora-api";
import { usePracticeDraftSave } from "@/lib/use-practice-draft-save";
import { clearMockDraft, recoverMockDraft, writeMockDraft, type MockAnswers as Answers, type Recovered } from "@/lib/ielts-mock-recovery";
import { MANDATORY_IELTS_DISCLAIMER_TEXT } from "@/lib/ielts";
import { PublicShell } from "@/components/marketing/PublicShell";
import { IeltsAuthGate } from "./IeltsAuthGate";
import styles from "./reviewed-practice.module.css";

type Question = {
  id: string; number: number; prompt: string; instructions: string;
  options: (string | { id: string; text: string })[]; multiple: boolean;
};
type Section = {
  skill: string; instructions: string; audio: string;
  tasks: { id: string; part: number; audio?: string; pages?: string[]; title: string; text: string; image: string; questions: Question[] }[];
};
type Base = { id: string; title: string; recorded: number[] };
type Active = Base & { current: Section; revision: number; now: string; deadline: string; answers: Answers };
type Report = Base & {
  general?: boolean;
  scores: Scores;
  feedback: string; answers: Record<string, Answers>; sections: Section[];
};
type Catalog = {
  tests: { id: string; title: string; minutes: number }[];
  history: HistoryRow[];
};
const base = "/ielts/mocks/";

function Recording({ attempt, part, saved, disabled, onSaved, onBusy }: {
  disabled: boolean; onSaved: () => void;
  attempt: string; part: number; saved: boolean; onBusy: (busy: boolean) => void;
}) {
  const path = base + attempt + "/audio/" + part + "/";
  const [source, setSource] = useState(saved ? "/backend/api" + path : "");
  const recorder = useRef<MediaRecorder | null>(null);
  const [state, setState] = useState<"ready" | "request" | "recording" | "saving" | "error">("ready");
  const [timer, setTimer] = useState<{end:number; prep:boolean}>();
  const [seconds, setSeconds] = useState(0);
  function beginTimer(prep:boolean) {
    const duration = prep ? 60 : 120;
    setSeconds(duration);
    setTimer({end:Date.now()+duration*1000, prep});
  }
  function stop() {
    setTimer(undefined);
    if (recorder.current?.state === "recording") {
      setState("saving");
      recorder.current.stop();
    }
  }
  useEffect(() => {
    if (!timer) return;
    const tick = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((timer.end-Date.now())/1000));
      setSeconds(left);
      if (!left) {
        setTimer(undefined);
        if (!timer.prep) stop();
      }
    }, 250);
    return () => window.clearInterval(tick);
  }, [timer]);
  const mounted = useRef(false);
  const [pending, setPending] = useState<Blob | null>(null);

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
      await endooraApi(path, { method: "POST", body: form, signal: AbortSignal.timeout(90000) });
      setSource("/backend/api" + path + "?v=" + Date.now());
      onSaved();
      setPending(null);
      setState("ready");
      onBusy(false);
    } catch {
      setPending(blob);
      setState("error");
    }
  }

  async function start() {
    setTimer(undefined);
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
        setTimer(undefined);
        media.stream.getTracks().forEach(track => track.stop());
        if (chunks.length) void upload(new Blob(chunks, { type: media.mimeType || chunks[0].type }));
        else {
          setState("error");
          onBusy(false);
        }
      };
      media.onerror = () => {
        setTimer(undefined);
        media.onstop = null;
        media.stream.getTracks().forEach(track => track.stop());
        setState("error");
        onBusy(false);
      };
      media.start();
      if (part === 2) beginTimer(false);
      setState("recording");
    } catch {
      stream?.getTracks().forEach(track => track.stop());
      setState("error");
      onBusy(false);
    }
  }

  return <div>
    {part === 2 && <>
      <p>یک دقیقه برای آمادگی دارید. ضبط را خودتان شروع کنید. پس از دو دقیقه ضبط متوقف و ذخیره می‌شود.</p>
      {timer ? <strong role="timer">{timer.prep ? "آمادگی" : "ضبط"} · {seconds} ثانیه باقی مانده</strong>
        : <button disabled={disabled || state !== "ready"} onClick={()=>beginTimer(true)}>شروع زمان آمادگی</button>}
    </>}
    {source && <audio controls preload="metadata" aria-label={"Recorded answer " + part} src={source} />}
    {state === "recording"
      ? <button onClick={stop}>توقف و ذخیره صدا</button>
      : <button disabled={disabled || state === "request" || state === "saving" || !!pending} onClick={start}>
          {source ? "ضبط جایگزین" : "ضبط پاسخ"} {part}
        </button>}
    {state === "saving" && <span role="status">در حال ذخیره صدا…</span>}
    {state === "error" && <p role="alert">{pending ? "ذخیرهٔ ضبط تأیید نشد. این فایل با بازخوانی صفحه از دست می‌رود." : "ضبط انجام نشد. دسترسی به میکروفون را بررسی کنید."}</p>}
    {pending && state==="error" && <>
      <button onClick={() => upload(pending)}>تلاش دوباره برای ذخیره صدا</button>
      <button onClick={() => {setPending(null);setState("ready");onBusy(false);}}>صرف‌نظر از ارسال دوباره</button>
    </>}
  </div>;
}

function QuestionInput({ item, value, change }: {
  item: Question; value?: string | string[]; change: (answer: string | string[]) => void;
}) {
  const selected = Array.isArray(value) ? value : [];
  return <fieldset id={"answer-"+item.id} tabIndex={-1} lang="en" dir="ltr">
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
  return <strong role="timer" className={left<=60 ? styles.urgent : undefined}>
    {left<=60 ? "دقیقهٔ آخر" : "زمان باقی‌مانده"} <bdi>{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</bdi>
  </strong>;
}

function Recovery({edits,attempt,resolve}:{edits:Recovered[];attempt:Active;resolve:(values:Answers)=>void}) {
  const [selected,setSelected] = useState(()=>new Set(edits.filter(e=>!e.conflict).map(e=>e.id)));
  const labels = new Map<string,string>();
  for (const task of attempt.current.tasks) {
    labels.set(task.id,"بخش "+task.part);
    for(const q of task.questions) labels.set(q.id,"سؤال "+q.number);
  }
  const display=(value?:string|string[]) => (Array.isArray(value)?value.join(", "):value) || "—";
  return <section className={styles.recovery} aria-label="بازیابی پاسخ‌ها">
    <h2>پاسخ‌های ذخیره‌نشده در این برگه پیدا شد</h2>
    <p>فقط پاسخ‌های انتخاب‌شده جایگزین نسخهٔ حساب می‌شوند. زمان آزمون ادامه دارد.</p>
    {edits.map(edit=><div key={edit.id}>
      <label><input type="checkbox" checked={selected.has(edit.id)} onChange={event=>{
        const next=new Set(selected);
        if(event.target.checked) next.add(edit.id); else next.delete(edit.id);
        setSelected(next);
      }}/> {labels.get(edit.id)} {edit.conflict && <strong>· نسخهٔ حساب تغییر کرده است</strong>}</label>
      <div className={styles.compare}>
        <div>نسخهٔ حساب<p dir="auto">{display(attempt.answers[edit.id])}</p></div>
        <div>نسخهٔ این برگه<p dir="auto">{display(edit.value)}</p></div>
      </div>
    </div>)}
    <button disabled={!selected.size} onClick={()=>resolve(Object.fromEntries(edits.filter(e=>selected.has(e.id)).map(e=>[e.id,e.value])))}>
      بازیابی انتخاب‌ها ({selected.size})
    </button>
    <button onClick={()=>resolve({})}>ادامه با نسخهٔ حساب</button>
  </section>;
}

function Exam({ attempt, owner, onNext, reload }: {
  attempt: Active; owner:string|null; onNext: (next: Active | Report) => void; reload: () => void;
}) {
  const section = attempt.current;
  const [answers, setAnswers] = useState(attempt.answers);
  const [revision, setRevision] = useState(attempt.revision);
  const [confirmed,setConfirmed] = useState(attempt.answers);
  const [recovery,setRecovery] = useState(()=>recoverMockDraft(attempt,owner));
  const [backupFailed,setBackupFailed] = useState(false);
  useEffect(()=>{
    if (recovery.length) return;
    const ok = writeMockDraft({...attempt,revision},owner,confirmed,answers);
    if (!ok && answers!==confirmed) setBackupFailed(true);
  },[attempt,revision,owner,answers,confirmed,recovery]);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [busyParts, setBusyParts] = useState<number[]>([]);
  const [recorded, setRecorded] = useState(attempt.recorded);
  const slots = section.tasks.flatMap(task => task.questions.length && ["reading","listening"].includes(section.skill)
    ? task.questions.map(q=>({id:q.id, part:task.part})) : [{id:task.id,part:task.part}]);
  const blanks = slots.filter(({id,part})=>{
    if(section.skill==="speaking") return !recorded.includes(part);
    const value = answers[id];
    return Array.isArray(value) ? !value.some(item=>item.trim()) : !value?.trim();
  });
  function jump(id:string) {
    const target=document.getElementById(id);
    target?.focus({preventScroll:true});
    target?.scrollIntoView({block:"start"});
  }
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
    initialKey: sending || conflict || recovery.length ? null : JSON.stringify(attempt.answers),
    contentKey: JSON.stringify(answers),
    save: async payload => {
      try {
        const result = await endooraApi<{revision: number}>(path, { method: "POST", json: payload, signal:AbortSignal.timeout(20000) });
        return {...result,answers:payload.answers};
      } catch (error) {
        // If the POST succeeded but the acknowledgement was lost, recover its revision.
        if (error instanceof EndooraApiError && error.status===409) {
          const latest = await endooraApi<Active|Report>(path,{signal:AbortSignal.timeout(15000)}).catch(()=>null);
          if (latest && "current" in latest && latest.deadline===attempt.deadline &&
              latest.current.skill===section.skill && latest.revision===payload.revision+1 &&
              Object.keys(latest.answers).length===Object.keys(payload.answers).length &&
              Object.entries(payload.answers).every(([id,v])=>JSON.stringify(v)===JSON.stringify(latest.answers[id]))) {
            return {revision:latest.revision,answers:payload.answers};
          }
        }
        failure(error);
        throw error;
      }
    },
    onSaved: result => { setRevision(result.revision); setConfirmed(result.answers); setMessage(""); },
  });
  const reconnect = useEffectEvent(()=>{ if (save.canSave) void save.retry(); });
  useEffect(()=>{
    function retry(){reconnect();}
    window.addEventListener("online",retry);
    return ()=>window.removeEventListener("online",retry);
  },[]);
  const locked = sending || conflict || recovery.length>0;
  const blocked = locked || busyParts.length > 0 || save.busy;
  async function advance() {
    if (blocked) return;
    confirmation.current?.close();
    setSending(true);
    try {
      const next = await endooraApi<Active | Report>(path, {
        method: "POST", json: { action: "advance", revision, answers }, signal:AbortSignal.timeout(30000),
      });
      clearMockDraft(attempt.id);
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
    <nav className={styles.clock} aria-label="مرور بخش">
    <Countdown attempt={attempt} expire={() => {
      clearMockDraft(attempt.id);
      if (busyParts.length) {
        setConflict(true);
        setUnsavedAudio(true);
      } else reload();
    }} />
    <span>{section.skill==="speaking" ? "ضبط ذخیره‌شده" : "پاسخ داده‌شده"} {slots.length-blanks.length} از {slots.length}</span>
    {save.state==="error" && <button className={styles.urgent} onClick={save.retry}>ذخیره نشد · تلاش دوباره</button>}
    <div>{section.tasks.map(task=><button key={task.id} onClick={()=>jump("part-"+task.id)}
      aria-label={"قسمت "+task.part+"، "+blanks.filter(b=>b.part===task.part).length+" خالی"}>{task.part}</button>)}
      <button disabled={!blanks.length} onClick={()=>jump("answer-"+blanks[0].id)}>اولین جای خالی</button>
    </div>
    </nav>
    {recovery.length>0 && <Recovery attempt={attempt} edits={recovery} resolve={values=>{
      setAnswers({...attempt.answers,...values});
      setRecovery([]);
    }}/>}
    {backupFailed && <p role="alert">نسخهٔ موقت در این مرورگر در دسترس نیست. پیش از بازخوانی، ذخیرهٔ پاسخ‌ها در حساب را بررسی کنید.</p>}
    <p lang="en" dir="ltr">{section.instructions}</p>
    {section.audio && <audio controls src={section.audio} aria-label="Listening passage"
      onError={() => setMessage("فایل شنیداری در دسترس نیست. بارگذاری مجدد را امتحان کنید.")} />}
    {section.skill === "speaking" && <p>با توقف ضبط، صدا در حساب شما برای بررسی ارزیاب ذخیره می‌شود. برای ارزیابی گفتار، صدا لازم است.</p>}
    <fieldset disabled={locked} className={styles.section}>
      <legend>پاسخ‌ها</legend>
      {section.tasks.map(task => <section key={task.id} id={"part-"+task.id} tabIndex={-1}>
        <h2 lang="en" dir="ltr">{task.title}</h2>
        {!task.pages?.length && <p lang="en" dir="ltr" style={{ whiteSpace: "pre-wrap" }}>{task.text}</p>}
        {task.audio && <audio controls preload="metadata" src={task.audio} aria-label={"Listening part " + task.part}
          onError={() => setMessage("صدای این قسمت در دسترس نیست. اتصال را بررسی کنید.")} />}
        {task.pages?.length ? <ListeningSheet task={section.skill === "writing" || section.skill === "speaking"} reading={section.skill === "reading"} pages={task.pages} title={task.title} /> : null}
        {task.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={task.image} alt={task.title} style={{ maxWidth: "100%" }} />
        )}
        {section.skill === "reading" || section.skill === "listening"
          ? task.questions.map(item => <QuestionInput key={item.id} item={item} value={answers[item.id]}
              change={value => answer(item.id, value)} />)
          : <div id={"answer-"+task.id} tabIndex={-1}>
            {task.questions.map(q => <p key={q.id} dir="ltr" lang="en">{q.prompt}</p>)}
            {section.skill === "speaking" && !unsavedAudio && <Recording attempt={attempt.id} part={task.part}
              saved={recorded.includes(task.part)} disabled={busyParts.length>0}
              onSaved={()=>setRecorded(parts=>parts.includes(task.part)?parts:[...parts,task.part])}
              onBusy={busy => setBusyParts(parts => busy ? [...parts, task.part] : parts.filter(p => p !== task.part))} />}
            <label lang="en" dir="ltr">{section.skill === "writing" ? "Writing task" : "Transcript"} {task.part}
              <textarea maxLength={20000} value={answers[task.id] ?? ""} onChange={event => answer(task.id, event.target.value)} />
            </label>
            {section.skill==="writing" && <small>تعداد واژه‌ها {String(answers[task.id]??"").match(/\b[\w'-]+\b/g)?.length??0} · حداقل {task.part===1?150:250}</small>}
          </div>}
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
      {blanks.length>0 && <p>{blanks.length} {section.skill==="speaking"?"ضبط ذخیره نشده است.":"پاسخ خالی مانده است."}</p>}
      <p>پس از تأیید، امکان تغییر پاسخ‌های این بخش وجود ندارد. پاسخ خالی امتیاز ندارد.</p>
      <button onClick={() => confirmation.current?.close()}>بازگشت</button>
      <button disabled={blocked} onClick={advance}>تأیید و ادامه</button>
    </dialog>
  </>;
}

function Results({ report }: { report: Report }) {
  const { scores } = report;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const section = document.getElementById(window.location.hash.slice(1));
    if (section instanceof HTMLDetailsElement && section.id.startsWith("review-")) {
      section.open = true;
      section.querySelector("summary")?.focus();
      section.scrollIntoView({block:"center"});
    } else heading.current?.focus();
  }, []);
  return <>
    <h1 ref={heading} tabIndex={-1}>کارنامه تمرینی</h1>
    <p lang="en" dir="ltr">{report.title}</p>
    <ScoreOverview scores={scores} />
    {(["listening", "reading"] as const).map(skill => {
      const score = scores[skill];
      return <section key={skill}>
        <h2>{skill==="listening"?"جزئیات شنیداری":"جزئیات خواندن"}</h2>
        {score.blank !== undefined && <p>{score.correct} درست، {score.total - score.correct - score.blank} نادرست و {score.blank} بی‌پاسخ</p>}
        {score.parts?.map(row => <p key={row.part}>بخش {row.part} · {row.correct} درست از {row.total} سؤال و {row.blank} بی‌پاسخ</p>)}
      </section>;
    })}
    {scores.overall !== undefined && <>
      {scores.rubric && <details>
        <summary>جزئیات ارزیابی نگارش و گفتار</summary>
        <p>در نمرهٔ نگارش، وزن تسک دوم دو برابر تسک اول است. هر چهار معیار در هر تسک و در گفتار وزن برابر دارند.</p>
        {Object.entries(scores.rubric).map(([part, criteria]) => <section key={part} lang="en" dir="ltr">
          <h3>{part === "task1" ? "Writing Task 1" : part === "task2" ? "Writing Task 2" : "Speaking"}</h3>
          {Object.entries(criteria).map(([label, band]) => <p key={label}>{label} · {band}</p>)}
        </section>)}
      </details>}
      <p dir="auto">{report.feedback}</p>
    </>}
    {report.sections.map(section => <details key={section.skill} id={"review-"+section.skill}>
      <summary lang="en">{section.skill}</summary>
      {section.skill==="listening" && section.audio && <audio controls preload="none" src={section.audio} aria-label="مرور فایل شنیداری"/>}
      {(section.skill === "writing" || section.skill === "speaking") &&
        section.tasks.length === (section.skill === "writing" ? 2 : 3) && <>
        <p>بازخورد زیر تمرینی است و نمرهٔ ارزیاب را تغییر نمی‌دهد.</p>
        <Feedback key={report.id} skill={section.skill} general={report.general} editTranscript={section.skill==="speaking"}
          texts={section.tasks.map(task=>String(report.answers[section.skill]?.[task.id] ?? ""))}
          prompts={section.tasks.map(task=>task.text || task.title)}
          durations={section.tasks.map(()=>0)}
          urls={section.skill==="speaking" ? section.tasks.map(task=>report.recorded.includes(task.part)
            ? "/backend/api/ielts/mocks/"+report.id+"/audio/"+task.part+"/" : "") : undefined} />
      </>}
      {section.tasks.map(task => {
        const answers = report.answers[section.skill] ?? {};
        return <div key={task.id} lang="en" dir="ltr">
          <h3>{task.title}</h3>
          {section.skill==="listening" && task.audio && <audio controls preload="none" src={task.audio} aria-label={"مرور فایل شنیداری بخش "+task.part}/>}
            {task.pages?.length ? <ListeningSheet reading={section.skill==="reading"}
              task={section.skill==="writing" || section.skill==="speaking"} pages={task.pages} title={task.title} /> : null}
          {task.questions.map(q => <p key={q.id}>{q.number}. {q.prompt} · {String(answers[q.id] ?? "—")}</p>)}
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

function watchAccount(refresh:()=>void) {
  window.addEventListener("storage", refresh);
  window.addEventListener("endoora:auth-user-changed", refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener("endoora:auth-user-changed", refresh);
  };
}

export function FullMock() {
  const id = useSearchParams().get("attempt");
  const owner = useSyncExternalStore(watchAccount, getActiveUserId, () => null);
  return <MockPage key={JSON.stringify([owner,id])} id={id} owner={owner} />;
}

function MockPage({ id, owner }: { id: string | null; owner:string|null }) {
  const router = useRouter();
  const [data, setData] = useState<Catalog | Active | Report | null>(null);
  const [error, setError] = useState("");
  const [authRequired, setAuthRequired] = useState(false);
  const [starting, setStarting] = useState(false);
  const [needsCredit, setNeedsCredit] = useState(false);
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
      .then(value => {
        if (controller.signal.aborted) return;
        if ("scores" in value) clearMockDraft(value.id);
        setData(value);
      })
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
    setNeedsCredit(false);
    try {
      const attempt = await endooraApi<Base>(base, { method: "POST", json: { test } });
      router.push("/ielts/mock?attempt=" + attempt.id);
    } catch (err) {
      setStarting(false);
      if (err instanceof EndooraApiError && (err.status === 401 || err.status === 403)) {
        setAuthRequired(true);
      } else if (err instanceof EndooraApiError && err.status === 402) {
        setNeedsCredit(true);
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
            {data.history.some(h=>h.finished) && <MockProgress history={data.history}/>}
            {data.history.length>0 && <details open>
              <summary>آزمون‌ها و کارنامه‌های من ({data.history.length})</summary>
              {data.history.map(attempt => <p key={attempt.id}>
                <Link href={"/ielts/mock?attempt=" + attempt.id}>
                  <bdi>{attempt.title}</bdi> · {new Date(attempt.started).toLocaleString("fa-IR")} ·
                  {attempt.finished ? attempt.reviewed ? " کارنامه" : " در انتظار بررسی" : " ادامه"}
                </Link>
              </p>)}
            </details>}
            <p>شنیداری، خواندن، نگارش و گفتار به‌ترتیب اجرا می‌شوند. زمان در صورت بستن صفحه ادامه دارد. نگارش و گفتار را ارزیاب بررسی می‌کند.</p>
            {!data.tests.length && <p>پس از تأیید محتوای هر چهار بخش، آزمون اینجا نمایش داده می‌شود.</p>}
            {data.tests.map(test => <div key={test.id}>
              <bdi>{test.title}</bdi> · {test.minutes} دقیقه
              <button disabled={starting} onClick={() => start(test.id)}>شروع یا ادامه آزمون</button>
            </div>)}
            {needsCredit && <p role="alert">
              برای شروع آزمون جدید به اشتراک IELTS Pro یا اعتبار ماک نیاز دارید.{" "}
              <Link href="/pricing?tab=ielts">مشاهدهٔ طرح‌های آیلتس</Link>
            </p>}
            <Link href="/ielts">تمرین‌های آیلتس</Link>
          </> : "current" in data ? <Exam key={data.id+data.current.skill} attempt={data} owner={owner} onNext={setData} reload={reload} />
            : <Results report={data} />}
      </main>
    </PublicShell>
  );
}
