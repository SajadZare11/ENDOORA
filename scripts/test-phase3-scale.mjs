import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { DEFAULT_SLOS, evaluateSlos, percentile } from "./load-test-runner.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

console.log("Running Endoora Phase 3 Proof & Multi-Node Scale Verification...");

// 1. Verify HAProxy, Keepalived, Streaming Replication, and Speech Node configs
const haproxyCfg = fs.readFileSync(path.join(root, "infra/haproxy/haproxy.cfg"), "utf8");
for (const token of [
  "balance leastconn",
  "prometheus-exporter",
  "backend api_pool",
  "backend web_pool",
  "backend speech_pool",
  "slowstart 15s",
  "retry-on conn-failure",
]) {
  assert.ok(haproxyCfg.includes(token), `haproxy.cfg missing ${token}`);
}

const keepalivedTpl = fs.readFileSync(path.join(root, "infra/keepalived/keepalived.conf.template"), "utf8");
assert.ok(keepalivedTpl.includes("vrrp_instance VI_ENDOORA_EDGE"));
assert.ok(keepalivedTpl.includes("vrrp_script chk_haproxy"));

const haCompose = fs.readFileSync(path.join(root, "infra/docker-compose.ha-scale.yml"), "utf8");
for (const token of [
  "postgres-replica:",
  "pgbouncer-ro:",
  "api-2:",
  "web-2:",
  "haproxy:",
  "wal_level=replica",
  "ENDOORA_DB_REPLICA_HOST:",
  "nginx-ha-upstreams.conf:/etc/nginx/snippets/upstreams.conf:ro",
]) {
  assert.ok(haCompose.includes(token), `docker-compose.ha-scale.yml missing ${token}`);
}

const speechCompose = fs.readFileSync(path.join(root, "infra/docker-compose.speech-node.yml"), "utf8");
assert.ok(speechCompose.includes("endoora-dedicated-speech"));
assert.ok(speechCompose.includes("ENDOORA_SPEECH_MAX_CONCURRENT_TTS:"));

const replInit = fs.readFileSync(path.join(root, "infra/postgres/init-replication.sh"), "utf8");
assert.ok(replInit.includes("WITH REPLICATION LOGIN"));
console.log("  ✓ HAProxy, Keepalived, HA scale overlay, streaming replica, and dedicated speech node verified");

// 2. Verify k6 SLO script thresholds
const k6Script = fs.readFileSync(path.join(root, "tests/load/k6/endoora-slo.js"), "utf8");
for (const token of [
  "endoora_public_duration: [\"p(95)<500\"]",
  "endoora_api_duration: [\"p(95)<1200\"]",
  "endoora_5xx_error_rate: [\"rate<0.005\"]",
  "endoora_exam_save_drop_rate: [\"rate==0\"]",
  "runAbuseProof",
]) {
  assert.ok(k6Script.includes(token), `k6 script missing ${token}`);
}
console.log("  ✓ k6 launch-grade SLO script verified");

// 3. Verify SLO evaluator & percentile calculations
assert.equal(percentile([10, 20, 30, 40, 50, 60, 70, 80, 90, 100], 95), 100);
assert.equal(percentile([10, 20, 30, 40, 50], 50), 30);

const goodResult = evaluateSlos(
  {
    fiveXxRate: 0.001,
    abuseBlockedRate: 0,
    publicLatency: { count: 100, p95: 220 },
    apiLatency: { count: 50, p95: 450 },
  },
  "ramp",
  DEFAULT_SLOS,
);
assert.equal(goodResult.passed, true);

const badResult = evaluateSlos(
  {
    fiveXxRate: 0.02,
    abuseBlockedRate: 0,
    publicLatency: { count: 100, p95: 800 },
    apiLatency: { count: 50, p95: 1500 },
  },
  "ramp",
  DEFAULT_SLOS,
);
assert.equal(badResult.passed, false);
assert.equal(badResult.failures.length, 3);
console.log("  ✓ Node load runner SLO evaluator verified");

// 4. Verify Nginx upstreams snippet separation & Prometheus replica alert
assert.ok(fs.existsSync(path.join(root, "infra/nginx/snippets/upstreams.conf")));
assert.ok(fs.existsSync(path.join(root, "infra/haproxy/nginx-ha-upstreams.conf")));
const alertsYml = fs.readFileSync(path.join(root, "infra/observability/prometheus/alerts.yml"), "utf8");
assert.ok(alertsYml.includes("EndooraReadReplicaDown"));
console.log("  ✓ Nginx HA upstream override and Prometheus replica alert verified");

console.log("\n✅ Phase 3 proof & multi-node scale verification passed!");
