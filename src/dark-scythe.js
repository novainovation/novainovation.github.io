/** Original solid forged crescent. Fine parts are batched into six material draws. */
import {zt as Group, xe as Mesh, To as CylinderGeometry, z as Vector3,
  Pt as StandardMaterial, dn as PhysicalMaterial, Ut as BufferGeometry,
  St as Float32BufferAttribute, d4 as Curve} from './vendor/three.js';
import {extrudePolygon, batchStatic} from './geometry-utils.js';
import {BLADE_TIP,SHAFT_HEAD,SHAFT_TAIL,sampleBladePoint} from './scythe-math.js';

function bladePoint(t,u) {
  return sampleBladePoint(t,u).slice(0,2);
}

function bladeGeometry(start=0,end=1,frontOnly=false,offset=0) {
  const positions=[],indices=[],segments=80;
  const profile=frontOnly?[[0,.092],[1,.092]]:
    [[0,0],[.12,.055],[.42,.095],[.90,.073],[1,.018],[.90,-.073],[.42,-.095],[.12,-.055]];
  for(let i=0;i<=segments;i++) {
    const t=i/segments;
    for(const [u,z]of profile) {
      const xy=bladePoint(t,start+(end-start)*u);
      positions.push(...xy,z*Math.pow(1-t,.65)+offset);
    }
  }
  const stride=profile.length;
  for(let i=0;i<segments;i++)for(let j=0;j<(frontOnly?stride-1:stride);j++) {
    const a=i*stride+j,b=i*stride+(j+1)%stride,c=a+stride,d=b+stride;
    indices.push(a,c,b,b,c,d);
  }
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(positions,3));
  g.setIndex(indices);g.computeVertexNormals();return g;
}

function bevelledPlate(outline,depth,inset=.12) {
  outline=outline.map(p=>[...p]);
  const area=outline.reduce((sum,p,i)=>{const q=outline[(i+1)%outline.length];return sum+p[0]*q[1]-q[0]*p[1];},0);
  if(area<0)outline.reverse();
  const center=outline.reduce((a,p)=>[a[0]+p[0]/outline.length,a[1]+p[1]/outline.length],[0,0]);
  const positions=[],indices=[],count=outline.length;
  for(const [scale,z]of [[1-inset,-depth/2],[1,-depth*.30],[1,depth*.30],[1-inset,depth/2]])
    for(const [x,y]of outline)positions.push(center[0]+(x-center[0])*scale,center[1]+(y-center[1])*scale,z);
  for(let ring=0;ring<3;ring++)for(let j=0;j<count;j++){
    const a=ring*count+j,b=ring*count+(j+1)%count,c=a+count,d=b+count;
    indices.push(a,b,c,b,d,c);
  }
  // Convex face with its own bevelled perimeter.
  for(let j=1;j<count-1;j++)indices.push(count*3,count*3+j,count*3+j+1);
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return g;
}

export function createDarkScythe() {
  const group=new Group(); group.name='Nova_Shadow_Crescent_3D';
  const geometries=new Set(),materials=new Set();let authoredParts=0;
  const material=(name,color,roughness,metalness,extra={})=>{
    const m=new PhysicalMaterial({name,color,roughness,metalness,...extra});materials.add(m);return m;
  };
  const forged=material('Forged_obsidian','#20202d',.30,.77,{clearcoat:.35});
  const bevel=material('Honed_gunmetal_edge','#778397',.19,.90);
  const mount=material('Blackened_silver_fittings','#424152',.27,.85);
  const leather=new StandardMaterial({name:'Black_leather_grip',color:'#0b0a10',roughness:.89});materials.add(leather);
  const runes=material('Violet_engraving','#a882ff',.34,.36,{emissive:'#8534ed',emissiveIntensity:2.3});
  const gem=material('Amethyst_socket','#210f37',.13,.55,{emissive:'#54178a',emissiveIntensity:.25,clearcoat:1});
  const add=(name,g,m,p=[0,0,0],rotation=[0,0,0])=>{
    geometries.add(g);const mesh=new Mesh(g,m);mesh.name=name;mesh.position.set(...p);mesh.rotation.set(...rotation);
    group.add(mesh);authoredParts++;return mesh;
  };
  const rod=(name,a,b,r,m,sides=12,top=r)=>{
    const start=new Vector3(...a),end=new Vector3(...b),delta=end.clone().sub(start);
    const mesh=add(name,new CylinderGeometry(top,r,delta.length(),sides),m,start.add(end).multiplyScalar(.5).toArray());
    mesh.quaternion.setFromUnitVectors(new Vector3(0,1,0),delta.normalize());return mesh;
  };
  add('Solid_curved_forged_blade',bladeGeometry(),forged);
  add('Continuous_honed_cutting_bevel',bladeGeometry(0,.14,true,.001),bevel);
  add('Silver_spine_inlay',bladeGeometry(.86,.90,true,.011),mount);
  add('Recessed_violet_energy_channel',bladeGeometry(.61,.64,true,.013),runes);

  // A swept counter-hook and a layered mechanical socket, never a flat skull decal.
  add('Counter_hook',extrudePolygon([
    [-.07,1.55],[-.43,1.68],[-.69,1.46],[-.76,1.05],[-.51,1.30],[-.27,1.19],[-.13,.93],[.12,1.10],
  ],.15),forged);
  add('Bevelled_socket_cheek',bevelledPlate([[-.25,.95],[-.38,1.32],[-.13,1.70],[.15,1.48],[.24,1.18],[.08,.88]],.14),mount,[0,0,.10]);
  rod('Raised_gem_silver_setting',[-.07,1.31,.15],[-.07,1.31,.20],.14,bevel,8,.12);
  rod('Faceted_amethyst_crystal',[-.07,1.31,.20],[-.07,1.31,.31],.112,gem,6,.045);
  for(const side of [-1,1])rod('Socket_curved_brace',[-.16,.88,side*.09],[.14,1.48,side*.12],.032,forged,10);
  for(let i=0;i<5;i++) {
    const t=.10+i*.135,[x,y]=bladePoint(t,1);
    add('Spine_forged_spur',extrudePolygon([[x-.09,y-.04],[x-.12,y+.23-i*.018],[x+.10,y-.015]],.10*(1-t)),forged);
  }
  const shaftX=y=>-.04+(y-1.17)*.077;
  rod('Continuous_tapered_shaft',SHAFT_HEAD,[shaftX(-4.05),-4.05,0],.057,forged,16,.070);
  rod('Leather_lower_grip',[shaftX(-1.85),-1.85,0],[shaftX(-2.80),-2.80,0],.065,leather,16);
  rod('Leather_upper_grip',[shaftX(-.30),-.30,0],[shaftX(-1.12),-1.12,0],.069,leather,16);
  for(let i=0;i<23;i++) {
    const y=-3.90+i*.218,x=shaftX(y);
    rod('Forged_shaft_collar',[x,y-.020,0],[x+.004,y+.020,0],i%3===0?.079:.066,mount,12);
  }
  // Twisted binding catches the rim light in actual depth.
  const wrap=[];
  for(let i=0;i<=160;i++) {
    const y=-2.76+i/160*.86,a=i/160*Math.PI*20;
    wrap.push(new Vector3(shaftX(y)+Math.cos(a)*.066,y,Math.sin(a)*.066));
  }
  const curve=new Curve(wrap),sample=new Vector3(),next=new Vector3();
  for(let i=0;i<80;i++) {
    curve.getPoint(i/80,sample);curve.getPoint((i+1)/80,next);
    rod('Helical_grip_binding',sample.toArray(),next.toArray(),.009,mount,6);
  }
  add('Faceted_pommel',extrudePolygon([[-.55,-3.93],[SHAFT_TAIL[0],SHAFT_TAIL[1]],[-.33,-3.92],[-.40,-3.81]],.12),mount);
  rod('Shaft_violet_inlay',[-.095,.94,.058],[-.27,-1.03,.061],.007,runes,8);

  // Engraved, individually varied glyphs follow the blade's curvature.
  for(let i=0;i<13;i++) {
    const t=.10+i*.054,[x,y]=bladePoint(t,.40),[nx,ny]=bladePoint(t+.005,.40);
    const angle=Math.atan2(ny-y,nx-x),z=.10*Math.pow(1-t,.65)+.004;
    const transform=(u,v)=>[x+u*Math.cos(angle)-v*Math.sin(angle),y+u*Math.sin(angle)+v*Math.cos(angle),z];
    const strokes=[[-.035,-.043,.032,.042],[-.035,.010,.030,.010],[i%2?-.035:.030,-.043,0,.055]];
    for(const [a,b,c,d]of strokes)rod('Engraved_violet_rune',transform(a,b),transform(c,d),.006,runes,6);
  }
  for(const [x,y]of [[-.24,1.29],[.08,1.18],[-.11,1.58]])
    rod('Socket_rivet',[x,y,.13],[x,y,.17],.022,bevel,10);

  materials.forEach(m=>{m.transparent=true;});
  batchStatic(group,geometries);
  let triangles=0;group.traverse(o=>{if(o.isMesh)triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});
  return {group,tip:new Vector3(...BLADE_TIP),stats:{authoredParts,meshCount:group.children.length,triangles},
    setCharge(amount){runes.emissiveIntensity=2.0+amount*3.0;gem.emissiveIntensity=.25+amount*.8;},
    setFade(amount){materials.forEach(m=>{m.opacity=amount;m.depthWrite=amount>.99;});},
    dispose(){geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());geometries.clear();materials.clear();group.clear();},
  };
}
