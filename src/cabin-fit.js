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

/** Clip source triangles to a trim region without replacing them by chords
 * between grid samples. The resulting band stays on the original curved shell. */
export function clipInteriorSurface(geometry,part,{min=[-Infinity,-Infinity,-Infinity],max=[Infinity,Infinity,Infinity],offset=.0005,xSlopes=[0,0]}={}){
  const p=geometry.attributes.position,n=geometry.attributes.normal,positions=[],normals=[];
  for(let i=0;i<part.indices.length;i+=3){
    let polygon=Array.from(part.indices.slice(i,i+3),id=>({p:[p.getX(id),p.getY(id),p.getZ(id)],n:[n.getX(id),n.getY(id),n.getZ(id)]}));
    for(let axis=0;axis<3;axis++)for(const [bound,sign] of [[min[axis],1],[max[axis],-1]]){
      if(!Number.isFinite(bound)||!polygon.length)continue;
      // Optional oblique left/right cuts share their plane with the adjacent
      // piece of trim. Interpolate on the source triangle in world units.
      const slope=axis===0?xSlopes[sign===1?0:1]:0;
      const clipped=[];
      for(let j=0;j<polygon.length;j++){
        const a=polygon[j],b=polygon[(j+1)%polygon.length];
        const da=(a.p[axis]-bound-slope*a.p[2])*sign,db=(b.p[axis]-bound-slope*b.p[2])*sign;
        if(da>=0)clipped.push(a);
        if((da>=0)!==(db>=0)){
          const t=da/(da-db);clipped.push({p:a.p.map((v,k)=>v+(b.p[k]-v)*t),n:a.n.map((v,k)=>v+(b.n[k]-v)*t)});
        }
      }
      polygon=clipped;
    }
    for(let j=1;j+1<polygon.length;j++)for(const vertex of [polygon[0],polygon[j],polygon[j+1]]){
      const length=Math.hypot(...vertex.n)||1,normal=vertex.n.map(v=>v/length);
      positions.push(...vertex.p.map((v,k)=>v+normal[k]*offset));normals.push(...normal);
    }
  }
  const result=new BufferGeometry();result.setAttribute('position',new Attribute(positions,3));result.setAttribute('normal',new Attribute(normals,3));return result;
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

/** A surface copy, not a floating XY plane. UVs project onto the actual curved
 * component; offset is measured along each source normal in normalized units. */
export function fitComponentGraphic(geometry,part,{front=-1,offset=.00025,square=true,padding=0}={}){
  const normals=geometry.attributes.normal;
  const result=extractInteriorSurface(geometry,{indices:part.indices,offset,
    filter:(_vertices,ids)=>ids.reduce((sum,id)=>sum+normals.getZ(id)*front,0)/3>.15});
  const p=result.attributes.position,uv=[],cx=(part.min[0]+part.max[0])/2,cy=(part.min[1]+part.max[1])/2;
  const height=part.max[1]-part.min[1],width=square?height:part.max[0]-part.min[0],scale=1+padding*2;
  for(let i=0;i<p.count;i++)uv.push(.5+(p.getX(i)-cx)*front/(width*scale),.5+(p.getY(i)-cy)/(height*scale));
  result.setAttribute('uv',new Attribute(uv,2));
  result.userData={surfaceFitted:true,normalOffset:offset,sourceBounds:{min:[...part.min],max:[...part.max]},front};
  return result;
}

/** Sample only the dashboard/console region in front of the eye, not the rear
 * bulkhead that shares the same source mesh. */
export function sampleCabinFront(geometry,part,x,y,{minZ=.42,maxZ=1.1}={}){
  const p=geometry.attributes.position,n=geometry.attributes.normal;let hit=null;
  for(let i=0;i<part.indices.length;i+=3){
    const [a,b,c]=part.indices.slice(i,i+3);
    if([a,b,c].some(id=>p.getZ(id)<minZ||p.getZ(id)>maxZ))continue;
    const ax=p.getX(a),ay=p.getY(a),bx=p.getX(b),by=p.getY(b),cx=p.getX(c),cy=p.getY(c);
    const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(det)<1e-10)continue;
    const u=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/det,v=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/det,w=1-u-v;
    if(Math.min(u,v,w)<-1e-5)continue;
    const z=u*p.getZ(a)+v*p.getZ(b)+w*p.getZ(c);if(hit&&z>=hit.point[2])continue;
    const normal=new Vector3(...[0,1,2].map(axis=>u*n.getComponent(a,axis)+v*n.getComponent(b,axis)+w*n.getComponent(c,axis))).normalize();
    hit={point:[x,y,z],normal:normal.toArray()};
  }
  return hit;
}

/** Continuous rounded display inset sampled onto the source face. Whole source
 * triangles are not used as its border, so bevels cannot form a sawtooth edge. */
export function fitRoundedSurfaceGraphic(geometry,part,{center,width,height,radius=.012,offset=.0003,columns=32,rows=16}={}){
  const positions=[],uv=[],indices=[],valid=[],[cx,cy]=center;
  for(let row=0;row<=rows;row++){
    const y=cy-height/2+height*row/rows,dy=Math.max(0,Math.abs(y-cy)-(height/2-radius));
    const half=width/2-radius+Math.sqrt(Math.max(0,radius*radius-dy*dy));
    for(let col=0;col<=columns;col++){
      const x=cx+(col/columns*2-1)*half,sample=sampleCabinFront(geometry,part,x,y,{minZ:part.min[2]-.001,maxZ:part.max[2]+.001});
      positions.push(...(sample?[x,y,sample.point[2]-offset]:[x,y,part.min[2]]));valid.push(!!sample);
      uv.push(.5-(x-cx)/width,(y-cy)/height+.5);
    }
  }
  for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
    const a=row*(columns+1)+col,b=a+columns+1;
    if([a,a+1,b,b+1].every(i=>valid[i]))indices.push(a,b,a+1,b,b+1,a+1);
  }
  const result=new BufferGeometry();result.setAttribute('position',new Attribute(positions,3));result.setAttribute('uv',new Attribute(uv,2));result.setIndex(indices);result.computeVertexNormals();
  result.userData={surfaceFitted:true,normalOffset:offset};return result;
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
