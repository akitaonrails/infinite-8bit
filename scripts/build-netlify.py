#!/usr/bin/env python3
"""Build the Netlify frontend with open demo assets or a reviewed S3/CloudFront release."""

from __future__ import annotations

import json
import os
import re
import shutil
import subprocess

from media import atomic_write, generate_open_demo_media
from paths import ROOT


def add_google_analytics(index_path, measurement_id: str) -> None:
    html = index_path.read_text(encoding="utf-8")
    if measurement_id.startswith("GTM-"):
        head_snippet = (
            "<script>\n"
            "(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':\n"
            "new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],\n"
            "j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.crossOrigin='anonymous';j.src=\n"
            "'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);\n"
            f"}})(window,document,'script','dataLayer','{measurement_id}');\n"
            "</script>\n"
        )
        body_snippet = (
            f'<noscript><iframe src="https://www.googletagmanager.com/ns.html?id={measurement_id}" '
            'height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>\n'
        )
        html = html.replace("</head>", head_snippet + "</head>", 1)
        html = html.replace("<body>", "<body>\n" + body_snippet, 1)
    else:
        snippet = (
            f'<script async crossorigin="anonymous" '
            f'src="https://www.googletagmanager.com/gtag/js?id={measurement_id}"></script>\n'
            f"<script>\n"
            f"window.dataLayer = window.dataLayer || [];\n"
            f"function gtag() {{ window.dataLayer.push(arguments); }}\n"
            f"gtag('js', new Date());\n"
            f"gtag('config', '{measurement_id}');\n"
            f"</script>\n"
        )
        html = html.replace("</head>", snippet + "</head>", 1)
    index_path.write_text(html, encoding="utf-8")


def build_sitemap(catalog_path, site_url: str = "https://infinite8bit.org") -> str:
    catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
    urls = [
        ("/", "1.0", "weekly"),
        ("/catalog", "0.9", "weekly"),
        ("/library", "0.9", "weekly"),
        ("/about", "0.7", "monthly"),
    ]
    for ex in catalog:
        urls.append((f"/{ex['year']}/{ex['id']}", "0.8", "monthly"))
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ]
    for path, prio, freq in urls:
        loc = f"{site_url}{path}"
        lines.append("  <url>")
        lines.append(f"    <loc>{loc}</loc>")
        lines.append(f'    <xhtml:link rel="alternate" hreflang="en" href="{loc}?lang=en"/>')
        lines.append(f'    <xhtml:link rel="alternate" hreflang="pt-BR" href="{loc}?lang=pt-BR"/>')
        lines.append(f"    <changefreq>{freq}</changefreq>")
        lines.append(f"    <priority>{prio}</priority>")
        lines.append("  </url>")
    lines.append("</urlset>\n")
    return "\n".join(lines)


def main() -> None:
    measurement_id = os.environ.get("GOOGLE_ANALYTICS_ID", "").strip()
    if measurement_id and not re.fullmatch(r"(?:G|GTM)-[A-Z0-9]+", measurement_id):
        raise SystemExit("GOOGLE_ANALYTICS_ID must be a GA4 (G-...) or Google Tag Manager (GTM-...) ID.")

    config_bytes = subprocess.check_output(["sh", str(ROOT / "scripts/configure-assets.sh")])
    assets = json.loads(config_bytes)
    output = ROOT / "dist"

    sitemap_xml = build_sitemap(ROOT / "src/catalog.json")
    (ROOT / "public/sitemap.xml").write_text(sitemap_xml, encoding="utf-8")

    subprocess.run(["npm", "run", "build", "--", "--mode", "netlify"], cwd=ROOT, check=True)
    if measurement_id:
        add_google_analytics(output / "index.html", measurement_id)

    shutil.copytree(ROOT / "public/assets", output / "assets", dirs_exist_ok=True)
    for static_seo in ("robots.txt", "sitemap.xml"):
        src_f = ROOT / "public" / static_seo
        if src_f.exists():
            shutil.copy2(src_f, output / static_seo)
    (output / "site-config.json").write_bytes(config_bytes)

    rules: list[str] = []
    runtime_base = assets["runtimeBaseUrl"]
    if runtime_base:
        rules.append(f"/runtime/* {runtime_base}runtime/:splat 200")

    if not assets["mediaBaseUrl"]:
        media_out = output / "media"
        library = generate_open_demo_media(media_out)
        atomic_write(
            media_out / "index.json",
            json.dumps({"schemaVersion": 1, "library": library, "roms": {}}, indent=2).encode("utf-8"),
        )

    (output / "404.html").write_text("<!doctype html><title>Not found</title><h1>File not found</h1>\n", encoding="utf-8")
    rules.extend(
        [
            "/media/* /404.html 404",
            "/runtime/* /404.html 404",
            "/assets/* /404.html 404",
            "/* /index.html 200",
        ]
    )
    (output / "_redirects").write_text("\n".join(rules) + "\n", encoding="utf-8")
    print(f"Netlify build complete in {output}")


if __name__ == "__main__":
    main()
