# Endoora candidate qualification

18 December 2026 · Phases 7–9 · Public launch on hold

The technical checklist answers whether the database, migrations, cache, storage probe, selected settings and Django applications are available. Its 100% score alone cannot authorize a release. Service timings measure those checks only. Treat historical rehearsals and old signoffs as archived records.

## Reproduce the local checks

Use a clean checkout with the project Node version and installed dependencies. Run the following from the repository root. The browser check needs Docker Compose, Python Playwright, Chromium, local production images, PostgreSQL 17 Alpine, Redis 8 Alpine and Nginx 1.27 Alpine. Use the image names from the build in place of the example names. It creates a disposable loopback stack and test identities. The rehearsal runs the full HTTP route check with the local certificate and checks the session-dependent registration links in Chromium. Never point the fixtures at an existing database.

```sh
node --experimental-strip-types scripts/check-public-site.mjs
node --experimental-strip-types scripts/check-marketing-growth.mjs
node --experimental-strip-types scripts/check-reviewed-content.mjs
docker run --rm --network none -i --entrypoint node endoora-release-smoke-web --input-type=module - < scripts/check-cefr-bundle.mjs
node --experimental-strip-types scripts/test-aef-progression.mjs
node --experimental-strip-types scripts/test-real-life-progression.mjs
node --experimental-strip-types scripts/test-cefr-leitner-engine.mjs
python -u scripts/check-candidate-roles.py --api-image endoora-release-smoke-api --web-image endoora-release-smoke-web
python -u scripts/check-learning-journeys.py --api-image endoora-release-smoke-api --web-image endoora-release-smoke-web
python -u scripts/check-pilot.py --api-image endoora-release-smoke-api --web-image endoora-release-smoke-web
python -u scripts/check-pilot-recovery.py --api-image endoora-release-smoke-api
python -u scripts/check-pilot-workload.py --api-image endoora-release-smoke-api --web-image endoora-release-smoke-web
python -u scripts/check_learner_cohort.py --api-image endoora-release-smoke-api --web-image endoora-release-smoke-web
python -u scripts/check-monitoring.py --api-image endoora-release-smoke-api --web-image endoora-release-smoke-web
node scripts/check-user-360.mjs --api-image endoora-release-smoke-api --web-image endoora-release-smoke-web
node --experimental-strip-types scripts/test-cefr-leitner-engine.mjs --full
```

| Extended check | Acceptance and remaining limit |
| --- | --- |
| Recovery | Restore the encrypted pilot backup on another local database. The check must identify outdated access decisions, then pass after they are reconciled. Follow the [launch and recovery checks](CUTOVER_CHECKS.md) for the separate off-host exercise. |
| GOLDEN30 | The preview uses a temporary directory and a fixed campaign date. Verify subscription scope, missing scope, an unrelated item and expiration. Reconcile any proposed live offer with the product owner and the server price. |
| User 360 | Through the proxy, an administrator searches a synthetic learner, disables and reactivates the account and checks audit events. The original session must stay invalid. The unavailable `issue_strike` action must fail. Use the [moderation workflow](COMMUNITY_REVIEW.md) for report decisions. |
| AEF video | Run the actual TypeScript progression module with explicit file extensions. Check unlocking and progress separately from media rights and playback. |
| Real Life video | Run the separate progression module the same way. Check media delivery on target devices. |
| CEFR | The starter selection contains 32 A1 cards and ten each for A2 through C2. The source inventory has 7,170 rows. Full mode must fail while 7,088 are outside the selection. The content owner must review quality, scope, claims, access and rights even after the schema tests pass. |

The [invitation rehearsal](INVITATION_PILOT.md) uses synthetic accounts to verify lesson persistence, support handling, mobile registration recovery and local vocabulary progress. The separate two-learner workload checks paused admission, exam autosaves, concurrent media and support reads, restart recovery, unchanged deadlines and final submission retries. It also checks one browser switching between two learners and a guest. Verify that each notebook reopens only for its owner. The 16-session class exercise checks the gateway log in four stages. Compare the number of lesson saves, support denials and awards with the database records. Keep the restart pause in the timing report. Supply compatible previous web and API images for the [rollback rehearsal](CUTOVER_CHECKS.md). The listening check uses a separate sample. It samples four concurrent loopback reads over 20 rounds. Use the printed latency figures for local comparisons only. Staging still needs a measured workload with real device and network coverage. The candidate scope includes registration mode, cohort ID and limit. Closed registration prevents candidate eligibility. Rebuild and review the evidence for each changed scope before opening access.

## Staging acceptance record

Use the same immutable build and approved feature scope throughout. Seed synthetic returning, empty and expired sessions and owned objects. Record the seed revision and resulting object references privately. Repeat critical tasks in Persian and English. Record expected and actual outcomes, final URLs, timestamp, tester, device, build and redacted proof. Do not include tokens, contact lists, actual student work or secrets.

| Actor | Task | Required boundary |
| --- | --- | --- |
| Guest | Follow placement, help, feature, language and account links. Check title, canonical, alternates, sitemap, robots, manifest PNGs, real 404 and unavailable state. | Verify no access to queues or administration. |
| Learner | Save, resume, export, refuse optional processing and close a separate test account. | Check expired links, old sessions and another person's tickets, voice and handouts. |
| Teacher | Open a class, give feedback and submit a support case. | A different teacher cannot read class materials or feedback. |
| Support | Claim, trace a payment or missing draft, reply, hand off and close. | Confirm private notes stay private and lookups end on release. Deny CMS, account actions and signoff. |
| Editor | Save a draft, publish and check the public heading in a second session. Roll back and inspect audit history. | Deny queue, form submissions, account changes and signoff. |
| Administrator | Verify account change, revocation, audit, [maintenance](MAINTENANCE.md), emergency recovery and restart across replicas. | Recheck denied requests as other roles. A stale signoff must fail. |

Follow [support](SUPPORT_QUEUE.md), [moderation](COMMUNITY_REVIEW.md) and [privacy](PRIVACY_RELEASE.md) through the actual duty team. Record policy approval, retention job results, deletion reconciliation after restore, provider handling and escalation receipt. For a closed feature prove the closure and retain the approved scope decision. An unavailable promised feature remains a blocker.

1. QA measures first and repeat use on a mid-range Android phone using domestic mobile data, Safari on iOS and desktop keyboard and screen reader. Include slow and interrupted startup, recording permission denial, offline recovery, captions, zoom, large text, contrast, focus order and labels. Capture time to a usable page, media start, and transferred script and model sizes. Emulation covers only part of this task.
2. Infrastructure and product owners record forecast peak, traffic mix, buffer, duration, latency and error budgets and stop conditions before the staged load run. Include exam autosaves, concurrent submission, classroom joins, media reads and support. Record per-route p50 and p95, errors, database connections, CPU, memory, disk and queue lag. A sequential local lookup sample is useful for comparison only.
3. Restart a component under normal workload on staging. Check final answers, bookings, attempts and ledger records for loss or duplication. Retain an alert and responder receipt plus off-host restore results. Each defect needs impact, owner, decision and date. Retest affected tasks after a fix and regenerate the index.

## Bind evidence to the build

The deployment owner compares the running artifacts with the build registry using the [host image checks](CUTOVER_CHECKS.md) and records the actual values below. The service checks declared identities and hashes. It cannot discover a running image digest independently or establish whether a reviewer's observations are true. Keep review approval and deployment permissions separate. A hash is an integrity check. Retain the signed human review and original evidence in the release archive.

| Candidate field | API environment variable | Format |
| --- | --- | --- |
| git_sha | ENDOORA_GIT_SHA | Full 40-character lowercase Git SHA |
| api_digest | ENDOORA_API_DIGEST | sha256 prefix followed by a colon and 64 lowercase hex digits |
| web_digest | ENDOORA_WEB_DIGEST | Same format as the API digest |
| config_sha256 | ENDOORA_CONFIG_SHA256 | 64 lowercase hex digits for the reviewed configuration manifest, excluding the evidence pin and the identity fields themselves. Use secret version references. |
| assets_sha256 | ENDOORA_ASSETS_SHA256 | 64 lowercase hex digits for the immutable asset manifest |

From the configured API environment, obtain the exact candidate, scope and required names without changing state.

```sh
python manage.py shell -v 0 -c 'import json; from django.conf import settings; from production_launch.services.candidate_evidence import required_checks, runtime_scope; print(json.dumps(dict(candidate=settings.ENDOORA_CANDIDATE, scope=runtime_scope(), checks=required_checks()), ensure_ascii=False, indent=2))'
```

Save that JSON as `context.json` on the review workstation. Keep evidence outside the checkout. The optional helper below uses only the Python standard library. It creates pending reports and a blocked `review.json` in a new folder. Have the named reviewers record the actual outcomes and complete the review fields before assembly. Keep open issues in `blockers` until resolved.

```sh
python scripts/prepare-candidate-evidence.py init ../context.json ../review-candidate
# After testing and review
python scripts/prepare-candidate-evidence.py assemble ../context.json ../review-candidate
```

Assembly checks timezone offsets, build and review order, report timestamps, expiry and index size. It hashes the reports and writes a new `index.json` without overwriting an existing one. It neither sets the deployment pin nor grants approval. The API independently checks the required names, timestamps, hashes and active scope. Store working files separately from the approved directory. Only copy the final index and its referenced reports into the mount.

Use the exported list for the exact registration mode. There are 17 checks for an invitation candidate. A public candidate requires an eighteenth report, `pilot_cycle.json`. Its test date records the review of the earlier pilot against the proposed public build. Reference the actual pilot release and dates in its own fields. A local rehearsal cannot satisfy this check.

The API and offline assembler both validate the additional fields below. Start with a fresh export and pending templates. Store redacted observations or stable references to the supporting evidence. The reviewer must check the underlying records and agreed budgets. Field validation alone cannot establish that a measurement or approval is authentic.

| Report | Evidence required in the generated fields |
| --- | --- |
| Devices | Android on domestic mobile data, Safari on iOS, desktop keyboard and screen reader, cold and warm startup, media start and script or model transfer |
| Accessibility | Focus order, reflow and zoom, labels and contrast, captions, interrupted networking and microphone denial |
| Capacity | Traffic mix, per-route percentiles, resource metrics and post-restart reconciliation. Supply integer counts for forecast, buffer and observed peak concurrency, requests, errors and duration in seconds. Supply numerical p50, p95 and agreed maximum p95 in milliseconds. Enter the maximum error rate as a percentage, e.g. `0.5` for half a percent. |
| Alert delivery | Incident reference and responder receipt |
| Restore | Off-host receipt, restore outcome and evidence that restored deletions were reconciled |
| Pilot cycle for public release | Pilot release, dates, learning outcomes, support resolution, backup receipt, defect decisions, approved catalogue, rollback target and on-call coverage |

Prepare one UTF-8 JSON file per check, named `<check>.json` beside `index.json`. The seven `flow_*` names cover onboarding, placement, daily practice, marketplace, teacher work, IELTS and operations. The other ten are `role_matrix`, `privacy`, `support`, `catalogue`, `accessibility`, `devices`, `capacity`, `alert_delivery`, `restore` and `public_routes`.

- Each report must have `check`, the complete `candidate` object, `environment` equal to `staging`, `owner`, `tested_at`, `result` and `observations`. Record the actual outcome, measurements, exceptions and evidence reference. Only a reviewed `PASS` for every check can qualify. Limit each report to 1 MiB.
- The index must have the same `candidate`, exact `scope` from the API, `environment` equal to `staging`, a named `reviewer`, `blockers` as an array, `built_at`, `reviewed_at`, `expires_at` and `reports`. The last field maps every required check name without extension to the SHA-256 of its exact file bytes in lowercase hex. No additional check names. Limit the index to 128 KiB.
- Use ISO 8601 timestamps with offsets. Every test must occur between build and review. Review must already have occurred, the evidence must remain unexpired and the blocker list must be empty. Never clear real blockers to obtain a passing result.

After independent review, calculate the hash of the final index with `sha256sum index.json` or PowerShell `Get-FileHash -Algorithm SHA256 index.json` and convert to lowercase. Supply that value separately through `ENDOORA_RELEASE_INDEX_SHA256`. Set `ENDOORA_EVIDENCE_HOST_DIR` to the absolute path of a protected directory with regular, readable files. Use both Compose files consistently for the API. The second mounts the reviewed directory read-only at `/app/release-evidence`. Validate the resolved configuration without printing secrets.

```sh
docker compose -f infra/docker-compose.prod.yml -f infra/docker-compose.evidence.yml config --quiet
python manage.py verify_production_launch_readiness --diagnostics-only --json
python manage.py verify_production_launch_readiness --json
```

Run the management commands inside the configured API. The second command checks local service health. The last requires candidate eligibility and exits unsuccessfully if evidence is missing. Compare the reviewed index hash in the release record with the current result. An authorized administrator can then record conditional approval at `/operations/launch`. The API rechecks the hash and scope on submission. This step never deploys a build or opens sales. A changed build, policy, support schedule, feature scope, evidence file or expired review requires reassessment. Remove the pin during investigation and retain the old evidence for audit.
