# Nova / Vehicle Atelier — separate 3D studies

This is a **separate inspection scene**, not the portfolio renderer. The supplied
Koenigsegg GLB is now also used by the main portfolio via
`src/supplied-koenigsegg.js`, following the user's approval. The silver Jesko and
black Nocturne procedural studies remain separate and are not integrated.
The workbench retains its own cameras and surface-inspection controls.

## Open

```sh
npm run lab:dev
```

Open **http://localhost:5188/vehicle-lab.html**. The separate port avoids the
portfolio and other local projects. Switch between:

- **Your Koenigsegg:** the supplied `Koenigsegg_alterado.blend`, converted to GLB
  and loaded on demand. Direct link on the production preview:
  **http://127.0.0.1:5189/vehicle-lab.html?model=supplied**.
- **Jesko / Silver:** a new procedural interpretation of the long-tail Absolut.
- **Nocturne / Black:** an original Nova GT concept: long bonnet, rear-set cabin,
  obsidian finish, titanium turbine wheels and restrained amber details.

Neither procedural study is factory CAD or a licensed third-party car mesh. The black concept
is a geometry/proportion variant, not merely a black material applied to Jesko.

Exterior: drag to orbit, wheel/pinch to zoom. **H** hides/restores the UI. Interior:
drag to look from a fixed eye point. Buttons provide front/rear/side/roof and four
interior inspection views. Clay and raking light help expose surface defects.
Turntable is opt-in and capped at 24 FPS; static views render on demand.
**Export this study / .GLB** exports the active 3D study with geometry/materials.

## Supplied Blender model

The source file is read-only; embedded script auto-execution is disabled. No
`.blend` copy is shipped to the browser. The imported model remains a third
selectable workbench asset rather than replacing either earlier study; the same
GLB is now the active main-site car. Original author / redistribution rights are not established by the
filename; review locally before any publication.

- The file was saved by Blender 2.83 and read by a SHA-256-verified portable
  Blender 4.5.17 LTS from the official Blender download server.
- Source scene: `Body`, `FL`, `FR`, `RL`, `RR`; all four wheels remain separate.
  There are no animation clips, linked libraries or embedded text scripts.
- The only image datablock is an unused `Render Result`. The asset uses material
  colors, not missing external image textures.
- The body subdivision modifier is reduced from **3 to 1 on the export only**:
  1,794,272 evaluated source triangles become **127,052** exported triangles.
  This is a web-focused smoothness tradeoff, not a lossless full-render export.
  The original control mesh is not decimated or saved back to the source.
- Window and rear-light Glass BSDFs are converted explicitly to glTF-compatible
  Principled materials; see `scripts/koenigsegg-conversion.json`. Source dark body
  color and its zero-roughness finish are retained, not repainted silver.
- Export: `public/assets/3d/koenigsegg-supplied/koenigsegg.glb`, **4,097,176 bytes**,
  five source mesh objects, 11 material primitives, seven materials, zero images.
- The runtime adapter turns the source +X nose toward studio +Z, scales the
  longest horizontal dimension to 4.7 studio units and grounds the wheel bottoms.
  Source hierarchy and proportions remain intact. Studio dimensions are not a
  factory measurement or a model-type certification.
- Cabin view buttons remain disabled for the import in **this separate vehicle
  showroom**; its procedural camera/enclosure diagnostics do not apply to the
  imported mesh. The main portfolio now has separately calibrated Driver / Lounge /
  Seats views and additive source-fitted interior trim; see `CABIN-ATELIER.md`.
  That trim is not included in the showroom's byte-for-byte source GLB export.
- Imported export downloads the converted GLB byte-for-byte. Geometry, materials
  and textures are disposed when switching away; a static view draws on demand.

### Reproduce the conversion

Use a Blender executable with the Python scripts in this repository:

```powershell
& $BlenderExe --background --factory-startup --disable-autoexec --threads 2 --python scripts/inspect-blend.py -- $SourceBlend evidence/koenigsegg-import/blend-inspection.json
& $BlenderExe --background --factory-startup --disable-autoexec --threads 2 --python scripts/export-supplied-koenigsegg.py -- $SourceBlend public/assets/3d/koenigsegg-supplied/koenigsegg.glb evidence/koenigsegg-import/conversion.json scripts/koenigsegg-conversion.json
npm run lab:build
npm run lab:preview
# In another terminal:
npm run lab:review:import
```

### Verified import

- **8/8 production browser checks** in `evidence/koenigsegg-import/review.json`;
  no captured console/page/HTTP errors. Checks cover actual asset selection,
  normalized finite geometry, export hash, static drawing, orbit controls,
  material restoration, touch landscape and switching all three models.
- **17/17 existing procedural geometry tests** still pass.
- Binary readback checked chunk and accessor bounds, finite positions, unit
  normals, valid indices, materials and the separate source nodes.
- Ten actual WebGL captures, including clean exterior views, clay, wireframe,
  controls and touch landscape: `evidence/koenigsegg-import/gallery.html`.
  The first run was interrupted by a harness restart; six unchanged captures
  were recovered, explicitly marked in `review.json`, rather than regenerated.
  Roof framing was widened after visual inspection.
- The source SHA-256 is recorded in both inspection/conversion reports and was
  verified unchanged after export. No commit, deployment or push was performed.

## Geometry decisions

The previous model had cross-section discontinuities, changing per-column loft
parameterisation, an independent roof/canopy and inadequate cabin occluders.
This study does not incrementally repaint that shell:

- Shape-preserving cubic profiles share an exact Z coordinate across sections.
  Upper-body cross sections use one smooth monotone blend, without artificial
  hood depressions. Tangential shoulder rolls meet the side surfaces.
- A shared plan-view nose sweep bends the shell, lights, grille and splitter
  together, transporting normals with its Jacobian. End caps now follow the
  actual shoulder roll and sidewall inset instead of leaving corner slits.
- Wheel opening samples include an analytic arch, its endpoints and crown. Deep
  inner wheel houses close the space behind the outer bodywork.
- Canopy, roof, pillars, glass seals and headliner use a **single surface function**.
  The roof no longer floats above an independently approximated glass patch.
- The cabin has a solid floor, full-height door shells, front firewall and rear
  bulkhead. The wheels are not hidden to fake an enclosed cockpit.
- Dashboard and steering are padded/satin, not chrome beams. Added details include
  a digital cluster, touch display, vent slats, control markings, knurled dials,
  seat contouring, fine stitching, belts/buckles, perforated door speakers,
  window switches, pedals, carpet/mat edging, headliner and overhead controls.
- The dashboard tapers inside the canopy. Seat shells sit behind their leather
  cushions; their upper edges, headrests and sun visors fit below the glass.
- Static parts are batched by material; steering and wheels retain pivots.

## Files

| File | Responsibility |
|---|---|
| `vehicle-lab.html` | Standalone showroom, no portfolio overlay |
| `src/vehicle-lab/designs.js` | Distinct design profiles and shared surface math |
| `src/vehicle-lab/body.js` | New shell, analytic arches, canopy and details |
| `src/vehicle-lab/interior.js` | Enclosed cabin and authored interior furnishings |
| `src/vehicle-lab/wheels.js` | Tyres, forged spokes, brake rotors and calipers |
| `src/vehicle-lab/primitives.js` | Differential normals and geometry batching |
| `src/vehicle-lab/showroom.js` | Studio, inspect views, controls and export |
| `vite.lab.config.js` | Separate build into `dist-vehicle-lab/` |

The lab uses official Three.js r170 and its MIT-licensed addons. The older
recovered vendor engine remains unchanged in the portfolio.

## Check

```sh
npm run lab:test
npm run lab:build
npm run lab:review
```

Review screenshots and verification go to `evidence/vehicle-lab/`. Tests cover
curve bounds, exact canopy/deck joins, monotone cross sections, arch clearance,
end-cap boundaries, assembled normals, real enclosure ray intersections,
36 sampled tyre sightlines per car, cabin-to-glass clearance, visible seat
upholstery, fixed interior eye position, controls and static drawing.

For actual GLB files as well as screenshots, use PowerShell:

```powershell
$env:LAB_EXPORT='1'
npm run lab:review
```

### Verified revision

- **17/17 local tests** passed; the separate production build succeeded.
- **14/14 browser checks** passed against the built showroom on port 5189, using
  one sequential browser session. No runtime/HTTP errors were recorded.
- **27 captures** include both cars' exterior, roof, cockpit, passenger, door,
  seat, clay and raking-light views, plus the showroom controls.
- Both cars had zero invalid coordinates or collapsed normals. All sampled wheel
  sightlines were blocked. The clearance check inspected 21,290 upper-cabin
  vertices for Nocturne and 24,876 for Jesko, with none outside the glass envelope.
- Saved GLBs were read back and checked for chunk/accessor bounds, finite
  positions, unit normals, valid indices and embedded images/materials:

| File | Bytes | Triangles | Meshes |
|---|---:|---:|---:|
| `evidence/vehicle-lab/models/nocturne.glb` | 10,564,412 | 386,324 | 89 |
| `evidence/vehicle-lab/models/jesko.glb` | 10,718,884 | 391,152 | 89 |

Each export contains 43 materials and 14 embedded images. This is a focused
structural/geometry check, not certification by an external glTF validator.

### Visual assessment and remaining limits

The visible triangle-winding defect, floating intake slabs, dashboard/glass
intersection, concealed cluster, seat-shell intersection and protruding cabin
furnishings were corrected after inspecting real screenshots. The nose is curved
rather than ruler-straight; the intake surrounds now follow the body.

These remain **stylized procedural studies**, not photorealistic or factory-accurate
assets. The broad front and rear fascia are still simplified, the seat bolsters
and upholstery look procedural, and the current geometry/texture budgets are
inspection quality, not a finalized mobile/LOD budget. Glass uses simplified
transparency, and mirrors are reflective materials, not live rear-view cameras.
There are no opening-door or drivetrain animations. Passing tests does **not**
establish aesthetic approval or guarantee every possible camera angle is clean.

Review `evidence/vehicle-lab/gallery.html` alongside `review.json`. No automatic
deployment or portfolio integration is part of this lab.
