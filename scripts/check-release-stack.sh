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
# These credentials and storage belong to the disposable Compose project.
export RESTIC_REPOSITORY=/app/vault/backups/release-smoke
RESTIC_PASSWORD=$(openssl rand -hex 32)
export RESTIC_PASSWORD
unset RESTIC_PASSWORD_FILE AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_SESSION_TOKEN
mkdir -p "$cert_dir"
cleanup() {
  "${compose[@]}" down -v
  rm -f "$cert_dir/privkey.pem" "$cert_dir/fullchain.pem"
  rmdir "$cert_dir"
}
trap cleanup EXIT
openssl req -x509 -nodes -days 1 -newkey rsa:2048 -subj '/CN=endoora.ir' \
  -addext 'subjectAltName=DNS:endoora.ir' -keyout "$cert_dir/privkey.pem" -out "$cert_dir/fullchain.pem"
"${compose[@]}" build api login web worker
"${compose[@]}" up -d postgres redis
"${compose[@]}" run --rm api python manage.py migrate --noinput
"${compose[@]}" run --rm api python manage.py shell -c \
  'from django.conf import settings; assert settings.ENDOORA_REGISTRATION_MODE == "closed" and settings.ENDOORA_COMMUNITY_CLOSED and not settings.ENDOORA_APPROVED_POLICY_VERSIONS'
"${compose[@]}" run --rm api python manage.py shell -c \
  'from placement.views import read_bank; assert all(any(i["section"] == s for i in read_bank()) for s in ["grammar","vocabulary","reading","listening","speaking","writing"])'
"${compose[@]}" run --rm -T worker restic --no-cache init
db_user=${ENDOORA_DB_USER:-endoora}
database=${ENDOORA_DB_NAME:-endoora}
psql_source=("${compose[@]}" exec -T postgres psql -XAt -v ON_ERROR_STOP=1 -U "$db_user" -d "$database")
"${psql_source[@]}" -c "CREATE TABLE release_restore_marker (id integer PRIMARY KEY); INSERT INTO release_restore_marker VALUES (17);"
source_migrations=$("${psql_source[@]}" -c 'SELECT count(*) FROM django_migrations')
"${compose[@]}" run --rm -T worker python manage.py run_maintenance_worker --once
repository_id=$("${psql_source[@]}" -c "SELECT split_part(storage_location, ':', 2) FROM disaster_recovery_databasebackupsnapshot WHERE status='verified' AND length(checksum_sha256)=64 ORDER BY created_at DESC LIMIT 1")
[[ "$repository_id" =~ ^[0-9a-f]{8,64}$ ]]
"${compose[@]}" exec -T postgres createdb -U "$db_user" release_restore_check
"${compose[@]}" run --rm -T worker restic --no-cache dump "$repository_id" /database.dump | \
  "${compose[@]}" exec -T postgres pg_restore --exit-on-error --no-owner --no-acl -U "$db_user" -d release_restore_check
psql_restored=("${compose[@]}" exec -T postgres psql -XAt -v ON_ERROR_STOP=1 -U "$db_user" -d release_restore_check)
[[ "$source_migrations" =~ ^[1-9][0-9]*$ ]]
[[ "$("${psql_restored[@]}" -c 'SELECT count(*) FROM django_migrations')" == "$source_migrations" ]]
[[ "$("${psql_restored[@]}" -c 'SELECT id FROM release_restore_marker')" == "17" ]]
"${compose[@]}" up -d
"${compose[@]}" exec -T nginx nginx -t
get=(curl -fsS --noproxy '*' --cacert "$cert_dir/fullchain.pem" --resolve endoora.ir:443:127.0.0.1)
"${get[@]}" --retry 20 --retry-delay 2 --retry-all-errors https://endoora.ir/backend/api/admin-ops/cms/public/ | python -c 'import json,sys; assert json.load(sys.stdin)["success"]'
"${get[@]}" https://endoora.ir/static/admin/css/base.css > /dev/null
for page in / /en; do
  "${get[@]}" "https://endoora.ir${page}" | python -c 'import sys; body=sys.stdin.read(); assert all(marker in body for marker in ("id=\"waitlist\"", "name=\"email\"", "name=\"consent\""))'
done
signup='{"email":"release-smoke@example.invalid","consent":true,"locale":"en","source":"rehearsal","landing_path":"/en"}'
reply=$("${get[@]}" -H 'Content-Type: application/json' --data "$signup" https://endoora.ir/backend/api/waitlist/)
python -c 'import json,sys; assert json.loads(sys.argv[1]) == {"status": "joined"}' "$reply"
reply=$("${get[@]}" -H 'Content-Type: application/json' --data "$signup" https://endoora.ir/api/waitlist)
python -c 'import json,sys; assert json.loads(sys.argv[1]) == {"status": "already_joined"}' "$reply"
"${get[@]}" https://endoora.ir/en/skills > /dev/null
"${get[@]}" https://endoora.ir/operator/content > /dev/null
