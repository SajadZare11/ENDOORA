#!/usr/bin/env node
/**
 * Endoora Phase 3 Zero-Install Node 24 HTTP Load & Launch-Grade SLO Proof Runner
 * ==============================================================================
 * Runs concurrent virtual-user HTTP load profiles without requiring k6/Docker,
 * computes exact p50/p90/p95/p99 latencies and status histograms, and enforces
 * Endoora's Launch-Grade SLOs:
 *   - Public routes p95 < 500ms
 *   - API routes    p95 < 1200ms
 *   - 5xx / network error rate < 0.5%
 *
 * Usage:
 *   node scripts/load-test-runner.mjs --base-url https://staging.endoora.ir --profile smoke --vus 30 --duration 20
 *   node scripts/load-test-runner.mjs --self-test
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import process from "node:process";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";

export const DEFAULT_SLOS = {
  publicP95Ms: 500,
  apiP95Ms: 1200,
  max5xxRate: 0.005, // 0.5%
  minAbuseBlockedRate: 0.8,
};

export function percentile(sortedValues, p) {
  if (!sortedValues.length) return 0;
  const idx = Math.min(sortedValues.length - 1, Math.max(0, Math.ceil((p / 100) * sortedValues.length) - 1));
  return Number(sortedValues[idx].toFixed(2));
}

export function evaluateSlos(summary, profile, slos = DEFAULT_SLOS) {
  const failures = [];
  if (summary.fiveXxRate > slos.max5xxRate) {
    failures.push(`5xx/network error rate ${(summary.fiveXxRate * 100).toFixed(2)}% exceeded ${(slos.max5xxRate * 100).toFixed(2)}% SLO`);
  }
  if (profile === "abuse-proof") {
    if (summary.abuseBlockedRate < slos.minAbuseBlockedRate) {
      failures.push(`Abuse block rate ${(summary.abuseBlockedRate * 100).toFixed(1)}% below ${(slos.minAbuseBlockedRate * 100).toFixed(1)}% threshold`);
    }
  } else {
    if (summary.publicLatency.count > 0 && summary.publicLatency.p95 > slos.publicP95Ms) {
      failures.push(`Public p95 ${summary.publicLatency.p95}ms exceeded ${slos.publicP95Ms}ms SLO`);
    }
    if (summary.apiLatency.count > 0 && summary.apiLatency.p95 > slos.apiP95Ms) {
      failures.push(`API p95 ${summary.apiLatency.p95}ms exceeded ${slos.apiP95Ms}ms SLO`);
    }
  }
  return { passed: failures.length === 0, failures };
}

function summarizeLatencies(samples) {
  const sorted = [...samples].sort((a, b) => a - b);
  return {
    count: sorted.length,
    p50: percentile(sorted, 50),
    p90: percentile(sorted, 90),
    p95: percentile(sorted, 95),
    p99: percentile(sorted, 99),
    max: sorted.length ? Number(sorted[sorted.length - 1].toFixed(2)) : 0,
  };
}

export async function runLoadTest({
  baseUrl,
  profile = "smoke",
  vus = 20,
  durationSeconds = 15,
  timeoutMs = 10000,
  slos = DEFAULT_SLOS,
}) {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const publicPaths = ["/skills", "/high-school", "/books", "/api/site-content"];
  const apiPaths = ["/api/health/", "/api/security/health/", "/api/security/pow-challenge/", "/api/auth/register/"];

  const publicSamples = [];
  const apiSamples = [];
  const statusCounts = {};
  let totalRequests = 0;
  let fiveXxOrNetwork = 0;
  let abuseBlocked = 0;

  const startMs = performance.now();
  const stopAtMs = startMs + durationSeconds * 1000;

  async function worker(workerId) {
    let iter = 0;
    while (performance.now() < stopAtMs) {
      iter++;
      let url;
      let tier;
      let init = { method: "GET", headers: { Accept: "application/json, text/html" } };

      if (profile === "abuse-proof") {
        tier = "abuse";
        url = `${cleanBase}/api/auth/otp/request/`;
        init = {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ identifier: `bot-${workerId}@example.invalid`, purpose: "password_reset" }),
        };
      } else if ((workerId + iter) % 10 < 7) {
        tier = "public";
        url = `${cleanBase}${publicPaths[(workerId + iter) % publicPaths.length]}`;
      } else {
        tier = "api";
        url = `${cleanBase}${apiPaths[(workerId + iter) % apiPaths.length]}`;
      }

      const t0 = performance.now();
      let status = 0;
      try {
        const res = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
        status = res.status;
        await res.arrayBuffer();
      } catch {
        status = 0;
      }
      const elapsed = performance.now() - t0;

      totalRequests++;
      const key = String(status);
      statusCounts[key] = (statusCounts[key] || 0) + 1;

      if (status === 0 || status >= 500) {
        fiveXxOrNetwork++;
      }
      if (tier === "abuse" && (status === 403 || status === 429)) {
        abuseBlocked++;
      } else if (tier === "public") {
        publicSamples.push(elapsed);
      } else if (tier === "api") {
        apiSamples.push(elapsed);
      }

      // Brief think-time pacing (shorter on spike/abuse profiles)
      const pauseMs = profile === "exam-spike" || profile === "abuse-proof" ? 25 : 75;
      if (performance.now() + pauseMs < stopAtMs) {
        await new Promise((r) => setTimeout(r, pauseMs));
      }
    }
  }

  await Promise.all(Array.from({ length: Math.max(1, vus) }, (_, i) => worker(i)));

  const elapsedSeconds = Math.max(0.001, (performance.now() - startMs) / 1000);
  const summary = {
    baseUrl: cleanBase,
    profile,
    vus,
    durationSeconds: Number(elapsedSeconds.toFixed(2)),
    totalRequests,
    rps: Number((totalRequests / elapsedSeconds).toFixed(2)),
    statusCounts,
    fiveXxCount: fiveXxOrNetwork,
    fiveXxRate: totalRequests > 0 ? Number((fiveXxOrNetwork / totalRequests).toFixed(5)) : 0,
    abuseBlockedRate: totalRequests > 0 ? Number((abuseBlocked / totalRequests).toFixed(5)) : 0,
    publicLatency: summarizeLatencies(publicSamples),
    apiLatency: summarizeLatencies(apiSamples),
  };

  const slo = evaluateSlos(summary, profile, slos);
  return { summary, slo };
}

async function runSelfTest() {
  const server = http.createServer((req, res) => {
    if (req.url === "/api/auth/otp/request/" && req.method === "POST") {
      res.writeHead(403, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ code: "pow_verification_failed" }));
      return;
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true, path: req.url }));
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  try {
    const smoke = await runLoadTest({ baseUrl, profile: "smoke", vus: 10, durationSeconds: 2 });
    assert.ok(smoke.summary.totalRequests > 20, "Expected >20 smoke requests");
    assert.equal(smoke.slo.passed, true, `Smoke SLO failed: ${smoke.slo.failures.join("; ")}`);

    const abuse = await runLoadTest({ baseUrl, profile: "abuse-proof", vus: 5, durationSeconds: 1 });
    assert.ok(abuse.summary.totalRequests > 10, "Expected >10 abuse requests");
    assert.equal(abuse.slo.passed, true, `Abuse SLO failed: ${abuse.slo.failures.join("; ")}`);

    console.log(
      `✓ Load runner self-test passed (smoke: ${smoke.summary.totalRequests} reqs @ ${smoke.summary.rps} rps, public p95=${smoke.summary.publicLatency.p95}ms; abuse blocked=${(abuse.summary.abuseBlockedRate * 100).toFixed(0)}%)`,
    );
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

function parseArgs(argv) {
  const opts = { baseUrl: "http://127.0.0.1:3000", profile: "smoke", vus: 20, duration: 15, jsonOut: "", selfTest: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--base-url" && argv[i + 1]) opts.baseUrl = argv[++i];
    else if (a === "--profile" && argv[i + 1]) opts.profile = argv[++i];
    else if (a === "--vus" && argv[i + 1]) opts.vus = Number(argv[++i]);
    else if (a === "--duration" && argv[i + 1]) opts.duration = Number(argv[++i]);
    else if (a === "--json-out" && argv[i + 1]) opts.jsonOut = argv[++i];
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
    runLoadTest({
      baseUrl: opts.baseUrl,
      profile: opts.profile,
      vus: opts.vus,
      durationSeconds: opts.duration,
    })
      .then((result) => {
        console.log(JSON.stringify(result, null, 2));
        if (opts.jsonOut) {
          fs.writeFileSync(opts.jsonOut, JSON.stringify(result, null, 2) + "\n", "utf8");
        }
        if (!result.slo.passed) {
          console.error(`SLO FAILED: ${result.slo.failures.join(" | ")}`);
          process.exit(1);
        }
      })
      .catch((err) => {
        console.error(err);
        process.exit(1);
      });
  }
}
