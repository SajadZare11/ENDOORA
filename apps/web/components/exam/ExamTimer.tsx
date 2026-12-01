"use client";

import React, { useEffect, useState } from "react";
import styles from "./exam.module.css";

interface ExamTimerProps {
  initialSeconds: number;
  deadline?: number | null;
  onTimeExpired?: () => void;
  isRunning?: boolean;
}

export function ExamTimer({ initialSeconds, deadline, onTimeExpired, isRunning = true }: ExamTimerProps) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  const expires = React.useRef(onTimeExpired);
  useEffect(() => { expires.current = onTimeExpired; }, [onTimeExpired]);
  useEffect(() => {
    if (!isRunning) return;
    const end = deadline ?? Date.now() + initialSeconds * 1000;
    let fired = false;
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setSecondsLeft(seconds);
      if (seconds === 0 && !fired) { fired = true; expires.current?.(); }
    };
    tick();
    const timer = window.setInterval(tick, 500);
    return () => window.clearInterval(timer);
  }, [deadline, initialSeconds, isRunning]);

  const hours = Math.floor(secondsLeft / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;

  const pad = (n: number) => n.toString().padStart(2, "0");
  const timeString = hours > 0
    ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
    : `${pad(minutes)}:${pad(seconds)}`;

  const isWarning = secondsLeft < 300; // Under 5 minutes

  return (
    <div className={`${styles.timerBadge} ${isWarning ? styles.timerWarning : ""}`} dir="ltr">
      <span>⏱️</span>
      <span>{timeString}</span>
    </div>
  );
}
