"""Container-local proof of a completed maintenance cycle and verified scheduled backup."""
import argparse
import json
import os
from pathlib import Path
import tempfile
import time


def record(path, failures, last_backup):
    if not path:
        return
    target = Path(path)
    with tempfile.NamedTemporaryFile(dir=target.parent, mode="w", delete=False) as receipt:
        json.dump({"completed": time.monotonic(), "backup": last_backup, "failures": failures}, receipt)
    os.replace(receipt.name, target)


def health(path, max_age, max_backup_age):
    try:
        with Path(path).open("rb") as stream:
            raw = stream.read(4097)
        if len(raw) > 4096:
            return False
        state = json.loads(raw)
        now = time.monotonic()
        completed, backup = state["completed"], state["backup"]
        return (state["failures"] == [] and type(completed) in (float, int)
                and type(backup) in (float, int) and 0 <= backup <= completed <= now
                and now - completed <= max_age and now - backup <= max_backup_age)
    except (OSError, ValueError, TypeError, KeyError, OverflowError, RecursionError):
        return False


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("path")
    parser.add_argument("--max-age", type=int, required=True)
    parser.add_argument("--max-backup-age", type=int, required=True)
    args = parser.parse_args()
    if not health(args.path, args.max_age, args.max_backup_age):
        raise SystemExit("Maintenance cycle or backup missing, stale or failed")
