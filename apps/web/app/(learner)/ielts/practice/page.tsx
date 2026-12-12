import { PracticeIndex } from "@/components/ielts/ReviewedPractice";
import { PublicShell } from "@/components/marketing/PublicShell";

export default function IELTSPracticePage() {
  return (
    <PublicShell locale="fa" currentPath="/ielts/practice">
      <PracticeIndex />
    </PublicShell>
  );
}
