import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  requiresPowForPath,
  sha256HexSync,
  solvePowChallenge,
} from "../apps/web/lib/pow.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

console.log("Running Endoora Phase 1 Security & Scaling Verification...");

// 1. Verify pure-TS SHA-256 matches Node crypto across multiple inputs
for (const sample of [
  "",
  "abc",
  "endoora.ir",
  "a".repeat(55),
  "a".repeat(56),
  "a".repeat(64),
  "0123456789abcdef01234567?expires=1893456000:42195",
]) {
  const expected = crypto.createHash("sha256").update(sample, "utf8").digest("hex");
  const actual = sha256HexSync(sample);
  assert.equal(actual, expected, `SHA-256 mismatch for input length ${sample.length}`);
}
console.log("  ✓ sha256HexSync matches Node crypto.createHash('sha256')");

// 2. Verify end-to-end silent ALTCHA PoW solving
{
  const salt = `a1b2c3d4e5f6a1b2c3d4e5f6?expires=${Math.floor(Date.now() / 1000) + 300}`;
  const secretNumber = 7331;
  const challenge = crypto
    .createHash("sha256")
    .update(`${salt}${secretNumber}`, "utf8")
    .digest("hex");
  const signature = crypto.createHash("sha256").update(`sig:${challenge}`).digest("hex");

  const token = await solvePowChallenge({
    required: true,
    algorithm: "SHA-256",
    challenge,
    maxnumber: 10000,
    salt,
    signature,
  });

  const decoded = JSON.parse(Buffer.from(token, "base64").toString("utf8"));
  assert.equal(decoded.algorithm, "SHA-256");
  assert.equal(decoded.challenge, challenge);
  assert.equal(decoded.number, secretNumber);
  assert.equal(decoded.salt, salt);
  assert.equal(decoded.signature, signature);
}
console.log("  ✓ solvePowChallenge produces valid ALTCHA base64 token");

// 3. Verify PoW path matching
assert.equal(requiresPowForPath("/auth/login/", "POST"), true);
assert.equal(requiresPowForPath("/auth/register/", "POST"), true);
assert.equal(requiresPowForPath("/auth/otp/request/", "POST"), true);
assert.equal(requiresPowForPath("/backend/api/waitlist/", "POST"), true);
assert.equal(requiresPowForPath("/auth/register/", "GET"), false);
assert.equal(requiresPowForPath("/courses/1/lessons/2/complete/", "POST"), false);
console.log("  ✓ requiresPowForPath protects auth, OTP, register, and waitlist POSTs only");

// 4. Verify Nginx Phase 1 configs & snippets
const nginxConf = fs.readFileSync(path.join(root, "infra/nginx/nginx.conf"), "utf8");
const endooraConf = fs.readFileSync(path.join(root, "infra/nginx/conf.d/endoora.conf"), "utf8");
const cdnSnippet = fs.readFileSync(path.join(root, "infra/nginx/snippets/cdn-real-ip.conf"), "utf8");
const adminSnippet = fs.readFileSync(path.join(root, "infra/nginx/snippets/admin-allowlist.conf"), "utf8");
const headersSnippet = fs.readFileSync(path.join(root, "infra/nginx/snippets/security-headers.conf"), "utf8");

for (const token of [
  "limit_req_status 429;",
  "limit_conn_status 429;",
  "zone=endoora_otp_req:",
  "zone=endoora_auth_strict:",
  "limit_req_zone $binary_remote_addr zone=endoora_auth_strict:10m rate=10r/m;",
  'limit_req_zone "password_login" zone=endoora_login_queue:1m rate=5r/s;',
  "zone=endoora_admin_strict:",
  "zone=endoora_api_general:",
  "zone=endoora_web_general:",
  "proxy_cache_path /var/cache/nginx/endoora_microcache",
  "endoora_sessionid=",
]) {
  assert.ok(nginxConf.includes(token), `nginx.conf missing ${token}`);
}

for (const token of [
  "include /etc/nginx/snippets/cdn-real-ip.conf;",
  "include /etc/nginx/snippets/admin-allowlist.conf;",
  "include /etc/nginx/snippets/security-headers.conf;",
  "ssl_stapling off;",
  "limit_conn endoora_conn_per_ip 60;",
  "limit_req zone=endoora_otp_req",
  "proxy_cache endoora_microcache;",
  "proxy_cache_lock on;",
  "proxy_set_header X-Forwarded-For $remote_addr;",
]) {
  assert.ok(endooraConf.includes(token), `endoora.conf missing ${token}`);
}
assert.ok(cdnSnippet.includes("real_ip_recursive on;"), "cdn-real-ip.conf missing real_ip_recursive");
const loginLocation = endooraConf.split("location ~ ^/(?:backend/)?api/auth/login/?$ {")[1]?.split("}")[0] ?? "";
assert.match(loginLocation, /limit_req zone=endoora_auth_strict burst=10 nodelay;\s+limit_req zone=endoora_login_queue burst=1024 delay=24;/);
for (const token of ["limit_conn endoora_conn_per_ip 15;", "proxy_next_upstream off;",
  "proxy_pass http://login_upstream;", "proxy_cache off;", "proxy_read_timeout 75s;"]) {
  assert.ok(loginLocation.includes(token), `Missing login safeguard ${token}`);
}
assert.ok(adminSnippet.includes("deny all;"), "admin-allowlist.conf missing deny all");
assert.ok(headersSnippet.includes("Strict-Transport-Security"), "security-headers.conf missing HSTS");
console.log("  ✓ Nginx edge rate-limiting, microcaching, real-IP, and /admin/ allowlist verified");

// 5. Verify docker-compose.prod.yml Phase 1 scaling invariants
const composeProd = fs.readFileSync(path.join(root, "infra/docker-compose.prod.yml"), "utf8");
for (const token of [
  "pgbouncer:",
  "POOL_MODE: transaction",
  "max_connections=200",
  "--maxmemory",
  "volatile-lru",
  "GUNICORN_THREADS:",
  "ENDOORA_POW_REQUIRED:",
  "ENDOORA_SPEECH_MAX_CONCURRENT_TTS:",
  "NODE_OPTIONS:",
  "./nginx/snippets:/etc/nginx/snippets:ro",
  "endoora_prod_nginx_cache:/var/cache/nginx",
]) {
  assert.ok(composeProd.includes(token), `docker-compose.prod.yml missing ${token}`);
}
const limitMatches = composeProd.match(/resources:\s*\r?\n\s*limits:/g) || [];
assert.ok(limitMatches.length >= 8, `Expected resource limits on at least 8 services, found ${limitMatches.length}`);
console.log(`  ✓ Production compose includes PgBouncer, Redis caps, Postgres tuning, and ${limitMatches.length} service resource limits`);

console.log("\n✅ Phase 1 security & scaling verification passed!");
