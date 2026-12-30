"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import styles from "./pricing.module.css";
import {
  fetchPublicPricingPlans,
  redeemVoucherCode,
  type PlatformPricingPlan,
} from "../../lib/marketplace";
import { invalidateEntitlementsCache } from "../../lib/use-entitlements";

type PricingTab = "highschool" | "plus" | "ielts" | "b2b";

const TAB_DEFINITIONS: Array<{ key: PricingTab; icon: string; label: string; sub: string }> = [
  { key: "highschool", icon: "🎯", label: "زبان دبیرستان", sub: "یک‌بار پرداخت تا تیر ۱۴۰۶" },
  { key: "plus", icon: "✨", label: "زبان عمومی", sub: "مبتدی تا پیشرفته (A1 تا C2)" },
  { key: "ielts", icon: "🎓", label: "آمادگی آیلتس", sub: "اشتراک کامل + آزمون آزمایشی" },
  { key: "b2b", icon: "🏫", label: "مخصوص اساتید و مدارس", sub: "کلاس آنلاین + خرید گروهی" },
];

function getExclusionNote(plan: PlatformPricingPlan): string | null {
  if (plan.code === "hs_grade10_1405") {
    return "فقط مخصوص پایه دهم است (شامل تمرین تا ۲۰ دوازدهم، زبان عمومی و آیلتس نیست)";
  }
  if (plan.code === "hs_grade11_1405") {
    return "فقط مخصوص پایه یازدهم است (شامل تمرین تا ۲۰ دوازدهم، زبان عمومی و آیلتس نیست)";
  }
  if (plan.code === "hs_grade12_1405") {
    return "فقط مخصوص زبان دوازدهم و تمرین تا ۲۰ است (شامل زبان عمومی و آیلتس نیست)";
  }
  if (plan.product_family === "self_study") {
    return "شامل بسته‌های زبان دبیرستان و بخش آمادگی آیلتس نیست";
  }
  if (plan.product_family === "ielts") {
    return "شامل بسته‌های زبان دبیرستان و زبان عمومی نیست";
  }
  if (plan.product_family === "ielts_pack") {
    return "فقط شامل آزمون‌های آزمایشی کامل است (کلینیک‌ها و تمرین روزانه AI فقط در اشتراک IELTS Pro باز است)";
  }
  return null;
}

interface MatrixRow {
  feature: string;
  sub?: string;
  free: string;
  highschool: string;
  plus: string;
  ielts: string;
}

const MATRIX_ROWS: MatrixRow[] = [
  {
    feature: "کتابخانه دانلود (/books) و آزمون تعیین سطح ۶ مهارته",
    sub: "کارنامه سطح زبان شما + دانلود رایگان همه کتاب‌ها و فایل‌های صوتی فقط با ثبت‌نام",
    free: "کاملاً رایگان",
    highschool: "کاملاً رایگان",
    plus: "کاملاً رایگان",
    ielts: "کاملاً رایگان",
  },
  {
    feature: "دیدن لیست اساتید و رزرو کلاس آنلاین (/teachers)",
    sub: "بدون نیاز به اشتراک — پول کلاس تا پایان جلسه نزد ایندورا امانت می‌ماند",
    free: "کاملاً رایگان",
    highschool: "کاملاً رایگان",
    plus: "کاملاً رایگان",
    ielts: "کاملاً رایگان",
  },
  {
    feature: "زبان دبیرستان (دهم، یازدهم، دوازدهم) و ۹۸۰ سوال تمرین تا ۲۰",
    sub: "بخش‌های اول همه درس‌ها (Get Ready و واژگان) + ۱۰ سوال اول هر مهارت رایگان است",
    free: "بخش اول درس‌ها + ۱۰ سوال اول",
    highschool: "کامل تا پایان تیر ۱۴۰۶",
    plus: "بخش اول درس‌ها + ۱۰ سوال اول",
    ielts: "بخش اول درس‌ها + ۱۰ سوال اول",
  },
  {
    feature: "زبان عمومی (۶ مهارت از A1 تا C2)، داستان‌ها، بازی‌ها و ویدیوها",
    sub: "دوره‌های ویدیویی با زیرنویس دوزبانه همزمان، توضیح فارسی و تمرین تعاملی",
    free: "فقط سطح مبتدی (A1)",
    highschool: "فقط سطح مبتدی (A1)",
    plus: "کامل از A1 تا C2",
    ielts: "فقط سطح مبتدی (A1)",
  },
  {
    feature: "جعبه لایتنر هوشمند برای مرور لغات",
    sub: "یادآوری خودکار لغت‌ها درست قبل از اینکه فراموشتون بشه",
    free: "تا ۳۰ کارت لغت",
    highschool: "تا ۳۰ کارت لغت",
    plus: "نامحدود",
    ielts: "تا ۳۰ کارت (در VIP نامحدود)",
  },
  {
    feature: "تمرین با هوش مصنوعی (تصحیح متن، گرامر، مکالمه و تلفظ)",
    sub: "سریع و مستقیم بدون نیاز به فیلترشکن",
    free: "روزی ۲ بار",
    highschool: "روزی ۱۰ بار",
    plus: "روزی ۲۰ بار",
    ielts: "روزی ۴۰ بار",
  },
  {
    feature: "کارگاه‌های آیلتس و آزمون آزمایشی کامپیوتری (CD-IELTS)",
    sub: "دقیقاً شبیه آزمون اصلی با کارنامه هر ۴ مهارت و تخمین نمره (Band Score)",
    free: "۱ نمونه برای آشنایی",
    highschool: "۱ نمونه برای آشنایی",
    plus: "۱ نمونه برای آشنایی",
    ielts: "کامل (اشتراک Pro یا بسته ماک)",
  },
];

const FAQ_ITEMS: Array<{ q: string; a: string }> = [
  {
    q: "آیا بسته‌های زبان دبیرستان و «تمرین تا ۲۰» تمدید ماهانه دارند؟",
    a: "نه اصلاً! برای زبان دهم، یازدهم یا دوازدهم فقط یک بار پرداخت می‌کنید و بسته شما تا پایان تیر ۱۴۰۶ (شامل هر دو نوبت امتحانات خرداد و شهریور) باز می‌مونه و هیچ هزینه اضافه‌ای نداره.",
  },
  {
    q: "فرق اشتراک کامل آیلتس (IELTS Pro) با بسته ۳ و ۶ آزمون آزمایشی (ماک) چیه؟",
    a: "اگر می‌خواهید هر روز تمرین کنید، توی کارگاه‌های رفع اشکال شرکت کنید و روزی ۴۰ بار رایتینگ و اسپیکینگتون رو با هوش مصنوعی تصحیح کنید، اشتراک کامل آیلتس (IELTS Pro) براتون عالیه. اما اگر فقط می‌خواهید بدون خرید اشتراک ماهانه، ۳ یا ۶ بار خودتون رو در آزمون کامپیوتری واقعی بسنجید، بسته آزمون آزمایشی (ماک) بخرید.",
  },
  {
    q: "برای دیدن اساتید یا رزرو کلاس خصوصی و گروهی باید اشتراک بخرم؟",
    a: "نه، اصلاً نیازی به اشتراک نیست! دیدن پروفایل همه اساتید (/teachers) و رزرو کلاس برای همه رایگانه و شما فقط هزینه خود کلاس رو پرداخت می‌کنید؛ تازه پول شما هم تا بعد از برگزاری درست کلاس نزد ایندورا امانت می‌مونه.",
  },
  {
    q: "اگر مدرسه یا معلممون به ما کد فعال‌سازی داده، کجا واردش کنیم؟",
    a: "خیلی راحته: اول وارد حساب کاربری رایگان خودتون بشید، بعد همون کد رو توی کادر «کد مدرسه یا کد هدیه دارید؟» همین صفحه بزنید تا بسته شما همون لحظه باز بشه.",
  },
  {
    q: "بعد از تموم شدن اشتراک زبان عمومی یا آیلتس، خودکار از کارتم پول کم می‌شه؟",
    a: "خیر، به هیچ وجه! هیچ تمدید خودکار یا برداشت ناخواسته‌ای وجود نداره. وقتی زمان اشتراکتون تموم شد، فقط اگر خودتون دوست داشتید دوباره تمدیدش می‌کنید.",
  },
];

function formatToman(amount: number): string {
  return Math.round(amount).toLocaleString("fa-IR");
}

function getEffectivePrice(plan: PlatformPricingPlan): number {
  return plan.effective_price_toman ?? plan.price_toman_number;
}

export function PricingPageClient() {
  const searchParams = useSearchParams();
  const tabParam = (searchParams.get("tab") || "").toLowerCase();
  const urlTab: PricingTab =
    tabParam === "plus" ||
    tabParam === "ielts" ||
    tabParam === "b2b" ||
    tabParam === "highschool"
      ? (tabParam as PricingTab)
      : "highschool";

  const [selectedTab, setSelectedTab] = useState<PricingTab | null>(null);
  const activeTab: PricingTab = selectedTab ?? urlTab;
  const setActiveTab = (tab: PricingTab) => setSelectedTab(tab);

  const [selectedPlusCode, setSelectedPlusCode] = useState<string>("plus_3m");
  const [plans, setPlans] = useState<PlatformPricingPlan[]>([]);
  const [salesOpen, setSalesOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [failed, setFailed] = useState<boolean>(false);

  // Redeem code state (B2B school seat / gift code)
  const [redeemInput, setRedeemInput] = useState<string>("");
  const [redeeming, setRedeeming] = useState<boolean>(false);
  const [redeemResult, setRedeemResult] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchPublicPricingPlans()
      .then((data) => {
        if (!mounted) return;
        setPlans(data.plans || []);
        setSalesOpen(Boolean(data.subscription_sales_open));
      })
      .catch(() => {
        if (mounted) setFailed(true);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const planGroups = useMemo(() => {
    const hs = plans.filter((p) => p.product_family === "high_school");
    const plus = plans.filter((p) => p.product_family === "self_study");
    const ieltsSub = plans.filter((p) => p.product_family === "ielts");
    const ieltsPacks = plans.filter((p) => p.product_family === "ielts_pack");
    const teacherSaas = plans.filter((p) => p.product_family === "teacher_saas");
    const allAccess = plans.find((p) => p.product_family === "all_access") ?? null;
    return { hs, plus, ieltsSub, ieltsPacks, teacherSaas, allAccess };
  }, [plans]);

  const currentPlus =
    planGroups.plus.find((p) => p.code === selectedPlusCode) ?? planGroups.plus[0] ?? null;

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!redeemInput.trim() || redeeming) return;
    setRedeeming(true);
    setRedeemResult(null);
    try {
      const res = await redeemVoucherCode(redeemInput.trim());
      invalidateEntitlementsCache();
      setRedeemResult({ ok: true, text: res.message });
      setRedeemInput("");
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "فعال‌سازی کد با خطا مواجه شد. لطفاً ابتدا وارد حساب کاربری شوید و کد را بررسی کنید.";
      setRedeemResult({ ok: false, text: msg });
    } finally {
      setRedeeming(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.container} data-tab={activeTab}>
        <section className={styles.hero}>
          <h1 className={styles.title}>طرح‌ها و تعرفه‌های ایندورا</h1>
          <p role="status" className={styles.subtitle}>در حال دریافت کاتالوگ محصولات و تعرفه‌ها…</p>
        </section>
      </div>
    );
  }

  if (failed || !plans.length) {
    return (
      <div className={styles.container} data-tab={activeTab}>
        <section className={styles.hero}>
          <h1 className={styles.title}>طرح‌ها و تعرفه‌های ایندورا</h1>
          <p role="status" className={styles.subtitle}>
            {failed
              ? "دریافت قیمت‌ها ممکن نشد. لطفاً صفحه را دوباره بارگذاری کنید."
              : "در حال حاضر پلنی برای فروش منتشر نشده است."}
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className={styles.container} data-tab={activeTab}>
      {/* Hero */}
      <section className={styles.hero} aria-labelledby="pricing-heading">
        <div className={styles.kicker}>
          <span className={styles.kickerIcon}>✨</span>
          <span>شفاف، ساده و دقیقاً مطابق هدف شما</span>
        </div>
        <h1 id="pricing-heading" className={styles.title}>
          فقط برای همون مسیری هزینه کنید که{" "}
          <span className={styles.titleHighlight}>واقعاً لازم دارید</span>
        </h1>
        <p className={styles.subtitle}>
          آزمون تعیین سطح، کتابخانه دانلود کتاب‌ها، بخش اول همه درس‌ها و دیدن لیست اساتید{" "}
          <strong>کاملاً رایگان</strong> است. از ۴ مسیر زیر انتخاب کنید تا دقیق ببینید با هر خرید چه چیزهایی براتون باز می‌شه.
        </p>
      </section>

      {!salesOpen && (
        <div role="status" className={styles.prelaunchNotice}>
          <strong>اطلاعیه پیش‌لانچ درگاه رسمی:</strong> قیمت‌ها و جزئیات تمام بسته‌ها نهایی شده و پرداخت آنلاین به‌محض اتصال اینماد و درگاه شاپرک باز می‌شه. تا اون موقع همه بخش‌های رایگان، تعیین سطح و ۱۰ سوال اول هر مهارت تمرین تا ۲۰ براتون بازه.
        </div>
      )}

      {/* 4 Goal-Based Navigation Tabs (2x2 on Mobile) */}
      <div className={styles.switcherWrap}>
        <span className={styles.switcherLabel}>برای چه هدفی می‌خواهید زبان بخوانید؟</span>
        <div className={styles.goalTabGrid} role="tablist" aria-label="انتخاب دسته محصولات ایندورا">
          {TAB_DEFINITIONS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`${styles.goalTabBtn} ${isActive ? styles.goalTabBtnActive : ""}`}
                onClick={() => setActiveTab(tab.key)}
              >
                <span className={styles.goalTabTitleRow}>
                  <span aria-hidden="true">{tab.icon}</span>
                  <span>{tab.label}</span>
                </span>
                <span className={styles.goalTabSub}>{tab.sub}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: HIGH SCHOOL & TAMRIN20 */}
      {activeTab === "highschool" && (
        <section aria-label="بسته‌های یک‌بار پرداخت زبان دبیرستان و امتحان نهایی">
          <div className={styles.sectionIntro}>
            <h2 className={styles.sectionIntroTitle}>
              زبان دبیرستان — فقط یک بار پرداخت، معتبر تا پایان تیر ۱۴۰۶
            </h2>
            <p className={styles.sectionIntroDesc}>
              اصلاً نیاز به اشتراک ماهانه ندارید! بخش‌های Get Ready و واژگان همه درس‌ها و ۱۰ سوال اول هر مهارت تمرین تا ۲۰ رایگان است تا قبل از خرید کامل امتحانش کنید. با خرید بسته پایه خودتون، تا آخر امتحانات خرداد و شهریور ۱۴۰۶ همه بخش‌ها براتون باز می‌شه.
            </p>
          </div>

          <div className={styles.cardsGridThree}>
            {planGroups.hs.map((plan) => {
              const effectivePrice = getEffectivePrice(plan);
              const hasPromo = Boolean(plan.is_promo_active && plan.promo_price_toman_number);
              const exclusionNote = getExclusionNote(plan);
              return (
                <article
                  key={plan.code}
                  className={`${styles.planCard} ${plan.is_featured ? styles.featuredCard : ""}`}
                >
                  {plan.badge_fa && (
                    <div className={styles.featuredBadge}>
                      <span aria-hidden="true">{plan.is_featured ? "🔥" : "📘"}</span>
                      <span>{plan.badge_fa}</span>
                    </div>
                  )}
                  <div className={styles.cardHeader}>
                    <div className={styles.planTypeRow}>
                      <h3 className={`${styles.planName} ${plan.is_featured ? styles.featuredName : ""}`}>
                        {plan.name_fa}
                      </h3>
                    </div>
                    <p className={styles.planDesc}>{plan.note_fa}</p>
                    <div className={styles.priceBlock}>
                      {hasPromo && (
                        <span className={styles.strikePrice}>
                          {formatToman(plan.price_toman_number)}
                        </span>
                      )}
                      <span className={`${styles.priceAmount} ${plan.is_featured ? styles.featuredPriceAmount : ""}`}>
                        {formatToman(effectivePrice)}
                      </span>
                      <span className={styles.priceUnit}>تومان</span>
                      <span className={styles.pricePeriod}>/ یک‌بار پرداخت</span>
                    </div>
                    <div className={styles.perMonthNote}>
                      <span>✓</span>
                      <span>معتبر تا پایان تیر ۱۴۰۶ (شامل خرداد و شهریور)</span>
                    </div>
                  </div>

                  <ul className={styles.cardFeatures}>
                    {(plan.features_fa || []).map((feat) => (
                      <li key={feat} className={styles.featureItem}>
                        <span className={styles.featureIconGranted} aria-hidden="true">✓</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                    {exclusionNote && (
                      <li className={`${styles.featureItem} ${styles.featureItemExclusionRow}`}>
                        <span className={styles.featureIconDenied} aria-hidden="true">✕</span>
                        <span className={styles.featureItemDenied}>{exclusionNote}</span>
                      </li>
                    )}
                  </ul>

                  {salesOpen ? (
                    <Link
                      href={`/checkout?order_type=product_pass&plan_id=${encodeURIComponent(plan.code)}`}
                      className={`${styles.ctaBtn} ${plan.is_featured ? styles.primaryCta : styles.secondaryCta}`}
                    >
                      خرید {plan.name_fa} ({formatToman(effectivePrice)} تومان)
                    </Link>
                  ) : (
                    <Link
                      href="/high-school/grade-12/tamrin20"
                      className={`${styles.ctaBtn} ${plan.is_featured ? styles.primaryCta : styles.secondaryCta}`}
                    >
                      امتحان رایگان ۱۰ سوال اول ←
                    </Link>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: GENERAL ENGLISH */}
      {activeTab === "plus" && currentPlus && (
        <section aria-label="اشتراک زبان عمومی از مبتدی تا پیشرفته">
          <div className={styles.sectionIntro}>
            <h2 className={styles.sectionIntroTitle}>
              زبان عمومی — یادگیری همه‌جانبه از مبتدی (A1) تا پیشرفته (C2)
            </h2>
            <p className={styles.sectionIntroDesc}>
              اگر می‌خواهید مکالمه، شنیداری، خواندن، نگارش، گرامر و لغتتون رو بدون نیاز به کلاس حضوری قوی کنید، این مسیر مال شماست. سطح A1 کاملاً رایگانه؛ با اشتراک زبان عمومی همه سطوح A1 تا C2 براتون باز می‌شه.
            </p>
          </div>

          <div className={styles.switcherWrap}>
            <span className={styles.switcherLabel}>مدت اشتراک زبان عمومی رو انتخاب کنید:</span>
            <div className={styles.segmentedControl} role="tablist" aria-label="مدت زمان اشتراک زبان عمومی">
              {planGroups.plus.map((p) => {
                const active = p.code === currentPlus.code;
                const label =
                  p.duration_days >= 360
                    ? "۱۲ ماهه (۳۸٪ ارزان‌تر)"
                    : p.duration_days >= 90
                      ? "۳ ماهه (۱۸٪ ارزان‌تر)"
                      : "۱ ماهه";
                return (
                  <button
                    key={p.code}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`${styles.segmentBtn} ${active ? styles.segmentBtnActive : ""}`}
                    onClick={() => setSelectedPlusCode(p.code)}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.cardsGrid}>
            <article className={styles.planCard}>
              <div className={styles.cardHeader}>
                <div className={styles.planTypeRow}>
                  <h3 className={styles.planName}>نسخه رایگان</h3>
                  <span className={styles.planDurationBadge}>همیشگی</span>
                </div>
                <p className={styles.planDesc}>
                  بدون پرداخت حتی یک ریال، تعیین سطح بدید، کتاب دانلود کنید، اساتید رو ببینید و سطح مبتدی A1 رو شروع کنید.
                </p>
                <div className={styles.priceBlock}>
                  <span className={styles.priceAmount}>۰</span>
                  <span className={styles.priceUnit}>تومان</span>
                  <span className={styles.pricePeriod}>/ برای همیشه</span>
                </div>
              </div>
              <ul className={styles.cardFeatures}>
                <li className={styles.featureItem}><span className={styles.featureIconGranted}>✓</span><span>آزمون تعیین سطح ۶ مهارته + کارنامه دقیق سطح زبان شما</span></li>
                <li className={styles.featureItem}><span className={styles.featureIconGranted}>✓</span><span>دیدن لیست همه <strong>اساتید و رزرو کلاس آنلاین</strong> بدون اشتراک</span></li>
                <li className={styles.featureItem}><span className={styles.featureIconGranted}>✓</span><span>دانلود رایگان کتاب‌ها و فایل‌های صوتی کتابخانه (/books) با ثبت‌نام</span></li>
                <li className={styles.featureItem}><span className={styles.featureIconGranted}>✓</span><span>آموزش سطح مبتدی (A1) + بخش اول همه درس‌های دبیرستان</span></li>
                <li className={styles.featureItem}><span className={styles.featureIconGranted}>✓</span><span><strong>روزی ۲ بار</strong> تمرین با هوش مصنوعی + تا ۳۰ کارت در جعبه لایتنر</span></li>
                <li className={`${styles.featureItem} ${styles.featureItemExclusionRow}`}><span className={styles.featureIconDenied}>✕</span><span className={styles.featureItemDenied}>سطوح A2 تا C2، داستان‌های تعاملی، بازی‌ها و دوره‌های ویدیویی قفل است</span></li>
              </ul>
              <Link href="/placement" className={`${styles.ctaBtn} ${styles.secondaryCta}`}>
                شروع رایگان با تعیین سطح
              </Link>
            </article>

            <article className={`${styles.planCard} ${styles.featuredCard}`}>
              {currentPlus.badge_fa && (
                <div className={styles.featuredBadge}>
                  <span aria-hidden="true">✨</span>
                  <span>{currentPlus.badge_fa}</span>
                </div>
              )}
              <div className={styles.cardHeader}>
                <div className={styles.planTypeRow}>
                  <h3 className={`${styles.planName} ${styles.featuredName}`}>{currentPlus.name_fa}</h3>
                </div>
                <p className={styles.planDesc}>{currentPlus.note_fa}</p>
                <div className={styles.priceBlock}>
                  <span className={`${styles.priceAmount} ${styles.featuredPriceAmount}`}>
                    {formatToman(getEffectivePrice(currentPlus))}
                  </span>
                  <span className={styles.priceUnit}>تومان</span>
                  <span className={styles.pricePeriod}>/ {currentPlus.duration_days.toLocaleString("fa-IR")} روز</span>
                </div>
                <div className={styles.perMonthNote}>
                  <span>✓</span>
                  <span>
                    ماهی فقط {formatToman(Math.round(((getEffectivePrice(currentPlus) * 30) / Math.max(1, currentPlus.duration_days)) / 1000) * 1000)} تومان — بدون تمدید خودکار
                  </span>
                </div>
              </div>
              <ul className={styles.cardFeatures}>
                {(currentPlus.features_fa || []).map((feat) => (
                  <li key={feat} className={styles.featureItem}>
                    <span className={styles.featureIconGranted}>✓</span>
                    <span>{feat}</span>
                  </li>
                ))}
                {getExclusionNote(currentPlus) && (
                  <li className={`${styles.featureItem} ${styles.featureItemExclusionRow}`}>
                    <span className={styles.featureIconDenied} aria-hidden="true">✕</span>
                    <span className={styles.featureItemDenied}>{getExclusionNote(currentPlus)}</span>
                  </li>
                )}
              </ul>
              {salesOpen ? (
                <Link
                  href={`/checkout?order_type=subscription_plan&plan_id=${encodeURIComponent(currentPlus.code)}`}
                  className={`${styles.ctaBtn} ${styles.primaryCta}`}
                >
                  خرید {currentPlus.name_fa} ({formatToman(getEffectivePrice(currentPlus))} تومان)
                </Link>
              ) : (
                <Link href="/skills" className={`${styles.ctaBtn} ${styles.primaryCta}`}>
                  شروع تمرین‌های رایگان سطح A1 ←
                </Link>
              )}
            </article>
          </div>
        </section>
      )}

      {/* TAB 3: IELTS PRO + MOCK PACKS */}
      {activeTab === "ielts" && (
        <section aria-label="بسته‌های آمادگی آیلتس">
          <div className={styles.sectionIntro}>
            <h2 className={styles.sectionIntroTitle}>
              آمادگی آیلتس — اشتراک کامل IELTS Pro یا بسته آزمون آزمایشی (ماک)
            </h2>
            <p className={styles.sectionIntroDesc}>
              اگر می‌خواهید هر روز تمرین کنید، توی کارگاه‌های رفع اشکال شرکت کنید و روزی ۴۰ بار رایتینگ و اسپیکینگتون رو با هوش مصنوعی نمره‌دهی کنید، <strong>اشتراک کامل IELTS Pro</strong> براتون عالیه. اما اگر فقط می‌خواهید بدون اشتراک ماهانه ۳ یا ۶ بار آزمون آزمایشی کامپیوتری بدید، <strong>بسته ماک</strong> انتخاب کنید.
            </p>
          </div>

          <div className={styles.cardsGridFour}>
            {[...planGroups.ieltsSub, ...planGroups.ieltsPacks].map((plan) => {
              const isPack = plan.product_family === "ielts_pack";
              const orderType = isPack ? "credit_pack" : "subscription_plan";
              const effectivePrice = getEffectivePrice(plan);
              const exclusionNote = getExclusionNote(plan);
              return (
                <article
                  key={plan.code}
                  className={`${styles.planCard} ${plan.is_featured ? styles.featuredCard : ""}`}
                >
                  {plan.badge_fa && (
                    <div className={styles.featuredBadge}>
                      <span aria-hidden="true">{isPack ? "🎫" : "🎓"}</span>
                      <span>{plan.badge_fa}</span>
                    </div>
                  )}
                  <div className={styles.cardHeader}>
                    <h3 className={`${styles.planName} ${plan.is_featured ? styles.featuredName : ""}`}>
                      {plan.name_fa}
                    </h3>
                    <p className={styles.planDesc}>{plan.note_fa}</p>
                    <div className={styles.priceBlock}>
                      <span className={`${styles.priceAmount} ${plan.is_featured ? styles.featuredPriceAmount : ""}`}>
                        {formatToman(effectivePrice)}
                      </span>
                      <span className={styles.priceUnit}>تومان</span>
                      <span className={styles.pricePeriod}>
                        {isPack
                          ? `/ ${plan.credits_granted} آزمون کامل`
                          : `/ ${plan.duration_days.toLocaleString("fa-IR")} روز`}
                      </span>
                    </div>
                  </div>
                  <ul className={styles.cardFeatures}>
                    {(plan.features_fa || []).map((feat) => (
                      <li key={feat} className={styles.featureItem}>
                        <span className={styles.featureIconGranted}>✓</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                    {exclusionNote && (
                      <li className={`${styles.featureItem} ${styles.featureItemExclusionRow}`}>
                        <span className={styles.featureIconDenied} aria-hidden="true">✕</span>
                        <span className={styles.featureItemDenied}>{exclusionNote}</span>
                      </li>
                    )}
                  </ul>
                  {salesOpen ? (
                    <Link
                      href={`/checkout?order_type=${orderType}&plan_id=${encodeURIComponent(plan.code)}`}
                      className={`${styles.ctaBtn} ${plan.is_featured ? styles.primaryCta : styles.secondaryCta}`}
                    >
                      انتخاب و خرید ({formatToman(effectivePrice)} تومان)
                    </Link>
                  ) : (
                    <Link
                      href="/ielts"
                      className={`${styles.ctaBtn} ${plan.is_featured ? styles.primaryCta : styles.secondaryCta}`}
                    >
                      دیدن محیط آزمون آیلتس ←
                    </Link>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 4: TEACHERS & SCHOOLS */}
      {activeTab === "b2b" && (
        <section aria-label="بخش مخصوص اساتید و مدارس">
          <div className={styles.sectionIntro}>
            <h2 className={styles.sectionIntroTitle}>
              مخصوص اساتید و مدارس — کلاس آنلاین رایگان + خرید گروهی با تخفیف ویژه
            </h2>
            <p className={styles.sectionIntroDesc}>
              زبان‌آموزها برای دیدن اساتید و رزرو کلاس آنلاین هیچ اشتراکی نمی‌خرند؛ معلم‌ها و مدارس هم می‌تونند کلاس‌هاشون رو یکپارچه مدیریت کنند و برای دانش‌آموزهاشون کد فعال‌سازی گروهی با ۴۰ تا ۵۰ درصد تخفیف بگیرند.
            </p>
          </div>

          <div className={styles.cardsGrid}>
            <article className={styles.planCard}>
              <div className={styles.cardHeader}>
                <div className={styles.planTypeRow}>
                  <h3 className={styles.planName}>برای اساتید و کلاس‌های آنلاین</h3>
                  <span className={styles.planDurationBadge}>ورود کاملاً رایگان</span>
                </div>
                <p className={styles.planDesc}>
                  هم زبان‌آموزها رایگان استاد انتخاب می‌کنند و کلاس می‌گیرند، هم خود اساتید می‌تونند رایگان شروع به تدریس و مدیریت شاگردهاشون کنند.
                </p>
                <div className={styles.priceBlock}>
                  <span className={styles.priceAmount}>۰</span>
                  <span className={styles.priceUnit}>تومان</span>
                  <span className={styles.pricePeriod}>/ بدون نیاز به اشتراک</span>
                </div>
              </div>
              <ul className={styles.cardFeatures}>
                <li className={styles.featureItem}><span className={styles.featureIconGranted}>✓</span><span>برای زبان‌آموز: پول کلاس تا پایان جلسه نزد ایندورا امانت می‌مونه تا خیالتون از کیفیت کلاس راحت باشه</span></li>
                <li className={styles.featureItem}><span className={styles.featureIconGranted}>✓</span><span>شاگردهایی که کلاس فعال دارند، جعبه لایتنر و بخش تکالیفشون رایگان باز می‌شه</span></li>
                <li className={styles.featureItem}><span className={styles.featureIconGranted}>✓</span><span>برای اساتید: مدیریت رایگان تا ۵ شاگرد + کارمزد فقط ۳٪ برای شاگردهایی که خودتون دعوت کنید</span></li>
              </ul>
              <div style={{ display: "grid", gap: "0.55rem" }}>
                <Link href="/teachers" className={`${styles.ctaBtn} ${styles.secondaryCta}`}>
                  دیدن لیست اساتید و کلاس‌ها ←
                </Link>
                <Link href="/teach" className={`${styles.ctaBtn} ${styles.primaryCta}`}>
                  مدرس هستید؟ تدریس در ایندورا با کارمزد ۳٪ ←
                </Link>
              </div>
            </article>

            <article className={`${styles.planCard} ${styles.featuredCard}`}>
              <div className={styles.featuredBadge}>
                <span aria-hidden="true">🏫</span>
                <span>تخفیف ۴۰٪ تا ۵۰٪ برای مدارس</span>
              </div>
              <div className={styles.cardHeader}>
                <div className={styles.planTypeRow}>
                  <h3 className={`${styles.planName} ${styles.featuredName}`}>خرید گروهی برای مدارس و دبیران</h3>
                </div>
                <p className={styles.planDesc}>
                  اگر دبیر زبان یا مدیر مدرسه هستید و می‌خواهید برای ۲۰ تا ۲۰۰ دانش‌آموز بسته کامل «زبان دبیرستان و تمرین تا ۲۰» بگیرید، کد فعال‌سازی اختصاصی با نام مدرسه خودتون تحویل می‌گیرید.
                </p>
                <div className={styles.priceBlock}>
                  <span className={`${styles.priceAmount} ${styles.featuredPriceAmount}`}>۴۰–۵۰٪</span>
                  <span className={styles.priceUnit}>تخفیف گروهی</span>
                </div>
              </div>
              <ul className={styles.cardFeatures}>
                <li className={styles.featureItem}><span className={styles.featureIconGranted}>✓</span><span>تحویل فوری فایل کدهای یک‌بارمصرف اختصاصی با پیشوند نام مدرسه یا دبیر</span></li>
                <li className={styles.featureItem}><span className={styles.featureIconGranted}>✓</span><span>آزمون‌ساز آنلاین برای برگزاری امتحان کلاسی با بانک سوال استاندارد</span></li>
                <li className={styles.featureItem}><span className={styles.featureIconGranted}>✓</span><span>کارنامه پیشرفت دانش‌آموزها و نمایش دقیق نقاط ضعف هر کلاس</span></li>
              </ul>
              <Link href="/support" className={`${styles.ctaBtn} ${styles.primaryCta}`}>
                درخواست مشاوره و پیش‌فاکتور مدرسه ←
              </Link>
            </article>
          </div>

          {/* Phase 5: Teacher Pro & Institute Pro SaaS Plans */}
          {planGroups.teacherSaas.length > 0 && (
            <div style={{ marginBlockStart: "2rem" }}>
              <div className={styles.sectionIntro}>
                <h3 className={styles.sectionIntroTitle}>
                  پنل حرفه‌ای اساتید و آموزشگاه‌ها (برای بیش از ۵ شاگرد فعال)
                </h3>
                <p className={styles.sectionIntroDesc}>
                  تا ۵ شاگرد فعال و ۲ آزمون آنلاین همیشه رایگان است. وقتی تعداد شاگردها یا آزمون‌هاتون بیشتر شد، با یکی از دو پلن زیر بدون محدودیت مدیریت کنید و برای والدین گزارش ماهانه بفرستید.
                </p>
              </div>
              <div className={styles.cardsGrid}>
                {planGroups.teacherSaas.map((plan) => {
                  const effectivePrice = getEffectivePrice(plan);
                  return (
                    <article
                      key={plan.code}
                      className={`${styles.planCard} ${plan.is_featured ? styles.featuredCard : ""}`}
                    >
                      {plan.badge_fa && (
                        <div className={styles.featuredBadge}>
                          <span aria-hidden="true">{plan.is_featured ? "🧑‍🏫" : "🏛️"}</span>
                          <span>{plan.badge_fa}</span>
                        </div>
                      )}
                      <div className={styles.cardHeader}>
                        <h3 className={`${styles.planName} ${plan.is_featured ? styles.featuredName : ""}`}>
                          {plan.name_fa}
                        </h3>
                        <p className={styles.planDesc}>{plan.note_fa}</p>
                        <div className={styles.priceBlock}>
                          <span className={`${styles.priceAmount} ${plan.is_featured ? styles.featuredPriceAmount : ""}`}>
                            {formatToman(effectivePrice)}
                          </span>
                          <span className={styles.priceUnit}>تومان</span>
                          <span className={styles.pricePeriod}>/ ماهانه</span>
                        </div>
                      </div>
                      <ul className={styles.cardFeatures}>
                        {(plan.features_fa || []).map((feat) => (
                          <li key={feat} className={styles.featureItem}>
                            <span className={styles.featureIconGranted} aria-hidden="true">✓</span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                      {salesOpen ? (
                        <Link
                          href={`/checkout?order_type=subscription_plan&plan_id=${encodeURIComponent(plan.code)}`}
                          className={`${styles.ctaBtn} ${plan.is_featured ? styles.primaryCta : styles.secondaryCta}`}
                        >
                          فعال‌سازی {plan.name_fa} ({formatToman(effectivePrice)} تومان)
                        </Link>
                      ) : (
                        <Link
                          href="/teach"
                          className={`${styles.ctaBtn} ${plan.is_featured ? styles.primaryCta : styles.secondaryCta}`}
                        >
                          شروع رایگان تا ۵ شاگرد ←
                        </Link>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 3 TRUST BADGES STRIP */}
      <section className={styles.trustStrip} aria-label="تضمین‌های پرداخت و شفافیت">
        <div className={styles.trustCard}>
          <span className={styles.trustIcon} aria-hidden="true">🛡️</span>
          <div>
            <h3 className={styles.trustTitle}>پرداخت امن با درگاه رسمی شاپرک</h3>
            <p className={styles.trustDesc}>همه پرداخت‌ها روی درگاه رمزنگاری‌شده بانکی شاپرک و زرین‌پال با رسید رسمی انجام می‌شه.</p>
          </div>
        </div>
        <div className={styles.trustCard}>
          <span className={styles.trustIcon} aria-hidden="true">⚡</span>
          <div>
            <h3 className={styles.trustTitle}>باز شدن فوری دسترسی شما</h3>
            <p className={styles.trustDesc}>همون لحظه بعد از پرداخت یا وارد کردن کد مدرسه، بسته شما بدون معطلی فعال می‌شه.</p>
          </div>
        </div>
        <div className={styles.trustCard}>
          <span className={styles.trustIcon} aria-hidden="true">🤝</span>
          <div>
            <h3 className={styles.trustTitle}>بدون تمدید خودکار و هزینه پنهان</h3>
            <p className={styles.trustDesc}>هیچ پولی خودکار از کارتتون کم نمی‌شه؛ بسته‌های زبان دبیرستان هم فقط یک‌بار پرداخت هستند.</p>
          </div>
        </div>
      </section>

      {/* REDEEM VOUCHER / B2B SCHOOL CODE BOX */}
      <section aria-label="فعال‌سازی کد مدرسه یا کد هدیه" className={styles.redeemBox}>
        <div className={styles.redeemInner}>
          <div>
            <h2 className={styles.redeemTitle}>🔑 کد مدرسه یا کد هدیه دارید؟</h2>
            <p className={styles.redeemDesc}>
              اگر مدرسه یا دبیرتون به شما کد داده (مثل <code dir="ltr">SCH-XXXX-XXXX</code>)، همین‌جا واردش کنید تا همون لحظه بسته‌تون باز بشه.
            </p>
          </div>
          <form onSubmit={handleRedeem} className={styles.redeemForm}>
            <input
              type="text"
              value={redeemInput}
              onChange={(e) => setRedeemInput(e.target.value.toUpperCase())}
              placeholder="END-XXXX-XXXX"
              aria-label="کد فعال‌سازی"
              dir="ltr"
              className={styles.redeemInput}
            />
            <button
              type="submit"
              disabled={redeeming || !redeemInput.trim()}
              className={`${styles.ctaBtn} ${styles.primaryCta} ${styles.redeemSubmit}`}
            >
              {redeeming ? "در حال بررسی…" : "فعال‌سازی فوری کد"}
            </button>
          </form>
        </div>
        {redeemResult && (
          <p role="status" className={redeemResult.ok ? styles.redeemFeedbackOk : styles.redeemFeedbackErr}>
            {redeemResult.text}
          </p>
        )}
      </section>

      {/* PRICE ANCHOR: ALL-ACCESS VIP BUNDLE */}
      {planGroups.allAccess && (
        <section aria-label="بسته جامع VIP همه بخش‌های سایت با هم" className={styles.vipBanner}>
          <div className={styles.vipBody}>
            <span className={styles.kicker}>
              👑 بسته جامع VIP — عالی برای خانواده‌ها یا کسانی که چند هدف هم‌زمان دارند
            </span>
            <h2 className={styles.vipTitle}>{planGroups.allAccess.name_fa}</h2>
            <p className={styles.vipDesc}>
              با یک خرید برای ۹۰ روز همه‌چیز باز می‌شه: کل زبان عمومی (A1 تا C2) + کل اشتراک آیلتس (IELTS Pro) + هر ۳ پایه زبان دبیرستان و ۹۸۰ سوال تمرین تا ۲۰ + ۲ آزمون آزمایشی کامل آیلتس هدیه + روزی ۴۰ بار تمرین با هوش مصنوعی.
            </p>
          </div>
          <div className={styles.vipActionCol}>
            <div className={styles.priceBlock}>
              <span className={`${styles.priceAmount} ${styles.featuredPriceAmount}`}>
                {formatToman(getEffectivePrice(planGroups.allAccess))}
              </span>
              <span className={styles.priceUnit}>تومان / ۹۰ روز</span>
            </div>
            {salesOpen ? (
              <Link
                href={`/checkout?order_type=subscription_plan&plan_id=${encodeURIComponent(planGroups.allAccess.code)}`}
                className={`${styles.ctaBtn} ${styles.primaryCta}`}
              >
                خرید بسته جامع VIP ←
              </Link>
            ) : (
              <span className={styles.pricePeriod}>فعال‌سازی همزمان با بازگشایی درگاه رسمی</span>
            )}
          </div>
        </section>
      )}

      {/* UNIFIED COMPARISON MATRIX (Desktop Table + Mobile Stacked Cards) */}
      <section className={styles.tableSection} aria-labelledby="matrix-title">
        <div className={styles.tableHeader}>
          <h2 id="matrix-title" className={styles.tableTitle}>
            مقایسه ساده و دقیق: با هر بسته دقیقاً چی گیرتون میاد؟
          </h2>
          <p className={styles.tableSubtitle}>
            تفاوت دقیق نسخه رایگان، زبان دبیرستان، زبان عمومی و آمادگی آیلتس در یک نگاه
          </p>
        </div>

        {/* Desktop Table */}
        <div className={styles.tableScrollWrap} role="region" aria-labelledby="matrix-title" tabIndex={0}>
          <table className={styles.comparisonTable}>
            <thead>
              <tr>
                <th scope="col">بخش و امکانات ایندورا</th>
                <th scope="col">رایگان</th>
                <th scope="col">زبان دبیرستان</th>
                <th scope="col" className={styles.highlightTh}>زبان عمومی</th>
                <th scope="col">آمادگی آیلتس</th>
              </tr>
            </thead>
            <tbody>
              {MATRIX_ROWS.map((row) => (
                <tr key={row.feature}>
                  <th scope="row" className={styles.featureNameCell}>
                    {row.feature}
                    {row.sub ? <span className={styles.featureSubDesc}>{row.sub}</span> : null}
                  </th>
                  <td className={styles.valueCell}>{row.free}</td>
                  <td className={styles.valueCell}>{row.highschool}</td>
                  <td className={`${styles.valueCell} ${styles.highlightValueCell}`}>{row.plus}</td>
                  <td className={styles.valueCell}>{row.ielts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards (< 768px — Zero Horizontal Scroll!) */}
        <div className={styles.mobileMatrixCards} aria-label="کارت‌های مقایسه موبایل">
          {MATRIX_ROWS.map((row) => (
            <article key={`mob-${row.feature}`} className={styles.mobileMatrixCard}>
              <h3 className={styles.mobileMatrixCardTitle}>{row.feature}</h3>
              {row.sub && <p className={styles.mobileMatrixCardSub}>{row.sub}</p>}
              <div className={styles.mobileMatrixGrid}>
                <div className={styles.mobileMatrixCell}>
                  <span className={styles.mobileMatrixCellLabel}>رایگان</span>
                  <span className={styles.mobileMatrixCellVal}>{row.free}</span>
                </div>
                <div className={styles.mobileMatrixCell}>
                  <span className={styles.mobileMatrixCellLabel}>زبان دبیرستان</span>
                  <span className={styles.mobileMatrixCellVal}>{row.highschool}</span>
                </div>
                <div className={styles.mobileMatrixCell}>
                  <span className={styles.mobileMatrixCellLabel}>زبان عمومی</span>
                  <span className={styles.mobileMatrixCellVal}>{row.plus}</span>
                </div>
                <div className={styles.mobileMatrixCell}>
                  <span className={styles.mobileMatrixCellLabel}>آمادگی آیلتس</span>
                  <span className={styles.mobileMatrixCellVal}>{row.ielts}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 5-QUESTION CONVERSION FAQ ACCORDION */}
      <section className={styles.faqSection} aria-labelledby="pricing-faq-title">
        <div className={styles.tableHeader}>
          <h2 id="pricing-faq-title" className={styles.tableTitle}>
            سوال‌های پرتکرار قبل از خرید
          </h2>
          <p className={styles.tableSubtitle}>
            جواب ساده و روراست به سوال‌هایی که معمولاً قبل از انتخاب بسته پیش میاد
          </p>
        </div>

        <div className={styles.faqList}>
          {FAQ_ITEMS.map((item, idx) => (
            <details key={item.q} className={styles.faqItem} open={idx === 0}>
              <summary className={styles.faqSummary}>
                <span>{item.q}</span>
                <span className={styles.faqChevron} aria-hidden="true">▾</span>
              </summary>
              <p className={styles.faqAnswer}>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Support Box */}
      <aside className={styles.bottomAssistance} aria-label="راهنمایی و پشتیبانی">
        <div className={styles.assistanceText}>
          <h3 className={styles.assistanceTitle}>هنوز مطمئن نیستید کدوم بسته به دردتون می‌خوره؟</h3>
          <p className={styles.assistanceDesc}>
            به ما پیام بدید تا خیلی سریع و صادقانه راهنماییتون کنیم کدوم مسیر (زبان دبیرستان، زبان عمومی، آمادگی آیلتس یا خرید گروهی مدرسه) براتون بهتره.
          </p>
        </div>
        <Link href="/support" className={styles.supportLink}>
          <span>گفت‌وگو با پشتیبانی</span>
          <span aria-hidden="true">←</span>
        </Link>
      </aside>
    </div>
  );
}
