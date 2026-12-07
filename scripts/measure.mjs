// Geometry-only verification complements the already retained screenshot pairs.
// It does not retake or overwrite the completed live reference screenshots.
import { launchBrowser, ready, measure } from './browser-utils.mjs';
import { writeFile } from 'node:fs/promises';
const browser=await launchBrowser();
const results=[];
try {
  for(const [kind,url] of [['reference','https://giahoai.bond/'],['local',process.env.LOCAL_URL||'http://localhost:5173/']]) {
    for(const mobile of [false,true]) {
      const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1920,height:1080},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1});
      await context.addInitScript(mobile=>Object.defineProperty(navigator,'maxTouchPoints',{get:()=>mobile?5:0}),mobile);
      const page=await context.newPage();
      await ready(page,url,mobile);
      for(const size of mobile?[{width:390,height:844},{width:375,height:812}]:[{width:1920,height:1080},{width:1440,height:900},{width:1366,height:768}]) {
        await page.setViewportSize(size);
        const label=`${size.width}x${size.height}`;
        if(!mobile) {
          // Recompute layout after resize using the observed nav width, then visit
          // each section to observe normal reveal and ScrollTrigger behavior.
          for(let i=0;i<4;i++){
            await page.evaluate(i=>scrollTo({top:document.querySelectorAll('.sector')[i].offsetTop,behavior:'instant'}),i);
            await page.waitForFunction(i=>document.querySelector(`.dock-link[data-idx="${i}"]`).classList.contains('active'),i);
            const selector=['.identity-card','.gaming-bento','.stack-card','.connect-grid'][i];
            await page.waitForFunction(selector=>getComputedStyle(document.querySelector(selector)).opacity==='1',selector);
            results.push({kind,label,section:['profile','gaming','stack','connect'][i],...await measure(page)});
            await writeFile('evidence/measurements.json',JSON.stringify(results,null,2));
          }
        }else{
          results.push({kind,label,section:'portrait-gate',...await measure(page)});
          await writeFile('evidence/measurements.json',JSON.stringify(results,null,2));
        }
        console.log(`Measured ${kind}: ${label}`);
      }
      await context.close();
    }
  }
} finally {await browser.close();}
const comparisons=[];
for(const original of results.filter(x=>x.kind==='reference')){
  const local=results.find(x=>x.kind==='local'&&x.label===original.label&&x.section===original.section);
  if(!local)continue;
  const differences=[];
  for(const [selector,a] of Object.entries(original.elements)){
    const b=local.elements[selector];
    for(const property of ['fontFamily','fontSize','fontWeight','lineHeight','padding','gap','borderRadius','maxWidth','display','position']){
      if(a[property]!==b[property]) differences.push({selector,property,reference:a[property],local:b[property]});
    }
    for(const property of ['x','y','width','height']){
      if(Math.abs(a.rect[property]-b.rect[property])>.51) differences.push({selector,property,reference:a.rect[property],local:b.rect[property]});
    }
  }
  comparisons.push({label:original.label,section:original.section,sectionGeometryMatches:JSON.stringify(original.sections)===JSON.stringify(local.sections),differences});
}
await writeFile('evidence/geometry-comparison.json',JSON.stringify(comparisons,null,2));
console.log(JSON.stringify(comparisons.map(x=>({label:x.label,section:x.section,differences:x.differences.length,sectionGeometryMatches:x.sectionGeometryMatches})),null,2));
