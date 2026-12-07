# Nova / additive Koenigsegg cabin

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
- Crimson leather overlays use the **exact existing seat surfaces**. Polygon offset
  avoids fighting the retained original faces without expanding the seat shape.
  Stitch curves sample the real front surface rather than a guessed seat shell.
- Black soft-touch trim follows the original interior. New gunmetal inlays,
  handles, speaker grilles, bound floor mats, console cradle, red ambient channels
  and subtle headrest monograms are additive local detailing.
- The Alcantara lining samples the *innermost* source roof surface, not the outer
  painted skin. Opaque floor/door/firewall/bulkhead liners prevent direct views of
  the road and wheels through gaps, without hiding any source wheel or window.
- Two small neutral/soft-rose cabin lights are active only inside. The previous bright cabin
  practical is dimmed inside and restored outside. There is no bloom/ray tracing.
- Source glass is quite reflective/rough from inside. A **separate material clone**
  supplies clear, lightly tinted interior optics. On exit, the mesh is assigned
  its unchanged original glTF material again. No source roughness, transmission,
  opacity, color, position or normal buffer is overwritten by this operation.
- The 768×320 driver cluster reflects the existing cinematic speed/RPM/gear, not
  measured vehicle telemetry. Center climate/audio text is decorative, not a new
  real navigation or vehicle-control system. All new textures are local canvas
  textures; no downloaded imagery or external services are used.

## Main-site use

Open **http://127.0.0.1:5192/** (`npm run preview:main` after `npm run build`).
The entrance now reveals the driver view. **Driver / Lounge / Seats** buttons
change the inspection camera while in the opening chapter. **H** hides all HUD
including these buttons. Scrolling exits through the side window, hides the
controls, resets the inspection view and resumes the original exterior/sprint/
departure sequence. Reverse scrolling restores the same decorated assembly.

The regular personal content, navigation, HUD, music, desk viewer, mobile landscape
gate and click-armed scythe are not replaced by this update.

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

## Validation

- **30/30 local tests**: `npm test`. Tests compare original source mesh position /
  normal buffers and material values with decoration on/off, retain four wheels,
  check both fitted seats, clear windshield/roof eye rays, opaque wheel sightlines,
  reversible glass-clone restoration, a glass-only exit, normalized bounds,
  disposal, reversible motion and prior content/intro behavior.
- Source asset stays **127,052 triangles / 11 meshes / seven materials**.
- Added cabin: **41,724 triangles / 18 meshes / 161 authored detail parts**.
  It is a source-preserving decorative layer, not an optimization of the source.
- Runtime DPR/FPS caps, portrait suspension and idle drawing suspension remain.
  These are not physical-phone FPS measurements or a factory-interior certification.
- **37/37 production browser checks** pass, including Driver / Lounge / Seats,
  the unchanged vehicle assembly, reverse scrolling and retained portfolio controls.
- **20 actual desktop/touch captures** cover the three cabin views, glass exit,
  exterior/sprint sequence and portrait gate. No console/page/HTTP errors were
  captured. Reports and gallery are in `evidence/koenigsegg-cabin/`.
- Both `npm run build` and `npm run cabin:build` pass.
- Source Blender SHA-256:
  `b413c53d4b6e35f96d2093250a4fe816609197426ab203779cf1e941e6e92513`.
- Source GLB SHA-256:
  `68c36abf8a9a06658fbd0bfc4390d37aae9fa29db997fdd7c634f0def6fc9b15`.

No Blender reconversion, commit, deployment or push is part of this task.
Original author/redistribution rights are still unverified; see third-party notices.
