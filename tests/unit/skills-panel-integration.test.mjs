import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { studentSuggestion } from "../../apps/web/lib/student-suggestion.ts";
import { recentActivities } from "../../apps/web/lib/student-study.ts";

const webRoot = path.join(process.cwd(), "apps", "web");

function readWeb(relPath) {
  return fs.readFileSync(path.join(webRoot, relPath), "utf-8");
}

console.log("Running Skills ↔ Student Panel Integration Tests...");

// 1. Sidebar stays at 5 tabs & /skills integrates via LearnerShell + immersive game mode
{
  const panel = readWeb("components/learner/PersianPanel.tsx");
  const sectionsBlock = panel.match(/const sections = \[([\s\S]*?)\] as const;/);
  assert.ok(sectionsBlock, "PersianPanel must define sections");
  const tabCount = (sectionsBlock[1].match(/^\s*\["/gm) || []).length;
  assert.equal(tabCount, 5, "PersianPanel sidebar must keep exactly 5 tabs");
  assert.ok(panel.includes("immersive"), "PersianPanel must support immersive game shell mode");
  assert.ok(panel.includes("/learn?tab=skills"), "PersianPanel must link back to /learn?tab=skills");
  assert.ok(!panel.includes("fullWidth"), "PersianPanel must not use fullWidth on PublicHeader");

  const skillsLayout = readWeb("app/(public)/skills/layout.tsx");
  assert.ok(skillsLayout.includes("<LearnerShell>"), "app/(public)/skills/layout.tsx must wrap with LearnerShell");

  const learnerShell = readWeb("components/learner/LearnerShell.tsx");
  assert.ok(learnerShell.includes('"/skills"'), "LearnerShell must include /skills in STANDALONE_PREFIXES");
  assert.ok(learnerShell.includes("isSkillsGameRoute"), "LearnerShell must detect /skills/*/game routes for immersive mode");
  console.log("✓ 5-tab sidebar preserved & /skills layout integrated with immersive game mode");
}

// 2. /learn has dual switcher (مسیر درس‌ها | باشگاه مهارت‌ها) and unit companions
{
  const persianPath = readWeb("components/learner/PersianPath.tsx");
  assert.ok(persianPath.includes("مسیر درس‌ها"), "PersianPath must render Learning Path tab");
  assert.ok(persianPath.includes("باشگاه مهارت‌ها"), "PersianPath must render Skills Club tab");
  assert.ok(persianPath.includes("<PersianSkillsClub"), "PersianPath must render PersianSkillsClub");
  assert.ok(persianPath.includes("unitCompanion"), "PersianPath must render unit skill companions");

  const skillsClub = readWeb("components/learner/PersianSkillsClub.tsx");
  assert.ok(skillsClub.includes("درس‌نامه و استودیو"), "PersianSkillsClub cards must offer Studio/Lesson link");
  assert.ok(skillsClub.includes("شروع بازی"), "PersianSkillsClub cards must offer Game link");
  assert.ok(skillsClub.includes("/skills/culture"), "PersianSkillsClub must include Culture center");
  console.log("✓ /learn dual switcher, Skills Club, and unit companions verified");
}

// 3. Dashboard, Progress, Review, and Study Sync loop
{
  const dashboard = readWeb("components/learner/PersianDashboard.tsx");
  assert.ok(dashboard.includes("useSkillsClub"), "PersianDashboard must consume useSkillsClub");
  assert.ok(dashboard.includes("skillsDashSection"), "PersianDashboard must render Skills Club section");
  assert.ok(dashboard.includes("/learn?tab=skills"), "PersianDashboard must deep-link to /learn?tab=skills");

  const progress = readWeb("components/learner/PersianProgress.tsx");
  assert.ok(progress.includes("useSkillsClub"), "PersianProgress must consume useSkillsClub");
  assert.ok(progress.includes('"/skills/grammar"'), "PersianProgress skillLabels must route to /skills/*");
  assert.ok(progress.includes("skillsClub.recentActivities"), "PersianProgress must merge recent skill game activities");

  const study = readWeb("components/learner/PersianStudy.tsx");
  assert.ok(study.includes("ROUND_EVENT"), "PersianStudy must listen to ROUND_EVENT to log daily activity");

  const review = readWeb("components/learner/PersianReview.tsx");
  assert.ok(review.includes("skillMistakeBanner"), "PersianReview must surface skill game mistakes");
  assert.ok(review.includes("reviewCard"), "PersianReview must allow inline review of game:* Leitner cards");
  console.log("✓ Dashboard, Progress, Study Sync, and Review loop verified");
}

// 4. Smart suggestion points weak skills to /skills/*
{
  const tip = studentSuggestion({
    placement_completed: true,
    focus_areas: [{ skill: "listening", score_percentage: 42, priority: "high" }],
    section_scores: [{ section: "listening", answered: 5 }],
  });
  assert.ok(tip, "studentSuggestion should return a tip for high-priority measured skill");
  assert.equal(tip.href, "/skills/listening", "studentSuggestion must route listening weakness to /skills/listening");
  console.log("✓ studentSuggestion routes weak skills directly to /skills/*");
}

// 5. recentActivities merges skill game rounds chronologically
{
  const merged = recentActivities(
    { owner: "u1", stages: {}, goal: 15, goal_updated: 0, practice: null, days: {} },
    [],
    [
      {
        id: "skill-1",
        skill: "grammar",
        cefr: "B1",
        stage: 3,
        created_at: "2026-12-31T12:00:00.000Z",
      },
    ],
  );
  assert.equal(merged.length, 1);
  assert.ok(merged[0].title_fa.includes("گرامر"), "Activity feed must format skill name in Persian");
  assert.ok(merged[0].title_fa.includes("B1"), "Activity feed must include CEFR tier");
  console.log("✓ recentActivities merges and formats skill game completions");
}

console.log("ALL Skills ↔ Student Panel Integration tests PASSED!");
