# Nova — Jesko cinematic / five-car Garage / ASCII Scythe Slash

## Experience

**Click-armed ASCII Scythe Slash → diagonal tear → source-fitted Jesko cabin → five-car Garage / exterior tour →
sprint readiness → front-to-rear orbit → accelerating rear departure.**

`src/supplied-koenigsegg.js` loads the reviewed **4,097,176-byte GLB** converted
from the user's `Koenigsegg_alterado.blend`. It uses the main site's existing
vendor GLTFLoader/Three.js instance, not a second engine. The model contains
**127,052 triangles, 11 rendered material meshes and seven materials**. The user
identifies it as **Jesko**; this is not a claim of exact factory CAD or a licensed factory mesh.
The original `.blend` and exported GLB are not modified by runtime rigging.

The adapter rotates the +X source nose to portfolio +Z, normalizes the length to
4.7 scene units and grounds the wheels. Wheel geometry is recentered at measured
axles while preserving its normalized vertex positions. `FL`, `FR`, `RL`, `RR`
spin about +X; only the front pivots steer. Source dark paint and glass remain.
Headlight, rear-trail and exhaust effect anchors are adjusted for this assembly.

The opening camera is now calibrated **inside the supplied model**. The original
seats, dashboard and steering remain; `src/luxury-cabin.js` adds source-fitted
black/crimson upholstery, red stitched quilting, gunmetal trim, red ambient
channels, instruments, leather grain, perforated-black inserts, carbon and console
detail. The headrests/steering use a locally cached official Koenigsegg website
shield. Separate glass clones serve interior and exterior views; the exterior
stays clear during scrolling and at rest, without modifying its source material. Driver /
Lounge / Seats inspect the same assembly. See `docs/CABIN-ATELIER.md` and
`docs/CABIN-REFINEMENT.md` for fit checks, provenance and performance limits.

The earlier `src/koenigsegg.js` is retained, but is no longer imported by the
active scene. No moving aero flaps or
body-lowering deformation are invented for the static body mesh. The readiness
meter advances as a cinematic chapter indicator, not an active-aero simulation.

## Entrance

- `src/scythe-slash.js` draws the monochrome ASCII crescent and glyph trail with
  Canvas2D, not WebGL or video. It adapts the publicly served fens.lol effect;
  static REA provenance, unobserved/Premium runtime limits and rights are in
  `docs/SCYTHE-SLASH.md`. No pixel-perfect full-screen runtime match is asserted.
- The loaded scene waits in `awaiting-slash`. Click/tap or Enter/Space charges and
  slashes; there is no automatic slash when the vehicle finishes loading.
- The 2400 ms sequence pulls back, sweeps the ASCII silhouette and fades it while
  opening a diagonal tear. Deterministic sampling lives in
  `src/scythe-slash-math.js`; readiness/lifecycle in `src/rift-intro.js`.
- Escape / Skip bypasses the entrance. A skip requested during loading is queued.
  Reduced motion keeps an explicit click/keyboard entrance with static artwork.
- Intro canvas/resources are disposed before the main stage starts drawing
  continuously. The intro creates **zero WebGL contexts**.
- Music is gated by actual intro removal plus `body.entered`, not an early
  pointer/wheel handler. Loading/charging/slash input cannot attempt playback.
  Autoplay rejection can retry on a later post-entry gesture, respecting explicit
  pause/mute. Hidden/portrait-gated completion waits rather than entering early.
- The earlier solid weapon, sketch-derived stance, forward strike, violet smoke
  and analytic 3D cut tests are retained as legacy code/evidence; they are not the
  active entry. See `src/legacy-rift-intro.js` and `evidence/scythe-swing/`.

## Scroll chapters

Progress comes from responsive section anchors, not raw page percentages.

| Progress | Shot / action |
|---|---|
| 0–.065 | Luxury cabin; Driver / Lounge / Seats inspection controls |
| .065–.17 | Camera exits through the side window and moves to the front |
| .17–.48 | Front, side and rear exterior tour |
| Near .26 | Five-car Garage; exterior shots and five inspectable cabins |
| .48–.68 | Sprint readiness advances; source body geometry remains unchanged |
| .68–.89 | VMAX sprint; wheels continue turning, car stays grounded |
| .735–.89 | Continuous front-to-rear camera arc |
| .89–.98 | Car accelerates up to 175 scene units along +Z |
| After .993 | Car hidden; future goals and contacts remain |

No truck transformation, robot, wings unfolding or flight is part of the active
experience. `transform`/`run` diagnostic fields and `sector-transform`/`sector-walk`
anchors are retained only for compatibility with existing integration.
Speed and distance readouts are cinematic scene values, not measured road tests
or claims about a production car's achieved top speed.

## Glass and controls

All `.stealth-card` widgets, cinema captions, navigation, footer and music island
receive optical glass styling, including with reduced motion. The default has a
clear interior, bright bevel, subtle contrast/saturation and **no full-card blur**.
Pressure feedback uses CSS individual transforms so reveal animations keep working.
This is an inexpensive optical treatment, not physically simulated refraction.

The music island retains expansion, play/pause and Liquid/Fusion controls. **H** /
eye hides all HUD elements including the island; **H / Escape** restores them.
Four navigation links, clock, copy-UID, signature and touch landscape gate remain.
Garage replaces the active Computer/desk renderer and reuses the existing scene.
Jesko, Ferrari LaFerrari, Aventador, Apollo Project Evo and BMW M4 Widebody are
all supplied assets, not invented substitutes. Four extras prepare sequentially
after intro entry and stay resident. The selected car persists through all ten
chapters; stale requests cannot win. Five separate shared-buffer roads expose
only the active route, or two during a smooth camera transfer. A custom styled
listbox and persistent previous/next/cabin dock replace the native select.
Wheel rigs, Ferrari heading correction, viewport framing, four artistic cabin
upgrades, derivatives and rights are detailed in `GARAGE-COLLECTION.md`.

## Personal content

`src/profile.js` still contains the supplied Nova Inovation identity, Developer
and Gamer role, Coding/Gaming interests, study status, five contacts and future
goals. Learning percentages below 20 are explicitly draft self-ratings. Six cards
cover OwO Tool, Leno Cloud, Reg Token Discord, Leno Discord Mod, Microsoft Rewards
Tool and Auto Quest. The corrected **https://leno-cloud.vercel.app** supersedes
the earlier typo. Public descriptions are attributed to Leno, without inventing
Nova's individual contribution or independently verifying its tool capabilities.

The avatar stays the local Nova mark until a public image is supplied. Project
contribution details and replacement music are non-blocking follow-ups. No
Discord login credential is used or stored. Optional public-ID Lanyard presence
still falls back to neutral DISCORD when unavailable.

## Performance and diagnostics

- Main stage: desktop 30 FPS target, touch/low-core 24; DPR ≤1.25 / ≤1.
- Intro: Canvas2D, ≤850,000 internal pixels, idle 24 FPS and slash 30/60 FPS targets.
- Main stage is static behind the entrance; it suspends drawing when hidden,
  portrait-gated or idle after damping. Garage adds no renderer or render loop.
- Four extra runtime derivatives total 56.69 MB (9.56–18.61 MB each) instead of
  loading 171.67 MB of input GLBs. WebP maps are capped at 1024 px. Extra model
  preparation runs after entry; all five cars remain resident. Inactive cars/decks
  do not render, but still occupy CPU/GPU memory. Extra optics/textures/geometry
  warm on the existing renderer during input inactivity; no preparation runs
  during a route flight. Initial parsing/construction is still main-thread work.
- The imported body's seven material primitives remain intact. Four centred
  wheel/steering rigs are animated independently, without constructing the old car.
- Additive cabin detail: 19 meshes / 48,673 triangles, on top of the untouched
  source's 11 meshes / 127,052 triangles. Static trims are batched; instrument
  pixels update at most 8 Hz when readouts change and the cabin is active.
- Scroll anchors are cached between layout changes; HUD writes are conditional.
  Card backdrop filtering pauses during scroll, while bevels/shadows remain.
- Shader/light variants are prepared before entry. The stable clear exterior
  clone avoids transmission during scrolling and at rest; close cabin uses
  separate optics. The source glass returns only on disposal or in an undecorated
  preview. Micro-detail is distance-culled without removing the original seats.
- The official logos use curved source-badge geometry, not decal planes. The
  measured projector faces, spotlight origins and cone roots agree; detached
  headlamp flare sprites have been removed. See `docs/CABIN-FIXTURES.md`.
- PBR/environment lighting, practical lights and a soft contact shadow are used.
  There is no ray tracing, multipass bloom or screen-space-reflection pipeline.

`window.__novaIntro()`, `window.__novaPerf()` and `window.__novaGarage()` expose live
test state, including logo readiness, shader counts and the active optics mode.
Counters and FPS caps do not independently prove visual quality or device FPS.
Intro diagnostics expose ASCII pose, glyph counts, tear opening and disposal.
Deterministic `inspectAt()` is opt-in, not enabled by normal initialization.

## Validation

Run `npm test`, `npm run assets:verify`, `npm run build`, then against the preview
`npm run test:garage`, `npm run test:fixtures` and `npm run test:browser` sequentially.
Browser suites use one modest-size
context at a time and close it before moving to another device tier.

### Current prepared fleet / five routes / four cabin upgrades

- **60/60 local tests** and **37/37 production browser checks** pass. Garage
  capture/resource/transition reports and the current full-portfolio
  regression report are in `evidence/garage-collection/`; see `GARAGE-COLLECTION.md`.
- Original ZIP entries, extracted source/preparation inputs and runtime
  derivatives are checked in `source-integrity.json`. Both Jesko hashes are unchanged.
- Exterior framing includes actual camera-projected bounds and pointer extremes
  on desktop/touch, plus 1366×768 laptop captures. Audio tests verify zero music
  attempts before the intro is actually removed. Fleet tests exercise all cabins,
  full forward/reverse journeys, rapid races, failure/retry and reduced motion.
- Actual laptop specifications/lag recordings remain unknown; these local tests
  do not establish physical-device smoothness.

### Earlier badge / dashboard / headlight correction

- **42/42 local tests**, **37/37 production browser checks** and 20 targeted
  desktop/touch captures pass. Source files remain unchanged.
- Latest evidence: `evidence/cabin-rework/`; full geometry/visual scope and limits
  are in `docs/CABIN-FIXTURES.md`.
- Latest scroll profiles retain the 59 median draw calls and show no late shader
  programs. These are local emulation samples, not a device-FPS guarantee.

### Earlier cabin / Garage / scroll refinement

- **39/39 local tests** and **37/37 production browser checks** pass.
- Latest 20 cabin and 24 Garage/project captures are in
  `evidence/cabin-refinement/visual-final/` and `evidence/cabin-refinement/garage/`.
  No console/page/HTTP errors were captured in these reviews.
- Real wheel-input tests observe motion-glass activation/restoration, one actual
  WebGL context and one GLB request on both desktop and landscape touch.
- Before/latest profiles show fewer median draw calls (86 → 59) and no new shader
  programs during latest scrolling. They **do not establish general FPS gains**;
  see `docs/CABIN-REFINEMENT.md` for full RAF measurements and limits.
- Original `.blend`/GLB hashes are unchanged; the active ASCII intro is retained.
  More car files, actual laptop specs and project-role details remain follow-ups.

### Earlier luxury-cabin update

- **30/30 local tests** pass, including source geometry/material immutability,
  source-fitted upholstery, windshield eye clearance, opaque wheel sightlines,
  reversible cloned-glass optics and a glass-only camera exit.
- **37/37 production browser checks** cover all three cabin views alongside the
  retained portfolio, vehicle, intro, HUD, music and touch/reduced-motion behavior.
- **20 actual desktop/touch WebGL/UI captures** are in
  `evidence/koenigsegg-cabin/gallery.html`, with no captured console/page/HTTP errors.
  The main portfolio and isolated cabin-workbench builds pass.
- The isolated fit workbench is `npm run cabin:dev` at
  `http://127.0.0.1:5193/cabin-review.html`; `cabin:build` outputs only to
  `dist-cabin-review/`. It is not bundled into the normal portfolio build.

### Earlier supplied-model main-site integration

- **26/26 local tests** include binary/hash validation, exact normalized wheel
  surface preservation, source colors, centred axle motion, steering, road
  contact, reversible readiness and resource disposal. Production build passes.
- **36/36 production browser checks** cover the supplied-model camera/rig,
  forward/reverse scroll, departure, rendering suspension, intro, HUD, music,
  navigation, content, setup controls and touch/reduced-motion behavior.
- **15 actual desktop/touch WebGL/UI captures** are in
  `evidence/koenigsegg-main/gallery.html`. No console/page/HTTP errors were captured.
  Earlier reports below are historical.
- Conversion provenance, immutable source/export hashes and the earlier isolated
  asset review remain in `evidence/koenigsegg-import/`. No Blender reconversion
  was necessary for integration.
- Current local preview: `http://127.0.0.1:5192/`. It is not a deployment.

### Earlier reference-stance entrance update

Latest verification is in `evidence/scythe-swing/`:

- **19/19** math, geometry, forward/no-spin, stance-framing and content tests (`npm test`).
- **7/7** isolated production intro checks, with no captured console/page/HTTP
  errors (`review.json`); 13 desktop/mobile WebGL captures plus a static
  reduced-motion fallback capture in `gallery.html`.
- **36/36** full built-portfolio checks (`portfolio-verification.json`), including
  entrance lifecycle, keyboard/reduced-motion behavior, music, HUD, navigation,
  content and existing vehicle controls.
- `npm run scythe:build` writes only to `dist-scythe-review/`. Start
  `npm run scythe:preview`, then `npm run scythe:review`; the review defaults to
  port 5191. This uses production assets rather than Vite hot-reload connections.
- `/scythe-review.html?live=1` reuses the real intro markup, CSS and renderer but
  omits the vehicle/setup runtimes. This extra entry is included only by the
  dedicated review config, not by the normal portfolio build.

The separate silver Jesko / black Nocturne studies remain in the vehicle lab.
The procedural studies are still isolated; the five user-supplied cars are the
ones integrated into the main site.

### Earlier main-site baseline

Retained reports and WebGL screenshots are in `evidence/jesko/`. That earlier
revision passed:

- **14/14** deterministic math, geometry and content tests.
- **36/36** development browser checks in `verification.json`.
- **36/36** built-production browser checks in `production-verification.json`.
- **30** visual captures across 1152×720 desktop, 844×390 touch landscape and
  390×844 touch portrait; no captured console/page/HTTP errors.
- Production build and asset verification: 30 archived assets plus 15 conservative
  literal asset paths, with zero checksum or missing-file errors.
- The blade-tip alignment check sampled the actual transformed 3D tip throughout
  the slash; maximum measured desktop error was below 0.001 CSS pixels.

Earlier procedural desktop diagnostics reported 212 authored car parts, 47 render meshes and
47,672 triangles; the cockpit contributes 46 authored parts and 8,500 triangles.
These are authored geometry counts, not a promise about total scene draw calls or
device frame rate. The gallery is `evidence/jesko/gallery.html`.

The supplied video is represented by a local reference contact sheet; it is not
requested by the application. Earlier `evidence/nova-cinema/`, `evidence/nova/`
and `evidence/optimus/` results are historical and do not validate this revision.
See `docs/NOVA-OPTIMUS-HISTORY.md` for the superseded robot implementation.

Publication uses the existing repository's `main` / GitHub Pages workflow; a local
build does not publish automatically. Do not run `scripts/recover-source.mjs`:
it would restore the original reference application over the customization.
