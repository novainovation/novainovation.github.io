import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {SLASH_DURATION_MS,ART_SIZE,sampleScytheSlash,sampleTear,tearPolygon} from '../src/scythe-slash-math.js';

test('Scythe Slash uses the measured crescent artwork and 2400ms reveal',()=>{
  assert.equal(SLASH_DURATION_MS,2400);assert.deepEqual(ART_SIZE,{width:506,height:414});
  const held=sampleScytheSlash(0,1280,800);assert.equal(held.angle,-.1);assert.equal(held.swing,0);assert.equal(held.weaponAlpha,1);
  assert.equal(held.cellSize,6);assert.ok(held.tip.x>held.grip.x&&held.tip.y<held.grip.y);
});
test('Crescent pulls back, swings across the screen and fades rather than spinning a 3D mesh',()=>{
  assert.ok(sampleScytheSlash(.16,1280,800).angle<-.8);
  assert.ok(Math.abs(sampleScytheSlash(.5,1280,800).swing-1)<1e-12);
  assert.equal(sampleScytheSlash(.58,1280,800).weaponAlpha,1);
  assert.equal(sampleScytheSlash(.84,1280,800).weaponAlpha,0);
  assert.equal(sampleScytheSlash(.64,1280,800).trailAlpha,0);
});
test('ASCII pose is deterministic, continuous, finite and uniformly scaled on desktop/touch sizes',()=>{
  for(const [w,h]of [[200,112],[1280,800],[1920,1080],[844,390],[390,844],[2560,1080]]){
    let previous=null;
    for(let i=0;i<=1000;i++){
      const s=sampleScytheSlash(i/1000,w,h);
      for(const n of [s.angle,s.scale,s.tip.x,s.tip.y,s.grip.x,s.grip.y,s.weaponAlpha])assert.ok(Number.isFinite(n));
      if(previous)assert.ok(Math.abs(s.angle-previous.angle)<.025);
      previous=s;
    }
    const held=sampleScytheSlash(0,w,h);assert.ok(held.tip.x>=0&&held.tip.x<=w&&held.tip.y>=0&&held.tip.y<=h);
    assert.deepEqual(held,sampleScytheSlash(0,w,h));
  }
});
test('The diagonal tear starts after 28%, expands after 56% and opens completely by 96%',()=>{
  assert.equal(sampleTear(.279,1280,800).active,false);assert.equal(sampleTear(.28,1280,800).active,true);
  assert.equal(sampleTear(.56,1280,800).trace,1);assert.equal(sampleTear(.56,1280,800).open,0);
  assert.equal(sampleTear(.96,1280,800).open,1);assert.equal(sampleTear(.98,1280,800).edgeAlpha,0);
  assert.equal(sampleTear(.6,1280,800).angle,.86);
});
test('Tear polygons remain finite at every boundary, including exactly 28%',()=>{
  for(const p of [0,.16,.28,.28001,.3,.45,.56,.58,.8,.84,.96,1]){
    const points=tearPolygon(sampleTear(p,844,390));assert.equal(points.length,90);
    assert.ok(points.flat().every(Number.isFinite),`Non-finite tear at ${p}`);
  }
});
test('The active entry no longer imports the old 3D scythe or any remote fens runtime',async()=>{
  const files=await Promise.all(['src/rift-intro.js','src/scythe-slash.js','src/scythe-slash-math.js'].map(f=>readFile(f,'utf8')));
  for(const code of files)assert.doesNotMatch(code,/vendor\/three|dark-scythe|legacy-rift|fetch\(|webpackChunk|localStorage|sessionStorage/);
  const html=await readFile('index.html','utf8');assert.doesNotMatch(html,/class="rift-shutter|class="rift-seam/);
});
