import {St as Attribute,z as Vector3} from './vendor/three.js';
import {geometry} from './geometry-utils.js';

// The supplied roof has two skins in the same draw. Only the inward skin
// crosses the seat tops. Select its downward-facing triangles in car space,
// keeping the exterior, glass, pillars and original vertex buffers intact.
export function innerCeilingFaces(body){
  const {position,normal}=body.geometry.attributes;
  const selected=new Uint8Array(position.count),v=new Vector3();
  for(let i=0;i<position.count;i++){
    v.fromBufferAttribute(position,i).applyMatrix4(body.matrixWorld);
    if(Math.abs(v.x)>.57||v.y<1.02||v.y>1.11||v.z<-.36||v.z>.725)continue;
    selected[i]=v.fromBufferAttribute(normal,i).transformDirection(body.matrixWorld).y<-.90;
  }
  return (a,b,c)=>selected[a]&&selected[b]&&selected[c];
}

// Measured half-widths of the side glass and wraparound windscreen.
// z, half-width, window seal height, central spine height, vault rise.
const sections=[
  [-.319,.552,1.016,1.124,.018],
  [-.291,.558,1.020,1.126,.017],
  [-.241,.563,1.021,1.123,.015],
  [-.162,.564,1.021,1.125,.016],
  [-.075,.562,1.023,1.125,.017],
  [ .010,.559,1.031,1.124,.018],
  [ .103,.554,1.040,1.121,.020],
  [ .186,.550,1.045,1.117,.021],
  [ .258,.543,1.046,1.110,.022],
  [ .339,.533,1.043,1.098,.024],
  [ .396,.521,1.043,1.093,.024],
  [ .446,.504,1.049,1.091,.022],
  [ .490,.484,1.053,1.089,.019],
  [ .528,.461,1.056,1.087,.016],
  [ .560,.437,1.058,1.085,.014],
  [ .588,.409,1.060,1.083,.012],
  [ .614,.378,1.061,1.081,.010],
  [ .638,.346,1.062,1.079,.008],
  [ .660,.311,1.063,1.078,.006],
  [ .691,.230,1.065,1.075,.003],
  [ .713,.146,1.066,1.072,.001],
  [ .721,.057,1.067,1.069,0],
];
const fractions=[0,.18,.36,.51,.63,.72,.80,.86,.90,.93,.947,.964,.982,1];
const width=fractions.length;

function sectionPoint(side,[z,w,edge,center,rise],u){
  // Two shallow recesses above the occupants, blending to one front arch.
  const y=center+rise*Math.sin(Math.PI*u)**2-(center-edge)*u**6;
  const roll=Math.min(1,w/.36);
  const lip=u===1?.011:u===.982?.001:u===.964?-.004:u===.947?-.003:0;
  return [side*u*w,y+lip*roll,z];
}

function sheet(add,name,points,faces,mat,side,parent,wall=false){
  const g=geometry(points,side>0?faces:faces.reverse()),uv=[];
  for(let i=0;i<points.length;i+=3){
    const x=points[i],y=points[i+1],z=points[i+2];
    if(wall)uv.push(x/.082,y/.082);
    else uv.push((Math.abs(x)-y*.48)/.082,z/.082);
  }
  g.setAttribute('uv',new Attribute(uv,2));
  add(name,g,mat,[0,0,0],[0,0,0],parent);
}

function fitPillar({add,side,black,alcantara,canopy}){
  // Y, inner face X and the two glass rebates along Z. Widen the upper
  // end into the roof rail instead of terminating in a square corner.
  const profile=[
    [1.068,.518,.135,.421],[1.050,.540,.151,.412],
    [1.044,.548,.193,.402],[1.037,.558,.238,.392],
    [1.023,.575,.290,.382],[1.012,.591,.317,.382],
    [1.000,.601,.335,.386],[.98,.623,.356,.406],
    [.94,.663,.391,.444],[.90,.699,.426,.486],
    [.86,.728,.451,.526],[.826,.738,.461,.554],
  ];
  const points=[],face=[],edge=[];
  for(const [i,[y,x,start,end]] of profile.entries()){
    for(const [j,[t,dx]] of [[0,.018],[.08,.005],[.2,0],[.74,-.004],[.94,0],[1,.012]].entries()){
      points.push(side*(x+dx),y,start+(end-start)*t);
      if(!i||!j)continue;
      const a=i*6+j;
      (j<2||j>4?edge:face).push(a-7,a-1,a-6,a-6,a-1,a);
    }
  }
  sheet(add,'A_pillar_rolled_edges',points,edge,black,side);
  sheet(add,'A_pillar_suede',points,face,alcantara,side,canopy);
}

function fitVisor({add,side,alcantara,canopy,black}){
  // Sample the arch at both ends of each hinge section. The pad tapers
  // into the roof at the corners, clearing the overhead controls.
  const points=[],face=[],edge=[];
  for(let i=0;i<=10;i++){
    const t=i/10,x=.134+t*.307,round=Math.min(1,t*10,(1-t)*10);
    for(const [j,[v,drop]] of [[0,.001],[.04,.009],[.1,.013],[.88,.013],[.97,.007],[1,.001]].entries()){
      const z=.510-.119*t*t+(v-.5)*(.095+.044*round);
      const k=sections.findIndex(s=>s[0]>=z);
      const height=s=>sectionPoint(side,s,x/s[1])[1];
      const a=sections[k-1],b=sections[k];
      const y=height(a)+(height(b)-height(a))*(z-a[0])/(b[0]-a[0]);
      points.push(side*x,y-drop*(.28+.72*round),z);
      if(!i||!j)continue;
      const p=i*6+j;
      (j===1||j===5?edge:face).push(p-7,p-1,p-6,p-6,p-1,p);
    }
  }
  sheet(add,'Headliner_folded_visor',points,face,alcantara,side,canopy);
  sheet(add,'Visor_shadow_return',points,edge,black,side);
}

export function fitHeadliner({add,canopy,alcantara,dark,black,stitch}){
  for(const side of [-1,1]){
    fitPillar({add,side,black,alcantara,canopy});
    fitVisor({add,side,black,alcantara,canopy});
    const points=[],lining=[],welt=[],rail=[],seal=[];
    for(const [i,section] of sections.entries()){
      for(const [j,u] of fractions.entries()){
        points.push(...sectionPoint(side,section,u));
        if(!i||!j)continue;
        const a=i*width+j,b=a-width;
        const faces=j<=9?lining:j===10?welt:j<=12?rail:seal;
        faces.push(b-1,b,a-1,a-1,b,a);
      }
    }
    sheet(add,'Continuous_molded_headliner',points,lining,alcantara,side,canopy);
    sheet(add,'Inset_roof_channel',points,welt,dark,side);
    sheet(add,'Rolled_roof_rail',points,rail,black,side);
    sheet(add,'Upper_glass_seal',points,seal,dark,side);

    // Turn the rear edge down behind the seat shells. The upper seam is
    // shared with the ceiling, and the lower panel closes against the tub.
    const wall=[],back=[],reveal=[];
    for(const [j,u] of fractions.entries()){
      const [x,y,z]=sectionPoint(side,sections[0],u);
      wall.push(x,y,z,x,y-.005,-.321,x,y-.010,-.322,
        side*u*.574,.979-.036*u*u,-.317,side*u*.584,.301,-.309);
      if(j)for(let k=1;k<=4;k++){
        const a=j*5+k;
        (k===2?reveal:back).push(a-6,a-5,a-1,a-1,a-5,a);
      }
    }
    sheet(add,'Sculpted_rear_bulkhead',wall,back,alcantara,side,canopy,true);
    sheet(add,'Rear_header_reveal',wall,reveal,black,side,undefined,true);

    // Inset stitches use the same triangle interpolation as the headliner.
    // They stay flush as the side rail curves around the top of the pillar.
    const thread=[],indices=[];
    for(let i=1;i<sections.length-2;i++){
      const a=(i-1)*width+8,b=a+width;
      const span=Math.hypot(points[3*b]-points[3*a],points[3*b+2]-points[3*a+2]);
      const count=Math.max(1,Math.round(span/.013));
      for(let k=0;k<count;k++){
        const start=thread.length/3;
        for(const [along,across] of [[.1,.74],[.1,.78],[.57,.74],[.57,.78]]){
          const t=(k+along)/count;
          for(let axis=0;axis<3;axis++){
            const at=index=>points[index*3+axis];
            const v=t+across<=1
              ?at(a)*(1-t-across)+at(a+1)*across+at(b)*t
              :at(a+1)*(1-t)+at(b)*(1-across)+at(b+1)*(t+across-1);
            thread.push(v-(axis===1?.00038:0));
          }
        }
        indices.push(start,start+1,start+2,start+2,start+1,start+3);
      }
    }
    add('Header_pick_stitch',geometry(thread,side>0?indices:indices.reverse()),stitch);
  }
}
