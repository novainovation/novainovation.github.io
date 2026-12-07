/** Click-to-enter lifecycle around the monochrome ASCII Scythe Slash renderer. */
import {clamp01} from './cinematic-math.js';
import {SLASH_DURATION_MS} from './scythe-slash-math.js';
import {createScytheSlashRenderer} from './scythe-slash.js';

export function createRiftIntro({onEnter,inspection=false}={}){
  const host=document.getElementById('page-loader-screen');
  if(!host){queueMicrotask(()=>onEnter?.());return {setProgress(){},setModelReady(){},inspectAt(){return false;}};}
  const canvas=host.querySelector('canvas'),start=host.querySelector('[data-intro-start]');
  const status=host.querySelector('[data-rift-status]'),skip=host.querySelector('[data-intro-skip]'),copy=host.querySelector('.rift-intro-copy');
  const media=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(pointer: coarse)').matches||innerHeight<600;
  const state={phase:'loading',effect:'Scythe Slash',effectId:'crescent',renderer:'canvas2d',durationMs:SLASH_DURATION_MS,
    source:'fens.lol public entry artwork; REA static analysis + public thumbnail',progress:0,cut:0,frames:0,skipped:false,
    rendererDisposed:false,reducedMotion:media.matches,webglContexts:0,glyphCount:0};
  window.__novaIntro=()=>({...state,grip:state.grip&&{...state.grip},bladeTip:state.bladeTip&&{...state.bladeTip}});
  let renderer=null;
  try{renderer=createScytheSlashRenderer(canvas);}catch{ /* A working entry button is more important than artwork. */ }
  host.dataset.canvas=renderer?'ready':'unavailable';host.dataset.reduced=String(state.reducedMotion);
  let ready=false,slashed=false,done=false,pendingSkip=false,pendingFinish=false,frame=0,elapsed=0,seconds=0,last=performance.now(),lastDraw=0;
  let width=1,height=1,dpr=1,inspectionProgress=null;
  const blocked=()=>document.hidden||document.body.classList.contains('needs-landscape');
  function render(p){
    state.progress=p;state.cut=clamp01((p-.28)/.28);
    state.phase=!ready?'loading':!slashed?'awaiting-slash':p<.16?'charging':p<.56?'slash':'rift';
    host.dataset.phase=state.phase;copy.style.opacity=String(1-clamp01(p/.14));
    const result=renderer?.render(p,width,height,state.reducedMotion?0:seconds,dpr);
    if(result){
      state.frames++;state.glyphCount=result.glyphCount;state.cellSize=result.pose.cellSize;
      state.grip=result.pose.grip;state.bladeTip=result.pose.tip;state.angle=result.pose.angle;
      state.swing=result.pose.swing;state.tearOpen=result.tear.open;state.weaponAlpha=result.pose.weaponAlpha;
    }
  }
  function resize(){
    width=Math.max(1,host.clientWidth);height=Math.max(1,host.clientHeight);
    dpr=Math.min(devicePixelRatio||1,1.25,Math.sqrt(850000/(width*height)));
    canvas.width=Math.max(1,Math.round(width*dpr));canvas.height=Math.max(1,Math.round(height*dpr));
    if(!blocked())render(inspectionProgress??state.progress);
  }
  function finish(){
    if(done)return;pendingFinish=true;if(!ready||blocked())return;
    done=true;cancelAnimationFrame(frame);
    window.removeEventListener('resize',resize);window.removeEventListener('keydown',key);media.removeEventListener('change',motionChange);
    host.removeEventListener('click',click);skip?.removeEventListener('click',requestSkip);
    renderer?.dispose();renderer=null;canvas.width=canvas.height=1;
    state.rendererDisposed=true;state.progress=1;state.phase='complete';host.remove();onEnter?.();
  }
  function triggerSlash(){
    if(!ready||slashed||blocked())return;
    slashed=true;host.classList.remove('awaiting-slash');start.disabled=true;state.phase='charging';
    if(status)status.textContent='SCYTHE SLASH';
    if(state.reducedMotion||!renderer){finish();return;}
    last=performance.now();
  }
  function click(event){if(!skip?.contains(event.target))triggerSlash();}
  function requestSkip(){state.skipped=true;pendingSkip=true;if(ready)finish();else if(status)status.textContent='ĐANG CHUẨN BỊ HÀNH TRÌNH…';}
  function key(event){
    if(event.key==='Escape'){event.preventDefault();requestSkip();}
    else if((event.key==='Enter'||event.key===' ')&&event.target!==skip){event.preventDefault();triggerSlash();}
  }
  function motionChange(event){state.reducedMotion=event.matches;host.dataset.reduced=String(event.matches);if(event.matches&&slashed)finish();else if(event.matches&&!blocked())render(0);}
  function tick(now){
    if(done||inspectionProgress!==null)return;frame=requestAnimationFrame(tick);
    const dt=Math.min(Math.max(0,now-last),70);last=now;if(blocked())return;
    if(pendingFinish&&ready){finish();return;}
    if(state.reducedMotion)return;
    seconds+=dt/1000;if(slashed)elapsed+=dt;
    const fps=slashed?(mobile?30:60):24;if(now-lastDraw<1000/fps-1)return;lastDraw=now;
    const p=slashed?clamp01(elapsed/SLASH_DURATION_MS):0;render(p);if(slashed&&p>=1)finish();
  }
  window.addEventListener('resize',resize,{passive:true});window.addEventListener('keydown',key);media.addEventListener('change',motionChange);
  host.addEventListener('click',click);skip?.addEventListener('click',requestSkip);
  resize();frame=requestAnimationFrame(tick);
  return {
    inspectAt(value){
      if(!inspection||done||!renderer)return false;
      cancelAnimationFrame(frame);inspectionProgress=clamp01(value);ready=true;slashed=true;
      host.classList.remove('awaiting-slash');start.disabled=true;seconds=0;render(inspectionProgress);return true;
    },
    setProgress(value){if(!ready&&status)status.textContent=`ĐANG CHUẨN BỊ · ${String(Math.round(clamp01(value/100)*100)).padStart(3,'0')}%`;},
    setModelReady(){
      if(done||ready)return;ready=true;state.phase='awaiting-slash';host.dataset.phase=state.phase;host.classList.add('awaiting-slash');
      start.disabled=false;start.textContent='CHẠM ĐỂ VÀO ↗';if(status)status.textContent='SCYTHE SLASH / CLICK OR PRESS ENTER';
      if(pendingSkip)finish();
    },
  };
}
