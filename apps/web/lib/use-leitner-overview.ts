"use client";

import { useMemo, useSyncExternalStore } from "react";
import { getActiveCefrLevel, getAllLevelsStats } from "./cefr-leitner-storage";

function subscribe(refresh: () => void) {
  const events = ["endoora:cefr-leitner-updated", "storage", "pageshow", "focus"];
  events.forEach(name => window.addEventListener(name, refresh));
  return () => events.forEach(name => window.removeEventListener(name, refresh));
}

function readOverview() {
  return { activeLevel: getActiveCefrLevel(), allStats: getAllLevelsStats() };
}

// A primitive snapshot stays equal between reads until the stored progress changes.
const snapshot = () => JSON.stringify(readOverview());
const serverSnapshot = () => "";

export function useLeitnerOverview() {
  const value = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  return useMemo(() => value ? JSON.parse(value) as ReturnType<typeof readOverview> : null, [value]);
}
