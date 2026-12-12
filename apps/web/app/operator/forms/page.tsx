import Link from "next/link";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { DynamicFormsWebhooksStudio } from "@/components/admin/DynamicFormsWebhooksStudio";

export const metadata = { title: "فرم‌ها و پاسخ‌های ثبت‌شده | Endoora", robots: { index: false, follow: false } };

export default function OperatorFormsPage() {
  return (
    <main dir="rtl">
      <AdminGuard>
        <Link href="/operator/content">بازگشت به مدیریت محتوا</Link>
        <DynamicFormsWebhooksStudio />
      </AdminGuard>
    </main>
  );
}
