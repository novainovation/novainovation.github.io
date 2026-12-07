import {T,patchGeometry,solidPanel} from './primitives.js';
import {mix,pillarAngle,noseSweep} from './designs.js';

export function buildBody(b,d,s,m) {
  const body=new T.Group();body.name='Exterior';b.root.add(body);
  const {width,height,shoulder,canopy,canopyWidth,arch}=s;
  const top=(name,za,zb,left,right,steps=64)=>b.add(name,patchGeometry((u,v)=>{
    const z=mix(za,zb,u),x=mix(left(z),right(z),v);return[x,height(x,z),z];
  },steps,40),m.paint,[0,0,0],[0,0,0],body);
  top('Rear_deck_continuous',d.rear,d.cabinRear,z=>-width(z)+.042,z=>width(z)-.042,64);
  top('Bonnet_continuous',d.cabinFront,d.front,z=>-width(z)+.042,z=>width(z)-.042,80);
  top('Left_cockpit_shoulder',d.cabinRear,d.cabinFront,z=>-width(z)+.042,z=>-canopyWidth(z),80);
  top('Right_cockpit_shoulder',d.cabinRear,d.cabinFront,z=>canopyWidth(z),z=>width(z)-.042,80);

  for(const side of [-1,1]){
    // A true quarter-round shoulder meets the top and vertical side tangentially.
    b.add('Rolled_shoulder',patchGeometry((u,v)=>{
      const z=mix(d.rear,d.front,u),a=v*Math.PI/2;
      return[side*(width(z)-.042+.042*Math.sin(a)),shoulder(z)-.042+.042*Math.cos(a),z];
    },240,16,{flip:side<0}),m.paint,[0,0,0],[0,0,0],body);

    // Z samples hit each circular opening's endpoints and crown exactly.
    const zSamples=[d.rear,d.front];
    for(let i=0;i<=230;i++)zSamples.push(mix(d.rear,d.front,i/230));
    for(const [axle,r]of [[d.frontAxle,d.frontRadius+.036],[d.rearAxle,d.rearRadius+.036]])
      for(let i=0;i<=72;i++)zSamples.push(axle+r*Math.cos(i/72*Math.PI));
    // Arithmetic endpoints can differ by <1e-15. Do not create microscopic strips.
    const zs=zSamples.sort((a,c)=>a-c).filter((z,i,a)=>i===0||z-a[i-1]>1e-7);
    zs[0]=d.rear;zs[zs.length-1]=d.front;
    const sidePoint=(u,v)=>{
      const f=u*(zs.length-1),i=Math.min(zs.length-2,Math.floor(f)),z=mix(zs[i],zs[i+1],f-i);
      const upper=shoulder(z)-.042,lower=arch(z),inset=.035*v*v*(3-2*v);
      return[side*(width(z)-inset),mix(upper,lower,v),z];
    };
    b.add('Smooth_wheel_arch_sidewall',patchGeometry(sidePoint,zs.length-1,12,{flip:side<0}),m.paint,[0,0,0],[0,0,0],body);
    for(const [axle,r,cy]of [[d.frontAxle,d.frontRadius+.036,d.frontRadius],[d.rearAxle,d.rearRadius+.036,d.rearRadius]]){
      const ring=[];
      for(let i=0;i<=80;i++){
        const a=i/80*Math.PI,z=axle+Math.cos(a)*r;
        ring.push([side*(width(z)-.035),cy+Math.sin(a)*r,z]);
      }
      b.line('Wheel_opening_return_lip',ring,.0045,m.paint,body);
      b.add('Solid_inner_wheel_house',patchGeometry((u,v)=>{
        const a=u*Math.PI,z=axle+Math.cos(a)*(r-.009);
        return[side*mix(.65,width(z)-.032,v),cy+Math.sin(a)*(r-.009),z];
      },64,10,{flip:side>0}),m.well,[0,0,0],[0,0,0],body);
      for(const end of [-1,1])b.box('Wheel_house_end_wall',[.30,.22,.022],m.well,[side*.80,.24,axle+end*r],.006,body);
    }
    b.box('Sculpted_carbon_sill',[.10,.062,1.78],m.carbon,[side*.956,.17,-.03+d.cabinShift],.020,body);
    b.line('Sill_accent_inlay',Array.from({length:24},(_,i)=>{
      const z=mix(-.88+d.cabinShift,.85+d.cabinShift,i/23);return[side*(width(z)+.003),.198,z];
    }),.0025,m.accent,body);
  }
  b.box('Closed_undertray',[1.68,.040,4.48],m.well,[0,.145,-.04],.016,body);
  for(const [z,front]of [[d.front,true],[d.rear,false]])b.add(front?'Nose_closure':'Tail_closure',
    patchGeometry((u,v)=>s.endCap(u,v,z,front?.032:0),120,20,{flip:front}),m.paint,[0,0,0],[0,0,0],body);

  // The entire glass shell, roof, pillars and headliner sample this SAME canopy.
  b.add('Continuous_glazed_canopy',patchGeometry((u,v)=>canopy(mix(-Math.PI/2,Math.PI/2,v),mix(d.cabinRear,d.cabinFront,u)),100,64),m.glass,[0,0,0],[0,0,0],body);
  b.add('Roof_outer_panel',patchGeometry((u,v)=>{
    const q=mix(-.76,.76,v),z=mix(d.roofStart,d.roofEnd,u),p=canopy(q,z);p[1]+=.004;return p;
  },48,40),m.paint,[0,0,0],[0,0,0],body);
  for(const side of [-1,1]){
    b.add('C_pillar_joined_to_deck',patchGeometry((u,v)=>{
      const z=mix(d.cabinRear,d.roofStart,u),q=side*mix(.71,Math.PI/2,v),p=canopy(q,z);p[1]+=.003;return p;
    },32,24,{flip:side<0}),m.paint,[0,0,0],[0,0,0],body);
    // A-pillar is a surface strip, not an exposed bent tube.
    b.add('A_pillar_solid_outer',patchGeometry((u,v)=>{
      const z=mix(d.roofEnd,d.cabinFront,u),q=side*pillarAngle(u,v),p=canopy(q,z);p[1]+=.005;return p;
    },48,8,{flip:side<0}),m.paint,[0,0,0],[0,0,0],body);
    const base=[];
    for(let i=0;i<=72;i++){const z=mix(d.cabinRear,d.cabinFront,i/72),p=canopy(side*Math.PI/2,z);p[1]+=.004;base.push(p);}
    b.line('Window_lower_seal',base,.006,m.rubber,body);
    b.line('Roof_side_seal',Array.from({length:32},(_,i)=>{
      const p=canopy(side*.77,mix(d.roofStart,d.roofEnd,i/31));p[1]+=.005;return p;
    }),.004,m.rubber,body);
    const stem=[side*.68,.78,.57+d.cabinShift],pod=[side*.94,.83,.51+d.cabinShift];
    b.rod('Mirror_cast_stalk',stem,pod,.016,m.carbon,body);
    b.sphere('Aerodynamic_mirror_housing',[.105,.047,.070],m.paint,pod,body);
    const mirror=b.add('Inset_elliptical_mirror_glass',new T.CircleGeometry(1,48),m.mirror,[pod[0],pod[1],pod[2]-.064],[0,Math.PI,0],body);
    mirror.scale.set(.068,.027,1);
    const seam=[];
    for(const [z,y]of [[.63,.72],[.57,.52],[.42,.29],[-.55,.24],[-.76,.44],[-.78,.72]]){
      const zz=z+d.cabinShift;seam.push([side*(width(zz)+.001),y,zz]);
    }
    b.line('Precision_door_panel_gap',seam,.0015,m.gap,body);
    b.box('Flush_door_release',[.018,.024,.11],m.titanium,[side*(width(-.38+d.cabinShift)+.004),.705,-.38+d.cabinShift],.007,body);
  }
  // No floating bonnet patch: the small shutline sits on the underlying continuous skin.
  for(const side of [-1,1])b.line('Bonnet_shutline',Array.from({length:40},(_,i)=>{
    const z=mix(d.cabinFront+.04,d.front-.19,i/39),x=side*mix(.48,.34,i/39);return[x,height(x,z)+.002,z];
  }),.0012,m.gap,body);
  b.line('Wiper_parked_at_screen_base',Array.from({length:22},(_,i)=>{
    const p=canopy(mix(-.65,.55,i/21),d.cabinFront-.065);p[1]+=.007;return p;
  }),.004,m.rubber,body);
  b.box('Wiper_motor_cowl',[.12,.018,.045],m.rubber,[0,height(0,d.cabinFront)+.012,d.cabinFront],.008,body);

  const splitter=solidPanel([[-.90,-.05],[-.95,.11],[-.78,.20],[.78,.20],[.95,.11],[.90,-.05]],.022,.010);
  b.add('One_piece_front_splitter',splitter,m.carbon,[0,.122,d.front-.09],[-Math.PI/2,0,0],body);
  b.box('Front_cooling_recess',[1.21,.104,.026],m.intake,[0,.218,d.front+.037],.035,body);
  b.box('Front_grille_top_lip',[1.25,.013,.040],m.carbon,[0,.273,d.front+.034],.006,body);
  for(let i=0;i<25;i++)b.box('Front_grille_vertical_vane',[.006,.064,.011],m.mesh,[mix(-.56,.56,i/24),.214,d.front+.055],.002,body);
  for(const side of [-1,1]){
    const z0=d.front-.63,z1=d.front-.24;
    b.add('Flush_headlamp_lens',patchGeometry((u,v)=>{
      const z=mix(z0,z1,u),x=side*mix(.68,.86,v);return[x,height(x,z)+.006,z];
    },32,10,{flip:side<0}),m.lens,[0,0,0],[0,0,0],body);
    for(let strip=0;strip<(d.fins?2:1);strip++){
      b.line('Headlamp_daylight_signature',Array.from({length:28},(_,i)=>{
        const t=i/27,z=mix(z0+.025,z1-.025,t),x=side*(.715+strip*.072+.025*Math.sin(t*Math.PI));return[x,height(x,z)+.013,z];
      }),.004,m.led,body);
    }
    const intakeStart=d.rearAxle+d.rearRadius+.12,intakeEnd=-.30+d.cabinShift*.35;
    const intakePoint=(u,v,offset=.003)=>{
      const z=mix(intakeStart,intakeEnd,u),lo=mix(.385,.43,u),hi=mix(.66,.565,u),y=mix(lo,hi,v);
      const upper=shoulder(z)-.042,depth=Math.max(.01,upper-arch(z)),t=T.MathUtils.clamp((upper-y)/depth,0,1);
      return[side*(width(z)-.035*t*t*(3-2*t)+offset),y,z];
    };
    b.add('Body_fitted_side_intake_recess',patchGeometry((u,v)=>intakePoint(u,v),32,16,{flip:side>0}),m.intake,[0,0,0],[0,0,0],body);
    const surround=[];
    for(const edge of [0,1,2,3])for(let i=0;i<16;i++){
      const t=i/16;surround.push(intakePoint(edge===0?t:edge===1?1:edge===2?1-t:0,edge===0?0:edge===1?t:edge===2?1:1-t,.006));
    }
    b.line('Intake_carbon_rolled_surround',surround,.004,m.carbon,body,true);
    for(let i=1;i<5;i++)b.line('Intake_recessed_guide_vane',Array.from({length:20},(_,j)=>intakePoint(.06+.88*j/19,i/5,.007)),.0025,m.mesh,body);
    b.box('Tail_lamp_dark_recess',[.51,.10,.025],m.lens,[side*.49,.595,d.rear-.014],.035,body);
    for(let i=0;i<(d.fins?3:1);i++)b.box('Rear_LED_light_blade',[d.fins?.40:.53,.008,.012],m.tail,[side*.49,.571+i*.025,d.rear-.031],.003,body);
    b.cylinder('Titanium_exhaust_tip',.060,.12,m.titanium,[side*.29,.31,d.rear-.035],'z',body,40);
    b.cylinder('Exhaust_recess',.048,.125,m.intake,[side*.29,.31,d.rear-.045],'z',body,32);
  }
  if(!d.fins)b.box('Rear_bridge_light',[.53,.007,.01],m.tail,[0,.575,d.rear-.03],.003,body);
  b.box('Rear_fascia_grille',[1.40,.14,.025],m.intake,[0,.405,d.rear-.014],.025,body);
  b.box('Rear_diffuser_tray',[1.70,.052,.43],m.carbon,[0,.14,d.rear+.13],.018,body);
  for(const x of [-.65,-.43,-.21,.21,.43,.65])b.add('Swept_diffuser_fence',solidPanel([[-.20,-.04],[.19,-.04],[.15,.085],[-.15,.035]],.012,.003),m.carbon,[x,.175,d.rear+.13],[0,Math.PI/2,0],body);
  b.label('Tail_signature',d.fins?'J E S K O':'N O C T U R N E',.30,.045,[0,.66,d.rear-.023],null,body);
  if(d.fins)for(const side of [-1,1]){
    const shape=new T.Shape();
    shape.moveTo(0,0);shape.bezierCurveTo(.03,.05,.04,.25,.14,.29);shape.bezierCurveTo(.40,.27,.84,.09,1.21,.012);
    for(let i=30;i>=0;i--){const t=i/30,z=-1.08-t*1.21;shape.lineTo(t*1.21,height(side*.31,z)-height(side*.31,-1.08)-.006);}
    shape.closePath();
    const g=new T.ExtrudeGeometry(shape,{depth:.014,bevelEnabled:true,bevelSize:.005,bevelThickness:.004,bevelSegments:3,steps:1});
    b.add('Absolut_stabiliser_rooted_in_deck',g,m.paint,[side*.31,height(side*.31,-1.08),-1.08],[0,Math.PI/2,0],body);
  }
  if(!d.fins)b.add('Integrated_rear_ducktail',patchGeometry((u,v)=>{
    const x=mix(-.80,.80,v),z=mix(d.rear+.23,d.rear+.035,u);return[x,height(x,z)+.045*Math.sin(u*Math.PI/2),z];
  },16,40,{flip:true}),m.paint,[0,0,0],[0,0,0],body);
  b.batch(body);
  // Bend the entire nose together, including lamps, aperture and splitter. This
  // removes the ruler-straight front without breaking any adjoining boundaries.
  body.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const p=mesh.geometry.attributes.position,n=mesh.geometry.attributes.normal;
    for(let i=0;i<p.count;i++){
      const sweep=noseSweep(d,p.getX(i),p.getZ(i));if(!sweep.offset)continue;
      p.setZ(i,p.getZ(i)-sweep.offset);
      const nz=n.getZ(i)/(1-sweep.dz),normal=new T.Vector3(n.getX(i)+sweep.dx*nz,n.getY(i),nz).normalize();
      n.setXYZ(i,normal.x,normal.y,normal.z);
    }
    p.needsUpdate=true;n.needsUpdate=true;mesh.geometry.computeBoundingBox();mesh.geometry.computeBoundingSphere();
  });
  return body;
}
