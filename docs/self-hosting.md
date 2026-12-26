# Self-Hosted Installation Guide

Run **Infinite 8-Bit** completely locally or on your own Docker/homelab server with zero external cloud dependencies. All emulator cores, BIOS ROMs, software images, and machine-specific settings live strictly outside Git using standard Linux XDG directories.

## Prerequisites

- **Node.js 24+** and **npm** (frontend build, dev server, unit tests)
- **Python 3.12+** (media staging, SHA-256 verification, release bundling)
- **Docker** (used to compile standalone WebAssembly cores in a pinned Emscripten toolchain and to run the self-hosted container)
- **Git**

## 1. Clone & Initialize Local XDG Storage

Infinite 8-Bit follows the Linux XDG Base Directory specification via `scripts/paths.sh` and `scripts/paths.py`:

| Purpose | Default Location | Env Override |
| :--- | :--- | :--- |
| Local private config | `~/.config/infinite-8bit/config.env` | `XDG_CONFIG_HOME` |
| Data (`media/`, `runtime/`, `roms/`, `sources/`, `releases/`) | `~/.local/share/infinite-8bit/` | `INFINITE_8BIT_DATA` |
| Download & build cache | `~/.cache/infinite-8bit/` | `INFINITE_8BIT_CACHE` |
| Sync logs & locks | `~/.local/state/infinite-8bit/` | `INFINITE_8BIT_STATE` |

Clone the repository and initialize directories:

```sh
git clone https://github.com/akitaonrails/infinite-8bit.git
cd infinite-8bit
npm ci

# Option A: Store data locally under ~/.local/share/infinite-8bit
scripts/init-local.sh

# Option B: Symlink ~/.local/share/infinite-8bit to an external drive or NAS mount
scripts/init-local.sh --data-target /mnt/storage/infinite-8bit
```

## 2. Build All 19 Emulator Cores (WASM & Native Web Engines)

Compile the standalone C/C++ Libretro-WASM cores (VICE PET/VIC-20/C64/Plus4/C128, Fuse, EightyOne, Caprice32, Atari800) and bundle the native web engines (jsbeeb, WebMSX, Apple2TS, XRoar, Oricutron, TRS-80) into `~/.local/share/infinite-8bit/runtime/cores/`:

```sh
emulators/build-cores.sh all
node scripts/test-wasm-cores.mjs
```

See [docs/media.md](media.md) for per-core details and individual core build targets.

## 3. Stage Software Library, Cartridges & ROMs

This repository does **not** ship copyrighted ROMs or commercial software dumps. Stage the open demo disks/tapes and curated software manifests locally:

```sh
# Stage curated archival media + open demos + ROM index (302 verified files)
python3 scripts/media.py --manifest deploy/archival-media.json

# Verify every SHA-256 digest and index entry
python3 scripts/media.py --verify

# Optional: fetch archival box art (WebP) for the shelf carousels
python3 scripts/fetch-boxart.py
```

To add your own private BIOS ROMs or software archives, place them in:
- `~/.local/share/infinite-8bit/roms/<exhibit-id>/` (e.g., `atari800/ATARIXL.ROM`, `atari800/ATARIBAS.ROM`)
- `~/.local/share/infinite-8bit/sources/`

Then re-run `python3 scripts/media.py --verify`.

## 4. Run Locally (Development or Production Preview)

```sh
# Run the full test suite (JS + 9/9 WASM core smoke tests + Python)
npm test

# Start the local Vite dev server (automatically mounts ~/.local/share/infinite-8bit/{media,runtime})
npm run dev

# Or build and preview the production bundle locally
npm run build
npx vite preview --host 127.0.0.1 --port 4173
```

## 5. Self-Hosted Docker Compose

`Dockerfile` builds a lightweight, rootless `nginxinc/nginx-unprivileged` container serving the Vite frontend with required `COOP`, `COEP`, `CORP`, and byte-range headers (`deploy/nginx.conf`), while mounting your local `media/` and `runtime/` directories **read-only**.

```sh
docker compose up -d --build --wait
curl -fsS http://127.0.0.1:3129/healthz
```

Open `http://127.0.0.1:3129` in your browser.

### Environment Variables for `compose.yaml`

| Variable | Default | Description |
| :--- | :--- | :--- |
| `INFINITE_8BIT_BIND` | `127.0.0.1` | Host interface IP to bind |
| `INFINITE_8BIT_PORT` | `3129` | Host TCP port mapped to container port `8080` |
| `INFINITE_8BIT_MEDIA` | `~/.local/share/infinite-8bit/media` | Read-only bind mount for `/media` |
| `INFINITE_8BIT_RUNTIME` | `~/.local/share/infinite-8bit/runtime` | Read-only bind mount for `/runtime` |
| `INFINITE_8BIT_ASSET_BASE_URL` | *(empty)* | Optional CloudFront/CDN base URL if serving assets remotely |

> **SELinux / NAS Note**: Do **not** append `:Z` relabeling to read-only NAS or shared storage bind mounts.

## 6. Deploying to a Remote Docker / Homelab Server over SSH

Keep your private server details strictly outside Git in `~/.config/infinite-8bit/config.env`:

```sh
# ~/.config/infinite-8bit/config.env (chmod 600, never committed)
INFINITE_8BIT_PORT=3129
INFINITE_8BIT_HOMELAB_HOST=admin@docker-host
INFINITE_8BIT_HOMELAB_DATA=/var/mnt/storage/infinite-8bit
INFINITE_8BIT_HOMELAB_BIND=127.0.0.1
# Optional:
# INFINITE_8BIT_HOMELAB_ORIGIN=https://infinite8bit.example.com
```

Then build locally, stream the revision-tagged image over SSH, and restart only the `infinite-8bit` web container (without disrupting unrelated containers on the host):

```sh
scripts/deploy-homelab.sh
```

You can also override targets explicitly on the command line:

```sh
scripts/deploy-homelab.sh admin@docker-host /var/mnt/storage/infinite-8bit 127.0.0.1
```

## 7. Exposing Over HTTPS (Reverse Proxy or Cloudflare Tunnel)

### Option A: Reverse Proxy (Caddy / Nginx / Traefik)
Proxy HTTPS traffic to `http://127.0.0.1:3129` and preserve the `Cross-Origin-Opener-Policy`, `Cross-Origin-Embedder-Policy`, and `Cross-Origin-Resource-Policy` headers returned by the container.

### Option B: Cloudflare Tunnel (Zero Open Inbound Ports)
1. Create a Cloudflare Tunnel in Zero Trust and save its token in a private `.env` file (`CLOUDFLARE_TUNNEL_TOKEN=...`) on your Docker host.
2. Point the tunnel hostname to `http://web:8080` (or `http://<BIND_IP>:3129` if running a host-level `cloudflared`).
3. Start with the tunnel overlay:
   ```sh
   docker compose -f compose.yaml -f deploy/compose.tunnel.yaml up -d
   ```
4. *(Recommended for private homelabs)* Protect the tunnel hostname with a **Cloudflare Zero Trust Access** policy.

## Updating Later

```sh
git pull origin main
npm ci
npm test
scripts/deploy-homelab.sh
```

If you want to host a public CDN-backed instance on Netlify + S3/CloudFront alongside or instead of self-hosting, see the [Netlify, S3 & CloudFront Guide](netlify-s3.md).
