// Historical assertions for the superseded solid-3D entrance, not the active review.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {launchBrowser} from '../browser-utils.mjs';

const base=process.env.SCYTHE_URL||'http://127.0.0.1:5191';
const output='evidence/scythe-swing',quick=process.env.SCYTHE_QUICK==='1';
await mkdir(output,{recursive:true});
const browser=await launchBrowser(),records=[],checks=[],errors=[];let complete=false;
async function check(name,fn){
  try{const detail=await fn();checks.push({name,passed:true,detail});console.log(`PASS ${name}`);}
  catch(e){checks.push({name,passed:false,error:e.stack});console.error(`FAIL ${name}: ${e.message}`);}
}
async function pageFor(context){
  const page=await context.newPage();page.setDefaultTimeout(90000);
  page.on('pageerror',e=>errors.push(e.stack));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
  return page;
}
async function open(page,live=false){
  await page.goto(`${base}/scythe-review.html${live?'?live=1':''}`,{waitUntil:'load',timeout:120000});
  await page.waitForFunction(()=>window.__scytheReview&&window.__novaIntro?.().phase==='awaiting-slash');
}
async function capture(page,size,label,p){
  assert.equal(await page.evaluate(p=>window.__scytheReview.inspectAt(p),p),true);
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(resolve)));
  const file=`${size}-${label}.png`;await page.screenshot({path:`${output}/${file}`});
  const state=await page.evaluate(()=>window.__novaIntro());records.push({size,label,progress:p,file,state});console.log(`CAPTURE ${file}`);
}
try{
  const desktop=await browser.newContext({viewport:{width:1280,height:800},deviceScaleFactor:1,hasTouch:false});
  const page=await pageFor(desktop);await open(page);
  for(const [label,p]of [['held',0],['draw-back',.16],['loaded',.30],['release',.40],['snap',.46],['impact',.47],['fracture',.52],['follow-through',.58]])await capture(page,'desktop',label,p);
  if(!quick){
    await check('Staged samples advance forward without flipping, and the impact edge meets the fracture',async()=>{
      const samples=[];
      for(const p of [.331,.35,.38,.41,.44,.46,.47]){
        await page.evaluate(p=>window.__scytheReview.inspectAt(p),p);samples.push(await page.evaluate(()=>window.__novaIntro()));
      }
      assert.ok(samples.every(s=>s.poseErrorPx<1.5&&s.cut===0&&s.shaftHead.x>s.shaftTail.x));
      for(let i=1;i<samples.length;i++)assert.ok(samples[i].grip[2]>samples[i-1].grip[2]);
      assert.ok(samples.at(-1).alignmentErrorPx!==null&&samples.at(-1).alignmentErrorPx<1.5);
      return {samples:samples.length,maxPoseErrorPx:Math.max(...samples.map(s=>s.poseErrorPx)),impactErrorPx:samples.at(-1).alignmentErrorPx};
    });
    await open(page,true);
    await check('The reference cross-body stance waits for a click, with pommel upper-left and blade below the staff',async()=>{
      await page.evaluate(()=>new Promise(resolve=>{let n=0;function tick(){if(++n>40)resolve();else requestAnimationFrame(tick);}tick();}));
      const s=await page.evaluate(()=>window.__novaIntro());assert.equal(s.phase,'awaiting-slash');assert.equal(s.progress,0);assert.equal(s.meshCount,6);
      assert.ok(s.shaftTail.x<s.shaftHead.x-.4&&s.shaftTail.y<s.shaftHead.y-.25);
      assert.ok(s.bladeTip.x<s.shaftHead.x-.4&&s.bladeTip.y>s.shaftTail.y+.25);
      return {phase:s.phase,shaftHead:s.shaftHead,shaftTail:s.shaftTail,bladeTip:s.bladeTip};
    });
    await check('Real-time motion retracts then strikes directly forward without a spin, fractures afterwards and disposes',async()=>{
      const ready=await page.evaluate(()=>window.__novaIntro());
      await page.locator('[data-intro-start]').click();
      const frames=await page.evaluate(()=>new Promise(resolve=>{
        const frames=[];function tick(){const s=window.__novaIntro();frames.push(s);if(s.phase==='complete')resolve(frames);else requestAnimationFrame(tick);}tick();
      }));
      const strike=frames.filter(s=>s.phase==='slash'),wound=frames.filter(s=>s.poseStep==='loaded');
      assert.ok(strike.length>=5&&wound.length>=1);assert.ok(strike.every(s=>s.cut===0&&s.poseErrorPx<1.5&&s.shaftHead.x>s.shaftTail.x));
      for(let axis=0;axis<3;axis++)assert.ok(Math.max(...frames.filter(s=>s.rotation).map(s=>s.rotation[axis]))-Math.min(...frames.filter(s=>s.rotation).map(s=>s.rotation[axis]))<.3);
      const impact=frames.find(s=>s.progress>=.47&&s.phase!=='complete'),forwardTravel=impact.grip[2]-wound.at(-1).grip[2];
      assert.ok(forwardTravel>3.4);
      assert.ok(Math.min(...wound.map(s=>s.bladeWorld[2]))<ready.bladeWorld[2]-1);
      assert.ok(frames.find(s=>s.cut>0).progress>.47);assert.equal(frames.at(-1).rendererDisposed,true);
      assert.equal(await page.locator('#page-loader-screen').count(),0);assert.ok(await page.locator('body').evaluate(e=>e.classList.contains('entered')));
      return {samples:frames.length,strikeSamples:strike.length,maxPoseErrorPx:Math.max(...strike.map(s=>s.poseErrorPx)),forwardGripTravel:forwardTravel,firstFractureProgress:frames.find(s=>s.cut>0).progress};
    });
    await open(page,true);
    await check('Escape still skips safely and releases the temporary renderer',async()=>{
      await page.keyboard.press('Escape');await page.waitForFunction(()=>window.__novaIntro().phase==='complete');
      const s=await page.evaluate(()=>window.__novaIntro());assert.equal(s.skipped,true);assert.equal(s.rendererDisposed,true);
    });
  }
  await desktop.close();
  if(!quick){
    const mobile=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1});
    const phone=await pageFor(mobile);await open(phone);
    for(const [label,p]of [['held',0],['loaded',.30],['snap',.46],['impact',.47],['fracture',.52]])await capture(phone,'mobile',label,p);
    await check('Landscape mobile keeps the same near-horizontal swing and blade/trace alignment',async()=>{
      await phone.evaluate(()=>window.__scytheReview.inspectAt(.455));const s=await phone.evaluate(()=>window.__novaIntro());
      assert.ok(s.poseErrorPx<1.5&&s.shaftHead.x>s.shaftTail.x);assert.equal(s.cut,0);assert.ok(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await phone.setViewportSize({width:932,height:430});await phone.evaluate(()=>window.__scytheReview.inspectAt(.455));
      const resized=await phone.evaluate(()=>window.__novaIntro());assert.ok(resized.poseErrorPx<1.5);return {maxPoseErrorPx:Math.max(s.poseErrorPx,resized.poseErrorPx)};
    });
    await open(phone,true);await phone.locator('[data-intro-start]').click();await phone.waitForFunction(()=>window.__novaIntro().phase==='complete');
    await check('Landscape touch entry completes without leaving its renderer alive',async()=>{assert.equal(await phone.evaluate(()=>window.__novaIntro().rendererDisposed),true);});
    await mobile.close();
    const reduced=await browser.newContext({viewport:{width:1152,height:720},reducedMotion:'reduce'}),quiet=await pageFor(reduced);await open(quiet,true);
    await check('Reduced motion and keyboard entry bypass the swing rather than forcing animation',async()=>{
      assert.equal(await quiet.evaluate(()=>window.__novaIntro().reducedMotion),true);
      assert.equal(await quiet.locator('.rift-fallback').isVisible(),true);
      const b=await quiet.locator('.rift-fallback').boundingBox();assert.ok(b.width>b.height&&b.x>=0&&b.y>=0&&b.x+b.width<=1152);
      await quiet.screenshot({path:`${output}/reduced-held.png`});
      records.push({size:'reduced-motion',label:'static-reference-stance',progress:0,file:'reduced-held.png',state:await quiet.evaluate(()=>window.__novaIntro())});
      await quiet.keyboard.press('Enter');
      await quiet.waitForFunction(()=>window.__novaIntro().phase==='complete');assert.equal(await quiet.evaluate(()=>window.__novaIntro().frames),0);
    });
    await reduced.close();
  }
  complete=true;
}catch(error){errors.push(error.stack);console.error(error);}
finally{
  await browser.close();
  await writeFile(`${output}/${quick?'quick-':''}review.json`,JSON.stringify({base,isolatedIntro:true,complete,checks,errors,records},null,2));
  await writeFile(`${output}/gallery.html`,`<!doctype html><html lang="vi"><meta charset="utf-8"><title>Nova — chém tới, không xoay vòng</title><style>body{margin:28px;background:#101018;color:#ded7ed;font:14px system-ui}p{color:#a49bad;line-height:1.7;max-width:900px}a{color:#d0b6ff}h1{font-size:23px}h2{font-size:13px;margin-top:28px}img{display:block;max-width:1280px;width:100%;border:1px solid #494055;border-radius:7px}</style><h1>Nova / Kéo lùi lấy đà → chém thẳng tới</h1><p>Giữ dáng lưỡi hái theo ảnh mẫu, không người hoặc bàn tay. Cả cán và lưỡi được kéo lùi rồi đẩy mạnh về phía camera; cán không đảo đầu, vũ khí không xoay vòng. Chỉ có một góc nghiêng cổ tay nhỏ. Vết nứt hiện sau nhát chém, theo mép lưỡi tại điểm va chạm. Các khung WebGL thật dùng chung mã intro với portfolio; ảnh tĩnh không thể hiện tốc độ chuyển động.</p><p><a href="${base}/scythe-review.html?live=1" target="_blank" rel="noopener">Xem cú chém tới trên bản build local ↗</a></p>${records.map(r=>`<h2>${r.size} / ${r.label} / ${r.progress}</h2><img loading="lazy" src="${r.file}" alt="${r.label}">`).join('')}</html>`);
}
if(!complete||errors.length||checks.some(c=>!c.passed))process.exitCode=1;
