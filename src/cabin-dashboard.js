/** A continuous source-fitted dashboard, not extra tablets and floating knobs. */
import {zt as Group,St as Attribute,Dn as Basic,Pt as Standard} from './vendor/three.js';
import {extractInteriorSurface,sampleCabinFront,fitRoundedSurfaceGraphic,clipInteriorSurface} from './cabin-fit.js';
import {finishUpholstery} from './cabin-surfaces.js';
import {extrudePolygon,geometry} from './geometry-utils.js';
import {shell as roundedShell,fitRearPanel} from './jesko-coachwork.js';

export function createCabinDashboard({scan,add,texture,materials,mats}){
  const {black,alcantara,carbon,satin,dark,leather}=mats;
  const sourceShell=scan.parts.find(p=>p.min[0]<-.9&&p.max[0]>.9&&p.min[2]<-.4),shell={...sourceShell,indices:[]};
  const sourcePositions=scan.geometry.attributes.position;
  for(let i=0;i<sourceShell.indices.length;i+=3){
    const ids=sourceShell.indices.slice(i,i+3);
    // Include faces straddling the cowl cut. clipInteriorSurface divides
    // those triangles at the boundary so the adjacent skins meet exactly.
    if(ids.every(id=>sourcePositions.getZ(id)>.42)&&ids.some(id=>sourcePositions.getZ(id)<1.1)
      &&Math.max(...ids.map(id=>sourcePositions.getY(id)))>.64&&Math.min(...ids.map(id=>sourcePositions.getY(id)))<.92)shell.indices.push(...ids);
  }
  const point=(x,y)=>{
    const s=sampleCabinFront(scan.geometry,shell,x,y);
    return s&&[s.point[0],s.point[1],s.point[2]-.0008];
  };
  function dashboardBand(name,y0,y1,material,x0=-.718,x1=.718,source=shell,z0=.42,z1=1.1,xSlopes){
    const g=clipInteriorSurface(scan.geometry,source,{min:[x0,y0,z0],max:[x1,y1,z1],offset:.0012,xSlopes});
    finishUpholstery(g,{tile:.04});
    // Unwrap the fascia continuously around its nose. Dominant-axis UVs
    // otherwise change grain direction halfway across the gently curved pad.
    const p=g.attributes.position,uv=g.attributes.uv;
    const repeat=material===carbon?.14:.04;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)/repeat,v=(p.getY(i)+p.getZ(i))/repeat;
      if(material===carbon)uv.setXY(i,.891*x-.454*v,.454*x+.891*v);
      else uv.setXY(i,x,v);
    }
    if(material===carbon)g.userData.laminatedUV=true;
    add(name,g,material);
  }
  dashboardBand('Fitted_upper_padded_dashboard',.737,.812,alcantara);
  // Narrow the centre weave from the twin vents towards the windshield.
  const intercept=.315,slope=.244;
  dashboardBand('Carbon_vent_saddle',.812,.915,carbon,-intercept,intercept,shell,.42,1.1,[slope,-slope]);
  dashboardBand('Passenger_suede_top',.812,.915,alcantara,-.718,-intercept,shell,.42,1.1,[0,slope]);
  dashboardBand('Driver_suede_top',.812,.915,alcantara,intercept,.718,shell,.42,1.1,[-slope,0]);
  // The visible rear edge of the cowl belongs to the same source part but
  // sits past the old fascia crop. Wrap it in the same finish under the glass.
  dashboardBand('Windshield_cowl_suede',.733,.91,alcantara,-.66,.66,sourceShell,1.1,1.353);
  const seal=scan.parts.find(p=>p.min[1]>.74&&p.max[1]>1.08&&p.min[0]<-.75&&p.max[0]>.75&&p.max[2]>1.45);
  if(seal)dashboardBand('Windshield_base_gasket',.745,.82,black,-.701,.701,seal,.96,1.477);
  dashboardBand('Fitted_carbon_dashboard_sweep',.687,.737,carbon);
  dashboardBand('Fitted_graphite_lower_dashboard',.642,.687,black);
  for(const side of [-1,1]){
    const rail=[],faces=[];
    for(let i=0;i<=20;i++){
      const t=i/20,x=side*(.111+.592*t),y=.727+.011*t*t;
      const p=point(x,y);if(!p)continue;
      const a=rail.length/3;
      rail.push(x,y+.009,p[2]-.0012,x,y+.003,p[2]-.012,
        x,y-.008,p[2]-.007,x,y-.013,p[2]+.001);
      if(a)for(let k=0;k<3;k++){
        const j=a+k;
        faces.push(j-4,j,j-3,j-3,j,j+1);
      }
    }
    if(side<0)faces.reverse();
    add('Layered_fascia_undercut',geometry(rail,faces),carbon);
  }
  // A wrapped brow with rolled ends and a milled insert follows the full
  // curved passenger face. Every section uses the sampled base depth.
  const brow=[],band=[],reveal=[],browFaces=[],bandFaces=[];
  for(let i=0;i<=36;i++){
    const t=i/36, x=-.657+.55*t;
    const taper=Math.min(1,Math.sin(t*Math.PI)*5.5);
    const y=.717+.012*(1-t)**2-.012*t**5;
    const contact=point(x,y);
    if(!contact)continue;
    const z=contact[2]-.007, top=y+.013*taper;
    const b=brow.length/3, j=band.length/3;
    brow.push(x,top+.001,z+.008,x,top,z-.006,x,y,z-.011,x,y-.005*taper,z+.002);
    band.push(x,top,z-.007,x,top-.004*taper,z-.009);
    reveal.push(x,top-.004*taper,z-.009,x,top-.006*taper,z-.010);
    if(b){
      for(let k=0;k<3;k++)browFaces.push(b-4+k,b+k,b-3+k,b-3+k,b+k,b+1+k);
      bandFaces.push(j-2,j,j-1,j-1,j,j+1);
    }
  }
  add('Passenger_swept_brow',geometry(brow,browFaces),carbon);
  add('Fascia_machined_highlight',geometry(band,bandFaces),satin);
  add('Fascia_underlip',geometry(reveal,bandFaces),dark);
  // A single atlas keeps the fascia script and all three etched climate
  // faces in one static draw. Each dial has its own scale and index.
  const instrumentMap=texture(384,256,c=>{
    c.textAlign='center';
    c.fillStyle='#dcdedb';c.font='italic 600 51px sans-serif';
    c.fillText('J E S K O',192,50);
    c.font='600 32px sans-serif';
    c.fillText('K O E N I G S E G G',192,235);
    for(let dial=0;dial<3;dial++){
      c.save();c.translate(64+128*dial,128);
      const cap=c.createLinearGradient(0,-60,0,60);
      cap.addColorStop(0,'#343739');cap.addColorStop(1,'#080b0f');
      c.fillStyle=cap;c.fillRect(-64,-64,128,128);
      for(let tick=0;tick<=16;tick++){
        const a=Math.PI*(.75+tick*1.5/16);
        c.strokeStyle=tick%4===0?'#eef0e9':'#8a949a';
        c.lineWidth=tick%4===0?4:2;
        c.beginPath();c.moveTo(54*Math.cos(a),54*Math.sin(a));
        c.lineTo(46*Math.cos(a),46*Math.sin(a));c.stroke();
      }
      c.fillStyle='#f3f2ed';c.font='bold 36px sans-serif';c.fillText(['21','A','21'][dial],0,13);
      c.fillStyle='#ffdfa3';c.fillRect(-7,-58,14,13);
      c.restore();
    }
  });
  const marking=new Basic({name:'Jesko_etched_fascia',map:instrumentMap,alphaTest:.32,toneMapped:false});
  materials.add(marking);
  const script=fitRoundedSurfaceGraphic(scan.geometry,shell,{
    center:[-.267,.766],width:.138,height:.026,radius:.002,offset:.003,columns:18,rows:4,
  });
  const lettering=script.attributes.uv;
  for(let i=0;i<lettering.count;i++)lettering.setY(i,(3+lettering.getY(i))/4);
  add('Passenger_fascia_script',script,marking);

  // Each vent follows its original, independently measured outlet position.
  const vents=scan.parts.filter(p=>p.indices.length/3===712&&p.min[1]>.75&&p.max[1]<.93&&p.min[2]>.58&&p.max[2]<.77);
  // A punched metal face in front of a dark cavity. The four vents share
  // the same alpha-tested surface and a single material batch.
  const grilleMap=texture(192,192,c=>{
    c.fillStyle='#b8babe';c.fillRect(0,0,192,192);c.globalCompositeOperation='destination-out';
    for(let row=-1;row<10;row++)for(let col=-1;col<10;col++){
      const cx=col*24+(row%2)*12,cy=row*21;
      c.beginPath();
      for(let i=0;i<6;i++){const a=(i+.5)*Math.PI/3;c[i?'lineTo':'moveTo'](cx+11.5*Math.cos(a),cy+11.5*Math.sin(a));}
      c.closePath();c.fill();
    }
  });
  const grille=new Standard({name:'Jesko_punched_alloy',map:grilleMap,alphaTest:.45,color:'#656768',metalness:.79,roughness:.59});
  materials.add(grille);
  fitRearPanel({add,carbon,dark,satin,grille});
  // Two pairs of capsule vents with a shadow gap, machined rim and a
  // recessed honeycomb. Both central outlets share a sculpted carbon saddle.
  add('Twin_vent_bridge',roundedShell([
    [.258,.062,.153,-.034],[.277,.090,.075,-.01],[.271,.088,.016],
    [.262,.079,.007],[.258,.076,.006]
  ],{segments:28,cap:true}),carbon,[0,.865,.571],[.12,0,0]);
  for(const vent of vents){
    const center=(vent.min[0]+vent.max[0])/2;
    const outer=Math.abs(center)>.4;
    const w=outer?.105:.115,h=outer?.066:.067;
    const location=[outer?center:Math.sign(center)*.062,outer?.819:.865,outer?.598:.573];
    const tilt=[.17,0,0];
    const outlet=(name,sections,material,cap=false)=>{
      const g=roundedShell(sections,{segments:24,exponent:.72,cap});
      add(name,g,material,location,tilt);
    };
    if(outer)outlet('End_vent_carbon_cowl',[
      [.081,.061,.128,-.021],[w+.011,h+.015,.057],[w+.01,h+.012,.005],[w,h,-.002]
    ],carbon,true);
    outlet('Recessed_outlet_liner',[[w,h,.009],[w,h,-.003],[w-.008,h-.008,-.005]],dark,true);
    outlet('Rolled_alloy_vent_lip',[[w,h,-.002],[w-.003,h-.003,-.008],[w-.012,h-.012,-.009],[w-.014,h-.014,-.004]],satin);
    outlet('Recessed_honeycomb_face',[[w-.013,h-.013,-.0055]],grille,true);
    const cut=outer?.033:.038;
    for(const dy of [-.010,.010]){
      const vane=extrudePolygon([[-cut,0],[-cut+.003,.002],[cut-.003,.002],[cut,0]],.003);
      add('Recessed_vent_vane',vane,dark,[location[0],location[1]+dy,location[2]-.008+dy*.17],tilt);
    }
    const paddle=roundedShell([[.026,.009,0],[.023,.006,-.004]],{segments:12,cap:true});
    add('Airflow_thumb_tab',paddle,satin,[location[0],location[1],location[2]-.009],tilt);
  }
  // The door speaker and the dash outlets share the same perforated alloy.
  for(const side of [-1,1]){
    const face=roundedShell([[.088,.088,0]],{segments:24,exponent:1,cap:true});
    add('Flush_speaker_perforations',face,grille,[side*.668,.413,.47],[0,side*Math.PI/2,0]);
  }

  const clusterPart=scan.parts.find(p=>p.min[0]>.22&&p.max[0]<.60&&p.min[1]>.73&&p.max[1]>.91&&p.min[2]>.55&&p.max[2]>.8);
  add('Fitted_driver_cluster_housing',finishUpholstery(extractInteriorSurface(scan.geometry,{indices:clusterPart.indices,offset:.0011})),carbon);
  const cluster=texture(1024,512,()=>{});
  const clusterMaterial=new Basic({name:'Luxury_Digital_driver_cluster_pixels',map:cluster,color:cluster?'#fff':'#111820',toneMapped:false});materials.add(clusterMaterial);
  add('Fitted_driver_cluster_screen',fitRoundedSurfaceGraphic(scan.geometry,clusterPart,{center:[(clusterPart.min[0]+clusterPart.max[0])/2,.831],width:.302,height:.142,radius:.042,offset:.0028}),clusterMaterial);
  let lastKey='',lastAt=-Infinity,updates=0;
  function paintCluster(speed=68,rpm=3000,gear=1,now=0){
    if(!cluster)return;const key=`${Math.round(speed)}:${Math.floor(rpm/250)}:${gear}`;
    if(key===lastKey||now-lastAt<125)return;lastKey=key;lastAt=now;updates++;
    const c=cluster.image.getContext('2d');c.fillStyle='#04070a';c.fillRect(0,0,1024,512);
    const gradient=c.createRadialGradient(512,230,36,512,236,425);
    gradient.addColorStop(0,'#1c2530');gradient.addColorStop(.6,'#090d12');gradient.addColorStop(1,'#030609');
    c.fillStyle=gradient;c.fillRect(0,0,1024,512);
    c.textAlign='center';c.lineCap='butt';
    for(const [r,width,color] of [[202,3,'#bbc9d3'],[210,2,'#44515c'],[180,1,'#607483']]){
      c.beginPath();c.arc(512,262,r,.85*Math.PI,2.15*Math.PI);
      c.lineWidth=width;c.strokeStyle=color;c.stroke();
    }
    for(let i=0;i<48;i++){
      const a=Math.PI*(.91+i/47*1.18),radius=i%6===0?169:179;
      c.strokeStyle=i/48<rpm/8500?(i>38?'#ffd18a':'#d9e6ed'):'#34434f';
      c.lineWidth=i%6===0?7:4;
      c.beginPath();c.moveTo(512+Math.cos(a)*radius,262+Math.sin(a)*radius);
      c.lineTo(512+Math.cos(a)*195,262+Math.sin(a)*195);c.stroke();
    }
    c.fillStyle='#f5f5f1';c.font='600 129px sans-serif';
    c.fillText(String(Math.round(speed)),512,277);
    c.fillStyle='#c4cdd1';c.font='600 22px sans-serif';c.fillText('KM/H',512,311);
    c.font='600 22px sans-serif';c.fillText('GEAR',230,209);c.fillText('RPM × 1000',790,209);
    c.fillStyle='#fff0cb';c.font='600 62px sans-serif';
    c.fillText(String(gear),230,278);c.fillText((rpm/1000).toFixed(1),790,278);
    c.fillStyle='#aebccd';c.font='18px sans-serif';c.fillText('K O E N I G S E G G',512,414);
    cluster.needsUpdate=true;
  }
  paintCluster();

  // Sculpt one centre-stack shell around the source console. Its upper profile
  // recedes around the original rotary controls instead of adding two cylinders.
  const stackZ=y=>.427+(y-.49)*.36+.008*Math.max(0,Math.min(1,(y-.685)/.035));
  const corners=[[-.088,.490],[-.107,.515],[-.107,.744],[-.095,.760],[.095,.760],[.107,.744],[.107,.515],[.088,.490]],outline=[];
  for(let i=0;i<corners.length;i++){
    const p=corners[i],before=corners[(i+corners.length-1)%corners.length],after=corners[(i+1)%corners.length];
    const lenA=Math.hypot(before[0]-p[0],before[1]-p[1]),lenB=Math.hypot(after[0]-p[0],after[1]-p[1]),r=Math.min(.008,lenA*.35,lenB*.35);
    const a=p.map((v,k)=>v+(before[k]-v)/lenA*r),b=p.map((v,k)=>v+(after[k]-v)/lenB*r);
    for(let j=0;j<=4;j++){const t=j/4;outline.push(p.map((v,k)=>(1-t)**2*a[k]+2*t*(1-t)*v+t*t*b[k]));}
  }
  const body=extrudePolygon(outline,.018),bp=body.attributes.position;
  for(let i=0;i<bp.count;i++)bp.setZ(i,bp.getZ(i)+.009+stackZ(bp.getY(i)));
  body.computeVertexNormals();add('Sculpted_integrated_center_stack',body,carbon);
  // The stack rolls over the side rails into the dash. Joined quads keep
  // the metal reveal captured in the return rather than suspended above it.
  for(const side of [-1,1]){
    const cheeks=[],trim=[],faces=[],edge=[];
    const stations=[
      [.498,.089,.007],[.525,.103,.016],[.58,.108,.024],[.68,.108,.034],
      [.735,.106,.052],[.765,.102,.055],[.804,.089,.035],[.833,.072,.010],
    ];
    for(const [i,[y,x,depth]] of stations.entries()){
      const z=stackZ(y)+(y>.76?(y-.76)*.52:0);
      cheeks.push(side*(x-.009),y,z-.001,side*x,y,z-.004,
        side*(x+.009),y,z+.004,side*(x+.013),y,z+depth+.009);
      trim.push(side*(x-.011),y,z-.0016,side*(x-.008),y,z-.0023);
      if(i){
        const a=i*4,b=i*2;
        for(let k=0;k<3;k++)faces.push(a-4+k,a+k,a-3+k,a-3+k,a+k,a+1+k);
        edge.push(b-2,b,b-1,b-1,b,b+1);
      }
    }
    if(side<0){faces.reverse();edge.reverse();}
    add('Moulded_stack_return',geometry(cheeks,faces),carbon);
    add('Stack_inset_reveal',geometry(trim,edge),satin);
  }
  const crown=[0,.779,.541],angle=[.45,0,0];
  add('Stack_crown',roundedShell([[.202,.067,.065],[.198,.048,.018],[.182,.038,0]],
    {segments:24,cap:true}),carbon,crown,angle);
  add('Crown_bevel',roundedShell([[.171,.034,0],[.161,.029,-.002]],{segments:24}),satin,crown,angle);
  add('Crown_nameplate',roundedShell([[.161,.029,-.002]],{cap:true}),dark,crown,angle);
  const sign=roundedShell([[.132,.020,-.0024]],{segments:12,cap:true});
  const signUv=sign.attributes.uv;
  for(let i=0;i<signUv.count;i++)signUv.setY(i,signUv.getY(i)/4);
  add('Stack_inscription',sign,marking,crown,angle);
  // The lower stack grows out of the tunnel; no tablet-shaped object suspended
  // in front of the dashboard. This bridge also encloses the source lever base.
  const bridge=[],bridgeIndices=[];
  const profiles=[[.170,.548,.097,.035],[.216,.523,.100,.042],[.30,.515,.114,.076],[.365,.515,.116,.106],[.438,.493,.107,.104],[.478,.490,.102,.120]];
  for(let row=0;row<profiles.length;row++){
    const [z,y,w,depth]=profiles[row];
    bridge.push(-w,y-depth,z,-w,y-.014,z,-w+.014,y,z,w-.014,y,z,w,y-.014,z,w,y-depth,z);
    if(row)for(let i=0;i<5;i++){
      const a=row*6+i,b=a-6;
      bridgeIndices.push(a,a+1,b,b,a+1,b+1);
    }
  }
  add('Sculpted_console_tunnel',geometry(bridge,bridgeIndices),carbon);
  for(const side of [-1,1]){
    const points=[],indices=[],facets=[],edge=[];
    for(const [i,[z,y,w]] of profiles.entries()){
      const x=side*(w-.018);
      points.push(x-.0008,y+.00045,z,x+.0008,y+.00045,z);
      if(i){const a=i*2;indices.push(a,a+1,a-2,a-2,a+1,a-1);}
    }
    // One rolled leather edge runs from the armrest past the gear lever.
    // Its lower return tucks under the support instead of ending mid-air.
    const rolled=[[-.123,.548,.097],[.055,.548,.097],[.149,.548,.097],...profiles];
    for(const [i,[z,y,w]] of rolled.entries()){
      facets.push(side*(w-.013),y+.00045,z,side*(w-.003),y-.003,z,
        side*(w+.001),y-.015,z,side*w,y-.029,z,side*(w-.014),y-.038,z);
      if(i)for(let k=0;k<4;k++){
        const j=i*5+k;
        edge.push(j-5,j,j-4,j-4,j,j+1);
      }
    }
    add('Flush_console_tunnel_gasket',geometry(points,indices),dark);
    if(side<0)edge.reverse();
    add('Console_leather_knee_pad',finishUpholstery(geometry(facets,edge),{smooth:false,tile:.065}),leather);
  }

  const infotainment=texture(640,768,c=>{
    const background=c.createRadialGradient(320,358,65,320,358,343);
    background.addColorStop(0,'#25303a');background.addColorStop(.62,'#0f151c');background.addColorStop(1,'#05080b');
    c.fillStyle=background;c.fillRect(0,0,640,768);
    c.fillStyle='#b4babe';c.font='26px sans-serif';c.fillText('DRIVE MODE',42,58);
    c.fillStyle='#f5f5ef';c.font='55px sans-serif';c.fillText('Road',40,134);
    // Draw the two halves of the car and its canopy in the same coordinate
    // system. Door cuts, wheels and the rear wing stay legible at cabin scale.
    c.save();c.translate(320,360);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      for(const radius of [188,202]){
        c.strokeStyle=radius===188?'#8a9ba6':'#445361';c.lineWidth=3;
        c.beginPath();c.arc(0,0,radius,-.86,.86);c.stroke();
      }
      for(let tick=-4;tick<=4;tick++){
        c.save();c.rotate(tick*.19);c.fillStyle=tick===0?'#ffe0a4':'#80909b';
        c.fillRect(187,-3,tick===0?34:12,6);c.restore();
      }
      const paint=c.createLinearGradient(0,0,90,0);
      paint.addColorStop(0,'#64717a');paint.addColorStop(.63,'#a5adb0');paint.addColorStop(1,'#34414a');
      c.fillStyle=paint;c.strokeStyle='#c2cbcc';c.lineWidth=3;
      c.beginPath();c.moveTo(0,-181);c.bezierCurveTo(49,-179,72,-159,78,-113);
      c.bezierCurveTo(88,-76,67,-41,72,43);c.bezierCurveTo(90,97,91,146,70,165);
      c.lineTo(0,172);c.closePath();c.fill();c.stroke();
      c.fillStyle='#151b21';c.beginPath();c.moveTo(0,-104);c.quadraticCurveTo(42,-105,56,-66);
      c.lineTo(49,26);c.quadraticCurveTo(34,70,0,73);c.closePath();c.fill();
      c.strokeStyle='#50616a';c.beginPath();c.moveTo(64,-61);c.quadraticCurveTo(57,18,65,61);c.stroke();
      c.fillStyle='#edf3ec';c.fillRect(51,-147,11,22);
      c.strokeStyle='#cfd6d9';c.lineWidth=4;c.beginPath();c.moveTo(0,-64);
      c.quadraticCurveTo(24,-64,45,-48);c.lineTo(38,18);c.lineTo(0,55);c.stroke();
      c.fillStyle='#252d34';c.fillRect(0,84,41,7);c.fillRect(0,98,47,7);
      c.fillStyle='#efb171';c.fillRect(29,145,44,5);
      c.fillStyle='#21272d';c.fillRect(0,124,94,13);c.restore();
    }
    c.restore();c.fillStyle='#414950';c.fillRect(40,579,560,2);
    c.fillStyle='#b8c1c6';c.font='26px sans-serif';c.fillText('CLIMATE',42,638);
    c.fillStyle='#edece7';c.font='45px sans-serif';c.fillText('21.0°',40,704);
    c.textAlign='right';c.font='32px sans-serif';c.fillText('AUTO',595,700);
  });
  const screenMaterial=new Standard({name:'Luxury_Center_luxury_interface_pixels',color:'#15171a',emissive:infotainment?'#ffffff':'#000000',emissiveMap:infotainment,emissiveIntensity:.84,roughness:.22,metalness:.05,envMapIntensity:.16});materials.add(screenMaterial);
  const screen=new Group();screen.name='Integrated_center_display';
  screen.position.set(0,.613,stackZ(.613)-.0008);screen.rotation.x=Math.atan(.36);
  // A continuous bevel around the black glass. The back layer sits inside
  // the stack, and the glass lands between the outer shoulder and inner lip.
  const opening=[[-.069,-.083],[.069,-.083],[.076,-.076],[.076,.076],[.069,.083],[-.069,.083],[-.076,.076],[-.076,-.076]];
  const surround=[],surroundIndex=[];
  for(const [scaleX,scaleY,z] of [[1.13,1.105,.001],[1.055,1.044,-.005],[.979,.983,-.0037]]){
    for(const [x,y] of opening)surround.push(x*scaleX,.613+y*scaleY,stackZ(.613+y*scaleY)+z);
  }
  for(let layer=0;layer<2;layer++)for(let i=0;i<opening.length;i++){
    const a=layer*8+i,b=layer*8+(i+1)%8;
    surroundIndex.push(a,a+8,b,b,a+8,b+8);
  }
  add('Touchscreen_recess_bevel',geometry(surround,surroundIndex),dark);
  const glass=extrudePolygon(opening,.001);
  const panel=glass.attributes.position,uv=[];
  for(let i=0;i<panel.count;i++)uv.push(.5-panel.getX(i)/.152,.5+panel.getY(i)/.166);
  glass.setAttribute('uv',new Attribute(uv,2));
  add('Integrated_touchscreen_glass',glass,screenMaterial,[0,0,-.0025],[0,0,0],screen);
  // This geometry-free parent stays out of static trim batching.
  const knobParts=scan.parts.filter(p=>p.indices.length/3===224&&p.min[1]>.69&&p.max[1]<.75&&p.min[2]>.51&&p.max[2]<.56);
  for(const [index,part] of knobParts.entries()){
    add('Source_fitted_climate_machined_control',finishUpholstery(extractInteriorSurface(scan.geometry,{indices:part.indices,offset:.00018})),satin);
    const p=scan.geometry.attributes.position,n=scan.geometry.attributes.normal,front=part.indices.filter(id=>n.getZ(id)<-.8);
    const min=[0,1].map(a=>Math.min(...front.map(id=>p.getComponent(id,a)))),max=[0,1].map(a=>Math.max(...front.map(id=>p.getComponent(id,a))));
    const size=Math.min(max[0]-min[0],max[1]-min[1])*.82;
    const face=fitRoundedSurfaceGraphic(scan.geometry,part,{center:[(min[0]+max[0])/2,(min[1]+max[1])/2],width:size,height:size,radius:size/2,offset:.0008,columns:9,rows:9});
    const dialUV=face.attributes.uv;
    for(let i=0;i<dialUV.count;i++)dialUV.setXY(i,(index+dialUV.getX(i))/3,.25+.5*dialUV.getY(i));
    add('Source_fitted_climate_matte_face',face,marking);
  }
  return {screen,paintCluster,get clusterUpdates(){return updates;},stats:{integrated:true,sourceCluster:true,ventCount:vents.length,sourceRotaries:knobParts.length}};
}
