import { useState } from "react";
import { endooraFetch } from "@/lib/endoora-api";
import styles from "./study.module.css";

class AnalysisExpired extends Error {}

async function awaitAnalysis(initial:Response) {
  if (initial.status!==202) return initial;
  const {job}=await initial.json();
  if (typeof job!=="string" || !/^[a-f0-9-]{36}$/.test(job)) throw Error();
  for (let n=0;n<115;n++){
    await new Promise(resolve=>setTimeout(resolve,n<3 ? 1500 : 5000));
    const response=await endooraFetch("/api/ielts/skill-feedback/"+job+"/");
    if (response.status===404) throw new AnalysisExpired();
    if(response.status!==202) return response;
  }
  throw Error();
}

type Issue = { snippet:string; explanation_fa?:string; explanation_en?:string; suggestion?:string; task?:number };
type Review = {kind:string; check:string; hints:string[]; excerpt:string};
type Part = { annotations?:Issue[]; band?:number; ta?:number; tr?:number; cc?:number; lr?:number; gra?:number;
  metadata?:{paragraphs:number;word_count:number;review?:Review}; word_count?:number; duration_seconds?:number; wpm?:number; hesitation_count?:number };
type Report = {band:number|null; criteria?:Record<string,number>; parts:Part[]; advice:string[]; annotations?:Issue[]};
type Request = {skill:"writing"|"speaking"; texts:string[]; prompts:string[]; durations:number[]; general?:boolean};

type Acoustic = { token:string; score:number; duration:number; phones:number; matched:number;
  prosody?:{pitch_span:number|null;long_gaps:number;words_per_run:number;emphasis?:{word:string;at:number;db:number}};
  pauses:number; coverage:number[][]; weak:{word:string;ipa:string;at:number;sounds:string[]}[] };
type CheckedClip = {url:string; text:string; accent:string; result:Acoustic};

function SoundEvidence({score,accent}:{score:number; accent:string}) {
  const [range,count,within] = score<70 ? ["زیر ۷۰",56,22] :
    score<80 ? ["از ۷۰ تا کمتر از ۸۰",65,33] : ["۸۰ یا بیشتر",62,50];
  return <details>
    <summary>امتیاز آوایی را چطور بخوانم؟</summary>
    {accent==="en-US" ? <p>در بررسی خواندن جمله با مرجع آمریکایی، ابزار به {count} نمونه امتیاز {range} داد.
      در {within} مورد، اختلاف با ارزیابی انسانی حداکثر ۱۰ امتیاز بود.</p> :
      <p>بررسی جداگانه با مرجع آمریکایی انجام شده است. برای مرجع بریتانیایی هنوز مقایسهٔ مستقلی نداریم.</p>}
    <p>این مقایسه مربوط به خواندن جمله است. برای مرور گفتار آزاد، به واژه‌های مشخص‌شده گوش بده و آن‌ها را در جمله‌ای تازه تکرار کن.</p>
  </details>;
}

function repeatedSounds(clips:(CheckedClip|undefined)[]) {
  const evidence = new Map<string,{words:Set<string>; parts:Set<number>}>();
  clips.forEach((clip,index)=>{
    for (const word of clip?.result.weak??[]) {
      for (const sound of word.sounds) {
        const found = evidence.get(sound)??{words:new Set<string>(),parts:new Set<number>()};
        found.words.add(word.word.toLowerCase());
        found.parts.add(index+1);
        evidence.set(sound,found);
      }
    }
  });
  return [...evidence].filter(([,row])=>row.words.size>=2 && row.parts.size>=2)
    .sort((a,b)=>b[1].parts.size-a[1].parts.size || b[1].words.size-a[1].words.size).slice(0,3);
}

const speakingLabels:Record<string,string> = {
  fc:"روانی و انسجام",lr:"دامنهٔ واژگان",gra:"دستور زبان",pr:"تلفظ تخمینی از نمونهٔ ضبط"
};

const examples:Record<string,string[]> = {
  essay:["Later buses would help shift workers get home.",
    "Extending the last bus by an hour would give hospital staff a cheaper alternative to taxis.",
    "A later bus would help staff on evening shifts, provided its departure times matched the hospital’s handovers."],
  chart:["Bus use rose faster than rail use.",
    "Bus journeys doubled, while rail journeys increased by a quarter.",
    "Although bus journeys doubled from 20 to 40 million, they still fell short of the 50 million made by rail."],
  map:["The market will move to the river.",
    "The market will move from the town square to the riverbank.",
    "Relocating the market to the riverbank will leave the square free for the proposed pedestrian zone."],
  process:["The beans are dried and then weighed.",
    "Once dry, the beans are weighed and divided into batches.",
    "Only after the beans have dried are they weighed, sorted into batches and sent for roasting."],
  letter:["Could you change my booking to Friday?",
    "Could you move my booking to Friday, as my train has been cancelled?",
    "My train has been cancelled, so I would be grateful if you could move my booking to Friday or, failing that, Saturday morning."],
  speaking:["I tend to study early because it’s quiet.",
    "I get more done before breakfast, when the rest of the house is still asleep.",
    "I used to be a night owl, but since moving into a shared flat I’ve found that the hour before breakfast is the only time I can really concentrate."]
};

function Examples({kind}:{kind:string}) {
  if(!Object.hasOwn(examples,kind)) return null;
  return <details>
    <summary>تمرین بازنویسی برای هدف‌های ۷، ۸ و ۹</summary>
    <small>مثال‌ها ساختگی و مستقل از سؤال شما هستند. نمرهٔ رسمی به یک جمله تعلق نمی‌گیرد.</small>
    {examples[kind].map((line,i)=><div key={line}>
      <strong>هدف {7+i} · {["بیان روشن","افزودن جزئیات دقیق","پیوند طبیعی جزئیات"][i]}</strong>
      <p dir="ltr" lang="en">{line}</p>
    </div>)}
  </details>;
}

function AudioPanel({urls,texts,accent,changeAccent,clips,save,disabled}:{
  urls:string[];texts:string[];accent:string;changeAccent:(value:string)=>void;
  clips:(CheckedClip|undefined)[];save:(index:number,clip:CheckedClip)=>void;disabled:boolean;
}) {
  const [analysing,setAnalysing] = useState<number>();
  const [problem,setProblem] = useState("");
  const [consent,setConsent] = useState(false);
  const recurring = repeatedSounds(clips);
  async function check(i:number) {
    const url = urls[i], text = texts[i];
    setAnalysing(i);
    setProblem("");
    try {
      const file = await fetch(url,{credentials:"same-origin",cache:"no-store"});
      if (!file.ok) throw Error();
      const body = new FormData();
      body.append("audio",await file.blob(),"recording");
      body.append("transcript",text);
      body.append("part",String(i+1));
      body.append("accent",accent);
      const response = await awaitAnalysis(await endooraFetch("/api/ielts/skill-pronunciation/?background=1",{method:"POST",body}));
      const result = await response.json();
      if (!response.ok) {
        setProblem(result.detail ?? result.audio?.[0] ?? result.transcript?.[0] ?? "تحلیل صدا انجام نشد.");
        return;
      }
      save(i,{url,text,accent,result});
    } catch (problem) {
      setProblem(problem instanceof AnalysisExpired
        ? "نتیجهٔ موقت در دسترس نیست. برای ارسال دوبارهٔ همین ضبط، دکمهٔ تحلیل تلفظ این بخش را بزنید."
        : "ارتباط با تحلیلگر صوت برقرار نشد. دوباره تلاش کنید.");
    }
    finally { setAnalysing(undefined); }
  }
  return <div>
    <details>
      <summary>ارزیابی تلفظ با ضبط سه بخش · {clips.filter(Boolean).length} از ۳</summary>
      <p>متن دقیق هر ضبط را وارد کنید. برای هر بخش، تطابق متن با صدا و حداکثر سه قطعه از ضبط بررسی می‌شوند. درصد تطابق، نمرهٔ تلفظ نیست.</p>
      <label>تلفظ مرجع <select value={accent} disabled={analysing!==undefined} onChange={e=>changeAccent(e.target.value)}>
        <option value="en-GB">British English</option><option value="en-US">American English</option>
      </select></label>
      <p><label><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} />
        {" "}برای تحلیل موقت، ارسال متن و صدای بخش انتخابی به سرور ایندورا را می‌پذیرم.</label></p>
      {urls.map((url,i)=>{
        const part = clips[i]?.result;
        return <div key={i}>
          <button type="button" disabled={!consent || disabled || analysing!==undefined || !url || !texts[i].trim()}
            onClick={()=>check(i)}>{analysing===i ? "در حال تحلیل صدا…" : "تحلیل تلفظ بخش "+(i+1)}</button>
          {!url ? "ابتدا صدا را ضبط کنید." : !texts[i].trim() ? "متن ضبط را وارد کنید." : null}
          {part && <div>
            <p>تطابق با متن {part.matched}٪ · {part.phones} واج · {part.pauses} مکث احتمالی · امتیاز آوایی {part.score} از ۱۰۰</p>
            <small>مدل در بعضی نمونه‌ها به تلفظ ضعیف امتیاز بالایی داده است. برای تشخیص مشکل، ضبط را با واژه‌های مشخص‌شده بازشنوی کنید.</small>
            <SoundEvidence score={part.score} accent={accent}/>
            {part.prosody && <div>
              <p>میانگین {part.prosody.words_per_run} واژه بین مکث‌ها · {part.prosody.long_gaps} فاصلهٔ دست‌کم ۱٫۲ ثانیه‌ای</p>
              {part.prosody.pitch_span != null && <p>دامنهٔ معمول زیر و بمی صدا {part.prosody.pitch_span} نیم‌پرده</p>}
              {part.prosody.emphasis && <p>در ثانیهٔ {part.prosody.emphasis.at} واژهٔ <bdi>{part.prosody.emphasis.word}</bdi> حدود {part.prosody.emphasis.db} دسی‌بل بلندتر از میانهٔ واژه‌هاست. آیا قصد داشتید روی آن تأکید کنید؟</p>}
              <small>ریتم و آهنگ جمله را بازشنوی کنید. این اندازه‌ها برای تمرین‌اند و درستی تکیه را تعیین نمی‌کنند.</small>
            </div>}
            <small>قطعه‌های بررسی‌شده به ثانیه <bdi>{part.coverage.map(([a,b])=>a+"–"+b).join("، ")}</bdi></small>
            {part.weak.length>0 && <p>این واژه‌ها را دوباره گوش کنید. تفاوت لهجه یا نویز می‌تواند علت اختلاف باشد.</p>}
            {part.weak.map((w,j)=><button type="button" key={j} dir="ltr" onClick={e=>{
              const player=e.currentTarget.parentElement?.querySelector("audio");
              if(player){player.currentTime=Math.max(0,w.at-.35);void player.play().catch(()=>setProblem("پخش ضبط انجام نشد."));}
            }}>{w.word} {w.ipa} · {w.sounds.join(" ")} · {w.at}s</button>)}
            <audio src={url} controls preload="metadata" aria-label={"بازشنوی بخش "+(i+1)} />
          </div>}
        </div>;
      })}
      {recurring.length>0 && <section aria-label="تمرین آواهای تکراری" role="region">
        <strong>تمرین آواهای تکراری</strong>
        {recurring.map(([sound,row])=><p key={sound}>
          <bdi>/{sound}/</bdi> · بخش‌های {[...row.parts].join(" و ")} · <bdi>{[...row.words].slice(0,4).join(", ")}</bdi>
        </p>)}
        <p>این آواها در چند واژه و چند ضبط برای بازشنوی مشخص شده‌اند. واژه‌های بالا را در بخش مربوط پخش کن، سپس آن‌ها را در یک جملهٔ تازه ضبط کن. تفاوت لهجه یا نویز هم می‌تواند باعث این علامت‌ها شود.</p>
      </section>}
      <small>پس از تحلیل، «بررسی پاسخ فعلی» را بزنید. نتیجهٔ صوت دو ساعت اعتبار دارد. تغییر متن، صدا یا مرجع تلفظ نیاز به تحلیل دوباره دارد.</small>
      {problem && <p role="alert">{problem}</p>}
    </details>
  </div>;
}

export function Feedback({urls=[],editTranscript=false,...original}:Request & {urls?:string[];editTranscript?:boolean}) {
  const [edits,setEdits]=useState<Record<number,string>>({});
  const request = editTranscript ? {...original, texts:original.texts.map((text,i)=>edits[i] ?? text)} : original;
  const [accent,setAccent]=useState("en-GB");
  const [saved,store]=useState<Record<number,CheckedClip>>({});
  const clips=urls.map((url,i)=>{
    const clip=saved[i];
    return clip && clip.url===url && clip.text===request.texts[i] && clip.accent===accent ? clip : undefined;
  });
  const evidence=clips.map(clip=>clip?.result.token ?? "");
  const [result,setResult] = useState<{source:string; report:Report}>();
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const source = JSON.stringify([request.skill,request.texts,request.prompts,request.general,evidence,
    request.skill==="speaking" ? request.durations : null]);
  const report = result?.source === source ? result.report : null;
  const writing = request.skill === "writing";
  async function review(){
    setBusy(true);
    setError("");
    try {
      const response = await awaitAnalysis(await endooraFetch("/api/ielts/skill-feedback/?background=1",{method:"POST",
        json:evidence.length ? {...request,evidence} : request}));
      if (!response.ok) {
        setError(response.status===429 ? "تحلیلگر مشغول است یا تعداد درخواست‌ها زیاد بوده است. کمی بعد دوباره تلاش کنید." :
          response.status===503 ? "سرویس تحلیل فعلاً در دسترس نیست." :
          response.status===400 ? "طول پاسخ هر بخش باید حداکثر ۸۵۰۰ نویسه باشد. متن‌ها را بررسی کنید." :
          "بررسی انجام نشد. اتصال و وضعیت ورود را بررسی کنید و دوباره تلاش کنید.");
        return;
      }
      const data:Report = await response.json();
      setResult({source,report:data});
    } catch (problem) {
      setError(problem instanceof AnalysisExpired
        ? "نتیجهٔ موقت در دسترس نیست. برای تحلیل دوباره، «بررسی پاسخ فعلی» را بزنید."
        : "نتیجه دریافت نشد. اتصال را بررسی کنید و دوباره تلاش کنید.");
    }
    finally { setBusy(false); }
  }
  return <section className={styles.card} dir="rtl" aria-label="بازخورد تمرینی">
    {editTranscript && <details>
      <summary>تکمیل متن ضبط‌ها برای بازخورد تمرینی</summary>
      <p>تغییرات فقط برای همین تحلیل است. پاسخ ثبت‌شدهٔ آزمون تغییر نمی‌کند.</p>
      {request.texts.map((text,i)=><div key={i}>
        {urls[i] && <audio src={urls[i]} controls preload="none" aria-label={"شنیدن بخش "+(i+1)} />}
        <label>متن بخش {i+1}<textarea dir="ltr" lang="en" rows={4} maxLength={8500} value={text}
          onChange={event=>{const value=event.target.value;setEdits(prev=>({...prev,[i]:value}));}} />
        </label>
      </div>)}
    </details>}
    {!writing && <AudioPanel urls={urls} texts={request.texts} accent={accent} changeAccent={setAccent}
      disabled={busy} clips={clips} save={(i,clip)=>store(prev=>({...prev,[i]:clip}))}/>}
    <button type="button" disabled={busy || !request.texts.some(t=>t.trim())} onClick={review}>
      {busy ? "در حال بررسی…" : "بررسی پاسخ فعلی"}
    </button>
    <small>{writing ? "برآورد تمرینی براساس متن هر دو تسک است. وزن تسک دوم دو برابر است. درستی ارقام نمودار را با تصویر تطبیق دهید." :
      "برای برآورد تمرینی هر سه ضبط لازم است. امتیاز آوایی با نمونه‌های خواندن جمله مقایسه شده است. تبدیل آن به باند تلفظ آیلتس هنوز با نمرهٔ مستقل ممتحن تأیید نشده است."}</small>
    {error && <p role="alert">{error}</p>}
    {report && <div aria-live="polite">
      <strong>{report.band == null ? "نمونه برای باند کامل کافی نیست." :
        (writing ? "باند تخمینی نگارش " : "باند تخمینی گفتار ")+report.band}</strong>
      {report.band != null && <details>
        <summary>این برآورد چقدر دقیق است؟</summary>
        {writing ? <p>در بررسی جداگانهٔ چهار پاسخ آکادمیک، نمرهٔ سه پاسخ با نظر ممتحن یکسان بود. برای یک پاسخ کوتاه، ابزار ۵ و ممتحن ۴ داد. این مقایسه برای تک‌تک تسک‌ها انجام شد و دقت نمرهٔ کل یا نامهٔ جنرال را مشخص نمی‌کند.</p>
          : <p>در ۱۸۳ ضبط از ۶۱ گوینده، میانگین اختلاف مطلق امتیاز آوایی با نظر ارزیابان حدود ۱۱ از ۱۰۰ بود. در ۲۴ ضبط از ۱۲ گوینده که کمتر از ۶۰ گرفته بودند، ابزار به‌طور میانگین ۲۳ امتیاز بالاتر داد. این بررسی مربوط به خواندن جمله با مرجع آمریکایی است. دقت باند مصاحبهٔ کامل هنوز مشخص نیست.</p>}
      </details>}
      {report.criteria && <div className={styles.grid}>{Object.entries(report.criteria).map(([key,score])=>
        <div key={key}>{speakingLabels[key]} <b>{score}</b><progress max={9} value={score}/></div>)}</div>}
      <div className={styles.grid}>{report.parts.map((part,i)=><div key={i}>
        <strong>{writing ? "تسک " : "بخش "}{i+1}</strong>
        {writing ? part.band != null ? <>
          <strong>برآورد تسک {part.band}</strong>
          <p>{part.metadata?.word_count} واژه در {part.metadata?.paragraphs} پاراگراف</p>
          {Object.entries({[i ? "پاسخ به سؤال" : "انجام تکلیف"]:part.ta ?? part.tr, "انسجام":part.cc,
            "دامنهٔ واژگان":part.lr, "دستور زبان":part.gra}).map(([label,n])=>
              <div key={label}>{label} <b>{n}</b><progress max={9} value={n ?? 0} /></div>)}
        </> : <p>{part.metadata?.word_count ?? 0} واژه · شواهد کافی برای نمرهٔ تسک وجود ندارد.</p> : <p>{part.word_count} واژه · {part.duration_seconds ? part.wpm + " واژه در دقیقه" : "زمان ثبت نشده"} · {part.hesitation_count} نشانگر تردید در متن</p>}
        {part.metadata?.review && <>
          {part.metadata.review.hints.map(hint=><p key={hint}>{hint}</p>)}
          {part.metadata.review.excerpt && <p dir="ltr" lang="en"><mark>{part.metadata.review.excerpt}</mark></p>}
          {part.metadata.review.check && <div><strong>این نکته را با پاسخ خود مقایسه کنید</strong>
            <p dir="ltr" lang="en">{part.metadata.review.check}</p></div>}
          <Examples kind={part.metadata.review.kind}/>
        </>}
      </div>)}</div>
      {report.advice.map((a,i)=><p key={i}>{a}</p>)}
      {!writing && <Examples kind="speaking"/>}
      {(report.annotations ?? report.parts.flatMap(p=>p.annotations ?? [])).map((issue,i)=>
        <div key={i}><p dir="ltr"><mark>{issue.snippet}</mark> {issue.suggestion && " → " + issue.suggestion}</p>
          <p dir="auto">{issue.explanation_fa || issue.explanation_en}</p></div>)}
    </div>}
  </section>;
}

export function VoiceReview({url}:{url:string}) {
  const [message,show] = useState("");
  const [busy,setBusy] = useState(false);
  async function analyse(){
    setBusy(true);
    let context:AudioContext|undefined;
    try {
      context = new AudioContext();
      const response = await fetch(url,{credentials:"same-origin"});
      if (!response.ok) throw Error();
      const buffer = await context.decodeAudioData(await response.arrayBuffer());
      const signal = buffer.getChannelData(0);
      const step = Math.round(buffer.sampleRate*.025);
      const energy:number[]=[];
      let peak=0;
      for(let i=0;i<signal.length;i+=step){
        let sum=0;
        for(let j=i;j<Math.min(i+step,signal.length);j++) sum+=signal[j]**2;
        const rms=Math.sqrt(sum/step);
        energy.push(rms);
        peak=Math.max(peak,rms);
      }
      const threshold=Math.max(.005,peak*.06);
      let pauses=0, silence=0, active=0;
      for(const value of energy){
        if(value<threshold){silence++;continue;}
        if(active && silence>=24) pauses++;
        silence=0;
        active++;
      }
      show(active<20 ? "صدا بسیار کم است. میکروفن را بررسی کنید." :
        "مدت ضبط " + Math.round(buffer.duration) + " ثانیه، سهم صدای بالاتر از آستانه " +
        Math.round(100*active/energy.length) + "٪ و تعداد مکث‌های احتمالی بالای ۰٫۶ ثانیه " + pauses +
        " است. نویز محیط بر این اندازه‌گیری اثر می‌گذارد.");
    } catch { show("این فایل در مرورگر قابل تحلیل نیست."); }
    finally { if (context) void context.close(); setBusy(false); }
  }
  return <div className={styles.card}><button type="button" disabled={busy} onClick={analyse}>تحلیل مکث از روی صوت</button>
    <span role="status">{message}</span></div>;
}
