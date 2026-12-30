"use client";

import { Button, Input } from "@endoora/ui";
import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./checkout.module.css";
import {
  fetchUserWallet,
  initiateCheckout,
  validateVoucherCode,
  fetchSessionPackageDetail,
  fetchIeltsHumanReviewOrderDetail,
  UserWallet,
  SessionBooking,
  SessionPackageItem,
  IeltsHumanReviewOrderItem,
  PlatformPricingPlan,
  VoucherValidationResult,
  fetchPublicPricingPlans,
  formatTehranDateOnly,
  formatTehranTimeOnly,
} from "../../lib/marketplace";
import { endooraApi } from "../../lib/endoora-api";

function CheckoutContent() {
  const params = useSearchParams();
  return <CheckoutOrder key={params.toString()} searchParams={params} />;
}

function CheckoutOrder({ searchParams }: { searchParams: URLSearchParams }) {
  const router = useRouter();

  const orderType = (searchParams.get("order_type") || "booking_session") as
    | "booking_session"
    | "subscription_plan"
    | "product_pass"
    | "credit_pack"
    | "session_package"
    | "ielts_human_review"
    | "wallet_topup";
  const isPlanOrder =
    orderType === "subscription_plan" ||
    orderType === "product_pass" ||
    orderType === "credit_pack";
  const orderId = searchParams.get("order_id") || "";
  const planId = searchParams.get("plan_id") || orderId;
  const initialAmount = searchParams.get("amount") ?? "100000";

  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [wallet, setWallet] = useState<UserWallet | null>(null);
  const [salesOpen, setSalesOpen] = useState(false);
  const [booking, setBooking] = useState<SessionBooking | null>(null);
  const [sessionPkg, setSessionPkg] = useState<SessionPackageItem | null>(null);
  const [humanReview, setHumanReview] = useState<IeltsHumanReviewOrderItem | null>(null);
  const [plan, setPlan] = useState<PlatformPricingPlan | null>(null);
  const [topupInput, setTopupInput] = useState(initialAmount);
  const topupAmount = Number(topupInput);

  // Coupon / Referral code state
  const [voucherInput, setVoucherInput] = useState("");
  const [validatingVoucher, setValidatingVoucher] = useState(false);
  const [appliedVoucher, setAppliedVoucher] = useState<VoucherValidationResult | null>(null);
  const [voucherError, setVoucherError] = useState<string | null>(null);

  const [selectedGateway, setSelectedGateway] = useState<"wallet" | "zarinpal">("zarinpal");

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setError(null);
      try {
        // 1. Fetch user wallet
        try {
          const wRes = await fetchUserWallet();
          setWallet(wRes.wallet);
          setSalesOpen(
            orderType === "booking_session" || orderType === "session_package"
              ? wRes.booking_sales_open === true
              : orderType === "ielts_human_review"
                ? true
                : orderType === "wallet_topup" && wRes.wallet_topups_open === true
          );
        } catch {
          setError("اطلاعات کیف پول دریافت نشد. صفحه را دوباره بارگذاری کنید.");
        }

        if (orderType === "booking_session" && !orderId) {
          setError("شناسه رزرو یافت نشد.");
        } else if (orderType === "booking_session") {
          try {
            const bRes = await endooraApi<SessionBooking>(`/api/marketplace/bookings/${encodeURIComponent(orderId)}/`);
            setBooking(bRes);
          } catch {
            setError("اطلاعات جلسه رزرو شده یافت نشد یا دسترسی غیرمجاز است.");
          }
        } else if (orderType === "session_package") {
          if (!orderId) {
            setError("شناسه بسته جلسات یافت نشد.");
          } else {
            try {
              const pRes = await fetchSessionPackageDetail(orderId);
              setSessionPkg(pRes.package);
            } catch {
              setError("اطلاعات بسته جلسات یافت نشد یا دسترسی غیرمجاز است.");
            }
          }
        } else if (orderType === "ielts_human_review") {
          if (!orderId) {
            setError("شناسه سفارش تصحیح انسانی یافت نشد.");
          } else {
            try {
              const hRes = await fetchIeltsHumanReviewOrderDetail(orderId);
              setHumanReview(hRes.order);
            } catch {
              setError("اطلاعات سفارش تصحیح انسانی یافت نشد.");
            }
          }
        } else if (isPlanOrder) {
          try {
            const plansRes = await fetchPublicPricingPlans();
            const found = plansRes.plans.find((p) => p.id === planId || p.code === planId);
            if (!plansRes.subscription_sales_open) throw new Error("فروش اشتراک و محصولات آموزشی فعلاً بسته است.");
            if (!found) throw new Error("پلن یا محصول مورد نظر یافت نشد.");
            setPlan(found);
          } catch (error) {
            setPlan(null);
            setError(error instanceof Error ? error.message : "اطلاعات محصول دریافت نشد.");
          }
        } else if (orderType !== "wallet_topup") {
          setError("نوع سفارش معتبر نیست.");
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "خطا در بارگذاری اطلاعات سفارش.");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [orderType, orderId, planId, isPlanOrder]);

  // Compute base and final payable amount
  let baseAmountToman = 0;
  let itemName = "سفارش ایندورا";
  let itemDescription = "";

  if (orderType === "booking_session") {
    baseAmountToman = booking ? parseInt(String(booking.rate_toman), 10) : 0;
    itemName = booking
      ? `رزرو جلسه ${booking.duration_minutes} دقیقه‌ای ${booking.target_skill}`
      : "رزرو جلسه آموزشی";
    itemDescription = booking
      ? `زمان: ${formatTehranDateOnly(booking.scheduled_start)} ساعت ${formatTehranTimeOnly(booking.scheduled_start)}`
      : "";
  } else if (orderType === "session_package") {
    baseAmountToman = sessionPkg ? sessionPkg.total_price_toman : 0;
    itemName = sessionPkg
      ? `بسته ${sessionPkg.total_sessions} جلسه‌ای با استاد ${sessionPkg.teacher_name}`
      : "بسته جلسات آموزشی";
    itemDescription = sessionPkg
      ? `هر جلسه ${sessionPkg.duration_minutes} دقیقه • نگهداری امن در حساب امانی (آزادسازی جلسه‌به‌جلسه) + جعبه لایتنر رایگان`
      : "";
  } else if (orderType === "ielts_human_review") {
    baseAmountToman = humanReview ? humanReview.price_toman : 0;
    itemName = humanReview
      ? `تصحیح انسانی ${humanReview.skill_display}`
      : "تصحیح انسانی آیلتس";
    itemDescription = "ارزیابی توسط ممتحن انسانی با نمره Band، ریزنمرات ۴ معیار آیلتس و تحلیل کامل فارسی (تحویل ۲۴ تا ۴۸ ساعته)";
  } else if (isPlanOrder) {
    baseAmountToman = plan ? (plan.effective_price_toman ?? plan.price_toman_number) : 0;
    itemName = plan ? plan.name_fa : "محصول آموزشی ایندورا";
    itemDescription = plan ? (plan.note_fa || `${plan.duration_days} روز دسترسی`) : "";
  } else if (orderType === "wallet_topup") {
    baseAmountToman = Number.isSafeInteger(topupAmount) && Number.isSafeInteger(topupAmount * 10)
      && topupAmount >= 10000 ? topupAmount : 0;
    itemName = "شارژ کیف پول کاربری ایندورا";
    itemDescription = "مبلغ بلافاصله پس از پرداخت به موجودی حساب شما افزوده می‌شود.";
  }

  const discountToman = isPlanOrder && appliedVoucher ? appliedVoucher.discount_toman : 0;
  const payableAmountToman = Math.max(0, baseAmountToman - discountToman);
  const payableAmountRial = payableAmountToman * 10;
  const walletBalance = wallet?.available_balance_toman ?? 0;
  const hasSufficientWallet = payableAmountToman > 0 && walletBalance >= payableAmountToman;

  const canCheckout = isPlanOrder
    ? !!plan
    : orderType === "session_package"
      ? !!sessionPkg && salesOpen
      : orderType === "ielts_human_review"
        ? !!humanReview
        : salesOpen;
  const [keys] = useState(() => new Map<string, string>());

  const handleApplyVoucher = async () => {
    if (!plan || !voucherInput.trim() || validatingVoucher) return;
    setValidatingVoucher(true);
    setVoucherError(null);
    try {
      const res = await validateVoucherCode({
        code: voucherInput.trim(),
        plan_id: plan.code,
      });
      setAppliedVoucher(res);
    } catch (err: unknown) {
      setAppliedVoucher(null);
      setVoucherError(err instanceof Error ? err.message : "کد تخفیف معتبر نیست.");
    } finally {
      setValidatingVoucher(false);
    }
  };

  const handlePay = async () => {
    if (paying || !canCheckout ||
        (selectedGateway === "wallet" && !hasSufficientWallet)) return;
    const voucherKey = appliedVoucher?.code ?? "";
    const orderKey = [orderType, plan?.id ?? orderId, selectedGateway, payableAmountToman, voucherKey].join("/");
    if (!keys.has(orderKey)) keys.set(orderKey, crypto.randomUUID());
    if (payableAmountToman <= 0) {
      setError("مبلغ قابل پرداخت معتبر نیست.");
      return;
    }

    setPaying(true);
    setError(null);

    try {
      const res = await initiateCheckout({
        order_type: orderType,
        order_id:
          orderType === "booking_session" ||
          orderType === "session_package" ||
          orderType === "ielts_human_review"
            ? orderId
            : isPlanOrder
              ? (plan?.id || planId)
              : undefined,
        amount_toman: payableAmountToman,
        gateway_provider: selectedGateway,
        idempotency_key: keys.get(orderKey),
        voucher_code: voucherKey || undefined,
      });

      const { checkout } = res;

      if (checkout.paid_via_wallet) {
        // 1-Click pay succeeded immediately
        router.replace(`/checkout/callback?wallet=true&transaction_id=${encodeURIComponent(checkout.transaction_id)}`);
      } else if (checkout.payment_url) {
        // Redirect to gateway or sandbox callback
        window.location.assign(checkout.payment_url);
      } else {
        throw new Error("درگاه نشانی پرداخت معتبری برنگرداند. دوباره تلاش کنید.");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "خطا در برقراری ارتباط با درگاه پرداخت.");
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <p style={{ textAlign: "center", color: "var(--color-text-secondary)" }}>
            در حال بارگذاری اطلاعات سبد خرید و درگاه پرداخت...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>تسویه حساب و پرداخت امن</h1>
        <p className={styles.subtitle}>
          انتخاب شیوه پرداخت با تضمین حساب امانی و اتصال به شبکه پرداخت شاپرک
        </p>
      </header>

      {error && <div role="alert" className={styles.alertBox}>{error}</div>}
      {!error && !canCheckout && (
        <div role="status" className={styles.alertBox}>
          {orderType === "wallet_topup" ? "شارژ کیف پول فعلاً فعال نیست." : "پرداخت برای این سفارش فعلاً فعال نیست."}
        </div>
      )}

      <div className={styles.grid}>
        {/* Order Details & Summary Column */}
        <div className={styles.card}>
          <h2 className={styles.sectionTitle}>
            <span>📋</span>
            <span>مشخصات سفارش</span>
          </h2>

          <div className={styles.orderItem}>
            <div className={styles.itemHeader}>
              <h3 className={styles.itemName}>{itemName}</h3>
            </div>
            {itemDescription && <p className={styles.itemMeta}>{itemDescription}</p>}
          </div>

          {orderType === "wallet_topup" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              <label htmlFor="checkout-topup" style={{ fontSize: "var(--font-size-sm)", fontWeight: 600 }}>
                مبلغ شارژ (تومان):
              </label>
              <Input
                id="checkout-topup"
                type="number"
                min={10000}
                step={1}
                disabled={paying}
                aria-invalid={!payableAmountToman}
                aria-describedby="topup-help"
                value={topupInput}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTopupInput(e.target.value)}
                style={{
                  padding: "var(--space-3)",
                  borderRadius: "var(--radius-card)",
                  border: "1px solid var(--color-border)",
                  fontSize: "var(--font-size-base)",
                  direction: "ltr",
                  textAlign: "end",
                }}
              />
              <span id="topup-help">حداقل ۱۰٬۰۰۰ تومان، بدون اعشار</span>
              <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
                {[100000, 200000, 500000, 1000000].map((preset) => (
                  <Button
                    key={preset}
                    type="button"
                    variant={topupAmount === preset ? "primary" : "secondary"}
                    size="sm"
                    disabled={paying}
                    onClick={() => setTopupInput(String(preset))}
                  >
                    {preset.toLocaleString("fa-IR")} تومان
                  </Button>
                ))}
              </div>
            </div>
          )}

          {isPlanOrder && plan && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginBlock: "0.75rem" }}>
              <label htmlFor="checkout-voucher" style={{ fontSize: "var(--font-size-sm)", fontWeight: 700 }}>
                کد تخفیف یا کد دعوت دوستان (اختیاری):
              </label>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <Input
                  id="checkout-voucher"
                  type="text"
                  placeholder="مثلاً REF-XXXXXX یا کد تخفیف"
                  value={voucherInput}
                  disabled={paying || validatingVoucher}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setVoucherInput(e.target.value.toUpperCase());
                    if (appliedVoucher) setAppliedVoucher(null);
                  }}
                  style={{ direction: "ltr", fontFamily: "monospace", fontWeight: 700 }}
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={paying || validatingVoucher || !voucherInput.trim()}
                  onClick={handleApplyVoucher}
                >
                  {validatingVoucher ? "بررسی…" : "اعمال کد"}
                </Button>
              </div>
              {voucherError && (
                <span role="alert" style={{ fontSize: "var(--font-size-xs)", color: "var(--color-error-text)" }}>
                  {voucherError}
                </span>
              )}
              {appliedVoucher && (
                <span role="status" style={{ fontSize: "var(--font-size-xs)", color: "var(--color-success-green)", fontWeight: 700 }}>
                  ✓ کد {appliedVoucher.code} اعمال شد ({appliedVoucher.discount_toman.toLocaleString("fa-IR")} تومان تخفیف)
                </span>
              )}
            </div>
          )}

          <div className={styles.priceBreakdown}>
            <div className={styles.priceRow}>
              <span>مبلغ پایه سفارش:</span>
              <span className={styles.priceValue}>{baseAmountToman.toLocaleString("fa-IR")} تومان</span>
            </div>
            {discountToman > 0 && (
              <div className={styles.priceRow}>
                <span>تخفیف کد ({appliedVoucher?.code}):</span>
                <span style={{ color: "var(--color-success-green)", fontWeight: 700 }}>
                  −{discountToman.toLocaleString("fa-IR")} تومان
                </span>
              </div>
            )}


            <div className={styles.priceRow}>
              <span>معادل ریالی درگاه شاپرک:</span>
              <span className={styles.priceValue}>{payableAmountRial.toLocaleString("fa-IR")} ریال</span>
            </div>
            <div className={styles.priceRow}>
              <span>مالیات و کارمزد درگاه:</span>
              <span style={{ color: "var(--color-success)", fontWeight: 700 }}>رایگان (به عهده پلتفرم)</span>
            </div>
            <div className={styles.priceRowBold}>
              <span>مبلغ نهایی قابل پرداخت:</span>
              <span style={{ color: "var(--color-primary)" }}>
                {payableAmountToman.toLocaleString("fa-IR")} تومان
              </span>
            </div>
            <p className={styles.currencyNote}>
              * کلیه مبالغ در پلتفرم ایندورا به تومان است. ارسال مبالغ به درگاه‌های بانکی شاپرک طبق قانون به ریال محاسبه می‌شود.
            </p>
          </div>

          {/* Escrow Trust Guarantee */}
          {orderType === "booking_session" && (
            <div className={styles.escrowBanner}>
              <span className={styles.escrowIcon}>🛡️</span>
              <div className={styles.escrowText}>
                <h4 className={styles.escrowTitle}>تضمین امن پرداخت امانی (Escrow Settlement)</h4>
                <p className={styles.escrowDesc}>
                  مبلغ پرداختی شما تا اتمام موفقیت‌آمیز جلسه آموزشی و اعلام رضایت در حساب امن امانی ایندورا نگهداری می‌شود و سپس به استاد تسویه خواهد شد. در صورت بروز هرگونه مشکل یا لغو کلاس، وجه بلافاصله مسترد می‌گردد.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Payment Method Selector Column */}
        <div className={styles.card}>
          <h2 className={styles.sectionTitle}>
            <span>💳</span>
            <span>انتخاب روش پرداخت</span>
          </h2>

          <div className={styles.paymentOptions}>
            {/* Wallet 1-Click Pay Option */}
            {orderType !== "wallet_topup" && (
              <label
                className={`${styles.methodCard} ${
                  selectedGateway === "wallet" ? styles.methodCardSelected : ""
                } ${!hasSufficientWallet ? styles.methodCardDisabled : ""}`}
              >
                <Input
                  type="radio"
                  name="gateway"
                  value="wallet"
                  disabled={paying || !hasSufficientWallet}
                  checked={selectedGateway === "wallet"}
                  onChange={() => setSelectedGateway("wallet")}
                  className={styles.methodRadio}
                />
                <div className={styles.methodBody}>
                  <div className={styles.methodTitle}>
                    <span>کیف پول کاربری ایندورا</span>
                    <span
                      className={`${styles.walletBadge} ${
                        hasSufficientWallet ? styles.walletBadgeOk : styles.walletBadgeLow
                      }`}
                    >
                      موجودی: {walletBalance.toLocaleString("fa-IR")} تومان
                    </span>
                  </div>
                  <p className={styles.methodDesc}>
                    {hasSufficientWallet
                      ? "پرداخت آنی ۱ کلیکه بدون نیاز به ورود به درگاه بانکی و دریافت رمز پویا."
                      : "موجودی کیف پول برای این پرداخت کافی نیست. می‌توانید ابتدا کیف پول خود را شارژ کنید."}
                  </p>
                </div>
              </label>
            )}



            {/* ZarinPal Gateway */}
            <label
              className={`${styles.methodCard} ${
                selectedGateway === "zarinpal" ? styles.methodCardSelected : ""
              }`}
            >
              <Input
                type="radio"
                name="gateway"
                value="zarinpal"
                disabled={paying}
                checked={selectedGateway === "zarinpal"}
                onChange={() => setSelectedGateway("zarinpal")}
                className={styles.methodRadio}
              />
              <div className={styles.methodBody}>
                <div className={styles.methodTitle}>
                  <span>درگاه زرین‌پال / شاپرک</span>
                  <span className={styles.walletBadge}>کارت‌های عضو شتاب</span>
                </div>
                <p className={styles.methodDesc}>
                  پرداخت مستقیم آنلاین از طریق کلیه کارت‌های بانکی کشور با اتصال امن SSL به سوئیچ شاپرک.
                </p>
              </div>
            </label>
          </div>

          <Button type="button" variant="primary" loading={paying} onClick={handlePay} disabled={paying || !Number.isSafeInteger(payableAmountToman) || payableAmountToman <= 0 || (selectedGateway === "wallet" && !hasSufficientWallet) || !canCheckout} className={styles.payButton}>
            {paying ? (
              <span>در حال اتصال به درگاه...</span>
            ) : selectedGateway === "wallet" ? (
              <span>تایید و کسر از موجودی کیف پول</span>
            ) : (
              <span>انتقال به درگاه امن پرداخت</span>
            )}
          </Button>

          <div className={styles.securityNote}>
            <span>🔒</span>
            <span>پرداخت تحت بستر پروتکل رمزنگاری امن SSL و مطابق استانداردهای شاپرک بانک مرکزی</span>
          </div>

          <div style={{ textAlign: "center", marginBlockStart: "var(--space-2)" }}>
            <Link
              href={orderType === "booking_session" && orderId ? `/bookings/${orderId}` : "/account"}
              style={{
                fontSize: "var(--font-size-xs)",
                color: "var(--color-text-secondary)",
                textDecoration: "underline",
              }}
            >
              انصراف و بازگشت به صفحه قبلی
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div style={{ padding: "var(--space-8)", textAlign: "center" }}>
          در حال بارگذاری صفحه پرداخت...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
