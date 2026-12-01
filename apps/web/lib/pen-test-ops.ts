import { endooraApi } from "./endoora-api";

export interface SecurityProbeResult {
  id: string;
  name: string;
  name_fa: string;
  status: "PASS" | "FAIL" | "WARN";
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  details: string;
  details_fa: string;
  test_vector: string;
  defense_mechanism: string;
}

export interface SecurityScanReport {
  scan_id: string;
  score: number;
  total_probes: number;
  passed_count: number;
  failed_count: number;
  status: string;
  certification: string;
  scanned_at: string;
  duration_ms: number;
  probes: SecurityProbeResult[];
}

interface RawBackendProbe {
  id: string;
  name: string;
  name_fa?: string;
  status: "PASS" | "FAIL" | "WARN";
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  details: string;
  details_fa?: string;
  test_vector?: string;
  defense_mechanism?: string;
}

interface RawBackendScanReport {
  scan_id: string;
  score: number;
  total_probes: number;
  passed_count: number;
  failed_count: number;
  status: string;
  certification: string;
  scanned_at: string;
  duration_ms: number;
  probes: RawBackendProbe[];
}

function mapReport(raw: RawBackendScanReport): SecurityScanReport {
  return {
    ...raw,
    probes: (raw.probes || []).map((p) => ({
      id: p.id,
      name: p.name,
      name_fa: p.name_fa || p.name,
      status: p.status,
      severity: p.severity,
      details: p.details,
      details_fa: p.details_fa || p.details,
      test_vector: p.test_vector || "Automated OWASP verification probe",
      defense_mechanism: p.defense_mechanism || "Django Security & RBAC",
    })),
  };
}

export async function fetchSecurityScanReport(): Promise<SecurityScanReport> {
  const raw = await endooraApi<RawBackendScanReport>("/security/scanner/status/");
  return mapReport(raw);
}

export async function triggerSecurityScan(): Promise<SecurityScanReport> {
  const raw = await endooraApi<RawBackendScanReport>("/security/scanner/run/", {
    method: "POST",
  });
  return mapReport(raw);
}
