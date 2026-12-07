import { launchBrowser, ready, settleScroll, measure } from './browser-utils.mjs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const output='evidence/screenshots';
await mkdir(output,{recursive:true});
const reportOnly=process.argv.includes('--report-only');
const browser=reportOnly?null:await launchBrowser();
const viewports=[
  {width:1920,height:1080}, {width:1440,height:900}, {width:1366,height:768},
  {width:390,height:844,mobile:true}, {width:375,height:812,mobile:true},
  {width:844,height:390,touch:true},
];
const measurements=[];
const captures=[];
const selector='.stealth-nav-pill,.identity-card,.gaming-bento,.stack-card,.work-card,.connect-stats-bar,.connect-grid,.stealth-bottom-bar';

function compare(a,b,name) {
  if(a.width!==b.width||a.height!==b.height) throw new Error('Mismatched capture sizes');
  const diff=new PNG({width:a.width,height:a.height});
  const changed=pixelmatch(a.data,b.data,diff.data,a.width,a.height,{threshold:.15,includeAA:false});
  const overlay=new PNG({width:a.width,height:a.height});
  for(let i=0;i<overlay.data.length;i+=4){
    for(let c=0;c<3;c++) overlay.data[i+c]=Math.round((a.data[i+c]+b.data[i+c])/2);
    overlay.data[i+3]=255;
  }
  return {changed,pixels:a.width*a.height,percent:+(changed/(a.width*a.height)*100).toFixed(3),diff,overlay};
}
try {
  if(!reportOnly) {
  for(const size of viewports) {
    const label=`${size.width}x${size.height}`;
    for(const [kind,url] of [['reference','https://giahoai.bond/'],['local',process.env.LOCAL_URL||'http://localhost:5173/']]) {
      const context=await browser.newContext({
        viewport:{width:size.width,height:size.height},deviceScaleFactor:1,
        isMobile:!!size.mobile,hasTouch:!!(size.mobile||size.touch),
        locale:'vi-VN',timezoneId:'Asia/Ho_Chi_Minh',colorScheme:'dark',
      });
      const page=await context.newPage();
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await ready(page,url,!!size.mobile);
      const targets=size.mobile?['portrait-gate']:['profile','gaming','stack','connect','outro'];
      for (const [index,section] of targets.entries()) {
        if(!size.mobile) {
          const y=await page.evaluate(index=>{
            if(index===4) return document.documentElement.scrollHeight-innerHeight;
            return Math.min(document.querySelectorAll('.sector')[index].offsetTop,document.documentElement.scrollHeight-innerHeight);
          },index);
          await settleScroll(page,y);
        }
        const measurement=await measure(page);
        measurements.push({kind,label,section,errors,...measurement});
        await writeFile('evidence/measurements.json',JSON.stringify(measurements,null,2));
        const name=`${label}-${section}`;
        await page.screenshot({path:`${output}/${kind}-${name}.png`});
        // A second, explicitly isolated UI capture excludes the continuously animated
        // world and Minecraft/GIF/signature/clock from the typography/layout comparison.
        if(size.width===1440||size.mobile) {
          await page.screenshot({path:`${output}/${kind}-${name}-ui.png`,style:`
            #webgl-stage,#mc-skin-canvas,.tcl-icon,.hwight-signature-svg,[data-live-hm],[data-live-sec],#hud-speed,#hud-gear,#hud-views-count,[data-view-counter],.audio-bars{visibility:hidden!important}
            .stealth-card,.stealth-nav-pill,.stealth-bottom-bar{backdrop-filter:none!important}
          `});
        }
        if(kind==='local') captures.push({name,section,label,mobile:!!size.mobile,ui:size.width===1440||!!size.mobile});
        console.log(`Captured ${kind}: ${name}`);
      }
      await context.close();
    }
  }
  } else {
    for(const size of viewports) {
      const label=`${size.width}x${size.height}`;
      const sections=size.mobile?['portrait-gate']:['profile','gaming','stack','connect','outro'];
      for(const section of sections)captures.push({name:`${label}-${section}`,section,label,mobile:!!size.mobile,ui:size.width===1440||!!size.mobile});
    }
  }
} finally {await browser?.close();}

const results=[];
for(const capture of captures) {
  for(const type of capture.ui?['live','ui']:['live']) {
    const suffix=type==='ui'?'-ui':'';
    const a=PNG.sync.read(await readFile(`${output}/reference-${capture.name}${suffix}.png`));
    const b=PNG.sync.read(await readFile(`${output}/local-${capture.name}${suffix}.png`));
    const {diff,overlay,...numbers}=compare(a,b,capture.name);
    await writeFile(`${output}/diff-${capture.name}${suffix}.png`,PNG.sync.write(diff));
    await writeFile(`${output}/overlay-${capture.name}${suffix}.png`,PNG.sync.write(overlay));
    results.push({...capture,type,...numbers});
  }
}
if(measurements.length) await writeFile('evidence/measurements.json',JSON.stringify(measurements,null,2));
await writeFile('evidence/visual-comparison.json',JSON.stringify({
  note:'Live screenshots contain non-synchronized time, procedural scenery, shader noise, dynamic DPR, skin pose, GIF and clock; raw pixel difference is not an accuracy score. UI captures explicitly hide these time-dependent layers and disable backdrop-filter for geometry/typography isolation.',
  results,
},null,2));
await writeFile('evidence/comparison.html',`<!doctype html><html lang="vi"><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><title>giahoai.bond — original / local</title><style>body{background:#09090b;color:#eee;font:14px system-ui;margin:24px}h1{font-size:24px}section{margin-bottom:48px}article{display:grid;grid-template-columns:1fr 1fr;gap:16px}img{width:100%;border:1px solid #444}figure{margin:0}figcaption{padding:8px}a{color:#ccc}small{color:#aaa}</style><h1>giahoai.bond — Reference / Reconstruction</h1><p>Actual browser captures at matching CSS viewport and scroll offsets. Live motion is not frame-synchronized; inspect UI-only differences separately.</p>${captures.map(c=>`<section><h2>${c.name}</h2><article><figure><img src="screenshots/reference-${c.name}.png"><figcaption>Original</figcaption></figure><figure><img src="screenshots/local-${c.name}.png"><figcaption>Local</figcaption></figure></article><p><a href="screenshots/overlay-${c.name}.png">50% overlay</a> · <a href="screenshots/diff-${c.name}.png">Live pixel difference</a>${c.ui?` · <a href="screenshots/diff-${c.name}-ui.png">Isolated UI difference</a>`:''}</p></section>`).join('')}</html>`);
console.log(JSON.stringify(results.map(({name,type,percent})=>({name,type,percent})),null,2));
