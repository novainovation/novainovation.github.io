import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {Sv as GLTFLoader, ai as Box3, z as Vector3} from '../src/vendor/three.js';
import {prepareSuppliedKoenigsegg, SUPPLIED_VEHICLE_ID} from '../src/supplied-koenigsegg.js';
import {validateVehicleGlb} from './vehicle-glb-validation.mjs';
import {PerspectiveCamera,Raycaster,Vector2} from 'three';
import {CABIN_EYE,CABIN_TARGET} from '../src/luxury-cabin.js';
import {samplePrimeCamera} from '../src/prime-camera.js';
import {inspectInteriorComponents} from '../src/cabin-fit.js';

const bytes=await readFile(new URL('../public/assets/3d/koenigsegg-supplied/koenigsegg.glb',import.meta.url));
const parse=()=>new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const near=(a,b,epsilon=1e-5)=>assert.ok(Math.abs(a-b)<epsilon,`${a} != ${b}`);

test('Main-site asset is the exact reviewed GLB with four source wheel nodes',()=>{
  assert.equal(createHash('sha256').update(bytes).digest('hex'),'68c36abf8a9a06658fbd0bfc4390d37aae9fa29db997fdd7c634f0def6fc9b15');
  const report=validateVehicleGlb(bytes);assert.equal(report.triangles,127052);assert.equal(report.meshes,5);
});

test('Existing engine loads the supplied mesh, preserves its materials and grounds its normalized bounds',async()=>{
  const vehicle=prepareSuppliedKoenigsegg(await parse());
  try{
    assert.equal(vehicle.stats.id,SUPPLIED_VEHICLE_ID);assert.equal(vehicle.stats.meshCount,11);
    assert.equal(vehicle.stats.triangles,127052);assert.equal(vehicle.stats.materialCount,7);assert.equal(vehicle.wheels.length,4);
    const box=new Box3().setFromObject(vehicle.group);near(box.min.y,0);near(box.max.z-box.min.z,4.7);
    assert.ok(box.max.x-box.min.x<2.31);assert.ok(box.max.y<1.24);
    const paint=vehicle.group.getObjectsByProperty('isMesh',true).find(mesh=>mesh.material.name==='Car Texture').material;
    assert.equal(paint.color.getHexString(),'242424');assert.equal(paint.roughness,0);
    assert.equal(vehicle.stats.cabin.cameraAvailable,true);assert.equal(vehicle.stats.cabin.sourceFitted,true);assert.equal(vehicle.stats.activeAero,false);
  }finally{vehicle.dispose();}
});

test('Recentring wheel pivots preserves the actual source vertices in the normalized frame',async()=>{
  const gltf=await parse(),scene=gltf.scene;scene.rotation.y=-Math.PI/2;scene.updateMatrixWorld(true);
  let box=new Box3().setFromObject(scene),size=box.getSize(new Vector3());scene.scale.multiplyScalar(4.7/Math.max(size.x,size.z));scene.updateMatrixWorld(true);
  box=new Box3().setFromObject(scene);const center=box.getCenter(new Vector3());scene.position.sub(new Vector3(center.x,box.min.y,center.z));scene.updateMatrixWorld(true);
  const snapshots=new Map(['FL','FR','RL','RR'].map(name=>{
    const mesh=scene.getObjectByName(name),p=mesh.geometry.attributes.position;
    return [name,Array.from({length:p.count},(_,i)=>new Vector3(p.getX(i),p.getY(i),p.getZ(i)).applyMatrix4(mesh.matrixWorld))];
  }));
  // Reset the display transform; the adapter owns normalization exactly once.
  scene.rotation.y=0;scene.position.set(0,0,0);scene.scale.set(1,1,1);
  const vehicle=prepareSuppliedKoenigsegg(gltf);
  try{
    vehicle.group.updateMatrixWorld(true);
    for(const wheel of vehicle.wheels){
      const p=wheel.mesh.geometry.attributes.position,original=snapshots.get(wheel.name);
      for(let i=0;i<p.count;i++){
        const actual=new Vector3(p.getX(i),p.getY(i),p.getZ(i)).applyMatrix4(wheel.mesh.matrixWorld);
        assert.ok(actual.distanceTo(original[i])<1e-6);
      }
    }
  }finally{vehicle.dispose();}
});

test('All wheels spin around centred +X axles rather than orbiting the body; only front wheels steer',async()=>{
  const vehicle=prepareSuppliedKoenigsegg(await parse());
  try{
    const centres=vehicle.wheels.map(w=>w.pivot.position.clone());
    for(const wheel of vehicle.wheels){
      const box=new Box3().setFromObject(wheel.mesh),center=box.getCenter(new Vector3());
      assert.ok(center.distanceTo(wheel.pivot.position)<1e-6);assert.ok(wheel.radius>.34&&wheel.radius<.37);
    }
    for(let i=0;i<32;i++){
      vehicle.wheels.forEach(w=>{w.obj.rotation.x=i*Math.PI/16;});vehicle.group.updateMatrixWorld(true);
      vehicle.wheels.forEach((w,j)=>assert.ok(w.pivot.position.distanceTo(centres[j])<1e-9));
      // Transforming an axis-aligned wheel box creates a false square tyre;
      // inspect the actual rotated vertices for road contact instead.
      assert.ok(new Box3().setFromObject(vehicle.group,true).min.y>-.005);
    }
    vehicle.updateSteering(1);
    for(const wheel of vehicle.wheels)near(wheel.pivot.rotation.y,wheel.front ? .1 : 0);
  }finally{vehicle.dispose();}
});

test('Scroll readiness is reversible without deforming the imported body or inventing active aero',async()=>{
  const vehicle=prepareSuppliedKoenigsegg(await parse());
  try{
    const body=vehicle.group.getObjectByName('Body'),before=body.matrix.clone();
    vehicle.updateTransform(.58);near(vehicle.state.driveBlend,.5);
    vehicle.updateTransform(.78);assert.equal(vehicle.state.driveBlend,1);assert.ok(vehicle.state.run>0);
    vehicle.updateTransform(0);assert.equal(vehicle.state.driveBlend,0);assert.equal(vehicle.state.aero,0);assert.equal(vehicle.state.transform,0);
    assert.equal(vehicle.state.flight,0);assert.deepEqual(body.matrix.elements,before.elements);
    assert.deepEqual(vehicle.getRigState().map(w=>w.name),['FL','FR','RL','RR']);
  }finally{vehicle.dispose();}
});

test('Imported geometry, source wheel buffers and materials are disposed with the adapter',async()=>{
  const gltf=await parse(),resources=new Set();gltf.scene.traverse(mesh=>{if(mesh.isMesh){resources.add(mesh.geometry);resources.add(mesh.material);}});
  const vehicle=prepareSuppliedKoenigsegg(gltf);vehicle.group.traverse(mesh=>{if(mesh.isMesh)resources.add(mesh.geometry);});
  const disposed=new Set();resources.forEach(resource=>resource.addEventListener('dispose',()=>disposed.add(resource)));
  vehicle.dispose();assert.equal(disposed.size,resources.size);assert.equal(vehicle.group.children.length,0);
});

test('Invalid/missing-wheel imports fail explicitly rather than substituting the procedural car',async()=>{
  const gltf=await parse();gltf.scene.getObjectByName('RR').removeFromParent();
  assert.throws(()=>prepareSuppliedKoenigsegg(gltf),/Missing supplied wheel: RR/);
});

test('Luxury trim adds to the original seats and keeps source geometry/materials immutable',async()=>{
  const baselineGltf=await parse(),decoratedGltf=await parse();
  const originals=gltf=>new Map(gltf.scene.getObjectsByProperty('isMesh',true).map(m=>[m,m.material]));
  const baselineMaterials=originals(baselineGltf),decoratedMaterials=originals(decoratedGltf);
  const baseline=prepareSuppliedKoenigsegg(baselineGltf,{decorate:false}),vehicle=prepareSuppliedKoenigsegg(decoratedGltf);
  const signature=(root,sourceMaterials)=>root.getObjectsByProperty('isMesh',true).filter(m=>sourceMaterials.has(m)).map(m=>({name:m.name,
    positions:createHash('sha256').update(Buffer.from(m.geometry.attributes.position.array.buffer)).digest('hex'),
    normals:createHash('sha256').update(Buffer.from(m.geometry.attributes.normal.array.buffer)).digest('hex'),
    material:sourceMaterials.get(m).toJSON(),visible:m.visible}));
  try{
    const before=signature(baseline.group,baselineMaterials);
    vehicle.setCabinMode(true);vehicle.updateCabin(108,5200,3);vehicle.setCabinMode(false);
    const after=signature(vehicle.group,decoratedMaterials);
    // UUIDs differ across independently parsed models; all material values must not.
    const clean=items=>items.map(({material,...rest})=>{const {uuid,...values}=material;return{...rest,material:values};});
    assert.deepEqual(clean(after),clean(before));
    assert.equal(vehicle.cabin.stats.seatCount,2);assert.ok(vehicle.cabin.stats.authoredParts>100);
    assert.ok(vehicle.cabin.stats.meshCount<=28&&vehicle.cabin.stats.triangles<50000);
    const trimMaterials=new Map(vehicle.cabin.group.getObjectsByProperty('isMesh',true).map(mesh=>[mesh.material.name,mesh.material]));
    assert.equal(trimMaterials.get('Luxury_Chalk_nappa').color.getHexString(),'dadbd8');
    for(const [part,color] of [['Original_seat_nappa_upholstery','28282a'],['Perforated_seat_back_center','dadbd8'],['Perforated_source_fitted_seat_cushion','dadbd8']]){
      const surfaces=vehicle.cabin.group.getObjectsByProperty('isMesh',true).flatMap(mesh=>
        (mesh.userData.partRanges||[]).filter(range=>range.name===part).map(()=>mesh.material.color.getHexString()));
      assert.deepEqual(surfaces,[color,color],part);
    }
    assert.equal(trimMaterials.get('Luxury_Obsidian_nappa').color.getHexString(),'28282a');
    assert.equal(trimMaterials.get('Luxury_Pearl_tailoring').color.getHexString(),'979b9c');
    assert.equal(trimMaterials.get('Luxury_Neutral_ambient_channel').emissive.getHexString(),'d2d5d4');
    assert.ok([...trimMaterials.keys()].every(name=>!/cognac|champagne|ivory/i.test(name)));
  }finally{baseline.dispose();vehicle.dispose();}
});

test('Cabin eye is clear of source surfaces and looks through the original windshield',async()=>{
  const vehicle=prepareSuppliedKoenigsegg(await parse());
  try{
    vehicle.group.updateMatrixWorld(true);
    const eye=new Vector3(...CABIN_EYE),direction=new Vector3(...CABIN_TARGET).sub(eye).normalize();
    const ray=new Raycaster(eye,direction,.008,4),hits=ray.intersectObject(vehicle.group,true);
    assert.ok(hits.length);assert.ok(hits[0].distance>.65);assert.equal(hits[0].object.material.name,'Luxury_clear_exterior_glass');
    ray.set(eye,new Vector3(0,1,0));const roof=ray.intersectObject(vehicle.group,true)[0];assert.ok(roof.distance>.04);
  }finally{vehicle.dispose();}
});

test('Full steering travel clears the road, primary instruments and original badge',async()=>{
  const vehicle=prepareSuppliedKoenigsegg(await parse());
  try{
    vehicle.setCabinMode(true);
    const eye=new Vector3(...CABIN_EYE),camera=new PerspectiveCamera(74,1440/900,.05,360);
    camera.position.copy(eye);camera.lookAt(new Vector3(...CABIN_TARGET));camera.updateMatrixWorld(true);
    const ray=new Raycaster();
    function surface(x,y){
      ray.setFromCamera(new Vector2(x/720-1,1-y/450),camera);
      const first=ray.intersectObject(vehicle.group,true)[0];
      assert.ok(first);
      const vertex=first.faceIndex*3;
      const part=first.object.userData.partRanges?.find(r=>vertex>=r.start&&vertex<r.start+r.count);
      return part?.name??first.object.material.name;
    }
    for(const angle of [-1,-.6,-.3,0,.3,.6,1]){
      vehicle.updateSteering(angle);vehicle.group.updateMatrixWorld(true);
      assert.equal(surface(720,450),'Luxury_cabin_optical_view','windshield at '+angle);
      for(const x of [641,715,785])assert.equal(surface(x,521),'Fitted_driver_cluster_screen','readout at '+angle);
      assert.equal(surface(714,619),'Steering_surface_bound_official_shield');
    }
    assert.equal(surface(1278,580),'Passenger_fascia_script');
    assert.equal(surface(1300,632),'Fascia_machined_highlight');
    assert.equal(surface(1300,638),'Carbon_knee_return');
    assert.equal(surface(1300,647),'Chalk_leather_fascia_inlay');
  }finally{vehicle.dispose();}
});

test('Opaque additive lining blocks direct wheel sightlines without hiding any wheel or source glass',async()=>{
  const vehicle=prepareSuppliedKoenigsegg(await parse());
  try{
    vehicle.group.updateMatrixWorld(true);const eye=new Vector3(...CABIN_EYE),ray=new Raycaster();
    for(const wheel of vehicle.wheels){
      const target=new Vector3(...wheel.pivot.position.toArray());ray.set(eye,target.clone().sub(eye).normalize());
      const hits=ray.intersectObject(vehicle.cabin.enclosure,true);assert.ok(hits.length&&hits[0].distance<eye.distanceTo(target));
      assert.equal(wheel.mesh.visible,true);
    }
    const camera=new PerspectiveCamera(74,1440/900,.05,360);
    camera.position.copy(eye);camera.lookAt(new Vector3(...CABIN_TARGET));camera.updateMatrixWorld(true);
    // The original center ray missed the gaps along the roof and door.
    for(const [x,y,part] of [[620,284,'Continuous_molded_headliner'],[260,581,'Closed_door_upper_shoulder'],[480,676,'Closed_sill_and_wheelhouse']]){
      ray.setFromCamera(new Vector2(x/720-1,1-y/450),camera);
      const first=ray.intersectObject(vehicle.group,true)[0];
      assert.ok(first?.object.userData.enclosure,part);
      assert.ok(first.object.userData.parts.includes(part),part);
    }
    assert.equal(vehicle.group.getObjectsByProperty('isMesh',true).find(m=>m.material.name==='Luxury_clear_exterior_glass').visible,true);
    const sourceBounds=vehicle.stats.bounds,actual=new Box3().setFromObject(vehicle.cabin.group,true);
    for(let axis=0;axis<3;axis++){assert.ok(actual.min.getComponent(axis)>=sourceBounds.min[axis]-.005);assert.ok(actual.max.getComponent(axis)<=sourceBounds.max[axis]+.005);}
  }finally{vehicle.dispose();}
});

test('The continuous roof clears both original headrests and remains below the painted roof',async()=>{
  const gltf=await parse();
  const body=gltf.scene.getObjectsByProperty('isMesh',true).find(o=>o.material.name==='Car Texture');
  const original=body.geometry;
  const vehicle=prepareSuppliedKoenigsegg(gltf);
  try{
    vehicle.group.updateMatrixWorld(true);
    const canopy=vehicle.cabin.group.getObjectByName('Jesko_permanent_headliner');
    const ray=new Raycaster(new Vector3(),new Vector3(0,1,0),.0001,.25);
    const sides=new Set();
    for(const mesh of vehicle.cabin.group.getObjectsByProperty('isMesh',true)){
      for(const part of mesh.userData.partRanges||[]){
        if(part.name!=='Original_seat_nappa_upholstery')continue;
        const p=mesh.geometry.attributes.position,visited=new Set();
        for(let i=part.start;i<part.start+part.count;i++){
          if(p.getY(i)<1.01)continue;
          ray.ray.origin.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);
          const key=ray.ray.origin.toArray().join(',');
          if(visited.has(key))continue;
          visited.add(key);sides.add(Math.sign(ray.ray.origin.x));
          const ceiling=ray.intersectObject(canopy,true)[0];
          const paint=ray.intersectObject(body,false)[0];
          assert.ok(ceiling?.distance>.04,'clearance over '+key);
          assert.ok(paint?.distance>ceiling.distance+.009,'roof skin above '+key);
        }
      }
    }
    assert.equal(sides.size,2);
    for(const inside of [true,false]){
      vehicle.setCabinMode(inside);
      assert.ok(canopy.visible);
    }
  }finally{vehicle.dispose();}
  assert.equal(body.geometry,original);
});

test('Both wing mirrors and the central mirror sample distinct parts of one rear view',async()=>{
  const vehicle=prepareSuppliedKoenigsegg(await parse());
  try{
    const {group,mirror}=vehicle.cabin;
    const lenses=group.getObjectsByProperty('isMesh',true).filter(m=>m.material===mirror);
    assert.equal(lenses.length,1);
    const ranges=lenses[0].userData.partRanges;
    const uv=lenses[0].geometry.attributes.uv;
    assert.equal(ranges.filter(r=>r.name==='Side_mirror_glass').length,2);
    assert.equal(ranges.filter(r=>r.name==='Rearview_tinted_glass').length,1);
    const centers=ranges.map(({start,count})=>{
      const x=Array.from({length:count},(_,i)=>uv.getX(start+i));
      assert.ok(Math.min(...x)>=0&&Math.max(...x)<=1);
      return (Math.min(...x)+Math.max(...x))/2;
    }).sort((a,b)=>a-b);
    assert.ok(centers[0]<.25&&centers[2]>.75);
    near(centers[1],.5);
  }finally{vehicle.dispose();}
});

test('Window sills close the fender gap and A-pillar trim has one depth surface',async()=>{
  const gltf=await parse();
  const interior=gltf.scene.getObjectsByProperty('isMesh',true).find(m=>m.material.name==='Carbon.002');
  const source=interior.geometry;
  const vehicle=prepareSuppliedKoenigsegg(gltf);
  try{
    vehicle.setCabinMode(true);
    vehicle.group.updateMatrixWorld(true);
    const ray=new Raycaster();
    // Probe the same physical points while the eye moves towards the glass.
    // Mirror the eye to test the matching return on the passenger door.
    for(const progress of [0,.03,.065])for(const side of [-1,1]){
      ray.ray.origin.copy(samplePrimeCamera(progress).pos);
      ray.ray.origin.x*=side;
      function check(x,y,z,expected){
        ray.ray.direction.set(side*x,y,z).sub(ray.ray.origin).normalize();
        const hits=ray.intersectObject(vehicle.group,true).filter(h=>!h.object.material.transparent);
        const [first,second]=hits;
        assert.ok(first);
        const range=first.object.userData.partRanges?.find(r=>first.faceIndex*3>=r.start&&first.faceIndex*3<r.start+r.count);
        assert.equal(range?.name??first.object.material.name,expected);
        assert.ok(!second||second.distance-first.distance>1e-5,expected+' overlaps a second surface');
      }
      for(const [x,y,z] of [[.741,.846,.151],[.742,.842,.252],[.745,.840,.34],
        [.740,.831,.43],[.721,.827,.491],[.72,.822,.53],[.73,.811,.568]]){
        check(x,y,z,'Door_sill_return');
      }
      check(.724,.880,.560,'Original_interior_soft_touch');
      check(.723,.891,.493,'A_pillar_suede');
      check(.895,.854,.42,'Carbon.003'); // exterior mirror stalk
      check(.644,.819,.592,'Airflow_thumb_tab');
    }
  }finally{vehicle.dispose();}
  assert.equal(interior.geometry,source);
});

test('Cabin optics use a disposable clone and the exit crosses glass rather than the painted shell',async()=>{
  const vehicle=prepareSuppliedKoenigsegg(await parse());
  try{
    const glass=vehicle.group.getObjectsByProperty('isMesh',true).find(m=>m.material.name==='Luxury_clear_exterior_glass');
    const original=glass.material,values=JSON.stringify(original.toJSON());
    vehicle.setCabinMode(true);assert.notEqual(glass.material,original);assert.equal(glass.material.opacity,.035);
    assert.equal(JSON.stringify(original.toJSON()),values);
    vehicle.setCabinMode(false);assert.equal(glass.material,original);assert.equal(JSON.stringify(original.toJSON()),values);
    vehicle.group.updateMatrixWorld(true);
    const from=samplePrimeCamera(.08).pos.clone(),to=samplePrimeCamera(.11).pos.clone();
    const ray=new Raycaster(from,to.clone().sub(from).normalize(),0,from.distanceTo(to));
    const hits=ray.intersectObject(vehicle.group,true);assert.equal(hits.length,1);assert.equal(hits[0].object.material.name,'Luxury_clear_exterior_glass');
  }finally{vehicle.dispose();}
});

test('Jesko exterior glass stays clear across scroll, idle and cabin exit without modifying the source',async()=>{
  const gltf=await parse(),mesh=gltf.scene.getObjectsByProperty('isMesh',true).find(m=>m.material.name==='Window Glass');
  const original=mesh.material,signature=JSON.stringify(original.toJSON()),vehicle=prepareSuppliedKoenigsegg(gltf);
  const clear=mesh.material,disposed=new Set();
  clear.addEventListener('dispose',()=>disposed.add(clear));
  try{
    assert.notEqual(clear,original);assert.equal(vehicle.getOpticsMode(),'clear-exterior');assert.equal(clear.transmission,0);
    assert.equal(clear.opacity,.30);assert.equal(clear.transparent,true);assert.equal(clear.depthWrite,false);
    assert.equal(clear.roughness,original.roughness);assert.equal(clear.color.getHex(),original.color.getHex());
    const exterior=vehicle.getGlassState();
    for(const progress of [.17,.20,.26,.26,.42,.78,.34,.20]){
      vehicle.updateTransform(progress);vehicle.setCabinMode(false);assert.equal(mesh.material,clear);assert.deepEqual(vehicle.getGlassState(),exterior);
    }
    vehicle.setCabinMode(true);const inside=mesh.material;inside.addEventListener('dispose',()=>disposed.add(inside));
    assert.equal(vehicle.getOpticsMode(),'cabin');assert.equal(inside.opacity,.035);assert.notEqual(inside,clear);
    vehicle.setCabinMode(false);assert.equal(mesh.material,clear);assert.deepEqual(vehicle.getGlassState(),exterior);
    assert.equal(JSON.stringify(original.toJSON()),signature);
  }finally{vehicle.dispose();}
  assert.equal(disposed.size,2);assert.equal(mesh.material,original);assert.equal(JSON.stringify(original.toJSON()),signature);
  const undecorated=prepareSuppliedKoenigsegg(await parse(),{decorate:false});
  try{assert.equal(undecorated.getOpticsMode(),'source');assert.equal(undecorated.getGlassState().opacity,1);}
  finally{undecorated.dispose();}
});

test('Seats, dashboard and footwells retain their surfaces when exterior detail is reduced',async()=>{
  const vehicle=prepareSuppliedKoenigsegg(await parse());
  try{
    const c=vehicle.cabin;assert.match(c.stats.surfaceDetail,/perforation/);assert.equal(c.stats.logoSource,'/assets/brands/koenigsegg-shield.png');
    assert.ok(c.stats.meshCount<=28&&c.stats.triangles<50000);
    c.setMode(false);c.setDetail(true);
    assert.equal(c.enclosure.visible,false);
    const trim=c.group.getObjectByName('Source_fitted_luxury_trim');
    const display=c.group.getObjectByName('Integrated_center_display');
    assert.equal(display.visible,true);
    c.setDetail(false);
    assert.equal(c.group.getObjectByName('Cabin_distance_upholstery').visible,true);
    assert.equal(trim.visible,true);assert.equal(display.visible,false);
    const surfaces=trim.children.flatMap(mesh=>mesh.userData.parts||[]);
    for(const name of ['Fitted_upper_padded_dashboard','Fitted_driver_cluster_housing','Windshield_cowl_suede','Fitted_footwell_carpet_pan',
      'Fitted_footwell_mat_top','Flush_console_tunnel_gasket'])assert.ok(surfaces.includes(name),name);
    for(const name of ['Floor_mat_piping','Console_double_sewn_edge','Console_indirect_light','Door_gunmetal_inlay','Door_indirect_light','Door_satin_grab'])assert.ok(!surfaces.includes(name),name);
    c.setMode(true);c.setDetail(false);
    assert.equal(display.visible,true);
    assert.equal(c.enclosure.visible,true);
  }finally{vehicle.dispose();}
});

test('The dashboard and windshield base meet across the full cowl cut',async()=>{
  const vehicle=prepareSuppliedKoenigsegg(await parse());
  try{
    vehicle.setCabinMode(false);
    vehicle.cabin.setDetail(false);
    vehicle.group.updateMatrixWorld(true);
    const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0),0,.25);
    for(const x of [-.485,-.37,.06,.37,.485]){
      for(const z of [1.079,1.089,1.099,1.101,1.111]){
        ray.ray.origin.set(x,.96,z);
        const first=ray.intersectObject(vehicle.group,true).find(hit=>!hit.object.material.transparent);
        assert.match(first?.object.material.name,/^Luxury_(Soft_Alcantara|Satin_carbon|Obsidian_nappa)$/,x+' / '+z);
      }
    }
  }finally{vehicle.dispose();}
});

test('Steering badge follows the source surface and rotates with the wheel only',async()=>{
  const vehicle=prepareSuppliedKoenigsegg(await parse());
  const original=prepareSuppliedKoenigsegg(await parse(),{decorate:false});
  try{
    const metallic=original.group.getObjectsByProperty('isMesh',true).find(m=>m.material.name==='Carbon.001'&&!['FL','FR','RL','RR'].includes(m.name));
    const scan=inspectInteriorComponents(metallic), p=scan.geometry.attributes.position;
    const badges=vehicle.cabin.group.getObjectsByProperty('isMesh',true).filter(m=>m.material.name==='Luxury_Koenigsegg_official_shield');
    vehicle.group.updateMatrixWorld(true);
    assert.equal(badges.reduce((total,mesh)=>total+mesh.userData.partRanges.length,0),3);
    for(const marks of badges)for(const range of marks.userData.partRanges){
      assert.equal(marks.material.depthWrite,true);
      const steering=range.name.startsWith('Steering'),front=steering?-1:1;
      const overlay=marks.geometry.attributes.position;
      const start=new Vector3().fromBufferAttribute(overlay,range.start).applyMatrix4(marks.matrixWorld);
      const part=scan.parts.find(part=>steering?part.min[2]>.40&&part.max[2]<.43:
        part.min[2]>-.25&&part.max[2]<-.23&&Math.sign(part.min[0])===Math.sign(start.x));
      assert.ok(part);
      const vertices=[...new Set(part.indices)].map(id=>new Vector3().fromBufferAttribute(p,id));
      const depths=[];
      for(let i=range.start;i<range.start+range.count;i++){
        const point=new Vector3().fromBufferAttribute(overlay,i).applyMatrix4(marks.matrixWorld);
        const distance=Math.min(...vertices.map(v=>v.distanceTo(point)));
        assert.ok(distance>.00026&&distance<.00030,range.name+' has moved away from the fitted surface');
        depths.push(point.z);
      }
      assert.ok(Math.max(...depths)-Math.min(...depths)>.002);
      assert.equal(vehicle.cabin.stats.badgeFits.filter(f=>f.front===front&&f.surfaceFitted).length,steering?1:2);
    }
    const moving=badges.find(mesh=>mesh.userData.parts.includes('Steering_surface_bound_official_shield'));
    const fixed=badges.find(mesh=>mesh!==moving);
    const centered=moving.matrixWorld.clone(),seat=fixed.matrixWorld.clone();
    vehicle.updateSteering(.8);
    vehicle.group.updateMatrixWorld(true);
    assert.ok(vehicle.cabin.steeringRotation>.4);
    assert.ok(!moving.matrixWorld.equals(centered),'badge turns with the wheel');
    assert.ok(fixed.matrixWorld.equals(seat),'seat badges stay fixed');
    vehicle.updateSteering(0);
    vehicle.group.updateMatrixWorld(true);
    assert.ok(moving.matrixWorld.equals(centered),'releasing input centres the wheel');
    scan.geometry.dispose();
  }finally{vehicle.dispose();original.dispose();}
});

test('Headlight emission and anchors originate on the two real source projector lenses',async()=>{
  const vehicle=prepareSuppliedKoenigsegg(await parse());
  try{
    const {fixtures,stats,group}=vehicle.headlights;
    assert.equal(fixtures.length,2);assert.equal(stats.flareBillboards,false);assert.ok(stats.triangles>0&&stats.triangles<500);
    assert.equal(group.children.length,1);assert.equal(group.children[0].isMesh,true);
    for(const [i,fixture] of fixtures.entries()){
      const [x,y,z]=vehicle.attachments.headlights[i],{min,max}=fixture.sourceBounds;
      near(x,(min[0]+max[0])/2,1e-7);near(y,(min[1]+max[1])/2,1e-7);
      assert.ok(z-max[2]>.0003&&z-max[2]<.0004);assert.ok(z<1.91);
      assert.ok(fixture.emitterTriangles>100);assert.ok(fixture.target[2]>z+20&&fixture.target[1]<y);
    }
    assert.ok(Math.abs(fixtures[0].position[0]+fixtures[1].position[0])<1e-5);
  }finally{vehicle.dispose();}
});

test('Dashboard uses source-fitted instruments, four framed vents and the original three rotary controls',async()=>{
  const vehicle=prepareSuppliedKoenigsegg(await parse());
  try{
    assert.deepEqual(vehicle.cabin.stats.dashboard,{integrated:true,sourceCluster:true,ventCount:4,sourceRotaries:3});
    const names=vehicle.cabin.group.getObjectsByProperty('isMesh',true).flatMap(m=>m.userData.parts||[m.name]);
    assert.ok(names.includes('Fitted_driver_cluster_screen'));assert.ok(names.includes('Sculpted_integrated_center_stack'));
    assert.ok(!names.some(n=>/Digital_driver_cluster_bezel|Climate_satin_rotary|Integrated_center_screen_cradle/.test(n)));
  }finally{vehicle.dispose();}
});
