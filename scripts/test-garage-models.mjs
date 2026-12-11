import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createGarageModels} from '../src/garage-models.js';
import {garageVehicles,DEFAULT_VEHICLE_ID} from '../src/vehicle-catalog.js';
import {prepareGarageVehicle} from '../src/garage-vehicle.js';
import {Sv as Loader,ai as Box3,z as Vector3} from '../src/vendor/three.js';
import {Raycaster,PerspectiveCamera} from 'three';
import {GARAGE_SHOTS,fitGarageShot} from '../src/garage-camera.js';
import {routeOffset,sampleRouteFlight} from '../src/route-camera.js';

const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return{promise,resolve,reject};};
const candidate=id=>({stats:{id},disposed:0,dispose(){this.disposed++;}});
test('Fleet keeps all prepared cars, reuses cached selections and preserves the active car after failure',async()=>{
  const loads=[],models=[],commits=[],progress=[];let fail=false;
  const store=createGarageModels({defaultId:DEFAULT_VEHICLE_ID,load:async(id,{onProgress})=>{loads.push(id);if(fail)throw new Error('offline');onProgress(1.6);onProgress(-.1);onProgress(null);const c=candidate(id);models.push(c);return c;},commit:m=>commits.push(m?.stats.id||DEFAULT_VEHICLE_ID),onState:state=>{if(state.status==='loading')progress.push(state.progress);}});
  assert.deepEqual(loads,[]);assert.equal(store.getState().selected,DEFAULT_VEHICLE_ID);
  await store.select('ferrari');assert.deepEqual(progress.slice(0,4),[0,1,0,null]);fail=true;assert.equal(await store.select('apollo'),false);assert.equal(store.getState().selected,'ferrari');assert.equal(models[0].disposed,0);
  fail=false;await store.select('bmw');assert.equal(models[0].disposed,0);assert.equal(models[1].disposed,0);
  await store.select('ferrari');await store.select(DEFAULT_VEHICLE_ID);assert.equal(models[1].disposed,0);assert.deepEqual(commits,['ferrari','bmw','ferrari',DEFAULT_VEHICLE_ID]);
  assert.deepEqual(loads,['ferrari','apollo','bmw']);store.dispose();assert.ok(models.every(model=>model.disposed===1));
});
test('Rapid selections are last-wins; superseded cars finish into cache without a stale visual commit',async()=>{
  const first=deferred(),preparing=deferred(),commits=[],a=candidate('a'),b=candidate('b');let aborted=false;
  const store=createGarageModels({defaultId:DEFAULT_VEHICLE_ID,load:(id,{signal})=>{if(id==='a'){signal.addEventListener('abort',()=>aborted=true);return first.promise;}return Promise.resolve(b);},prepare:async model=>{if(model===b)await preparing.promise;},commit:m=>commits.push(m?.stats.id||DEFAULT_VEHICLE_ID)});
  const pendingA=store.select('a'),pendingB=store.select('b');assert.equal(aborted,false);
  first.resolve(a);assert.equal(await pendingA,false);assert.equal(a.disposed,0);
  await store.select(DEFAULT_VEHICLE_ID);preparing.resolve();assert.equal(await pendingB,false);assert.equal(b.disposed,0);assert.deepEqual(commits,[DEFAULT_VEHICLE_ID]);
  await store.select('a');assert.equal(store.getState().selected,'a');store.dispose();assert.equal(a.disposed,1);assert.equal(b.disposed,1);
});
test('Background fleet preparation is serial, deduplicates selection requests and retries failed members',async()=>{
  const gate=deferred(),loads=[],models=[],commits=[];let fail=true,inflight=0,max=0;
  const store=createGarageModels({defaultId:DEFAULT_VEHICLE_ID,ids:['a','b','c'],load:async id=>{loads.push(id);inflight++;max=Math.max(max,inflight);if(id==='a')await gate.promise;inflight--;if(id==='b'&&fail)throw Error('offline');const model=candidate(id);models.push(model);return model;},commit:vehicle=>commits.push(vehicle?.stats.id)});
  const preload=store.preloadAll(),selected=store.select('a');gate.resolve();await selected;await preload;
  assert.deepEqual(loads,['a','b','c']);assert.equal(max,1);assert.deepEqual(commits,['a']);assert.equal(store.getState().preload.complete,true);assert.deepEqual(store.getState().preload.failed,['b']);
  fail=false;assert.equal(await store.retry('b'),true);await store.select('a');assert.deepEqual(loads,['a','b','c','b']);store.dispose();assert.ok(models.every(model=>model.disposed===1));
});
test('Five distinct route origins and smooth bounded camera-flight endpoints support reduced motion',()=>{
  assert.deepEqual([0,1,2,3,4].map(routeOffset),[0,30,60,90,120]);
  assert.deepEqual(sampleRouteFlight(0),{blend:0,lift:0,pullback:0,done:false});
  const last=sampleRouteFlight(1);assert.equal(last.blend,1);assert.equal(last.done,true);assert.ok(Math.abs(last.lift)<1e-12);
  let previous=-1;for(let i=0;i<=1000;i++){const sample=sampleRouteFlight(i/1000);assert.ok(sample.blend>=previous&&sample.blend<=1);assert.ok(sample.lift>=0&&sample.lift<=3.2);previous=sample.blend;}
  assert.equal(sampleRouteFlight(.5,{reducedMotion:true}).lift,0);assert.equal(sampleRouteFlight(.5,{reducedMotion:true}).pullback,0);
  const epsilon=1e-5;
  assert.ok(sampleRouteFlight(epsilon).lift/epsilon<.01,'flight lift starts with zero velocity');
  assert.ok(sampleRouteFlight(1-epsilon).lift/epsilon<.01,'flight lift ends with zero velocity');
});
test('Dispose aborts in-flight loads and disposes their eventual results',async()=>{
  const pending=deferred(),c=candidate('c');let signal;
  const store=createGarageModels({defaultId:DEFAULT_VEHICLE_ID,load:(_,options)=>{signal=options.signal;return pending.promise;}});
  const result=store.select('c');store.dispose();assert.equal(signal.aborted,true);pending.resolve(c);assert.equal(await result,false);assert.equal(c.disposed,1);assert.equal(await store.select('c'),false);
});

/** Skip image decoding only in Node geometry tests, keeping all BIN geometry and
 * node transforms. The browser suite separately loads every real embedded map. */
export async function parseGeometry(bytes){
  const length=bytes.readUInt32LE(12),json=JSON.parse(bytes.subarray(20,20+length).toString().trim());
  json.materials=(json.materials||[]).map(m=>({name:m.name}));
  const text=Buffer.from(JSON.stringify(json)),padded=Math.ceil(text.length/4)*4,bin=bytes.subarray(20+length),out=Buffer.alloc(20+padded+bin.length,32);
  bytes.copy(out,0,0,20);out.writeUInt32LE(out.length,8);out.writeUInt32LE(padded,12);text.copy(out,20);bin.copy(out,20+padded);
  return new Loader().parseAsync(out.buffer.slice(out.byteOffset,out.byteOffset+out.byteLength),'');
}
test('All five names are accurate and the four optimized derivatives are local self-contained GLBs',async()=>{
  assert.deepEqual(garageVehicles.map(v=>v.name),['Koenigsegg Jesko','Ferrari LaFerrari','Lamborghini Aventador','Apollo Project Evo','BMW M4 Widebody']);
  assert.equal(new Set(garageVehicles.map(v=>v.asset)).size,5);
  const manifest=JSON.parse(await readFile('evidence/garage-collection/asset-preparation.json','utf8'));
  for(const descriptor of garageVehicles.slice(1)){
    const bytes=await readFile(`public${descriptor.asset}`),json=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString().trim());
    const record=manifest.records.find(r=>r.id===descriptor.id);
    assert.equal(createHash('sha256').update(bytes).digest('hex'),record.after.sha256);
    assert.equal(bytes.readUInt32LE(8),bytes.length);assert.equal(json.buffers.length,1);assert.equal(json.buffers[0].uri,undefined);
    assert.ok(json.images.length>0);assert.ok(json.images.every(i=>i.bufferView!==undefined&&!i.uri));
    assert.ok(!json.extensionsRequired?.some(e=>/draco|meshopt/i.test(e)),'no extra runtime geometry decoder');
    assert.ok(bytes.length<20e6);assert.ok(record.after.bytes<record.before.bytes);assert.equal(record.sourceUnchanged,true);
  }
});
test('All three Garage shots fit the entire car beside the card on desktop, laptop, touch and hidden HUD',()=>{
  const bounds={min:[-1.25,0,-2.35],max:[1.25,1.5,2.35]};
  for(const [width,height,left]of [[1440,900,.31],[1366,768,.33],[1024,768,.44],[844,390,.40],[1440,900,.04]]){
    for(const shot of Object.values(GARAGE_SHOTS)){
      const frame=fitGarageShot(shot,bounds,{aspect:width/height,left}),camera=new PerspectiveCamera(frame.fov,width/height,.05,360);
      camera.position.copy(frame.position);camera.lookAt(frame.target);camera.updateMatrixWorld(true);
      for(const x of [bounds.min[0],bounds.max[0]])for(const y of [0,1.5])for(const z of [-2.35,2.35]){
        const p=new Vector3(x,y,z).project(camera),screenX=(p.x+1)/2;
        assert.ok(screenX>left&&screenX<.96,`${width} / ${screenX}`);assert.ok(Math.abs(p.y)<.8);
      }
    }
  }
});
for(const descriptor of garageVehicles.slice(1))test(`${descriptor.name} is upright, grounded, nose +Z; normalization preserves source buffers/transforms and disposes resources`,async()=>{
  const gltf=await parseGeometry(await readFile(`public${descriptor.asset}`));
  const snapshots=[];gltf.scene.traverse(o=>{snapshots.push({o,position:o.position.toArray(),rotation:o.quaternion.toArray(),scale:o.scale.toArray(),material:o.material,geometry:o.geometry,array:o.geometry?.attributes.position.array.slice()});});
  const model=prepareGarageVehicle(gltf,descriptor),size=model.stats.bounds.size;
  assert.ok(Math.abs(size[2]-4.7)<1e-5);assert.ok(size[0]>1.8&&size[0]<2.5);assert.ok(size[1]>.9&&size[1]<1.5);assert.ok(Math.abs(model.stats.bounds.min[1])<1e-5);
  assert.equal(model.stats.staticDisplay,false);assert.equal(model.stats.wheelCount,4);assert.ok(model.stats.triangles>100000&&model.stats.triangles<500000);
  for(const s of snapshots){assert.deepEqual(s.o.position.toArray(),s.position);assert.deepEqual(s.o.quaternion.toArray(),s.rotation);assert.deepEqual(s.o.scale.toArray(),s.scale);if(s.geometry){assert.equal(s.o.geometry,s.geometry);if(!/Window|Glass|^Object_(60|62)$/.test(s.o.name))assert.equal(s.o.material,s.material);assert.deepEqual(s.o.geometry.attributes.position.array,s.array);}}
  const landmark=descriptor.id==='ferrari-laferrari'?'LaFerrari_Front_headlights001_0':descriptor.id==='lamborghini-aventador'?'Headlights_1':descriptor.id==='bmw-m4-widebody'?'Object_68':'Wheel1A_LF';
  const marker=model.group.getObjectByName(landmark);assert.ok(marker,landmark);assert.ok(new Box3().setFromObject(marker).getCenter(new Vector3()).z>.7,'actual front landmark must face +Z');
  const before=model.wheelRig.getState();assert.deepEqual(before.map(w=>w.name),['FL','FR','RL','RR']);
  assert.ok(before.every(w=>w.radius>.25&&w.radius<.45&&w.spinMeshes>0));
  assert.ok(before.every(w=>w.name[0]==='F'?w.position[2]>.8:w.position[2]<-.8));
  const sample=model.wheelRig.wheels.map(w=>{const mesh=w.obj.children[0],p=mesh.geometry.attributes.position;return {mesh,point:new Vector3().fromBufferAttribute(p,0),center:new Vector3(...w.center)};});
  model.group.updateMatrixWorld(true);const distances=sample.map(s=>s.point.clone().applyMatrix4(s.mesh.matrixWorld).distanceTo(s.center));
  model.wheelRig.update(.45,.5);model.group.updateMatrixWorld(true);const after=model.wheelRig.getState();
  after.forEach((w,i)=>{assert.ok(Math.abs(w.rotation-before[i].rotation)>.5);assert.deepEqual(w.position,before[i].position);assert.equal(w.steering,w.name[0]==='F'?.025:0);const s=sample[i];assert.ok(Math.abs(s.point.clone().applyMatrix4(s.mesh.matrixWorld).distanceTo(s.center)-distances[i])<1e-5,'wheel rotates about its centre, not the vehicle origin');});
  const disposals={geometry:0,material:0};const geometry=new Set(snapshots.map(s=>s.geometry).filter(Boolean)),materials=new Set(snapshots.flatMap(s=>s.material?[s.material].flat():[]));
  geometry.forEach(g=>g.addEventListener('dispose',()=>disposals.geometry++));materials.forEach(m=>m.addEventListener('dispose',()=>disposals.material++));
  model.dispose();model.dispose();assert.equal(disposals.geometry,geometry.size);assert.equal(disposals.material,materials.size);assert.equal(model.group.children.length,0);
});

for(const descriptor of garageVehicles.filter(v=>!['koenigsegg-supplied','lamborghini-aventador'].includes(v.id)))test(`${descriptor.name} has a bounded authored cabin, usable views and reversible source optics`,async()=>{
  const model=prepareGarageVehicle(await parseGeometry(await readFile(`public${descriptor.asset}`)),descriptor);
  try{
    const cabin=model.cabin;assert.equal(cabin.stats.available,true);assert.ok(cabin.stats.authoredParts>=140);assert.equal(cabin.stats.seatCount,2);
    assert.ok(cabin.stats.sourceInterior.reviewedMeshes>0);assert.ok(cabin.stats.sourceInterior.replacedTriangles>1000);assert.equal(cabin.stats.sourceInterior.originalBuffersPreserved,true);
    assert.ok(cabin.stats.meshCount<=30);assert.ok(cabin.stats.triangles<80000);assert.ok(cabin.stats.glassObjects>0);
    for(const view of Object.values(cabin.views)){assert.ok(view.p.every(Number.isFinite));assert.ok(Math.abs(view.p[0])<.7&&view.p[1]>.8&&view.p[1]<1.2);}
    const before=model.getGlassState();model.setCabinMode(true);assert.equal(model.getGlassState().mode,'cabin');model.setCabinMode(false);assert.deepEqual(model.getGlassState(),before);
    model.updateTransform(.58);assert.ok(model.state.driveBlend>.4);model.updateTransform(0);assert.equal(model.state.driveBlend,0);
    model.group.updateMatrixWorld(true);const eye=new Vector3(...cabin.views.driver.p),ray=new Raycaster();
    for(const wheel of model.wheels){const direction=wheel.pivot.position.clone().sub(eye);ray.set(eye,direction.clone().normalize());ray.far=direction.length();assert.ok(ray.intersectObject(cabin.enclosure,true).length>0,`${wheel.name} is hidden by the closed cabin`);}
    assert.equal(cabin.group.getObjectsByProperty('isMesh',true).some(mesh=>mesh.receiveShadow||mesh.castShadow),false);
    if(descriptor.id==='apollo-project-evo'){
      const original=model.group.getObjectByName('ChassisBase'),remainder=model.group.getObjectByName('ChassisBase_preserved_canopy');
      assert.equal(remainder.material,original.material,'mixed Apollo chassis keeps its exterior material');
      const seatsEye=new Vector3(...cabin.views.seats.p);
      for(const side of [-1,1]){
        const direction=new Vector3(side*.45843,.71249,-.31110).sub(seatsEye);
        ray.set(seatsEye,direction.clone().normalize());ray.far=direction.length()+.01;
        assert.equal(ray.intersectObject(remainder,false).length,0,'old Apollo belt guides cannot cross the new shoulder bolsters');
      }
    }
    if(descriptor.id==='bmw-m4-widebody'){
      const original=model.group.getObjectByName('Object_53'),remainder=model.group.getObjectByName('Object_53_preserved_canopy');
      assert.equal(remainder.material,original.material,'mixed BMW paint keeps its exterior material');
      for(const point of [[.1333,.7976,.4693],[.0174,1.1635,.3031]]){
        const direction=new Vector3(...point).sub(eye);ray.set(eye,direction.clone().normalize());ray.far=direction.length()+.004;
        assert.equal(ray.intersectObject(remainder,false).length,0,'old BMW centre vents/mirror cannot cover the authored cabin');
      }
    }
  }finally{model.dispose();}
});

test('The new Aventador cabin has two seats, closed enclosure and source-restoring optical glass',async()=>{
  const descriptor=garageVehicles.find(v=>v.id==='lamborghini-aventador'),gltf=await parseGeometry(await readFile(`public${descriptor.asset}`));
  const originals=new Map(gltf.scene.getObjectsByProperty('isMesh',true).filter(m=>/Window/.test(m.name)).map(m=>[m,m.material]));
  const model=prepareGarageVehicle(gltf,descriptor);
  try{
    const cabin=model.cabin;assert.equal(cabin.stats.seatCount,2);assert.equal(cabin.stats.glassObjects,4);assert.ok(cabin.stats.meshCount<30);assert.ok(cabin.stats.triangles<80000);
    const box=new Box3().setFromObject(cabin.group);assert.ok(box.max.y<1.08&&box.max.x<.8&&box.min.x>-.8);
    for(const view of Object.values(cabin.views))assert.ok(view.p.every(Number.isFinite));
    cabin.setMode(true);assert.ok([...originals.keys()].filter(m=>['Front_Window','Back_Side_Windows','Door_Windows','Back_Window'].includes(m.name)).every(m=>m.material.opacity<.03));
    model.group.updateMatrixWorld(true);const eye=new Vector3(...cabin.views.driver.p),ray=new Raycaster();
    for(const wheel of model.wheelRig.wheels){const direction=wheel.pivot.position.clone().sub(eye);ray.set(eye,direction.clone().normalize());ray.far=direction.length();assert.ok(ray.intersectObject(cabin.enclosure,true).length>0,`${wheel.name} cannot be seen through missing floor/door`);}
    for(const x of [.305,.345,.385]){
      const direction=new Vector3(x,.775,.5568).sub(eye);ray.set(eye,direction.clone().normalize());ray.far=direction.length()-.001;
      assert.equal(ray.intersectObject(cabin.steering,true).length,0,'steering rim cannot obscure the cluster digits');
    }
    const seatsEye=new Vector3(...cabin.views.seats.p),seatsLook=new Vector3(...cabin.views.seats.t).sub(seatsEye);
    assert.ok(new Vector3(0,.947,.398).sub(seatsEye).dot(seatsLook)<0,'rear-view mirror is behind the Seats camera');
    cabin.setMode(false);assert.equal(model.group.getObjectByName('Front_Window').material.opacity,.28);
    cabin.dispose();for(const [mesh,material]of originals)assert.equal(mesh.material,material);
  }finally{model.dispose();}
});
