import {St as Attribute} from './vendor/three.js';
import {geometry} from './geometry-utils.js';
import {shell} from './jesko-coachwork.js';

// The wheel plane passes through the original shield backing. All profiles
// below are in metres relative to that plane. Negative z faces the driver.
export const wheelOrigin=[.4069,.768,.414];
export const wheelTilt=.236;
const mountAngle=[wheelTilt,0,0];
const toCabin=(x,y,z)=>[wheelOrigin[0]+x,wheelOrigin[1]+y*Math.cos(wheelTilt)-z*Math.sin(wheelTilt),
  wheelOrigin[2]+y*Math.sin(wheelTilt)+z*Math.cos(wheelTilt)];

// A continuous, flat-bottomed hoop. Tangents control the rolled corners;
// the palm swell is formed in cross section, independent of the silhouette.
function halfRim(){
  const stations=[];
  function span(start,a,b,end,steps,finish){
    for(let i=0;i<=steps;i++){
      if(stations.length&&i===0)continue;
      const t=i/steps,s=1-t;
      const [x,y]=start.map((v,k)=>s*s*s*v+3*s*s*t*a[k]+3*s*t*t*b[k]+t*t*t*end[k]);
      stations.push({x,y,finish});
    }
  }
  span([0,.141],[.002,.141],[.003,.141],[.005,.141],1,'index');
  span([.005,.141],[.05,.141],[.088,.126],[.113,.101],10,'twill');
  span([.113,.101],[.114,.100],[.115,.099],[.116,.098],1,'joint');
  span([.116,.098],[.143,.071],[.158,.041],[.158,0],12,'grip');
  span([.158,0],[.158,-.045],[.15,-.081],[.13,-.106],11,'grip');
  span([.13,-.106],[.129,-.107],[.128,-.108],[.127,-.109],1,'joint');
  span([.127,-.109],[.101,-.141],[.079,-.14],[0,-.14],12,'twill');
  return stations;
}

function fitRim({addWheel,grip,carbon,satin,stitch}){
  const half=halfRim(),stations=[...half];
  for(let i=half.length-2;i>=0;i--)stations.push({...half[i],x:-half[i].x,finish:half[i+1].finish});
  const sides=12,positions=[],uv=[],faces={twill:[],index:[],grip:[],joint:[]};
  let length=0;
  for(const [i,{x,y,finish}] of stations.entries()){
    const prev=stations[i-1]||stations.at(-2),next=stations[i+1]||stations[1];
    if(i)length+=Math.hypot(x-prev.x,y-prev.y);
    const dx=next.x-prev.x,dy=next.y-prev.y,d=Math.hypot(dx,dy);
    const palm=Math.exp(-(((Math.abs(x)-.157)/.028)**2));
    const thumb=palm*Math.exp(-(((y-.046)/.021)**2));
    for(let j=0;j<=sides;j++){
      const angle=2*Math.PI*j/sides,c=Math.cos(angle),s=Math.sin(angle);
      const r=.0124+.003*palm+.012*thumb*Math.max(0,-c);
      const depth=.014+.005*palm+.003*thumb;
      positions.push(x-dy/d*c*r,y+dx/d*c*r,.002-s*depth-.004*thumb);
      const across=angle*.015;
      uv.push(length,across);
      if(!i||!j)continue;
      const b=i*(sides+1)+j,a=b-sides-1;
      faces[finish].push(a-1,b-1,a,a,b-1,b);
    }
  }
  // Keep the normals continuous at the material cuts. Each mesh uses
  // the same swept cross sections, with its own metric texture scale.
  const skin=geometry(positions,Object.values(faces).flat());
  const normals=skin.attributes.normal;
  for(let i=0;i<stations.length;i++){
    const a=i*(sides+1),b=a+sides;
    for(let axis=0;axis<3;axis++){
      const n=(normals.getComponent(a,axis)+normals.getComponent(b,axis))*.5;
      normals.setComponent(a,axis,n);normals.setComponent(b,axis,n);
    }
  }
  for(const [key,name,mat] of [['twill','Carbon_rim_laminate',carbon],['grip','Perforated_thumb_grips',grip],
    ['joint','Inlaid_grip_ferrules',satin],['index','Steering_centre_index',stitch]]){
    const g=skin.clone();g.setIndex(faces[key]);
    const coords=[];
    for(let i=0;i<uv.length;i+=2){
      const u=uv[i],v=uv[i+1];
      if(mat===carbon)coords.push((u*.94-v*.34)/.094,(u*.34+v*.94)/.094);
      else coords.push(u/.112,v/.112);
    }
    g.setAttribute('uv',new Attribute(coords,2));g.userData.laminatedUV=true;
    addWheel(name,g,mat,wheelOrigin,mountAngle);
  }
  // Two short slanted stitches per leather segment. Their barycentric
  // coordinates remain on the folded inside edge as the grip changes width.
  const thread=[],index=[];
  for(let i=1;i<stations.length;i++){
    if(stations[i].finish!=='grip')continue;
    const a=(i-1)*(sides+1)+4,b=a+sides+1;
    for(const at of [.08,.56]){
      const k=thread.length/3;
      for(const [u,v] of [[at,-.125],[at,.01],[at+.34,.035],[at+.34,.17]]){
        for(let axis=0;axis<3;axis++){
          const edge=id=>positions[id*3+axis]*(1-Math.abs(v))+positions[(id+Math.sign(v))*3+axis]*Math.abs(v);
          thread.push(edge(a)*(1-u)+edge(b)*u-(axis===2?.00065:0));
        }
      }
      index.push(k,k+2,k+1,k+1,k+2,k+3);
    }
  }
  addWheel('Rim_saddle_stitches',geometry(thread,index),stitch,wheelOrigin,mountAngle);
  skin.dispose();
}

export function fitJeskoWheel(parts){
  const {add,addWheel,carbon,satin,dark,black,grip,print}=parts;
  fitRim(parts);
  function turn(name,profile,material,cap=false,segments=44){
    const g=shell(profile.map(([r,z])=>[r*2,r*2,z]),{segments,cap,exponent:1});
    if(material===black){
      const p=g.attributes.position,uv=g.attributes.uv;
      for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/.046,p.getY(i)/.046);
    }
    addWheel(name,g,material,wheelOrigin,mountAngle);
  }
  turn('Hub_carbon_barrel',[[.042,.073],[.060,.045],[.066,.019],[.066,.004],[.065,-.003]],carbon);
  turn('Hub_machined_annulus',[[.065,-.003],[.063,-.005],[.060,-.0055],[.059,-.003]],satin);
  turn('Hub_shadow_reveal',[[.059,-.003],[.056,-.002],[.054,-.004]],dark);
  turn('Horn_pad_binding',[[.054,-.004],[.0525,-.0045]],satin);
  turn('Steering_padded_boss',[[.0525,-.0045],[.050,-.005],[.045,-.0055],[.034,-.004],[.024,0]],black,true);
  // The lower bridge is open beneath the airbag, as on the two-spoke Jesko.
  function part(name,profile,mat,x,y,z,mount=addWheel,segments=16){
    const g=shell(profile,{segments,cap:true});
    mount(name,g,mat,toCabin(x,y,z),mountAngle);
  }
  const label=(text,w,h,x,y,z,mount=addWheel)=>print(text,w,h,toCabin(x,y,z),wheelTilt,mount);
  label('AIRBAG',.036,.011,0,-.038,-.0057);
  part('Rim_heel_recess',[[.092,.022,.008],[.086,.019,-.006],[.076,.015,-.009]],dark,0,-.138,-.005);
  label('JESKO',.058,.014,0,-.138,-.0145);
  for(const side of [-1,1]){
    // Each spoke is a tapered structural wing flowing into the hand rest.
    const x=side*.104;
    part('Forged_spoke_wing',[[.117,.049,.036,0],[.119,.065,.018,0],
      [.113,.064,.006,.002],[.106,.055,.001,.002]],carbon,x,.001,.002);
    part('Control_pod_bezel',[[.078,.052,.006],[.074,.048,-.002],[.071,.045,-.003]],satin,x,.005,.002);
    part('Recessed_spoke_panel',[[.071,.045,0],[.068,.043,-.002]],dark,x,.005,-.001);
    part('Scroll_wheel_well',[[.036,.018,.001],[.034,.016,-.001]],carbon,x,.013,-.003);
    part('Alloy_thumb_drum',[[.028,.013,.002],[.026,.012,-.003],[.024,.008,-.005]],satin,x,.013,-.004);
    for(let k=-3;k<=3;k++){
      part('Thumb_drum_knurl',[[.001,.008,0],[.0008,.006,-.0006]],dark,x+k*.003,.013,-.009,addWheel,6);
    }
    label('−',.024,.016,x+.025,.013,-.0036);
    label('+',.024,.016,x-.025,.013,-.0036);
    part('Lower_thumb_key',[[.049,.016,.001],[.046,.014,-.002]],black,x,-.005,-.003);
    label(side<0?'OK':'MODE',.039,.014,x,-.005,-.0056);
    // Fixed shift blades stop short of the rim, and stay on the column
    // when the wheel turns. The neck attaches to the rear of the barrel.
    part('Paddle_support',[[.094,.016,.009],[.096,.020,-.004]],dark,side*.077,.005,.072,add,10);
    part('Paddle_titanium_face',[[.022,.125,.006],[.024,.131,0],[.020,.129,-.004]],satin,side*.122,.029,.063,add);
    part('Paddle_carbon_inset',[[.017,.122,0],[.016,.118,-.002]],carbon,side*.122,.029,.059,add);
    label(side<0?'+':'−',.026,.02,side*.122,.076,.0565,add);
  }
}
