# Phase 10 · Private deployment and recovery

21 December 2026 · Decision for public access **HOLD**

Endoora is running on this PC. The only published port on the preview is HTTPS at `127.0.0.1:8443`. Use the [preview launcher](../../Open%20Endoora%20Preview.cmd). Public signup, community access, paid subscriptions, bookings and wallet top-ups stay closed. The browser drills use invented accounts and separate data.

## Development database

The separate development PostgreSQL instance had published port 5432 on every IPv4 and IPv6 interface. Both Docker and Windows now report only `127.0.0.1:5432`. The development password was replaced in the database and the ignored local environment file. A read-only connection from Windows using those settings passed. Do not copy or share the local environment file.

There were no connected clients when the change began. The development database contained zero application tables. A test restore in an isolated container matched that empty inventory. The restart retained the original PostgreSQL cluster identifier and named volume. The preview uses a different volume and database.

New development setups require an explicit password. The [setup helper](../../scripts/init_development_env.py) generates one and refuses to overwrite a file. Both development ports in the [Compose configuration](../../docker-compose.yml) are restricted to loopback. Endoora's development Redis was stopped before the change and was left stopped. A different project uses port 6379 on this PC. Its configuration was left alone.

## Private release record

This checkout has uncommitted work on top of `0d5faa1`. The table records local Docker image IDs. A signed registry release is still required for launch. The web build used the production instructions with the locally cached Node 24 base pinned by digest. The API and database schema were unchanged by this web update.

| Component | Local image ID |
| --- | --- |
| New web · `endoora-p10v-web` | `sha256:0ee62b5738cf23cc766262c2d789fdafeb8a3ce3016ecb5787543887fb21e643` |
| Previous web · `endoora-p10t-web` | `sha256:19af3532f9818cb592e4cbabaa8e937f5e50946848df47c19cde6d98f6f47b55` |
| API and worker · `endoora-p10q-api` | `sha256:3754afe45f4251c94165665ca14d9ba5de0c85228f743dbbd686c18409c566cf` |
| PostgreSQL | `sha256:f9cf3e1f0066f0eb0c48707d864f0ac5941e9ff454a072077d97a4d278d07d73` |
| Redis | `sha256:5af80107c1eeecb484a2269b80a26d12bfa6521787da4663bd9f19f60a163483` |
| Gateway | `sha256:65645c7bb6a0661892a8b03b89d0743208a18dd2f3f17a54ef4b76fb8e2f2a10` |

## Checks on the saved preview

- Before the update, a fresh encrypted database checkpoint passed read-back verification. The offline restore matched all 201 public table names and 108 migration entries. The temporary Alpine server warned about unavailable locales. This comparison does not verify every row or language-specific sort behavior.
- The new web build passed TypeScript and generated all 624 pages. Checksums of the ten speaking source files stayed unchanged through deployment. All 16 speaking-story tests passed across A1–C2. Thirty local tests for configuration, release checks, backup handling and rollback assets passed.
- The six private HTTPS checks passed. The worker was healthy and the most recent scheduled archive matched its receipt. The route test covered 58 public pages, three infrastructure routes, three support or action routes, six games and an intentional 404.
- Chromium switched game levels on all six pages, ran the grammar timer and entered the speaking game. It toggled the Persian translation, used the answer choices with speech recognition unavailable and advanced to the next prompt. These checks used no microphone. All 30 speaking pages and 240 MP3 byte ranges matched. US and UK playback and pause passed at 390 and 1366 pixels.
- A read-only check after the switch found zero outstanding payments, bookings, exams, placements, assignments, IELTS sessions or mocks, exports, open support tickets or upcoming classes and account closures in the one-hour review window. These are private test observations.
- One request in the initial browser sweep was rate-limited. The gateway classified it as a general API request. The exact endpoint was not recorded. The culture test now spaces groups of guest visits and checks both browser tabs for rate limits. The rerun passed all 84 culture pages, six projects, guest separation, draft-save warnings and recovery after an interrupted session check. The server rate limits are unchanged.
- A separate run completed all seven steps, quizzes, roles and saved notebook reloads for 21 practice lessons. The preview gateway’s first 2,599 recorded requests included no server errors. There were 313 forbidden and two unauthorized API responses during guest checks, 60 client-closed requests, one 404 and the one rate limit above. The summarized logs cannot establish the cause of every response. The route test intentionally requests a missing page.

## Separate test stacks

A 16-learner run used the new web and unchanged API images while other checks ran on this PC. The two groups of eight registrations had median times of 2.79 s and 1.95 s including CSRF. The slowest registration took 5.59 s. All 32 overlapping lesson submissions returned, with a 578.5 ms median, 844 ms p95 and 860 ms maximum. The database contained 16 results, 16 rewards and 16 support cases. Restart to readiness took 36.2 seconds. These numbers describe a single shared-PC exercise. The [earlier comparison](phase-10-lint-and-saves-2026-12-21.md) used a different workload and web build.

The 16 repeated saves after restart had a median of 257.5 ms and a maximum of 468 ms. All scores, sessions, rewards and support cases survived. All 16 attempts to read another learner’s support ticket were refused. The mixed workload completed 160 signed-in requests and 160 audio range requests. The classroom gateway summaries recorded zero rate limits, abandoned requests or server errors. The 16 refused requests correspond to the ticket ownership test.

Two other learners, one using Persian and one English, took a timed class exam. Maintenance blocked new attempts. Their answers survived a restart, and submission retries returned the original receipts. The 12 autosaves took a median of 131.5 ms with a 206.1 ms maximum.

The original rollback tool required a different API, so the initial rehearsal stopped before switching. The revised procedure switched only the web image and checked the API container ID both times. A fresh tab loaded each version and an open tab received assets from both. The temporary rollback bundle held four changed files from each image, with SHA-256 `a40569e1dc7087e317d4026d6b52ca0b9a08ffb51ed3cfb13b146491cf8e65c8`. The support ticket created on the previous version survived the return to the new version, with ownership and both exam receipts intact. One browser kept guest and learner notebooks separate. This was a rehearsal on disposable data.

A three-page follow-up observed seven HTTP 403 replies, all from the guest check at `/backend/api/auth/me/`. The local TLS certificate passed verification and expires on 17 January 2027 at 18:45 UTC. The preview’s terms and privacy versions were both `2026-11-27-v1`. No production policy approval was present. A further 12 tests of packaging, image checks and secret scanning passed. The web image contained all six starter vocabulary levels.

## Other local release checks

The monitoring rehearsal rejected an unsigned cutover and refused signed-out dashboard access. An operator acknowledged a simulated alert. The acknowledgement survived a reload. No external alert was sent. The separate invitation exercise rejected a wrong code, registered a test learner with consent and checked the seat count. A lesson retry, quiz, reload, syllabus and dashboard agreed on 50% progress and 25 XP. Support claimed, answered and closed the case.

The access check decoded 18 listening and 13 pronunciation files and verified durations and byte ranges. The player first advanced 1.64 s after the click in this run. Twenty requests per route, four at a time, produced local p95 times of 62 ms for help, 69 ms for English placement, 100 ms for the first listening page and 110 ms for its audio.

The lesson result, XP, account, session, consent and support reply survived the restart. Interrupted registration, keyboard order and mobile layout passed in English and Persian in Chromium. These tests used simulated screen sizes.

## Recovery drill

The worker withheld readiness until a scheduled encrypted backup completed. The rehearsal restored the exact verified archive to another temporary PostgreSQL server. Access verification caught outdated closures, pending deletion and revoked invitations. The check passed only after reconciliation and retirement of restored credentials. A deliberately incompatible lesson-progress change rejected an old write. The forward repair preserved the new data and allowed one retry. The source and recovery databases remained independent.

The saved preview’s media volume contained no uploaded files. The disposable rehearsal backed up a sample WAV and a Persian text file to a separate snapshot, restored both byte for byte and preserved a later edit in the source. It does not establish off-host protection for production uploads.

## What remains before public launch

- **Release lead and product owner** — approve the scope, policy versions, teaching content and a clean build from a reviewed revision. Record the exact rollback target and who can pause admissions and writes.
- **Deployment operator** — repeat the journey from outside the intended host. Check DNS, public TLS, cache, uptime monitoring and real alert receipt. Verify off-host recovery of both database and uploaded files. A backup on this PC cannot cover loss of the PC.
- **Operations and support** — agree on peak learners, headroom and response limits. Rehearse that load, test real devices and accessibility, and confirm staff coverage in Tehran time.
- **Finance** — keep paid routes closed until authorized verification of provider transactions, callbacks, ledger and entitlements.
- **Incident commander** — after an approved release, reconcile at one, 24 and 72 hours. The public observation clock has not started.

## Reproduce the local drills

Use the [private preview instructions](../operations/PRIVATE_PC_PREVIEW.md) for the launcher, checkpoint, route checks, games, speaking audio and culture. Run guest browser tests separately and leave a minute between them. The following PowerShell commands use disposable local data and require the named images. Keep Docker running.

```powershell
node --experimental-strip-types scripts/test-sherlock-story.mjs
python -m unittest scripts.test_release_compose scripts.test_launch_traffic scripts.test_launch_site scripts.test_private_preview scripts.test_rollback_assets scripts.test_candidate_package scripts.test_release_images scripts.test_scan_secrets
python -u scripts/check-pilot.py --api-image endoora-p10q-api --web-image endoora-p10v-web
python -u scripts/check-pilot-workload.py --api-image endoora-p10q-api --web-image endoora-p10v-web --previous-web-image endoora-p10t-web
python -u scripts/check_learner_cohort.py --api-image endoora-p10q-api --web-image endoora-p10v-web
python -u scripts/check-monitoring.py --api-image endoora-p10q-api --web-image endoora-p10v-web
python -u scripts/check-pilot-recovery.py --api-image endoora-p10q-api
```
