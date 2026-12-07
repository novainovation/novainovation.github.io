import assert from 'node:assert/strict';
import { mkdir,writeFile } from 'node:fs/promises';
import { launchBrowser,ready,scrollToScene,waitForNav } from './nova-browser-utils.mjs';

const base=process.env.LOCAL_URL||'http://localhost:5173/';
const file=process.env.VERIFICATION_FILE||'evidence/nova/verification.json';
await mkdir('evidence/nova',{recursive:true});
const results=[],browser=await launchBrowser();
async function check(name,fn){
  try{const detail=await fn();results.push({name,passed:true,detail});console.log(`PASS ${name}`);}
  catch(e){results.push({name,passed:false,error:e.message});console.error(`FAIL ${name}: ${e.message}`);}
  await writeFile(file,JSON.stringify({base,inProgress:true,passed:results.filter(x=>x.passed).length,failed:results.filter(x=>!x.passed).length,results},null,2));
}
try{
  const context=await browser.newContext({viewport:{width:1440,height:900},hasTouch:false,permissions:['clipboard-read','clipboard-write']});
  await context.addInitScript(()=>Object.defineProperty(navigator,'maxTouchPoints',{get:()=>0}));
  const page=await context.newPage(),errors=[],failures=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('response',r=>{if(r.status()>=400)failures.push({url:r.url(),status:r.status()});});
  page.on('request',r=>requests.push(r.url()));
  await ready(page,base);
  await check('Six chapters: identity, studio, projects, transform, walk and contact',async()=>{
    assert.deepEqual(await page.locator('.sector').evaluateAll(es=>es.map(e=>e.id)),['sector-01','sector-02','sector-03','sector-transform','sector-walk','sector-04']);
  });
  await check('Nova identity, metadata and no previous owner in visible content',async()=>{
    assert.equal(await page.locator('h1').innerText(),'Nova Inovation');
    assert.match(await page.title(),/Nova Inovation/);
    assert.match(await page.locator('meta[property="og:title"]').getAttribute('content'),/Nova Inovation/);
    assert.doesNotMatch(await page.locator('body').innerText(),/Hwight|Gia Hoài|The Command Line|mctiers|Minecraft|500\+/i);
  });
  await check('All five user-provided links, including TikTok and mail',async()=>{
    const hrefs=await page.locator('.connect-grid a').evaluateAll(es=>es.map(e=>e.href));
    assert.deepEqual(hrefs,['https://github.com/myzznhyy','https://discord.com/users/1484045893488349254','https://www.tiktok.com/@nova_.2707','https://www.facebook.com/nova1312313/','mailto:novainovationx@gmail.com']);
  });
  await check('Cabin is the initial camera, not the exterior',async()=>{
    const p=await page.evaluate(()=>window.__novaPerf());
    assert.equal(p.vehicle.id,'optimus-longnose-transformer');
    assert.equal(p.vehicleMotion.transform,0);
    assert.ok(p.vehicleMotion.cameraPosition.z<.3&&p.vehicleMotion.cameraPosition.y>2);
    assert.ok(p.vehicleMotion.cabinGlassOpacity<.2);
    assert.equal(await page.locator('#hud-cam-label').innerText(),'NOVA · COCKPIT POV');
  });
  await check('Actual long-nose rig, 20 transform modules and ten wheels',async()=>{
    const stats=await page.evaluate(()=>window.__novaPerf().vehicle);
    assert.equal(stats.wheelCount,10);assert.equal(stats.axles,3);assert.equal(stats.legJoints,6);
    assert.ok(stats.transformModules>=20);assert.ok(stats.partCount>1000);assert.ok(stats.triangles>100000);
    return stats;
  });
  await check('Cockpit steering responds to pointer',async()=>{
    await page.mouse.move(1350,450);
    await page.waitForFunction(()=>window.__novaPerf().vehicleMotion.steeringRotation>.2);
    await page.mouse.move(720,450);
  });
  await check('HUD keyboard and button controls restore the interface',async()=>{
    await page.keyboard.press('h');assert.ok(await page.locator('body').evaluate(e=>e.classList.contains('hud-hidden')));
    await page.keyboard.press('Escape');assert.equal(await page.locator('#toggle-hud-btn').getAttribute('aria-pressed'),'false');
    await page.locator('#toggle-hud-btn').click();await page.locator('#hud-restore-btn').click();
    assert.equal(await page.locator('#toggle-hud-btn').getAttribute('aria-pressed'),'false');
  });
  await check('Audio button reflects real playback state',async()=>{
    const before=await page.evaluate(()=>{const a=document.querySelector('#audio');return !a.paused&&!a.muted;});
    await page.locator('#mute').click();
    await page.waitForFunction(before=>{const a=document.querySelector('#audio');return (!a.paused&&!a.muted)!==before;},before);
  });
  await check('Studio navigation and original smooth-scroll margin',async()=>{
    await page.locator('[data-scroll-target="#sector-02"]').click();await waitForNav(page,'#sector-02');
    assert.equal(await page.locator('.dock-link.active').getAttribute('data-idx'),'1');
    assert.equal(await page.locator('#hero-cockpit-card').evaluate(e=>e.style.pointerEvents),'none');
  });
  await check('Minecraft replaced by a live 3D setup concept with honest hardware note',async()=>{
    assert.equal(await page.locator('#mc-skin-canvas').count(),0);
    assert.match(await page.locator('#setup-canvas').getAttribute('data-engine'),/three.js/);
    assert.match(await page.locator('.nova-studio-copy').innerText(),/chưa phải cấu hình máy thực tế/);
    for(const view of ['screen','orbit','desk']){
      await page.locator(`[data-setup-view="${view}"]`).click();
      assert.equal(await page.evaluate(()=>window.__novaSetup().view),view);
    }
  });
  await check('Setup responds to drag input',async()=>{
    const box=await page.locator('#setup-canvas').boundingBox();
    const before=await page.evaluate(()=>window.__novaSetup().yaw);
    await page.mouse.move(box.x+box.width*.4,box.y+box.height*.5);await page.mouse.down();
    await page.mouse.move(box.x+box.width*.6,box.y+box.height*.5,{steps:12});await page.mouse.up();
    await page.waitForFunction(before=>Math.abs(window.__novaSetup().yaw-before)>.1,before);
  });
  await check('No invented skill levels, server counts or project claims',async()=>{
    await page.locator('[data-scroll-target="#sector-03"]').click();await waitForNav(page,'#sector-03');
    assert.equal(await page.locator('.skill-bar-fill').count(),0);
    assert.match(await page.locator('.nova-project-pending').innerText(),/2–3 dự án/);
  });
  const originalAssembly=await page.evaluate(()=>window.__novaPerf().vehicle.assemblyUUID);
  let truckRig;
  await check('Exterior scene rolls wheels and has untransformed hood modules',async()=>{
    await scrollToScene(page,.22);truckRig=await page.evaluate(()=>window.__novaPerf().vehicleRig);
    assert.equal(await page.evaluate(()=>window.__novaPerf().vehicleMotion.transform),0);
    const before=await page.evaluate(()=>window.__novaPerf().vehicleMotion.wheelRotation);
    await page.waitForFunction(before=>window.__novaPerf().vehicleMotion.wheelRotation>before+.1,before);
  });
  await check('Mid-transform physically relocates and rotates the same panels',async()=>{
    await scrollToScene(page,.57);
    const p=await page.evaluate(()=>window.__novaPerf());assert.equal(p.vehicle.assemblyUUID,originalAssembly);
    assert.ok(p.vehicleMotion.transform>.45&&p.vehicleMotion.transform<.55);
    const before=truckRig.find(x=>x.name==='Hood_arm_1'),after=p.vehicleRig.find(x=>x.name==='Hood_arm_1');
    assert.ok(after.position[0]-before.position[0]>.7);assert.ok(after.rotation[0]>.5);
  });
  await check('Completed robot raises its head and stops truck wheels',async()=>{
    await scrollToScene(page,.735);
    const p=await page.evaluate(()=>window.__novaPerf());assert.equal(p.vehicleMotion.transform,1);
    assert.ok(Math.abs(p.vehicleMotion.supportHeight-.03)<.001,'Lowest foot sole should sit on the flat pad');
    assert.equal(p.vehicleRig.find(x=>x.name==='Prime_head').position[1],6);
    const before=p.vehicleMotion.wheelRotation;
    await page.evaluate(()=>new Promise(resolve=>{let n=0;function tick(){if(n++>20)resolve();else requestAnimationFrame(tick);}tick();}));
    assert.equal(await page.evaluate(()=>window.__novaPerf().vehicleMotion.wheelRotation),before);
  });
  await check('Walking alternates leg joints as scroll advances',async()=>{
    await scrollToScene(page,.775);const a=await page.evaluate(()=>window.__novaPerf().vehicleMotion);
    await scrollToScene(page,.795);const b=await page.evaluate(()=>window.__novaPerf().vehicleMotion);
    assert.ok(b.walkPhase>a.walkPhase);assert.ok(Math.abs(b.leftHip-a.leftHip)>.1);
    assert.ok(Math.abs(b.leftHip+b.rightHip)<1e-6);
    assert.ok(Math.abs(b.supportHeight-.03)<.001,'Walking pose must retain a grounded support foot');
  });
  await check('Standing still does not advance the walk cycle',async()=>{
    const a=await page.evaluate(()=>window.__novaPerf().vehicleMotion);
    await page.evaluate(()=>new Promise(resolve=>{let n=0;function tick(){if(n++>30)resolve();else requestAnimationFrame(tick);}tick();}));
    const b=await page.evaluate(()=>window.__novaPerf().vehicleMotion);
    assert.ok(Math.abs(a.walkPhase-b.walkPhase)<.001);assert.ok(Math.abs(a.leftHip-b.leftHip)<.001);
  });
  await check('Reverse scroll reverses gait and reconstructs the truck',async()=>{
    const before=await page.evaluate(()=>window.__novaPerf().vehicleMotion.walkPhase);
    await scrollToScene(page,.76);assert.ok(await page.evaluate(()=>window.__novaPerf().vehicleMotion.walkPhase)<before);
    await scrollToScene(page,.22);const p=await page.evaluate(()=>window.__novaPerf());
    assert.equal(p.vehicleMotion.transform,0);assert.equal(p.vehicle.assemblyUUID,originalAssembly);
    const hood=p.vehicleRig.find(x=>x.name==='Hood_arm_1');assert.deepEqual(hood.position,[.48,1.65,2.5]);
  });
  await check('Reverse to the original inside-cabin view',async()=>{
    await scrollToScene(page,0);assert.equal(await page.locator('#hud-cam-label').innerText(),'NOVA · COCKPIT POV');
    assert.ok(await page.evaluate(()=>window.__novaPerf().vehicleMotion.cameraPosition.z)<.3);
  });
  await check('Contact nav, Discord UID copy and Nova signature replay',async()=>{
    await page.locator('[data-scroll-target="#sector-04"]').click();await waitForNav(page,'#sector-04');
    await page.locator('.connect-grid [data-copy]').click();assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'1484045893488349254');
    const old=await page.locator('.nova-signature-svg').elementHandle();await page.locator('#nova-signature-stage').hover();assert.equal(await old.evaluate(e=>e.isConnected),false);
  });
  await check('All resources local, no former owner assets or old GLB requested',async()=>{
    assert.deepEqual(requests.filter(url=>!url.startsWith(base)&&!url.startsWith('data:')&&!url.startsWith('blob:')),[]);
    assert.ok(!requests.some(url=>/model\.glb|hwightvn|server-icon|avatar-discord|spider-logo|capes\//.test(url)));
  });
  await check('No page/console/HTTP errors and no horizontal overflow',async()=>{
    assert.deepEqual(errors,[]);assert.deepEqual(failures,[]);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  });
  await context.close();
  for(const size of [{width:390,height:844},{width:375,height:812}]){
    const context=await browser.newContext({viewport:size,hasTouch:true,isMobile:true,deviceScaleFactor:1});
    await context.addInitScript(()=>Object.defineProperty(navigator,'maxTouchPoints',{get:()=>5}));
    const page=await context.newPage();await ready(page,base,true);
    await check(`Portrait ${size.width}×${size.height}: Nova orientation gate`,async()=>{
      assert.equal(await page.locator('#rotate-device-gate').getAttribute('aria-hidden'),'false');
      assert.match(await page.locator('.rotate-gate-eyebrow').innerText(),/NOVA INOVATION/);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    });
    await page.setViewportSize({width:size.height,height:size.width});
    await check(`Landscape ${size.height}×${size.width}: cabin, robot and reverse`,async()=>{
      await page.waitForFunction(()=>!document.body.classList.contains('needs-landscape'));
      await page.locator('#page-loader-screen').waitFor({state:'detached',timeout:30000});
      await scrollToScene(page,.78);assert.equal(await page.evaluate(()=>window.__novaPerf().vehicleMotion.transform),1);
      await scrollToScene(page,0);assert.equal(await page.evaluate(()=>window.__novaPerf().vehicleMotion.transform),0);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    });
    await context.close();
  }
}finally{await browser.close();}
const failed=results.filter(x=>!x.passed).length;
await writeFile(file,JSON.stringify({base,passed:results.length-failed,failed,results},null,2));
console.log(`${results.length-failed}/${results.length} checks passed`);if(failed)process.exitCode=1;
