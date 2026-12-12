import {Ut as Geometry,St as Attribute} from './vendor/three.js';
import {geometry} from './geometry-utils.js';

// Index the source bucket in the two upholstery cutting planes. Coordinates
// and normals are interpolated on its real triangles, including the thigh rise.
function surfaceSampler(source,seat,back) {
  const p=source.attributes.position,n=source.attributes.normal;
  const vAxis=back?1:2,depthAxis=back?2:1,bins=new Map(),step=.045;
  const key=(a,b)=>a*256+b;
  for(let i=0;i<seat.indices.length;i+=3){
    const ids=seat.indices.slice(i,i+3);
    const xs=ids.map(id=>p.getX(id)),vs=ids.map(id=>p.getComponent(id,vAxis));
    const [x0,x1,x2]=xs,[v0,v1,v2]=vs;
    const determinant=(v1-v2)*(x0-x2)+(x2-x1)*(v0-v2);
    if(Math.abs(determinant)<1e-9)continue;
    const triangle={ids,x0,x1,x2,v0,v1,v2,determinant};
    for(let a=Math.floor(Math.min(...xs)/step);a<=Math.floor(Math.max(...xs)/step);a++)
      for(let b=Math.floor(Math.min(...vs)/step);b<=Math.floor(Math.max(...vs)/step);b++){
        const index=key(a,b);if(!bins.has(index))bins.set(index,[]);
        bins.get(index).push(triangle);
      }
  }
  return (x,v)=>{
    let best=-Infinity,hit;
    for(const tri of bins.get(key(Math.floor(x/step),Math.floor(v/step)))||[]){
      const {ids,x0,x1,x2,v0,v1,v2,determinant}=tri;
      const a=((v1-v2)*(x-x2)+(x2-x1)*(v-v2))/determinant;
      const b=((v2-v0)*(x-x2)+(x0-x2)*(v-v2))/determinant,c=1-a-b;
      if(Math.min(a,b,c)<-1e-6)continue;
      const depth=a*p.getComponent(ids[0],depthAxis)+b*p.getComponent(ids[1],depthAxis)+c*p.getComponent(ids[2],depthAxis);
      if(depth<=best||(!back&&depth>.49))continue;
      const normal=[0,1,2].map(k=>a*n.getComponent(ids[0],k)+b*n.getComponent(ids[1],k)+c*n.getComponent(ids[2],k));
      if(normal[depthAxis]<.08)continue;
      const length=Math.hypot(...normal);best=depth;
      hit={point:back?[x,v,depth]:[x,depth,v],normal:normal.map(value=>value/length)};
    }
    return hit;
  };
}

export function fitSeatPanels({scan,seat,add,line,seatInsert,stitch,dark}){
  const sx=(seat.min[0]+seat.max[0])/2;
  for(const back of [true,false]){
    const sample=surfaceSampler(scan.geometry,seat,back);
    const pleats=back?5:4,rows=pleats*5,cols=12,positions=[],uv=[],indices=[],valid=[];
    function panelPoint(u,t){
      const edge=Math.abs(u),waist=back?.109+.021*Math.sin(Math.PI*t):.137+.012*Math.sin(Math.PI*t);
      const quarter=Math.min(1,Math.min(t,1-t)*12);
      const width=waist*(.78+.22*Math.sqrt(1-(1-quarter)**2));
      const bow=(1-edge**1.2)*(back?-.027:.021)*Math.sin(t*Math.PI)**.55;
      const v=(back?.459+.373*t:-.104+.294*t)+bow;
      const hit=sample(sx+u*width,v);if(!hit)return null;
      const border=Math.min(1,(1-edge)*6,t*25,(1-t)*25);
      // Shallow chevron channels turn back into the original side bolsters.
      const flute=Math.abs(Math.sin(t*Math.PI*pleats))**.5;
      const d=.0018+border*(.002+flute*(back?.008:.007));
      return hit.point.map((value,k)=>value+hit.normal[k]*d);
    }
    for(let row=0;row<=rows;row++)for(let col=0;col<=cols;col++){
      const u=col/cols*2-1,t=row/rows,point=panelPoint(u,t);
      positions.push(...(point||[sx,.4,-.12]));valid.push(!!point);
      uv.push(u*.13/.075,t*(back?.373:.294)/.075);
    }
    for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
      const a=row*(cols+1)+col,b=a+cols+1;
      if([a,a+1,b,b+1].every(i=>valid[i]))indices.push(...(back?[a,a+1,b,b,a+1,b+1]:[a,b,a+1,b,b+1,a+1]));
    }
    const g=new Geometry();g.setAttribute('position',new Attribute(positions,3));g.setAttribute('uv',new Attribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
    add(back?'Perforated_seat_back_center':'Perforated_source_fitted_seat_cushion',g,seatInsert);
    for(const side of [-1,1]){
      const edge=Array.from({length:rows+1},(_,i)=>panelPoint(side,i/rows)).filter(Boolean);
      line('Inset_seat_welt',edge,.0015,dark);
    }
    // A stitch is a short ribbon taken directly from the first triangle
    // after the crease. Its endpoints cannot bridge over a curved valley.
    const thread=[],faces=[];
    for(let i=1;i<pleats;i++)for(let col=0;col<cols;col++){
      const a=i*5*(cols+1)+col,b=a+cols+1;
      if(!valid[a]||!valid[a+1]||!valid[b])continue;
      for(let j=0;j<3;j++){
        const start=thread.length/3;
        for(const [along,across] of [[0,0],[.19,0],[0,.074],[.19,.074]]){
          const u=.025+j/3+along;
          for(let k=0;k<3;k++){
            thread.push(positions[3*a+k]*(1-u-across)+positions[3*(a+1)+k]*u+
              positions[3*b+k]*across+(k===(back?2:1)?.00035:0));
          }
        }
        faces.push(start,start+1,start+2,start+2,start+1,start+3);
      }
    }
    add('Recessed_flute_seam',geometry(thread,back?faces:faces.reverse()),stitch);
  }
  const head=surfaceSampler(scan.geometry,seat,true);
  for(const side of [-1,1]){
    const seam=[];
    for(let i=0;i<=20;i++){
      const t=i/20,y=.887+.138*t;
      const h=head(sx+side*(.078-.015*t+.006*Math.sin(t*Math.PI)),y);
      if(h)seam.push(h.point.map((value,k)=>value+h.normal[k]*.0015));
    }
    line('French_seam_at_headrest',seam,.0008,stitch);
  }
}

export function fitSeatHardware({side,add,box,cylinder,line,alcantara,dark,satin,stitch}){
  // Folded webbing parks against the outer seat shoulder. A ribbon retains
  // its broad woven face as it twists through the shoulder guide.
  const path=[[.653,.85,-.265],[.648,.816,-.261],[.633,.686,-.222],[.626,.55,-.173],[.618,.403,-.11],[.608,.316,-.081]];
  const positions=[],uv=[],indices=[];
  path.forEach(([x,y,z],i)=>{
    const twist=.4+i*.13,dx=.020*Math.cos(twist),dz=.020*Math.sin(twist);
    positions.push(side*(x-dx),y,z-dz,side*(x+dx),y,z+dz);uv.push(0,i*1.3,1,i*1.3);
    if(i){const j=2*i;indices.push(j-2,j,j-1,j-1,j,j+1);}
  });
  const web=new Geometry();web.setAttribute('position',new Attribute(positions,3));web.setAttribute('uv',new Attribute(uv,2));web.setIndex(indices);web.computeVertexNormals();
  add('Parked_three_point_belt',web,alcantara);
  box('Belt_guide_mount',[.060,.038,.027],dark,[side*.651,.851,-.271],.006);
  line('Belt_guide_slot',[[side*.626,.849,-.248],[side*.628,.862,-.246],[side*.674,.862,-.243],[side*.676,.849,-.246]],.0025,satin);
  const x=side*.173;
  box('Belt_anchor_stalk',[.024,.133,.026],dark,[side*.157,.366,-.05],.004,undefined,[0,0,-side*.24]);
  box('Latch_receiver',[.031,.047,.041],dark,[x,.445,-.05],.006);
  box('Latch_release_tab',[.022,.005,.016],satin,[x,.469,-.046],.0015);
  cylinder('Seat_recline_hinge',.027,.009,satin,[side*.621,.375,-.13],'x',undefined,20);
  cylinder('Hinge_recess',.021,.010,dark,[side*.623,.375,-.13],'x',undefined,20);
}
