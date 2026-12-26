# Infinite 8-Bit — Maintainer & Agent Workflow

## Deployment Order
Whenever deploying changes:
1. **Run tests & privacy check first**:
   - `npm test` (JS + WASM cores + Python tests)
   - `python3 scripts/build-netlify.py` (confirm Netlify bundle compiles cleanly)
   - Confirm zero personal/private infrastructure details are tracked in Git.
2. **Deploy to Netlify first (faster)**:
   - Push to `origin main` (Git-connected Netlify auto-builds from `netlify.toml`).
   - If runtime/media assets changed under `~/.local/share/infinite-8bit/{media,runtime}`, sync in-place to S3 via `scripts/upload-s3.sh live` (updates `s3://<bucket>/site/live/` with zero Netlify env-var edits; SHA-256 media objects are cached `immutable` while `index.json` & previews use `max-age=60, must-revalidate`).
   - Verify the live Netlify deployment before moving on.
3. **Deploy to Homelab second**:
   - Run `scripts/deploy-homelab.sh` (reads private target host, bind address, and remote data path strictly from `~/.config/infinite-8bit/config.env`).
   - Never modify or disrupt unrelated containers on the Docker host.
   - Never add `:Z` SELinux relabeling to read-only NAS bind mounts.

## Configuration & Privacy Separation
- **NEVER commit** private LAN IPs, homelab hostnames, SSH usernames, local/remote NAS mount paths, Cloudflare Tunnel UUIDs/tokens, AWS Account IDs, personal CloudFront distribution IDs, or private GA/GTM IDs to Git.
- Keep all machine-specific & deployment settings strictly outside Git in `~/.config/infinite-8bit/config.env` (loaded automatically by `scripts/paths.sh` and `scripts/paths.py`), or in Netlify environment variables.
- Keep all ROMs, compiled WASM cores, and staged archival media outside Git in `~/.local/share/infinite-8bit/` (optionally symlinked to external/NAS storage via `scripts/init-local.sh --data-target ...`).
