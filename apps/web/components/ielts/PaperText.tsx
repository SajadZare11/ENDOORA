import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import { scopedLocalStorage } from "@/lib/client-storage";
import type { IeltsQuestion } from "@endoora/contracts";
import styles from "./listening-sheet.module.css";

type Box = [string, number, number, number, number];
type Layout = { width: number; height: number; lines: Box[][] };
type Mark = { first: number; last: number; text: string; note: string };
export type AnswerPanel = {
  questions: IeltsQuestion[];
  answers: Record<number, string | string[]>;
  change: (n: number, value: string) => void;
};

export function PaperText({url, fields}: {url: string; fields?: AnswerPanel}) {
  const [layout, setLayout] = useState<Layout>();
  const [failed, setFailed] = useState(false);
  const [selection, select] = useState<Mark>();
  const [marks, setMarks] = useState<Mark[]>(() => {
    try { return JSON.parse(scopedLocalStorage.getItem("paper-notes:" + url) || "[]"); }
    catch { return []; }
  });
  const [editing, edit] = useState<number>();
  const [warning, warn] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    const name = url.split("/").pop()?.replace(".webp", ".json");
    fetch("/ielts-papers/layout/" + name, {signal: controller.signal})
      .then(r => { if (!r.ok) throw Error(); return r.json(); })
      .then(data => { if (!controller.signal.aborted) setLayout(data); })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [url]);
  function save(next: Mark[]) {
    setMarks(next);
    const key = "paper-notes:" + url;
    try {
      scopedLocalStorage.setItem(key, JSON.stringify(next));
      warn(scopedLocalStorage.getItem(key) !== JSON.stringify(next));
    } catch { warn(true); }
    select(undefined);
    window.getSelection()?.removeAllRanges();
  }
  if (failed) return <small dir="rtl">انتخاب متن در این صفحه در دسترس نیست.</small>;
  if (!layout) return null;
  const {width, height, lines} = layout;
  const words = lines.flat();
  function capture() {
    const range = window.getSelection();
    if (!range || range.isCollapsed) return;
    const wordElement = (node: Node | null) =>
      (node instanceof Element ? node : node?.parentElement)?.closest<HTMLElement>("[data-word]");
    const first = wordElement(range.anchorNode);
    const last = wordElement(range.focusNode);
    if (first?.dataset.page !== url || last?.dataset.page !== url) return;
    const [a,b] = [Number(first.dataset.word), Number(last.dataset.word)].sort((x,y) => x-y);
    select({first:a,last:b,text:words.slice(a,b+1).map(w=>w[0]).join(" "),note:""});
  }
  const anchors = new Map<number,Box>();
  if (fields) {
    const valid = new Set(fields.questions.map(q=>q.question_number));
    for (const line of lines) {
      if (/\btest\b|questions|part\s*\d|section\s*\d|passage\s*\d|minutes|boxes|pages/i.test(line.map(w=>w[0]).join(" "))) continue;
      for (const word of line) {
        if (!/^\d{1,2}[.)]?$/.test(word[0])) continue;
        const n = parseInt(word[0]);
        if (valid.has(n) && word[2] > height*.10 && word[2] < height*.93 &&
          (word[1]<width*.28 || line.length<=2) && !anchors.has(n)) anchors.set(n,word);
      }
    }
  }
  return <>
    <div className={styles.layer} onPointerUp={capture} onTouchEnd={() => setTimeout(capture, 150)}>
      {words.map(([word,x,y,w,h],i)=>{
        const mark = marks.find(m=>m.first<=i && m.last>=i);
        return <span key={i} data-page={url} data-word={i} title={mark?.note}
          className={mark ? styles.mark : undefined}
          style={{left:x/width*100+"%",top:y/height*100+"%",width:w/width*100+"%",height:h/height*100+"%",fontSize:h/width*100+"cqw"}}
          onClick={()=> { if(mark) select(mark); }}>{word} </span>;
      })}
    </div>
    {fields && Array.from(anchors, ([n,box]) => <button key={n} type="button" className={styles.anchor}
      aria-label={"Enter answer " + n} data-filled={!!fields.answers[n]}
      style={{top:(box[2]+box[4]/2)/height*100+"%",left:box[1]/width*100+"%"}}
      onClick={()=>edit(n)}>{n}</button>)}
    {editing && fields && createPortal(<div className={styles.editor} dir="ltr">
      <label>Question {editing} <input autoFocus maxLength={500} value={String(fields.answers[editing] ?? "")}
        onKeyDown={event=>{if (event.key==="Enter" || event.key==="Escape") edit(undefined);}}
        onChange={event=>fields.change(editing,event.target.value)}/></label>
      <button type="button" onClick={()=>edit(undefined)}>Done</button>
    </div>, document.body)}
    {selection && createPortal(<div className={styles.editor} dir="ltr">
      <span>{selection.text.slice(0,100)}</span>
      <input placeholder="Add a note" aria-label="Note" dir="auto" maxLength={400} value={selection.note}
        onChange={e=>select({...selection,note:e.target.value})}/>
      <button type="button" onClick={()=>save([...marks.filter(m=>m.last<selection.first || m.first>selection.last),selection])}>Highlight</button>
      <button type="button" onClick={()=>save(marks.filter(m=>m.last<selection.first || m.first>selection.last))}>Remove</button>
      <button type="button" onClick={()=>select(undefined)}>Close</button>
    </div>, document.body)}
    {warning && <span role="alert">یادداشت ذخیره نشد.</span>}
  </>;
}
