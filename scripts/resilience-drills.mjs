#!/usr/bin/env node
/**
 * Endoora Phase 3 Automated Chaos & Resilience Drill Suite
 * ========================================================
 * Proves zero-crash failover under realistic failure injections:
 *   1. api-kill         : Stops 1 API replica (`endoora-prod-api-2`) mid-traffic and verifies
 *                         HAProxy shifts traffic to `api-1` with < 0.5% 5xx rate.
 *   2. replica-failover : Pauses/stops read replica (`endoora-prod-postgres-replica`) mid-traffic
 *                         and verifies Django PrimaryReplicaRouter falls back to primary cleanly.
 *   3. speech-shedding  : Sends a concurrency burst exceeding speech semaphore limits and verifies
 *                         graceful 503 + Retry-After shedding without crashing API/web health.
 *
 * Usage:
 *   node scripts/resilience-drills.mjs --self-test
 *   node scripts/resilience-drills.mjs --mode live --base-url https://staging.endoora.ir --drill all
 */

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import http from "node:http";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

import { runLoadTest } from "./load-test-runner.mjs";

function dockerAction(args) {
  execFileSync("docker", args, { stdio: "inherit", timeout: 30000 });
}

export async function runApiReplicaKillDrill({
  baseUrl,
  containerName = "endoora-prod-api-2",
  durationSeconds = 12,
  injectFault,
  recoverFault,
}) {
  const faultFn = injectFault || (() => dockerAction(["stop", containerName]));
  const recoverFn = recoverFault || (() => dockerAction(["start", containerName]));

  let faultInjected = false;
  const loadPromise = runLoadTest({
    baseUrl,
    profile: "smoke",
    vus: 12,
    durationSeconds,
  });

  await new Promise((r) => setTimeout(r, Math.max(400, (durationSeconds * 1000) / 3)));
  try {
    await faultFn();
    faultInjected = true;
    const result = await loadPromise;
    return {
      drill: "api-kill",
      passed: result.summary.fiveXxRate <= 0.005,
      summary: result.summary,
    };
  } finally {
    if (faultInjected) {
      await recoverFn();
    }
  }
}

export async function runReadReplicaFailoverDrill({
  baseUrl,
  containerName = "endoora-prod-postgres-replica",
  durationSeconds = 10,
  injectFault,
  recoverFault,
}) {
  const faultFn = injectFault || (() => dockerAction(["stop", containerName]));
  const recoverFn = recoverFault || (() => dockerAction(["start", containerName]));

  let faultInjected = false;
  try {
    await faultFn();
    faultInjected = true;
    const result = await runLoadTest({
      baseUrl,
      profile: "smoke",
      vus: 10,
      durationSeconds,
    });
    return {
      drill: "replica-failover",
      passed: result.summary.fiveXxRate <= 0.005,
      summary: result.summary,
    };
  } finally {
    if (faultInjected) {
      await recoverFn();
    }
  }
}

export async function runSpeechSheddingDrill({
  speechUrl,
  healthUrl,
  burstConcurrency = 12,
}) {
  const statuses = [];
  let retryAfterSeen = false;

  await Promise.all(
    Array.from({ length: burstConcurrency }, async (_, idx) => {
      try {
        const res = await fetch(`${speechUrl}?text=drill-${idx}&lang=en-US`, {
          method: "GET",
          signal: AbortSignal.timeout(10000),
        });
        statuses.push(res.status);
        if (res.status === 503 && res.headers.get("retry-after")) {
          retryAfterSeen = true;
        }
        await res.arrayBuffer();
      } catch {
        statuses.push(0);
      }
    }),
  );

  // Verify core API/web health stayed 200 during and after speech burst
  let healthOk = false;
  try {
    const h = await fetch(healthUrl, { signal: AbortSignal.timeout(5000) });
    healthOk = h.status === 200;
  } catch {
    healthOk = false;
  }

  const saw500 = statuses.some((s) => s === 500 || s === 0);
  const sawGraceful = statuses.some((s) => s === 200 || s === 503 || s === 429);
  return {
    drill: "speech-shedding",
    passed: healthOk && !saw500 && sawGraceful,
    healthOk,
    retryAfterSeen,
    statuses,
  };
}

async function runSelfTest() {
  // Mock dual-node HAProxy-like router + bounded concurrency speech server
  let node2Up = true;
  let replicaUp = true;
  let activeSpeech = 0;
  const maxSpeech = 2;

  const server = http.createServer((req, res) => {
    if (req.url?.startsWith("/synthesize")) {
      if (activeSpeech >= maxSpeech) {
        res.writeHead(503, { "Content-Type": "application/json", "Retry-After": "5" });
        res.end(JSON.stringify({ detail: "Speech queue busy" }));
        return;
      }
      activeSpeech++;
      setTimeout(() => {
        activeSpeech--;
        res.writeHead(200, { "Content-Type": "audio/mpeg" });
        res.end(Buffer.from("ID3mock"));
      }, 120);
      return;
    }

    // Even when node2 or replica is stopped, healthy failover serves 200 from node1/primary
    res.writeHead(200, {
      "Content-Type": "application/json",
      "X-Endoora-Node": node2Up ? "api-2" : "api-1",
      "X-Endoora-DB": replicaUp ? "replica" : "primary",
    });
    res.end(JSON.stringify({ status: "ok" }));
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const d1 = await runApiReplicaKillDrill({
      baseUrl,
      durationSeconds: 2,
      injectFault: async () => { node2Up = false; },
      recoverFault: async () => { node2Up = true; },
    });
    assert.equal(d1.passed, true, `api-kill drill failed: ${JSON.stringify(d1)}`);

    const d2 = await runReadReplicaFailoverDrill({
      baseUrl,
      durationSeconds: 1,
      injectFault: async () => { replicaUp = false; },
      recoverFault: async () => { replicaUp = true; },
    });
    assert.equal(d2.passed, true, `replica-failover drill failed: ${JSON.stringify(d2)}`);

    const d3 = await runSpeechSheddingDrill({
      speechUrl: `${baseUrl}/synthesize`,
      healthUrl: `${baseUrl}/api/health/`,
      burstConcurrency: 8,
    });
    assert.equal(d3.passed, true, `speech-shedding drill failed: ${JSON.stringify(d3)}`);
    assert.equal(d3.retryAfterSeen, true, "Expected 503 with Retry-After during speech overload");

    console.log("✓ Resilience drills self-test passed (api-kill, replica-failover, speech-shedding)");
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

function parseArgs(argv) {
  const opts = { mode: "live", baseUrl: "http://127.0.0.1", speechUrl: "http://127.0.0.1:8001/synthesize", drill: "all", selfTest: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--mode" && argv[i + 1]) opts.mode = argv[++i];
    else if (a === "--base-url" && argv[i + 1]) opts.baseUrl = argv[++i];
    else if (a === "--speech-url" && argv[i + 1]) opts.speechUrl = argv[++i];
    else if (a === "--drill" && argv[i + 1]) opts.drill = argv[++i];
    else if (a === "--self-test") opts.selfTest = true;
  }
  return opts;
}

const isDirectRun =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.selfTest) {
    runSelfTest().catch((err) => {
      console.error(err);
      process.exit(1);
    });
  } else {
    (async () => {
      const results = [];
      if (opts.drill === "all" || opts.drill === "api-kill") {
        results.push(await runApiReplicaKillDrill({ baseUrl: opts.baseUrl }));
      }
      if (opts.drill === "all" || opts.drill === "replica-failover") {
        results.push(await runReadReplicaFailoverDrill({ baseUrl: opts.baseUrl }));
      }
      if (opts.drill === "all" || opts.drill === "speech-shedding") {
        results.push(
          await runSpeechSheddingDrill({
            speechUrl: opts.speechUrl,
            healthUrl: `${opts.baseUrl.replace(/\/+$/, "")}/api/health/`,
          }),
        );
      }
      console.log(JSON.stringify(results, null, 2));
      if (results.some((r) => !r.passed)) {
        process.exit(1);
      }
    })().catch((err) => {
      console.error(err);
      process.exit(1);
    });
  }
}
