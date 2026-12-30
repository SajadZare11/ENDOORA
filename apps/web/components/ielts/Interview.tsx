import { useEffect, useState } from "react";
import styles from "./study.module.css";

export function Interview({part, prompts, recording}: {part:number; prompts:string[]; recording:boolean}) {
  const [index, setIndex] = useState(0);
  const [error,setError] = useState(false);
  useEffect(() => () => { window.speechSynthesis?.cancel(); }, [recording]);
  const questions = part===2 ? [prompts.join(". ")] : prompts;
  function play(position: number) {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { setError(true); return; }
    setIndex(position);
    window.speechSynthesis.cancel();
    const text = questions[position].replaceAll("[","").replaceAll("]","").replaceAll("Why/Why not","Why or why not");
    const voice = new SpeechSynthesisUtterance(text);
    voice.lang = "en-GB";
    voice.rate = .94;
    voice.onerror = e => { if (!["interrupted","canceled"].includes(e.error)) setError(true); };
    window.speechSynthesis.speak(voice);
  }
  return <section className={styles.card}>
    <strong>تمرین با صدای ممتحن · {index+1} از {questions.length}</strong>
    <p lang="en" dir="ltr">{questions[index]}</p>
    <button type="button" disabled={recording} onClick={()=>play(index)}>پخش سؤال</button>
    <button type="button" disabled={recording || !index} onClick={()=>play(index-1)}>قبلی</button>
    <button type="button" disabled={recording || index+1>=questions.length} onClick={()=>play(index+1)}>بعدی</button>
    {error && <p role="status">صدای انگلیسی مرورگر در دسترس نیست.</p>}
  </section>;
}
