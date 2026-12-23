# Phase 10 · Offline staging rehearsal

21 December 2026 · Local testing passed · Online validation pending

## How to use it

With Docker Desktop running, open **Open staging.cmd** in the **Endoora Private Staging** folder next to the Endoora project. It uses its own browser profile and port 9443. **Stop staging.cmd** frees the staging resources and keeps the data. The original preview and its launcher stay on port 8443. Use separate profiles because browser cookies can be shared across ports.

Keep the ZIP private. The folder is the working copy. The ZIP is the transfer copy for a later approved host. Never send the local state directory, SSH private keys or project environment files with it. The [setup guide](../operations/PRIVATE_STAGING.md) covers installation and access on a future host.

## Scope and build

No hosting account was opened, purchase made, server provisioned, DNS changed or application data uploaded. The local staging stack is separate from the original private preview. Docker publishes only the gateway at `127.0.0.1:9443`. The database, cache, API and worker have no published host ports. Registration, community posts and payments are closed. Email uses a dummy backend.

The package uses the five images verified in the [private deployment report](phase-10-private-cutover-2026-12-21.md), including web `endoora-p10v-web` and API `endoora-p10q-api`. The current working tree has later listening and writing game edits outside that tested release. Qualify a fresh build before live use. Staging imports Linux x86-64 images from the local archive and checks their identifiers and layer lists.

- Archive name · `Endoora Private Staging.zip`
- Size · 608,896,239 bytes, 14 entries
- SHA-256 · `7538606ccc22869dc1f6643727ce9b3959c5a53ddc9b3ccd4e74b771a36efa51`
- The package excluded local data volumes and credential files. A filename scan of 31,427 image-layer files found no matches for the screened private configuration, database dump and key filenames. This limited scan does not prove that arbitrary files contain no secrets.

## Evidence on the PC

| Check | Observed result |
| --- | --- |
| Isolation | Different project, database password, app secret, backup password and TLS certificate. Windows reported only loopback listeners for both sites. |
| Fresh data | Zero user accounts, lesson progress records and support tickets. All 108 migrations applied. |
| Health | Both sites independently passed six HTTPS checks. The staging worker verified its scheduled backup. |
| Recovery | A second encrypted backup restored into a temporary network-isolated database. The 201 public table names and 108 migration entries matched. The Alpine restore container reported no usable system locales. Row-by-row comparison and locale-specific sorting remain outside this check. |
| Public routes on 9443 | 58 public pages, three infrastructure routes, three support or action links, six games and an intentional 404. |
| Browser | Persian and English homepages, six game menus, level selection, grammar countdown, speaking translation, fallback answers and advancing to another prompt. |
| Speaking audio | All 30 pages and 240 MP3 byte ranges matched. Chromium played and paused both accents on A1 and C2 pages at mobile and desktop widths. |
| Automated safeguards | The 20 preview and staging tests passed, including missing storage, altered files, unexpected gateway configuration and refusing the wrong certificate format. |

The full staging stop and start retained the same PostgreSQL cluster, all migration records and both recovery points. The restart passed the six HTTPS checks with registration closed. The original PC preview remained available.

All 33 deployment checks passed, including the 20 preview and staging safeguards. Separately, the source tests passed for speaking (16), listening (14) and writing (15). The later game edits still need a new image and browser validation before promotion.

## Remaining launch gates

Keep public access on hold. The local checks establish no public capacity or real-network performance. There is no online endpoint yet. The SSH launcher has only local tests. Once a host is authorized, verify its identity, isolation and security updates, test from outside the host, confirm expected traffic and limits, rehearse external alerts and independent backup recovery, and validate real phones. Review content, policies and staff responsibilities. Verify paid flows only with separate approval. Start the [first 72 hours](../operations/FIRST_72_HOURS.md) after an authorized launch.

## Repeating the tests

From the checkout, with the staging stack running, run the following in PowerShell. Allow a minute between guest browser runs on the same site.

```powershell
python -m unittest scripts.test_private_preview scripts.test_private_staging
python scripts/check-game-preview.py --staging
python scripts/check-speaking-preview.py --staging
```

For a future verified PC preview, build a separate new folder and matching ZIP with `python scripts/build_private_staging.py "../Endoora Staging Next"`. This packages the images running in the original preview. Rebuilding the web or API images and checking them in the preview comes first.
