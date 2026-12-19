"""Aggregate a bounded UTC-offset window of Endoora gateway events, without outputting raw lines."""
import argparse
from datetime import datetime
import json
import math
import sys


ROUTES = {"registration", "login", "otp_request", "otp_verify", "lesson_save", "exam_save",
          "exam_submit", "payment_verify", "support", "health", "api_other", "other"}
METHODS = {"GET", "HEAD", "POST", "PATCH", "PUT", "DELETE", "OPTIONS", "OTHER"}


def timestamp(value):
    parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if parsed.utcoffset() is None:
        raise ValueError("Provide a UTC offset")
    return parsed


def summarize(lines, start, end):
    if start >= end:
        raise ValueError("Invalid period")
    groups = {}
    rejected = 0
    for line in lines:
        try:
            event = json.loads(line)
            if set(event) != {"event", "time", "route", "method", "status", "seconds"}:
                raise ValueError
            route, method = event["route"], event["method"]
            status, duration = event["status"], event["seconds"]
            if (event["event"] != "endoora_access" or route not in ROUTES or method not in METHODS
                    or type(status) is not int or not 100 <= status <= 599
                    or type(duration) not in (int, float) or not math.isfinite(duration)
                    or not 0 <= duration <= 86400):
                raise ValueError
            if not start <= timestamp(event["time"]) < end:
                continue
        except (ValueError, KeyError, TypeError, AttributeError, RecursionError, OverflowError):
            rejected += 1
            continue
        row = groups.setdefault(f"{method} {route}", {
            "requests": 0, "4xx": 0, "5xx": 0, "429": 0, "499": 0, "503": 0, "max_ms": 0})
        row["requests"] += 1
        row["max_ms"] = max(row["max_ms"], round(duration * 1000))
        if status >= 400:
            row[f"{status // 100}xx"] += 1
        if status in (429, 499, 503):
            row[str(status)] += 1
    hold = rejected or not groups or any(row["5xx"] for row in groups.values())
    return {"start": start.isoformat(), "end_exclusive": end.isoformat(), "groups": groups,
            "rejected_lines": rejected, "result": "HOLD" if hold else "REVIEW_REQUIRED"}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--start", required=True, type=timestamp)
    parser.add_argument("--end", required=True, type=timestamp)
    args = parser.parse_args()
    if args.start >= args.end:
        parser.error("End must follow start")
    summary = summarize(sys.stdin.buffer, args.start, args.end)
    print(json.dumps(summary, sort_keys=True))
    sys.exit(1 if summary["result"] == "HOLD" else 0)
