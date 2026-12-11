/** Cosine-weighted hemispherical visibility bake in the existing cabin's local coordinates. */
import {readFile,writeFile} from 'node:fs/promises';
import {Sv as Loader} from '../src/vendor/three.js';
import {prepareSuppliedKoenigsegg} from '../src/supplied-koenigsegg.js';
import {occlusionLayout} from '../src/cabin-occlusion.js';

const source=await readFile('public/assets/3d/koenigsegg-supplied/koenigsegg.glb');
const model=prepareSuppliedKoenigsegg(await new Loader().parseAsync(source.buffer.slice(source.byteOffset,source.byteOffset+source.byteLength),''));
const {meshes,count,hash}=occlusionLayout(model.cabin.group);
const pos=new Float32Array(count*3),norm=new Float32Array(count*3);
const faces=[];let base=0;
for(const mesh of meshes){
  const g=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld),p=g.attributes.position,n=g.attributes.normal;
  pos.set(p.array,base*3);norm.set(n.array,base*3);
  for(let k=0;k<(g.index?.count??p.count);k++)faces.push(base+(g.index?g.index.getX(k):k));
  base+=p.count;g.dispose();
}
const size=384,scale=150,samples=80;
const depth=new Float32Array(size*size),px=new Float32Array(count),py=new Float32Array(count),pz=new Float32Array(count);
const total=new Float32Array(count),blocked=new Float32Array(count);
for(let i=0;i<samples;i++){
  const dy=1-(i+.5)*2/samples,phi=i*Math.PI*(3-Math.sqrt(5)),rad=Math.sqrt(1-dy*dy);
  const dx=Math.cos(phi)*rad,dz=Math.sin(phi)*rad;
  const ux=-Math.sin(phi),uz=Math.cos(phi),vx=dy*uz,vy=-rad,vz=-dy*ux;
  depth.fill(-Infinity);
  for(let k=0;k<count;k++){
    const x=pos[k*3],y=pos[k*3+1]-.65,z=pos[k*3+2]-.32;
    px[k]=(x*ux+z*uz)*scale+size/2;py[k]=(x*vx+y*vy+z*vz)*scale+size/2;pz[k]=x*dx+y*dy+z*dz;
  }
  for(let k=0;k<faces.length;k+=3){
    const a=faces[k],b=faces[k+1],c=faces[k+2],ax=px[a],ay=py[a],bx=px[b],by=py[b],cx=px[c],cy=py[c];
    const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(det)<.0001)continue;
    const left=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),right=Math.min(size-1,Math.floor(Math.max(ax,bx,cx)));
    const bottom=Math.max(0,Math.ceil(Math.min(ay,by,cy))),top=Math.min(size-1,Math.floor(Math.max(ay,by,cy)));
    for(let y=bottom;y<=top;y++)for(let x=left;x<=right;x++){
      const u=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/det,v=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/det;
      if(u<0||v<0||u+v>1)continue;
      const z=pz[c]+u*(pz[a]-pz[c])+v*(pz[b]-pz[c]),index=y*size+x;
      if(z>depth[index])depth[index]=z;
    }
  }
  for(let k=0;k<count;k++){
    const dot=norm[k*3]*dx+norm[k*3+1]*dy+norm[k*3+2]*dz;if(dot<=0)continue;
    total[k]+=dot;
    const distance=depth[Math.round(py[k])*size+Math.round(px[k])]-pz[k];
    if(distance>.003+.003/Math.max(.2,dot))blocked[k]+=dot*Math.exp(-distance/.39);
  }
}
const bytes=Buffer.alloc(count+8);bytes.writeUInt32LE(hash,0);bytes.writeUInt32LE(count,4);
for(let k=0;k<count;k++)bytes[k+8]=Math.round(255*(1-.92*blocked[k]/(total[k]||1)));
await writeFile('public/assets/cabin-surfaces/visibility.bin',bytes);
console.log(`Baked ${samples} directions for ${meshes.length} batches, ${count} vertex samples.`);
model.dispose();
