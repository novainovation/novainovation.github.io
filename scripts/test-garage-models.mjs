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

const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return{promise,resolve,reject};};
const candidate=id=>({stats:{id},disposed:0,dispose(){this.disposed++;}});
test('Garage load is lazy, keeps the old model during loading/failure and frees it only after commit',async()=>{
  const loads=[],models=[],commits=[],progress=[];let fail=false;
  const store=createGarageModels({defaultId:DEFAULT_VEHICLE_ID,load:async(id,{onProgress})=>{loads.push(id);if(fail)throw new Error('offline');onProgress(1.6);onProgress(-.1);onProgress(null);const c=candidate(id);models.push(c);return c;},commit:m=>commits.push(m?.stats.id||DEFAULT_VEHICLE_ID),onState:state=>{if(state.status==='loading')progress.push(state.progress);}});
  assert.deepEqual(loads,[]);assert.equal(store.getState().selected,DEFAULT_VEHICLE_ID);
  await store.select('ferrari');assert.deepEqual(progress,[0,1,0,null]);fail=true;assert.equal(await store.select('apollo'),false);assert.equal(store.getState().selected,'ferrari');assert.equal(models[0].disposed,0);
  fail=false;await store.select('bmw');assert.equal(models[0].disposed,1);assert.equal(models[1].disposed,0);
  await store.select(DEFAULT_VEHICLE_ID);assert.equal(models[1].disposed,1);assert.deepEqual(commits,['ferrari','bmw',DEFAULT_VEHICLE_ID]);
  assert.deepEqual(loads,['ferrari','apollo','bmw']);store.dispose();
});
test('Rapid selections are last-wins; stale loads/preparations are disposed without changing selection',async()=>{
  const first=deferred(),preparing=deferred(),commits=[],a=candidate('a'),b=candidate('b');let aborted=false;
  const store=createGarageModels({defaultId:DEFAULT_VEHICLE_ID,load:(id,{signal})=>{if(id==='a'){signal.addEventListener('abort',()=>aborted=true);return first.promise;}return Promise.resolve(b);},prepare:async model=>{if(model===b)await preparing.promise;},commit:m=>commits.push(m?.stats.id||DEFAULT_VEHICLE_ID)});
  const pendingA=store.select('a'),pendingB=store.select('b');assert.equal(aborted,true);
  first.resolve(a);assert.equal(await pendingA,false);assert.equal(a.disposed,1);
  await store.select(DEFAULT_VEHICLE_ID);preparing.resolve();assert.equal(await pendingB,false);assert.equal(b.disposed,1);assert.deepEqual(commits,[]);store.dispose();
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
  for(const s of snapshots){assert.deepEqual(s.o.position.toArray(),s.position);assert.deepEqual(s.o.quaternion.toArray(),s.rotation);assert.deepEqual(s.o.scale.toArray(),s.scale);if(s.geometry){assert.equal(s.o.geometry,s.geometry);if(!['Front_Window','Back_Side_Windows','Door_Windows','Back_Window'].includes(s.o.name))assert.equal(s.o.material,s.material);assert.deepEqual(s.o.geometry.attributes.position.array,s.array);}}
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
