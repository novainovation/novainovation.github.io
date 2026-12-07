import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {launchBrowser,ready,scrollToScene,settleCamera,waitForNav} from './nova-browser-utils.mjs';

const base=process.env.LOCAL_URL||'http://127.0.0.1:5192/';
const output=process.env.REFINEMENT_DIR||'evidence/cabin-refinement/garage';
const browser=await launchBrowser(),records=[],checks=[],errors=[];
await mkdir(output,{recursive:true});
let complete=false;
async function capture(page,name){
  const viewport=page.viewportSize(),file=`${viewport.width}x${viewport.height}-${name}.png`;
  await page.screenshot({path:`${output}/${file}`});
  records.push({name,file,viewport,perf:await page.evaluate(()=>window.__novaPerf())});
  console.log(`Captured ${file}`);
}
try{
  for(const touch of [false,true]){
    const context=await browser.newContext({viewport:touch?{width:844,height:390}:{width:1366,height:768},deviceScaleFactor:1,hasTouch:touch,isMobile:touch});
    await context.addInitScript(touch=>{
      Object.defineProperty(navigator,'maxTouchPoints',{get:()=>touch?5:0});
      Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>4});
      const original=HTMLCanvasElement.prototype.getContext,canvases=new Set();
      window.__reviewWebGLContexts=()=>canvases.size;
      HTMLCanvasElement.prototype.getContext=function(type,...args){
        const result=original.call(this,type,...args);
        if(result&&/^(webgl2?|experimental-webgl)$/.test(type))canvases.add(this);
        return result;
      };
    },touch);
    const page=await context.newPage(),requests=[];
    page.setDefaultTimeout(60000);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
    page.on('request',r=>requests.push(r.url()));
    // Landscape touch can use the ordinary entry path: no portrait gate to clear.
    await ready(page,base);
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('.stealth-nav-wrap')).opacity==='1');
    await page.locator('[data-scroll-target="#sector-02"]').click();await waitForNav(page,'#sector-02');
    const layout=await page.locator('.nova-garage').boundingBox();
    assert.ok(layout.y>60&&layout.y+layout.height<=page.viewportSize().height-20,`Garage controls clipped: ${JSON.stringify(layout)}`);
    const uuid=await page.evaluate(()=>window.__novaPerf().vehicle.assemblyUUID),positions=[];
    for(const view of ['quarter','side','rear']){
      await page.locator(`[data-garage-view="${view}"]`).click();await settleCamera(page);
      const state=await page.evaluate(()=>window.__novaPerf());positions.push(state.vehicleMotion.cameraPosition);
      assert.equal(state.vehicle.assemblyUUID,uuid);
      assert.equal(await page.locator(`[data-garage-view="${view}"]`).getAttribute('aria-pressed'),'true');
      await capture(page,`garage-${view}`);
      await page.keyboard.press('h');await settleCamera(page);await capture(page,`garage-${view}-car`);await page.keyboard.press('Escape');
    }
    for(let i=1;i<positions.length;i++)assert.ok(Math.hypot(...['x','y','z'].map(axis=>positions[i][axis]-positions[i-1][axis]))>2);
    assert.equal(await page.evaluate(()=>window.__reviewWebGLContexts()),1);
    assert.equal(requests.filter(url=>url.endsWith('/koenigsegg.glb')).length,1);
    checks.push({touch,name:'Three visible camera positions, one actual WebGL context, one model request',positions});

    const cards=page.locator('.nova-project-card');assert.equal(await cards.count(),6);
    for(let i=0;i<6;i++){
      const card=cards.nth(i);await card.evaluate(el=>scrollTo({top:scrollY+el.getBoundingClientRect().top-78,behavior:'instant'}));
      await page.waitForFunction(i=>document.querySelectorAll('.nova-project-card')[i].classList.contains('is-revealed'),i);
      await settleCamera(page);await capture(page,`project-${i+1}`);
      const box=await card.boundingBox();assert.ok(box.x>=0&&box.x+box.width<=page.viewportSize().width+1);
    }
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    checks.push({touch,name:'All six project cards reachable without horizontal overflow'});

    if(!touch){
      await scrollToScene(page,.20);
      const glass=await page.evaluate(()=>window.__novaPerf().vehicleMotion.glass);
      assert.equal(glass.mode,'clear-exterior');assert.equal(glass.opacity,.30);
      await page.evaluate(()=>{
        window.__reviewMotionFrames=[];window.__reviewMotionRecording=true;
        const record=()=>{
          const p=window.__novaPerf();window.__reviewMotionFrames.push({at:performance.now(),optics:p.vehicleMotion.optics,glass:p.vehicleMotion.glass,progress:p.vehicleMotion.progress,calls:p.calls,programs:p.programCount});
          if(window.__reviewMotionRecording)requestAnimationFrame(record);
        };requestAnimationFrame(record);
      });
      await page.mouse.move(1100,390);await page.mouse.wheel(0,1600);
      await page.waitForFunction(()=>{const f=window.__reviewMotionFrames;return f.some(s=>s.progress>f[0].progress+.003);});
      await page.waitForFunction(()=>window.__novaPerf().vehicleMotion.optics==='clear-exterior'&&window.__novaPerf().idlePaused);
      const frames=await page.evaluate(()=>{window.__reviewMotionRecording=false;return window.__reviewMotionFrames;});
      assert.ok(frames.every(f=>f.optics==='clear-exterior'&&f.glass.materialUUID===glass.materialUUID&&f.glass.opacity===.30&&f.glass.transmission===0));
      checks.push({name:'Real wheel scrolling and idle use the same clear Jesko glass material',samples:frames.length,programCounts:[...new Set(frames.map(f=>f.programs))],final:frames.at(-1)});
      await writeFile(`${output}/motion-optics.json`,JSON.stringify(frames,null,2));
    }
    await context.close();
  }
  assert.deepEqual(errors,[]);complete=true;
}catch(error){errors.push(error.stack);console.error(error);}
finally{
  await browser.close();
  await writeFile(`${output}/review.json`,JSON.stringify({base,complete,checks,errors,records},null,2));
  await writeFile(`${output}/gallery.html`,`<!doctype html><html lang="vi"><meta charset="utf-8"><title>Nova / Garage & Leno</title><style>body{margin:24px;background:#0c1016;color:#e2e4e9;font:14px system-ui}p{line-height:1.8;color:#a7a8b0}a{color:#dc626f}h2{font-size:14px;margin-top:34px}img{display:block;width:100%;max-width:1366px;border:1px solid #52303a;border-radius:7px}</style><h1>Nova / Garage & Leno</h1><p>Ảnh từ website thật. Garage dùng chung renderer với bộ sưu tập 5 xe. Kính Jesko giữ độ trong khi cuộn và đứng yên.</p><p><a href="${base}">Website chính ↗</a> · <a href="../visual-final/gallery.html">Cabin đen đỏ ↗</a></p>${records.map(r=>`<h2>${r.viewport.width}×${r.viewport.height} / ${r.name}</h2><img loading="lazy" src="${r.file}" alt="${r.name}">`).join('')}</html>`);
}
if(!complete||errors.length)process.exitCode=1;
