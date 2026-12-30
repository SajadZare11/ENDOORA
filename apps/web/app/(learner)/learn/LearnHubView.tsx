"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { VisualSkillTree } from "@/components/learner/path";
import { PersianPath } from "@/components/learner/PersianPath";
import { useLearnerHome } from "@/components/learner/LearnerShell";
import styles from "./learn.module.css";
import fg from "@/components/friendly-grammar/friendly-grammar-studio.module.css";

export function LearnHubView() {
  const router = useRouter();
  const { locale } = useLearnerHome();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab");
      if (tabParam === "video") {
        router.replace("/learn/video");
      }
    }
  }, [router]);

  if (locale === "fa") return <PersianPath />;
  return (
    <div className={styles.container} dir="rtl">
      <div className={styles.hubWrapper}>
        <section
          className={fg.grammarSpotlight}
          dir="ltr"
          aria-label="Friendly Grammar Studio"
        >
          <div className={fg.spotlightInfo}>
            <span className={fg.emblem} aria-hidden="true">
              <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
                <circle cx="16" cy="16" r="14" stroke="#f43f5e" strokeWidth="1.8" strokeOpacity="0.65" />
                <circle cx="16" cy="16" r="10.5" stroke="#6366f1" strokeWidth="1.9" strokeOpacity="0.8" />
                <circle cx="16" cy="16" r="7" stroke="#0ea5e9" strokeWidth="2" />
                <circle cx="16" cy="16" r="3.4" fill="#10b981" />
              </svg>
            </span>
            <div className={fg.spotlightText}>
              <span className={fg.spotlightBadge}>A1–C2 · 115 Topics</span>
              <h2 className={fg.spotlightHeading}>
                Friendly Grammar · <span lang="fa">گرامر خودمونی</span>
              </h2>
              <p className={fg.spotlightDesc}>
                Explore every CEFR grammar point in our interactive 6-layer circle with simple examples, bite-sized practice, and speaking prompts.
              </p>
            </div>
          </div>
          <Link href="/learn/grammar" className={fg.spotlightAction}>
            Open Friendly Grammar
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </Link>
        </section>
        <section aria-label="درخت مهارت‌های جامع CEFR">
          <VisualSkillTree />
        </section>
      </div>
    </div>
  );
}
