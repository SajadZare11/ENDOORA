/**
 * Endoora Phase 3 Launch-Grade k6 Load & SLO Proof Suite
 * ======================================================
 * Profiles (via -e PROFILE=...):
 *   - smoke       : Quick 30s sanity check (20 VUs)
 *   - ramp        : Ramp up to PEAK_VUS (default 1500 VUs) over 6 minutes
 *   - exam_spike  : Sudden exam-day / Tamrin 20 surge (0 -> 1500 VUs in 20s)
 *   - abuse_proof : Verifies Nginx 429 rate-limits & 403 PoW enforcement on OTP/login
 *
 * Launch-Grade SLOs enforced automatically as k6 thresholds:
 *   - Public routes p95 < 500ms
 *   - Dynamic API routes p95 < 1200ms
 *   - 5xx / transport error rate < 0.5%
 *   - Zero dropped exam saves (when EXAM_SAVE_URL + SESSION_COOKIE supplied)
 *
 * Usage:
 *   docker run --rm -i --network host \
 *     -e BASE_URL=https://staging.endoora.ir \
 *     -e PROFILE=ramp -e PEAK_VUS=1500 \
 *     grafana/k6:0.56.0 run - < tests/load/k6/endoora-slo.js
 */

import http from "k6/http";
import { check, sleep } from "k6";
import { Rate, Trend } from "k6/metrics";

const BASE_URL = (__ENV.BASE_URL || "http://127.0.0.1:3000").replace(/\/+$/, "");
const PROFILE = (__ENV.PROFILE || "smoke").toLowerCase();
const PEAK_VUS = Number(__ENV.PEAK_VUS || 1500);
const EXAM_SAVE_URL = (__ENV.EXAM_SAVE_URL || "").trim();
const SESSION_COOKIE = (__ENV.SESSION_COOKIE || "").trim();

const publicLatency = new Trend("endoora_public_duration", true);
const apiLatency = new Trend("endoora_api_duration", true);
const serverErrorRate = new Rate("endoora_5xx_error_rate");
const examDropRate = new Rate("endoora_exam_save_drop_rate");
const abuseBlockedRate = new Rate("endoora_abuse_blocked_rate");

function buildScenarios() {
  if (PROFILE === "abuse_proof") {
    return {
      abuse_proof: {
        executor: "constant-vus",
        vus: 10,
        duration: "20s",
        exec: "runAbuseProof",
      },
    };
  }
  if (PROFILE === "exam_spike") {
    return {
      exam_spike: {
        executor: "ramping-vus",
        startVUs: 0,
        stages: [
          { duration: "20s", target: PEAK_VUS },
          { duration: "2m", target: PEAK_VUS },
          { duration: "30s", target: 0 },
        ],
        exec: "runMixedLearnerTraffic",
      },
    };
  }
  if (PROFILE === "ramp") {
    return {
      ramp_to_peak: {
        executor: "ramping-vus",
        startVUs: 0,
        stages: [
          { duration: "1m", target: Math.round(PEAK_VUS * 0.25) },
          { duration: "2m", target: Math.round(PEAK_VUS * 0.65) },
          { duration: "2m", target: PEAK_VUS },
          { duration: "1m", target: 0 },
        ],
        exec: "runMixedLearnerTraffic",
      },
    };
  }
  return {
    smoke: {
      executor: "constant-vus",
      vus: 20,
      duration: "30s",
      exec: "runMixedLearnerTraffic",
    },
  };
}

export const options = {
  scenarios: buildScenarios(),
  insecureSkipTLSVerify: __ENV.INSECURE_TLS === "1",
  thresholds:
    PROFILE === "abuse_proof"
      ? {
          endoora_abuse_blocked_rate: ["rate>0.80"],
          endoora_5xx_error_rate: ["rate<0.005"],
        }
      : {
          endoora_public_duration: ["p(95)<500"],
          endoora_api_duration: ["p(95)<1200"],
          endoora_5xx_error_rate: ["rate<0.005"],
          endoora_exam_save_drop_rate: ["rate==0"],
        },
};

const PUBLIC_PATHS = [
  "/skills",
  "/high-school",
  "/books",
  "/api/site-content",
];

const API_PATHS = [
  "/api/health/",
  "/api/security/health/",
  "/api/security/pow-challenge/",
  "/api/auth/register/",
];

function recordServerError(res) {
  const is5xxOrNet = res.status === 0 || res.status >= 500;
  serverErrorRate.add(is5xxOrNet);
  return !is5xxOrNet;
}

export function runMixedLearnerTraffic() {
  // 70% public browsing / microcached pages, 30% dynamic API
  if (Math.random() < 0.7) {
    const target = PUBLIC_PATHS[Math.floor(Math.random() * PUBLIC_PATHS.length)];
    const res = http.get(`${BASE_URL}${target}`, { tags: { tier: "public" } });
    publicLatency.add(res.timings.duration);
    recordServerError(res);
    check(res, {
      "public route returned 200 or 304": (r) => r.status === 200 || r.status === 304,
    });
  } else {
    const target = API_PATHS[Math.floor(Math.random() * API_PATHS.length)];
    const res = http.get(`${BASE_URL}${target}`, {
      headers: { Accept: "application/json" },
      tags: { tier: "api" },
    });
    apiLatency.add(res.timings.duration);
    recordServerError(res);
    check(res, {
      "api route healthy (<500)": (r) => r.status >= 200 && r.status < 500,
    });
  }

  // Optional live exam-save SLO probe (zero dropped exam saves)
  if (EXAM_SAVE_URL && SESSION_COOKIE && Math.random() < 0.15) {
    const res = http.post(
      `${BASE_URL}${EXAM_SAVE_URL}`,
      JSON.stringify({ answers: {} }),
      {
        headers: {
          "Content-Type": "application/json",
          Cookie: `endoora_sessionid=${SESSION_COOKIE}`,
        },
        tags: { tier: "exam_save" },
      },
    );
    apiLatency.add(res.timings.duration);
    const ok = recordServerError(res) && res.status < 500 && res.status !== 429;
    examDropRate.add(!ok);
  }

  sleep(0.5 + Math.random() * 1.0);
}

export function runAbuseProof() {
  const res = http.post(
    `${BASE_URL}/api/auth/otp/request/`,
    JSON.stringify({ identifier: "bot-probe@example.invalid", purpose: "password_reset" }),
    {
      headers: { "Content-Type": "application/json" },
      tags: { tier: "abuse_proof" },
    },
  );
  recordServerError(res);
  // Expect 403 (PoW rejected) or 429 (Nginx/DRF rate limit)
  const blocked = res.status === 403 || res.status === 429;
  abuseBlockedRate.add(blocked);
  check(res, {
    "unverified OTP burst blocked with 403 or 429": () => blocked,
  });
  sleep(0.1);
}
