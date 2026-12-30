import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicShell } from "../../components/marketing/PublicShell";
import { PricingPageClient } from "./PricingPageClient";
import { buildMetadata } from "../../lib/public-site";

export const metadata: Metadata = buildMetadata(
  "fa",
  "/pricing",
  "تعرفه‌ها و بسته‌های ایندورا | زبان دبیرستان، زبان عمومی و آمادگی آیلتس",
  "شفاف و بدون ابهام دقیقاً برای همان مسیری که نیاز دارید هزینه کنید: بسته‌های یک‌بار پرداخت زبان دبیرستان و تمرین تا ۲۰، اشتراک زبان عمومی (A1 تا C2)، آمادگی آیلتس (IELTS Pro و آزمون آزمایشی) و بخش مخصوص اساتید و مدارس."
);

export default function PricingPage() {
  return (
    <PublicShell locale="fa" currentPath="/pricing">
      <Suspense fallback={<div style={{ padding: "3rem", textAlign: "center" }}>در حال بارگذاری طرح‌ها…</div>}>
        <PricingPageClient />
      </Suspense>
    </PublicShell>
  );
}
