import { readFile,writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const source='https://giahoai.bond/assets/og-image.svg';
const response=await fetch(source);
if(!response.ok) throw new Error(`Metadata asset ${response.status}`);
const bytes=Buffer.from(await response.arrayBuffer());
await writeFile('public/assets/icons/og-image.svg',bytes);
const inventory=JSON.parse(await readFile('evidence/asset-inventory.json','utf8'));
inventory.push({source,local:'/assets/icons/og-image.svg',bytes:bytes.length,available:true,
  sha256:createHash('sha256').update(bytes).digest('hex'),section:'Social preview metadata'});
await writeFile('evidence/asset-inventory.json',JSON.stringify(inventory,null,2));
const map=JSON.parse(await readFile('evidence/reference/asset-path-map.json','utf8'));
map['/assets/og-image.svg']='/assets/icons/og-image.svg';
await writeFile('evidence/reference/asset-path-map.json',JSON.stringify(map,null,2));
