import { di as Plane, Dn as Basic } from './vendor/three.js';
import { extrudePolygon,geometry } from './geometry-utils.js';
import {shell} from './jesko-coachwork.js';
import {sampleCabinFront} from './cabin-fit.js';
import {finishUpholstery} from './cabin-surfaces.js';

export function fitWheelBezel({scan,hub,addWheel,satin,dark}){
  // A two-step reveal recessed into the existing airbag. Sample the hub at
  // each station instead of placing a flat ring over the curved shield.
  const limits={minZ:hub.min[2]-.001,maxZ:.475};
  const steps=48;
  function bezel(name,profile,material){
    const pos=[],indices=[];
    for(const [row,[r,lift]] of profile.entries()){
      for(let i=0;i<steps;i++){
        const a=i*2*Math.PI/steps;
        const x=.407+Math.cos(a)*r,y=.768+Math.sin(a)*r;
        const p=sampleCabinFront(scan.geometry,hub,x,y,limits);
        if(!p)return;
        pos.push(x,y,p.point[2]-lift);
        if(row){
          const j=row*steps+i,k=row*steps+(i+1)%steps;
          indices.push(j-steps,k-steps,j,j,k-steps,k);
        }
      }
    }
    addWheel(name,geometry(pos,indices),material);
  }
  bezel('Hub_recess',[[.042,.00065],[.049,.0016],[.053,.0008]],dark);
  bezel('Hub_machined_annulus',[[.044,.0019],[.046,.0034],[.048,.0023]],satin);
}

// Door sections are inboard cross sections of a padded rail, lofted along
// its length. Rounded shoulders taper back into the original door card.
export function doorRail(side,sections){
  const pos=[],idx=[],sides=12;
  for(const [z,x,y,rx,ry] of sections){
    for(let j=0;j<sides;j++){
      const a=j/sides*2*Math.PI;
      const rounded=v=>Math.sign(v)*Math.abs(v)**.65;
      pos.push(side*x+rx*rounded(Math.cos(a)),y+ry*rounded(Math.sin(a)),z);
    }
  }
  for(let i=1;i<sections.length;i++)for(let j=0;j<sides;j++){
    const a=(i-1)*sides+j,b=(i-1)*sides+(j+1)%sides;
    idx.push(a,b,a+sides,b,b+sides,a+sides);
  }
  const last=(sections.length-1)*sides;
  for(let i=1;i<sides-1;i++)idx.push(0,i+1,i,last,last+i,last+i+1);
  return geometry(pos,idx);
}

export function fitDoorCard({side,add,carbon,satin,dark,leather,ambient}){
  // Use the two upper inboard vertices of each carbon section to locate the
  // inlay. The reveal and light diffuser terminate within the end sections.
  const sections=[
    [-.24,.688,.547,.006,.022],[-.18,.680,.565,.014,.071],
    [-.08,.682,.576,.016,.078],[.10,.682,.592,.016,.077],
    [.25,.682,.603,.015,.073],[.34,.683,.618,.014,.066],[.49,.692,.654,.005,.033],
  ];
  const panel=doorRail(side,sections);
  const p=panel.attributes.position;
  function inlay(name,low,high,material){
    const pos=[],idx=[];
    for(let i=0;i<sections.length;i++){
      const j=12*i+(side===1?5:1),k=j-side;
      for(const t of [low,high]){
        pos.push(p.getX(j)*(1-t)+p.getX(k)*t-side*.00045,
          p.getY(j)*(1-t)+p.getY(k)*t+.00035,p.getZ(j));
      }
      if(i){const b=2*i;idx.push(b-2,b,b-1,b-1,b,b+1);}
    }
    add(name,geometry(pos,side===1?idx:idx.reverse()),material);
  }
  add('Swept_door_carbon_panel',panel,carbon);
  inlay('Door_rolled_reveal',.42,.77,satin);
  inlay('Door_shadow_gap',.26,.42,dark);
  inlay('Door_inset_diffuser',.17,.26,ambient);
  const pad=doorRail(side,[[-.16,.677,.555,.008,.008],[-.10,.656,.565,.028,.022],
    [.06,.652,.566,.034,.022],[.21,.655,.573,.031,.019],[.34,.666,.596,.022,.016],[.395,.685,.619,.007,.007]]);
  add('Padded_door_armrest',finishUpholstery(pad,{smooth:false,tile:.065}),leather);
  // A scalloped grab bridges the armrest and the carbon bolster. The ends
  // return into the door instead of stopping in space above the switches.
  add('Sculpted_door_pull',doorRail(side,[
    [-.115,.676,.574,.007,.006],[-.088,.656,.593,.017,.015],
    [-.056,.638,.605,.015,.012],[.035,.637,.611,.013,.010],
    [.084,.644,.615,.013,.010],[.119,.661,.607,.015,.017],[.135,.679,.588,.009,.011],
  ]),satin);
  const mount=[side*.646,.589,.205],tilt=[Math.PI/2-.094,0,0];
  add('Door_switch_recess',shell([[.039,.115,.007],[.035,.11,-.002]],{segments:16,cap:true}),dark,mount,tilt);
  for(let i=-1;i<=1;i++){
    const z=.205+i*.032,y=.591+i*.003;
    const key=shell([[.025,.029,.001],[.023,.026,-.005]],{segments:12,cap:true});
    add('Door_window_switch',key,carbon,[side*.646,y,z],tilt);
    add('Window_switch_tip',shell([[.017,.004,0],[.015,.003,-.0015]],{segments:8,cap:true}),satin,[side*.646,y+.0057,z+.009],tilt);
  }
}

export function fitConsoleTray({add,box,cylinder,carbon,dark,satin,black}){
  // Build a continuous carbon deck around two openings. Each annulus ends
  // at a rectangular boundary shared with its neighbour on the tunnel.
  const top=.548,depth=.024,radius=.0345,count=32;
  // Continuous plinth under the two cup wells, carrying the sides down
  // to the carpet and forward under the selector. Leave the wells open.
  const base=shell([
    [.204,.139,.476,.334],[.222,.154,.367,.345],[.216,.186,.294,.36],
    [.199,.228,.211,.383],[.189,.250,.158,.392],[.186,.255,.025,.395],
    [.186,.255,-.106,.395],[.171,.251,-.123,.392],
  ],{segments:24,exponent:.28,cap:true});
  add('Upholstered_tunnel_plinth',finishUpholstery(base,{smooth:false,tile:.065}),black);
  const corner=Math.atan2(.045,.089);
  const angles=[0,corner,Math.PI/2,Math.PI-corner,Math.PI,Math.PI+corner,1.5*Math.PI,2*Math.PI-corner,2*Math.PI];
  for(const z of [-.078,.012]){
    const plate=[],wall=[],lip=[],indices=[];
    for(let i=0;i<=count;i++){
      const sector=Math.min(7,Math.floor(i/4)),t=i/4-sector;
      const a=angles[sector]+(angles[sector+1]-angles[sector])*t,dx=Math.cos(a),dz=Math.sin(a);
      const edge=1/Math.max(Math.abs(dx)/.089,Math.abs(dz)/.045);
      plate.push(dx*radius,top,z+dz*radius,dx*edge,top,z+dz*edge);
      wall.push(dx*radius,top,z+dz*radius,dx*(radius-.004),top-depth,z+dz*(radius-.004));
      lip.push(dx*radius,top+.0007,z+dz*radius,dx*(radius+.0013),top+.0007,z+dz*(radius+.0013));
      if(i<count){const b=i*2;indices.push(b,b+2,b+1,b+1,b+2,b+3);}
    }
    add('Pierced_carbon_tunnel',geometry(plate,indices),carbon);
    add('Cup_well_inner_wall',geometry(wall,[...indices].reverse()),dark);
    add('Spun_cup_lip',geometry(lip,indices),satin);
    cylinder('Cup_well_insert',radius-.003,.003,dark,[0,top-depth,z],'y',undefined,32);
  }
  box('Tunnel_control_deck',[.178,.018,.113],carbon,[0,top-.009,.1135],.005);
}

// Both spoke pods sit on the measured front faces of the supplied wheel.
// The slight depth difference compensates for the wheel's yaw in the import.
export function fitJeskoSwitchgear({add,addWheel,texture,materials,black,carbon,satin,dark}) {
  const legends = ['+', '−', 'OK', 'AUTO', 'A/C', 'MAX', 'MODE', 'R', 'N', 'D', 'P', 'DRIVE'];
  const atlas = texture(512, 256, ctx => {
    ctx.fillStyle = '#e8e5df';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    legends.forEach((label, i) => {
      ctx.font = label.length === 1 ? 'bold 46px sans-serif' : '600 33px sans-serif';
      ctx.fillText(label, (i % 4 + .5) * 128, (Math.floor(i / 4) + .5) * 64);
    });
  });
  const ink = new Basic({name:'Jesko_switch_legends', map:atlas, alphaTest:.35, toneMapped:false});
  materials.add(ink);
  function print(label, width, height, position, tilt, mount=add) {
    const face = new Plane(width, height);
    const uv = face.attributes.uv;
    const cell = legends.indexOf(label);
    for(let i=0; i<uv.count; i++) {
      uv.setXY(i, (cell % 4 + uv.getX(i)) / 4, (3 - Math.floor(cell / 4) + uv.getY(i)) / 4);
    }
    mount('Inlaid_control_legend', face, ink, position, [tilt, Math.PI, 0]);
  }
  function plate(name, width, height, depth, bevel, material, position, tilt=0, mount=add) {
    const x=width/2, y=height/2, r=bevel;
    const shape=[[-x+r,-y],[x-r,-y],[x,-y+r],[x,y-r],[x-r,y],[-x+r,y],[-x,y-r],[-x,-y+r]];
    const geometry=extrudePolygon(shape,depth);
    // Give the cab-facing cap a smaller footprint so the short sidewalls
    // catch a graded highlight, even on the unlit side of the wheel.
    const vertices=geometry.attributes.position;
    for(let i=0;i<vertices.count;i++)if(vertices.getZ(i)<0){
      vertices.setXY(i,vertices.getX(i)*.96,vertices.getY(i)*.88);
    }
    geometry.computeVertexNormals();
    return mount(name,geometry,material,position,[tilt,0,0]);
  }
  function thumbRoller(x,y,z){
    const vertices=[],indices=[],teeth=14,steps=teeth*2;
    for(let i=0;i<steps;i++){
      const a=i/steps*Math.PI*2,r=i%2?.0065:.008;
      for(const end of [-1,1])vertices.push(end*.014,Math.cos(a)*r,Math.sin(a)*r);
      const j=i*2,k=(j+2)%(steps*2);
      indices.push(j,k,j+1,j+1,k,k+1);
    }
    addWheel('Fluted_thumb_roller',geometry(vertices,indices),satin,[x,y,z]);
  }
  function pocket(name,width,height,x,y,z,tilt,mount=add) {
    const outline=[[-1,-.62],[-.79,-1],[.79,-1],[1,-.62],[1,.62],[.79,1],[-.79,1],[-1,.62]];
    const positions=[],indices=[];
    const rings=[[1,1,.009],[1,1,-.009],[.83,.77,-.012],[.76,.69,-.002]];
    for(const [sx,sy,depth] of rings)for(const [px,py] of outline){
      positions.push(px*width*.5*sx,py*height*.5*sy,depth);
    }
    for(let layer=0;layer<rings.length-1;layer++)for(let i=0;i<8;i++){
      const a=layer*8+i,b=layer*8+(i+1)%8;
      indices.push(a,a+8,b,b,a+8,b+8);
    }
    mount(name,geometry(positions,indices),carbon,[x,y,z],[tilt,0,0]);
  }
  // Structural lower spoke closes into the wheel boss just below the shield.
  // A broad shoulder and chamfered rails give the tapered spoke a solid section.
  const spoke=[[-.053,.753],[-.048,.709],[-.019,.641],[.021,.641],[.047,.709],[.053,.753],
    [.033,.741],[.017,.732],[0,.729],[-.017,.732],[-.033,.741]];
  const reinforcement=extrudePolygon(spoke,.018);
  const beam=reinforcement.attributes.position;
  for(let i=0;i<beam.count;i++){
    const y=beam.getY(i);
    beam.setXYZ(i,beam.getX(i)+.405,y,beam.getZ(i)+.381+(y-.64)*.24);
  }
  reinforcement.computeVertexNormals();
  addWheel('Sculpted_lower_wheel_spoke',reinforcement,carbon);
  print('DRIVE',.027,.015,[0,.5644,.094],Math.PI/2);
  plate('Mode_dial_index',.003,.004,.001,.00055,satin,[0,.564,.106],Math.PI/2);
  for(const side of [-1,1]) {
    // Machined chamfers on the lower spoke, following the inner shoulder
    // of the existing tapered carbon beam up to the hub.
    const rail=[],bevel=[];
    for(const [width,y] of [[.018,.649],[.028,.672],[.043,.709],[.048,.741]]){
      const x=.405+side*width,z=.372+(y-.64)*.24;
      const i=rail.length/3;
      rail.push(x,y,z-.0004,x-side*.0035,y,z-.0016);
      if(i)bevel.push(i-2,i,i-1,i-1,i,i+1);
    }
    addWheel('Carbon_spoke_chamfer',geometry(rail,side<0?bevel:bevel.reverse()),satin);
    const x=.405+side*.103, z=side<0?.416:.426, y=.786;
    plate('Paddle_brushed_blade',.023,.098,.007,.008,satin,[x+side*.020,.801,z+.035],.15);
    pocket('Deep_spoke_control_pocket',.087,.061,x,y,z-.003,.21,addWheel);
    plate('Spoke_pocket_floor',.066,.042,.005,.007,dark,[x,y,z-.002],.21,addWheel);
    thumbRoller(x,y+.008,z-.008);
    print('−',.020,.014,[x+.023,y+.008,z-.008],.21,addWheel);
    print('+',.020,.014,[x-.023,y+.008,z-.008],.21,addWheel);
    plate('Lower_thumb_key',.046,.015,.007,.003,black,[x,y-.012,z-.007],.25,addWheel);
    print(side<0?'OK':'MODE',.044,.016,[x,y-.012,z-.011],.25,addWheel);
    print(side<0?'+':'−',.022,.018,[x+side*.020,.843,z+.037],.15);
  }
  // The stack front lies on z=.427+(y-.49)*.36, below the touch display.
  const y=.521, z=.427+(y-.49)*.36;
  plate('Console_switch_floor',.178,.034,.006,.005,dark,[0,y,z-.008],.345);
  for(const [i,label] of ['AUTO','A/C','MAX'].entries()) {
    const x=(i-1)*.054;
    pocket('Recessed_console_rocker_well',.053,.034,x,y,z-.008,.345);
    plate('Console_rocker_hinge',.036,.005,.005,.001,satin,[x,y+.009,z-.018],.345);
    plate('Console_rocker_cap',.042,.017,.009,.002,black,[x,y-.002,z-.016],.42);
    print(label,.041,.015,[x,y-.001,z-.0217],.42);
  }
  // Vertical transmission key bank alongside the taper of the shift boot.
  for(const [i,label] of ['P','R','N','D'].entries()){
    const offset=.272+i*.032;
    const height=.518-(offset-.27)*.04;
    const x=.078;
    const frame=shell([[.031,.031,.004],[.029,.029,-.003],[.025,.025,-.004]],{segments:12});
    add('Gear_key_bevel',frame,satin,[x,height,offset],[Math.PI/2,0,0]);
    const cap=shell([[.025,.025,.001],[.022,.022,-.002]],{segments:12,cap:true});
    add('Gear_key_face',cap,dark,[x,height+.004,offset],[Math.PI/2,0,0]);
    print(label,.021,.016,[x,height+.0063,offset],Math.PI/2);
  }
}
