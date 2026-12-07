import {mkdir,writeFile,readFile}from'node:fs/promises';
import {launchBrowser,scrollToScene,waitForNav}from'./nova-browser-utils.mjs';

const base=process.env.LOCAL_URL||'http://localhost:5173/';
const output='evidence/jesko';await mkdir(output,{recursive:true});
const refresh=process.env.CAPTURE_REFRESH==='cabin';
const browser=await launchBrowser(),records=refresh?JSON.parse(await readFile(`${output}/captures.json`,'utf8')).records:[],errors=[];
function remember(record){const index=records.findIndex(r=>r.file===record.file);if(index<0)records.push(record);else records[index]=record;}
try{
  const context=await browser.newContext({viewport:{width:1152,height:720},deviceScaleFactor:1,hasTouch:false});
  await context.addInitScript(()=>Object.defineProperty(navigator,'maxTouchPoints',{get:()=>0}));
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
  async function capture(name){
    const file=`1152x720-${name}.png`;await page.screenshot({path:`${output}/${file}`});
    remember({name,file,viewport:'1152x720',intro:await page.evaluate(()=>window.__novaIntro?.()),perf:await page.evaluate(()=>window.__novaPerf?.())});console.log(`Captured ${name}`);
  }
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__novaIntro?.().phase==='awaiting-slash',{},{timeout:30000});
  await capture('scythe');
  await page.locator('[data-intro-start]').click();
  await page.waitForFunction(()=>window.__novaIntro().progress>.38);
  await capture('slash');
  await page.waitForFunction(()=>window.__novaIntro().progress>.68||document.body.classList.contains('entered'));
  await capture('rift');
  await page.waitForFunction(()=>document.body.classList.contains('entered'));
  await page.waitForFunction(()=>window.__novaPerf?.().framesRendered>0);
  await scrollToScene(page,0);await capture('cabin-ui');
  await page.keyboard.press('h');await capture('cabin');
  for(const[p,name]of refresh?[]:[[.17,'exterior-front'],[.26,'exterior-side'],[.34,'exterior-rear-quarter'],[.42,'exterior-rear'],[.58,'low-drag'],[.735,'sprint-front'],[.79,'sprint-side'],[.89,'sprint-rear'],[.94,'departure'],[.99,'departed']]){
    await scrollToScene(page,p);await capture(name);
  }
  await page.keyboard.press('Escape');
  if(!process.env.ESSENTIAL_ONLY&&!refresh){
    for(const id of ['sector-about','sector-02','sector-skills','sector-03','sector-walk','sector-depart','sector-goals','sector-04']){
      await page.locator(`#${id}`).evaluate(e=>scrollTo({top:e.offsetTop-(parseFloat(getComputedStyle(e).scrollMarginTop)||0),behavior:'instant'}));
      await waitForNav(page,`#${id}`);await capture(id);
    }
  }
  await context.close();
  if(!process.env.ESSENTIAL_ONLY){
    const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true});
    await context.addInitScript(()=>Object.defineProperty(navigator,'maxTouchPoints',{get:()=>5}));const phone=await context.newPage();
    phone.on('pageerror',e=>errors.push(e.message));phone.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await phone.goto(base,{waitUntil:'load'});await phone.waitForFunction(()=>document.body.classList.contains('needs-landscape'));
    async function phoneCapture(name){const viewport=`${await phone.evaluate(()=>innerWidth)}x${await phone.evaluate(()=>innerHeight)}`,file=`${viewport}-${name}.png`;await phone.screenshot({path:`${output}/${file}`});remember({name,file,viewport,perf:await phone.evaluate(()=>window.__novaPerf())});console.log(`Captured ${viewport} ${name}`);}
    await phoneCapture('portrait-gate');await phone.setViewportSize({width:844,height:390});
    await phone.waitForFunction(()=>window.__novaIntro().phase==='awaiting-slash');await phoneCapture('scythe');
    await phone.locator('[data-intro-start]').click();await phone.waitForFunction(()=>document.body.classList.contains('entered'));
    await scrollToScene(phone,0);await phoneCapture('cabin-ui');
    for(const id of refresh?[]:['sector-skills','sector-03','sector-04']){
      await phone.locator(`#${id}`).evaluate(e=>scrollTo({top:e.offsetTop-(parseFloat(getComputedStyle(e).scrollMarginTop)||0),behavior:'instant'}));await waitForNav(phone,`#${id}`);await phoneCapture(id);
    }
    if(!refresh){await phone.keyboard.press('h');await scrollToScene(phone,.88);await phoneCapture('run-rear');}await context.close();
  }
  await writeFile(`${output}/captures.json`,JSON.stringify({base,errors,records},null,2));
  await writeFile(`${output}/gallery.html`,`<!doctype html><html lang="vi"><meta charset="utf-8"><title>Nova — Jesko review</title><style>body{margin:24px;background:#080c14;color:#dfe9ff;font:14px system-ui}section{margin:36px 0}h2{font-size:15px}img{width:100%;max-width:1152px;border:1px solid #29364b}</style><h1>Nova Inovation — Jesko Absolut / Shadow Scythe</h1><p>Actual local WebGL captures. Locally authored stylized geometry, not a factory mesh or ray tracing.</p>${records.map(r=>`<section><h2>${r.viewport} / ${r.name}</h2><img loading="lazy" src="${r.file}" alt="${r.name}"></section>`).join('')}</html>`);
}finally{await browser.close();}
if(errors.length){console.error(errors);process.exitCode=1;}
