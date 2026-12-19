# Phase 7 privacy release checks

Keep registration paused until both language versions and retention decisions have named approval. The policy endpoint at `/backend/api/privacy/policy/` reports the configured IDs. Its active version stays empty until the registration check accepts the configured pair. A preference save records a version and does not grant agreement to the registration texts. Older preference rows retain their previous version until updated.

## What the release handles

The table records engineering behavior and remaining decisions. Confirm access against production role assignments. Check the actual storage, routing, vendor contracts and backup retention before publishing policy language.

| Data and purpose | Access and processing | Retention and closure |
| --- | --- | --- |
| Account, learner and teacher profiles, consent and sign-in | Account owner and scoped operators. Confirm the configured email or SMS provider. | Closure disables login, replaces email, clears phone, profile details and verification flags, disables optional preferences and removes linked OTPs. Consent and audit records remain. |
| Invitation pilot admission | API operators issue codes for a role and email. The invitation row stores a keyed email digest, code digest, cohort, seat, role and timestamps. Treat these as linkable records. | Expiry and revocation prevent use. Account closure leaves the invitation row intact. No automatic purge exists. Approve a retention period and disposal process before enrolling real participants. |
| Attendance and connected time | Teaching staff use class records for attendance. Check the deployed classroom relay and roster permissions. | No attendance sweep in account cleanup. Approve retention and review the teacher override history. |
| Payments, bookings and subscriptions | Customer, authorized finance reviewer and configured gateway. An assigned agent can inspect only a linked payment status and update time. | Financial records remain. Obtain a retention decision. The general sweep has no seven-year ledger purge. |
| Voice Lab audio and transcripts | Learner, private storage and local transcription when installed. Check browser speech services separately. | Immediate, seven-day, thirty-day and keep options exist. Expiry deletes audio and retains transcripts. Account closure also clears Voice Lab transcript and session fields. Verify IELTS audio separately. |
| Writing, AI submissions and sync | Owner and explicitly authorized reviewers. Check each provider and model deployment. Assigned support can check a linked draft’s version, state and timestamp. | The draft command covers archived offline drafts and old sync telemetry. Active drafts, writing analyses and AI submissions need separate decisions. |
| Proctoring events and exam work | Submission owner and authorized exam staff. Review event visibility and any school recipient. | Submission-linked data persists through deactivation. Approve a lifecycle for events, answers and scores. |
| Student dossiers, assignments and progress | Learner and authorized educators by enrollment. Verify school access and any guardian process before opening. | Class history and dossier records remain. Document school handoff and erasure rules. |
| Tickets, moderation and appeals | Requester, duty agents and designated reviewers. Private notes remain staff-only. | Closure unlinks diagnostic records and releases staff assignments. Messages, reports and decisions need approved retention and redaction rules. |

## Stage with disposable accounts

1. Apply the migrations including `support.0003_ticket_record`. Run `scripts/check-support-queue.py` as described in [the support procedure](SUPPORT_QUEUE.md) on a disposable local stack. Its synthetic time changes must stay isolated.
2. In **داده‌های من** at `/account?tab=data`, refuse optional processing. Verify all three flags after reload. Authenticated product analytics should discard the next event. Confirm marketing and training integrations separately before enabling them.
3. Download JSON, confirm ownership, privacy choices and the public support conversation. Check the absence of other users and staff notes. Export links require the same authenticated owner, expire after 48 hours and regenerate current data on download. Use the checksum inside that download. The export is a subset and excludes raw recordings, complete coursework, proctoring logs and full messaging history outside support. Plan reviewed delivery of outstanding categories.
4. Schedule with `DELETE`, cancel with `KEEP`, refresh and check the latest state. Schedule again on an isolated test account. Verify preview counts, then verify the worker rejects both old sessions after completion. Check the audit entry and ensure a second sweep leaves the account alone.
5. Check administrator access and refusal for support, teaching and editing staff. Only an active superuser or staff administrator can use privacy operations. The API requires a JSON boolean for `dry_run`. A false value executes cleanup.

## Scheduling and recovery

Run these previews in the API environment before approving the jobs.

```sh
python manage.py purge_expired_data --dry-run
python manage.py purge_stale_drafts --days 60 --dry-run
```

After owner approval, schedule the same commands without `--dry-run` using the approved interval and archive threshold. Record job identity, execution times and counts. Alert on failures, missed runs, expired audio that remains, and unexpected volume changes. The draft command is separate. Neither preview installs a scheduler. Verify the oldest overdue request and the latest successful job on staging.

Follow the [register export and verification steps](CUTOVER_CHECKS.md). Before restoring access after a backup restore, keep the restored system isolated and outbound deliveries disabled. Compare the snapshot timestamp with an independently protected register of completed closures and cancellations. Reapply confirmed changes by internal ID, invalidate restored sessions and links, reconcile private media and derived copies, and verify retained financial records. Obtain privacy-owner review of the reconciliation before reopening. A missing register, missing provider evidence or unresolved deletion scope blocks release.

## Repeating the isolated PostgreSQL tests

Use a disposable database and a separate internal Docker network. The API test process needs `DJANGO_SETTINGS_MODULE=endoora_api.settings.test`, `ENDOORA_ENV=test`, `ENDOORA_TEST_DATABASE=postgres`, and the test database connection settings. Set `ENDOORA_BACKUP_STORAGE_PATH=/app/vault/backups` as in production Compose. Leave the directory inside the disposable container and keep real backup volumes disconnected. An unset path points inside the read-only application tree.

The offline URL validation test checks whether the example domain resolves to a public address. On an internal network without DNS, supply a test-only hosts entry for `example.com` with a public IPv4 address. The 13 December run used `93.184.216.34` as a fixture with external traffic disabled. Keep this mapping out of production. Run `python manage.py test --noinput` from the image's API working directory. Test results do not verify external DNS, payment settlement, SMS delivery or remote backup recovery.
