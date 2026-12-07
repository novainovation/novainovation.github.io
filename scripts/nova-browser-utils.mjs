import { launchBrowser, ready } from './browser-utils.mjs';
export { launchBrowser, ready };

// Works for dev and the built site without importing Vite source into the page.
export async function scrollToScene(page,progress){
  await page.evaluate(p=>{
    const top=id=>document.getElementById(id).offsetTop,max=document.documentElement.scrollHeight-innerHeight;
    const anchors=[[0,0],[top('sector-about')*.55,.08],[top('sector-about'),.17],[top('sector-02'),.26],[top('sector-skills'),.34],[top('sector-03'),.42],[top('sector-transform'),.48],[top('sector-walk'),.68],[top('sector-depart'),.84],[top('sector-goals'),.98],[Math.min(max*.995,top('sector-04')),.995],[max,1]];
    let end=anchors.findIndex((a,i)=>i>0&&p<=a[1]);if(end<1)end=anchors.length-1;
    const [y0,a]=anchors[end-1],[y1,b]=anchors[end];
    scrollTo({top:y0+(y1-y0)*(p-a)/(b-a),behavior:'instant'});
  },progress);
  await page.waitForFunction(p=>Math.abs(window.__novaPerf().vehicleMotion.progress-p)<.001,progress,{timeout:30000});
  await settleCamera(page);
}
export async function settleCamera(page){
  await page.evaluate(()=>new Promise(resolve=>{
    let last=null,stable=0,frames=0;
    function frame(){
      const current=window.__novaPerf().vehicleMotion.cameraPosition;
      const delta=last?Math.hypot(current.x-last.x,current.y-last.y,current.z-last.z):1;
      stable=delta<.004?stable+1:0;last=current;
       if(stable>=18||frames++>300)resolve();else requestAnimationFrame(frame);
    }requestAnimationFrame(frame);
  }));
}
export async function waitForNav(page,selector){
  await page.waitForFunction(selector=>{
    const e=document.querySelector(selector),margin=parseFloat(getComputedStyle(e).scrollMarginTop)||0;
    const expected=Math.max(0,Math.min(e.offsetTop-margin,document.documentElement.scrollHeight-innerHeight));
    return Math.abs(scrollY-expected)<2;
  },selector);
  await settleCamera(page);
}
