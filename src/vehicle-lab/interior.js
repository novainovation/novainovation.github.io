import {T,patchGeometry,solidPanel,canvasTexture} from './primitives.js';
import {mix,pillarAngle} from './designs.js';

function stitchedCurve(b,name,points,material,parent) {
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),false,'centripetal');
  const count=Math.max(16,Math.round(curve.getLength()/.0045)),g=new T.TubeGeometry(curve,count,.00065,5,false);
  const index=[];for(let segment=0;segment<count;segment+=2){
    const start=segment*5*6;for(let i=start;i<start+5*6;i++)index.push(g.index.getX(i));
  }
  g.setIndex(index);b.add(name,g,material,[0,0,0],[0,0,0],parent);
}

function display(b,name,width,height,position,tilt,paint,parent) {
  const texture=canvasTexture(768,512,paint);if(texture)b.textures.add(texture);
  const material=new T.MeshBasicMaterial({name:`${name}_pixels`,map:texture,color:texture?'#fff':'#173442',toneMapped:false});b.materials.add(material);
  const frame=new T.Group();frame.name=`${name}_mount`;frame.position.set(...position);frame.rotation.x=tilt;parent.add(frame);
  b.box(`${name}_machined_bezel`,[width+.022,height+.022,.025],b.uiMaterials.carbon,[0,0,.017],.015,frame);
  b.add(name,new T.PlaneGeometry(width,height),material,[0,0,0],[0,Math.PI,0],frame);
}

export function buildInterior(b,d,s,m) {
  b.uiMaterials=m;
  const cabin=new T.Group();cabin.name='Interior';b.root.add(cabin);
  const enclosure=new T.Group();enclosure.name='Cabin_enclosure';cabin.add(enclosure);
  const zShift=d.cabinShift,driverX=.355,eye=[driverX,1.015,-.48+zShift];
  const front=d.cabinFront-.015,back=d.cabinRear+.025;
  const {canopy,canopyWidth,height}=s;
  const add=b.add;
  // Opaque floor, front firewall and rear bulkhead remain visible in ALL camera modes.
  b.box('Opaque_carbon_tub_floor',[1.42,.050,front-back+.08],m.liner,[0,.235,(front+back)/2],.020,enclosure);
  for(const [z,frontWall]of [[front,true],[back,false]]){
    add(frontWall?'Sealed_front_firewall':'Sealed_rear_bulkhead',patchGeometry((u,v)=>{
      const x=mix(-canopyWidth(z),canopyWidth(z),u);return[x,mix(.22,height(x,z)-.006,v),z];
    },48,16,{flip:frontWall}),m.liner,[0,0,0],[0,0,0],enclosure);
  }
  for(const side of [-1,1]){
    add('Full_height_door_inner_shell',patchGeometry((u,v)=>{
      const z=mix(back-.01,front+.01,u),x=side*(canopyWidth(z)-.024);
      const roof=canopy(Math.asin(x/canopyWidth(z)),z)[1];
      return[x,mix(.22,Math.min(height(x,z)+.012,roof-.012),v),z];
    },80,24,{flip:side<0}),m.liner,[0,0,0],[0,0,0],enclosure);
    b.line('Window_sill_padded_roll',Array.from({length:56},(_,i)=>{
      const z=mix(back,front,i/55),x=side*(canopyWidth(z)-.025),roof=canopy(Math.asin(x/canopyWidth(z)),z)[1];
      return[x,Math.min(height(x,z)+.004,roof-.024),z];
    }),.018,m.leather,enclosure);
    add('A_pillar_inner_trim',patchGeometry((u,v)=>{
      const z=mix(d.roofEnd,d.cabinFront,u),q=side*pillarAngle(u,v,.0425),p=canopy(q,z);
      p[0]-=side*.008;p[1]-=.018;return p;
    },48,10,{flip:side>0}),m.headliner,[0,0,0],[0,0,0],enclosure);
    add('C_pillar_inner_trim',patchGeometry((u,v)=>{
      const z=mix(d.cabinRear,d.roofStart,u),q=side*mix(.69,Math.PI/2,v),p=canopy(q,z);p[1]-=.018;return p;
    },32,24,{flip:side>0}),m.headliner,[0,0,0],[0,0,0],enclosure);
  }
  add('Continuous_roof_headliner',patchGeometry((u,v)=>{
    const p=canopy(mix(-.77,.77,v),mix(d.roofStart,d.roofEnd,u));p[1]-=.018;return p;
  },48,40,{flip:true}),m.headliner,[0,0,0],[0,0,0],enclosure);

  // Sculpted, padded dashboard over a closed lower dash: no floating metal rail.
  const dashBack=.38+zShift,dashFront=d.cabinFront-.018;
  const dashPoint=(u,v)=>{
    const z=mix(dashBack,dashFront,u),x=mix(-1,1,v)*(canopyWidth(z)-.042);
    const roof=canopy(Math.asin(x/canopyWidth(z)),z)[1];
    const y=Math.min(mix(.782,height(x,d.cabinFront)-.018,u)+.020*Math.cos(x/.69*Math.PI/2)*Math.sin(u*Math.PI),roof-.026);
    return[x,y,z];
  };
  for(const side of [0,1])add('Dashboard_contoured_side_closure',patchGeometry((u,v)=>{
    const p=dashPoint(u,side);p[1]=mix(.555,p[1],v);return p;
  },40,16,{flip:side===1}),m.alcantara,[0,0,0],[0,0,0],cabin);
  add('Dashboard_closed_front_apron',patchGeometry((u,v)=>{
    const p=dashPoint(0,u);p[1]=mix(.555,p[1],v);return p;
  },48,16,{flip:true}),m.alcantara,[0,0,0],[0,0,0],cabin);
  add('Dashboard_sculpted_upper_skin',patchGeometry((u,v)=>{
    return dashPoint(u,v);
  },48,64),m.alcantara,[0,0,0],[0,0,0],cabin);
  const dashSeam=Array.from({length:72},(_,i)=>{const x=mix(-.63,.63,i/71);return[x,.786+.004*Math.cos(x*3),.40+zShift];});
  stitchedCurve(b,'Dashboard_double_stitch_outer',dashSeam,m.stitch,cabin);
  stitchedCurve(b,'Dashboard_double_stitch_inner',dashSeam.map(p=>[p[0],p[1]+.006,p[2]+.009]),m.stitch,cabin);
  b.box('Dashboard_carbon_instrument_shelf',[1.24,.032,.048],m.carbon,[0,.705,.436+zShift],.010,cabin);
  b.line('Dashboard_subtle_ambient_channel',[[-.61,.720,.417+zShift],[0,.722,.417+zShift],[.61,.720,.417+zShift]],.0018,m.ambient,cabin);
  b.add('Open_front_instrument_binnacle',patchGeometry((u,v)=>{
    const a=v*Math.PI;return[driverX+Math.cos(a)*.18,.771+Math.sin(a)*.156,mix(.44,.56,u)+zShift];
  },16,40,{flip:true}),m.alcantara,[0,0,0],[0,0,0],cabin);
  b.box('Instrument_rear_housing',[.325,.14,.045],m.rubber,[driverX,.842,.54+zShift],.020,cabin);
  display(b,'Driver_digital_cluster',.286,.135,[driverX,.845,.423+zShift],.08,(c,w,h)=>{
    c.fillStyle='#071016';c.fillRect(0,0,w,h);c.strokeStyle='#3e4e54';c.lineWidth=4;c.strokeRect(12,12,w-24,h-24);
    c.strokeStyle=d.accent;c.lineWidth=16;c.beginPath();c.arc(w*.5,h*.51,h*.34,Math.PI*.85,Math.PI*2.15);c.stroke();
    c.textAlign='center';c.fillStyle='#e3ebef';c.font='500 139px monospace';c.fillText('000',w*.5,h*.59);
    c.font='500 24px monospace';c.fillStyle='#a1afb5';c.fillText('KM/H',w*.5,h*.72);
    c.textAlign='left';c.font='23px monospace';c.fillStyle=d.accent;c.fillText('P',40,64);c.fillStyle='#cbd6d9';c.fillText('STUDIO',40,h-40);
    c.textAlign='right';c.fillText('21°C',w-40,64);c.font='20px sans-serif';c.fillText(d.fins?'JESKO ABSOLUT':'NOCTURNE GT',w-40,h-40);
    for(let i=0;i<9;i++){c.fillStyle=i<5?'#809393':'#a98463';c.fillRect(180+i*46,40,25,8);}
  },cabin);

  for(const x of [-.535,.555]){
    b.cylinder('Vent_dark_plenum',.033,.025,m.intake,[x,.771,.441+zShift],'z',cabin,40);
    b.add('Vent_satin_metal_surround',new T.TorusGeometry(.036,.003,8,48),m.titanium,[x,.771,.428+zShift],[0,0,0],cabin);
    for(let i=-2;i<=2;i++)b.box('Vent_adjustable_louvre',[.048,.0025,.010],m.mesh,[x,.771+i*.009,.425+zShift],.001,cabin);
    b.box('Vent_center_tab',[.009,.018,.014],m.titanium,[x,.771,.418+zShift],.003,cabin);
  }
  b.box('Passenger_horizontal_vent',[.37,.026,.022],m.intake,[-.215,.738,.423+zShift],.009,cabin);
  for(let i=0;i<20;i++)b.box('Passenger_vent_fin',[.003,.017,.014],m.mesh,[-.38+i*.017,.738,.409+zShift],.001,cabin);

  // Console has an enclosed tunnel, switch bank, portrait touch UI and cup recesses.
  b.box('Closed_center_tunnel',[.238,.265,1.30],m.carbon,[0,.405,-.06+zShift],.052,cabin);
  b.box('Center_console_padded_armrest',[.217,.070,.37],m.leather,[0,.562,-.52+zShift],.028,cabin);
  b.box('Center_console_screen_mount',[.208,.295,.070],m.carbon,[0,.658,.345+zShift],.026,cabin,[.30,0,0]);
  display(b,'Portrait_SmartCenter',.169,.246,[0,.661,.297+zShift],.30,(c,w,h)=>{
    c.fillStyle='#081117';c.fillRect(0,0,w,h);c.fillStyle='#d7e2e6';c.textAlign='left';c.font='500 35px sans-serif';c.fillText('Good evening.',48,65);
    c.fillStyle=d.accent;c.font='24px monospace';c.fillText(d.fins?'JESKO / ABSOLUT':'NOVA / NOCTURNE',48,105);
    c.strokeStyle='#24383e';c.lineWidth=3;for(let y=145;y<420;y+=84){c.strokeRect(42,y,684,64);}
    c.fillStyle='#cbd7dc';c.font='26px sans-serif';['VEHICLE  /  PARK','CLIMATE  /  21.0°','AUDIO  /  STUDIO','DRIVE PROFILE'].forEach((t,i)=>c.fillText(t,66,187+i*84));
  },cabin);
  for(const side of [-1,1]){
    b.cylinder('Console_knurled_climate_dial',.023,.020,m.titanium,[side*.061,.552,.143+zShift],'y',cabin,48);
    b.cylinder('Console_dial_inset',.018,.023,m.intake,[side*.061,.553,.143+zShift],'y',cabin,40);
    for(let i=0;i<20;i++){const a=i/20*Math.PI*2;b.box('Dial_grip_serration',[.0018,.013,.0035],m.mesh,[side*.061+Math.cos(a)*.022,.555,.143+zShift+Math.sin(a)*.022],.0006,cabin,[0,-a,0]);}
  }
  for(let i=0;i<4;i++){
    b.box('Console_backlit_push_button',[.031,.012,.028],m.intake,[mix(-.075,.075,i/3),.551,.054+zShift],.006,cabin);
    b.box('Console_button_etched_mark',[.010,.001,.0015],m.stitch,[mix(-.075,.075,i/3),.558,.054+zShift],.0004,cabin);
  }
  b.cylinder('Drive_selector_titanium_dial',.031,.024,m.titanium,[0,.557,-.064+zShift],'y',cabin,48);
  b.cylinder('Drive_selector_glass_center',.024,.027,m.lens,[0,.56,-.064+zShift],'y',cabin,40);
  for(const z of [-.215,-.36]){
    b.cylinder('Cupholder_dark_recess',.041,.014,m.intake,[0,.540,z+zShift],'y',cabin,40);
    b.add('Cupholder_satin_ring',new T.TorusGeometry(.043,.002,6,40),m.titanium,[0,.548,z+zShift],[Math.PI/2,0,0],cabin);
  }

  for(const side of [-1,1]){
    const sx=side*driverX;
    b.box('Seat_structural_carbon_pan',[.398,.067,.51],m.carbon,[sx,.345,-.35+zShift],.034,cabin);
    b.add('Seat_sculpted_back_shell',solidPanel([[-.185,.43],[-.214,.72],[-.18,.90],[-.105,1.00],[.105,1.00],[.18,.90],[.214,.72],[.185,.43]],.055,.018),m.carbon,[sx,0,-.50+zShift],[-Math.atan(.145/.45),0,0],cabin);
    b.box('Seat_cushion_closed_padding',[.307,.055,.448],m.leather,[sx,.394,-.35+zShift],.025,cabin);
    b.add('Seat_contoured_base_cushion',patchGeometry((u,v)=>{
      const x=mix(-.155,.155,v),z=mix(-.58,-.13,u)+zShift;
      return[sx+x,.405+.030*Math.cos(v*Math.PI-Math.PI/2)+.010*Math.sin(u*Math.PI),z];
    },32,32),m.leather,[0,0,0],[0,0,0],cabin);
    b.add('Seat_contoured_back_insert',patchGeometry((u,v)=>{
      const x=mix(-.143,.143,v),y=mix(.46,.91,u),z=-.57+zShift-.145*u+.018*Math.sin(u*Math.PI)+.020*Math.pow(Math.abs(x/.143),3);
      return[sx+x,y,z];
    },40,32,{flip:true}),m.leather,[0,0,0],[0,0,0],cabin);
    b.sphere('Seat_padded_headrest',[.102,.090,.046],m.leather,[sx,.967,-.695+zShift],cabin);
    for(const edge of [-1,1]){
      const base=b.sphere('Seat_raised_thigh_bolster',[.043,.055,.225],m.leather,[sx+edge*.18,.442,-.35+zShift],cabin);base.rotation.z=edge*.10;
      const bolster=b.sphere('Seat_sculpted_torso_bolster',[.043,.217,.057],m.leather,[sx+edge*.173,.68,-.625+zShift],cabin);bolster.rotation.x=-Math.atan(.145/.45);
      const seam=Array.from({length:30},(_,i)=>{const u=i/29;return[sx+edge*.133,mix(.47,.90,u),-.544+zShift-.145*u+.018*Math.sin(u*Math.PI)];});
      stitchedCurve(b,'Seat_contrast_back_stitch',seam,m.stitch,cabin);
      stitchedCurve(b,'Seat_cushion_edge_stitch',Array.from({length:25},(_,i)=>[sx+edge*.143,.421,mix(-.55,-.16,i/24)+zShift]),m.stitch,cabin);
    }
    for(let i=0;i<6;i++)b.line('Seat_insert_vertical_tailoring',Array.from({length:20},(_,j)=>{
      const u=j/19;return[sx+mix(-.10,.10,i/5),mix(.48,.88,u),-.544+zShift-.145*u+.018*Math.sin(u*Math.PI)];
    }),.0007,m.seam,cabin);
    b.box('Seatbelt_buckle',[.028,.045,.030],m.rubber,[sx-side*.22,.443,-.40+zShift],.007,cabin);
    b.box('Seatbelt_release_button',[.024,.009,.022],m.buckle,[sx-side*.22,.468,-.40+zShift],.004,cabin);
    b.line('Seatbelt_webbing',[[side*.64,.87,-.78+zShift],[sx+side*.19,.66,-.63+zShift],[sx+side*.22,.43,-.44+zShift]],.010,m.belt,cabin);
    b.label('Seat_headrest_emboss',d.fins?'J E S K O':'N O V A',.09,.022,[sx,.967,-.648+zShift],null,cabin,[0,0,0]);

    // Door furniture is mounted inside the opaque, full-height shell.
    const ix=side*(canopyWidth(-.12+zShift)-.053);
    b.box('Door_padded_insert',[.032,.205,1.02],m.leather,[ix,.532,-.10+zShift],.018,cabin);
    b.box('Door_wrapped_armrest',[.080,.060,.53],m.alcantara,[ix-side*.033,.574,-.11+zShift],.021,cabin);
    b.line('Door_recessed_metal_grab',[[ix-side*.033,.63,-.26+zShift],[ix-side*.068,.63,-.19+zShift],[ix-side*.069,.63,.05+zShift],[ix-side*.030,.63,.11+zShift]],.008,m.titanium,cabin);
    b.line('Door_subtle_ambient_inlay',[[ix-side*.020,.683,-.58+zShift],[ix-side*.020,.683,-.08+zShift],[ix-side*.020,.687,.35+zShift]],.0015,m.ambient,cabin);
    stitchedCurve(b,'Door_armrest_double_stitch',[[ix-side*.069,.602,-.34+zShift],[ix-side*.069,.603,-.10+zShift],[ix-side*.069,.602,.11+zShift]],m.stitch,cabin);
    b.cylinder('Door_speaker_baffle',.077,.009,m.carbon,[ix-side*.024,.405,.32+zShift],'x',cabin,48);
    b.add('Door_speaker_titanium_ring',new T.TorusGeometry(.075,.0015,6,48),m.titanium,[ix-side*.030,.405,.32+zShift],[0,Math.PI/2,0],cabin);
    for(let row=-5;row<=5;row++)for(let col=-5;col<=5;col++)if(row*row+col*col<28)
      b.cylinder('Speaker_perforation',.0022,.001,m.intake,[ix-side*.031,.405+row*.011,.32+zShift+col*.011],'x',cabin,6);
    for(let i=0;i<3;i++){
      b.box('Window_switch_rocker',[.021,.009,.026],m.rubber,[ix-side*.047,.608,-.07+zShift+i*.034],.004,cabin);
      b.box('Window_switch_mark',[.010,.001,.0015],m.stitch,[ix-side*.047,.614,-.07+zShift+i*.034],.0004,cabin);
    }
    b.box('Carpeted_footwell',[.47,.018,.66],m.carpet,[sx,.275,.42+zShift],.025,cabin);
    b.line('Floor_mat_bound_edge',[[sx-.205,.287,.13+zShift],[sx+.205,.287,.13+zShift],[sx+.205,.287,.70+zShift],[sx-.205,.287,.70+zShift],[sx-.205,.287,.13+zShift]],.002,m.seam,cabin);
  }
  for(const [x,w,h]of [[.29,.069,.12],[.43,.043,.145]]){
    b.box('Machined_pedal',[w,h,.024],m.titanium,[x,.38,.765+zShift],.011,cabin,[-.22,0,0]);
    for(let i=0;i<5;i++)b.box('Pedal_rubber_grip',[w*.72,.004,.003],m.rubber,[x,.34+i*.017,.749+zShift],.001,cabin);
  }
  b.box('Driver_dead_pedal',[.075,.18,.025],m.carbon,[.55,.37,.75+zShift],.010,cabin,[-.26,0,0]);

  const steering=new T.Group();steering.name='Steering';steering.position.set(driverX,.797,.155+zShift);steering.rotation.x=.20;
  const rim=[];for(let i=0;i<72;i++){
    const a=i/72*Math.PI*2,x=Math.cos(a)*.158,y=Math.max(-.116,Math.sin(a)*.154);rim.push([x,y,0]);
  }
  b.line('Stitched_suede_D_rim',rim,.0145,m.suede,steering,true);
  b.line('Steering_rim_inner_stitch',rim.map(p=>[p[0]*.965,p[1]*.965,-.014]),.0008,m.stitch,steering,true);
  b.box('Steering_center_marker',[.012,.017,.031],m.accent,[0,.154,0],.004,steering);
  for(const side of [-1,1]){
    b.add('Sculpted_multifunction_spoke',solidPanel([[side*.040,-.022],[side*.136,-.014],[side*.135,.024],[side*.045,.027]],.018,.007),m.carbon,[0,0,0],[0,0,0],steering);
    b.box('Thumb_control_pod',[.057,.035,.018],m.rubber,[side*.084,.004,-.016],.009,steering);
    for(let i=0;i<2;i++)b.cylinder('Steering_thumb_button',.007,.006,m.titanium,[side*(.071+i*.021),.005,-.028],'z',steering,20);
    b.box('Paddle_shift_casting',[.023,.095,.009],m.carbon,[side*.110,.014,.037],.010,steering,[0,0,-side*.10]);
    b.label('Paddle_shift_engraving',side>0?'+':'−',.013,.020,[side*.110,.028,.030],null,steering);
  }
  b.add('Steering_lower_y_spoke',solidPanel([[-.020,-.027],[-.014,-.105],[.014,-.105],[.020,-.027]],.017,.005),m.carbon,[0,0,.002],[0,0,0],steering);
  b.box('Airbag_padded_center',[.113,.092,.042],m.leather,[0,-.004,-.016],.021,steering);
  b.label('Steering_satin_brand',d.fins?'KOENIGSEGG':'N O V A',.065,.014,[0,-.006,-.039],null,steering);
  b.cylinder('Closed_steering_column_shroud',.027,.18,m.rubber,[driverX,.775,.34+zShift],'z',cabin,32);
  b.batch(steering);cabin.add(steering);

  const mirrorZ=.32+zShift,mirrorRoof=canopy(0,mirrorZ)[1],mirrorY=mirrorRoof-.075;
  b.box('Rear_view_mirror_bezel',[.205,.058,.018],m.rubber,[0,mirrorY,mirrorZ],.015,cabin);
  b.box('Rear_view_mirror_glass',[.182,.040,.002],m.mirror,[0,mirrorY,mirrorZ-.011],.010,cabin);
  b.rod('Mirror_mount',[0,mirrorY+.025,mirrorZ+.01],[0,mirrorRoof-.018,mirrorZ-.025],.006,m.rubber,cabin);
  for(const side of [-1,1]){
    const z=.10+zShift,x=side*.30;
    const roofHeights=[];
    for(const dx of [-.116,.116])for(const dz of [-.056,.056])roofHeights.push(canopy(Math.asin((x+dx)/canopyWidth(z+dz)),z+dz)[1]);
    const y=Math.min(...roofHeights)-.024;
    b.box('Stowed_sun_visor',[.23,.018,.11],m.headliner,[x,y,z],.010,cabin);
  }
  const overheadY=canopy(0,-.14+zShift)[1]-.028;
  b.box('Overhead_switch_console',[.116,.015,.13],m.carbon,[0,overheadY,-.14+zShift],.011,cabin);
  for(const side of [-1,1])b.box('Overhead_frosted_map_light',[.032,.004,.042],m.mapLight,[side*.032,overheadY-.011,-.14+zShift],.006,cabin);

  // Keep enclosure as a separate subtree for ray-occlusion verification.
  cabin.remove(enclosure);cabin.remove(steering);
  b.batch(cabin);b.batch(enclosure);cabin.add(enclosure,steering);
  enclosure.traverse(o=>{if(o.isMesh)o.userData.enclosure=true;});
  return {cabin,steering,enclosure,eye,
    camera:{position:eye,target:[driverX,.997,3.5+zShift],fov:58},
  };
}
