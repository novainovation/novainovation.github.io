import assert from 'node:assert/strict';
import {mkdir,writeFile,access} from 'node:fs/promises';
import {launchBrowser,ready,scrollToScene,settleCamera} from './nova-browser-utils.mjs';

const base=process.env.LOCAL_URL||'http://127.0.0.1:5192/';
const output=process.env.GLASS_REVIEW_DIR||'evidence/jesko-only/glass';await mkdir(output,{recursive:true});
const browser=await launchBrowser(),errors=[],checks=[],records=[],motion=[];let complete=false;
const clear=(state,reference)=>{
  assert.equal(state.mode,'clear-exterior');assert.equal(state.opacity,.30);assert.equal(state.transmission,0);
  if(reference)assert.deepEqual(state,reference);
};
async function idle(page){await page.waitForFunction(()=>window.__novaPerf().idlePaused,{},{timeout:20000});}
async function capture(page,name){
  const viewport=page.viewportSize(),file=`${viewport.width}x${viewport.height}-${name}.png`;
  await page.screenshot({path:`${output}/${file}`});records.push({name,file,viewport,perf:await page.evaluate(()=>window.__novaPerf())});
}
try{
  for(const touch of [false,true]){
    const context=await browser.newContext({viewport:touch?{width:844,height:390}:{width:1366,height:768},hasTouch:touch,isMobile:touch,deviceScaleFactor:1});
    await context.addInitScript(t=>{Object.defineProperty(navigator,'maxTouchPoints',{get:()=>t?5:0});Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});},touch);
    const page=await context.newPage();page.setDefaultTimeout(90000);
    page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
    await ready(page,base);await page.waitForFunction(()=>window.__novaGarage().preload.complete);await scrollToScene(page,0);
    const originalUUID=await page.evaluate(()=>window.__novaPerf().vehicle.assemblyUUID);
    assert.equal(await page.evaluate(()=>window.__novaPerf().vehicleMotion.glass.opacity),.035);
    await page.keyboard.press('h');await settleCamera(page);await capture(page,'cabin');await page.keyboard.press('Escape');
    await scrollToScene(page,.26);const exterior=await page.evaluate(()=>window.__novaPerf().vehicleMotion.glass);clear(exterior);
    for(const [view,progress] of [['quarter',.26],['side',.42],['rear',.85]]){
      await scrollToScene(page,progress);await settleCamera(page);
      await page.keyboard.press('h');await settleCamera(page);await idle(page);
      clear(await page.evaluate(()=>window.__novaPerf().vehicleMotion.glass),exterior);await capture(page,`${view}-idle`);
      await page.keyboard.press('Escape');
    }
    await scrollToScene(page,.20);await page.keyboard.press('h');await settleCamera(page);await idle(page);
    await capture(page,'idle-before-scroll');
    await page.evaluate(()=>{
      window.__glassFrames=[];window.__recordGlass=true;
      const record=()=>{const p=window.__novaPerf();window.__glassFrames.push({progress:p.vehicleMotion.progress,glass:p.vehicleMotion.glass,programs:p.programCount,idle:p.idlePaused});if(window.__recordGlass)requestAnimationFrame(record);};
      requestAnimationFrame(record);
    });
    const start=await page.evaluate(()=>window.__novaPerf().vehicleMotion.progress);
    await page.mouse.move(page.viewportSize().width*.65,200);await page.mouse.wheel(0,1200);
    await page.waitForFunction(p=>window.__novaPerf().vehicleMotion.progress>p+.002,start);await idle(page);
    const end=await page.evaluate(()=>window.__novaPerf().vehicleMotion.progress);
    await page.mouse.wheel(0,-1200);await page.waitForFunction(p=>window.__novaPerf().vehicleMotion.progress<p-.002,end);await idle(page);
    const frames=await page.evaluate(()=>{window.__recordGlass=false;return window.__glassFrames;});
    assert.ok(frames.length>20);frames.forEach(frame=>clear(frame.glass,exterior));
    assert.equal(new Set(frames.map(f=>f.programs)).size,1,'scrolling must not compile a different glass shader');
    motion.push({touch,start,end,frames});await capture(page,'idle-after-scroll');await page.keyboard.press('Escape');
    await scrollToScene(page,0);assert.equal(await page.evaluate(()=>window.__novaPerf().vehicleMotion.glass.mode),'cabin');
    await scrollToScene(page,.26);clear(await page.evaluate(()=>window.__novaPerf().vehicleMotion.glass),exterior);
    assert.equal(await page.evaluate(()=>window.__novaPerf().vehicle.assemblyUUID),originalUUID);
    checks.push({touch,name:'Same clear exterior material at idle, real forward/reverse wheel scrolling, three exterior journey angles and after cabin re-entry; cabin optics retained; no extra glass shaders',samples:frames.length});
    await context.close();
  }
  assert.deepEqual(errors,[]);complete=true;
}catch(error){errors.push(error.stack);console.error(error);}
finally{
  await browser.close();await writeFile(`${output}/review.json`,JSON.stringify({base,complete,checks,errors,records},null,2));
  await writeFile(`${output}/motion.json`,JSON.stringify(motion,null,2));
  const before='before/1366x768-quarter-idle.png';let hasBefore=false;try{await access(`${output}/${before}`);hasBefore=true;}catch{}
  await writeFile(`${output}/gallery.html`,`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Jesko / kính luôn trong</title><style>body{margin:24px;background:#090c12;color:#dce2eb;font:14px system-ui;line-height:1.8}main{max-width:1366px;margin:auto}p{color:#b4bdca}h2{font-size:15px;margin-top:28px}img{width:100%;display:block;border:1px solid #72404c;border-radius:8px}a{color:#e6a6b5}</style><main><h1>Koenigsegg Jesko / kính luôn trong</h1><p>Giữ đúng kính trong từng thấy khi cuộn; không trả về kính truyền sáng bị đục khi dừng. Cabin vẫn dùng kính riêng để nhìn rõ. Model, thân xe và file GLB gốc không bị sửa.</p><p><a href="${base}">Bản local ↗</a> · <a href="https://novainovation.github.io/">Website ↗</a></p><p>Complete: ${complete} · Errors: ${errors.length} · ${records.length} captures. Desktop và touch mô phỏng kiểm tra cùng một material/opacity khi cuộn xuôi, cuộn ngược, đứng yên và trở lại từ cabin; không phát sinh shader kính khác.</p>${hasBefore?`<details><summary>Trước khi sửa / kính đục lúc dừng</summary><img src="${before}" alt="Jesko trước khi sửa kính"></details>`:''}${records.map(r=>`<h2>${r.viewport.width}×${r.viewport.height} / ${r.name}</h2><img loading="lazy" src="${r.file}" alt="${r.name}">`).join('')}</main></html>`);
}
if(!complete)process.exitCode=1;
