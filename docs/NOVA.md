# Nova — Supplied Koenigsegg / Shadow Scythe

## Experience

**Click-armed 3D scythe → dimensional cut → source-fitted luxury cabin → exterior tour →
sprint readiness → front-to-rear orbit → accelerating rear departure.**

`src/supplied-koenigsegg.js` loads the reviewed **4,097,176-byte GLB** converted
from the user's `Koenigsegg_alterado.blend`. It uses the main site's existing
vendor GLTFLoader/Three.js instance, not a second engine. The model contains
**127,052 triangles, 11 rendered material meshes and seven materials**. It is not
claimed to be a particular factory subtype, exact CAD or licensed factory mesh.
The original `.blend` and exported GLB are not modified by runtime rigging.

The adapter rotates the +X source nose to portfolio +Z, normalizes the length to
4.7 scene units and grounds the wheels. Wheel geometry is recentered at measured
axles while preserving its normalized vertex positions. `FL`, `FR`, `RL`, `RR`
spin about +X; only the front pivots steer. Source dark paint and glass remain.
Headlight, rear-trail and exhaust effect anchors are adjusted for this assembly.

The opening camera is now calibrated **inside the supplied model**. The original
seats, dashboard and steering remain; `src/luxury-cabin.js` adds source-fitted
black/crimson upholstery, red stitched quilting, gunmetal trim, red ambient
channels, instruments and console detail. A separate optical-view glass clone
is used only inside; source glass is restored on exit without modifying its
material. Driver / Lounge / Seats inspect the same assembly. See
`docs/CABIN-ATELIER.md` for fit checks and limitations.

The earlier `src/koenigsegg.js` is retained, but is no longer imported by the
active scene. No moving aero flaps or
body-lowering deformation are invented for the static body mesh. The readiness
meter advances as a cinematic chapter indicator, not an active-aero simulation.

## Entrance

- The original solid crescent has a bevelled blade, socket, faceted amethyst,
  engraved runes, shaft fittings and wrapped grip. Static parts are combined into
  six material batches.
- The supplied holding-pose sketch guides the new silhouette: a long staff runs
  from the upper-left pommel to the lower-right socket, with a returning crescent
  sweeping left beneath it. Only the weapon is modeled: no character or hands.
- The loaded scene waits in `awaiting-slash`. Click/tap or Enter/Space charges and
  slashes; there is no automatic slash when the vehicle finishes loading.
- The whole held weapon retracts in depth, then drives directly toward the camera
  in a 0.455-second accelerating strike. The shaft keeps facing the same way;
  wrist tilt is small, with no half-turn or spinning showcase motion.
  `src/scythe-math.js` shares the solid cutting-edge profile with the model and
  projects its contact pose into the SVG seam, portal ribbon and shutters. The
  fracture is an impact imprint, not a lateral tip-sweep curve.
- The fracture starts after the strike, followed by the shutters opening. A light
  blade trail and brief violet impact glow reinforce the hit without a white flash.
- Dark-violet procedural smoke, branching energy, embers and instanced fragments
  are interactive WebGL effects, not playback of the reference video.
- Escape / Skip bypasses the entrance. A skip requested during loading is queued.
  Reduced motion and unavailable WebGL use an explicit click/keyboard entrance
  with a static version of the same stance. Reduced motion does not construct
  the temporary scythe renderer.
- All intro-owned geometry/materials are disposed and its WebGL context is lost
  before the main stage starts drawing continuously.

## Scroll chapters

Progress comes from responsive section anchors, not raw page percentages.

| Progress | Shot / action |
|---|---|
| 0–.065 | Luxury cabin; Driver / Lounge / Seats inspection controls |
| .065–.17 | Camera exits through the side window and moves to the front |
| .17–.48 | Front, side and rear exterior tour |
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
Four navigation links, clock, copy-UID, signature, touch landscape gate and the
illustrative setup's Desk / Screen / 360° / drag controls remain available.

## Personal content

`src/profile.js` still contains the supplied Nova Inovation identity, Developer
and Gamer role, Coding/Gaming interests, study status, five contacts and future
goals. Learning percentages below 20 are explicitly draft self-ratings. OwO Tool,
Leno Cloud and Reg Token Discord remain three project cards without invented
features. The supplied `https://leno-cloud.vercell.app` link is kept exactly.

The avatar stays the local Nova mark until a public image is supplied. Real setup
photos/specifications and replacement music are non-blocking follow-ups. No
Discord login credential is used or stored. Optional public-ID Lanyard presence
still falls back to neutral DISCORD when unavailable.

## Performance and diagnostics

- Main stage: desktop 30 FPS target, touch/low-core 24; DPR ≤1.25 / ≤1.
- Intro: 24/30 FPS cap, ≤620,000 internal pixels, six weapon material batches,
  instanced fragments and a single noise-based smoke plane.
- Main stage is static behind the entrance; it suspends drawing when hidden,
  portrait-gated or idle after damping. The setup is lazily constructed and its
  static views also stop drawing when settled.
- The imported body's seven material primitives remain intact. Four centred
  wheel/steering rigs are animated independently, without constructing the old car.
- Additive cabin detail: 18 meshes / 41,724 triangles, on top of the untouched
  source's 11 meshes / 127,052 triangles. Static trims are batched; instrument
  pixels update only when their readouts change and the cabin is active.
- PBR/environment lighting, practical lights and a soft contact shadow are used.
  There is no ray tracing, multipass bloom or screen-space-reflection pipeline.

`window.__novaIntro()`, `window.__novaPerf()` and `window.__novaSetup()` expose live
test state. `poseErrorPx` checks the rendered forward strike against analytic
projection; `alignmentErrorPx` checks blade-tip / fracture alignment only at the
exact contact pose (otherwise null until that pose is inspected).
Counters and FPS caps do not independently prove visual quality or device FPS.
Intro diagnostics also expose grip, rotation, blade world position and projected
shaft endpoints. Deterministic `inspectAt()` is explicitly opt-in and is not
enabled by the normal portfolio initialization.

## Validation

Run `npm test`, `npm run assets:verify`, `npm run test:browser`,
`npm run cabin:review`, and `npm run build`. Browser suites use one modest-size
context at a time and close it before moving to another device tier.

### Luxury-cabin update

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
Only the subsequently supplied Blender model has been integrated into the main site.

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

No deployment, commit or push is performed. Do not run `scripts/recover-source.mjs`:
it would restore the original reference application over the customization.
