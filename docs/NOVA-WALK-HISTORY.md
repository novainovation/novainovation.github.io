# Nova Inovation — historical walking revision

Superseded by the rolling-transformation / sprint revision. The counts, tests and
screenshots below describe only the previous version, not the current website.

## Scope

The current version restores the inside-cabin opening and replaces the earlier
square cab-over truck with a locally authored **long-nose, flame-painted truck**.
Its styling is inspired by early live-action Optimus, interpreted as the user's
requested first long-nose version. It is stylized procedural fan art, not an
official film mesh, an exact manufacturer/film replica or a film-quality claim.

The setup/projects option chosen by the user replaces the Minecraft character.
No biography, real hardware configuration, skill level, project achievement or
former-owner metric is invented. Neutral subtitle/tagline copy is provisional.

## Identity

All current visible identity/metadata use the supplied spelling **Nova Inovation**.
The profile's confirmed links are centralized in `src/profile.js`:

- GitHub: `https://github.com/myzznhyy`
- Discord: `https://discord.com/users/1484045893488349254`
- TikTok: `https://www.tiktok.com/@nova_.2707`
- Facebook: `https://www.facebook.com/nova1312313/`
- Email: `novainovationx@gmail.com`

Discord presence has a neutral DISCORD fallback if no status is received;
it does not assume ONLINE. The retained presence integration opens
`wss://api.lanyard.rest/socket` and subscribes using the supplied Discord ID. Its
availability/status is external and is not guaranteed by the local tests. Asset
locality checks cover HTTP assets, not this optional WebSocket or clicks on the
user's social links. The synthetic view counter is no longer initialized.
Historical source comments, original assets and reports preserve attribution and
are intentionally not relabeled as Nova's work/content.

## Cinematic model

`src/optimus-longnose.js` builds an open cabin, long hood, sleeper panels, wheels,
mechanical torso, head, arms and articulated legs. Static geometry is baked by
material **inside each moving module**, so small fasteners/details do not each
require an independent draw call.

The current desktop interaction report records **1,313 authored parts, 184,252
triangles, 181 mesh batches, 20 transform modules, ten wheels and six leg joints**.
These are model counts, not the world/camera-visible render counts or an FPS
guarantee. Reduced mobile segments/tread counts change the geometry totals.

Truck panels move to robot positions within the same assembly. The head/hands
unfold during transformation; this is not a cross-fade between separate complete
vehicle and robot models. It is an authored rigid-module transform, not a
collision-solved, mechanically accurate movie transformation.

### Timeline

`src/scene-timeline.js` maps responsive DOM section geometry to these progress
anchors. They are cinematic progress values, **not raw page-scroll percentages**.

| Cinematic progress | Action |
|---|---|
| 0–.07 | Inside cabin; steering wheel, gauges and road through windshield |
| .07–.16 | Camera leaves cabin |
| .16–.42 | Exterior long-nose truck tour; rolling wheels |
| .42–.72 | Panels separate/rotate/relocate; robot rises; road stops |
| .72–.96 | Scroll-driven alternating legs/arms on transformation platform |
| .96–1 | Settled robot and Connect section |

The walking phase is derived from scroll progress only. Waiting at a fixed
position does not advance it. Reverse scroll reverses the pose and eventually
returns every module to truck form. This is a stylized in-place gait with body
bob, not physical forward locomotion, collision detection or terrain-aware IK.

The camera anchors live in `src/prime-camera.js`; `src/scene.js` integrates them
with the retained world and lighting. `src/prime-platform.js` supplies the blue
transformation pad. Older recovered camera code remains unused in `scene.js`.

## Studio and controls

The desk concept includes a monitor, keyboard, mouse, tower, speakers and lights.
It explicitly says it is **not the user's real hardware**.

- **Desk / Screen / 360°:** choose the setup view; drag to rotate.
- **Scroll:** cabin → truck → robot → walk; reverse to undo the sequence.
- **H / eye button:** hide UI and center the model; H / Escape restores it.
- **Navigation:** Profile, Studio, Projects and Connect; cinematic chapters sit
  between Projects and Connect.
- **Music button:** reflects actual playback; autoplay is subject to the browser.
- **Discord UID:** copy the user-supplied ID with toast feedback.
- **Mobile portrait:** existing landscape gate remains; rotate to continue.

## Evidence / reproduction

Use the commands in `../README.md` and run WebGL suites sequentially.

| Output | Purpose |
|---|---|
| `evidence/nova/verification.json` | Development interaction results — 26/26 |
| `evidence/nova/production-verification.json` | Separate production interaction run — 26/26 |
| `evidence/nova/captures.json` | Actual per-state diagnostics/error collection |
| `evidence/nova/gallery.html` | Responsive screenshot gallery |
| `evidence/nova/asset-inventory.json` | Current literal runtime paths/checksums |

The production build passes. The asset check verifies 30 preserved original
assets and 14 current literal runtime paths with zero errors. The current
interaction tests also assert that a support foot stays on the flat pad in robot
and walking poses; this is a simple sole-height correction, not terrain-aware IK.

The production capture run completed **31 screenshots across six viewports**,
with no captured page/console/HTTP errors or horizontal overflow. Each viewport
uses a separate browser process to avoid retaining GPU resources across sizes.
The earlier interrupted run is not counted as a successful capture result.

The six viewports are 1920×1080, 1440×900, 1366×768,
844×390 touch landscape, 390×844 and 375×812 touch portrait. Landscape captures
include cabin UI, truck, mid-transform, robot and two different gait phases;
1440×900 also includes clean cabin, Studio, Projects, Connect and transform UI.
`captures.json` has `completed: true`; the generated report is authoritative for
the completed states and their recorded error state. The long-nose exterior,
transformation, two gait phases, Studio, settled Connect, touch-landscape cabin/
robot and portrait gate screenshots were also visually inspected. Connect cards
now retain a dark background for readability and the outgoing walk caption fades
before Connect. Flat-pad sole correction prevents support-foot hovering.

Mobile testing is Chromium touch/viewport emulation, not physical-device testing.
No universal FPS, browser compatibility, exact-film likeness or public deployment
claim is made. Existing recovered code/assets/music retain their notices.

The baseline reports at the root of `evidence/` and the earlier G1 reports under
`evidence/optimus/` remain archived; **neither validates the current version**.
Do not run `scripts/recover-source.mjs` over the customization.

## Information needed to finish personalization

Send only details you want public; city, age and other private details are optional.

1. **Role/title and tagline:** how you want to introduce yourself; Vietnamese,
   English or bilingual copy; replace the neutral draft text if desired.
2. **Short bio:** 2–4 sentences about interests, what you make/learn and goals.
3. **Avatar/logo:** preferred image/SVG; the current N mark is a draft.
4. **Real skills:** technologies/tools you actually use; no percentage ratings
   needed. Mention experience only if you want to disclose it.
5. **2–3 projects:** title, 1–2 sentence description, your contribution, repository/
   demo links and a screenshot. GitHub itself is linked without inventing projects.
6. **Setup:** real photo/style reference plus PC/laptop, CPU/GPU/RAM, monitor,
   keyboard/mouse and audio details you want shown. Until then keep the concept label.
7. **Music:** your chosen track/file and permission to use it, or remove music.
8. **Contact preference:** main CTA, availability wording, services/collaboration
   types, and whether all five current social links should stay visible.

The current editable fields are in `src/profile.js`; images go under
`public/assets/`. Do not embed private tokens, credentials or confidential info.
