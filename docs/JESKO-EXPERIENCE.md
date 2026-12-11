# Jesko-only experience

The runtime now loads only the supplied Koenigsegg model. Four-car asset sources,
authored cabins and historical evidence remain on disk, but are excluded from
the main import path. The fleet UI and extra model loading are removed. The former Garage anchor now hosts “Nova đang làm gì” and a compact link to
the existing Discord profile. Its position preserves all ten chapters. Browser scrollbars are hidden with CSS;
wheel, touch and keyboard scrolling remain enabled. Intro, audio authorization,
identity, navigation and Leno links retain their existing behavior.

## Cabin

The original driver view opens at 74°. Both buckets have a black outer shell
and a white perforated centre. The back pads and seat pans follow the source
triangles, with a rounded welt and flutes that compress at each stitch line.
The seat pan follows the rising thigh support. Folded belt webbing, receivers,
recline hinges, contoured door pulls and the machined steering controls use the
existing static material batches.

The locally authored surface tiles use separate dye, roughness and tangent-space
normal data, with directional fibres for microsuede and a two-over/two-under
carbon weave. The existing HDR environment provides indirect illumination.
An 80-direction offline visibility bake adds contact occlusion to the cabin's
PBR materials using UV1. A geometry signature prevents use of a mismatched bake.
Regenerate the tiles with `python scripts/bake-cabin-surfaces.py` (Pillow, NumPy,
SciPy), and rebake after changing geometry with `node scripts/bake-jesko-cabin.mjs`.
Both write derivatives to `public/assets/cabin-surfaces/`.

### Reference cabin comparison

The REA capture `ev_b59a860aed719c796e1e3e695962fc8fdfb43f39ed071a707c61e0af3efa2526`
shows the reference cockpit after its intro. The capture records successful requests
for the Aventador GLB, the lighting environment and the same named script retained
in the reference evidence. The retained script sets desktop exposure to 0.75.
Inspection of the archived GLB material definitions shows distinct groups for wheel
leather, steering buttons, dashboard pads and metal. The two interior atlas
materials include base-colour and normal textures. The REA capture reports network
and rendered appearance. The material values come from static file inspection.

Jesko uses a separate finish authored against the existing supplied geometry.
The original twill tiles now include normal and roughness detail, the carbon on
the upper dashboard is confined to the vent saddle, and the centre screen has
a recessed bevel. In the cabin the key light is warmer and the exposure blends
to 0.87. The recorded Driver and Lounge views are in
`evidence/jesko-reference-finish/journey/`.

## Street, shadows and nitro

Trees use two instanced batches (trunks and clustered irregular broadleaf crowns), shared
materials and no image textures. Instances wrap at the distant ends of the road,
not by moving/resetting the entire forest in front of the camera. The existing
instanced streetlights are closer to the road with lower, proportionate poles.
Low-resolution light pools on the asphalt approximate practical illumination.
Asphalt has lower metallic response and controlled roughness, while the car
continues to use the existing HDR environment reflections. These are environment
reflections and light cards, not planar or ray-traced real-time reflections.

A single directional shadow map follows the moving Jesko instead of remaining
at the origin during departure. Smaller depth/normal biases reduce detached
shadows. The contact shadow is narrower and weaker on desktop to avoid doubling
the mapped shadow. Mobile retains the soft contact approximation.

Nitro uses two additive shader shells sharing one geometry: a pale core and a
cobalt envelope, with spatial shock patterns, tapered length and mild animated
turbulence. Its power follows sprint boost/backfire and fades with departure.
It uses no texture, particles, new lights or separate loop; reduced motion sets
its power to zero. The existing idle/hidden/orientation suspension remains.

## Quality budgets

`src/render-quality.js` selects a conservative budget using touch/viewport,
core/memory hints and the optional WebGL renderer name. GPU-name access may be
unavailable; that falls back to a conservative desktop budget. A known discrete
GPU only enables high quality with at least eight reported cores and 8 GB memory.

| Budget | Frame cap | Maximum DPR | Shadow map | Trees |
|---|---:|---:|---:|---:|
| Mobile | 24 | 1 | Soft contact only | 32 |
| Economy desktop | 30 | 1 | 512 | 48 |
| Balanced desktop / iGPU | 30 | 1 | 1024 | 48 |
| Known discrete GPU | 45 | 1.5 | 2048 | 80 |

Desktop shadows refresh every two drawn frames, or every frame on high quality.
DPR adapts downward from measured draw intervals, including intervals above the
simulation delta cap; that avoids the old mobile cap preventing DPR adaptation.
The DPR floor is .7 on mobile and .75 on desktop. These caps and emulated-tier
checks are not a physical-device frame-rate guarantee.

## Verification

Run `npm test`, `npm run build`, and `npm run preview:main` on 5192.
Run WebGL suites sequentially: `test:garage`, `test:glass`, `test:fixtures`, then
`test:browser`. `test:garage` now runs `scripts/review-jesko-journey.mjs`; the
previous collection review remains available as an archived script.

The current upholstery review stores screenshots and render statistics under
`evidence/jesko-upholstery/current/`. Tier selection is explicitly simulated for
mobile/iGPU/discrete branches while retaining the actual Chromium test GPU.
Unit tests cover conservative tier selection, nitro bounds/reduced motion/
resource disposal and source preservation. Browser checks verify one requested
GLB, one actual WebGL context, no fleet selector, the activity section and its Discord link, hidden
scrollbars, three cabin views and the reversible complete journey.

No commit or push is part of this work. No source GLB, Blender or ZIP is replaced.

## Prior Jesko-only release

The final production build passed 62/62 unit tests, the Jesko journey review,
clear-glass review, fixture review and 37/37 full-browser checks, with WebGL
suites run sequentially. There are 18 journey/profile captures, 12 glass captures
and 20 fixture captures. The actual source GLB SHA-256 remains unchanged.
`evidence/jesko-only/handoff.json` records all successful exits;
`render-summary.json` retains the emulated-tier timing samples, including long
frames in the high configuration on the test GPU. No physical-device FPS claim
is made. The final main JS chunk is 125.18 KB (48.32 KB gzip), excluding Three.js
and animation chunks. Local preview uses port 5192. No commit/push was performed.
