#!/usr/bin/env bash
# Build and deploy a revision-tagged Infinite 8-Bit Docker image to a homelab host over SSH.
set -euo pipefail
source "$(dirname "$0")/paths.sh"

usage() {
    cat <<'HELP'
Usage: scripts/deploy-homelab.sh [SSH_HOST REMOTE_DATA_DIR [BIND_ADDR] [PUBLIC_ORIGIN]]

When arguments are omitted, defaults are read from ~/.config/infinite-8bit/config.env:
  INFINITE_8BIT_HOMELAB_HOST    SSH target (e.g. admin@docker-host)
  INFINITE_8BIT_HOMELAB_DATA    Remote data root containing media/ and runtime/
  INFINITE_8BIT_HOMELAB_BIND    Bind IP on Docker host (default: 127.0.0.1)
  INFINITE_8BIT_HOMELAB_ORIGIN  Optional public HTTPS origin to probe /healthz

Example:
  scripts/deploy-homelab.sh admin@docker-host /var/mnt/storage/infinite-8bit 127.0.0.1
HELP
}

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" ]]; then
    usage
    exit 0
fi

host=${1:-${INFINITE_8BIT_HOMELAB_HOST:-}}
remote_data=${2:-${INFINITE_8BIT_HOMELAB_DATA:-}}
bind_addr=${3:-${INFINITE_8BIT_HOMELAB_BIND:-127.0.0.1}}
origin=${4:-${INFINITE_8BIT_HOMELAB_ORIGIN:-}}
[[ -n "$host" && -n "$remote_data" ]] || { usage >&2; exit 2; }
port=${INFINITE_8BIT_PORT:-3129}
root=$(cd "$(dirname "$0")/.." && pwd)
rev=$(git -C "$root" rev-parse --short HEAD 2>/dev/null || echo "local")
image="infinite-8bit:${rev}"

echo "Building $image..."
docker build -t "$image" "$root"

echo "Streaming image to $host..."
docker save "$image" | gzip -c | ssh "$host" "gunzip -c | docker load"

echo "Syncing Compose files and restarting web service..."
ssh "$host" "mkdir -p /var/opt/docker/infinite-8bit/deploy"
scp "$root/compose.yaml" "$host:/var/opt/docker/infinite-8bit/compose.yaml"
scp "$root/deploy/compose.tunnel.yaml" "$host:/var/opt/docker/infinite-8bit/deploy/compose.tunnel.yaml"

ssh "$host" "umask 077 && cat >/var/opt/docker/infinite-8bit/.env <<EOF
INFINITE_8BIT_IMAGE=$image
INFINITE_8BIT_BIND=$bind_addr
INFINITE_8BIT_PORT=$port
INFINITE_8BIT_MEDIA=$remote_data/media
INFINITE_8BIT_RUNTIME=$remote_data/runtime
EOF
cd /var/opt/docker/infinite-8bit && docker compose up -d --no-build --wait web
curl -fsS http://$bind_addr:$port/healthz"

if [[ -n "$origin" ]]; then
    echo "Checking $origin/healthz..."
    curl -fsSI "$origin/healthz" | head -n 5
fi
echo "Deploy complete: $image"
