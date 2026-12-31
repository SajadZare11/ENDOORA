# Phase 7B · Persian writing and progress

This retest covers findings 5 and 6 from the [original inspection](README.md).

## Writing during connection loss

The signed-in Persian editor now stays open. The inline message confirms local storage only after the browser reads back the same draft. When storage fails, the editor warns the student to keep the page open. Reconnecting retries the save for the same account and prompt. A competing revision still requires a choice.

1. Type on a 320 px phone and disconnect immediately. Continue typing offline, reconnect, then open the draft on a desktop. The complete text appeared.
2. Edit offline on desktop and save different text from the phone. Reconnect the desktop and review the two versions.
3. Keep the desktop draft in one run and the account draft in another. A fresh 360 px session restored the selected text in each run.

[Phone editor](7b-editor-320.png) · [Desktop editor](7b-editor-1440.png) · [Draft choice](7b-draft-choice.png)

## Progress and recent activity

- Completing the first lesson on a 360 px phone produced **1/75**, one active day and one named lesson in recent activity at 1440 and 320 px. Older checkpoints with only a day receive a general practice entry. The panel cannot recover an exact lesson or time from a date alone.
- A B1 account showed **30/75**, with 30 stages credited by placement and zero recorded practice stages on Learn and Progress at 360 and 1440 px. Placement credit alone created no lesson activity.
- Five simultaneous authenticated dashboard requests against PostgreSQL each returned one placement event. The database went from zero events to one. A separate SQLite migration test collapsed two pairs of duplicates across two learners and preserved distinct placements and unrelated events.

[First lesson](7b-recent-320.png) · [Placement credit](7b-credit-360.png)

## Verification and limits

All 15 Django dashboard tests and 22 student-panel Node tests passed. TypeScript, targeted ESLint and the Django migration consistency check passed. Local Next.js and Django used synthetic accounts with Docker PostgreSQL 17 and Redis 8. Chromium used 1440 × 900 and emulated touch screens at 360 × 740 and 320 × 740. One burst of browser requests reached the rate limit. The 320 px progress check passed separately with the same saved lesson.

The offline checks cover an already open authenticated editor. Starting the site offline, physical hardware and production were outside this test. Fixed navigation can appear midway down full-page progress captures.

The UI changes are scoped to Persian. The shared dashboard migration `0003_unique_placement_activity` enforces one activity per learner and placement ID. Apply it during deployment. These checks used disposable databases only.
