/** Archived pre-Scythe-Slash 3D intro. Kept for the existing geometry workbench. */
import {Gu as Renderer,Wc as Scene,jt as Camera,zt as Group,xe as Mesh,
  di as PlaneGeometry,Da as DirectionalLight,ov as HemisphereLight,
  tn as ShaderMaterial,Dn as BasicMaterial,Ut as BufferGeometry,St as Attribute,
  qc as Points,gi as InstancedMesh,$e as Object3D,z as Vector3,
  et as SRGBColorSpace,fu as ACES,In as Additive,lt as DoubleSide} from './vendor/three.js';
import {clamp01,smooth01} from './cinematic-math.js';
import {createDarkScythe} from './dark-scythe.js';
import {extrudePolygon} from './geometry-utils.js';
import {sampleRiftPath,riftSamples,sampleSlash,sampleScythePose,sampleBladePath,scytheLayout,transformHeldPoint,
  SCYTHE_GRIP,BLADE_TIP,SHAFT_HEAD,SHAFT_TAIL,STRIKE_START,STRIKE_END,TRACE_START,INTRO_DURATION} from './scythe-math.js';

const vertex='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const noise=`float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
  float fbm(vec2 p){float n=0.,a=.5;for(int i=0;i<4;i++){n+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return n;}`;

export function createRiftIntro({onEnter,inspection=false}={}) {
  const host=document.getElementById('page-loader-screen');
  if(!host){queueMicrotask(()=>onEnter?.());return{setProgress(){},setModelReady(){}};}
  const canvas=host.querySelector('canvas'),top=host.querySelector('.rift-shutter-top'),bottom=host.querySelector('.rift-shutter-bottom');
  const status=host.querySelector('[data-rift-status]'),skip=host.querySelector('[data-intro-skip]'),start=host.querySelector('[data-intro-start]');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile=matchMedia('(pointer: coarse)').matches||innerHeight<600;
  const state={phase:'loading',progress:0,cut:0,rendererDisposed:false,meshCount:0,triangles:0,authoredParts:0,
    frames:0,skipped:false,reducedMotion:reduced,source:'original solid 3D shadow scythe',poseErrorPx:0,alignmentErrorPx:null,bladeTip:null,riftTip:null,
    motion:'reference cross-body hold / pull back / forward slash / no spin',swing:0,grip:null,rotation:null};
  window.__novaIntro=()=>({...state});
  let renderer,scene,camera,scythe,heldRig,trail,smoke,bolts,particles,shards,portal;
  let ready=false,slashed=false,done=false,pendingSkip=false,frame=0,elapsed=0,idle=0,last=performance.now(),lastDraw=0,load=0;
  let worldHeight=1,worldWidth=1,weaponScale=1,lastBolt=-1,inspectionProgress=null;
  const geometries=new Set(),materials=new Set(),tipWorld=new Vector3(),projected=new Vector3();
  let samples=riftSamples(96,innerWidth/innerHeight);
  const dummy=new Object3D(),trailSegments=mobile?12:20;
  const ownGeometry=g=>(geometries.add(g),g),ownMaterial=m=>(materials.add(m),m);
  function updateCutPath(){
    samples=riftSamples(96,innerWidth/innerHeight);
    const path=samples.map((p,i)=>`${i?'L':'M'}${(p.x*1000).toFixed(2)} ${(p.y*700).toFixed(2)}`).join(' ');
    host.querySelectorAll('.rift-seam path').forEach(p=>p.setAttribute('d',path));
    const polygon=offset=>samples.map(p=>`${(p.x*100).toFixed(3)}% ${(p.y*100+offset).toFixed(3)}%`);
    top.style.clipPath=`polygon(0% 0%,100% 0%,${polygon(.12).reverse().join(',')})`;
    bottom.style.clipPath=`polygon(${polygon(-.12).join(',')},100% 100%,0% 100%)`;
    const impact=sampleRiftPath(.5,innerWidth/innerHeight);
    host.style.setProperty('--rift-impact-x',`${impact.x*100}%`);host.style.setProperty('--rift-impact-y',`${impact.y*100}%`);
  }
  updateCutPath();
  host.dataset.reduced=String(reduced);

  if(!reduced)try {
    renderer=new Renderer({canvas,alpha:true,antialias:true,powerPreference:'low-power',stencil:false});
    renderer.outputColorSpace=SRGBColorSpace;renderer.toneMapping=ACES;renderer.toneMappingExposure=1.1;
    scene=new Scene();camera=new Camera(41,innerWidth/innerHeight,.1,40);camera.position.set(0,0,9);
    scene.add(new HemisphereLight('#b6b9ee','#04010c',2.2));
    for(const [color,intensity,position]of [['#dae8ff',7,[-3,4,6]],['#824aff',6,[4,2,-2]],['#677ea5',3,[3,-2,5]]]) {
      const light=new DirectionalLight(color,intensity);light.position.set(...position);scene.add(light);
    }
    scythe=createDarkScythe();heldRig=new Group();heldRig.name='Held_scythe_grip_pivot';
    scythe.group.position.set(...SCYTHE_GRIP.map(x=>-x));heldRig.add(scythe.group);scene.add(heldRig);Object.assign(state,scythe.stats);
    const trailGeo=ownGeometry(new BufferGeometry()),trailUV=[],trailIndices=[];
    for(let i=0;i<=trailSegments;i++){trailUV.push(i/trailSegments,0,i/trailSegments,1);if(i<trailSegments){const a=i*2;trailIndices.push(a,a+2,a+1,a+1,a+2,a+3);}}
    trailGeo.setAttribute('position',new Attribute(new Float32Array((trailSegments+1)*6),3));
    trailGeo.setAttribute('uv',new Attribute(trailUV,2));trailGeo.setIndex(trailIndices);
    const trailMat=ownMaterial(new ShaderMaterial({transparent:true,depthWrite:false,blending:Additive,side:DoubleSide,
      uniforms:{uFade:{value:0}},vertexShader:vertex,
      fragmentShader:`varying vec2 vUv;uniform float uFade;void main(){
        float a=pow(vUv.x,1.8)*sin(vUv.y*3.14159)*uFade;
        gl_FragColor=vec4(mix(vec3(.27,.08,.59),vec3(.78,.64,1.),pow(vUv.y,3.)),a*.34);}` }));
    trail=new Mesh(trailGeo,trailMat);trail.frustumCulled=false;trail.visible=false;scene.add(trail);
    const smokeMat=ownMaterial(new ShaderMaterial({transparent:true,depthWrite:false,
      uniforms:{uTime:{value:0},uCharge:{value:0},uFade:{value:1}},vertexShader:vertex,
      fragmentShader:`varying vec2 vUv;uniform float uTime,uCharge,uFade;${noise}
        void main(){vec2 p=(vUv-.5)*2.;float r=length(p),angle=atan(p.y,p.x);
          vec2 swirl=vec2(angle*2.1+r*2.-uTime*.22,r*5.-uTime*.28);
          float n=fbm(swirl),w=fbm(p*4.+n*1.8-uTime*.09);
          float ring=exp(-pow((r-.43-n*.18)*6.5,2.));
          float tendrils=pow(smoothstep(.28,.83,n*w*1.8),1.6)*ring;
          float dark=exp(-r*r*5.)*.80;
          vec3 col=mix(vec3(.009,.004,.022),vec3(.25,.055,.50),tendrils*(.6+uCharge));
          col+=vec3(.16,.075,.32)*pow(tendrils,2.)*(1.+uCharge);
          float a=(dark+ring*w*.46+tendrils*.45)*smoothstep(1.,.72,r)*uFade;
          gl_FragColor=vec4(col,a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>}` }));
    smoke=new Mesh(ownGeometry(new PlaneGeometry(7.4,7.4)),smokeMat);smoke.position.set(0,.16,-1.25);scene.add(smoke);

    const boltGeo=ownGeometry(new BufferGeometry());
    boltGeo.setAttribute('position',new Attribute(new Float32Array(6*16*6*3),3));
    const boltMat=ownMaterial(new BasicMaterial({name:'Violet_branch_lightning',color:'#ad83ff',transparent:true,opacity:0,
      blending:Additive,depthWrite:false,side:DoubleSide}));
    bolts=new Mesh(boltGeo,boltMat);bolts.frustumCulled=false;scene.add(bolts);

    const particleGeo=ownGeometry(new BufferGeometry()),positions=[],phases=[];
    for(let i=0;i<64;i++){const a=i*2.39996,r=.5+(i%17)/17*2.7;positions.push(Math.cos(a)*r,Math.sin(a)*r,0);phases.push(i/64);}
    particleGeo.setAttribute('position',new Attribute(positions,3));particleGeo.setAttribute('phase',new Attribute(phases,1));
    const particleMat=ownMaterial(new ShaderMaterial({transparent:true,depthWrite:false,blending:Additive,
      uniforms:{uTime:{value:0},uFade:{value:1}},
      vertexShader:`attribute float phase;uniform float uTime;varying float vFade;void main(){vec3 p=position;
        p.y+=mod(phase*5.+uTime*.25,5.)-2.5;p.x+=sin(uTime*.3+phase*31.)*.14;
        vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp((5.+phase*9.)/-mv.z,1.,3.);vFade=sin(phase*3.14159)*.65;}`,
      fragmentShader:`uniform float uFade;varying float vFade;void main(){float r=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(.54,.25,.95,pow(max(0.,1.-r),2.)*vFade*uFade);}` }));
    particles=new Points(particleGeo,particleMat);particles.frustumCulled=false;scene.add(particles);

    const shardGeo=ownGeometry(extrudePolygon([[-.07,-.04],[.06,-.06],[.02,.14]],.012));
    const shardMat=ownMaterial(new BasicMaterial({name:'Fractured_amethyst',color:'#71618f',transparent:true,opacity:0,side:DoubleSide}));
    shards=new InstancedMesh(shardGeo,shardMat,mobile?24:40);shards.frustumCulled=false;shards.visible=false;scene.add(shards);

    const portalGeo=ownGeometry(new BufferGeometry()),portalPositions=[],portalUV=[],portalIndices=[];
    for(let i=0;i<samples.length;i++)for(let j=0;j<=8;j++){portalPositions.push(0,0,-.2);portalUV.push(i/96,j/8);}
    for(let i=0;i<96;i++)for(let j=0;j<8;j++){const a=i*9+j,b=a+9;portalIndices.push(a,b,a+1,b,b+1,a+1);}
    portalGeo.setAttribute('position',new Attribute(portalPositions,3));portalGeo.setAttribute('uv',new Attribute(portalUV,2));portalGeo.setIndex(portalIndices);
    const portalMat=ownMaterial(new ShaderMaterial({transparent:true,depthWrite:false,blending:Additive,side:DoubleSide,
      uniforms:{uCut:{value:0},uOpen:{value:0},uTime:{value:0}},vertexShader:vertex,
      fragmentShader:`varying vec2 vUv;uniform float uCut,uOpen,uTime;${noise}
        void main(){float along=vUv.x,edge=abs(vUv.y-.5)*2.;
          float front=1.-smoothstep(uCut-.006,uCut+.008,along);
          float n=fbm(vec2(along*35.-uTime*.5,edge*7.+uTime));
          float glow=pow(edge,6.)*.8+pow(n,4.)*.5;
          float fade=smoothstep(0.,.01,uCut)*(1.-smoothstep(.6,1.,uOpen));
          gl_FragColor=vec4(vec3(.40,.12,.88)*glow*1.8,front*glow*fade);}` }));
    portal=new Mesh(portalGeo,portalMat);portal.frustumCulled=false;scene.add(portal);
  } catch(error) {
    host.dataset.webgl='unavailable';renderer?.dispose();renderer=null;
  }

  function worldPoint(point,target,z=0) {
    const depth=(9-z)/9;
    return target.set((point.x-.5)*worldWidth*depth,(.5-point.y)*worldHeight*depth,z);
  }
  function resize() {
    updateCutPath();
    if(!renderer)return;
    renderer.setPixelRatio(Math.min(1,Math.sqrt(620000/(innerWidth*innerHeight))));
    renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
    const layout=scytheLayout(camera.aspect);worldHeight=layout.worldHeight;worldWidth=layout.worldWidth;weaponScale=layout.scale;
  }
  resize();window.addEventListener('resize',resize,{passive:true});

  function finish() {
    if(done)return;done=true;cancelAnimationFrame(frame);
    window.removeEventListener('resize',resize);window.removeEventListener('keydown',key);
    host.removeEventListener('click',click);skip?.removeEventListener('click',requestSkip);
    scythe?.dispose();geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());
    renderer?.dispose();renderer?.forceContextLoss();renderer=null;
    geometries.clear();materials.clear();scene?.clear();
    heldRig?.clear();scythe=heldRig=trail=smoke=bolts=particles=shards=portal=scene=camera=null;
    canvas.width=canvas.height=1;
    state.rendererDisposed=true;state.progress=1;state.phase='complete';host.remove();onEnter?.();
  }
  function triggerSlash() {
    if(!ready||slashed||document.body.classList.contains('needs-landscape'))return;
    slashed=true;state.phase='charging';host.classList.remove('awaiting-slash');start.disabled=true;
    if(reduced||!renderer)finish();
  }
  function click(event) {if(!skip?.contains(event.target))triggerSlash();}
  function requestSkip() {state.skipped=true;pendingSkip=true;if(ready)finish();else if(status)status.textContent='PREPARING THE ROAD AHEAD…';}
  function key(event) {
    if(event.key==='Escape'){event.preventDefault();requestSkip();}
    else if((event.key==='Enter'||event.key===' ')&&event.target!==skip){event.preventDefault();triggerSlash();}
  }
  host.addEventListener('click',click);skip?.addEventListener('click',requestSkip);window.addEventListener('keydown',key);

  function updateLightning(charge,cutting,cut) {
    if(!bolts)return;
    bolts.material.opacity=(.08+charge*.65)*(1-smooth01((state.progress-.66)/.16));
    const epoch=Math.floor(idle*9);if(epoch===lastBolt)return;lastBolt=epoch;
    const attribute=bolts.geometry.attributes.position,origin=cutting&&state.bladeTip?worldPoint(state.bladeTip,new Vector3()):new Vector3(-.1,1.1,0);
    let index=0;
    for(let branch=0;branch<6;branch++) {
      const angle=branch/6*Math.PI*2+epoch*.14,len=1.0+charge*1.8;
      let x=origin.x,y=origin.y;
      for(let j=0;j<16;j++) {
        const t=(j+1)/16,wave=Math.sin(j*13.3+branch*8.7+epoch*5.1)*.11*Math.sin(t*Math.PI);
        const nx=origin.x+Math.cos(angle)*len*t-Math.sin(angle)*wave,ny=origin.y+Math.sin(angle)*len*t+Math.cos(angle)*wave;
        const width=.0025+charge*.004;
        for(const [px,py]of [[x,y-width],[nx,ny-width],[x,y+width],[nx,ny-width],[nx,ny+width],[x,y+width]])attribute.setXYZ(index++,px,py,.16);
        x=nx;y=ny;
      }
    }
    attribute.needsUpdate=true;
  }
  function draw(p,time) {
    const {wind,swing,cut,open,fade,cutting}=sampleSlash(p),weapon=heldRig;
    const charge=slashed?Math.sin(clamp01(p/.65)*Math.PI):.06+.025*Math.sin(time*1.5);
    weapon.scale.setScalar(weaponScale);
    const heldPose=sampleScythePose(slashed?p:0),breath=slashed?1-wind:1;
    heldPose.rotation[2]+=Math.sin(time*.7)*.006*breath;heldPose.grip[1]+=Math.sin(time*1.1)*.009*breath;
    weapon.rotation.set(...heldPose.rotation);weapon.position.set(...heldPose.grip.map(x=>x*weaponScale));
    weapon.updateMatrixWorld(true);
    state.grip=weapon.position.toArray();state.rotation=[...heldPose.rotation];state.swing=swing;
    camera.updateMatrixWorld();tipWorld.copy(scythe.tip).applyMatrix4(scythe.group.matrixWorld);
    state.bladeWorld=tipWorld.toArray();projected.copy(tipWorld).project(camera);
    state.bladeTip={x:(projected.x+1)/2,y:(1-projected.y)/2};
    for(const [name,point]of [['shaftHead',SHAFT_HEAD],['shaftTail',SHAFT_TAIL]]){
      projected.set(...point).applyMatrix4(scythe.group.matrixWorld).project(camera);
      state[name]={x:(projected.x+1)/2,y:(1-projected.y)/2};
    }
    state.riftTip=sampleRiftPath(TRACE_START,camera.aspect);
    if(slashed&&cutting) {
      const actual=state.bladeTip,expected=sampleBladePath(swing,camera.aspect);
      state.poseErrorPx=Math.hypot((actual.x-expected.x)*innerWidth,(actual.y-expected.y)*innerHeight);
    }
    if(slashed&&Math.abs(p-STRIKE_END)<1e-6){
      state.alignmentErrorPx=Math.hypot((state.bladeTip.x-state.riftTip.x)*innerWidth,(state.bladeTip.y-state.riftTip.y)*innerHeight);
    }
    trail.visible=slashed&&p>STRIKE_START&&p<STRIKE_END+.05;
    if(trail.visible){
      const positions=trail.geometry.attributes.position;
      for(let i=0;i<=trailSegments;i++){
        const prior=sampleScythePose(Math.max(STRIKE_START,p-.035*(1-i/trailSegments)));
        for(let j=0;j<2;j++){const point=transformHeldPoint(j?BLADE_TIP:[.12,1.10,0],prior,weaponScale);positions.setXYZ(i*2+j,point[0],point[1],point[2]+.012);}
      }
      positions.needsUpdate=true;trail.material.uniforms.uFade.value=1-smooth01((p-STRIKE_END)/.05);
    }
    weapon.visible=fade>.01;scythe.setCharge(charge);scythe.setFade(fade);
    smoke.material.uniforms.uTime.value=time;smoke.material.uniforms.uCharge.value=charge;smoke.material.uniforms.uFade.value=fade;
    smoke.scale.setScalar(1+charge*.16);
    particles.material.uniforms.uTime.value=time;particles.material.uniforms.uFade.value=fade;
    updateLightning(charge,cutting,cut);
    const position=portal.geometry.attributes.position;
    for(let i=0;i<samples.length;i++) {
      const point=worldPoint(samples[i],tipWorld,-.2);
      for(let j=0;j<=8;j++) {
        const side=(j/8-.5)*2,extent=.024+open*worldHeight*1.08;
        position.setXYZ(i*9+j,point.x+side*open*worldWidth*.02,point.y+side*extent,-.2);
      }
    }
    position.needsUpdate=true;
    portal.material.uniforms.uCut.value=cut;portal.material.uniforms.uOpen.value=open;portal.material.uniforms.uTime.value=time;
    shards.visible=p>.49&&p<.94;
    if(shards.visible) {
      const burst=smooth01((p-.49)/.37);shards.material.opacity=(1-smooth01((p-.78)/.16))*.52;
      for(let i=0;i<shards.count;i++) {
        const point=worldPoint(sampleRiftPath((i+.5)/shards.count,camera.aspect),tipWorld),side=i%2?1:-1;
        dummy.position.set(point.x+Math.sin(i*19.3)*burst*.6,point.y+side*burst*(.4+i%5*.25),.4+burst*(i%3)*.25);
        dummy.rotation.set(burst*(i%4),burst*(i%7),i*2.4+burst*2);dummy.scale.setScalar(cut>(i+.5)/shards.count?.20+(i%5)*.11:0);
        dummy.updateMatrix();shards.setMatrixAt(i,dummy.matrix);
      }
      shards.instanceMatrix.needsUpdate=true;
    }
    camera.updateMatrixWorld();renderer.render(scene,camera);state.frames++;
  }
  function renderProgress(p,time){
    const {cut,open,impact}=sampleSlash(p);
    state.progress=p;state.cut=cut;
    state.phase=!ready?'loading':!slashed?'awaiting-slash':p<STRIKE_START?'charging':p<=STRIKE_END?'slash':'rift';host.dataset.phase=state.phase;
    state.poseStep=!slashed?'held':p<.28?'draw-back':p<STRIKE_START?'loaded':p<=STRIKE_END?'release':p<.61?'follow-through':'fracture';
    top.style.transform=`translate(${-open*2}vw,${-open*108}vh)`;
    bottom.style.transform=`translate(${open*2}vw,${open*108}vh)`;
    host.style.setProperty('--rift-cut',String(cut));
    host.style.setProperty('--rift-glow',String(slashed?smooth01(cut/.05)*(1-smooth01(open/.4)):0));
    host.style.setProperty('--rift-impact',String(slashed?impact:0));
    host.querySelector('.rift-intro-copy').style.opacity=String(1-smooth01(p/.20));
    if(renderer)draw(p,time);
  }
  function tick(now) {
    if(done||inspectionProgress!==null)return;frame=requestAnimationFrame(tick);
    const dt=Math.min((now-last)/1000,.07);last=now;
    if(document.hidden||document.body.classList.contains('needs-landscape'))return;
    if(slashed)elapsed+=dt;
    const p=slashed?clamp01(elapsed/INTRO_DURATION):0;
    if(now-lastDraw<1000/(mobile?24:30)-1)return;
    const renderDt=lastDraw?Math.min((now-lastDraw)/1000,.12):dt;lastDraw=now;idle+=renderDt;
    renderProgress(p,idle);
    if(slashed&&p>=1)finish();
  }
  frame=requestAnimationFrame(tick);
  return {
    inspectAt(value){
      if(!inspection||done||!renderer)return false;
      cancelAnimationFrame(frame);inspectionProgress=clamp01(value);ready=true;slashed=true;
      host.classList.remove('awaiting-slash');start.disabled=true;renderProgress(inspectionProgress,0);return true;
    },
    setProgress(value){load=clamp01(value/100)*100;if(!ready&&status)status.textContent=`FORGING THE NEXT CHAPTER · ${String(Math.round(load)).padStart(3,'0')}%`;},
    setModelReady(){
      ready=true;state.phase='awaiting-slash';host.dataset.phase=state.phase;host.classList.add('awaiting-slash');
      if(start){start.disabled=false;start.textContent='CHẠM ĐỂ CHÉM MỞ KHÔNG GIAN ↗';}
      if(status)status.textContent='DARK SCYTHE / CLICK OR PRESS ENTER';
      if(pendingSkip)finish();
    },
  };
}
