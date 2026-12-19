import type { Metadata } from "next";
import { PublicShell } from "@/components/marketing/PublicShell";
import { DedicatedSkillGameClient } from "@/components/skills/game/DedicatedSkillGameClient";

export const metadata: Metadata = {
  title: "بازی تعاملی نگارش و رایتینگ (Writing Clue Hunter) | ایندورا",
  description: "مراحل بازی تعاملی آموزش رایتینگ و نگارش از A1 تا C2 همراه با جدول امتیازات و رده‌بندی.",
};

export default function WritingGamePage() {
  return (
    <PublicShell locale="fa" currentPath="/skills/writing/game">
      <main style={{ minHeight: "80vh", paddingBlock: "1.5rem", width: "100%" }}>
        <DedicatedSkillGameClient skill="writing" />
      </main>
    </PublicShell>
  );
}
