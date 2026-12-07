# Optimus Prime G1 — custom cab-over tractor

> **Historical version — superseded.** This report and `evidence/optimus/`
> describe the earlier square cab-over build only. The current Nova Inovation
> version restores the cabin and uses a long-nose truck that transforms into a
> scroll-walking robot. See `NOVA.md` and `evidence/nova/` for current scope/results.

Requested customization: replace the Lamborghini with a **classic red / blue
Optimus Prime-style cab-over semi-truck**, with substantial physical detail.
This is G1-inspired fan art in truck form, not a transforming robot, trailer,
official manufacturer model or a claim of exact screen-asset reproduction.

## Model and construction

`src/optimus-truck.js` builds the vehicle locally with the existing Three.js r170
engine. It does not download a replacement GLB or use a 2D truck image. The old
Lamborghini GLB remains archived but is no longer fetched or rendered.

- Red clear-coated steel cab with rounded roof/panel edges and real front wheel
  cut-outs; a flat cab-over face rather than a modern long hood.
- Split blue windshield, centre pillar, rubber seals, side quarter windows,
  windshield wipers, silver beltline and red / ivory Autobot-style decals.
- Recessed dark radiator core, seventeen separate horizontal grille slats and
  vertical braces; four round sealed-beam headlights with lens fluting.
- Polished full-width bumper, carriage bolts, tow eyes and a G1 / 1984 plate.
- Five amber roof clearance lamps, turn signals, side repeaters and two air horns.
- West Coast mirrors with upper/lower tubular brackets, reflective panels and
  convex spot mirrors; door handles, shut lines, grab rails and small rivets.
- Two tall chrome exhaust stacks with open tips, perforated heat shields, clamps
  and support brackets; subtle rising diesel haze, not sports-car exhaust flames.
- Blue ladder chassis, crossmembers, axle housings, differentials, leaf springs,
  dampers and driveshaft.
- Ten shaped tyres across three axles: two steer tyres and eight rear dual tyres.
  Individual shoulder tread blocks, circumferential grooves, moulded sidewalls,
  machined rim lips, cooling apertures, ten lug nuts and coloured axle hubs.
- Cylindrical brushed-metal fuel tanks with end seams, retaining straps and filler
  caps; two ribbed access steps on each side.
- Blue tandem fenders, weighted rubber mudflaps, rear lamps/reflectors, diamond-plate
  catwalk, notched fifth-wheel coupling/release handle and coiled red / blue air lines.
- Cab interior with two upholstered seats, stitched blue inserts, dashboard/live
  instrument display, steering wheel/column and gear lever. Exterior touring is
  the default, so the new vehicle is immediately visible on the home section.

The desktop assembly has **1,955 authored parts and 270,372 triangles** before
scene/world geometry. Static parts are baked into material batches. The assembled
vehicle uses 98 mesh batches including its separately animated tyres and steering;
small bolts/tread pieces are not individual draw calls. Mobile uses reduced radial
segments and tread counts. These are geometry statistics, not an FPS guarantee.

## Integration and controls

`src/scene.js` retains the moving road, instanced scenery, particles, pointer sway,
smooth/reversible scroll camera and departure outro. Its vehicle adapter now uses
the truck's actual axles and lamp/stack locations.

- **H / the eye button:** hide the interface and centre the truck for a clean view.
  **Escape** restores the interface.
- Pointer movement gently steers the front axle; all ten wheels roll around X.
- Scroll forward/backward to tour the front, side, chassis and rear.
- The same portrait landscape gate, Minecraft controls, navigation, clipboard,
  audio and profile sections remain.
- Truck telemetry uses ten gears, a 650–2,600 RPM range and a cinematic speed range
  up to 145 km/h. It is an animation, not a vehicle physics simulation.
- Local canvas textures supply the markings, perforations and diamond plate.
  EXR lighting and road textures from the baseline remain in use.

Camera anchors (world units; the interpolation/damping system is unchanged):

| Scroll progress | Camera position | Target | FOV |
|---|---|---|---:|
| 0 | 6.8, 3.4, 8.4 | -1.85, 1.65, 0 | 43 |
| .08 | 6.5, 3.1, 7.6 | -1.4, 1.65, .1 | 46 |
| .14 | 6.3, 3.1, 7.1 | -1.2, 1.65, .1 | 48 |
| .23 | 7.8, 2.8, 5.3 | -1.35, 1.45, 0 | 47 |
| .35 | .65, 3, 10 | -1.8, 1.65, .2 | 45 |
| .47 | -6.4, 1.7, 3.7 | .4, 1.2, .1 | 51 |
| .60 | -6.2, 5.2, -4.1 | -1.2, 1.2, 0 | 49 |
| .74 | -4.6, 2.2, -8.5 | -.6, 1.3, -.4 | 51 |
| .84 | 1.2, 2.4, -9.8 | 7.4, 1.4, 18 | 54 |
| 1 | 1.15, 2.8, -12 | 13.8, 1.7, 40 | 53 |

## Validation and evidence

The production build and 30-asset checksum check pass. The updated interaction
suite passes **24/24 on both development and production**, including truck-specific geometry,
wheel motion and front-axle steering assertions.
The visual capture run completed **18 screenshots across six viewports**:
1920×1080, 1440×900, 1366×768, 844×390, 390×844 and 375×812. Front,
elevated-chassis and rear views were captured at all four landscape sizes;
portrait sizes retain the rotation gate. The run recorded no page/console errors,
HTTP error responses or requests for the legacy Lamborghini GLB. Actual front,
chassis, rear and touch-landscape screenshots were also visually reviewed.

Current, customization-specific results are kept separate from the historical
reference reconstruction:

- `evidence/optimus/verification.json`: development interaction suite, including
  truck identity/detail counts, live wheel motion, steering and no old GLB request.
- `evidence/optimus/production-verification.json`: the same suite against `dist/`.
- `evidence/optimus/gallery.html`: actual browser screenshots of the truck, including
  front, elevated chassis/rear and three desktop sizes, touch landscape and both
  required portrait gates.
- `evidence/optimus/captures.json`: per-capture geometry/render stats and page/HTTP
  errors; `scripts/capture-optimus.mjs` reproduces the gallery.

Run `npm test`, then `npm run test:truck:visual` sequentially while the dev server
is running. For production, build and start `npm run preview`, then use PowerShell:

```powershell
$env:LOCAL_URL = 'http://localhost:4173/'
$env:VERIFICATION_FILE = 'evidence/optimus/production-verification.json'
npm test
```

The old comparison report and REA capture describe the original Lamborghini
baseline, not this customization. No new REA investigation is needed to establish
the locally authored geometry. Mobile checks are Chromium touch/viewport
emulation; no physical-device or universal performance claim is made.

`scripts/recover-source.mjs` is the historical baseline recovery tool. Do not run
it to rebuild this customization: it writes the original scene/UI source back
over the customized files. Normal development/deployment uses Vite instead.
