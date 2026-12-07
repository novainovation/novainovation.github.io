/** Interactive concept desk, deliberately not presented as the user's real gear. */
import { Gu as WebGLRenderer, Wc as Scene, jt as PerspectiveCamera, zt as Group,
  xe as Mesh, Rn as BoxGeometry, To as CylinderGeometry, Pt as Material,
  Da as DirectionalLight, ov as HemisphereLight, rr as PointLight,
  et as SRGBColorSpace, fu as ACESFilmicToneMapping } from './vendor/three.js';
import { canvasTexture, roundedBox } from './optimus-truck.js';

export function createSetupViewer({ canvas }) {
  if (!canvas) return null;
  let renderer;
  try { renderer = new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'}); } catch { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio,1));renderer.outputColorSpace=SRGBColorSpace;
  renderer.toneMapping=ACESFilmicToneMapping;
  const scene=new Scene(), camera=new PerspectiveCamera(36,1,.1,30), desk=new Group();scene.add(desk);
  scene.add(new HemisphereLight('#b5d8ff','#141525',2.5));
  const key=new DirectionalLight('#e1ebff',3);key.position.set(3,5,4);scene.add(key);
  const neon=new PointLight('#377aff',10,7);neon.position.set(-1,1.3,0);scene.add(neon);
  const red=new PointLight('#fb435d',8,6);red.position.set(1,1,-.6);scene.add(red);
  const mats={black:new Material({color:'#111a2a',roughness:.4,metalness:.5}),metal:new Material({color:'#7c8a9e',roughness:.3,metalness:.8}),wood:new Material({color:'#3b2f2d',roughness:.68}),blue:new Material({color:'#2173ef',emissive:'#145bff',emissiveIntensity:2}),white:new Material({color:'#b7c9d9',roughness:.5})};
  const add=(g,mat,x,y,z)=>{const m=new Mesh(g,mat);m.position.set(x,y,z);desk.add(m);return m;};
  const box=(size,mat,pos,r=.02)=>add(roundedBox(...size,r),mat,...pos);
  box([3,.14,1.55],mats.wood,[0,.84,0]);
  for(const x of [-1.26,1.26])for(const z of [-.5,.5])box([.10,.8,.10],mats.black,[x,.4,z]);
  box([1.44,.87,.075],mats.black,[-.3,1.53,-.4]);
  box([.09,.4,.09],mats.metal,[-.3,1.07,-.45]);box([.52,.035,.32],mats.metal,[-.3,.945,-.39]);
  const screenTexture=canvasTexture(1024,640,c=>{
    c.fillStyle='#071122';c.fillRect(0,0,1024,640);c.fillStyle='#4c8fff';c.fillRect(0,0,1024,10);
    c.fillStyle='#738cae';c.font='22px monospace';c.fillText('nova / workspace',42,62);
    c.fillStyle='#e5efff';c.font='bold 64px sans-serif';c.fillText('Nova Inovation',44,207);
    c.fillStyle='#5e9dff';c.font='24px monospace';c.fillText('ideas → experiments → projects',44,259);
    const lines=['const next = createSomethingNew();','// a little curiosity goes a long way','await next.build();'];
    lines.forEach((text,i)=>{c.fillStyle=i===1?'#657b96':'#b7d2ed';c.fillText(text,44,366+i*45);});
  });
  const screenMat=new Material({map:screenTexture,emissive:'#fff',emissiveMap:screenTexture,emissiveIntensity:.8});
  box([1.33,.75,.008],screenMat,[-.3,1.54,-.355],.005);
  box([1.21,.024,.54],mats.black,[-.28,.936,.29]);
  for(let y=0;y<5;y++)for(let x=0;x<16;x++)box([.048,.025,.048],(x+y)%7===0?mats.blue:mats.white,[-.81+x*.067,.96,.12+y*.08],.006);
  box([.16,.07,.23],mats.black,[.6,.96,.3],.05);box([.022,.006,.04],mats.blue,[.6,1.0,.27],.004);
  box([.49,.86,.63],mats.black,[1.08,1.34,-.22],.045);
  box([.015,.74,.51],mats.metal,[.827,1.35,-.22],.012);
  for(const y of [1.12,1.37,1.62]){
    const fan=add(new CylinderGeometry(.095,.095,.025,32),mats.blue,1.08,y,.11);fan.rotation.x=Math.PI/2;
    const hub=add(new CylinderGeometry(.04,.04,.028,20),mats.black,1.08,y,.128);hub.rotation.x=Math.PI/2;
  }
  for(const x of [-1.12,.66])box([.19,.32,.22],mats.black,[x,1.08,-.47]);
  box([2.7,.018,.025],mats.blue,[0,.88,-.73],.005);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible=false,dead=false,id=null,last=performance.now(),lastDraw=0,framesRendered=0,idlePaused=true;
  const state={view:'desk',dragging:false,yaw:0,targetYaw:0,pitch:0,lastX:0,lastY:0};
  camera.position.set(3.6,3,4.8);
  const wake=()=>{if(!dead&&id===null){last=performance.now();id=requestAnimationFrame(render);}};
  const down=e=>{state.dragging=true;state.lastX=e.clientX;state.lastY=e.clientY;canvas.setPointerCapture(e.pointerId);wake();};
  const move=e=>{if(!state.dragging)return;state.targetYaw+=(e.clientX-state.lastX)*.012;state.pitch=Math.max(-.15,Math.min(.25,state.pitch+(e.clientY-state.lastY)*.004));state.lastX=e.clientX;state.lastY=e.clientY;wake();};
  const up=()=>{state.dragging=false;wake();};
  canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
  const resize=()=>{const {width,height}=canvas.parentElement.getBoundingClientRect();renderer.setSize(width,height,false);camera.aspect=width/Math.max(1,height);camera.updateProjectionMatrix();wake();};
  const ro=new ResizeObserver(resize);ro.observe(canvas.parentElement);resize();
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)wake();});io.observe(canvas);
  const bodyObserver=new MutationObserver(wake);bodyObserver.observe(document.body,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',wake);
  function render(now){
    id=null;if(dead)return;
    if(!visible||document.hidden||!document.body.classList.contains('entered')||document.body.classList.contains('hud-hidden')||document.body.classList.contains('needs-landscape')){idlePaused=true;return;}
    if(now-lastDraw<1000/24-1){id=requestAnimationFrame(render);return;}
    const dt=Math.min((now-last)/1000,.08);last=now;lastDraw=now;idlePaused=false;
    const orbit=state.view==='orbit'&&!state.dragging&&!reduced;
    if(orbit)state.targetYaw+=dt*.24;
    state.yaw+=(state.targetYaw-state.yaw)*Math.min(1,dt*8);desk.rotation.y=state.yaw;desk.rotation.x=state.pitch;
    const close=state.view==='screen';camera.position.lerp({x:close?.6:3.6,y:close?2.1:3.0,z:close?2.6:4.8},Math.min(1,dt*7));camera.lookAt(close?-.15:0,close?1.45:1,0);
    renderer.render(scene,camera);framesRendered++;
    const target={x:close?.6:3.6,y:close?2.1:3.0,z:close?2.6:4.8};
    if(orbit||Math.abs(state.yaw-state.targetYaw)>.0003||camera.position.distanceTo(target)>.001)id=requestAnimationFrame(render);
    else idlePaused=true;
  }
  wake();canvas.dataset.engine='three.js studio';
  window.__novaSetup=()=>({view:state.view,yaw:state.yaw,dragging:state.dragging,targetFps:24,framesRendered,idlePaused,visible});
  return {setView(view){if(!['desk','screen','orbit'].includes(view))return;state.view=view;if(view==='desk'||view==='screen')state.targetYaw=0;wake();},dispose(){dead=true;cancelAnimationFrame(id);ro.disconnect();io.disconnect();bodyObserver.disconnect();document.removeEventListener('visibilitychange',wake);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',up);desk.traverse(o=>{if(o.isMesh)o.geometry.dispose();});Object.values(mats).forEach(m=>m.dispose());screenMat.dispose();screenTexture.dispose();renderer.dispose();}};
}
