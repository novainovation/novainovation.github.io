/** Additive, source-preserving sport-cabin atelier for the supplied Ferrari,
 * Apollo and BMW. Interiors are artistic upgrades, not factory-CAD replicas. */
import {zt as Group,xe as Mesh,To as Cylinder,di as Plane,Pt as Standard,Dn as Basic,
  Ut as Geometry,St as Attribute,d4 as Curve,z as Vector3,lt as DoubleSide} from './vendor/three.js';
import {upholsteryLoft} from './cabin-tailoring.js';
import {roundedBox} from './luxury-cabin.js';
import {batchStatic,canvasTexture,extrudePolygon} from './geometry-utils.js';
import {createCabinSurfaceTextures,finishUpholstery} from './cabin-surfaces.js';
import {replaceGarageSourceInterior} from './garage-cabin-source.js';

const layouts={
  'ferrari-laferrari':{brand:'LAFERRARI',driver:.34,eye:.950,dash:.735,wind:.570,front:1.04,rear:-.57,seat:.325,steer:.34,width:.68,glass:/^LaFerrari_Glasses_0$/},
  'apollo-project-evo':{brand:'PROJECT EVO',driver:.34,eye:.970,dash:.750,wind:.575,front:1.06,rear:-.55,seat:.330,steer:.34,width:.70,glass:/Glass/},
  'bmw-m4-widebody':{brand:'M4 WIDEBODY',driver:.36,eye:1.145,dash:.900,wind:.670,front:1.17,rear:-1.05,seat:.360,steer:.36,width:.73,glass:/^Object_(60|62)$/},
};

export function createGarageCabin({source,id}){
  const layout=layouts[id];if(!layout)throw new Error(`No cabin atelier for ${id}`);
  const {brand,driver,eye,dash,wind,front,rear,seat,steer,width}=layout;
  const doorLift=id==='bmw-m4-widebody'?.18:0;
  const group=new Group(),shell=new Group(),trim=new Group(),steering=new Group();
  group.name=`${id}_black_crimson_cabin`;shell.name=`${brand}_closed_cabin_tub`;
  const geometries=new Set(),materials=new Set(),textures=new Set();
  let authoredParts=0,inside=false,disposed=false;
  const texture=(w,h,draw)=>{if(typeof document==='undefined')return null;const map=canvasTexture(w,h,draw);textures.add(map);return map;};
  const surfaces=createCabinSurfaceTextures(texture);
  const material=(name,color,roughness=.78,metalness=0,extra={})=>{
    const result=new Standard({name:`${brand}_${name}`,color,roughness,metalness,envMapIntensity:.30,side:DoubleSide,...extra});materials.add(result);return result;
  };
  const black=material('obsidian_nappa','#17191d',.72,0,{bumpMap:surfaces.grain,bumpScale:.00013});
  const red=material('oxblood_bolster','#591521',.67,0,{bumpMap:surfaces.grain,bumpScale:.00015});
  const perforated=material('perforated_charcoal','#171a1f',.86,0,{map:surfaces.perforation,bumpMap:surfaces.perforation,bumpScale:.00014});
  const alcantara=material('black_alcantara','#101319',.96,0,{bumpMap:surfaces.grain,bumpScale:.0001});
  const carbon=material('forged_carbon','#22262c',.48,.23,{map:surfaces.weave,roughnessMap:surfaces.roughness});
  const titanium=material('brushed_titanium','#9ba3ac',.38,.76,{roughnessMap:surfaces.brushed});
  const recess=material('dark_recess','#05090d',.98);
  const stitch=material('crimson_hand_stitch','#b34053',.93);
  const ambient=material('red_ambient_guide','#8e192d',.8,0,{emissive:'#ad1e36',emissiveIntensity:.34});
  const replacement=replaceGarageSourceInterior(source,id,{roof:eye+.055,width:width+.1,front:front+.14,rear:-1.85,liner:alcantara});
  const add=(name,geometry,mat,position=[0,0,0],rotation=[0,0,0],parent=trim)=>{
    const object=new Mesh(geometry,mat);object.name=name;object.position.set(...position);object.rotation.set(...rotation);
    object.castShadow=false;object.receiveShadow=false;geometries.add(geometry);parent.add(object);authoredParts++;return object;
  };
  const box=(name,size,mat,position,r=.009,parent=trim,rotation=[0,0,0])=>
    add(name,finishUpholstery(roundedBox(...size,r),{smooth:false,tile:.06}),mat,position,rotation,parent);
  const patch=(fn,columns=24,rows=14,flip=false)=>{
    const positions=[],uv=[],indices=[];
    for(let y=0;y<=rows;y++)for(let x=0;x<=columns;x++){positions.push(...fn(y/rows,x/columns));uv.push(x/columns,y/rows);}
    for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){const a=y*(columns+1)+x,b=a+columns+1;indices.push(...(flip?[a,b,a+1,b,b+1,a+1]:[a,a+1,b,b,a+1,b+1]));}
    const geometry=new Geometry();geometry.setAttribute('position',new Attribute(positions,3));geometry.setAttribute('uv',new Attribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();return geometry;
  };
  const line=(name,points,r,mat,parent=trim,closed=false)=>{
    if(points.length<2)return null;
    const curve=new Curve(points.map(p=>new Vector3(...p)),closed,'centripetal'),segments=Math.min(64,Math.max(12,points.length*2));
    const frames=curve.computeFrenetFrames(segments,closed),positions=[],uv=[],indices=[];
    for(let i=0;i<=segments;i++){const center=curve.getPointAt(i/segments);for(let j=0;j<=5;j++){
      const angle=j/5*Math.PI*2,n=frames.normals[i].clone().multiplyScalar(Math.cos(angle)).addScaledVector(frames.binormals[i],Math.sin(angle));
      positions.push(...center.clone().addScaledVector(n,r).toArray());uv.push(i/segments,j/5);
    }}
    for(let i=0;i<segments;i++)for(let j=0;j<5;j++){const a=i*6+j,b=a+6;indices.push(a,a+1,b,b,a+1,b+1);}
    const geometry=new Geometry();geometry.setAttribute('position',new Attribute(positions,3));geometry.setAttribute('uv',new Attribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();
    return add(name,geometry,mat,[0,0,0],[0,0,0],parent);
  };
  const cylinder=(name,r,depth,mat,position,parent=trim)=>add(name,new Cylinder(r,r,depth,24),mat,position,[Math.PI/2,0,0],parent);

  // A closed, tailored carbon tub prevents roadside and wheel sightlines from
  // leaking through the supplied model while preserving every original buffer.
  box('Continuous_dark_carbon_floor',[width*2,.045,front-rear],carbon,[0,.19,(front+rear)/2],.012,shell);
  box('Forward_suede_firewall',[width*2,.42,.045],alcantara,[0,.405,front-.06],.008,shell);
  box('Sculpted_rear_bulkhead',[width*1.95,eye-.20,.040],alcantara,[0,(eye+.18)/2,rear+.08],.01,shell);
  for(const side of [-1,1]){
    box('Lower_acoustic_door_shell',[.075,.34+doorLift,front-rear-.16],black,[side*(width-.035),.435+doorLift/2,(front+rear)/2],.025,shell);
    box('Sculpted_oxblood_door_inlay',[.026,.12,.86],red,[side*(width-.036),.505+doorLift,.13],.014);
    box('Soft_touch_door_armrest',[.075,.044,.55],black,[side*(width-.045),.565+doorLift,.12],.015);
    line('Titanium_door_pull',[[side*(width-.075),.61+doorLift,-.12],[side*(width-.085),.61+doorLift,-.04],[side*(width-.085),.61+doorLift,.18]],.004,titanium);
    line('Hand_stitched_door_seam',[[side*(width-.047),.549+doorLift,-.32],[side*(width-.048),.55+doorLift,.06],[side*(width-.047),.535+doorLift,.42]],.0006,stitch);
    line('Red_low_cabin_light',[[side*(width-.035),.59+doorLift,-.37],[side*(width-.04),.585+doorLift,.08],[side*(width-.035),.566+doorLift,.48]],.0011,ambient);
  }

  // Driver-focused dash, separate instrument binnacle, physical vents and a
  // locally authored screen texture (no telemetry/API claims).
  const dashFront=front-.13,dashRear=dashFront-.43;
  add('Sculpted_one_piece_dash',finishUpholstery(patch((u,v)=>{
    const x=(v*2-1)*(width-.08),z=dashRear+u*.42,y=dash-.045*u+.015*Math.cos(x/(width-.08)*Math.PI/2);return[x,y,z];
  },36,12,true)),black);
  box('Forged_carbon_dash_bezel',[width*1.88,.035,.075],carbon,[0,dash-.025,dashRear-.015],.008);
  box('Padded_lower_dash',[width*1.88,.17,.24],black,[0,dash-.105,dashRear+.115],.018);
  box('Passenger_crimson_dash_scallop',[.43,.057,.024],red,[-.35,dash-.09,dashRear-.014],.012);
  line('Double_crimson_dashboard_stitch',[[-width*.88,dash+.003,dashRear+.006],[0,dash+.012,dashRear+.003],[width*.88,dash+.003,dashRear+.006]],.00055,stitch);
  line('Continuous_red_dash_light',[[-width*.87,dash-.066,dashRear-.006],[0,dash-.066,dashRear-.006],[width*.87,dash-.066,dashRear-.006]],.001,ambient);
  line('Passenger_glovebox_shutline',[[-.57,dash-.125,dashRear-.012],[-.51,dash-.164,dashRear-.012],[-.19,dash-.164,dashRear-.012],[-.15,dash-.125,dashRear-.012]],.0012,recess);
  for(const side of [-1,1])for(let row=0;row<3;row++)box('Recessed_windscreen_demister',[.26,.0015,.003],recess,[side*.36,dash-.029+row*.001,dashFront-.10-row*.014],.0004);
  const cluster=texture(768,384,c=>{
    c.fillStyle='#080c12';c.fillRect(0,0,768,384);c.textAlign='center';c.fillStyle='#aab4c0';c.font='16px sans-serif';c.fillText(`${brand}  /  NOVA ATELIER`,384,40);
    c.strokeStyle='#95253a';c.lineWidth=8;c.beginPath();c.arc(384,250,164,Math.PI*1.08,Math.PI*1.92);c.stroke();
    c.fillStyle='#f1f2f4';c.font='300 102px sans-serif';c.fillText('092',384,239);c.fillStyle='#9ca8b6';c.font='18px sans-serif';c.fillText('KM / H',384,276);
    c.fillStyle='#d4d8de';c.font='25px monospace';c.fillText('G 3',139,221);c.fillText('7,200',630,221);c.fillStyle='#8591a0';c.font='13px sans-serif';c.fillText('NIGHT DRIVE     /     LOCAL ARTWORK',384,346);
  });
  const pixelMaterial=new Basic({name:`${brand}_driver_display`,map:cluster,color:cluster?'#ffffff':'#10151c',toneMapped:false});materials.add(pixelMaterial);
  const podX=driver,screenZ=dashRear+.040;
  const binnacle=extrudePolygon([[-.178,-.065],[-.168,.052],[-.129,.080],[.129,.080],[.168,.052],[.178,-.065]],.040);
  add('Fitted_carbon_instrument_binnacle',binnacle,carbon,[podX,dash+.03,screenZ+.024]);
  box('Driver_cluster_leather_brow',[.36,.018,.085],black,[podX,dash+.112,screenZ+.025],.007);
  add('High_contrast_digital_driver_cluster',new Plane(.31,.117),pixelMaterial,[podX,dash+.037,screenZ+.002],[0,Math.PI,0]);
  const console=texture(512,512,c=>{
    c.fillStyle='#080e15';c.fillRect(0,0,512,512);c.fillStyle='#bd6874';c.font='17px sans-serif';c.fillText('NOVA / MIDNIGHT ROUTE',24,36);
    c.fillStyle='#eff1f5';c.font='30px sans-serif';c.fillText('Night drive',24,98);c.strokeStyle='#303a47';c.lineWidth=2;
    for(let y=145;y<375;y+=40){c.beginPath();c.moveTo(20,y);c.lineTo(490,y+24);c.stroke();}
    c.strokeStyle='#c64a61';c.lineWidth=5;c.beginPath();c.moveTo(292,360);c.bezierCurveTo(419,304,158,221,316,142);c.stroke();
    c.fillStyle='#bec7d2';c.font='18px sans-serif';c.fillText('21°     SPORT     AUTO',24,450);c.font='12px sans-serif';c.fillText('ART DISPLAY / NOT LIVE NAVIGATION',24,488);
  });
  const consolePixels=new Basic({name:`${brand}_centre_display`,map:console,color:console?'#ffffff':'#0c1218',toneMapped:false});materials.add(consolePixels);
  const stackZ=y=>.15+(y-.40)*.90;
  const stack=extrudePolygon([[-.115,.40],[-.115,.44],[-.116,dash-.045],[-.097,dash-.02],[.097,dash-.02],[.116,dash-.045],[.115,.44],[.115,.40]],.032);
  const stackPositions=stack.attributes.position;
  for(let i=0;i<stackPositions.count;i++)stackPositions.setZ(i,stackPositions.getZ(i)+stackZ(stackPositions.getY(i)));
  stack.computeVertexNormals();add('Sculpted_connected_centre_stack',stack,carbon);
  for(const side of [-1,1])line('Leather_console_knee_rail',[[side*.125,.418,stackZ(.418)],[side*.132,dash-.18,stackZ(dash-.18)],[side*.112,dash-.035,stackZ(dash-.035)]],.012,black);
  const displayW=.21,displayH=.132,displayY=dash-.145,displayZ=stackZ(displayY)-.019;
  add('Integrated_landscape_infotainment_display',new Plane(displayW,displayH),consolePixels,[0,displayY,displayZ],[Math.atan(.90),Math.PI,0]);
  const vent=(x,y,z,w=.105)=>{
    const outline=id==='ferrari-laferrari'?Array.from({length:24},(_,i)=>{const a=i/24*Math.PI*2;return[Math.cos(a)*w*.5,Math.sin(a)*.034];}):[[-w/2,-.024],[-w/2+.012,-.032],[w/2-.012,-.032],[w/2,-.024],[w/2,.024],[w/2-.012,.032],[-w/2+.012,.032],[-w/2,.024]];
    add('Machined_octagonal_air_vent',extrudePolygon(outline,.015),titanium,[x,y,z]);
    add('Black_vent_aperture',extrudePolygon(outline.map(([a,b])=>[a*.86,b*.77]),.016),recess,[x,y,z-.0004]);
    for(let row=-1;row<=1;row++)box('Fine_vent_louvre',[w*.72,.002,.005],black,[x,y+row*.013,z-.01],.0005);
  };
  vent(-.54,dash-.012,dashRear-.064,.105);vent(.54,dash-.012,dashRear-.064,.105);
  vent(-.068,dash-.245,stackZ(dash-.245)-.019,.086);vent(.068,dash-.245,stackZ(dash-.245)-.019,.086);
  box('Floating_centre_tunnel',[.25,.14,Math.max(.74,dashFront-rear-.04)],carbon,[0,.33,(dashFront+rear)/2],.025);
  box('Leather_console_armrest',[.23,.05,.32],black,[0,.442,rear+.40],.018);
  for(let n=0;n<5;n++)box('Satin_console_toggle',[.022,.014,.029],titanium,[-.08+n*.04,.456,rear+.74],.003,trim,[-.22,0,0]);
  box('Oxblood_ignition_guard',[.055,.018,.060],red,[0,.465,rear+.62],.006);
  for(const x of [-.075,.075]){cylinder('Precision_climate_dial',.017,.014,titanium,[x,.485,rear+.22]);cylinder('Dark_dial_core',.011,.016,recess,[x,.485,rear+.212]);}

  // Two sculpted sport buckets: quilted centers, crimson side bolsters,
  // double seams, harness pass-throughs and headrest badges.
  for(const side of [-1,1]){
    const sx=side*seat,seatLift=id==='bmw-m4-widebody'?.13:0,seatBack=(u,v)=>{
      const across=v*2-1,half=.148+.022*Math.sin(u*Math.PI)-.038*Math.max(0,(u-.7)/.3);
      return[sx+across*half,.36+seatLift+u*.52,-.27-u*.22-.018*Math.sin(u*Math.PI)+.055*Math.abs(across)**3+.012*Math.sin(u*Math.PI*2)];
    };
    add('Forged_carbon_bucket_shell',patch(seatBack,18,24),carbon);
    add('Oxblood_sport_seat_back',patch((u,v)=>{const p=seatBack(u,v);return[p[0],p[1],p[2]+.012];},18,24),red);
    add('Perforated_seat_back_centre',finishUpholstery(patch((u,v)=>{const p=seatBack(.12+u*.74,.5+(v-.5)*.61);return[p[0],p[1],p[2]+.015];},16,22),{smooth:false,tile:.08}),perforated);
    box('Carbon_seat_pan',[.37,.044,.49],carbon,[sx,.275+seatLift,-.16],.019);
    add('Perforated_contoured_seat_cushion',finishUpholstery(patch((u,v)=>[sx+(v*2-1)*.14,.302+seatLift+.028*Math.abs(v*2-1)**2+.014*Math.sin(u*Math.PI),-.39+u*.48],22,14,true),{smooth:false,tile:.08}),perforated);
    for(const edge of [-1,1]){
      box('Raised_crimson_thigh_bolster',[.047,.065,.44],red,[sx+edge*.16,.331+seatLift,-.15],.021);
      add('Sculpted_torso_wing',finishUpholstery(upholsteryLoft(t=>{const u=.08+t*.79,p=seatBack(u,edge>0?.96:.04),taper=Math.sin(t*Math.PI)**.6;return {center:[p[0],p[1],p[2]+.027],radius:[.012+.020*taper,.014+.027*taper]};}),{smooth:false,tile:.06}),red);
      line('Double_seat_seam',Array.from({length:20},(_,i)=>{const p=seatBack(.14+i/19*.70,edge>0?.82:.18);return[p[0],p[1],p[2]+.018];}),.00055,stitch);
    }
    box('Integrated_crimson_headrest',[.21,.116,.054],red,[sx,.867+seatLift,-.458],.022);
    box('Perforated_headrest_panel',[.165,.074,.012],perforated,[sx,.869+seatLift,-.426],.015);
    box('Titanium_harness_escutcheon',[.085,.032,.012],titanium,[sx,.807+seatLift,-.458],.007);
    box('Black_harness_aperture',[.055,.014,.014],recess,[sx,.807+seatLift,-.45],.005);
    box('Harness_buckle',[.033,.045,.034],titanium,[sx-side*.205,.354+seatLift,-.19],.006);
    line('Three_point_belt_webbing',[[side*(width-.07),.812+seatLift,-.48],[sx+side*.18,.59+seatLift,-.34],[sx+side*.20,.36+seatLift,-.18]],.007,black);
    for(let row=0;row<7;row++){
      const u=.18+row*.085;
      line('Tailored_seat_quilting',Array.from({length:9},(_,i)=>{const p=seatBack(u+.014*Math.abs(i-4),.5+(i/8-.5)*.60);return[p[0],p[1],p[2]+.017];}),.00045,stitch);
    }
  }

  steering.position.set(steer,dash-.075,.31);steering.rotation.x=.13;
  const rim=Array.from({length:49},(_,i)=>{const a=i/48*Math.PI*2;return[Math.cos(a)*.131,Math.max(-.095,Math.sin(a)*.127),0];});
  line('Alcantara_flat_bottom_steering_rim',rim,.012,black,steering,true);
  line('Crimson_steering_cross_stitch',rim.map(p=>[p[0]*.97,p[1]*.97,-.011]),.00048,stitch,steering,true);
  box('Oxblood_steering_center',[.101,.076,.034],black,[0,-.002,-.008],.015,steering);
  const wordmark=texture(384,64,c=>{c.clearRect(0,0,384,64);c.fillStyle='#c4c9d0';c.font='19px sans-serif';c.textAlign='center';c.fillText(brand,192,39);});
  const lettering=new Basic({name:`${brand}_steering_wordmark`,map:wordmark,color:'#c4c9d0',transparent:true,alphaTest:.35});materials.add(lettering);
  add('Inset_steering_wordmark',new Plane(.073,.014),lettering,[0,-.003,-.0235],[0,Math.PI,0],steering);
  box('Carbon_steering_top_marker',[.009,.014,.023],titanium,[0,.126,0],.003,steering);
  for(const side of [-1,1]){
    box('Steering_carbon_spoke',[.086,.024,.018],carbon,[side*.068,-.006,0],.005,steering);
    box('Steering_drive_mode_pad',[.038,.026,.014],black,[side*.067,-.003,-.013],.004,steering);
    for(let n=0;n<2;n++)cylinder('Steering_satin_switch',.0045,.007,titanium,[side*(.058+n*.018),-.002,-.022],steering);
    box('Fixed_carbon_shift_paddle',[.018,.078,.009],carbon,[side*.105,.015,.028],.005,steering);
  }
  box('Titanium_lower_steering_spoke',[.035,.073,.016],carbon,[0,-.052,0],.006,steering);
  const pedalX=driver;
  box('Driver_Alcantara_footwell',[.50,.016,.40],alcantara,[pedalX,.22,front-.12],.01);
  for(const [x,w]of [[pedalX-.065,.045],[pedalX+.065,.034]]){
    box('Brushed_titanium_pedal',[w,.10,.018],titanium,[x,.294,front-.065],.005,trim,[-.17,0,0]);
    for(let n=0;n<4;n++)box('Pedal_black_grip',[w*.68,.004,.003],recess,[x,.267+n*.018,front-.077],.0005);
  }
  box('Frameless_rear_view_mirror',[.17,.038,.020],black,[0,eye+.015,wind-.055],.01);
  box('Mirror_cool_satin_surface',[.144,.026,.002],titanium,[0,eye+.015,wind-.068],.006);
  box('Suede_roof_switch_console',[.11,.014,.085],alcantara,[0,eye+.065,.04],.008);
  for(const side of [-1,1]){
    box('Recessed_door_speaker',[.014,.067,.115],recess,[side*(width-.077),.414,.40],.01);
    for(let row=0;row<6;row++)box('Satin_speaker_grille',[.003,.002,.085],carbon,[side*(width-.086),.393+row*.008,.40],.0005);
  }

  const opticalMeshes=[];source.updateMatrixWorld(true);
  source.traverse(mesh=>{
    if(!mesh.isMesh||!layout.glass.test(mesh.name))return;
    for(const original of (Array.isArray(mesh.material)?mesh.material:[mesh.material])){
      if(!original)continue;
      const outside=original.clone(),interior=original.clone();
      for(const copy of [outside,interior]){copy.transmission=0;copy.transparent=true;copy.depthWrite=false;copy.side=DoubleSide;copy.forceSinglePass=true;copy.metalness=0;copy.roughness=.12;materials.add(copy);}
      outside.name=`${brand}_clear_exterior_glass`;outside.opacity=.27;outside.envMapIntensity=.26;
      interior.name=`${brand}_cabin_optical_glass`;interior.opacity=.022;interior.envMapIntensity=.06;
      opticalMeshes.push({mesh,original,outside,interior});mesh.material=outside;
    }
  });
  batchStatic(trim,geometries);batchStatic(shell,geometries);batchStatic(steering,geometries);group.add(trim,shell,steering);
  shell.traverse(object=>{if(object.isMesh)object.userData.enclosure=true;});
  group.traverse(object=>{if(object.isMesh){object.castShadow=false;object.receiveShadow=false;}});
  let meshCount=0,triangles=0;group.traverse(object=>{if(object.isMesh){meshCount++;triangles+=(object.geometry.index?.count??object.geometry.attributes.position.count)/3;}});
  const views={
    driver:{p:[driver,eye,-.12],t:[driver,dash+.01,front+.65],fov:74},
    passenger:{p:[-driver,eye-.025,-.15],t:[driver*.68,dash-.05,dashFront],fov:76},
    seats:{p:[0,eye-.035,.32],t:[0,id==='bmw-m4-widebody'?.70:.60,-.36],fov:80},
  };
  return {group,enclosure:shell,steering,views,
    stats:{available:true,authored:true,style:'bespoke black/crimson sport-cabin atelier',brand,seatCount:2,authoredParts,meshCount,triangles,glassObjects:opticalMeshes.length,sourceInterior:replacement.stats,sourceExteriorPreserved:true,floorClosed:true,firewallClosed:true},
    setMode(value){if(inside===value)return;inside=value;for(const item of opticalMeshes)item.mesh.material=value?item.interior:item.outside;},
    updateSteering(value){steering.rotation.z=-Math.max(-1,Math.min(1,value))*.12;},
    update(){},
    dispose(){if(disposed)return;disposed=true;replacement.dispose();for(const item of opticalMeshes)item.mesh.material=item.original;geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());group.removeFromParent();group.clear();},
  };
}
