#!/usr/bin/env bash
# Shared XDG path resolution for shell scripts.
# Source this file: source "$(dirname "$0")/paths.sh"

INFINITE_8BIT_CONFIG_DIR="${XDG_CONFIG_HOME:-$HOME/.config}/infinite-8bit"
INFINITE_8BIT_CONFIG_FILE="$INFINITE_8BIT_CONFIG_DIR/config.env"

if [[ -f "$INFINITE_8BIT_CONFIG_FILE" ]]; then
    # Only import INFINITE_8BIT_* / AWS_PROFILE / GOOGLE_ANALYTICS_ID safely without executing arbitrary code.
    while IFS='=' read -r key val; do
        [[ -z "$key" || "$key" == \#* ]] && continue
        key="${key//[[:space:]]/}"
        case "$key" in
            INFINITE_8BIT_*|AWS_PROFILE|GOOGLE_ANALYTICS_ID)
                val="${val#"${val%%[![:space:]]*}"}"
                val="${val%"${val##*[![:space:]]}"}"
                val="${val#\"}" ; val="${val%\"}"
                val="${val#\'}" ; val="${val%\'}"
                val="${val/#\~/$HOME}"
                if [[ -z "${!key:-}" ]]; then
                    export "$key=$val"
                fi
                ;;
        esac
    done < "$INFINITE_8BIT_CONFIG_FILE"
fi

export INFINITE_8BIT_DATA="${INFINITE_8BIT_DATA:-${XDG_DATA_HOME:-$HOME/.local/share}/infinite-8bit}"
export INFINITE_8BIT_MEDIA="${INFINITE_8BIT_MEDIA:-$INFINITE_8BIT_DATA/media}"
export INFINITE_8BIT_RUNTIME="${INFINITE_8BIT_RUNTIME:-$INFINITE_8BIT_DATA/runtime}"
export INFINITE_8BIT_ROMS="${INFINITE_8BIT_ROMS:-$INFINITE_8BIT_DATA/roms}"
export INFINITE_8BIT_SOURCES="${INFINITE_8BIT_SOURCES:-$INFINITE_8BIT_DATA/sources}"
export INFINITE_8BIT_RELEASES="${INFINITE_8BIT_RELEASES:-$INFINITE_8BIT_DATA/releases}"
export INFINITE_8BIT_CACHE="${INFINITE_8BIT_CACHE:-${XDG_CACHE_HOME:-$HOME/.cache}/infinite-8bit}"
export INFINITE_8BIT_STATE="${INFINITE_8BIT_STATE:-${XDG_STATE_HOME:-$HOME/.local/state}/infinite-8bit}"
