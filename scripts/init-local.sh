#!/usr/bin/env bash
# Initialize local Linux XDG directories and optional NAS data symlink.
# Usage:
#   scripts/init-local.sh [--data-target /path/to/storage/infinite-8bit]
set -euo pipefail

data_target=""
while [[ $# -gt 0 ]]; do
    case "$1" in
        --data-target)
            data_target="${2:?Missing path for --data-target}"
            shift 2
            ;;
        -h|--help)
            cat <<'HELP'
Usage: scripts/init-local.sh [--data-target PATH]

Sets up standard Linux XDG directories for Infinite 8-Bit:
  ~/.config/infinite-8bit/config.env   Local configuration (never committed to Git)
  ~/.local/share/infinite-8bit         Data root (symlinked to PATH if --data-target is given)
  ~/.cache/infinite-8bit               Download and build cache
  ~/.local/state/infinite-8bit         Upload logs and state
HELP
            exit 0
            ;;
        *)
            echo "Unknown option: $1" >&2
            exit 2
            ;;
    esac
done

config_dir="${XDG_CONFIG_HOME:-$HOME/.config}/infinite-8bit"
data_link="${XDG_DATA_HOME:-$HOME/.local/share}/infinite-8bit"
cache_dir="${XDG_CACHE_HOME:-$HOME/.cache}/infinite-8bit"
state_dir="${XDG_STATE_HOME:-$HOME/.local/state}/infinite-8bit"

mkdir -p "$config_dir" "$(dirname "$data_link")" "$cache_dir/downloads" "$state_dir"

if [[ -n "$data_target" ]]; then
    mkdir -p "$data_target"
    if [[ -L "$data_link" ]]; then
        current="$(readlink -f "$data_link" || true)"
        desired="$(readlink -f "$data_target")"
        if [[ "$current" != "$desired" ]]; then
            ln -sfn "$data_target" "$data_link"
        fi
    elif [[ -e "$data_link" ]]; then
        echo "Warning: $data_link already exists as a regular directory; leaving it untouched." >&2
    else
        ln -s "$data_target" "$data_link"
    fi
else
    mkdir -p "$data_link"
fi

mkdir -p "$data_link"/{media/objects,runtime/cores,runtime/previews,roms,sources,releases}

config_file="$config_dir/config.env"
if [[ ! -f "$config_file" ]]; then
    umask 077
    cat >"$config_file" <<'ENV'
# Infinite 8-Bit local configuration (outside Git).
# Uncomment and customize for S3 / CloudFront / Homelab deployment.
#
# INFINITE_8BIT_BUCKET=your-s3-bucket
# INFINITE_8BIT_REGION=us-east-2
# INFINITE_8BIT_ASSET_BASE_URL=https://example.cloudfront.net/site/release-1/
# INFINITE_8BIT_PORT=3129
# INFINITE_8BIT_HOMELAB_HOST=admin@docker-host
# INFINITE_8BIT_HOMELAB_DATA=/var/mnt/storage/infinite-8bit
# INFINITE_8BIT_HOMELAB_BIND=127.0.0.1
# INFINITE_8BIT_HOMELAB_ORIGIN=https://infinite8bit.example.com
ENV
    echo "Created $config_file"
fi

echo "Infinite 8-Bit XDG layout ready:"
echo "  Config: $config_dir"
echo "  Data:   $data_link$([[ -L "$data_link" ]] && printf ' -> %s' "$(readlink "$data_link")")"
echo "  Cache:  $cache_dir"
echo "  State:  $state_dir"
