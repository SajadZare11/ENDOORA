import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { JourneyLocaleProvider } from "@/lib/journey-locale";

export default async function JourneyLocaleLayout({ children }: { children: ReactNode }) {
  const saved = (await cookies()).get("endoora_journey_locale")?.value;
  return <JourneyLocaleProvider savedLocale={saved === "en" ? "en" : "fa"}>{children}</JourneyLocaleProvider>;
}
