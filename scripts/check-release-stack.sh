#!/usr/bin/env bash
# Run only in an isolated CI checkout with unused HTTP/HTTPS ports.
set -euo pipefail
cd "$(dirname "$0")/.."
cert_dir=infra/ssl/live/endoora.ir
if [[ -e "$cert_dir" ]]; then
  echo "Use a clean checkout with no existing deployment certificate directory." >&2
  exit 1
fi
compose=(docker compose --project-name endoora-release-smoke -f infra/docker-compose.prod.yml)
mkdir -p "$cert_dir"
cleanup() {
  "${compose[@]}" down -v
  rm -f "$cert_dir/privkey.pem" "$cert_dir/fullchain.pem"
  rmdir "$cert_dir"
}
trap cleanup EXIT
openssl req -x509 -nodes -days 1 -newkey rsa:2048 -subj '/CN=endoora.ir' \
  -addext 'subjectAltName=DNS:endoora.ir' -keyout "$cert_dir/privkey.pem" -out "$cert_dir/fullchain.pem"
"${compose[@]}" build api web
"${compose[@]}" up -d postgres redis
"${compose[@]}" run --rm api python manage.py migrate --noinput
"${compose[@]}" run --rm api python manage.py shell -c \
  'from placement.views import read_bank; assert all(any(i["section"] == s for i in read_bank()) for s in ["grammar","vocabulary","reading","listening","speaking","writing"])'
"${compose[@]}" up -d
"${compose[@]}" exec -T nginx nginx -t
get=(curl -fsS --noproxy '*' --cacert "$cert_dir/fullchain.pem" --resolve endoora.ir:443:127.0.0.1)
"${get[@]}" --retry 20 --retry-delay 2 --retry-all-errors https://endoora.ir/backend/api/admin-ops/cms/public/ | python -c 'import json,sys; assert json.load(sys.stdin)["success"]'
"${get[@]}" https://endoora.ir/static/admin/css/base.css -o /dev/null
"${get[@]}" https://endoora.ir/en/skills -o /dev/null
"${get[@]}" https://endoora.ir/operator/content -o /dev/null
