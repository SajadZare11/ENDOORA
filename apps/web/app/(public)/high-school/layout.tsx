import type { ReactNode } from "react";
import { LearnerShell } from "@/components/learner/LearnerShell";
import { PublicShell } from "@/components/marketing/PublicShell";
import styles from "./highschool.module.css";

export default function HighSchoolLayout({ children }: { children: ReactNode }) {
  return (
    <LearnerShell><PublicShell locale="fa" currentPath="/high-school">
      <div className={styles.highSchoolRoot} data-school-materials="">
        {children}
      </div>
    </PublicShell></LearnerShell>
  );
}
