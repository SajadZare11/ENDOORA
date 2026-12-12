import type { ReactNode } from "react";
import type { Metadata } from "next";
import { PublicShell } from "../../components/marketing/PublicShell";

export const metadata: Metadata = {
  title: "کتابخانه اندورا",
  description: "فهرست کتاب‌ها و منابع آموزشی منتشرشده در اندورا.",
};

export default function BooksLayout({ children }: { children: ReactNode }) {
  return (
    <PublicShell locale="fa" currentPath="/books">
      {children}
    </PublicShell>
  );
}
