/** Independent modelling studies. These are not imported by the portfolio. */
export const DESIGNS = {
  jesko: {
    id: 'jesko-study-v2', name: 'Jesko Absolut', subtitle: 'SURFACE REBUILD / PEARL SILVER',
    description: 'A cleaner long-tail study, continuous canopy and a fully enclosed carbon cockpit.',
    paint: '#c8ced0', accent: '#8ab8af', stitch: '#acb6b1', leather: '#252b2d',
    front: 2.42, rear: -2.55, frontAxle: 1.36, rearAxle: -1.36,
    wheelY: .375, frontRadius: .355, rearRadius: .375, frontTrack: .885, rearTrack: .915,
    cabinRear: -1.06, cabinFront: 1.01, cabinShift: 0, roofStart: -.72, roofEnd: .18,
    wheelStyle: 'split', fins: true, paintRoughness: .26,
    width: [[-2.55,.81],[-2.2,.96],[-1.36,1.035],[-.55,.98],[.12,.96],[.8,1.00],[1.36,1.02],[1.95,.94],[2.42,.74]],
    center: [[-2.55,.68],[-1.95,.77],[-1.1,.79],[-.3,.74],[.45,.72],[.95,.68],[1.36,.63],[1.9,.49],[2.42,.29]],
    shoulder: [[-2.55,.69],[-2.0,.76],[-1.65,.85],[-1.36,.86],[-.95,.83],[-.55,.76],[.3,.73],[.85,.73],[1.12,.815],[1.36,.825],[1.62,.78],[1.95,.60],[2.42,.32]],
    canopyWidth: [[-1.06,.56],[-.7,.695],[-.15,.72],[.38,.69],[.75,.62],[1.01,.53]],
    lift: [[-1.06,0],[-.86,.24],[-.60,.405],[-.18,.485],[.18,.46],[.56,.265],[1.01,0]],
  },
  nocturne: {
    id: 'nova-nocturne-gt', name: 'NOCTURNE GT', subtitle: 'NOVA ORIGINAL / OBSIDIAN BLACK',
    description: 'Long bonnet, rear-set fastback, satin titanium wheels and a restrained amber light signature.',
    paint: '#101319', accent: '#c58b48', stitch: '#b68d61', leather: '#292321',
    front: 2.53, rear: -2.42, frontAxle: 1.40, rearAxle: -1.39,
    wheelY: .385, frontRadius: .365, rearRadius: .385, frontTrack: .90, rearTrack: .925,
    cabinRear: -1.40, cabinFront: .70, cabinShift: -.30, roofStart: -1.00, roofEnd: -.12,
    wheelStyle: 'turbine', fins: false, paintRoughness: .30,
    width: [[-2.42,.86],[-2.1,.99],[-1.39,1.06],[-.6,1.0],[0,.955],[.7,.99],[1.4,1.035],[2.0,.98],[2.53,.83]],
    center: [[-2.42,.66],[-1.9,.76],[-1.3,.81],[-.5,.76],[.1,.73],[.7,.71],[1.4,.675],[2.0,.54],[2.53,.34]],
    shoulder: [[-2.42,.68],[-1.95,.78],[-1.65,.87],[-1.39,.89],[-1.05,.86],[-.65,.78],[.15,.74],[.82,.76],[1.15,.83],[1.4,.85],[1.65,.81],[2.0,.66],[2.53,.38]],
    canopyWidth: [[-1.4,.49],[-1.0,.67],[-.5,.72],[0,.69],[.40,.60],[.70,.50]],
    lift: [[-1.4,0],[-1.15,.24],[-.9,.40],[-.5,.49],[-.12,.46],[.25,.27],[.70,0]],
  },
};

export const clamp = (x,a=0,b=1) => Math.max(a,Math.min(b,x));
export const mix = (a,b,t) => a+(b-a)*t;
export const smooth = x => {const t=clamp(x);return t*t*t*(t*(t*6-15)+10);};

/** Keep mirrored pillar strips on the canopy, including their final deck join. */
export function pillarAngle(u,v,halfWidth=.0275) {
  const center=mix(.76,Math.PI/2,u);
  return mix(center-halfWidth,Math.min(Math.PI/2,center+halfWidth),v);
}

/** A smooth plan-view sweep; its Jacobian also transports authored normals. */
export function noseSweep(d,x,z) {
  const span=.72,bow=d.fins?.18:.23,w=d.width.at(-1)[1];
  const t=clamp((z-d.front+span)/span),blend=smooth(t);
  return {offset:bow*(x/w)**2*blend,dx:2*bow*x/(w*w)*blend,
    dz:bow*(x/w)**2*30*t*t*(t-1)**2/span};
}

/** Shape-preserving cubic Hermite interpolation; shared z, never per-column arc length. */
export function profile(knots, x) {
  if(x<=knots[0][0])return knots[0][1];
  if(x>=knots.at(-1)[0])return knots.at(-1)[1];
  const delta=i=>(knots[i+1][1]-knots[i][1])/(knots[i+1][0]-knots[i][0]);
  const slope=i=>{
    if(i===0)return delta(0);
    if(i===knots.length-1)return delta(i-1);
    const a=delta(i-1),b=delta(i);
    if(a*b<=0)return 0;
    const h0=knots[i][0]-knots[i-1][0],h1=knots[i+1][0]-knots[i][0];
    const w0=2*h1+h0,w1=h1+2*h0;
    return (w0+w1)/(w0/a+w1/b);
  };
  let i=0;while(x>knots[i+1][0])i++;
  const [a,ya]=knots[i],[b,yb]=knots[i+1],h=b-a,t=(x-a)/h;
  return (2*t**3-3*t*t+1)*ya+(t**3-2*t*t+t)*h*slope(i)+(-2*t**3+3*t*t)*yb+(t**3-t*t)*h*slope(i+1);
}

export function surfaceFunctions(d) {
  const width=z=>profile(d.width,z);
  const center=z=>profile(d.center,z);
  const shoulder=z=>profile(d.shoulder,z);
  const canopyWidth=z=>profile(d.canopyWidth,clamp(z,d.cabinRear,d.cabinFront));
  const height=(x,z)=>{
    const u=clamp(Math.abs(x)/(width(z)-.042));
    return mix(center(z),shoulder(z),smooth(u));
  };
  const canopy=(q,z)=>{
    const x=canopyWidth(z)*Math.sin(q);
    return [x,height(x,z)+profile(d.lift,z)*Math.pow(Math.max(0,Math.cos(q)),.78),z];
  };
  const arch=z=>{
    for(const [axle,r,cy]of [[d.frontAxle,d.frontRadius+.036,d.frontRadius],[d.rearAxle,d.rearRadius+.036,d.rearRadius]]) {
      const dz=z-axle;
      if(Math.abs(dz)<r)return cy+Math.sqrt(r*r-dz*dz);
    }
    return .15;
  };
  const endCap=(u,v,z,bulge=0)=>{
    const w=width(z),topX=mix(-w,w,u),outer=Math.max(0,Math.abs(topX)-(w-.042));
    const topY=outer>0?shoulder(z)-.042+Math.sqrt(Math.max(0,.042**2-outer**2)):height(topX,z);
    const inset=.035*v*v*(3-2*v),x=mix(-w+inset,w-inset,u);
    return[x,mix(topY,.15,v),z+bulge*Math.sin(v*Math.PI)*Math.sin(u*Math.PI)**2];
  };
  return {width,center,shoulder,height,canopyWidth,canopy,arch,endCap};
}
