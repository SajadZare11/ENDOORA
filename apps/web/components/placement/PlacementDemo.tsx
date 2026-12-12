"use client";

import { PlacementRunner } from "@/components/placement/PlacementRunner";
import { PublicShell } from "@/components/marketing/PublicShell";
import { useJourneyLocale } from "@/lib/journey-locale";

export function PlacementDemo() {
  const { locale } = useJourneyLocale();
  return <PublicShell locale={locale} currentPath="/placement/demo"><PlacementRunner /></PublicShell>;
}
