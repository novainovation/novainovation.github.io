import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {launchBrowser} from './browser-utils.mjs';

const base=process.env.SCYTHE_URL||'http://127.0.0.1:5191',output='evidence/scythe-slash';
await mkdir(output,{recursive:true});
const browser=await launchBrowser(),checks=[],records=[],errors=[];let complete=false;
async function check(name,fn){try{const detail=await fn();checks.push({name,passed:true,detail});console.log(`PASS ${name}`);}catch(e){checks.push({name,passed:false,error:e.stack});console.error(`FAIL ${name}: ${e.message}`);}}
async function pageFor(context){
  const page=await context.newPage();page.setDefaultTimeout(30000);
  page.on('pageerror',e=>errors.push(e.stack));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});return page;
}
async function open(page,query=''){
  await page.goto(`${base}/scythe-review.html${query}`,{waitUntil:'load',timeout:90000});
  await page.waitForFunction(()=>window.__scytheReview&&window.__novaIntro?.());
}
const state=page=>page.evaluate(()=>window.__novaIntro());
async function frames(page,n=45){await page.evaluate(n=>new Promise(resolve=>{let i=0;function tick(){if(++i>=n)resolve();else requestAnimationFrame(tick);}requestAnimationFrame(tick);}),n);}
async function capture(page,size,label,p){
  assert.equal(await page.evaluate(p=>window.__scytheReview.inspectAt(p),p),true);
  const file=`${size}-${label}.png`;await page.screenshot({path:`${output}/${file}`});
  records.push({size,label,progress:p,file,state:await state(page)});console.log(`CAPTURE ${file}`);
}
try{
  const desktop=await browser.newContext({viewport:{width:1280,height:800},deviceScaleFactor:1}),page=await pageFor(desktop);
  await open(page);
  for(const [label,p]of [['held',0],['wind-up',.12],['swing',.24],['cut',.38],['impact',.5],['open',.62],['dissolve',.78],['revealed',.94]])await capture(page,'desktop',label,p);
  await check('The active intro is an ASCII canvas, with no 3D/shutter layers',async()=>{
    await page.evaluate(()=>window.__scytheReview.inspectAt(0));const s=await state(page);
    assert.equal(s.effect,'Scythe Slash');assert.equal(s.effectId,'crescent');assert.equal(s.renderer,'canvas2d');assert.equal(s.webglContexts,0);
    assert.ok(s.glyphCount>100);assert.ok(s.bladeTip.x>s.grip.x&&s.bladeTip.y<s.grip.y);
    assert.equal(await page.locator('.rift-shutter,.rift-seam').count(),0);return s;
  });
  await open(page,'?live=1');
  await check('It waits for a click and does not auto-play the slash',async()=>{
    await frames(page);const s=await state(page);assert.equal(s.phase,'awaiting-slash');assert.equal(s.progress,0);assert.ok(s.frames>1);return {frames:s.frames,phase:s.phase};
  });
  await check('Real-time 2.4s reveal winds up, swings, opens and disposes exactly once',async()=>{
    await page.evaluate(()=>{window.__slashFrames=new Promise(resolve=>{const result=[];const t=performance.now();function tick(){const s=window.__novaIntro();result.push({...s,at:performance.now()-t});if(s.phase==='complete')resolve(result);else requestAnimationFrame(tick);}requestAnimationFrame(tick);});});
    await page.locator('[data-intro-start]').click();const samples=await page.evaluate(()=>window.__slashFrames);
    assert.ok(samples.some(s=>s.angle<-.7));assert.ok(samples.filter(s=>s.phase==='slash').length>4);
    assert.ok(samples.some(s=>s.tearOpen>.9&&s.weaponAlpha===0));assert.equal(samples.at(-1).rendererDisposed,true);
    assert.equal(await page.locator('#page-loader-screen').count(),0);assert.equal(await page.evaluate(()=>window.__scytheReviewEntered),1);
    assert.ok(samples.at(-1).at>=2300&&samples.at(-1).at<6500);return {samples:samples.length,elapsedMs:samples.at(-1).at};
  });
  await open(page,'?live=1');
  await check('Escape skips and releases the temporary canvas',async()=>{await page.keyboard.press('Escape');await page.waitForFunction(()=>window.__novaIntro().phase==='complete');const s=await state(page);assert.equal(s.skipped,true);assert.equal(s.rendererDisposed,true);});
  await open(page,'?live=1&defer=1');
  await check('An early skip waits for model readiness and still enters only once',async()=>{
    await page.keyboard.press('Escape');assert.equal((await state(page)).phase,'loading');assert.equal(await page.evaluate(()=>window.__scytheReviewEntered),0);
    await page.evaluate(()=>{window.__scytheReview.setModelReady();window.__scytheReview.setModelReady();});
    assert.equal((await state(page)).phase,'complete');assert.equal(await page.evaluate(()=>window.__scytheReviewEntered),1);
  });
  await open(page,'?live=1');
  await check('The landscape gate pauses the slash instead of consuming its timeline',async()=>{
    await page.keyboard.press('Enter');await page.waitForFunction(()=>window.__novaIntro().progress>.08);
    const before=await page.evaluate(()=>{document.body.classList.add('needs-landscape');return window.__novaIntro().progress;});
    await frames(page,25);assert.equal((await state(page)).progress,before);
    await page.evaluate(()=>document.body.classList.remove('needs-landscape'));
    await page.waitForFunction(()=>window.__novaIntro().phase==='complete');
  });
  await desktop.close();
  const mobile=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1}),phone=await pageFor(mobile);
  await open(phone);
  for(const [label,p]of [['held',0],['wind-up',.12],['cut',.38],['open',.62],['revealed',.94]])await capture(phone,'touch',label,p);
  await check('Touch landscape keeps square glyphs and survives a resize',async()=>{
    await phone.setViewportSize({width:932,height:430});await phone.evaluate(()=>window.__scytheReview.inspectAt(0));const s=await state(phone);
    assert.equal(s.cellSize,4.4);assert.ok(s.glyphCount>100);assert.ok(s.bladeTip.x<=932&&s.bladeTip.y>=0);
    assert.ok(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));return {glyphs:s.glyphCount,cell:s.cellSize};
  });
  await open(phone,'?live=1');await phone.locator('[data-intro-start]').tap();await phone.waitForFunction(()=>window.__novaIntro().phase==='complete');
  await check('Touch activation completes and disposes',async()=>{assert.equal((await state(phone)).rendererDisposed,true);});
  await mobile.close();
  const reduced=await browser.newContext({viewport:{width:1152,height:720},reducedMotion:'reduce'}),quiet=await pageFor(reduced);await open(quiet,'?live=1');
  await check('Reduced motion draws a still; Space enters without animating the cut',async()=>{
    const before=await state(quiet);await frames(quiet);assert.equal((await state(quiet)).frames,before.frames);
    await quiet.screenshot({path:`${output}/reduced-still.png`});records.push({size:'reduced-motion',label:'static',file:'reduced-still.png',state:before});
    await quiet.keyboard.press('Space');assert.equal((await state(quiet)).phase,'complete');assert.equal((await state(quiet)).progress,1);
  });
  await reduced.close();
  const fallback=await browser.newContext({viewport:{width:1152,height:720}});await fallback.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='2d'?null:get.call(this,type,...args);};});
  const noCanvas=await pageFor(fallback);await open(noCanvas,'?live=1');
  await check('Canvas failure retains a visible fallback and usable entry button',async()=>{
    assert.equal(await noCanvas.locator('.rift-fallback').isVisible(),true);await noCanvas.locator('[data-intro-start]').click();assert.equal((await state(noCanvas)).phase,'complete');
  });
  await fallback.close();complete=true;
}catch(e){errors.push(e.stack);console.error(e);}
finally{
  await browser.close();await writeFile(`${output}/review.json`,JSON.stringify({base,complete,basis:'Local runtime; original fullscreen motion is statically inferred, not observed',checks,errors,records},null,2));
  await writeFile(`${output}/gallery.html`,`<!doctype html><html lang="vi"><meta charset="utf-8"><title>Nova / Scythe Slash</title><style>body{margin:28px;background:#101014;color:#ddd;font:14px system-ui}p{max-width:900px;line-height:1.7;color:#aaa}a{color:#ddd}h2{font-size:14px;margin-top:28px}img{display:block;width:100%;max-width:1280px;border:1px solid #333}</style><h1>Scythe Slash / ASCII</h1><p>Đúng mã crescent đã được REA phân tích từ JavaScript công khai của fens.lol. Thumbnail gốc đã được quan sát; bản fullscreen gốc còn khóa Premium, nên chưa có phép so sánh pixel/timing trực tiếp với runtime gốc. Đây là các khung hình thật của bản triển khai local, không phải ảnh thiết kế.</p><p><a href="${base}/scythe-review.html?live=1">Chạy intro local ↗</a></p>${records.map(r=>`<h2>${r.size} / ${r.label}</h2><img loading="lazy" src="${r.file}" alt="${r.label}">`).join('')}</html>`);
}
if(!complete||errors.length||checks.some(c=>!c.passed))process.exitCode=1;
