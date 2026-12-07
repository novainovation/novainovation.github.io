# Historical baseline validation — 2026-12-05

**Scope:** this report predates the requested Optimus Prime customization. Its
results and comparison images describe the recovered Lamborghini baseline only.
For the current Jesko/five-car Garage version and new test outputs, see
`NOVA.md`, `GARAGE-COLLECTION.md` and `../evidence/garage-collection/`.
`OPTIMUS.md` and `../evidence/optimus/` cover
the superseded square G1 intermediate customization, not the current version.

Target: **https://giahoai.bond/**. Local development: `http://localhost:5173/`.
Production preview: `http://localhost:4173/`. Tests used installed Windows Chrome
through Playwright; mobile results use touch/viewport emulation, not physical
iOS/Android devices.

## Results

| Check | Result | Retained evidence |
|---|---|---|
| `npm run build` | Passed; deployable output in `dist/` | `vite.config.js`, `dist/` |
| `npm run assets:verify` | 30 assets, 0 errors | `evidence/asset-inventory.json` |
| Development interaction suite | 22 passed, 0 failed | `evidence/verification.json` |
| Production interaction suite | 22 passed, 0 failed | `evidence/production-verification.json` |
| Reference/local DOM comparisons | 14 pairs, no measured differences | `evidence/geometry-comparison.json`, `evidence/measurements.json` |
| Screenshot comparison | 22 paired states, plus 7 isolated-UI pairs | `evidence/comparison.html`, `evidence/visual-comparison.json` |
| REA browser scenario | All 10 declared actions completed | `evidence/rea/reference-scenario.json` |

The interaction suites cover section order/content, live WebGL geometry, social
links, clipboard/toasts, keyboard/button HUD controls, audio state, smooth
navigation, four Minecraft poses, eight capes and Off, drag input, reverse camera
scroll, ten skill bars, card pointer effects, Connect/signature replay, image
loading, local HTTP errors, asset/font hotlinks, and both portrait-to-landscape
transitions. The desktop interaction viewport is 1440×900. Passing input tests
does not establish frame timing or a physical-device performance guarantee.

## Viewport coverage

| CSS viewport | Live screenshot pairs | Geometry pairs | Interaction coverage |
|---|---:|---:|---|
| 1920×1080 | 5 | 4 | Layout and section states |
| 1440×900 | 5 | 4 | Full desktop suite, development and production |
| 1366×768 | 5 | 4 | Layout and section states |
| 390×844 | 1 | 1 | Original portrait gate, development and production |
| 375×812 | 1 | 1 | Original portrait gate, development and production |
| 844×390 | 5 | — | Rotation, navigation and pose control on both builds |
| 812×375 | — | — | Rotation, navigation and pose control on both builds |

Each set of five screenshots covers Profile, Gaming, Stack, Connect and Outro.
Each desktop geometry set covers the four sections. Additional isolated-UI pairs
cover the five 1440×900 states and the two portrait gates.

The geometry comparison samples 18 selectors from `scripts/browser-utils.mjs`.
It compares font family/size/weight/line-height, padding, gap, border radius,
max-width, display and position exactly, and x/y/width/height with a 0.51 CSS px
tolerance. Section offsets/heights are compared exactly. Other sampled style
fields remain in the measurements but are not asserted by this comparator.

## Screenshot interpretation and limitations

At 1440×900, isolated-UI differing pixels were 0% for Profile, Stack, Connect and
Outro, and 0.002% for Gaming, using pixelmatch threshold 0.15. These test captures
hide animated layers and disable backdrop filtering on both pages; they are not
the normal live appearance and do not prove universal pixel identity.

Live 3D scenery, road motion, shaders, GIFs, character phases, adaptive DPR, clock,
presence and autoplay-dependent audio are not synchronized. The portrait phone
icon also keeps rotating. See `docs/DIFFERENCES.md` for live diff ranges and
external-service boundaries.

REA full-bundle static analysis timed out after 180 seconds and reported a Windows
Job Object cleanup deadline failure; it did **not** complete. Its failure evidence
is retained. Later session inspection found no open target or pending cleanup.
Source recovery used a separate AST pipeline, with UTF-16 source ranges recorded
in `evidence/source-provenance.json`. Original private source is unknown.

## Reproduce

Keep `npm run dev` running, then run these suites sequentially:

```sh
npm run assets:verify
npm test
npm run test:geometry
npm run test:visual
```

Visual/geometry suites access the live reference and may observe later changes.
They overwrite their respective capture/measurement reports; preserve the current
evidence first if historical comparisons are needed. To regenerate only the HTML,
overlays and diffs from the retained screenshots, without recapturing either site:

```sh
node scripts/compare.mjs --report-only
```

For production, run `npm run build` and `npm run preview`, then in another
PowerShell terminal:

```powershell
$env:LOCAL_URL = 'http://localhost:4173/'
$env:VERIFICATION_FILE = 'evidence/production-verification.json'
npm test
```

`VERIFICATION_FILE` keeps development results separate. Clear these environment
variables or use a new terminal before returning to development tests.
