import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
export {T};

/** Parametric patches carry derivative normals, including at their shared borders. */
export function patchGeometry(point,nu=64,nv=24,{flip=false}={}) {
  const positions=[],normals=[],uv=[],indices=[];
  const vec=(u,v)=>new T.Vector3(...point(u,v)),epsilon=1e-5;
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
    const u=i/nu,v=j/nv,p=vec(u,v);
    const du=vec(Math.min(1,u+epsilon),v).sub(vec(Math.max(0,u-epsilon),v));
    const dv=vec(u,Math.min(1,v+epsilon)).sub(vec(u,Math.max(0,v-epsilon)));
    const normal=new T.Vector3().crossVectors(du,dv).normalize().multiplyScalar(flip?-1:1);
    positions.push(...p);normals.push(...normal);uv.push(u,v);
  }
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
    const a=i*(nv+1)+j,b=a+nv+1;
    if(flip)indices.push(a,a+1,b,b,a+1,b+1);else indices.push(a,b,a+1,b,b+1,a+1);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);
  return g;
}

export function canvasTexture(width,height,paint) {
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  paint(canvas.getContext('2d'),width,height);
  const tx=new T.CanvasTexture(canvas);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;return tx;
}

export function solidPanel(points,depth=.02,bevel=.008) {
  const shape=new T.Shape();points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,steps:1,curveSegments:12});
  g.translate(0,0,-depth/2);return g;
}

export function createBuilder(root) {
  const geometries=new Set(),materials=new Set(),textures=new Set();let parts=0;
  const material=(name,color,roughness=.45,metalness=0,extra={})=>{
    const m=new T.MeshPhysicalMaterial({name,color,roughness,metalness,...extra});materials.add(m);return m;
  };
  const add=(name,g,m,position=[0,0,0],rotation=[0,0,0],parent=root)=>{
    geometries.add(g);const mesh=new T.Mesh(g,m);mesh.name=name;mesh.position.set(...position);mesh.rotation.set(...rotation);
    mesh.castShadow=!m.transparent;mesh.receiveShadow=true;parent.add(mesh);parts++;return mesh;
  };
  const box=(name,size,m,p,r=.012,parent=root,rotation=[0,0,0])=>add(name,
    r>0?new RoundedBoxGeometry(...size,Math.min(...size)<.025?1:2,Math.min(r,...size.map(v=>v*.46))):new T.BoxGeometry(...size),m,p,rotation,parent);
  const sphere=(name,size,m,p,parent=root)=>{
    const mesh=add(name,new T.SphereGeometry(1,32,20),m,p,[0,0,0],parent);mesh.scale.set(...size);return mesh;
  };
  const cylinder=(name,r,len,m,p,axis='y',parent=root,segments=32,top=r)=>{
    const g=new T.CylinderGeometry(top,r,len,segments,1,false);
    return add(name,g,m,p,axis==='x'?[0,0,Math.PI/2]:axis==='z'?[Math.PI/2,0,0]:[0,0,0],parent);
  };
  const line=(name,points,radius,m,parent=root,closed=false)=>{
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),closed,'centripetal');
    return add(name,new T.TubeGeometry(curve,Math.max(24,points.length*6),radius,8,closed),m,[0,0,0],[0,0,0],parent);
  };
  const rod=(name,a,b,r,m,parent=root)=>{
    const start=new T.Vector3(...a),end=new T.Vector3(...b),delta=end.clone().sub(start);
    const mesh=cylinder(name,r,delta.length(),m,start.add(end).multiplyScalar(.5).toArray(),'y',parent,12);
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return mesh;
  };
  const label=(name,text,w,h,p,maker,parent=root,rotation=[0,Math.PI,0])=>{
    const tx=canvasTexture(512,128,c=>{c.clearRect(0,0,512,128);c.fillStyle='#d9dfe3';c.font='500 55px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,256,64);});
    if(tx)textures.add(tx);
    const m=new T.MeshBasicMaterial({name:`${name}_lettering`,map:tx,color:tx?'#fff':'#c2cad0',transparent:true,depthWrite:false,side:T.DoubleSide});materials.add(m);
    return add(name,new T.PlaneGeometry(w,h),m,p,rotation,parent);
  };
  /** Only call on static subtrees. Interior occluders retain semantic tags in the batches. */
  const batch=group=>{
    group.updateWorldMatrix(true,true);const inverse=group.matrixWorld.clone().invert(),batches=new Map();
    group.traverse(mesh=>{
      if(!mesh.isMesh)return;
      const g=mesh.geometry.clone().applyMatrix4(inverse.clone().multiply(mesh.matrixWorld));
      if(!g.attributes.uv)g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
      const item=batches.get(mesh.material)||{geometries:[],names:[]};item.geometries.push(g);item.names.push(mesh.name);batches.set(mesh.material,item);
    });
    group.clear();
    for(const [m,b]of batches){
      const normalized=b.geometries.map(g=>g.index?g.toNonIndexed():g.clone());
      const combined=mergeGeometries(normalized,false),g=mergeVertices(combined,1e-5);combined.dispose();geometries.add(g);
      const mesh=new T.Mesh(g,m);mesh.name=`${group.name}_${m.name}`;mesh.userData.parts=b.names;
      mesh.castShadow=!m.transparent;mesh.receiveShadow=true;group.add(mesh);
      b.geometries.forEach(x=>x.dispose());normalized.forEach(x=>x.dispose());
    }
  };
  return {root,material,add,box,sphere,cylinder,line,rod,label,batch,geometries,materials,textures,
    get partCount(){return parts;},
    dispose(){geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());geometries.clear();materials.clear();textures.clear();root.clear();},
  };
}
