#!/usr/bin/env bash
# Upload the local XDG/NAS archive or a reviewed website release to S3 without deleting remote objects.
set -euo pipefail
source "$(dirname "$0")/paths.sh"

usage() {
    cat <<'HELP'
Usage:
  scripts/upload-s3.sh [archive|verify|plan] [--files-from FILE]
  scripts/upload-s3.sh release DIRECTORY RELEASE_ID [--files-from FILE]

Configuration (env vars or ~/.config/infinite-8bit/config.env):
  INFINITE_8BIT_BUCKET   Private S3 bucket (default: infinite8bit)
  INFINITE_8BIT_REGION   AWS region (default: us-east-2)
  INFINITE_8BIT_DATA     Local data root (default: ~/.local/share/infinite-8bit)
  INFINITE_8BIT_STATE    Local log and lock dir (default: ~/.local/state/infinite-8bit)
  AWS_PROFILE            Optional AWS CLI profile
HELP
}

mode=${1:-archive}
bucket=${INFINITE_8BIT_BUCKET:-infinite8bit}
region=${INFINITE_8BIT_REGION:-us-east-2}
source_dir="$(realpath -e -- "$INFINITE_8BIT_DATA" 2>/dev/null || printf '%s' "$INFINITE_8BIT_DATA")"
prefix=nas
file_list=

case "$mode" in
    -h|--help) usage; exit 0 ;;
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

for tool in aws rclone flock; do
    command -v "$tool" >/dev/null || { echo "Install $tool before running the uploader." >&2; exit 1; }
done

state="$INFINITE_8BIT_STATE/s3"
umask 077
mkdir -p "$state"
exec 9>"$state/$bucket.lock"
flock -n 9 || { echo "An upload or verification is already running for $bucket." >&2; exit 1; }
export AWS_PAGER=""

owner=$(aws sts get-caller-identity --query Account --output text)
aws s3api head-bucket --bucket "$bucket" --region "$region" --expected-bucket-owner "$owner"
block=$(aws s3api get-public-access-block --bucket "$bucket" --region "$region" \
    --expected-bucket-owner "$owner" \
    --query 'PublicAccessBlockConfiguration.[BlockPublicAcls,IgnorePublicAcls,BlockPublicPolicy,RestrictPublicBuckets]' \
    --output text)
read -r block_acl ignore_acl block_policy restrict_buckets <<< "$block"
[[ $block_acl == True && $ignore_acl == True && $block_policy == True && $restrict_buckets == True ]] ||
    { echo 'Enable all four S3 Block Public Access settings before continuing.' >&2; exit 1; }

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
