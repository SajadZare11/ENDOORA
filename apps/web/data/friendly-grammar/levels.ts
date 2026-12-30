import type { FriendlyCefrLevel, FriendlyLevelMeta } from "./types";

export const FRIENDLY_CEFR_ORDER: FriendlyCefrLevel[] = [
  "A1",
  "A2",
  "B1",
  "B2",
  "C1",
  "C2",
];

export const FRIENDLY_LEVELS: FriendlyLevelMeta[] = [
  {
    level: "A1",
    nameFa: "شروعِ شیرین",
    taglineFa: "اولین جمله‌های راحت و روزمره",
    accent: "#10b981",
    accentSoft: "rgba(16, 185, 129, 0.14)",
    accentText: "#047857",
    ringIndex: 0,
  },
  {
    level: "A2",
    nameFa: "راه افتادن",
    taglineFa: "حرف زدن از کارهای روزمره و خاطرات",
    accent: "#14b8a6",
    accentSoft: "rgba(20, 184, 166, 0.14)",
    accentText: "#0f766e",
    ringIndex: 1,
  },
  {
    level: "B1",
    nameFa: "روون و خودمونی",
    taglineFa: "بیان نظر، برنامه‌ها و تجربه‌های واقعی",
    accent: "#0ea5e9",
    accentSoft: "rgba(14, 165, 233, 0.14)",
    accentText: "#0369a1",
    ringIndex: 2,
  },
  {
    level: "B2",
    nameFa: "خوش‌صحبت و دقیق",
    taglineFa: "جمله‌های طبیعی‌تر و نکته‌های ظریف‌تر",
    accent: "#6366f1",
    accentSoft: "rgba(99, 102, 241, 0.14)",
    accentText: "#4338ca",
    ringIndex: 3,
  },
  {
    level: "C1",
    nameFa: "مسلط و خوش‌بیان",
    taglineFa: "ساختارهای حرفه‌ای با لحن کاملاً طبیعی",
    accent: "#f59e0b",
    accentSoft: "rgba(245, 158, 11, 0.15)",
    accentText: "#b45309",
    ringIndex: 4,
  },
  {
    level: "C2",
    nameFa: "در حد نیتیو",
    taglineFa: "ریزه‌کاری‌های ظریف و بیان‌های استادانه",
    accent: "#f43f5e",
    accentSoft: "rgba(244, 63, 94, 0.14)",
    accentText: "#be123c",
    ringIndex: 5,
  },
];
