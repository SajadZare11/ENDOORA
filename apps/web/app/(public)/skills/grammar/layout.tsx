import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "برنامهٔ جامع یادگیری گرامر انگلیسی از A1 تا C2 | ایندورا",
  description:
    "دورهٔ آموزشی پیوستهٔ ۱۱۵ درس گرامر انگلیسی از سطح A1 تا C2 با روش ثابت ۷ مرحله‌ای، برگهٔ گرامر شخصی، مرور فاصله‌دار روزهای ۱، ۳، ۷، ۱۴ و ۳۰، چکلیست پیشرفت تعاملی و معیارهای تسلط.",
};

export default function GrammarProgramLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
