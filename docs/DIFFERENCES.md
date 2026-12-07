# Remaining differences and verification boundaries

**Historical comparison scope:** the results below are the preserved original
Lamborghini baseline, not fidelity scores for the current website. Nova Inovation
now has a restored cabin, locally authored long-nose truck/robot transformation,
scroll-driven gait, six chapters and a setup/projects corner. See `NOVA.md` and
`../evidence/nova/`. `OPTIMUS.md` and `../evidence/optimus/` describe the
superseded square G1 intermediate version only.

## Deliberate implementation differences

- Original client bundle is separated into readable recovered modules. This is not
  the original authoring source, and reconstructed local names/module boundaries
  must not be mistaken for privately recovered source maps.
- Assets are organized under `/assets/images`, `/assets/3d`, `/assets/audio`,
  `/assets/icons` and `/assets/fonts`. All original runtime references are rewritten.
- Fonts are downloaded locally instead of depending on Google Fonts availability.
- Vite development/build tooling and optional Playwright/REA verification are added.
- No intentional layout, section, camera, shader, model or interaction simplification.

## Dynamic differences that prevent literal frame-by-frame pixel equality

- Procedural scenery/particles use randomness and elapsed time, as in the original.
- Screenshot capture timestamps, shader noise, road travel, vehicle sway, GIF frame,
  Minecraft idle phase and signature glint are not synchronized between live pages.
- Original adaptive rendering changes DPR according to measured frame cost and
  touch capability. Different hardware/browser load produces different sharpness.
- ICT clock, localStorage view counters and Discord presence can naturally differ.
- Font rendering can vary with operating system/Chromium version; live reference
  font availability depends on Google's CDN while the local build is self-contained.

Live pixel-diff percentages therefore are **not visual accuracy percentages**.
The separate UI isolation captures hide animated layers and disable glass backdrop
filtering in both pages to isolate typography/geometry; those are labeled test
captures, not claimed to be the normal site appearance.

### Verified screenshot results

The retained run includes 22 matching original/local viewport-and-scroll states:
three desktop sizes (1920×1080, 1440×900, 1366×768), portrait gates at 390×844 and
375×812, and touch landscape at 844×390. Every desktop/landscape set includes
Profile, Gaming, Stack, Connect and the final scroll offset.

At 1440×900, isolated-UI differing pixels above pixelmatch's .15 threshold were
0% for Profile, Stack, Connect and Outro, and 0.002% for Gaming. Live hero differences
were 0.264–0.343% across the three desktop sizes. Live Gaming differences were
7.573–8.899%, dominated by animated road/scenery, model pose, wheel rotation and
surface lighting at different timestamps. These numbers are bounded test results,
not a claim of universal or frame-synchronized pixel identity.

Portrait comparisons still contain the continuously rotating phone icon, and
landscape audio state can differ due to autoplay permission and prior interaction;
the latter changes the nav pill's width because the original displays audio bars
only while actually playing. Neither is a layout replacement.

Geometry checks also passed for all 14 reference/local state pairs across the five
requested resolutions: section offsets/heights matched exactly, and the selected
elements had no differences in the tested style properties or bounds exceeding
0.51 CSS px. This is a bounded DOM comparison, not a comparison of every rendered
pixel. The interaction suite passed 22/22 on both development and production.
See `docs/VALIDATION.md` for the complete coverage matrix.

## External / platform limitations

- Lanyard presence still requires network/WebSocket availability; the reference's
  fallback display remains ONLINE if the service is unavailable.
- Discord/GitHub/Facebook/NameMC/email links preserve their original destinations.
  Their external sites, account data and server internals are not cloned.
- Browser security/autoplay/fullscreen/orientation policy remains in force. There
  is no bypass of blocked audio, orientation locking or clipboard restrictions.
- Portrait's rotation gate is intentional reference behavior, not an unimplemented
  responsive layout. Landscape is tested separately.
- No backend is required or inferred. Reference view counts are locally simulated.

## REA boundary

Actual stdio MCP discovery and the complete successful 10-action runtime scenario
are retained. Full-bundle static REA analysis exceeded its declared time budget;
its failure/cleanup report is preserved, and is not represented as a successful
graph reconstruction. The reported worker was confirmed absent. Source provenance
(UTF-16 code-unit ranges), AST recovery and independent Playwright checks cover
separate claims.

See `evidence/verification.json`, `evidence/production-verification.json`,
`evidence/geometry-comparison.json`, `evidence/measurements.json` and
`evidence/visual-comparison.json` for actual test outcomes, not estimated fidelity.
