'use client';

import React, { useState, useEffect, useRef } from "react";
import styles from "./classroom-studio.module.css";

interface StudioVideoStageProps {
  teacherName: string;
  learnerName: string;
  role: "teacher" | "learner";
}

export function StudioVideoStage({
  teacherName,
  learnerName,
  role,
}: StudioVideoStageProps) {
  const [micMuted, setMicMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [screenSharing, setScreenSharing] = useState(false);
  const [hasMediaAccess, setHasMediaAccess] = useState(false);
  const [audioMeterLevels, setAudioMeterLevels] = useState<number[]>([4, 4, 4, 4, 4]);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Initialize browser camera/microphone and real Web Audio analyser
  useEffect(() => {
    let active = true;

    async function initMedia() {
      try {
        if (typeof navigator !== "undefined" && navigator.mediaDevices) {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true,
          });
          if (!active) {
            stream.getTracks().forEach((t) => t.stop());
            return;
          }
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
          setHasMediaAccess(true);

          if (typeof AudioContext !== "undefined" && stream.getAudioTracks().length > 0) {
            const ctx = new AudioContext();
            audioCtxRef.current = ctx;
            const src = ctx.createMediaStreamSource(stream);
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 32;
            src.connect(analyser);
            const data = new Uint8Array(analyser.frequencyBinCount);

            const sampleAudio = () => {
              if (!active) return;
              analyser.getByteFrequencyData(data);
              const bars = [0, 1, 2, 3, 4].map((idx) => {
                const raw = data[idx] || 0;
                return Math.max(4, Math.min(28, Math.round((raw / 255) * 28)));
              });
              setAudioMeterLevels(bars);
              animFrameRef.current = requestAnimationFrame(sampleAudio);
            };
            animFrameRef.current = requestAnimationFrame(sampleAudio);
          }
        }
      } catch {
        setHasMediaAccess(false);
      }
    }

    void initMedia();

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        void audioCtxRef.current.close().catch(() => undefined);
      }
    };
  }, []);

  const toggleMic = () => {
    const nextState = !micMuted;
    setMicMuted(nextState);
    if (streamRef.current) {
      streamRef.current.getAudioTracks().forEach((t) => {
        t.enabled = !nextState;
      });
    }
    if (nextState) {
      setAudioMeterLevels([4, 4, 4, 4, 4]);
    }
  };

  const toggleCamera = () => {
    const nextState = !cameraOff;
    setCameraOff(nextState);
    if (streamRef.current) {
      streamRef.current.getVideoTracks().forEach((t) => {
        t.enabled = !nextState;
      });
    }
  };

  const toggleScreenShare = async () => {
    if (screenSharing) {
      setScreenSharing(false);
      if (streamRef.current && videoRef.current) {
        videoRef.current.srcObject = streamRef.current;
      }
    } else {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
          const screenStream = await navigator.mediaDevices.getDisplayMedia({
            video: true,
          });
          setScreenSharing(true);
          if (videoRef.current) {
            videoRef.current.srcObject = screenStream;
          }
          screenStream.getVideoTracks()[0].onended = () => {
            setScreenSharing(false);
            if (streamRef.current && videoRef.current) {
              videoRef.current.srcObject = streamRef.current;
            }
          };
        }
      } catch {
        // user cancelled screen share prompt
      }
    }
  };

  return (
    <aside className={styles.leftPane} aria-label="بخش پخش زنده و کنترل‌های مالتی‌مدیا">
      <div className={styles.videoFeedCard}>
        <div className={styles.videoWindow}>
          <div className={styles.avatarFallback}>
            <div className={styles.avatarCircle}>👨‍🏫</div>
            <span style={{ fontSize: "0.85rem", fontWeight: 700 }}>
              {teacherName}
            </span>
          </div>
          <div className={styles.videoOverlayBadge}>
            <span style={{ color: hasMediaAccess ? "#22c55e" : "#94a3b8" }}>●</span>
            <span>{teacherName}</span>
          </div>
        </div>

        <div className={styles.videoControlBar}>
          <span className={styles.feedIdentity}>{teacherName}</span>
        </div>
      </div>

      <div className={styles.videoFeedCard}>
        <div className={styles.videoWindow}>
          {hasMediaAccess && !cameraOff ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={styles.videoElement}
            />
          ) : (
            <div className={styles.avatarFallback}>
              <div
                className={styles.avatarCircle}
                style={{ background: "linear-gradient(135deg, #10b981, #06b6d4)" }}
              >
                🧑‍🎓
              </div>
              <span style={{ fontSize: "0.85rem", fontWeight: 700 }}>
                {learnerName}
              </span>
              <span style={{ fontSize: "0.75rem", color: "#64748b" }}>
                {cameraOff ? "دوربین خاموش است" : "مجوز دوربین/میکروفون داده نشده است"}
              </span>
            </div>
          )}

          <div className={styles.videoOverlayBadge}>
            <span style={{ color: micMuted ? "#ef4444" : "#22c55e" }}>●</span>
            <span>{role === "learner" ? "شما (زبان‌آموز)" : learnerName}</span>
          </div>
        </div>

        <div className={styles.videoControlBar}>
          <span className={styles.feedIdentity}>
            {role === "learner" ? "دوربین و میکروفون شما" : "دوربین و میکروفون مدرس"}
          </span>
          <div className={styles.feedActions}>
            <button
              type="button"
              className={`${styles.feedActionBtn} ${micMuted ? styles.feedActionBtnActive : ""}`}
              onClick={toggleMic}
              title={micMuted ? "وصل کردن میکروفون" : "قطع میکروفون"}
            >
              {micMuted ? "🔇 وصل میکروفون" : "🎤 قطع صدا"}
            </button>
            <button
              type="button"
              className={`${styles.feedActionBtn} ${cameraOff ? styles.feedActionBtnActive : ""}`}
              onClick={toggleCamera}
              title={cameraOff ? "روشن کردن دوربین" : "خاموش کردن دوربین"}
            >
              {cameraOff ? "📷 روشن تصویر" : "🚫 قطع تصویر"}
            </button>
            <button
              type="button"
              className={`${styles.feedActionBtn} ${screenSharing ? styles.feedActionBtnActive : ""}`}
              onClick={() => void toggleScreenShare()}
              title="اشتراک‌گذاری صفحه"
            >
              🖥️ {screenSharing ? "توقف اسکرین" : "اشتراک صفحه"}
            </button>
          </div>
        </div>
      </div>

      <div className={styles.deviceTelemetryCard}>
        <div className={styles.telemetryRow}>
          <span>پایش سیگنال صوتی (Audio Input):</span>
          <div className={styles.audioMeterBar}>
            {audioMeterLevels.map((lvl, i) => (
              <div
                key={i}
                className={styles.meterUnit}
                style={{
                  height: `${lvl}px`,
                  background: lvl > 20 ? "#ef4444" : lvl > 14 ? "#f59e0b" : "#22c55e",
                }}
              />
            ))}
          </div>
        </div>
        <div className={styles.telemetryRow}>
          <span>وضعیت ورودی رسانه:</span>
          <span style={{ color: hasMediaAccess ? "#22c55e" : "#f59e0b", fontWeight: 700 }}>
            {hasMediaAccess ? "متصل" : "در انتظار مجوز مرورگر"}
          </span>
        </div>
      </div>
    </aside>
  );
}
