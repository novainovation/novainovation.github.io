# Nova Inovation — interactive 3D portfolio

## Supplied Koenigsegg + luxury cabin

The main portfolio now loads the reviewed GLB converted from the user-supplied
`Koenigsegg_alterado.blend`. Its dark paint, body and four separate wheels are
preserved. The original `.blend` is unchanged. No procedural cockpit or earlier
silver vehicle is substituted behind the imported exterior.

**Click-armed shadow scythe → dimensional rift → decorated Koenigsegg cabin → exterior
tour → front-to-rear orbit → high-speed departure.** Clear optical-glass widgets
sit over the moving midnight highway.

The supplied model's author/license and exact vehicle subtype remain unverified.
The opening shot is back inside the real supplied cabin. Its existing seats,
dashboard and steering are dressed with a separate **black/red** nappa, gunmetal
and subtle red-ambient trim layer. **Driver / Lounge / Seats** buttons inspect the
interior; scrolling exits through the side window and resumes the exterior tour.
Original geometry/materials and both source-file hashes are preserved. Cabin
optics temporarily use a separate clear-view glass material; exterior glass is
restored unchanged. See `docs/CABIN-ATELIER.md`.
The scythe is locally authored. No ray tracing or reference-video playback is used.

The separate workbench remains available with `npm run lab:dev` at
**http://localhost:5188/vehicle-lab.html**: Your Koenigsegg, the procedural silver
Jesko and original black Nocturne GT. The two procedural studies are not integrated.
See `docs/VEHICLE-ATELIER.md`.

## Run and validate

Use Node.js 22.19+, 24.11+, or 26+.

```sh
npm install
npm run dev
```

Development: **http://localhost:5173/**. The scythe waits for your click or Enter;
Escape / Skip bypasses it. **H** hides the HUD; **H / Escape** restores it.
Touch portrait retains the landscape orientation gate.

```sh
npm test
npm run assets:verify
npm run test:browser
npm run cabin:review
npm run build
npm run preview
```

Run browser suites sequentially, not together. Default production preview uses
**http://localhost:4173/**. The current review runs at **http://127.0.0.1:5192/**
to avoid other local projects. Serve `dist/` over HTTP(S), not `file://`; the full 3D
experience needs WebGL2. For the built-site interaction suite in PowerShell:

```powershell
$env:LOCAL_URL = 'http://127.0.0.1:5192/'
$env:VERIFICATION_FILE = 'evidence/koenigsegg-cabin/production-verification.json'
npm run test:browser
npm run cabin:review
Remove-Item Env:LOCAL_URL, Env:VERIFICATION_FILE -ErrorAction SilentlyContinue
```

`npm test` covers deterministic motion, camera continuity, scythe geometry, cut
trajectory, identity, UI escaping, the imported wheel rig and source-preserving
cabin fitting/optics. The commands above write current reports and captures to
`evidence/koenigsegg-cabin/`; previous exterior-only and Jesko/Optimus reports
are historical, not current cabin validation.
Chromium testing is emulation, not physical-phone FPS measurement.

Current cabin integration: **30/30 local tests**, **37/37 production browser
checks** and both main/workbench builds pass. **20 actual desktop/touch captures**
have no captured console/page/HTTP errors:
`evidence/koenigsegg-cabin/gallery.html`.
The prior exterior-only integration's 36 checks and 15 captures remain archived
in `evidence/koenigsegg-main/`; entrance evidence is in `evidence/scythe-swing/`.

## Kept personal content and controls

- Nova Inovation; Developer and Gamer; Coding/Gaming and study status.
- Supplied contacts, three project cards, draft learning levels and future goals.
- Exact supplied `https://leno-cloud.vercell.app` URL, with its confirmation note.
- Navigation, HUD, clock, audio, music-island Liquid/Fusion surfaces, UID copy and
  signature. Illustrative setup: Desk / Screen / 360° and drag controls.
- A local Nova avatar remains until a public image is provided. Setup photos,
  real hardware and replacement music can be added later in `src/profile.js`.

## Main files

| File | Purpose |
|---|---|
| `src/supplied-koenigsegg.js` | Load the supplied GLB, normalize/ground it and rig its actual wheels |
| `src/luxury-cabin.js`, `cabin-fit.js` | Additive upholstery, actual-surface fitting, displays and cabin optics |
| `src/koenigsegg.js` | Previous procedural Jesko; retained but not loaded by the main site |
| `src/dark-scythe.js` | Solid crescent, bevels, runes and shaft detail |
| `src/scythe-math.js` | Shared blade-tip / rift trajectory |
| `src/rift-intro.js` | Click gating, smoke, energy, portal and disposal |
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

No public deployment, commit or push is performed. See `THIRD_PARTY_NOTICES.md`
for ownership and redistribution conditions on recovered resources.
