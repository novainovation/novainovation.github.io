import {clamp01, smooth01} from './cinematic-math.js';

export const BLADE_TIP = [1.25,-3.25,0];
export const SHAFT_HEAD = [-.04,1.17,0];
export const SHAFT_TAIL = [-.454,-4.21,0];
export const SCYTHE_GRIP = [-.255,-1.52,0];
export const INTRO_DURATION = 3.25;
export const STRIKE_START=.33;
export const STRIKE_END=.47;
export const TRACE_START=.16;
export const TRACE_END=.88;

const mix=(a,b,t)=>a+(b-a)*t;
const pose=(rotation,grip)=>({rotation,grip});
// Reference stance: pommel upper-left, socket lower-right, crescent below the shaft.
// The grip retracts and then drives the whole weapon toward the camera. Small
// wrist angles preserve the reference silhouette; there is no half-turn/spin.
const READY=pose([.08,.12,-1.86],[0,.50,0]);
const DRAWN_BACK=pose([.22,-.08,-1.92],[-.03,.48,-1.0]);
const CONTACT=pose([-.02,.04,-1.77],[-.04,.78,1.40]);
const FOLLOW_THROUGH=pose([-.04,.06,-1.72],[-.04,.82,3.05]);
const blendPose=(a,b,t)=>pose(a.rotation.map((x,i)=>mix(x,b.rotation[i],t)),a.grip.map((x,i)=>mix(x,b.grip[i],t)));

export function scytheLayout(aspect=1.6) {
  const worldHeight=2*Math.tan(41*Math.PI/360)*9,worldWidth=worldHeight*aspect;
  return {worldHeight,worldWidth,scale:Math.min(1.5,worldWidth/7.45)};
}

/** Forward drive, not a blade-tip-locked translation or a rotating showcase. */
export function sampleStrikePose(amount) {
  return blendPose(DRAWN_BACK,CONTACT,clamp01(amount));
}

export function sampleScythePose(progress) {
  const p=clamp01(progress),motion=sampleSlash(p);
  if(p<STRIKE_START)return blendPose(READY,DRAWN_BACK,motion.wind);
  if(p<=STRIKE_END)return sampleStrikePose(motion.swing);
  const follow=1-(1-clamp01((p-STRIKE_END)/.14))**3;
  return blendPose(CONTACT,FOLLOW_THROUGH,follow);
}

/** Same XYZ Euler rotation as the native 3D grip rig; no blade-tip translation. */
export function transformHeldPoint(point,heldPose,scale=1) {
  const [rx,ry,rz]=heldPose.rotation;
  const x=point[0]-SCYTHE_GRIP[0],y=point[1]-SCYTHE_GRIP[1],z=point[2]-SCYTHE_GRIP[2];
  const ax=Math.cos(rz)*x-Math.sin(rz)*y,ay=Math.sin(rz)*x+Math.cos(rz)*y;
  const bx=Math.cos(ry)*ax+Math.sin(ry)*z,bz=-Math.sin(ry)*ax+Math.cos(ry)*z;
  return [(bx+heldPose.grip[0])*scale,
    (Math.cos(rx)*ay-Math.sin(rx)*bz+heldPose.grip[1])*scale,
    (Math.sin(rx)*ay+Math.cos(rx)*bz+heldPose.grip[2])*scale];
}

export function projectHeldPoint(point,heldPose,aspect=1.6) {
  const {worldWidth,worldHeight,scale}=scytheLayout(aspect);
  const [x,y,z]=transformHeldPoint(point,heldPose,scale),depth=(9-z)/9;
  return {x:.5+x/(worldWidth*depth),y:.5-y/(worldHeight*depth)};
}

const bezier=(a,b,c,d,t)=>{const u=1-t;return u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d;};

/** Shared with the solid blade: width=0 is its physical honed cutting edge. */
export function sampleBladePoint(progress,width=0) {
  const t=clamp01(progress),u=clamp01(width);
  const inner=[bezier(-.10,.58,1.02,BLADE_TIP[0],t),bezier(1.10,-.35,-2.30,BLADE_TIP[1],t)];
  const outer=[bezier(-.13,1.70,1.75,BLADE_TIP[0],t),bezier(1.62,.10,-2.20,BLADE_TIP[1],t)];
  return [mix(inner[0],outer[0],u),mix(inner[1],outer[1],u),0];
}

export function sampleBladePath(amount,aspect=1.6) {
  return projectHeldPoint(BLADE_TIP,sampleStrikePose(amount),aspect);
}

export function sampleImpactEdge(amount,aspect=1.6) {
  return projectHeldPoint(sampleBladePoint(1-clamp01(amount)),CONTACT,aspect);
}

/** The forward strike stamps its cutting edge into the screen, then fractures. */
export function sampleRiftPath(progress,aspect=1.6) {
  const t = clamp01(progress);
  if(t>=TRACE_START&&t<=TRACE_END)return sampleImpactEdge((t-TRACE_START)/(TRACE_END-TRACE_START),aspect);
  const before=t<TRACE_START,a=sampleImpactEdge(before?0:1,aspect),b=sampleImpactEdge(before?.002:.998,aspect);
  const amount=before?t/TRACE_START:(t-TRACE_END)/(1-TRACE_END),x=before?mix(-.06,a.x,amount):mix(a.x,1.06,amount);
  const slope=(b.y-a.y)/(b.x-a.x);
  return {x,y:a.y+slope*.04*Math.tanh((x-a.x)/.04)};
}

export function sampleSlash(progress) {
  const p = clamp01(progress);
  return {
    wind: smooth01(p/.28),
    swing: clamp01((p-STRIKE_START)/(STRIKE_END-STRIKE_START))**2.4,
    cut: smooth01((p-.475)/.065),
    open: smooth01((p-.62)/.34),
    fade: 1-smooth01((p-.475)/.11),
    impact: Math.exp(-(((p-.49)/.027)**2)),
    cutting: p>=STRIKE_START && p<=STRIKE_END,
  };
}

export function riftSamples(count=96,aspect=1.6) {
  return Array.from({length:count+1}, (_,i)=>sampleRiftPath(i/count,aspect));
}
