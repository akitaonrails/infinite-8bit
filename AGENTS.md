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

## Adding New Software Checklist
Whenever asked to add new games, utilities, productivity apps, or development tools to any machine:
1. **Catalog & Source Registration**:
   - Add the entry to `src/software.js` with `id`, `name`, `exhibits`, `category` (`Game` | `Productivity` | `Programming` | `Creativity` | `Demo`), `kind` (`Cartridge` | `Floppy` | `Cassette`), `year`, `source`, concise `note`, and optional `joystick` port/mode hints.
   - Prioritize media formats cleanly: **Cartridges → Floppies → Cassettes** (avoid duplicate entries across formats for the same machine).
   - Register the verified archival download in `deploy/archival-media.json` and stage it into `~/.local/share/infinite-8bit/media/` via `python3 scripts/media.py`.
2. **Boot & Loader Verification**:
   - Verify the staged image boots past `READY` / OS prompt in its emulator core.
   - For multi-file disks where blind core autorun picks the wrong file (common on Amstrad CPC `.dsk` images), inspect the disk directory and set an explicit `bootCommand` (e.g. `RUN"BOMB\n` or `|CPM\n`) in `src/software.js`.
3. **Box Art & Visual Placeholders**:
   - Run `python3 scripts/fetch-boxart.py` to fetch archival WebP box art into `~/.local/share/infinite-8bit/runtime/boxart/<id>.webp` and bump the versioned `runtime/boxart/index.json` (which automatically busts browser & CDN caches).
   - Titles without archival cover art automatically fall back to the cohesive studio physical media artwork in `public/assets/media/` (`floppy-525`, `floppy-30`, `floppy-35`, `cassette-data`, `cartridge-cbm`, `cartridge-msx`) with a printed title label stamp.
   - If adding a new expansion card slot in `src/hardware-slots.js`, keep compatibility-sensitive cards **OFF by default** and pair it with a matching studio illustration in `public/assets/cards/`.
4. **Verify & Deploy (Netlify First → Homelab Second)**:
   - Run `npm test`, `python3 scripts/build-netlify.py`, and the privacy grep check.
   - Sync updated `media/` and `runtime/boxart/` to S3 via `scripts/upload-s3.sh live` (zero Netlify env-var edits).
   - Push to `origin main` (Netlify auto-deploy), then run `scripts/deploy-homelab.sh`.
