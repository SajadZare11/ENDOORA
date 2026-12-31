# Phase 7 · Persian student panel inspection

This is the original inspection. See [Phase 7A verification](phase-7a.md) for findings 1–4, [Phase 7B verification](phase-7b.md) for findings 5–6 and [Phase 7C verification](phase-7c.md) for finding 7.

**First priority — protect saved homework answers.** In a two-device test, a student corrected an answer on a phone. Submitting from a desktop tab that was already open replaced the correction and reduced the grade from an expected 20/20 to 10/20.

## What was tested

Local Next.js and Django development servers used the real application proxy, authenticated sessions, migrations, Docker PostgreSQL 17 and Redis 8. The inspection used two isolated runs, with fresh test data after the first environment expired. Chromium ran in Persian with Tehran time at 1440 × 900 and touch viewports of 360 × 740 and 320 × 740. The narrowest view covered class enrollment. Screenshots are from synthetic accounts. In full-page captures, fixed mobile bars can appear partway down the image.

| Student | Starting point | Journey |
| --- | --- | --- |
| Sara | New registration | Welcome, placement, report, recommended practice and next lesson |
| Neda | No class or study history | Persian class code, first lesson, writing, concurrent homework |
| Ali | Seeded B1 placement and class membership | Deadline, timed work, offline save, grade, teacher feedback and reflection |

The class and published questions came from the repository's teacher assignment fixture. Teacher feedback was entered through Django's grading service. No student API responses were mocked. The tests used browser automation and synthetic answers. They provide no evidence about actual student preferences or placement accuracy.

## Findings in recommended repair order

### 1 · Prevent an older tab from overwriting a saved answer

1. On a phone choose **go** for question 1 and wait for confirmation. Open the same attempt on desktop.
2. On the phone change question 1 to **went**. On desktop answer only question 2 with **gigantic**.
3. The attempt API now returned **went** and **gigantic**. Desktop review still showed **go** and **gigantic**, with «در حساب ذخیره شد».
4. Submit from desktop. PostgreSQL stored **go** and **gigantic** and the phone gradebook showed **10/20**. Both correct answers had been on the server before submission.

[Phone correction](phonecorrected.png) · [Older desktop review](stale.png) · [Final grade](racegrade.png)

[PersianAttempt](../../../apps/web/components/learner/PersianAttempt.tsx) saves individual edits but sends the whole local answer set on submission. [AssignmentService](../../../apps/api/teachers/assignment_services.py) merges those values over the saved attempt. Check a server revision on autosave and submit. Preserve independent edits, show the latest answers for review and require a choice on conflicts. A stale submission must leave the saved answers and attempt allowance intact.

### 2 · Keep the English question visible in Persian homework

The published question contained «کدام گزینه صحیح است؟» and “She _____ to the market yesterday.” Both [desktop](reconnected.png) and [mobile review](review.png) showed only the Persian instruction and choices or selected answer. A student could not infer which tense to use. The automated test used the known fixture answer.

The question renderer chooses `prompt_fa || prompt_en`. Render the English exercise left-to-right alongside the Persian instruction when both are needed. Check authoring, answering and review with complementary prompts, translations and single-language questions.

### 3 · Start the placement clock at the explicit start action

Open the signed-in test introduction, wait 16 seconds, reload and press Start. The server already had a section start timestamp with zero answers. The first question showed **14:36** of 15 minutes within seconds of pressing Start. Reading the instructions and reloading consumed time.

[PlacementRunner](../../../apps/web/components/placement/PlacementRunner.tsx) creates or resumes a [session](../../../apps/api/placement/models.py) while loading the introduction. Create a fresh timed session only at explicit start. Resume an existing attempt against its original deadline. Retest with a minute on the introduction, a reload and a device change.

### 4 · Show the same score throughout the placement report

The same mobile report showed **0% reading** on the [skill card](reading0.png) and **8%** on the [radar chart](reading1.png). The chart also clipped its left labels at 360 px. [MultiSkillRadar](../../../apps/web/components/placement/MultiSkillRadar.tsx) uses a minimum of 8 for both position and displayed value. Preserve the actual score for every label and provide a narrow-screen layout with all six skills readable. Test 0%, 5%, 8% and 100%.

The [summary API](../../../apps/api/placement/views.py) also returned `total_questions=35` and `total_answered=50`. The first 15 grammar questions came from the full question pool. The five section transitions added 35 assigned IDs. Count all six sections consistently. The visible section cards showed the expected counts. The aggregate discrepancy was observed in the API.

### 5 · Keep the writing editor open through connection loss

Cut the connection immediately after typing. The [offline screen](earlycut.png) replaced the editor, so the learner could not keep typing. The text returned on reconnect and appeared in a fresh desktop session. No text was lost in this test. Simultaneous edits also produced a [two-version choice](conflicting.png).

Keep an already authenticated editor mounted, show the local save state and retry on reconnect. [LearnerShell](../../../apps/web/components/learner/LearnerShell.tsx) already allows active Persian homework to remain open. Preserve [draft](../../../apps/web/components/learner/usePersianDraft.ts) ownership checks and the conflict chooser.

### 6 · Reconcile progress and activity

- A phone lesson advanced the desktop path to **1/75** and the week to **one active day**. [Recent activity](afterlesson.png) still said nothing had been recorded. Include lesson completions or name the narrower scope of the feed.
- [One completed placement](placedprogress.png) appeared twice. PostgreSQL contained two activity rows for the same placement ID. Make [activity creation](../../../apps/api/dashboard/services.py) idempotent under simultaneous dashboard requests, with a unique event identity. Verify one row after concurrent page loads.
- The fresh A2 result advanced the path to **15/75** before the first lesson. The seeded B1 account showed **30/75**. [Path logic](../../../apps/web/lib/student-learning.ts) intentionally credits placement. Explain which steps were credited and which the learner practiced.

### 7 · Simplify explanations on the Persian screens

The registration success page repeats the same heading and explanation twice. Keep one confirmation and a clear next action. In reading practice, «جزئیات فنی» exposed LinUCB, DKT and reward rates, while the actual feedback told the student only to compare their answer with the text. A more useful explanation for the tested question would be «عبارت “travel the world” نشان می‌دهد که علی برای سفر انگلیسی می‌خواند.» Prioritize a specific clue and put technical diagnostics outside the learner flow.

## Behaviors to preserve

- Registration succeeded. The welcome panel offered placement, a class code or independent study. An existing placement answer resumed on desktop.
- Entering the seven-digit code with Persian numerals enrolled the student at 320 px. Both previously published assignments appeared. The dashboard put the nearest deadline first.
- With only one editor active, the desktop homework showed local-only status offline and confirmed the save after reconnection. A second session restored both responses and the running clock. Submission produced 20/20. A separate one-minute assignment locked after expiry and showed the timed-out state in Grades.
- The teacher returned written feedback. The [mobile acknowledgement and reflection](confirmed.png) persisted on desktop and in PostgreSQL. The fresh feedback count fell from one to zero.
- The submitted placement produced A2 and an index of 34/100. Mobile Home and desktop Learn and Progress all recommended the same unit 4 lesson. The recommendation opened practice with reading selected. After a correct phone answer and Save and exit, a fresh desktop session offered to resume at 1/5 with about four minutes left.

## Limits and retest plan

The first placement answer and cross-device resume were tested in the UI. A separate session used the real API to supply 50 synthetic responses across six sections, including text for speaking, then opened the report and learning screens in the browser. A burst of automated requests hit a rate limit on the CSRF endpoint. The run resumed from 26 persisted answers at a slower pace. The timer, report and activity observations come from real sessions. Microphone capture, listening playback, every question transition and human comprehension remain untested.

One repeat run timed out waiting for the result heading after a successful submission. The saved grade was available in Grades. Other runs displayed the result. Check this transition on a production build before treating it as reproducible. The local frontend used a development build with a subset of static assets. Visual findings exclude missing media and development loading times.

Before release, rerun the two-device submission case in both directions. Check that wrong and correct answers survive saving, that reopening does not start an extra attempt and that all score displays agree. Then repeat the [Persian student tasks](../persian-student-usability.md) on physical devices with consenting learners.
