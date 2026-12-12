import { cookies } from "next/headers";

export type CoursePageProps = {
  searchParams: Promise<{ locale?: string | string[] }>;
};

export async function courseLocale(searchParams: CoursePageProps["searchParams"]) {
  const { locale } = await searchParams;
  const requested = Array.isArray(locale) ? locale[0] : locale;
  if (requested === "en" || requested === "fa") return requested;
  return (await cookies()).get("endoora_journey_locale")?.value === "en" ? "en" : "fa";
}
