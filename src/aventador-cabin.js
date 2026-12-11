/** Locally authored black/crimson Aventador cabin, fitted inside the supplied
 * exterior. Artistic trim, not a claim of factory-CAD or factory software. */
import {zt as Group,xe as Mesh,Rn as Box,To as Cylinder,di as Plane,Pt as Standard,Dn as Basic,
  Ut as Geometry,St as Attribute,d4 as Curve,z as Vector3,lt as DoubleSide} from './vendor/three.js';
import {upholsteryLoft} from './cabin-tailoring.js';
import {roundedBox} from './luxury-cabin.js';
import {batchStatic,canvasTexture,extrudePolygon} from './geometry-utils.js';
import {createCabinSurfaceTextures,finishUpholstery} from './cabin-surfaces.js';
import {clipInteriorSurface} from './cabin-fit.js';

export const AVENTADOR_CABIN_VIEWS={
  driver:{p:[.345,.942,-.11],t:[.335,.74,1.55],fov:76},
  passenger:{p:[-.35,.918,-.12],t:[.30,.67,.50],fov:77},
  seats:{p:[.015,.925,.32],t:[0,.64,-.39],fov:82},
};

export function createAventadorCabin({source}){
  const group=new Group(),trim=new Group(),enclosure=new Group(),steering=new Group();
  group.name='Aventador_black_crimson_cabin';enclosure.name='Aventador_opaque_cabin_enclosure';
  const geometries=new Set(),materials=new Set(),textures=new Set(),glass=[];
  let parts=0,disposed=false,inside=false;
  const texture=(w,h,draw)=>{if(typeof document==='undefined')return null;const t=canvasTexture(w,h,draw);textures.add(t);return t;};
  const surface=createCabinSurfaceTextures(texture);
  const material=(name,color,roughness=.8,metalness=0,extra={})=>{
    const m=new Standard({name:`Aventador_${name}`,color,roughness,metalness,envMapIntensity:.34,side:DoubleSide,...extra});materials.add(m);return m;
  };
  const black=material('obsidian_leather','#181a1e',.72,0,{bumpMap:surface.grain,bumpScale:.00012});
  const red=material('crimson_bolsters','#601827',.68,0,{bumpMap:surface.grain,bumpScale:.00015});
  const carbon=material('satin_carbon','#20242b',.58,.3,{map:surface.weave});
  const suede=material('Alcantara_liner','#151820',.97,0,{bumpMap:surface.grain,bumpScale:.0001});
  const insert=material('perforated_seat_centres','#17191d',.88,0,{map:surface.perforation});
  const metal=material('brushed_titanium','#969da6',.42,.75,{roughnessMap:surface.brushed});
  const dark=material('recessed_controls','#05090d',.98);
  const stitch=material('crimson_stitch','#b2495c',.95);
  const ambient=material('low_red_ambient','#a71f36',.8,0,{emissive:'#dd1838',emissiveIntensity:.38});
  const add=(name,g,m,position=[0,0,0],rotation=[0,0,0],parent=trim)=>{
    const mesh=new Mesh(g,m);mesh.name=name;mesh.position.set(...position);mesh.rotation.set(...rotation);
    mesh.castShadow=false;mesh.receiveShadow=false;geometries.add(g);parent.add(mesh);parts++;return mesh;
  };
  const box=(name,size,m,position,r=.008,parent=trim,rotation=[0,0,0])=>add(name,finishUpholstery(roundedBox(...size,r),{smooth:false,tile:.05}),m,position,rotation,parent);
  function patch(fn,columns=24,rows=16,flip=false){
    const positions=[],uv=[],indices=[];
    for(let y=0;y<=rows;y++)for(let x=0;x<=columns;x++){positions.push(...fn(y/rows,x/columns));uv.push(x/columns,y/rows);}
    for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){const a=y*(columns+1)+x,b=a+columns+1;indices.push(...(flip?[a,b,a+1,b,b+1,a+1]:[a,a+1,b,b,a+1,b+1]));}
    const g=new Geometry();g.setAttribute('position',new Attribute(positions,3));g.setAttribute('uv',new Attribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;
  }
  function line(name,points,r,m,parent=trim,closed=false){
    const curve=new Curve(points.map(p=>new Vector3(...p)),closed,'centripetal'),segments=Math.min(64,Math.max(12,points.length*2));
    const frames=curve.computeFrenetFrames(segments,closed),positions=[],uv=[],indices=[];
    for(let i=0;i<=segments;i++){
      const center=curve.getPointAt(i/segments);
      for(let j=0;j<=5;j++){const angle=j/5*Math.PI*2,n=frames.normals[i].clone().multiplyScalar(Math.cos(angle)).addScaledVector(frames.binormals[i],Math.sin(angle));positions.push(...center.clone().addScaledVector(n,r).toArray());uv.push(i/segments,j/5);}
    }
    for(let i=0;i<segments;i++)for(let j=0;j<5;j++){const a=i*6+j,b=a+6;indices.push(a,a+1,b,b,a+1,b+1);}
    const g=new Geometry();g.setAttribute('position',new Attribute(positions,3));g.setAttribute('uv',new Attribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return add(name,g,m,[0,0,0],[0,0,0],parent);
  }
  const cylinder=(name,r,h,m,position,parent=trim)=>add(name,new Cylinder(r,r,h,24),m,position,[Math.PI/2,0,0],parent);

  // The floor/firewall/bulkhead stop sightlines to tyres and the road. Door
  // shoulders stay below the supplied window openings, not over the glass.
  box('Closed_carbon_tub_floor',[1.47,.04,1.57],carbon,[0,.195,.16],.012,enclosure);
  box('Closed_front_firewall',[1.44,.43,.035],suede,[0,.405,.925],.008,enclosure);
  box('Rear_bulkhead',[1.37,.59,.025],suede,[0,.497,-.615],.012,enclosure);
  for(const side of [-1,1]){
    add('Continuous_inner_door_shell',patch((u,v)=>{const z=-.61+u*1.53,x=side*(.70+.032*Math.sin(u*Math.PI));return[x,.20+v*(.46-.065*u),z];},32,12,side>0),black,[0,0,0],[0,0,0],enclosure);
    box('Crimson_door_insert',[.027,.163,.87],red,[side*.706,.490,.04],.014);
    box('Wrapped_door_armrest',[.068,.048,.55],black,[side*.678,.553,.035],.015);
    line('Recessed_door_grab',[[side*.673,.604,-.13],[side*.646,.604,-.08],[side*.646,.604,.16],[side*.673,.604,.20]],.005,metal);
    line('Door_red_ambient_inlay',[[side*.697,.638,-.43],[side*.710,.635,.05],[side*.701,.610,.58]],.0014,ambient);
    line('Door_armrest_stitch',[[side*.643,.578,-.20],[side*.643,.578,.04],[side*.643,.578,.25]],.00045,stitch);
  }
  source.updateMatrixWorld(true);
  for(const mesh of source.getObjectsByProperty('isMesh',true)){
    if(!mesh.visible||!/^Body_[12]$/.test(mesh.name))continue;
    const g=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
    const lining=clipInteriorSurface(g,{indices:g.index.array},{min:[-.70,.91,-.61],max:[.70,1.15,.47],offset:-.004});g.dispose();
    if(lining.attributes.position.count)add('Source_fitted_inner_roof',finishUpholstery(lining,{smooth:false,tile:.05}),suede,[0,0,0],[0,0,0],enclosure);else lining.dispose();
  }

  // A continuous padded dash with an angular, tightly integrated instrument pod.
  add('Swept_dashboard_upper_pad',finishUpholstery(patch((u,v)=>{
    const x=(v*2-1)*.70,z=.505+u*.42,y=.737-.070*u+.017*Math.cos(x/.70*Math.PI/2);return[x,y,z];
  },40,16,true)),black);
  box('Closed_lower_dashboard',[1.37,.155,.15],black,[0,.655,.645],.017);
  box('Carbon_dash_belt',[1.37,.040,.047],carbon,[0,.677,.548],.006);
  line('Dash_double_red_seam',[[-.66,.745,.509],[-.30,.756,.505],[0,.758,.505],[.30,.756,.505],[.66,.745,.509]],.00055,stitch);
  line('Dash_low_ambient_channel',[[-.65,.700,.517],[0,.700,.517],[.65,.700,.517]],.0011,ambient);

  const pod=extrudePolygon([[-.167,-.060],[-.155,.054],[-.117,.080],[.117,.080],[.155,.054],[.167,-.060]],.043);
  add('Integrated_hexagonal_driver_binnacle',pod,carbon,[.345,.769,.579]);
  box('Driver_cluster_soft_brow',[.338,.018,.085],black,[.345,.853,.582],.007);
  const screenMap=texture(768,384,c=>{
    c.fillStyle='#05090d';c.fillRect(0,0,768,384);c.textAlign='center';c.fillStyle='#8e9ba8';c.font='15px sans-serif';c.fillText('AVENTADOR / NOVA ATELIER',384,41);
    c.strokeStyle='#994050';c.lineWidth=7;c.beginPath();c.arc(384,244,165,Math.PI*1.04,Math.PI*1.96);c.stroke();
    c.fillStyle='#eff1f4';c.font='300 102px sans-serif';c.fillText('099',384,238);c.fillStyle='#94a1af';c.font='18px sans-serif';c.fillText('KM / H',384,271);
    c.fillStyle='#a8b2bd';c.font='27px monospace';c.fillText('G 2',135,218);c.fillText('21°',641,218);
    c.font='14px sans-serif';c.fillText('NIGHT DRIVE    /    CINEMATIC DISPLAY',384,338);
  });
  const pixels=new Basic({name:'Aventador_driver_cluster_pixels',map:screenMap,color:screenMap?'#ffffff':'#0b1722',toneMapped:false});materials.add(pixels);
  add('Inset_driver_cluster_glass',new Plane(.291,.114),pixels,[.345,.775,.5568],[0,Math.PI,0]);
  function vent(x,y,z,w=.095){
    const shape=[[-w/2,-.022],[-w/2+.012,-.031],[w/2-.012,-.031],[w/2,-.022],[w/2,.022],[w/2-.012,.031],[-w/2+.012,.031],[-w/2,.022]];
    add('Octagonal_satin_vent_bezel',extrudePolygon(shape,.016),metal,[x,y,z]);
    add('Deep_black_vent_aperture',extrudePolygon(shape.map(([a,b])=>[a*.88,b*.80]),.017),dark,[x,y,z-.0004]);
    for(let row=-1;row<=1;row++)box('Vent_adjustable_louvre',[w*.74,.002,.006],black,[x,y+row*.012,z-.010],.0005);
  }
  for(const x of [-.605,.605,-.075,.075])vent(x,.741,.518,Math.abs(x)>.5?.095:.103);

  // Tunnel joins the front stack, with physical switch banks and red start cover.
  box('Enclosed_centre_tunnel',[.204,.19,1.15],carbon,[0,.345,.035],.025);
  box('Padded_console_armrest',[.190,.048,.31],black,[0,.458,-.355],.016);
  const stack=extrudePolygon([[-.090,.445],[-.108,.471],[-.113,.657],[-.098,.688],[.098,.688],[.113,.657],[.108,.471],[.090,.445]],.028);
  const sp=stack.attributes.position;for(let i=0;i<sp.count;i++)sp.setZ(i,sp.getZ(i)+.444+(sp.getY(i)-.445)*.45);stack.computeVertexNormals();add('Sculpted_connected_centre_stack',stack,carbon);
  const consoleMap=texture(512,512,c=>{
    c.fillStyle='#071018';c.fillRect(0,0,512,512);c.fillStyle='#a04b60';c.font='16px sans-serif';c.fillText('NOVA / NIGHT DRIVE',28,36);
    c.fillStyle='#e3e7ed';c.font='30px sans-serif';c.fillText('Midnight Drive',28,104);
    c.strokeStyle='#24313d';c.lineWidth=2;for(let y=145;y<360;y+=38){c.beginPath();c.moveTo(22,y);c.lineTo(490,y+38);c.stroke();}
    c.strokeStyle='#bd566c';c.lineWidth=5;c.beginPath();c.moveTo(300,350);c.bezierCurveTo(420,286,174,221,294,145);c.stroke();
    c.fillStyle='#bec7d1';c.font='19px sans-serif';c.fillText('21.0°      COMFORT      AUTO',28,451);c.font='13px sans-serif';c.fillText('LOCAL ARTWORK / NOT LIVE NAVIGATION',28,490);
  });
  const consolePixels=new Basic({name:'Aventador_integrated_console_pixels',map:consoleMap,color:consoleMap?'#ffffff':'#0b1722',toneMapped:false});materials.add(consolePixels);
  add('Integrated_centre_touch_display',new Plane(.166,.137),consolePixels,[0,.592,.493],[Math.atan(.45),Math.PI,0]);
  for(const side of [-1,1])line('Padded_console_edge',[[side*.096,.45,.439],[side*.120,.57,.502],[side*.104,.68,.550]],.009,black);
  for(let i=0;i<5;i++)box('Machined_console_toggle',[.020,.017,.027],metal,[-.062+i*.031,.458,.165],.003,trim,[-.25,0,0]);
  box('Red_protected_start_cover',[.048,.018,.055],red,[0,.471,.041],.005);
  for(const x of [-.06,.06]){cylinder('Climate_rotary_control',.017,.017,metal,[x,.491,.354]);cylinder('Climate_rotary_black_cap',.013,.018,black,[x,.491,.351]);}

  // Two sculpted bucket seats; all back/bolster surfaces lie inside the source
  // canopy and behind the forward-facing eye, never substituted exterior boxes.
  for(const side of [-1,1]){
    const sx=side*.345;
    const back=(u,v)=>{
      const across=v*2-1,half=.151+.021*Math.sin(u*Math.PI)-.030*Math.max(0,(u-.70)/.30);
      const x=across*half,y=.365+u*.548,z=-.285-.215*u-.020*Math.sin(u*Math.PI)+.060*Math.abs(across)**3+.012*Math.sin(u*Math.PI*2);
      return[sx+x,y,z];
    };
    add('Seat_continuous_carbon_back_shell',patch(back,20,28),carbon);
    add('Crimson_bucket_seat_back',patch((u,v)=>{const p=back(u,v);return[p[0],p[1],p[2]+.013];},20,28),red);
    const inset=(u,v)=>{
      const corner=.085,edge=Math.min(u,1-u),half=.31-(edge<corner?(1-Math.sqrt(Math.max(0,1-(1-edge/corner)**2)))*.095:0);
      return back(.10+u*.79,.5+(v*2-1)*half);
    };
    add('Continuous_perforated_back_insert',finishUpholstery(patch((u,v)=>{const p=inset(u,v);return[p[0],p[1],p[2]+.016];},20,28),{smooth:false,tile:.07}),insert);
    for(let row=0;row<8;row++)line('Tailored_hex_bucket_quilting',Array.from({length:9},(_,i)=>{const p=inset(.15+row*.085+.012*Math.abs(i-4),i/8);return[p[0],p[1],p[2]+.018];}),.00045,stitch);
    box('Carbon_seat_pan',[.379,.040,.535],carbon,[sx,.265,-.202],.019);
    add('Sculpted_bucket_seat_cushion',finishUpholstery(patch((u,v)=>[sx+(v*2-1)*.154,.300+.028*Math.abs(v*2-1)**2+.014*Math.sin(u*Math.PI),-.458+u*.510],24,16,true),{smooth:false,tile:.07}),insert);
    for(const edge of [-1,1]){
      box('Crimson_thigh_bolster',[.047,.071,.496],red,[sx+edge*.168,.329,-.20],.021);
      add('Integrated_torso_bolster',finishUpholstery(upholsteryLoft(t=>{const p=back(.08+t*.80,edge>0?.96:.04),taper=Math.sin(t*Math.PI)**.6;return {center:[p[0],p[1],p[2]+.026],radius:[.012+.021*taper,.013+.028*taper]};}),{smooth:false,tile:.06}),red);
      line('Seat_precision_edge_seam',Array.from({length:22},(_,i)=>{const p=inset(i/21,edge>0?1:0);return[p[0],p[1],p[2]+.017];}),.00055,stitch);
      line('Seat_cushion_seam',[[sx+edge*.125,.324,-.43],[sx+edge*.125,.326,-.21],[sx+edge*.125,.319,.025]],.00055,stitch);
    }
    box('Integrated_red_headrest',[.228,.130,.052],red,[sx,.883,-.488],.022);
    box('Perforated_headrest_inset',[.180,.090,.010],insert,[sx,.885,-.458],.017);
    box('Seatbelt_buckle',[.027,.039,.031],black,[sx-side*.213,.347,-.22],.005);
    box('Belt_release',[.021,.008,.021],red,[sx-side*.213,.370,-.22],.003);
    line('Three_point_belt_webbing',[[side*.641,.851,-.559],[sx+side*.194,.599,-.376],[sx+side*.214,.352,-.225]],.008,black);
  }

  steering.position.set(.345,.681,.310);steering.rotation.x=.16;
  const rim=Array.from({length:49},(_,i)=>{const a=i/48*Math.PI*2;return[Math.cos(a)*.135,Math.max(-.100,Math.sin(a)*.132),0];});
  line('Flat_bottom_Alcantara_steering_rim',rim,.013,black,steering,true);
  line('Steering_crimson_rim_stitch',rim.map(p=>[p[0]*.97,p[1]*.97,-.012]),.0005,stitch,steering,true);
  box('Steering_top_centre_marker',[.010,.014,.027],red,[0,.132,0],.003,steering);
  for(const side of [-1,1]){
    box('Integrated_carbon_spoke',[.097,.028,.020],carbon,[side*.077,-.003,0],.005,steering);
    box('Steering_control_pod',[.042,.029,.014],black,[side*.076,-.002,-.014],.005,steering);
    for(let i=0;i<2;i++)cylinder('Steering_switch',.0045,.006,metal,[side*(.065+i*.019),-.001,-.024],steering);
    box('Fixed_shift_paddle',[.022,.082,.008],carbon,[side*.110,.012,.030],.006,steering);
  }
  box('Lower_Y_steering_spoke',[.028,.094,.019],carbon,[0,-.057,0],.007,steering);
  box('Integrated_steering_airbag',[.096,.075,.035],black,[0,-.005,-.008],.016,steering);
  const wordmark=texture(256,64,c=>{c.clearRect(0,0,256,64);c.fillStyle='#b1b9c3';c.font='19px sans-serif';c.textAlign='center';c.fillText('AVENTADOR',128,38);});
  const lettering=new Basic({name:'Aventador_inset_steering_lettering',map:wordmark,color:'#c4c8ce',alphaTest:.35,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});materials.add(lettering);
  add('Steering_surface_inset_lettering',new Plane(.067,.017),lettering,[0,-.006,-.0258],[0,Math.PI,0],steering);
  cylinder('Steering_column_shroud',.028,.20,black,[.345,.684,.419]);
  box('Driver_footwell_mat',[.47,.014,.45],suede,[.345,.227,.632],.012);
  for(const [x,w]of [[.290,.056],[.421,.033]]){
    box('Titanium_pedal',[w,.105,.019],metal,[x,.307,.844],.006,trim,[-.20,0,0]);
    for(let i=0;i<4;i++)box('Pedal_rubber_grip',[w*.72,.004,.003],black,[x,.275+i*.018,.831],.0005);
  }
  box('Rear_view_mirror',[.179,.046,.019],black,[0,.947,.398],.012);
  box('Mirror_satin_glass',[.156,.031,.002],metal,[0,.947,.387],.007);
  box('Overhead_map_console',[.103,.014,.100],suede,[0,1.008,-.020],.008);
  for(const side of [-1,1]){
    box('Recessed_door_speaker',[.012,.075,.13],dark,[side*.674,.426,.39],.01);
    for(let row=0;row<6;row++)box('Satin_speaker_grille',[.003,.002,.105],carbon,[side*.665,.401+row*.009,.39],.0005);
    line('Door_double_crimson_stitch',[[side*.669,.578,-.19],[side*.669,.579,.05],[side*.669,.573,.27]],.0005,stitch);
  }

  // Source glass objects keep their original materials for restoration. The
  // optical copies reveal the new cabin without repainting any exterior buffer.
  for(const mesh of source.getObjectsByProperty('isMesh',true)){
    if(!['Front_Window','Back_Side_Windows','Door_Windows','Back_Window'].includes(mesh.name))continue;
    const original=mesh.material,outside=original.clone(),interior=original.clone();
    for(const m of [outside,interior]){m.transmission=0;m.transparent=true;m.depthWrite=false;m.side=DoubleSide;m.forceSinglePass=true;m.metalness=0;m.roughness=.12;materials.add(m);}
    outside.name='Aventador_exterior_optical_glass';outside.opacity=.28;outside.color.set('#738799');outside.envMapIntensity=.30;
    interior.name='Aventador_interior_optical_glass';interior.opacity=.022;interior.color.set('#bac9d8');interior.envMapIntensity=.08;
    glass.push({mesh,original,outside,interior});mesh.material=outside;
  }
  batchStatic(trim,geometries);batchStatic(enclosure,geometries);batchStatic(steering,geometries);group.add(trim,enclosure,steering);
  enclosure.traverse(m=>{if(m.isMesh)m.userData.enclosure=true;});
  group.traverse(m=>{if(m.isMesh){m.castShadow=false;m.receiveShadow=false;}});
  let triangles=0,meshCount=0;group.traverse(m=>{if(m.isMesh){meshCount++;triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;}});
  return {group,enclosure,steering,views:AVENTADOR_CABIN_VIEWS,
    stats:{available:true,authored:true,style:'black/crimson sport cabin · Nova artistic build',sourceExteriorPreserved:true,seatCount:2,authoredParts:parts,meshCount,triangles,
      floorClosed:true,firewallClosed:true,glassObjects:glass.length},
    setMode(value){if(inside===value)return;inside=value;glass.forEach(g=>g.mesh.material=inside?g.interior:g.outside);},
    updateSteering(value){steering.rotation.z=-Math.max(-1,Math.min(1,value))*.12;},
    dispose(){if(disposed)return;disposed=true;glass.forEach(g=>g.mesh.material=g.original);geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());group.removeFromParent();group.clear();},
  };
}
