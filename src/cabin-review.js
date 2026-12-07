/** Opt-in model-fit workbench, not a second runtime in the portfolio. */
import {Gu as Renderer,Wc as Scene,jt as Camera,zt as Group,ov as Hemisphere,Da as Directional,
  K2 as PMREM,xx as Room,et as SRGB,fu as ACES} from './vendor/three.js';
import {createSuppliedKoenigsegg} from './supplied-koenigsegg.js';
import {CABIN_VIEWS} from './luxury-cabin.js';

const renderer=new Renderer({canvas:document.getElementById('canvas'),antialias:true,powerPreference:'low-power'});
renderer.setPixelRatio(1);renderer.outputColorSpace=SRGB;renderer.toneMapping=ACES;renderer.toneMappingExposure=.95;
const scene=new Scene(),camera=new Camera(66,innerWidth/innerHeight,.008,100);
const room=new Room(),pmrem=new PMREM(renderer);scene.environment=pmrem.fromScene(room,.05).texture;room.dispose();pmrem.dispose();scene.environmentIntensity=.40;
scene.add(new Hemisphere(0xfff0dc,0x121b27,1.1));
const sun=new Directional(0xf2dfc5,2);sun.position.set(2,5,5);scene.add(sun);
const rig=new Group();scene.add(rig);
const shots={...CABIN_VIEWS,outside:{p:[4.5,1.8,5.7],t:[0,.62,0],fov:42}};
let vehicle,view='driver',decorated=true;
function draw(){
  const shot=shots[view];camera.position.set(...shot.p);camera.lookAt(...shot.t);camera.fov=shot.fov;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  vehicle?.setCabinMode?.(view!=='outside');renderer.setSize(innerWidth,innerHeight);renderer.render(scene,camera);
}
function setView(name){if(!shots[name])return;view=name;draw();}
document.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>setView(button.dataset.view)));
document.getElementById('toggle').addEventListener('click',()=>{decorated=!decorated;if(vehicle.cabin)vehicle.cabin.group.visible=decorated;draw();});
window.addEventListener('resize',draw);
async function init(){try{
  vehicle=await createSuppliedKoenigsegg();rig.add(vehicle.group);draw();
  document.getElementById('status').textContent=vehicle.cabin?'SOURCE + LUXURY TRIM':'SOURCE INTERIOR';
  window.__cabinReview={setView,draw,getState:()=>({view,decorated,stats:vehicle.stats,camera:camera.position.toArray()}),vehicle};
}catch(error){document.getElementById('status').textContent=error.message;throw error;}}
init();
