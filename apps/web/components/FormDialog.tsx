"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

export function FormDialog({ children, close, title }: { children: ReactNode; close: () => void; title: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const trigger = document.activeElement;
    const dialog = ref.current!;
    dialog.showModal();
    return () => {
      dialog.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
    };
  }, []);
  return <dialog ref={ref} aria-label={title} onCancel={event => { event.preventDefault(); close(); }}
    style={{ margin: 'auto', padding: 0, border: 0, background: "transparent", maxWidth: "96vw", maxHeight: "94dvh" }}>
    {children}
  </dialog>;
}
