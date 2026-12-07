# Historical Nova Optimus cinematic revision

Superseded by the Jesko Absolut revision. All counts and evidence below describe
the old truck/robot version, not the current disk state. See `docs/NOVA.md`.

## Current experience

An original dark-scythe intro opens a temporal rift into a detailed truck cabin.
Scrolling leaves the cabin, tours the long-nose flame truck, transforms the same
assembly **while the highway is still moving**, switches to a sprint, circles the
camera from front to rear, and accelerates the robot away along +Z.

This is locally authored, stylized procedural fan art. The geometry and animation
are not official Transformers/movie assets, a mechanically solved transformation,
motion capture, physically simulated running, or a film-quality replica.

## Confirmed personal content

`src/profile.js` is the single editable profile source.

- Name: **Nova Inovation**. Role: **Developer and Gamer**.
- Short assistant-authored tagline: **Still building. Still missing you.**
- Coding and Gaming; currently studying.
- Relationship and **over 30 million VND/month** appear as future aspirations,
  explicitly not current income or completed achievements.
- Learning map: JavaScript 18%, HTML/CSS 16%, Git 14%, Python 12%, Three.js 8%.
  These are visibly labeled **draft illustrative self-ratings**, not verified skills.
- Projects: OwO Tool, Leno Cloud and Reg Token Discord. No functionality,
  achievements, demo links or repositories are invented. Only Leno Cloud is linked.
- The supplied `https://leno-cloud.vercell.app` URL is preserved exactly. Its
  earlier public request failed; the UI asks for confirmation instead of silently
  substituting another domain.
- The attempted public Discord avatar lookup returned 404. A local Nova mark
  remains until a legitimate avatar/CDN URL is supplied; no unrelated face is used.
- Real PC photographs/specifications and replacement music are still pending.
  The setup is explicitly illustrative; the existing audio file is unchanged.
- All five supplied GitHub/Discord/TikTok/Facebook/email contacts remain unchanged.

The optional retained Lanyard WebSocket presence integration uses the supplied
Discord ID and falls back to neutral DISCORD, not assumed ONLINE. HTTP-locality
tests do not test external WebSocket availability or navigate external links.

## Structure and motion

Ten sections: Identity → About → Studio → Learning Map → Projects → Transform →
Run → Departure → Future Goals → Connect. Four main navigation items are retained.

`src/scene-timeline.js` maps responsive section offsets to cinematic progress;
these values are **not raw document-scroll percentages**.

| Progress | Action |
|---|---|
| 0–.07 | Inside cabin: six recessed gauges, moving needles and steering |
| .07–.17 | Camera leaves the cabin |
| .17–.48 | Moving exterior truck tour |
| .48–.68 | Rolling transformation; the run begins during the final phase |
| .68–.89 | Sprint with alternating hips, knee lift, arm swing and flight phases |
| .735–.89 | Continuous camera arc from front to rear |
| .89–.98 | Convex acceleration curve, up to 170 scene units along +Z |
| After .993 | Vehicle hidden; personal goals and contact close the experience |

The gait is scroll-authored and reversible. Holding a scroll position freezes the
pose. A wheel/sole height correction keeps contact over the flat road and permits
brief flight during the completed sprint; it is not terrain-aware IK. The old
static transformation platform is no longer constructed or rendered. Cabin parts
compact into the torso, and hidden interior batches are omitted after folding.

### Rendering and resource budget

- Main stage: **30 FPS target** on desktop, **24** on touch/low-core systems;
  DPR capped at **1.25** desktop and **1** touch/low-core, with adaptive reduction.
- Main drawing suspends when idle after about 1.4 seconds once damping settles,
  when the page is hidden, and behind the portrait gate. Pointer/scroll/resize/HUD
  activity wakes it. A single static cabin frame sits below the opening rift.
- The intro has its own temporary capped renderer, which is disposed and loses
  its WebGL context before entering the main experience. Reduced motion uses a
  short fade without constructing the scythe renderer. Enter/Escape/Skip can skip.
- Setup construction is lazy. Desk/Screen stop drawing when settled; deliberate
  360° mode is capped at 24 FPS. Offscreen/hidden/gated setup stops drawing.
- Fixed detail is baked by material within rigid modules. There are 21 transform
  modules, ten wheels, three axles and six leg joints. Current per-tier geometry
  counts are recorded by the interaction/capture reports, not hard-coded here.
- Wet-road PBR, environment reflections, restrained key/rim/practical lights, fog,
  instanced distant buildings and a cheap contact shadow create the lighting.
  **No ray tracing, screen-space reflection pipeline or film-rendered video.**

An FPS cap is a target, not a measured device guarantee. Zero idle draw frames do
not mean zero overall browser/CPU usage. Pointer motion intentionally wakes the
scene. Testing uses Chromium emulation, not physical-phone performance testing.

## Main modules

| Module | Responsibility |
|---|---|
| `src/cinematic-math.js` | Deterministic transformation/run/orbit/departure sampling |
| `src/prime-camera.js` | Cabin, exterior and front-to-rear camera path |
| `src/optimus-longnose.js` | Truck/robot details, same-assembly transform and run rig |
| `src/detailed-cabin.js` | Six-gauge stitched cabin, controls, upholstery and steering |
| `src/rift-intro.js` | Original scythe geometry, rift shader, skip/disposal lifecycle |
| `src/cinematic-world.js` | Instanced skyline and inexpensive contact shadow |
| `src/scene.js` | World lighting/road, vehicle integration and render scheduling |
| `src/setup-viewer.js` | Lazy interactive concept desk with idle render suspension |
| `src/main.js`, `src/ui.js` | Ten-section content, navigation and preserved controls |

`window.__novaPerf()`, `window.__novaIntro()` and `window.__novaSetup()` expose
test diagnostics. They establish state, not independent aesthetic quality.
Historical recovered camera/helper code retains provenance and is not used to
drive the current camera. Do not run `scripts/recover-source.mjs`.

## Verification and visual review

Fresh evidence lives in `evidence/nova-cinema/`:

- `verification.json`: **31/31** development interaction checks.
- `production-verification.json`: **31/31** separate built-site interaction checks.
- `captures.json` and `gallery.html`: **25 captured states** at 1152×720,
  844×390 touch landscape and 390×844 touch portrait. Screenshots are actual
  local WebGL frames. Focused cabin/intro recaptures replace only those records.
- `asset-inventory.json`: 15 literal local asset paths, plus the retained original
  inventory of 30 archived assets; zero checksum/missing-file errors.
- `reference/fens-entry.json`: public **static** HTML/chunk inspection notes.
  This does not claim the reference animation was observed running. No reference
  runtime code or model was copied into the new scythe implementation.

`npm test` runs ten cheap deterministic math/content tests. Browser and visual
suites run sequentially, with one modest-size context at a time; their `finally`
blocks close the test browser. See the README for reproduction commands.

Visual review covered the scythe/rift, cabin and unobstructed controls, truck,
mid-transform, run silhouettes, side/rear orbit, distant departure, all content
chapters, touch hero/projects/skills/contact and the portrait gate. Observed
defects fixed during review include cut-off instruments, seat/belt intersection
at the eye point, exposed seats on the robot's back, a mismatched rift direction,
and intermediate transformation ground penetration. Long content remains native
page scrollable rather than being clipped into a fixed-height card.

### Honest assessment / suggested direction

The lighting, cabin detailing and shot sequence are stronger than the previous
walking version. However, the robot still reads as **stylized rigid-module 3D**,
not a live-action film character: large hard panels, simple hand/elbow articulation,
limited surface microdetail and an authored rather than motion-captured sprint.
The intro is an original geometric scythe, not the exact supplied site's asset.

For a more convincing next visual leap, prioritize a well-authored, licensed PBR
vehicle/character asset and a refined rig/run animation over adding more lights
or postprocessing. Actual setup photos, project screenshots and chosen audio
would also make the portfolio feel more personal and less like a 3D demo.

Recommendation: keep Optimus if transformation is the site's defining identity.
If the priority is a cleaner, premium automotive portfolio closer to the original
supercar chase, a single Koenigsegg-style supercar is the simpler art direction.
Changing the vehicle name alone will not fix geometry/material quality; an
asset-quality upgrade matters more. No vehicle switch is performed implicitly.

## Historical scope

`docs/NOVA-WALK-HISTORY.md` and `evidence/nova/` describe the superseded walking
revision (its own 26-check suites and 31 captures). Original baseline/G1 evidence
also remains intact. None of that evidence is counted toward the current revision.
No commit, push or public deployment is performed.
