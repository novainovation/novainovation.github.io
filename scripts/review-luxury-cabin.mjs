import {mkdir,writeFile} from 'node:fs/promises';
import {launchBrowser,ready,scrollToScene,settleCamera} from './nova-browser-utils.mjs';

const base=process.env.LOCAL_URL||'http://127.0.0.1:5192/',output=process.env.REVIEW_DIR||'evidence/koenigsegg-cabin';
await mkdir(output,{recursive:true});
const browser=await launchBrowser(),records=[],errors=[];let complete=false;
const save=()=>writeFile(`${output}/review.json`,JSON.stringify({base,complete,errors,records},null,2));
function watch(page){
  page.setDefaultTimeout(60000);page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
}
async function capture(page,name){
  const viewport=page.viewportSize(),file=`${viewport.width}x${viewport.height}-${name}.png`;
  await page.screenshot({path:`${output}/${file}`});records.push({name,file,viewport,perf:await page.evaluate(()=>window.__novaPerf())});await save();console.log(`Captured ${file}`);
}
async function cabinView(page,name){
  await page.locator(`[data-cabin-view="${name}"]`).click();await settleCamera(page);
}
try{
  const desktop=await browser.newContext({viewport:{width:1280,height:800},deviceScaleFactor:1});
  await desktop.addInitScript(()=>Object.defineProperty(navigator,'maxTouchPoints',{get:()=>0}));
  const page=await desktop.newPage();watch(page);await ready(page,base);await scrollToScene(page,0);
  for(const view of ['driver','passenger','seats']){
    await cabinView(page,view);await capture(page,`${view}-ui`);await page.keyboard.press('h');await capture(page,view);await page.keyboard.press('Escape');
  }
  await cabinView(page,'driver');await page.keyboard.press('h');
  for(const [progress,name] of [[.06,'cabin-forward'],[.085,'side-window'],[.10,'exit'],[.11,'exterior-close'],[.135,'exterior-quarter'],[.17,'exterior-front'],[.34,'exterior-rear-quarter'],[.735,'sprint-front'],[.89,'sprint-rear']]){
    await scrollToScene(page,progress);await capture(page,name);
  }
  await desktop.close();
  const touch=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  await touch.addInitScript(()=>Object.defineProperty(navigator,'maxTouchPoints',{get:()=>5}));
  const phone=await touch.newPage();watch(phone);await ready(phone,base,true);await capture(phone,'portrait-gate');
  await phone.setViewportSize({width:844,height:390});await phone.waitForFunction(()=>window.__novaIntro().phase==='awaiting-slash');
  await phone.locator('[data-intro-start]').click();await phone.waitForFunction(()=>document.body.classList.contains('entered'));
  await phone.locator('#page-loader-screen').waitFor({state:'detached'});await scrollToScene(phone,0);
  for(const view of ['driver','passenger','seats']){await cabinView(phone,view);await capture(phone,view);}
  await scrollToScene(phone,.17);await phone.keyboard.press('h');await capture(phone,'exterior');await touch.close();complete=true;
}catch(error){errors.push(error.stack);console.error(error);}
finally{
  await browser.close();await save();
  await writeFile(`${output}/gallery.html`,`<!doctype html><html lang="vi"><meta charset="utf-8"><title>Nova — cabin đen đỏ / model gốc giữ nguyên</title><style>body{margin:24px;background:#0c1016;color:#e2e4e9;font:14px system-ui}p{max-width:900px;line-height:1.8;color:#a7a8b0}a{color:#dc626f}h2{font-size:14px;margin-top:34px}img{display:block;width:100%;max-width:1280px;border:1px solid #52303a;border-radius:7px}</style><h1>Koenigsegg / cabin đen đỏ Nova Atelier</h1><p>Ảnh WebGL thật từ website chính. Lớp trang trí bám theo ghế, vô-lăng và táp-lô sẵn có: da đen phối đỏ trầm, chỉ khâu đỏ, kim loại gunmetal và đèn viền đỏ nhẹ. File .blend và GLB gốc không thay đổi; ngoại thất giữ nguyên. Cabin sử dụng một bản sao kính riêng để nhìn đường từ bên trong, trả lại kính gốc khi ra ngoài.</p><p><a href="${base}">Mở website chính ↗</a></p>${records.map(r=>`<h2>${r.viewport.width}×${r.viewport.height} / ${r.name}</h2><img loading="lazy" src="${r.file}" alt="${r.name}">`).join('')}</html>`);
}
if(!complete||errors.length)process.exitCode=1;
