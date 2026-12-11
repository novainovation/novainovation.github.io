import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {launchBrowser,ready,scrollToScene,settleCamera} from './nova-browser-utils.mjs';

const base=process.env.LOCAL_URL||'http://127.0.0.1:5192/';
const output=process.env.FIXTURE_REVIEW_DIR||'evidence/cabin-rework/visual';
const browser=await launchBrowser(),records=[],errors=[],checks=[];let complete=false;
await mkdir(output,{recursive:true});
async function capture(page,name){
  const viewport=page.viewportSize(),file=`${viewport.width}x${viewport.height}-${name}.png`;
  await page.screenshot({path:`${output}/${file}`});
  records.push({name,file,viewport,perf:await page.evaluate(()=>window.__novaPerf())});console.log(`Captured ${file}`);
}
function watch(page){
  page.setDefaultTimeout(180000);page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
}
try{
  for(const touch of [false,true]){
    const context=await browser.newContext({viewport:touch?{width:844,height:390}:{width:1440,height:900},hasTouch:touch,isMobile:touch,deviceScaleFactor:1});
    await context.addInitScript(touch=>{Object.defineProperty(navigator,'maxTouchPoints',{get:()=>touch?5:0});Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});},touch);
    const page=await context.newPage();watch(page);await ready(page,base);await page.waitForFunction(()=>window.__novaGarage().preload.complete);await scrollToScene(page,0);await capture(page,'driver-ui');
    const before=await page.evaluate(()=>window.__novaPerf());
    assert.equal(before.vehicle.cabin.badgeFits.length,3);assert.equal(before.vehicle.cabin.dashboard.integrated,true);
    const uuid=before.vehicle.assemblyUUID;
    for(const view of ['driver','passenger','seats']){
      await page.locator(`[data-cabin-view="${view}"]`).click();await settleCamera(page);await page.keyboard.press('h');await capture(page,view);await page.keyboard.press('Escape');
    }
    await page.locator('[data-cabin-view="driver"]').click();await settleCamera(page);await page.keyboard.press('h');
    if(!touch){
      for(const [x,name] of [[120,'driver-look-left'],[1320,'driver-look-right'],[720,'driver-neutral']]){await page.mouse.move(x,430);await settleCamera(page);await capture(page,name);}
      for(const [progress,name] of [[.035,'driver-scroll-angle'],[.065,'driver-forward'],[.10,'glass-exit']]){await scrollToScene(page,progress);await capture(page,name);}
    }
    for(const [progress,name] of [[.135,'headlights-close'],[.17,'headlights-front'],[.26,'headlights-quarter']]){
      await scrollToScene(page,progress);await capture(page,name);
      const p=await page.evaluate(()=>window.__novaPerf());assert.equal(p.vehicle.assemblyUUID,uuid);
      assert.equal(p.headlightFit.flareVisible,false);assert.equal(p.headlightFit.sourceFitted,true);
      assert.deepEqual(p.headlightFit.spots,p.headlightFit.anchors);assert.deepEqual(p.headlightFit.beams,p.headlightFit.anchors);
      assert.ok(p.headlightFit.anchors.every(a=>a[2]<1.91));
    }
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    checks.push({touch,name:'Same model, three surface-bound badges, integrated cabin, measured headlight origins, no flare cards or overflow'});
    await context.close();
  }
  assert.deepEqual(errors,[]);complete=true;
}catch(error){errors.push(error.stack);console.error(error);}
finally{
  await browser.close();await writeFile(`${output}/review.json`,JSON.stringify({base,complete,checks,errors,records},null,2));
  await writeFile(`${output}/gallery.html`,`<!doctype html><html lang="vi"><meta charset="utf-8"><title>Nova / sửa fit logo, cabin & đèn</title><style>body{margin:24px;background:#090c12;color:#e1e5ed;font:14px system-ui}p{max-width:900px;line-height:1.8;color:#aab3c1}a{color:#d793a1}h2{font-size:14px;margin-top:36px}img{display:block;width:100%;max-width:1440px;border:1px solid #6d3a47;border-radius:8px}</style><h1>Cabin / logo bám mặt cong / đèn đúng bóng</h1><p>Ảnh từ bản website chính. Logo lấy theo chính bề mặt huy hiệu, không còn một mặt phẳng nổi trước vô-lăng. Điểm phát sáng, spotlight và gốc tia nằm tại hai projector đo từ model; đã bỏ quầng sáng billboard. Giữ nguyên file nguồn và ngoại thất.</p><p><a href="${base}">Mở website tương tác ↗</a></p>${records.map(r=>`<h2>${r.viewport.width}×${r.viewport.height} / ${r.name}</h2><img loading="lazy" src="${r.file}" alt="${r.name}">`).join('')}</html>`);
}
if(!complete||errors.length)process.exitCode=1;
