import test from 'node:test';
import assert from 'node:assert/strict';
import {selectRenderQuality} from '../src/render-quality.js';
import {createJeskoExhaust} from '../src/jesko-exhaust.js';

test('Mobile and integrated/unknown GPUs retain conservative budgets; known discrete GPUs can scale up',()=>{
  const mobile=selectRenderQuality({mobile:true,cores:12,memory:16,gpu:'NVIDIA RTX 4090'});
  assert.equal(mobile.targetFps,24);assert.equal(mobile.shadowSize,0);assert.equal(mobile.maxDpr,1);
  for(const gpu of ['', 'Intel Iris Xe','AMD Radeon(TM) Graphics','ANGLE SwiftShader']){
    const q=selectRenderQuality({cores:12,memory:16,gpu});assert.notEqual(q.name,'high');assert.ok(q.maxDpr<=1&&q.shadowSize<=1024);
  }
  const high=selectRenderQuality({cores:12,memory:16,gpu:'ANGLE (NVIDIA GeForce RTX 4070)'});
  assert.equal(high.name,'high');assert.equal(high.targetFps,45);assert.equal(high.shadowSize,2048);
  assert.notEqual(selectRenderQuality({cores:4,memory:4,gpu:'NVIDIA RTX 4070'}).name,'high');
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
