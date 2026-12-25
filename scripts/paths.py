#!/usr/bin/env python3
"""Linux XDG Base Directory path resolver for Infinite 8-Bit.

Never stores NAS paths, credentials, or host-specific overrides inside the Git
repository. Reads optional local overrides from:
    ${XDG_CONFIG_HOME:-~/.config}/infinite-8bit/config.env
"""

from __future__ import annotations

import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def _parse_env_file(path: Path) -> dict[str, str]:
    values: dict[str, str] = {}
    if not path.is_file():
        return values
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        val = val.strip()
        if len(val) >= 2 and val[0] == val[-1] and val[0] in ("'", '"'):
            val = val[1:-1]
        if key:
            values[key] = os.path.expandvars(os.path.expanduser(val))
    return values


def xdg_config_dir() -> Path:
    base = os.environ.get("XDG_CONFIG_HOME") or str(Path.home() / ".config")
    return Path(base) / "infinite-8bit"


def load_local_config() -> dict[str, str]:
    cfg = _parse_env_file(xdg_config_dir() / "config.env")
    merged = dict(cfg)
    for key, val in os.environ.items():
        if key.startswith(("INFINITE_8BIT_", "XDG_", "AWS_", "GOOGLE_ANALYTICS_ID")):
            merged[key] = val
    return merged


def resolve_paths() -> dict[str, Path]:
    cfg = load_local_config()
    home = Path.home()
    config_dir = xdg_config_dir()
    data_base = cfg.get("INFINITE_8BIT_DATA") or str(
        Path(cfg.get("XDG_DATA_HOME") or (home / ".local" / "share")) / "infinite-8bit"
    )
    cache_base = cfg.get("INFINITE_8BIT_CACHE") or str(
        Path(cfg.get("XDG_CACHE_HOME") or (home / ".cache")) / "infinite-8bit"
    )
    state_base = cfg.get("INFINITE_8BIT_STATE") or str(
        Path(cfg.get("XDG_STATE_HOME") or (home / ".local" / "state")) / "infinite-8bit"
    )

    data_dir = Path(data_base)
    cache_dir = Path(cache_base)
    state_dir = Path(state_base)

    return {
        "root": ROOT,
        "config": config_dir,
        "config_file": config_dir / "config.env",
        "data": data_dir,
        "media": Path(cfg.get("INFINITE_8BIT_MEDIA") or (data_dir / "media")),
        "runtime": Path(cfg.get("INFINITE_8BIT_RUNTIME") or (data_dir / "runtime")),
        "roms": Path(cfg.get("INFINITE_8BIT_ROMS") or (data_dir / "roms")),
        "sources": Path(cfg.get("INFINITE_8BIT_SOURCES") or (data_dir / "sources")),
        "releases": Path(cfg.get("INFINITE_8BIT_RELEASES") or (data_dir / "releases")),
        "cache": cache_dir,
        "downloads": cache_dir / "downloads",
        "state": state_dir,
    }


if __name__ == "__main__":
    for name, value in resolve_paths().items():
        print(f"{name}={value}")
