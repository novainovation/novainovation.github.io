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

The dark-scythe geometry in `src/dark-scythe.js`, shared cut math and entrance
implementation in `src/rift-intro.js` are locally authored. The supplied video is
a visual reference only, not shipped application video. Clear optical-glass
styling is inspired by the user-supplied zolph.netlify.app reference. The earlier fens.lol/nt reference
was inspected as public HTML/chunks for the interaction concept, not copied as
runtime source or assets. Static inspection notes are retained in
`evidence/nova-cinema/reference/fens-entry.json`; no reference runtime capture is
claimed. Industrial skyline/contact-shadow elements are locally authored in
`src/cinematic-world.js`.

The interactive desk in `src/setup-viewer.js` is a locally authored concept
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

The active main-site car and third atelier option were supplied by the user as
`Koenigsegg_alterado.blend`, converted locally into
`public/assets/3d/koenigsegg-supplied/koenigsegg.glb`. Main-site loading/rigging uses
`src/supplied-koenigsegg.js` and the existing vendor engine, not a second engine.
It is **not** claimed as locally authored geometry, factory CAD or an officially
licensed Koenigsegg asset. Author and redistribution license are unverified;
user-supplied access does not independently establish public-distribution rights.
The original file remains unchanged. Conversion details and source/export hashes
are in `evidence/koenigsegg-import/`. Blender is a local conversion tool, not a
shipped website runtime dependency.

`src/luxury-cabin.js` adds locally authored trim, stitching, screens, lighting and
fit logic to that supplied model. Upholstery overlays reuse the source seats and
interior surfaces, so this does not claim authorship or new redistribution rights
over the underlying mesh. The original GLB/Blender files and exterior materials
remain unchanged; a separate cloned glass material is used for inside-only optics.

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
