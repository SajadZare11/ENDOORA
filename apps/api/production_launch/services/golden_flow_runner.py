"""Read service availability only. Journey evidence is evaluated separately."""
import time

from django.apps import apps

from ..models import GoldenFlowVerificationLog


GROUPS = {
    "flow_01_auth_onboarding": ("accounts", "profiles"),
    "flow_02_placement_diagnostic": ("placement", "taxonomy"),
    "flow_03_daily_mission_srs": ("srs", "missions"),
    "flow_04_marketplace_escrow": ("marketplace", "ledger"),
    "flow_05_teacher_studio_gradebook": ("teachers", "online_exams"),
    "flow_06_ielts_simulation": ("ielts",),
    "flow_07_operations_resilience": ("admin_dashboard", "incident_response", "disaster_recovery"),
}


def inspect_services():
    results = []
    for key, modules in GROUPS.items():
        start = time.perf_counter_ns()
        steps = [
            {"step": n, "description": label, "status": "PASS" if label in apps.app_configs else "FAIL"}
            for n, label in enumerate(modules, 1)
        ]
        results.append({
            "flow_id": key, "name": ", ".join(modules), "steps": steps,
            "status": "PASS" if all(step["status"] == "PASS" for step in steps) else "FAIL",
            "duration_ms": (time.perf_counter_ns() - start) // 1_000_000,
            "evidence": "Django application registry only",
        })
    return results


class GoldenFlowVerificationRunner:
    @classmethod
    def run_rehearsal(cls, operator=None):
        start = time.perf_counter_ns()
        flows = inspect_services()
        passed = sum(item["status"] == "PASS" for item in flows)
        log = GoldenFlowVerificationLog.objects.create(
            operator=operator, total_flows=len(flows), passed_flows=passed,
            duration_ms=(time.perf_counter_ns() - start) // 1_000_000,
            status="PASS" if passed == len(flows) else "FAIL",
            score=100 * passed // len(flows), flow_results=flows,
        )
        return {
            "kind": "service_diagnostics", "run_id": str(log.id), "score": log.score,
            "status": log.status, "passed_flows": passed, "total_flows": len(flows),
            "duration_ms": log.duration_ms, "rehearsed_at": log.rehearsed_at.isoformat(), "flows": flows,
        }
