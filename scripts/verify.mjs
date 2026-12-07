import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { launchBrowser, ready, settleScroll } from './browser-utils.mjs';

const browser=await launchBrowser();
const results=[];
const base=process.env.LOCAL_URL||'http://localhost:5173/';
const resultFile=process.env.VERIFICATION_FILE||'evidence/optimus/verification.json';
await mkdir('evidence/optimus',{recursive:true});
async function check(name,fn){
  try {const detail=await fn();results.push({name,passed:true,detail});console.log(`PASS ${name}`);}
  catch(error){results.push({name,passed:false,error:error.message});console.error(`FAIL ${name}: ${error.message}`);}
  await writeFile(resultFile,JSON.stringify({base,passed:results.filter(x=>x.passed).length,failed:results.filter(x=>!x.passed).length,inProgress:true,results},null,2));
}
async function waitForNav(page,selector){
  await page.waitForFunction(selector=>{
    const e=document.querySelector(selector);
    const margin=parseFloat(getComputedStyle(e).scrollMarginTop)||0;
    const expected=Math.max(0,Math.min(e.offsetTop-margin,document.documentElement.scrollHeight-innerHeight));
    return Math.abs(scrollY-expected)<3;
  },selector);
}
try {
  const context=await browser.newContext({viewport:{width:1440,height:900},hasTouch:false,permissions:['clipboard-read','clipboard-write']});
  await context.addInitScript(()=>Object.defineProperty(navigator,'maxTouchPoints',{get:()=>0}));
  const page=await context.newPage();
  const errors=[],networkFailures=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)networkFailures.push({url:r.url(),status:r.status()});});
  page.on('request',r=>requests.push(r.url()));
  await ready(page,base);
  await check('Four original sections in order',async()=>assert.deepEqual(
    await page.locator('.sector').evaluateAll(es=>es.map(e=>e.id)),['sector-01','sector-02','sector-03','sector-04']));
  await check('Live WebGL truck stage and desktop renderer',async()=>{
    const perf=await page.evaluate(()=>window.__hwightPerf());
    assert.ok(perf.triangles>100000);assert.ok(perf.calls>60);assert.ok(['desktop','low-desktop'].includes(perf.tier));return perf;
  });
  await check('Detailed red-blue G1 truck, ten tyres and three axles',async()=>{
    const vehicle=await page.evaluate(()=>window.__hwightPerf().vehicle);
    assert.equal(vehicle.id,'optimus-prime-g1');
    assert.equal(vehicle.wheelCount,10);assert.equal(vehicle.axles,3);
    assert.ok(vehicle.partCount>1500);assert.ok(vehicle.triangles>100000);
    assert.ok(vehicle.meshCount<120,'Small details must be batched, not individual draw calls');
    return vehicle;
  });
  await check('Truck wheels roll and front axle steers with pointer',async()=>{
    const before=await page.evaluate(()=>window.__hwightPerf().vehicleMotion.wheelRotation);
    await page.waitForFunction(before=>Math.abs(window.__hwightPerf().vehicleMotion.wheelRotation-before)>.1,before);
    await page.mouse.move(1370,500);
    await page.waitForFunction(()=>window.__hwightPerf().vehicleMotion.steeringAngle>.07);
    await page.mouse.move(720,450);
  });
  await check('Hero copy and exact social links',async()=>{
    assert.equal(await page.locator('h1').innerText(),'Hwight');
    assert.equal(await page.locator('.identity-tagline').innerText(),'no love, no problem.');
    assert.equal(await page.locator('.stealth-cta-primary').getAttribute('href'),'https://discord.gg/WRXBm3sGhP');
    assert.equal(await page.locator('.identity-actions a').count(),2);
  });
  await check('Clipboard and toast',async()=>{
    await page.locator('.identity-actions [data-copy]').click();
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'giahoaimeomeoz');
    assert.match(await page.locator('#toast').innerText(),/Copied/);
  });
  await check('HUD keyboard toggle, Escape restore and buttons',async()=>{
    await page.keyboard.press('h');await page.waitForFunction(()=>document.body.classList.contains('hud-hidden'));
    assert.equal(await page.locator('#toggle-hud-btn').getAttribute('aria-pressed'),'true');
    await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.body.classList.contains('hud-hidden'));
    await page.locator('#toggle-hud-btn').click();
    await page.locator('#hud-restore-btn').click();
    assert.equal(await page.locator('#toggle-hud-btn').getAttribute('aria-pressed'),'false');
  });
  await check('Audio playback toggle reflects actual state',async()=>{
    const before=await page.evaluate(()=>{const a=document.querySelector('#audio');return !a.paused&&!a.muted;});
    await page.locator('#mute').click();
    await page.waitForFunction(before=>{const a=document.querySelector('#audio');return (!a.paused&&!a.muted)!==before;},before);
    const after=await page.locator('#mute').getAttribute('aria-pressed');
    assert.equal(after,(!before).toString());
  });
  await check('Smooth nav to Gaming, active indicator and hero scroll fade',async()=>{
    await page.locator('[data-scroll-target="#sector-02"]').click();
    await waitForNav(page,'#sector-02');
    // Do not interrupt the last Lenis completion frame with a native scroll jump.
    await page.waitForFunction(()=>document.querySelector('.dock-link.active').dataset.idx==='1'&&Number(document.querySelector('#hud-speed').textContent)>0);
    assert.equal(await page.locator('.dock-link.active').getAttribute('data-idx'),'1');
    assert.equal(await page.locator('#hero-cockpit-card').evaluate(e=>e.style.pointerEvents),'none');
    assert.ok(Number(await page.locator('#hud-speed').innerText())>0);
  });
  await check('All four Minecraft poses',async()=>{
    for(const pose of ['stand','walk','showcase','back']){
      await page.locator(`[data-mc-pose="${pose}"]`).click();
      assert.match(await page.locator(`[data-mc-pose="${pose}"]`).getAttribute('class'),/active/);
    }
    assert.match(await page.locator('#mc-skin-canvas').getAttribute('data-engine'),/three.js/);
  });
  await check('Eight original capes plus Off',async()=>{
    for(const cape of ['hero','home','aurora','copper','pan','migrator','common','twisted','none']){
      await page.locator(`[data-cape-id="${cape}"]`).click();
      assert.match(await page.locator(`[data-cape-id="${cape}"]`).getAttribute('class'),/active/);
      assert.equal(await page.locator('#mc-cape-live-name').innerText(),cape==='none'?'OFF':cape.toUpperCase());
    }
    await page.locator('[data-cape-id="hero"]').click();
    await page.locator('[data-mc-pose="stand"]').click();
  });
  await check('Minecraft drag interaction',async()=>{
    const box=await page.locator('#mc-skin-canvas').boundingBox();
    await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
    await page.mouse.down();await page.mouse.move(box.x+box.width/2+70,box.y+box.height/2+12,{steps:12});await page.mouse.up();
  });
  await page.screenshot({path:'evidence/optimus/interaction-gaming.png'});
  await check('Scroll-linked camera reverses upwards',async()=>{
    const label=await page.locator('#hud-cam-label').innerText();
    await settleScroll(page,0);
    assert.equal(await page.locator('#hud-cam-label').innerText(),'OPTIMUS PRIME · G1');
    assert.notEqual(label,'OPTIMUS PRIME · G1');
    assert.equal(await page.locator('.dock-link.active').getAttribute('data-idx'),'0');
  });
  await check('Stack reveal and all ten exact skill bars',async()=>{
    await page.locator('[data-scroll-target="#sector-03"]').click();
    await waitForNav(page,'#sector-03');
    await page.waitForFunction(()=>document.querySelector('.stack-card').dataset.revealed==='1');
    const values=await page.locator('.skill-bar-fill').evaluateAll(es=>es.map(e=>[Number(e.dataset.level),e.style.width]));
    assert.deepEqual(values.map(v=>v[0]),[100,99,97,100,88,92,94,86,84,89]);
    for(const [n,width] of values)assert.equal(width,`${n}%`);
    assert.equal(await page.locator('.work-row').count(),3);
  });
  await check('Card hover spotlight tracks pointer',async()=>{
    await page.locator('.stack-card').hover({position:{x:60,y:60}});
    await page.waitForFunction(()=>document.querySelector('.stack-card').style.getPropertyValue('--mx')!=='');
    return page.locator('.stack-card').evaluate(e=>({x:e.style.getPropertyValue('--mx'),y:e.style.getPropertyValue('--my')}));
  });
  await page.screenshot({path:'evidence/optimus/interaction-stack.png'});
  await check('Connect links, UID copy and animated signature replay',async()=>{
    await page.locator('[data-scroll-target="#sector-04"]').click();
    await page.waitForFunction(()=>scrollY>document.documentElement.scrollHeight-innerHeight-4);
    assert.equal(await page.locator('.connect-grid a').count(),5);
    await page.locator('.connect-grid [data-copy]').click();
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'944428607642664972');
    const old=await page.locator('.hwight-signature-svg').elementHandle();
    await page.locator('#hwight-signature-stage').hover();
    assert.equal(await old.evaluate(e=>e.isConnected),false);
  });
  await check('No horizontally overflowing desktop content',async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)));
  await check('All image resources loaded',async()=>{
    const missing=await page.locator('img').evaluateAll(es=>es.filter(e=>!e.complete||e.naturalWidth===0).map(e=>e.src));
    assert.deepEqual(missing,[]);
  });
  await check('No page errors or failed local HTTP resources',async()=>{assert.deepEqual(errors,[]);assert.deepEqual(networkFailures,[]);});
  await check('No asset/font hotlinks',async()=>{
    const remote=requests.filter(url=>!url.startsWith(base)&&!url.startsWith('blob:')&&!url.startsWith('data:'));
    assert.deepEqual(remote,[]);
    assert.ok(!requests.some(url=>url.includes('/lamborghini/model.glb')),'Legacy car must not load');
    return {localRequests:requests.length,legacyCarRequested:false};
  });
  await context.close();
  for(const size of [{width:390,height:844},{width:375,height:812}]){
    const context=await browser.newContext({viewport:size,isMobile:true,hasTouch:true,deviceScaleFactor:1});
    await context.addInitScript(()=>Object.defineProperty(navigator,'maxTouchPoints',{get:()=>5}));
    const page=await context.newPage();
    await ready(page,base,true);
    await check(`Portrait ${size.width}×${size.height}: original orientation gate`,async()=>{
      assert.equal(await page.locator('#rotate-gate-title').innerText(),'Xoay ngang điện thoại');
      assert.equal(await page.locator('#rotate-device-gate').getAttribute('aria-hidden'),'false');
      assert.ok(await page.locator('.rotate-gate-card').isVisible());
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    });
    await page.setViewportSize({width:size.height,height:size.width});
    await check(`Landscape ${size.height}×${size.width}: gate clears and content works`,async()=>{
      await page.waitForFunction(()=>!document.body.classList.contains('needs-landscape'));
      await page.locator('#page-loader-screen').waitFor({state:'detached',timeout:30000});
      assert.equal(await page.locator('#rotate-device-gate').getAttribute('aria-hidden'),'true');
      await page.locator('[data-scroll-target="#sector-02"]').click();
      await page.waitForFunction(()=>scrollY>100);
      await page.locator('[data-mc-pose="walk"]').click();
      assert.match(await page.locator('[data-mc-pose="walk"]').getAttribute('class'),/active/);
      assert.equal(await page.evaluate(()=>window.__hwightPerf().vehicle.id),'optimus-prime-g1');
      await page.screenshot({path:`evidence/optimus/mobile-landscape-${size.height}x${size.width}.png`});
    });
    await context.close();
  }
} finally {await browser.close();}
const failures=results.filter(x=>!x.passed);
await writeFile(resultFile,JSON.stringify({base,passed:results.length-failures.length,failed:failures.length,results},null,2));
console.log(`${results.length-failures.length}/${results.length} checks passed`);
if(failures.length)process.exitCode=1;
