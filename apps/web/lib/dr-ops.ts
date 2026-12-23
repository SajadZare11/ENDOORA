import { endooraApi } from "./endoora-api";

export interface DatabaseBackupSnapshot {
  id: string;
  backup_type: "full" | "differential" | "wal_archive";
  backup_type_display: string;
  storage_location: string;
  file_size_bytes: number;
  checksum_sha256: string;
  encryption_algorithm: string;
  status: "pending" | "completed" | "failed" | "verified";
  status_display: string;
  verified_at: string | null;
  verification_duration_ms: number;
  table_count: number;
  created_at: string;
  metadata: {
    database_engine?: string;
    operator_id?: string;
    operator_email?: string;
    notes?: string;
    compression?: string;
    [key: string]: unknown;
  };
}

export interface ReplicationNode {
  id: string;
  name: string;
  role: "primary" | "standby_sync" | "standby_async";
  role_display: string;
  is_healthy: boolean;
  replication_lag_bytes: number;
  replication_lag_ms: number;
  endpoint: string;
  last_heartbeat_at: string;
  metadata: {
    datacenter?: string;
    pg_version?: string;
    mode?: string;
    sync_priority?: number;
    sync_state?: string;
    disk_usage_pct?: number;
    [key: string]: unknown;
  };
}

export interface SlaMetrics {
  rpo_target_seconds: number;
  rpo_target_display: string;
  rpo_current_exposure_seconds: number;
  rpo_current_display: string;
  rpo_status: string;
  rto_target_seconds: number;
  rto_target_display: string;
  rto_projected_failover_seconds: number;
  rto_projected_display: string;
  rto_status: string;
}

export interface BackupSummary {
  total_backups: number;
  verified_backups: number;
  completed_backups: number;
  failed_backups: number;
  total_storage_bytes: number;
  last_backup_at: string | null;
  health_percentage: number;
}

export interface DisasterRecoveryTelemetry {
  cluster_name: string;
  cluster_health: "OPTIMAL" | "DEGRADED";
  topology: {
    total_nodes: number;
    healthy_nodes: number;
    primary_node: string;
    sync_replicas: number;
    async_replicas: number;
  };
  nodes: ReplicationNode[];
  redis_sentinel: {
    status: string;
    quorum: string;
    master: string;
    replicas_count: number;
  };
  sla_metrics: SlaMetrics;
  backup_summary: BackupSummary;
  evaluated_at: string;
}

export interface FailoverDrillStep {
  step_number: number;
  name: string;
  name_en: string;
  estimated_duration_sec: number;
  status: string;
  verification_check: string;
}

export interface FailoverDrillReport {
  drill_id: string;
  drill_name: string;
  framework: string;
  total_steps: number;
  estimated_total_time_seconds: number;
  sla_target_rto_seconds: number;
  compliance_result: string;
  steps: FailoverDrillStep[];
  last_drill_conducted: string;
}




export function fetchDRTelemetry(): Promise<DisasterRecoveryTelemetry> {
  return endooraApi<DisasterRecoveryTelemetry>("/dr/status/");
}

export function fetchBackups(): Promise<DatabaseBackupSnapshot[]> {
  return endooraApi<DatabaseBackupSnapshot[]>("/dr/backups/");
}

export function triggerBackup(payload: {
  backup_type: string;
  verify_immediately: boolean;
  notes: string;
}): Promise<DatabaseBackupSnapshot> {
  return endooraApi<DatabaseBackupSnapshot>("/dr/backups/trigger/", {
    method: "POST",
    json: payload,
  });
}

export function verifyBackup(snapshotId: string): Promise<{
  snapshot: DatabaseBackupSnapshot;
  verification: {
    snapshot_id: string;
    status: string;
    checksum_sha256: string;
    verification_duration_ms: number;
    verified_at: string;
    integrity_check: string;
  };
}> {
  return endooraApi(`/dr/backups/${encodeURIComponent(snapshotId)}/verify/`, {
    method: "POST",
  });
}

export function fetchFailoverDrill(): Promise<FailoverDrillReport> {
  return endooraApi<FailoverDrillReport>("/dr/drill/");
}
