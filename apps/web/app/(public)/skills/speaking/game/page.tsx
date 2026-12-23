import type { Metadata } from "next";
import { PublicShell } from "@/components/marketing/PublicShell";
import { DedicatedSkillGameClient } from "@/components/skills/game/DedicatedSkillGameClient";

export const metadata: Metadata = {
  title: "بازی تعاملی مکالمه و گفتار (نردبان ۱۰ مرحله‌ای CEFR) | ایندورا",
  description:
    "مراحل بازی تعاملی آموزش مکالمه و گفتار انگلیسی از A1 تا C2 همراه با جدول امتیازات و رده‌بندی.",
};

export default function SpeakingGamePage() {
  return (
    <PublicShell locale="fa" currentPath="/skills/speaking/game">
      <main style={{ minHeight: "80vh", paddingBlock: "1.5rem", width: "100%" }}>
        <DedicatedSkillGameClient skill="speaking" />
      </main>
    </PublicShell>
  );
}
