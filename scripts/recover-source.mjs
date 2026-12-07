import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { parse } from '@babel/parser';
import traverse from '@babel/traverse';
import generate from '@babel/generator';
import * as t from '@babel/types';
import { format } from 'prettier';

const sourceFile = 'evidence/reference/index-CggbcQiE.js';
const original = await readFile(sourceFile, 'utf8');
const paths = JSON.parse(await readFile('evidence/reference/asset-path-map.json', 'utf8'));
const ast = parse(original, {sourceType:'module'});
const boundaries = [
  ['vendor/animation.js', 0],
  ['ui.js', original.indexOf('const lo=')],
  ['vendor/three.js', original.indexOf('const Lc="170"')],
  ['exhaust.js', original.indexOf('const oh=')],
  ['scene.js', original.indexOf('const E4=')],
  ['minecraft.js', original.indexOf('const At=1/16')],
  ['effects.js', original.indexOf('const Vx=')],
  ['main.js', original.indexOf('ts.registerPlugin(me)')],
];
if (boundaries.some(([,start])=>start<0)) throw new Error('Reference bundle changed; inspect new module boundaries.');
const names = {
  lo:'profile', Fn:'socialIcons', _7:'tierIcons', n1:'skillIcons', oe:'escapeHtml', v7:'renderSections',
  oh:'exhaustPipes', Rx:'ExhaustVFX', Px:'createExhaustVFX', E4:'cameraLabels', b4:'paintPresets',
  Bl:'valueNoise', U1:'layeredNoise', Lx:'createLaneTexture', Ix:'createDashboardTexture',
  Dx:'createTrailTexture', Nx:'createLightTexture', Ux:'createGlowTexture',
  zx:'createHypercarStage', Hx:'createMinecraftViewer', Wx:'createAudio', Xx:'initCountUps',
  Yx:'createIntroFX', qx:'initSignature', $x:'initPresence', Kx:'createLoader', Zx:'initViewCounter',
  ey:'initClock', ty:'initSpotlights', Na:'updateActivePill', t3:'refreshReveals', ny:'initReveals',
  iy:'initCardEffects', ry:'updateTelemetry', uh:'showToast', sy:'selectCape', n3:'updateOrientationGate',
  i3:'updateScrollProgress', H4:'setActiveSection', to:'handleResize', y9:'setHudHidden',
  ts:'gsap', me:'ScrollTrigger', g7:'Lenis',
};
traverse(ast, { Program(p) { for (const [from,to] of Object.entries(names)) p.scope.rename(from,to); } });
const groupFor = start => boundaries.findLast(([,s])=>start>=s)[0];
const groups = new Map([...boundaries.map(([name])=>[name,[]]),['profile.js',[]]]);
const provenance = {};
for (const node of ast.program.body) {
  if (node.type==='VariableDeclaration' && node.declarations.some(d=>d.id.name==='profile')) {
    for (const d of node.declarations) {
      const name = d.id.name==='profile' ? 'profile.js':'ui.js';
      groups.get(name).push(t.variableDeclaration(node.kind,[d]));
      (provenance[name]??=[]).push([d.start,d.end]);
    }
  } else {
    const name=groupFor(node.start);
    groups.get(name).push(node);
    (provenance[name]??=[]).push([node.start,node.end]);
  }
}
const parsed = new Map();
const owners = new Map();
for (const [name,nodes] of groups) {
  let code=generate(t.file(t.program(nodes)),{comments:true}).code;
  for (const [from,to] of Object.entries(paths)) code=code.replaceAll(from,to);
  const tree=parse(code,{sourceType:'module'});
  traverse(tree,{Program(p){for (const nameOfBinding of Object.keys(p.scope.bindings)) owners.set(nameOfBinding,name);}});
  parsed.set(name,{code,tree,imports:new Map(),exports:new Set()});
}
for (const [name,record] of parsed) {
  traverse(record.tree,{ReferencedIdentifier(p){
    const id=p.node.name;
    if (p.scope.getBinding(id)) return;
    const owner=owners.get(id);
    if (!owner||owner===name) return;
    if (!record.imports.has(owner)) record.imports.set(owner,new Set());
    record.imports.get(owner).add(id);
    parsed.get(owner).exports.add(id);
  }});
}
for (const [name,record] of parsed) {
  const imports=[...record.imports].map(([owner,names])=>{
    let relative=path.posix.relative(path.posix.dirname(name),owner);
    if(!relative.startsWith('.')) relative='./'+relative;
    return `import { ${[...names].sort().join(', ')} } from '${relative}';`;
  }).join('\n');
  const exports=record.exports.size ? `\nexport {${[...record.exports].sort().join(', ')}};` : '';
  const header=`/**\n * Recovered from the public giahoai.bond frontend, 2026-12-05.\n * Original private source, local names and original module boundaries are unknown.\n * Behavior/math/shaders retained; module boundaries and descriptive names reconstructed.\n * See docs/FINDINGS.md and evidence/source-provenance.json.\n */\n`;
  const css=name==='main.js' ? `import './styles/fonts.css';\nimport './styles/site.css';\n` : '';
  const output=await format(header+imports+'\n'+css+record.code+exports,{parser:'babel'});
  await mkdir(path.dirname('src/'+name),{recursive:true});
  await writeFile('src/'+name,output);
  console.log(`${name}: ${output.length} chars, imports from ${record.imports.size} modules`);
}

const css = await readFile('evidence/reference/index-RVibnBSy.css','utf8');
await writeFile('src/styles/site.css',await format(css,{parser:'css'}));
let html=await readFile('evidence/reference/index.html','utf8');
html=html.replace(/  <link rel="preconnect"[^\n]+\n/g,'')
  .replace(/  <link href="https:\/\/fonts.googleapis.com[^\n]+\n/,'')
  .replace(/<script type="module" crossorigin src="[^"]+"><\/script>/,'<script type="module" src="/src/main.js"></script>')
  .replace(/  <link rel="stylesheet" crossorigin[^\n]+\n/,'');
for (const [from,to] of Object.entries(paths)) html=html.replaceAll(from,to);
await writeFile('index.html',await format(html,{parser:'html'}));
await writeFile('evidence/source-provenance.json',JSON.stringify({
  original:sourceFile,sha256:createHash('sha256').update(original).digest('hex'),
  method:'AST-aware renaming of top-level bindings, inferred module partition, lexical free-reference imports, Prettier formatting; no private source or sourcemaps available',
  offsetUnit:'UTF-16 code units',rangeConvention:'[start, end)',
  modules:provenance,renamedBindings:names,assetPathRewrites:paths,
},null,2));
