import { adventureCatalog } from "@/data/skills/games/adventures/catalog";
import type { Metadata } from "next";
import { PublicShell } from "@/components/marketing/PublicShell";
import { DedicatedSkillGameClient } from "@/components/skills/game/DedicatedSkillGameClient";

export const metadata: Metadata = {
  title: "بازی تعاملی درک مطلب و خواندن (Reading Adventures) | ایندورا",
  description:
    "مراحل بازی تعاملی آموزش Reading و درک مطلب از A1 تا C2 همراه با جدول امتیازات و رده‌بندی.",
};

export default function ReadingGamePage() {
  return (
    <PublicShell locale="fa" currentPath="/skills/reading/game">
      <main style={{ minHeight: "80vh", paddingBlock: "1.5rem", width: "100%" }}>
        <DedicatedSkillGameClient skill="reading" catalog={adventureCatalog} />
      </main>
    </PublicShell>
  );
}
