import { chromium } from 'playwright';
import { access } from 'node:fs/promises';

export async function launchBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    chromium.executablePath(),
  ].filter(Boolean);
  for (const executablePath of candidates) {
    try { await access(executablePath); }
    catch { continue; }
    return chromium.launch({ executablePath, headless:true });
  }
  throw new Error('No Chromium browser found. Run npx playwright install chromium or set CHROME_PATH.');
}

export async function ready(page, url, mobile = false, {enter=true}={}) {
  await page.goto(url, {waitUntil:'load', timeout:90000});
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForFunction(()=>document.querySelectorAll('.sector').length>=4);
  if (mobile) {
    await page.waitForFunction(()=>document.body.classList.contains('needs-landscape'));
  } else {
    await page.waitForFunction(()=>window.__novaIntro?.().phase==='awaiting-slash',{},{timeout:60000});
    if(!enter)return;
    await page.locator('[data-intro-start]').click();
    await page.waitForFunction(()=>document.body.classList.contains('entered'),{},{timeout:60000});
    await page.locator('#page-loader-screen').waitFor({state:'detached',timeout:30000});
    await page.waitForFunction(()=>{
      const perf=window.__novaPerf?.()||window.__hwightPerf?.();
       return perf?.vehicle?.id==='koenigsegg-supplied';
    },{},{timeout:60000});
  }
}

export async function settleScroll(page, y) {
  await page.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),y);
  await page.waitForFunction(y=>Math.abs(scrollY-y)<2,y,{timeout:20000});
  // Wait on observed telemetry stability, not an arbitrary network-idle timeout.
  await page.evaluate(()=>new Promise(resolve=>{
    let last='',stable=0,frames=0;
    function tick(){
      const speed=document.querySelector('#hud-speed')?.textContent;
      stable=speed===last?stable+1:0;last=speed;
      if ((stable>20&&frames>45)||frames++>260) resolve();
      else requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }));
}

export async function measure(page) {
  return page.evaluate(()=>{
    const selectors=['.stealth-nav-wrap','.stealth-nav-pill','.identity-card','.identity-title',
      '.identity-sub','.identity-tagline','.stealth-cta-primary','.gaming-wrap','.gaming-bento',
      '.mc-viewport','.stack-wrap','.stack-card','.work-card','.connect-wrap','.connect-grid',
      '.connect-stats-bar','.stealth-bottom-bar','.rotate-gate-card'];
    return {
      viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio,touch:navigator.maxTouchPoints},
      scrollY,scrollHeight:document.documentElement.scrollHeight,
      bodyClass:document.body.className,
      sections:[...document.querySelectorAll('.sector')].map(e=>({id:e.id,top:e.offsetTop,height:e.offsetHeight})),
      elements:Object.fromEntries(selectors.map(selector=>{
        const e=document.querySelector(selector),s=getComputedStyle(e);
        return [selector,{rect:e.getBoundingClientRect().toJSON(),fontFamily:s.fontFamily,
          fontSize:s.fontSize,fontWeight:s.fontWeight,lineHeight:s.lineHeight,color:s.color,
          background:s.background,padding:s.padding,gap:s.gap,border:s.border,borderRadius:s.borderRadius,
          backdropFilter:s.backdropFilter,maxWidth:s.maxWidth,display:s.display,position:s.position}];
      })),
      perf:window.__hwightPerf?.(),
    };
  });
}
