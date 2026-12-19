# Endoora Deployment Runbook — Day 01 Baseline

For release operations, review the [staff control inventory](ADMIN_CAPABILITIES.md) and [maintenance and recovery procedure](MAINTENANCE.md). Verify current access on staging before the change window.

## Change window and recovery

Use the [cutover and recovery checks](CUTOVER_CHECKS.md) to verify pinned application images, prepare browser assets for the rollback window and compare the planned release with current approval, backup age and work in progress. Keep recovered data isolated until later account and invitation decisions have been reconciled.

## Candidate qualification

Follow [candidate qualification](CANDIDATE_QUALIFICATION.md) for the read-only evidence mount, artifact identifiers, service diagnostics and conditional review. Leave the index hash empty until staging evidence has been independently reviewed. Confirm [support coverage](SUPPORT_QUEUE.md) on the deployed site.

## Release checks for registration and community

Apply the [community moderation procedure](COMMUNITY_REVIEW.md) before opening publication. Test the separate closed and open configurations with the same release images.

Review the deployed settings, including any older environment files. Older templates supplied approval values and opened community posting. Existing overrides still take precedence over the new defaults.

1. Keep `ENDOORA_REGISTRATION_MODE=closed` until the [invitation pilot](INVITATION_PILOT.md) or public signup has its own authorization. Check the effective mode at `/backend/api/auth/register/`. Policy approval alone leaves registration closed. Keep `ENDOORA_APPROVED_POLICY_VERSIONS` empty while sign-off is pending. Compare the Persian and English texts with the exact terms and privacy versions displayed during registration. Record the approver, timestamp and version IDs outside the application. After approval set the value to the terms ID followed by a comma and the privacy ID with no spaces. The value must match `ENDOORA_TERMS_VERSION` and `ENDOORA_PRIVACY_VERSION` in that order. Clear the approval value if either text changes pending new review.
2. Set `ENDOORA_COMMUNITY_CLOSED=1` until a moderator and an independent learner complete report, moderation, block and appeal checks. Confirm staff coverage and escalation contacts. Only set it to `0` for an approved opening. Closing removes the community API routes and leaves a notice and support link on the web page. It does not remove stored posts or close the separate moderation API.
3. Recreate API containers with the reviewed environment. Confirm all replicas agree. With both gates closed and maintenance off, a CSRF-valid signup should return 503 with `registration_paused`, community posts should return 404, and existing customers must be able to sign in and reach [support](SUPPORT_QUEUE.md). When approved, test acceptance and refusal, verify the consent versions saved, and check posting as an authorized test account on staging. Revert to the closed settings if the checks fail.
4. Follow the [privacy release checks](PRIVACY_RELEASE.md) for the record inventory, cleanup previews and restore reconciliation.
5. The private browser fixtures use synthetic policy versions for registration journeys. The support rehearsal leaves the release defaults untouched to test a closed release. Neither is evidence of policy approval.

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
