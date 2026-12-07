/** Split only reviewed source wheel surfaces into four normalized axle rigs.
 * Several imports join both sides/all four wheels in one mesh, so rotating the
 * source object would orbit the entire wheel set around the vehicle. */
import {zt as Group,xe as Mesh,ai as Box3,z as Vector3,Ut as Geometry,St as Attribute} from './vendor/three.js';

const names=['FL','FR','RL','RR'];
const quadrant=(x,z)=>(z>=0?0:2)+(x>=0?0:1);
function ancestor(mesh,pattern){for(let o=mesh;o;o=o.parent)if(pattern.test(o.name))return true;return false;}
function configuration(id){
  if(id==='ferrari-laferrari')return {
    rotating:m=>ancestor(m,/^tire_[1-4]$/),primary:m=>/^tire_[1-4]_tread/.test(m.name),fixed:()=>false,
  };
  if(id==='lamborghini-aventador')return {
    rotating:m=>ancestor(m,/^(Wheels|Tires)$/)||m.name==='Brake_disk_new',
    primary:m=>m.name==='Tires_1',fixed:m=>ancestor(m,/^Brake$/),
  };
  if(id==='bmw-m4-widebody')return {
    rotating:m=>ancestor(m,/^Circle(001_43|004_44)$/),primary:m=>m.material.name==='sidetyre',
    fixed:m=>['Object_92','Object_110'].includes(m.name),
  };
  if(id==='apollo-project-evo')return {
    rotating:m=>/^Wheel1A_(LF|RF|LR|RR)$/.test(m.name),primary:m=>/^Wheel1A_(LF|RF|LR|RR)$/.test(m.name),fixed:()=>false,
  };
  throw new Error('No reviewed wheel adapter for '+id);
}

function trianglesByWheel(geometry){
  const p=geometry.attributes.position,idx=geometry.index,count=idx?.count??p.count;
  const partitions=Array.from({length:4},()=>[]);
  for(let i=0;i<count;i+=3){
    const ids=[0,1,2].map(j=>idx?idx.getX(i+j):i+j);
    const q=quadrant(ids.reduce((s,k)=>s+p.getX(k),0),ids.reduce((s,k)=>s+p.getZ(k),0));
    partitions[q].push(...ids);
  }
  return partitions;
}
function extract(geometry,ids,center){
  const result=new Geometry(),vertices=[],map=new Map(),index=[];
  for(const id of ids){if(!map.has(id)){map.set(id,vertices.length);vertices.push(id);}index.push(map.get(id));}
  for(const [name,source]of Object.entries(geometry.attributes)){
    const values=[];for(const id of vertices)for(let k=0;k<source.itemSize;k++)values.push(source.getComponent(id,k));
    result.setAttribute(name,new Attribute(values,source.itemSize));
  }
  result.setIndex(index);result.translate(-center.x,-center.y,-center.z);result.computeBoundingBox();result.computeBoundingSphere();
  return result;
}

export function createGarageWheelRig(root,id){
  root.updateMatrixWorld(true);
  const config=configuration(id),sourceMeshes=root.getObjectsByProperty('isMesh',true);
  const selected=sourceMeshes.filter(m=>config.rotating(m)||config.fixed(m));
  const owned=new Set(),hidden=[],bounds=Array.from({length:4},()=>new Box3()),baked=[];
  for(const mesh of selected){
    const g=mesh.geometry.clone();
    if(mesh.isSkinnedMesh){
      // Apollo uses skin/bone offsets even in its resting pose. Bake the posed
      // copy, not the raw shared bind-space positions, before measuring axles.
      const p=g.attributes.position,v=new Vector3();
      for(let i=0;i<p.count;i++){mesh.getVertexPosition(i,v);p.setXYZ(i,v.x,v.y,v.z);}
      g.deleteAttribute('skinIndex');g.deleteAttribute('skinWeight');g.computeVertexNormals();
    }
    g.applyMatrix4(mesh.matrixWorld);const partitions=trianglesByWheel(g);
    if(Array.isArray(mesh.material))throw new Error('Wheel primitive must have one material');
    if(config.primary(mesh))for(let q=0;q<4;q++)for(const vertex of partitions[q])bounds[q].expandByPoint(new Vector3().fromBufferAttribute(g.attributes.position,vertex));
    baked.push({mesh,g,partitions,rotating:config.rotating(mesh)});
  }
  const group=new Group();group.name='Four_source_wheel_axles';root.add(group);
  const wheels=bounds.map((box,q)=>{
    const size=box.getSize(new Vector3()),center=box.getCenter(new Vector3());
    if(!Number.isFinite(size.length())||size.y<.35||size.y>.95||size.z<.35||size.z>.95)throw new Error(`Invalid ${id} ${names[q]} tyre measurement`);
    const pivot=new Group(),spin=new Group(),fixed=new Group();pivot.name=names[q]+'_steering_axle';spin.name=names[q]+'_tyre_rim_disc_spin';fixed.name=names[q]+'_stationary_caliper';
    pivot.position.copy(center);pivot.add(spin,fixed);group.add(pivot);
    return {name:names[q],pivot,obj:spin,fixed,front:q<2,radius:(size.y+size.z)/4,center:center.toArray(),sourceBounds:{min:box.min.toArray(),max:box.max.toArray()}};
  });
  for(const {mesh,g,partitions,rotating}of baked){
    for(let q=0;q<4;q++)if(partitions[q].length){
      const copy=extract(g,partitions[q],wheels[q].pivot.position);owned.add(copy);
      const part=new Mesh(copy,mesh.material);part.name=mesh.name;part.castShadow=true;part.receiveShadow=true;
      (rotating?wheels[q].obj:wheels[q].fixed).add(part);
    }
    g.dispose();hidden.push({mesh,visible:mesh.visible});mesh.visible=false;
  }
  // Keep full source attributes (including vertex colours and secondary UVs).
  // The GLBs already share materials; no generic position-only batching here.
  let disposed=false;
  return {group,wheels,stats:{wheelCount:4,sourceMeshes:hidden.length,axis:'x',forward:'+Z',measuredCentres:true},
    update(distance,steering=0){for(const wheel of wheels){wheel.obj.rotation.x=(wheel.obj.rotation.x+distance/wheel.radius)%(Math.PI*2);wheel.pivot.rotation.y=wheel.front?Math.max(-1,Math.min(1,steering))*.05:0;}},
    getState(){return wheels.map(w=>({name:w.name,position:w.pivot.position.toArray(),radius:w.radius,rotation:w.obj.rotation.x,steering:w.pivot.rotation.y,spinMeshes:w.obj.children.length,caliperMeshes:w.fixed.children.length}));},
    dispose(){if(disposed)return;disposed=true;hidden.forEach(({mesh,visible})=>mesh.visible=visible);owned.forEach(g=>g.dispose());group.removeFromParent();group.clear();},
  };
}
