# Endoora · First 72 hours after a release

**Current status — hold.** No production release or observation period has started. These instructions support the release lead’s decision. A test account or a locally generated report cannot provide live approval.

## At the switch

1. Use the [pre-change checks](CUTOVER_CHECKS.md). Keep a copy of the signed scope, build identities, configuration, migration record, backup checksum and the exact instant the approved release began serving its cohort. Record this as `STARTED_AT` in ISO 8601 with a UTC offset, including seconds. Use the same timestamp and approved index checksum throughout. After any version change, preserve the earlier report and start a separate record.
2. Confirm certificate, hostname, DNS and HTTPS externally. Verify the running images and health of each replica and the worker. From outside the host, use an approved account to sign in, play audio, save and reopen a lesson and get a support reply. Confirm the login code arrived. Keep request identifiers in restricted incident records only.
3. Confirm an on-call person receives a test alert. If sales are open, have finance trace the approved test purchase through callback, provider statement, internal records and the purchased access. Keep sales closed without that approval.
4. Save the first verified scheduled backup receipt. Match it to the independent destination and perform a restore sample on an isolated host. Review [recovery and privacy](POSTGRES_REPOSITORY_RECOVERY.md) before any use of restored data.

After the approved switch, run this from a separate network using the approved HTTPS origin and the intended admission mode. The origin must contain only the scheme, hostname and optional port. Use `closed` for pre-opening checks after maintenance has ended, `invite` for the pilot or `public` for an authorized public release.

```sh
python scripts/check_launch_site.py --origin "$APPROVED_ORIGIN" --mode "$RELEASE_MODE"
```

This checks normal TLS certificate validation, web health, API database and cache readiness, both maintenance routes, the effective registration mode and the beginning of a listening file. It uses only GET requests and rejects redirects. Actual audio playback, external DNS checks across networks, signed-in operations and human support still require separate evidence.

## Worker readiness

The worker runs cleanup, scheduled closures, overdue mock settlement and analytics hourly. Its first cycle and subsequent daily backups require an encrypted repository read-back. The health receipt lives only in the worker container’s temporary filesystem. A restart must produce a new one. The worker keeps running if a task fails so other tasks and the next retry can proceed. A one-cycle run returns an error after a failed task.

The container probe allows 65 minutes between successful hourly cycles and 25 hours 5 minutes since the last successful backup cycle began. These are local defaults for detecting a stuck process. Use the approved recovery objective for the release report. Monitor unhealthy containers separately and route failures to the on-call person. A health check alone sends no notification. Do not start a second worker or trigger a purge as a diagnostic.

## At one hour, one day and three days

Run the following inside the deployed API container after each checkpoint. Set `CHECKPOINT_HOURS` to `1`, `24` or `72`. Use the actual approval and launch values. The command refuses premature reports and a mismatched release checksum.

```sh
python manage.py review_launch_window \
  --started-at "$STARTED_AT" --checkpoint-hours "$CHECKPOINT_HOURS" \
  --index-sha256 "$REVIEWED_INDEX_SHA256" \
  --max-backup-age-minutes "$MAX_BACKUP_AGE_MINUTES"
```

Preserve stdout, stderr and the exit code separately. The report reads a consistent PostgreSQL snapshot and aggregates from the launch instant through the observation time. A late report includes the extra time. Do not add cumulative reports together. In-progress work and open tickets reflect current state. `HOLD`, a nonzero exit, incomplete inputs or missing output stop expansion. `REVIEW_REQUIRED` means the operator still needs the checks below. No command issues approvals or changes customer records.

| Evidence | What the operator must confirm |
| --- | --- |
| Registration and login | Compare gateway errors with recorded registration consent pairs. Accounts with neither consent cannot be identified from consent rows alone. Compare code requests and consumption with actual SMS or email receipts. Purges can reduce historical counts. |
| Lessons, exams and support | Check retries, unanswered tickets and active timers. Confirm sampled answers and completion receipts with the right learners. A successful HTTP status alone cannot prove that every save survived. |
| Payments | Check live receipts, repeated references, wallet deposits, booking escrow, subscription grants and subscription refunds. Run [payment reconciliation](PAYMENT_REVIEW.md) with the actual statement and separately investigate pending payments, reversals and unmatched fees. Sandbox records are counted separately. |
| System health | Confirm database and cache readiness, worker state, failed jobs, service exceptions, alert delivery, media availability and resource usage. Compare traffic with the approved staging workload and support coverage. |
| Recovery | Review every failed backup. The database report checks the newest full restic record labelled as a scheduled worker backup since launch. Match it independently with off-host storage, checksum and restore evidence. |

## Reading the monitoring page

Visit `/operations/monitoring` with an authorized operations account. The dashboard samples at most 150 completed requests from the last five minutes in **one API process**. A refresh can reach another process. The sample reports processing time and the fraction of HTTP 5xx responses. It excludes time spent reaching the server. An empty sample means no recent data in that process. The database and Redis labels reflect connection probes only. Confirm worker readiness in the worker container. Use the combined gateway logs and independent monitors for traffic, availability and launch decisions.

The command `python manage.py check_system_health --json` runs in its own process. Expect an empty request sample there. It reports connection checks and recorded alerts without inventing uptime, thresholds, queue sizes or infrastructure details. A clean sample cannot authorize expansion.

The local browser rehearsal in [candidate qualification](CANDIDATE_QUALIFICATION.md) uses a temporary administrator to generate and acknowledge a labelled drill alert. Acknowledgement records receipt in the application. It neither resolves the incident nor confirms delivery to the real on-call person. Validate external delivery separately before deployment.

## Gateway traffic

The Nginx access stream groups selected requests by operation and method. The new JSON events omit raw paths, query strings, IP addresses, referrers and browser identifiers. Keep other logs private. Application, gateway error and provider logs have separate controls. Update collectors that expect the old access format before switching. Keep all access events from every replica with no overlap. Use a protected export of just these JSON lines, without Docker prefixes, startup messages or error logs.

```sh
python scripts/launch_traffic.py --start "$STARTED_AT" --end "$OBSERVED_UNTIL" < access.jsonl
```

Use a timezone offset on both timestamps. The end is exclusive and Nginx timestamps are in whole seconds. The summary distinguishes registrations, login, code requests and verification, lesson completion, exam saves and submissions, payment verification and support. Requests include retries. Counts for 429, 499 and 503 are subsets of the broader error counts. Static locations with access logging disabled do not contribute. The command holds on invalid input lines, empty windows or server errors. Review maintenance-related 503s, client errors and gaps against the original incident timeline. Never remove failed requests to obtain a clean report.

## Decision record

At every checkpoint record the actual time in Tehran, evidence references, open issues with owners, the next review time and the release lead’s name. At 72 hours choose whether to expand, hold, roll back or deploy a reviewed fix. Keep expansion within proven capacity. For data exposure, lost work or duplicate charges, pause affected work immediately and use [incident response](INCIDENT_RESPONSE_RUNBOOKS.md). Protect new writes and preserve the original database. Restoring an older backup is a separate recovery decision.
