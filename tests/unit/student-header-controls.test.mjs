import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const webRoot = path.join(process.cwd(), "apps", "web");

function readWeb(relPath) {
  return fs.readFileSync(path.join(webRoot, relPath), "utf-8");
}

console.log("Running Global Student Header Controls Tests...");

// 1. PersianPanel uses the exact global centered PublicHeader (no fullWidth) with StudentHeaderControls
{
  const persianPanel = readWeb("components/learner/PersianPanel.tsx");
  assert.ok(persianPanel.includes("<PublicHeader"), "PersianPanel must render PublicHeader");
  assert.ok(persianPanel.includes("<StudentHeaderControls"), "PersianPanel must render StudentHeaderControls");
  assert.ok(persianPanel.includes("hideAuthActions"), "PersianPanel must hide default auth actions");
  assert.ok(!persianPanel.includes("fullWidth"), "PersianPanel must not enable fullWidth override on PublicHeader");
  assert.ok(!persianPanel.includes("toolsLabel"), "PersianPanel must not render a visible tools text label");
  console.log("✓ PersianPanel uses centered global PublicHeader with StudentHeaderControls");
}

// 2. LearnerShell fallback also uses StudentHeaderControls
{
  const learnerShell = readWeb("components/learner/LearnerShell.tsx");
  assert.ok(
    learnerShell.includes("<StudentHeaderControls"),
    "LearnerShell fallback must also render StudentHeaderControls",
  );
  console.log("✓ LearnerShell fallback renders StudentHeaderControls");
}

// 3. PublicHeader replaces 'پنل کاربری' with StudentHeaderControls for logged-in learners across public pages
{
  const publicHeader = readWeb("components/marketing/PublicHeader.tsx");
  assert.ok(
    publicHeader.includes('session.account.role === "learner"'),
    "PublicHeader must detect authenticated learner accounts",
  );
  assert.ok(
    publicHeader.includes("<StudentHeaderControls"),
    "PublicHeader must render StudentHeaderControls for logged-in learners",
  );
  assert.ok(
    publicHeader.includes('data-compact-controls={hasCompactControls ? "true" : undefined}'),
    "PublicHeader must set data-compact-controls when compact student icons are active",
  );
  assert.ok(
    publicHeader.includes("showDefaultAuthActions"),
    "PublicHeader must suppress duplicate AccountActions (desktop & mobile) for authenticated learners",
  );
  console.log("✓ PublicHeader renders StudentHeaderControls for logged-in learners without mobile duplication");
}

// 4. StudentHeaderControls structure: RTL order [tools, bell, avatar], no button text labels, hover + click avatar menu
{
  const controls = readWeb("components/learner/StudentHeaderControls.tsx");
  const toolsIdx = controls.indexOf("className={styles.tools}");
  const bellIdx = controls.indexOf("<SchoolBell />");
  const profileIdx = controls.indexOf("className={styles.profile}");

  assert.ok(toolsIdx > 0 && bellIdx > toolsIdx && profileIdx > bellIdx, "Order must be [tools] [bell] [avatar]");

  const toolsSummaryMatch = controls.match(/<details className=\{styles\.tools\}>[\s\S]*?<summary[^>]*>([\s\S]*?)<\/summary>/);
  assert.ok(toolsSummaryMatch, "Tools summary must exist");
  assert.ok(!toolsSummaryMatch[1].includes("ابزار"), "Tools button must contain only the 4-square icon, no text");

  const avatarBtnMatch = controls.match(/className=\{styles\.avatarTrigger\}[\s\S]*?>([\s\S]*?)<\/button>/);
  assert.ok(avatarBtnMatch, "Avatar trigger button must exist");
  assert.ok(!avatarBtnMatch[1].includes("greetingName"), "Avatar button must not render username text");
  assert.ok(!avatarBtnMatch[1].includes("chevron"), "Avatar button must not render chevron");

  assert.ok(controls.includes("onPointerEnter={handleProfilePointerEnter}"), "Avatar menu must open on desktop hover");
  assert.ok(controls.includes("onPointerLeave={handleProfilePointerLeave}"), "Avatar menu must close after hover leave");
  assert.ok(controls.includes("onClick={handleProfileToggle}"), "Avatar menu must toggle on click/tap");
  assert.ok(controls.includes('event.key !== "Escape"'), "Header menus must close on Escape");

  for (const requiredItem of [
    "پنل دانش‌آموز",
    "داشبورد پنل",
    "حساب کاربری و تنظیمات",
    "صفحه اصلی سایت",
    "حالت تاریک",
    "<ThemeToggle />",
    "خروج از حساب",
  ]) {
    assert.ok(controls.includes(requiredItem), `Avatar dropdown must include ${requiredItem}`);
  }
  console.log("✓ StudentHeaderControls has exact icon-only order, hover+click avatar menu, and screenshot items");
}

// 5. CSS: uniform 38px circles, local tokens for public pages, hover bridge, no desktop width override
{
  const controlsCss = readWeb("components/learner/student-header-controls.module.css");
  assert.ok(controlsCss.includes("--paper:"), "student-header-controls.module.css must define local tokens for public pages");
  assert.ok(controlsCss.includes("inline-size: 38px;"), "Buttons must be uniform 38x38 circles");
  assert.ok(controlsCss.includes(".menuWrap"), "Avatar dropdown must use hover-bridge wrapper");

  const schoolTsx = readWeb("components/learner/PersianSchool.tsx");
  assert.ok(
    schoolTsx.includes("./student-header-controls.module.css"),
    "SchoolBell must use shared student-header-controls.module.css",
  );

  const publicShellCss = readWeb("components/marketing/public-shell.module.css");
  assert.ok(
    publicShellCss.includes('.header[data-compact-controls="true"] .mobileMenu summary'),
    "PublicHeader mobile menu must switch to compact circle when student controls are shown",
  );
  assert.ok(
    !publicShellCss.includes('.header[data-compact-controls="true"] .headerInner {\n  width: 100%'),
    "Compact student controls must preserve the global centered headerInner width",
  );
  console.log("✓ CSS tokens, hover bridge, SchoolBell alignment, and global header width verified");
}

console.log("ALL Global Student Header Controls tests PASSED!");
