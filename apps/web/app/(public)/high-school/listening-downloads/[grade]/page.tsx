import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getGradeListeningCatalog,
  isValidHighSchoolGradeSlug,
} from "@/lib/highschool-listening";
import { GradeListeningView } from "@/components/highschool/listening/GradeListeningView";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ grade: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { grade } = await params;
  if (!isValidHighSchoolGradeSlug(grade)) {
    return { title: "صفحه یافت نشد | ایندورا" };
  }
  const catalog = getGradeListeningCatalog(grade);
  return {
    title: `دانلود فایل‌های شنیداری ${catalog.gradeTitleFa} (${catalog.bookTitle}) | ایندورا`,
    description: catalog.descriptionFa,
  };
}

export default async function GradeListeningDownloadsPage({ params }: PageProps) {
  const { grade } = await params;
  if (!isValidHighSchoolGradeSlug(grade)) {
    notFound();
  }
  const catalog = getGradeListeningCatalog(grade);
  return <GradeListeningView catalog={catalog} />;
}
