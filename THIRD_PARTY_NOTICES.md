# Third-party and original-site notices

The reconstructed site contains code/resources publicly delivered by
https://giahoai.bond/ on 2026-12-05. Original ownership is retained. Public delivery
does not establish a redistribution license. This project grants no rights to
Hwight's branding, profile content, custom application code, Lamborghini model,
textures, music, Minecraft skin/capes or imagery. Obtain permission before use
beyond the authorized local reconstruction.

The superseded long-nose truck, cabin and transforming robot in
`src/optimus-longnose.js` and `src/detailed-cabin.js` are locally authored, stylized live-action-era-inspired
fan art, not a downloaded or official movie/Hasbro/Takara Tomy asset. The earlier
G1 cab-over constructor remains in `src/optimus-truck.js` as historical code.
Optimus Prime, Transformers and Autobot branding remain the property of their
respective rights holders; this customization implies no endorsement or license.
The original Lamborghini GLB is retained as historical material but no longer
requested by the running website.

The previous Jesko Absolut interpretation in `src/koenigsegg.js` is locally authored
procedural fan art, adapted from the local CCGT construction. No factory CAD,
licensed third-party Jesko mesh or claim of exact reproduction is included.
Koenigsegg and Jesko names/designs remain the property of their rights holders;
no endorsement is implied.

The superseded dark-scythe geometry in `src/dark-scythe.js`, shared cut math and entrance
implementation in `src/legacy-rift-intro.js` are locally authored. The supplied video is
a visual reference only, not shipped application video. Clear optical-glass
styling is inspired by the user-supplied zolph.netlify.app reference. The earlier fens.lol/nt reference
was inspected as public HTML/chunks for the interaction concept, not copied as
runtime source or assets. Static inspection notes are retained in
`evidence/nova-cinema/reference/fens-entry.json`; no reference runtime capture is
claimed. Industrial skyline/contact-shadow elements are locally authored in
`src/cinematic-world.js`.

The replacement ASCII Scythe Slash artwork/motion in `src/scythe-slash.js` and
`src/scythe-slash-math.js` adapts the publicly served fens.lol `crescent` effect,
inspected on 2026-12-07 with REA. The lifecycle adapter is local code; the visual
design is not claimed as original Nova artwork. Public delivery of JavaScript
does not grant a redistribution license or Premium entitlement. No license for
the fens effect was identified. Obtain the relevant rights before public reuse;
see `docs/SCYTHE-SLASH.md`. No fens account settings, entitlement checks, backend,
React application or downloaded bundles are shipped as runtime dependencies.

The inactive interactive desk in `src/setup-viewer.js` is a locally authored concept
illustration, not a factual representation of Nova Inovation's hardware. Visible
previous-owner identity, Minecraft content, server/skill claims and old loader
images have been replaced. Archived assets, source provenance and historical
reports remain for attribution; replacing the identity does not transfer any
rights to the underlying recovered code, fonts, lighting/textures or music.

Shipped engine evidence identifies:

The separate vehicle atelier (`src/vehicle-lab/`) uses the official npm `three`
package pinned to r170 plus its MIT-licensed addons (OrbitControls, GLTFLoader, GLTFExporter,
RoundedBoxGeometry, RoomEnvironment and geometry utilities). Its car geometry,
materials, canvas displays and showroom for the two procedural cars are locally authored modelling studies;
the existing portfolio is not switched to this package or to these new models.

The main cinematic Jesko and third atelier option were supplied by the user as
`Koenigsegg_alterado.blend`, converted locally into
`public/assets/3d/koenigsegg-supplied/koenigsegg.glb`. Main-site loading/rigging uses
`src/supplied-koenigsegg.js` and the existing vendor engine, not a second engine.
It is **not** claimed as locally authored geometry, factory CAD or an officially
licensed Koenigsegg asset. Author and redistribution license are unverified;
user-supplied access does not independently establish public-distribution rights.
The original file remains unchanged. Conversion details and source/export hashes
are in `evidence/koenigsegg-import/`. Blender is a local conversion tool, not a
shipped website runtime dependency.

## Four additional user-supplied Garage models

The Garage uses optimized derivatives of the actual four supplied ZIPs, not the
archived giahoai Lamborghini and not substituted procedural cars. The original
ZIPs, source GLBs and Blender file remain unchanged. Conversion/preparation
digests and retained metadata are in `evidence/garage-collection/`; implementation
and derivative settings are in `docs/GARAGE-COLLECTION.md`.

- **Ferrari LaFerrari** — supplied as `ferrari-laferrari-wwwvecarzcom.zip`.
  Embedded title: “Ferrari laferrari”; author: **SC**
  (https://sketchfab.com/srineshchethiya). Embedded source:
  https://sketchfab.com/3d-models/ferrari-laferrari-f75b682bb0de4a14b3b6c1f52862ca48 .
  The file declares **CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/).
- **BMW M4 Widebody** — supplied as `bmw-m4-widebody-wwwvecarzcom.zip`.
  Embedded title: “BMW M4 Modified Widebody @knitro_builds”; author:
  **knitro_builds** (https://sketchfab.com/knitro_builds). Embedded source:
  https://sketchfab.com/3d-models/bmw-m4-modified-widebody-knitro-builds-6e325ec23a0f41c08366472b34b8f8c8 .
  The file declares **CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/).
- **Lamborghini Aventador** — supplied as `lamborghini-aventador.zip` containing
  `Lamborghini.blend`, converted locally with Blender 4.5.17 LTS and script
  auto-execution disabled. Author and redistribution license are unverified.
- **Apollo Project Evo** — supplied as `2022-apollo-project-evo.zip`, containing
  `2022 Apollo Project Evo.glb`. Author and redistribution license are unverified.

Ferrari/BMW attribution above reproduces embedded metadata; its accuracy and the
licensor's authority were not independently verified. Changes: bounded mesh
simplification, texture resizing/WebP encoding, deduplication and normalized
runtime placement. Ferrari's runtime wrapper reverses its source −Z heading.
Four-wheel motion rigs use copied, normalized source surfaces. These changes
do not establish new rights over the underlying models, logos or designs.

`src/aventador-cabin.js` and `src/garage-cabin.js` add locally authored black/crimson seats, trim,
dashboard, controls, enclosure and decorative screen artwork, with a roof lining
fitted from source surface copies. It is an artistic build, not factory CAD,
official manufacturer software or a certified interior reconstruction. Source
glass materials are retained and restored; optical clones are disposable.
`src/garage-cabin-source.js` also creates runtime index/posed copies to replace
reviewed interior triangles while retaining mixed-mesh canopy/exterior portions.
Original files/attributes remain unchanged, with original visibility restored on
disposal. These fitted copies do not confer new rights over the source assets.
Ferrari, Lamborghini, Apollo, BMW and their marks/designs remain the property of
their rights holders; no endorsement or additional trademark license is implied.
Resolve unverified redistribution rights before public distribution.

`src/luxury-cabin.js` adds locally authored trim, stitching, screens, lighting and
fit logic to that supplied model. Upholstery overlays reuse the source seats and
interior surfaces, so this does not claim authorship or new redistribution rights
over the underlying mesh. The original GLB/Blender files and exterior materials
remain unchanged; separate cloned glass materials are used for interior and
exterior optics. The clear exterior clone stays active during scrolling and at
rest; the source material is restored on disposal, not on scroll-end.
Surface-detail maps in `src/cabin-surfaces.js` are locally generated textures.
`src/cabin-dashboard.js` and `src/fitted-headlights.js` also copy/fit source
surfaces for instruments, badges and projector emission; this does not create
new authorship or distribution rights over those supplied surfaces. Source
buffers/materials remain unmodified. The centre-display graphic is decorative
local artwork, not live navigation or a claimed replica of factory software.

The monochrome shield in `public/assets/brands/koenigsegg-shield.png` was obtained
from Koenigsegg's official public website:
https://www.koenigsegg.com/themes/custom/koenigsegg/favicon-shield.png .
The cabin renders a monochrome treatment of that shield; it is not a guessed
redesign. Source URL, size and digest are recorded in
`evidence/cabin-refinement/logo-source.json`. The mark remains Koenigsegg's
property. Public availability does not grant a redistribution license, endorsement
or permission to use the mark commercially.

Project descriptions in `src/profile.js` refer to public listings on the
user-confirmed https://leno-cloud.vercel.app website. Its claims about platforms,
plugin/theme counts and capabilities are attributed, not independently verified.
No Leno tool binaries, private accounts or credentials were downloaded or run.

- Three.js r170 (MIT): https://github.com/mrdoob/three.js/blob/r170/LICENSE
- GSAP / ScrollTrigger: source license comments preserved in
  `src/vendor/animation.js`; https://gsap.com/standard-license .
- Lenis: https://github.com/darkroomengineering/lenis (MIT).
- fflate: bundled in the Three.js EXR loader; MIT, original source notice retained;
  https://github.com/101arrowz/fflate/blob/master/LICENSE .
- Inter: SIL Open Font License; https://github.com/rsms/inter/blob/master/LICENSE.txt .
- JetBrains Mono: SIL Open Font License;
  https://github.com/JetBrains/JetBrainsMono/blob/master/OFL.txt .

Actual source comments and upstream license conditions take precedence over this
identification summary. Build/test/analysis tools are development dependencies and
are not shipped as website runtime services.
