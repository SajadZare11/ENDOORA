import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "برنامه جامع تقویت مهارت Writing از A1 تا C2 | ایندورا",
  description:
    "۳۰ موضوع استاندارد رایتینگ از A1 تا C2 در ۶ مرحله ثابت (ایده‌پردازی، طراحی ساختار، پیش‌نویس، ارتقای زبان، ویرایش انتقادی و بازنویسی نهایی) همراه با ارزیابی ۱۰۰ امتیازی و پرامپت ChatGPT.",
};

export default function WritingProgramLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
