import { di as Plane, Dn as Basic } from './vendor/three.js';
import { extrudePolygon,geometry } from './geometry-utils.js';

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

export function fitConsoleTray({add,box,cylinder,carbon,dark,satin,leather}){
  // Build a continuous carbon deck around two openings. Each annulus ends
  // at a rectangular boundary shared with its neighbour on the tunnel.
  const top=.548,depth=.024,radius=.0345,count=32;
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
  for(const side of [-1,1])box('Padded_tunnel_cheek',[.014,.030,.292],leather,[side*.091,top-.014,.023],.005);
}

// Both spoke pods sit on the measured front faces of the supplied wheel.
// The slight depth difference compensates for the wheel's yaw in the import.
export function fitJeskoSwitchgear({add,addWheel,texture,materials,black,carbon,satin,dark}) {
  const legends = ['+', '−', 'SET', '▲', '▼', 'OK', 'AUTO', 'A/C', 'MAX', 'MODE'];
  const atlas = texture(512, 256, ctx => {
    ctx.fillStyle = '#e8e5df';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    legends.forEach((label, i) => {
      ctx.font = label.length === 1 ? 'bold 40px sans-serif' : '600 28px sans-serif';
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
  for(const side of [-1,1]) {
    const x=.405+side*.103, z=side<0?.416:.426, y=.786;
    plate('Paddle_brushed_blade',.023,.098,.007,.008,satin,[x+side*.020,.801,z+.035],.15);
    pocket('Deep_spoke_control_pocket',.087,.061,x,y,z-.003,.21,addWheel);
    plate('Spoke_pocket_floor',.066,.042,.005,.007,dark,[x,y,z-.002],.21,addWheel);
    thumbRoller(x,y+.008,z-.008);
    print('−',.012,.015,[x+.023,y+.008,z-.0068],.21,addWheel);
    print('+',.012,.015,[x-.023,y+.008,z-.0068],.21,addWheel);
    plate('Lower_thumb_key',.046,.015,.007,.003,black,[x,y-.012,z-.007],.25,addWheel);
    print(side<0?'OK':'MODE',.044,.016,[x,y-.012,z-.011],.25,addWheel);
    print(side<0?'+':'−',.022,.018,[x+side*.020,.843,z+.037],.15);
  }
  // The stack front lies on z=.427+(y-.49)*.36, below the touch display.
  const y=.513, z=.427+(y-.49)*.36;
  plate('Console_switch_floor',.181,.039,.003,.005,dark,[0,y,z-.003],.345);
  for(const [i,label] of ['AUTO','A/C','MAX'].entries()) {
    const x=(i-1)*.052;
    pocket('Recessed_console_rocker_well',.050,.035,x,y,z-.004,.345);
    plate('Console_rocker_hinge',.030,.009,.006,.002,satin,[x,y+.009,z-.008],.345);
    plate('Console_rocker_cap',.035,.015,.008,.002,black,[x,y-.003,z-.013],.48);
    print(label,.032,.012,[x,y-.003,z-.0174],.48);
  }
}
