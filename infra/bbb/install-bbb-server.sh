#!/usr/bin/env bash
# =============================================================================
# Endoora Dedicated Self-Hosted BigBlueButton (BBB) Server Installer
# =============================================================================
# Run on a CLEAN Ubuntu 22.04 LTS (BBB 2.7) or Ubuntu 24.04 LTS (BBB 3.0) VPS
# with a dedicated subdomain (e.g. bbb.endoora.ir) pointing to the server IPv4.
#
# Minimum recommended specs: 4 vCPU, 8 GB RAM (8 vCPU / 16 GB RAM for multiple
# concurrent classes), 50 GB+ SSD if session recordings are enabled.
#
# Usage:
#   sudo bash install-bbb-server.sh \
#     --domain bbb.endoora.ir \
#     --email ops@endoora.ir \
#     --endoora-origin https://endoora.ir
# =============================================================================

set -euo pipefail

BBB_DOMAIN=""
ADMIN_EMAIL=""
ENDOORA_ORIGIN="https://endoora.ir"
SKIP_FIREWALL="0"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --domain)
      BBB_DOMAIN="${2:-}"
      shift 2
      ;;
    --email)
      ADMIN_EMAIL="${2:-}"
      shift 2
      ;;
    --endoora-origin)
      ENDOORA_ORIGIN="${2:-}"
      shift 2
      ;;
    --skip-firewall)
      SKIP_FIREWALL="1"
      shift
      ;;
    *)
      echo "Unknown option: $1" >&2
      exit 1
      ;;
  esac
done

if [[ "$(id -u)" -ne 0 ]]; then
  echo "ERROR: Please run this script as root (sudo)." >&2
  exit 1
fi

if [[ -z "$BBB_DOMAIN" || -z "$ADMIN_EMAIL" ]]; then
  echo "Usage: sudo bash $0 --domain bbb.endoora.ir --email ops@endoora.ir [--endoora-origin https://endoora.ir]" >&2
  exit 1
fi

# Detect Ubuntu LTS version and choose matching official BigBlueButton release
UBUNTU_VERSION="$(. /etc/os-release && echo "${VERSION_ID}")"
case "$UBUNTU_VERSION" in
  24.04)
    BBB_SERIES="noble-300"
    ;;
  22.04)
    BBB_SERIES="jammy-270"
    ;;
  *)
    echo "ERROR: BigBlueButton requires Ubuntu 22.04 LTS or Ubuntu 24.04 LTS (detected: ${UBUNTU_VERSION})." >&2
    exit 1
    ;;
esac

TOTAL_RAM_MB="$(awk '/MemTotal/ {print int($2/1024)}' /proc/meminfo)"
CPU_CORES="$(nproc)"
echo "[1/6] System check: Ubuntu ${UBUNTU_VERSION}, ${CPU_CORES} vCPU, ${TOTAL_RAM_MB} MB RAM -> BBB ${BBB_SERIES}"
if [[ "$TOTAL_RAM_MB" -lt 7500 || "$CPU_CORES" -lt 4 ]]; then
  echo "WARNING: Official BBB minimum is 4 vCPU / 8 GB RAM. Continuing anyway, but heavy classes may lag." >&2
fi

if [[ "$SKIP_FIREWALL" != "1" ]] && command -v ufw >/dev/null 2>&1; then
  echo "[2/6] Configuring UFW firewall ports for BigBlueButton..."
  ufw allow 22/tcp
  ufw allow 80/tcp
  ufw allow 443/tcp
  ufw allow 16384:32768/udp
  ufw --force enable
else
  echo "[2/6] Skipping UFW configuration (ensure 80/TCP, 443/TCP, and 16384-32768/UDP are open)."
fi

echo "[3/6] Installing BigBlueButton (${BBB_SERIES}) via official bbb-install script..."
wget -qO- "https://raw.githubusercontent.com/bigbluebutton/bbb-install/v3.0.x-release/bbb-install.sh" | \
  bash -s -- -v "${BBB_SERIES}" -s "${BBB_DOMAIN}" -e "${ADMIN_EMAIL}" -w

echo "[4/6] Installing bbb-webhooks for automatic 70% attendance sync with Endoora..."
apt-get update -y
apt-get install -y bbb-webhooks python3

# Disable OCSP stapling on BBB's Nginx if present (National Network / Net Melli safety)
if grep -RIl "ssl_stapling on" /etc/nginx/ >/dev/null 2>&1; then
  echo "[4b/6] Disabling Nginx OCSP stapling for Iran National Network resilience..."
  grep -RIl "ssl_stapling on" /etc/nginx/ | xargs -r sed -i 's/ssl_stapling on;/ssl_stapling off;/g'
  grep -RIl "ssl_stapling_verify on" /etc/nginx/ | xargs -r sed -i 's/ssl_stapling_verify on;/ssl_stapling_verify off;/g'
  nginx -t && systemctl reload nginx
fi

echo "[5/6] Reading generated BigBlueButton API URL & Shared Secret..."
BBB_URL="$(bbb-conf --secret | awk '/URL:/ {print $2; exit}')"
BBB_SECRET="$(bbb-conf --secret | awk '/Secret:/ {print $2; exit}')"
BBB_API_BASE="${BBB_URL%/}/api"

if [[ -z "$BBB_URL" || -z "$BBB_SECRET" ]]; then
  echo "ERROR: Could not read URL/Secret from 'bbb-conf --secret'." >&2
  exit 1
fi

echo "[6/6] Registering permanent attendance webhook -> ${ENDOORA_ORIGIN%/}/api/live-classes/webhooks/bbb/ ..."
WEBHOOK_CALLBACK="${ENDOORA_ORIGIN%/}/api/live-classes/webhooks/bbb/"
HOOK_CREATE_URL="$(python3 - "$BBB_API_BASE" "$BBB_SECRET" "$WEBHOOK_CALLBACK" <<'PY'
import hashlib, sys, urllib.parse
api_base, secret, cb = sys.argv[1], sys.argv[2], sys.argv[3]
qs = urllib.parse.urlencode([("callbackURL", cb), ("getRaw", "false")], quote_via=urllib.parse.quote)
checksum = hashlib.sha256(f"hooks/create{qs}{secret}".encode("utf-8")).hexdigest()
print(f"{api_base}/hooks/create?{qs}&checksum={checksum}")
PY
)"
curl -fsS "$HOOK_CREATE_URL" || echo "WARNING: Webhook registration returned non-zero; verify bbb-webhooks is running and re-register once Endoora is online."

echo ""
echo "============================================================================="
echo " BigBlueButton installation complete! Add these two lines to Endoora's .env:"
echo "============================================================================="
echo "BBB_SERVER_URL=${BBB_API_BASE}"
echo "BBB_SHARED_SECRET=${BBB_SECRET}"
echo "============================================================================="
echo "Then restart Endoora API:"
echo "  docker compose -f infra/docker-compose.prod.yml up -d api"
