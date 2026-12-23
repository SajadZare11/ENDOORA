# Dedicated Self-Hosted BigBlueButton (BBB) Integration Guide

Endoora supports **two 100% free, open-source, self-hosted online classroom platforms** side-by-side:

1. **Endoora Live Studio (`livekit`)** — lightweight built-in classroom running alongside Endoora (`infra/docker-compose.livekit.yml`), ideal for everyday 1–4 learner sessions, custom interactive whiteboard, live quizzes, and local AI recaps.
2. **Dedicated BigBlueButton (`bigbluebutton`)** — full-featured open-source virtual classroom running on its own Ubuntu LTS server (`bbb.endoora.ir`), ideal for slide-heavy classes, breakout rooms, multi-user whiteboard, and server-side session recordings.

Teachers can select the default platform per class (`livekit` or `bigbluebutton`), toggle BBB session recording, and switch instantly between both platforms from the classroom launcher modal.

---

## 1. Prerequisites for Your Dedicated BBB Server

- **OS:** Clean **Ubuntu 22.04 LTS** (installs BBB 2.7) or **Ubuntu 24.04 LTS** (installs BBB 3.0) — do not run BBB on the same host as Endoora's main Docker stack.
- **Specs:** Minimum **4 vCPU / 8 GB RAM** (recommended **8 vCPU / 16 GB RAM** for multiple concurrent classes) + **50 GB+ SSD** for recordings.
- **DNS:** Add an `A` record pointing `bbb.endoora.ir` to your BBB server's public IPv4 address.
- **Firewall Ports:**
  - `80/TCP` & `443/TCP` (HTTPS + Let's Encrypt TLS)
  - `16384-32768/UDP` (WebRTC media streams)

---

## 2. One-Command Installation on the BBB Server

Copy [install-bbb-server.sh](../../infra/bbb/install-bbb-server.sh) onto your clean Ubuntu BBB VPS and run:

```bash
sudo bash install-bbb-server.sh \
  --domain bbb.endoora.ir \
  --email ops@endoora.ir \
  --endoora-origin https://endoora.ir
```

The script automatically:
1. Configures UFW firewall ports (`80/tcp`, `443/tcp`, `16384:32768/udp`).
2. Installs the official BigBlueButton release with TLS via `bbb-install.sh`.
3. Installs `bbb-webhooks` and disables Nginx OCSP stapling for Iran National Network (Net Melli) resilience.
4. Registers the signed attendance webhook pointing to `https://endoora.ir/api/live-classes/webhooks/bbb/`.
5. Prints the exact `BBB_SERVER_URL` and `BBB_SHARED_SECRET` values for your Endoora `.env`.

---

## 3. Connect Endoora to Your BBB Server

1. Add the printed credentials to your Endoora server's `.env`:
   ```env
   BBB_SERVER_URL=https://bbb.endoora.ir/bigbluebutton/api
   BBB_SHARED_SECRET=<secret-from-bbb-conf>
   ```
2. Restart the Endoora API container:
   ```bash
   docker compose -f infra/docker-compose.prod.yml up -d api
   ```
3. Verify connectivity:
   - Authenticated call to `GET /api/live-classes/providers/` should return `{"livekit_configured": true, "bbb_configured": true}`.
   - Open any class in `/teacher/classes` -> choose **BigBlueButton اختصاصی** -> click **ورود به کلاس BigBlueButton اختصاصی**.

---

## 4. Security, Attendance & Recording Behavior

- **Flexible Enrolled Access:** Any authenticated enrolled student or verified class teacher can enter during the class window. Endoora signs every `create` and `join` request server-side with SHA-256 checksums and deterministic per-room passwords—teachers receive `MODERATOR`, students receive `VIEWER`.
- **Automatic 70% Attendance:** `bbb-webhooks` sends `user-joined`, `user-left`, and `meeting-ended` events to `POST /api/live-classes/webhooks/bbb/`. Endoora verifies the webhook signature (`Authorization: Bearer <HS256 JWT>`, `X-BBB-Signature`, or SHA-256 `checksum`), tracks per-span presence durations idempotently, and computes the exact same 70% `PRESENT` / 30–70% `TARDY` / `<30%` `ABSENT` records as LiveKit.
- **Session Recordings:** Controlled per class via `bbb_record_enabled` (default `true`, toggleable by the teacher). Published recordings appear automatically inside both the Teacher and Learner classroom modals via `GET /api/live-classes/<session_id>/bbb/recordings/`.
