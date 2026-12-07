import { readFile, writeFile, access, mkdir, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const inventory=JSON.parse(await readFile('evidence/asset-inventory.json','utf8'));
await mkdir('evidence/jesko',{recursive:true});
let failures=0;
for (const asset of inventory) {
  if (!asset.available) {console.error(`Unavailable: ${asset.source}`);failures++;continue;}
  const bytes=await readFile('public'+asset.local);
  const digest=createHash('sha256').update(bytes).digest('hex');
  if(digest!==asset.sha256||bytes.length!==asset.bytes){console.error(`Mismatch: ${asset.local}`);failures++;}
}
// Also verify every literal runtime asset path, including template and HTML references.
const runtimePaths=new Set();
const runtimeFiles=['index.html',...(await readdir('src',{recursive:true})).filter(p=>/\.(js|css)$/.test(p)&&!p.startsWith('vendor')).map(p=>'src/'+p.replaceAll('\\','/'))];
for(const name of runtimeFiles) {
  const source=await readFile(name,'utf8');
  for (const match of source.matchAll(/\/assets\/[^"'<>`\s)]+/g)) {
    runtimePaths.add(match[0]);
    try{await access('public'+match[0]);}catch{console.error(`Missing ${match[0]} in ${name}`);failures++;}
  }
}
const runtimeInventory=[];
for(const local of [...runtimePaths].sort()){
  try{const bytes=await readFile('public'+local);runtimeInventory.push({local,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});}catch{}
}
await writeFile('evidence/jesko/asset-inventory.json',JSON.stringify(runtimeInventory,null,2));
await writeFile('docs/ASSETS.md',[
  '# Local asset inventory','',
  'Original assets downloaded from the public reference. Digests are in `evidence/asset-inventory.json`.',
   'The original Lamborghini GLB and its seven embedded textures are archived, not loaded by the current portfolio. The supplied scythe video is a reference only, not application playback.',
   'The active car is the user-supplied `Koenigsegg_alterado.blend`, converted to `public/assets/3d/koenigsegg-supplied/koenigsegg.glb` and loaded/rigged by `src/supplied-koenigsegg.js`. The source remains unchanged; conversion hashes and settings are in `evidence/koenigsegg-import/`.',
   'The shadow-scythe intro uses locally authored geometry in `src/dark-scythe.js` and `src/rift-intro.js`. The studio remains in `src/setup-viewer.js`. The previous procedural Jesko/cockpit in `src/koenigsegg.js` is retained but not loaded by the main site.',
  'Current literal asset paths and SHA-256 digests are listed in `evidence/jesko/asset-inventory.json`; the table below preserves the original reference inventory.',
  'Road textures and EXR lighting are still used. SVG UI icons remain inline. The active vehicle uses a small central sports-car exhaust effect, not diesel-stack haze. Historical unused modules are included in the conservative literal-path scan.',
  'Public access does not grant redistribution rights; see `THIRD_PARTY_NOTICES.md`.','',
  '| Local file | Bytes | Original reference usage |','|---|---:|---|',
  ...inventory.map(x=>`| \`public${x.local}\` | ${x.bytes??'unavailable'} | ${x.section??'Unavailable'} |`),
  '',`Verified ${inventory.length} archived assets and ${runtimeInventory.length} current literal asset paths; ${failures} errors.`,
].join('\n'));
console.log(`Verified ${inventory.length} archived assets and ${runtimeInventory.length} current literal asset paths; ${failures} errors.`);
if(failures) process.exitCode=1;
