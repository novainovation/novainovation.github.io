import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {launchBrowser,ready,scrollToScene,settleCamera} from './nova-browser-utils.mjs';

const base=process.env.LOCAL_URL||'http://127.0.0.1:5192/';
const output=process.env.JESKO_REVIEW_DIR||'evidence/jesko-ateliers/current';await mkdir(output,{recursive:true});
const browser=await launchBrowser(),errors=[],captures=[],profiles=[];let complete=false;
try{
  for(const spec of [
    {name:'igpu',width:1366,height:768,gpu:'Intel Iris Xe',touch:false,quality:'balanced'},
    {name:'mobile',width:844,height:390,gpu:'Mobile GPU',touch:true,quality:'mobile'},
    {name:'high',width:1920,height:1080,gpu:'NVIDIA GeForce RTX 4070',touch:false,quality:'high'},
  ]){
    const context=await browser.newContext({viewport:{width:spec.width,height:spec.height},hasTouch:spec.touch,isMobile:spec.touch,deviceScaleFactor:spec.name==='high'?1.5:1});
    await context.addInitScript(spec=>{
      Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});Object.defineProperty(navigator,'deviceMemory',{get:()=>8});Object.defineProperty(navigator,'maxTouchPoints',{get:()=>spec.touch?5:0});
      const contexts=new Set(),get=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(type,...args){const gl=get.call(this,type,...args);if(gl&&/^webgl/.test(type))contexts.add(gl);return gl;};
      window.__contextCount=()=>contexts.size;
      // Exercise tier selection only. The underlying test GPU is unchanged.
      const parameter=WebGL2RenderingContext.prototype.getParameter;
      WebGL2RenderingContext.prototype.getParameter=function(p){return p===37446?spec.gpu:parameter.call(this,p);};
    },spec);
    const page=await context.newPage(),requests=[];page.setDefaultTimeout(120000);
    page.on('pageerror',e=>errors.push(e.stack));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
    page.on('request',r=>{if(/\.glb(?:\?|$)/.test(r.url()))requests.push(r.url());});
    await ready(page,base);
    const initial=await page.evaluate(()=>window.__novaPerf()),uuid=initial.vehicle.assemblyUUID;
    assert.equal(initial.vehicle.cabin.bakedOcclusion,true,'the visibility bake matches the rendered cabin');
    assert.equal(initial.vehicle.cabin.materialMapsReady,true,'the four upholstery/trim normal maps have loaded');
    assert.equal(initial.quality.name,spec.quality);assert.equal(initial.garage.residentCars,1);assert.equal(initial.garage.visibleRoads,1);
    assert.equal(await page.evaluate(()=>window.__contextCount()),1);
    assert.equal(await page.locator('[data-garage-model],.journey-selector').count(),0);assert.equal(await page.locator('#sector-02 h2').innerText(),'NOVA');
    assert.equal(await page.locator('#sector-02 .discord-profile-link').getAttribute('href'),await page.locator('.identity-card .stealth-cta-primary').getAttribute('href'));
    assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).scrollbarWidth),'none');
    async function capture(name){
      const file=`${spec.name}-${name}.png`;await page.screenshot({path:`${output}/${file}`});
      captures.push({file,name,profile:spec.name,perf:await page.evaluate(()=>window.__novaPerf())});console.log(`Captured ${file}`);
    }
    for(const view of ['driver','passenger','seats']){
      await page.locator(`[data-cabin-view="${view}"]`).click();await settleCamera(page);await page.keyboard.press('h');await capture(`cabin-${view}`);await page.keyboard.press('Escape');
    }
    await page.locator('[data-cabin-view="driver"]').click();
    await scrollToScene(page,.26);await capture('nova-now');
    await page.keyboard.press('h');await capture('street');await page.keyboard.press('Escape');
    await scrollToScene(page,.84);await page.keyboard.press('h');await capture('nitro-rear');await page.keyboard.press('Escape');
    const sprint=await page.evaluate(()=>window.__novaPerf());
    assert.ok(Math.abs(sprint.vehicleMotion.position.x-sprint.roadEffects.laneCenter)<.05);
    assert.equal(sprint.roadEffects.windStrength,1);assert.equal(sprint.roadEffects.windVisible,true);
    assert.ok((await page.evaluate(()=>window.__novaPerf())).exhaust.power>.4);
    for(const progress of [.10,.17,.34,.48,.68,.84,.93,1,.93,.68,.26,0]){
      await scrollToScene(page,progress);const p=await page.evaluate(()=>window.__novaPerf());
      assert.equal(p.vehicle.assemblyUUID,uuid);assert.equal(p.garage.residentCars,1);assert.equal(p.garage.visibleRoads,1);
      if(progress===0)assert.equal(p.vehicleMotion.glass.mode,'cabin');
      if(progress===1)assert.equal(p.vehicleMotion.visible,false);
      if(!spec.touch&&progress===.93)assert.ok(Math.abs(p.shadow.target[2]-p.vehicleMotion.position.z)<.001);
    }
    await scrollToScene(page,.78);
    const sample=await page.evaluate(()=>new Promise(resolve=>{
      const samples=[];let n=0,lastFrame=-1,lastAt=0;
      function tick(){
        if(n%10===0)dispatchEvent(new PointerEvent('pointermove',{clientX:innerWidth*.52+n%3,clientY:innerHeight*.5}));
        const p=window.__novaPerf(),now=performance.now();
        if(p.framesRendered!==lastFrame){if(lastAt)samples.push({gap:now-lastAt,cpu:p.lastDrawCpuMs,dpr:p.dpr});lastAt=now;lastFrame=p.framesRendered;}
        if(++n>=160)resolve(samples);else requestAnimationFrame(tick);
      }requestAnimationFrame(tick);
    }));
    assert.equal(requests.length,1);assert.ok(requests[0].endsWith('/koenigsegg-supplied/koenigsegg.glb'));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    profiles.push({spec,simulatedTierSelection:true,initial:initial.quality,final:(await page.evaluate(()=>window.__novaPerf())),requests,sample});
    await context.close();
  }
  assert.deepEqual(errors,[]);complete=true;
}catch(e){errors.push(e.stack);console.error(e.stack);process.exitCode=1;}
finally{
  await browser.close();await writeFile(`${output}/review.json`,JSON.stringify({complete,errors,profiles,captures},null,2));
  await writeFile(`${output}/gallery.html`,`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Nova / Jesko only</title><style>body{margin:24px;background:#0b0e14;color:#e9eaf0;font:15px system-ui}img{width:100%;max-width:1440px;display:block;margin-bottom:32px}h2{font-size:16px}p{max-width:900px;line-height:1.7}</style><h1>Koenigsegg / cabin, street, nitro</h1><p>Complete: ${complete}. Errors: ${errors.length}. Mobile, iGPU và GPU mạnh là các nhánh cấu hình được mô phỏng trong Chromium; không phải benchmark phần cứng vật lý. Một GLB, một WebGL context; thẻ hồ sơ Discord; cuộn xuôi/ngược được kiểm tra.</p>${captures.map(c=>`<h2>${c.profile} / ${c.name}</h2><img loading="lazy" src="${c.file}" alt="${c.name}">`).join('')}`);
}
