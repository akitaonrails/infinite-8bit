# Docker, Homelab, Netlify, and S3 Deployment

Infinite 8-Bit runs identically across local development, self-hosted Docker Compose, and Netlify + S3/CloudFront.

## Linux XDG Paths (Outside Git)

Never commit NAS paths, S3 credentials, tunnel tokens, or private software manifests to Git. All local paths follow the XDG Base Directory Specification via `scripts/paths.py` and `scripts/paths.sh`:

| Role | Default Path | Override Env Variable |
| :--- | :--- | :--- |
| Config | `~/.config/infinite-8bit/config.env` | `XDG_CONFIG_HOME` |
| Data (`media/`, `runtime/`, `roms/`, `sources/`, `releases/`) | `~/.local/share/infinite-8bit/` | `INFINITE_8BIT_DATA` |
| Cache (downloads, Emscripten builds) | `~/.cache/infinite-8bit/` | `INFINITE_8BIT_CACHE` |
| State (upload logs, locks) | `~/.local/state/infinite-8bit/` | `INFINITE_8BIT_STATE` |

Initialize locally (optionally symlinking `~/.local/share/infinite-8bit` to a local NAS directory):

```sh
scripts/init-local.sh --data-target /path/to/storage/infinite-8bit
```

## Self-Hosted Docker Compose

`compose.yaml` builds the unprivileged Nginx container (`Dockerfile`) and bind-mounts `${INFINITE_8BIT_MEDIA}` and `${INFINITE_8BIT_RUNTIME}` read-only with `COOP`, `COEP`, `CORP`, and byte-range headers enabled:

```sh
docker compose up -d --build --wait
curl -fsS http://127.0.0.1:3129/healthz
```

For homelab deployment over SSH (with optional Cloudflare Tunnel via `deploy/compose.tunnel.yaml`):

```sh
scripts/deploy-homelab.sh admin@docker-host /var/mnt/storage/infinite-8bit
```

## S3 + CloudFront + Netlify Production Release

1. Assemble a clean, symlink-free reviewed release containing only `media/` and `runtime/`:
   ```sh
   python3 scripts/media.py --stage-release ~/.local/share/infinite-8bit/releases/2026-12-25
   ```
2. Upload the immutable release prefix to your private S3 bucket (all four Block Public Access settings enabled, fronted by CloudFront OAC):
   ```sh
   scripts/upload-s3.sh release ~/.local/share/infinite-8bit/releases/2026-12-25 2026-12-25
   ```
   Use `deploy/s3-iam.json` and `deploy/s3-cors.example.json` as starting templates.
3. In Netlify environment variables, set `INFINITE_8BIT_ASSET_BASE_URL` to your CloudFront release prefix (e.g., `https://d111111abcdef8.cloudfront.net/site/2026-12-25/`). When left unset, `python3 scripts/build-netlify.py` builds the legal public-domain/open demo cleanly.
