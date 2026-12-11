import assert from 'node:assert/strict';
import {mkdir,writeFile}from'node:fs/promises';
import {dirname}from'node:path';
import {launchBrowser,ready,scrollToScene,settleCamera,waitForNav}from'./nova-browser-utils.mjs';

const base=process.env.LOCAL_URL||'http://127.0.0.1:5192/';
const file=process.env.VERIFICATION_FILE||'evidence/koenigsegg-main/verification.json';
await mkdir(dirname(file),{recursive:true});
const results=[],browser=await launchBrowser();
async function save(complete=false){await writeFile(file,JSON.stringify({base,complete,passed:results.filter(x=>x.passed).length,failed:results.filter(x=>!x.passed).length,results},null,2));}
async function check(name,fn){
  try{const detail=await fn();results.push({name,passed:true,detail});console.log(`PASS ${name}`);}
  catch(e){results.push({name,passed:false,error:e.message});console.error(`FAIL ${name}: ${e.message}`);}
  await save();
}
try{
  const context=await browser.newContext({viewport:{width:1280,height:800},deviceScaleFactor:1,hasTouch:false,permissions:['clipboard-read','clipboard-write']});
  await context.addInitScript(()=>Object.defineProperty(navigator,'maxTouchPoints',{get:()=>0}));
   const page=await context.newPage(),errors=[],httpFailures=[],requests=[];page.setDefaultTimeout(180000);
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('response',r=>{if(r.status()>=400)httpFailures.push({url:r.url(),status:r.status()});});page.on('request',r=>requests.push(r.url()));
   await ready(page,base,false,{enter:false});
   await check('ASCII Scythe Slash waits for a click; the main scene is not also animating',async()=>{
     const before=await page.evaluate(()=>window.__novaPerf().framesRendered);
     await page.evaluate(()=>new Promise(resolve=>{let n=0;function frame(){if(++n>50)resolve();else requestAnimationFrame(frame);}requestAnimationFrame(frame);}));
     const intro=await page.evaluate(()=>window.__novaIntro());assert.equal(intro.phase,'awaiting-slash');assert.equal(intro.progress,0);
     assert.equal(await page.evaluate(()=>window.__novaPerf().framesRendered),before);
     assert.equal(intro.effectId,'crescent');assert.equal(intro.renderer,'canvas2d');assert.equal(intro.webglContexts,0);
      assert.ok(intro.glyphCount>100);assert.equal(intro.durationMs,2400);return intro;
   });
    await check('Scythe Slash pulls back, sweeps an ASCII trail and tears the overlay diagonally',async()=>{
      await page.evaluate(()=>{window.__novaStrikeCheck=new Promise(resolve=>{const results=[];function tick(){const s=window.__novaIntro();
        results.push(s);if(s.phase==='complete')resolve(results);else requestAnimationFrame(tick);}tick();});});
      await page.locator('[data-intro-start]').click();
      const frames=await page.evaluate(()=>window.__novaStrikeCheck);await page.evaluate(()=>{delete window.__novaStrikeCheck;});
      const samples=frames.filter(s=>s.phase==='slash'),open=frames.filter(s=>s.phase==='rift');
      assert.ok(samples.length>4&&open.length>4);assert.ok(frames.some(s=>s.angle<-.7));
      assert.ok(open.some(s=>s.tearOpen>.9&&s.weaponAlpha===0));assert.ok(frames.every(s=>s.webglContexts===0));
      return {samples:frames.length,slashSamples:samples.length,openSamples:open.length,effect:'crescent'};
   });
   await check('Entrance completes and disposes its temporary renderer',async()=>{
     await page.waitForFunction(()=>document.body.classList.contains('entered'));
     const intro=await page.evaluate(()=>window.__novaIntro());assert.equal(intro.phase,'complete');assert.equal(intro.rendererDisposed,true);return intro;
  });
  await check('Ten chapters in the intended order',async()=>{
    assert.deepEqual(await page.locator('.sector').evaluateAll(es=>es.map(e=>e.id)),['sector-01','sector-about','sector-02','sector-skills','sector-03','sector-transform','sector-walk','sector-depart','sector-goals','sector-04']);
  });
  await check('Confirmed identity, role, melancholy tagline and metadata',async()=>{
    assert.equal(await page.locator('h1').innerText(),'Nova Inovation');assert.equal(await page.locator('.identity-sub').innerText(),'Developer and Gamer');
    assert.equal(await page.locator('.identity-tagline').innerText(),'Still building. Still missing you.');assert.match(await page.title(),/Nova Inovation/);
    assert.doesNotMatch(await page.locator('body').innerText(),/Hwight|Gia Hoài|The Command Line|mctiers|Minecraft|500\+/i);
  });
  await check('All five contacts remain exactly as supplied',async()=>{
    assert.deepEqual(await page.locator('.connect-grid a').evaluateAll(es=>es.map(e=>e.href)),['https://github.com/myzznhyy','https://discord.com/users/1484045893488349254','https://www.tiktok.com/@nova_.2707','https://www.facebook.com/nova1312313/','mailto:novainovationx@gmail.com']);
  });
  await check('Learning percentages are all below 20 and explicitly marked draft',async()=>{
    assert.deepEqual(await page.locator('.skill-pct').allTextContents(),['18%','16%','14%','12%','8%']);assert.match(await page.locator('.nova-draft-label').innerText(),/nháp.*đang học/);
  });
  await check('Six Leno project cards use the corrected official domain and attributed public details',async()=>{
    assert.deepEqual(await page.locator('.nova-project-card h3').allTextContents(),['OwO Tool','Leno Cloud','Reg Token Discord','Leno Discord Mod','Microsoft Rewards Tool','Auto Quest']);
    const links=await page.locator('.nova-project-card a').evaluateAll(es=>es.map(e=>e.href));assert.equal(links.length,6);assert.ok(links.every(url=>new URL(url).hostname==='leno-cloud.vercel.app'));
    assert.match(await page.locator('.nova-project-note').first().innerText(),/xác nhận/);
  });
  await check('Relationship and >30m VND income are future goals, not achievements',async()=>{
    assert.match(await page.locator('.nova-goal-list').innerText(),/yêu thương/);assert.match(await page.locator('.nova-goal-list').innerText(),/> 30 triệu/);assert.match(await page.locator('.nova-future-note').innerText(),/không phải thu nhập hiện tại/);
  });
  await check('Unavailable avatar uses the local Nova mark, not a guessed person',async()=>{
    assert.equal(await page.locator('.nova-avatar').getAttribute('src'),'/assets/icons/nova-mark.svg');
  });
   await check('The main site opens inside the supplied model with separately fitted black and white luxury trim',async()=>{
     const p=await page.evaluate(()=>window.__novaPerf());assert.equal(p.vehicle.id,'koenigsegg-supplied');
     assert.equal(p.vehicleMotion.transform,0);assert.ok(p.vehicleMotion.cameraPosition.z<.02&&p.vehicleMotion.cameraPosition.y<1.02);
     assert.equal(p.vehicle.cabin.cameraAvailable,true);assert.equal(p.vehicle.cabin.sourceFitted,true);assert.equal(p.vehicle.cabin.seatCount,2);
     assert.equal(p.vehicle.cabin.palette.nappa,'#dadbd8');assert.equal(p.vehicle.cabin.palette.charcoal,'#28282a');
      assert.equal(p.vehicle.cabin.palette.stitch,'#979b9c');assert.equal(p.vehicle.cabin.palette.ambient,'#d2d5d4');
      assert.equal(p.vehicle.cabin.logoLoaded,true);assert.match(p.vehicle.cabin.surfaceDetail,/leather grain/);
      assert.equal(p.vehicle.cabin.badgeFits.length,3);assert.ok(p.vehicle.cabin.badgeFits.every(f=>f.surfaceFitted&&f.normalOffset<.0003));
     assert.equal(p.vehicle.triangles,127052);assert.equal(p.vehicle.meshCount,11);
      assert.equal(await page.locator('#hud-cam-label').innerText(),'JESKO · LUXURY CABIN');return p.vehicle;
  });
  await check('Driver, Lounge and Seats controls inspect the actual cabin without swapping the car',async()=>{
    const uuid=await page.evaluate(()=>window.__novaPerf().vehicle.assemblyUUID);
    await page.locator('[data-cabin-view="passenger"]').click();
    await page.waitForFunction(()=>window.__novaPerf().vehicleMotion.cameraPosition.x<-.35);
    assert.equal(await page.evaluate(()=>window.__novaPerf().cabinView),'passenger');
    await page.locator('[data-cabin-view="seats"]').click();await page.waitForFunction(()=>window.__novaPerf().vehicleMotion.cameraPosition.z>.48);
    assert.equal(await page.evaluate(()=>window.__novaPerf().vehicle.assemblyUUID),uuid);
    await page.locator('[data-cabin-view="driver"]').click();await page.waitForFunction(()=>window.__novaPerf().vehicleMotion.cameraPosition.z<-.08);
    assert.equal(await page.locator('[data-cabin-view="driver"]').getAttribute('aria-pressed'),'true');
  });
  await check('Adaptive rendering budgets match the selected GPU tier',async()=>{
    const p=await page.evaluate(()=>window.__novaPerf());assert.equal(p.targetFps,p.quality.targetFps);assert.ok(p.dpr<=p.quality.maxDpr);assert.ok(p.quality.shadowSize<=2048);return p.quality;
  });
  await check('One Jesko renderer and a Discord profile replace the fleet selector',async()=>{
    assert.equal(await page.locator('#setup-canvas,.journey-selector,[data-garage-model]').count(),0);
    assert.equal(await page.locator('#sector-02 h2').innerText(),'NOVA');
    assert.equal(await page.locator('#sector-02 .discord-profile-link').getAttribute('href'),await page.locator('.identity-card .stealth-cta-primary').getAttribute('href'));assert.equal(await page.evaluate(()=>window.__novaGarage().availableModels),1);
  });
  await check('The steering wheel and front wheels follow pointer input',async()=>{
    await page.mouse.move(1220,400);
    await page.waitForFunction(()=>{const m=window.__novaPerf().vehicleMotion;return m.steeringAngle>.06&&m.steeringRotation>.30;});
    await page.mouse.move(120,400);
    await page.waitForFunction(()=>window.__novaPerf().vehicleMotion.steeringRotation<-.28);
    await page.mouse.move(640,400);
    await page.waitForFunction(()=>Math.abs(window.__novaPerf().vehicleMotion.steeringRotation)<.01);
  });
  await check('HUD keyboard/button controls restore the interface and wake the renderer',async()=>{
    await page.keyboard.press('h');assert.equal(await page.locator('#toggle-hud-btn').getAttribute('aria-pressed'),'true');
    await page.keyboard.press('Escape');assert.equal(await page.locator('#toggle-hud-btn').getAttribute('aria-pressed'),'false');
    await page.locator('#toggle-hud-btn').click();await page.locator('#hud-restore-btn').click();assert.equal(await page.locator('#toggle-hud-btn').getAttribute('aria-pressed'),'false');
  });
   await check('Audio button reflects actual playback state',async()=>{
    const before=await page.evaluate(()=>{const a=document.querySelector('#audio');return !a.paused&&!a.muted;});await page.locator('#mute').click();
    await page.waitForFunction(before=>{const a=document.querySelector('#audio');return (!a.paused&&!a.muted)!==before;},before);
   });
   await check('All widgets use clear glass rather than a 22px frosted backdrop',async()=>{
     const widgets=await page.locator('.stealth-card,.cinema-caption,.stealth-nav-pill,.island').evaluateAll(es=>es.map(e=>({
       glass:e.classList.contains('glass'),filter:getComputedStyle(e).backdropFilter,background:getComputedStyle(e).backgroundColor})));
     assert.ok(widgets.length>15);assert.ok(widgets.every(w=>w.glass&&!/blur/.test(w.filter)));return widgets.length;
   });
   await check('Music island expands, switches surfaces and preserves playback control',async()=>{
     await page.locator('.island-compact').click();assert.equal(await page.locator('.island-panel').isVisible(),true);
     await page.locator('[data-theme-btn="fusion"]').click();assert.equal(await page.locator('html').getAttribute('data-glass-theme'),'fusion');
     await page.locator('[data-theme-btn="liquid"]').click();assert.equal(await page.locator('html').getAttribute('data-glass-theme'),'liquid');
     const before=await page.evaluate(()=>document.getElementById('audio').paused);await page.locator('[data-island-play]').click();
     await page.waitForFunction(before=>document.getElementById('audio').paused!==before,before);
     await page.locator('.island-compact').click();
   });
  await check('Garage navigation keeps the Discord profile chapter and the same Jesko assembly',async()=>{
    const uuid=await page.evaluate(()=>window.__novaPerf().vehicle.assemblyUUID);
    await page.locator('[data-scroll-target="#sector-02"]').click();await waitForNav(page,'#sector-02');
    assert.equal(await page.locator('.dock-link.active').getAttribute('data-idx'),'1');
    const discord=page.getByRole('link',{name:'Mở hồ sơ Discord của Nova Inovation'});
    await discord.click({trial:true});
    assert.equal(await discord.getAttribute('target'),'_blank');
    const bio=page.locator('.discord-profile-bio');
    assert.deepEqual(await bio.locator('a').evaluateAll(links=>links.map(link=>link.getAttribute('href'))),[
      'https://novainovation.github.io/','https://leno-cloud.vercel.app',
    ]);
    assert.match(await bio.textContent(),/𝑴𝒚 𝑷𝒓𝒐𝒋𝒆𝒄𝒕/);
    assert.equal(await page.evaluate(()=>window.__novaPerf().vehicle.assemblyUUID),uuid);
  });
  await check('Only the Jesko model is requested and browser scrollbars are hidden',async()=>{
    assert.deepEqual(requests.filter(url=>/\.glb(?:\?|$)/.test(url)).map(url=>new URL(url).pathname),['/assets/3d/koenigsegg-supplied/koenigsegg.glb']);
    const p=await page.evaluate(()=>window.__novaPerf());assert.equal(p.garage.residentCars,1);assert.equal(p.garage.visibleRoads,1);
    assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).scrollbarWidth),'none');
  });
  await check('Garage does not start a second render loop and shaders were prepared before entry',async()=>{
    assert.equal(await page.evaluate(()=>typeof window.__novaSetup),'undefined');assert.equal(await page.evaluate(()=>window.__novaPerf().shadersPrepared),true);
  });
   const originalAssembly=await page.evaluate(()=>window.__novaPerf().vehicle.assemblyUUID);let roadRig;
   await check('Exterior retains the supplied body and all four independently turning wheels',async()=>{
     await scrollToScene(page,.26);roadRig=await page.evaluate(()=>window.__novaPerf().vehicleRig);const p=await page.evaluate(()=>window.__novaPerf());
     assert.equal(p.vehicleMotion.transform,0);assert.equal(p.vehicle.wheelCount,4);assert.equal(p.vehicle.imported,true);
      assert.equal(p.vehicle.meshCount,11);assert.deepEqual(p.vehicleRig.map(w=>w.name),['FL','FR','RL','RR']);
      assert.equal(p.headlightFit.sourceFitted,true);assert.equal(p.headlightFit.flareVisible,false);
      assert.deepEqual(p.headlightFit.spots,p.headlightFit.anchors);assert.deepEqual(p.headlightFit.beams,p.headlightFit.anchors);
    const before=p.vehicleMotion.wheelRotation;await page.mouse.move(630,390);await page.waitForFunction(a=>window.__novaPerf().vehicleMotion.wheelRotation>a+.1,before);
  });
   await check('Sprint readiness progresses without inventing aero flaps, changing the mesh or stopping the road',async()=>{
    await scrollToScene(page,.58);const p=await page.evaluate(()=>window.__novaPerf());assert.equal(p.vehicle.assemblyUUID,originalAssembly);assert.ok(p.vehicleMotion.driveBlend>.49&&p.vehicleMotion.driveBlend<.51);
     assert.equal(p.vehicleMotion.transform,0);assert.equal(p.vehicleMotion.aero,0);assert.equal(p.vehicle.activeAero,false);
     assert.deepEqual(p.vehicleRig.map(w=>w.position),roadRig.map(w=>w.position));
    await page.mouse.move(620,390);await page.waitForFunction(a=>window.__novaPerf().vehicleMotion.roadTravel>a+.5,p.vehicleMotion.roadTravel);
    assert.ok(await page.evaluate(()=>window.__novaPerf().vehicleMotion.wheelRotation)>p.vehicleMotion.wheelRotation);
     assert.equal(p.vehicleMotion.flight,0);
  });
   await check('Full VMAX mode keeps all four car wheels spinning rather than freezing them',async()=>{
    await scrollToScene(page,.72);const a=await page.evaluate(()=>window.__novaPerf().vehicleMotion);await scrollToScene(page,.73);const b=await page.evaluate(()=>window.__novaPerf().vehicleMotion);
     assert.equal(b.driveBlend,1);assert.ok(b.runPhase>a.runPhase);assert.equal(b.flight,0);assert.ok(b.speedKmh>a.speedKmh);
     assert.ok(b.wheelRotation>a.wheelRotation+.1);
  });
   await check('Sprint stays grounded and the same imported assembly is retained',async()=>{
    await scrollToScene(page,.751);const a=await page.evaluate(()=>window.__novaPerf().vehicleMotion);await scrollToScene(page,.762);const b=await page.evaluate(()=>window.__novaPerf().vehicleMotion);
     assert.equal(a.flight,0);assert.equal(b.flight,0);assert.equal(await page.evaluate(()=>window.__novaPerf().vehicle.assemblyUUID),originalAssembly);
  });
  await check('A parked front view can still suspend drawing',async()=>{
    await page.waitForFunction(()=>window.__novaPerf().idlePaused,{},{timeout:15000});const a=await page.evaluate(()=>window.__novaPerf());await page.waitForTimeout(650);const b=await page.evaluate(()=>window.__novaPerf());
    assert.equal(b.framesRendered,a.framesRendered);assert.equal(b.vehicleMotion.runPhase,a.vehicleMotion.runPhase);assert.equal(await page.evaluate(()=>typeof window.__novaSetup),'undefined');return {framesBefore:a.framesRendered,framesAfter:b.framesRendered};
  });
  await check('Rear registration and a continuous nitro plume are present at idle',async()=>{
    await scrollToScene(page,.42);
    await page.waitForFunction(()=>window.__novaPerf().idlePaused);
    const before=await page.evaluate(()=>window.__novaPerf());
    assert.deepEqual(before.vehicle.licensePlate,['30-T4','1975']);
    assert.equal(before.exhaust.visible,true);
    assert.ok(before.exhaust.power>=.4);
    await page.waitForFunction(n=>window.__novaPerf().exhaust.idleDraws>=n+3,before.exhaust.idleDraws);
    const after=await page.evaluate(()=>window.__novaPerf());
    assert.equal(after.vehicleMotion.roadTravel,before.vehicleMotion.roadTravel);
    assert.equal(after.vehicleMotion.wheelRotation,before.vehicleMotion.wheelRotation);
  });
   await check('Camera circles from the front of the supplied Koenigsegg to its rear',async()=>{
     await scrollToScene(page,.735);const a=await page.evaluate(()=>window.__novaPerf().vehicleMotion.cameraPosition);await scrollToScene(page,.89);const b=await page.evaluate(()=>window.__novaPerf().vehicleMotion.cameraPosition);assert.ok(a.z>5&&b.z<-5);return {front:a,rear:b};
  });
   await check('Rear departure accelerates away along the road and eventually hides the car',async()=>{
    await scrollToScene(page,.93);const a=await page.evaluate(()=>window.__novaPerf().vehicleMotion);await scrollToScene(page,.96);const b=await page.evaluate(()=>window.__novaPerf().vehicleMotion);
    assert.ok(b.position.z>a.position.z+40);assert.ok(b.cameraPosition.z<0);await scrollToScene(page,1);assert.equal(await page.evaluate(()=>window.__novaPerf().vehicleMotion.visible),false);
  });
   await check('Reverse scroll restores the same supplied vehicle and decorated cabin',async()=>{
    await scrollToScene(page,.26);let p=await page.evaluate(()=>window.__novaPerf());assert.equal(p.vehicleMotion.transform,0);assert.equal(p.vehicle.assemblyUUID,originalAssembly);
      assert.equal(p.vehicleMotion.driveBlend,0);await scrollToScene(page,0);assert.equal(await page.locator('#hud-cam-label').innerText(),'JESKO · LUXURY CABIN');
  });
  await check('Contact nav, UID copy and signature replay remain functional',async()=>{
     await page.locator('[data-scroll-target="#sector-04"]').click();await waitForNav(page,'#sector-04');await page.locator('[data-copy]').click();assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'1484045893488349254');
    const old=await page.locator('.nova-signature-svg').elementHandle();await page.locator('#nova-signature-stage').hover();assert.equal(await old.evaluate(e=>e.isConnected),false);
  });
   await check('Runtime resources remain local without the old model or previous-owner images',async()=>{
     assert.deepEqual(requests.filter(url=>!url.startsWith(base)&&!url.startsWith('data:')&&!url.startsWith('blob:')),[]);
     assert.ok(!requests.some(url=>/model\.glb|hwightvn|server-icon|avatar-discord|spider-logo|capes\//.test(url)));
     assert.equal(requests.filter(url=>url.endsWith('/assets/3d/koenigsegg-supplied/koenigsegg.glb')).length,1);
  });
  await check('Desktop has no captured console/page/HTTP errors or horizontal overflow',async()=>{
    assert.deepEqual(errors,[]);assert.deepEqual(httpFailures,[]);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  });
  await context.close();

  // A single mobile context, after desktop closes. Never parallelize WebGL tests.
  const mobile=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  await mobile.addInitScript(()=>Object.defineProperty(navigator,'maxTouchPoints',{get:()=>5}));const phone=await mobile.newPage();await ready(phone,base,true);
  await check('Touch portrait shows the orientation gate without rendering either 3D scene',async()=>{
    assert.equal(await phone.locator('#rotate-device-gate').getAttribute('aria-hidden'),'false');const a=await phone.evaluate(()=>window.__novaPerf().framesRendered);await phone.waitForTimeout(400);assert.equal(await phone.evaluate(()=>window.__novaPerf().framesRendered),a);assert.equal(await phone.evaluate(()=>typeof window.__novaSetup),'undefined');
  });
   await phone.setViewportSize({width:844,height:390});await phone.waitForFunction(()=>window.__novaIntro().phase==='awaiting-slash');
   await phone.locator('[data-intro-start]').click();await phone.waitForFunction(()=>document.body.classList.contains('entered'));
   await check('Mobile landscape uses a 24 FPS cap and supports sprint/reverse',async()=>{
      assert.equal(await phone.evaluate(()=>window.__novaIntro().effectId),'crescent');
    assert.equal(await phone.locator('#rotate-device-gate').getAttribute('aria-hidden'),'true');await scrollToScene(phone,.78);let p=await phone.evaluate(()=>window.__novaPerf());assert.equal(p.targetFps,24);assert.ok(p.dpr<=1);assert.equal(p.vehicleMotion.driveBlend,1);assert.equal(p.vehicle.id,'koenigsegg-supplied');
    await scrollToScene(phone,0);assert.equal(await phone.evaluate(()=>window.__novaPerf().vehicleMotion.transform),0);assert.ok(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  });
  await mobile.close();
  const reduced=await browser.newContext({viewport:{width:1152,height:720},reducedMotion:'reduce',hasTouch:false});const quiet=await reduced.newPage();await ready(quiet,base);
   await check('Reduced-motion entrance preserves clear glass and allocates no intro WebGL context',async()=>{
     assert.equal(await quiet.evaluate(()=>window.__novaIntro().rendererDisposed),true);assert.equal(await quiet.evaluate(()=>window.__novaIntro().reducedMotion),true);
     assert.equal(await quiet.evaluate(()=>window.__novaIntro().webglContexts),0);assert.ok(await quiet.locator('.stealth-card').first().evaluate(e=>e.classList.contains('glass')));
   });
   await check('Enter performs the slash and Escape supports keyboard skip',async()=>{
     await quiet.emulateMedia({reducedMotion:'no-preference'});await quiet.reload({waitUntil:'domcontentloaded'});
     await quiet.waitForFunction(()=>window.__novaIntro().phase==='awaiting-slash');await quiet.keyboard.press('Enter');
     await quiet.waitForFunction(()=>document.body.classList.contains('entered'));assert.equal(await quiet.evaluate(()=>window.__novaIntro().skipped),false);
     await quiet.reload({waitUntil:'domcontentloaded'});await quiet.keyboard.press('Escape');await quiet.waitForFunction(()=>document.body.classList.contains('entered'));
    assert.equal(await quiet.evaluate(()=>window.__novaIntro().skipped),true);assert.equal(await quiet.locator('#page-loader-screen').count(),0);
  });
  await reduced.close();
}catch(e){results.push({name:'Browser suite setup/completion',passed:false,error:e.stack});console.error(e);}
finally{await browser.close();await save(true);}
const failed=results.filter(x=>!x.passed).length;console.log(`${results.length-failed}/${results.length} checks passed`);if(failed)process.exitCode=1;
