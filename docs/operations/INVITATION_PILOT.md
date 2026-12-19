# Invitation pilot · Phase 9

**Hold real enrollment.** The product owner, release lead and support lead must first accept the [staging evidence](CANDIDATE_QUALIFICATION.md) for all offered features. Record the approved scope, cohort size based on measured capacity and staffed support hours, teaching dates, escalation contact and fallback release. Require separate approval for policies, community and any paid activity. Use synthetic identities until authorization.

## Configure and rehearse

1. Apply the accounts migration before rolling out the API and web changes. Keep registration closed during migration. Check each API replica and the proxy with a fresh browser.
2. Production defaults to `ENDOORA_REGISTRATION_MODE=closed`. Use `invite` only with the approved terms and privacy version pair, a unique `ENDOORA_PILOT_ID` of 1–64 ASCII letters, digits, underscores or hyphens, and a positive `ENDOORA_PILOT_LIMIT`. Use an opaque ID without personal data. Keep the ID and limit fixed for the cohort. An invalid cohort configuration in invite mode closes signup. Never use `public` to troubleshoot an invitation.
3. Recreate the API replicas and check `GET /backend/api/auth/register/` for the expected mode. Verify the Persian and English menus and registration forms in new sessions. With registration closed, a CSRF-valid signup must return 503. In invite mode, a missing, mismatched, expired, revoked or spent code must fail. Confirm registration, both policy records and the account survive a restart.
4. Signups are the only activity counted against the cohort. Existing accounts can still sign in. Restrict staging access separately. Check public content, classroom, sales and community settings independently. Confirm all settings match the reviewed release evidence. Requalify after changing the mode, cohort, limit, images or policy versions.

## Local rehearsals and live observations

Run the private pilot and recovery commands in [candidate qualification](CANDIDATE_QUALIFICATION.md) with disposable images. The admission and lesson check uses a synthetic support operator. The workload check uses two invited learners and a fixture teacher. It checks the [maintenance pause](MAINTENANCE.md), runs six rounds of exam saves with parallel audio and support reads, restarts services between rounds and verifies deadlines and final submission retries. In the same browser profile, sign out, practise as a guest and sign in as the other learner. Check that the second account opens a separate culture notebook. Sign back in as the first learner and confirm the original note and completed scenario. For a shared PC, explain the [browser storage limits](PRIVATE_PC_PREVIEW.md) before practice. Use the [rollback rehearsal](CUTOVER_CHECKS.md) with compatible previous images to check that both versions can read the same submissions. Treat a failure, a missing receipt or access to another learner’s work as a blocker. These small tests cannot set a real cohort size.

For the live teaching cycle, record the pilot release and dates first. Track invitations redeemed, placements completed, lessons attempted and saved, attendance for enabled classes, first audio start, requests resolved and open defects. Reconcile disputed results with the authoritative record. Vocabulary practice is browser-local and must be described separately from server-saved course lessons. Do not count a browser-local card as a durable course completion.

The public candidate must include the reviewed `pilot_cycle.json` alongside the 17 staging checks. Record the decision for each unresolved issue and every held feature. Require named approval before advertising any expansion beyond the pilot.

## Operate a seat

Use a private interactive terminal inside the configured API. The commands below illustrate separate actions. Run the issue command only for an authorized participant. Do not capture terminal output in logs.

```sh
python manage.py pilot_seat status
python manage.py pilot_seat issue --seat 1 --role learner --hours 24
```

Choose one previously unused number from 1 through the limit. Use `learner` or `teacher` and an expiry of 1–720 hours. Enter the recipient email at the hidden prompt. The command displays the code once and sends nothing. Use an approved private delivery channel and include the assigned role, expiry, scope and support hours. Never place the code in URLs, tickets or evidence. The address and role must match the registration. Coordinate secret rotation because the recipient digest depends on the Django secret.

To withdraw an unused invitation, run `python manage.py pilot_seat revoke --seat 1`. Revocation and expiry keep the seat allocated. Never recycle a cohort ID or raise the limit to bypass a lost code. Status reports counts for the configured cohort. It does not reveal recipients.

For backup and restore testing, follow the [access register procedure](CUTOVER_CHECKS.md). Verify both withdrawn and redeemed invitations so an old copy cannot reopen seats.

## Pause or finish

For an admission failure or unexpected access, set the mode to `closed`, retain the cohort ID, recreate all API replicas and recheck the mode and signup refusal. Revoke outstanding codes before reopening if they should remain invalid. Closing signup leaves existing sessions and learning records intact. Follow [maintenance and recovery](MAINTENANCE.md) if the incident affects active learners.

Observe one full teaching cycle. Compare participant reports with persisted placement results, lesson saves, first audio playback, enabled classroom attendance and support resolution. Investigate lost work, repeated entry failures and payment discrepancies before expanding. Verify scheduled backup receipt off host and a restore. Retain redacted findings and dated decisions with owners.

Freeze the approved catalogue, commit, image digests, configuration, policy versions, rollback target and on-call rota. Rehearse fixes and repeat the affected journeys and core smoke. List every deferred feature with its owner and next acceptance date. Public registration needs a separate decision and fresh evidence for the public configuration. Keep Phase 10 on hold until that review passes.
