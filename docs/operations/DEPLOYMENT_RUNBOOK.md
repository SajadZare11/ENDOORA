# Endoora Deployment Runbook — Day 01 Baseline

For release operations, review the [staff control inventory](ADMIN_CAPABILITIES.md) and [maintenance and recovery procedure](MAINTENANCE.md). Verify current access on staging before the change window.

## Release checks for registration and community

Review the deployed settings, including any older environment files. Older templates supplied approval values and opened community posting. Existing overrides still take precedence over the new defaults.

1. Keep `ENDOORA_APPROVED_POLICY_VERSIONS` empty while sign-off is pending. Compare the Persian and English texts with the exact terms and privacy versions displayed during registration. Record the approver, timestamp and version IDs outside the application. After approval set the value to the terms ID followed by a comma and the privacy ID with no spaces. The value must match `ENDOORA_TERMS_VERSION` and `ENDOORA_PRIVACY_VERSION` in that order. Clear the approval value if either text changes pending new review.
2. Set `ENDOORA_COMMUNITY_CLOSED=1` until a moderator and an independent learner complete report, moderation, block and appeal checks. Confirm staff coverage and escalation contacts. Only set it to `0` for an approved opening. Closing removes the community API routes and leaves a notice and support link on the web page. It does not remove stored posts or close the separate moderation API.
3. Recreate API containers with the reviewed environment. Confirm all replicas agree. With both gates closed and maintenance off, a CSRF-valid signup should return 503 with `registration_paused`, community posts should return 404, and existing customers must be able to sign in and reach [support](SUPPORT_QUEUE.md). When approved, test acceptance and refusal, verify the consent versions saved, and check posting as an authorized test account on staging. Revert to the closed settings if the checks fail.
4. The private browser fixtures use synthetic policy versions for registration journeys. The support rehearsal leaves the release defaults untouched to test a closed release. Neither is evidence of policy approval.

No deployment is performed on Day 01.

Planned environments:
- development
- test
- staging
- production

Planned hostnames:
- endoora.ir
- www.endoora.ir -> permanent redirect to root
- api.endoora.ir
- staging.endoora.ir
- api-staging.endoora.ir
- media.endoora.ir if required

IRNIC DNS must not be changed until staging infrastructure exists and exact host records are known.

Paid production additionally requires HTTPS, live-payment verification, reconciliation/refund/support procedures, monitoring, backups, legal pages, and incident response.

Before opening any paid offer, follow the [payment review procedure](PAYMENT_REVIEW.md) for sales settings, pending orders and statement comparisons.
