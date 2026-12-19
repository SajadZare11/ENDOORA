"""Prepare review files offline. Never write deployment settings or sign off a candidate."""
import argparse
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import re
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "apps/api"))
from production_launch.evidence_fields import report_fields, validate_details


def timestamp(value):
    parsed = datetime.fromisoformat(value.removesuffix("Z") + ("+00:00" if value.endswith("Z") else ""))
    if parsed.utcoffset() is None:
        raise ValueError("Evidence timestamps require a UTC offset")
    return parsed


def read_json(path, limit):
    if path.is_symlink() or not path.is_file():
        raise ValueError(f"Expected regular file {path.name}")
    with path.open("rb") as stream:
        data = stream.read(limit + 1)
    if not data or len(data) > limit:
        raise ValueError(f"Invalid file size for {path.name}")
    return json.loads(data), hashlib.sha256(data).hexdigest()


def write_new(path, value):
    data = (json.dumps(value, indent=2, ensure_ascii=False) + "\n").encode("utf-8")
    if path.name == "index.json" and len(data) > 128 * 1024:
        raise ValueError("The assembled index exceeds 128 KiB")
    with path.open("xb") as output:
        output.write(data)
    return hashlib.sha256(data).hexdigest()


def prepare(context, folder, assemble):
    checks = context["checks"]
    if (not isinstance(checks, list) or not checks
            or not all(isinstance(key, str) and re.fullmatch("[a-z][a-z0-9_]{0,79}", key)
                       and key not in ("index", "review") for key in checks)
            or len(set(checks)) != len(checks)):
        raise ValueError("Invalid check list")
    if (context["scope"].get("registration") == "public") != ("pilot_cycle" in checks):
        raise ValueError("The pilot cycle report must match the registration scope")
    common = {"environment": "staging", "candidate": context["candidate"]}
    review = folder / "review.json"
    if not assemble:
        folder.mkdir(mode=0o700)
        write_new(review, dict(common, scope=context["scope"], reviewer="", built_at="", reviewed_at="",
                               expires_at="", blockers=["Awaiting independent review"]))
        for name in checks:
            write_new(folder / (name + ".json"), dict(common, check=name, result="PENDING",
                                                       observations="", tested_at="", owner="", **report_fields(name)))
        print(f"Prepared {len(checks)} pending reports and review.json")
        return

    index, _ = read_json(review, 128 * 1024)
    if (index["scope"] != context["scope"] or any(index[key] != value for key, value in common.items())
            or index["blockers"] != [] or not all(index[k].strip() for k in
                                                   ("reviewer", "built_at", "reviewed_at", "expires_at"))):
        raise ValueError("The review is incomplete, blocked or for another release")
    built = timestamp(index["built_at"])
    reviewed = timestamp(index["reviewed_at"])
    if not built <= reviewed <= datetime.now(timezone.utc) < timestamp(index["expires_at"]):
        raise ValueError("Check build, review and expiration times")
    reports = {}
    for name in checks:
        report, digest = read_json(folder / (name + ".json"), 1024 * 1024)
        if (any(report[key] != value for key, value in common.items()) or report["check"] != name
                or report["result"] != "PASS" or not all(report[k].strip() for k in
                                                        ("owner", "tested_at", "observations"))):
            raise ValueError(f"Incomplete, failed or mismatched report: {name}")
        if not built <= timestamp(report["tested_at"]) <= reviewed:
            raise ValueError(f"Test outside the build and review window: {name}")
        validate_details(name, report)
        reports[name] = digest
    index["reports"] = reports
    digest = write_new(folder / "index.json", index)
    print("Draft index SHA-256", digest)
    print("Independent review and API validation are still required.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("init", "assemble"))
    parser.add_argument("context", type=Path, help="JSON exported from the configured candidate API")
    parser.add_argument("folder", type=Path, help="A new directory for init, the review directory for assemble")
    args = parser.parse_args()
    try:
        context, _ = read_json(args.context, 128 * 1024)
        prepare(context, args.folder, args.action == "assemble")
    except (OSError, KeyError, ValueError, TypeError, AttributeError, OverflowError, RecursionError) as error:
        sys.exit(f"Cannot prepare evidence: {error}")


if __name__ == "__main__":
    main()
