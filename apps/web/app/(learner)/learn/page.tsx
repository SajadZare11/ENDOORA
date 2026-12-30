import type { Metadata } from "next";
import { buildMetadata } from "@/lib/public-site";
import { LearnHubView } from "./LearnHubView";

export const metadata: Metadata = buildMetadata(
  "fa",
  "/learn",
  "مسیر جامع یادگیری زبان CEFR | ایندورا",
  "مسیر استاندارد مهارت‌های استقرایی CEFR از پایه تا استادی به همراه سنجش ۶ مهارت اصلی.",
);

export default function LearnHubPage() {
  return <LearnHubView />;
}
