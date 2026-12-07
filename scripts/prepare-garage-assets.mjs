/** Reproducible, non-destructive derivatives of the four supplied ZIP assets.
 * Install build-only tools outside this project; see docs/GARAGE-COLLECTION.md.
 * GARAGE_IMPORT_DIR points to extracted ZIPs; GARAGE_TOOLS_DIR to npm tools. */
import {createRequire} from 'node:module';
import {readFile,writeFile,mkdir,rename} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {homedir} from 'node:os';

const temp=path.join(homedir(),'AppData/Local/Temp/opencode');
const imports=process.env.GARAGE_IMPORT_DIR||path.join(temp,'vehicle-imports');
const tools=process.env.GARAGE_TOOLS_DIR||path.join(temp,'nova-garage-tools');
const require=createRequire(path.join(tools,'package.json'));
const {NodeIO}=require('@gltf-transform/core');
const coreVersion=JSON.parse(await readFile(path.join(tools,'node_modules/@gltf-transform/core/package.json'),'utf8')).version;
const {ALL_EXTENSIONS}=require('@gltf-transform/extensions');
const {dedup,weld,simplify,textureCompress,prune}=require('@gltf-transform/functions');
const sharp=require('sharp');
const {MeshoptSimplifier}=require('meshoptimizer');
await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const assets=[
  {id:'ferrari-laferrari',source:'ferrari/source/ferrari_laferrari.glb',file:'ferrari-laferrari.glb',ratio:.60},
  {id:'lamborghini-aventador',source:'lamborghini/converted/aventador.glb',file:'aventador.glb',ratio:.50},
  {id:'apollo-project-evo',source:'apollo/source/2022 Apollo Project Evo.glb',file:'apollo-project-evo.glb',ratio:.80},
  {id:'bmw-m4-widebody',source:'bmw/source/bmw_m4_modified_widebody_knitro_builds.glb',file:'bmw-m4-widebody.glb',ratio:.60},
];
function glbInfo(bytes){
  const json=JSON.parse(Buffer.from(bytes).subarray(20,20+Buffer.from(bytes).readUInt32LE(12)).toString().trim());
  return {bytes:bytes.length,sha256:hash(bytes),triangles:json.meshes.reduce((s,m)=>s+m.primitives.reduce((sum,p)=>sum+json.accessors[p.indices??p.attributes.POSITION].count/3,0),0),
    meshes:json.meshes.length,materials:json.materials?.length||0,images:json.images?.length||0,sourceMetadata:json.asset.extras||null,
    extensionsRequired:json.extensionsRequired||[]};
}
const records=[];
for(const asset of assets){
  const source=path.join(imports,asset.source),bytes=await readFile(source),before=glbInfo(bytes);
  const document=await io.read(source);
  await document.transform(dedup(),weld(),simplify({simplifier:MeshoptSimplifier,ratio:asset.ratio,error:.0001}),
    textureCompress({encoder:sharp,targetFormat:'webp',resize:[1024,1024],quality:90}),prune());
  const output=await io.writeBinary(document),after=glbInfo(output);
  const directory=path.join('public/assets/3d',asset.id);await mkdir(directory,{recursive:true});
  const staging=path.join(imports,`${asset.id}-optimized.glb`);await writeFile(staging,output);
  // Atomic replacement keeps large partially written GLBs out of the dev server.
  const pending=path.join(directory,`${asset.file}.pending`);await writeFile(pending,output);await rename(pending,path.join(directory,asset.file));
  if(hash(await readFile(source))!==before.sha256)throw new Error('Source was modified');
  records.push({id:asset.id,source:asset.source,sourceUnchanged:true,before,after,
    derivative:{simplifyRatio:asset.ratio,maxRelativeError:.0001,maxTextureSize:1024,imageFormat:'webp',quality:90},asset:`/assets/3d/${asset.id}/${asset.file}`});
  console.log(`${asset.id}: ${(before.bytes/1e6).toFixed(2)} → ${(after.bytes/1e6).toFixed(2)} MB; ${before.triangles} → ${after.triangles} triangles`);
}
await mkdir('evidence/garage-collection',{recursive:true});
await writeFile('evidence/garage-collection/asset-preparation.json',JSON.stringify({tools:{core:coreVersion,sharp:sharp.versions},records},null,2));
