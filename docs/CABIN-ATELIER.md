# Nova / additive Jesko cabin

The user's request is to keep the current supplied vehicle and decorate its real
interior, not replace it with the older procedural car or an unrelated cockpit.

## Implementation

- `src/luxury-cabin.js` is a separately owned child of the supplied assembly.
  Its geometry/materials/textures can be removed/disposed independently.
- The supplied `Carbon.002` material mesh already contains two seats, steering,
  dashboard and console. Read-only welded-component inspection identifies both
  original seats (4,676 source triangles each) and the original steering rim.
- The user-confirmed palette is **black/red**, not cognac: obsidian nappa
  (`#111317`), crimson leather (`#721321`), red stitching and subtle red ambient
  channels, with neutral brushed gunmetal hardware. Screens use matching red accents.
- Crimson leather overlays copy the **existing seat surfaces**. Only additive-copy
  normals are smoothed, and world-scale texture UVs give grain consistent density.
  Polygon offset avoids fighting the retained original faces without expanding
  the seat shape.
  Stitch curves sample the real front surface rather than a guessed seat shell.
- Black soft-touch trim follows the original interior. New gunmetal inlays,
  handles, speaker grilles, bound floor mats, console cradle, red ambient channels,
  continuous perforated-black inserts, carbon door/console accents and a knurled
  drive dial are additive local detailing. Headrests/steering use the official
  Koenigsegg website shield. All three marks now follow their actual curved source
  badge surfaces, offset 0.00028 scene units rather than floating planes.
  See `docs/CABIN-FIXTURES.md` for the correction and fit tests.
- `src/cabin-dashboard.js` fits instruments onto the original cluster, clips
  leather/carbon bands directly from the dashboard, frames the four vent openings,
  and joins the centre stack to the tunnel. It reuses the three source rotaries;
  the earlier thick add-on screens and detached climate cylinders are removed.
- The Alcantara lining samples the *innermost* source roof surface, not the outer
  painted skin. Opaque floor/door/firewall/bulkhead liners prevent direct views of
  the road and wheels through gaps, without hiding any source wheel or window.
- Two small neutral/soft-rose cabin lights are dimmed to a negligible nonzero
  intensity outside, preserving shader light counts. The previous bright cabin
  practical is dimmed inside and restored outside. There is no bloom/ray tracing.
- Source glass is quite reflective/rough from inside. A **separate material clone**
  supplies clear, lightly tinted interior optics. Exterior views always use the
  same reflection/tint clone (opacity `.30`, transmission `0`), including at rest.
  The earlier scroll-only clone/source-material swap caused cloudy windows after
  stopping and has been removed. This also avoids a second refraction pass and
  glass-shader switching. No source roughness, transmission,
  opacity, color, position or normal buffer is overwritten by this operation;
  source glass is restored on disposal or kept in an undecorated source preview.
- The 1024×512 driver cluster reflects the existing cinematic speed/RPM/gear, not
  measured vehicle telemetry. Center climate/audio text is decorative, not a new
  real navigation or vehicle-control system. Instrument texture uploads are capped
  at 8 Hz and skipped when readouts have not changed. Surface/display textures are
  locally generated; the official shield is cached locally, not fetched remotely
  by the running site.

## Main-site use

Open **http://127.0.0.1:5192/** (`npm run preview:main` after `npm run build`).
The entrance now reveals the driver view. **Driver / Lounge / Seats** buttons
change the inspection camera while in the opening chapter. **H** hides all HUD
including these buttons. Scrolling exits through the side window, hides the
controls, resets the inspection view and resumes the original exterior/sprint/
departure sequence. Reverse scrolling restores the same decorated assembly.

The regular personal content, navigation, HUD, music, mobile landscape gate and
ASCII Scythe Slash remain. Garage replaces the active desk viewer and shares the
renderer with all five supplied cars. Jesko is the initial vehicle; the four extras
prepare after entry and the selected car follows the whole scrolling journey.
See `GARAGE-COLLECTION.md`.

## Additional Aventador cabin

The separate `src/aventador-cabin.js` fills the supplied Aventador exterior with
a locally authored black/crimson sport cabin: two bucket seats, steering/controls,
instruments, centre stack, four vents, doors, pedals and closed floor/firewall/
bulkhead/roof lining. It now adds quilt seams and door speakers to that build, with
Driver / Lounge / Seats cameras and reversible optical-glass clones. Its Driver
eye clears the instrument digits; the Seats eye is behind the rear-view mirror.
This is artistic local modelling, not a factory-CAD reconstruction. The original
Aventador ZIP/Blender/source buffers remain untouched. This cabin does not replace
or alter the fitted Jesko cabin. Ferrari, Apollo and BMW also have fitted artistic
cabins in `src/garage-cabin.js`; all support Driver / Lounge / Seats and the same
scrolling journey. Details/evidence are in `GARAGE-COLLECTION.md`.

## Isolated fitting workbench

```sh
npm run cabin:dev
# http://127.0.0.1:5193/cabin-review.html
npm run cabin:build
```

The workbench provides Driver / Passenger / Seats / Exterior and an
Original/decorated toggle, using the same source, engine and decoration module.
It is a separate, on-demand inspection page, excluded from the normal main build.
The toggle removes only the additive group; source geometry remains present.

## Preserved Jesko fixture validation

- The fixture correction passed **42/42 local tests**; the expanded Garage suite
  now passes **55/55** with `npm test`. Tests compare original source mesh position /
  normal buffers and material values with decoration on/off, retain four wheels,
  check both fitted seats, clear windshield/roof eye rays, opaque wheel sightlines,
  reversible glass-clone restoration, a glass-only exit, normalized bounds,
  disposal, reversible motion and prior content/intro behavior.
- Source asset stays **127,052 triangles / 11 meshes / seven materials**.
- Added cabin: **48,673 triangles / 19 meshes / 239 authored detail parts**.
  The fitted external projector emission adds one batch / 288 triangles.
  It is a source-preserving decorative layer, not an optimization of the source.
- Runtime DPR/FPS caps, portrait suspension and idle drawing suspension remain.
  These are not physical-phone FPS measurements or a factory-interior certification.
- **37/37 production browser checks** pass, including Driver / Lounge / Seats,
  the unchanged vehicle assembly, reverse scrolling and retained portfolio controls.
- **20 actual desktop/touch captures** cover the three cabin views, pointer-look
  changes, scrolling/parallax, glass exit and close/front/quarter headlight views.
  No console/page/HTTP errors were captured. Latest reports/gallery:
  `evidence/cabin-rework/visual/`. Earlier cabin and Garage/project reviews in
  `evidence/cabin-refinement/` and `evidence/koenigsegg-cabin/` are historical.
- Both `npm run build` and `npm run cabin:build` pass.
- Source Blender SHA-256:
  `b413c53d4b6e35f96d2093250a4fe816609197426ab203779cf1e941e6e92513`.
- Source GLB SHA-256:
  `68c36abf8a9a06658fbd0bfc4390d37aae9fa29db997fdd7c634f0def6fc9b15`.

No Jesko Blender reconversion is needed for this update. Publication uses the
existing `main` / GitHub Pages workflow documented in `GARAGE-COLLECTION.md`.
Original author/redistribution rights are still unverified; see third-party notices.
