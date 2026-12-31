"""Exercise the local Next server across multiple grading and page cycles."""
from argparse import ArgumentParser
from concurrent.futures import ThreadPoolExecutor
from json import dumps, loads
from math import ceil
from pathlib import Path
from statistics import median
from time import monotonic
from urllib.parse import urlparse
from urllib.request import build_opener, HTTPRedirectHandler, ProxyHandler, Request

ROOT = Path(__file__).resolve().parents[1]
parser = ArgumentParser()
parser.add_argument("origin")
parser.add_argument("--rounds", type=int, default=3)
args = parser.parse_args()
origin = args.origin.rstrip("/")
parsed = urlparse(origin)
if parsed.scheme != "http" or parsed.hostname not in ("127.0.0.1", "localhost") or parsed.path or parsed.query:
    raise SystemExit("Local origin required")
if args.rounds < 2:
    raise SystemExit("Need at least two passes")
keys = loads((ROOT/"apps/api/ielts/skill_keys.json").read_text(encoding="utf-8"))
assert len(keys)==50


class LocalOnly(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def request(path, data=None, timeout=30):
    client = build_opener(ProxyHandler({}), LocalOnly())
    req = Request(origin+path, data=dumps(data).encode() if data else None,
                  headers={"Content-Type":"application/json"} if data else {})
    start = monotonic()
    with client.open(req,timeout=timeout) as response:
        payload = response.read()
        if response.status != 200 or not payload:
            raise RuntimeError(f"Bad response on {path}")
        if data:
            assert "no-store" in response.headers["Cache-Control"]
            result = loads(payload)
            assert result["summary"]["raw_score"] == 40 and result["summary"]["band_score"] == 9
            assert len(result["gradingResults"]) == 40
    return monotonic()-start


def grade(job):
    exam,skill,timeout = job
    return request("/ielts/score", dict(exam=exam,skill=skill,
                   answers={str(i):row[1][0] for i,row in enumerate(keys[exam][skill],1)}), timeout)


jobs = [(exam,skill,30) for exam in keys for skill in ("listening","reading")]
print("Mock warmup seconds", round(request("/ielts/mock", timeout=600),2),flush=True)
print("Grading warmup seconds", round(grade((*jobs[0][:2],600)),2),flush=True)
for n in range(args.rounds):
    with ThreadPoolExecutor(max_workers=4) as pool:
        times = sorted(pool.map(grade, jobs))
    health = request("/ielts/mock")
    print("Round", n+1, "100 scores checked, p50 %.3fs p95 %.3fs max %.3fs mock %.3fs" %
          (median(times), times[ceil(.95*len(times))-1], times[-1], health), flush=True)
