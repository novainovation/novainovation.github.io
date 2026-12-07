/** A continuous source-fitted dashboard, not extra tablets and floating knobs. */
import {zt as Group,Ut as BufferGeometry,St as Attribute,Dn as Basic,di as Plane} from './vendor/three.js';
import {extractInteriorSurface,sampleCabinFront,fitRoundedSurfaceGraphic,clipInteriorSurface} from './cabin-fit.js';
import {finishUpholstery} from './cabin-surfaces.js';
import {extrudePolygon} from './geometry-utils.js';

export function createCabinDashboard({scan,add,line,texture,materials,mats}){
  const {black,leather,carbon,satin,dark,stitch}=mats;
  const sourceShell=scan.parts.find(p=>p.min[0]<-.9&&p.max[0]>.9&&p.min[2]<-.4),shell={...sourceShell,indices:[]};
  const sourcePositions=scan.geometry.attributes.position;
  for(let i=0;i<sourceShell.indices.length;i+=3){
    const ids=sourceShell.indices.slice(i,i+3);
    if(ids.every(id=>sourcePositions.getZ(id)>.42&&sourcePositions.getZ(id)<1.1)
      &&Math.max(...ids.map(id=>sourcePositions.getY(id)))>.64&&Math.min(...ids.map(id=>sourcePositions.getY(id)))<.84)shell.indices.push(...ids);
  }
  const point=(x,y)=>{
    const s=sampleCabinFront(scan.geometry,shell,x,y);
    return s&&[s.point[0],s.point[1],s.point[2]-.0008];
  };
  function dashboardBand(name,y0,y1,material){
    const g=clipInteriorSurface(scan.geometry,shell,{min:[-.718,y0,.42],max:[.718,y1,1.1],offset:.00065});
    add(name,finishUpholstery(g,{tile:.04}),material);
  }
  dashboardBand('Fitted_upper_padded_dashboard',.730,.832,black);
  dashboardBand('Fitted_carbon_dashboard_sweep',.687,.730,carbon);
  dashboardBand('Fitted_crimson_lower_dashboard',.642,.686,leather);
  for(const y of [.734,.738]){
    const points=Array.from({length:65},(_,i)=>point(-.70+i/64*1.4,y)).filter(Boolean);
    line('Dashboard_recessed_double_seam',points.map(p=>[p[0],p[1],p[2]-.0005]),.00036,stitch);
  }

  // Source vent openings are measured independently; the bezel follows their
  // slanted front plane. A dark inset/louvres sits behind its thin satin edge.
  const vents=scan.parts.filter(p=>p.indices.length/3===712&&p.min[1]>.75&&p.max[1]<.93&&p.min[2]>.58&&p.max[2]<.77);
  for(const vent of vents){
    add('Fitted_vent_carbon_pod',finishUpholstery(extractInteriorSurface(scan.geometry,{indices:vent.indices,offset:.0002})),carbon);
    const x=(vent.min[0]+vent.max[0])/2,y=(vent.min[1]+vent.max[1])/2-.002,z=vent.min[2]+.008;
    const ring=Array.from({length:49},(_,i)=>{const a=i/48*Math.PI*2;return[x+Math.cos(a)*.0418,y+Math.sin(a)*.043,z+Math.sin(a)*.0086-.0005];});
    line('Vent_precision_satin_bezel',ring,.00105,satin);
    const positions=[x,y,z+.002],indices=[];
    for(let i=0;i<=48;i++){const a=i/48*Math.PI*2;positions.push(x+Math.cos(a)*.0395,y+Math.sin(a)*.0408,z+Math.sin(a)*.00816+.002);if(i>0)indices.push(0,i+1,i);}
    const disc=new BufferGeometry();disc.setAttribute('position',new Attribute(positions,3));disc.setIndex(indices);disc.computeVertexNormals();
    add('Vent_recessed_dark_aperture',disc,dark);
    for(let row=-2;row<=2;row++){
      const dy=row*.012,width=Math.sqrt(.037**2-dy**2);
      line('Vent_horizontal_louvre',[[x-width,y+dy,z+dy*.2+.0005],[x+width,y+dy,z+dy*.2+.0005]],.00145,black);
    }
    line('Vent_satin_adjuster',[[x-.008,y,z-.001],[x+.008,y,z-.001]],.0017,satin);
  }

  const clusterPart=scan.parts.find(p=>p.min[0]>.22&&p.max[0]<.60&&p.min[1]>.73&&p.max[1]>.91&&p.min[2]>.55&&p.max[2]>.8);
  add('Fitted_driver_cluster_housing',finishUpholstery(extractInteriorSurface(scan.geometry,{indices:clusterPart.indices,offset:.0001})),carbon);
  const cluster=texture(1024,512,()=>{});
  const clusterMaterial=new Basic({name:'Luxury_Digital_driver_cluster_pixels',map:cluster,color:cluster?'#fff':'#111820',toneMapped:false});materials.add(clusterMaterial);
  add('Fitted_driver_cluster_screen',fitRoundedSurfaceGraphic(scan.geometry,clusterPart,{center:[(clusterPart.min[0]+clusterPart.max[0])/2,.831],width:.318,height:.149,offset:.00035}),clusterMaterial);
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
      c.strokeStyle=i/36<rpm/8500?(i>28?'#d94354':'#bdc8d4'):'#303944';
      c.beginPath();c.moveTo(512+Math.cos(angle)*r,388+Math.sin(angle)*r);c.lineTo(512+Math.cos(angle)*(r+16),388+Math.sin(angle)*(r+16));c.stroke();
    }
    c.fillStyle='#f2f4f6';c.font='300 143px sans-serif';c.fillText(String(Math.round(speed)).padStart(3,'0'),512,300);
    c.fillStyle='#939fab';c.font='20px sans-serif';c.fillText('KM / H',512,337);
    c.fillStyle='#c1c8cf';c.font='28px monospace';c.fillText(`G ${gear}`,198,289);c.fillText('21°',826,289);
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
  const bridge=extrudePolygon([[.175,.532],[.325,.497],[.427,.490],[.461,.434],[.365,.404],[.175,.488]],.182),bridgePositions=bridge.attributes.position;
  for(let i=0;i<bridgePositions.count;i++){
    const z=bridgePositions.getX(i),y=bridgePositions.getY(i),x=-bridgePositions.getZ(i);bridgePositions.setXYZ(i,x,y,z);
  }
  bridge.computeVertexNormals();add('Leather_wrapped_console_bridge',finishUpholstery(bridge),black);

  const infotainment=texture(768,768,c=>{
    c.fillStyle='#04070a';c.fillRect(0,0,768,768);
    c.textAlign='left';c.fillStyle='#8998a7';c.font='18px sans-serif';c.fillText('NOVA / NIGHT DRIVE',46,62);c.textAlign='right';c.fillText('21:00',722,62);
    c.textAlign='left';c.fillStyle='#edf1f4';c.font='300 48px sans-serif';c.fillText('The road is yours.',46,144);
    c.strokeStyle='#1c2d3a';c.lineWidth=2;
    for(let i=0;i<7;i++){c.beginPath();c.moveTo(30,205+i*34);c.bezierCurveTo(260,120+i*56,410,390+i*30,742,215+i*35);c.stroke();}
    c.strokeStyle='#c64b60';c.lineWidth=5;c.beginPath();c.moveTo(393,430);c.bezierCurveTo(462,354,243,291,442,204);c.stroke();
    c.fillStyle='#eceff3';c.beginPath();c.moveTo(393,411);c.lineTo(382,439);c.lineTo(406,435);c.closePath();c.fill();
    c.strokeStyle='#303a46';c.lineWidth=1;c.beginPath();c.moveTo(46,493);c.lineTo(722,493);c.stroke();
    c.fillStyle='#9ca9b6';c.font='16px sans-serif';c.fillText('NOW PLAYING',46,540);c.fillStyle='#e2e7ed';c.font='30px sans-serif';c.fillText('Midnight Drive',46,582);
    c.fillStyle='#404954';c.fillRect(46,619,676,3);c.fillStyle='#b65b6b';c.fillRect(46,619,238,3);
    c.fillStyle='#aab4bf';c.font='22px sans-serif';c.fillText('21.0°',46,697);c.textAlign='center';c.fillText('COMFORT',384,697);c.textAlign='right';c.fillText('AUTO',722,697);
  });
  const screenMaterial=new Basic({name:'Luxury_Center_luxury_interface_pixels',map:infotainment,color:infotainment?'#fff':'#101820',toneMapped:false});materials.add(screenMaterial);
  const screen=new Group();screen.name='Integrated_center_display';
  screen.position.set(0,.613,stackZ(.613)-.0008);screen.rotation.x=Math.atan(.36);
  add('Integrated_touchscreen_glass',new Plane(.171,.153),screenMaterial,[0,0,0],[0,Math.PI,0],screen);
  // This geometry-free parent stays out of static trim batching.
  const knobParts=scan.parts.filter(p=>p.indices.length/3===224&&p.min[1]>.69&&p.max[1]<.75&&p.min[2]>.51&&p.max[2]<.56);
  const knobTexture=texture(128,128,c=>{
    c.fillStyle='#101419';c.fillRect(0,0,128,128);c.strokeStyle='#444c56';c.lineWidth=2;c.beginPath();c.arc(64,64,52,Math.PI*.70,Math.PI*2.30);c.stroke();
    c.fillStyle='#c8ced7';c.fillRect(62,17,4,16);c.fillStyle='#914353';c.beginPath();c.arc(99,29,3,0,Math.PI*2);c.fill();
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
