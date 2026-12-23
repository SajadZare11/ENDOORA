# Endoora Phase 10 · Lesson saves and web quality

21 December 2026 · Private PC preview · Public registration stays closed

## What changed for learners

A first save creates the completed progress record in one step. A repeat still checks permissions, recalculates progress against the current course and keeps the best quiz score. When nothing changes, it skips the writes. The service locks the learner's enrollment during the transaction and counts an award only when it creates the unique reward entry.

The new regression test covers an unchanged repeat, a better score after a lesson is added and a staff reset followed by another completion. It checks that only one reward exists.

## One simulated class on this PC

Two runs used fresh, separate Docker stacks with the same web image (`endoora-p10p-web`) and the old and updated API images (`endoora-p10o-api` and `endoora-p10q-api`). Each run signed up 16 test learners in two groups. Each learner sent two requests at once for the same lesson. After a restart they each sent another save.

| Measurement | Before | After |
| --- | ---: | ---: |
| 32 overlapping saves, median | 547.5 ms | 398.5 ms |
| 32 overlapping saves, slowest | 782 ms | 531 ms |
| 16 repeats after restart, median | 101.5 ms | 85.5 ms |
| 16 repeats after restart, slowest | 141 ms | 125 ms |
| Restart until ready | 23.1 s | 21.8 s |
| Slowest signup including CSRF | 2.28 s | 2.59 s |

The median for simultaneous saves fell by 27%. Both runs retained 16 results and 16 rewards. Sessions and tickets survived the restart. All 16 attempts to read someone else's ticket were denied. Each run included 160 authenticated requests and 160 audio range requests during mixed traffic. The gateway summaries recorded no rate limits or server errors.

This is one comparison on a PC with variable background work. Signup was slower in the second run. These results cannot establish capacity on another host.

## Database measurements

The test ran the old, new, new and old APIs in sequence against a temporary PostgreSQL database. Each round used 36 timed first saves and 36 repeats. The first round also initialized reward data. The table compares the traced requests after that initialization and excludes transaction control statements.

| Database statements per service call | Before | After |
| --- | ---: | ---: |
| First completion | 37 reads, 7 writes | 33 reads, 6 writes |
| Unchanged repeat | 5 reads, 1 write | 4 reads, 0 writes |

The old first-save medians were 48.00 and 46.76 ms. The new medians were 38.80 and 48.28 ms. Repeat medians were 9.26 and 7.98 ms before and 6.16 and 8.20 ms after. The reduction in database work was more consistent than the timing improvement.

## Web quality

The [previous lint report](web-lint-2026-12-20.md) recorded 480 warnings across 138 files. The fixes remove unused code and sample data, type speech and lesson inputs, and correct React effects, timer callbacks and cleanup. CI now runs `npm run lint --workspace @endoora/web -- --max-warnings 0`. No lint rules were relaxed.

The Persian and English homepages now show an assessment preview without invented scores. Course publishing reports a rejected transition to the editor. Dedicated pages prevent the lesson URL handlers from treating “game” as a speaking session or vocabulary topic. The public route check now visits all six games.

## Verified results

- 36 focused course and gamification tests and 788 PostgreSQL tests passed.
- 27 project checks passed, including content, navigation, audio, progress tracking and speaking stories.
- TypeScript passed and ESLint checked 884 files with zero warnings and zero errors.
- The Docker production build generated all 624 pages without application warnings. It checked 18 listening tracks, 13 pronunciation exercises and 240 speaking MP3s across 30 sessions.
- The closed preview passed six HTTPS checks. Only the gateway published a port, on 127.0.0.1. The worker was healthy, with six verified backup records and a matching latest archive.
- Route checks passed for 58 public pages, three infrastructure routes, three call-to-action or support links, all six games and one intentional 404.
- Chromium found the assessment preview in both languages, switched from A2 to A1 and found an enabled start button in each game. It opened grammar and confirmed the countdown advanced. These checks do not play every game to completion.
- The preview served all 30 speaking pages and a matching byte range from each of the 240 MP3s. Chromium played and paused US and UK audio on an A1 page at 390 pixels and a C2 page at 1366 pixels.

## Repeat on this PC

With Docker Desktop running and the existing preview initialized, run these commands from the Endoora folder. The browser checks use Python Playwright with Chromium and restrict requests to the private preview.

```powershell
python scripts/private_preview.py check
python scripts/private_preview.py routes
python scripts/check-game-preview.py
python scripts/check-speaking-preview.py
```

The preview uses web image `endoora-p10t-web` and API image `endoora-p10q-api`. The web build used the production instructions with the cached Node 24 base pinned by digest. The API image applied the changed course and reward service files and course tests to the prior local API image. Separate speaking-story edits continued after the web build started. The browser results apply to the pinned image. Build a fresh release revision for staging.

Before opening registration, repeat the class exercise on the intended host. Agree on the expected number of simultaneous learners and acceptable times for signup, lesson saves and restart recovery. Complete the outstanding operational checks in the [roadmap](Endoora%20launch%20roadmap%202026-12-03.html).
