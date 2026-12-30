"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ui from "./persian-exercises.module.css";

const modes = [
  ["/pronunciation", "تمرین تلفظ"],
  ["/roleplay", "مکالمه روزمره"],
  ["/voice", "تمرین آزاد"],
  ["/voice?review=1", "بررسی تلفظ"],
];

export function PersianSpeaking({ review = false }: { review?: boolean }) {
  const path = usePathname();
  return <>
    <header className={ui.heading}><h1>مکالمه و تلفظ</h1><Link href="/learn">بازگشت به یادگیری</Link></header>
    <nav className={ui.tabs} aria-label="تمرین‌های گفتاری">
      {modes.map(([href,label]) => <Link className={ui.tab} key={href} href={href}
        aria-current={href === (review ? "/voice?review=1" : path) ? "page" : undefined}>{label}</Link>)}
    </nav>
  </>;
}
