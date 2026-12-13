# Support queue and learner history

The learner opens `/support`. The operator opens `/operations/support`. The old `/api/admin/support` preview stays disabled. Apply `support.0002_ticket_assignment` before enabling the updated services. Existing tickets start unassigned. Preserve assignment records on rollback and restore a compatible application version before reopening staff access.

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

## Release evidence

Run `python -u scripts/check-support-queue.py --api-image endoora-release-smoke-api --web-image endoora-release-smoke-web` with the local images, Docker, Playwright and Chromium. The script uses test accounts and a private HTTPS stack. It checks that the private note is absent from the learner response after a restart.

Before public launch, name the on-duty support lead, confirm coverage hours and escalation contacts, rehearse a lost draft and a payment inquiry with authorized reviewers, and approve retention and deletion handling. No support hours or response-time promise has been published by this change.
