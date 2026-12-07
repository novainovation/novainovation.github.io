import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {launchBrowser} from './browser-utils.mjs';
import {validateVehicleGlb} from './vehicle-glb-validation.mjs';

const output='evidence/vehicle-lab',base=process.env.LAB_URL||'http://localhost:5188/vehicle-lab.html';
await mkdir(output,{recursive:true});
const browser=await launchBrowser(),records=[],checks=[],errors=[];
let complete=false;
try{
  const context=await browser.newContext({viewport:{width:1280,height:800},deviceScaleFactor:1,hasTouch:false});
  const page=await context.newPage();page.setDefaultTimeout(90000);
  page.on('pageerror',e=>errors.push(e.stack));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
  await page.goto(base,{waitUntil:'load',timeout:120000});
  await page.waitForFunction(()=>window.__vehicleLab&&!window.__vehicleLab.getState().loading&&window.__vehicleLab.getState().frames>0,null,{timeout:180000});
  async function check(name,fn){try{const detail=await fn();checks.push({name,passed:true,detail});console.log(`PASS ${name}`);}catch(e){checks.push({name,passed:false,error:e.message});console.error(`FAIL ${name}: ${e.message}`);}}
  async function capture(model,view,surface='paint',light='studio'){
    await page.evaluate(light=>{const select=document.getElementById('light');select.value=light;select.dispatchEvent(new Event('change'));},light);
    await page.evaluate(({view,surface})=>{window.__vehicleLab.setView(view);window.__vehicleLab.setSurface(surface);},{view,surface});
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const file=`${model}-${view}-${surface}${light==='studio'?'':`-${light}`}.png`;await page.screenshot({path:`${output}/${file}`});
    records.push({model,view,surface,light,file,state:await page.evaluate(()=>window.__vehicleLab.getState())});console.log(`CAPTURE ${file}`);
  }
  for(const model of process.env.LAB_MODEL?[process.env.LAB_MODEL]:['nocturne','jesko']){
    if(await page.evaluate(()=>window.__vehicleLab.getState().model)!==model){
      await page.evaluate(model=>window.__vehicleLab.loadModel(model),model);await page.waitForFunction(()=>!window.__vehicleLab.getState().loading);
    }
    await page.evaluate(()=>document.body.classList.add('clean-ui'));
    await capture(model,'front-quarter');await capture(model,'side');await capture(model,'roof');await capture(model,'cockpit');
    if(!process.env.LAB_QUICK){
      for(const view of ['rear-quarter','front','rear','passenger','door','seat'])await capture(model,view);
      await capture(model,'front-quarter','clay');await capture(model,'roof','clay');
      await capture(model,'front-quarter','clay','raking');
      await check(`${model}: no invalid vertices or collapsed normals`,async()=>{const r=await page.evaluate(()=>window.__vehicleLab.inspectGeometry());assert.equal(r.invalid,0);assert.equal(r.zeroNormals,0,JSON.stringify(r.issues));return r;});
      await check(`${model}: real cabin enclosure blocks wheels, floor and roof rays`,async()=>{
        await page.evaluate(()=>window.__vehicleLab.setView('cockpit'));
        const r=await page.evaluate(()=>window.__vehicleLab.occlusion());for(const [name,item]of Object.entries(r))assert.ok(item.blocked,name);return r;
      });
      await check(`${model}: all 36 sampled tyre sightlines are occluded by opaque geometry`,async()=>{
        const r=await page.evaluate(()=>window.__vehicleLab.inspectWheelSightlines());assert.equal(r.sampled,36);assert.deepEqual(r.leaks,[]);return r;
      });
      await check(`${model}: cabin furnishings stay inside the glass envelope`,async()=>{
        const r=await page.evaluate(()=>window.__vehicleLab.inspectCabinClearance());assert.ok(r.tested>1000);assert.equal(r.outside,0,JSON.stringify(r.issues));return r;
      });
      await check(`${model}: static model stops rendering without idle animation`,async()=>{
        const before=await page.evaluate(()=>window.__vehicleLab.getState().frames);
        await page.evaluate(()=>new Promise(resolve=>{let n=0;function tick(){if(++n>60)resolve();else requestAnimationFrame(tick);}tick();}));
        assert.equal(await page.evaluate(()=>window.__vehicleLab.getState().frames),before);
      });
      if(process.env.LAB_EXPORT==='1')await check(`${model}: actual binary GLB exports with materials`,async()=>{
        await mkdir(`${output}/models`,{recursive:true});
        const encoded=await page.evaluate(async()=>{
          const array=new Uint8Array(await window.__vehicleLab.exportBinary());let binary='';
          for(let i=0;i<array.length;i+=32768)binary+=String.fromCharCode(...array.subarray(i,i+32768));return btoa(binary);
        });
        const bytes=Buffer.from(encoded,'base64'),validation=validateVehicleGlb(bytes);
        const file=`${output}/models/${model}.glb`;await writeFile(file,bytes);return {file,...validation};
      });
    }
  }
  if(!process.env.LAB_QUICK){
    await page.keyboard.press('h');await page.evaluate(()=>window.__vehicleLab.setView('front-quarter'));
    await page.screenshot({path:`${output}/showroom-controls.png`});records.push({file:'showroom-controls.png',model:'jesko',view:'controls',surface:'paint'});
    await check('Independent showroom switches studies, surfaces and light rig',async()=>{
      await page.locator('#finish').selectOption('clay');await page.locator('#light').selectOption('raking');await page.locator('[data-view="cockpit"]').click();
      assert.equal(await page.evaluate(()=>window.__vehicleLab.getState().view),'cockpit');
      await page.locator('[data-model="nocturne"]').click();await page.waitForFunction(()=>window.__vehicleLab.getState().model==='nocturne'&&!window.__vehicleLab.getState().loading);
    });
    await check('Cockpit look-around keeps a fixed driver eye position',async()=>{
      await page.evaluate(()=>window.__vehicleLab.setView('cockpit'));const before=await page.evaluate(()=>window.__vehicleLab.getState().camera);
      await page.mouse.move(830,430);await page.mouse.down();await page.mouse.move(960,460,{steps:7});await page.mouse.up();
      const after=await page.evaluate(()=>window.__vehicleLab.getState().camera);assert.deepEqual(after.position,before.position);assert.notDeepEqual(after.direction,before.direction);
    });
  }
  await context.close();
  complete=true;
}catch(error){
  errors.push(error.stack??String(error));process.exitCode=1;
}finally{
  await browser.close();
  await writeFile(`${output}/review.json`,JSON.stringify({base,complete,errors,checks,records},null,2));
  await writeFile(`${output}/gallery.html`,`<!doctype html><html lang="vi"><meta charset="utf-8"><title>Nova — Vehicle Atelier review</title><style>body{background:#171c20;color:#d6e0e6;font:14px system-ui;margin:28px}h1{font-size:22px}h2{font-size:13px;font-weight:500;margin-top:32px}p{max-width:850px;line-height:1.7;color:#9baeb9}img{width:100%;max-width:1280px;display:block;border:1px solid #404d55;border-radius:5px}</style><h1>Nova / Vehicle Atelier — separate modelling studies</h1><p>Actual local WebGL captures, not image renders or integrated portfolio assets. Neutral studio and clay views deliberately expose the bodywork. These are stylized procedural studies, not factory CAD. The original black Nocturne and the Jesko rebuild remain separate from the main website.</p>${records.map(r=>`<h2>${r.model} / ${r.view} / ${r.surface}</h2><img loading="lazy" src="${r.file}" alt="${r.model} ${r.view}">`).join('')}</html>`);
}
if(errors.length||checks.some(x=>!x.passed)){console.error(errors);process.exitCode=1;}
