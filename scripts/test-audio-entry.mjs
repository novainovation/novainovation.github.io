import test from 'node:test';
import assert from 'node:assert/strict';
import {createAudio} from '../src/audio.js';

class Target {
  listeners=new Map();
  addEventListener(type,fn){if(!this.listeners.has(type))this.listeners.set(type,new Set());this.listeners.get(type).add(fn);}
  removeEventListener(type,fn){this.listeners.get(type)?.delete(fn);}
  async emit(type,extra={}){await Promise.all([...this.listeners.get(type)||[]].map(fn=>fn({type,isTrusted:true,...extra})));}
}
function fixture(){
  const gestures=new Target(),audio=new Target(),button=new Target(),icon={};let loader=true,entered=false;
  Object.assign(audio,{paused:true,muted:false,volume:1,attempts:0,fail:false,pause(){this.paused=true;void this.emit('pause');},async play(){this.attempts++;if(this.fail)throw new Error('NotAllowedError');this.paused=false;await this.emit('play');}});
  Object.assign(button,{attrs:{},classList:{toggle(){}},setAttribute(k,v){this.attrs[k]=v;}});
  const doc={body:{classList:{contains:()=>entered}},getElementById:id=>id==='page-loader-screen'?(loader?{}:null):({audio,mute:button,'audio-icon':icon}[id]||null)};
  const controller=createAudio({src:'/music.mp3'},{document:doc,gestureTarget:gestures});
  return {audio,button,gestures,controller,enter(){loader=false;entered=true;},unlockBody(){entered=true;}};
}
test('No music play attempts for loading, early clicks, wheel, keyboard or the slash itself',async()=>{
  const f=fixture();await f.controller.play();await f.controller.enter();
  for(const type of ['pointerdown','wheel','keydown'])await f.gestures.emit(type,{key:'Enter'});
  await f.button.emit('click');assert.equal(f.audio.attempts,0);assert.equal(f.audio.paused,true);
  f.unlockBody();await f.controller.enter();assert.equal(f.audio.attempts,0,'body flag alone cannot bypass the visible intro');
  f.enter();assert.equal(await f.controller.enter(),true);assert.equal(f.audio.attempts,1);assert.equal(f.audio.paused,false);
  await f.controller.enter();assert.equal(f.audio.attempts,1,'entry only once');f.controller.dispose();
});
test('Autoplay rejection arms a post-entry gesture retry only, then honors pause and mute',async()=>{
  const f=fixture();f.audio.fail=true;f.enter();assert.equal(await f.controller.enter(),false);assert.equal(f.audio.attempts,1);
  await f.gestures.emit('wheel');assert.equal(f.audio.attempts,1);
  f.audio.fail=false;await f.gestures.emit('pointerdown');assert.equal(f.audio.attempts,2);
  f.controller.pause();await f.gestures.emit('pointerdown');assert.equal(f.audio.attempts,2);assert.equal(f.audio.paused,true);
  await f.controller.play();await f.button.emit('click');assert.equal(f.audio.muted,true);assert.equal(f.button.attrs['aria-pressed'],'false');
  await f.gestures.emit('pointerdown');assert.equal(f.audio.muted,true);f.controller.dispose();
});
test('A user pause during a pending entry attempt prevents a later auto-retry',async()=>{
  const f=fixture();let reject;f.audio.play=()=>{f.audio.attempts++;return new Promise((_,r)=>reject=r);};
  f.enter();const entered=f.controller.enter();f.controller.pause();reject(new Error('AbortError'));await entered;
  await f.gestures.emit('pointerdown');assert.equal(f.audio.attempts,1);f.controller.dispose();
});
