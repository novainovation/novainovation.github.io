# Local asset inventory

Original assets downloaded from the public reference. Digests are in `evidence/asset-inventory.json`.
The original Lamborghini GLB and its seven embedded textures are archived, not loaded by the current portfolio. The supplied scythe video is a reference only, not application playback.
The cinematic car is the user-confirmed Koenigsegg Jesko, supplied as `Koenigsegg_alterado.blend` and converted to `public/assets/3d/koenigsegg-supplied/koenigsegg.glb`. Its original Blender/GLB hashes remain unchanged; conversion details are in `evidence/koenigsegg-import/`.
After intro entry, Garage prepares Ferrari LaFerrari, Lamborghini Aventador, Apollo Project Evo and BMW M4 Widebody from the four supplied ZIPs. Five resident routes/cars share one renderer; inactive assemblies are not rendered. The Aventador comes from the ZIP’s `Lamborghini.blend`, not the archived reference model. Optimized runtime derivatives, embedded attributions and source-integrity evidence are documented in `docs/GARAGE-COLLECTION.md` and `evidence/garage-collection/`.
The active ASCII Scythe Slash in `src/scythe-slash.js` adapts the public fens.lol crescent effect; its provenance and reuse limits are in `docs/SCYTHE-SLASH.md`. The earlier 3D scythe and `src/setup-viewer.js` are retained but inactive. All five Garage vehicles share the existing scene/renderer.
The official monochrome Koenigsegg shield is cached at `public/assets/brands/koenigsegg-shield.png`; its official source URL and digest are in `evidence/cabin-refinement/logo-source.json`. Public availability does not establish a redistribution license. Other new cabin surface maps are locally generated canvas textures.
Current literal asset paths and SHA-256 digests are listed in `evidence/jesko/asset-inventory.json`; the table below preserves the original reference inventory.
Road textures and EXR lighting are still used. SVG UI icons remain inline. The active vehicle uses a small central sports-car exhaust effect, not diesel-stack haze. Historical unused modules are included in the conservative literal-path scan.
Public access does not grant redistribution rights; see `THIRD_PARTY_NOTICES.md`.

| Local file | Bytes | Original reference usage |
|---|---:|---|
| `public/assets/3d/lamborghini/asphalt-albedo.png` | 188273 | Fixed Lamborghini WebGL stage (all sections) |
| `public/assets/3d/lamborghini/asphalt-normal.png` | 691563 | Fixed Lamborghini WebGL stage (all sections) |
| `public/assets/3d/lamborghini/asphalt-roughness.png` | 217367 | Fixed Lamborghini WebGL stage (all sections) |
| `public/assets/3d/lamborghini/model.glb` | 13040168 | Fixed Lamborghini WebGL stage (all sections) |
| `public/assets/3d/lamborghini/royal_esplanade_1k.exr` | 1614252 | Fixed Lamborghini WebGL stage (all sections) |
| `public/assets/audio/music.mp3` | 2424491 | Global audio control |
| `public/assets/fonts/tDbY2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8-qxjPQ.ttf` | 112204 | Inter / JetBrains Mono typography |
| `public/assets/fonts/tDbY2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8FqtjPQ.ttf` | 112160 | Inter / JetBrains Mono typography |
| `public/assets/fonts/tDbY2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKxjPQ.ttf` | 112172 | Inter / JetBrains Mono typography |
| `public/assets/fonts/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuFuYMZg.ttf` | 326468 | Inter / JetBrains Mono typography |
| `public/assets/fonts/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuGKYMZg.ttf` | 326048 | Inter / JetBrains Mono typography |
| `public/assets/fonts/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuI6fMZg.ttf` | 325304 | Inter / JetBrains Mono typography |
| `public/assets/fonts/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfMZg.ttf` | 324820 | Inter / JetBrains Mono typography |
| `public/assets/icons/favicon.svg` | 409 | Brand / metadata |
| `public/assets/images/avatar-discord-full.png` | 74125 | Brand / metadata |
| `public/assets/images/capes/aurora.png` | 638 | 02 Gaming & Community |
| `public/assets/images/capes/common.png` | 593 | 02 Gaming & Community |
| `public/assets/images/capes/copper.png` | 783 | 02 Gaming & Community |
| `public/assets/images/capes/hero.png` | 496 | 02 Gaming & Community |
| `public/assets/images/capes/home.png` | 361 | 02 Gaming & Community |
| `public/assets/images/capes/migrator.png` | 614 | 02 Gaming & Community |
| `public/assets/images/capes/pan.png` | 645 | 02 Gaming & Community |
| `public/assets/images/capes/twisted.png` | 497 | 02 Gaming & Community |
| `public/assets/images/mctiers/mctiers-card.png` | 100433 | 02 Gaming & Community |
| `public/assets/images/minecraft/hwightvn-face.png` | 623 | 02 Gaming & Community |
| `public/assets/images/minecraft/hwightvn-mctier-bust.png` | 10545 | 02 Gaming & Community |
| `public/assets/images/minecraft/hwightvn-skin.png` | 1435 | 02 Gaming & Community |
| `public/assets/images/server-icon.gif` | 11011916 | 02 Gaming & Community |
| `public/assets/images/spider-logo.png` | 36086 | Katana/spider loading sequence |
| `public/assets/icons/og-image.svg` | 512 | Social preview metadata |

Verified 30 archived assets and 21 current literal asset paths; 0 errors.