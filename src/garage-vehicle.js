/** Source-preserving cinematic adapter: fitted cabin and four measured wheel
 * axles for each supplied extra. Original buffers remain under a wrapper. */
import {Sv as GLTFLoader, ai as Box3, z as Vector3, zt as Group} from './vendor/three.js';
import {createGarageWheelRig} from './garage-wheel-rig.js';
import {createAventadorCabin} from './aventador-cabin.js';
import {createGarageCabin} from './garage-cabin.js';
import {sampleAction} from './cinematic-math.js';

const isGround = name => /^(GroundShadow|Ground|Shadow_Plane)$/i.test(name);

export function visibleVehicleBounds(root) {
  root.updateMatrixWorld(true);
  const bounds = new Box3();
  root.traverseVisible(object => {
    if(object.isMesh)bounds.union(new Box3().setFromObject(object));
  });
  return bounds;
}

export async function loadGarageVehicle(descriptor,{signal,onProgress=()=>{},beforeWork=async()=>{}}={}) {
  const response=await fetch(descriptor.asset,{signal});
  if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const total=Number(response.headers.get('content-length'))||0;
  let buffer;
  if(response.body){
    const reader=response.body.getReader(),chunks=[];let received=0;
    while(true){const {done,value}=await reader.read();if(done)break;chunks.push(value);received+=value.byteLength;onProgress(total?received/total:null);}
    const bytes=new Uint8Array(received);let offset=0;
    for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
    buffer=bytes.buffer;
  }else buffer=await response.arrayBuffer();
  signal?.throwIfAborted();onProgress(1);
  await beforeWork();signal?.throwIfAborted();
  // Yield before main-thread GLB parsing; prepared selections skip this path.
  if(typeof window!=='undefined')await new Promise(resolve=>{
    if('requestIdleCallback'in window)requestIdleCallback(resolve,{timeout:1500});else requestAnimationFrame(resolve);
  });
  signal?.throwIfAborted();
  const gltf=await new GLTFLoader().parseAsync(buffer,descriptor.asset.slice(0,descriptor.asset.lastIndexOf('/')+1));
  await beforeWork();
  const vehicle=prepareGarageVehicle(gltf,descriptor);
  if(signal?.aborted){vehicle.dispose();signal.throwIfAborted();}
  return vehicle;
}

export function prepareGarageVehicle(gltf,descriptor) {
  const group=new Group(),normalization=new Group();
  group.name=`Garage_${descriptor.id}`;group.add(normalization);normalization.add(gltf.scene);
  normalization.rotation.y=descriptor.rotationY||0;
  const geometries=new Set(),materials=new Set(),textures=new Set(),images=new Set(),hidden=[];
  gltf.scene.traverse(object=>{
    if(isGround(object.name)){object.visible=false;hidden.push(object.name);}
    // Imported studio lights must not change the shared highway's light slots.
    if(object.isLight)object.visible=false;
    if(!object.isMesh)return;
    object.castShadow=true;object.receiveShadow=true;geometries.add(object.geometry);
    for(const material of Array.isArray(object.material)?object.material:[object.material]){
      materials.add(material);
      for(const value of Object.values(material))if(value?.isTexture){textures.add(value);if(value.source?.data)images.add(value.source.data);}
    }
  });
  let disposed=false,wheelRig=null,cabin=null;
  function dispose(){
    if(disposed)return;disposed=true;
    cabin?.dispose();wheelRig?.dispose();geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());
    images.forEach(image=>image.close?.());group.removeFromParent();group.clear();
  }
  try{
    let bounds=visibleVehicleBounds(group),size=bounds.getSize(new Vector3());
    if(!Number.isFinite(size.length())||size.z<=0||size.y<=0)throw new Error('Model xe không có hình học hợp lệ');
    normalization.scale.setScalar(4.7/size.z);bounds=visibleVehicleBounds(group);
    const center=bounds.getCenter(new Vector3());normalization.position.set(-center.x,-bounds.min.y,-center.z);
    bounds=visibleVehicleBounds(group);size=bounds.getSize(new Vector3());
    let meshCount=0,triangles=0;
    group.traverseVisible(object=>{if(object.isMesh){meshCount++;triangles+=(object.geometry.index?.count??object.geometry.attributes.position.count)/3;}});
    wheelRig=createGarageWheelRig(group,descriptor.id);
    cabin=descriptor.id==='lamborghini-aventador'?createAventadorCabin({source:group}):createGarageCabin({source:group,id:descriptor.id});group.add(cabin.group);
    const state={transform:0,aero:0,driveBlend:0,run:0,phase:0,leftHip:0,rightHip:0,supportHeight:0,flight:0};
    let inside=false;
    const getGlassState=()=>({mode:inside?'cabin':'clear-exterior',opacity:inside?.022:descriptor.id==='lamborghini-aventador'?.28:.27,transmission:0});
    return {group,dispose,wheelRig,cabin,state,wheels:wheelRig.wheels,
      setCabinMode(value){inside=value;cabin.setMode(value);},getOpticsMode(){return inside?'cabin':'clear-exterior';},getGlassState,getCabinGlassOpacity(){return getGlassState().opacity;},
      updateSteering(value){cabin.updateSteering(value);},updateCabin(){},getRigState(){return wheelRig.getState();},
      updateTransform(progress){const action=sampleAction(progress);state.driveBlend=action.transform;state.run=action.run;state.phase=action.phase;},
      stats:{id:descriptor.id,name:descriptor.name,asset:descriptor.asset,assemblyUUID:group.uuid,imported:true,
      meshCount,triangles,materialCount:materials.size,textureCount:textures.size,staticDisplay:false,wheelCount:wheelRig.wheels.length,
      wheelRig:wheelRig.stats,cabin:cabin?.stats||null,hiddenGroundObjects:hidden,
      bounds:{min:bounds.min.toArray(),max:bounds.max.toArray(),size:size.toArray()}}};
  }catch(error){dispose();throw error;}
}
