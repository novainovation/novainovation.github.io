import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {launchBrowser,ready,scrollToScene,settleCamera} from './nova-browser-utils.mjs';

const base=process.env.LOCAL_URL||'http://127.0.0.1:5192/',output=process.env.PROFILE_DIR||'evidence/garage-collection/route-performance';
await mkdir(output,{recursive:true});const browser=await launchBrowser(),runs=[],errors=[];
const summarize=values=>{const sorted=[...values].sort((a,b)=>a-b);return {n:sorted.length,median:sorted[Math.floor(sorted.length*.5)],p95:sorted[Math.floor(sorted.length*.95)],max:sorted.at(-1)};};
try{
  const context=await browser.newContext({viewport:{width:1366,height:768},hasTouch:false,deviceScaleFactor:1});
  await context.addInitScript(()=>{Object.defineProperty(navigator,'maxTouchPoints',{get:()=>0});Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});});
  const page=await context.newPage();page.setDefaultTimeout(180000);page.on('pageerror',e=>errors.push(e.stack));
  await ready(page,base);await page.waitForFunction(()=>window.__novaGarage().preload.complete);await scrollToScene(page,.26);
  const cdp=await context.newCDPSession(page);await cdp.send('Profiler.enable');await cdp.send('Profiler.start');
  for(let round=0;round<2;round++)for(const id of ['ferrari-laferrari','lamborghini-aventador','apollo-project-evo','bmw-m4-widebody','koenigsegg-supplied']){
    const result=await page.evaluate(id=>new Promise(resolve=>{
      const tasks=[],frames=[],start=performance.now();let seen=false,last=null,draw=-1;
      const observer=new PerformanceObserver(list=>tasks.push(...list.getEntries().map(e=>({at:e.startTime-start,ms:e.duration}))));observer.observe({type:'longtask',buffered:false});
      function tick(now){const p=window.__novaPerf();if(p.garage.transitioning)seen=true;
        if(seen&&p.framesRendered!==draw){frames.push({at:now-start,gap:last===null?0:now-last,cpu:p.lastDrawCpuMs,calls:p.calls,triangles:p.triangles,programs:p.programCount});draw=p.framesRendered;last=now;}
        if(seen&&!p.garage.transitioning){observer.disconnect();resolve({frames,tasks,elapsed:now-start});return;}
        if(now-start>20000){observer.disconnect();resolve({error:'flight did not complete',frames,tasks});return;}requestAnimationFrame(tick);
      }
      document.querySelector('.journey-picker').click();document.querySelector(`[data-vehicle-option="${id}"]`).click();requestAnimationFrame(tick);
    }),id);
    assert.equal(result.error,undefined);assert.ok(result.frames.length>=2,'flight must produce measured draws');
    const record={round,id,...result,gap:summarize(result.frames.slice(1).map(f=>f.gap)),cpu:summarize(result.frames.map(f=>f.cpu))};runs.push(record);console.log(JSON.stringify({round,id,gap:record.gap,cpu:record.cpu,tasks:record.tasks}));await settleCamera(page);
  }
  const {profile}=await cdp.send('Profiler.stop');await writeFile(`${output}/flights.cpuprofile`,JSON.stringify(profile));
  const nodes=new Map(profile.nodes.map(n=>[n.id,n])),costs=new Map();for(let i=0;i<(profile.samples?.length||0);i++){
    const frame=nodes.get(profile.samples[i])?.callFrame;if(!frame)continue;const key=`${frame.functionName||'(anonymous)'} ${frame.url.replace(base,'/')} :${frame.lineNumber+1}`;costs.set(key,(costs.get(key)||0)+(profile.timeDeltas?.[i]||0));
  }
  const functions=[...costs].sort((a,b)=>b[1]-a[1]).slice(0,30).map(([name,us])=>({name,selfMs:us/1000}));
  await writeFile(`${output}/flights.json`,JSON.stringify({base,scope:'Isolated headless Chromium 1366×768; no screenshots or other tests during flight timing; not a physical-device guarantee',errors,runs,functions},null,2));
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
