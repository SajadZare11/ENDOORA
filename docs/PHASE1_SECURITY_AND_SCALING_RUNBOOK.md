# Endoora Phase 1 — Security Hardening & High-Traffic Stability Runbook

This runbook documents the **Phase 1** security and high-concurrency protections integrated into Endoora (`endoora.ir`), tailored for a **medium single production server (8 vCPU / 16 GB RAM, targeting ~500–1,500 concurrent users)** operating on the **Iranian National Information Network (Net Melli / شبکه ملی اطلاعات)** behind a domestic CDN/WAF (**ArvanCloud** or **Derak Cloud**).

---

## 1. Architecture Summary (What Phase 1 Adds)

| Layer | Component / File | Protection & Capacity Benefit |
| :--- | :--- | :--- |
| **Domestic Edge CDN/WAF** | ArvanCloud or Derak Cloud + `infra/nginx/snippets/cdn-real-ip.conf` | Absorbs volumetric DDoS before origin bandwidth, hides origin IP, resolves real visitor IP without allowing `X-Forwarded-For` spoofing. |
| **Nginx Edge Gateway** | `infra/nginx/nginx.conf`, `infra/nginx/conf.d/endoora.conf` | NAT-friendly tiered rate limits (strict on OTP/login/register/waitlist/admin/speech, generous on general API/exams/web), 60-connection/IP cap, Slowloris timeouts, 60s edge microcache for unauthenticated public pages (`/skills`, `/high-school`, `/books`, `/api/site-content`) with cookie bypass & cache-stampede lock. |
| **Django `/admin/` Lock** | `infra/nginx/snippets/admin-allowlist.conf` | Restricts Django `/admin/` to loopback (SSH tunnel) and RFC1918/WireGuard VPN subnets + strict rate limit (`15r/m`). Next.js `/operator/*` stays unaffected. |
| **Self-Hosted Anti-Bot (PoW)** | `apps/api/security/pow.py`, `apps/web/lib/pow.ts` | Zero-dependency, 100% Net Melli-safe ALTCHA-compatible SHA-256 Proof-of-Work solved silently in the browser (~80–180 ms) with single-use Redis replay protection on `/api/auth/otp/request/`, `/api/auth/login/`, `/api/auth/register/`, and `/api/waitlist/`. Protects Kavenegar SMS credits from botnets. |
| **Gunicorn Concurrency** | `apps/api/Dockerfile` | Switched from 4 sync workers to `4 workers × 4 gthread threads` (16 concurrent Django requests) with `--max-requests 1000` worker recycling. |
| **PgBouncer + Redis Sessions** | `infra/docker-compose.prod.yml`, `apps/api/endoora_api/settings/production.py` | Transaction connection pooling (`MAX_CLIENT_CONN=1000`, `DEFAULT_POOL_SIZE=40`), `CONN_MAX_AGE=0`, `DISABLE_SERVER_SIDE_CURSORS=True`, and `django.contrib.sessions.backends.cached_db` (fast Redis session reads + Postgres durability). |
| **Speech Concurrency & OOM Guard** | `apps/speech/main.py`, `infra/docker-compose.prod.yml` | Bounded TTS (4) and STT (2) concurrency semaphores with 15s queue timeout (`503 Retry-After: 5`) + strict 3.5 GB memory cap so Whisper/Kokoro bursts cannot OOM-kill Postgres or API. |
| **Container Resource Limits** | `infra/docker-compose.prod.yml` | Explicit CPU and memory limits across all 8 services totaling ~14.25 GB on a 16 GB host (~1.75 GB reserved for Linux kernel/Docker). |

---

## 2. Domestic CDN / WAF Setup Checklist (ArvanCloud / Derak Cloud)

Before pointing `endoora.ir` DNS live:

### Step A — Enable CDN Proxy & SSL
1. Add `endoora.ir` and `www.endoora.ir` to **ArvanCloud** or **Derak Cloud** with the **CDN cloud proxy icon ON**.
2. Set SSL/TLS mode to **Full (Strict)** (using your Let's Encrypt cert on origin).
3. Enable **DDoS Protection** (L3/L4 + L7) and **WAF Managed Rules** (OWASP Core Rules in block mode after a 24h monitor rehearsal).
4. Set a **CDN Rate Limit** rule matching our origin protection:
   - `POST /api/auth/otp/request*` and `POST /backend/api/auth/otp/request*`: max **5 requests / min / IP** + **JS Challenge** on burst.
   - `POST /api/auth/login*` and `POST /api/auth/register*`: max **15 requests / min / IP**.
5. **Caching Rules on CDN**:
   - **Cache**: `/_next/static/*`, `/fonts/*`, `/static/*`, `/media/*` (30–365 days).
   - **Bypass Cache**: `/api/*`, `/backend/api/*`, `/admin/*`, `/sw.js`, and any request carrying the `endoora_sessionid` cookie.

### Step B — Refresh Trusted Edge CIDRs in Nginx
Keep `infra/nginx/snippets/cdn-real-ip.conf` synced with your chosen provider's official IP list before every major release:
- **ArvanCloud**: `https://www.arvancloud.ir/en/ips.txt`
- **Derak Cloud**: check the published Edge IP ranges in your Derak panel.

After updating `cdn-real-ip.conf`, test and reload Nginx without downtime:
```bash
docker exec endoora-prod-nginx nginx -t && docker exec endoora-prod-nginx nginx -s reload
```

### Step C — Lock Origin Ports 80/443 to CDN IPs Only (Prevent Origin Bypass!)
If attackers discover your server's raw IP, they can bypass ArvanCloud/Derak WAF completely unless the host firewall blocks direct traffic. On Ubuntu/Debian with `ufw` (or `nftables`):
```bash
# 1. Always keep SSH/VPN allowed first so you never lock yourself out!
sudo ufw allow 22/tcp
# sudo ufw allow 51820/udp   # If using WireGuard VPN

# 2. Allow ports 80/443 ONLY from your domestic CDN CIDRs
for cidr in $(curl -fsSL https://www.arvancloud.ir/en/ips.txt); do
  sudo ufw allow proto tcp from "$cidr" to any port 80,443
done

# 3. Deny all other direct access to 80/443
sudo ufw deny 80/tcp
sudo ufw deny 443/tcp
sudo ufw status numbered
```
*(Important: If you use Let's Encrypt HTTP-01 renewal, switch to DNS-01 via ArvanCloud API or allow the ACME challenge through the CDN proxy.)*

---

## 3. Accessing Django `/admin/` Safely

By default, `infra/nginx/snippets/admin-allowlist.conf` allows only loopback (`127.0.0.1`, `::1`) and private RFC1918/VPN subnets (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`).

- **Recommended (WireGuard VPN)**: Connect to your WireGuard server; Nginx sees your private VPN IP and permits `/admin/`.
- **Zero-setup alternative (SSH tunnel)**:
  ```bash
  ssh -L 8443:127.0.0.1:443 deploy@your-server-ip
  ```
- **Static Office IP**: Add `allow <YOUR_STATIC_IP>/32;` above `deny all;` in `infra/nginx/snippets/admin-allowlist.conf` and reload Nginx.

---

## 4. Resource Budget & Tuning (8 vCPU / 16 GB RAM Default)

Every limit in `infra/docker-compose.prod.yml` can be overridden in `.env` without editing compose files:

| Service | Default Memory | Default CPU | Key Env Overrides |
| :--- | :---: | :---: | :--- |
| `postgres` | `3G` | `2.0` | `ENDOORA_POSTGRES_MEMORY`, `ENDOORA_POSTGRES_CPUS` |
| `pgbouncer` | `256M` | `0.5` | `ENDOORA_PGBOUNCER_MAX_CLIENT_CONN` (`1000`), `ENDOORA_PGBOUNCER_DEFAULT_POOL_SIZE` (`40`) |
| `redis` | `1536M` (`1200mb` maxmemory) | `1.0` | `ENDOORA_REDIS_MEMORY`, `ENDOORA_REDIS_MAXMEMORY` |
| `api` | `2560M` | `2.5` | `ENDOORA_API_WORKERS` (`4`), `ENDOORA_API_THREADS` (`4`) |
| `worker` | `1G` | `1.0` | `ENDOORA_WORKER_MEMORY`, `ENDOORA_WORKER_CPUS` |
| `speech` | `3584M` | `2.0` | `ENDOORA_SPEECH_MAX_CONCURRENT_TTS` (`4`), `ENDOORA_SPEECH_MAX_CONCURRENT_STT` (`2`) |
| `web` | `2G` (`1536MB` V8 heap) | `1.5` | `ENDOORA_WEB_MEMORY`, `ENDOORA_WEB_NODE_OPTIONS` |
| `nginx` | `512M` | `1.0` | `ENDOORA_NGINX_MEMORY`, `ENDOORA_NGINX_CPUS` |

---

## 5. Proof-of-Work & Security Flags

| Variable | Production Default | Purpose |
| :--- | :---: | :--- |
| `ENDOORA_POW_REQUIRED` | `1` | Enforces silent ALTCHA SHA-256 PoW on OTP request, login, register, and waitlist. Set `0` for emergency bypass. |
| `ENDOORA_POW_MAX_NUMBER` | `45000` | Difficulty bound (~80–180 ms in browsers). Raise to `100000` during active bot attacks. |
| `ENDOORA_POW_TTL_SECONDS` | `300` | Challenge expiry (seconds) + Redis single-use replay TTL. |
| `ENDOORA_TRUST_X_REAL_IP` | `1` | Instructs Django `IPRateLimitMiddleware` to use Nginx-verified `X-Real-IP` instead of spoofable `X-Forwarded-For`. |
| `ENDOORA_CSP_REPORT_ONLY` | `0` | Enforces `Content-Security-Policy` in production (`1` = report-only). |
| `ENDOORA_IP_RATE_LIMIT_PER_MINUTE` | `240` | NAT-friendly Django app-layer rate-limit backstop per verified IP. |
