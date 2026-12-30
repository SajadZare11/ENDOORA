import type { Metadata } from "next";
import Link from "next/link";
import {
  AUDIO_SECTIONS,
  CORE_LESSON_SECTIONS,
  getAllGradeListeningCatalogs,
  toPersianDigits,
} from "@/lib/highschool-listening";
import styles from "@/components/highschool/listening/listening-downloads.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "دانلود فایل‌های شنیداری زبان دبیرستان (دهم، یازدهم و دوازدهم) | ایندورا",
  description:
    "پخش آنلاین و دانلود رایگان فایل‌های صوتی کتب درسی Vision 1، Vision 2 و Vision 3 به تفکیک پایه و درس (Conversation, New Words, Reading, Listening & Speaking, What You Learned).",
};

export default function HighSchoolListeningDownloadsHubPage() {
  const grades = getAllGradeListeningCatalogs();
  const totalLessons = grades.reduce((sum, g) => sum + g.totalLessonsCount, 0);
  const totalTracks = grades.reduce((sum, g) => sum + g.totalTracks, 0);

  return (
    <div className={styles.container} dir="rtl">
      {/* Breadcrumb */}
      <nav aria-label="مسیر صفحه" className={styles.navBar}>
        <Link href="/skills/school" className={styles.backLink}>
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </svg>
          <span>بازگشت به زبان دبیرستان</span>
        </Link>
        <span className={styles.navDivider}>/</span>
        <span className={styles.navCurrent}>دانلود فایل‌های شنیداری</span>
      </nav>

      {/* Hero Header */}
      <header className={styles.heroHeader}>
        <div className={styles.heroBadgeRow}>
          <span className={styles.badgeViolet}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
              <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
              <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
            </svg>
            آرشیو صوتی کتب درسی Vision
          </span>
          <span className={styles.badgeGold}>دوره دوم متوسطه • پایه‌های دهم، یازدهم و دوازدهم</span>
          <span className={styles.badgeMuted}>رایگان و بدون نیاز به ورود</span>
        </div>

        <h1 className={styles.title}>
          دانلود <span className={styles.titleAccent}>فایل‌های شنیداری</span> زبان دبیرستان
        </h1>

        <p className={styles.description}>
          پایه تحصیلی خود را انتخاب کنید تا به فایل‌های صوتی درس‌به‌درس کتاب درسی با امکان{" "}
          <strong>پخش آنلاین (با تنظیم سرعت)</strong> و <strong>دانلود مستقیم</strong> دسترسی داشته باشید.
        </p>

        <div className={styles.sectionChipsRow}>
          {CORE_LESSON_SECTIONS.map((secKey) => (
            <span key={secKey} className={styles.sectionChip}>
              {AUDIO_SECTIONS[secKey].labelFa} • {AUDIO_SECTIONS[secKey].labelEn}
            </span>
          ))}
        </div>

        <div className={styles.statsGrid}>
          <div className={styles.statItem}>
            <div className={styles.statValue}>۳ پایه</div>
            <div className={styles.statLabel}>پایه‌های تحصیلی</div>
            <div className={styles.statSub}>دهم، یازدهم و دوازدهم</div>
          </div>
          <div className={styles.statItem}>
            <div className={styles.statValue}>{toPersianDigits(totalLessons)} درس</div>
            <div className={styles.statLabel}>سرفصل کامل کتب Vision</div>
            <div className={styles.statSub}>Vision 1, Vision 2, Vision 3</div>
          </div>
          <div className={styles.statItem}>
            <div className={styles.statValue}>
              {totalTracks > 0 ? `${toPersianDigits(totalTracks)} فایل` : "آماده بارگذاری"}
            </div>
            <div className={styles.statLabel}>آرشیو شنیداری</div>
            <div className={styles.statSub}>پخش آنلاین + دانلود مستقیم</div>
          </div>
        </div>
      </header>

      {/* Grade Selection Section */}
      <section aria-labelledby="listening-grades-heading">
        <div className={styles.sectionHeader}>
          <h2 id="listening-grades-heading" className={styles.sectionTitle}>
            انتخاب پایه تحصیلی برای دانلود فایل‌های شنیداری
          </h2>
          <p className={styles.sectionSubtitle}>
            روی پایه مورد نظر خود کلیک کنید تا لیست کامل فایل‌های صوتی هر درس نمایش داده شود:
          </p>
        </div>

        <div className={styles.gradesGrid}>
          {grades.map((g) => (
            <article key={g.slug} className={styles.gradeCard}>
              <div>
                <div className={styles.cardHeader}>
                  <div className={styles.bookInfo}>
                    <div className={styles.gradeNumberBadge}>{g.gradeNumFa}</div>
                    <div>
                      <span className={styles.bookSub}>
                        {g.bookTitle} • سطح {g.cefr}
                      </span>
                      <h3 className={styles.gradeTitle}>{g.gradeTitleFa}</h3>
                    </div>
                  </div>
                  {g.totalTracks > 0 ? (
                    <span className={styles.statusPillReady}>
                      {toPersianDigits(g.totalTracks)} فایل آماده
                    </span>
                  ) : (
                    <span className={styles.statusPillPending}>آماده بارگذاری</span>
                  )}
                </div>

                <p className={styles.gradeDesc}>{g.descriptionFa}</p>

                <div className={styles.lessonsPreviewBox}>
                  <div className={styles.lessonsPreviewHeader}>
                    <span>دروس کتاب {g.bookTitle}</span>
                    <span style={{ color: "var(--school-violet-base)" }}>
                      {toPersianDigits(g.totalLessonsCount)} درس
                    </span>
                  </div>

                  <ul className={styles.lessonsPreviewList}>
                    {g.lessons.map((lesson) => (
                      <li key={lesson.key} className={styles.lessonsPreviewItem}>
                        <div className={styles.lessonPreviewLeft}>
                          <span className={styles.lessonNumChip}>{lesson.lessonNumFa}</span>
                          <span className={styles.lessonPreviewName}>{lesson.titleFa}</span>
                        </div>
                        {lesson.tracks.length > 0 ? (
                          <span className={styles.lessonTrackBadge}>
                            {toPersianDigits(lesson.tracks.length)} صوت
                          </span>
                        ) : (
                          <span className={styles.lessonTrackBadgeEmpty}>به‌زودی</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <Link href={g.listeningHref} className={styles.gradeCtaBtn}>
                <span>ورود به فایل‌های شنیداری {g.gradeTitleFa}</span>
                <span aria-hidden="true">←</span>
              </Link>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
