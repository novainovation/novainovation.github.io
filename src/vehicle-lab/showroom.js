import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {createStudyVehicle,cabinOcclusion,inspectVehicleGeometry,inspectCabinWheelSightlines,inspectCabinClearance} from './vehicle.js';
import './showroom.css';

const renderer=new T.WebGLRenderer({canvas:document.getElementById('atelier-canvas'),antialias:true,powerPreference:'low-power'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene();scene.background=new T.Color('#24292d');
scene.fog=new T.Fog('#24292d',12,32);
const camera=new T.PerspectiveCamera(38,innerWidth/innerHeight,.025,60);
const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment();
const environment=pmrem.fromScene(room,.06);scene.environment=environment.texture;scene.environmentIntensity=.85;room.dispose();pmrem.dispose();
const floor=new T.Mesh(new T.PlaneGeometry(100,100),new T.MeshStandardMaterial({color:'#272b2e',roughness:.83,metalness:.05}));
floor.rotation.x=-Math.PI/2;floor.position.y=-.012;floor.receiveShadow=true;scene.add(floor);
const hemisphere=new T.HemisphereLight('#d6e1eb','#343536',1.25);scene.add(hemisphere);
const key=new T.DirectionalLight('#e8e9e6',2.8);key.position.set(4,7,4);key.castShadow=true;
key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.5,far:20});
key.shadow.bias=-.0003;key.shadow.normalBias=.012;scene.add(key);
const strip=new T.DirectionalLight('#bfd4e5',1.25);strip.position.set(-4,3,-3);scene.add(strip);
const warm=new T.DirectionalLight('#e3d3bc',.65);warm.position.set(5,1.5,-4);scene.add(warm);
const cabinFill=new T.PointLight('#d0def0',0,2,2);scene.add(cabinFill);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=false;controls.enablePan=false;
controls.target.set(0,.57,0);controls.minDistance=3.3;controls.maxDistance=13;
controls.maxPolarAngle=Math.PI*.49;controls.minPolarAngle=.12;
let vehicle=null,model='nocturne',view='front-quarter',inside=false,frames=0,auto=false,disposed=false,drawPending=false,loading=false;
let yaw=0,pitch=0,drag=null,labError=null,rotationFrame=0,drawCost=0;
const params=new URLSearchParams(location.search);model=['jesko','supplied'].includes(params.get('model'))?params.get('model'):'nocturne';
const views={
  'front-quarter':{label:'Front three-quarter',pos:[5.0,2.18,6.0],target:[0,.63,0],fov:35},
  'rear-quarter':{label:'Rear three-quarter',pos:[-4.7,2.05,-5.8],target:[0,.64,0],fov:35},
  side:{label:'Side profile',pos:[7.9,1.40,0],target:[0,.64,0],fov:35},
  front:{label:'Front elevation',pos:[0,1.38,7.9],target:[0,.63,0],fov:34},
  rear:{label:'Rear elevation',pos:[0,1.42,-7.9],target:[0,.63,0],fov:34},
  roof:{label:'Canopy, roof and deck junction',pos:[3.35,4.35,-2.65],target:[0,.73,-.15],fov:35},
  cockpit:{label:'Driver POV · full enclosure',interior:true,fov:58},
  passenger:{label:'Cabin overview',interior:true,pos:[.02,1.035,-.80],target:[0,.70,.54],fov:74},
  door:{label:'Door lining · no outside wheel visibility',interior:true,pos:[.24,.99,-.30],target:[.68,.55,.03],fov:65},
  seat:{label:'Seat tailoring and console',interior:true,pos:[.08,1.10,.16],target:[-.28,.59,-.46],fov:70},
};

function applyCamera() {
  if(!vehicle)return;const shot=views[view];inside=!!shot.interior;
  controls.enabled=!inside;vehicle.root.rotation.y=0;
  scene.background.set(inside?'#343b40':'#24292d');scene.fog.color.copy(scene.background);
  scene.environmentIntensity=inside?.55:.85;hemisphere.intensity=inside?1.15:1.25;
  cabinFill.position.set(0,1.04,-.02+vehicle.design.cabinShift);cabinFill.intensity=inside?.52:0;
  let position,target;
  if(view==='cockpit'){position=vehicle.interior.camera.position;target=vehicle.interior.camera.target;}
   else {position=[...shot.pos];target=[...shot.target];if(inside){position[2]+=vehicle.design.cabinShift;target[2]+=vehicle.design.cabinShift;}}
   if(vehicle.imported&&view==='roof')position=position.map((value,i)=>target[i]+(value-target[i])*1.3);
  camera.position.set(...position);camera.fov=shot.fov;camera.lookAt(...target);
  const direction=new T.Vector3(...target).sub(camera.position).normalize();yaw=Math.atan2(direction.x,direction.z);pitch=Math.asin(direction.y);
  if(!inside){controls.target.set(...target);controls.update();}
  // Reserve the panel only in regular desktop UI. H gives an exactly centred inspection shot.
  const panelVisible=!document.body.classList.contains('clean-ui');
  camera.setViewOffset(innerWidth,innerHeight,panelVisible?-(innerWidth>800?145:95):0,0,innerWidth,innerHeight);
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  document.getElementById('view-label').textContent=shot.label;
  document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
  requestDraw();
}
function draw(){
  drawPending=false;if(disposed||!vehicle||document.hidden)return;
  const start=performance.now();renderer.render(scene,camera);drawCost=performance.now()-start;frames++;
  document.getElementById('draw-state').textContent=auto?'TURNTABLE / 24 FPS CAP':'ON DEMAND / STATIC';
}
function requestDraw(){if(drawPending||disposed)return;drawPending=true;requestAnimationFrame(draw);}
controls.addEventListener('change',requestDraw);
async function loadModel(key){
  if(loading)return;loading=true;document.getElementById('lab-loader').hidden=false;
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  try{
    let next;
    if(key==='supplied'){
      const {createImportedVehicle}=await import('./imported-vehicle.js');
      next=await createImportedVehicle(event=>{document.querySelector('#lab-loader p').textContent=event.total?`Loading your Koenigsegg · ${Math.round(event.loaded/event.total*100)}%`:'Loading your Koenigsegg…';});
    }else next=createStudyVehicle(key);
    vehicle?.root.removeFromParent();vehicle?.dispose();vehicle=next;model=key;labError=null;
    if(vehicle.imported&&views[view].interior)view='front-quarter';
    document.querySelectorAll('[data-view]').forEach(button=>{button.disabled=vehicle.imported&&!!views[button.dataset.view].interior;});
    scene.add(vehicle.root);vehicle.setSurface(document.getElementById('finish').value);
    document.getElementById('model-title').textContent=vehicle.design.name;
    document.getElementById('model-subtitle').textContent=vehicle.design.subtitle;
    document.getElementById('model-description').textContent=vehicle.design.description;
    document.getElementById('model-stats').textContent=`${vehicle.stats.parts} PARTS · ${Math.round(vehicle.stats.triangles/1000)}K TRIANGLES · ${vehicle.stats.meshes} MESHES · ${vehicle.imported?'YOUR .BLEND / NOT INTEGRATED':'WIP / NOT INTEGRATED'}`;
    document.querySelectorAll('[data-model]').forEach(b=>b.classList.toggle('active',b.dataset.model===key));
    applyCamera();
  }catch(error){labError=error.message;console.error(error);document.getElementById('model-stats').textContent=`MODEL ERROR: ${error.message}`;}
   finally{loading=false;document.getElementById('lab-loader').hidden=true;document.querySelector('#lab-loader p').textContent='Building the separate 3D study…';}
}
function setView(name){if(!views[name]||(vehicle?.imported&&views[name].interior))return;view=name;applyCamera();}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
document.querySelectorAll('[data-model]').forEach(b=>b.addEventListener('click',()=>loadModel(b.dataset.model)));
document.getElementById('finish').addEventListener('change',event=>{vehicle.setSurface(event.target.value);requestDraw();});
document.getElementById('light').addEventListener('change',event=>{
  const raking=event.target.value==='raking';key.position.set(...(raking?[5,1.6,2]:[4,7,4]));key.intensity=raking?3.3:2.8;
  strip.intensity=raking?.45:1.25;warm.intensity=raking?.15:.65;requestDraw();
});
async function exportBinary(){
  if(vehicle.imported)return vehicle.exportBinary();
  const mode=document.getElementById('finish').value;vehicle.setSurface('paint');
  const rotation=vehicle.root.rotation.y;vehicle.root.rotation.y=0;
  try{return await new GLTFExporter().parseAsync(vehicle.root,{binary:true,onlyVisible:false});}
  finally{vehicle.root.rotation.y=rotation;vehicle.setSurface(mode);requestDraw();}
}
document.getElementById('export-model').addEventListener('click',async event=>{
  event.target.disabled=true;
  try{const binary=await exportBinary(),blob=new Blob([binary],{type:'model/gltf-binary'}),url=URL.createObjectURL(blob);
    const link=document.createElement('a');link.href=url;link.download=`${vehicle.design.id}.glb`;link.click();URL.revokeObjectURL(url);
  }catch(error){console.error('GLB export failed',error);}finally{event.target.disabled=false;}
});
let lastAuto=0;
function rotate(now){
  if(!auto||disposed)return;rotationFrame=requestAnimationFrame(rotate);
  if(document.hidden||inside||now-lastAuto<1000/24)return;
  const dt=Math.min(.08,(now-lastAuto)/1000);lastAuto=now;vehicle.root.rotation.y+=dt*.20;draw();
}
document.getElementById('rotate-model').addEventListener('change',event=>{
  auto=event.target.checked;cancelAnimationFrame(rotationFrame);lastAuto=performance.now();if(auto)rotationFrame=requestAnimationFrame(rotate);requestDraw();
});
function clean(){document.body.classList.toggle('clean-ui');applyCamera();}
document.getElementById('clean-ui').addEventListener('click',clean);
window.addEventListener('keydown',event=>{if(event.target.matches('select,input'))return;if(event.key.toLowerCase()==='h')clean();});
renderer.domElement.addEventListener('pointerdown',event=>{
  if(!inside)return;drag={x:event.clientX,y:event.clientY,yaw,pitch};renderer.domElement.setPointerCapture(event.pointerId);
});
renderer.domElement.addEventListener('pointermove',event=>{
  if(!drag||!inside)return;yaw=drag.yaw-(event.clientX-drag.x)*.004;pitch=T.MathUtils.clamp(drag.pitch+(event.clientY-drag.y)*.004,-.85,.65);
  camera.lookAt(camera.position.clone().add(new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))));requestDraw();
});
renderer.domElement.addEventListener('pointerup',()=>{drag=null;});renderer.domElement.addEventListener('pointercancel',()=>{drag=null;});
window.addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);applyCamera();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)requestDraw();});
window.__vehicleLab={
  loadModel,setView,exportBinary,setSurface(mode){document.getElementById('finish').value=mode;vehicle.setSurface(mode);requestDraw();},
  getState(){return{model,view,loading,inside,frames,drawCpuMs:+drawCost.toFixed(2),error:labError,auto,stats:vehicle?.stats,
    camera:{position:camera.position.toArray(),direction:camera.getWorldDirection(new T.Vector3()).toArray()},render:{calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}};},
   occlusion(){return vehicle?.imported?{unsupported:true,reason:'Procedural cabin checks do not apply to an imported mesh'}:cabinOcclusion(vehicle);},
   inspectGeometry(){return vehicle?.imported?{unsupported:true,reason:'Use the imported GLB validation report'}:inspectVehicleGeometry(vehicle);},
   inspectWheelSightlines(){return vehicle?.imported?{unsupported:true,reason:'No authored procedural wheel targets'}:inspectCabinWheelSightlines(vehicle);},
   inspectCabinClearance(){return vehicle?.imported?{unsupported:true,reason:'No analytic canopy envelope'}:inspectCabinClearance(vehicle);},
   inspectImported(){return vehicle?.imported?vehicle.inspect():null;},
  dispose(){disposed=true;cancelAnimationFrame(rotationFrame);controls.dispose();vehicle?.dispose();environment.dispose();floor.geometry.dispose();floor.material.dispose();renderer.dispose();},
};
if(params.get('clean')==='1')document.body.classList.add('clean-ui');
view=views[params.get('view')]?params.get('view'):'front-quarter';loadModel(model);
