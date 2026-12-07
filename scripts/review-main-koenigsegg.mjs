import {mkdir,writeFile} from 'node:fs/promises';
import {launchBrowser,ready,scrollToScene} from './nova-browser-utils.mjs';

const base=process.env.LOCAL_URL||'http://127.0.0.1:5192/';
const output='evidence/koenigsegg-main';
await mkdir(output,{recursive:true});
const browser=await launchBrowser(),records=[],errors=[];
let complete=false;
const save=()=>writeFile(`${output}/captures.json`,JSON.stringify({base,complete,errors,records},null,2));
function watch(page){
  page.setDefaultTimeout(60000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
}
async function capture(page,name){
  const viewport=page.viewportSize(),file=`${viewport.width}x${viewport.height}-${name}.png`;
  await page.screenshot({path:`${output}/${file}`});
  records.push({name,file,viewport,perf:await page.evaluate(()=>window.__novaPerf())});
  await save();console.log(`Captured ${file}`);
}
try{
  const desktop=await browser.newContext({viewport:{width:1280,height:800},deviceScaleFactor:1});
  await desktop.addInitScript(()=>Object.defineProperty(navigator,'maxTouchPoints',{get:()=>0}));
  const page=await desktop.newPage();watch(page);await ready(page,base);
  await scrollToScene(page,0);await capture(page,'hero-ui');
  await page.keyboard.press('h');
  for(const [progress,name] of [[0,'hero-clean'],[.17,'front'],[.26,'side'],[.34,'rear-quarter'],[.42,'rear'],[.58,'sprint-ready'],[.735,'sprint-front'],[.79,'sprint-side'],[.89,'sprint-rear'],[.94,'departure']]){
    await scrollToScene(page,progress);await capture(page,name);
  }
  await desktop.close();
  const mobile=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  await mobile.addInitScript(()=>Object.defineProperty(navigator,'maxTouchPoints',{get:()=>5}));
  const phone=await mobile.newPage();watch(phone);await ready(phone,base,true);await capture(phone,'portrait-gate');
  await phone.setViewportSize({width:844,height:390});await phone.waitForFunction(()=>window.__novaIntro().phase==='awaiting-slash');
  await phone.locator('[data-intro-start]').click();await phone.waitForFunction(()=>document.body.classList.contains('entered'));
  await phone.locator('#page-loader-screen').waitFor({state:'detached'});
  await scrollToScene(phone,0);await capture(phone,'hero-ui');await phone.keyboard.press('h');
  await scrollToScene(phone,.34);await capture(phone,'rear-quarter');
  await scrollToScene(phone,.89);await capture(phone,'sprint-rear');await mobile.close();
  complete=true;
}catch(error){errors.push(error.stack);console.error(error);}
finally{
  await browser.close();await save();
  await writeFile(`${output}/gallery.html`,`<!doctype html><html lang="vi"><meta charset="utf-8"><title>Nova — Koenigsegg trên website chính</title><style>body{margin:24px;background:#080d15;color:#d7e1ed;font:14px system-ui}p{max-width:900px;line-height:1.8;color:#a9b7c6}a{color:#d2bc91}section{margin:32px 0}h2{font-size:14px}img{display:block;width:100%;max-width:1280px;border:1px solid #344150;border-radius:8px}</style><h1>Koenigsegg / website chính</h1><p>Ảnh WebGL thật từ website chính với model Koenigsegg_alterado.blend. Giữ màu sơn, thân xe và 4 bánh của model bạn gửi. Góc mở đầu là ngoại thất; chưa giả lập nội thất hoặc khí động học không có trong file nguồn.</p><p><a href="${base}">Mở website chính ↗</a></p>${records.map(r=>`<section><h2>${r.viewport.width}×${r.viewport.height} / ${r.name}</h2><img loading="lazy" src="${r.file}" alt="${r.name}"></section>`).join('')}</html>`);
}
if(!complete||errors.length)process.exitCode=1;
