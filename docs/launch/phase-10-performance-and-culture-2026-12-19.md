# Endoora · Phase 10 · Performance and culture course

**Private PC only. Public access remains on hold.** The [earlier rehearsal](phase-10-local-2026-12-19.md) identified missing lessons, audio file tracing warnings and variable registration and restart times. The checks below use invented users. No public signups, external alert delivery or purchases were enabled.

## Course completion

The culture programme now runs from lesson 1 through lesson 84 with six final projects. All 63 earlier lesson IDs keep their original sequence numbers and browser progress keys. The new lessons use original situations aligned with the level outcomes. The dialogue, translation, scoring and cultural guidance still need editorial review by a bilingual teacher.

| Level | Added | Total | Focus |
| --- | ---: | ---: | --- |
| A1 | 0 | 12 | Everyday introductions and routines |
| A2 | 4 | 14 | Everyday repairs, services, directions and neighbors |
| B1 | 6 | 16 | Independent living and social relationships |
| B2 | 8 | 16 | Boundaries, evidence, negotiation and participation |
| C1 | 0 | 14 | Nuance, perspective and diplomacy |
| C2 | 3 | 12 | Public communication and changes of register |

Each new lesson has eight turns of English dialogue with Persian translations, three expressions with usage notes, two questions with feedback for each choice, two pronunciation exercises, two role-play perspectives, an independent speaking task with three self-checks and a nine-part notebook model. The notebook and progress remain local to the learner’s browser. The [private preview guide](../operations/PRIVATE_PC_PREVIEW.md) covers guest work and backups.

## Added lessons

| No. | Lesson ID | English | فارسی |
| ---: | --- | --- | --- |
| 23 | a2-11 | Making Amends for a Broken Mug | عذرخواهی و جبران خسارت |
| 24 | a2-12 | Picking Up a Package | تحویل گرفتن بسته |
| 25 | a2-13 | The Bus Stop Has Moved | تغییر ایستگاه اتوبوس |
| 26 | a2-14 | A Quieter Evening Next Door | درخواست آرام‌تر شدن صدای موسیقی |
| 37 | b1-11 | Splitting Household Chores | تقسیم کارهای خانه |
| 38 | b1-12 | Reporting a Repair and Following Up | گزارش خرابی و پیگیری تعمیر |
| 39 | b1-13 | Joining a Pickup Game | پیوستن به بازی دوستانه |
| 40 | b1-14 | When a Joke Falls Flat | وقتی شوخی خوب از آب درنمی‌آید |
| 41 | b1-15 | Making a Call in a Noisy Place | رفع سوءتفاهم در تماس شلوغ |
| 42 | b1-16 | Asking for a Reference | درخواست معرفی برای کار داوطلبانه |
| 51 | b2-09 | Setting Boundaries After Hours | مرزبندی برای پیام‌های خارج از ساعت کار |
| 52 | b2-10 | Reading Regional Cues Without Guessing | فهم نشانه‌های منطقه‌ای بدون پیش‌داوری |
| 53 | b2-11 | Checking for Sarcasm in a Group Chat | تشخیص کنایه در پیام گروهی |
| 54 | b2-12 | Challenging a Service Charge | اعتراض مستند به هزینهٔ خدمات |
| 55 | b2-13 | Giving Credit in a Group Project | بیان سهم افراد در پروژهٔ گروهی |
| 56 | b2-14 | Speaking Up at a Neighborhood Meeting | اظهارنظر در نشست محله |
| 57 | b2-15 | Making Space at a Dinner Table | ملاحظهٔ ترجیحات مهمان سر میز |
| 58 | b2-16 | Negotiating a Hybrid Event | مذاکره برای برگزاری رویداد ترکیبی |
| 82 | c2-10 | One Decision, Three Audiences | یک تصمیم و سه مخاطب |
| 83 | c2-11 | Answering a Loaded Question in Public | پاسخ به پرسش جهت‌دار در جمع |
| 84 | c2-12 | Repairing a Misunderstanding Across Settings | ترمیم سوءتفاهم از مهمانی تا تریبون |

## What changed

- The speaking and vocabulary audio readers use fixed file locations. Both the repository-root and web-app working directories are supported. The [audio test](../../scripts/test-audio-manifests.mjs) covers missing files, bad JSON, cache refresh and removal.
- Registration relies on the database unique constraint for concurrent duplicates. A rejected registration keeps its invitation available. The response gets both subscription fields from one lookup. Django rotates the anonymous session on login. A regression test verifies the previous session no longer works. Password hashing, consent records and registration throttles are unchanged.
- The API image collects static files during the build and copies the prepared files to the shared directory at startup. Gunicorn loads Django before forking workers. During startup the gateway waits for both internal services, with checks every two seconds. Steady-state checks still run every 15 seconds.

## Web build

The local production build passed TypeScript and generated 624 static pages, up from 603. All six earlier file tracing warnings were gone. There were no build warnings in the log. The build used the pinned local Node 24 base image and the filtered audio context. The manifest tests passed in both supported working directories. The separate [20 December ESLint review](web-lint-2026-12-20.md) found zero errors and 480 warnings in 138 of 878 files. All culture files and both manifest readers passed. The build alone cannot certify every production media asset.

| Local image | Docker image ID |
| --- | --- |
| `endoora-p10p-web` | `sha256:d8122fc5e9504281649ac5a7a18b4c4b3bac81a14d2ba6ea36fea1439e6b092e` |
| `endoora-p10o-web` | `sha256:fda6ce55abf147ca63a5918474732d85a85510154fdc76917d6b8a64f3a5d5e2` |
| `endoora-p10o-api` | `sha256:85f049f2d2fa86c24a509e81b0920ccb9a3c012e7e6f0f033b27455f954a089b` |
| `endoora-p10m-api` | `sha256:1b5c0377a13af615e9a927c23ff1970562580672b4bb50ef1cec23460ae0461b` |
| `endoora-p10m-web` | `sha256:9b4536dc4c551acb6fa9eb32d4f8c105e42af5f5ef3fc7695a56513f6eabfbb7` |

### Speaking audio follow-up on 20 December

The p10o website included the revised C2 museum board wording and passed the 21 lesson walkthroughs. It still lacked the speaking audio index. A check against the first A1 page reproduced the missing US listening track. Both Docker context filters now include the speaking index and its MP3 files. Before building the website, Docker and CI run the [speaking catalogue check](../../scripts/check-speaking-audio.mjs) against those files. That check also rejected a wrong URL, missing recording, invalid timestamp and extra file in a temporary test.

The p10p website includes 30 speaking sessions with US and UK recordings for listening, shadowing, vocabulary and questions. The build verified 240 tracks and 1,182 timestamped segments. It also checked 18 separate listening tracks and reference recordings for 13 pronunciation exercises. The image passed TypeScript and generated 624 static pages without build warnings. The p10p website includes the later skills navigation edits in the working tree. This PC build uses the local pinned Node base.

On 20 December, the private preview switched to p10o API and p10p web with the existing data volumes. Six HTTPS checks passed and registration stayed closed. The worker verified the most recent encrypted archive against its receipt. A [browser and HTTP check](../../scripts/check-speaking-preview.py) found the track URLs on all 30 speaking pages and matched the size and 256 bytes from the middle of every track against its source. Chromium played and paused both accents on A1 at 390 px and C2 at 1,366 px. This measured media time and playback state. It did not assess pronunciation or listen to every recording. All 21 new culture lessons again passed their seven-step walkthroughs on p10p, including the revised C2 notebook value.

## Backend verification

After the additional health check, all 787 tests passed on disposable PostgreSQL and Redis services in an internal Docker network. This includes duplicate registration, anonymous session rotation, the single subscription read and competing claims for one seat. The test service used a writable temporary backup location. An earlier run exposed a dependency on public DNS. The affected unit tests now use a Python resolver double confined to those tests and include a failed lookup case. No external DNS mapping was installed. The production URL validator did not change.

Nineteen release configuration, launch site and private preview tests also passed. The local API build used the previous tested API image, the updated accounts package and the new startup command. The first 786-test run mounted the new security test file read-only. The final image included the revised tests and the independent health limit. Use a fresh build from a clean approved revision before staging.

### Registration cost

Two invited registrations per API image were measured separately in offline in-memory Django test databases. Each session requested a CSRF token before the measured POST, then checked its own account and two consent records. A connection-level counter saw the same totals for both registrations in each image.

| API | Reads | Inserts | Updates | Deletes | Total data statements |
| --- | ---: | ---: | ---: | ---: | ---: |
| Earlier p10i | 8 | 5 | 3 | 1 | 17 |
| Revised p10m | 3 | 4 | 3 | 0 | 10 |

This excludes transaction control, the CSRF request and the account readback. The SQLite test uses a fast test password hasher. Only the class tests below measure elapsed time with the normal password hasher.

### Readiness under guest traffic

A route check immediately after rapid guest browsing hit HTTP 429 on the API health endpoint. Guest requests and probes shared the same anonymous budget. The p10o API groups readiness and liveness together under a separate limit of 30 requests per minute per address. The guest allowance remains 30 per minute. A test exhausts both limits independently, checks that rejected probes skip the dependency queries and verifies that a different address retains access. All four focused health tests passed.

## Timing method

Each class used 16 invited synthetic learners with separate sessions and real password hashing. Registration includes one request to obtain the CSRF token and one to create the account. Two groups of eight registered 62 seconds apart. Each learner sent the same lesson save twice at once. The class paused while both applications restarted. The reported restart time includes Docker’s work and the internal and HTTPS health checks. There was no attempt to serve learners during that interval.

The first two runs used the same earlier web image. Background activity differed between runs. The newer API was competing with the production web build and database tests. The result under contention was slower. These timings describe this PC and cannot predict launch capacity.

| Test | Slowest registration | Median paired save | Slowest paired save | Restart to ready |
| --- | ---: | ---: | ---: | ---: |
| Previous API with earlier website | 1,671 ms | 469 ms | 641 ms | 14.6 s |
| Revised API while building and testing | 2,312 ms | 680 ms | 969 ms | 29.5 s |
| Revised API and 84 lessons during preview checks | 4,235 ms | 492 ms | 781 ms | 11.7 s |
| Separate health limit, other checks paused for timings | 1,718 ms | 719 ms | 938 ms | 10.1 s |

In the last run, signup took at most 1,406 ms in group one and 1,718 ms in group two. Restart time improved in this sample. Registration was close to the earlier 1,671 ms result and paired saves were slower. Do not treat the reduction in SQL statements as a guaranteed speedup. The [earlier run](phase-10-local-2026-12-19.md) reached 4.9 seconds for signup and 52.3 seconds for recovery. Check tail latency again on the intended host with an agreed workload.

The last timed trial paired the p10o API with the p10m web image before the Persian wording correction and speaking media packaging change. The web rebuild started after recovery. In both 84-lesson trials, 32 simultaneous lesson submissions resulted in 16 completions and 16 awards. All 16 sessions, scores and private support tickets survived. The database held 32 consent records. The gateway logged 346 requests per run without server errors, rate limits or client disconnects. All 16 attempts to read another learner’s ticket were denied as expected. Audio traffic is excluded from gateway access logs. All ten mixed rounds passed. The slowest mixed request in the last run took 1,141 ms.

## Private browser checks

A restore drill on 19 December verified the database archive checksum, 201 table names and 108 migration records in a disposable offline PostgreSQL container. The test image reported missing system locales and initialized with locale support disabled. This drill did not compare localized sorting, row contents or media and provides no off-host protection.

The preview kept registration closed. Its worker was healthy and verified the latest encrypted archive against the saved receipt. Six HTTPS checks passed. The public route smoke test covered 58 public pages, three infrastructure routes, three action or support routes and a deliberate missing page.

The course checks requested all 84 lesson URLs and verified saved work at all six levels, including each final project. Guest tabs stayed separate. A failed storage write showed a warning and a simulated session outage hid unverified notes until recovery. The practice test alternated 1,366 and 390 pixel browser widths across the new lessons. All 21 completed seven steps, selected both correct answers, practised a role, filled the model notebook and reloaded the saved goal and completion marks. These are simulated viewports on one browser engine. Real devices still need a teaching trial.

## Repeat the local checks

Run from the Endoora repository with Docker Desktop, Node, Python and Playwright installed. The browser checks require the updated local preview. The class rehearsal runs in its own temporary database.

```powershell
node --experimental-strip-types scripts/check-culture-catalog.mjs
node --experimental-strip-types scripts/test-audio-manifests.mjs
node --experimental-strip-types scripts/check-speaking-audio.mjs --filtered
python -u scripts/check-speaking-preview.py
python scripts/private_preview.py routes
python -u scripts/check-culture-preview.py
# Leave the guest browsing window clear before the next browser run.
Start-Sleep -Seconds 62
python -u scripts/check-culture-preview.py --practice
python -u scripts/check_learner_cohort.py --api-image endoora-p10o-api --web-image endoora-p10p-web
```

## Remaining launch work

Use a clean reviewed revision, agree on peak usage and response limits, and repeat the [candidate qualification](../operations/CANDIDATE_QUALIFICATION.md) on the intended private host. Verify real devices, support availability, external alert delivery, off-host database and media recovery and a full invited teaching cycle. Follow the [cutover checklist](../operations/CUTOVER_CHECKS.md) and [first 72 hours](../operations/FIRST_72_HOURS.md) for a separately approved release.
