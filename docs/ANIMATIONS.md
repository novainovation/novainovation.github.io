# Animation and interaction specification

**Historical reference specification.** The original observations below remain
intact and do not describe the current responsive chapter mapping, cabin camera,
long-nose transformation or scroll-driven gait. See `NOVA.md` and
`../src/prime-camera.js` for the current version. `OPTIMUS.md` covers the
superseded intermediate G1 truck.

Source: delivered JavaScript plus browser observations. Values below come from
the executable bundle; screenshots establish the observable presentation.

## Scroll-linked 3D camera — primary experience

Progress `p = clamp(scrollY / (scrollHeight - viewportHeight), 0, 1)`.
Scene smooths progress with `dt * 10.5`; camera position/target use `dt * 9.5`.
All positions are world units. Camera up vector and roll are recomputed every frame.

| p | Camera position | Look-at target | FOV | Roll |
|---|---|---|---|---|
| 0 | .506, 1.155, .14 | .34, .96, 1.85 | 56 | 0 |
| .08 | .55, 1.175, .08 | .28, .96, 2.25 | 54 | 0 |
| .14 | 3.75, 1.44, 2.65 | -.95, .62, .35 | 48 | -.075 |
| .23 | 5.45, .74, 6.75 | -2.15, .52, .65 | 42 | .088 |
| .35 | .65, 1.18, 7.65 | -2.05, .56, .05 | 42 | -.072 |
| .47 | -5.45, .62, 2.45 | .15, .54, .95 | 48 | .105 |
| .60 | -4.65, 3.15, -1.85 | -1.55, .48, .85 | 44 | -.096 |
| .74 | -2.55, .96, -6.75 | -.55, .52, .25 | 50 | .072 |
| .84 | .98, .92, -7.25 | 7.4, .6, 18 | 52 | -.042 |
| 1 | 1.15, .86, -9.2 | 13.8, .7, 40 | 53 | 0 |

- .08–.14: cubic smoothstep cockpit exit with sinusoidal arc offsets.
- .14–.84: centripetal Catmull-Rom position and target splines; smoothstep FOV/roll.
- .84–1: outro target transition, sinusoidal 9.5° FOV swell, car accelerates away.
- Camera path reverses on upward scrolling. No DOM pinning; canvas itself is fixed.
- Pointer adds up to .56 units horizontal and .24 vertical offset, steering wheel
  rotation in cockpit and smoothed camera sway. Disabled/reduced for reduced motion.
- Hero glass card opacity decreases from p=.015 to .125; interaction disables below .15.

## World motion, VFX and telemetry

- Road texture UVs and instanced roadside scenery move continuously, accelerated by
  scroll velocity. Rotor objects spin with correct left/right signs.
- Scroll impulses increase throttle, widen FOV, add chassis pitch, shake and roll.
- Speed is approximately `p*340 + throttle*16*(1-p*.25) + outro*28`, clamped 0–365.
- Gear = floor(speed/51)+1, clamped 1–7; rpm cycles with gear and throttle.
- Gear changes and stronger scroll impulses trigger the original exhaust backfire.
- From p=.82, car Z displacement increases as `outro^2.35 * 235`; taillight trails,
  exhaust and headlights fade as the car departs. Fog increases during the outro.
- Original GLSL fire, sparks, additive light volumes, road reflections and speed
  particles are retained. These are not replaced with CSS fades.
- Dynamic DPR reduction follows sustained frame-time load. Mobile has a lower-cost
  renderer. Rendering pauses for hidden documents and portrait orientation gate.

## Loading intro

Spider logo with three fractured slices, hanging silk, smoke and particles.
Waits for model readiness and a minimum 650ms; 9s fallback. Wheel, pointer or keyboard
can skip. Slash triggers 140 warp streaks, recoil at 140ms, zip-up at 250ms; open at
380ms. Two SVG curtains separate over 760ms with cubic ease-in-out; fade 320ms and
remove after 340ms. Pointer tilts the loading stage up to ±12° on fine pointers.

## DOM transitions

- Desktop Lenis: 1.12s with exponential-out easing; GSAP ticker integration.
  Element navigation also respects CSS `scroll-margin-top: 64px` (the local and
  original Lenis compute the same offset; a test must not expect raw offsetTop).
- Active nav: ScrollTrigger `top 52%` / `bottom 52%`; glass indicator moves/resizes
  over .24s power2.out; reverses correctly between sections.
- Reveal-up: IntersectionObserver plus scroll fallback, once per element, threshold
  .02 with 80px margin. CSS handles opacity/translation; no false pinning behavior.
- Skill bars expand from zero to exact data-level values on card reveal.
- Count-up: 1400ms cubic-out. View-counter bump: 1200ms initial, 600ms thereafter.
- Card spotlight: requestAnimationFrame-throttled pointer coordinates in CSS variables.
- Hover/focus styles use original .22s/.34s durations and cubic-bezier(.22,1,.36,1).

## Minecraft

Separate Three.js scene with exact 64×64 slim skin UVs, opaque and outer-layer
meshes, articulated head/body/limbs and a ten-segment waving cape.
Pointer drag: yaw .012 rad/px, pitch .008 rad/px, smoothed at dt*8.
Stand: subtle idle arm/head movement. Walk: limb sine at t*3.2, amplitude .38rad.
360°: .48rad/s. Cape view: yaw .9π. Cape wave: t*4.2 with per-segment phase -.45.
Eight capes preserve nearest-neighbor sampling. Off hides the cape. Rendering is
intersection/visibility/HUD/orientation gated.

## Signature and controls

- Signature: SVG text sweep 1.35s; underline sweep 1.15s after .4s; gradient 5.2s;
  glint 3.8s. Hover/click reclones SVG to restart; throttle 1800ms.
- H toggles HUD; Escape restores; restore button remains available. No model removal.
- Audio: original loop at volume .32; actual playback state controls icon/bars.
- Copy actions: clipboard API with textarea fallback; 1800ms “Copied” and toast.
- ICT clock updates each second, aligned to the next second boundary.
