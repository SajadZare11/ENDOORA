# Pause new work and reopen Endoora

Use this procedure for changes that allow active learners and payment callbacks to continue. For an outage or migration requiring all writes to stop, arrange a separate traffic and worker shutdown. The pause depends on the database and running application services.

## Before the change

1. Record the incident or change reference, person responsible, planned interval and recovery decision in the operations log. Confirm the database and both application services are healthy.
2. Review active exams, existing bookings and pending payments. Timers on open exams, IELTS mocks, placement tests and timed assignments continue to run. Keep support available. Do not restart services during an active exam unless the incident requires it.
3. Sign in at `/operations/maintenance` and check the current status. The operator control requires an active staff administrator or superuser. Changing the state also requires a configured administrator PIN. Anyone can read the enabled state at `/api/public/maintenance`. Keep the PIN out of URLs, logs, screenshots and incident records. If the pause is already active, contact its owner before changing anything.

## Pause and verify

1. Enter the PIN and choose **شروع تعمیرات**. Wait for the saved message and confirm the status after reloading. After a timeout read the status again before retrying.
2. In a second private browser open the homepage. Confirm the bilingual notice, sign-in, support and resume links. Check `/api/public/maintenance` for `isEnabled: true`. The Next.js proxy redirects fresh visits to `/`, `/en`, `/auth/register`, `/pricing` and `/checkout` to `/maintenance`. Already open tabs can continue to display older content.
3. The API temporarily refuses registration, new marketplace bookings, offer acceptance, checkout initiation and new online exams, full IELTS mocks, placement tests and assignment attempts. These attempts receive HTTP 503 with code `maintenance` and `Retry-After: 60`. A retry after one minute may still be refused. Check booking and payment status before repeating any request.
4. Sign-in, support, existing bookings, assessment resumes, saves, submissions and payment verification remain available. Learners can return via their original exam link, the assignment list, the placement test or the IELTS page. Reopening a valid attempt preserves its original deadline. Expired or exhausted attempts remain subject to normal restrictions. Monitor failures in these flows. Do not ask a learner returning from a payment gateway to pay again before reconciliation.

## Confirm active work has finished

Use the [launch checks](CUTOVER_CHECKS.md) before switching versions. Monitor unfinished IELTS mocks separately from older IELTS sessions. An overdue section can still have saved answers that need processing. Let the normal finalization workflow finish and investigate stalled attempts before proceeding. Keep the pause in place across restarts and confirm it on every replica. A request already in flight when the switch changed may still finish. Recheck counts after traffic drains.

## Reopen

Choose **پایان تعمیرات** with the PIN. Check `isEnabled: false`, the homepage and sign-in from the second session. Use **بررسی دوباره / Check again** on the notice or allow about 30 seconds for its refresh. Review the two changes in the audit history under `maintenance_mode`. Record when the site reopened, any pending payments and any learners needing help.

## When the panel is unavailable

From the authorized API container connected to the intended database, read status first. For a change replace the example reference with the incident ID. Run only the command for the action you intend.

```sh
python manage.py set_maintenance_mode status
python manage.py set_maintenance_mode on --reason CHANGE-123
python manage.py set_maintenance_mode off --reason CHANGE-123
```

The console and panel use the same database flag. A state change and its audit event commit together. A repeated request for the same state creates no duplicate event. The console records the reason and CLI origin. Record the operator separately in the incident log. Recheck the public status after every change. Older saved incident instructions may refer to a read-only switch. Use the commands above for this version.

If status cannot be confirmed, treat it as unknown. The public status route returns 503 when the backend lookup fails and the page proxy lets requests proceed when it cannot read the switch. The database-dependent actions can still fail. Restore backend health and check status again before resuming work. This switch cannot enforce a freeze during a database outage.

## Local release check

With local Docker, the two built images, Python, Playwright and Chromium installed, run from the repository root.

```sh
python -u scripts/check-maintenance.py --api-image endoora-release-smoke-api --web-image endoora-release-smoke-web
```

The script creates a temporary database, an administrator with a temporary PIN, two browser sessions and a separate API process. It checks the pause across a restart, recovery by console and the [staff route inventory](ADMIN_CAPABILITIES.md). It uses a loopback HTTPS gateway. Repeat the operator checks on staging with the actual host, roles and monitoring before scheduling a live change.
