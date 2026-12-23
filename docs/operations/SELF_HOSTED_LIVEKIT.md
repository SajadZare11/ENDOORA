# Self-Hosted LiveKit Setup (100% Free & Open-Source)

Endoora's live classroom (video, audio, screen share, interactive whiteboard, live quizzes, and automatic 70% attendance tracking) runs on **self-hosted `livekit/livekit-server`** (Apache 2.0 open-source license, **$0 subscription cost**).

- **Zero paid cloud dependency**: No LiveKit Cloud account or foreign billing is required.
- **National Network (Net Melli) ready**: `use_external_ip: false` and `stun_servers: []` ensure zero external STUN or foreign API calls.
- **Single-domain HTTPS/WSS**: Nginx proxies `wss://endoora.ir/livekit` to the internal `livekit:7880` container—no extra subdomain or extra SSL certificate needed.
- **Automatic attendance webhooks**: LiveKit posts signed participant join/leave/room-finished events over the private Docker network directly to `http://api:8000/api/live-classes/webhooks/livekit/`.

---

## 1. Local Development

1. Generate a fresh `.env` (if you do not already have one):
   ```bash
   python scripts/init_development_env.py
   ```
   Or add the following to your existing local `.env`:
   ```env
   LIVEKIT_URL=ws://127.0.0.1:7880
   NEXT_PUBLIC_LIVEKIT_URL=ws://127.0.0.1:7880
   LIVEKIT_API_KEY=local-development-livekit-key
   LIVEKIT_API_SECRET=local-development-only-livekit-secret-change-me
   LIVEKIT_NODE_IP=127.0.0.1
   ```
2. Start local Docker services (PostgreSQL + Redis + LiveKit):
   ```bash
   docker compose up -d
   ```
3. Run the Django API (`127.0.0.1:8000`) and Next.js Web app (`127.0.0.1:3000`) as usual.

---

## 2. Production Deployment (Self-Hosted on Your Own Server)

1. Generate unique production credentials on your server:
   ```bash
   python3 -c "import secrets; print('LIVEKIT_API_KEY=LK' + secrets.token_hex(12)); print('LIVEKIT_API_SECRET=' + secrets.token_urlsafe(36))"
   ```
2. Set these values in your production `.env`:
   ```env
   LIVEKIT_URL=wss://endoora.ir/livekit
   NEXT_PUBLIC_LIVEKIT_URL=wss://endoora.ir/livekit
   LIVEKIT_API_KEY=<generated-key>
   LIVEKIT_API_SECRET=<generated-secret>
   LIVEKIT_NODE_IP=<your-server-public-ipv4>
   ```
3. Open WebRTC media ports on your server firewall (in addition to `80/TCP` and `443/TCP`):
   - `7881/TCP` (WebRTC ICE over TCP fallback)
   - `7882/UDP` (WebRTC single muxed UDP media port)
   - Keep `7880/TCP` **closed** externally (Nginx proxies it over TLS at `/livekit/`).
4. Start the production stack with the self-hosted LiveKit overlay:
   ```bash
   docker compose -f infra/docker-compose.prod.yml -f infra/docker-compose.livekit.yml up -d
   ```
