# Badge, dashboard and headlight correction

Follow-up to the user's screenshots showing a floating steering logo, poor cabin
appearance and headlights emitting ahead of their real lenses. Local only; no
source reconversion, push or deployment.

## Actual fit corrections

- The old steering logo was an XY plane at `z=.375`, while the source badge is
  around `z=.406–.421`. Camera parallax exposed that gap. The replacement copies
  the **actual curved badge faces**, projects the official graphic into their UVs
  and offsets by **.00028** scene units along source normals. A dark fitted plinth
  covers the old shiny badge. Depth testing/writing remains active.
- The two headrest marks use their actual source badges too; the unrelated high
  planes and the duplicate-looking bare marks are no longer used.
- Old headlight anchors were `±.78, .61, 2.10`. Source component inspection finds
  the round projector centres at about **`±.739175, .610467, 1.898672`**, with the
  last value including a .00035 surface clearance. Emissive/basic faces copy only
  the front of each actual projector. Both faces share one batch (288 triangles).
- Spotlights and cone roots use those same measured anchors; cones aim at the
  corresponding light targets. The two camera-facing headlamp flare sprites and
  their texture/material are removed rather than merely moved closer.
- Original body/wheel/paint/glass buffers and material values are not modified.
  Hashes for the original `.blend` and runtime GLB remain unchanged.

Coordinates/offsets above are in the normalized scene (vehicle length 4.7), not a
claim that the supplied mesh is exact factory CAD or a physical car measurement.

## Cabin redesign

- Fit the digital cluster to the original curved instrument housing, with a
  rounded continuous inset instead of a separate rectangular monitor/bezel.
- Add a continuous leather/carbon/crimson dashboard belt. Bands clip original
  triangles at their bounds rather than bridging grid samples through the shell.
- Frame the four existing vent openings with fine satin edges, dark apertures
  and louvres. Retain source pods rather than swapping the whole vehicle.
- Build a thinner, rounded centre-stack surround, connect it to the console with
  a wrapped bridge and reuse the source's three rotary controls. Remove the old
  thick display boxes and two guessed climate cylinders.
- Use a restrained local display graphic; it is decorative, not live navigation.
  Soften seat quilting thickness, reduce the upholstery sheen and extend the
  fitted headliner. Preserve the requested black/crimson palette.
- Keep the supplied interior silhouette; this is an artistic re-trim, not a
  photorealistic/factory-accurate cabin claim. The underlying source's coarse
  surface form is still a limitation.

## Validation

- **42/42 unit tests** pass, including direct nearest-source-vertex checks that
  the three curved badge copies remain within .00030 of their source surfaces.
  Tests reject planar marks and check that all copies share the vehicle transform.
- The source projector bounds and front-face emission are checked independently
  of a guessed bonnet anchor. Main-scene checks compare actual spot/cone origins
  against the adapter's measured positions and verify that no headlamp flare is visible.
- **37/37 production browser checks** pass; ASCII intro, cabin controls, Garage,
  all six Leno cards, HUD/music, exterior/wheels, reverse scroll and reduced motion
  remain functional.
- **20 targeted desktop/touch captures**, including left/right pointer look,
  forward scroll/parallax and close/front/quarter headlight views, contain no
  captured console/page/HTTP errors: `evidence/cabin-rework/visual/review.json`.
- Cabin budget: **19 meshes / 48,673 triangles** (previously 21 / 44,990); projector
  faces add one external batch / 288 triangles. No second renderer is added.
- `npm run build`, `npm run cabin:build` and asset verification pass.
- Source integrity: `evidence/cabin-rework/source-integrity.json`.

Latest headless 1366×768 scroll samples, CPU rates 1× / 4×:

| Metric | 1× | 4× |
|---|---:|---:|
| Median draw calls | 59 | 59 |
| CPU-side draw median | 13.9 ms | 20.7 ms |
| CPU-side draw p95 | 42.0 ms | 47.5 ms |
| RAF median | 16.8 ms | 33.0 ms |
| RAF p95 | 50.6 ms | 67.2 ms |
| New shader programs during scrolling | 0 | 0 |

Report: `evidence/cabin-rework/perf-current.json`. Variability between runs,
adaptive resolution and CDP overhead prevent treating this as a physical laptop
FPS guarantee or an isolated causal performance comparison.

## Files and review

- `src/cabin-fit.js`: surface graphics, rounded insets and exact trim clipping.
- `src/cabin-dashboard.js`: integrated instrument/vent/stack design.
- `src/luxury-cabin.js`: material palette, fitted marks, seats and lining.
- `src/fitted-headlights.js`: source-measured projectors and emitter copies.
- `src/supplied-koenigsegg.js`, `src/scene.js`: shared transforms/light integration.
- `scripts/review-fixture-rework.mjs` / `npm run test:fixtures`: targeted real-site QA.
- `evidence/cabin-rework/gallery.html`: concise before/after review.

The logo's official source and rights limitations remain in
`evidence/cabin-refinement/logo-source.json` and `THIRD_PARTY_NOTICES.md`.
