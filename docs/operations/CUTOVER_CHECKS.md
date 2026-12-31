# Endoora launch and recovery checks

**Current decision — hold.** The local drills use invented learner accounts and private databases. No real launch, rollout or external delivery occurs. A successful command reports only what it inspected. The release lead still records the decision.

For private practice on this computer, use the [PC preview](PRIVATE_PC_PREVIEW.md). Its generated secrets, certificate and local backups stay on this machine. Keep test results separate from candidate approval.

## Before the pilot or public launch

A day before the planned change, record the exact application revision, web and API images, configuration, policy versions and content list. Confirm the previous working images and database compatibility. Rehearse switching back on staging. Prepare a forward fix if the new schema cannot safely run the previous application. Check certificates, DNS, caches, the support rota in Tehran time and who can pause registration, sales and uploads.

Complete [candidate qualification](CANDIDATE_QUALIFICATION.md) and record the conditional approval against the reviewed index. Use the invitation configuration for the pilot. Public admission needs its own evidence, including the real teaching cycle. Do not enable live signup to run a test. Run the proposed configuration in an isolated process without routing traffic to it. It must see the relevant database, storage, cache and approved read-only evidence mount.

An hour before the change, verify the new backup at its actual destination. Confirm receipt of a test alert by the person on duty. Obtain the allowed backup age and change duration from the approved plan. The command below uses minutes and lowercase hashes from separate reviewed receipts.

```sh
python manage.py check_cutover \
  --mode "$RELEASE_MODE" \
  --index-sha256 "$REVIEWED_INDEX_SHA256" \
  --archive-sha256 "$VERIFIED_ARCHIVE_SHA256" \
  --max-backup-age-minutes "$MAX_BACKUP_AGE_MINUTES" \
  --window-minutes "$CHANGE_WINDOW_MINUTES"
```

Use `invite` or `public` for the mode. The window starts when the command runs. Repeat immediately before the change and after delays. Preserve the JSON output and exit status. Run the normal diagnostic checks to troubleshoot underlying readiness failures. The diagnostic service writes and removes temporary cache and storage probes.

| Result | Required action |
| --- | --- |
| Nonzero exit, missing output or `HOLD` | Stop. Resolve the cause and rerun. Do not cancel bookings, mark payments paid, remove jobs or change learner records to force a pass. |
| `CHECKS_PASSED` with exit zero | The inspected records passed at the reported time. Match actual images and configuration to the evidence and confirm the remaining external checks before the authorized change. |

The command checks the effective signup mode, current evidence and its expiry through the window, current conditional sign-off and the operator’s present authorization. It compares the newest full restic backup record with the supplied archive checksum and age limit. A newer failed or pending backup prevents falling back to an older success.

The counts cover initiated or pending payments, bookings and scheduled teacher sessions overlapping the window, unsubmitted exams, unfinished full IELTS mocks (including overdue sections), legacy IELTS sessions, live placements, assignments in progress, queued or processing data exports and scheduled account closures due before the window ends. Open support tickets are reported for handover. Review real-time classroom connections, external queues, worker health, provider callbacks, storage availability and alert destinations independently. The query is a point-in-time observation. New work can arrive afterwards.

## Verify the exact application images

The base Compose file supports building from a checkout. For a reviewed release, apply [the release overlay](../../infra/docker-compose.release.yml) last. It removes the application build steps and uses the reviewed API digest for the API, password login replicas and scheduled worker. It requires the exact API and web images to be present on the host. The database, cache and gateway still use the base configuration. Record and review those images separately.

The base stack starts one API and two password login replicas. For two of each, pass `--scale api=2 --scale login=2` to Compose `up` after migrations. Keep the same files, project and scale flags on subsequent updates. The login defaults are controlled by `ENDOORA_LOGIN_REPLICAS`, `ENDOORA_LOGIN_WORKERS`, `ENDOORA_LOGIN_THREADS`, `ENDOORA_LOGIN_CPUS` and `ENDOORA_LOGIN_MEMORY`. Budget CPU and database connections for all replicas. Check both public login paths through Nginx and confirm the resulting session can load the learner profile and games. The HA overlay has its own API topology.

### Password login bursts

The default login pool on an eight-vCPU host uses two replicas, each with two workers, two threads per worker and a three-CPU ceiling. `ENDOORA_LOGIN_CPU_SHARES` defaults to 512 per replica to give other work higher relative weight during contention. Shares do not reserve CPU. Recheck CPU throttling, active game latency and PgBouncer client wait times on each target host.

One Nginx gateway shares the login budget across both URL aliases and all its workers. The existing per-IP controls apply first. The additional zone in `infra/nginx/nginx.conf` admits a short burst and paces excess requests before proxying. Excess beyond the configured burst receives HTTP 429. Password POSTs must never be automatically retried. Keep the 75-second upstream deadline separate from the time spent waiting at the gateway.

Before enabling this profile, verify that client, load balancer and CDN timeouts cover the queue plus processing and that the one-use challenge will remain valid. Check the maximum scheduled wait using `(burst - delay) / rate` in seconds. Multiple gateways multiply the aggregate rate. Tune the rate against measured sustained throughput of the entire login pool, then repeat the [isolated game benchmark](../skills-games-integration.md). Reduce the queue depth if the end-to-end wait budget is shorter. Keep password verification, proof, CSRF and per-IP limits intact.

On the intended Docker host, stage the reviewed registry images by digest. Set `ENDOORA_API_REPOSITORY` and `ENDOORA_WEB_REPOSITORY` to the registry paths without tags or digests. Use the same `ENDOORA_API_DIGEST` and `ENDOORA_WEB_DIGEST` as the reviewed index. Preserve the previous working pair. Keep the separately approved index hash outside the evidence directory.

```sh
python scripts/check_release_images.py \
  --index "$ENDOORA_EVIDENCE_HOST_DIR/index.json" --index-sha256 "$REVIEWED_INDEX_SHA256" \
  --api-repository "$ENDOORA_API_REPOSITORY" --web-repository "$ENDOORA_WEB_REPOSITORY"
```

This checks local image availability and resolves the declared registry digests to Docker image IDs. It does not validate all reports or authorize deployment. The web health check requires a successful response from both its own health route and the maintenance status route through Django. Either a paused or an open response is valid. Unknown status blocks readiness. Repeat the command with `--running` after the switch. It uses the project label on `endoora-prod-web` to check all base-stack API and login replicas alongside web and worker. Verify desired replica counts separately using `docker compose ps`. Hold the release for missing replicas, health failures or image mismatches. Verify actual job completion and alert delivery separately. Do not mount the Docker socket inside the application.

## When the old application cannot save against the new schema

Run the existing recovery drill with the exact local API image on an isolated build host.

```sh
python scripts/check-pilot-recovery.py --api-image "$LOCAL_API_IMAGE"
```

The drill restores a synthetic learner on a disposable second PostgreSQL server. It introduces a required field with no default, writes a value that the old application does not know about and checks that an incompatible lesson save fails without a partial record. It then sets a compatible default with a short lock timeout, retries the save once and verifies that both scores and the newer field value survive. Only the disposable restore receives the test schema. This illustrates one failure mode. It is not a migration for a real deployment.

The recovery rehearsal also backs up two synthetic practice files to its temporary encrypted repository. It checks a separate restore against both file hashes and verifies that a later edit in the source directory survives. It has no access to real uploads. Verify the real storage provider, retention, permissions and an independent restore separately.

For an actual incompatible change, pause affected writes, capture current records and identify the specific failing operation. Preserve new data. Rehearse a reviewed repair on a quarantined copy, including lock duration, old and new clients, idempotent retry and record counts. Stop if records disagree or locks exceed the approved window. Record the migration and its owner before any live application. Recheck the affected operation and reconcile failed attempts before resuming.

## Keep open tabs working across releases

An already open tab can request an older script after a switch. On a private build host, prepare the scripts, styles and Next.js manifests that occur in just one of the two reviewed builds. Use a new directory outside the checkout. Supply the actual repository and digest for the previous release as well.

```sh
python scripts/rollback_assets.py \
  --web-image "$ENDOORA_WEB_REPOSITORY@$ENDOORA_WEB_DIGEST" \
  --previous-web-image "$PREVIOUS_WEB_IMAGE" --output "$ENDOORA_ROLLBACK_ASSETS_DIR"

docker compose -f infra/docker-compose.prod.yml -f infra/docker-compose.evidence.yml \
  -f infra/docker-compose.assets.yml -f infra/docker-compose.release.yml config --quiet
```

Use the same files in that order for the reviewed deployment plan. If an optional search overlay is needed, apply it before the release overlay and ensure the reviewed API image contains those dependencies. Keep the asset directory read-only and use an absolute path on the gateway host. Record the bundle checksum and both image IDs. Rehearse the gateway mount before replacing either application container. The gateway asks the current web build first and uses the retained file only after HTTP 404. A missing file stays missing. A web outage, incompatible API, other media, fonts and files from a third build require separate handling.

Only use two releases whose browser code is still approved for public access. If either contains withdrawn content or unsafe code, omit the asset overlay, remove the old mount and arrange a controlled reload after preserving learner work. Never use a general backup directory for this mount. The helper excludes source maps and stops if a shared immutable path contains different bytes.

## Rehearse a rollback without restoring data

Use the actual candidate and compatible previous application images already present on a local Docker engine. The rehearsal uses synthetic learners and disposable databases. It has no remote target option.

```sh
python -u scripts/check-pilot-workload.py \
  --api-image "$CANDIDATE_API_IMAGE" --web-image "$CANDIDATE_WEB_IMAGE" \
  --previous-api-image "$PREVIOUS_API_IMAGE" --previous-web-image "$PREVIOUS_WEB_IMAGE"
```

1. Check that maintenance blocks a new exam and placement test. Reopen for two invited learners, pause again and verify that their saved answers, ownership and deadlines survive a restart. Submit each exam and repeat the request to verify the original receipt.
2. Only after both submissions, switch the web and API containers to their previous images. Verify both running image IDs, pending migrations check, gateway health, maintenance state and the two receipts. Check the original tab can fetch each differing script and style with the expected checksum. Open the maintenance screen in a fresh tab as well. Create a support case on the older API.
3. Switch back to the candidate. Verify the same records again and check that only the correct learner sees the support case. Keep all four image IDs in the rehearsal record. Omitting the previous web image tests only the API switch. Omitting both previous images runs the standard pause and restart test.

This test preserves the database schema and cache. It uses no production workers or production storage. The migration check detects unapplied migrations known to each image. Review schema compatibility separately, including changes unknown to older code. The earlier API may have narrower pause controls. Keep new traffic blocked independently while switching. A failed compatibility test requires a different approved rollback target or a rehearsed forward fix. Repeat with the exact release images, web assets, workers and alert destinations in staging.

## If a backup has to be restored

Restoring a database can undo newer account closures, cancellations and invitation decisions. The privacy owner needs a separately protected record of those changes. A rollback of application code does not by itself require a database restore.

1. On the authoritative source, take and verify a full [repository backup](POSTGRES_REPOSITORY_RECOVERY.md). Capture the following register against that archive. Keep it current as decisions happen. Refresh it after admissions and account changes stop, before an intentional restore. Use a fresh private file path every time.
2. Store the file away from the source host under restricted access. Preserve its SHA-256, capture time, archive SHA-256 and counts independently. The register contains account and request IDs, invitation hashes and fingerprints of scheduled deletions. Retain the authoritative request details separately so the privacy owner can reconstruct a missing schedule. Keep it out of Git, tickets, screenshots and public reports. A checksum by itself cannot prove who approved a file.
3. Restore the exact verified archive into an isolated target. Check its bytes against the archived checksum. Keep workers, outbound deliveries and public access disabled. Set registration to `closed` and use a separate cache. Never export the comparison register from the restored database.
4. Run verification on the **restored** system. Reconcile failures from authoritative records, invalidate restored login sessions and outstanding codes, review media and reset links, and run verification again. A missing or stale register, an unexplained missing account or an incomplete external record requires review. The command never performs corrections.

```sh
# On the authoritative source only
python manage.py export_recovery_register \
  --archive-sha256 "$VERIFIED_ARCHIVE_SHA256" --output "$NEW_PRIVATE_REGISTER"

# On the quarantined restore only
python manage.py verify_restored_access \
  --archive-sha256 "$VERIFIED_ARCHIVE_SHA256" \
  --register "$PROTECTED_REGISTER_COPY" --register-sha256 "$REVIEWED_REGISTER_SHA256"
```

The export reads recorded closures, erasure audits, pending and cancelled deletion requests and revoked or redeemed seats. Each pending request is compared using its ID, account and due time in UTC. A missing, additional or rescheduled deletion blocks reopening. It refuses to overwrite an existing file. It captures one moment in time. Verify any changes since capture against the separate operating records. Both tools limit the register to 8 MiB. Larger registers require a reviewed recovery plan. Verification checks closure markers, pending deletions and export requests for those accounts, cancelled requests, spent or withdrawn invitations, active database sessions and unexpired login or verification codes. It cannot certify the completeness of the source records, third-party deletions or physical file removal. Complete the [privacy review](PRIVACY_RELEASE.md) and financial reconciliation before reopening.

## Launch day and the next three days

Use the [first 72 hours procedure](FIRST_72_HOURS.md) for worker health, cumulative record checks, gateway error counts and the release decision.

- At the change, run the rehearsed migrations once. Verify all replicas and workers and check the site from outside the server. Save and reopen a lesson, play audio and have a support case answered. If sales are approved, finance must reconcile a controlled payment with its ledger and entitlement.
- After one hour and one day, reconcile signups, OTP delivery, exam submissions, lesson saves, support backlog, payment callbacks, exceptions and service load. Check the first scheduled backup, off-host receipt and restore sample.
- After three days, record whether to expand, hold or roll back. Name the decision owner, remaining defects and next review time. For data exposure, missing saves or duplicate charges, pause affected work, preserve evidence and follow [incident response](INCIDENT_RESPONSE_RUNBOOKS.md). Protect new writes during rollback or a forward fix.

## Local rehearsal

```sh
python -u scripts/check-pilot-recovery.py --api-image endoora-release-smoke-api
```

This creates two disposable PostgreSQL servers on an internal Docker network and an encrypted local restic repository. No production database, external repository, mounted directory or public port is used. Test records and credentials are discarded with the containers. The drill checks both the initial refusal and the corrected state. It does not establish off-host recoverability.
