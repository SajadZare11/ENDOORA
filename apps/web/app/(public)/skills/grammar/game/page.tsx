import type { Metadata } from "next";
import { PublicShell } from "@/components/marketing/PublicShell";
import { DedicatedSkillGameClient } from "@/components/skills/game/DedicatedSkillGameClient";

export const metadata: Metadata = {
  title: "بازی تعاملی گرامر و ساختار (نردبان ۱۰ مرحله‌ای CEFR) | ایندورا",
  description:
    "مراحل بازی تعاملی آموزش گرامر انگلیسی از A1 تا C2 همراه با جدول امتیازات و رده‌بندی.",
};

export default function GrammarGamePage() {
  return (
    <PublicShell locale="fa" currentPath="/skills/grammar/game">
      <main style={{ minHeight: "80vh", paddingBlock: "1.5rem", width: "100%" }}>
        <DedicatedSkillGameClient skill="grammar" />
      </main>
    </PublicShell>
  );
}
