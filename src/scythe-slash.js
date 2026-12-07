/** Standalone Canvas2D adaptation; no Next/React, account data or remote runtime. */
import {clamp01} from './cinematic-math.js';
import {ART_SIZE,mix,rotatePoint,sampleScytheSlash,sampleTear,swingTip,tearPolygon,tearSection} from './scythe-slash-math.js';

const GLYPHS=' .:-=+*ox#%@',TILE=14;
const TONES=[[[88,88,88],[252,252,252]],[[104,38,255],[239,219,255]],[[96,72,172],[210,221,255]]];
const polygon=(ctx,points)=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();};
function line(ctx,x1,y1,x2,y2,width,color){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();}
function makeCanvas(width,height){const c=document.createElement('canvas');c.width=width;c.height=height;return c;}

// Measured 506×414 silhouette: long wrapped handle, skull joint, hooked blade.
function paintSilhouette(ctx){
  polygon(ctx,[[31,389],[44,407],[57,395],[219,89],[204,79],[53,349]]);ctx.fillStyle='#505050';ctx.fill();
  line(ctx,39,389,207,82,3.5,'#9a9a9a');line(ctx,49,395,216,90,5,'#292929');
  for(let i=0;i<12;i++)line(ctx,42+4.6*i,379-8.5*i,60+4.6*i,385-8.5*i,4.1,'#898989');
  line(ctx,30,386,51,400,5,'#cacaca');
  const blade=new Path2D('M197 86 187 51 213 58 234 37 248 45C317 12 396 27 441 56L451 72 464 79C488 112 493 149 480 176C477 130 443 92 399 83C350 61 288 71 246 92L219 113Z');
  const metal=ctx.createLinearGradient(294,36,311,114);
  for(const [p,color]of [[0,'#9e9e9e'],[.21,'#393939'],[.59,'#838383'],[.82,'#555555'],[1,'#e7e7e7']])metal.addColorStop(p,color);
  ctx.fillStyle=metal;ctx.fill(blade);ctx.strokeStyle='#a0a0a0';ctx.lineWidth=2.6;ctx.stroke(blade);
  ctx.strokeStyle='#f0f0f0';ctx.lineWidth=4;ctx.stroke(new Path2D('M226 104C279 62 355 56 399 75C446 91 475 126 480 176'));
  ctx.strokeStyle='#c4c4c4';ctx.lineWidth=1.4;ctx.stroke(new Path2D('M244 69C316 30 394 41 437 77'));
  for(const [x,y]of [[249,80],[279,68],[310,60],[347,60],[380,67],[409,78],[438,94]])line(ctx,x,y,x+8,y-11,1.7,'#4a4a4a');
  polygon(ctx,[[192,92],[200,72],[216,70],[229,83],[225,104],[207,120],[199,115]]);ctx.fillStyle='#686868';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#cfcfcf';ctx.stroke();
  polygon(ctx,[[198,84],[213,78],[223,85],[219,99],[209,100],[207,108],[197,101]]);ctx.fillStyle='#c4c4c4';ctx.fill();
  ctx.fillStyle='#181818';
  for(const eye of [[[198,88],[206,87],[206,93],[200,94]],[[211,85],[218,86],[216,92],[210,92]]]){polygon(ctx,eye);ctx.fill();}
  line(ctx,190,111,209,122,4,'#999');
}

export function createScytheSlashRenderer(canvas){
  const ctx=canvas.getContext('2d');if(!ctx)return null;
  let atlas=makeCanvas(TILE*GLYPHS.length,TILE*TONES.length);
  const ink=atlas.getContext('2d');if(!ink)return null;
  ink.font=`800 ${TILE}px monospace`;ink.textAlign='center';ink.textBaseline='middle';
  TONES.forEach(([dark,light],row)=>{
    for(let i=1;i<GLYPHS.length;i++){
      ink.fillStyle=`rgb(${dark.map((v,j)=>Math.round(mix(v,light[j],i/(GLYPHS.length-1)))).join(',')})`;
      ink.fillText(GLYPHS[i],(i+.5)*TILE,(row+.53)*TILE);
    }
  });
  let mask=makeCanvas(ART_SIZE.width,ART_SIZE.height),maskCtx=mask.getContext('2d',{willReadFrequently:true});
  if(!maskCtx){atlas.width=atlas.height=0;return null;}
  paintSilhouette(maskCtx);
  const pixels=maskCtx.getImageData(0,0,mask.width,mask.height).data;
  let levels=Uint8Array.from({length:mask.width*mask.height},(_,i)=>Math.round((pixels[i*4]*pixels[i*4+3]/65025)**.74*(GLYPHS.length-1)));
  mask.width=mask.height=0;mask=maskCtx=null;
  let disposed=false,glyphCount=0;
  function glyph(level,x,y,size,tone=0){ctx.drawImage(atlas,level*TILE,tone*TILE,TILE,TILE,x,y,size,size);glyphCount++;}
  function weapon(pose){
    const {angle,scale,center,cellSize:cell}=pose,c=Math.cos(angle),s=Math.sin(angle),hw=ART_SIZE.width/2,hh=ART_SIZE.height/2;
    const rx=(Math.abs(c*hw)+Math.abs(s*hh))*scale,ry=(Math.abs(s*hw)+Math.abs(c*hh))*scale;
    ctx.save();ctx.globalAlpha=pose.weaponAlpha;
    for(let y=Math.floor((center.y-ry)/cell)*cell;y<=center.y+ry;y+=cell){
      for(let x=Math.floor((center.x-rx)/cell)*cell;x<=center.x+rx;x+=cell){
        const dx=x+cell/2-center.x,dy=y+cell/2-center.y;
        const mx=Math.floor((dx*c+dy*s)/scale+hw),my=Math.floor((-dx*s+dy*c)/scale+hh);
        if(mx<0||my<0||mx>=ART_SIZE.width||my>=ART_SIZE.height)continue;
        const level=levels[my*ART_SIZE.width+mx];if(level)glyph(level,x,y,cell);
      }
    }
    ctx.restore();
  }
  function trail(pose){
    if(pose.trailAlpha<=0)return;
    const {swing,scale,origin,cellSize:cell}=pose,start=Math.max(0,swing-.26),points=[];
    for(let i=0;i<10;i++)points.push(swingTip(origin,scale,mix(start,swing,i/9)));
    ctx.save();
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],distance=Math.hypot(b.x-a.x,b.y-a.y);if(!distance)continue;
      const nx=(b.y-a.y)/distance,ny=(a.x-b.x)/distance;let seed=11*i;
      for(let step=0;step<distance;step+=cell*.86){
        const t=step/distance,x=mix(a.x,b.x,t),y=mix(a.y,b.y,t),noise=Math.sin(2.39996*seed++);
        const size=cell*(1.24+.27*noise);
        ctx.globalAlpha=.88*pose.trailAlpha*(.49+.51*Math.abs(noise));
        glyph(7+Math.floor(4.99*Math.abs(noise)),x-size/2,y-size/2,size,1);
        if(noise>.43){const d=cell*(1.6+.9*noise),sign=seed%2?-1:1;ctx.globalAlpha=.44*.88*pose.trailAlpha;glyph(4+seed%5,x+sign*nx*d,y+sign*ny*d,cell,1);}
      }
    }
    ctx.restore();
  }
  function tear(pose,width,height){
    const shape=sampleTear(pose.progress,width,height);if(!shape.active)return shape;
    ctx.save();ctx.translate(shape.center.x,shape.center.y);ctx.rotate(shape.angle);
    polygon(ctx,tearPolygon(shape));ctx.globalCompositeOperation='destination-out';ctx.fillStyle='#fff';ctx.fill();ctx.restore();
    if(shape.edgeAlpha<=.01)return shape;
    const cell=Math.max(5,1.25*pose.cellSize),reach=3.8*cell,epoch=Math.floor(40*pose.progress);
    const cos=Math.cos(shape.angle),sin=Math.sin(shape.angle),columns=Math.ceil(width/cell),rows=Math.ceil(height/cell);
    ctx.save();
    for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
      const x=(col+.5)*cell,y=(row+.5)*cell,dx=x-shape.center.x,dy=y-shape.center.y;
      const along=cos*dx+sin*dy,across=-sin*dx+cos*dy,t=(along-shape.start)/shape.length;
      const nearest=Math.min(shape.trace,Math.max(0,t)),endDistance=(t-nearest)*shape.length;if(Math.abs(endDistance)>reach)continue;
      const section=tearSection(shape,nearest),edge=Math.abs(across-section.center)-section.halfWidth;
      const distance=endDistance===0?edge:Math.hypot(endDistance,Math.max(0,edge));if(distance<-3.5||distance>reach)continue;
      const d=distance<0?-1.8*distance:distance;
      const hash=((Math.imul(col+47,2654435761)^Math.imul(row+83,1597334677))>>>0)/4294967295;
      const flicker=((Math.imul(col+19+3*epoch,2654435761)^Math.imul(row+61+5*epoch,1597334677))>>>0)/4294967295;
      const core=Math.exp(-1.45*(d/(.9*cell))**2);let scatter=0;
      if(d>.6*cell){const spread=1-rampEdge(d,.6*cell,reach);if(spread<.65&&hash<.44){if(core<.2)continue;}else scatter=spread*(.32+.68*hash);}
      const alpha=Math.max(core,.85*scatter)*shape.edgeAlpha*(.82+.24*flicker);if(alpha<.14)continue;
      ctx.globalAlpha=clamp01(alpha);glyph(Math.min(GLYPHS.length-1,Math.max(1,Math.floor(alpha*(GLYPHS.length-1)))),x-cell/2,y-cell/2,cell,core>.56?0:core>.28?1:2);
    }
    ctx.restore();return shape;
  }
  return {
    render(progress,width,height,seconds=0,dpr=1){
      if(disposed)return null;
      glyphCount=0;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
      ctx.clearRect(0,0,width,height);ctx.fillStyle='#000';ctx.fillRect(0,0,width,height);
      const pose=sampleScytheSlash(progress,width,height,seconds);
      trail(pose);const opening=tear(pose,width,height);if(pose.weaponAlpha>0)weapon(pose);
      return {pose,tear:opening,glyphCount};
    },
    dispose(){if(disposed)return;disposed=true;atlas.width=atlas.height=0;atlas=levels=null;canvas.width=canvas.height=1;},
  };
}
function rampEdge(value,a,b){const t=clamp01((value-a)/(b-a));return t*t*(3-2*t);}
