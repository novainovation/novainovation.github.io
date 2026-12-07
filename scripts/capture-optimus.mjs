import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { launchBrowser, ready } from './browser-utils.mjs';

const base=process.env.LOCAL_URL||'http://localhost:5173/';
const output='evidence/optimus';
await mkdir(output,{recursive:true});
const results=[], images=[];
const browser=await launchBrowser();

async function settleCamera(page) {
  return page.evaluate(()=>new Promise(resolve=>{
    let last=null,stable=0,frames=0;
    function frame(){
      const state=window.__hwightPerf().vehicleMotion;
      const camera=state.cameraPosition;
      const progress=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight);
      const delta=last?Math.hypot(camera.x-last.x,camera.y-last.y,camera.z-last.z):1;
      stable=delta<.006&&Math.abs(state.progress-progress)<.001?stable+1:0;
      last=camera;
      if(stable>=12||frames++>360)resolve({settled:stable>=12,frames});
      else requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }));
}

try{
  for(const viewport of [
    {width:1920,height:1080},{width:1440,height:900},{width:1366,height:768},
    {width:844,height:390,touch:true},
    {width:390,height:844,touch:true,portrait:true},
    {width:375,height:812,touch:true,portrait:true},
  ]){
    const label=`${viewport.width}x${viewport.height}`;
    const context=await browser.newContext({
      viewport:{width:viewport.width,height:viewport.height},deviceScaleFactor:1,
      hasTouch:!!viewport.touch,isMobile:!!viewport.touch,
    });
    await context.addInitScript(touch=>Object.defineProperty(navigator,'maxTouchPoints',{get:()=>touch?5:0}),!!viewport.touch);
    const page=await context.newPage();
    const errors=[],failures=[],requests=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    page.on('response',r=>{if(r.status()>=400)failures.push({url:r.url(),status:r.status()});});
    page.on('request',r=>requests.push(r.url()));
    await ready(page,base,!!viewport.portrait);
    const record={viewport:label,touch:!!viewport.touch,portrait:!!viewport.portrait,states:[]};
    async function capture(name,title){
      const file=`${label}-${name}.png`;
      await page.screenshot({path:`${output}/${file}`});
      images.push({file,title:`${label} — ${title}`});
      record.states.push({name,file,perf:await page.evaluate(()=>window.__hwightPerf())});
    }
    if(viewport.portrait){
      await capture('portrait-gate','Màn hình yêu cầu xoay ngang');
    }else{
      assert.equal(await page.evaluate(()=>window.__hwightPerf().vehicle.id),'optimus-prime-g1');
      await settleCamera(page);
      await capture('profile','Profile và xe mới');
      await page.keyboard.press('h');
      await settleCamera(page);
      await capture('front','Chi tiết mặt trước / cabin');
      for(const [progress,name,title] of [[.60,'chassis','Khung gầm, bình dầu và mâm kéo'],[.74,'rear','Cụm trục sau / ống xả đôi']]){
        await page.evaluate(progress=>scrollTo({top:progress*(document.documentElement.scrollHeight-innerHeight),behavior:'instant'}),progress);
        const settlement=await settleCamera(page);
        assert.ok(settlement.settled,`${label} ${name}: camera did not settle`);
        await capture(name,title);
      }
    }
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.ok(!requests.some(url=>url.includes('/lamborghini/model.glb')));
    assert.deepEqual(errors,[]);assert.deepEqual(failures,[]);
    record.errors=errors;record.httpFailures=failures;
    results.push(record);
    await writeFile(`${output}/captures.json`,JSON.stringify({base,results},null,2));
    console.log(`Captured and checked ${label}`);
    await context.close();
  }
}finally{await browser.close();}

await writeFile(`${output}/gallery.html`,`<!doctype html><html lang="vi"><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><title>Optimus Prime G1 — viewport checks</title><style>body{margin:32px;background:#090c12;color:#dce4ef;font:15px system-ui}h1{font-size:28px}p{color:#9daec3}section{margin:40px 0}img{display:block;width:100%;max-width:1500px;border:1px solid #303a49;border-radius:12px}a{color:#dce4ef}</style><h1>Optimus Prime G1 — đầu kéo mũi bằng đỏ / xanh</h1><p>Ảnh chụp WebGL thật từ website local. Các góc xem không đồng bộ hoạt ảnh. Phím H ẩn / hiện giao diện để xem xe.</p>${images.map(({file,title})=>`<section><h2>${title}</h2><a href="${file}"><img loading="lazy" src="${file}" alt="${title}"></a></section>`).join('')}</html>`);
console.log(`${images.length} screenshots saved; ${results.length} viewports checked; no page/HTTP errors or legacy car requests.`);
