# Netlify, S3 & CloudFront Production Guide

Host the **Infinite 8-Bit** frontend on **Netlify** while streaming the immutable emulator cores (`runtime/`) and media library (`media/`) from a **private AWS S3 bucket** fronted by **CloudFront Origin Access Control (OAC)**.

When `INFINITE_8BIT_ASSET_BASE_URL` is unset, `python3 scripts/build-netlify.py` automatically builds a self-contained open demo bundle with zero AWS dependencies.

## Architecture

- **Netlify**: Serves the Vite frontend (`/`), SPA routes (`/* -> /index.html`), `/assets/*` (exploded hardware diagrams & skeuomorphic media artwork), and `/site-config.json`, with `COOP: same-origin` and `COEP: require-corp` (`netlify.toml`).
- **Netlify `/runtime/*` Proxy**: Generated `_redirects` proxies `/runtime/*` on the same origin to CloudFront `/site/live/runtime/:splat` (`200`) so embedded emulator iframes (`WebMSX`, `jsbeeb`, `Apple2TS`, `XRoar`, `Oricutron`, `TRS-80`) stay same-origin and cross-origin isolated.
- **CloudFront + Private S3**: Serves `/site/live/media/*` directly to the browser over CORS and caches SHA-256 content-addressed objects forever (`immutable`) while revalidating `media/index.json`, `runtime/previews/*`, and `runtime/boxart/*` via `Cache-Control: public, max-age=60, must-revalidate` (paired with versioned `index.json` cache busting). The `/nas/*` backup prefix stays completely private (`403`).

## 1. Create a Private S3 Bucket & Scoped IAM Policy

1. Create an S3 bucket (e.g. in `us-east-2`) with **all 4 S3 Block Public Access settings enabled**. `scripts/upload-s3.sh` refuses to upload if any public-access block is disabled.
2. *(Recommended)* Add an S3 Lifecycle rule to abort incomplete multipart uploads after 7 days.
3. Attach an inline IAM policy to your uploader IAM user based on [`deploy/s3-iam.json`](../deploy/s3-iam.json) (replacing `YOUR-BUCKET-NAME` with your bucket name).

## 2. Configure Local Upload Settings (Outside Git)

Set your bucket and region in `~/.config/infinite-8bit/config.env`:

```sh
INFINITE_8BIT_BUCKET=your-bucket-name
INFINITE_8BIT_REGION=us-east-2
```

Requires `aws`, `rclone`, and `flock`.

## 3. Sync Live Website Assets (`site/live/`) & Back Up Archive

### Recommended: Fixed Live Prefix (`s3://<bucket>/site/live/`)
Upload only changed `media/` and `runtime/` files in-place — **zero S3 duplication and zero Netlify env-var edits on updates**:

```sh
scripts/upload-s3.sh live --dry-run
scripts/upload-s3.sh live
```

Cache-Control headers are applied automatically per path:
- `media/objects/*` (SHA-256 content-addressed): `public, max-age=31536000, immutable`
- `runtime/cores/*`: `public, max-age=3600`
- `media/index.json`, `runtime/previews/*` & `runtime/boxart/*`: `public, max-age=60, must-revalidate`

*(Optional)* Set `INFINITE_8BIT_CLOUDFRONT_ID` in `~/.config/infinite-8bit/config.env` if your IAM user has `cloudfront:CreateInvalidation` for instant edge purges.

### Full NAS Backup (`s3://<bucket>/nas/`)
```sh
scripts/upload-s3.sh plan
scripts/upload-s3.sh archive
scripts/upload-s3.sh verify
```

### Optional: Immutable Versioned Snapshots (`s3://<bucket>/site/<release-id>/`)
If you prefer frozen point-in-time releases instead of `site/live/`, stage a directory with only `media/` and `runtime/` and run `scripts/upload-s3.sh release "$STAGE_DIR" "$RELEASE_ID"`.

## 4. Configure CloudFront (OAC, CORS, Cache & COEP/CORP)

1. **Create a CloudFront Distribution**:
   - **Origin**: `<your-bucket>.s3.<region>.amazonaws.com`
   - **Origin access**: **Origin access control (OAC)** (recommended)
   - **Allowed HTTP methods**: `GET, HEAD, OPTIONS`
2. **S3 Bucket Policy**: Grant `s3:GetObject` to CloudFront **only** for `/site/*` (keeping `/nas/*` blocked):
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Sid": "AllowCloudFrontReadSiteReleases",
         "Effect": "Allow",
         "Principal": { "Service": "cloudfront.amazonaws.com" },
         "Action": "s3:GetObject",
         "Resource": "arn:aws:s3:::YOUR-BUCKET-NAME/site/*",
         "Condition": {
           "StringEquals": {
             "AWS:SourceArn": "arn:aws:cloudfront::YOUR-ACCOUNT-ID:distribution/YOUR-DISTRIBUTION-ID"
           }
         }
       }
     ]
   }
   ```
   > Use the CloudFront **Distribution ID** (e.g. `E1A2B3C4D5E6F7`), not the `.cloudfront.net` domain name.
3. **S3 CORS**: Apply [`deploy/s3-cors.example.json`](../deploy/s3-cors.example.json) with your Netlify subdomain and custom domain in `AllowedOrigins`.
4. **CloudFront Cache Policy**: Create a cache policy (e.g. `Infinite8Bit-CORS-Cache`) with **Minimum TTL = `0`** (so CloudFront honors S3's `Cache-Control` headers for `immutable` objects vs 60-second `index.json`/`previews`), **Default TTL = `86400`**, and include **`Origin`**, `Access-Control-Request-Method`, and `Access-Control-Request-Headers` in the **Cache Key**. Pair it with Origin Request Policy **`CORS-S3Origin`**.
   > Including `Origin` in the cache key prevents CloudFront from serving a cached `Access-Control-Allow-Origin` header from one hostname to another.
5. **CloudFront Response Headers Policy**: Create a custom policy (e.g. `Infinite8Bit-COEP-CORP`) with two custom headers (**Origin override** checked):
   - `Cross-Origin-Embedder-Policy: require-corp`
   - `Cross-Origin-Resource-Policy: cross-origin`

Attach both policies to your CloudFront behavior.

## 5. Connect Netlify

1. Import your repository in Netlify (**Branch**: `main`). [`netlify.toml`](../netlify.toml) sets `command = "python3 scripts/build-netlify.py"` and `publish = "dist"`.
2. In **Project configuration → Environment variables**, set once and never edit again:
   - `INFINITE_8BIT_ASSET_BASE_URL` = `https://<YOUR-DIST>.cloudfront.net/site/live/`
   - *(Optional)* `GOOGLE_ANALYTICS_ID` = `G-XXXXXXXXXX` (GA4) **or** `GTM-XXXXXXXX` (Google Tag Manager)
3. Deploy!

## 6. Custom Domain & Cloudflare `www` → Apex Redirect

1. In Netlify **Domain management**, add your apex domain (e.g. `example.org`) as primary domain.
2. In Cloudflare **DNS**:
   - Point `@` (apex) to Netlify's apex target.
   - Add a **Proxied** (orange cloud) `A` record for `www` pointing to `192.0.2.1`.
3. In Cloudflare **Rules → Redirect Rules**, add a Single Redirect:
   - **Wildcard pattern**: `http*://www.example.org/*`
   - **Target URL**: `https://example.org/${2}`
   - **Status**: `301`, **Preserve query string**: ON.

## 7. Verification Checklist

```sh
# 1. Confirm site-config points at your CloudFront release
curl -fsS https://your-domain.example/site-config.json

# 2. Confirm proxied WASM core returns COEP/CORP + application/wasm
curl -fsSI https://your-domain.example/runtime/cores/vice_x64sc.wasm

# 3. Confirm direct CloudFront media returns per-origin CORS + COEP/CORP
curl -fsSI -H 'Origin: https://your-domain.example' \
  https://<YOUR-DIST>.cloudfront.net/site/live/media/index.json

# 4. Confirm private /nas/ prefix is blocked (403)
curl -sSI https://<YOUR-DIST>.cloudfront.net/nas/media/index.json | head -n 1
```
