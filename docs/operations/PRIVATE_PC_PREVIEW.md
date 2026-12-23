# Endoora on this PC

This is a private practice copy. It works while this computer is awake and Docker Desktop is running. It does not provide a website for people on other devices. Use invented examples only. Keep real learner details, payment information and private teaching files out of this copy.

For the separate site on port 9443, see [private staging](PRIVATE_STAGING.md). It uses its own generated settings, database, uploads and backup repository. The original preview stays on port 8443.

## Open or stop the website

1. Start Docker Desktop and wait for it to be ready.
2. Double-click [Open Endoora Preview.cmd](../../Open%20Endoora%20Preview.cmd) in the Endoora folder. The first start after a stop can take several minutes. Wait for the browser to open.
3. Try the Persian and English homepages, the placement demo and a listening sample. Public registration, community publication, subscriptions, bookings and wallet funding stay closed. Email is discarded.
4. Close the preview browser. Double-click [Stop Endoora Preview.cmd](../../Stop%20Endoora%20Preview.cmd) to release the server resources. The test database, local backups and media stay on this PC. Closing a tab alone leaves the server running.

The address is `https://127.0.0.1:8443`. Use the launcher. An ordinary browser may warn about the private certificate. Do not ignore that warning or install a system-wide exception. The launcher checks the local certificate before starting Chrome or Edge with a separate browser profile that recognizes this particular key. Use that window for the preview only. If the certificate changes, close all preview windows and reopen the launcher.

## What the checks mean

A successful check confirms that the six preview services are running with the saved image IDs, only the gateway has a published port and that port is on 127.0.0.1. It also checks the internal network, database migrations, the maintenance worker, the web and API health responses, both maintenance endpoints, closed registration, part of a listening file and a read-back of the latest scheduled database archive. This is a local check. It cannot verify delivery to an outside device, real support, internet traffic capacity or recovery after losing the PC.

The API and worker use production settings with separate generated secrets. No production environment file is required. The database, media and encrypted database archives use separate Docker volumes. Redis is temporary. The archive covers PostgreSQL only. Back up uploaded media separately before any real pilot. A verified archive on this PC is still vulnerable to loss of the PC. The worker runs on startup, schedules hourly maintenance and creates a database backup at startup and then daily while it runs. Monitor free space. There is no automatic archive deletion in this preview.

On Windows the settings, private certificate key and separate browser profile live in `%LOCALAPPDATA%\EndooraPreview`. Protect this folder. Never send it in chat or commit it. The saved settings include the archive password. Do not delete the Docker volumes, reset Docker Desktop or prune the saved images. An existing preview whose volumes have disappeared needs recovery review. Do not initialize a replacement over missing data.

## Troubleshooting

After an unexpected shutdown, PostgreSQL may need several minutes to synchronize the saved files. Keep Docker Desktop running. The launcher waits for the database to accept connections before applying any migrations. During that recovery the Docker health indicator can temporarily read unhealthy. If the launcher stops, read its message. Check Docker Desktop, available disk space and whether another program is using port 8443. If the worker or backup check fails, keep registration closed and preserve the volumes. Never change the bind address or forward the port to make it work.

From the repository folder in PowerShell, run any one of these commands.

```powershell
python scripts/private_preview.py check
python scripts/private_preview.py routes
python scripts/private_preview.py stop
python scripts/private_preview.py up
python scripts/private_preview.py open
```

For browser checks on a running preview, use Python Playwright with Chromium. Both scripts limit browser requests to the private preview. The first checks the two homepage languages, all six game pages and the grammar countdown. The second checks the speaking pages, audio files and playback.

```powershell
python scripts/check-game-preview.py
python scripts/check-speaking-preview.py
```

The check command inspects a running preview. The routes command also checks the public page list using Node. The stop command removes only this project's containers and networks and keeps the volumes. The up command reuses the saved images, applies outstanding migrations and starts the services. The open command starts a stopped copy if needed and checks it before opening the browser.

On a **new** PC with no preview state, install the project's Python, Docker Desktop with a local Linux engine version 28 or newer, Compose, OpenSSL and Chrome or Edge. Use Node for route checks. Prepare the required local images first. This example uses the local December builds. Other computers need their own corresponding builds and image names.

```powershell
python scripts/private_preview.py up --api-image endoora-p10q-api --web-image endoora-p10v-web
```

The other local images are `postgres:17-alpine`, `redis:8-alpine` and `nginx:1.27-alpine`. Initialization locks all five local image IDs. It never pulls a replacement. Changes to the application source do not update a running preview. Rebuild and qualify an actual candidate separately. The gateway reads the repository’s Nginx files when it starts.

## Practise on a shared browser

Signed-in culture notes and lesson progress are stored separately for each account in that browser profile. Guest practice stays in the current tab. Before closing a guest tab or signing in, use the JSON export in the culture hub to keep a copy. Anyone with access to the exported file can read its contents. Use a separate browser profile for each person on a shared computer.

Older notes that predate account separation have no reliable owner. They stay untouched and the site skips them when loading a notebook. Anyone who saved a personal JSON backup can import it into their own notebook. Import replaces that notebook, so export the current one first. The database backup does not include notes stored in a browser.

To check the course with the preview running, use Python with Playwright and its Chromium browser installed. Run `python scripts/check-culture-preview.py` from the Endoora folder for all 84 lesson pages, persistence and privacy checks. Run `python scripts/check-culture-preview.py --practice` for the seven steps of the 21 added lessons. This uses a fresh browser session with public registration closed. See the [course and performance report](../launch/phase-10-performance-and-culture-2026-12-19.md) for the lesson list and repeatable commands.

## Check speaking audio

Use `node --experimental-strip-types scripts/check-speaking-audio.mjs --filtered` from the Endoora folder for the source catalogue and `python scripts/check-speaking-preview.py` for the running private website. The preview check reads the speaking pages and requests a short range from the middle of each track. It also checks playback and pause in Chromium with both accents. Keep a minute between consecutive guest browsing tests to stay within the shared anonymous request limit.

## Create and verify a checkpoint before a local update

Run `python scripts/private_preview.py checkpoint` with the closed preview running. It checks the existing worker and scheduled archive, asks the worker for a new encrypted database backup and restores that exact snapshot in an isolated database. It stops if the new archive fails. It leaves the live data in place and keeps the new snapshot in the local repository. The checkpoint covers PostgreSQL only. Retain separate copies of uploaded files and exported browser notes.

## Check that the latest backup restores

With the preview running, use `python scripts/private_preview.py restore-check` from the Endoora folder. This checks the saved preview first. It streams the latest scheduled database archive to a separate, temporary PostgreSQL container on this PC. That container has no network connection and no access to the saved preview volumes. It verifies the checksum before restoring, then compares the public table names and migration history against the current preview. Docker removes the temporary container when the command exits. The temporary filesystem has a 1 GiB limit for the archive and database together.

A mismatch may mean the backup predates a migration. Keep the saved database and archives intact and investigate before relying on the backup. A successful check does not compare every learner record, recover media or protect you against losing this PC.

## Test a class without touching your preview

The [December class rehearsal](../launch/phase-10-local-2026-12-19.md) uses sixteen synthetic learners in a separate disposable environment. It never accepts a website address. The test respects the ten-per-minute signup limit by admitting eight learners at a time. Expect pauses during registration and after the application restart. The saved preview stays closed throughout.

## Rehearse a web-only rollback

For the [21 December private release](../launch/phase-10-private-cutover-2026-12-21.md), the API stayed the same. Run this command only with the named local images available. It creates a separate test site with invented learners. It never switches the saved preview.

```powershell
python -u scripts/check-pilot-workload.py --api-image endoora-p10q-api --web-image endoora-p10v-web --previous-web-image endoora-p10t-web
```

For a release that also changes the API, add `--previous-api-image` with the actual previous API image. Omit it when only the web image changed.

## Before opening to anyone else

Follow [candidate qualification](CANDIDATE_QUALIFICATION.md), the [invitation pilot](INVITATION_PILOT.md) and [cutover checks](CUTOVER_CHECKS.md). A separate approved private online environment is needed for device and load tests, real alert delivery and an independent restore. Keep the public decision on hold. Start the [first 72 hours](FIRST_72_HOURS.md) clock only at an authorized release.
