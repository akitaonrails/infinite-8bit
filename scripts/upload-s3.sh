#!/usr/bin/env bash
# Upload the local XDG/NAS archive or live website assets to S3 without deleting remote objects.
set -euo pipefail
source "$(dirname "$0")/paths.sh"

usage() {
    cat <<'HELP'
Usage:
  scripts/upload-s3.sh live [--dry-run]
  scripts/upload-s3.sh [archive|verify|plan] [--files-from FILE]
  scripts/upload-s3.sh release DIRECTORY RELEASE_ID [--files-from FILE]

Modes:
  live      Sync only media/ and runtime/ to s3://<bucket>/site/live/ with smart
            Cache-Control headers (immutable SHA-256 objects, 60s revalidation for
            index.json & previews). Optionally invalidates CloudFront if
            INFINITE_8BIT_CLOUDFRONT_ID is set. Never requires Netlify env-var edits.
  archive   Mirror the full local data directory to s3://<bucket>/nas/.
  verify    Verify local data against s3://<bucket>/nas/.
  plan      Dry-run archive sync.
  release   Upload an immutable versioned snapshot to s3://<bucket>/site/<RELEASE_ID>/.

Configuration (env vars or ~/.config/infinite-8bit/config.env):
  INFINITE_8BIT_BUCKET         Private S3 bucket (default: infinite8bit)
  INFINITE_8BIT_REGION         AWS region (default: us-east-2)
  INFINITE_8BIT_DATA           Local data root (default: ~/.local/share/infinite-8bit)
  INFINITE_8BIT_STATE          Local log and lock dir (default: ~/.local/state/infinite-8bit)
  INFINITE_8BIT_CLOUDFRONT_ID  Optional CloudFront Distribution ID for instant invalidation
  AWS_PROFILE                  Optional AWS CLI profile
HELP
}

mode=${1:-archive}
bucket=${INFINITE_8BIT_BUCKET:-infinite8bit}
region=${INFINITE_8BIT_REGION:-us-east-2}
source_dir="$(realpath -e -- "$INFINITE_8BIT_DATA" 2>/dev/null || printf '%s' "$INFINITE_8BIT_DATA")"
prefix=nas
file_list=
dry_run=0

case "$mode" in
    -h|--help) usage; exit 0 ;;
    live)
        if [[ $# -eq 2 && $2 == --dry-run ]]; then
            dry_run=1
        elif [[ $# -gt 1 ]]; then
            usage >&2; exit 2
        fi
        [[ -f "$source_dir/media/index.json" && -d "$source_dir/media/objects" && -d "$source_dir/runtime" ]] ||
            { echo "Data tree unavailable at $source_dir (run scripts/init-local.sh and scripts/media.py first)" >&2; exit 1; }
        prefix=site/live
        ;;
    archive|verify|plan)
        if [[ $# -eq 3 && $2 == --files-from ]]; then
            file_list=$(realpath -- "$3")
            [[ -s $file_list ]] || { echo 'Select a nonempty list of files.' >&2; exit 2; }
        elif [[ $# -gt 1 ]]; then
            usage >&2; exit 2
        fi
        [[ -d "$source_dir/media" && -d "$source_dir/runtime" ]] ||
            { echo "Data tree unavailable at $source_dir (run scripts/init-local.sh and scripts/media.py first)" >&2; exit 1; }
        ;;
    release)
        [[ ( $# -eq 3 || ( $# -eq 5 && $4 == --files-from ) ) && $3 =~ ^[a-z0-9][a-z0-9-]*$ ]] ||
            { usage >&2; exit 2; }
        source_dir=$(realpath -e -- "$2")
        prefix="site/$3"
        if [[ $# -eq 5 ]]; then
            file_list=$(realpath -- "$5")
            [[ -s $file_list ]] || { echo 'Select a nonempty list of release files.' >&2; exit 2; }
        fi
        [[ -f "$source_dir/media/index.json" && -d "$source_dir/media/objects" && -d "$source_dir/runtime" ]] ||
            { echo 'Select a reviewed release containing media/ and runtime/.' >&2; exit 1; }
        extra=$(find "$source_dir" -mindepth 1 -maxdepth 1 ! -name media ! -name runtime -print -quit)
        [[ -z "$extra" ]] || { echo 'A website release may contain only media/ and runtime/.' >&2; exit 1; }
        ;;
    *) usage >&2; exit 2 ;;
esac

[[ $bucket =~ ^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$ && $region =~ ^[a-z0-9-]+$ ]] ||
    { echo 'Invalid bucket or AWS region.' >&2; exit 2; }

for tool in aws flock; do
    command -v "$tool" >/dev/null || { echo "Install $tool before running the uploader." >&2; exit 1; }
done
if [[ $mode != live ]]; then
    command -v rclone >/dev/null || { echo "Install rclone before running $mode mode." >&2; exit 1; }
fi

state="$INFINITE_8BIT_STATE/s3"
umask 077
mkdir -p "$state"
exec 9>"$state/$bucket.lock"
flock -n 9 || { echo "An upload or verification is already running for $bucket." >&2; exit 1; }
export AWS_PAGER=""

owner=$(aws sts get-caller-identity --query Account --output text)
aws s3api head-bucket --bucket "$bucket" --region "$region" --expected-bucket-owner "$owner" >/dev/null
block=$(aws s3api get-public-access-block --bucket "$bucket" --region "$region" \
    --expected-bucket-owner "$owner" \
    --query 'PublicAccessBlockConfiguration.[BlockPublicAcls,IgnorePublicAcls,BlockPublicPolicy,RestrictPublicBuckets]' \
    --output text)
read -r block_acl ignore_acl block_policy restrict_buckets <<< "$block"
[[ $block_acl == True && $ignore_acl == True && $block_policy == True && $restrict_buckets == True ]] ||
    { echo 'Enable all four S3 Block Public Access settings before continuing.' >&2; exit 1; }

if [[ $mode == live ]]; then
    sync_extra=(--region "$region" --only-show-errors)
    [[ $dry_run -eq 1 ]] && sync_extra+=(--dryrun)
    printf 'live %s/{media,runtime} -> s3://%s/site/live/\n' "$source_dir" "$bucket"

    # 1. Content-addressed SHA-256 media objects: cache forever (immutable)
    aws s3 sync "$source_dir/media/objects/" "s3://$bucket/site/live/media/objects/" \
        --cache-control "public, max-age=31536000, immutable" \
        "${sync_extra[@]}"

    # 2. Emulator WASM cores & harnesses: 60s revalidation for HTML/JS entrypoints, 1h for heavy WASM/data assets
    aws s3 sync "$source_dir/runtime/cores/" "s3://$bucket/site/live/runtime/cores/" \
        --exclude "*.html" \
        --cache-control "public, max-age=3600" \
        "${sync_extra[@]}"
    aws s3 sync "$source_dir/runtime/cores/" "s3://$bucket/site/live/runtime/cores/" \
        --exclude "*" --include "*.html" \
        --cache-control "public, max-age=60, must-revalidate" \
        "${sync_extra[@]}"

    # 3. Mutable 3D monitor previews, box art & media catalog index
    if [[ -d "$source_dir/runtime/previews" ]]; then
        aws s3 sync "$source_dir/runtime/previews/" "s3://$bucket/site/live/runtime/previews/" \
            --cache-control "public, max-age=60, must-revalidate" \
            "${sync_extra[@]}"
    fi
    if [[ -d "$source_dir/runtime/boxart" ]]; then
        aws s3 sync "$source_dir/runtime/boxart/" "s3://$bucket/site/live/runtime/boxart/" \
            --exclude "index.json" \
            --cache-control "public, max-age=86400" \
            "${sync_extra[@]}"
        if [[ -f "$source_dir/runtime/boxart/index.json" ]]; then
            aws s3 cp "$source_dir/runtime/boxart/index.json" "s3://$bucket/site/live/runtime/boxart/index.json" \
                --content-type "application/json" \
                --cache-control "public, max-age=60, must-revalidate" \
                "${sync_extra[@]}"
        fi
    fi
    aws s3 cp "$source_dir/media/index.json" "s3://$bucket/site/live/media/index.json" \
        --content-type "application/json" \
        --cache-control "public, max-age=60, must-revalidate" \
        "${sync_extra[@]}"

    # Optional immediate CloudFront invalidation when distribution ID is configured & IAM allows it
    if [[ $dry_run -eq 0 && -n "${INFINITE_8BIT_CLOUDFRONT_ID:-}" ]]; then
        echo "Invalidating CloudFront distribution $INFINITE_8BIT_CLOUDFRONT_ID (/site/live/*)..."
        if ! aws cloudfront create-invalidation \
            --distribution-id "$INFINITE_8BIT_CLOUDFRONT_ID" \
            --paths "/site/live/media/index.json" "/site/live/runtime/*" >/dev/null 2>&1; then
            echo "Note: CloudFront invalidation skipped (IAM user lacks cloudfront:CreateInvalidation; S3 Cache-Control TTLs apply)." >&2
        fi
    fi
    echo "live sync finished successfully."
    exit 0
fi

log="$state/$bucket.log"
remote=":s3:$bucket/$prefix"
flags=(
    --config /dev/null --s3-provider AWS --s3-env-auth --s3-region "$region"
    --s3-no-check-bucket --s3-chunk-size 64MiB --s3-upload-concurrency 2
    --transfers 3 --checkers 8 --retries 5 --retries-sleep 15s --low-level-retries 10
    --stats 30s --log-level INFO --log-file "$log"
)
[[ -z $file_list ]] || flags+=(--files-from-raw "$file_list")

printf '%s %s -> s3://%s/%s\nLog: %s\n' "$mode" "$source_dir" "$bucket" "$prefix" "$log"
if [[ $mode == verify ]]; then
    rclone check "$source_dir" "$remote" --one-way "${flags[@]}"
else
    copy_flags=(--checksum --create-empty-src-dirs --s3-directory-markers)
    [[ $mode != plan ]] || copy_flags+=(--dry-run)
    [[ $mode != release ]] || copy_flags+=(--immutable)
    rclone copy "$source_dir" "$remote" "${flags[@]}" "${copy_flags[@]}"
    if [[ $mode != plan ]]; then
        rclone check "$source_dir" "$remote" --one-way "${flags[@]}"
    fi
fi
echo "$mode finished successfully."
