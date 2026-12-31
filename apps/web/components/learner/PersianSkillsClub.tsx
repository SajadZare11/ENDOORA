"use client";

import Link from "next/link";
import { useState } from "react";
import type { CefrLevel } from "@/data/skills/games/types";
import { digits } from "@/lib/student-learning";
import { PanelIcon } from "./PersianPanel";
import {
  CEFR_ORDER,
  CEFR_SKILL_LABELS,
  skillsArcadeHref,
  useSkillsClub,
} from "./useSkillsClub";
import s from "./persian-learning.module.css";

type Props = {
  defaultTier: CefrLevel;
  forcedTier?: CefrLevel | null;
  onTierChange?: (tier: CefrLevel) => void;
};

export function PersianSkillsClub({ defaultTier, forcedTier, onTierChange }: Props) {
  const [localTier, setLocalTier] = useState<CefrLevel | null>(null);
  const selectedTier = forcedTier ?? localTier ?? defaultTier;
  const club = useSkillsClub(selectedTier);

  function chooseTier(level: CefrLevel) {
    setLocalTier(level);
    onTierChange?.(level);
  }

  return (
    <div className={s.skillsClubStack}>
      {/* CEFR Level Selector (6 levels: A1–C2) */}
      <div className={`${s.tiers} ${s.tiersSix}`} role="group" aria-label="انتخاب سطح مهارت‌ها">
        {CEFR_ORDER.map((level) => (
          <button
            key={level}
            type="button"
            aria-pressed={level === selectedTier}
            onClick={() => chooseTier(level)}
          >
            <bdi>{level}</bdi>
            <span>{CEFR_SKILL_LABELS[level]}</span>
          </button>
        ))}
      </div>

      {selectedTier !== defaultTier && (
        <p className={s.hint}>
          در حال مشاهده مهارت‌های سطح <bdi>{selectedTier}</bdi> هستی.{" "}
          <button
            type="button"
            className={s.link}
            onClick={() => {
              setLocalTier(null);
              onTierChange?.(defaultTier);
            }}
          >
            بازگشت به سطح مسیر من (<bdi>{defaultTier}</bdi>)
          </button>
        </p>
      )}

      {/* Skills Club Hero Card */}
      <section className={s.skillsClubHero} aria-label="خلاصه باشگاه مهارت‌ها">
        <div className={s.skillsClubHeroTop}>
          <div className={s.skillsClubHeroText}>
            <div className={s.skillsClubMetaRow}>
              <span className={s.learnSplitBadge}>
                باشگاه ۶ مهارت · سطح <bdi>{selectedTier}</bdi>
              </span>
              {selectedTier === defaultTier && (
                <span className={s.skillsClubCurrentPill}>هم‌سطح مسیر یادگیری تو</span>
              )}
              {club.dueGameMistakes.length > 0 && (
                <Link href="/review" className={s.skillsClubMistakePill}>
                  {digits(club.dueGameMistakes.length)} خطای مهارتی آماده مرور
                </Link>
              )}
            </div>
            <h2>تمرین تعاملی و تثبیت ۶ مهارت اصلی</h2>
            <p className={s.hint}>
              در کنار درس‌های خطی مسیر یادگیری، هر مهارت را با بازی‌های مرحله‌ای و استودیوهای تخصصی مسلط شو.
            </p>
          </div>
          <div className={s.skillsClubStats} aria-label="آمار سطح انتخاب‌شده">
            <div>
              <b>{digits(club.totalCompletedStages)}/{digits(club.totalStages)}</b>
              <span>مرحله</span>
            </div>
            <div>
              <b>{digits(club.totalStars)} ⭐</b>
              <span>ستاره</span>
            </div>
            <div>
              <b>{digits(club.totalXp)}</b>
              <span><bdi dir="ltr">XP</bdi></span>
            </div>
          </div>
        </div>

        <div className={s.skillsClubHeroActions}>
          <Link href={club.recommended.gameHref} className={s.primary}>
            <span>
              شروع چالش پیشنهادی: {club.recommended.meta.titleFa} (<bdi>{selectedTier}</bdi>)
            </span>
            <PanelIcon name="arrow" />
          </Link>
          <Link href={skillsArcadeHref(selectedTier)} className={s.learnSplitSecondary}>
            <span>مشاهده کل آرکید مهارت‌ها</span>
            <PanelIcon name="next" />
          </Link>
        </div>
      </section>

      {/* 6 Skill Cards */}
      <section className={s.skillsClubGrid} aria-label="کارت‌های شش مهارت اصلی">
        {club.skills.map((item) => {
          const { meta } = item;
          const isReading = meta.key === "reading";
          const progressText = isReading
            ? `${digits(item.completedStages)} از ${digits(item.totalStages)} داستان`
            : `مرحله ${digits(item.unlockedLevel)} از ${digits(item.totalStages)}`;
          return (
            <article
              key={meta.key}
              className={s.skillClubCard}
              data-skill-tone={meta.tone}
            >
              <div className={s.skillClubCardTop}>
                <div className={s.skillClubTitleGroup}>
                  <span className={s.skillClubIcon} aria-hidden="true">{meta.icon}</span>
                  <div>
                    <h3>{meta.titleFa}</h3>
                    <small dir="ltr">{meta.titleEn}</small>
                  </div>
                </div>
                <span className={s.skillClubStagePill}>{progressText}</span>
              </div>

              <div className={s.skillClubBody}>
                <strong className={s.skillClubGameName}>{meta.gameTitleFa}</strong>
                <p>{meta.shortDescFa}</p>
              </div>

              <div className={s.skillClubMeter}>
                <div className={s.skillClubMeterHead}>
                  <span>
                    {item.starsEarned > 0
                      ? `${digits(item.starsEarned)} از ${digits(item.maxStars)} ستاره`
                      : "هنوز شروع نشده"}
                  </span>
                  <strong>{digits(item.percent)}٪</strong>
                </div>
                <div
                  className={s.skillClubMeterTrack}
                  role="progressbar"
                  aria-label={`پیشرفت مهارت ${meta.titleFa}`}
                  aria-valuenow={item.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <span
                    className={s.skillClubMeterFill}
                    style={{ width: `${Math.max(0, Math.min(100, item.percent))}%` }}
                  />
                </div>
                {item.dueMistakes > 0 && (
                  <Link href="/review" className={s.skillClubDueNote}>
                    {digits(item.dueMistakes)} نکته برای مرور در لایتنر ←
                  </Link>
                )}
              </div>

              <div className={s.skillClubActions}>
                <Link href={item.gameHref} className={s.skillClubPlayBtn}>
                  <span>شروع بازی</span>
                  <PanelIcon name="arrow" />
                </Link>
                <Link href={item.studioHref} className={s.skillClubStudioBtn}>
                  <span>درس‌نامه و استودیو</span>
                </Link>
              </div>
            </article>
          );
        })}
      </section>

      {/* Extra Centers: Culture & High School */}
      <section className={s.skillsClubExtras} aria-label="مراکز تکمیلی مهارت‌ها">
        <Link href="/skills/culture" className={s.skillClubExtraCard} data-extra="culture">
          <span className={s.skillClubExtraIcon} aria-hidden="true">🌐</span>
          <div className={s.skillClubExtraBody}>
            <h3>فرهنگ و روابط اجتماعی</h3>
            <p>آداب گفت‌وگو، تعارفات طبیعی، زبان بدن و کاربردهای فرهنگی انگلیسی در موقعیت‌های واقعی.</p>
          </div>
          <span className={s.skillClubExtraCta}>
            <span>ورود</span>
            <PanelIcon name="next" />
          </span>
        </Link>

        <Link href="/skills/school" className={s.skillClubExtraCard} data-extra="school">
          <span className={s.skillClubExtraIcon} aria-hidden="true">🎓</span>
          <div className={s.skillClubExtraBody}>
            <h3>زبان دبیرستان و امتحان نهایی</h3>
            <p>درس‌نامه‌ها، تمرین تا ۲۰، فایل‌های شنیداری و آمادگی کامل پایه‌های دهم، یازدهم و دوازدهم.</p>
          </div>
          <span className={s.skillClubExtraCta}>
            <span>ورود</span>
            <PanelIcon name="next" />
          </span>
        </Link>
      </section>
    </div>
  );
}
