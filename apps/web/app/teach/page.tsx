import type { Metadata } from "next";
import { PublicShell } from "../../components/marketing/PublicShell";
import { TeachPageClient } from "./TeachPageClient";
import { buildMetadata } from "../../lib/public-site";

export const metadata: Metadata = buildMetadata(
  "fa",
  "/teach",
  "همکاری با مدرسان زبان در ایندورا | کارمزد فقط ۳٪ برای شاگردهای خودتون",
  "به جمع مدرسان تاییدشده ایندورا بپیوندید: مدیریت رایگان تا ۵ شاگرد، کارمزد فقط ۳٪ برای شاگردهایی که خودتون دعوت می‌کنید، کارمزد پلکانی ۲۰٪ تا ۱۰٪ برای شاگردهای جدید از سایت و ابزارهای آزمون‌ساز و تکلیف آنلاین."
);

export default function TeachLandingPage() {
  return (
    <PublicShell locale="fa" currentPath="/teach">
      <TeachPageClient />
    </PublicShell>
  );
}
