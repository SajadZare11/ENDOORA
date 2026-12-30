"use client";

import React, { useState } from "react";
import Link from "next/link";
import styles from "./classes.module.css";
import { errorMessage } from "../../lib/error-message";
import {
  enrollInPublicClass,
  joinPublicClassWaitlist,
  leavePublicClassWaitlist,
  type PublicCourseItem,
  type PublicEnrollResponse,
} from "../../lib/public-classes";

interface EnrollmentModalProps {
  course: PublicCourseItem | null;
  authenticated: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function EnrollmentModal({ course, authenticated, onClose, onSuccess }: EnrollmentModalProps) {
  const [studentNotes, setStudentNotes] = useState("");
  const [gatewayProvider, setGatewayProvider] = useState<"zarinpal" | "wallet">("zarinpal");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successRecord, setSuccessRecord] = useState<PublicEnrollResponse | null>(null);
  const [waitlistSuccessMsg, setWaitlistSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!course) return null;

  const placementCheck = course.placement_check;

  const handleConfirmEnrollment = async () => {
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const result = await enrollInPublicClass(course.id, {
        student_notes: studentNotes.trim(),
        gateway_provider: gatewayProvider,
        callback_url: "/checkout/callback",
      });

      if (result.requires_payment && result.payment_url) {
        window.location.href = result.payment_url;
        return;
      }

      if (result.enrolled) {
        setSuccessRecord(result);
        onSuccess();
        return;
      }

      setErrorMsg("پاسخ درگاه پرداخت دریافت نشد. لطفاً دوباره تلاش کنید.");
    } catch (err: unknown) {
      setErrorMsg(errorMessage(err) || "خطایی در ثبت‌نام یا اتصال به درگاه پرداخت رخ داد.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleJoinWaitlist = async () => {
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await joinPublicClassWaitlist(course.id, studentNotes.trim());
      setWaitlistSuccessMsg(res.message_fa || "شما با موفقیت در لیست انتظار ثبت شدید.");
      onSuccess();
    } catch (err: unknown) {
      setErrorMsg(errorMessage(err) || "ثبت در لیست انتظار با خطا مواجه شد.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLeaveWaitlist = async () => {
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await leavePublicClassWaitlist(course.id);
      setWaitlistSuccessMsg("شما از لیست انتظار این دوره خارج شدید.");
      onSuccess();
    } catch (err: unknown) {
      setErrorMsg(errorMessage(err) || "خروج از لیست انتظار با خطا مواجه شد.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose} role="dialog" aria-modal="true">
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h3 className={styles.modalTitle}>
            {successRecord
              ? "کارت ورود به کلاس"
              : course.is_full
              ? `لیست انتظار: ${course.title_fa}`
              : `رزرو و ثبت‌نام در ${course.title_fa}`}
          </h3>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="بستن پنجره"
          >
            &times;
          </button>
        </div>

        {/* State 1: Instant Enrollment Success (Free course or 1-Click Wallet) */}
        {successRecord ? (
          <div className={styles.successCard}>
            <div className={styles.successIcon}>🎉</div>
            <h4 className={styles.successTitle}>تبریک! صندلی شما با موفقیت رزرو شد</h4>
            <p style={{ color: "#64748b", fontSize: "0.9rem", margin: "0.5rem 0 1.25rem 0" }}>
              عضویت شما در کلاس ثبت شد و دسترسی اتاق آنلاین زنده و تکالیف این دوره فعال گردید.
            </p>

            <div className={styles.digitalPassCard}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                <span style={{ fontWeight: 800, fontSize: "1rem", color: "#065f46" }}>کارت ورود دیجیتال</span>
                <span style={{ background: "#d1fae5", color: "#065f46", padding: "0.2rem 0.6rem", borderRadius: "6px", fontSize: "0.75rem", fontWeight: 700 }}>
                  تایید شده ✓
                </span>
              </div>
              <div className={styles.summaryRow}>
                <span>کلاس:</span>
                <strong>{successRecord.title_fa || course.title_fa}</strong>
              </div>
              <div className={styles.summaryRow}>
                <span>استاد:</span>
                <strong>{successRecord.teacher_name_fa || course.teacher.name_fa}</strong>
              </div>
              <div className={styles.summaryRow}>
                <span>زمان برگزاری:</span>
                <span>
                  {(successRecord.schedule_days || course.schedule_days).join(" و ")} ساعت{" "}
                  {successRecord.schedule_time || course.schedule_time}
                </span>
              </div>
              <div className={styles.summaryRow}>
                <span>شروع دوره:</span>
                <span style={{ color: "#059669", fontWeight: 800 }}>
                  {successRecord.start_date_fa || course.start_date_fa}
                </span>
              </div>
              {successRecord.tracking_code && (
                <div className={styles.summaryRow}>
                  <span>کد پیگیری:</span>
                  <span style={{ fontFamily: "monospace", direction: "ltr" }}>{successRecord.tracking_code}</span>
                </div>
              )}
            </div>

            <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap", marginTop: "1.5rem" }}>
              <Link
                href={successRecord.classroom_url || `/classroom/${course.id}`}
                className={styles.enterStudioBtn}
              >
                🎥 ورود به استودیوی کلاس تعاملی
              </Link>
              <button
                type="button"
                onClick={onClose}
                className={styles.formatBtn}
                style={{ padding: "0.75rem 1.25rem", border: "1px solid #cbd5e1" }}
              >
                بازگشت به فهرست کلاس‌ها
              </button>
            </div>
          </div>
        ) : waitlistSuccessMsg ? (
          <div className={styles.successCard}>
            <div className={styles.successIcon}>⏳</div>
            <h4 className={styles.successTitle}>{waitlistSuccessMsg}</h4>
            <p style={{ color: "#64748b", fontSize: "0.9rem", margin: "0.5rem 0 1.25rem 0" }}>
              درخواست شما برای مدرس دوره ثبت شد؛ در صورت افزایش ظرفیت یا باز شدن دورهٔ بعدی اطلاع‌رسانی خواهد شد.
            </p>
            <button
              type="button"
              onClick={onClose}
              className={styles.enrollBtn}
            >
              بازگشت به فهرست کلاس‌ها
            </button>
          </div>
        ) : !authenticated ? (
          /* State 2: Sign-in Required */
          <div className={styles.placementWarningCard}>
            <div className={styles.placementWarningTitle}>
              <span>🔐</span>
              <span>برای رزرو صندلی یا ثبت‌نام لیست انتظار، ابتدا وارد حساب خود شوید</span>
            </div>
            <p className={styles.placementWarningText}>
              پس از ورود به حساب کاربری ایندورا، ثبت‌نام شما مستقیماً به کلاس آنلاین استاد{" "}
              <strong>{course.teacher.name_fa}</strong> و پنل یادگیری شما متصل می‌شود.
            </p>
            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
              <Link href="/auth/login?next=/classes" className={styles.takePlacementBtn}>
                ورود به حساب کاربری &larr;
              </Link>
              <Link
                href="/auth/register"
                style={{ color: "#2563eb", fontSize: "0.85rem", fontWeight: 700, textDecoration: "none" }}
              >
                ایجاد حساب رایگان
              </Link>
            </div>
          </div>
        ) : course.is_full ? (
          /* State 3: Full Course Waitlist Mode */
          <div>
            <div className={styles.bookingSummaryCard}>
              <div className={styles.summaryRow}>
                <span>مدرس:</span>
                <strong>{course.teacher.name_fa}</strong>
              </div>
              <div className={styles.summaryRow}>
                <span>وضعیت ظرفیت:</span>
                <strong style={{ color: "#dc2626" }}>
                  تکمیل ({course.enrolled_count} از {course.max_capacity} نفر)
                </strong>
              </div>
              <div className={styles.summaryRow}>
                <span>تعداد افراد در لیست انتظار:</span>
                <span>{course.waitlist_count} نفر</span>
              </div>
            </div>

            {course.is_waitlisted_by_me ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <p style={{ margin: 0, color: "#065f46", background: "#ecfdf5", padding: "0.75rem", borderRadius: "8px", fontSize: "0.875rem", fontWeight: 600 }}>
                  ✓ شما در حال حاضر در لیست انتظار این دوره ثبت هستید.
                </p>
                <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
                  <button
                    type="button"
                    onClick={onClose}
                    className={styles.formatBtn}
                    style={{ padding: "0.75rem 1.25rem", border: "1px solid #cbd5e1" }}
                  >
                    بستن
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleLeaveWaitlist()}
                    disabled={isSubmitting}
                    className={styles.waitlistBtn}
                  >
                    {isSubmitting ? "در حال پردازش..." : "خروج از لیست انتظار"}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className={styles.formGroup}>
                  <label htmlFor="waitlistNotes" className={styles.formLabel}>
                    یادداشت یا زمان پیشنهادی برای استاد (اختیاری):
                  </label>
                  <textarea
                    id="waitlistNotes"
                    className={styles.formTextarea}
                    rows={3}
                    placeholder="اگر ظرفیت اضافه شود یا گروه بعدی باز شود، چه زمان‌هایی برای شما مناسب‌تر است؟"
                    value={studentNotes}
                    onChange={(e) => setStudentNotes(e.target.value)}
                  />
                </div>

                {errorMsg && (
                  <div style={{ background: "rgba(239, 68, 68, 0.1)", color: "#dc2626", padding: "0.75rem", borderRadius: "8px", fontSize: "0.85rem", marginBottom: "1rem" }}>
                    {errorMsg}
                  </div>
                )}

                <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
                  <button
                    type="button"
                    onClick={onClose}
                    className={styles.formatBtn}
                    style={{ padding: "0.75rem 1.25rem", border: "1px solid #cbd5e1" }}
                  >
                    انصراف
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleJoinWaitlist()}
                    disabled={isSubmitting}
                    className={styles.enrollBtn}
                  >
                    {isSubmitting ? "در حال ثبت..." : "ثبت‌نام در لیست انتظار"}
                  </button>
                </div>
              </>
            )}
          </div>
        ) : !placementCheck.allowed ? (
          /* State 4: Server-Verified Mandatory Placement Gate Blocking */
          <div className={styles.placementWarningCard}>
            <div className={styles.placementWarningTitle}>
              <span>⚠️</span>
              <span>
                {placementCheck.reason === "unplaced"
                  ? "نیازمند تعیین سطح هوشمند قبل از ثبت‌نام"
                  : "عدم تطابق سطح پیش‌نیاز کلاس"}
              </span>
            </div>
            <p className={styles.placementWarningText}>
              {placementCheck.reason === "unplaced" ? (
                <>
                  مدرس این دوره برای حفظ هم‌سطحی زبان‌آموزان، پیش‌نیاز{" "}
                  <strong>{course.level_badge_fa}</strong> را فعال کرده است. لطفاً ابتدا آزمون آنلاین تعیین سطح هوشمند ایندورا را تکمیل کنید.
                </>
              ) : (
                <>
                  سطح ثبت‌شده شما در سامانه{" "}
                  <strong>({placementCheck.current_level})</strong> است؛ در حالی که پیش‌نیاز این دوره{" "}
                  <strong>{course.level_badge_fa}</strong> می‌باشد. برای دریافت حداکثر نتیجه، ثبت‌نام در دوره‌های هم‌سطح توصیه می‌شود.
                </>
              )}
            </p>
            {course.prerequisite_note_fa && (
              <p style={{ fontSize: "0.82rem", color: "#475569", margin: "0 0 1rem 0" }}>
                📌 {course.prerequisite_note_fa}
              </p>
            )}
            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
              <Link href="/placement" className={styles.takePlacementBtn}>
                🎯 شرکت در آزمون تعیین سطح آنلاین (رایگان) &larr;
              </Link>
              <button
                type="button"
                onClick={onClose}
                style={{
                  background: "none",
                  border: "none",
                  color: "#64748b",
                  cursor: "pointer",
                  fontSize: "0.85rem",
                  textDecoration: "underline",
                }}
              >
                انصراف و انتخاب کلاس دیگر
              </button>
            </div>
          </div>
        ) : (
          /* State 5: Normal Enrollment + Real Payment Flow */
          <div>
            <div className={styles.bookingSummaryCard}>
              <div className={styles.summaryRow}>
                <span>مدرس:</span>
                <strong>{course.teacher.name_fa}</strong>
              </div>
              <div className={styles.summaryRow}>
                <span>فرمت برگزاری:</span>
                <span>{course.format_label_fa}</span>
              </div>
              <div className={styles.summaryRow}>
                <span>زمان‌بندی جلسات:</span>
                <span>
                  {course.schedule_days.join(" و ")} ساعت {course.schedule_time}
                </span>
              </div>
              <div className={styles.summaryRow}>
                <span>تعداد کل جلسات:</span>
                <span>{course.total_sessions} جلسه ({course.session_duration_minutes} دقیقه‌ای)</span>
              </div>
              <div className={styles.summaryRow}>
                <span>تاریخ شروع:</span>
                <span>{course.start_date_fa}</span>
              </div>
              <div className={styles.summaryRow}>
                <span>شهریه دوره:</span>
                <strong style={{ color: course.price_toman > 0 ? "#2563eb" : "#059669", fontSize: "1rem" }}>
                  {course.price_toman > 0 ? `${course.price_toman.toLocaleString("fa-IR")} تومان` : "رایگان"}
                </strong>
              </div>
            </div>

            {course.prerequisite_note_fa && (
              <p style={{ fontSize: "0.82rem", color: "#475569", background: "#f8fafc", padding: "0.6rem 0.75rem", borderRadius: "8px", border: "1px solid #e2e8f0", marginBottom: "1rem" }}>
                📌 {course.prerequisite_note_fa}
              </p>
            )}

            {course.price_toman > 0 && (
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>روش پرداخت شهریه:</label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                  <button
                    type="button"
                    onClick={() => setGatewayProvider("zarinpal")}
                    style={{
                      padding: "0.65rem 0.75rem",
                      borderRadius: "8px",
                      border: gatewayProvider === "zarinpal" ? "2px solid #2563eb" : "1px solid #cbd5e1",
                      background: gatewayProvider === "zarinpal" ? "#eff6ff" : "#ffffff",
                      color: gatewayProvider === "zarinpal" ? "#1e40af" : "#334155",
                      fontWeight: 700,
                      fontSize: "0.85rem",
                      cursor: "pointer",
                    }}
                  >
                    💳 درگاه بانکی (زرین‌پال)
                  </button>
                  <button
                    type="button"
                    onClick={() => setGatewayProvider("wallet")}
                    style={{
                      padding: "0.65rem 0.75rem",
                      borderRadius: "8px",
                      border: gatewayProvider === "wallet" ? "2px solid #059669" : "1px solid #cbd5e1",
                      background: gatewayProvider === "wallet" ? "#ecfdf5" : "#ffffff",
                      color: gatewayProvider === "wallet" ? "#065f46" : "#334155",
                      fontWeight: 700,
                      fontSize: "0.85rem",
                      cursor: "pointer",
                    }}
                  >
                    👛 کیف پول ایندورا (آنی)
                  </button>
                </div>
              </div>
            )}

            <div className={styles.formGroup}>
              <label htmlFor="studentNotes" className={styles.formLabel}>
                یادداشت یا هدف اختصاصی برای استاد (اختیاری):
              </label>
              <textarea
                id="studentNotes"
                className={styles.formTextarea}
                rows={3}
                placeholder="مثال: قصد شرکت در آزمون آیلتس را دارم و تمرکزم بر اسپیکینگ و تلفظ است..."
                value={studentNotes}
                onChange={(e) => setStudentNotes(e.target.value)}
              />
            </div>

            {errorMsg && (
              <div
                style={{
                  background: "rgba(239, 68, 68, 0.1)",
                  color: "#dc2626",
                  padding: "0.75rem",
                  borderRadius: "8px",
                  fontSize: "0.85rem",
                  marginBottom: "1rem",
                }}
              >
                {errorMsg}
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
              <button
                type="button"
                onClick={onClose}
                className={styles.formatBtn}
                style={{ padding: "0.75rem 1.25rem", border: "1px solid #cbd5e1" }}
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmEnrollment()}
                disabled={isSubmitting}
                className={styles.enrollBtn}
              >
                {isSubmitting
                  ? "در حال پردازش..."
                  : course.price_toman === 0
                  ? "تأیید و ثبت‌نام رایگان"
                  : gatewayProvider === "wallet"
                  ? "پرداخت از کیف پول و رزرو صندلی"
                  : "انتقال به درگاه پرداخت و رزرو صندلی"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
