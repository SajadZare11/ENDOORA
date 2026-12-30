"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type JSX,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import type {
  FriendlyCefrLevel,
  FriendlyGrammarTopic,
  FriendlyLevelMeta,
} from "@/data/friendly-grammar/types";
import s from "./grammar-layers-circle.module.css";

export interface GrammarLayersCircleProps {
  levels: FriendlyLevelMeta[];
  topicsByLevel: Record<FriendlyCefrLevel, FriendlyGrammarTopic[]>;
  selectedTopicId: string | null;
  completedTopicIds: Set<string>;
  partialTopicIds?: Set<string>;
  onSelectTopic: (topic: FriendlyGrammarTopic) => void;
}

const VIEWBOX_SIZE = 680;
const HALF_VIEWBOX = VIEWBOX_SIZE / 2;
const BASE_CIRCLE_RADIUS = 316;
const LEAVE_COLLAPSE_MS = 180;

/**
 * Outer radii for the 6 concentric layers (ringIndex 0=A1 .. 5=C2)
 * in viewBox coordinates (max radius 316 inside 680x680 canvas).
 *
 * Every adjacent active state satisfies hysteresis:
 *   rOuter_when_i[i] ∈ [rInner_when_{i+1}, rOuter_when_{i+1}]
 * so crossing between any two rings never flickers or oscillates.
 */
const REST_OUTER_RADII = [66, 116, 166, 216, 266, 316] as const;

const EXPANDED_OUTER_RADII: readonly (readonly number[])[] = [
  // activeIndex 0 (A1): generous center disk [0, 181] + 5 outer rings (27px each)
  [181, 208, 235, 262, 289, 316],
  // activeIndex 1 (A2): [46, 208] (162px band)
  [46, 208, 235, 262, 289, 316],
  // activeIndex 2 (B1): [70, 232] (162px band)
  [40, 70, 232, 260, 288, 316],
  // activeIndex 3 (B2): [94, 260] (166px band)
  [38, 66, 94, 260, 288, 316],
  // activeIndex 4 (C1): [146, 282] (136px band)
  [44, 78, 112, 146, 282, 316],
  // activeIndex 5 (C2): [182, 316] (134px band)
  [46, 80, 114, 148, 182, 316],
];

interface PositionedBubble {
  topic: FriendlyGrammarTopic;
  index: number;
  x: number;
  y: number;
  leftPct: number;
  topPct: number;
}

interface ActiveLayout {
  bubbles: PositionedBubble[];
  trackRadii: number[];
  badgeY: number;
}

function toPersianDigits(value: number): string {
  return value.toLocaleString("fa-IR");
}

function polarToLayout(
  topic: FriendlyGrammarTopic,
  index: number,
  radius: number,
  angleRad: number,
): PositionedBubble {
  const x = radius * Math.cos(angleRad);
  const y = radius * Math.sin(angleRad);
  return {
    topic,
    index,
    x,
    y,
    leftPct: ((x + HALF_VIEWBOX) / VIEWBOX_SIZE) * 100,
    topPct: ((y + HALF_VIEWBOX) / VIEWBOX_SIZE) * 100,
  };
}

/**
 * Computes overlap-free bubble coordinates inside the active layer band.
 * - Ring 0 (A1): 2 concentric mini-rings around a central medallion.
 * - Rings 1..5 (A2..C2): single midline ring when chord spacing >= 60px,
 *   otherwise 2 concentric sub-tracks with a top 12-o'clock notch reserved
 *   for the level badge.
 */
function computeActiveLayout(
  ringIndex: number,
  rInner: number,
  rOuter: number,
  topics: FriendlyGrammarTopic[],
): ActiveLayout {
  const count = topics.length;
  const bandWidth = rOuter - rInner;
  const rMid = (rInner + rOuter) / 2;

  if (count === 0) {
    return {
      bubbles: [],
      trackRadii: [],
      badgeY: ringIndex === 0 ? 0 : -rMid,
    };
  }

  // Ring 0 (A1): expanded center disk with 2 petal-staggered concentric mini-rings
  if (ringIndex === 0) {
    if (count <= 8) {
      const rTrack = rOuter * 0.62;
      const step = (Math.PI * 2) / count;
      const bubbles = topics.map((topic, i) =>
        polarToLayout(topic, i, rTrack, -Math.PI / 2 + i * step),
      );
      return { bubbles, trackRadii: [rTrack], badgeY: 0 };
    }

    const innerCount = Math.max(5, Math.min(8, Math.round(count / 3)));
    const outerCount = count - innerCount;
    const rInnerTrack = rOuter * 0.465; // ~84px
    const rOuterTrack = rOuter * 0.79; // ~143px

    const innerStep = (Math.PI * 2) / innerCount;
    const outerStep = (Math.PI * 2) / outerCount;

    const bubbles: PositionedBubble[] = [];
    for (let i = 0; i < innerCount; i += 1) {
      bubbles.push(
        polarToLayout(topics[i], i, rInnerTrack, -Math.PI / 2 + i * innerStep),
      );
    }
    for (let j = 0; j < outerCount; j += 1) {
      const idx = innerCount + j;
      bubbles.push(
        polarToLayout(
          topics[idx],
          idx,
          rOuterTrack,
          -Math.PI / 2 + outerStep / 2 + j * outerStep,
        ),
      );
    }
    return {
      bubbles,
      trackRadii: [rInnerTrack, rOuterTrack],
      badgeY: 0,
    };
  }

  // Annular layers (A2..C2): check whether a single midline track has comfortable clearance
  const singleNotchHalf = Math.atan2(48, rMid) + 0.08;
  const singleArc = Math.max(0.5, Math.PI * 2 - 2 * singleNotchHalf);
  const singleStep = count > 1 ? singleArc / (count - 1) : singleArc;
  const singleChord = count > 1 ? 2 * rMid * Math.sin(singleStep / 2) : Infinity;

  if (singleChord >= 60 || bandWidth < 115) {
    const startAngle = -Math.PI / 2 + singleNotchHalf;
    const bubbles = topics.map((topic, i) => {
      const angle =
        count === 1 ? Math.PI / 2 : startAngle + i * singleStep;
      return polarToLayout(topic, i, rMid, angle);
    });
    return {
      bubbles,
      trackRadii: [rMid],
      badgeY: -rMid,
    };
  }

  // Two concentric sub-tracks inside the expanded band (used for A2, B1, B2)
  const rTrack1 = rInner + bandWidth * 0.3;
  const rTrack2 = rInner + bandWidth * 0.71;

  const innerShare = rTrack1 / (rTrack1 + rTrack2 * 0.88);
  const innerCount = Math.max(4, Math.min(count - 4, Math.round(count * innerShare)));
  const outerCount = count - innerCount;

  const innerStep = (Math.PI * 2) / innerCount;
  const outerNotchHalf = Math.atan2(48, rTrack2) + 0.08;
  const outerArc = Math.max(0.5, Math.PI * 2 - 2 * outerNotchHalf);
  const outerStep = outerCount > 1 ? outerArc / (outerCount - 1) : outerArc;

  const bubbles: PositionedBubble[] = [];

  // Inner track starts half a step past 12 o'clock so no bubble sits directly below the top badge
  for (let i = 0; i < innerCount; i += 1) {
    bubbles.push(
      polarToLayout(
        topics[i],
        i,
        rTrack1,
        -Math.PI / 2 + innerStep / 2 + i * innerStep,
      ),
    );
  }

  // Outer track spans clockwise from right of the top badge notch around to left of it
  const outerStart = -Math.PI / 2 + outerNotchHalf;
  for (let j = 0; j < outerCount; j += 1) {
    const idx = innerCount + j;
    const angle = outerCount === 1 ? Math.PI / 2 : outerStart + j * outerStep;
    bubbles.push(polarToLayout(topics[idx], idx, rTrack2, angle));
  }

  return {
    bubbles,
    trackRadii: [rTrack1, rTrack2],
    badgeY: -rTrack2,
  };
}

export function GrammarLayersCircle({
  levels,
  topicsByLevel,
  selectedTopicId,
  completedTopicIds,
  partialTopicIds,
  onSelectTopic,
}: GrammarLayersCircleProps): JSX.Element {
  const uid = useId().replace(/:/g, "");
  const [hoveredLevel, setHoveredLevel] = useState<FriendlyCefrLevel | null>(null);
  const [lockedLevel, setLockedLevel] = useState<FriendlyCefrLevel | null>(null);
  const [hoveredTopic, setHoveredTopic] = useState<FriendlyGrammarTopic | null>(null);

  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressedHoverLevelRef = useRef<FriendlyCefrLevel | null>(null);

  const clearLeaveTimer = useCallback(() => {
    if (leaveTimerRef.current !== null) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearLeaveTimer();
    };
  }, [clearLeaveTimer]);

  const orderedLevels = useMemo(
    () => [...levels].sort((a, b) => a.ringIndex - b.ringIndex),
    [levels],
  );

  const statsByLevel = useMemo(() => {
    const map = {} as Record<FriendlyCefrLevel, { total: number; completed: number }>;
    for (const meta of orderedLevels) {
      const list = topicsByLevel[meta.level] ?? [];
      let completed = 0;
      for (const topic of list) {
        if (completedTopicIds.has(topic.id)) completed += 1;
      }
      map[meta.level] = { total: list.length, completed };
    }
    return map;
  }, [orderedLevels, topicsByLevel, completedTopicIds]);

  const selectedTopicLevel = useMemo<FriendlyCefrLevel | null>(() => {
    if (!selectedTopicId) return null;
    for (const meta of orderedLevels) {
      const list = topicsByLevel[meta.level] ?? [];
      if (list.some((topic) => topic.id === selectedTopicId)) {
        return meta.level;
      }
    }
    return null;
  }, [orderedLevels, topicsByLevel, selectedTopicId]);

  const activeLevel: FriendlyCefrLevel | null = lockedLevel ?? hoveredLevel;

  const activeMeta = useMemo(
    () => orderedLevels.find((m) => m.level === activeLevel) ?? null,
    [orderedLevels, activeLevel],
  );

  const activeIndex = activeMeta ? activeMeta.ringIndex : -1;

  const outerRadii = useMemo(() => {
    if (activeIndex >= 0 && activeIndex < EXPANDED_OUTER_RADII.length) {
      return EXPANDED_OUTER_RADII[activeIndex];
    }
    return REST_OUTER_RADII;
  }, [activeIndex]);

  const activeLayout = useMemo<ActiveLayout | null>(() => {
    if (!activeMeta) return null;
    const idx = activeMeta.ringIndex;
    const rOuter = outerRadii[idx] ?? BASE_CIRCLE_RADIUS;
    const rInner = idx === 0 ? 0 : (outerRadii[idx - 1] ?? 0);
    const topics = topicsByLevel[activeMeta.level] ?? [];
    return computeActiveLayout(idx, rInner, rOuter, topics);
  }, [activeMeta, outerRadii, topicsByLevel]);

  const handleRingPointerEnter = useCallback(
    (level: FriendlyCefrLevel, event: PointerEvent<SVGGElement>) => {
      if (event.pointerType === "touch") return;
      clearLeaveTimer();
      if (lockedLevel !== null) return;
      if (suppressedHoverLevelRef.current === level) return;
      suppressedHoverLevelRef.current = null;
      setHoveredLevel(level);
      setHoveredTopic((prev) => (prev && prev.level === level ? prev : null));
    },
    [clearLeaveTimer, lockedLevel],
  );

  const handleStagePointerLeave = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (event.pointerType === "touch") return;
      suppressedHoverLevelRef.current = null;
      setHoveredTopic(null);
      if (lockedLevel !== null) return;
      clearLeaveTimer();
      leaveTimerRef.current = setTimeout(() => {
        setHoveredLevel(null);
      }, LEAVE_COLLAPSE_MS);
    },
    [clearLeaveTimer, lockedLevel],
  );

  const handleStagePointerEnter = useCallback(() => {
    clearLeaveTimer();
  }, [clearLeaveTimer]);

  const toggleLayerLock = useCallback(
    (level: FriendlyCefrLevel, fromRingSurface = false) => {
      clearLeaveTimer();
      setHoveredTopic(null);
      if (lockedLevel === level) {
        setLockedLevel(null);
        setHoveredLevel(null);
        if (fromRingSurface) {
          suppressedHoverLevelRef.current = level;
        }
      } else {
        suppressedHoverLevelRef.current = null;
        setLockedLevel(level);
        setHoveredLevel(level);
      }
    },
    [clearLeaveTimer, lockedLevel],
  );

  const handleRingKeyDown = useCallback(
    (level: FriendlyCefrLevel, event: KeyboardEvent<SVGGElement>) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleLayerLock(level, false);
      } else if (event.key === "Escape" && lockedLevel !== null) {
        event.preventDefault();
        setLockedLevel(null);
        setHoveredLevel(null);
        setHoveredTopic(null);
      }
    },
    [lockedLevel, toggleLayerLock],
  );

  const handleBubbleSelect = useCallback(
    (topic: FriendlyGrammarTopic) => {
      clearLeaveTimer();
      suppressedHoverLevelRef.current = null;
      setLockedLevel(topic.level);
      setHoveredLevel(topic.level);
      onSelectTopic(topic);
    },
    [clearLeaveTimer, onSelectTopic],
  );

  const handleUnlock = useCallback(() => {
    clearLeaveTimer();
    suppressedHoverLevelRef.current = null;
    setLockedLevel(null);
    setHoveredLevel(null);
    setHoveredTopic(null);
  }, [clearLeaveTimer]);

  // Render concentric rings from outermost (C2) to innermost (A1) for exact annular hit-testing
  const ringsBackToFront = useMemo(
    () => [...orderedLevels].reverse(),
    [orderedLevels],
  );

  const previewMeta = useMemo(() => {
    if (!hoveredTopic) return null;
    return orderedLevels.find((m) => m.level === hoveredTopic.level) ?? activeMeta;
  }, [hoveredTopic, orderedLevels, activeMeta]);

  const hoveredIsCompleted = hoveredTopic
    ? completedTopicIds.has(hoveredTopic.id)
    : false;
  const hoveredIsPartial = hoveredTopic
    ? !hoveredIsCompleted && Boolean(partialTopicIds?.has(hoveredTopic.id))
    : false;

  const stageStyle = {
    "--stage-glow": activeMeta?.accent ?? "var(--circle-blue)",
  } as CSSProperties;

  return (
    <section className={s.root} aria-label="دایره شش‌لایه گرامر خودمونی">
      {/* 6 Level Selector Pills (synced with active & locked ring for mobile + keyboard) */}
      <div className={s.levelBar} role="group" aria-label="انتخاب لایه سطح گرامر">
        {orderedLevels.map((meta) => {
          const stats = statsByLevel[meta.level] ?? { total: 0, completed: 0 };
          const isActive = activeLevel === meta.level;
          const isLocked = lockedLevel === meta.level;
          const hasSelected = selectedTopicLevel === meta.level;
          const pillStyle = {
            "--pill-accent": meta.accent,
            "--pill-soft": meta.accentSoft,
            "--pill-text": meta.accentText,
          } as CSSProperties;

          return (
            <button
              key={meta.level}
              type="button"
              className={`${s.levelPill} ${isActive ? s.levelPillActive : ""} ${
                isLocked ? s.levelPillLocked : ""
              }`}
              style={pillStyle}
              aria-pressed={isLocked}
              aria-label={`سطح ${meta.level}، ${meta.nameFa}، ${toPersianDigits(stats.completed)} از ${toPersianDigits(stats.total)} کامل شده`}
              onClick={() => toggleLayerLock(meta.level, false)}
            >
              {hasSelected && (
                <span className={s.levelPillSelectedDot} aria-hidden="true" />
              )}
              <span className={s.levelPillTop}>
                <span className={s.levelDot} aria-hidden="true" />
                <bdi dir="ltr">{meta.level}</bdi>
              </span>
              <span className={s.levelCount}>
                {toPersianDigits(stats.completed)}/{toPersianDigits(stats.total)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Floating Preview Pill / Lock Status Dock */}
      <div className={s.previewDock} aria-live="polite">
        {hoveredTopic && previewMeta ? (
          <div
            className={s.previewPill}
            style={
              {
                "--preview-accent": previewMeta.accent,
                "--preview-soft": previewMeta.accentSoft,
                "--preview-text": previewMeta.accentText,
              } as CSSProperties
            }
          >
            <span className={s.previewLevelTag}>
              <bdi dir="ltr">{hoveredTopic.level}</bdi>
            </span>
            <span className={s.previewEmoji} aria-hidden="true">
              {hoveredTopic.emoji}
            </span>
            <span className={s.previewFa}>{hoveredTopic.shortLabelFa}</span>
            <span className={s.previewDash} aria-hidden="true">
              —
            </span>
            <bdi dir="ltr" lang="en" className={s.previewEn}>
              {hoveredTopic.titleEn}
            </bdi>
            {hoveredIsCompleted ? (
              <span className={s.previewDoneBadge}>تکمیل‌شده ✓</span>
            ) : hoveredIsPartial ? (
              <span className={s.previewPartialBadge}>نیمه‌انجام‌شده</span>
            ) : null}
          </div>
        ) : lockedLevel && activeMeta ? (
          <div
            className={`${s.statusBar} ${s.statusBarLocked}`}
            style={
              {
                "--status-accent": activeMeta.accent,
                "--status-soft": activeMeta.accentSoft,
                "--status-text": activeMeta.accentText,
              } as CSSProperties
            }
          >
            <span>
              لایه{" "}
              <bdi dir="ltr" className={s.statusLevelCode}>
                {activeMeta.level}
              </bdi>{" "}
              باز است · برای بستن یا تعویض، روی لایه دیگر بزن
            </span>
            <button
              type="button"
              className={s.unlockBtn}
              onClick={handleUnlock}
            >
              بستن
            </button>
          </div>
        ) : activeMeta ? (
          <div
            className={s.statusBar}
            style={
              {
                "--status-accent": activeMeta.accent,
                "--status-soft": activeMeta.accentSoft,
                "--status-text": activeMeta.accentText,
              } as CSSProperties
            }
          >
            <bdi dir="ltr" className={s.statusLevelCode}>
              {activeMeta.level}
            </bdi>
            <span>
              {activeMeta.nameFa} — {activeMeta.taglineFa} · برای قفل کردن کلیک کن
            </span>
          </div>
        ) : (
          <div className={s.statusBar}>
            <span>
              موس را روی هر لایه ببر یا رویش بزن تا حباب‌های گرامر باز شوند
            </span>
          </div>
        )}
      </div>

      {/* Centerpiece 6-Layer Concentric Circle */}
      <div className={s.stageWrap}>
        <div
          className={`${s.stage} ${activeMeta ? s.stageHasActive : ""}`}
          style={stageStyle}
          onPointerEnter={handleStagePointerEnter}
          onPointerLeave={handleStagePointerLeave}
        >
          <div className={s.ambientGlow} aria-hidden="true" />

          <svg
            className={s.svg}
            viewBox={`${-HALF_VIEWBOX} ${-HALF_VIEWBOX} ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
            role="group"
            aria-label="شش لایه هم‌مرکز گرامر از A1 تا C2"
          >
            <defs>
              {orderedLevels.map((meta) => (
                <radialGradient
                  key={meta.level}
                  id={`${uid}-grad-${meta.level}`}
                  cx="42%"
                  cy="36%"
                  r="68%"
                >
                  <stop offset="0%" stopColor={meta.accent} stopOpacity="0.58" />
                  <stop offset="62%" stopColor={meta.accent} stopOpacity="0.92" />
                  <stop offset="100%" stopColor={meta.accent} stopOpacity="1" />
                </radialGradient>
              ))}
            </defs>

            {/* Stacked concentric circles (C2 at back -> A1 at front) */}
            {ringsBackToFront.map((meta) => {
              const idx = meta.ringIndex;
              const targetRadius = outerRadii[idx] ?? BASE_CIRCLE_RADIUS;
              const scale = targetRadius / BASE_CIRCLE_RADIUS;
              const isActive = activeLevel === meta.level;
              const isDimmed = activeLevel !== null && !isActive;
              const stats = statsByLevel[meta.level] ?? { total: 0, completed: 0 };

              return (
                <g
                  key={meta.level}
                  role="button"
                  tabIndex={0}
                  aria-expanded={isActive}
                  aria-label={`لایه ${meta.level}، ${meta.nameFa}، ${toPersianDigits(stats.completed)} از ${toPersianDigits(stats.total)} کامل شده`}
                  className={`${s.ringGroup} ${isActive ? s.ringActive : ""} ${
                    isDimmed ? s.ringDimmed : ""
                  }`}
                  style={{ transform: `scale(${scale})` }}
                  onPointerEnter={(e) => handleRingPointerEnter(meta.level, e)}
                  onFocus={() => {
                    if (lockedLevel === null) {
                      clearLeaveTimer();
                      setHoveredLevel(meta.level);
                    }
                  }}
                  onClick={() => toggleLayerLock(meta.level, true)}
                  onKeyDown={(e) => handleRingKeyDown(meta.level, e)}
                >
                  <circle
                    cx={0}
                    cy={0}
                    r={BASE_CIRCLE_RADIUS}
                    className={s.ringBase}
                  />
                  <circle
                    cx={0}
                    cy={0}
                    r={BASE_CIRCLE_RADIUS}
                    className={s.ringTint}
                    fill={`url(#${uid}-grad-${meta.level})`}
                    stroke={meta.accent}
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              );
            })}

            {/* Subtle orbital dashed tracks inside the active layer */}
            {activeMeta && activeLayout && (
              <g aria-hidden="true">
                {activeLayout.trackRadii.map((trackR) => (
                  <circle
                    key={`${activeMeta.level}-track-${trackR}`}
                    cx={0}
                    cy={0}
                    r={trackR}
                    stroke={activeMeta.accent}
                    className={`${s.orbitalTrack} ${s.orbitalTrackVisible}`}
                  />
                ))}
              </g>
            )}

            {/* CEFR Labels & completion counts smoothly tracking each ring */}
            <g className={s.labelsLayer} aria-hidden="true">
              {orderedLevels.map((meta) => {
                const idx = meta.ringIndex;
                const rOuter = outerRadii[idx] ?? BASE_CIRCLE_RADIUS;
                const rInner = idx === 0 ? 0 : (outerRadii[idx - 1] ?? 0);
                const rMid = (rInner + rOuter) / 2;
                const isActive = activeLevel === meta.level;
                const isDimmed = activeLevel !== null && !isActive;
                const stats = statsByLevel[meta.level] ?? { total: 0, completed: 0 };

                const labelY = isActive && activeLayout
                  ? activeLayout.badgeY
                  : idx === 0
                    ? 0
                    : -rMid;

                const countText = `${toPersianDigits(stats.completed)}/${toPersianDigits(stats.total)}`;
                const isA1Center = idx === 0;

                return (
                  <g
                    key={`label-${meta.level}`}
                    className={`${s.labelGroup} ${isDimmed ? s.labelGroupDimmed : ""}`}
                    style={
                      {
                        transform: `translateY(${labelY}px)`,
                        "--ring-accent": meta.accent,
                        "--ring-text": meta.accentText,
                      } as CSSProperties
                    }
                  >
                    {isA1Center ? (
                      <>
                        {isActive && (
                          <circle
                            cx={0}
                            cy={0}
                            r={42}
                            className={s.labelPillRect}
                            style={{ stroke: meta.accent, strokeWidth: 1.8 }}
                          />
                        )}
                        <text
                          x={0}
                          y={isActive ? -8 : isDimmed ? 0 : -8}
                          className={s.labelCode}
                          fontSize={isActive ? 22 : isDimmed ? 14 : 21}
                        >
                          {meta.level}
                        </text>
                        {!isDimmed && (
                          <text
                            x={0}
                            y={13}
                            className={s.labelMeta}
                            fontSize={11.5}
                          >
                            {countText}
                          </text>
                        )}
                      </>
                    ) : isActive ? (
                      <>
                        <rect
                          x={-36}
                          y={-18}
                          width={72}
                          height={36}
                          rx={18}
                          className={s.labelPillRect}
                          style={{ stroke: meta.accent, strokeWidth: 1.8 }}
                        />
                        <text
                          x={0}
                          y={-4.5}
                          className={s.labelCode}
                          fontSize={15}
                        >
                          {meta.level}
                        </text>
                        <text
                          x={0}
                          y={10.5}
                          className={s.labelMeta}
                          fontSize={10}
                        >
                          {countText}
                        </text>
                      </>
                    ) : isDimmed ? (
                      <text
                        x={0}
                        y={0}
                        className={s.labelCode}
                        fontSize={12}
                      >
                        {meta.level}
                      </text>
                    ) : (
                      <>
                        <rect
                          x={-42}
                          y={-13.5}
                          width={84}
                          height={27}
                          rx={13.5}
                          className={s.labelPillRect}
                        />
                        <text
                          x={-18}
                          y={0.5}
                          className={s.labelCode}
                          fontSize={13.5}
                        >
                          {meta.level}
                        </text>
                        <text
                          x={16}
                          y={0.5}
                          className={s.labelMeta}
                          fontSize={10.5}
                        >
                          {countText}
                        </text>
                      </>
                    )}
                  </g>
                );
              })}
            </g>
          </svg>

          {/* Blooming Small Grammar Bubbles inside the active layer */}
          {activeMeta && activeLayout && (
            <div
              key={activeMeta.level}
              className={s.bubblesLayer}
              role="group"
              aria-label={`موضوعات گرامر سطح ${activeMeta.level}`}
            >
              {activeLayout.bubbles.map(({ topic, index, leftPct, topPct }) => {
                const isSelected = selectedTopicId === topic.id;
                const isCompleted = completedTopicIds.has(topic.id);
                const isPartial =
                  !isCompleted && Boolean(partialTopicIds?.has(topic.id));
                const statusLabel = isCompleted
                  ? " (تکمیل‌شده)"
                  : isPartial
                    ? " (نیمه‌انجام‌شده)"
                    : "";
                const delayMs = Math.min(index * 20, 380);
                const bubbleStyle = {
                  "--b-accent": activeMeta.accent,
                  "--b-soft": activeMeta.accentSoft,
                  "--b-text": activeMeta.accentText,
                  animationDelay: `${delayMs}ms`,
                } as CSSProperties;

                return (
                  <div
                    key={topic.id}
                    className={s.bubbleAnchor}
                    style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                  >
                    <button
                      type="button"
                      className={`${s.bubble} ${
                        isPartial ? s.bubblePartial : ""
                      } ${isCompleted ? s.bubbleCompleted : ""} ${
                        isSelected ? s.bubbleSelected : ""
                      }`}
                      style={bubbleStyle}
                      aria-pressed={isSelected}
                      aria-label={`درس ${toPersianDigits(topic.order)} سطح ${topic.level}: ${topic.shortLabelFa} — ${topic.titleEn}${statusLabel}`}
                      onPointerEnter={() => {
                        clearLeaveTimer();
                        setHoveredTopic(topic);
                      }}
                      onPointerLeave={() => {
                        setHoveredTopic((prev) =>
                          prev?.id === topic.id ? null : prev,
                        );
                      }}
                      onFocus={() => {
                        clearLeaveTimer();
                        setHoveredTopic(topic);
                      }}
                      onBlur={() => {
                        setHoveredTopic((prev) =>
                          prev?.id === topic.id ? null : prev,
                        );
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleBubbleSelect(topic);
                      }}
                    >
                      <span className={s.bubbleGlyph}>
                        {toPersianDigits(topic.order)}
                      </span>
                      {isCompleted ? (
                        <span className={s.bubbleCheck} aria-hidden="true">
                          ✓
                        </span>
                      ) : isPartial ? (
                        <span className={s.bubblePartialDot} aria-hidden="true" />
                      ) : null}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
