# Contributing to Infinite 8-Bit

Thank you for helping preserve classic 8-bit microcomputers! This guide outlines our engineering, legal, privacy, and testing standards so pull requests review smoothly and keep the project reliable across local dev, self-hosted Docker, and Netlify + S3/CloudFront deployments.

---

## 1. Licensing & Legal Boundaries

- **AGPL-3.0**: All contributions are licensed under the **GNU Affero General Public License v3.0 or later** ([LICENSE](LICENSE)).
- **No Copyrighted ROMs or Commercial Software in Git**: Never commit proprietary machine BIOS ROMs, commercial games, copyrighted audio samples, or cracked software dumps to this repository.
  - Machine ROMs and archival software belong strictly outside Git under `~/.local/share/infinite-8bit/` (provisioned via `scripts/media.py`).
  - Built-in defaults must remain open/public-domain or procedurally generated (such as our Web Audio Foley in `src/drive-audio.js` and blank disk/tape formatters in `src/media/`).
- **Third-Party Emulator Cores**: Respect upstream licenses for every emulator backend (`emulators/build-cores.sh`). Keep our standalone Emscripten host (`emulators/libretro-host/host.c`) minimal and dependency-free.

---

## 2. Configuration & Privacy Separation

Never commit environment-specific or personal infrastructure details to Git:
- No private LAN IPs, homelab hostnames, SSH usernames, or local/remote NAS mount paths.
- No AWS Account IDs, personal CloudFront distribution IDs, Cloudflare Tunnel UUIDs/tokens, API keys, or private GA4/GTM IDs.
- All machine-specific settings belong in `~/.config/infinite-8bit/config.env` (loaded automatically by `scripts/paths.sh` and `scripts/paths.py`) or deployment environment variables.
- All generated runtime files, compiled WASM cores, and staged media belong under `~/.local/share/infinite-8bit/`.

---

## 3. Development Setup

```sh
git clone https://github.com/akitaonrails/infinite-8bit.git
cd infinite-8bit
npm ci
scripts/init-local.sh
emulators/build-cores.sh all
python3 scripts/media.py --manifest deploy/archival-media.json
python3 scripts/media.py --verify
npm run dev
```

See [docs/self-hosting.md](docs/self-hosting.md) and [docs/media.md](docs/media.md) for full details.

---

## 4. Engineering & Design Standards

### Codebase Style
- **Vanilla ES Modules**: Keep the frontend lightweight (Vite + Three.js + WebGL2 + Web Audio + IndexedDB). Avoid introducing heavy UI frameworks or unnecessary npm dependencies.
- **Cross-Origin Isolation (`COOP` / `COEP` / `CORP`)**: Every frontend asset, iframe harness, and fetch path must work cleanly under `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`.
- **Clean Relative Media URLs**: Always route `/media/*` through `mediaUrl()` and `/runtime/*` through `runtimeUrl()` (`src/media-url.js`) so the exact same build works on `vite dev`, Docker Compose, and Netlify + CloudFront.

### Adding or Updating an 8-Bit Microcomputer Exhibit
When adding a new machine or modifying an existing one, update all relevant layers together:
1. **Catalog & Hardware Slots** (`src/catalog.json`, `src/hardware-slots.js`): Accurate year, era, family, compatibility-safe default hardware profile, optional toggleable expansion cards (OFF by default when compatibility-sensitive, paired with studio artwork in `public/assets/cards/`), aspect ratio, phosphor default, `mediaSlots`, `joystick`, `quickCommands`, and curated educational documentaries.
2. **3D Timeline Model & Recessed Bezel** (`src/timeline/computers.js`, `src/timeline/parts.js`): Use the shared silhouette primitives (`addProfile`, `slopeAt`, bounded `addKeyGrid`) and set the front monitor aperture depth (`dz`) so proportions stay faithful and the live CRT sits recessed behind the 3D bezel.
3. **Keyboard & Clipboard** (`src/input/keymaps/`, `src/input/custom-keymap.js`, `src/input/keyboard.js`): Define a clickable visual keyboard layout (supporting 3D-flip host key remapping & sticky modifiers) and verify symbolic typing + UTF-8 → vintage ASCII paste translation.
4. **Personal Media & Audio** (`src/media/`, `src/drive-audio.js`, `src/emulators/`): Support authentic blank floppy/cassette creation where applicable, wire mechanical insert/eject Foley (`floppyInsert/Eject`, `cassetteInsert/Eject`, `cartridgeInsert/Eject`), and enable native emulator floppy/tape I/O audio when supported by the core.
5. **Quick Start & Internals** (`src/quick-guide.js`, `public/assets/internals/<id>.webp`): Provide concise 3-step boot instructions and cohesive exploded hardware artwork.

### Curated Software & Media Priority
- Prioritize **Cartridges → Floppies → Cassettes** with **zero duplication** between the **Cartridges** drawer and **Software Library**.
- For multi-file disk images where blind core autorun picks the wrong entry (such as Amstrad CPC `.dsk` disks), set an explicit `bootCommand` in `src/software.js`.
- Every manifest entry in `deploy/archival-media.json` (or local manifests) must pass `python3 scripts/media.py --verify`; run `python3 scripts/fetch-boxart.py` to refresh archival cover art for the box-art shelf carousels.
- Do not embed copyrighted files directly; reference verified archival sources or open/public-domain builds.

---

## 5. Required Verification Before Opening a PR

Run all checks locally and include the results in your PR description:

```sh
# 1. JS unit tests + 9/9 WASM core smoke tests + Python unit tests
npm test

# 2. Verify Netlify bundle builds cleanly (with open demo fallback)
python3 scripts/build-netlify.py

# 3. Verify standard production build
npm run build
```

For UI, 3D model, emulator harness, or input changes:
- Verify the affected machine(s) in a real browser (or headless Chromium via `npm run test:browser`) with **zero console errors, page exceptions, CORS errors, or COEP blocks**.
- Attach before/after screenshots for visual, layout, or 3D model changes.

---

## 6. Pull Request Guidelines

- Keep PRs focused on a single feature, bug fix, or machine addition.
- Write clear, imperative commit messages explaining **why** the change is needed.
- Update relevant documentation under `README.md` or `docs/` when adding user-facing features, scripts, or configuration variables.
- Do not modify unrelated files, lockfiles (unless changing dependencies), or deployment scripts outside the scope of your change.
