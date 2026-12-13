import {Dn as Basic,St as Attribute} from './vendor/three.js';
import {shell} from './jesko-coachwork.js';
import {geometry} from './geometry-utils.js';

// Match the supplied binnacle's centreline, front lip and depth. A single
// flat glass surface sits behind the rolled edge of the instrument hood.
export function fitInstruments({part,add,texture,materials,carbon,dark,satin}){
  const [x,y,z]=part.min;
  const width=part.max[0]-x,height=part.max[1]-y,depth=part.max[2]-z;
  const origin=[x+width/2,y+height*.54,z],tilt=[.115,0,0];
  const profile=[
    [width*.43,.044,depth,-.052],[width*.70,.096,depth*.75,-.031],
    [width*.90,.145,depth*.46,-.011],[width,.174,.054,-.003],
    [width*.99,.173,.017],[.337,.164,-.007],[.326,.155,-.010],
  ];
  // Follow the curved hood from its lower edge. Use a UV seam on the
  // underside so the cloth does not stretch over the crown.
  const hood=[],uv=[],faces=[],steps=40;
  const rounded=t=>Math.sign(t)*Math.abs(t)**.64;
  for(const [row,[w,h,depth,lift=0]] of profile.entries()){
    let length=0;
    for(let j=0;j<=steps;j++){
      const angle=Math.PI*2*(j/steps-.25);
      const u=rounded(Math.cos(angle))*w/2,v=rounded(Math.sin(angle))*h/2+lift;
      if(j)length+=Math.hypot(u-hood.at(-3),v-hood.at(-2));
      hood.push(u,v,depth);
      uv.push((length*.84-depth*.54)/.108,(depth*.84+length*.54)/.108);
      if(row&&j){
        const a=row*(steps+1)+j,b=a-steps-1;
        faces.push(b-1,a-1,a,a,b,b-1);
      }
    }
  }
  const cover=geometry(hood,faces);
  cover.setAttribute('uv',new Attribute(uv,2));
  cover.userData.laminatedUV=true;
  add('Fitted_driver_cluster_housing',cover,carbon,origin,tilt);
  const panel=(name,profile,mat,cap=false)=>add(name,shell(profile,{segments:40,exponent:.64,cap}),mat,origin,tilt);
  panel('Gauge_inner_shadow',[[.326,.155,-.010],[.316,.150,-.008],[.308,.145,-.005]],dark);
  panel('Cluster_machined_lip',[[.308,.145,-.005],[.302,.141,-.006],[.297,.138,-.003]],satin);
  const map=texture(1024,512,()=>{});
  const pixels=new Basic({name:'Luxury_Digital_driver_cluster_pixels',map,color:map?'#fff':'#111820',toneMapped:false});
  materials.add(pixels);
  panel('Fitted_driver_cluster_screen',[[.297,.138,-.003]],pixels,true);
  let lastKey='',lastAt=-Infinity,updates=0;
  function paintCluster(speed=68,rpm=3000,gear=1,now=0){
    if(!map)return;
    const key=[Math.round(speed),Math.round(rpm/100),gear].join('/');
    if(key===lastKey||now-lastAt<125)return;
    lastKey=key;lastAt=now;updates++;
    const c=map.image.getContext('2d');
    const base=c.createRadialGradient(512,230,18,512,245,440);
    base.addColorStop(0,'#19212a');base.addColorStop(.42,'#070a0f');base.addColorStop(1,'#020305');
    c.fillStyle=base;c.fillRect(0,0,1024,512);
    c.textAlign='center';c.lineCap='butt';
    const silver='#c7d2da',white='#f8f9f6',warm='#ffcc76';
    function label(word,x,y,size,ink,weight=600){
      c.fillStyle=ink;c.font=weight+' '+size+'px "Segoe UI",sans-serif';c.fillText(word,x,y);
    }
    c.save();c.translate(512,253);
    const dial=a=>Math.PI*(.821+a*1.358);
    const power=Math.min(1,Math.max(0,rpm/8500));
    function arc(radius,start,end,width,color){
      c.beginPath();c.arc(0,0,radius,dial(start),dial(end));
      c.lineWidth=width;c.strokeStyle=color;c.stroke();
    }
    arc(182,0,1,3,'#51626d');
    arc(170,0,1,10,'#242f37');
    arc(170,0,power,9,power>.88?warm:'#d8e7f1');
    arc(182,.889,1,5,'#d78952');
    arc(121,.06,.94,2,'#536570');
    for(let i=0;i<=42;i++){
      const a=i/42.5,major=i%5===0;
      arc(major?155:158,a-.0016,a+.0016,major?14:7,i>37?warm:silver);
      if(major)label(String(i/5),136*Math.cos(dial(a)),136*Math.sin(dial(a))+8,22,i>37?warm:silver);
    }
    c.save();c.rotate(dial(power));
    c.fillStyle=warm;c.beginPath();c.moveTo(112,0);c.lineTo(189,-9);c.lineTo(189,9);c.fill();
    c.restore();
    label(String(Math.round(speed)),0,24,115,white,700);
    label('KM/H',0,61,24,silver);
    c.restore();
    // Wing readouts sit above the rim spokes even at full steering lock.
    label('GEAR',220,215,26,silver);
    label(String(gear),220,303,91,warm);
    label('RPM',804,215,26,silver);
    label(String(Math.round(rpm/100)*100),804,286,49,white);
    for(const side of [-1,1]){
      c.save();c.translate(512,0);c.scale(side,1);
      c.fillStyle='#3c4a55';c.fillRect(224,325,126,3);
      c.fillStyle='#d8b686';c.fillRect(224,325,34,3);c.restore();
    }
    label('K O E N I G S E G G',512,430,19,'#98a5b1');
    const light=c.createLinearGradient(440,0,586,440);
    light.addColorStop(0,'#a2bcd02b');light.addColorStop(.44,'#8dabc307');light.addColorStop(.45,'#0000');
    c.fillStyle=light;c.fillRect(0,0,1024,512);
    map.needsUpdate=true;
  }
  paintCluster();
  return {paintCluster,get updates(){return updates;}};
}
