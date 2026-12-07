/**
 * First-live-action-era inspired long-nose Optimus fan-art, built locally.
 * One articulated assembly: the visible truck panels actually move into robot
 * positions. No cross-fade to another mesh and no autonomous walk timer.
 */
import {
  zt as Group, xe as Mesh, Rn as BoxGeometry, To as CylinderGeometry,
  Pt as StandardMaterial, dn as PhysicalMaterial, z as Vector3,
} from './vendor/three.js';
import { roundedBox, latheX, ringX, canvasTexture, autobotTexture, extrudePolygon, bakeByMaterial } from './optimus-truck.js';
import { createDetailedCabin } from './detailed-cabin.js';
import { sampleAction } from './cinematic-math.js';

export const VEHICLE_ID='optimus-longnose-transformer';
export const CABIN_LABEL='NOVA · COCKPIT POV';
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
const interval=(t,a,b)=>smooth((t-a)/(b-a));

export function createLongnoseOptimus({mobile=false}={}){
  const root=new Group();root.name='Nova_Optimus_Longnose_Transform_Rig';
  const materials=new Set(),textures=new Set(),sourceGeometry=new Set(),wheels=[],joints=[],modules=[];
  let partCount=0;
  const material=(name,color,roughness=.35,metalness=.4,extra={})=>{
    const m=new PhysicalMaterial({name,color,roughness,metalness,envMapIntensity:1.4,...extra});materials.add(m);return m;
  };
  const red=material('Crimson_flame_enamel','#a91625',.22,.45,{clearcoat:1,clearcoatRoughness:.16});
  const blue=material('Midnight_cobalt_enamel','#102d68',.23,.5,{clearcoat:1,clearcoatRoughness:.18});
  const chrome=material('Machined_chrome','#b8c5cd',.19,.96,{envMapIntensity:1.75});
  const steel=material('Titanium_mechanism','#617082',.34,.82);
  const dark=material('Dark_mechanical_core','#151c26',.5,.7);
  const black=material('Rubber_and_seals','#11151c',.85,.05);
  const tyreMat=material('Truck_tyres','#191d23',.96,.01);
  const glass=material('Cab_glass','#356f94',.11,.24,{transparent:true,opacity:.7,depthWrite:false,clearcoat:1});
  const lamp=material('White_headlamps','#e6f1ff',.15,.15,{emissive:'#c9e3ff',emissiveIntensity:1.6});
  const amber=material('Amber_lamps','#e98d18',.25,.2,{emissive:'#ff6608',emissiveIntensity:1});
  const cyan=material('Energon_blue','#4ecbff',.2,.4,{emissive:'#159bff',emissiveIntensity:2.5});
  const tail=material('Red_tail_lights','#c3192f',.2,.1,{emissive:'#f41226',emissiveIntensity:1.5});
  const vinyl=material('Cab_vinyl','#292b30',.83,.02);
  const flameTexture=canvasTexture(1024,512,c=>{
    c.clearRect(0,0,1024,512);c.fillStyle='#df2636';c.strokeStyle='#ed873c';c.lineWidth=3;
    for(let i=0;i<4;i++){
      const y=62+i*116;c.beginPath();c.moveTo(0,y-48);
      c.bezierCurveTo(220,y+65,330,y-105,610+i*95,y-20);
      c.bezierCurveTo(455,y-28,485,y+34,805+i*54,y+8);
      c.bezierCurveTo(655,y+37,722,y+60,1024,y-8);
      c.bezierCurveTo(790,y+105,450,y+50,310,y+72);
      c.bezierCurveTo(110,y+84,150,y+24,0,y+48);c.closePath();c.fill();c.stroke();
    }
  });textures.add(flameTexture);
  const flames=new StandardMaterial({name:'Red_gold_flame_graphics',map:flameTexture,transparent:true,depthWrite:false,roughness:.4,metalness:.25});materials.add(flames);
  const emblemTexture=autobotTexture();textures.add(emblemTexture);
  const emblem=new StandardMaterial({name:'Autobot_emblem',map:emblemTexture,transparent:true,depthWrite:false,metalness:.25,roughness:.4});materials.add(emblem);

  const add=(parent,name,geometry,mat,pos,rot)=>{
    sourceGeometry.add(geometry);const mesh=new Mesh(geometry,mat);mesh.name=name;mesh.position.set(...pos);if(rot)mesh.rotation.set(...rot);
    parent.add(mesh);partCount++;return mesh;
  };
  const box=(parent,name,size,mat,pos,r=.02)=>add(parent,name,r?roundedBox(...size,r):new BoxGeometry(...size),mat,pos);
  const cyl=(parent,name,r,length,mat,pos,axis='y',segments=mobile?20:32)=>{
    const m=add(parent,name,new CylinderGeometry(r,r,length,segments),mat,pos);
    if(axis==='x')m.rotation.z=Math.PI/2;if(axis==='z')m.rotation.x=Math.PI/2;return m;
  };
  const rod=(parent,name,a,b,r,mat=steel)=>{
    const start=new Vector3(...a),end=new Vector3(...b),d=end.clone().sub(start);
    const mesh=cyl(parent,name,r,d.length(),mat,start.add(end).multiplyScalar(.5).toArray());
    mesh.quaternion.setFromUnitVectors(new Vector3(0,1,0),d.normalize());return mesh;
  };
  const ring=(parent,name,r,tube,mat,pos,axis='x')=>{
    const mesh=add(parent,name,ringX(r,tube,mobile?32:48),mat,pos);
    if(axis==='z')mesh.rotation.y=Math.PI/2;if(axis==='y')mesh.rotation.z=Math.PI/2;return mesh;
  };
  const panel=(parent,name,size,mat,pos,rotation)=>add(parent,name,new BoxGeometry(...size),mat,pos,rotation);
  function finish(source,name){
    const result=bakeByMaterial(source);result.name=name;return result;
  }
  function module(name,truckPos,robotPos,truckRot=[0,0,0],robotRot=[0,0,0],start=0,end=1){
    const group=new Group(),source=new Group();group.name=name;root.add(group);
    const record={name,group,source,truckPos:new Vector3(...truckPos),robotPos:new Vector3(...robotPos),truckRot,robotRot,start,end};
    modules.push(record);return record;
  }
  const bolts=(parent,axis,positions)=>positions.forEach(pos=>cyl(parent,'Hex-head fastener',.013,.016,chrome,pos,axis,6));

  // Torso is folded inside the sleeper in truck form and telescopes upward.
  const core=module('Telescoping_spine',[0,1.45,-.6],[0,3.65,0],[0,0,0],[0,0,0],.1,.75);
  box(core.source,'Main abdominal frame',[1.08,1.1,.65],dark,[0,0,0],.1);
  for(let i=0;i<5;i++)box(core.source,'Segmented abdominal armour',[.95-i*.075,.12,.14],steel,[0,-.42+i*.19,.38],.02);
  box(core.source,'Pelvis cobalt armour',[1.35,.48,.75],blue,[0,-.75,0],.12);
  for(const side of [-1,1]){
    rod(core.source,'Torso hydraulic strut',[side*.48,-.48,.2],[side*.65,.57,.1],.065,chrome);
    cyl(core.source,'Hip actuator',.21,.2,steel,[side*.59,-.79,0],'x');
  }
  box(core.source,'Energon centre',[.24,.23,.055],cyan,[0,.52,.39],.025);
  core.group.add(finish(core.source,'Mechanical_torso'));

  // Sleeper splits into two back-mounted armour panels.
  for(const side of [-1,1]){
    const sleeper=module(`Sleeper_backplate_${side}`,[side*.61,2.25,-1.04],[side*.98,4.85,-.44],[0,0,0],[.06,side*1.02,side*.22],.07,.62);
    box(sleeper.source,'Sleeper pressed side shell',[.075,2.15,1.55],red,[side*.57,0,0],.025);
    box(sleeper.source,'Sleeper rear sheet',[1.20,2.08,.075],red,[0,0,-.735],.025);
    box(sleeper.source,'Sleeper crown',[1.22,.10,1.55],red,[0,1.03,0],.035);
    box(sleeper.source,'Blue sleeper lower fairing',[.09,.54,1.58],blue,[side*.58,-.84,0],.025);
    for(let row=0;row<3;row++)for(let j=0;j<6;j++){
      cyl(sleeper.source,'Rear sleeper flush rivet',.012,.012,chrome,[-.48+j*.19,-.84+row*.83,-.781],'z',6);
    }
    for(const x of [-.42,.42])rod(sleeper.source,'Backpack exposed hydraulic',[x,-.76,-.63],[x,.79,-.63],.038,steel);
    for(let y=-.65;y<.8;y+=.24)box(sleeper.source,'Sleeper pressed rib',[.035,.025,1.3],chrome,[side*.62,y,0],.005);
    panel(sleeper.source,'Flame sleeper graphic',[.003,.9,1.35],flames,[side*.627,-.12,0]);
    sleeper.group.add(finish(sleeper.source,'Sleeper_armour'));
  }

  // Cabin is open inside; windshield halves become the recognisable robot chest.
  const interior=module('Cab_interior',[0,0,0],[0,3.0,-.15],[0,0,0],[0,0,0],.15,.68);
  const cabin=createDetailedCabin({mobile});
  interior.group.add(cabin.group);
  const steering=cabin.steering;

  const cabGlass=[];
  for(const side of [-1,1]){
    const chest=module(`Cab_chest_${side}`,[side*.60,2.30,.41],[side*.62,4.75,.10],[0,0,0],[.08,-side*.15,-side*.06],.12,.82);
    const s=chest.source;
    box(s,'Red cab side below glass',[.12,.70,1.75],red,[side*.56,-.48,0],.03);
    box(s,'Cab rear pillar',[.12,1.25,.14],red,[side*.56,.18,-.81],.03);
    box(s,'Cab roof half',[1.23,.15,1.91],red,[0,.91,0],.055);
    box(s,'Windshield upper header',[1.20,.075,.10],red,[0,.79,.91],.025);
    box(s,'Windshield lower sill',[1.20,.10,.16],red,[0,-.08,.89],.025);
    box(s,'Outer windshield pillar',[.10,.91,.13],red,[side*.55,.36,.90],.02);
    box(s,'Centre windshield pillar',[.045,.91,.13],red,[-side*.57,.36,.90],.012);
    // An actual open window: no opaque backing behind the glass.
    for(const y of [-.025,.745])box(s,'Windshield horizontal seal',[1.08,.025,.025],black,[0,y,.93],.005);
    for(const x of [-.535,.535])box(s,'Windshield vertical seal',[.025,.78,.025],black,[x,.36,.93],.005);
    const wind=box(s,'Blue windshield',[1.045,.735,.018],glass,[0,.36,.951],.025);cabGlass.push(wind);
    const sideWin=box(s,'Side window',[.016,.72,1.52],glass,[side*.628,.35,-.02],.02);cabGlass.push(sideWin);
    box(s,'Side upper frame',[.08,.10,1.69],red,[side*.60,.76,0],.02);
    box(s,'Side window front post',[.09,.81,.10],red,[side*.60,.35,.82],.02);
    box(s,'Side silver belt',[.025,.10,1.77],chrome,[side*.63,-.10,0],.01);
    box(s,'Door handle',[.05,.035,.20],chrome,[side*.66,-.3,-.55],.015);
    // Real panel shut-lines, hinges and embossed belt trim, not a single red block.
    for(const z of [-.76,.70])box(s,'Door vertical shut line',[.006,.68,.014],dark,[side*.665,-.48,z],0);
    for(const y of [-.75,-.18])box(s,'Exposed door hinge',[.045,.10,.09],chrome,[side*.668,y,.66],.012);
    for(let z=-.62;z<.62;z+=.20)cyl(s,'Door sill rivet',.009,.012,chrome,[side*.675,-.84,z],'x',6);
    panel(s,'Door flame graphic',[.003,.5,1.58],flames,[side*.635,-.48,0]);
    for(const x of [-.32,.25]){
      box(s,'Roof marker chrome mount',[.14,.035,.19],chrome,[x,1.0,.68],.012);
      box(s,'Amber clearance lens',[.10,.055,.13],amber,[x,1.035,.69],.018);
    }
    cyl(s,'Air horn trumpet',.066,.44,chrome,[side*.25,1.08,.15],'z');
    cyl(s,'Air horn dark bell',.050,.005,black,[side*.25,1.08,.373],'z');
    ring(s,'Air horn lip',.064,.008,chrome,[side*.25,1.08,.374],'z');
    cyl(s,'Chrome air cleaner',.16,.71,chrome,[side*.78,-.31,.43]);
    for(let y=-.6;y<-.02;y+=.1)ring(s,'Air cleaner ribs',.161,.008,steel,[side*.78,y,.43],'y');
    for(const y of [-.75,-.98]){
      box(s,'Cab access step',[.38,.06,.66],chrome,[side*.74,y,-.34],.018);
      for(let z=-.58;z<-.05;z+=.08)box(s,'Anti-slip step tread',[.33,.012,.026],dark,[side*.74,y+.037,z],.004);
    }
    rod(s,'Wiper',[side*.30,-.02,.975],[-side*.18,.20,.977],.012,black);
    for(let x=-.47;x<.5;x+=.19)cyl(s,'Roof rivet',.009,.012,chrome,[x,.79,.984],'z',6);
    for(const y of [.02,.66])rod(s,'Mirror support',[side*.61,y,.54],[side*.99,y,.72],.02,chrome);
    rod(s,'Mirror rail',[side*.99,.02,.72],[side*.99,.66,.72],.018,chrome);
    box(s,'Chrome mirror',[.21,.43,.08],chrome,[side*.99,.34,.72],.025);
    box(s,'Mirror glass',[.17,.38,.008],glass,[side*.99,.34,.674],.015);
    chest.group.add(finish(s,'Cab_chest_armour'));
  }
  // Head nested inside sleeper; rises only after chest locks into place.
  const head=module('Prime_head',[0,2.1,-.9],[0,6.0,.04],[0,0,0],[0,0,0],.56,.97);
  const hs=head.source;
  box(hs,'Blue helmet crown',[.72,.62,.59],blue,[0,.12,0],.12);
  box(hs,'Face mechanical core',[.51,.57,.20],dark,[0,-.02,.32],.065);
  box(hs,'Silver battle mask',[.43,.33,.09],chrome,[0,-.15,.45],.045);
  for(let i=0;i<5;i++)box(hs,'Mask machined groove',[.32,.008,.006],dark,[0,-.27+i*.045,.50],.002);
  box(hs,'Helmet central ridge',[.10,.68,.12],blue,[0,.17,.30],.02);
  for(const side of [-1,1]){
    const fin=box(hs,'Tall helmet antenna',[.10,.70,.18],blue,[side*.46,.18,0],.025);fin.rotation.z=-side*.09;
    box(hs,'Cheek guard',[.13,.42,.20],blue,[side*.28,-.13,.30],.035);
    const eye=box(hs,'Energon eye',[.18,.045,.018],cyan,[side*.14,.07,.451],.012);eye.rotation.z=side*.10;
    cyl(hs,'Temple actuator',.13,.12,steel,[side*.36,.0,.02],'x');
  }
  head.group.add(finish(hs,'Optimus_head'));head.group.visible=false;

  // Long Peterbilt-style hood: two independently travelling forearm shells.
  const arms=[];
  for(const side of [-1,1]){
    const arm=module(`Hood_arm_${side}`,[side*.48,1.65,2.50],[side*1.70,4.25,.12],[0,0,0],[Math.PI/2,0,-side*.10],.02,.88);
    const s=arm.source;
    const hoodShape=roundedBox(.96,.85,2.55,.115);
    const hoodVertices=hoodShape.attributes.position;
    for(let j=0;j<hoodVertices.count;j++){
      const f=(hoodVertices.getZ(j)+1.275)/2.55;
      hoodVertices.setX(j,hoodVertices.getX(j)*(1-f*.10));
      hoodVertices.setY(j,hoodVertices.getY(j)-Math.max(0,hoodVertices.getY(j))*.18*f);
    }
    hoodShape.computeVertexNormals();add(s,'Sculpted tapering hood',hoodShape,blue,[0,0,0]);
    box(s,'Hood centre ridge',[.055,.055,2.5],chrome,[-side*.45,.45,0],.012);
    panel(s,'Hood red flame side',[.004,.72,2.42],flames,[side*.488,0,0]);
    for(let z=-.8;z<.7;z+=.12)box(s,'Engine cooling louvre',[.016,.30,.026],dark,[side*.499,0,z],.005);
    box(s,'Hood lower polished moulding',[.022,.045,2.42],chrome,[side*.49,-.35,0],.008);
    for(const z of [-.88,.82]){
      box(s,'Hood draw latch',[.028,.12,.055],steel,[side*.50,-.16,z],.006);
      cyl(s,'Hood latch pivot',.017,.035,chrome,[side*.52,-.12,z],'x',8);
    }
    box(s,'Red front hood cap',[.96,.85,.15],red,[0,0,1.24],.05);
    cyl(s,'Forearm hydraulic core',.13,1.25,chrome,[0,0,0],'z');
    box(s,'Forearm panel overlay',[.54,.08,1.45],red,[0,.47,-.3],.03);
    const fist=new Group();fist.name='Articulated_fist';fist.position.set(0,0,1.34);
    box(fist,'Armoured hand',[.55,.28,.35],dark,[0,0,0],.05);
    for(let i=0;i<4;i++)box(fist,'Individual knuckle',[.105,.14,.19],steel,[-.18+i*.12,-.14,.03],.025);
    arm.hand=finish(fist,'Unfolding_hand');arm.hand.visible=false;
    arm.group.add(finish(s,'Hood_forearm'),arm.hand);arms.push(arm);
    // Wheels/fenders become the large shoulder assemblies.
    const shoulder=module(`Front_fender_shoulder_${side}`,[side*1.13,.63,2.80],[side*1.58,5.05,-.18],[0,0,0],[0,0,side*.16],.02,.68);
    const arch=[];
    for(let k=0;k<=24;k++){const a=k/24*Math.PI;arch.push([Math.cos(a)*.76,Math.sin(a)*.76]);}
    for(let k=24;k>=0;k--){const a=k/24*Math.PI;arch.push([Math.cos(a)*.64,Math.sin(a)*.64]);}
    const fg=extrudePolygon(arch,.55);fg.rotateY(Math.PI/2);
    add(shoulder.source,'Swept wheel-arch fender',fg,blue,[0,0,0]);
    box(shoulder.source,'Red shoulder crown',[.54,.16,.84],red,[0,.78,-.15],.075);
    box(shoulder.source,'Headlight chrome bucket',[.48,.25,.14],chrome,[0,.25,.78],.035);
    for(const dx of [-.115,.115])box(shoulder.source,'Rectangular headlamp',[.18,.15,.02],lamp,[dx,.25,.858],.02);
    box(shoulder.source,'Amber fender lamp',[.33,.055,.025],amber,[0,.46,.85],.012);
    shoulder.group.add(finish(shoulder.source,'Fender_armour'));
    shoulder.group.add(makeWheel(side,0,0,true));
    // Upper arm piston visible behind the travelling hood shell.
    const upper=module(`Upper_arm_${side}`,[side*.65,1.55,.05],[side*1.55,4.75,0],[0,0,0],[0,0,-side*.1],.18,.8);
    box(upper.source,'Upper arm mechanical casing',[.45,1.05,.48],dark,[0,-.35,0],.09);
    rod(upper.source,'Exposed upper-arm piston',[side*.14,0,.25],[side*.14,-.85,.25],.064,chrome);
    cyl(upper.source,'Elbow bearing',.23,.48,steel,[0,-.89,0],'x');upper.group.add(finish(upper.source,'Upper_arm_core'));
  }

  function makeWheel(side,x,z,front=false){
    const source=new Group();
    add(source,'Sculpted tyre',latheX([[-.14,.34],[-.18,.43],[-.15,.54],[-.08,.575],[.08,.575],[.15,.54],[.18,.43],[.14,.34],[-.14,.34]],mobile?40:64),tyreMat,[0,0,0]);
    for(const offset of [-.09,0,.09])ring(source,'Tyre tread groove',.575,.006,black,[offset,0,0]);
    for(let i=0;i<(mobile?32:48);i++){
      const a=i/(mobile?32:48)*Math.PI*2;
      const block=box(source,'Shoulder tread block',[.22,.017,.047],black,[0,Math.cos(a)*.571,Math.sin(a)*.571],0);block.rotation.x=a;
    }
    cyl(source,'Chrome wheel dish',.335,.32,steel,[0,0,0],'x');
    ring(source,'Polished rim lip',.337,.024,chrome,[side*.177,0,0]);
    cyl(source,'Machined face',.30,.018,chrome,[side*.18,0,0],'x');
    for(let i=0;i<10;i++){
      const a=i/10*Math.PI*2;
      cyl(source,'Wheel cooling hole',.034,.012,dark,[side*.193,Math.cos(a)*.235,Math.sin(a)*.235],'x',16);
      cyl(source,'Lug nut',.018,.032,chrome,[side*.21,Math.cos(a)*.15,Math.sin(a)*.15],'x',6);
    }
    cyl(source,'Hub cover',.10,.11,front?red:blue,[side*.215,0,0],'x');
    const spin=finish(source,'Rolling_wheel'),pivot=new Group();pivot.position.set(x,0,z);pivot.add(spin);
    wheels.push({obj:spin,pivot,front,axis:'x',sign:1});return pivot;
  }

  // Front radiator collapses into lower chest; bumper splits into hip guards.
  const radiator=module('Radiator_abdomen',[0,1.45,3.82],[0,4.25,.57],[0,0,0],[0,0,0],.06,.75);
  box(radiator.source,'Tall chrome radiator frame',[1.50,1.32,.12],chrome,[0,0,0],.06);
  box(radiator.source,'Black radiator core',[1.35,1.16,.02],black,[0,0,.075],.02);
  for(let i=0;i<23;i++)box(radiator.source,'Horizontal grille bars',[1.32,.022,.045],chrome,[0,-.53+i*.048,.104],.006);
  for(const x of [-.45,0,.45])box(radiator.source,'Radiator brace',[.016,1.1,.02],steel,[x,0,.135],.004);
  panel(radiator.source,'Autobot grille emblem',[.19,.21,.003],emblem,[0,.39,.15]);
  radiator.group.add(finish(radiator.source,'Radiator_chest'));
  for(const side of [-1,1]){
    const bumper=module(`Bumper_hip_${side}`,[side*.66,.82,3.93],[side*.62,3.24,.42],[0,0,0],[0,side*.22,-side*.18],.04,.75);
    box(bumper.source,'Polished split bumper',[1.31,.30,.22],chrome,[0,0,0],.045);
    for(const x of [-.48,.48])cyl(bumper.source,'Bumper bolt',.024,.014,steel,[x,0,.12],'z',6);
    bumper.group.add(finish(bumper.source,'Hip_guard'));
  }

  // Fuel tanks become the robot's upright back tanks; stacks stay behind shoulders.
  for(const side of [-1,1]){
    const tank=module(`Fuel_tank_back_${side}`,[side*1.02,.75,-.8],[side*.92,4.32,-.62],[Math.PI/2,0,0],[0,0,0],.12,.75);
    cyl(tank.source,'Cylindrical fuel tank',.31,1.35,chrome,[0,0,0]);
    for(const y of [-.47,.47])ring(tank.source,'Fuel tank retaining band',.315,.023,dark,[0,y,0],'y');
    tank.group.add(finish(tank.source,'Tank_backpack'));
    const stack=module(`Chrome_stack_${side}`,[side*1.16,2.45,-.88],[side*1.12,5.08,-.62],[0,0,0],[0,0,side*.06],.1,.72);
    cyl(stack.source,'Tall exhaust stack',.075,2.55,chrome,[0,0,0]);
    cyl(stack.source,'Stack heat shield',.12,1.1,steel,[0,-.4,0]);
    for(let y=-.85;y<.05;y+=.09)for(let i=0;i<8;i++){const a=i/8*Math.PI*2;cyl(stack.source,'Heat shield perforation',.013,.009,dark,[Math.cos(a)*.12,y,Math.sin(a)*.12],'x',8);}
    ring(stack.source,'Rolled stack opening',.076,.01,chrome,[0,1.28,0],'y');cyl(stack.source,'Open stack mouth',.061,.008,black,[0,1.28,0]);
    stack.group.add(finish(stack.source,'Stack_backpack'));
  }

  // Rear view now carries recognizable working-truck hardware and a mechanical spine.
  const rear=module('Rear_catwalk_spine',[0,1.01,-2.12],[0,4.2,-.67],[0,0,0],[Math.PI/2,0,0],.15,.83);
  box(rear.source,'Perforated catwalk',[1.14,.07,1.44],steel,[0,0,0],.016);
  for(let x=-.48;x<.5;x+=.12)for(let z=-.60;z<.7;z+=.18)box(rear.source,'Catwalk punched slot',[.055,.004,.09],dark,[x,.039,z],0);
  cyl(rear.source,'Fifth wheel platter',.42,.09,dark,[0,.105,-.2]);
  box(rear.source,'Fifth wheel saddle slit',[.10,.012,.35],steel,[0,.157,-.41],.008);
  for(const side of [-1,1]){
    rod(rear.source,'Frame diagonal brace',[side*.49,-.25,-.64],[-side*.49,-.25,.64],.036,steel);
    cyl(rear.source,'Air brake canister',.12,.38,dark,[side*.4,-.17,-.42],'z');
    for(let j=0;j<8;j++)ring(rear.source,'Coiled air connector',.075,.009,j%2?red:blue,[side*.25,.12,.50+j*.025],'z');
  }
  for(let z=-.55;z<.6;z+=.19){
    box(rear.source,'Segmented dorsal vertebra',[.34,.14,.105],steel,[0,-.13,z],.025);
    box(rear.source,'Recessed dorsal status strip',[.055,.006,.07],cyan,[0,-.205,z],.004);
  }
  rear.group.add(finish(rear.source,'Working_truck_rear'));

  // Articulated legs: rear rails, tandem wheels and blue fenders unfold downward.
  const legs=[];
  for(const side of [-1,1]){
    const hip=new Group(),knee=new Group(),ankle=new Group();root.add(hip);hip.name=`Hip_${side}`;
    knee.position.set(0,0,-1.12);hip.add(knee);ankle.position.set(0,0,-1.78);knee.add(ankle);
    const upperSource=new Group(),calfSource=new Group(),footSource=new Group();
    box(upperSource,'Blue chassis rail / thigh',[.20,.32,1.20],blue,[0,0,-.50],.035);
    box(upperSource,'Thigh mechanical armour',[.61,.48,.94],steel,[0,-.07,-.49],.07);
    box(upperSource,'Red thigh front plate',[.49,.15,.62],red,[0,-.36,-.47],.045);
    for(const x of [-.16,.16])rod(upperSource,'Thigh exposed piston',[x,-.20,-.10],[x,-.20,-.98],.045,chrome);
    cyl(upperSource,'Hip rotary joint',.22,.50,dark,[0,0,.06],'x');
    hip.add(finish(upperSource,'Upper_leg'));
    box(calfSource,'Rear blue rail / shin',[.28,.32,1.6],blue,[0,0,-.74],.035);
    box(calfSource,'Shin outer cobalt armour',[.74,.29,1.65],blue,[0,-.48,-.71],.07);
    panel(calfSource,'Shin red flames',[.57,.003,1.35],flames,[0,-.628,-.7]);
    box(calfSource,'Tandem wheel fender',[.79,.11,2.22],blue,[side*.13,.65,-.70],.05);
    for(let z=-.2;z> -1.45;z-=.2)box(calfSource,'Shin grille detail',[.41,.06,.025],chrome,[0,-.65,z],.006);
    cyl(calfSource,'Knee bearing',.245,.64,steel,[0,0,0],'x');
    box(calfSource,'Red knee cap',[.62,.25,.32],red,[0,-.47,.02],.06);
    knee.add(finish(calfSource,'Calf_and_chassis'));
    const legWheels=[];
    for(const z of [-.24,-1.34])for(const x of [side*.38,side*.015]){const wheel=makeWheel(side,x,z);legWheels.push(wheel);knee.add(wheel);}
    box(footSource,'Rear crossmember / boot',[.72,.26,.50],blue,[0,0,-.05],.04);
    box(footSource,'Articulated toe',[.77,.19,.61],steel,[0,-.03,.33],.045);
    box(footSource,'Blue toe armour',[.65,.08,.55],blue,[0,.12,.30],.03);
    for(const x of [-.22,0,.22])box(footSource,'Toe plate seam',[.015,.011,.4],dark,[x,.17,.33],.003);
    box(footSource,'Rear brake lamp',[.25,.07,.02],tail,[0,0,-.31],.015);
    ankle.add(finish(footSource,'Truck_tail_and_foot'));
    legs.push({side,hip,knee,ankle,wheels:legWheels,truckPos:new Vector3(side*.68,.65,-1.25)});joints.push(hip,knee,ankle);
  }

  // Render the travelling geometry in material batches within each rigid module.
  for(const g of sourceGeometry)g.dispose();
  let triangles=0,meshCount=0;root.traverse(o=>{if(o.isMesh){triangles+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3;meshCount++;}});
  const stats={id:VEHICLE_ID,assemblyUUID:root.uuid,style:'Detailed long-nose / rolling transformation / cinematic sprint',wheelCount:10,axles:3,partCount:partCount+cabin.stats.authoredParts,triangles,meshCount,transformModules:modules.length,legJoints:6,cabin:cabin.stats};
  const state={transform:0,run:0,phase:0,leftHip:0,rightHip:0,supportHeight:null,flight:0};
  const soleProbe=new Vector3(),wheelProbe=new Vector3();
  function updateTransform(progress){
    const action=sampleAction(progress),t=action.transform,run=action.run,phase=action.phase;
    state.transform=t;state.run=run;state.phase=phase;state.flight=action.flight;
    const open=Math.sin(t*Math.PI);
    for(const m of modules){
      const blend=interval(t,m.start,m.end);
      m.group.position.lerpVectors(m.truckPos,m.robotPos,blend);
      if(m.name.startsWith('Hood_arm'))m.group.position.x+=Math.sign(m.robotPos.x)*open*.85;
      if(m.name.startsWith('Cab_chest'))m.group.position.z+=open*.5;
      m.group.rotation.set(...m.truckRot.map((a,i)=>a+(m.robotRot[i]-a)*blend));
      if(m.name==='Cab_interior')m.group.scale.set(1-blend*.56,1-blend*.58,1-blend*.62);
      else if(m.name.startsWith('Sleeper_backplate'))m.group.scale.set(1,1-blend*.23,1-blend*.38);
      else if(m.name.startsWith('Hood_arm'))m.group.scale.set(1-blend*.12,1,1-blend*.25);
      else if(m.name.startsWith('Cab_chest'))m.group.scale.set(1-blend*.04,1-blend*.12,1-blend*.12);
    }
    head.group.visible=t>.51;
    // Once folded inside the closed torso, skip the invisible interior batches.
    interior.group.visible=t<.9;
    const runGain=action.runGain;
    for(const leg of legs){
      const extension=interval(t,.03,.88),swing=Math.sin(phase+(leg.side<0?0:Math.PI))*.72*runGain;
      leg.hip.position.lerpVectors(leg.truckPos,new Vector3(leg.side*.60,3.10,0),extension);
      leg.hip.rotation.x=-Math.PI/2*extension+swing;
      leg.hip.rotation.z=leg.side*.035*extension;
      leg.knee.rotation.x=Math.max(0,-Math.sin(phase+(leg.side<0?0:Math.PI)))*1.12*runGain;
      leg.ankle.rotation.x=Math.PI/2*extension-swing*.6-leg.knee.rotation.x*.65;
      for(const wheel of leg.wheels)wheel.position.y=.38*extension;
      if(leg.side<0)state.leftHip=swing;else state.rightHip=swing;
    }
    for(const arm of arms){
      arm.hand.visible=t>.55;
      arm.group.rotation.x+=(Math.sin(phase+(arm.robotPos.x<0?Math.PI:0))*.48-.57)*runGain;
      arm.group.position.y+=.18*runGain;
      arm.group.position.z+=.30*runGain;
    }
    root.position.y=0;
    root.rotation.y=Math.sin(phase)*.045*runGain;
    root.rotation.x=.13*runGain;
    root.rotation.z=Math.sin(phase)*.025*runGain;
    // Ground both wheels and soles throughout the rolling transformation. During
    // the completed sprint add flight between foot strikes, never an invisible pad.
    // Evaluate every pose from zero offset, so reverse scroll cannot accumulate drift.
    state.supportHeight=null;
    if(t>0){
      root.updateMatrixWorld(true);
      let lowest=Infinity;
      for(const leg of legs)for(const x of [-.385,.385])for(const z of [-.30,.635]){
        soleProbe.set(x,-.13,z).applyMatrix4(leg.ankle.matrixWorld);
        lowest=Math.min(lowest,soleProbe.y);
      }
      for(const wheel of wheels){
        wheel.pivot.getWorldPosition(wheelProbe);
        const matrix=wheel.pivot.matrixWorld.elements;
        const axleY=Math.min(1,Math.abs(matrix[1])/Math.hypot(matrix[0],matrix[1],matrix[2]));
        const radius=.575*Math.sqrt(1-axleY*axleY)+.22*axleY;
        lowest=Math.min(lowest,wheelProbe.y-radius);
      }
      const landing=interval(t,0,.2),flight=action.flight*interval(t,.88,1);
      root.position.y=(.03+flight-lowest)*landing;
      state.supportHeight=lowest+root.position.y;
    }
  }
  updateTransform(0);
  return {group:root,wheels,steering,stats,glass,state,
    getRigState(){return modules.map(m=>({name:m.name,position:m.group.position.toArray(),rotation:[m.group.rotation.x,m.group.rotation.y,m.group.rotation.z]}));},
    updateTransform,updateCabin(speed,rpm){cabin.update(speed,rpm);},updateSteering(value){for(const w of wheels)if(w.front)w.pivot.rotation.y=value*.12;},
    setCabinMode(active){glass.opacity=active?.12:.7;glass.depthWrite=false;},
    dispose(){root.traverse(o=>{if(o.isMesh)o.geometry.dispose();});cabin.dispose();for(const m of materials)m.dispose();for(const tx of textures)tx.dispose();},
  };
}
