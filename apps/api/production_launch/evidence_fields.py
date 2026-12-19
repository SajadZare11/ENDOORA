"""Shared staging report checks for offline assembly and Django verification."""
import math


DETAILS = {
    "devices": ("android_domestic_mobile", "ios_safari", "desktop_keyboard_screen_reader",
                "cold_warm_start", "media_start", "script_model_transfer"),
    "accessibility": ("focus_order", "reflow_zoom", "labels_contrast", "captions",
                      "interrupted_network", "microphone_denied"),
    "capacity": ("workload_mix", "route_percentiles", "resource_metrics", "restart_reconciliation"),
    "alert_delivery": ("incident_reference", "responder_receipt"),
    "restore": ("off_host_receipt", "restore_result", "deletion_reconciliation"),
    "pilot_cycle": ("pilot_release", "cycle_dates", "learner_outcomes", "support_resolution",
                    "backup_receipt", "defect_decisions", "approved_catalogue", "rollback_target", "on_call"),
}
COUNTS = ("forecast_concurrent", "buffer_concurrent", "peak_concurrent", "requests", "errors", "duration_seconds")
MEASURES = ("p50_ms", "p95_ms", "max_p95_ms", "max_error_percent")


def report_fields(name):
    fields = {key: "" for key in DETAILS.get(name, ())}
    if name == "capacity":
        fields.update(dict.fromkeys(COUNTS + MEASURES))
    return fields


def validate_details(name, report):
    for key in DETAILS.get(name, ()):
        value = report.get(key)
        if not isinstance(value, str) or not value.strip():
            raise ValueError(f"Missing {name}.{key}")
    if name != "capacity":
        return
    for key in COUNTS:
        value = report.get(key)
        if type(value) is not int or value < (0 if key in ("errors", "buffer_concurrent") else 1):
            raise ValueError(f"Invalid capacity.{key}")
    for key in MEASURES:
        value = report.get(key)
        if type(value) not in (int, float) or not math.isfinite(value) or value < 0:
            raise ValueError(f"Invalid capacity.{key}")
    if report["peak_concurrent"] < report["forecast_concurrent"] + report["buffer_concurrent"]:
        raise ValueError("Measured concurrency is below forecast plus agreed buffer")
    if not report["p50_ms"] <= report["p95_ms"] <= report["max_p95_ms"]:
        raise ValueError("Latency percentiles are inconsistent or above budget")
    if not 100 * report["errors"] / report["requests"] <= report["max_error_percent"] <= 100:
        raise ValueError("Error rate exceeds the agreed budget or is invalid")
