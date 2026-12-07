import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {launchBrowser,ready,scrollToScene,settleCamera} from './nova-browser-utils.mjs';
import {garageVehicles} from '../src/vehicle-catalog.js';
import {renderGarageGallery} from './render-garage-gallery.mjs';

const base=process.env.LOCAL_URL||'http://127.0.0.1:5192/';
const output='evidence/garage-collection/current';await mkdir(output,{recursive:true});
const browser=await launchBrowser(),errors=[],checks=[],captures=[],requests=[];let complete=false;
const defaultId=garageVehicles[0].id;
async function instrumentation(context){
  await context.addInitScript(()=>{
    const contexts=new Set(),getContext=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){const result=getContext.call(this,type,...args);if(result&&/^webgl/.test(type))contexts.add(result);return result;};
    window.__garageWebglCount=()=>contexts.size;
    window.__musicEvents=[];
    const play=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(...args){
      if(this.id==='audio')window.__musicEvents.push({event:'attempt',loader:!!document.getElementById('page-loader-screen'),entered:document.body.classList.contains('entered'),phase:window.__novaIntro?.().phase});
      return play.apply(this,args);
    };
    for(const event of ['play','playing'])document.addEventListener(event,e=>{if(e.target.id==='audio')window.__musicEvents.push({event,loader:!!document.getElementById('page-loader-screen'),entered:document.body.classList.contains('entered')});},true);
  });
}
function watch(page){page.setDefaultTimeout(120000);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('request',r=>{if(/\.glb(?:\?|$)/.test(r.url()))requests.push(r.url());});}
async function capture(page,name){
  const size=page.viewportSize(),file=`${size.width}x${size.height}-${name}.png`;await page.screenshot({path:`${output}/${file}`});
  captures.push({name,file,viewport:size,perf:await page.evaluate(()=>window.__novaPerf())});
}
async function select(page,id){
  await page.selectOption('[data-garage-model]',id);
  await page.waitForFunction(id=>{const g=window.__novaGarage();return g.selected===id&&g.status==='ready';},id);
  await page.waitForFunction(id=>window.__novaPerf().garage.visibleVehicleId===id,id);await settleCamera(page);
}
async function wheelCheck(page,id){
  if(id===defaultId)return;
  const before=await page.evaluate(()=>window.__novaGarage().wheels);
  assert.equal(before.length,4);assert.ok(before.every(w=>w.spinMeshes>0));
  await page.mouse.move(430,210);
  await page.waitForFunction(before=>window.__novaGarage().wheels.every((w,i)=>Math.abs(w.rotation-before[i].rotation)>.12),before);
  const after=await page.evaluate(()=>window.__novaGarage().wheels);
  assert.deepEqual(after.map(w=>w.position),before.map(w=>w.position));
}
async function framingCheck(page){
  const frame=await page.evaluate(()=>window.__novaPerf().garage.framing);assert.ok(frame);
  assert.ok(frame.left>frame.controlsRight&&frame.right<.98&&frame.top>.04&&frame.bottom<.96,JSON.stringify(frame));
}
try{
  // Hold model readiness without timers: every early input must remain silent.
  const slow=await browser.newContext({viewport:{width:1280,height:800},hasTouch:false});await instrumentation(slow);
  let release;const held=new Promise(resolve=>release=resolve);
  await slow.route('**/koenigsegg.glb',async route=>{await held;await route.continue();});
  const loading=await slow.newPage();watch(loading);await loading.goto(base,{waitUntil:'load'});
  await loading.waitForFunction(()=>window.__novaIntro?.().phase==='loading');
  await loading.mouse.click(420,260);await loading.mouse.wheel(0,200);await loading.keyboard.press('Enter');
  assert.equal(await loading.evaluate(()=>window.__musicEvents.length),0);assert.equal(await loading.evaluate(()=>document.getElementById('audio').currentTime),0);
  await loading.keyboard.press('Escape');assert.equal(await loading.locator('#page-loader-screen').count(),1);
  assert.equal(await loading.evaluate(()=>window.__musicEvents.length),0);release();
  await loading.waitForFunction(()=>document.body.classList.contains('entered'));
  assert.ok((await loading.evaluate(()=>window.__musicEvents)).every(e=>!e.loader&&e.entered));
  checks.push('Delayed Jesko request: loading click/wheel/Enter/Escape produced no audio attempt; queued skip waits for readiness');await slow.close();

  for(const touch of [false,true]){
    const requestStart=requests.length;
    const context=await browser.newContext({viewport:touch?{width:844,height:390}:{width:1440,height:900},hasTouch:touch,isMobile:touch,deviceScaleFactor:1});
    await instrumentation(context);await context.addInitScript(t=>Object.defineProperty(navigator,'maxTouchPoints',{get:()=>t?5:0}),touch);
    const page=await context.newPage();watch(page);await ready(page,base,false,{enter:false});
    const initialRequests=requests.slice(requestStart);assert.equal(initialRequests.filter(url=>/\/(ferrari-laferrari|lamborghini-aventador|apollo-project-evo|bmw-m4-widebody)\//.test(url)).length,0);
    assert.equal(await page.evaluate(()=>window.__musicEvents.length),0);
    await page.locator('[data-intro-start]').click();
    assert.equal(await page.locator('#page-loader-screen').count(),1);assert.equal(await page.evaluate(()=>window.__musicEvents.length),0);
    await page.waitForFunction(()=>document.body.classList.contains('entered'));
    assert.ok((await page.evaluate(()=>window.__musicEvents)).every(e=>!e.loader&&e.entered));
    const jeskoUuid=await page.evaluate(()=>window.__novaPerf().vehicle.assemblyUUID);
    await scrollToScene(page,.26);assert.equal(await page.locator('[data-garage-model] option').count(),5);
    let cachedModel;
    for(const vehicle of garageVehicles){
      await select(page,vehicle.id);await wheelCheck(page,vehicle.id);
      const perf=await page.evaluate(()=>window.__novaPerf());assert.equal(perf.vehicle.assemblyUUID,jeskoUuid);
      assert.equal(perf.garage.jeskoVisible,vehicle.id===defaultId);assert.equal(await page.evaluate(()=>window.__garageWebglCount()),1);
      assert.equal(perf.garage.extraHeadlampEffects,false);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      const positions=[];
      for(const view of ['quarter','side','rear']){
        await page.locator(`[data-garage-view="${view}"]`).click();await settleCamera(page);await framingCheck(page);await capture(page,`${vehicle.id}-${view}`);
        positions.push(await page.evaluate(()=>window.__novaPerf().vehicleMotion.cameraPosition));
      }
      assert.ok(Math.hypot(...['x','y','z'].map(a=>positions[0][a]-positions[2][a]))>3);
      for(const [x,y]of [[10,10],[page.viewportSize().width-10,page.viewportSize().height-10]]){
        await page.mouse.move(x,y);await settleCamera(page);await framingCheck(page);
      }
      if(!touch){
        await page.setViewportSize({width:1366,height:768});await scrollToScene(page,.26);
        for(const view of ['side','rear']){
          await page.locator(`[data-garage-view="${view}"]`).click();await settleCamera(page);await framingCheck(page);await capture(page,`${vehicle.id}-${view}`);
        }
        await page.setViewportSize({width:1440,height:900});await scrollToScene(page,.26);
      }
      if(vehicle.id==='lamborghini-aventador'){
        assert.equal(perf.garage.vehicle.cabin.seatCount,2);
        for(const view of ['driver','passenger','seats']){
          await page.locator(`[data-garage-view="${view}"]`).click();await settleCamera(page);await capture(page,`aventador-cabin-${view}-ui`);
          await page.keyboard.press('h');await settleCamera(page);await capture(page,`aventador-cabin-${view}`);await page.keyboard.press('Escape');
          assert.equal(await page.evaluate(()=>window.__novaGarage().cabinMode),true);
        }
        await page.locator('[data-garage-view="quarter"]').click();await settleCamera(page);
      }
      cachedModel=await page.evaluate(()=>window.__novaGarage().vehicleUUID);
    }
    // Preserve the selected model outside Garage, but restore the real Jesko for
    // its fitted opening/sprint and then reveal the same Garage assembly again.
    const requestsBefore=requests.length;await scrollToScene(page,.58);assert.equal(await page.evaluate(()=>window.__novaPerf().garage.visibleVehicleId),defaultId);
    await scrollToScene(page,0);assert.equal(await page.evaluate(()=>window.__novaPerf().vehicle.assemblyUUID),jeskoUuid);
    await scrollToScene(page,.26);assert.equal(await page.evaluate(()=>window.__novaGarage().vehicleUUID),cachedModel);assert.equal(requests.length,requestsBefore);
    // Repeated disposal/switches should not accumulate GPU geometry/textures.
    await select(page,'ferrari-laferrari');const memory1=await page.evaluate(()=>({g:window.__novaPerf().geometries,t:window.__novaPerf().textures}));
    await select(page,'bmw-m4-widebody');await select(page,'ferrari-laferrari');const memory2=await page.evaluate(()=>({g:window.__novaPerf().geometries,t:window.__novaPerf().textures}));
    assert.ok(memory2.g<=memory1.g+2&&memory2.t<=memory1.t+2,JSON.stringify({memory1,memory2}));
    // Cancel an obsolete request by choosing a later model; no stale flash or
    // wheel/body mix after the blocked request eventually returns.
    let unblock;const blocked=new Promise(resolve=>unblock=resolve);let seen=false;
    const block=async route=>{seen=true;await blocked;await route.continue().catch(()=>{});};
    await page.route('**/apollo-project-evo.glb',block);await page.selectOption('[data-garage-model]','apollo-project-evo');
    await page.waitForFunction(()=>window.__novaGarage().loading);
    await select(page,'bmw-m4-widebody');unblock();await page.unroute('**/apollo-project-evo.glb',block);assert.equal(await page.evaluate(()=>window.__novaGarage().selected),'bmw-m4-widebody');
    assert.equal(seen,true);checks.push(`${touch?'Touch':'Desktop + 1366×768 laptop'}: all five vehicles/3 views, full-car framing at pointer extremes, four centred rotating wheels, Aventador cabin/3 views, lazy requests, one WebGL context, bounded GPU resources, last selection wins`);
    await context.close();
  }
  // Simulated file failure is expected; keep it separate from captured errors.
  const failed=await browser.newContext({viewport:{width:1280,height:800}});await instrumentation(failed);
  const page=await failed.newPage();page.setDefaultTimeout(120000);await ready(page,base);await scrollToScene(page,.26);
  const reject=route=>route.fulfill({status:503,contentType:'text/plain',body:'Test unavailable'});
  await page.route('**/ferrari-laferrari.glb',reject);await page.selectOption('[data-garage-model]','ferrari-laferrari');
  await page.waitForFunction(()=>window.__novaGarage().status==='error');assert.equal(await page.evaluate(()=>window.__novaGarage().selected),defaultId);assert.equal(await page.locator('[data-garage-retry]').isVisible(),true);
  await page.unroute('**/ferrari-laferrari.glb',reject);await page.locator('[data-garage-retry]').click();
  await page.waitForFunction(()=>window.__novaGarage().selected==='ferrari-laferrari'&&window.__novaGarage().status==='ready');await failed.close();
  checks.push('503 file failure keeps previous car, exposes Retry and recovers');

  const reduced=await browser.newContext({viewport:{width:1280,height:800},reducedMotion:'reduce'});await instrumentation(reduced);
  const rp=await reduced.newPage();watch(rp);await ready(rp,base,false,{enter:false});assert.equal(await rp.evaluate(()=>window.__musicEvents.length),0);await rp.keyboard.press('Enter');await rp.waitForFunction(()=>document.body.classList.contains('entered'));
  assert.ok((await rp.evaluate(()=>window.__musicEvents)).every(e=>!e.loader&&e.entered));await reduced.close();checks.push('Reduced-motion keyboard entry also starts music only after intro removal');
  assert.deepEqual(errors,[]);complete=true;
}catch(error){errors.push(error.stack);console.error(error);}
finally{
  await browser.close();await writeFile(`${output}/review.json`,JSON.stringify({base,complete,checks,errors,requests,captures},null,2));
  await writeFile('evidence/garage-collection/gallery.html',renderGarageGallery({base,complete,checks,errors,captures}));
}
if(!complete)process.exitCode=1;
