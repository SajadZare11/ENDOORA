"use client";

import Link from "next/link";
import styles from "./ielts-auth-gate.module.css";

interface IeltsAuthGateProps {
  title?: string;
  description: string;
  returnPath: string;
  mode?: "auth" | "error";
  onRetry?: () => void;
}

export function IeltsAuthGate({
  title,
  description,
  returnPath,
  mode = "auth",
  onRetry,
}: IeltsAuthGateProps) {
  const encodedNext = encodeURIComponent(returnPath);
  const loginHref = `/auth/login?next=${encodedNext}`;
  const registerHref = `/auth/register?next=${encodedNext}`;

  const heading =
    title ?? (mode === "auth" ? "برای ادامه وارد حساب کاربری شوید" : "بارگذاری صفحه ممکن نشد");

  return (
    <div className={styles.wrapper} lang="fa" dir="rtl">
      <section role="alert" className={styles.card} aria-labelledby="ielts-gate-heading">
        <span className={styles.badge}>
          {mode === "auth" ? "نیاز به ورود به حساب" : "خطای ارتباط با سرور"}
        </span>
        <h1 id="ielts-gate-heading" className={styles.title}>
          {heading}
        </h1>
        <p className={styles.description}>{description}</p>

        <div className={styles.actions}>
          {mode === "auth" ? (
            <>
              <Link href={loginHref} className={styles.primaryBtn}>
                ورود به حساب کاربری
              </Link>
              <Link href={registerHref} className={styles.secondaryBtn}>
                ثبت‌نام رایگان
              </Link>
            </>
          ) : (
            <>
              {onRetry && (
                <button type="button" className={styles.primaryBtn} onClick={onRetry}>
                  تلاش دوباره
                </button>
              )}
              <Link href={loginHref} className={styles.secondaryBtn}>
                ورود به حساب کاربری
              </Link>
            </>
          )}
        </div>

        <Link href="/ielts" className={styles.footerLink}>
          بازگشت به بخش آیلتس
        </Link>
      </section>
    </div>
  );
}
