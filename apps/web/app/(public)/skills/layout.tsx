import type { ReactNode } from "react";
import { LearnerShell } from "@/components/learner/LearnerShell";
import styles from "./skills-root.module.css";

export default function SkillsRootLayout({ children }: { children: ReactNode }) {
  return (
    <LearnerShell>
      <div className={styles.skillsRoot}>
        {children}
      </div>
    </LearnerShell>
  );
}
