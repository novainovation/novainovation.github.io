# giahoai.bond — reverse-engineering findings

These are findings about the original reference and recovered baseline, not
current-version validation. The current Nova Inovation version has a restored
cabin, long-nose truck, transforming robot and setup/projects corner; see
`NOVA.md` and `../evidence/nova/`. `OPTIMUS.md` documents the superseded G1
intermediate version. Source provenance and reference Evidence below do not
attribute any of these new models to the original website.

## Scope and provenance

Target: **https://giahoai.bond/**, not PeachWeb. Acquired 2026-12-05.
The starting workspace was empty. This is a reconstruction of the publicly
delivered frontend, not a claim of access to private source or server code.
Original publicly accessible imagery, model, textures, CSS and executable client
behavior are preserved rather than approximated with a template.

Evidence files:

- `evidence/reference/index.html`: original HTTP HTML.
- `evidence/reference/index-CggbcQiE.js`: original delivered JavaScript.
- `evidence/reference/index-RVibnBSy.css`: original delivered CSS.
- `evidence/asset-inventory.json`: source URLs, local paths, byte sizes and SHA-256.
- `evidence/screenshots/`: original/local screenshots and visual comparisons.
- `evidence/measurements.json`: computed styles and geometry at tested viewports.
- `evidence/verification.json`: executable interaction test results.
- `evidence/production-verification.json`: the same suite against the production build.
- `evidence/geometry-comparison.json`: 14 reference/local geometry comparisons.
- `docs/VALIDATION.md`: final results, viewport coverage and reproduction instructions.

### REA / browser boundary

Tool discovery returned **no connected REA MCP tools** and MCP resource discovery
was empty. Installing the REA skill does not establish a connected MCP server.
The initial `npx -y rea-agents@6.7.0 doctor --client opencode --json` failed with
an npm cache `ENOENT`. A project-scoped installation recovered the launcher;
doctor then confirmed aligned OpenCode registration, but no active harness tool
connection. **A direct stdio MCP client successfully connected to the real REA
server** using `scripts/rea.mjs`, discovered its actual schemas, and executed
`capture_browser_scenario`. No user MCP configuration was modified.

**REA runtime Evidence:**
`ev_3d50e7bd196eebe829586a6e6bedac725235b92b04611f8872755deea14d168c`
in `evidence/rea/reference-scenario.json`. All 10 declared actions completed,
including loader completion, Gaming, walking, Aurora cape, Stack and Connect.
The retained capture includes network, console, WebSocket events, final screenshot,
DOM and accessibility. Completeness reports no missing/truncated capture sections.
Limitations: no request initiator stacks, no wire-byte guarantee, host architecture
not observed, event receipt order is not causality, no native artifact identity.

Full-bundle REA static analysis hit its declared 180-second timeout and reported
Windows Job Object cleanup deadline failure. The reported worker PID 3692 was
subsequently confirmed absent. This is retained in `evidence/rea/static-summary.json`
and is **not** presented as a completed static analysis. Native decompilers are not
required for this browser target. Readable source recovery instead used local
AST parsing of the acquired script, with source-range provenance and executable
browser verification. The ranges are Babel's UTF-16 source offsets, start-inclusive
and end-exclusive, not byte offsets. Browser tools and Playwright evidence are identified
separately and are not mislabeled as REA Evidence.

After the harness restart, the native REA MCP namespace also became connected.
`binary_session` confirmed REA 6.7.0, 207 tools, no open native target and no pending
cleanup. No duplicate runtime scenario or full-bundle analysis was started.

## Architecture observed

- Static HTML shell; JavaScript renders four sections. No React evidence.
- **Three.js r170** renders two independent canvases: the Lamborghini stage and
  articulated Minecraft character.
- **GSAP + ScrollTrigger** synchronize section navigation and scroll updates.
- **Lenis** supplies desktop smooth scrolling (1.12 s). Touch uses native scrolling.
- WebGL stage is fixed, not a pinned DOM section or a horizontal gallery.
- Stage contains a GLB Aventador, EXR environment, textured scrolling road,
  generated roadside scenery, lights, particles, speed streaks and exhaust shaders.
- Font families: Inter 400–700 and JetBrains Mono 400–600.
- External live service: Lanyard Discord presence WebSocket.
- View count is **localStorage simulation**, not a server-side analytics API:
  minimum 1280, +1 on load, then +1 every 45 s.

## Content, in actual order

1. **Identity**: Hwight; Phan Gia Hoài · Dev & Owner; “no love, no problem.”;
   online badge; The Command Line Discord CTA; GitHub, Facebook, copy Discord.
2. **Gaming & Community**: interactive slim-model HwightVN Minecraft skin;
   Stand, Walk, 360°, Cape; eight original capes and Off. McTiers rank #11,360,
   17 points, AS. Six PvP tier cells. Animated Discord server GIF; 500+ members;
   Security and Tickets rows; NameMC and Join links.
3. **Stack & Skills**: four AI joke bars; six language/technology bars; three
   selected-work rows. Preserve exact names, percentages, captions and URLs.
4. **Connect**: animated SVG signature; Views, TCL, Builds, rank stats; six contact
   cards including copy Discord UID.

Global: slim floating glass nav, audio toggle, HUD hide/show, fixed telemetry footer,
ICT clock, toast, spider/katana loader and landscape orientation gate.

## Visual design

Dark monochrome frosted glass, not a colorful landing page. Base background #050507;
foreground #f8f8fa; muted #a1a1aa; labels #71717a; white/gray accents. Glass uses
multi-stop translucent gradients, backdrop blur, light borders and inset highlights.
Large radius 22px; medium 15px; small 11px. CSS easing is cubic-bezier(.22,1,.36,1).
The scene behind translucent cards remains a live animated 3D scene.

Geometry is viewport-dependent and measured in the machine-readable evidence.
Do not treat the reference's source comments about sizes as computed measurements.

## Mobile behavior (important)

The actual site deliberately displays **“Xoay ngang điện thoại”** in portrait on
small coarse-pointer/touch devices. A fullscreen/landscape request button falls
back to manual rotation guidance where browser APIs are unsupported. The rebuilt
site retains this gate instead of inventing a portrait redesign. Landscape uses
the original responsive CSS and lower-cost rendering settings.

## Implementation strategy

Retain and recover the delivered frontend's executable behavior. Split readable
application code from its shipped third-party engines without changing animation
math, shaders or model materials. Localize all asset/font paths. Use Vite for
development/build and Playwright for repeatable viewport/interaction verification.
No remote iframe, reverse proxy, stock images or substitute car model is used.

## Rights

Public accessibility does not establish redistribution rights. Downloaded assets
and recovered code retain their original ownership and upstream license terms.
Use this local reconstruction only with appropriate permission; it does not grant
rights to Hwight branding, music, model, imagery or original application code.
