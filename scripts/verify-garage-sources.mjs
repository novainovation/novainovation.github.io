/** Optional provenance check: requires the four original Downloads ZIPs and the
 * extracted conversion inputs. Reads them without rewriting any original file. */
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {homedir} from 'node:os';
import {unzipSync} from 'three/examples/jsm/libs/fflate.module.js';

const downloads=process.env.GARAGE_DOWNLOAD_DIR||path.join(homedir(),'Downloads');
const imports=process.env.GARAGE_IMPORT_DIR||path.join(homedir(),'AppData/Local/Temp/opencode/vehicle-imports');
const preparation=JSON.parse(await readFile('evidence/garage-collection/asset-preparation.json','utf8'));
const conversion=JSON.parse(await readFile(path.join(imports,'lamborghini/converted/conversion.json'),'utf8'));
const archives={
  'ferrari-laferrari':'ferrari-laferrari-wwwvecarzcom.zip',
  'lamborghini-aventador':'lamborghini-aventador.zip',
  'apollo-project-evo':'2022-apollo-project-evo.zip',
  'bmw-m4-widebody':'bmw-m4-widebody-wwwvecarzcom.zip',
};
const digest=bytes=>({bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
const records=[];
for(const record of preparation.records){
  const archiveName=archives[record.id],archiveBytes=await readFile(path.join(downloads,archiveName));
  const original=record.id==='lamborghini-aventador'?'lamborghini/source/Lamborghini.blend':record.source;
  const expected=record.id==='lamborghini-aventador'?conversion.sourceSha256:record.before.sha256;
  const entries=unzipSync(archiveBytes,{filter:file=>/\.(glb|blend)$/i.test(file.name)});
  const entry=Object.keys(entries).find(name=>path.posix.basename(name.replaceAll('\\','/'))===path.basename(original));
  assert.ok(entry,`${archiveName}: ${original} missing`);
  const source=digest(await readFile(path.join(imports,original))),archived=digest(entries[entry]);
  assert.equal(source.sha256,expected);assert.equal(archived.sha256,expected);
  const preparationInput=digest(await readFile(path.join(imports,record.source)));assert.equal(preparationInput.sha256,record.before.sha256);
  const runtime=digest(await readFile(`public${record.asset}`));assert.equal(runtime.sha256,record.after.sha256);
  records.push({id:record.id,archive:{file:archiveName,...digest(archiveBytes)},entry,
    source:{file:original,...source,matchesArchive:true,unchangedFromRecordedInput:true},
    preparationInput:{file:record.source,...preparationInput,unchanged:true},runtime:{asset:record.asset,...runtime,matchesPreparation:true}});
  console.log(`Verified original ZIP entry, preparation input and runtime derivative: ${record.id}`);
}
const jesko=[];
for(const [role,file,expected]of [
  ['original-blend',path.join(downloads,'Koenigsegg_alterado.blend'),'b413c53d4b6e35f96d2093250a4fe816609197426ab203779cf1e941e6e92513'],
  ['runtime-glb','public/assets/3d/koenigsegg-supplied/koenigsegg.glb','68c36abf8a9a06658fbd0bfc4390d37aae9fa29db997fdd7c634f0def6fc9b15'],
]){
  const value=digest(await readFile(file));assert.equal(value.sha256,expected);jesko.push({role,file:path.basename(file),...value,unchanged:true});
}
await mkdir('evidence/garage-collection',{recursive:true});
await writeFile('evidence/garage-collection/source-integrity.json',JSON.stringify({checkedAt:new Date().toISOString(),complete:true,
  method:'SHA-256 comparison of original archive entries, recorded preparation inputs and runtime derivatives; no original file is written',
  records,jesko,lamborghiniConversion:conversion},null,2));
console.log('Jesko Blender/GLB unchanged; provenance report saved.');
