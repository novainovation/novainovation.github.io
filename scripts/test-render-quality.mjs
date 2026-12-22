import test from 'node:test';
import assert from 'node:assert/strict';
import {selectRenderQuality,renderPixelBudget} from '../src/render-quality.js';
import {createCinematicWorld} from '../src/cinematic-world.js';
import {createJeskoExhaust} from '../src/jesko-exhaust.js';

test('Mobile and integrated/unknown GPUs retain conservative budgets; known discrete GPUs can scale up',()=>{
  const mobile=selectRenderQuality({mobile:true,cores:12,memory:16,gpu:'NVIDIA RTX 4090'});
  assert.equal(mobile.targetFps,24);assert.equal(mobile.shadowSize,0);assert.equal(mobile.maxDpr,1);
  for(const gpu of ['', 'Intel Iris Xe','AMD Radeon(TM) Graphics','ANGLE SwiftShader']){
    const q=selectRenderQuality({cores:12,memory:16,gpu});assert.notEqual(q.name,'high');assert.ok(q.maxDpr<=1&&q.shadowSize<=1024);
  }
  const high=selectRenderQuality({cores:12,memory:16,gpu:'ANGLE (NVIDIA GeForce RTX 4070)'});
  assert.equal(high.name,'high');assert.equal(high.targetFps,60);assert.equal(high.shadowSize,2048);
  assert.notEqual(selectRenderQuality({cores:4,memory:4,gpu:'NVIDIA RTX 4070'}).name,'high');
});

test('Pixel limits follow the actual viewport without downscaling small screens unnecessarily',()=>{
  const economy=selectRenderQuality({cores:4,memory:4,gpu:'Intel UHD Graphics'});
  const mobile=selectRenderQuality({mobile:true});
  const integrated=selectRenderQuality({cores:8,memory:8,gpu:'Intel Iris Xe'});
  const high=selectRenderQuality({cores:12,memory:16,gpu:'NVIDIA RTX 4070'});
  assert.equal(renderPixelBudget(mobile,844,390,3).start,1);
  assert.equal(renderPixelBudget(economy,1366,768,1).start,1);
  assert.equal(renderPixelBudget(high,1920,1080,2).start,1.5);
  assert.equal(renderPixelBudget(integrated,2560,1440,1).start,.75);
  for(const q of [economy,mobile,integrated,high]){
    const {start,floor}=renderPixelBudget(q,3840,2160,2);
    assert.ok(start<=q.maxDpr&&start*start*3840*2160<=q.maxPixels+.01);
    assert.ok(floor>0&&floor<start);
  }
});

test('Tree and light batches stay aligned at wrap boundaries without per-frame uploads',()=>{
  const previous=globalThis.document;
  const noop=()=>{};
  const gradient={addColorStop:noop};
  const context=new Proxy({fillRect:noop,save:noop,restore:noop,translate:noop,scale:noop,measureText:()=>({width:0}),createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{
    get:(target,key)=>key in target?target[key]:noop,
    set:(target,key,value)=>{target[key]=value;return true;},
  });
  globalThis.document={createElement(){return {width:0,height:0,getContext:()=>context,toDataURL:()=>''};}};
  let world;
  try{
    world=createCinematicWorld({quality:selectRenderQuality({cores:2})});
    const objects=world.group.children;
    const batch=name=>objects.find(m=>m.material.name===name);
    const trunks=batch('Roadside_bark'),crowns=batch('Evergreen_crowns'),pools=batch('Streetlamp_road_light_pools');
    const versions=()=>[trunks,crowns,pools].map(m=>m.instanceMatrix.version);
    const z=(mesh,i)=>mesh.position.z+mesh.instanceMatrix.array[i*16+14];
    const update=travel=>world.update({visible:true,distance:0,progress:0},{travel});
    update(.25);const first=versions();update(11.9);
    assert.deepEqual(versions(),first);
    for(const travel of [12,12.01,26.99,27,27.01,290,550.1,14.75,0]){
      update(travel);
      for(const [mesh,step,offset] of [[trunks,12,85],[pools,27,70]]){
        const span=mesh.count/2*step;
        for(let i=0;i<mesh.count;i++){
          const expected=((Math.floor(i/2)*step-travel)%span+span)%span-offset;
          assert.ok(Math.abs(z(mesh,i)-expected)<1e-4);
          if(mesh===trunks)assert.ok(Math.abs(z(crowns,i*3+2)-expected-.1)<1e-4);
        }
      }
    }
  }finally{
    world?.dispose();
    if(previous===undefined)delete globalThis.document;else globalThis.document=previous;
  }
});

test('Nitro stays bounded, responds to boost/backfire, respects reduced motion and disposes its shared geometry',()=>{
  const vfx=createJeskoExhaust();assert.equal(vfx.group.children.length,2);assert.ok(vfx.stats.triangles<2000);
  const geometry=vfx.group.children[0].geometry;assert.equal(geometry,vfx.group.children[1].geometry);
  assert.ok([...geometry.attributes.position.array].every(Number.isFinite));
  vfx.update(.016,{alwaysActive:true});assert.ok(vfx.stats.power>=.4);
  vfx.update(.016,{boost:1});assert.ok(vfx.stats.power>.7);
  vfx.triggerBackfire(1);vfx.update(.016,{});assert.ok(vfx.stats.power>.8);
  vfx.update(.016,{reduceMotion:true,boost:1});assert.equal(vfx.stats.power,0);
  let disposed=0;geometry.addEventListener('dispose',()=>disposed++);vfx.dispose();assert.equal(disposed,1);
});
