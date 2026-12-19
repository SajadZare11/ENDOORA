# Support queue and learner history

The learner opens `/support`. The operator opens `/operations/support`. The old `/api/admin/support` preview stays disabled. Apply migrations through `support.0003_ticket_record` before enabling the updated services. Existing tickets start unassigned. Preserve assignment records on rollback and restore a compatible application version before reopening staff access.

## Publish coverage

The support lead must confirm a duty roster and a public escalation mailbox. Configure `ENDOORA_SUPPORT_HOURS` with days, hours and time zone (up to 255 characters) and `ENDOORA_SUPPORT_ESCALATION_EMAIL` with the monitored mailbox on every API replica. These two values are public. Never supply personal details or an internal incident address. With missing or invalid configuration the coverage endpoint returns no schedule and candidate approval remains blocked.

Check `/backend/api/support/coverage/` and the visible mail link at `/support` after deploying the settings. Confirm a test ticket reaches an on-duty person and an overdue ticket reaches the escalation owner. Retain the receipt and response time privately. Recheck the release evidence after any change.

## Access

- Give the operator an active staff account with the support role or membership in the Endoora Support group. Other staff roles alone do not qualify. Administrators with staff access and superusers can supervise and release a claim if its owner is unavailable.
- A support agent sees unassigned tickets and their own assignments. Another agent’s claim removes that ticket from the queue. Customer accounts, including staff acting as customers, see their own requests at `/support`. No operator can claim a request they submitted.
- Verify access with separate test accounts before adding a real operator. Do not share accounts. The queue does not grant access to payment details, identity files, recordings or exam drafts.

## Handle a request

1. Open **صف پشتیبانی**. The queue puts human escalations first and then the least recently updated tickets. Use the page controls after 30 results. Refresh before selecting work.
2. Select the subject and choose **پذیرش درخواست**. A ticket has one assigned agent. If someone else took it, refresh the queue. To hand off work, record the next action privately and choose **بازگرداندن به صف**. A new agent must claim it.
3. Use **یادداشت خصوصی کارشناسان** for internal handoff notes. Use **پاسخ برای کاربر** for text the learner should see. Do not paste passwords, PINs, payment card details, personal documents or unrelated learner information into either field. For a payment inquiry, have the authorized finance reviewer check the reference. Do not promise a refund based on a learner message alone.
4. Check the conversation again after refreshing. If a save timed out, verify whether the message appeared before resending. A customer follow-up returns the ticket to human review while retaining its assignee.
5. After answering the last learner message, open **پایان پیگیری** and select **تأیید بستن درخواست**. The service refuses closure until the assigned agent has replied publicly after the latest customer message. Closed requests leave the active queue. The learner retains a read-only conversation and can submit a new request for further help.

## Payment or missing draft

The learner can select one of their 20 most recent transactions or synchronized and writing drafts at `/support`. The list is optional. The system sends both categories to a human even when the learner cannot find the record. Existing tickets have no link.

1. Claim the ticket. When a learner linked a record, choose **بررسی وضعیت**. A successful check creates a private message with the operator and time. Each new check reads the current state. Releasing or closing the case ends lookup access. Staff cannot search an account by email or supply another record ID through this control.
2. For a payment, check the status and last update. A failed or cancelled attempt alone cannot establish whether the bank debited the customer. If a charge is disputed, send the ticket ID through the approved finance route. An authorized reviewer must reconcile before any refund or credit. Do not ask for card information or gateway secrets.
3. For a draft, check the server version, update time and saved, archived or conflict state. Ask the learner to preserve their local copy before retrying sync. If no server record exists, ask for the approximate time, section and device type. Escalate to the sync owner with those details and the ticket ID. A missing match does not establish deletion. The tool cannot read draft text, recover device-only edits or inspect exam answers.
4. If the record has disappeared, refresh and continue with a human reply. Never copy personal content into notes. Recheck the latest customer message before closing.

## Release evidence

Run `python -u scripts/check-support-queue.py --api-image endoora-release-smoke-api --web-image endoora-release-smoke-web` with the local images, Docker, Playwright and Chromium. The script uses test accounts and a private HTTPS stack. It checks that the private note is absent from the learner response after a restart.

Before public launch, name the on-duty support lead, confirm coverage hours and escalation contacts, repeat the two rehearsals with the actual duty team on staging, and approve retention and deletion handling. No support hours or response-time promise has been published by this change.
