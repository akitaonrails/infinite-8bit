# Netlify, S3 & CloudFront Production Guide

Host the **Infinite 8-Bit** frontend on **Netlify** while streaming the immutable emulator cores (`runtime/`) and media library (`media/`) from a **private AWS S3 bucket** fronted by **CloudFront Origin Access Control (OAC)**.

When `INFINITE_8BIT_ASSET_BASE_URL` is unset, `python3 scripts/build-netlify.py` automatically builds a self-contained open demo bundle with zero AWS dependencies.

## Architecture

- **Netlify**: Serves the Vite frontend (`/`), SPA routes (`/* -> /index.html`), `/assets/*` (exploded hardware diagrams & skeuomorphic media artwork), and `/site-config.json`, with `COOP: same-origin` and `COEP: require-corp` (`netlify.toml`).
- **Netlify `/runtime/*` Proxy**: Generated `_redirects` proxies `/runtime/*` on the same origin to CloudFront `/site/<release>/runtime/:splat` (`200`) so embedded emulator iframes (`WebMSX`, `jsbeeb`, `Apple2TS`, `XRoar`, `Oricutron`, `TRS-80`) stay same-origin and cross-origin isolated.
- **CloudFront + Private S3**: Serves `/site/<release>/media/*` directly to the browser over CORS and caches immutable release assets at the edge. The `/nas/*` backup prefix stays completely private (`403`).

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

## 3. Back Up the Archive & Upload an Immutable Website Release

### Full NAS Backup (`s3://<bucket>/nas/`)
```sh
scripts/upload-s3.sh plan
scripts/upload-s3.sh archive
scripts/upload-s3.sh verify
```

### Immutable Website Release (`s3://<bucket>/site/<release-id>/`)
Stage a clean, symlink-free directory containing **only** `media/` and `runtime/`, then upload and MD5-verify it:

```sh
RELEASE_ID=2026-12-25
STAGE_DIR="/tmp/infinite8bit-release-${RELEASE_ID}"
rm -rf "$STAGE_DIR" && mkdir -p "$STAGE_DIR"
cp -r ~/.local/share/infinite-8bit/media ~/.local/share/infinite-8bit/runtime "$STAGE_DIR/"

scripts/upload-s3.sh release "$STAGE_DIR" "$RELEASE_ID"
rm -rf "$STAGE_DIR"
```

Every release uses a unique `RELEASE_ID` with `rclone copy --immutable` so existing objects are never overwritten.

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
4. **CloudFront Cache Policy**: Create a cache policy (e.g. `Infinite8Bit-CORS-Cache`) that includes **`Origin`**, `Access-Control-Request-Method`, and `Access-Control-Request-Headers` in the **Cache Key** (long TTL, e.g. `86400`+ seconds), and pair it with Origin Request Policy **`CORS-S3Origin`**.
   > Including `Origin` in the cache key prevents CloudFront from serving a cached `Access-Control-Allow-Origin` header from one hostname to another.
5. **CloudFront Response Headers Policy**: Create a custom policy (e.g. `Infinite8Bit-COEP-CORP`) with two custom headers (**Origin override** checked):
   - `Cross-Origin-Embedder-Policy: require-corp`
   - `Cross-Origin-Resource-Policy: cross-origin`

Attach both policies to your CloudFront behavior.

## 5. Connect Netlify

1. Import your repository in Netlify (**Branch**: `main`). [`netlify.toml`](../netlify.toml) sets `command = "python3 scripts/build-netlify.py"` and `publish = "dist"`.
2. In **Project configuration → Environment variables**, set:
   - `INFINITE_8BIT_ASSET_BASE_URL` = `https://<YOUR-DIST>.cloudfront.net/site/2026-12-25/`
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
  https://<YOUR-DIST>.cloudfront.net/site/2026-12-25/media/index.json

# 4. Confirm private /nas/ prefix is blocked (403)
curl -sSI https://<YOUR-DIST>.cloudfront.net/nas/media/index.json | head -n 1
```
