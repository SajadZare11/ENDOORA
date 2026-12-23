# Endoora Phase 3 — Load Proof, Multi-Node Scale & High-Availability Runbook

This runbook documents **Phase 3** horizontal scaling, PostgreSQL streaming replication + smart Django read routing, HAProxy + Keepalived edge HA, dedicated Speech node offload, launch-grade load proof (`k6` + zero-install Node 24 runner), and scripted failover/chaos drills.

---

## 1. Multi-Node Scaling Topologies

### Option A — Single-Host Horizontal Redundancy (Zero-Downtime Deploys & 2× App Throughput)
Run two stateless `api` replicas (`api`, `api-2`), two `web` replicas (`web`, `web-2`), HAProxy 3.1, and a PostgreSQL 17 streaming read replica (`postgres-replica` + `pgbouncer-ro`):

```bash
docker compose \
  -f infra/docker-compose.prod.yml \
  -f infra/docker-compose.ha-scale.yml \
  up -d
```

- Nginx automatically switches to `infra/haproxy/nginx-ha-upstreams.conf`, sending all API/Web requests through `haproxy:8000` / `haproxy:3000` using `leastconn` + 15s `slowstart` + active HTTP health checks.
- HAProxy Prometheus metrics are exposed internally on `127.0.0.1:8405/metrics` and stats UI on `127.0.0.1:8404/stats`.

### Option B — Multi-Server Split (3+ Iranian VPS / Bare-Metal Nodes)
When peak traffic exceeds ~1,500 concurrent learners or heavy speaking usage grows:
1. **Dedicated Speech/AI Node**: Deploy [docker-compose.speech-node.yml](file:///e:/0/Work/Website/The%20General%20Website/Endoora/infra/docker-compose.speech-node.yml) on a dedicated CPU/GPU server, firewall port `8001` to your private WireGuard subnet only, and set `ENDOORA_SPEECH_NODE1=<speech-node-ip>` on the app cluster.
2. **Primary + Read-Replica Database Tier**: Run PostgreSQL 17 Primary (`infra/postgres/init-replication.sh`) + Streaming Standby (`postgres-replica`) fronted by PgBouncer write (`pgbouncer`) and read (`pgbouncer-ro`) pools. Set `ENDOORA_DB_REPLICA_HOST=pgbouncer-ro` on all API nodes.
3. **Active/Passive Edge HA (Keepalived VRRP)**: Deploy two HAProxy nodes with `infra/keepalived/keepalived.conf.template` (`MASTER` priority `101` / `BACKUP` priority `100`) sharing a floating VIP so even losing an entire load-balancer host fails over in < 3 seconds.

---

## 2. Smart Django Primary/Replica Router (`apps/api/core/db_router.py`)

When `ENDOORA_DB_REPLICA_HOST` is configured:
- **Writes & migrations** always route to `default` (primary).
- **Strong-consistency apps** (`auth`, `accounts`, `sessions`, `online_exams`, `marketplace`, `ledger`, `audit`, `security`, `waitlist`, `admin`) always read from `default`.
- **Read-heavy catalog/learning reads** (`courses`, `content`, `questions`, `ielts`, `search`, `taxonomy`, `analytics`, etc.) automatically route to `replica`.
- **Read-after-write stickiness**: `PrimaryPinningMiddleware` pins any `POST`/`PUT`/`PATCH`/`DELETE` request to primary AND sets an `HttpOnly` short-lived cookie (`endoora_rw_pin`, default 5s via `ENDOORA_DB_REPLICA_STICKY_SECONDS`) so immediate follow-up `GET` requests always see freshly saved data.
- **Automatic failover circuit breaker**: If the read replica lags or becomes unreachable, `PrimaryReplicaRouter` trips its cooldown (`ENDOORA_DB_REPLICA_COOLDOWN_SECONDS=30`), shifts 100% of reads cleanly back to `default`, and reports `endoora_db_replica_up 0` to Prometheus (`EndooraReadReplicaDown` alert).

---

## 3. Running Launch-Grade Load Proofs (SLOs)

Default Launch-Grade SLO gates enforced automatically:
- Public routes (`/skills`, `/high-school`, `/books`, `/api/site-content`): **`p95 < 500 ms`**
- Dynamic API routes: **`p95 < 1,200 ms`**
- 5xx / transport error rate: **`< 0.5%`**
- Exam saves: **`0` dropped saves**

### Zero-Install Node 24 Runner (Windows or Linux)
```bash
# Quick local self-test (verifies runner + SLO evaluation)
npm run load:test:self

# Smoke proof against staging
node scripts/load-test-runner.mjs --base-url https://staging.endoora.ir --profile smoke --vus 30 --duration 30

# Exam-day spike proof
node scripts/load-test-runner.mjs --base-url https://staging.endoora.ir --profile exam-spike --vus 500 --duration 120 --json-out load-report.json

# OTP/login abuse proof (verifies 403 PoW + 429 rate limits)
node scripts/load-test-runner.mjs --base-url https://staging.endoora.ir --profile abuse-proof --vus 10 --duration 20
```

### Grafana k6 Full 1,500-VU Proof
```bash
# 1,500-VU ramp proof
docker run --rm -i --network host \
  -e BASE_URL=https://staging.endoora.ir \
  -e PROFILE=ramp -e PEAK_VUS=1500 \
  grafana/k6:0.56.0 run - < tests/load/k6/endoora-slo.js

# 1,500-VU exam-day spike proof
docker run --rm -i --network host \
  -e BASE_URL=https://staging.endoora.ir \
  -e PROFILE=exam_spike -e PEAK_VUS=1500 \
  grafana/k6:0.56.0 run - < tests/load/k6/endoora-slo.js
```

---

## 4. Running Automated Resilience & Chaos Drills

```bash
# Deterministic local self-test (no Docker required)
npm run drill:resilience:self

# Live staging chaos suite (stops api-2, stops postgres-replica, bursts speech)
node scripts/resilience-drills.mjs --mode live --base-url https://staging.endoora.ir --speech-url http://127.0.0.1:8001/synthesize --drill all
```
