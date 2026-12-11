/** A continuous source-fitted dashboard, not extra tablets and floating knobs. */
import {zt as Group,Ut as BufferGeometry,St as Attribute,Dn as Basic,Pt as Standard} from './vendor/three.js';
import {extractInteriorSurface,sampleCabinFront,fitRoundedSurfaceGraphic,clipInteriorSurface} from './cabin-fit.js';
import {finishUpholstery} from './cabin-surfaces.js';
import {extrudePolygon,geometry} from './geometry-utils.js';

export function createCabinDashboard({scan,add,line,texture,materials,mats}){
  const {black,alcantara,carbon,satin,dark,stitch}=mats;
  const sourceShell=scan.parts.find(p=>p.min[0]<-.9&&p.max[0]>.9&&p.min[2]<-.4),shell={...sourceShell,indices:[]};
  const sourcePositions=scan.geometry.attributes.position;
  for(let i=0;i<sourceShell.indices.length;i+=3){
    const ids=sourceShell.indices.slice(i,i+3);
    if(ids.every(id=>sourcePositions.getZ(id)>.42&&sourcePositions.getZ(id)<1.1)
      &&Math.max(...ids.map(id=>sourcePositions.getY(id)))>.64&&Math.min(...ids.map(id=>sourcePositions.getY(id)))<.92)shell.indices.push(...ids);
  }
  const point=(x,y)=>{
    const s=sampleCabinFront(scan.geometry,shell,x,y);
    return s&&[s.point[0],s.point[1],s.point[2]-.0008];
  };
  function dashboardBand(name,y0,y1,material,x0=-.718,x1=.718,source= shell,z0=.42,z1=1.1){
    const g=clipInteriorSurface(scan.geometry,source,{min:[x0,y0,z0],max:[x1,y1,z1],offset:.0012});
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
  dashboardBand('Carbon_vent_saddle',.812,.915,carbon,-.248,.248);
  dashboardBand('Passenger_suede_top',.812,.915,alcantara,-.718,-.248);
  dashboardBand('Driver_suede_top',.812,.915,alcantara,.248,.718);
  // The visible rear edge of the cowl belongs to the same source part but
  // sits past the old fascia crop. Wrap it in the same finish under the glass.
  dashboardBand('Windshield_cowl_suede',.733,.91,alcantara,-.66,.66,sourceShell,1.1,1.353);
  dashboardBand('Fitted_carbon_dashboard_sweep',.687,.737,carbon);
  dashboardBand('Fitted_graphite_lower_dashboard',.642,.686,black);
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
  // A shut line follows the padded passenger panel on the source fascia.
  // Sample the entire perimeter against the surface before laying the trim.
  const passengerPanel=[];
  for(const [cx,cy,angle] of [[-.607,.764,180],[-.291,.764,270],[-.291,.795,0],[-.607,.795,90]]){
    for(let i=0;i<=4;i++){
      const a=(angle+i*22.5)*Math.PI/180;
      const contact=point(cx+.012*Math.cos(a),cy+.009*Math.sin(a));
      if(contact)passengerPanel.push([contact[0],contact[1],contact[2]-.0016]);
    }
  }
  if(passengerPanel.length===20)line('Passenger_panel_shut_line',[...passengerPanel,passengerPanel[0]],.00085,dark);
  const script=texture(384,64,c=>{
    c.textAlign='center';c.fillStyle='#d3d4d2';c.font='italic 600 45px sans-serif';
    c.fillText('J E S K O',192,48);
  });
  const marking=new Basic({name:'Jesko_fascia_script',map:script,alphaTest:.4,color:'#c9cbca'});
  materials.add(marking);
  add('Passenger_fascia_script',fitRoundedSurfaceGraphic(scan.geometry,shell,{
    center:[-.36,.758],width:.14,height:.023,radius:.002,offset:.003,columns:20,rows:5,
  }),marking);

  // Source vent openings are measured independently; the bezel follows their
  // slanted front plane. A dark inset/louvres sits behind its thin satin edge.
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
  for(const vent of vents){
    add('Fitted_vent_carbon_pod',finishUpholstery(extractInteriorSurface(scan.geometry,{indices:vent.indices,offset:.0002})),carbon);
    const x=(vent.min[0]+vent.max[0])/2,y=(vent.min[1]+vent.max[1])/2-.002,z=vent.min[2]+.008;
    const rim=[],wall=[],segments=32;
    for(let i=0;i<=segments;i++){
      const a=2*Math.PI*i/segments,c=Math.cos(a),s=Math.sin(a);
      const horizontal=Math.sign(c)*Math.abs(c)**.72;
      const vertical=Math.sign(s)*Math.abs(s)**.72;
      rim.push(x+.043*c,y+.043*s,z+.0086*s+.0035,
        x+.048*horizontal,y+.043*vertical,z+.0086*vertical-.0025,
        x+.040*horizontal,y+.038*vertical,z+.0076*vertical-.0035);
      for(let layer=0;layer<2&&i<segments;layer++){
        const p=i*3+layer;
        wall.push(p,p+1,p+3,p+1,p+4,p+3);
      }
    }
    add('Rolled_alloy_vent_lip',geometry(rim,wall),satin);
    const positions=[x,y,z+.002],indices=[];
    for(let i=0;i<=48;i++){const a=i/48*Math.PI*2;positions.push(x+Math.cos(a)*.0395,y+Math.sin(a)*.0408,z+Math.sin(a)*.00816+.002);if(i>0)indices.push(0,i+1,i);}
    const disc=new BufferGeometry();disc.setAttribute('position',new Attribute(positions,3));disc.setIndex(indices);disc.computeVertexNormals();
    add('Vent_recessed_dark_aperture',disc,dark);
    const grilleFace=disc.clone(),faceUV=[];
    const face=grilleFace.attributes.position;
    for(let i=0;i<face.count;i++){
      faceUV.push(.5+(face.getX(i)-x)/.078,.5+(face.getY(i)-y)/.081);
      face.setZ(i,face.getZ(i)-.0022);
    }
    grilleFace.setAttribute('uv',new Attribute(faceUV,2));
    add('Recessed_honeycomb_face',grilleFace,grille);
    for(const height of [-.013,.013]){
      line('Vent_directional_vane',[[x-.031,y+height,z-.004+height*.2],[x+.031,y+height,z-.004+height*.2]],.0012,dark);
    }
    line('Vent_satin_adjuster',[[x-.007,y,z-.004],[x+.007,y,z-.004]],.0015,satin);
  }

  const clusterPart=scan.parts.find(p=>p.min[0]>.22&&p.max[0]<.60&&p.min[1]>.73&&p.max[1]>.91&&p.min[2]>.55&&p.max[2]>.8);
  add('Fitted_driver_cluster_housing',finishUpholstery(extractInteriorSurface(scan.geometry,{indices:clusterPart.indices,offset:.0011})),carbon);
  const cluster=texture(1024,512,()=>{});
  const clusterMaterial=new Basic({name:'Luxury_Digital_driver_cluster_pixels',map:cluster,color:cluster?'#fff':'#111820',toneMapped:false});materials.add(clusterMaterial);
  add('Fitted_driver_cluster_screen',fitRoundedSurfaceGraphic(scan.geometry,clusterPart,{center:[(clusterPart.min[0]+clusterPart.max[0])/2,.831],width:.318,height:.149,offset:.0024}),clusterMaterial);
  let lastKey='',lastAt=-Infinity,updates=0;
  function paintCluster(speed=68,rpm=3000,gear=1,now=0){
    if(!cluster)return;const key=`${Math.round(speed)}:${Math.floor(rpm/250)}:${gear}`;
    if(key===lastKey||now-lastAt<125)return;lastKey=key;lastAt=now;updates++;
    const c=cluster.image.getContext('2d');c.fillStyle='#04070a';c.fillRect(0,0,1024,512);
    const gradient=c.createLinearGradient(0,0,0,512);gradient.addColorStop(0,'#15202b');gradient.addColorStop(1,'#05080b');c.fillStyle=gradient;c.fillRect(18,18,988,476);
    c.textAlign='center';c.fillStyle='#b6bec8';c.font='500 19px sans-serif';c.fillText('K O E N I G S E G G',512,67);
    c.lineWidth=8;c.lineCap='round';
    for(let i=0;i<36;i++){
      const angle=Math.PI*(1.09+i/35*.82),r=307;
      c.strokeStyle=i/36<rpm/8500?(i>28?'#f5f5f3':'#bdc8d4'):'#303944';
      c.beginPath();c.moveTo(512+Math.cos(angle)*r,388+Math.sin(angle)*r);c.lineTo(512+Math.cos(angle)*(r+16),388+Math.sin(angle)*(r+16));c.stroke();
    }
    c.fillStyle='#f2f4f6';c.font='300 143px sans-serif';c.fillText(String(Math.round(speed)).padStart(3,'0'),512,300);
    c.fillStyle='#939fab';c.font='20px sans-serif';c.fillText('KM / H',512,337);
    c.fillStyle='#9ca7af';c.font='17px sans-serif';c.fillText('GEAR',198,219);c.fillText('RPM × 1000',826,219);
    c.fillStyle='#dbe0e2';c.font='44px monospace';c.fillText(String(gear),198,282);c.fillText((rpm/1000).toFixed(1),826,282);
    c.strokeStyle='#303944';c.lineWidth=1;c.beginPath();c.moveTo(82,389);c.lineTo(942,389);c.stroke();
    c.fillStyle='#8f9daa';c.font='17px sans-serif';c.fillText('NIGHT DRIVE     /     ROAD',512,430);cluster.needsUpdate=true;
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
  line('Center_stack_precision_edge',[...outline,outline[0]].map(([x,y])=>[x,y,stackZ(y)-.0005]),.00065,black);
  // The lower stack grows out of the tunnel; no tablet-shaped object suspended
  // in front of the dashboard. This bridge also encloses the source lever base.
  const bridge=[],bridgeIndices=[];
  const profiles=[[.165,.534,.088,.012],[.216,.523,.100,.03],[.30,.515,.114,.066],[.365,.515,.116,.094],[.438,.521,.107,.104],[.478,.564,.102,.120]];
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
    const points=[],indices=[];
    for(const [i,[z,y,w]] of profiles.entries()){
      const x=side*(w-.018);
      points.push(x-.0008,y+.00045,z,x+.0008,y+.00045,z);
      if(i){const a=i*2;indices.push(a,a+1,a-2,a-2,a+1,a-1);}
    }
    add('Flush_console_tunnel_gasket',geometry(points,indices),dark);
  }

  const infotainment=texture(640,768,c=>{
    c.fillStyle='#090c10';c.fillRect(0,0,640,768);
    c.fillStyle='#b4babe';c.font='26px sans-serif';c.fillText('DRIVE MODE',42,58);
    c.fillStyle='#f5f5ef';c.font='55px sans-serif';c.fillText('Road',40,134);
    // Draw the two halves of the car and its canopy in the same coordinate
    // system. Door cuts, wheels and the rear wing stay legible at cabin scale.
    c.save();c.translate(320,360);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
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
  const knobTexture=texture(128,128,c=>{
    c.fillStyle='#101419';c.fillRect(0,0,128,128);c.strokeStyle='#444c56';c.lineWidth=2;c.beginPath();c.arc(64,64,52,Math.PI*.70,Math.PI*2.30);c.stroke();
    c.fillStyle='#c8ced7';c.fillRect(62,17,4,16);c.fillStyle='#cccccc';c.beginPath();c.arc(99,29,3,0,Math.PI*2);c.fill();
  });
  const knobMaterial=new Basic({name:'Luxury_Rotary_matte_cap',map:knobTexture,color:knobTexture?'#fff':'#111419'});materials.add(knobMaterial);
  for(const part of knobParts){
    add('Source_fitted_climate_machined_control',finishUpholstery(extractInteriorSurface(scan.geometry,{indices:part.indices,offset:.00018})),satin);
    const p=scan.geometry.attributes.position,n=scan.geometry.attributes.normal,front=part.indices.filter(id=>n.getZ(id)<-.8);
    const min=[0,1].map(a=>Math.min(...front.map(id=>p.getComponent(id,a)))),max=[0,1].map(a=>Math.max(...front.map(id=>p.getComponent(id,a))));
    const size=Math.min(max[0]-min[0],max[1]-min[1])*.82;
    const face=fitRoundedSurfaceGraphic(scan.geometry,part,{center:[(min[0]+max[0])/2,(min[1]+max[1])/2],width:size,height:size,radius:size/2,offset:.0005,columns:12,rows:12});
    add('Source_fitted_climate_matte_face',face,knobMaterial);
  }
  return {screen,paintCluster,get clusterUpdates(){return updates;},stats:{integrated:true,sourceCluster:true,ventCount:vents.length,sourceRotaries:knobParts.length}};
}
