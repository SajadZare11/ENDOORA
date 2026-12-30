"use client";

import React from "react";
import Link from "next/link";
import styles from "./paywall-card.module.css";

export type PaywallVariant =
  | "tamrin20"
  | "highschool"
  | "plus_video"
  | "plus_leitner"
  | "ielts"
  | "ai_quota"
  | "books_signup";

export interface PaywallConversionCardProps {
  variant: PaywallVariant;
  grade?: 10 | 11 | 12;
  lockedCount?: number;
  sectionLabelFa?: string;
  nextPath?: string;
}

export function PaywallConversionCard({
  variant,
  grade = 12,
  lockedCount,
  sectionLabelFa,
  nextPath,
}: PaywallConversionCardProps) {
  if (variant === "books_signup") {
    const registerHref = nextPath
      ? `/auth/register?next=${encodeURIComponent(nextPath)}`
      : "/auth/register?next=/books";
    const loginHref = nextPath
      ? `/auth/login?next=${encodeURIComponent(nextPath)}`
      : "/auth/login?next=/books";

    return (
      <div className={styles.wrapper}>
        <aside className={styles.card} data-accent="books" dir="rtl" aria-label="ثبت‌نام رایگان برای دانلود">
          <div className={styles.headerRow}>
            <span className={styles.badge}>📚 کتابخانه ۱۰۰٪ رایگان ایندورا</span>
            <span className={styles.priceBadge}>۰ تومان — برای همیشه</span>
          </div>
          <h3 className={styles.title}>برای دانلود رایگان کتاب‌ها، اول یک حساب رایگان بسازید</h3>
          <p className={styles.desc}>
            همه کتاب‌ها و فایل‌های صوتی کتابخانه ایندورا کاملاً رایگان هستند. فقط کافیه در ۱۰ ثانیه ثبت‌نام کنید تا بدون محدودیت دانلود کنید و کتاب‌های مورد علاقه‌تون رو ذخیره نگه دارید.
          </p>
          <div className={styles.actionsRow}>
            <Link href={registerHref} className={styles.primaryBtn}>
              ثبت‌نام رایگان و شروع دانلود ←
            </Link>
            <Link href={loginHref} className={styles.secondaryBtn}>
              قبلاً حساب دارم (ورود)
            </Link>
          </div>
        </aside>
      </div>
    );
  }

  if (variant === "tamrin20") {
    return (
      <div className={styles.wrapper} dir="rtl">
        {/* Blurred visual teaser of question #11 */}
        <div className={styles.blurTeaser} aria-hidden="true">
          <div className={styles.blurTeaserContent}>
            <div className={styles.blurTeaserHeader}>
              <span>🔒 سوال ۱۱ — نمونه سوال استاندارد امتحان نهایی (قفل‌شده)</span>
              <span>پاسخ تشریحی فارسی + نکته امتحانی</span>
            </div>
            <p className={styles.blurTeaserQuestion} dir="ltr">
              11. Choose the best option that completes the sentence based on Vision 3 final exam standards...
            </p>
            <div className={styles.blurTeaserOptions} dir="ltr">
              <div className={styles.blurTeaserOption}>A) would have improved</div>
              <div className={styles.blurTeaserOption}>B) has been improved</div>
              <div className={styles.blurTeaserOption}>C) was improving</div>
              <div className={styles.blurTeaserOption}>D) will be improved</div>
            </div>
          </div>
          <div className={styles.blurTeaserFade} />
        </div>

        <aside
          className={`${styles.card} ${styles.cardWithTeaser}`}
          data-accent="highschool"
          aria-label="باز کردن همه سوالات تمرین تا ۲۰"
        >
          <div className={styles.headerRow}>
            <span className={styles.badge}>🎯 بسته کامل زبان دوازدهم + تمرین تا ۲۰</span>
            <span className={styles.priceBadge}>
              <span className={styles.strikePrice}>۴۹۰٬۰۰۰</span>
              <span>۳۹۰٬۰۰۰ تومان (پیش‌فروش تا پایان بهمن)</span>
            </span>
          </div>
          <h3 className={styles.title}>
            {lockedCount && lockedCount > 0
              ? `${lockedCount.toLocaleString("fa-IR")} سوال امتحانی دیگر در این مهارت باقی مانده!`
              : "ادامه ۹۸۰ سوال استاندارد امتحان نهایی دوازدهم"}
          </h3>
          <p className={styles.desc}>
            شما ۱۰ سوال رایگان این مهارت رو دیدید. با خرید یک‌باره «بسته کامل زبان دوازدهم + تمرین تا ۲۰»، بدون نیاز به اشتراک ماهانه، تا آخر امتحانات تیر ۱۴۰۶ کل ۹۸۰ سوال امتحان نهایی با پاسخ تشریحی فارسی و هر ۳ درس کتاب Vision 3 براتون باز می‌شه.
          </p>
          <ul className={styles.bulletList}>
            <li className={styles.bulletItem}>
              <span className={styles.checkIcon} aria-hidden="true">✓</span>
              <span>فقط یک بار پرداخت — بدون تمدید ماهانه تا پایان خرداد و شهریور ۱۴۰۶</span>
            </li>
            <li className={styles.bulletItem}>
              <span className={styles.checkIcon} aria-hidden="true">✓</span>
              <span>همه ۹۸۰ سوال تمرین تا ۲۰ در ۵ مهارت با تصحیح فوری و جواب تشریحی فارسی</span>
            </li>
            <li className={styles.bulletItem}>
              <span className={styles.checkIcon} aria-hidden="true">✓</span>
              <span>باز شدن کامل هر ۳ درس کتاب Vision 3 (هر ۷ بخش درس) + روزی ۱۰ بار تمرین AI</span>
            </li>
            <li className={styles.bulletItem}>
              <span className={styles.checkIcon} aria-hidden="true">✓</span>
              <span>مدرسه یا معلمتون کد داده؟ از صفحه قیمت‌گذاری سریع فعالش کنید</span>
            </li>
          </ul>
          <div className={styles.actionsRow}>
            <Link
              href="/checkout?order_type=product_pass&plan_id=hs_grade12_1405"
              className={styles.primaryBtn}
            >
              خرید بسته کامل زبان دوازدهم (۳۹۰٬۰۰۰ تومان) ←
            </Link>
            <Link href="/pricing?tab=highschool" className={styles.secondaryBtn}>
              دیدن جزئیات و وارد کردن کد مدرسه
            </Link>
          </div>
          <p className={styles.metaNote}>
            کمتر از هزینه یک جلسه کلاس خصوصی — شامل کل امتحانات خرداد و شهریور ۱۴۰۶
          </p>
        </aside>
      </div>
    );
  }

  if (variant === "highschool") {
    const isGrade12 = grade === 12;
    const gradeLabel = grade === 10 ? "دهم (Vision 1)" : grade === 11 ? "یازدهم (Vision 2)" : "دوازدهم (Vision 3 + تمرین تا ۲۰)";
    const planCode = grade === 10 ? "hs_grade10_1405" : grade === 11 ? "hs_grade11_1405" : "hs_grade12_1405";
    const priceLabel = isGrade12 ? "۳۹۰٬۰۰۰ تومان (پیش‌فروش)" : "۲۴۹٬۰۰۰ تومان";

    return (
      <div className={styles.wrapper}>
        <aside className={styles.card} data-accent="highschool" dir="rtl" aria-label={`باز کردن بخش ${sectionLabelFa || "آموزشی"}`}>
          <div className={styles.headerRow}>
            <span className={styles.badge}>🔒 بخش ویژه بسته کامل زبان {gradeLabel}</span>
            <span className={styles.priceBadge}>
              {isGrade12 && <span className={styles.strikePrice}>۴۹۰٬۰۰۰</span>}
              <span>{priceLabel} — تا پایان تیر ۱۴۰۶</span>
            </span>
          </div>
          <h3 className={styles.title}>
            بخش «{sectionLabelFa || "آموزشی درس"}» با بسته کامل زبان {gradeLabel} باز می‌شه
          </h3>
          <p className={styles.desc}>
            ۲ بخش اول همه درس‌ها (Get Ready و واژگان) کاملاً رایگان هستند تا راحت با سبک آموزش آشنا بشید. با یک بار خرید بسته پایه خودتون، تا پایان امتحانات تیر ۱۴۰۶ گرامر، خواندن، مکالمه، شنیداری، نگارش{isGrade12 ? " و کل ۹۸۰ سوال تمرین تا ۲۰" : ""} کامل براتون باز می‌مونه.
          </p>
          <div className={styles.actionsRow}>
            <Link
              href={`/checkout?order_type=product_pass&plan_id=${planCode}`}
              className={styles.primaryBtn}
            >
              خرید بسته کامل زبان {gradeLabel} ←
            </Link>
            <Link href="/pricing?tab=highschool" className={styles.secondaryBtn}>
              مقایسه بسته‌ها / وارد کردن کد مدرسه
            </Link>
          </div>
        </aside>
      </div>
    );
  }

  if (variant === "ielts") {
    return (
      <div className={styles.wrapper}>
        <aside className={styles.card} data-accent="ielts" dir="rtl" aria-label="ارتقا به آمادگی آیلتس">
          <div className={styles.headerRow}>
            <span className={styles.badge}>🎓 آمادگی آیلتس (IELTS Pro)</span>
            <span className={styles.priceBadge}>از ۳۹۰٬۰۰۰ تومان</span>
          </div>
          <h3 className={styles.title}>دسترسی به آزمون آزمایشی کامپیوتری آیلتس و روزی ۴۰ تصحیح AI</h3>
          <p className={styles.desc}>
            برای شرکت در آزمون‌های آزمایشی کامل ۴ مهارته (CD-IELTS) و کارگاه‌های رفع اشکال آیلتس، می‌تونید «اشتراک کامل آیلتس (IELTS Pro)» بگیرید یا اگر فقط آزمون آزمایشی می‌خواهید، بدون نیاز به اشتراک، بسته ۳ یا ۶ آزمون ماک تهیه کنید.
          </p>
          <div className={styles.actionsRow}>
            <Link href="/pricing?tab=ielts" className={styles.primaryBtn}>
              دیدن اشتراک آیلتس و بسته‌های آزمون ماک ←
            </Link>
          </div>
        </aside>
      </div>
    );
  }

  // General English (videos, leitner, AI quota)
  const titleMap: Record<string, string> = {
    plus_video: "ادامه دوره‌های ویدیویی با اشتراک زبان عمومی باز می‌شه",
    plus_leitner: "به سقف ۳۰ کارت رایگان جعبه لایتنر رسیدید",
    ai_quota: "سهمیه رایگان امروز شما برای تمرین با هوش مصنوعی تموم شد",
  };
  const descMap: Record<string, string> = {
    plus_video:
      "درس اول سطح مبتدی (A1) رایگان است تا کیفیت ویدیوها رو ببینید. با اشتراک «زبان عمومی» تمام سطوح A1 تا C2، زیرنویس دوزبانه همزمان، توضیح فارسی و روزی ۲۰ بار تمرین با هوش مصنوعی براتون باز می‌شه.",
    plus_leitner:
      "در نسخه رایگان می‌تونید تا ۳۰ کارت لغت در جعبه لایتنر ذخیره کنید. با خرید اشتراک «زبان عمومی» (یا داشتن کلاس آنلاین فعال با اساتید ایندورا)، جعبه لایتنر شما کاملاً نامحدود می‌شه.",
    ai_quota:
      "در نسخه رایگان روزی ۲ بار می‌تونید از هوش مصنوعی برای تصحیح متن، مکالمه و تلفظ استفاده کنید. با اشتراک «زبان عمومی» روزی ۲۰ بار و با «اشتراک آیلتس» روزی ۴۰ بار تمرین خواهید داشت.",
  };

  return (
    <div className={styles.wrapper}>
      <aside className={styles.card} data-accent="plus" dir="rtl" aria-label="ارتقا به اشتراک زبان عمومی">
        <div className={styles.headerRow}>
          <span className={styles.badge}>✨ اشتراک زبان عمومی (A1 تا C2)</span>
          <span className={styles.priceBadge}>از ۱۹۹٬۰۰۰ تومان/ماه (۳ ماهه ۴۹۰٬۰۰۰ تومان)</span>
        </div>
        <h3 className={styles.title}>{titleMap[variant] || titleMap.plus_video}</h3>
        <p className={styles.desc}>{descMap[variant] || descMap.plus_video}</p>
        <div className={styles.actionsRow}>
          <Link href="/pricing?tab=plus" className={styles.primaryBtn}>
            دیدن بسته‌های زبان عمومی ←
          </Link>
          <Link href="/teachers" className={styles.secondaryBtn}>
            یا دیدن رایگان اساتید کلاس آنلاین
          </Link>
        </div>
      </aside>
    </div>
  );
}
