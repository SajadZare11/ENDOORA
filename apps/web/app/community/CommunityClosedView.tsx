"use client";

import React from "react";
import Link from "next/link";
import { MyCommunityControls } from "./CommunityControls";
import { COMMUNITY_PILLARS } from "./community-config";
import styles from "./community.module.css";

export function CommunityClosedView() {
  const pillars = COMMUNITY_PILLARS.filter((item) => item.key !== "all");

  return (
    <main className={styles.container} dir="rtl" lang="fa">
      <section className={styles.closedCard}>
        <span className={styles.heroBadge}>جامعه یادگیری ساختاریافته ایندورا</span>
        <h1 className={styles.heroTitle}>انجمن فعلاً در دسترس نیست</h1>
        <p className={styles.heroSubtitle}>
          انتشار عمومی در انجمن تا تکمیل آماده‌سازی تیم نظارت بسته است. برای پرسش درباره دوره یا پیگیری درخواست، از مرکز پشتیبانی استفاده کنید و در این فاصله از مسیرهای آموزشی فعال سایت بهره ببرید.
        </p>

        <div className={styles.closedActions}>
          <Link href="/support" className={styles.primaryBtn}>
            مرکز پشتیبانی
          </Link>
          <Link href="/high-school/grade-12/tamrin20" className={styles.secondaryBtn}>
            تمرین تا ۲۰ (زبان دوازدهم)
          </Link>
          <Link href="/ielts" className={styles.secondaryBtn}>
            بخش آیلتس
          </Link>
          <Link href="/skills" className={styles.secondaryBtn}>
            مهارت‌ها و تمرین‌ها
          </Link>
          <Link href="/teach" className={styles.secondaryBtn}>
            همکاری با مدرسان
          </Link>
        </div>

        <div className={styles.closedPillarsGrid} aria-label="سه ستون جامعه آموزشی ایندورا">
          {pillars.map((pillar) => (
            <article key={pillar.key} className={styles.closedPillarBox}>
              <div className={styles.pillarHead}>
                <span className={styles.pillarIcon} aria-hidden="true">
                  {pillar.icon}
                </span>
                <span className={styles.pillarBadge}>{pillar.badgeFa}</span>
              </div>
              <h2>{pillar.titleFa}</h2>
              <p>{pillar.shortDescFa}</p>
            </article>
          ))}
        </div>
      </section>

      <MyCommunityControls closed />
    </main>
  );
}
