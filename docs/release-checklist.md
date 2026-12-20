# Release checklist

## Production checks, 20 December 2026

- [x] Production host is `https://made-another.one`. Install by URL with shadcn 4.23.1. Named aliases are optional and configured by the consumer.
- [x] All seven live JSON URLs installed individually and together in clean React 19 / Tailwind 4 projects using npm. Next 15 App Router and Vite 8 production builds passed with the default Copy TSX examples. Both used the documented `@/components/ui` alias.
- [x] The combined builds resolved a single Three.js 0.183.2. Checked asset paths in the extracted website packs.
- [ ] Choose a code license and verify third-party redistribution terms, including Aceternity UI. See [rights inventory](rights-inventory.md).
- [ ] Clear demo media for redistribution. The live flower renders include CC BY-NC material. Commercial use requires separate permission or replacement.
- [ ] Verify alternate package managers, custom aliases and the browser matrix below separately.

## Verification evidence per slug

Attach a row to the release table: preview URL, install command, consumer build log,
browser pass/fail, before/after capture, compressed size, credits, known limitations.

| Item | Status |
|---|---|
| text-mosaic | Production install and builds passed. Scroll reveal and mobile layout checked in Chromium. |
| artwork-download | M1: clean-consumer installs (Next + Vite) pass; hover, focus, download, disabled, reduced motion verified in Chromium. Browser matrix outstanding. |
| corner-chips | M2: selection, keyboard paging, picker, fallback verified in Chromium; mirrored card in demo. Browser matrix outstanding. |
| cutout-footer | M2: wheel + touch pull, boundary checks, reveal button verified in Chromium; embedded-in-scroll-box demo. Browser matrix outstanding. |
| scroll-laptop | M3: reversible timeline, layered + compact examples, dedicated scene with reset. Browser matrix outstanding. |
| relief-surface | M4: six-level bake, mobile sweep, poster fallback, lazy three import; verified in Chromium desktop + emulated touch. Real-device pass outstanding. |
| model-preview | M4: inline + showcase, viewer pool, retry, timers; verified in Chromium. Cross-browser outstanding. |

## Packaging

- [ ] Clean Next consumer runtime check after installing all items
      (`consumers/next-app` flow). Strict typecheck, production build, no hydration errors.
- [ ] Clean Vite consumer runtime check (`consumers/vite-app`), with `src/` layout and custom alias.
- [ ] Run a separate review of custom consumer configuration.
- [ ] `node scripts/check-server.mjs` passes against the preview host.
- [ ] Check for unintended network requests and global style changes in consumer apps.

## Interaction

- [ ] Chromium, Safari/WebKit and Firefox at 320, 390, 768 and 1440 px.
- [ ] Real touch pass on iOS (footer pull, relief sweep, inline preview tap).
- [ ] Keyboard only, visible focus, reduced motion toggled at runtime, 200% zoom,
      high contrast, RTL labels, long translated strings.
- [ ] Compare screenshots at fixed scroll progress with the private reference captures.

## Reliability

- [ ] Two instances of each item; mount/unmount ×10; resize during animation;
      navigate away mid-load; stable listener/canvas/timer counts.
- [ ] Button and chips load no 3D code (verify chunk graph).
- [ ] Relief pack ≤1.5 MB desktop / ≤500 KB mobile for the six WebPs
      (gallery bake currently ≈36 KB desktop / ≈23 KB mobile).
- [ ] No runtime fetch of source GLBs for relief.

## Publishing

- [ ] Publish preview first; re-run install commands against the preview.
- [ ] Short caching for mutable `/r/*.json`, immutable caching for hashed media.
- [ ] SPA redirects must not swallow `/r/*.json` (verified on direct navigation).
- [ ] Tag the release; retain a versioned copy of registry JSON and assets; include a
      changelog; keep the last good deployment for rollback.
- [ ] Warn before overwriting edited consumer files on upgrades (`--overwrite` is opt-in
      in the shadcn CLI; document it on each component page).

## Changelog

### 1.0.0 (preview)

- Six registry items: artwork-download, corner-chips, cutout-footer, scroll-laptop,
  relief-surface (+ relief-renderer, ImageWord), model-preview.
- Gallery at `/` with playgrounds (Reset, Copy install, Copy JSX), source panels with a
  manual copy flow, props/asset/keyboard/credits sections per item.
- Full-page scenes: `/scenes/scroll-laptop` (reset control), `/scenes/cutout-footer`
  (long-page scroll boundary).
- Original neutral media pack v1.0.0 with manifest (sizes, checksums, credits).
- Clean-consumer installs verified on Next 15 (App Router) and Vite 8 (React).
