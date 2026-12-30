import { useLayoutEffect, useRef, useState } from "react";
import { PaperText, type AnswerPanel } from "./PaperText";
import styles from "./listening-sheet.module.css";

export function ListeningSheet({ pages, title, reading = false, task = false, fields }: { fields?: AnswerPanel;  pages: string[]; title: string; reading?: boolean; task?: boolean }) {
  const panel = useRef<HTMLDivElement>(null);
  const [interactive, setInteractive] = useState(false);
  const [zoom, setZoom] = useState(false);
  const position = useRef(0);
  function toggleZoom() {
    const node = panel.current;
    position.current = node?.scrollHeight ? node.scrollTop / node.scrollHeight : 0;
    setZoom(value => !value);
  }
  useLayoutEffect(() => {
    const node = panel.current;
    if (node) node.scrollTo({ top: position.current * node.scrollHeight, left: 0 });
  }, [zoom]);
  const [failed, setFailed] = useState(false);
  return <div dir="ltr" className={styles.sheet}>
    <div className={styles.toolbar}>
      <strong>{title}</strong>
      {reading && <div className={styles.nav} role="group" aria-label="Go to page">
        {pages.map((url, i) => <button key={url} type="button" aria-label={"Page " + (i + 1)}
          onClick={() => {
            const container = panel.current;
            if (container) container.scrollTo({ top: (container.children[i] as HTMLElement).offsetTop, left: 0 });
          }}>{i + 1}</button>)}
      </div>}
      {!task && <button type="button" aria-pressed={interactive} onClick={() => setInteractive(value => !value)}>
        {interactive ? "Original" : "Select & annotate"}
      </button>}
      <button type="button" onClick={toggleZoom} aria-pressed={zoom}>
        {zoom ? "Fit width" : "Zoom in"}
      </button>
    </div>
    {interactive && <small dir="rtl">متن را برای یادداشت انتخاب کنید. جای شماره‌ها و متن تشخیص‌داده‌شده تقریبی است. تصویر کتاب ملاک است.</small>}
    {failed && <p role="alert" dir="rtl">صفحهٔ سؤال بارگیری نشد. اتصال را بررسی کنید و دوباره صفحه را باز کنید.</p>}
    <div ref={panel} className={styles.pages} tabIndex={0} role="region" aria-label={task ? "Task sheet" : reading ? "Reading question sheet" : "Listening question sheet"}>
      {pages.map((url, i) => (
        <div key={url} className={styles.page} style={{width: zoom ? "max(165%, 740px)" : "100%"}}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt={title + " · question sheet " + (i + 1)}
            src={url} onError={() => setFailed(true)} />
          {interactive && <PaperText url={url} fields={fields} />}
        </div>
      ))}
    </div>
  </div>;
}
