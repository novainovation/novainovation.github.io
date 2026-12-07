# Garage / five supplied vehicles

## Scope and controls

The original user-confirmed **Koenigsegg Jesko** remains the opening cabin,
exterior-tour and highway-sprint vehicle. Near progress `.26`, Garage offers:

1. Koenigsegg Jesko — the existing supplied assembly, never reloaded for selection.
2. Ferrari LaFerrari.
3. Lamborghini Aventador.
4. Apollo Project Evo (2022 supplied model).
5. BMW M4 Widebody.

All use the same Three.js instance, scene, canvas and render loop. **3/4 Front /
Side / Rear** inspect the selected vehicle. Aventador also exposes **Cabin /
Driver, Lounge and Seats**. **H** hides the interface; **H / Escape** restores it.
Leaving Garage restores Jesko; returning reveals the same selected extra assembly
without another request. The earlier Computer renderer remains inactive.

Jesko glass now retains its clear exterior clone while scrolling **and at rest**.
The former scroll-only material switch, which made stationary windows cloudy,
is removed. The original glass/GLB is untouched; cabin retains separate optics.
`npm run test:glass` and `clear-glass/` cover real wheel input, idle, reverse,
Garage views and cabin re-entry, including stable material/opacity and shader count.
The correction passes **55/55 unit tests**, **37/37 production browser checks**
and a **12-capture** desktop/touch glass review with no captured errors.

Local production preview: **http://127.0.0.1:5192/** after `npm run build` and
`npm run preview:main`. Do not interfere with the separate project on port 5173.
Publication targets `main` in `novainovation/novainovation.github.io`. Its existing
`.github/workflows/pages.yml` runs `npm ci`, unit tests and the production build,
then publishes `dist/` to **https://novainovation.github.io/**. Current commit and
deployment status are visible in GitHub history/Actions, not implied by a local build.

## Actual source files and optimized derivatives

The four additional models come from the supplied ZIPs in Downloads. The
archived `public/assets/3d/lamborghini/model.glb` is **not** the Aventador source.

| Vehicle | Original ZIP input | Runtime GLB (decimal MB) | Runtime triangles¹ |
|---|---|---:|---:|
| Ferrari | `ferrari-laferrari-wwwvecarzcom.zip` / `ferrari_laferrari.glb` | 9.56 | 302,781 |
| Aventador | `lamborghini-aventador.zip` / `Lamborghini.blend` | 17.77 | 441,354 |
| Apollo | `2022-apollo-project-evo.zip` / `2022 Apollo Project Evo.glb` | 18.61 | 317,949 |
| BMW | `bmw-m4-widebody-wwwvecarzcom.zip` / `bmw_m4_modified_widebody_knitro_builds.glb` | 10.75 | 336,749 |

¹ GLB mesh-primitive totals before runtime wheel replacement/cabin decoration;
these are not scene draw calls or physical-device performance measurements.

The four runtime assets total **56.69 MB**, versus **171.67 MB** for the input
GLBs (Aventador input includes its direct Blender conversion). Source ZIPs,
extracted GLBs and `.blend` are not overwritten. Asset metadata/attributions
remain embedded. Each GLB is self-contained, uses WebP maps bounded to 1024 px
and needs no Draco or Meshopt runtime geometry decoder.

`scripts/prepare-garage-assets.mjs` creates only derivatives. Build-only tools
were installed outside the site at
`%LOCALAPPDATA%/Temp/opencode/nova-garage-tools`: `@gltf-transform/core`,
`@gltf-transform/extensions`, `@gltf-transform/functions` 4.5.1,
`meshoptimizer` 1.3.0 and `sharp` 0.35.6. Optional overrides:
`GARAGE_IMPORT_DIR` and `GARAGE_TOOLS_DIR`. Run:

```sh
node scripts/prepare-garage-assets.mjs
node scripts/verify-garage-sources.mjs
```

The first command writes reviewed runtime paths, so rerun it only intentionally;
it is not part of a normal site build. Simplification ratios are Ferrari `.60`,
Aventador `.50`, Apollo `.80` and BMW `.60`, with relative error bounded to
`.0001`; texture quality is 90. `asset-preparation.json` records versions, bytes,
digests, primitive counts, metadata and extension requirements.

Aventador was converted from the actual ZIP's `Lamborghini.blend` using Blender
**4.5.17 LTS**, `--factory-startup --disable-autoexec`. Only render-visible mesh
objects were exported; source cameras/lights, animations and auto-executed scripts
were not imported into the site. The original Blender file was never saved.
The conversion report is copied into `source-integrity.json`.

`scripts/verify-garage-sources.mjs` compares original ZIP entries with extracted
sources and previously recorded input hashes, then verifies derivative hashes
and the unchanged Jesko Blender/GLB. It requires the original Downloads files
and extracted conversion inputs; `GARAGE_DOWNLOAD_DIR` can override Downloads.
It records current whole-ZIP hashes without claiming a pre-import whole-ZIP
baseline that was never recorded. Jesko source/export hashes remain:

- Blender: `b413c53d4b6e35f96d2093250a4fe816609197426ab203779cf1e941e6e92513`.
- GLB: `68c36abf8a9a06658fbd0bfc4390d37aae9fa29db997fdd7c634f0def6fc9b15`.
- Aventador Blender: `4557faf897bb6c2868755c49f4982563ae958092fd6cad52196a0eb2898e868c`.

## Heading and measured wheel rigs

`src/garage-vehicle.js` normalizes each extra to 4.7 scene units, grounds it and
keeps the imported buffers/transforms below a wrapper. Ferrari's actual front
headlight geometry faces **−Z** in the source; `rotationY: Math.PI` aligns its
nose with portfolio **+Z**. Geometry tests verify the front landmark, not merely
the camera label.

`src/garage-wheel-rig.js` handles each supplied organization explicitly:

- Ferrari: four `tire_1`–`tire_4` groups, with measured tread bounds.
- Aventador: joined wheel/tyre/disc meshes split into four source quadrants;
  caliper surfaces remain stationary relative to their steering pivots.
- BMW: joined front/rear axle groups split by side, with separate fixed calipers.
- Apollo: resting skin/bone offsets are baked into copies before splitting and
  measuring the four wheels; raw bind-space bounds are not treated as axle centres.

Copied surfaces retain UVs, colours and other attributes. The originals are
hidden only after replacements exist, and restored by disposal. Four fixed
centres, source-measured radii, +X spin and mild front steering are driven by the
shared road distance. No entire joined axle or vehicle body is rotated. The
idle/reduced-motion renderer policy is retained: wheels animate while the stage
is drawing and pause when the scene idles.

`src/garage-camera.js` fits conservative full-car bounds into the viewport region
beside the controls, including motion margin. It caches the fit by model, view,
aspect and HUD/card inset. Card layout is measured on initial setup/resize, not
every frame. Exterior pointer translation is reduced only in the Garage chapter;
the Jesko cinematic outside that chapter is preserved.

## Aventador cabin

`src/aventador-cabin.js` builds a locally authored **black/crimson artistic
interior**, not factory-accurate CAD or official Lamborghini software:

- Two shaped bucket seats, perforated black inserts, red bolsters/headrests,
  stitching, belts and buckles.
- Padded dashboard, integrated driver instruments, centre display/stack,
  four octagonal vents, console switches, start cover and climate controls.
- Flat-bottom steering wheel with inset lettering, control pods, paddles,
  column, floor mats and physical pedal details.
- Door shells/armrests/grabs, closed floor/firewall/rear bulkhead and a roof
  lining clipped from source surface copies, preventing wheel/road sightlines.
- Four disposable optical-glass pairs, restoring original materials on disposal.

The addition is **126 authored parts / 20 batched meshes / 34,516 triangles**.
Surface/display textures are generated locally once. Display readouts are
decorative cinematic artwork, not live navigation or a newly connected vehicle API.
Driver/Lounge/Seats cameras stay in the cabin, with pointer translation/shake
disabled there. Driver eye clears the steering rim over the instrument digits;
Seats eye is behind the mirror so it does not obscure the headrests.

## Loading, lifecycle and audio

`src/garage-models.js` is renderer-independent: initial selection makes no extra
request; only the selected extra loads. Preparation compiles its exterior and,
for Aventador, interior optics before commit. The previous extra remains usable
until a replacement succeeds; only then is it detached/disposed. Cancellation
and monotonically ordered selections prevent an obsolete request/preparation
from becoming visible. Failure leaves the current car and exposes Retry.
At steady state, memory contains the original Jesko and at most one extra;
replacement preparation can temporarily hold old/new extras together.

`src/audio.js` authorizes playback only after intro removal and `body.entered`.
Loading clicks/wheels/keys and the slash-start gesture cannot call `play()`.
Queued Skip waits for model readiness; hidden/portrait-gated entry is deferred.
An autoplay rejection may arm a later post-entry gesture retry; explicit pause
or mute intent cancels that retry rather than being overridden.

## Validation and evidence

Run the WebGL suites **sequentially**, against the same built preview:

```sh
npm test
npm run assets:verify
npm run build
# Keep npm run preview:main running in another terminal.
npm run test:garage
npm run test:fixtures
```

For the retained full-portfolio suite in PowerShell:

```powershell
$env:VERIFICATION_FILE = 'evidence/garage-collection/portfolio-verification.json'
npm run test:browser
Remove-Item Env:VERIFICATION_FILE
```

- Unit suite: **55/55 passed**, including source buffers/transforms, heading,
  four centred wheel rigs, disposal, cabin enclosure/cluster sightlines,
  viewport fitting, selection races and the audio gate.
- `current/review.json` records the Garage production result, actual render/GPU
  state, model requests and captures. It checks desktop/touch exterior and cabin
  views, 1366×768 laptop framing, pointer extremes, one actual WebGL context,
  cancellation, failure/retry, bounded resource counts and delayed/reduced-motion
  intro silence. **52 captures / five high-level checks** passed with no captured
  unexpected console/page errors. `gallery.html` presents the images;
  `node scripts/render-garage-gallery.mjs` rebuilds the gallery without recapturing.
- `portfolio-verification.json` records the retained content/navigation/HUD,
  intro, music, cabin, sprint/reverse and orientation-gate regression: **37/37
  checks passed**.
- `jesko-regression/` contains 20 renewed fixture/cabin/headlight captures of the
  preserved Jesko, with no captured console/page/HTTP errors.
- `source-integrity.json`, `asset-preparation.json` and `source-inspection.json`
  retain provenance, original-input comparisons and measured-source evidence.
- `first-pass/` and `cabin-first-pass/` are superseded inspection captures.

Chromium viewport/touch emulation is not a physical-laptop or phone benchmark.
The existing 24/30 FPS caps, adaptive DPR and idle/hidden suspension remain;
actual user hardware/lag recordings are still needed for a device guarantee.
Embedded Ferrari/BMW CC-BY declarations and all unresolved model rights are
documented in `THIRD_PARTY_NOTICES.md`; local access is not a blanket
redistribution license.
