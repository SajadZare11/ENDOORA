# Staff controls and production routes

Reviewed 13 December 2026. The original audit counted 42 Next.js handlers. This checkout contains 39 under `apps/web/app/api/admin`. Eight forward requests to Django and 31 are disabled previews. The release check compares this table with the route files and their exported methods.

Use `/operator/content` for published site copy and `/operator/forms` for forms. The gateway redirects `/admin` to the content panel. The trailing slash in `/admin/` opens Django administration. Staff access depends on the operation and the user's permissions.

Each path below follows `/api/admin/`. **Django** indicates a backend connection. Individual operations still need permission and workflow checks before release. **Preview** means the production proxy should return 503 for an authenticated administrator. An operations page in that row is a place to check related work. Do not assume it covers the whole task. **Hold** means keep that task out of the launch offering until a durable workflow has been tested with the intended role.

| Path | Methods | Routing | Staff task and next action |
|---|---|---|---|
| `academics/ai-quiz` | POST | Preview | Curriculum team — hold quiz generation pending editorial review. |
| `academics/enrollments` | GET,POST | Preview | Course team — check courses at `/operations/courses`. Hold enrollment changes. |
| `academics/override` | POST | Preview | Academic lead — hold grade overrides pending an audited approval path. |
| `affiliates/partners` | GET,POST | Preview | Partnerships — hold partner onboarding. |
| `affiliates/payouts` | GET,POST | Preview | Finance — hold affiliate settlement. |
| `ai` | GET,POST | Preview | AI operator — review `/operations/ai` and verify provider settings separately. |
| `analytics` | GET,POST | Preview | Analyst — check `/operations/analytics` against actual event counts. |
| `autonomous-ops/backups` | GET,POST | Preview | Operations — use the restore procedure and `/operations/disaster-recovery`. Off-host proof remains open. |
| `autonomous-ops/dictionary` | GET,POST | Preview | Vocabulary editor — hold automated updates pending content review. |
| `autonomous-ops/incidents` | GET,POST | Preview | Incident lead — verify response history in `/operations/incidents`. |
| `autonomous-ops/tasks` | GET,POST | Preview | Operations — hold task execution from this panel. Verify the scheduled job independently. |
| `broadcast` | GET,POST | Preview | Communications — hold bulk sends pending consent and delivery checks. |
| `community` | GET,POST | Preview | Moderators — use the [review and appeal queue](COMMUNITY_REVIEW.md) at `/operations/moderation`. Keep publication closed pending staging and staffing sign-off. |
| `exams/integrity` | GET,POST | Preview | Assessment lead — hold integrity decisions pending evidence access and appeal review. |
| `finance/refunds` | GET,POST | Preview | Finance — hold automatic refunds until provider reconciliation is proven. |
| `finance/risk-alerts` | GET,POST | Preview | Finance — hold alert resolution pending an assigned reviewer and audit trail. |
| `gamification/leaderboard` | GET,POST | Preview | Learning team — hold leaderboard edits. |
| `gamification/xp-rules` | GET,POST | Preview | Learning team — hold changes to point rules. |
| `marketing` | GET,POST | Preview | Marketing — hold campaign changes. |
| `media` | GET,POST | Django | Editor — list or upload via `/api/admin-ops/media/`. Check access and usage rights. |
| `media/[id]` | DELETE | Django | Editor — remove an asset by ID via the media API. Verify references first. |
| `security` | GET,POST | Preview | Security lead — review `/operations/security` and `/operations/audit`. Hold preview changes. |
| `security/pin` | POST | Django | Administrator — verify or change the PIN via `/api/admin-ops/security/pin/` actions. |
| `seo` | GET,POST | Preview | Search editor — verify generated metadata and sitemap. Hold live SEO edits. |
| `server-ops/api-vault` | GET,POST | Preview | Infrastructure lead — manage provider credentials in the deployment secret store. |
| `server-ops/cache` | GET,POST | Django | Operations — read Redis telemetry via observability overview. Cache flush uses a separate backend action. |
| `server-ops/database` | GET,POST | Django | Administrator — inspect tables and rows via `/api/admin-ops/server-ops/tables/`. Restrict mutations to approved changes. |
| `server-ops/maintenance` | GET,POST | Django | Administrator — use [the maintenance procedure](MAINTENANCE.md) at `/operations/maintenance`. |
| `server-ops/telemetry` | GET | Preview | Operations — compare `/operations/monitoring` with service health. |
| `site-builder/menus` | GET,POST | Preview | Editor — hold menu publishing. |
| `site-builder/pages` | GET,POST | Preview | Editor — use `/operator/content` for supported fields. Hold custom pages. |
| `site-builder/popups` | GET,POST | Preview | Marketing — hold pop-up publishing. |
| `site-builder/theme` | GET,POST | Preview | Design lead — release theme changes through the tested web build. |
| `site-content` | GET,POST | Django | Editor — use `/operator/content` and verify the public copy after saving. |
| `support` | GET,POST | Preview | Support — use [the staff queue](SUPPORT_QUEUE.md) at `/operations/support`. Learners use `/support`. |
| `teachers/contracts` | GET,POST | Preview | Teacher operations — hold contract approval and signature. |
| `teachers/verifications` | GET,POST | Preview | Recruitment — review applications in `/operator/forms`. Hold credential approval until separately verified. |
| `treasury` | GET,POST | Preview | Finance — hold treasury changes pending a reconciled ledger and approvals. |
| `users` | GET,POST | Django | Administrator — search users or run permitted account actions via `/api/admin-ops/users/`. Check audit events. |

## Production roles

Account administration, forms, the launch dashboard and server controls in the admin dashboard require active staff administrators or superusers. Active staff editors can use the CMS and media endpoints. An editor has no form-management link. Staff status by itself does not authorize these operations. Support operators should work in the [queue](SUPPORT_QUEUE.md). The same administrator check protects backup management, incident operations, monitoring logs, security audits, AI operations, analytics, draft telemetry and notification broadcasts. Review separate services against their own permission rules before assignment.

Use the [role rehearsal](CANDIDATE_QUALIFICATION.md) to verify draft visibility, publishing, account deactivation, session revocation and the recorded audit events. The production user endpoint rejects `issue_strike`. Use the moderated report workflow for review and appeal.

## Other staff routes

Nginx routes forms directly to Django. The four patterns are `/api/admin/forms`, `/api/admin/forms/submissions`, `/api/admin/forms/attachments/<uuid>` and `/api/admin/forms/test-webhook`. These are separate from the Next.js count. An attachment requires an authorized session. Use a controlled destination for webhook tests.

Run `python scripts/check-maintenance.py` with the local release images as described in [the maintenance procedure](MAINTENANCE.md). The test issues read-only requests to preview paths, including paths with only a POST handler. It never invokes payouts, broadcasts, account actions or record deletion.
