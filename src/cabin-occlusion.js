import {st as BufferAttribute} from './vendor/three.js';

// Reject an older bake if the tessellation or batch order changes.
export function occlusionLayout(group){
  const meshes=group.getObjectsByProperty('isMesh',true).filter(m=>m.material.isMeshStandardMaterial&&!m.material.emissiveMap&&!m.material.name.includes('interface_pixels'));
  let hash=2166136261,count=0;
  for(const mesh of meshes){
    const p=mesh.geometry.attributes.position;
    for(const char of mesh.material.name)hash=Math.imul(hash^char.charCodeAt(0),16777619);
    // A position at +0 or -0 is the same vertex. Hash geometry in microns
    // instead of its engine-specific floating-point representation.
    for(const value of p.array)hash=Math.imul(hash^Math.round(value*1e6),16777619);
    count+=p.count;
  }
  return {meshes,hash:hash>>>0,count};
}

export async function applyCabinOcclusion(group,texture){
  const response=await fetch('/assets/cabin-surfaces/visibility.bin');
  if(!response.ok)throw new Error('Cabin light bake unavailable');
  const bytes=await response.arrayBuffer(),header=new DataView(bytes);
  const {meshes,hash,count}=occlusionLayout(group);
  if(bytes.byteLength!==8+count||header.getUint32(0,true)!==hash||header.getUint32(4,true)!==count){
    throw new Error(`Cabin AO layout ${count}/${hash} does not match ${header.getUint32(4,true)}/${header.getUint32(0,true)}`);
  }
  // Use Three's built-in linear AO lookup on UV1. Two bytes per vertex,
  // one shared ramp, no frame updates and no occlusion pass.
  const ramp=texture(256,1,c=>{
    for(let x=0;x<256;x++){c.fillStyle=`rgb(${x},${x},${x})`;c.fillRect(x,0,1,1);}
  });
  ramp.channel=1;ramp.colorSpace='';ramp.generateMipmaps=false;
  let offset=8;
  for(const mesh of meshes){
    const n=mesh.geometry.attributes.position.count,uv=new Uint8Array(n*2),values=new Uint8Array(bytes,offset,n);
    for(let i=0;i<n;i++){uv[2*i]=values[i];uv[2*i+1]=128;}
    mesh.geometry.setAttribute('uv1',new BufferAttribute(uv,2,true));
    mesh.material.aoMap=ramp;mesh.material.aoMapIntensity=.86;mesh.material.needsUpdate=true;
    offset+=n;
  }
  return true;
}
