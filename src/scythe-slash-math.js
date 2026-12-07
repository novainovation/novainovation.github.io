/** Scythe Slash / crescent. Public-artifact measurements: docs/SCYTHE-SLASH.md. */
import {clamp01, smooth01} from './cinematic-math.js';

export const SLASH_DURATION_MS=2400;
export const ART_SIZE={width:506,height:414};
export const ART_GRIP={x:89,y:337};
export const ART_TIP={x:480,y:176};
export const mix=(a,b,t)=>a+(b-a)*t;
export const ramp=(value,start,end)=>start===end?(value>=end?1:0):smooth01((value-start)/(end-start));
export function rotatePoint(x,y,angle,scale=1){
  const c=Math.cos(angle),s=Math.sin(angle);
  return {x:(x*c-y*s)*scale,y:(x*s+y*c)*scale};
}
export function swingGrip(origin,scale,swing){
  return {x:origin.x+(21-169*swing)*scale,y:origin.y+(-35+42*swing)*scale,angle:-.81+1.49*swing};
}
export function swingTip(origin,scale,swing){
  const grip=swingGrip(origin,scale,swing);
  const tip=rotatePoint(ART_TIP.x-ART_GRIP.x,ART_TIP.y-ART_GRIP.y,grip.angle,scale);
  return {x:grip.x+tip.x,y:grip.y+tip.y};
}
export function sampleScytheSlash(progress,width,height,seconds=0){
  const p=clamp01(progress),scale=Math.min(.88*width/511,height/458,1.78);
  const idleAngle=-.1+.025*Math.sin(1.55*seconds)*(1-ramp(p,0,.16));
  const gripOffset={x:ART_GRIP.x-ART_SIZE.width/2,y:ART_GRIP.y-ART_SIZE.height/2};
  const offset=rotatePoint(gripOffset.x,gripOffset.y,idleAngle,scale);
  const origin={x:.49*width+offset.x,y:.49*height+offset.y};
  const wind=ramp(p,0,.16),swing=clamp01((p-.16)/.34)**1.65;
  const follow=ramp(p,.52,.76),settle=ramp(p,.74,.9);
  const impact=ramp(p,.48,.52)*(1-ramp(p,.53,.6));
  const target=swingGrip(origin,scale,swing);
  const angle=mix(idleAngle,target.angle,wind)+.065*impact+.25*follow-.045*settle;
  const grip={x:mix(origin.x,target.x,wind)-scale*(28*follow+9*impact),
    y:mix(origin.y,target.y,wind)+scale*(21*follow+11*impact)};
  const centerOffset=rotatePoint(gripOffset.x,gripOffset.y,angle,scale);
  const tipOffset=rotatePoint(ART_TIP.x-ART_GRIP.x,ART_TIP.y-ART_GRIP.y,angle,scale);
  return {progress:p,scale,angle,origin,grip,swing,wind,impact,
    center:{x:grip.x-centerOffset.x,y:grip.y-centerOffset.y},
    tip:{x:grip.x+tipOffset.x,y:grip.y+tipOffset.y},
    weaponAlpha:1-ramp(p,.58,.84),trailAlpha:ramp(swing,.08,.45)*(1-ramp(p,.46,.64)),
    cellSize:Math.max(4.4,Math.min(6,.01*Math.min(width,height)))};
}

export function sampleTear(progress,width,height){
  const p=clamp01(progress),side=Math.min(width,height),diagonal=Math.hypot(width,height);
  const trace=ramp(p,.28,.56),open=ramp(p,.56,.96);
  const length=mix(.96*side,1.48*diagonal,open**.85);
  return {active:p>=.28,trace,open,length,start:-length/2,angle:.86,
    center:{x:width/2,y:height/2},bend:.14*side*(1-.55*open),
    thickness:.032*side+open**1.5*diagonal*1.18,edgeAlpha:1-ramp(p,.8,.98)};
}
export function tearSection(tear,t){
  const wave=Math.sin(t*Math.PI);
  const taper=Math.max(0,wave)**.7*(1.16-.32*t);
  // The leading edge grows from the center rather than opening two curtains.
  const front=tear.trace<.999?ramp(tear.trace,Math.max(0,tear.trace-.15),t):1;
  const roughness=1+(.14*Math.sin(29*t+1.9)+.08*Math.sin(61*t+4.3))*(1-.72*tear.open);
  return {center:-wave*tear.bend,halfWidth:tear.thickness*taper*front*roughness};
}
export function tearPolygon(tear,segments=44){
  const upper=[],lower=[];
  for(let i=0;i<=segments;i++){
    const t=tear.trace*i/segments,x=tear.start+t*tear.length,section=tearSection(tear,t);
    upper.push([x,section.center-section.halfWidth]);lower.push([x,section.center+section.halfWidth]);
  }
  return upper.concat(lower.reverse());
}
