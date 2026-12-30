"use client";

import { Button } from "@endoora/ui";
import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import styles from "./callback.module.css";
import { endooraApi } from "../../../lib/endoora-api";
import { verifyCheckoutPayment, CheckoutVerifyResult } from "../../../lib/marketplace";

function CallbackContent() {
  const params = useSearchParams();
  return <PaymentReceipt key={params.toString()} searchParams={params} />;
}

function PaymentReceipt({ searchParams }: { searchParams: URLSearchParams }) {

  const authority = searchParams.get("Authority") || searchParams.get("authority") || "";
  const initialStatus = searchParams.get("Status") || searchParams.get("status") || "OK";
  const isWallet = searchParams.get("wallet") === "true";

  const transactionId = searchParams.get("transaction_id") || "";


  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<CheckoutVerifyResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function verify() {
      if (isWallet && !transactionId) {
        setError("شناسه تراکنش یافت نشد.");
        setLoading(false);
        return;
      }
      if (isWallet) {
        try {
          const receipt = await endooraApi<{result: CheckoutVerifyResult}>(`/marketplace/checkout/wallet-receipt/${encodeURIComponent(transactionId)}/`);
          setResult(receipt.result);
        } catch {
          setError("رسید تأییدشده در این حساب پیدا نشد.");
        } finally {
          setLoading(false);
        }
        return;
      }

      if (!authority) {
        setError("کد شناسه پرداخت یافت نشد.");
        setLoading(false);
        return;
      }

      try {
        const verifyRes = await verifyCheckoutPayment({
          authority,
          status: initialStatus,
        });
        setResult(verifyRes.result);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "خطا در بررسی نتیجه پرداخت.");
      } finally {
        setLoading(false);
      }
    }

    verify();
  }, [authority, initialStatus, isWallet, transactionId]);

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.receiptCard}>
          <div className={`${styles.iconWrapper} ${styles.iconSuccess}`}>⏳</div>
          <div className={styles.titleArea}>
            <h1 className={styles.title}>در حال استعلام از شبکه شاپرک...</h1>
            <p className={styles.subtitle}>لطفاً صفحه را نبندید و منتظر دریافت رسید نهایی بمانید.</p>
          </div>
        </div>
      </div>
    );
  }

  const isSuccess = result?.status === "paid";
  const refId = result?.ref_id || (isWallet && isSuccess ? result?.transaction_id : "—");
  const bookingId = result?.booking_id;
  const publicClassId = result?.public_class_id;
  const publicClassUrl = result?.classroom_url || (publicClassId ? `/classroom/${encodeURIComponent(publicClassId)}` : null);

  return (
    <div className={styles.container}>
      <div
        className={`${styles.receiptCard} ${
          isSuccess ? styles.receiptCardSuccess : styles.receiptCardFailed
        }`}
      >
        <div
          className={`${styles.iconWrapper} ${
            isSuccess ? styles.iconSuccess : styles.iconFailed
          }`}
        >
          {isSuccess ? "✓" : "✕"}
        </div>

        <div className={styles.titleArea}>
          <h1 className={styles.title} aria-live="polite">
            {isSuccess ? "پرداخت با موفقیت انجام شد" : error ? "نتیجه پرداخت تأیید نشد" : "پرداخت ناموفق بود"}
          </h1>
          <p className={styles.subtitle}>
            {isSuccess
              ? "سفارش شما با موفقیت در سیستم ایندورا ثبت و فعال گردید."
              : error || result?.error || "تراکنش توسط کاربر لغو شد یا درگاه بانکی تراکنش را تایید نکرد."}
          </p>
        </div>


        {/* Details List */}
        <div className={styles.detailsList}>
          {result?.amount_toman ? (
            <div className={styles.detailRow}>
              <span>مبلغ پرداختی:</span>
              <span className={styles.detailValue}>
                {result.amount_toman.toLocaleString("fa-IR")} تومان
              </span>
            </div>
          ) : null}

          <div className={styles.detailRow}>
            <span>شماره پیگیری / مرجع شاپرک (RefID):</span>
            <span className={styles.detailValue} style={{ direction: "ltr" }}>
              {refId}
            </span>
          </div>

          {result?.card_pan && (
            <div className={styles.detailRow}>
              <span>شماره کارت پرداخت‌کننده:</span>
              <span className={styles.detailValue} style={{ direction: "ltr" }}>
                {result.card_pan}
              </span>
            </div>
          )}

          {authority && (
            <div className={styles.detailRow}>
              <span>شناسه یکتای درگاه (Authority):</span>
              <span
                className={styles.detailValue}
                style={{ direction: "ltr", fontSize: "var(--font-size-xs)" }}
              >
                {authority}
              </span>
            </div>
          )}

          <div className={styles.detailRow}>
            <span>وضعیت نهایی:</span>
            <span
              style={{
                fontWeight: 700,
                color: isSuccess ? "var(--color-success)" : "var(--color-danger)",
              }}
            >
              {isSuccess ? "تایید شده و ثبت در سامانه" : error ? "تأیید نشده" : "ناموفق / لغو شده"}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className={styles.actions}>
          {isSuccess && publicClassUrl && (
            <Link href={publicClassUrl} className={styles.primaryButton}>
              <span>🎥 ورود به استودیوی کلاس {result?.public_class_title ? `«${result.public_class_title}»` : ""}</span>
              <span>←</span>
            </Link>
          )}

          {isSuccess && publicClassUrl && (
            <Link href="/classes" className={styles.secondaryButton}>
              <span>بازگشت به صفحه کلاس‌ها</span>
            </Link>
          )}

          {isSuccess && !publicClassUrl && bookingId && (
            <Link href={`/bookings/${encodeURIComponent(bookingId)}`} className={styles.primaryButton}>
              <span>مشاهده و ورود به جلسه رزرو شده</span>
              <span>←</span>
            </Link>
          )}

          {isSuccess && !publicClassUrl && !bookingId && (
            <Link href="/account/wallet" className={styles.primaryButton}>
              <span>مشاهده کیف پول و تراکنش‌ها</span>
              <span>←</span>
            </Link>
          )}

          {!isSuccess && (
            <Link href="/checkout" className={styles.primaryButton}>
              <span>تلاش مجدد برای پرداخت</span>
              <span>↻</span>
            </Link>
          )}

          <div style={{ display: "flex", gap: "var(--space-3)" }}>
            <Button type="button" variant="secondary" onClick={handlePrint} className={styles.secondaryButton} style={{ flex: 1 }}>
              <span>🖨️ چاپ و ذخیره رسید</span>
            </Button>
            <Link
              href="/account/billing"
              className={styles.secondaryButton}
              style={{ flex: 1 }}
            >
              <span>سوابق صورت‌حساب‌ها</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutCallbackPage() {
  return (
    <Suspense
      fallback={
        <div style={{ padding: "var(--space-8)", textAlign: "center" }}>
          در حال بارگذاری رسید پرداخت...
        </div>
      }
    >
      <CallbackContent />
    </Suspense>
  );
}
