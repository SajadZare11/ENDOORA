import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "جامعه یادگیری هدفمند | ایندورا",
  description:
    "رفع اشکال درسی زبان دوازدهم و آیلتس با پاسخ مدرسان تأییدشده، چالش هفتگی Writing و Small Talk، و اتاق تخصصی طرح درس اساتید ایندورا",
};

export default function CommunityLayout({ children }: { children: ReactNode }) {
  return children;
}
