"use client";

import { useEffect } from "react";
import type { PublicLocale } from "../../lib/public-site";

export function DocumentLocaleSync({ locale }: { locale: PublicLocale }) {
  useEffect(() => {
    const html = document.documentElement;
    html.lang = locale;
    html.dir = locale === "fa" ? "rtl" : "ltr";
    if (location.pathname === "/" || /^\/en\/?$/.test(location.pathname)) {
      document.cookie = `endoora_journey_locale=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
    }
  }, [locale]);

  return null;
}
