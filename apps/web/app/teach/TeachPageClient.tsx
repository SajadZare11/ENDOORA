"use client";

import React, { useState } from "react";
import Link from "next/link";
import styles from "./teach.module.css";

function formatToman(amount: number): string {
  return Math.round(amount).toLocaleString("fa-IR");
}

const BENEFITS = [
  {
    icon: "🔗",
    title: "کارمزد فقط ۳٪ برای شاگردهای خودتون",
    desc: "لینک دعوت اختصاصی خودتون رو به شاگردهای شخصیتون بدید؛ برای همیشه فقط ۳٪ کارمزد درگاه و زیرساخت کسر می‌شه و ۹۷٪ شهریه مستقیم مال شماست.",
  },
  {
    icon: "📉",
    title: "شاگردهای سایت با کارمزد پلکانی (۲۰٪ ← ۱۵٪ ← ۱۰٪)",
    desc: "هر شاگردی که خود ایندورا به شما معرفی کنه، جلسه ۱ و ۲ کارمزد ۲۰٪ داره، از جلسه ۳ تا ۸ می‌شه ۱۵٪ و از جلسه ۹ به بعد فقط ۱۰٪!",
  },
  {
    icon: "🧑‍🏫",
    title: "پنل مدیریت کلاس و آزمون‌ساز رایگان تا ۵ شاگرد",
    desc: "بدون پرداخت اشتراک شروع کنید: کلاس آنلاین، آزمون‌ساز استاندارد، بانک سوال، تکلیف و جعبه لایتنر رایگان برای شاگردهای فعال شما.",
  },
  {
    icon: "🛡️",
    title: "حساب امانی (Escrow) و تسویه منظم پایا",
    desc: "شهریه جلسات و بسته‌های ۴، ۸ و ۱۲ جلسه‌ای قبل از کلاس در امانی ثبت می‌شه و ۲۴ ساعت بعد از برگزاری هر جلسه مستقیم قابل برداشت به شباست.",
  },
];

const STEPS = [
  {
    num: "۱",
    title: "ثبت‌نام رایگان به‌عنوان مدرس",
    desc: "پروفایل تخصصی، شهریه دلخواه و تقویم زمان‌های آزادتون رو در کمتر از ۵ دقیقه ثبت کنید.",
  },
  {
    num: "۲",
    title: "احراز هویت و تایید نمونه تدریس",
    desc: "تیم آموزش ایندورا مدارک و ویدیوی کوتاه معرفی شما رو بررسی می‌کنه تا نشان «مدرس تاییدشده» بگیرید.",
  },
  {
    num: "۳",
    title: "شروع تدریس و دریافت لینک ۳٪",
    desc: "هم شاگردهای شخصی خودتون رو با لینک ۳٪ بیارید، هم از طریق دایرکتوری و بسته‌های چندجلسه‌ای شاگرد جدید بگیرید.",
  },
];

export function TeachPageClient() {
  const [sessionRate, setSessionRate] = useState<number>(350000);
  const [sessionsPerMonth, setSessionsPerMonth] = useState<number>(30);
  const [channel, setChannel] = useState<"invite" | "tier1" | "tier2" | "tier3">("invite");

  const rateMap: Record<typeof channel, { pct: number; label: string }> = {
    invite: { pct: 3, label: "شاگرد دعوت‌شده با لینک اختصاصی شما (۳٪)" },
    tier1: { pct: 20, label: "شاگرد ایندورا — جلسات ۱ و ۲ (۲۰٪)" },
    tier2: { pct: 15, label: "شاگرد ایندورا — جلسات ۳ تا ۸ (۱۵٪)" },
    tier3: { pct: 10, label: "شاگرد ایندورا — جلسه ۹ به بعد (۱۰٪)" },
  };

  const activeRate = rateMap[channel];
  const grossMonthly = sessionRate * sessionsPerMonth;
  const commissionMonthly = Math.round((grossMonthly * activeRate.pct) / 100);
  const netMonthly = grossMonthly - commissionMonthly;

  return (
    <div className={styles.container} dir="rtl">
      {/* Hero */}
      <section className={styles.hero} aria-labelledby="teach-hero-title">
        <div className={styles.kicker}>
          <span aria-hidden="true">🎓</span>
          <span>ویژه اساتید زبان، مدرسان آیلتس و دبیران دبیرستان</span>
        </div>
        <h1 id="teach-hero-title" className={styles.title}>
          توی ایندورا تدریس کنید؛{" "}
          <span className={styles.titleHighlight}>۹۷٪ درآمد شاگردهای خودتون مال شماست</span>
        </h1>
        <p className={styles.subtitle}>
          به‌جای کارمزدهای سنگین و همیشگی، یک معامله منصفانه داریم: برای شاگردهایی که خودتون با لینک اختصاصی‌تون میارید فقط{" "}
          <strong>۳٪ کارمزد</strong> می‌دید، و برای شاگردهایی که ما به شما معرفی می‌کنیم هرچه بیشتر ادامه بدید کارمزد از{" "}
          <strong>۲۰٪ تا ۱۰٪</strong> کم می‌شه.
        </p>
        <div className={styles.heroActions}>
          <Link href="/auth/register?role=teacher&next=/teacher" className={styles.primaryBtn}>
            شروع ثبت‌نام رایگان مدرسان ←
          </Link>
          <Link href="/pricing?tab=b2b" className={styles.secondaryBtn}>
            خرید گروهی کد برای مدارس و آموزشگاه‌ها
          </Link>
        </div>
      </section>

      {/* Commission Comparison Strip */}
      <section className={styles.tierSection} aria-labelledby="tiers-heading">
        <h2 id="tiers-heading" className={styles.sectionTitle}>
          مدل شفاف و منصفانه کارمزد در ایندورا
        </h2>
        <p className={styles.sectionDesc}>
          هیچ هزینه پنهانی وجود نداره — دقیقاً قبل از هر کلاس می‌دونید سهم خالص شما چقدره:
        </p>

        <div className={styles.tiersGrid}>
          <article className={`${styles.tierCard} ${styles.tierCardFeatured}`}>
            <span className={styles.tierBadge}>✨ بهترین نرخ بازار</span>
            <h3 className={styles.tierName}>شاگرد دعوت‌شده توسط خودتون</h3>
            <div className={styles.tierPctRow}>
              <span className={styles.tierPct}>۳٪</span>
              <span className={styles.tierPctSub}>کارمزد ثابت برای همیشه</span>
            </div>
            <p className={styles.tierNote}>
              کافیه لینک دعوت اختصاصی‌تون رو برای شاگرد بفرستید؛ ۹۷٪ شهریه مال شماست و از کلاس آنلاین، پرداخت امانی و تکلیف هوشمند استفاده می‌کنید.
            </p>
          </article>

          <article className={styles.tierCard}>
            <span className={styles.tierBadgeMuted}>شاگرد جدید از سایت • پله ۱</span>
            <h3 className={styles.tierName}>جلسه ۱ و ۲</h3>
            <div className={styles.tierPctRow}>
              <span className={styles.tierPct}>۲۰٪</span>
              <span className={styles.tierPctSub}>سهم خالص شما: ۸۰٪</span>
            </div>
            <p className={styles.tierNote}>
              پوشش هزینه تبلیغات و جذب زبان‌آموز جدید که از طریق دایرکتوری و سئوی ایندورا با شما آشنا شده است.
            </p>
          </article>

          <article className={styles.tierCard}>
            <span className={styles.tierBadgeMuted}>شاگرد جدید از سایت • پله ۲</span>
            <h3 className={styles.tierName}>جلسه ۳ تا ۸</h3>
            <div className={styles.tierPctRow}>
              <span className={styles.tierPct}>۱۵٪</span>
              <span className={styles.tierPctSub}>سهم خالص شما: ۸۵٪</span>
            </div>
            <p className={styles.tierNote}>
              به محض اینکه شاگرد با شما ادامه داد (مثلاً با بسته ۴ یا ۸ جلسه‌ای)، کارمزد خودکار به ۱۵٪ کاهش پیدا می‌کنه.
            </p>
          </article>

          <article className={styles.tierCard}>
            <span className={styles.tierBadgeMuted}>شاگرد جدید از سایت • پله ۳</span>
            <h3 className={styles.tierName}>جلسه ۹ به بعد</h3>
            <div className={styles.tierPctRow}>
              <span className={styles.tierPct}>۱۰٪</span>
              <span className={styles.tierPctSub}>سهم خالص شما: ۹۰٪</span>
            </div>
            <p className={styles.tierNote}>
              برای شاگردهای وفادار و بلندمدت، ۹۰٪ کل شهریه مستقیماً به حساب شما واریز می‌شه و شاگرد هم جعبه لایتنر رایگان می‌گیره.
            </p>
          </article>
        </div>
      </section>

      {/* Interactive Earnings Calculator */}
      <section className={styles.calcCard} aria-labelledby="calc-heading">
        <div className={styles.calcHeader}>
          <h2 id="calc-heading" className={styles.sectionTitle}>
            ماشین‌حساب شفاف درآمد ماهانه مدرس
          </h2>
          <p className={styles.sectionDesc}>
            شهریه هر جلسه و تعداد جلسات ماهانه‌تون رو تنظیم کنید تا درآمد خالص واقعی خودتون رو ببینید:
          </p>
        </div>

        <div className={styles.calcGrid}>
          <div className={styles.calcControls}>
            <label className={styles.controlGroup}>
              <span className={styles.controlLabel}>
                شهریه هر جلسه: <strong>{formatToman(sessionRate)} تومان</strong>
              </span>
              <input
                type="range"
                min={150000}
                max={1200000}
                step={50000}
                value={sessionRate}
                onChange={(e) => setSessionRate(Number(e.target.value))}
                className={styles.rangeInput}
              />
            </label>

            <label className={styles.controlGroup}>
              <span className={styles.controlLabel}>
                تعداد جلسات در ماه: <strong>{sessionsPerMonth.toLocaleString("fa-IR")} جلسه</strong>
              </span>
              <input
                type="range"
                min={4}
                max={100}
                step={2}
                value={sessionsPerMonth}
                onChange={(e) => setSessionsPerMonth(Number(e.target.value))}
                className={styles.rangeInput}
              />
            </label>

            <div className={styles.controlGroup}>
              <span className={styles.controlLabel}>نوع شاگرد را انتخاب کنید:</span>
              <div className={styles.channelBtns} role="radiogroup" aria-label="نوع شاگرد">
                {(["invite", "tier1", "tier2", "tier3"] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    role="radio"
                    aria-checked={channel === k}
                    onClick={() => setChannel(k)}
                    className={`${styles.channelBtn} ${channel === k ? styles.channelBtnActive : ""}`}
                  >
                    {k === "invite"
                      ? "شاگرد خودتون (۳٪)"
                      : k === "tier1"
                        ? "سایت: جلسه ۱–۲ (۲۰٪)"
                        : k === "tier2"
                          ? "سایت: جلسه ۳–۸ (۱۵٪)"
                          : "سایت: جلسه ۹+ (۱۰٪)"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className={styles.calcSummary}>
            <span className={styles.calcTag}>{activeRate.label}</span>
            <div className={styles.calcNetRow}>
              <span className={styles.calcNetLabel}>درآمد خالص ماهانه شما:</span>
              <strong className={styles.calcNetAmount}>
                {formatToman(netMonthly)} <span>تومان</span>
              </strong>
            </div>
            <div className={styles.calcBreakdown}>
              <div>
                <span>درآمد ناخالص کل:</span>
                <strong>{formatToman(grossMonthly)} تومان</strong>
              </div>
              <div>
                <span>کارمزد ایندورا ({activeRate.pct.toLocaleString("fa-IR")}٪):</span>
                <strong>{formatToman(commissionMonthly)} تومان</strong>
              </div>
            </div>
            <Link href="/auth/register?role=teacher&next=/teacher" className={styles.primaryBtn}>
              همین الان پروفایل مدرس بسازید ←
            </Link>
          </div>
        </div>
      </section>

      {/* Benefits Grid */}
      <section className={styles.benefitsSection} aria-labelledby="benefits-heading">
        <h2 id="benefits-heading" className={styles.sectionTitle}>
          چرا اساتید حرفه‌ای ایندورا را انتخاب می‌کنند؟
        </h2>
        <div className={styles.benefitsGrid}>
          {BENEFITS.map((b) => (
            <article key={b.title} className={styles.benefitCard}>
              <span className={styles.benefitIcon} aria-hidden="true">{b.icon}</span>
              <h3 className={styles.benefitTitle}>{b.title}</h3>
              <p className={styles.benefitDesc}>{b.desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 3 Steps */}
      <section className={styles.stepsSection} aria-labelledby="steps-heading">
        <h2 id="steps-heading" className={styles.sectionTitle}>
          در ۳ قدم ساده تدریس را شروع کنید
        </h2>
        <div className={styles.stepsGrid}>
          {STEPS.map((s) => (
            <article key={s.num} className={styles.stepCard}>
              <span className={styles.stepNum}>{s.num}</span>
              <h3 className={styles.stepTitle}>{s.title}</h3>
              <p className={styles.stepDesc}>{s.desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <aside className={styles.bottomBanner} aria-label="شروع همکاری مدرسان">
        <div>
          <h2 className={styles.bottomTitle}>رایگان تا ۵ شاگرد شروع کنید؛ وقتی کلاس‌هاتون رشد کرد ارتقا بدید</h2>
          <p className={styles.bottomDesc}>
            تا ۵ شاگرد فعال و ۲ آزمون آنلاین همیشه رایگان است. برای بیش از ۵ شاگرد می‌توانید «پنل مدرس حرفه‌ای» (۲۹۰ هزار تومان/ماه تا ۳۰ شاگرد + گزارش ماهانه والدین) یا «پنل آموزشگاه» (۹۹۰ هزار تومان/ماه نامحدود) فعال کنید.
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
          <Link href="/auth/register?role=teacher&next=/teacher" className={styles.primaryBtn}>
            ثبت‌نام رایگان مدرس ←
          </Link>
          <Link href="/pricing?tab=b2b" className={styles.secondaryBtn}>
            مشاهده تعرفه پنل حرفه‌ای و آموزشگاه
          </Link>
        </div>
      </aside>
    </div>
  );
}
