import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {Sv as GLTFLoader, ai as Box3, z as Vector3} from '../src/vendor/three.js';
import {prepareSuppliedKoenigsegg, SUPPLIED_VEHICLE_ID} from '../src/supplied-koenigsegg.js';
import {validateVehicleGlb} from './vehicle-glb-validation.mjs';
import {Raycaster} from 'three';
import {CABIN_EYE,CABIN_TARGET} from '../src/luxury-cabin.js';
import {samplePrimeCamera} from '../src/prime-camera.js';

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
  const baseline=prepareSuppliedKoenigsegg(await parse(),{decorate:false}),vehicle=prepareSuppliedKoenigsegg(await parse());
  const signature=root=>root.getObjectsByProperty('isMesh',true).filter(m=>!m.material.name.startsWith('Luxury_')).map(m=>({name:m.name,
    positions:createHash('sha256').update(Buffer.from(m.geometry.attributes.position.array.buffer)).digest('hex'),
    normals:createHash('sha256').update(Buffer.from(m.geometry.attributes.normal.array.buffer)).digest('hex'),
    material:m.material.toJSON(),visible:m.visible}));
  try{
    const before=signature(baseline.group);
    vehicle.setCabinMode(true);vehicle.updateCabin(108,5200,3);vehicle.setCabinMode(false);
    const after=signature(vehicle.group);
    // UUIDs differ across independently parsed models; all material values must not.
    const clean=items=>items.map(({material,...rest})=>{const {uuid,...values}=material;return{...rest,material:values};});
    assert.deepEqual(clean(after),clean(before));
    assert.equal(vehicle.cabin.stats.seatCount,2);assert.ok(vehicle.cabin.stats.authoredParts>100);
    assert.ok(vehicle.cabin.stats.meshCount<22&&vehicle.cabin.stats.triangles<50000);
    const trimMaterials=new Map(vehicle.cabin.group.getObjectsByProperty('isMesh',true).map(mesh=>[mesh.material.name,mesh.material]));
    assert.equal(trimMaterials.get('Luxury_Crimson_nappa').color.getHexString(),'721321');
    assert.equal(trimMaterials.get('Luxury_Obsidian_nappa').color.getHexString(),'111317');
    assert.equal(trimMaterials.get('Luxury_Crimson_tailoring').color.getHexString(),'b9283a');
    assert.equal(trimMaterials.get('Luxury_Red_ambient_channel').emissive.getHexString(),'f0253d');
    assert.ok([...trimMaterials.keys()].every(name=>!/cognac|champagne|ivory/i.test(name)));
  }finally{baseline.dispose();vehicle.dispose();}
});

test('Cabin eye is clear of source surfaces and looks through the original windshield',async()=>{
  const vehicle=prepareSuppliedKoenigsegg(await parse());
  try{
    vehicle.group.updateMatrixWorld(true);
    const eye=new Vector3(...CABIN_EYE),direction=new Vector3(...CABIN_TARGET).sub(eye).normalize();
    const ray=new Raycaster(eye,direction,.008,4),hits=ray.intersectObject(vehicle.group,true);
    assert.ok(hits.length);assert.ok(hits[0].distance>.65);assert.equal(hits[0].object.material.name,'Window Glass');
    ray.set(eye,new Vector3(0,1,0));const roof=ray.intersectObject(vehicle.group,true)[0];assert.ok(roof.distance>.04);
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
    assert.equal(vehicle.group.getObjectsByProperty('isMesh',true).find(m=>m.material.name==='Window Glass').visible,true);
    const sourceBounds=vehicle.stats.bounds,actual=new Box3().setFromObject(vehicle.cabin.group,true);
    for(let axis=0;axis<3;axis++){assert.ok(actual.min.getComponent(axis)>=sourceBounds.min[axis]-.005);assert.ok(actual.max.getComponent(axis)<=sourceBounds.max[axis]+.005);}
  }finally{vehicle.dispose();}
});

test('Cabin optics use a disposable clone and the exit crosses glass rather than the painted shell',async()=>{
  const vehicle=prepareSuppliedKoenigsegg(await parse());
  try{
    const glass=vehicle.group.getObjectsByProperty('isMesh',true).find(m=>m.material.name==='Window Glass');
    const original=glass.material,values=JSON.stringify(original.toJSON());
    vehicle.setCabinMode(true);assert.notEqual(glass.material,original);assert.equal(glass.material.opacity,.035);
    assert.equal(JSON.stringify(original.toJSON()),values);
    vehicle.setCabinMode(false);assert.equal(glass.material,original);assert.equal(JSON.stringify(original.toJSON()),values);
    vehicle.group.updateMatrixWorld(true);
    const from=samplePrimeCamera(.08).pos.clone(),to=samplePrimeCamera(.11).pos.clone();
    const ray=new Raycaster(from,to.clone().sub(from).normalize(),0,from.distanceTo(to));
    const hits=ray.intersectObject(vehicle.group,true);assert.equal(hits.length,1);assert.equal(hits[0].object.material.name,'Window Glass');
  }finally{vehicle.dispose();}
});
