import assert from 'node:assert/strict';
import {mkdir,writeFile}from'node:fs/promises';
import {launchBrowser,ready,scrollToScene,waitForNav}from'./nova-browser-utils.mjs';
const base=process.env.LOCAL_URL||'http://localhost:5173/',output='evidence/nova';
await mkdir(output,{recursive:true});
const results=[],images=[];
await writeFile(`${output}/captures.json`,JSON.stringify({base,completed:false,results},null,2));
  for(const viewport of [{width:1920,height:1080},{width:1440,height:900},{width:1366,height:768},{width:844,height:390,touch:true},{width:390,height:844,touch:true,portrait:true},{width:375,height:812,touch:true,portrait:true}]){
    // Isolate GPU/resources per viewport instead of retaining one long-lived browser.
    const browser=await launchBrowser();
    try{
    const label=`${viewport.width}x${viewport.height}`;
    const context=await browser.newContext({viewport:{width:viewport.width,height:viewport.height},deviceScaleFactor:1,hasTouch:!!viewport.touch,isMobile:!!viewport.touch});
    await context.addInitScript(touch=>Object.defineProperty(navigator,'maxTouchPoints',{get:()=>touch?5:0}),!!viewport.touch);
    const page=await context.newPage(),errors=[],httpFailures=[],requests=[];
    page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    page.on('response',r=>{if(r.status()>=400)httpFailures.push({url:r.url(),status:r.status()});});page.on('request',r=>requests.push(r.url()));
    await ready(page,base,!!viewport.portrait);
    const record={viewport:label,touch:!!viewport.touch,portrait:!!viewport.portrait,states:[],errors,httpFailures};
    async function capture(name,title){
      const file=`${label}-${name}.png`;await page.screenshot({path:`${output}/${file}`});images.push({file,title:`${label} — ${title}`});
      record.states.push({name,file,perf:await page.evaluate(()=>window.__novaPerf())});
    }
    if(viewport.portrait){await capture('portrait','Nova · xoay ngang để trải nghiệm');}
    else{
      await scrollToScene(page,0);await capture('cabin-ui','Bắt đầu từ trong cabin / Nova Inovation');
      await page.keyboard.press('h');
      for(const[p,name,title]of [[.22,'longnose','Đầu kéo mũi dài'],[.57,'transform','Đang biến hình'],[.735,'robot','Robot hoàn chỉnh'],[.775,'step-a','Bước chân / pha A'],[.795,'step-b','Bước chân / pha B']]){
        await scrollToScene(page,p);await capture(name,title);
      }
      if(viewport.width===1440){
        await scrollToScene(page,0);await capture('cabin','Khoang lái không che giao diện');await page.keyboard.press('Escape');
        for(const[id,name,title]of [['sector-02','studio','Góc setup tương tác'],['sector-03','projects','Dự án và kỹ năng — thông tin chờ cá nhân hóa'],['sector-04','contact','Thông tin liên hệ của Nova']]){
          await page.locator(`[data-scroll-target="#${id}"]`).click();await waitForNav(page,`#${id}`);await capture(name,title);
        }
        await scrollToScene(page,.57);await capture('transform-ui','Chương biến hình với nội dung');
      }
    }
    assert.deepEqual(errors,[]);assert.deepEqual(httpFailures,[]);
    assert.ok(!requests.some(url=>/model\.glb|hwightvn|server-icon|avatar-discord|spider-logo/.test(url)));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    results.push(record);await writeFile(`${output}/captures.json`,JSON.stringify({base,completed:false,results},null,2));
    console.log(`Captured ${record.states.length} Nova states at ${label}`);await context.close();
    }finally{await browser.close();}
  }
await writeFile(`${output}/captures.json`,JSON.stringify({base,completed:true,results},null,2));
await writeFile(`${output}/gallery.html`,`<!doctype html><html lang="vi"><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><title>Nova Inovation — cinematic checks</title><style>body{margin:30px;background:#080d15;color:#dfebff;font:14px system-ui}p{color:#91a8c7}section{margin:40px 0}h1{font-size:28px}h2{font-size:17px}img{width:100%;max-width:1550px;border:1px solid #31405a;border-radius:10px}</style><h1>Nova Inovation — cabin → long-nose → transformation → robot walk</h1><p>Ảnh chụp WebGL thật. Model fan-art được dựng và gắn khớp tại local; không phải tài sản chính thức trong phim. Các pha bước chân A/B tương ứng vị trí cuộn khác nhau.</p>${images.map(x=>`<section><h2>${x.title}</h2><a href="${x.file}"><img loading="lazy" src="${x.file}" alt="${x.title}"></a></section>`).join('')}</html>`);
console.log(`${images.length} screenshots / ${results.length} viewports; no captured page/console/HTTP errors.`);
