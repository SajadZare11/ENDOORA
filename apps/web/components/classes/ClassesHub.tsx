"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import styles from "./classes.module.css";
import {
  PUBLIC_CATEGORY_OPTIONS,
  fetchPublicClassesCatalog,
  type PublicCategory,
  type PublicClassFormat,
  type PublicCourseItem,
} from "../../lib/public-classes";
import { EnrollmentModal } from "./EnrollmentModal";
import { EnrolledCohortsBanner } from "./EnrolledCohortsBanner";

const CATEGORIES: { id: "all" | PublicCategory; label: string }[] = [
  { id: "all", label: "همه دوره‌ها" },
  ...PUBLIC_CATEGORY_OPTIONS.map((c) => ({ id: c.value, label: c.labelFa })),
];

const HERO_FEATURES = [
  {
    title: "اتاق اختصاصی WebRTC و BBB",
    sub: "وایت‌بورد زنده و تعاملی",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="23 7 16 12 23 17 23 7"></polygon>
        <rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect>
      </svg>
    ),
  },
  {
    title: "مدرسان تأییدشده ۳ مرحله‌ای",
    sub: "ارزیابی ویدیویی، احراز هویت و مصاحبه",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
        <path d="m9 12 2 2 4-4"></path>
      </svg>
    ),
  },
  {
    title: "تعیین سطح هوشمند",
    sub: "تطابق دقیق سطح زبان‌آموزان کلاس",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20V10"></path>
        <path d="M18 20V4"></path>
        <path d="M6 20v-4"></path>
      </svg>
    ),
  },
  {
    title: "پرداخت امن و اتصال آنی",
    sub: "عضویت خودکار در کلاس پس از ثبت‌نام",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="5" width="20" height="14" rx="2"></rect>
        <line x1="2" y1="10" x2="22" y2="10"></line>
      </svg>
    ),
  },
];

function getTeacherInitials(nameFa: string): string {
  const clean = nameFa.replace(/^(استاد|دکتر)\s+/, "").trim();
  return clean.slice(0, 2) || "اس";
}

export function ClassesHub() {
  const [courses, setCourses] = useState<PublicCourseItem[]>([]);
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFormat, setSelectedFormat] = useState<"all" | PublicClassFormat>("all");
  const [selectedCategory, setSelectedCategory] = useState<"all" | PublicCategory>("all");
  const [activeModalCourse, setActiveModalCourse] = useState<PublicCourseItem | null>(null);
  const [refreshCounter, setRefreshCounter] = useState(0);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetchPublicClassesCatalog();
      setCourses(res.courses || []);
      setAuthenticated(Boolean(res.authenticated));
    } catch {
      setLoadError("بارگذاری فهرست کلاس‌ها با خطا مواجه شد. لطفاً دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog, refreshCounter]);

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      if (selectedFormat !== "all" && course.format !== selectedFormat) {
        return false;
      }
      if (selectedCategory !== "all" && course.category !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const query = searchQuery.trim().toLowerCase();
        const haystack = [
          course.title_fa,
          course.description_fa,
          course.subject,
          course.teacher.name_fa,
          course.category_label_fa,
          course.level_badge_fa,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [courses, selectedFormat, selectedCategory, searchQuery]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) || selectedCategory !== "all" || selectedFormat !== "all";

  return (
    <div className={styles.container}>
      {/* Active Enrolled Cohorts Banner */}
      <EnrolledCohortsBanner refreshTrigger={refreshCounter} />

      {/* Hero Section */}
      <header className={styles.heroSection} aria-labelledby="classes-hero-heading">
        <div className={styles.heroAccentBar} aria-hidden="true" />
        <div className={styles.heroContent}>
          <div className={styles.heroBadgeRow}>
            <span className={styles.heroBadgePrimary}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <polygon points="10 8 16 12 10 16 10 8"></polygon>
              </svg>
              استودیوی زنده تعاملی ایندورا
            </span>
            <span className={styles.heroBadgeSecondary}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              کلاس‌های گروهی و خصوصی با مدرسان تأییدشده
            </span>
          </div>

          <h1 id="classes-hero-heading" className={styles.heroTitle}>
            کلاس‌های آنلاین زنده و <span className={styles.titleAccent}>دوره‌های تخصصی یادگیری</span>
          </h1>

          <p className={styles.heroSubtitle}>
            دوره‌های واقعی طراحی‌شده توسط مدرسان تأییدشدهٔ ۳ مرحله‌ای ایندورا با وایت‌بورد چندکاربره بلادرنگ، گزارش جلسه و تکالیف هوشمند، و پیگیری دقیق پیشرفت شما.
          </p>

          <div className={styles.heroFeaturesGrid}>
            {HERO_FEATURES.map((item, idx) => (
              <div key={idx} className={styles.heroFeatureCard}>
                <div className={styles.featureIconBox}>{item.icon}</div>
                <div>
                  <div className={styles.featureTitle}>{item.title}</div>
                  <div className={styles.featureSub}>{item.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Filter and Search Section */}
      <section className={styles.filterSection} aria-label="فیلتر و جستجوی کلاس‌ها">
        <div className={styles.searchBarWrapper}>
          <span className={styles.searchIcon} aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </span>
          <input
            type="search"
            className={styles.searchInput}
            placeholder="جستجو در عنوان دوره، نام استاد، مهارت یا هدف آموزشی..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className={styles.searchClearBtn}
              onClick={() => setSearchQuery("")}
              aria-label="پاک کردن جستجو"
            >
              ✕
            </button>
          )}
        </div>

        <div className={styles.filterRowsContainer}>
          {/* Format Toggle Group */}
          <div className={styles.formatToggleGroup} role="group" aria-label="انتخاب نوع کلاس">
            <button
              type="button"
              className={`${styles.formatBtn} ${selectedFormat === "all" ? styles.formatBtnActive : ""}`}
              onClick={() => setSelectedFormat("all")}
            >
              همه فرمت‌ها
            </button>
            <button
              type="button"
              className={`${styles.formatBtn} ${selectedFormat === "group" ? styles.formatBtnActive : ""}`}
              onClick={() => setSelectedFormat("group")}
            >
              کلاس گروهی
            </button>
            <button
              type="button"
              className={`${styles.formatBtn} ${selectedFormat === "solo" ? styles.formatBtnActive : ""}`}
              onClick={() => setSelectedFormat("solo")}
            >
              خصوصی (۱ به ۱)
            </button>
          </div>

          {/* Categories Horizontal Group */}
          <div className={styles.categoriesScrollGroup} role="group" aria-label="انتخاب دسته‌بندی موضوعی">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`${styles.categoryPill} ${selectedCategory === cat.id ? styles.categoryPillActive : ""}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                <span>{cat.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Courses Catalog Grid */}
      <section aria-label="فهرست کلاس‌های زنده">
        {loading ? (
          <div className={styles.emptyStateBox}>
            <h3 className={styles.emptyTitle}>در حال بارگذاری دوره‌های فعال...</h3>
            <p className={styles.emptyDesc}>لطفاً چند لحظه صبر کنید.</p>
          </div>
        ) : loadError ? (
          <div className={styles.emptyStateBox}>
            <h3 className={styles.emptyTitle}>خطا در دریافت فهرست دوره‌ها</h3>
            <p className={styles.emptyDesc}>{loadError}</p>
            <button type="button" onClick={() => void loadCatalog()} className={styles.enrollBtn}>
              تلاش مجدد
            </button>
          </div>
        ) : courses.length === 0 ? (
          <div className={styles.emptyStateBox}>
            <div className={styles.emptyIconCircle}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
            </div>
            <h3 className={styles.emptyTitle}>هنوز دورهٔ عمومی فعالی منتشر نشده است</h3>
            <p className={styles.emptyDesc}>
              دوره‌های جدید پس از طراحی توسط مدرسان تأییدشدهٔ ۳ مرحله‌ای و تأیید کیفی ادمین در این بخش منتشر می‌شوند. در این فاصله می‌توانید سطح خود را بسنجید یا درخواست کلاس اختصاصی ثبت کنید.
            </p>
            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", justifyContent: "center" }}>
              <Link href="/placement" className={styles.enrollBtn} style={{ textDecoration: "none" }}>
                🎯 آزمون تعیین سطح رایگان
              </Link>
              <Link
                href="/teachers"
                className={styles.formatBtn}
                style={{ textDecoration: "none", padding: "0.75rem 1.25rem", border: "1px solid #cbd5e1" }}
              >
                👨‍🏫 مشاهده فهرست مدرسان
              </Link>
            </div>
          </div>
        ) : filteredCourses.length === 0 && hasActiveFilters ? (
          <div className={styles.emptyStateBox}>
            <div className={styles.emptyIconCircle}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </div>
            <h3 className={styles.emptyTitle}>کلاسی با مشخصات انتخابی شما پیدا نشد!</h3>
            <p className={styles.emptyDesc}>
              می‌توانید عبارت جستجو را تغییر دهید یا فیلتر دسته‌بندی و فرمت را پاک کنید.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
                setSelectedFormat("all");
              }}
              className={styles.enrollBtn}
            >
              نمایش همه کلاس‌ها
            </button>
          </div>
        ) : (
          <div className={styles.cohortsGrid}>
            {filteredCourses.map((course) => {
              const remainingSeats = course.remaining_seats;
              const isFull = course.is_full;
              const isUrgent = !isFull && remainingSeats === 1;
              const capacityPercent = Math.min(
                100,
                Math.round((course.enrolled_count / Math.max(1, course.max_capacity)) * 100)
              );

              return (
                <article key={course.id} className={styles.cohortCard}>
                  <div>
                    {/* Header Badges */}
                    <div className={styles.cardTopHeader}>
                      <div className={styles.categoryBadgeGroup}>
                        <span className={styles.badgeCategory}>{course.category_label_fa}</span>
                        <span className={styles.badgeLevel}>{course.level_badge_fa}</span>
                      </div>
                      <div>
                        {course.is_enrolled_by_me ? (
                          <span className={styles.badgeStatusOpen}>
                            <span className={styles.statusDotGreen} />
                            ثبت‌نام کرده‌اید ✓
                          </span>
                        ) : isFull ? (
                          <span className={styles.badgeStatusFull}>
                            <span className={styles.statusDotRed} />
                            ظرفیت تکمیل
                          </span>
                        ) : isUrgent ? (
                          <span className={styles.badgeStatusUrgent}>
                            <span className={styles.statusDotAmber} />
                            تنها ۱ صندلی باقی‌مانده!
                          </span>
                        ) : (
                          <span className={styles.badgeStatusOpen}>
                            <span className={styles.statusDotGreen} />
                            {remainingSeats} صندلی خالی از {course.max_capacity}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Title & Description */}
                    <h2 className={styles.cohortTitle}>{course.title_fa}</h2>
                    <p className={styles.cohortDesc}>{course.description_fa}</p>

                    {/* Teacher Row */}
                    <div className={styles.teacherRow}>
                      <div className={styles.teacherAvatar} aria-hidden="true">
                        {getTeacherInitials(course.teacher.name_fa)}
                      </div>
                      <div className={styles.teacherInfoBox}>
                        <div className={styles.teacherNameRow}>
                          <span className={styles.teacherName}>{course.teacher.name_fa}</span>
                          {course.teacher.verified && (
                            <span className={styles.verifiedCheck} title="استاد تأییدشده ۳ مرحله‌ای ایندورا">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"></path>
                              </svg>
                            </span>
                          )}
                          {course.teacher.rating !== null ? (
                            <span className={styles.ratingBadge}>
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                              </svg>
                              {course.teacher.rating}
                            </span>
                          ) : null}
                        </div>
                        <p className={styles.teacherTitleText}>
                          {course.teacher.title_fa}
                          {course.teacher.experience_years > 0
                            ? ` • ${course.teacher.experience_years} سال سابقه تدریس`
                            : ""}
                        </p>
                      </div>
                    </div>

                    {/* Schedule Specs 2x2 Grid */}
                    <div className={styles.scheduleSpecsBox}>
                      <div className={styles.scheduleSpecItem}>
                        <span className={styles.specIcon}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                            <line x1="16" y1="2" x2="16" y2="6"></line>
                            <line x1="8" y1="2" x2="8" y2="6"></line>
                            <line x1="3" y1="10" x2="21" y2="10"></line>
                          </svg>
                        </span>
                        <span>{course.schedule_days.join(" و ")}</span>
                      </div>
                      <div className={styles.scheduleSpecItem}>
                        <span className={styles.specIcon}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10"></circle>
                            <polyline points="12 6 12 12 16 14"></polyline>
                          </svg>
                        </span>
                        <span>{course.schedule_time}</span>
                      </div>
                      <div className={styles.scheduleSpecItem}>
                        <span className={styles.specIcon}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                          </svg>
                        </span>
                        <span>{course.total_sessions} جلسه ({course.session_duration_minutes} دقیقه)</span>
                      </div>
                      <div className={styles.scheduleSpecItem}>
                        <span className={styles.specIcon}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
                            <line x1="4" y1="22" x2="4" y2="15"></line>
                          </svg>
                        </span>
                        <span>شروع دوره: {course.start_date_fa}</span>
                      </div>
                    </div>

                    {/* Capacity Progress Track */}
                    <div className={styles.capacityBox}>
                      <div className={styles.capacityHeaderRow}>
                        <span className={styles.capacityLabel}>
                          ظرفیت کلاس ({course.format_label_fa})
                        </span>
                        <span
                          className={styles.capacityValue}
                          style={{
                            color: isFull ? "#dc2626" : isUrgent ? "#d97706" : "#059669",
                          }}
                        >
                          {course.enrolled_count} از {course.max_capacity} دانشجو ({capacityPercent}٪)
                        </span>
                      </div>
                      <div className={styles.capacityTrack}>
                        <div
                          className={styles.capacityFill}
                          style={{
                            width: `${capacityPercent}%`,
                            background: isFull
                              ? "linear-gradient(90deg, #ef4444, #dc2626)"
                              : isUrgent
                              ? "linear-gradient(90deg, #f59e0b, #d97706)"
                              : "linear-gradient(90deg, #10b981, #059669)",
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Footer: Price & Action */}
                  <div className={styles.cardFooterRow}>
                    <div className={styles.priceCol}>
                      <span className={styles.priceLabel}>شهریه کل دوره:</span>
                      <span className={styles.priceValue}>
                        {course.price_toman > 0 ? (
                          <>
                            {course.price_toman.toLocaleString("fa-IR")}{" "}
                            <span className={styles.tomanUnit}>تومان</span>
                          </>
                        ) : (
                          <span style={{ color: "#059669" }}>رایگان</span>
                        )}
                      </span>
                    </div>
                    <div>
                      {course.is_enrolled_by_me ? (
                        <Link
                          href={course.classroom_url || `/classroom/${course.id}`}
                          className={styles.enterStudioBtn}
                          style={{ textDecoration: "none" }}
                        >
                          🎥 ورود به کلاس
                        </Link>
                      ) : isFull ? (
                        <button
                          type="button"
                          className={styles.waitlistBtn}
                          onClick={() => setActiveModalCourse(course)}
                        >
                          {course.is_waitlisted_by_me ? "✓ در لیست انتظار (مدیریت)" : "ثبت‌نام لیست انتظار"}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className={styles.enrollBtn}
                          onClick={() => setActiveModalCourse(course)}
                        >
                          <span>رزرو صندلی</span>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="19" y1="12" x2="5" y2="12"></line>
                            <polyline points="12 19 5 12 12 5"></polyline>
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Enrollment, Payment & Waitlist Modal */}
      {activeModalCourse && (
        <EnrollmentModal
          course={activeModalCourse}
          authenticated={authenticated}
          onClose={() => setActiveModalCourse(null)}
          onSuccess={() => {
            setRefreshCounter((prev) => prev + 1);
          }}
        />
      )}
    </div>
  );
}
