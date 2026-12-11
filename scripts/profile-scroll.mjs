import {mkdir,writeFile} from 'node:fs/promises';
import {launchBrowser,ready} from './browser-utils.mjs';

const base=process.env.LOCAL_URL||'http://127.0.0.1:5192/';
const label=process.env.PROFILE_LABEL||'review',output=process.env.PROFILE_DIR||'evidence/cabin-refinement';
await mkdir(output,{recursive:true});
const browser=await launchBrowser();
try{
  const context=await browser.newContext({viewport:{width:1366,height:768},deviceScaleFactor:1,hasTouch:false});
  await context.addInitScript(()=>{Object.defineProperty(navigator,'maxTouchPoints',{get:()=>0});Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await ready(page,base);await page.waitForFunction(()=>window.__novaGarage().preload.complete,{},{timeout:180000});
  if(process.env.PROFILE_VEHICLE){
    const id=process.env.PROFILE_VEHICLE;await page.locator('.journey-picker').click();await page.locator(`[data-vehicle-option="${id}"]`).click();
    await page.waitForFunction(id=>window.__novaGarage().selected===id&&!window.__novaGarage().transitioning,id);
  }
  await page.keyboard.press('h');
  await page.screenshot({path:`${output}/${label}-driver.png`});
  const cdp=await context.newCDPSession(page);
  await cdp.send('Profiler.enable');
  const runs=[];
  for(const throttle of [1,4]){
    await cdp.send('Emulation.setCPUThrottlingRate',{rate:throttle});
    await page.evaluate(()=>{window.scrollTo({top:0,behavior:'instant'});});
    await cdp.send('Profiler.start');
    const result=await page.evaluate(()=>new Promise(resolve=>{
      const tasks=[],frames=[],renderCosts=[],calls=[],triangles=[],programEvents=[];
      const observer=new PerformanceObserver(list=>tasks.push(...list.getEntries().map(e=>({start:e.startTime,duration:e.duration}))));
      observer.observe({type:'longtask',buffered:false});
      const start=performance.now(),max=document.documentElement.scrollHeight-innerHeight;
      let last=start,draw=window.__novaPerf().framesRendered,programs=window.__novaPerf().programCount;
      function frame(now){
        frames.push(now-last);last=now;
        const t=Math.min(1,(now-start)/8000),path=t<=.5?t*2:2-t*2;
        window.scrollTo({top:max*path,behavior:'instant'});
        const p=window.__novaPerf();if(p.framesRendered!==draw){draw=p.framesRendered;renderCosts.push(p.lastDrawCpuMs);calls.push(p.calls);triangles.push(p.triangles);if(p.programCount!==programs){programEvents.push({at:now-start,from:programs,to:p.programCount,progress:p.vehicleMotion.progress,cost:p.lastDrawCpuMs});programs=p.programCount;}}
        if(t<1){requestAnimationFrame(frame);return;}
        observer.disconnect();resolve({durationMs:now-start,frames,renderCosts,calls,triangles,longTasks:tasks,programEvents,final:p});
      }requestAnimationFrame(frame);
    }));
    const {profile}=await cdp.send('Profiler.stop');
    const nodes=new Map(profile.nodes.map(n=>[n.id,n])),hits=new Map();
    for(let i=0;i<(profile.samples?.length||0);i++){
      const n=nodes.get(profile.samples[i]),f=n?.callFrame;if(!f)continue;
      const key=`${f.functionName||'(anonymous)'} ${f.url?.replace(base,'/')} :${f.lineNumber+1}`;
      hits.set(key,(hits.get(key)||0)+(profile.timeDeltas?.[i]||0));
    }
    const stats=values=>{const v=[...values].sort((a,b)=>a-b);return {count:v.length,median:v[Math.floor(v.length*.5)]??null,p95:v[Math.floor(v.length*.95)]??null,max:v.at(-1)??null,mean:v.reduce((a,b)=>a+b,0)/Math.max(1,v.length)};};
    const summary={throttle,durationMs:result.durationMs,rafMs:stats(result.frames),drawCpuMs:stats(result.renderCosts),calls:stats(result.calls),triangles:stats(result.triangles),longTaskCount:result.longTasks.length,longTaskMs:result.longTasks.reduce((s,t)=>s+t.duration,0),programEvents:result.programEvents,slowestFunctions:[...hits].sort((a,b)=>b[1]-a[1]).slice(0,20).map(([fn,us])=>({fn,selfMs:us/1000})),final:result.final};
    runs.push(summary);console.log(JSON.stringify(summary,null,2));
    await writeFile(`${output}/${label}-${throttle}x.cpuprofile`,JSON.stringify(profile));
    await writeFile(`${output}/${label}-${throttle}x-raw.json`,JSON.stringify(result));
  }
  await writeFile(`${output}/perf-${label}.json`,JSON.stringify({base,label,scope:'Headless Chromium at 1366×768; CDP CPU throttle is an approximation, not a physical laptop measurement',errors,runs},null,2));
}finally{await browser.close();}
