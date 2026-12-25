# Deployment Guides

Infinite 8-Bit keeps all personal infrastructure details, ROMs, compiled WASM cores, and software images strictly outside Git via standard Linux XDG directories (`~/.config/infinite-8bit`, `~/.local/share/infinite-8bit`).

Choose the guide that matches your setup:

- **[Self-Hosted Installation & Docker Guide](self-hosting.md)** — Local Linux/macOS setup, XDG & NAS storage symlinking, building all 19 WASM/web cores, staging media, running Docker Compose, SSH homelab deploys, and Cloudflare Tunnel / reverse proxy HTTPS.
- **[Netlify, S3 & CloudFront Production Guide](netlify-s3.md)** — Hosting the static frontend on Netlify with private S3 (`Block Public Access` enabled), CloudFront Origin Access Control (OAC), `COEP`/`CORP` + `Origin`-keyed CORS caching, GA4/GTM analytics, and custom domain setup.
- **[Media, ROMs & Core Provisioning](media.md)** — Building individual Libretro-WASM cores, verifying SHA-256 archival manifests, and staging local ROMs.
- **[Supported Microcomputers & Features](hardware-and-features.md)** — Complete 19-machine hardware, core, storage, and drive audio matrix.
