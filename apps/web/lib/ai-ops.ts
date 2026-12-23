import { endooraApi } from "./endoora-api";

export interface SlaMetrics {
  target_sla_pct: number;
  current_success_rate_pct: number;
  error_rate_pct: number;
  error_budget_allowed_pct: number;
  error_budget_remaining_pct: number;
  budget_status: "HEALTHY" | "WARNING" | "EXHAUSTED";
  total_requests: number;
  successful_requests: number;
  fallback_activations: number;
}

export interface BudgetControls {
  daily_budget_usd: number;
  current_spend_usd: number;
  remaining_budget_usd: number;
  spend_percentage: number;
  total_tokens_today: number;
  billing_currency: string;
}

export interface CircuitBreakerStatus {
  provider: string;
  state: "CLOSED" | "OPEN" | "HALF_OPEN";
  is_healthy: boolean;
  timeout_seconds: number;
  failure_threshold: number;
  trip_count_24h: number;
  last_tripped_at: string | null;
}

export interface LatencyPercentiles {
  p50: number;
  p90: number;
  p95: number;
  p99: number;
}

export interface ModelTier {
  tier: number;
  model_id: string;
  name: string;
  role: string;
  provider: string;
  is_free: boolean;
  status: "ACTIVE" | "STANDBY" | "DISABLED";
  latency_p50_ms: number;
  cost_per_1k_tokens: string;
}

export interface AIOperationsOverview {
  sla_metrics: SlaMetrics;
  budget_controls: BudgetControls;
  circuit_breaker: CircuitBreakerStatus;
  latency_percentiles_ms: LatencyPercentiles;
  model_tiers: ModelTier[];
  prompt_count: number;
  evaluated_at: string;
}

export interface PromptRegistryItem {
  id: string;
  version: string;
  feature: string;
  description: string;
  token_budget: number;
  evaluation_status: "VALIDATED" | "EXPERIMENTAL" | "DEPRECATED";
  benchmark_score: number;
  schema_fields: string[];
  system_prompt_snippet: string;
  last_evaluated_at: string;
}

export interface AIRequestLogItem {
  id: number;
  feature: string;
  model_name: string;
  provider: string;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  total_cost_usd: number;
  response_time_ms: number;
  success: boolean;
  is_fallback: boolean;
  error_message: string;
  created_at: string;
}

export interface PromptTestResult {
  prompt_id: string;
  version: string;
  feature: string;
  status: "PASS" | "FAIL";
  schema_valid: boolean;
  token_estimate: number;
  evaluation_duration_ms: number;
  benchmark_score: number;
  validation_check: string;
  tested_at: string;
  error?: string;
}




export function fetchAIOperationsOverview(): Promise<AIOperationsOverview> {
  return endooraApi<AIOperationsOverview>("/ai/ops/overview/");
}

export function fetchPromptRegistry(): Promise<PromptRegistryItem[]> {
  return endooraApi<PromptRegistryItem[]>("/ai/ops/prompts/");
}

export function fetchAIRequestLogs(): Promise<AIRequestLogItem[]> {
  return endooraApi<AIRequestLogItem[]>("/ai/ops/logs/");
}

export function testPromptTemplate(
  promptId: string,
  testParams: Record<string, unknown> = {}
): Promise<PromptTestResult> {
  return endooraApi<PromptTestResult>(
    `/ai/ops/prompts/${encodeURIComponent(promptId)}/test/`,
    {
      method: "POST",
      json: { test_params: testParams },
    }
  );
}

export function resetCircuitBreaker(providerName: string = "local_pipeline"): Promise<{
  status: string;
  state: string;
}> {
  return endooraApi<{ status: string; state: string }>(
    "/ai/ops/circuit-breaker/reset/",
    {
      method: "POST",
      json: { provider_name: providerName },
    }
  );
}

export function updateAIBudget(dailyBudgetUsd: number): Promise<{ daily_budget_usd: number }> {
  return endooraApi<{ daily_budget_usd: number }>("/ai/ops/budget/update/", {
    method: "POST",
    json: { daily_budget_usd: dailyBudgetUsd },
  });
}
