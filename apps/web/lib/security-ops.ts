import { endooraApi } from "./endoora-api";

export interface ThrottleConfig {
  role_rates: Record<string, string>;
  ip_rate_limit: number;
  burst_rate: string;
}

export interface SecurityHeadersConfig {
  x_content_type_options: boolean;
  x_frame_options: string;
  csp_enabled: boolean;
  csp_report_only: boolean;
  hsts_enabled: boolean;
}

export interface CookieSecurityConfig {
  csrf_httponly: boolean;
  csrf_samesite: string;
  session_httponly: boolean;
  session_samesite: string;
}

export interface CorsConfig {
  allowed_origins_count: number;
  allow_credentials: boolean;
}

export interface SecurityAuditData {
  throttle_config: ThrottleConfig;
  security_headers: SecurityHeadersConfig;
  cookie_security: CookieSecurityConfig;
  password_validators: number;
  cors_config: CorsConfig;
  module_version: string;
  evaluated_at: string;
}

export interface SecurityHealthStatus {
  status: string;
  module: string;
  version: string;
}

export function fetchSecurityAudit(signal?: AbortSignal): Promise<SecurityAuditData> {
  return endooraApi<SecurityAuditData>("/security/audit/", { signal });
}

export function fetchSecurityHealth(signal?: AbortSignal): Promise<SecurityHealthStatus> {
  return endooraApi<SecurityHealthStatus>("/security/health/", { signal });
}
