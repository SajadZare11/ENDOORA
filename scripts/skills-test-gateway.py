"""Render a loopback-only Nginx config for the isolated game load driver."""
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1] / "infra" / "nginx"
main = (root / "nginx.conf").read_text(encoding="utf-8")
site = (root / "conf.d/endoora.conf").read_text(encoding="utf-8")
api = (root / "snippets/upstreams.conf").read_text(encoding="utf-8")
login = (root / "snippets/login-upstream.conf").read_text(encoding="utf-8")


def location(marker):
    blocks = re.findall(r"^    location [^\n]+? \{\n.*?^    \}", site, re.M | re.S)
    block, = [b for b in blocks if marker in b.splitlines()[0]]
    assert "X-Forwarded-Proto $scheme;" in block
    return block.replace("X-Forwarded-Proto $scheme;", "X-Forwarded-Proto https;")


zones = "\n".join(line for line in main.splitlines()
                  if line.strip().startswith(("limit_req_", "limit_conn_")))
print("worker_processes 2;\nevents { worker_connections 4096; }\nhttp {")
print("resolver 127.0.0.11 valid=5s ipv6=off; access_log off;")
print(zones)
print(api[api.index("upstream api_upstream"):])
print(login)
print("""server {
    listen 127.0.0.1:80 backlog=2048;
    add_header X-Test-Upstream $upstream_addr always;
    add_header X-Test-Upstream-Time $upstream_header_time always;""")
print(location("api/auth/login/"))
print(location("gamification/skills/"))
# This location adds its own headers, so Nginx won't inherit the server's.
print(location("api/security/pow-challenge/").replace(
    "include /etc/nginx/snippets/security-headers.conf;",
    "add_header X-Test-Upstream $upstream_addr always;"))
print("}\n}")
