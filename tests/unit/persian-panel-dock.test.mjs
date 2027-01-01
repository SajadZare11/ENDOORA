import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const webRoot = path.join(process.cwd(), "apps", "web");

function readWeb(relPath) {
  return fs.readFileSync(path.join(webRoot, relPath), "utf-8");
}

console.log("Running Persian Panel Floating Dock Tests...");

// 1. Public catalog pages stay in full PublicShell and overlay a collapsed desktop-only dock for Persian learners
{
  const learnerShell = readWeb("components/learner/LearnerShell.tsx");
  assert.ok(
    !learnerShell.includes("const catalog ="),
    "LearnerShell must not wrap public catalog pages inside PersianPanel",
  );
  for (const prefix of ['"/books"', '"/placement"', '"/lessons"', '"/courses"', '"/ielts"', '"/high-school"', '"/skills"']) {
    assert.ok(learnerShell.includes(prefix), `PUBLIC_DOCK_PREFIXES must include ${prefix}`);
  }
  assert.ok(
    learnerShell.includes("isPublicDockRoute = !isSkillsGameRoute"),
    "Skill game routes must stay in immersive mode without the public dock overlay",
  );
  assert.ok(
    learnerShell.includes("<PersianDockOverlay pathname={pathname} />"),
    "LearnerShell must mount PersianDockOverlay on standalone Persian catalog routes for logged-in learners",
  );
  assert.ok(
    learnerShell.includes("<StudentSurface.Provider value={isSkillsGameRoute}>"),
    "StudentSurface should only suppress PublicShell chrome on immersive skill game routes",
  );
  console.log("✓ Public catalog routes render full PublicShell with collapsed PersianDockOverlay for logged-in learners");
}

// 2. PersianPanel renders 5-tab collapsible floating dock + bottom-right circular reopen button + focus routes + localStorage persistence
{
  const panel = readWeb("components/learner/PersianPanel.tsx");
  assert.ok(panel.includes("export function PersianDockOverlay"), "PersianPanel must export PersianDockOverlay");
  assert.ok(panel.includes("const dockCollapsed = expandedPath !== pathname;"), "Public dock overlay must start collapsed on each route visit");
  assert.ok(panel.includes("panel_dock_collapsed"), "Dock collapse preference must be persisted per-user in localStorage");
  assert.ok(panel.includes("FOCUS_ROUTES"), "Focus/exam routes must auto-collapse the dock");
  assert.ok(panel.includes('"exam"') && panel.includes('"writing"'), "Focus routes must include exam and writing");
  assert.ok(panel.includes("styles.dockCollapseBtn"), "Floating dock must render a collapse button");
  assert.ok(
    panel.indexOf("styles.dockCollapseBtn") < panel.indexOf("sections.map"),
    "Collapse button must be placed on the right side before 'خانه' in RTL",
  );
  assert.ok(panel.includes("styles.dockReopenBtn"), "Collapsed state must render the floating circular reopen button");
  assert.ok(panel.includes('data-collapsed={dockCollapsed ? "true" : "false"}'), "Nav must expose collapsed state via data-collapsed");
  console.log("✓ PersianPanel implements collapsible dock, persistence, focus-route auto-collapse, reopen button, and public overlay");
}

// 3. CSS defines full-width layout, centered desktop floating pill dock, bottom-right circular reopen button, overlay tokens, and mobile rules
{
  const css = readWeb("components/learner/persian-panel.module.css");
  assert.ok(css.includes(".dockOverlay {\n  --paper:"), "dockOverlay must define local theme tokens for public pages");
  assert.ok(css.includes(':global([data-theme="dark"]) .dockOverlay'), "dockOverlay must support dark mode");
  assert.ok(css.includes(".layout {\n  display: block;"), "Desktop layout must use full width without right sidebar column");
  assert.ok(css.includes("border-radius: 999px;"), "Desktop floating dock must use pill shape");
  assert.ok(css.includes("inset-block-end: 1rem;"), "Desktop floating dock must float above the bottom edge");
  assert.ok(css.includes(".dockReopenBtn") && css.includes("right: 1.25rem;"), "Reopen button must sit in the bottom-right corner");
  const mobileBlock = css.slice(css.indexOf("@media (max-width: 52rem)"));
  assert.ok(
    mobileBlock.includes(".dockOverlay") && mobileBlock.includes(".dockCollapseBtn") && mobileBlock.includes(".dockReopenBtn") && mobileBlock.includes("display: none !important;"),
    "Mobile view must hide public dock overlay and desktop collapse/reopen controls",
  );
  console.log("✓ CSS styles full-width layout, desktop floating pill dock, overlay tokens, bottom-right reopen circle, and mobile rules");
}

console.log("ALL Persian Panel Floating Dock tests PASSED!");
