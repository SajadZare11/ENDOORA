# Endoora Phase 2 — Hardening, Malware Scanning, Async Offload & Observability Runbook

This runbook documents the **Phase 2** defense-in-depth and heavy-load safety architecture built on top of Phase 1 (`infra/docker-compose.prod.yml`). All overlays remain **100% self-hostable and Net Melli compliant**.

---

## 1. Composable Production Overlays

Enable any combination of Phase 2 overlays cleanly with Docker Compose:

```bash
# Full Phase 1 + Phase 2 stack (Security + Async Queue + Observability)
docker compose \
  -f infra/docker-compose.prod.yml \
  -f infra/docker-compose.security.yml \
  -f infra/docker-compose.async.yml \
  -f infra/docker-compose.observability.yml \
  up -d
```

| Overlay File | Services Added | Total Memory Budget | Purpose |
| :--- | :--- | :---: | :--- |
| `infra/docker-compose.security.yml` | `waf` (ModSecurity v3 + OWASP CRS v4), `crowdsec`, `clamav` | ~2.4 GB | L7 WAF inspection, behavioral IPS, and streaming antivirus on all uploads |
| `infra/docker-compose.async.yml` | `celery-worker`, `celery-beat` (Redis DB 1) | ~1.25 GB | Offloads emails, broadcast notifications, report exports, and security heartbeats |
| `infra/docker-compose.observability.yml` | `prometheus`, `alertmanager`, `grafana`, `postgres-exporter`, `redis-exporter`, `nginx-exporter`, `glitchtip-web`, `glitchtip-worker` | ~2.1 GB | Real-time metrics, alerting, dashboards, and Sentry-compatible crash tracking |

*(Note: On a single 16 GB host, run `security` + `async` together first, or move `observability` / `speech` to a second 8 GB host once traffic exceeds 1,000 concurrent users.)*

---

## 2. File Upload Security (Magic Bytes + ClamAV)

Every Django upload endpoint (`admin_dashboard` custom forms & media library, `live_classes` whiteboards & slides, `ielts` speaking audio, `voice_lab` recordings) now passes through `apps/api/security/malware.py`:

1. **Filename & Double-Extension Hygiene**: Blocks path traversal, null bytes, and executable/script extensions (`php`, `exe`, `sh`, `js`, `html`, `svg`, etc.) anywhere in compound filenames (`report.php.pdf`).
2. **Executable/Script Header Rejection**: Always rejects PE (`MZ`), ELF, Mach-O, shebang (`#!`), `<?php`, and `<script` headers.
3. **Strict Magic-Byte Validation** (`ENDOORA_STRICT_UPLOAD_MAGIC_BYTES=1` in production): Verifies real binary file signatures (`%PDF-`, PNG, JPEG, WebP, ZIP/DOCX/EPUB, MP3, WAV, OGG, WebM, MP4/M4A, FLAC).
4. **ClamAV `clamd` Streaming Scan** (`ENDOORA_CLAMAV_ENABLED=1` via `docker-compose.security.yml`, fail-closed `ENDOORA_CLAMAV_FAIL_OPEN=0`): Streams upload bytes over TCP `zINSTREAM` to `clamav:3310` and blocks malware with a bilingual `400` response.
   - **Net Melli Offline Virus DB Sync**: If `freshclam` cannot reach foreign mirrors, set `ENDOORA_CLAMAV_NO_FRESHCLAMD=true` and periodically copy `main.cvd` / `daily.cvd` / `bytecode.cvd` into the `endoora_prod_clamav_db` volume from a domestic mirror.

---

## 3. ModSecurity v3 (OWASP CRS v4) + CrowdSec IPS

- **ModSecurity Rehearsal**: Start with `ENDOORA_MODSEC_RULE_ENGINE=DetectionOnly` for 24 hours to verify zero false positives on custom Persian content, then switch to `ENDOORA_MODSEC_RULE_ENGINE=On` (default). Custom Endoora exclusions live in `infra/security/modsecurity/endoora-exclusions.conf`.
- **CrowdSec IPS**: Watches shared Nginx + ModSecurity logs via `infra/security/crowdsec/acquis.yaml` and includes a custom OTP/auth brute-force scenario (`infra/security/crowdsec/scenarios/endoora-auth-bf.yaml`).
  - For offline/Net Melli environments, set `ENDOORA_CROWDSEC_OFFLINE_MODE=true`.
  - To inspect active bans: `docker exec endoora-prod-crowdsec cscli decisions list`.
  - To activate automatic host firewall blocking, install `crowdsec-firewall-bouncer-nftables` on the Linux host and register an API key with `docker exec endoora-prod-crowdsec cscli bouncers add host-firewall`.

---

## 4. Video & Media CDN Offload

`/api/videos/stream` now follows a strict **zero-Node-bytes** delivery priority:
1. **CDN-First Redirect** (when `ENDOORA_MEDIA_CDN_URL` is configured): Immediately returns `307` redirecting to ArvanCloud/Parspack Object Storage CDN (`X-Endoora-Video-Delivery: cdn-redirect`).
2. **Nginx `X-Accel-Redirect`** (when `ENDOORA_VIDEO_X_ACCEL_ENABLED=1` and video files are mounted under `/var/www/endoora/videos`): Hands off streaming to Nginx `location ^~ /internal-videos/` (`internal; sendfile on;`) so Node.js never buffers video bytes.
3. **Syncing Media to Domestic S3**:
   ```bash
   ENDOORA_S3_ENDPOINT=https://s3.ir-thr-at1.arvanstorage.ir \
   ENDOORA_S3_BUCKET=endoora-media \
   ENDOORA_S3_ACCESS_KEY=... \
   ENDOORA_S3_SECRET_KEY=... \
   npm run sync:media:s3 -- --source "./apps/web/public/audio" --prefix "audio" --dry-run
   ```

---

## 5. Observability, Alerting & GlitchTip Access

All observability admin UIs bind strictly to **`127.0.0.1`** — access them safely over an SSH tunnel:

```bash
ssh -L 3001:127.0.0.1:3001 -L 9090:127.0.0.1:9090 -L 8088:127.0.0.1:8088 deploy@your-server-ip
```

- **Grafana**: `http://127.0.0.1:3001` (pre-loaded with **Endoora Production Health & Security** dashboard)
- **Prometheus**: `http://127.0.0.1:9090` (pre-loaded with availability, latency, Redis memory, Celery backlog, ClamAV health, and PoW surge alert rules)
- **GlitchTip (Sentry-compatible crash tracker)**:
  1. Create a `glitchtip` database in PostgreSQL once: `docker exec endoora-prod-postgres createdb -U endoora glitchtip`
  2. Run migrations once: `docker exec endoora-prod-glitchtip-web ./manage.py migrate`
  3. Open `http://127.0.0.1:8088`, create your Endoora project, copy its DSN into `ENDOORA_GLITCHTIP_DSN` in `.env`, and restart `api` + `celery-worker`.
- **Alertmanager Webhook**: Update `infra/observability/alertmanager/alertmanager.yml` with your ops webhook (Bale/Rubika/Mattermost/SMS relay) to receive live alerts.
