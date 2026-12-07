/** Music starts only after the ready intro has actually been removed. A click
 * during loading/charging is not entry and must never invoke media.play(). */
const mutedIcon='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M11 5 6 9H2v6h4l5 4Z"/><path d="m16 9 6 6m0-6-6 6"/></svg>';
const playingIcon='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M11 5 6 9H2v6h4l5 4Z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07m3.53-10.6a10 10 0 0 1 0 14.14"/></svg>';

export function createAudio(config,{document:doc=globalThis.document,gestureTarget=globalThis.window}={}) {
  const audio=doc.getElementById('audio'),button=doc.getElementById('mute'),icon=doc.getElementById('audio-icon');
  let entered=false,retryPending=false,disposed=false,intent=0;
  if(audio){audio.autoplay=false;audio.src=config.src;audio.volume=.32;audio.pause();}
  const canPlay=()=>entered&&!disposed&&doc.body.classList.contains('entered')&&!doc.getElementById('page-loader-screen');
  function sync(){
    const playing=!!(audio&&!audio.paused&&!audio.muted&&audio.volume>.01);
    button?.classList.toggle('is-playing',playing);button?.setAttribute('aria-pressed',String(playing));
    if(icon)icon.innerHTML=playing?playingIcon:mutedIcon;
  }
  function clearRetry(){
    retryPending=false;gestureTarget?.removeEventListener('pointerdown',retry);gestureTarget?.removeEventListener('keydown',retry);
  }
  async function attempt(){
    if(!canPlay()||!audio)return false;
    try{await audio.play();sync();return true;}catch{sync();return false;}
  }
  async function retry(event){
    if(!retryPending||!canPlay()||event.isTrusted===false)return;
    if(event.type==='keydown'&&!['Enter',' '].includes(event.key))return;
    if(await attempt())clearRetry();
  }
  async function play(){intent++;clearRetry();return attempt();}
  function pause(){intent++;clearRetry();audio?.pause();sync();}
  function toggle(){
    if(!canPlay()||!audio)return;
    intent++;clearRetry();
    if(audio.paused){audio.muted=false;void play();}else{audio.muted=!audio.muted;sync();}
  }
  button?.addEventListener('click',toggle);
  for(const event of ['play','pause','error','volumechange'])audio?.addEventListener(event,sync);
  sync();
  return {
    async enter(){
      if(entered||disposed||!doc.body.classList.contains('entered')||doc.getElementById('page-loader-screen'))return false;
      entered=true;const initialIntent=intent;
      if(await attempt())return true;
      // Some browsers require a fresh gesture after a long loader. Arm this only
      // after entry, and never globally auto-resume a user's pause.
      if(canPlay()&&audio&&intent===initialIntent){retryPending=true;gestureTarget?.addEventListener('pointerdown',retry,{passive:true});gestureTarget?.addEventListener('keydown',retry);}
      return false;
    },
    play,pause,
    isEnabled:canPlay,
    dispose(){disposed=true;clearRetry();audio?.pause();button?.removeEventListener('click',toggle);for(const event of ['play','pause','error','volumechange'])audio?.removeEventListener(event,sync);},
  };
}
