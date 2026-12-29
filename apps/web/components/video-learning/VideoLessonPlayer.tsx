"use client";

import { deferSetup } from "@/lib/defer-setup";
import { videoCefrLevel } from "@/lib/video-cefr";
import React, { useState, useEffect, useRef } from "react";
import { TranscriptLine } from "@/lib/video-learning";
import styles from "./video-learning.module.css";
import { SpectrogramPronunciationLab } from "@/components/phonetics/SpectrogramPronunciationLab";
import { DynamicLearnerWatermark } from "@/components/media/DynamicLearnerWatermark";
import { DEFAULT_MEDIA_DRM_POLICY, fetchPublicMediaDrmPolicy, type MediaDrmPolicy } from "@/lib/media-drm-client";

export interface VideoLessonLike {
  id: string;
  titleFa: string;
  titleEn: string;
  bookLevel: string;
  unit: string;
  cefr: string;
  duration: string;
  durationSec: number;
  videoUrl?: string;
  embedType?: "direct" | "aparat" | "youtube";
  posterGradient: string;
  posterIcon: string;
  summaryFa: string;
  summaryEn: string;
  transcript: TranscriptLine[];
  seriesTitleFa?: string;
}

interface VideoLessonPlayerProps {
  lesson: VideoLessonLike;
  currentTime: number;
  onTimeChange: (time: number) => void;
  seekTarget?: number | null;
  onSeekHandled?: () => void;
  maxWatchedSeconds?: number;
  onMaxWatchedSecondsChange?: (sec: number) => void;
  watchPercentage?: number;
  allowForwardScrubbing?: boolean;
}

export default function VideoLessonPlayer({
  lesson,
  currentTime,
  onTimeChange,
  seekTarget,
  onSeekHandled,
  maxWatchedSeconds = 0,
  onMaxWatchedSecondsChange,
  watchPercentage = 0,
  allowForwardScrubbing = false,
}: VideoLessonPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [showTranscript, setShowTranscript] = useState(true);
  const [skipWarning, setSkipWarning] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [shadowingLine, setShadowingLine] = useState<TranscriptLine | null>(null);
  const [drmPolicy, setDrmPolicy] = useState<MediaDrmPolicy>(DEFAULT_MEDIA_DRM_POLICY);

  useEffect(() => {
    let mounted = true;
    void fetchPublicMediaDrmPolicy().then((loaded) => {
      if (mounted) setDrmPolicy(loaded);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const videoElementRef = useRef<HTMLVideoElement | null>(null);
  const videoSectionRef = useRef<HTMLDivElement | null>(null);
  const transcriptListRef = useRef<HTMLDivElement | null>(null);
  const activeLineRef = useRef<HTMLDivElement | null>(null);
  const pendingSeekRef = useRef<number | null>(null);
  const pendingPlayRef = useRef<boolean>(false);
  const [videoHeight, setVideoHeight] = useState<number | undefined>(undefined);
  const [actualDuration, setActualDuration] = useState<number | null>(null);

  useEffect(() => {
    setActualDuration(null);
    pendingSeekRef.current = null;
    pendingPlayRef.current = false;
  }, [lesson.videoUrl, lesson.id]);

  const effectiveDuration = actualDuration && actualDuration > 0 ? actualDuration : lesson.durationSec;

  const seekVideoTo = (targetSec: number, autoPlay: boolean) => {
    const maxDur = effectiveDuration > 0 ? effectiveDuration : targetSec;
    const clamped = Math.max(0, Math.min(maxDur, Number(targetSec.toFixed(2))));
    onTimeChange(clamped);
    const video = videoElementRef.current;
    if (video) {
      if (video.readyState >= 1) {
        pendingSeekRef.current = null;
        pendingPlayRef.current = false;
        video.currentTime = clamped;
        if (autoPlay) {
          video.play().catch((err) => {
            console.warn("Video play interrupted:", err);
          });
        }
      } else {
        pendingSeekRef.current = clamped;
        pendingPlayRef.current = autoPlay;
        video.load();
      }
    }
    if (autoPlay) {
      setIsPlaying(true);
    }
  };

  // Synchronize transcript column height with video section height
  useEffect(() => {
    const el = videoSectionRef.current;
    if (!el) return;

    const measure = () => {
      const h = el.offsetHeight;
      if (h > 0) setVideoHeight(h);
    };

    measure();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => measure());
      ro.observe(el);
    }

    window.addEventListener("resize", measure);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const togglePlayPause = () => {
    if (videoElementRef.current) {
      if (videoElementRef.current.paused) {
        videoElementRef.current.play().catch((err) => {
          console.warn("Video play interrupted:", err);
        });
      } else {
        videoElementRef.current.pause();
      }
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  // Synchronize internal time and max watched time
  useEffect(() => {
    if (currentTime > maxWatchedSeconds) {
      onMaxWatchedSecondsChange?.(currentTime);
    }
  }, [currentTime, maxWatchedSeconds, onMaxWatchedSecondsChange]);

  // Simulated video playback ticker if no native video tag is playing
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    const hasNativeVideo = Boolean(lesson.videoUrl && !lesson.videoUrl.includes("aparat") && !lesson.videoUrl.includes("youtube"));

    if (isPlaying && !hasNativeVideo) {
      interval = setInterval(() => {
        const nextTime = currentTime + 1;
        onTimeChange(nextTime);
        if (nextTime >= lesson.durationSec) {
          setIsPlaying(false);
        }
      }, 1000 / playbackSpeed);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, currentTime, playbackSpeed, lesson.durationSec, lesson.videoUrl, onTimeChange]);

  // Handle external seek requests (e.g. from quiz replay button)
  useEffect(() => deferSetup(() => {
    if (typeof seekTarget === "number") {
      seekVideoTo(seekTarget, true);
      if (onSeekHandled) onSeekHandled();
    }
  }), [seekTarget, onSeekHandled]);

  // Find active transcript line with sub-second accuracy
  const activeTranscriptIndex = (() => {
    const lines = lesson.transcript;
    if (!lines.length) return -1;
    for (let idx = 0; idx < lines.length; idx++) {
      const line = lines[idx];
      const prevLine = idx > 0 ? lines[idx - 1] : null;
      const prevEnd = prevLine ? (prevLine.endSeconds ?? line.seconds) : 0;
      const start = Math.max(prevEnd, Number((line.seconds - 0.1).toFixed(2)));
      const nextStart = lines[idx + 1]?.seconds;
      const end = line.endSeconds ?? nextStart ?? effectiveDuration;
      const isLast = idx === lines.length - 1;
      if (
        currentTime >= start &&
        (isLast ? currentTime <= Math.max(end, effectiveDuration) : currentTime < end)
      ) {
        return idx;
      }
    }
    return -1;
  })();

  // Smooth scroll ONLY the internal transcript container during playback
  useEffect(() => {
    if (transcriptListRef.current && activeLineRef.current && isPlaying) {
      const container = transcriptListRef.current;
      const activeEl = activeLineRef.current;
      const containerRect = container.getBoundingClientRect();
      const activeRect = activeEl.getBoundingClientRect();
      const relativeTop = activeRect.top - containerRect.top + container.scrollTop;
      const targetScroll = relativeTop - (container.clientHeight / 2) + (activeRect.height / 2);
      container.scrollTo({
        top: Math.max(0, targetScroll),
        behavior: "smooth",
      });
    }
  }, [activeTranscriptIndex, isPlaying]);

  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const handleScrubberClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, clickX / rect.width));
    const newSeconds = Number((ratio * effectiveDuration).toFixed(2));

    // Anti-skipping check: cannot seek beyond maxWatchedSeconds + 3 before 80% watch
    if (!allowForwardScrubbing && watchPercentage < 80 && newSeconds > maxWatchedSeconds + 3) {
      setSkipWarning(true);
      setTimeout(() => setSkipWarning(false), 3500);
      return;
    }

    seekVideoTo(newSeconds, false);
  };

  const handleStepForward = () => {
    const target = Math.min(effectiveDuration, Number((currentTime + 5).toFixed(2)));
    if (!allowForwardScrubbing && watchPercentage < 80 && target > maxWatchedSeconds + 3) {
      setSkipWarning(true);
      setTimeout(() => setSkipWarning(false), 3500);
      return;
    }
    seekVideoTo(target, false);
  };

  const handleStepBackward = () => {
    const target = Math.max(0, Number((currentTime - 5).toFixed(2)));
    seekVideoTo(target, false);
  };

  const jumpToLine = (seconds: number, prevEnd?: number) => {
    // 0.08s tight audio pre-roll buffer prevents clipping the initial consonant,
    // while never bleeding into the previous speaker or flashing the previous line.
    const preRoll = 0.08;
    let safeTarget = Number((seconds - preRoll).toFixed(2));
    if (typeof prevEnd === "number" && prevEnd > 0) {
      safeTarget = Math.max(safeTarget, Number(prevEnd.toFixed(2)));
    }
    safeTarget = Math.max(0, safeTarget);
    seekVideoTo(safeTarget, true);
  };

  const progressPercent = Math.min(100, (currentTime / (effectiveDuration || 1)) * 100);
  const maxWatchBarPercent = Math.min(100, (maxWatchedSeconds / (effectiveDuration || 1)) * 100);

  // Check if direct video exists
  const isDirectVideo = lesson.videoUrl && (lesson.videoUrl.endsWith(".mp4") || lesson.videoUrl.endsWith(".webm") || lesson.embedType === "direct");
  const isAparat = lesson.videoUrl && (lesson.videoUrl.includes("aparat.com") || lesson.embedType === "aparat");

  return (
    <div className={styles.playerLayout}>
      {/* Video Column (Right side in RTL) */}
      <div ref={videoSectionRef} className={`${styles.videoSection} ${!showTranscript ? styles.videoSectionFull : ""}`}>
        {/* Anti-skipping Warning Toast */}
        {skipWarning && (
          <div
            style={{
              position: "absolute",
              top: "1rem",
              right: "1rem",
              left: "1rem",
              zIndex: 40,
              background: "#fff1f2",
              border: "1px solid #fecdd3",
              color: "#be123c",
              padding: "0.75rem 1rem",
              borderRadius: "10px",
              fontSize: "0.825rem",
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              boxShadow: "0 8px 16px -2px rgba(0,0,0,0.1)",
            }}
          >
            <span>⚠️</span>
            <span>برای یادگیری موثر، امکان جلو زدن ویدیو پیش از تماشای ۸۰٪ غیرفعال است. (عقب زدن مجاز است)</span>
          </div>
        )}

        {/* Screen Frame */}
        <div
          className={styles.playerScreenWrapper}
          onContextMenu={(e) => {
            if (drmPolicy.block_context_menu) e.preventDefault();
          }}
        >
        <DynamicLearnerWatermark surface="video" assetLabel={lesson.id} />
        {/* If Aparat embed */}
        {isAparat ? (
          <div style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "hidden" }}>
            <iframe
              src={lesson.videoUrl}
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
              allow="autoplay; fullscreen"
              title={lesson.titleFa}
            />
          </div>
        ) : isDirectVideo ? (
          /* Native HTML5 Video */
          <div style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#000000" }}>
            <video
              ref={videoElementRef}
              src={lesson.videoUrl}
              playsInline
              preload="metadata"
              controlsList={drmPolicy.block_download_controls ? "nodownload" : undefined}
              disablePictureInPicture={drmPolicy.block_pip}
              style={{ width: "100%", height: "100%", objectFit: "contain", background: "#000000", cursor: "pointer", display: "block" }}
              onClick={togglePlayPause}
              onLoadedMetadata={(e) => {
                const vid = e.currentTarget;
                if (Number.isFinite(vid.duration) && vid.duration > 0) {
                  setActualDuration(Number(vid.duration.toFixed(2)));
                }
                if (pendingSeekRef.current !== null) {
                  const target = Math.max(0, Math.min(vid.duration || pendingSeekRef.current, pendingSeekRef.current));
                  pendingSeekRef.current = null;
                  vid.currentTime = target;
                  onTimeChange(Number(target.toFixed(2)));
                  if (pendingPlayRef.current) {
                    pendingPlayRef.current = false;
                    vid.play().catch((err) => {
                      console.warn("Video play interrupted:", err);
                    });
                  }
                }
              }}
              onTimeUpdate={(e) => {
                if (pendingSeekRef.current !== null) return;
                const sec = Number(e.currentTarget.currentTime.toFixed(2));
                onTimeChange(sec);
              }}
              onSeeked={(e) => {
                const sec = Number(e.currentTarget.currentTime.toFixed(2));
                onTimeChange(sec);
              }}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              onError={(e) => {
                console.error("Video load error:", e);
                setVideoError(true);
              }}
            />

            {/* Centered Play Button Overlay when paused */}
            {!isPlaying && !videoError && (
              <button
                type="button"
                onClick={togglePlayPause}
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  width: "4.75rem",
                  height: "4.75rem",
                  borderRadius: "50%",
                  background: "rgba(37, 99, 235, 0.92)",
                  color: "#ffffff",
                  border: "none",
                  fontSize: "2rem",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 8px 30px rgba(0,0,0,0.5)",
                  transition: "transform 0.2s, background 0.2s",
                  zIndex: 10,
                }}
                title="پخش ویدیو"
                aria-label="پخش ویدیو"
              >
                ▶
              </button>
            )}

            {/* Error Overlay with Retry */}
            {videoError && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "rgba(15, 23, 42, 0.92)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#ffffff",
                  padding: "2rem",
                  textAlign: "center",
                  zIndex: 20,
                }}
              >
                <div style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>⚠️</div>
                <div style={{ fontWeight: 800, fontSize: "1.1rem", marginBottom: "0.5rem" }}>
                  بارگذاری ویدیو با تاخیر مواجه شد
                </div>
                <p style={{ fontSize: "0.85rem", color: "#94a3b8", maxWidth: "26rem", margin: "0 0 1rem" }}>
                  ممکن است فایل در حال بافر باشد. لطفاً مجدداً تلاش کنید:
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setVideoError(false);
                    if (videoElementRef.current) {
                      videoElementRef.current.load();
                      videoElementRef.current.play().catch(console.error);
                    }
                  }}
                  style={{
                    background: "#2563eb",
                    color: "#ffffff",
                    border: "none",
                    padding: "0.6rem 1.25rem",
                    borderRadius: "10px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  تلاش مجدد بارگذاری ↺
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Visual Interactive Stage Fallback */
          <div
            className={styles.playerVisualStage}
            style={{
              background: lesson.posterGradient,
            }}
          >
            <div className={styles.playerStageGlow} />

            <div className={styles.playerStageContent}>
              <div className={styles.stageSeriesBadge}>
                {lesson.seriesTitleFa || "American English File"} · {lesson.unit}
              </div>

              {/* If video stopped or at start */}
              {!isPlaying && currentTime === 0 && (
                <div style={{ marginBottom: "1rem" }}>
                  <div style={{ fontSize: "3rem", marginBottom: "0.5rem" }}>{lesson.posterIcon}</div>
                  <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700 }}>
                    {lesson.titleFa}
                  </h3>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Video Controls Bar */}
        <div className={styles.playerControls}>
          {/* Scrubber Track with max-watched buffer */}
          <div
            className={styles.scrubberTrack}
            onClick={handleScrubberClick}
            title={watchPercentage < 80 ? "جلو زدن ویدیو تا زمان ۸۰٪ قفل است" : "جابجایی آزاد در ویدیو"}
          >
            {/* Max reached buffer track */}
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: 0,
                width: `${maxWatchBarPercent}%`,
                background: "rgba(255, 255, 255, 0.35)",
                borderRadius: "9999px",
                pointerEvents: "none",
              }}
            />
            {/* Current playback fill */}
            <div className={styles.scrubberFilled} style={{ width: `${progressPercent}%` }} />
          </div>

          <div className={styles.controlButtonsRow}>
            {/* Left Controls */}
            <div className={styles.ctrlLeft}>
              <button
                type="button"
                className={styles.ctrlIconBtn}
                onClick={togglePlayPause}
                title={isPlaying ? "توقف (Pause)" : "پخش (Play)"}
                aria-label={isPlaying ? "توقف" : "پخش"}
              >
                {isPlaying ? "⏸️" : "▶️"}
              </button>

              <button
                type="button"
                className={styles.ctrlIconBtn}
                onClick={handleStepBackward}
                title="۵ ثانیه عقب"
                aria-label="۵ ثانیه عقب"
              >
                ↺5s
              </button>

              <button
                type="button"
                className={styles.ctrlIconBtn}
                onClick={handleStepForward}
                title="۵ ثانیه جلو"
                aria-label="۵ ثانیه جلو"
              >
                5s↻
              </button>

              <span className={styles.timeDisplay}>
                {formatSeconds(currentTime)} / {lesson.duration}
              </span>
            </div>

            {/* Right Controls */}
            <div className={styles.ctrlRight}>
              {/* Playback speed selector */}
              <select
                className={styles.ctrlSelect}
                value={playbackSpeed}
                onChange={(e) => {
                  const spd = parseFloat(e.target.value);
                  setPlaybackSpeed(spd);
                  if (videoElementRef.current) {
                    videoElementRef.current.playbackRate = spd;
                  }
                }}
                title="سرعت پخش"
                aria-label="سرعت پخش"
              >
                <option value="0.75">0.75x</option>
                <option value="1">1.0x</option>
                <option value="1.25">1.25x</option>
                <option value="1.5">1.5x</option>
              </select>

              {/* Toggle Transcript drawer */}
              <button
                type="button"
                className={styles.ctrlIconBtn}
                onClick={() => setShowTranscript(!showTranscript)}
                title={showTranscript ? "پنهان کردن متن ویدیو" : "نمایش متن کامل ویدیو"}
                aria-label="متن ویدیو"
              >
                📜
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

      {/* Synchronized Transcript Column (Left side in RTL) */}
      {showTranscript && (
        <div
          className={styles.transcriptSection}
          style={
            videoHeight
              ? { height: `${videoHeight}px`, maxHeight: `${videoHeight}px` }
              : undefined
          }
        >
          <div className={styles.transcriptDrawer}>
            <div className={styles.transcriptDrawerTitle}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <span style={{ fontSize: "0.85rem" }}>📜</span>
                <span style={{ fontSize: "0.8rem", fontWeight: 800, color: "#1e293b" }}>
                  دیالوگ‌های ویدیو
                </span>
              </div>
              <span style={{ fontSize: "0.7rem", color: "#64748b", fontWeight: 600 }}>
                {lesson.transcript.length} جمله
              </span>
            </div>

            <div ref={transcriptListRef} className={styles.transcriptList}>
              {lesson.transcript.map((line, idx) => {
                const isActive = idx === activeTranscriptIndex;
                return (
                  <div
                    key={line.id}
                    ref={isActive ? activeLineRef : null}
                    className={`${styles.transcriptLineItem} ${
                      isActive ? styles.transcriptLineItemActive : ""
                    }`}
                    onClick={() => jumpToLine(line.seconds, idx > 0 ? lesson.transcript[idx - 1].endSeconds : 0)}
                  >
                    <span className={styles.lineTimestamp}>{line.timeDisplay}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      {line.speaker ? <div className={styles.lineSpeaker}>{line.speaker}</div> : null}
                      <div className={styles.lineTextEn}>{line.textEn}</div>
                      {line.textFa ? <div className={styles.lineTextFa}>{line.textFa}</div> : null}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShadowingLine(line);
                      }}
                      title="تمرین شادویینگ و سنجش تلفظ با هوش مصنوعی (Neural GOP)"
                      style={{
                        padding: "0.25rem 0.5rem",
                        fontSize: "0.75rem",
                        borderRadius: "6px",
                        background: "rgba(99, 102, 241, 0.15)",
                        color: "#4f46e5",
                        border: "1px solid rgba(99, 102, 241, 0.3)",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.25rem",
                        fontWeight: 700,
                        whiteSpace: "nowrap"
                      }}
                    >
                      🎙️ شادویینگ
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Spectrogram Neural GOP Shadowing Modal */}
      {shadowingLine && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            backgroundColor: "rgba(3, 7, 18, 0.88)",
            backdropFilter: "blur(8px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1.25rem"
          }}
          onClick={() => setShadowingLine(null)}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "880px",
              maxHeight: "92vh",
              overflowY: "auto",
              position: "relative"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "0.5rem" }}>
              <button
                type="button"
                onClick={() => setShadowingLine(null)}
                style={{
                  background: "#1e293b",
                  color: "#f1f5f9",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                  borderRadius: "9999px",
                  padding: "0.35rem 0.85rem",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  cursor: "pointer"
                }}
              >
                ✕ بستن آزمایشگاه
              </button>
            </div>
            <SpectrogramPronunciationLab
              sentenceText={shadowingLine.textEn}
              cefrLevel={videoCefrLevel(lesson.cefr)}
              moduleSource={lesson.seriesTitleFa?.includes("Speakout") ? "Speakout_BBC" : "AEF_Practical_English"}
            />
          </div>
        </div>
      )}
    </div>
  );
}
