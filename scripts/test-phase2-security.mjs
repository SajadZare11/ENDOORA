import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { buildSigV4Headers } from "./sync-media-to-s3.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

console.log("Running Endoora Phase 2 Hardening & Heavy-Load Safety Verification...");

// 1. Verify Security Compose Overlay (CrowdSec + ModSecurity CRS + ClamAV)
const secCompose = fs.readFileSync(path.join(root, "infra/docker-compose.security.yml"), "utf8");
for (const token of [
  "clamav:",
  "clamav/clamav:",
  "ENDOORA_CLAMAV_ENABLED:",
  "ENDOORA_CLAMAV_FAIL_OPEN:",
  "waf:",
  "owasp/modsecurity-crs:",
  "crowdsec:",
  "crowdsecurity/crowdsec:",
  "endoora-exclusions.conf",
  "endoora-auth-bf.yaml",
]) {
  assert.ok(secCompose.includes(token), `docker-compose.security.yml missing ${token}`);
}
assert.ok(fs.existsSync(path.join(root, "infra/security/modsecurity/endoora-exclusions.conf")));
assert.ok(fs.existsSync(path.join(root, "infra/security/crowdsec/acquis.yaml")));
assert.ok(fs.existsSync(path.join(root, "infra/security/crowdsec/scenarios/endoora-auth-bf.yaml")));
console.log("  ✓ Security overlay (CrowdSec + ModSecurity CRS + ClamAV) verified");

// 2. Verify Async Celery Overlay
const asyncCompose = fs.readFileSync(path.join(root, "infra/docker-compose.async.yml"), "utf8");
for (const token of [
  "celery-worker:",
  "celery-beat:",
  "redis://redis:6379/1",
  "default,emails,notifications,exports,security",
]) {
  assert.ok(asyncCompose.includes(token), `docker-compose.async.yml missing ${token}`);
}
console.log("  ✓ Async Celery overlay (worker + beat on Redis DB 1) verified");

// 3. Verify Observability & GlitchTip Overlay + Dashboards + Alerts
const obsCompose = fs.readFileSync(path.join(root, "infra/docker-compose.observability.yml"), "utf8");
for (const token of [
  "prometheus:",
  "alertmanager:",
  "grafana:",
  "postgres-exporter:",
  "redis-exporter:",
  "nginx-exporter:",
  "glitchtip-web:",
  "glitchtip-worker:",
  "127.0.0.1:9090:9090",
  "127.0.0.1:3001:3000",
  "127.0.0.1:8088:8000",
]) {
  assert.ok(obsCompose.includes(token), `docker-compose.observability.yml missing ${token}`);
}
const dashboardJson = JSON.parse(
  fs.readFileSync(path.join(root, "infra/observability/grafana/dashboards/endoora-overview.json"), "utf8"),
);
assert.equal(dashboardJson.uid, "endoora-prod-overview");
assert.ok(Array.isArray(dashboardJson.panels) && dashboardJson.panels.length >= 6);
const alertsYml = fs.readFileSync(path.join(root, "infra/observability/prometheus/alerts.yml"), "utf8");
for (const alertName of [
  "EndooraHigh5xxRate",
  "EndooraHighLatencyP95",
  "EndooraDatabaseDown",
  "EndooraClamAVDown",
  "EndooraMalwareUploadDetected",
  "EndooraPowAttackSurge",
  "EndooraCeleryQueueBacklog",
]) {
  assert.ok(alertsYml.includes(alertName), `alerts.yml missing ${alertName}`);
}
console.log("  ✓ Observability overlay (Prometheus + Alertmanager + Grafana + Exporters + GlitchTip) verified");

// 4. Verify Video Offload (CDN-first + X-Accel-Redirect) & S3 SigV4 signing
const videoRoute = fs.readFileSync(path.join(root, "apps/web/app/api/videos/stream/route.ts"), "utf8");
assert.ok(videoRoute.includes("cdn-redirect"), "stream/route.ts missing CDN-first redirect");
assert.ok(videoRoute.includes("X-Accel-Redirect"), "stream/route.ts missing X-Accel-Redirect");
assert.ok(videoRoute.includes("/internal-videos/"), "stream/route.ts missing /internal-videos/ handoff");

const endooraConf = fs.readFileSync(path.join(root, "infra/nginx/conf.d/endoora.conf"), "utf8");
assert.ok(endooraConf.includes("location ^~ /internal-videos/"), "endoora.conf missing internal-videos block");
assert.ok(endooraConf.includes("location = /nginx_status"), "endoora.conf missing nginx_status block");
assert.ok(endooraConf.includes("api/observability/metrics"), "endoora.conf missing metrics allowlist block");

const signed = buildSigV4Headers({
  method: "PUT",
  endpointUrl: "https://s3.ir-thr-at1.arvanstorage.ir",
  bucket: "endoora-media",
  key: "audio/test clip.mp3",
  region: "ir-thr-at1",
  accessKey: "AKIAEXAMPLE",
  secretKey: "SECRETEXAMPLE",
  payloadHash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  contentType: "audio/mpeg",
  cacheControl: "public, max-age=31536000, immutable",
  acl: "public-read",
  now: new Date("2026-12-23T12:00:00Z"),
});
assert.equal(signed.requestUrl, "https://s3.ir-thr-at1.arvanstorage.ir/endoora-media/audio/test%20clip.mp3");
assert.ok(signed.headers.Authorization.startsWith("AWS4-HMAC-SHA256 Credential=AKIAEXAMPLE/20261223/ir-thr-at1/s3/aws4_request"));
console.log("  ✓ Video CDN-first / X-Accel-Redirect offload and S3 SigV4 sync tool verified");

// 5. Verify GitHub CI Security Scanning job
const ciYml = fs.readFileSync(path.join(root, ".github/workflows/ci.yml"), "utf8");
for (const token of [
  "security-hardening:",
  "test-phase1-security.mjs",
  "test-phase2-security.mjs",
  "bandit",
  "aquasecurity/trivy-action",
]) {
  assert.ok(ciYml.includes(token), `ci.yml missing ${token}`);
}
console.log("  ✓ GitHub CI security-hardening job (Phase 1+2 + Bandit + Trivy) verified");

console.log("\n✅ Phase 2 hardening & heavy-load safety verification passed!");
