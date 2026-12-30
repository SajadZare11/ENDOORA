"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTeacherHome } from "../../../../../components/teacher/TeacherShell";
import styles from "../../../../../components/teacher/teacher-foundation.module.css";

export default function NewFixedClassRedirectPage() {
  const router = useRouter();
  const { locale } = useTeacherHome();
  const isFa = locale === "fa";

  useEffect(() => {
    router.replace("/teacher/classes?create=public");
  }, [router]);

  return (
    <section className={`teacher-foundation-page ${styles.pageContainer}`}>
      <div className={styles.headerCard}>
        <h1 className={styles.title}>
          {isFa ? "انتقال به بخش یکپارچه ایجاد دوره عمومی..." : "Redirecting to Unified Public Course Creator..."}
        </h1>
        <p className={styles.description}>
          {isFa
            ? "طراحی و انتشار دوره‌های عمومی صفحه /classes اکنون به‌صورت یکپارچه داخل بخش «کلاس‌های من» انجام می‌شود."
            : "Public courses for /classes are now created and managed directly inside My Classes."}
        </p>
        <div className={styles.buttonRow}>
          <Link href="/teacher/classes?create=public" className="teacher-button teacher-button--primary">
            {isFa ? "باز کردن فرم ایجاد دوره عمومی" : "Open Public Course Creator"}
          </Link>
        </div>
      </div>
    </section>
  );
}
