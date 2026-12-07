/** Local material detail; only additive upholstery copies are smoothed/mapped. */
import {St as Attribute} from './vendor/three.js';

export function finishUpholstery(geometry,{smooth=true,tile=.055}={}){
  const p=geometry.attributes.position,n=geometry.attributes.normal;
  if(smooth){
    const weld=new Map(),old=n.array.slice();
    for(let i=0;i<p.count;i++){
      const key=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1e5)).join(',');
      let ids=weld.get(key);if(!ids)weld.set(key,ids=[]);ids.push(i);
    }
    for(const ids of weld.values())for(const i of ids){
      let x=0,y=0,z=0;
      for(const j of ids){
        if(old[i*3]*old[j*3]+old[i*3+1]*old[j*3+1]+old[i*3+2]*old[j*3+2]<.38)continue;
        x+=old[j*3];y+=old[j*3+1];z+=old[j*3+2];
      }
      const length=Math.hypot(x,y,z)||1;n.setXYZ(i,x/length,y/length,z/length);
    }
  }
  const uv=[];
  for(let i=0;i<p.count;i++){
    const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));
    if(ay>ax&&ay>az)uv.push(p.getX(i)/tile,p.getZ(i)/tile);
    else if(ax>az)uv.push(p.getZ(i)/tile,p.getY(i)/tile);
    else uv.push(p.getX(i)/tile,p.getY(i)/tile);
  }
  geometry.setAttribute('uv',new Attribute(uv,2));return geometry;
}

export function createCabinSurfaceTextures(texture){
  const repeat=tx=>{if(tx){tx.colorSpace='';tx.wrapS=tx.wrapT=1000;}return tx;};
  const grain=repeat(texture(256,256,c=>{
    c.fillStyle='#8a8a8a';c.fillRect(0,0,256,256);let seed=8917;
    for(let i=0;i<12500;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=seed%256,y=(seed>>>8)%256;
      c.fillStyle=i%3?'#999':'#686868';c.beginPath();c.ellipse(x,y,.45+(seed%5)*.13,.65,seed%7,0,Math.PI*2);c.fill();
    }
  }));
  const roughness=repeat(texture(128,128,c=>{
    c.fillStyle='#d6d6d6';c.fillRect(0,0,128,128);
    for(let y=0;y<128;y+=2)for(let x=0;x<128;x+=2){const shade=199+(Math.imul(x+41,y+73)%38);c.fillStyle=`rgb(${shade},${shade},${shade})`;c.fillRect(x,y,2,2);}
  }));
  const perforation=repeat(texture(128,128,c=>{
    c.fillStyle='#dfdfdf';c.fillRect(0,0,128,128);
    for(let y=4;y<128;y+=16)for(let x=4;x<128;x+=16){c.fillStyle='#494949';c.beginPath();c.arc(x+(y%32?8:0),y,1.8,0,Math.PI*2);c.fill();c.fillStyle='#f4f4f4';c.fillRect(x-1,y+2,3,1);}
  }));
  const weave=repeat(texture(128,128,c=>{
    c.fillStyle='#888';c.fillRect(0,0,128,128);
    for(let y=0;y<128;y+=8)for(let x=0;x<128;x+=8){
      const across=(x/8+y/8)%4<2,g=c.createLinearGradient(x,y,x+8,y+8);g.addColorStop(0,across?'#41454a':'#666b71');g.addColorStop(.55,across?'#898f95':'#45494e');g.addColorStop(1,'#35383d');c.fillStyle=g;c.fillRect(x,y,8,8);
      c.strokeStyle='#aaa6';c.lineWidth=.5;c.beginPath();if(across){c.moveTo(x+1,y);c.lineTo(x+1,y+8);}else{c.moveTo(x,y+1);c.lineTo(x+8,y+1);}c.stroke();
    }
  }));
  const brushed=repeat(texture(256,32,c=>{
    c.fillStyle='#c4c4c4';c.fillRect(0,0,256,32);
    for(let y=0;y<32;y++){const v=150+y*37%70;c.fillStyle=`rgb(${v},${v},${v})`;c.fillRect(0,y,256,1);}
  }));
  return {grain,roughness,perforation,weave,brushed};
}
