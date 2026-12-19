import { CultureSession } from "@/components/culture/CultureSession";
import type { Metadata } from "next";
import { PublicShell } from "@/components/marketing/PublicShell";
import { CultureHubClient } from "@/components/culture/CultureHubClient";

export const metadata: Metadata = {
  title: "برنامه جامع انگلیسی کاربردی و فرهنگ آمریکایی (A1 تا C2) | ایندورا",
  description:
    "دوره جامع با درس‌های موقعیتی و ۶ پروژه عملی از A1 تا C2 برای یادگیری انگلیسی کاربردی، کاربردشناسی (Pragmatics)، چرخه ۷۵ دقیقه‌ای، دفتر فرهنگ ۹ بخشی و هنجارهای زندگی در آمریکا.",
};

export default function CultureHubPage() {
  return (
    <PublicShell locale="fa" currentPath="/skills/culture">
      <CultureSession>
        <CultureHubClient />
      </CultureSession>
    </PublicShell>
  );
}
