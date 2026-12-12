"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import type { EndooraLocale } from "./endoora-api";

const JourneyLocale = createContext<{
  locale: EndooraLocale;
  setLocale: (locale: EndooraLocale) => void;
  accountHref: (path: string) => string;
} | null>(null);

export function JourneyLocaleProvider({ savedLocale, children }: { savedLocale: EndooraLocale; children: ReactNode }) {
  const params = useSearchParams();
  const requested = params.get("locale");
  const [chosen, setChosen] = useState(savedLocale);
  const locale = requested === "en" || requested === "fa" ? requested : chosen;

  useEffect(() => {
    document.cookie = `endoora_journey_locale=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "en" ? "ltr" : "rtl";
    document.documentElement.dataset.locale = locale;
  }, [locale]);

  const setLocale = useCallback((value: EndooraLocale) => {
    setChosen(value);
    const url = new URL(window.location.href);
    url.searchParams.set("locale", value);
    window.history.replaceState(window.history.state, "", url);
    document.cookie = `endoora_journey_locale=${value}; Path=/; Max-Age=31536000; SameSite=Lax`;
  }, []);

  function accountHref(path: string) {
    const query = new URLSearchParams({ locale });
    const next = params.get("next");
    if (next?.startsWith("/") && !next.startsWith("//")) query.set("next", next);
    if (params.get("reading") === "1") query.set("reading", "1");
    return path + "?" + query;
  }

  return <JourneyLocale.Provider value={{ locale, setLocale, accountHref }}>{children}</JourneyLocale.Provider>;
}

export function useJourneyLocale() {
  const context = useContext(JourneyLocale);
  if (!context) throw new Error("Missing journey locale provider");
  return context;
}
