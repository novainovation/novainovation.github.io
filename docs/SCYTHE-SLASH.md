# Scythe Slash entry

The active entry is now a small Canvas2D adapter, not the old solid 3D weapon.
The supplied Koenigsegg, its GLB and the black–red cabin are unchanged.

## Reference and evidence

- Target: https://fens.lol/dashboard/effects → Entry → **Scythe Slash**.
- Inspected 2026-12-07. The tile is Premium-locked for selection, but its ASCII
  thumbnail is publicly visible. No switch, effect selection, save, account or
  entitlement state was changed. No credentials were acquired or copied.
- Public HTML and scripts were fetched without cookies. Acquisition URLs,
  byte counts and SHA-256 hashes: `evidence/rea/fens-public/manifest.json`.
- REA 6.7.0 static parent Evidence:
  `ev_03533e89ec1d712a4fdd6192798936dc48529748916f208fe64218a96837f1eb`.
  Summary: `evidence/rea/fens-static-summary.json`; complete exported record:
  `evidence/rea/static-complete-bundle.json`.
- Selected files: `3904-ae69ebe55e7dbfff.js` maps `crescent` to Scythe Slash;
  `8383-004f8eee1cf29bca.js`, Webpack module 2059, contains the glyph artwork
  and motion; module 6151 supplies idle/reveal scheduling.
- These two selected files parsed without failures. The wider application and
  semantic graph have partial coverage; no claim of complete fens analysis.
- REA's independent Chrome navigation was redirected to loopback and failed.
  That failed scenario is retained, not represented as a successful capture.

### Observed vs inferred

**Observed in the dashboard:** black canvas, monochrome hooked scythe made from
small ASCII glyphs, Premium badge; a screenshot of the public tile is retained.

**Recovered static parameters:** artwork 506×414, grip (89,337), tip (480,176),
monospace glyph ramp ` .:-=+*ox#%@`, 4.4–6 CSS-pixel glyph cells, 2400ms reveal,
wind-up through 16%, swing through 50%, diagonal tear beginning at 28%, expansion
after 56%, weapon fade from 58–84%, and near-complete opening at 96%.
The diagonal tear angle is 0.86 radians; the blade trail/tear rim includes subdued
violet glyphs while the idle weapon remains gray/white.

**Not observed:** the original unlocked full-screen click/reveal in fens.
Motion in the local review is an implementation of the recovered parameters,
not a recording of an entitled fens runtime. No pixel-perfect full-screen match
or ownership/redistribution permission is asserted. A legitimate unlocked
preview is needed to validate that final comparison.

## Integration

- `src/rift-intro.js`: existing `setProgress`, `setModelReady`, click, Enter,
  Space, Escape/skip, orientation/visibility pause, one-shot `onEnter`, cleanup.
- `src/scythe-slash.js`: local glyph atlas, grayscale silhouette sampling,
  tip trail, destination-out tear and glyph rim. No remote code at runtime.
- `src/scythe-slash-math.js`: deterministic, testable layout and timeline.
- `src/legacy-rift-intro.js`, `src/dark-scythe.js`, `src/scythe-math.js` retain
  the superseded 3D work; the active entry does not import them.
- Reduced motion draws a still, then enters immediately on click/keyboard.
  Without Canvas2D, a static SVG and the same controls remain usable.
- The main car renderer retains its single prepared cabin frame under the entry
  and only resumes its animation after the entry completes.

## Rights and publishing

This adapts a third-party visual design, not original Nova artwork. No
redistribution license was found in the inspected public artifacts. Public
JavaScript delivery and a Premium subscription do not by themselves grant
redistribution rights. Confirm permission before deploying this adaptation;
the inspection does not unlock or modify the fens service. Raw downloaded
bundles and account data must not be copied into the deployed website.

## Local validation

```powershell
npm test
npm run build
npm run scythe:build
npm run scythe:preview
npm run scythe:review
# Main preview on 5192, never the unrelated project on 5173:
npm run test:browser
```

Preview: `http://127.0.0.1:5191/scythe-review.html?live=1`.

Latest local results: **36/36 unit tests**, **37/37 production portfolio checks**,
**10/10 isolated entry checks**, **14 desktop/touch/reduced-motion captures**,
main and entry-review builds successful. No captured console/page/HTTP errors.
Reports: `evidence/scythe-slash/review.json`, `main-verification.json`, `gallery.html`.
The cabin module, supplied-model adapter and GLB hashes match the prior deployed
source exactly (`preserved-vehicle.json`). This change has not been deployed.
