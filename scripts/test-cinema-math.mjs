import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleAction} from '../src/cinematic-math.js';
import {samplePrimeCamera} from '../src/prime-camera.js';
import {mapSceneProgress,sceneAnchors} from '../src/scene-timeline.js';
import {profile} from '../src/profile.js';
import {renderSections} from '../src/ui.js';
import {sampleRiftPath,sampleSlash,sampleScythePose,sampleStrikePose,sampleBladePoint,transformHeldPoint,scytheLayout,
  SCYTHE_GRIP,BLADE_TIP,SHAFT_HEAD,SHAFT_TAIL,STRIKE_START,STRIKE_END,TRACE_START,TRACE_END,INTRO_DURATION} from '../src/scythe-math.js';
import {createDarkScythe} from '../src/dark-scythe.js';

test('Progress clamps, and all action values remain finite',()=>{
  assert.equal(sampleAction(-5).progress,0);assert.equal(sampleAction(5).progress,1);
  for(let i=0;i<=1000;i++)for(const [key,value]of Object.entries(sampleAction(i/1000)))if(typeof value==='number')assert.ok(Number.isFinite(value),key);
});
test('Low-drag setup happens while driving, with a legacy transform alias',()=>{
  assert.equal(sampleAction(.48).transform,0);
  assert.ok(Math.abs(sampleAction(.58).transform-.5)<1e-9);
  assert.equal(sampleAction(.68).transform,1);
  for(const p of [.49,.55,.62,.68])assert.ok(sampleAction(p).roadSpeed>30&&sampleAction(p).speedKmh>40);
});
test('VMAX acceleration stays grounded throughout the journey',()=>{
  assert.ok(sampleAction(.66).runGain>.5);
  const poses=Array.from({length:100},(_,i)=>sampleAction(.68+i*.002));
  assert.ok(poses.every(p=>p.flight===0));
  assert.ok(poses.at(-1).phase-poses[0].phase>Math.PI*20/3);
});
test('Scroll action is deterministic and fully reversible',()=>{
  const before=sampleAction(.58);sampleAction(.99);sampleAction(.76);
  assert.deepEqual(sampleAction(.58),before);
  assert.equal(sampleAction(0).run,0);assert.equal(sampleAction(0).distance,0);
});
test('Rear departure accelerates with convex distance and then hides the car',()=>{
  assert.equal(sampleAction(.89).distance,0);
  const distances=[.89,.91,.93,.95,.97].map(p=>sampleAction(p).distance);
  for(let i=2;i<distances.length;i++)assert.ok(distances[i]-distances[i-1]>distances[i-1]-distances[i-2]);
  assert.ok(Math.abs(sampleAction(.98).distance-175)<1e-9);assert.equal(sampleAction(1).visible,false);
});
test('Camera follows a continuous genuine front-to-rear orbit',()=>{
  const a=samplePrimeCamera(.735).pos.toArray(),b=samplePrimeCamera(.89).pos.toArray();
  assert.ok(a[2]>5&&b[2]<-5);
  let last=null;
  for(let i=0;i<=10000;i++){
    const c=samplePrimeCamera(i/10000),current=c.pos.toArray();
    if(last)assert.ok(Math.hypot(...current.map((x,j)=>x-last[j]))<.06,`Camera discontinuity at ${i/10000}`);
    last=current;
  }
});
test('Camera lets the car outrun it rather than locking to its translation',()=>{
  const a=samplePrimeCamera(.98),distance=sampleAction(.98).distance;
  assert.ok(a.pos.z<0);assert.ok(a.tgt.z<distance/3);
});
test('Supplied-model opener is inside the real cabin, then exits through the side window',()=>{
  for(const p of [0,.04,.06]){
    const c=samplePrimeCamera(p);assert.ok(c.pos.z<.02&&c.pos.y>.94&&c.pos.y<.98);assert.ok(c.baseFov>=65);
  }
  assert.ok(samplePrimeCamera(.11).pos.x>1.2);assert.ok(samplePrimeCamera(.17).pos.z>6);
  assert.equal(samplePrimeCamera(0).baseFov,74);
  assert.deepEqual(samplePrimeCamera(0).pos.toArray(),[.405,.942,-.14]);
  assert.deepEqual(samplePrimeCamera(0,{hudHidden:true}).tgt.toArray(),[.385,.87,3.0]);
});
test('The fracture appears after the fast strike, before either shutter opens',()=>{
  for(let i=0;i<=1000;i++){
    const p=i/1000,m=sampleSlash(p);
    if(p<=STRIKE_END)assert.equal(m.cut,0);
    if(p<.62)assert.equal(m.open,0);
    for(const value of Object.values(m))if(typeof value==='number')assert.ok(Number.isFinite(value)&&value>=0&&value<=1);
  }
  assert.equal(sampleSlash(.55).cut,1);assert.equal(sampleSlash(1).open,1);
  assert.ok((STRIKE_END-STRIKE_START)*INTRO_DURATION<.5);
  assert.ok(sampleSlash(.46).swing-sampleSlash(.44).swing>sampleSlash(.37).swing-sampleSlash(.35).swing);
});
test('The fracture traces the forward impact edge smoothly across landscape sizes',()=>{
  for(const aspect of [1.2,1.6,16/9,844/390,2.5]){
    let previous=sampleRiftPath(0,aspect),minY=previous.y,maxY=previous.y;
    assert.ok(previous.x<0);
    for(let i=1;i<=1000;i++){
      const point=sampleRiftPath(i/1000,aspect);assert.ok(point.x>previous.x);
      assert.ok(Math.hypot(point.x-previous.x,point.y-previous.y)<.005);
      minY=Math.min(minY,point.y);maxY=Math.max(maxY,point.y);previous=point;
    }
    assert.ok(previous.x>1);assert.ok(maxY-minY<.2);
  }
});
test('The grip drives the whole scythe forward in depth, without spinning or reversing the shaft',()=>{
  const scale=scytheLayout(1.6).scale,a=sampleScythePose(0),b=sampleScythePose(.30),c=sampleStrikePose(1);
  const ready=transformHeldPoint(BLADE_TIP,a,scale),back=transformHeldPoint(BLADE_TIP,b,scale),end=transformHeldPoint(BLADE_TIP,c,scale);
  assert.ok(back[2]<ready[2]-1.8);
  assert.ok(end[2]>back[2]+3.8);
  const gripTravel=Math.hypot(...b.grip.map((x,i)=>(c.grip[i]-x)*scale)),tipTravel=Math.hypot(...back.map((x,i)=>end[i]-x));
  assert.ok(gripTravel>tipTravel*.75);assert.ok((c.grip[2]-b.grip[2])*scale>3.4);
  const poses=Array.from({length:1001},(_,i)=>sampleScythePose(i/1000));
  for(let axis=0;axis<3;axis++)assert.ok(Math.max(...poses.map(p=>p.rotation[axis]))-Math.min(...poses.map(p=>p.rotation[axis]))<.3);
  for(const held of poses){
    const grip=transformHeldPoint(SCYTHE_GRIP,held,scale);
    assert.ok(grip.every((x,i)=>Math.abs(x-held.grip[i]*scale)<1e-10));
    const low=transformHeldPoint(SHAFT_TAIL,held),high=transformHeldPoint(SHAFT_HEAD,held);
    assert.ok(high[0]>low[0]);
    const angle=Math.asin(Math.abs(high[1]-low[1])/Math.hypot(...high.map((x,i)=>x-low[i])));
    assert.ok(angle<Math.PI/4);
  }
  for(const point of [SCYTHE_GRIP,SHAFT_HEAD,SHAFT_TAIL,BLADE_TIP,sampleBladePoint(.5)]){
    let previous=transformHeldPoint(point,sampleStrikePose(0),scale);
    for(let i=1;i<=1000;i++){
      const next=transformHeldPoint(point,sampleStrikePose(i/1000),scale);
      assert.ok(next[2]>previous[2],`The whole weapon must advance, not orbit its grip`);previous=next;
    }
  }
});
test('The tear is the solid blade cutting edge at impact, not the old lateral tip sweep',()=>{
  const s=createDarkScythe(),contact=sampleStrikePose(1);
  for(const aspect of [1.2,1.6,844/390]){
    const {scale,worldWidth,worldHeight}=scytheLayout(aspect);
    s.group.rotation.set(...contact.rotation);s.group.scale.setScalar(scale);
    const offset=s.tip.clone().set(...SCYTHE_GRIP).multiplyScalar(scale).applyEuler(s.group.rotation);
    s.group.position.set(...contact.grip.map((x,j)=>x*scale-offset.getComponent(j)));s.group.updateMatrixWorld(true);
    for(let i=0;i<=80;i++){
      const point=sampleBladePoint(i/80),world=s.tip.clone().set(...point).applyMatrix4(s.group.matrixWorld),depth=(9-world.z)/9;
      const actual={x:.5+world.x/(worldWidth*depth),y:.5-world.y/(worldHeight*depth)};
      const cut=sampleRiftPath(TRACE_START+(TRACE_END-TRACE_START)*(1-i/80),aspect);
      assert.ok(Math.hypot(actual.x-cut.x,actual.y-cut.y)<1e-9);
      let vertex=false;
      s.group.traverse(o=>{if(!o.isMesh||vertex)return;const p=o.geometry.attributes.position;
        for(let j=0;j<p.count;j++)if(Math.hypot(p.getX(j)-point[0],p.getY(j)-point[1],p.getZ(j))<1e-5){vertex=true;break;}});
      assert.ok(vertex,'Each impact sample must be a real honed-edge vertex');
    }
  }
  s.dispose();
});
test('Reference stance has the pommel upper-left and a returning crescent below the long cross-body staff',()=>{
  const s=createDarkScythe(),held=sampleScythePose(0);
  for(const aspect of [1.2,1.6,16/9,844/390,2.5]){
    const {worldWidth,worldHeight,scale}=scytheLayout(aspect);
    const project=point=>{
      const [x,y,z]=transformHeldPoint(point,held,scale),depth=(9-z)/9;
      return {x:.5+x/(worldWidth*depth),y:.5-y/(worldHeight*depth)};
    };
    const tail=project(SHAFT_TAIL),head=project(SHAFT_HEAD),tip=project(BLADE_TIP);
    assert.ok(tail.x<head.x-.35&&tail.y<head.y-.25);
    assert.ok(tip.x<head.x-.35&&tip.y>tail.y+.25&&tip.y<head.y+.05);
    const angle=Math.atan2((head.y-tail.y)*worldHeight,(head.x-tail.x)*worldWidth);
    assert.ok(angle>Math.PI/18&&angle<Math.PI/5);
    s.group.traverse(o=>{
      if(!o.isMesh)return;
      const p=o.geometry.attributes.position;
      for(let i=0;i<p.count;i++){
        const v=project([p.getX(i),p.getY(i),p.getZ(i)]);
        assert.ok(v.x>.05&&v.x<.95&&v.y>.08&&v.y<.82,`Reference weapon framing: ${JSON.stringify(v)}`);
      }
    });
  }
  s.dispose();
});
test('Analytic swing samples match the actual native 3D transform and stay continuous',()=>{
  const scythe=createDarkScythe(),scale=scytheLayout(1.6).scale;
  let previous=null;
  for(let i=0;i<=1000;i++){
    const p=i/1000,held=sampleScythePose(p),expected=transformHeldPoint(BLADE_TIP,held,scale);
    scythe.group.rotation.set(...held.rotation);scythe.group.scale.setScalar(scale);
    const grip=scythe.tip.clone().set(...SCYTHE_GRIP).multiplyScalar(scale).applyEuler(scythe.group.rotation);
    scythe.group.position.set(...held.grip.map((x,j)=>x*scale-grip.getComponent(j)));scythe.group.updateMatrixWorld(true);
    const actual=scythe.tip.clone().applyMatrix4(scythe.group.matrixWorld).toArray();
    assert.ok(actual.every((x,j)=>Math.abs(x-expected[j])<1e-9));
    if(previous)assert.ok(Math.hypot(...actual.map((x,j)=>x-previous[j]))<.25);previous=actual;
  }
  for(const p of [.28,STRIKE_START,STRIKE_END,.61]){
    const a=transformHeldPoint(BLADE_TIP,sampleScythePose(p-1e-8),scale),b=transformHeldPoint(BLADE_TIP,sampleScythePose(p+1e-8),scale);
    assert.ok(Math.hypot(...a.map((x,j)=>x-b[j]))<1e-5);
  }
  scythe.dispose();
});
test('Solid scythe uses a fixed blade tip, detailed geometry and six material batches',()=>{
  const s=createDarkScythe();assert.equal(s.stats.meshCount,6);
  assert.ok(s.stats.authoredParts>100&&s.stats.triangles>4000&&s.stats.triangles<10000);
  assert.deepEqual(s.tip.toArray(),BLADE_TIP);s.dispose();
});
test('The alignment anchor is a real blade vertex and all authored coordinates are finite',()=>{
  const s=createDarkScythe();let found=false;
  s.group.traverse(o=>{
    if(!o.isMesh)return;
    const p=o.geometry.attributes.position,n=o.geometry.attributes.normal;
    for(let i=0;i<p.count;i++){
      assert.ok([p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i)].every(Number.isFinite));
      if(Math.hypot(p.getX(i)-BLADE_TIP[0],p.getY(i)-BLADE_TIP[1],p.getZ(i)-BLADE_TIP[2])<1e-5)found=true;
    }
  });
  assert.ok(found);s.dispose();
});
test('Semantic anchors remain ordered and map each chapter correctly',()=>{
  const ids=['sector-01','sector-about','sector-02','sector-skills','sector-03','sector-transform','sector-walk','sector-depart','sector-goals','sector-04'];
  globalThis.document={getElementById:id=>({offsetTop:ids.indexOf(id)*1000})};
  const anchors=sceneAnchors(10000);
  for(let i=1;i<anchors.length;i++){assert.ok(anchors[i][0]>anchors[i-1][0]);assert.ok(anchors[i][1]>anchors[i-1][1]);}
  for(const [y,p]of anchors)assert.ok(Math.abs(mapSceneProgress(y,10000)-p)<1e-9);
  delete globalThis.document;
});
test('Confirmed identity, draft learning levels and six publicly attributed Leno projects',()=>{
  assert.equal(profile.name,'Nova Inovation');assert.equal(profile.role,'Developer and Gamer');
  assert.ok(profile.skills.every(s=>s.percent>=0&&s.percent<20));assert.match(profile.skillsLabel,/nháp/);
   assert.deepEqual(profile.projects.map(p=>p.title),['OwO Tool','Leno Cloud','Reg Token Discord','Leno Discord Mod','Microsoft Rewards Tool','Auto Quest']);
   assert.equal(profile.projects[1].url,'https://leno-cloud.vercel.app');assert.equal(profile.setup.hardware.length,0);
});
test('Cached semantic anchors allow mapping without layout reads during scroll',()=>{
  globalThis.document={getElementById(){throw Error('Unexpected layout read');}};
  try{assert.equal(mapSceneProgress(500,2000,[[0,0],[1000,.5],[2000,1]]),.25);}
  finally{delete globalThis.document;}
});
test('UI escapes supplied text, blocks unsafe URLs and renders ten chapters',()=>{
  const root={innerHTML:''};renderSections(root,profile);
  assert.equal((root.innerHTML.match(/<section /g)||[]).length,10);
  renderSections(root,{...profile,name:'<script>bad()</script>',avatar:'javascript:bad()',projects:[{title:'<img>',url:'javascript:bad()'}]});
  assert.ok(!root.innerHTML.includes('<script>'));assert.ok(!root.innerHTML.includes('javascript:'));
  assert.ok(root.innerHTML.includes('&lt;script&gt;'));
});
