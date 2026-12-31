# Phase 7C · Persian registration and practice

This retest covers finding 7 from the [original inspection](README.md).

## Registration

New Persian learners saw one confirmation at 320 and 1440 px. The action «انتخاب هدف یادگیری» opened onboarding with the goal field available. Separate English learner and Persian teacher registrations retained their existing continuation links.

[Mobile confirmation](7c-register-320.png)

## Practice

Persian learners see the correct answer and a short explanation after choosing an option. In reading and listening, the feedback quotes the relevant phrase. For example, the introductory reading exercise highlights “travel the world” and explains why Ali studies English. Learners can open the listening transcript after answering. Technical diagnostics are absent from both the standard and focused practice screens.

| Skill | Questions with Persian explanations | Browser examples |
| --- | ---: | --- |
| Reading | 42 | [A1 desktop](7c-reading-1440-A1.png) and [C2 phone](7c-reading-320-C2.png) |
| Listening | 42 | [A1 phone](7c-listening-360-A1.png) |
| Grammar | 90 | A2 desktop and focused grammar practice |
| Vocabulary | 90 | B1 phone |

The [automated checks](../../../scripts/test-student-practice.mjs) confirm coverage from A1 through C2, matching question text and answer keys, and exact source matches for all 84 quoted clues. The [explanations](../../../apps/web/lib/persian-practice-hints.ts) use question IDs so option order does not affect them.

In Chromium, the feedback received focus, the next question cleared the clue, and Enter opened the listening transcript without skipping the question. A [five-question round](7c-score-320.png) scored 4/5. Review presented only the missed question and scored 1/1 after correction.

## Test conditions

All 30 student-panel Node tests passed, along with TypeScript and targeted ESLint. Local Next.js and Django used synthetic accounts and isolated Docker PostgreSQL 17 and Redis 8. Browser checks used 1440 × 900 and emulated touch viewports at 320 × 740 and 360 × 740. Automated source checks cover the full bank. Browser checks sampled the questions listed above. Physical devices, audio quality, independent teaching review and production were outside this test.
