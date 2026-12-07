/** Read-only surface extraction from the supplied model, in normalized coordinates. */
import {Ut as BufferGeometry, St as Attribute, z as Vector3} from './vendor/three.js';

export function inspectInteriorComponents(mesh) {
  const geometry=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
  const p=geometry.attributes.position,index=geometry.index;
  const parents=Array.from({length:p.count},(_,i)=>i),weld=new Map();
  const find=i=>{while(parents[i]!==i){parents[i]=parents[parents[i]];i=parents[i];}return i;};
  const join=(a,b)=>{parents[find(a)]=find(b);};
  for(let i=0;i<p.count;i++){
    const key=[p.getX(i),p.getY(i),p.getZ(i)].map(n=>Math.round(n*1e5)).join(',');
    if(weld.has(key))join(i,weld.get(key));else weld.set(key,i);
  }
  for(let i=0;i<index.count;i+=3){join(index.getX(i),index.getX(i+1));join(index.getX(i+1),index.getX(i+2));}
  const groups=new Map();
  for(let i=0;i<index.count;i+=3){
    const ids=[index.getX(i),index.getX(i+1),index.getX(i+2)],root=find(ids[0]);
    let part=groups.get(root);
    if(!part)groups.set(root,part={indices:[],min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]});
    part.indices.push(...ids);
    for(const id of ids)for(let axis=0;axis<3;axis++){
      const value=p.getComponent(id,axis);part.min[axis]=Math.min(part.min[axis],value);part.max[axis]=Math.max(part.max[axis],value);
    }
  }
  return {geometry,parts:[...groups.values()]};
}

export function extractInteriorSurface(geometry,{indices=geometry.index.array,filter=()=>true,offset=.001}={}) {
  const p=geometry.attributes.position,n=geometry.attributes.normal,uv=geometry.attributes.uv;
  const points=[],normals=[],coords=[];
  for(let i=0;i<indices.length;i+=3){
    const ids=[indices[i],indices[i+1],indices[i+2]],vertices=ids.map(id=>[p.getX(id),p.getY(id),p.getZ(id)]);
    if(!filter(vertices,ids))continue;
    for(const id of ids){
      const normal=[n.getX(id),n.getY(id),n.getZ(id)];
      points.push(p.getX(id)+normal[0]*offset,p.getY(id)+normal[1]*offset,p.getZ(id)+normal[2]*offset);
      normals.push(...normal);coords.push(uv?uv.getX(id):0,uv?uv.getY(id):0);
    }
  }
  const result=new BufferGeometry();
  result.setAttribute('position',new Attribute(points,3));result.setAttribute('normal',new Attribute(normals,3));result.setAttribute('uv',new Attribute(coords,2));
  return result;
}

/** Foremost seat surface at x/y, used to stitch the real seat instead of a guessed shell. */
export function sampleSeatSurface(geometry,part,x,y) {
  const p=geometry.attributes.position,n=geometry.attributes.normal;
  let front=null;
  for(let i=0;i<part.indices.length;i+=3){
    const [a,b,c]=part.indices.slice(i,i+3);
    const ax=p.getX(a),ay=p.getY(a),bx=p.getX(b),by=p.getY(b),cx=p.getX(c),cy=p.getY(c);
    const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(det)<1e-10)continue;
    const u=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/det,v=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/det,w=1-u-v;
    if(Math.min(u,v,w)<-1e-5)continue;
    const z=u*p.getZ(a)+v*p.getZ(b)+w*p.getZ(c);
    if(front&&z<=front.point[2])continue;
    const normal=new Vector3(...[0,1,2].map(axis=>u*n.getComponent(a,axis)+v*n.getComponent(b,axis)+w*n.getComponent(c,axis))).normalize();
    front={point:[x,y,z],normal:normal.toArray()};
  }
  return front;
}

/** Lowest supplied roof surface above the eye; handles the source's large roof faces. */
export function sampleInnerRoof(geometry,x,z) {
  const p=geometry.attributes.position,ix=geometry.index;let roof=null;
  for(let i=0;i<ix.count;i+=3){
    const a=ix.getX(i),b=ix.getX(i+1),c=ix.getX(i+2),ax=p.getX(a),az=p.getZ(a),bx=p.getX(b),bz=p.getZ(b),cx=p.getX(c),cz=p.getZ(c);
    const det=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(det)<1e-9)continue;
    const u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/det,v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/det,w=1-u-v;
    if(Math.min(u,v,w)<-1e-5)continue;const y=u*p.getY(a)+v*p.getY(b)+w*p.getY(c);
    if(y>.94&&y<1.25&&(roof===null||y<roof))roof=y;
  }
  return roof;
}
