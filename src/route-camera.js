/** Shared route spacing and bounded, reversible game-like camera transfer. */
export const ROUTE_SPACING=30;
export const routeOffset=index=>Math.max(0,index)*ROUTE_SPACING;
export function sampleRouteFlight(progress,{reducedMotion=false}={}){
  const t=Math.max(0,Math.min(1,progress)),blend=t*t*t*(t*(t*6-15)+10);
  const arc=Math.sin(Math.PI*t)**2;
  return {blend,lift:reducedMotion?0:arc*3.2,pullback:reducedMotion?0:arc*3.8,done:t>=1};
}
