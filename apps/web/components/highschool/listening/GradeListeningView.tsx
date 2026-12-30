"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AUDIO_SECTIONS,
  CORE_LESSON_SECTIONS,
  type AudioSectionKey,
  type HighSchoolGradeListeningCatalog,
  type ListeningAudioTrack,
  type ListeningLessonGroup,
} from "@/lib/highschool-listening-types";
import styles from "./listening-downloads.module.css";

const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5] as const;

const GRADE_SWITCH_ITEMS = [
  { slug: "grade-10", labelFa: "پایه دهم", book: "Vision 1", href: "/high-school/listening-downloads/grade-10" },
  { slug: "grade-11", labelFa: "پایه یازدهم", book: "Vision 2", href: "/high-school/listening-downloads/grade-11" },
  { slug: "grade-12", labelFa: "پایه دوازدهم", book: "Vision 3", href: "/high-school/listening-downloads/grade-12" },
] as const;

function toFaDigits(value: string | number): string {
  const map: Record<string, string> = {
    "0": "۰",
    "1": "۱",
    "2": "۲",
    "3": "۳",
    "4": "۴",
    "5": "۵",
    "6": "۶",
    "7": "۷",
    "8": "۸",
    "9": "۹",
  };
  return String(value).replace(/[0-9]/g, (d) => map[d] ?? d);
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "00:00";
  const mins = Math.floor(sec / 60);
  const secs = Math.floor(sec % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

interface TrackAudioRowProps {
  track: ListeningAudioTrack;
  isActive: boolean;
  onActivate: (trackId: string) => void;
  onDeactivate: (trackId: string) => void;
}

function TrackAudioRow({ track, isActive, onActivate, onDeactivate }: TrackAudioRowProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rateIndex, setRateIndex] = useState(1); // default 1x
  const [hasError, setHasError] = useState(false);

  const playbackRate = PLAYBACK_RATES[rateIndex];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!isActive && !audio.paused) {
      audio.pause();
    }
  }, [isActive]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = playbackRate;
  }, [playbackRate]);

  function handleTogglePlay() {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      setHasError(false);
      onActivate(track.id);
      audio.playbackRate = playbackRate;
      void audio.play().catch(() => {
        setHasError(true);
        setIsPlaying(false);
      });
    } else {
      audio.pause();
      onDeactivate(track.id);
    }
  }

  function handleSeek(nextTime: number) {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(nextTime)) return;
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  }

  function handleCycleRate() {
    setRateIndex((prev) => (prev + 1) % PLAYBACK_RATES.length);
  }

  const sectionPillClass = styles[`pill_${track.section}` as keyof typeof styles] ?? styles.pill_other;

  return (
    <div className={`${styles.trackRow} ${isPlaying ? styles.trackRowPlaying : ""}`}>
      <audio
        ref={audioRef}
        src={track.url}
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
          onDeactivate(track.id);
        }}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d)) setDuration(d);
        }}
        onTimeUpdate={(e) => {
          setCurrentTime(e.currentTarget.currentTime);
        }}
        onError={() => {
          setHasError(true);
          setIsPlaying(false);
        }}
      />

      <div className={styles.trackTopRow}>
        <div className={styles.trackMetaLeft}>
          <button
            type="button"
            className={styles.playButton}
            onClick={handleTogglePlay}
            aria-label={isPlaying ? `توقف پخش ${track.titleFa}` : `پخش ${track.titleFa}`}
          >
            {isPlaying ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <polygon points="7 4 20 12 7 20 7 4" />
              </svg>
            )}
          </button>

          <div className={styles.trackTitleBlock}>
            <div className={styles.trackBadgesLine}>
              <span className={`${styles.sectionPill} ${sectionPillClass}`}>
                {track.sectionLabelFa}
              </span>
              <span className={styles.formatChip}>{track.format}</span>
              <span className={styles.sizeLabel}>{track.fileSizeLabel}</span>
              {track.durationLabel && <span className={styles.sizeLabel}>• {track.durationLabel}</span>}
            </div>

            <h3 className={styles.trackTitleFa}>{track.titleFa}</h3>
            <span className={styles.trackTitleEn}>{track.titleEn}</span>
            {track.descriptionFa && <p className={styles.trackDescFa}>{track.descriptionFa}</p>}
            {hasError && (
              <p className={styles.trackDescFa} style={{ color: "#dc2626" }}>
                پخش آنلاین این فایل در مرورگر ممکن نشد؛ می‌توانید از دکمه دانلود مستقیم استفاده کنید.
              </p>
            )}
          </div>
        </div>

        <div className={styles.trackActions}>
          <button
            type="button"
            className={styles.speedBtn}
            onClick={handleCycleRate}
            title="تغییر سرعت پخش"
            aria-label={`سرعت پخش فعلی ${playbackRate} برابر`}
          >
            {playbackRate}x
          </button>

          <a
            href={track.url}
            download={track.fileName}
            className={styles.downloadBtn}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span>دانلود</span>
          </a>
        </div>
      </div>

      <div className={styles.playerBarRow}>
        <span className={styles.timeText}>{formatSeconds(currentTime)}</span>
        <input
          type="range"
          min={0}
          max={duration > 0 ? duration : 100}
          step={0.1}
          value={duration > 0 ? Math.min(currentTime, duration) : 0}
          onChange={(e) => handleSeek(Number(e.target.value))}
          className={styles.seekRange}
          aria-label={`موقعیت پخش ${track.titleFa}`}
          disabled={duration <= 0}
        />
        <span className={styles.timeText}>{duration > 0 ? formatSeconds(duration) : "--:--"}</span>
      </div>
    </div>
  );
}

interface GradeListeningViewProps {
  catalog: HighSchoolGradeListeningCatalog;
}

export function GradeListeningView({ catalog }: GradeListeningViewProps) {
  const [selectedLesson, setSelectedLesson] = useState<string>("all");
  const [selectedSection, setSelectedSection] = useState<"all" | AudioSectionKey>("all");
  const [query, setQuery] = useState("");
  const [activeTrackId, setActiveTrackId] = useState<string | null>(null);

  const hasWorkbookContent =
    catalog.workbookGroup.tracks.length > 0 || catalog.workbookGroup.archives.length > 0;

  const allGroups: ListeningLessonGroup[] = useMemo(() => {
    return hasWorkbookContent ? [...catalog.lessons, catalog.workbookGroup] : catalog.lessons;
  }, [catalog.lessons, catalog.workbookGroup, hasWorkbookContent]);

  const sectionFilterOptions: AudioSectionKey[] = useMemo(() => {
    const present = new Set<AudioSectionKey>(CORE_LESSON_SECTIONS);
    for (const g of allGroups) {
      for (const t of g.tracks) {
        present.add(t.section);
      }
    }
    return Array.from(present).sort((a, b) => AUDIO_SECTIONS[a].order - AUDIO_SECTIONS[b].order);
  }, [allGroups]);

  const normalizedQuery = query.trim().toLowerCase();
  const isFilteringTracks = selectedSection !== "all" || normalizedQuery.length > 0;

  const filteredGroups = useMemo(() => {
    return allGroups
      .filter((group) => selectedLesson === "all" || group.key === selectedLesson)
      .map((group) => {
        if (!isFilteringTracks) {
          return group;
        }
        const matchedTracks = group.tracks.filter((track) => {
          const matchesSection = selectedSection === "all" || track.section === selectedSection;
          if (!matchesSection) return false;
          if (!normalizedQuery) return true;
          const haystack = `${track.titleFa} ${track.titleEn} ${track.sectionLabelFa} ${track.sectionLabelEn} ${track.fileName} ${group.titleFa} ${group.titleEn}`.toLowerCase();
          return haystack.includes(normalizedQuery);
        });
        return { ...group, tracks: matchedTracks };
      })
      .filter((group) => {
        if (!isFilteringTracks) return true;
        return group.tracks.length > 0;
      });
  }, [allGroups, selectedLesson, selectedSection, normalizedQuery, isFilteringTracks]);

  function resetFilters() {
    setSelectedLesson("all");
    setSelectedSection("all");
    setQuery("");
  }

  return (
    <div className={styles.container} dir="rtl">
      {/* Breadcrumb */}
      <nav aria-label="مسیر صفحه" className={styles.navBar}>
        <Link href="/high-school/listening-downloads" className={styles.backLink}>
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
          <span>انتخاب پایه شنیداری</span>
        </Link>
        <span className={styles.navDivider}>/</span>
        <Link href="/skills/school" className={styles.crumbLink}>
          زبان دبیرستان
        </Link>
        <span className={styles.navDivider}>/</span>
        <span className={styles.navCurrent}>
          {catalog.gradeTitleFa} ({catalog.bookTitle})
        </span>
      </nav>

      {/* Grade Quick Switcher */}
      <div className={styles.gradeSwitcher} role="navigation" aria-label="تغییر پایه تحصیلی">
        {GRADE_SWITCH_ITEMS.map((item) => {
          const active = item.slug === catalog.slug;
          return (
            <Link
              key={item.slug}
              href={item.href}
              className={`${styles.gradeTab} ${active ? styles.gradeTabActive : ""}`}
              aria-current={active ? "page" : undefined}
            >
              <span>{item.labelFa}</span>
              <span className={styles.gradeTabBook}>({item.book})</span>
            </Link>
          );
        })}
      </div>

      {/* Hero Header */}
      <header className={styles.heroHeader}>
        <div className={styles.heroBadgeRow}>
          <span className={styles.badgeViolet}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
              <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
              <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
            </svg>
            کتاب درسی {catalog.bookTitle}
          </span>
          <span className={styles.badgeGold}>سطح {catalog.cefr}</span>
          <span className={styles.badgeMuted}>پخش آنلاین و دانلود مستقیم رایگان</span>
        </div>

        <h1 className={styles.title}>
          دانلود فایل‌های شنیداری <span className={styles.titleAccent}>{catalog.gradeTitleFa}</span>
        </h1>

        <p className={styles.description}>{catalog.descriptionFa}</p>

        <div className={styles.statsGrid}>
          <div className={styles.statItem}>
            <div className={styles.statValue}>{toFaDigits(catalog.totalLessonsCount)} درس</div>
            <div className={styles.statLabel}>سرفصل کتاب درسی</div>
            <div className={styles.statSub}>{catalog.bookTitle}</div>
          </div>
          <div className={styles.statItem}>
            <div className={styles.statValue}>{toFaDigits(catalog.totalTracks)} فایل</div>
            <div className={styles.statLabel}>صوت‌های آماده دانلود</div>
            <div className={styles.statSub}>
              {catalog.totalTracks > 0 ? "قابل پخش آنلاین و دانلود" : "در انتظار بارگذاری فایل‌ها"}
            </div>
          </div>
          <div className={styles.statItem}>
            <div className={styles.statValue}>۵ بخش</div>
            <div className={styles.statLabel}>پوشش کامل هر درس</div>
            <div className={styles.statSub}>مکالمه، واژگان، ریدینگ، لیسنینگ، مرور</div>
          </div>
        </div>
      </header>

      {/* Whole-Grade ZIP Bundle Banner (automatically shown if .zip exists in grade folder) */}
      {catalog.gradeArchives.length > 0 && (
        <section className={styles.archiveBanner} aria-label="دانلود یکجای فایل‌های صوتی پایه">
          <div className={styles.archiveAccentBar} aria-hidden="true" />
          <div>
            <h2 className={styles.archiveBannerTitle}>
              بسته کامل دانلود یکجای فایل‌های شنیداری {catalog.gradeTitleFa} ({catalog.bookTitle})
            </h2>
            <p className={styles.archiveBannerMeta}>
              تمام فایل‌های صوتی این پایه را به‌صورت یکجا در قالب فایل فشرده دانلود کنید.
            </p>
          </div>
          <div className={styles.archiveButtonsGroup}>
            {catalog.gradeArchives.map((archive) => (
              <a
                key={archive.id}
                href={archive.url}
                download={archive.fileName}
                className={styles.archiveDownloadBtn}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                <span>
                  {archive.titleFa} ({archive.format} • {archive.fileSizeLabel})
                </span>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Filter & Search Toolbar */}
      <section className={styles.filterPanel} aria-label="فیلتر و جستجوی فایل‌های شنیداری">
        <div className={styles.filterTopRow}>
          <div className={styles.filterGroup}>
            <span className={styles.filterGroupLabel}>درس:</span>
            <button
              type="button"
              className={`${styles.filterChip} ${selectedLesson === "all" ? styles.filterChipActive : ""}`}
              onClick={() => setSelectedLesson("all")}
            >
              همه دروس
            </button>
            {allGroups.map((group) => (
              <button
                key={group.key}
                type="button"
                className={`${styles.filterChip} ${selectedLesson === group.key ? styles.filterChipActive : ""}`}
                onClick={() => setSelectedLesson(group.key)}
              >
                {group.lessonNumber ? `درس ${group.lessonNumFa}` : group.titleFa}
              </button>
            ))}
          </div>

          <div className={styles.searchWrap}>
            <svg
              className={styles.searchIcon}
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو در نام فایل، بخش یا درس..."
              className={styles.searchInput}
              aria-label="جستجو در فایل‌های صوتی"
            />
          </div>
        </div>

        <div className={styles.filterGroup}>
          <span className={styles.filterGroupLabel}>بخش کتاب:</span>
          <button
            type="button"
            className={`${styles.filterChip} ${selectedSection === "all" ? styles.filterChipActive : ""}`}
            onClick={() => setSelectedSection("all")}
          >
            همه بخش‌ها
          </button>
          {sectionFilterOptions.map((secKey) => {
            const info = AUDIO_SECTIONS[secKey];
            return (
              <button
                key={secKey}
                type="button"
                className={`${styles.filterChip} ${selectedSection === secKey ? styles.filterChipActive : ""}`}
                onClick={() => setSelectedSection(secKey)}
              >
                {info.labelFa}
              </button>
            );
          })}
        </div>
      </section>

      {/* Lessons Stack */}
      {filteredGroups.length === 0 ? (
        <div className={styles.noFilterResults}>
          <p style={{ margin: 0, fontWeight: 700 }}>
            فایل صوتی مطابق با فیلتر یا عبارت جستجو شده پیدا نشد.
          </p>
          <button type="button" className={styles.resetFilterBtn} onClick={resetFilters}>
            نمایش همه دروس و فایل‌ها
          </button>
        </div>
      ) : (
        <div className={styles.lessonsStack}>
          {filteredGroups.map((lesson) => (
            <article key={lesson.key} className={styles.lessonCard}>
              <div className={styles.lessonCardHeader}>
                <div className={styles.lessonHeaderMain}>
                  <div className={styles.lessonNumberSquare}>{lesson.lessonNumFa}</div>
                  <div>
                    <h2 className={styles.lessonTitleFa}>
                      {lesson.lessonNumber ? `درس ${lesson.lessonNumFa}: ${lesson.titleFa}` : lesson.titleFa}
                    </h2>
                    <span className={styles.lessonTitleEn}>{lesson.titleEn}</span>
                    <p className={styles.lessonSummary}>{lesson.summaryFa}</p>
                  </div>
                </div>

                <div className={styles.lessonHeaderActions}>
                  {lesson.archives.map((archive) => (
                    <a
                      key={archive.id}
                      href={archive.url}
                      download={archive.fileName}
                      className={styles.lessonZipBtn}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden="true">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                      </svg>
                      <span>دانلود یکجا ({archive.fileSizeLabel})</span>
                    </a>
                  ))}

                  {lesson.lessonHref && (
                    <Link href={lesson.lessonHref} className={styles.lessonInteractiveLink}>
                      <span>آموزش تعاملی درس {lesson.lessonNumFa}</span>
                      <span aria-hidden="true">←</span>
                    </Link>
                  )}
                </div>
              </div>

              {lesson.tracks.length > 0 ? (
                <div className={styles.tracksList}>
                  {lesson.tracks.map((track) => (
                    <TrackAudioRow
                      key={track.id}
                      track={track}
                      isActive={activeTrackId === track.id}
                      onActivate={(id) => setActiveTrackId(id)}
                      onDeactivate={(id) => setActiveTrackId((prev) => (prev === id ? null : prev))}
                    />
                  ))}
                </div>
              ) : (
                <div className={styles.emptyLessonBox}>
                  <p className={styles.emptyLessonTitle}>
                    فایل‌های صوتی {lesson.lessonNumber ? `درس ${lesson.lessonNumFa}` : "این بخش"} به‌زودی اضافه می‌شود
                  </p>
                  <p className={styles.emptyLessonSub}>
                    تمامی بخش‌های شنیداری رسمی این درس پس از بارگذاری به‌صورت خودکار در اینجا برای پخش آنلاین و دانلود مستقیم در دسترس قرار می‌گیرند:
                  </p>
                  <div className={styles.expectedSectionsRow}>
                    {CORE_LESSON_SECTIONS.map((secKey) => (
                      <span key={secKey} className={styles.expectedSectionChip}>
                        {AUDIO_SECTIONS[secKey].labelFa} ({AUDIO_SECTIONS[secKey].labelEn})
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
