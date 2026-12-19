# Community moderation and appeals

Keep `ENDOORA_COMMUNITY_CLOSED=1` for public deployments until staging checks and staffing are signed off. Opening the private test stack does not change that default. Existing environment files can override it.

## Prepare the release

1. Back up the intended database. Apply `python manage.py migrate` including `moderation.0002_review_appeals` before updating the application. Keep existing report and audit records intact on rollback.
2. Use distinct active staff accounts in the **Endoora Moderator** group. Staff administrators and superusers also have review access. General staff, support and editor status alone do not grant review access. Confirm a second eligible person is on duty for appeals.
3. Name the person watching the pending queue, the backup reviewer and the escalation contact. Confirm operating hours and approved wording for author decisions. Check the earliest deadlines first. The displayed deadlines are internal review targets. There is no automatic alert or email notification in this workflow.
4. For the local rehearsal, run `python -u scripts/check-community-review.py --api-image endoora-release-smoke-api --web-image endoora-release-smoke-web` from the repository root with local Docker, Playwright and Chromium. Only this disposable stack opts into community posting. Use `scripts/check-support-queue.py` with the same image arguments for the closed state.

## Process a report

- At `/community` a signed-in reader can open the controls beneath another person's post or comment. Choose a reason, add context if needed and send the report before blocking. The receipt contains the report identifier and status. A repeated submission from that reader for the same reason while review is pending reuses the report.
- Blocking hides each account's content from the other signed-in account. It cannot make a public post private for signed-out visitors. The community controls list the people the reader has blocked and offer an unblock action.
- At `/operations/moderation` select **گزارش‌ها**. The queue shows up to 50 eligible pending reports in deadline order. Review the saved copy and the reader's explanation privately. Keep personal information out of free text. Record a reason and choose either dismissal or removal. The decision, visibility change and audit entry save together. If the target changed, refresh and check the latest state. Never re-publish changed or author-deleted content just to close a report.
- A removed post disappears from the public feed, direct access and search. A removed comment disappears from the post and the comment list. In the learner interface, a rejection of the report leaves the content in place. Blocking remains independent of moderation.
- If an eligible post was already removed under another report, check history and dismiss duplicate reports with a private explanation. The current workflow does not support warnings, suspensions, editing another person’s content or account sanctions.

## Review an appeal

1. The author opens **تصمیم‌های نظارت و اعتراض** at `/community` while signed in. The author can submit one appeal per removal. Staff notes and reporter identity are excluded. This history remains available during a publication pause.
2. A different authorized moderator opens **اعتراض‌ها**. The original reviewer, reporter and author cannot decide the appeal. Read the original copy, staff reason and appeal. Supply a separate explanation suitable for the author. Do not copy private details into it.
3. Choose **لغو حذف و بازگردانی** to restore the unchanged content or **تأیید حذف** to uphold removal. An existing block, restricted audience, hidden parent or closed community still limits visibility. The author can refresh the decision history for the result.
4. Verify the removal, appeal and outcome in the protected audit history. Escalate overdue reviews, missing evidence and disputed cases to the designated lead. Confirm the retention period and deletion handling for snapshots and appeal records before public launch.

## Stop or roll back

Set `ENDOORA_COMMUNITY_CLOSED=1`, recreate API services and verify that posts return 404, public search omits community entries, new reports are refused and existing users can still access support. Review open cases and appeals with the duty team. Keep the database migration applied when rolling back web code so that review history is retained.
