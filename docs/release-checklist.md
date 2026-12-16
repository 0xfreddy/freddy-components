# Release checklist

Owner decisions needed before public release:

- [ ] **Production host** — the HTTPS origin that serves the gallery and `/r/*.json`.
      Replace `example.com` in `registry.json` (`homepage`) once set.
- [ ] **Namespace** — confirm `@dayframe` (or another name) for the optional
      `registries` entry; test a named install against the production host.
- [ ] **Code license** — resolve the license for the adapted Dayframe implementation
      code (see docs/rights-inventory.md); preserve the Aceternity notice in
      scroll-laptop.tsx if the laptop item ships.
- [ ] **Flower rights** — the gallery bake uses CC BY models as its base; confirm the
      attribution sidecar ships with any redistribution, and keep Purple Flower (CC BY-NC)
      out entirely or obtain documented permission.

## Verification evidence per slug

Attach a row to the release table: preview URL, install command, consumer build log,
browser pass/fail, before/after capture, compressed size, credits, known limitations.

| Item | Status |
|---|---|
| artwork-download | M1: clean-consumer installs (Next + Vite) pass; hover, focus, download, disabled, reduced motion verified in Chromium. Browser matrix outstanding. |
| corner-chips | M2: selection, keyboard paging, picker, fallback verified in Chromium; mirrored card in demo. Browser matrix outstanding. |
| cutout-footer | M2: wheel + touch pull, boundary checks, reveal button, marquee pause verified in Chromium; embedded-in-scroll-box demo. Browser matrix outstanding. |
| scroll-laptop | M3: reversible timeline, layered + compact examples, dedicated scene with reset. Browser matrix outstanding. |
| relief-surface | M4: six-level bake, mobile sweep, poster fallback, lazy three import; verified in Chromium desktop + emulated touch. Real-device pass outstanding. |
| model-preview | M4: inline + showcase, viewer pool, retry, timers; verified in Chromium. Cross-browser outstanding. |

## Packaging

- [ ] Clean Next consumer: install each item independently, then all together
      (`consumers/next-app` flow). Strict typecheck, production build, no hydration errors.
- [ ] Clean Vite consumer: same (`consumers/vite-app`), with `src/` layout and custom alias.
- [ ] Verify installed code compiles unchanged with the documented assets.
- [ ] `node scripts/check-server.mjs` passes against the preview host.
- [ ] No requests to Dayframe origins, no private assets, no global resets, no hidden imports.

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
