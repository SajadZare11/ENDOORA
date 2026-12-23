import { useCallback, useEffect, useRef } from "react";

// Clear delayed feedback before a replay or when the arena leaves the screen.
export function useRoundTimers() {
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  const clear = useCallback(() => {
    timers.current.forEach(timer => clearTimeout(timer));
    timers.current.clear();
  }, []);
  useEffect(() => clear, [clear]);
  const delay = useCallback((callback: () => void, ms: number) => {
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      callback();
    }, ms);
    timers.current.add(timer);
  }, []);
  return { delay, clear };
}
