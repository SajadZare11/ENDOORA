import { endooraApi } from "./endoora-api";

export interface ApmMetrics {
  scope: "process";
  sample_count: number;
  last_request_at: string | null;
  p50_latency_ms: number | null;
  p95_latency_ms: number | null;
  p99_latency_ms: number | null;
  error_rate_percentage: number | null;
}

export interface IncidentAlertItem {
  id: string;
  title: string;
  title_fa: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "INFO";
  component: "API" | "DATABASE" | "REDIS" | "AI_GATEWAY" | "WORKER" | "NETWORK";
  status: "ACTIVE" | "ACKNOWLEDGED" | "RESOLVED";
  details: string;
  threshold_breach: string;
  triggered_at: string;
  acknowledged_at: string | null;
  resolved_at: string | null;
}

export interface AlertsSummary {
  active_count: number;
  acknowledged_count: number;
  resolved_count: number;
  active_items: IncidentAlertItem[];
  recent_resolved: IncidentAlertItem[];
}

export interface ObservabilityOverview {
  status: string;
  service_name: string;
  environment: string;
  evaluated_at: string;
  apm_metrics: ApmMetrics;
  database_pool: { status: "ok" | "error" };
  redis_cache: { status: "ok" | "error" };
  worker_queues: { status: "unavailable" };
  alerts_summary: AlertsSummary;
}

export interface TraceSpan {
  id: string;
  trace_id: string;
  span_id: string;
  parent_span_id: string | null;
  service_name: string;
  operation_name: string;
  duration_ms: number;
  status: "OK" | "ERROR" | "WARNING";
  http_method?: string;
  http_status?: number;
  metadata?: Record<string, unknown>;
  created_at: string;
}

export interface WaterfallTrace {
  trace_id: string;
  root_service: string;
  root_operation: string;
  total_duration_ms: number;
  http_status: number;
  status: string;
  span_count: number;
  timestamp: string;
  spans: TraceSpan[];
}

export interface StructuredLogItem {
  timestamp: string;
  level: "INFO" | "WARNING" | "ERROR" | "CRITICAL";
  trace_id: string;
  correlation_id: string;
  method: string;
  path: string;
  status_code: number;
  duration_ms: number;
  client_ip: string;
  user_id: string | null;
}

export function fetchObservabilityOverview(): Promise<ObservabilityOverview> {
  return endooraApi<ObservabilityOverview>("/observability/overview/");
}

export async function fetchWaterfallTraces(limit: number = 20): Promise<WaterfallTrace[]> {
  const data = await endooraApi<{ traces?: WaterfallTrace[] }>(
    `/observability/traces/?limit=${limit}`
  );
  return data.traces || [];
}

export async function fetchStructuredLogs(
  limit: number = 50,
  level?: string,
  search?: string
): Promise<StructuredLogItem[]> {
  const params = new URLSearchParams({ limit: String(limit) });
  if (level && level !== "ALL") params.set("level", level);
  if (search) params.set("search", search);

  const data = await endooraApi<{ logs?: StructuredLogItem[] }>(
    `/observability/logs/?${params.toString()}`
  );
  return data.logs || [];
}

export async function acknowledgeIncidentAlert(alertId: string): Promise<{ success: boolean; message?: string }> {
  try {
    return await endooraApi<{ success: boolean; message?: string }>(
      `/observability/alerts/${encodeURIComponent(alertId)}/ack/`,
      { method: "POST" }
    );
  } catch {
    return { success: false, message: "خطا در تایید هشدار" };
  }
}

export async function simulateLatencyDrill(durationMs: number = 480): Promise<{ success: boolean; message?: string }> {
  try {
    return await endooraApi<{ success: boolean; message?: string }>(
      "/observability/drill/latency/",
      { method: "POST", json: { duration_ms: durationMs } }
    );
  } catch {
    return { success: false, message: "خطا در اجرای مانور" };
  }
}
