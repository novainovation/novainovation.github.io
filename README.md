# Nova Inovation — interactive 3D portfolio

## Five-car cinematic / prepared routes

The main portfolio now loads the reviewed GLB converted from the user-supplied
`Koenigsegg_alterado.blend`. Its dark paint, body and four separate wheels are
preserved. The original `.blend` is unchanged. No procedural cockpit or earlier
silver vehicle is substituted behind the imported exterior.

**ASCII Scythe Slash → diagonal screen tear → decorated Koenigsegg cabin → exterior
tour → front-to-rear orbit → high-speed departure.** Clear optical-glass widgets
sit over the moving midnight highway.

The user identifies the original supplied car as **Koenigsegg Jesko**; its author
and redistribution license remain unverified. This is not a factory-CAD claim.
The opening shot is back inside the real supplied cabin. Its existing seats,
dashboard and steering are dressed with a separate **black/red** nappa, gunmetal
and subtle red-ambient trim layer. **Driver / Lounge / Seats** buttons inspect the
interior; scrolling exits through the side window and resumes the exterior tour.
Original geometry/materials and both source-file hashes are preserved. Refined
upholstery adds leather grain, continuous perforated-black seat inserts, carbon,
brushed hardware, quilting and the shield from Koenigsegg's official website.
The latest correction binds each shield to its actual curved source badge,
fits the driver cluster to its original housing, and rebuilds the dashboard/
centre-stack trim. Headlight emission, spotlight origins and beam roots now use
the measured projector lenses; detached flare sprites are removed. See
`docs/CABIN-FIXTURES.md` and `evidence/cabin-rework/gallery.html`.
Jesko exterior glass now keeps the same clear, lightly tinted clone during
scrolling **and at rest**, instead of turning cloudy on scroll-end. Cabin uses
its own clearer clone; the source material/file stays untouched and is restored
only on disposal or in an undecorated source preview. See `docs/CABIN-ATELIER.md`.

**Garage replaces the active Computer viewer**, using the same scene/renderer:
**Jesko, Ferrari LaFerrari, Lamborghini Aventador, Apollo Project Evo and BMW M4
Widebody**. Four extras prepare sequentially after intro entry and stay cached.
The selected car follows the entire website, from its cabin through sprint and
reverse scroll. Five shared-buffer road decks sit on separate routes; only the
active car/road render, or at most two during the camera flight between them.
The black/crimson custom dropdown, previous/next and cabin-return dock work
throughout the journey. All four extras have measured wheel rigs and locally
authored **black/crimson cabins** with Driver / Lounge / Seats views. Full-car
exterior framing fits beside the controls. These are artistic upgrades, not
factory CAD. See `docs/GARAGE-COLLECTION.md` and `evidence/garage-collection/gallery.html`.

Prepared switching trades memory for latency: all five assemblies/textures stay
resident. Inactive objects do not draw, but are not freed from VRAM. Initial
main-thread parsing/construction is deferred to idle input periods, not claimed
to be hitch-free on every laptop.

Music cannot attempt playback during loading or the scythe slash. Entry removes
the ready intro before authorizing audio; a browser autoplay rejection can retry
only on a later gesture, without auto-resuming a user's pause/mute.

Six Leno project cards retain the corrected **https://leno-cloud.vercel.app**
domain and attributed public descriptions. Earlier cabin measurements remain in
`docs/CABIN-REFINEMENT.md`.
The active Scythe Slash adapts the public fens.lol `crescent` artwork/motion, checked
with REA; it is not claimed as original Nova artwork. The original unlocked
full-screen runtime has not been observed. See `docs/SCYTHE-SLASH.md` for evidence,
rights and comparison limits. No ray tracing or reference-video playback is used.

The separate workbench remains available with `npm run lab:dev` at
**http://localhost:5188/vehicle-lab.html**: Your Koenigsegg, the procedural silver
Jesko and original black Nocturne GT. The two procedural studies are not integrated.
See `docs/VEHICLE-ATELIER.md`.

## Run and validate

Use Node.js 22.19+, 24.11+, or 26+.

```sh
npm install
npm run dev -- --port 5194 --strictPort
```

Development in this workspace: **http://localhost:5194/** (5173 is another project).
The scythe waits for your click or Enter;
Escape / Skip bypasses it. **H** hides the HUD; **H / Escape** restores it.
Touch portrait retains the landscape orientation gate.

```sh
npm test
npm run assets:verify
npm run build
npm run preview:main
```

With the preview running, use another terminal for `npm run test:garage`,
`npm run test:fixtures` and `npm run test:browser`, **sequentially**.

Run browser suites sequentially, not together. Default production preview uses
**http://localhost:4173/**. The current review runs at **http://127.0.0.1:5192/**
to avoid other local projects. Serve `dist/` over HTTP(S), not `file://`; the full 3D
experience needs WebGL2. For the built-site interaction suite in PowerShell:

```powershell
$env:LOCAL_URL = 'http://127.0.0.1:5192/'
$env:VERIFICATION_FILE = 'evidence/garage-collection/portfolio-verification.json'
npm run test:browser
Remove-Item Env:LOCAL_URL, Env:VERIFICATION_FILE -ErrorAction SilentlyContinue
```

`npm test` covers deterministic motion, camera continuity, current ASCII timing,
legacy scythe geometry, cut trajectory, identity, UI escaping, cached-anchor
mapping, all five wheel rigs, resident fleet/selection races/disposal, heading,
source preservation, cabin fitting/optics, framing and the post-entry audio gate.
`test:garage` loads all models/textures in a real WebGL browser, checks one actual
context, four upgraded cabins, persistent forward/reverse journeys, camera-flight
frame/program samples, reduced motion, no refetch, failure/retry and stable GPU resources.
`test:glass` records real forward/reverse wheel input and verifies unchanged
exterior opacity/material at rest, all three Garage views and after cabin re-entry.
Its latest desktop/touch review passed with **12 captures**, no captured errors,
and one unchanged exterior-glass material/opacity throughout both scroll traces:
`evidence/garage-collection/clear-glass/gallery.html`.
`test:refinement` retains the six-project-card and stable-clear-glass review.
Chromium testing is emulation, not physical-phone FPS measurement.

Current unit validation: **60/60 passed**. Production-browser results, capture
counts and measured resource/transition samples are recorded in
`evidence/garage-collection/current/review.json`; the portfolio regression report
is `evidence/garage-collection/portfolio-verification.json`. Isolated route-flight
profiling and remaining long-frame limits are in
`evidence/garage-collection/route-performance.json`. Original ZIP entries,
Blender inputs, preparation sources and runtime hashes can be rechecked with
`node scripts/verify-garage-sources.mjs`; see `evidence/garage-collection/source-integrity.json`.
The prior **42/42** fixture correction and **37/37** browser checks remain historical.
The preceding 20 cabin and 24
Garage/project captures remain in `evidence/cabin-refinement/` as historical
evidence; the earlier flat badge placement is superseded.
Asset verification includes 30 archived assets plus the current conservative literal paths.
The earlier ASCII-specific **10 checks / 14 captures** remain in
`evidence/scythe-slash/`; the previous cabin gallery is `evidence/koenigsegg-cabin/`.
The prior exterior-only integration's 36 checks and 15 captures remain archived
in `evidence/koenigsegg-main/`; the superseded 3D-entry evidence is in `evidence/scythe-swing/`.

## Kept personal content and controls

- Nova Inovation; Developer and Gamer; Coding/Gaming and study status.
- Supplied contacts, six publicly attributed Leno project cards, draft learning levels and future goals.
- Corrected official `https://leno-cloud.vercel.app` URL (supersedes the earlier typo).
- Navigation, HUD, clock, audio, music-island Liquid/Fusion surfaces, UID copy and
  signature. Garage camera controls share the existing scene.
- A local Nova avatar remains until a public image is provided. Replacement music
  and project contribution details can be added later in `src/profile.js`.

## Main files

| File | Purpose |
|---|---|
| `src/supplied-koenigsegg.js` | Load the supplied GLB, normalize/ground it and rig its actual wheels |
| `src/luxury-cabin.js`, `cabin-fit.js`, `cabin-surfaces.js` | Additive upholstery, source fitting, local surface maps and displays |
| `src/cabin-dashboard.js`, `fitted-headlights.js` | Integrated dashboard/controls, conformal instruments and source-measured projector emitters |
| `src/vehicle-catalog.js`, `garage.js`, `styles/garage.css` | Five-car selection, progress/retry and shared-scene view controls |
| `src/garage-models.js`, `garage-vehicle.js` | Resident fleet, background preparation, normalization, last-selection-wins and disposal |
| `src/garage-wheel-rig.js`, `garage-camera.js` | Source-measured wheel copies and viewport/card-aware full-car framing |
| `src/aventador-cabin.js` | Additive black/crimson cabin and reversible optical-glass clones |
| `src/garage-cabin.js`, `garage-cabin-source.js` | Three fitted sport cabins and reversible source-interior replacement |
| `src/route-camera.js` | Route spacing and eased game-style camera flights |
| `src/audio.js` | Post-entry playback authorization, autoplay retry and user-intent preservation |
| `src/scene-timeline.js` | Semantic progress mapping; anchors cached between layout changes |
| `src/koenigsegg.js` | Previous procedural Jesko; retained but not loaded by the main site |
| `src/scythe-slash.js`, `scythe-slash-math.js` | Active ASCII silhouette, swing, glyph trail and diagonal tear |
| `src/rift-intro.js` | Readiness, click/keyboard/skip, reduced motion and disposal |
| `src/legacy-rift-intro.js`, `dark-scythe.js`, `scythe-math.js` | Preserved, superseded 3D entrance |
| `src/prime-camera.js`, `cinematic-math.js` | Reversible camera/action sampling |
| `src/scene.js`, `jesko-exhaust.js` | World, lighting, wheel motion and exhaust |
| `src/liquid-glass.js`, `styles/nova.css` | Clear bevels and pressure interaction |
| `src/music-island.js` | Preserved player and surface controls |
| `src/profile.js`, `ui.js`, `main.js` | Personal content and integration |
| `docs/NOVA.md` | Architecture, limitations and controls |

The project began as a reconstruction of the public giahoai.bond frontend.
Source attribution, archived assets and earlier evidence remain intact. Do not
run `scripts/recover-source.mjs`: it overwrites the Nova customization.
`test:visual` / `test:geometry` compare the historical original, not this design.
`test:truck:visual` is retained only as an alias of the current cinematic capture.

Publication uses `main` in **https://github.com/novainovation/novainovation.github.io**;
the existing GitHub Actions workflow tests/builds and deploys `dist/` to
**https://novainovation.github.io/**. A local build alone does not publish it.
See `THIRD_PARTY_NOTICES.md`
for ownership and redistribution conditions on recovered resources.
