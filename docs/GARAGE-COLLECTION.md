> **Current runtime — 8 December 2026:** the user requested a Jesko-only site.
> The fleet picker, extra model loader and background fleet preparation are no
> longer imported by the entry point. Only one road deck is created. `sector-02`
> remains intentionally empty, preserving navigation and scroll timing.
> The collection implementation/assets below are retained as local archive;
> their previous five-car browser evidence is historical, not current runtime.
> See `docs/JESKO-EXPERIENCE.md` for current quality budgets and validation.

# Garage / five supplied vehicles

## Scope and controls

The user-confirmed **Koenigsegg Jesko** is the initial vehicle. The persistent
journey selector and Garage (near progress `.26`) offer:

1. Koenigsegg Jesko — the existing supplied assembly, never reloaded for selection.
2. Ferrari LaFerrari.
3. Lamborghini Aventador.
4. Apollo Project Evo (2022 supplied model).
5. BMW M4 Widebody.

All use one Three.js instance, scene, canvas and render loop. The selected car
stays active throughout the entire website: cabin opening, window exit, exterior
tour, sprint, departure and reverse scroll. **3/4 Front / Side / Rear** and
**Cabin / Driver / Lounge / Seats** work for every car, including Jesko.
**H** hides the interface; **H / Escape** restores it. The earlier Computer
renderer remains inactive.

The native OS select is replaced by a matching black/crimson listbox. Arrow keys,
Home/End, typeahead, Enter/Space and Escape are supported. The fixed journey dock
also offers previous/next and a return-to-cabin action. The listbox is portaled
outside the clipped Garage card and fits above/below its opener on short screens.

Five road decks share geometry/materials at X origins `0,30,60,90,120`. Normally
one road and one car are visible; at most two are exposed during an eased camera
flight. Inactive cars/decks have `visible=false`, excluding both color and shadow
draws. They remain resident in memory. A quintic transfer and canopy-clearing arc
avoid abrupt camera swaps; reduced motion uses a short transfer with no arc.

Jesko glass now retains its clear exterior clone while scrolling **and at rest**.
The former scroll-only material switch, which made stationary windows cloudy,
is removed. The original glass/GLB is untouched; cabin retains separate optics.
`npm run test:glass` and `clear-glass/` cover real wheel input, idle, reverse,
Garage views and cabin re-entry, including stable material/opacity and shader count.
The earlier glass-only release passed 55 unit tests, 37 browser checks and a
12-capture desktop/touch review. Current fleet validation is recorded below.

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
the selected vehicle's cinematic outside that chapter follows the Jesko journey.

## Four upgraded cabins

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

The Aventador now adds quilt seams, recessed speakers and additional door trim
to its previously reviewed cabin. The part/mesh/triangle counts of the actual
build are included in `current/review.json` (each capture records `vehicle.cabin`).
Surface/display textures are generated locally once. Display readouts are
decorative cinematic artwork, not live navigation or a newly connected vehicle API.
Driver/Lounge/Seats cameras stay in the cabin, with pointer translation/shake
disabled there. Driver eye clears the steering rim over the instrument digits;
Seats eye is behind the mirror so it does not obscure the headrests.

`src/garage-cabin.js` supplies individually fitted Ferrari, Apollo and BMW
interiors: shaped oxblood/charcoal buckets, perforation and quilting, steering
paddles/controls, padded dash and instrument binnacle, centre display, physical
vents/toggles, titanium pedals, door speakers and subtle red ambient channels.
The BMW uses a higher driver eye/dash/seat position; all cameras are local to
their active route. Static trim is batched by material; cabin shadow receiving is
disabled so the outer roof does not turn the interior into a black block.

`src/garage-cabin-source.js` replaces only reviewed interior triangles with new
runtime surfaces. Mixed-mesh canopy/exterior portions retain a derived index;
Apollo's posed skin offsets are baked before clipping. Source attributes and
files are unchanged, and source visibility/materials are restored on disposal.
BMW's mixed paint mesh has narrowly measured exclusions for its old centre vent
surround and mirror; the remaining exterior keeps its original material.
Closed floors, door tubs and rear/firewalls block direct wheel sightlines. These
are locally authored artistic cabins, not manufacturer-accurate reconstructions.

## Cabin tailoring review — 8 December 2026

The four garage cabins now use closed, tapered shoulder bolsters rather than
constant-radius piping, with a deeper cupped seat back and raised cushion edges.
`src/cabin-tailoring.js` owns only that lightweight upholstery loft; Jesko does
not import it. Material roughness now separates soft leather from satin carbon
and brushed metal. Aventador seat inserts use physical-size UV mapping to avoid
stretched perforation marks. No extra lights, textures, renderers or loops were
introduced by this pass.

Ferrari has circular vent bezels. The three shared cabin layouts have slimmer
centre stacks with padded knee rails, demister slots and a glovebox shutline.
The outer dashboard vents were moved clear of the dash belt. BMW door trim and
belt hardware now follow its higher seating position. The reversible source
replacement includes measured inner BMW door trim and Apollo's four original
belt guides, which otherwise crossed the new shoulder bolsters. The mixed
exterior meshes retain their source materials, and original buffers remain
untouched. Unit ray checks cover the Apollo guide sightline as well as the
existing BMW vent/mirror checks.

Before-edit source copies and images are in `evidence/cabin-tailoring/before/`.
That four-car pass was stopped when the user requested a Jesko-only runtime.
`evidence/cabin-tailoring/` therefore contains partial/interrupted visual evidence,
not a completed final fleet validation. The changes remain archived locally. Source GLBs, Blender files and ZIPs were not rewritten.

## Loading, lifecycle and audio

`src/garage-models.js` retains the four extra assemblies after preparation. Only
Jesko is needed before intro entry; `main.js` starts sequential background
preparation after entry. Parsing/construction and GPU uploads yield until input
settles, no route flight is running and the page is visible/landscape-ready.
Shader compilation, lazy first-use uniform/attribute finalization, texture
initialization and an 8×8 offscreen color/depth warm render all use the existing
renderer. Frustum culling is temporarily disabled only for that warm render so
off-angle meshes also upload before selection. The Jesko cabin lights stay in shared slots
when parked, avoiding a light-count shader variant on selection.

Cached selections never fetch/parse/rebuild their car. Concurrent requests for a
member are deduplicated; an obsolete selection may finish into cache but cannot
steal the active car/camera. Failure keeps the previous car and exposes Retry.
Resources are released only on stage disposal, not on every switch.

**Memory tradeoff:** all five models/textures stay resident for fast switching.
The four additional GLBs total 56.69 MB compressed on disk; CPU/GPU decoded memory
is larger. Hiding a car eliminates its draws, not its memory cost. Initial GLB
parsing/construction remains main-thread work; idle scheduling is not a guarantee
of zero hitches on every device. Measure real hardware before promising FPS.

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
npm run test:glass
npm run test:fixtures
```

For the retained full-portfolio suite in PowerShell:

```powershell
$env:VERIFICATION_FILE = 'evidence/garage-collection/portfolio-verification.json'
npm run test:browser
Remove-Item Env:VERIFICATION_FILE
```

- Unit suite: **60/60 passed**, including source buffers/transforms, heading,
  four centred wheel rigs, disposal, cabin enclosure/cluster sightlines,
  viewport fitting, selection races and the audio gate.
- `current/review.json` records the Garage production result, actual render/GPU
  state, model requests and captures. It checks desktop/touch exterior and cabin
  views, 1366×768 laptop framing, centred wheel motion, one actual WebGL context,
  last-selection-wins, failure/retry, stable resident resource counts, camera-flight
  frame/program samples and reduced motion. It walks every car through the full
  forward/reverse journey. `gallery.html` presents the images;
  `node scripts/render-garage-gallery.mjs` rebuilds the gallery without recapturing.
- `portfolio-verification.json` records the retained content/navigation/HUD,
  intro, music, cabin, sprint/reverse and orientation-gate regression.
- `jesko-regression/` contains 20 renewed fixture/cabin/headlight captures of the
  preserved Jesko, with no captured console/page/HTTP errors.
- `source-integrity.json`, `asset-preparation.json` and `source-inspection.json`
  retain provenance, original-input comparisons and measured-source evidence.
- `route-performance.json` records isolated before/after route profiling at
  1366×768, with CPU sampling and no screenshots/concurrent WebGL suites. After
  first-use shader finalization and unculled warm uploads, Apollo's first-flight
  maximum draw gap was **216.7 ms** (baseline **616.4 ms**); its second-flight
  maximum was **133.6 ms**. Median draw gaps across the final ten flights were
  **33.3–33.5 ms**, with **134 shader programs** throughout. Occasional long
  frames remain; these separate runs are not a controlled hardware benchmark or
  proof of hitch-free switching. Raw local traces remain in `route-performance/`;
  rerun with `node scripts/profile-route-flights.mjs`.
- `first-pass/` and `cabin-first-pass/` are superseded inspection captures.

Chromium viewport/touch emulation is not a physical-laptop or phone benchmark.
The existing 24/30 FPS caps, adaptive DPR and idle/hidden suspension remain;
actual user hardware/lag recordings are still needed for a device guarantee.
Embedded Ferrari/BMW CC-BY declarations and all unresolved model rights are
documented in `THIRD_PARTY_NOTICES.md`; local access is not a blanket
redistribution license.
