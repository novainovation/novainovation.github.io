import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {launchBrowser,ready,scrollToScene,settleCamera} from './nova-browser-utils.mjs';
import {garageVehicles} from '../src/vehicle-catalog.js';
import {renderGarageGallery} from './render-garage-gallery.mjs';

const base=process.env.LOCAL_URL||'http://127.0.0.1:5192/';
const output='evidence/garage-collection/current';await mkdir(output,{recursive:true});
const browser=await launchBrowser(),errors=[],checks=[],captures=[],requests=[],transitions=[],resources=[],journeys=[];let complete=false;
const defaultId=garageVehicles[0].id;
const perf=page=>page.evaluate(()=>window.__novaPerf());
async function instrumentation(context,touch=false){
  await context.addInitScript(touch=>{
    Object.defineProperty(navigator,'maxTouchPoints',{get:()=>touch?5:0});
    Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});
    const contexts=new Set(),getContext=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){const result=getContext.call(this,type,...args);if(result&&/^webgl/.test(type))contexts.add(result);return result;};
    window.__garageWebglCount=()=>contexts.size;window.__musicEvents=[];
    const play=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(...args){
      if(this.id==='audio')window.__musicEvents.push({event:'attempt',loader:!!document.getElementById('page-loader-screen'),entered:document.body.classList.contains('entered')});
      return play.apply(this,args);
    };
    for(const event of ['play','playing'])document.addEventListener(event,e=>{if(e.target.id==='audio')window.__musicEvents.push({event,loader:!!document.getElementById('page-loader-screen'),entered:document.body.classList.contains('entered')});},true);
  },touch);
}
function watch(page,{expectedFailure=false}={}){
  page.setDefaultTimeout(180000);page.on('pageerror',e=>errors.push(e.stack));
  page.on('console',m=>{if(m.type()==='error'&&!(expectedFailure&&/503|Failed to load resource/.test(m.text())))errors.push(m.text());});
  page.on('request',r=>{if(/\.glb(?:\?|$)/.test(r.url()))requests.push(r.url());});
}
async function capture(page,name){
  const size=page.viewportSize(),file=`${size.width}x${size.height}-${name}.png`;await page.screenshot({path:`${output}/${file}`});
  captures.push({name,file,viewport:size,perf:await perf(page)});console.log(`Captured ${file}`);
}
async function choose(page,id){
  await page.locator('.journey-picker').click();await page.locator(`[data-vehicle-option="${id}"]`).click();
}
async function select(page,id){
  await choose(page,id);
  await page.waitForFunction(id=>{const g=window.__novaGarage();return g.selected===id&&g.status==='ready'&&!g.transitioning;},id);
  await settleCamera(page);
}
async function framingCheck(page){
  const frame=(await perf(page)).garage.framing;assert.ok(frame);
  assert.ok(frame.left>frame.controlsRight&&frame.right<.98&&frame.top>.04&&frame.bottom<.96,JSON.stringify(frame));
}
async function flightCheck(page,id,{reduced=false}={}){
  const before=await perf(page),requestCount=requests.length;
  await page.evaluate(()=>{
    window.__routeFrames=[];window.__routeDone=false;let seen=false,start=performance.now();
    function tick(){const p=window.__novaPerf();if(p.garage.transitioning){seen=true;window.__routeFrames.push({t:performance.now(),frame:p.framesRendered,programs:p.programCount,x:p.vehicleMotion.cameraPosition.x,y:p.vehicleMotion.cameraPosition.y,roads:p.garage.visibleRoads,cars:p.garage.renderedCars,geometries:p.geometries,textures:p.textures});}
      if(seen&&!p.garage.transitioning){window.__routeDone=true;return;}if(performance.now()-start<15000)requestAnimationFrame(tick);
    }requestAnimationFrame(tick);
  });
  await select(page,id);await page.waitForFunction(()=>window.__routeDone);
  const frames=await page.evaluate(()=>window.__routeFrames),after=await perf(page),draws=frames.filter((frame,i)=>i===0||frame.frame!==frames[i-1].frame);
  assert.ok(draws.length>=(reduced?2:7),'camera flight must keep drawing');
  assert.ok(frames.every(f=>f.roads<=2&&f.cars<=2));assert.equal(after.garage.visibleRoads,1);assert.equal(after.garage.renderedCars,1);
  assert.equal(requests.length,requestCount,'prepared switches never fetch a GLB');
  const baselineY=Math.max(before.vehicleMotion.cameraPosition.y,after.vehicleMotion.cameraPosition.y);
  if(reduced)assert.ok(Math.max(...frames.map(f=>f.y))<baselineY+.1,'reduced motion has no arc');
  else assert.ok(Math.max(...frames.map(f=>f.y))>baselineY+1,'normal flight lifts above the canopy');
  assert.ok(after.programCount<=before.programCount+2,`unexpected selection shader compilation: ${before.programCount} -> ${after.programCount}`);
  const drawGaps=draws.slice(1).map((f,i)=>f.t-draws[i].t),cpu=await page.evaluate(()=>window.__novaPerf().lastDrawCpuMs);
  transitions.push({viewport:page.viewportSize(),id,reduced,samples:frames.length,draws:draws.length,maxDrawGapMs:Math.max(0,...drawGaps),lastDrawCpuMs:cpu,programsBefore:before.programCount,programsAfter:after.programCount,frames});
}
async function journeyCheck(page,vehicle){
  const uuid=(await perf(page)).vehicle.assemblyUUID,records=[];
  for(const progress of [0,.06,.08,.10,.135,.17,.26,.34,.42,.58,.72,.84,.93,1,.72,.26,0]){
    await scrollToScene(page,progress);const p=await perf(page);
    assert.equal(p.vehicle.id,vehicle.id);assert.equal(p.vehicle.assemblyUUID,uuid);assert.equal(p.garage.visibleVehicleId,vehicle.id);
    assert.equal(p.garage.visibleRoads,1);assert.ok(p.garage.renderedCars<=1);assert.equal(p.vehicleMotion.transform,0);assert.equal(p.vehicleMotion.flight,0);
    assert.ok(Object.values(p.vehicleMotion.cameraPosition).every(Number.isFinite));
    if(progress===0)assert.equal(p.garage.cabinMode,true);
    if(progress>=.135)assert.equal(p.vehicleMotion.glass.mode,'clear-exterior');
    if(progress===1)assert.equal(p.vehicleMotion.visible,false);
    if(progress===.58)assert.ok(p.vehicleMotion.driveBlend>.49&&p.vehicleMotion.driveBlend<.51);
    records.push({progress,camera:p.vehicleMotion.cameraPosition,cabin:p.garage.cabinMode,visible:p.vehicleMotion.visible,assembly:uuid});
  }
  journeys.push({viewport:page.viewportSize(),id:vehicle.id,records});
}
try{
  for(const touch of [false,true]){
    const requestStart=requests.length,context=await browser.newContext({viewport:touch?{width:844,height:390}:{width:1440,height:900},hasTouch:touch,isMobile:touch,deviceScaleFactor:1});
    await instrumentation(context,touch);const page=await context.newPage();watch(page);await ready(page,base,false,{enter:false});
    assert.equal(requests.slice(requestStart).filter(url=>!url.endsWith('/koenigsegg.glb')).length,0,'extra GLBs wait for intro entry');
    assert.equal(await page.evaluate(()=>window.__musicEvents.length),0);await page.locator('[data-intro-start]').click();
    assert.equal(await page.locator('#page-loader-screen').count(),1);assert.equal(await page.evaluate(()=>window.__musicEvents.length),0);
    await page.waitForFunction(()=>document.body.classList.contains('entered'));
    await page.waitForFunction(()=>window.__novaGarage().preload.complete);assert.equal((await perf(page)).garage.residentCars,5);
    assert.ok((await page.evaluate(()=>window.__musicEvents)).every(e=>!e.loader&&e.entered));
    const readyRequests=requests.length;assert.equal(readyRequests-requestStart,5);const memory1=await perf(page);
    await scrollToScene(page,.26);await page.locator('#garage-model').click();
    assert.equal(await page.locator('#garage-model-menu [role="option"]').count(),5);assert.equal(await page.locator('select[data-garage-model]').count(),0);
    await capture(page,'custom-picker');await page.keyboard.press('h');assert.equal(await page.evaluate(()=>document.body.classList.contains('hud-hidden')),false);
    await page.keyboard.press('End');assert.equal(await page.locator('[role="option"]:focus').getAttribute('data-vehicle-option'),'bmw-m4-widebody');
    await page.keyboard.press('Home');await page.keyboard.press('Escape');assert.equal(await page.locator('#garage-model').getAttribute('aria-expanded'),'false');
    for(const vehicle of garageVehicles){
      if((await perf(page)).vehicle.id!==vehicle.id)await flightCheck(page,vehicle.id);
      assert.equal(await page.evaluate(()=>window.__garageWebglCount()),1);assert.equal((await perf(page)).garage.extraHeadlampEffects,false);
      assert.equal((await perf(page)).vehicleRig.length,4);
      const wheels=(await perf(page)).vehicleRig;await page.mouse.move(page.viewportSize().width*.73,page.viewportSize().height*.47);
      await page.waitForFunction(before=>window.__novaPerf().vehicleRig.every((wheel,i)=>{
        const angle=Array.isArray(wheel.rotation)?wheel.rotation[0]:wheel.rotation,old=Array.isArray(before[i].rotation)?before[i].rotation[0]:before[i].rotation;
        return Math.abs(angle-old)>.1;
      }),wheels);
      assert.deepEqual((await perf(page)).vehicleRig.map(w=>w.position),wheels.map(w=>w.position));
      for(const view of ['quarter','side','rear']){
        await page.locator(`[data-garage-view="${view}"]`).click();await settleCamera(page);await framingCheck(page);await capture(page,`${vehicle.id}-${view}`);
      }
      if(!touch){
        await page.setViewportSize({width:1366,height:768});await scrollToScene(page,.26);await framingCheck(page);await capture(page,`${vehicle.id}-laptop`);
        await page.setViewportSize({width:1440,height:900});await scrollToScene(page,.26);
      }
      // All five cabins work in Garage AND as the site's actual opening cabin.
      await page.locator('[data-garage-view="driver"]').click();await settleCamera(page);assert.equal((await perf(page)).garage.cabinMode,true);
      await page.locator('[data-garage-view="quarter"]').click();await scrollToScene(page,0);
      for(const view of touch?['driver']:['driver','passenger','seats']){
        await page.locator(`[data-cabin-view="${view}"]`).click();await settleCamera(page);await page.keyboard.press('h');await settleCamera(page);
        await capture(page,`${vehicle.id}-cabin-${view}`);await page.keyboard.press('Escape');
      }
      await page.locator('[data-cabin-view="driver"]').click();
      if(!touch)await journeyCheck(page,vehicle);
      else{await scrollToScene(page,.58);assert.equal((await perf(page)).vehicle.id,vehicle.id);await scrollToScene(page,0);assert.equal((await perf(page)).garage.cabinMode,true);}
      await scrollToScene(page,.26);await page.locator('[data-garage-view="quarter"]').click();
    }
    // Rapid prepared selections while an earlier flight is still active.
    await page.evaluate(async()=>{for(const id of ['ferrari-laferrari','apollo-project-evo','lamborghini-aventador','bmw-m4-widebody']){
      document.querySelector('.journey-picker').click();document.querySelector(`[data-vehicle-option="${id}"]`).click();await new Promise(requestAnimationFrame);
    }});
    await page.waitForFunction(()=>window.__novaGarage().selected==='bmw-m4-widebody'&&!window.__novaGarage().transitioning);await settleCamera(page);
    assert.equal((await perf(page)).garage.renderedCars,1);assert.equal((await perf(page)).garage.visibleRoads,1);
    await select(page,defaultId);await select(page,'bmw-m4-widebody');await select(page,defaultId);const memory2=await perf(page);
    assert.equal(requests.length,readyRequests);assert.ok(memory2.geometries<=memory1.geometries+2&&memory2.textures<=memory1.textures+2,JSON.stringify({memory1:memory1.geometries,memory2:memory2.geometries}));
    resources.push({touch,before:{g:memory1.geometries,t:memory1.textures,p:memory1.programCount},after:{g:memory2.geometries,t:memory2.textures,p:memory2.programCount},jsHeap:await page.evaluate(()=>performance.memory?.usedJSHeapSize||null)});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    checks.push(`${touch?'Touch 844×390':'Desktop 1440×900 + laptop 1366×768'}: five resident cars, one context, styled keyboard listbox, all exterior shots, all cabins, persistent/reversible journey, rapid last-wins flights, no refetch/resource growth`);
    await context.close();
  }
  // Hold one background member: a late completion cannot steal the active car.
  const race=await browser.newContext({viewport:{width:1280,height:800}});await instrumentation(race);
  let unblock;const held=new Promise(resolve=>unblock=resolve);await race.route('**/apollo-project-evo.glb',async route=>{await held;await route.continue().catch(()=>{});});
  const rp=await race.newPage();watch(rp);await ready(rp,base);await scrollToScene(rp,.26);
  await rp.waitForFunction(()=>window.__novaGarage().loadingIds.includes('apollo-project-evo'));await choose(rp,'apollo-project-evo');
  await select(rp,'ferrari-laferrari');unblock();await rp.waitForFunction(()=>window.__novaGarage().preload.complete);
  assert.equal((await perf(rp)).vehicle.id,'ferrari-laferrari');await race.close();checks.push('Held background Apollo request: superseded selection completes into cache without stealing the camera');

  const failed=await browser.newContext({viewport:{width:1280,height:800}});await instrumentation(failed);
  const reject=route=>route.fulfill({status:503,contentType:'text/plain',body:'Test unavailable'});await failed.route('**/ferrari-laferrari.glb',reject);
  const fp=await failed.newPage();watch(fp,{expectedFailure:true});await ready(fp,base);await scrollToScene(fp,.26);await choose(fp,'ferrari-laferrari');
  await fp.waitForFunction(()=>window.__novaGarage().status==='error');assert.equal((await perf(fp)).vehicle.id,defaultId);assert.equal(await fp.locator('[data-garage-retry]').isVisible(),true);
  await failed.unroute('**/ferrari-laferrari.glb',reject);await fp.locator('[data-garage-retry]').click();
  await fp.waitForFunction(()=>window.__novaGarage().selected==='ferrari-laferrari'&&!window.__novaGarage().transitioning);await failed.close();checks.push('503 file failure retains the previous car; Retry recovers');

  const reduced=await browser.newContext({viewport:{width:1280,height:800},reducedMotion:'reduce'});await instrumentation(reduced);
  const qp=await reduced.newPage();watch(qp);await ready(qp,base);await qp.waitForFunction(()=>window.__novaGarage().preload.complete);await scrollToScene(qp,.26);
  await flightCheck(qp,'ferrari-laferrari',{reduced:true});await reduced.close();checks.push('Reduced motion: short eased transfer without camera lift/pullback');
  assert.deepEqual(errors,[]);complete=true;
}catch(error){errors.push(error.stack);console.error(error.stack);}
finally{
  await browser.close();await writeFile(`${output}/review.json`,JSON.stringify({base,complete,checks,errors,requests,transitions,resources,journeys,captures},null,2));
  await writeFile('evidence/garage-collection/gallery.html',renderGarageGallery({base,complete,checks,errors,captures}));
}
if(!complete)process.exitCode=1;
