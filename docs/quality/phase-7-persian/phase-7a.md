# Phase 7A · Persian student panel verification

The [original inspection](README.md) recorded a grade of **10/20** after an older desktop tab overwrote a phone correction. With the Persian homework changes, the retest finished at **20/20 in one attempt**.

## Homework

1. On a 360 px phone, save **go**. Open the same attempt on desktop, then change the phone answer to **went**.
2. Enter **gigantic** on desktop. The two edits are to different questions, so review includes both **went** and **gigantic**.
3. Enter **enormous** on the phone for the second question. The student sees both versions and can keep the phone answer.
4. Submit the older desktop review. Django returns HTTP 409. The desktop shows **went** and **enormous** for another review. Confirming the updated answers earns full credit.

The Persian instructions and distinct English exercise text are visible together during editing and review. The English sentence reads left to right.

[Phone choices](7a-phone-conflict.png) · [Updated desktop review](7a-desktop-review.png)

On a 320 px phone, the student entered **gone** and **enormous** offline while the desktop saved **went** for the first question. After reconnecting, choosing the account version for question 1 kept the independent offline edit to question 2. The [phone review](7a-review-320.png) showed **went** and **enormous** without horizontal scrolling. Submission from the phone earned **20/20 in one attempt**. The fixed navigation bar overlaps the bottom of the full-page capture.

In a separate simultaneous save test, two authenticated sessions edited the same answer. One save succeeded and the other received HTTP 409. A stale submission was rejected and the final grade was 10/10. The Persian client opts into this check by sending the answers it last saw.

## Placement

- Waiting 16 seconds and reloading the introduction with the start link created no session. Explicitly starting on the phone showed 14:56 remaining. Opening desktop with zero answers resumed the same deadline at 14:42. The phone then resumed the answer entered on desktop.
- A completed test contained 50 answers including 15 grammar questions. The Persian report counted 50 of 50. Both chart views showed **۰٪** for reading and all six skill labels fit at 320, 360 and 1440 px.

[Placement chart at 320 px](7a-report-320.png)

## Test conditions

Local Next.js and Django used authenticated synthetic accounts with isolated Docker PostgreSQL 17 and Redis 8. Chromium ran in Persian at 1440 × 900 and emulated touch sizes of 360 × 740 and 320 × 740. The completed placement fixture used API submissions with text for speaking. The browser checks cover the timer, resumption and displayed results. Physical devices, microphone capture, placement accuracy and production were outside this check.

The automated suites passed 31 Django tests and 20 student-panel Node tests. The Django test suite used SQLite. The concurrent browser and API checks used PostgreSQL. TypeScript and targeted ESLint checks passed.
