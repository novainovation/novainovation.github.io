import assert from 'node:assert/strict';
import {access,mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {launchBrowser} from './browser-utils.mjs';
import {validateVehicleGlb} from './vehicle-glb-validation.mjs';

const base=process.env.LAB_URL||'http://127.0.0.1:5189/vehicle-lab.html';
const output='evidence/koenigsegg-import';await mkdir(output,{recursive:true});
const bytes=await readFile('public/assets/3d/koenigsegg-supplied/koenigsegg.glb');
const binary=validateVehicleGlb(bytes),sha256=createHash('sha256').update(bytes).digest('hex');
const browser=await launchBrowser(),checks=[],errors=[],records=[];
let complete=false;
const save=()=>writeFile(`${output}/review.json`,JSON.stringify({base,complete,binary,sha256,checks,errors,records},null,2));
async function check(name,fn){try{const detail=await fn();checks.push({name,passed:true,detail});console.log(`PASS ${name}`);}catch(error){checks.push({name,passed:false,error:error.stack});console.error(`FAIL ${name}: ${error.message}`);}await save();}
async function setup(context){
  const page=await context.newPage();page.setDefaultTimeout(90000);
  page.on('pageerror',e=>errors.push(e.stack));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
  await page.goto(`${base}?model=supplied`,{waitUntil:'load',timeout:120000});
  await page.waitForFunction(()=>window.__vehicleLab?.getState().model==='supplied'&&!window.__vehicleLab.getState().loading);
  return page;
}
async function capture(page,view,surface='paint',label=''){
  await page.evaluate(({view,surface})=>{window.__vehicleLab.setSurface(surface);window.__vehicleLab.setView(view);},{view,surface});
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const file=`${label||view}-${surface}.png`;
  let recovered=false;
  if(process.env.IMPORT_KEEP_CAPTURES==='1'&&view!=='roof'&&surface!=='clay'&&!label)try{await access(`${output}/${file}`);recovered=true;}catch{}
  if(!recovered)await page.screenshot({path:`${output}/${file}`});
  records.push({view,surface,file,recoveredFromInterruptedRun:recovered,state:await page.evaluate(()=>window.__vehicleLab.getState())});await save();
}
try{
  const context=await browser.newContext({viewport:{width:1280,height:800},deviceScaleFactor:1});
  const page=await setup(context);
  await check('The supplied Blender-derived GLB loads as a separate third model',async()=>{
    const state=await page.evaluate(()=>window.__vehicleLab.getState());assert.equal(state.error,null);assert.equal(state.stats.imported,true);
    assert.ok(state.stats.meshes>0&&state.stats.triangles>0);assert.equal(state.stats.parts,5);assert.equal(state.stats.wheelCount,4);
    assert.equal(await page.locator('[data-model="supplied"]').count(),1);return state.stats;
  });
  await check('Imported geometry is finite, normalized to the studio and resting at ground level',async()=>{
    const report=await page.evaluate(()=>window.__vehicleLab.inspectImported());assert.equal(report.invalidPositions,0);assert.equal(report.invalidNormals,0);
    assert.ok(Math.abs(Math.max(report.size[0],report.size[2])-4.7)<.001);assert.ok(Math.abs(report.min[1])<.001);return report;
  });
  await capture(page,'front-quarter','paint','showroom-ui');
  await page.keyboard.press('h');
  for(const view of ['front-quarter','side','front','rear-quarter','rear','roof'])await capture(page,view);
  await capture(page,'front-quarter','clay');await capture(page,'side','wire');
  await page.keyboard.press('h');
  await check('Interior buttons do not pretend a procedural cabin applies to this asset',async()=>{
    assert.equal(await page.locator('[data-view="cockpit"]').isDisabled(),true);
    await page.evaluate(()=>window.__vehicleLab.setView('cockpit'));assert.equal(await page.evaluate(()=>window.__vehicleLab.getState().inside),false);
  });
  await check('Export downloads the exact converted GLB rather than a rebuilt procedural car',async()=>{
    const hash=await page.evaluate(async()=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await window.__vehicleLab.exportBinary()))).map(x=>x.toString(16).padStart(2,'0')).join(''));
    assert.equal(hash,sha256);return {sha256:hash};
  });
  await check('An untouched imported view renders on demand rather than continuously',async()=>{
    await page.waitForFunction(()=>window.__vehicleLab.getState().frames>1);
    const before=await page.evaluate(()=>window.__vehicleLab.getState().frames);
    await page.evaluate(()=>new Promise(resolve=>{let frames=0;function tick(){if(++frames>35)resolve();else requestAnimationFrame(tick);}tick();}));
    assert.equal(await page.evaluate(()=>window.__vehicleLab.getState().frames),before);
  });
  await check('The earlier Nocturne and Jesko studies remain available, and the import can be reloaded',async()=>{
    for(const key of ['nocturne','jesko','supplied']){
      await page.evaluate(key=>window.__vehicleLab.loadModel(key),key);const state=await page.evaluate(()=>window.__vehicleLab.getState());
      assert.equal(state.model,key);assert.equal(state.error,null);assert.ok(state.stats.triangles>0);
    }
  });
  await check('Orbit drag changes the real camera and paint is restored after clay inspection',async()=>{
    await page.evaluate(()=>{window.__vehicleLab.setSurface('paint');window.__vehicleLab.setView('front-quarter');});
    const before=await page.evaluate(()=>window.__vehicleLab.getState().camera.position);
    await page.mouse.move(900,420);await page.mouse.down();await page.mouse.move(1050,430,{steps:6});await page.mouse.up();
    const after=await page.evaluate(()=>window.__vehicleLab.getState().camera.position);
    assert.ok(Math.hypot(...before.map((v,i)=>v-after[i]))>.1);
    const painted=await page.evaluate(()=>window.__vehicleLab.inspectImported().materials);
    await page.evaluate(()=>window.__vehicleLab.setSurface('clay'));await page.evaluate(()=>window.__vehicleLab.setSurface('paint'));
    assert.deepEqual(await page.evaluate(()=>window.__vehicleLab.inspectImported().materials),painted);
    await page.evaluate(()=>window.__vehicleLab.setView('front-quarter'));
  });
  await context.close();
  const mobile=await browser.newContext({viewport:{width:932,height:430},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  const phone=await setup(mobile);
  await check('Landscape touch loads the imported car and retains model selection without overflow',async()=>{
    assert.ok(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.equal(await phone.locator('[data-model="supplied"]').isVisible(),true);
    await phone.screenshot({path:`${output}/touch-showroom.png`});records.push({file:'touch-showroom.png',view:'touch-showroom',surface:'paint'});
  });
  await mobile.close();
  complete=true;
}catch(error){errors.push(error.stack);console.error(error);}
finally{
  await browser.close();
  await save();
  await writeFile(`${output}/gallery.html`,`<!doctype html><html lang="vi"><meta charset="utf-8"><title>Nova — model Koenigsegg của bạn</title><style>body{margin:28px;background:#171c20;color:#d6e0e6;font:14px system-ui}p{max-width:900px;line-height:1.8;color:#a4afb7}a{color:#e2c999}h1{font-size:24px}h2{font-size:13px;margin-top:32px}img{display:block;width:100%;max-width:1280px;border:1px solid #404d55;border-radius:6px}</style><h1>Koenigsegg / model .blend bạn cung cấp</h1><p>Các ảnh WebGL thật từ model đã chuyển sang GLB. File Blender gốc được giữ nguyên. Đây là bản xem riêng, chưa thay xe trên portfolio chính. Chưa xác nhận bản quyền phân phối hoặc nội thất tương tác.</p><p><a href="${base}?model=supplied">Mở model 3D ↗</a></p>${records.map(r=>`<h2>${r.view} / ${r.surface}</h2><img loading="lazy" src="${r.file}" alt="${r.view}">`).join('')}</html>`);
}
if(!complete||errors.length||checks.some(c=>!c.passed))process.exitCode=1;
