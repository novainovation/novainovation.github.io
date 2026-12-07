# Cabin materials, shared Garage and scroll refinement

Local refinement following the user's black/red cabin, official-logo and
ordinary laptop/PC performance request. No push or deployment is included.

**Historical revision:** the user subsequently reported parallax drift in the
flat steering logo and detached headlight glows. Those placements and the earlier
dashboard are superseded by `docs/CABIN-FIXTURES.md`; captures here are not current QA.
The scroll-only glass/source-at-idle behavior below is also superseded: Jesko now
uses the same clear exterior clone both moving and stationary. Current checks and
captures are in `evidence/garage-collection/clear-glass/` (`npm run test:glass`).

## Visible changes

- Preserve the supplied body, four wheels, `.blend` and GLB. Cabin fitting operates
  on disposable copies, never source buffers/materials.
- Smooth additive upholstery normals; distinguish matte leather grain,
  perforated-black seat centres, carbon weave, brushed metal and Alcantara.
  Continuous sampled inserts replace the first attempt's jagged triangle borders.
- Add double seams, door accents and a knurled drive-mode dial. Keep the original
  **black/crimson** palette; this is an artistic interior, not a factory replica.
- Put the official monochrome Koenigsegg shield on the headrests, steering and
  collection card. Source: `https://www.koenigsegg.com/themes/custom/koenigsegg/favicon-shield.png`.
  Provenance/digest: `evidence/cabin-refinement/logo-source.json`. No endorsement
  or redistribution license is asserted.
- Replace the active Computer renderer with a compact **Garage**. 3/4 Front /
  Side / Rear reuse the same scene and supplied car, with left-side space reserved
  for controls. Compact landscape controls fit above the footer.
- Only **one real model** is available. The next-arrival notice is explicit;
  multi-model switching/loading is not implemented without more files.
- Correct the domain to **https://leno-cloud.vercel.app** and include OwO Tool,
  Leno Cloud, Reg Token Discord, Leno Discord Mod, Microsoft Rewards Tool and
  Auto Quest. Attribute public descriptions to Leno; do not invent Nova's
  individual contribution or claim independent testing. No tool was run.

## Scroll work

1. Cache semantic section anchors between font/layout/resize changes. Mapping
   during scrolling no longer reads section offsets or document height repeatedly.
2. Coalesce native scroll updates; stop repeating reveal/layout scans on each
   scroll event. Skip redundant HUD text and meter writes.
3. Keep glass bevels/shadows while temporarily omitting card backdrop filtering
   during scrolling; restore the subtle filter at rest.
4. Prepare cabin, source-glass, motion-glass and car-hidden/departure shaders
   before entry. Keep light slots nonzero to avoid late light-count recompiles.
   **This moves shader work into loading; it does not make compilation free.**
5. Batch static trim; keep seat/dash upholstery visible from outside while culling
   unresolvable cabin micro-detail. Instrument texture uploads are limited to 8 Hz.
6. Reduce the transmission-buffer resolution. Distant moving views use a separate
   reflection/tint glass clone without transmission; close cabin views use their
   own clear-view clone. At exterior rest the exact source glass is restored.
7. Retain adaptive DPR, 24/30 FPS targets, idle/background/portrait suspension,
   music, navigation, HUD and the Canvas2D ASCII entrance.

## Evidence and limits

- `npm test`: **39/39** tests pass.
- `npm run test:browser`: **37/37** production checks pass, including official
  logo loading, visibly different Garage camera positions and retained controls.
- `npm run test:refinement`: desktop/touch confirm **one actual WebGL context**,
  one GLB request, three camera views and all six reachable project cards.
- Real wheel-input recording observes motion optics, then source-glass restoration
  at idle, with no new shader programs: `evidence/cabin-refinement/garage/review.json`.
- 20 latest cabin captures: `evidence/cabin-refinement/visual-final/gallery.html`.
- 24 Garage/project captures: `evidence/cabin-refinement/garage/gallery.html`.
  Neither review captured console/page/HTTP errors.
- `npm run assets:verify`: 30 archived assets, 17 conservative literal paths,
  zero errors. Main and isolated cabin builds pass.
- Immutable source files and official logo checked again in
  `evidence/cabin-refinement/source-integrity.json`.

### Measured scroll sample — not a device-FPS guarantee

Headless Chromium, 1366×768, one scene at a time; down/up scripted scrolling for
8 seconds at CDP CPU rates 1× and 4×. Baseline and latest reports are
`perf-before.json` / `perf-validated.json` under `evidence/cabin-refinement/`.

| Measurement | Before | Latest |
|---|---:|---:|
| Median draw calls, 1× / 4× | 86 / 86 | 59 / 59 |
| Maximum CPU-side draw, 1× | 5023.3 ms | 81.4 ms |
| Maximum CPU-side draw, 4× | 2368.0 ms | 84.1 ms |
| RAF median, 1× | 16.9 ms | 34.6 ms |
| RAF p95, 1× | 100.0 ms | 83.0 ms |
| RAF median, 4× | 33.4 ms | 49.9 ms |
| RAF p95, 4× | 83.6 ms | 83.8 ms |

No new shader programs appeared during either latest run. The baseline's
multi-second stall sampled `getProgramInfoLog`; preparation removes that observed
first-scroll stall. Median draw calls are about 31% lower in these samples.
**The RAF distributions do not establish a general FPS improvement.** Machine
load, camera sampling, adaptive resolution and profiler overhead vary, and CPU
throttling does not emulate a real laptop GPU. Earlier intermediate profiles
remain as diagnostic history, not independent corroborating benchmarks.

## Needed next

1. More cars: preferably `.glb`; `.gltf` needs all textures, and `.blend` should
   have packed textures. Include vehicle names, source/license and desired camera
   angles. Separate wheels are useful if wheel motion should remain.
2. Laptop CPU/GPU, RAM, browser/version, screen resolution/refresh and the chapter
   where lag is strongest. A short recording helps reproduce the real problem.
3. Nova's role and actual technology stack for each Leno project, plus approved
   screenshots/demo links. Current descriptions do not assign individual credit.
4. Optional public avatar and replacement audio; neither blocks this refinement.

Possible next additions, **not implemented here**: thumbnail-based car selection,
an opt-in showroom/night lighting preset, a few detail hotspots, and project
screenshots/case studies. Any material presets must use clones and restore the
source appearance, and future cars should load only when selected.
