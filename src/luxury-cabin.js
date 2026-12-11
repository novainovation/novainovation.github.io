/** Additive, source-fitted upholstery. No GLB buffers or source materials are edited. */
import {zt as Group,xe as Mesh,Rn as Box,To as Cylinder,Ut as BufferGeometry,St as Attribute,
  Pt as Standard,dn as Physical,Dn as Basic,d4 as Curve,z as Vector3,
  rr as PointLight,lt as DoubleSide,jc as TextureLoader} from './vendor/three.js';
import {batchStatic,canvasTexture} from './geometry-utils.js';
import {inspectInteriorComponents,extractInteriorSurface,fitComponentGraphic,sampleCabinFront,clipInteriorSurface} from './cabin-fit.js';
import {finishUpholstery} from './cabin-surfaces.js';
import {createCabinDashboard} from './cabin-dashboard.js';
import {fitSeatPanels,fitSeatHardware} from './jesko-seat-panels.js';
import {fitJeskoEnclosure} from './jesko-cabin-enclosure.js';
import {applyCabinOcclusion} from './cabin-occlusion.js';
import {fitJeskoSwitchgear,fitConsoleTray,doorRail} from './jesko-switchgear.js';

export const CABIN_EYE=[.405,.942,-.14];
export const CABIN_TARGET=[.385,.87,3.0];
export const CABIN_VIEWS={
  driver:{p:CABIN_EYE,t:CABIN_TARGET,fov:74},
  passenger:{p:[-.40,.99,.015],t:[.32,.80,.51],fov:74},
  seats:{p:[.02,1.0,.52],t:[0,.75,-.22],fov:76},
};
export const CABIN_PALETTE={nappa:'#dadbd8',charcoal:'#28282a',metal:'#92979e',stitch:'#979b9c',ambient:'#d2d5d4'};

export function roundedBox(w,h,d,r=.008) {
  const g=new Box(2,2,2,4,4,4),p=g.attributes.position,n=g.attributes.normal;
  const half=[w/2,h/2,d/2],radius=Math.min(r,...half.map(x=>x*.92));
  const v=new Vector3(),core=new Vector3(),normal=new Vector3();
  for(let i=0;i<p.count;i++){
    const raw=[p.getX(i),p.getY(i),p.getZ(i)];
    v.set(...raw.map((x,j)=>Math.sign(x)*(Math.abs(x)>.8?half[j]:Math.abs(x)>.4?half[j]-radius*.3:half[j]-radius)));
    core.set(...half.map((x,j)=>Math.max(-x+radius,Math.min(x-radius,v.getComponent(j)))));
    normal.copy(v).sub(core).normalize();v.copy(core).addScaledVector(normal,radius);
    p.setXYZ(i,v.x,v.y,v.z);n.setXYZ(i,normal.x,normal.y,normal.z);
  }
  return g;
}

export function createLuxuryCabin({source}) {
  const group=new Group(),trim=new Group(),enclosure=new Group(),wheel=new Group();
  group.name='Nova_Additive_Luxury_Cabin';trim.name='Source_fitted_luxury_trim';enclosure.name='Opaque_cabin_lining';
  wheel.name='Jesko_steering_wheel_pivot';
  const geometries=new Set(),materials=new Set(),textures=new Set();
  let parts=0,cabinMode=false;
  const texture=(w,h,draw)=>{
    if(typeof document==='undefined')return null;
    const tx=canvasTexture(w,h,draw);textures.add(tx);return tx;
  };
  const material=(name,color,roughness,metalness=0,options={},physical=false)=>{
    const m=new (physical?Physical:Standard)({name:`Luxury_${name}`,color,roughness,metalness,envMapIntensity:.45,...options});
    materials.add(m);return m;
  };
  // Constant depth bias only. Slope bias can pull a backing through the suede
  // topper at grazing angles from the passenger seat.
  const decal={polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-2};
  const hide={...decal,specularIntensity:.34,envMapIntensity:.22};
  const leather=material('Chalk_nappa',CABIN_PALETTE.nappa,.96,0,hide,true);
  const black=material('Obsidian_nappa',CABIN_PALETTE.charcoal,.95,0,{...hide,side:DoubleSide},true);
  const grip=material('Perforated_wheel_grip','#252628',.94,0,hide,true);
  const seatInsert=material('Perforated_chalk_seat_insert',CABIN_PALETTE.nappa,.97,0,hide,true);
  const alcantara=material('Soft_Alcantara','#343437',.99,0,{sheen:.34,sheenColor:'#8e8e8b',sheenRoughness:1,specularIntensity:.13,envMapIntensity:.14},true);
  const brushed=texture(128,64,c=>{
    for(let y=0;y<64;y++){const shade=175+(y*29)%62;c.fillStyle=`rgb(${shade},${shade},${shade})`;c.fillRect(0,y,128,1);}
  });
  if(brushed){brushed.colorSpace='';brushed.wrapS=brushed.wrapT=1000;}
  const satin=material('Brushed_gunmetal',CABIN_PALETTE.metal,.62,.91,{roughnessMap:brushed,envMapIntensity:.48});
  const carbon=material('Satin_carbon','#414244',.84,.12,{
    specularIntensity:.24,clearcoat:.05,clearcoatRoughness:.49,envMapIntensity:.24,
  },true);
  const mapJobs=[];
  if(typeof document!=='undefined'){
    const loader=new TextureLoader();
    const bind=(file,property,targets)=>{
      mapJobs.push(loader.loadAsync('/assets/cabin-surfaces/'+file+'.webp').then(map=>{
        if(disposed){map.dispose();return;}
        map.colorSpace='';map.wrapS=map.wrapT=1000;map.anisotropy=4;textures.add(map);
        for(const target of targets){target[property]=map;target.needsUpdate=true;}
      }));
    };
    bind('hide-dye','map',[black,leather]);
    bind('hide-normal','normalMap',[black,leather]);
    bind('hide-roughness','roughnessMap',[black,leather,grip,seatInsert]);
    bind('perforated-dye','map',[grip,seatInsert]);
    bind('perforated-normal','normalMap',[grip,seatInsert]);
    bind('microsuede','map',[alcantara]);bind('microsuede-normal','normalMap',[alcantara]);
    bind('twill','map',[carbon]);bind('twill-normal','normalMap',[carbon]);
    bind('twill-roughness','roughnessMap',[carbon]);
  }
  const stitch=material('Pearl_tailoring',CABIN_PALETTE.stitch,.94,0,{envMapIntensity:.15});
  const dark=material('Recesses','#080d12',.94);
  const ambient=material('Neutral_ambient_channel',CABIN_PALETTE.ambient,.8,0,{emissive:CABIN_PALETTE.ambient,emissiveIntensity:.25});
  // Official monochrome shield, locally cached. Async pixels do not alter source materials.
  const crestMap=texture(256,256,()=>{});
  const crestMaterial=new Basic({name:'Luxury_Koenigsegg_official_shield',map:crestMap,alphaTest:.18,depthWrite:true,color:'#f0f1f2',toneMapped:false,side:DoubleSide,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});materials.add(crestMaterial);
  let logoLoaded=false,disposed=false;
  const ready=typeof Image==='undefined'?Promise.resolve():new Promise(resolve=>{
    const image=new Image();image.onload=()=>{if(!disposed&&crestMap){const c=crestMap.image.getContext('2d');c.clearRect(0,0,256,256);c.drawImage(image,20,20,216,216);c.globalCompositeOperation='source-in';c.fillStyle='#eeeeee';c.fillRect(0,0,256,256);c.globalCompositeOperation='source-over';crestMap.needsUpdate=true;logoLoaded=true;}resolve();};image.onerror=()=>resolve();image.src='/assets/brands/koenigsegg-shield.png';
  });
  const add=(name,g,m,position=[0,0,0],rotation=[0,0,0],parent=trim)=>{
    if(m===carbon&&!g.userData.laminatedUV){
      finishUpholstery(g,{smooth:false,tile:.132});
      const uv=g.attributes.uv,c=Math.cos(.47),s=Math.sin(.47);
      for(let i=0;i<uv.count;i++){
        const u=uv.getX(i),v=uv.getY(i);
        uv.setXY(i,c*u-s*v,s*u+c*v);
      }
    }
    const mesh=new Mesh(g,m);mesh.name=name;mesh.position.set(...position);mesh.rotation.set(...rotation);
    mesh.receiveShadow=false;mesh.castShadow=false;geometries.add(g);parent.add(mesh);parts++;return mesh;
  };
  const addWheel=(name,g,m,position,rotation)=>add(name,g,m,position,rotation,wheel);
  const box=(name,size,m,position,r=.008,parent=trim,rotation=[0,0,0])=>{
    const g=roundedBox(...size,r);
    if(m===alcantara||m===black||m===leather)finishUpholstery(g,{smooth:false,tile:m===alcantara?.085:.065});
    return add(name,g,m,position,rotation,parent);
  };
  const line=(name,points,r,m,parent=trim,closed=false)=>{
    if(points.length<2)return;
    const curve=new Curve(points.map(p=>new Vector3(...p)),closed,'centripetal');
    const segments=Math.max(4,Math.min(24,points.length)),frames=curve.computeFrenetFrames(segments,closed);
    const positions=[],normals=[],uv=[],indices=[];
    for(let i=0;i<=segments;i++){
      const center=curve.getPointAt(i/segments);
      for(let j=0;j<=5;j++){
        const a=j/5*Math.PI*2,normal=frames.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(frames.binormals[i],Math.sin(a));
        positions.push(center.x+normal.x*r,center.y+normal.y*r,center.z+normal.z*r);normals.push(...normal.toArray());uv.push(i/segments,j/5);
      }
    }
    for(let i=0;i<segments;i++)for(let j=0;j<5;j++){const a=i*6+j,b=a+6;indices.push(a,a+1,b,b,a+1,b+1);}
    const g=new BufferGeometry();g.setAttribute('position',new Attribute(positions,3));g.setAttribute('normal',new Attribute(normals,3));g.setAttribute('uv',new Attribute(uv,2));g.setIndex(indices);
    return add(name,g,m,[0,0,0],[0,0,0],parent);
  };
  const cylinder=(name,r,depth,m,position,axis='z',parent=trim,segments=28)=>add(name,new Cylinder(r,r,depth,segments),m,position,axis==='z'?[Math.PI/2,0,0]:axis==='x'?[0,0,Math.PI/2]:[0,0,0],parent);
  const sourceMeshes=source.getObjectsByProperty('isMesh',true);
  const interior=sourceMeshes.find(mesh=>mesh.material.name==='Carbon.002');
  if(!interior)throw new Error('The supplied interior surface is missing');
  const scan=inspectInteriorComponents(interior);geometries.add(scan.geometry);
  const seats=scan.parts.filter(p=>p.min[1]>.23&&p.max[1]>1&&p.max[1]<1.09&&p.min[2]>-.31&&p.max[2]<.23&&(p.min[0]>.12||p.max[0]<-.12));
  if(seats.length!==2)throw new Error('Expected the two original supplied seats');
  const fitted=[];
  for(const seat of seats){
    const skin=extractInteriorSurface(scan.geometry,{indices:seat.indices,offset:.00028});
    add('Original_seat_nappa_upholstery',finishUpholstery(skin),black);
    fitted.push({name:'original-seat',min:seat.min,max:seat.max,sourceTriangles:seat.indices.length/3});
    fitSeatPanels({scan,seat,add,line,seatInsert,stitch,dark});
  }
  // The rim and hub share a GLB mesh with the dashboard. Move only those
  // connected components out of the static draw index, keeping all source
  // buffers intact. The column behind the wheel stays fixed.
  const rim=scan.parts.find(p=>p.min[0]>.22&&p.max[0]<.59&&p.min[1]>.60&&p.max[1]<.94&&p.min[2]>.34&&p.max[2]<.48&&p.indices.length>1800);
  const hub=scan.parts.find(p=>p.min[0]>.25&&p.max[0]<.57&&p.min[1]>.61&&p.max[1]<.85&&p.min[2]>.36&&p.max[2]>.62&&p.max[2]<.66);
  const steeringParts=[rim,hub].filter(Boolean);
  const indexChanges=[];
  const excludeStaticFaces=(mesh,parts)=>{
    if(!parts.length)return;
    const hidden=new Set(parts.flatMap(part=>part.indices));
    const original=mesh.geometry,filtered=new BufferGeometry(),indices=[];
    for(const [name,attribute] of Object.entries(original.attributes))filtered.setAttribute(name,attribute);
    for(let i=0;i<original.index.count;i+=3){
      const a=original.index.getX(i),b=original.index.getX(i+1),c=original.index.getX(i+2);
      if(!hidden.has(a)||!hidden.has(b)||!hidden.has(c))indices.push(a,b,c);
    }
    filtered.setIndex(indices);
    indexChanges.push([mesh,original,filtered]);
  };
  const redesigned=scan.parts.filter(p=>
    (p.indices.length/3===712&&p.min[1]>.75&&p.max[1]<.93&&p.min[2]>.58&&p.max[2]<.77)||
    (p.min[0]>.22&&p.max[0]<.60&&p.min[1]>.73&&p.max[1]>.91&&p.min[2]>.55&&p.max[2]>.8)||
    (p.min[0]>-.09&&p.max[0]<.09&&p.min[1]>.47&&p.max[1]<.75&&p.min[2]>.43&&p.max[2]<.56));
  const separate=new Set([...seats,...steeringParts,...redesigned].flatMap(p=>p.indices));
  add('Original_interior_soft_touch',finishUpholstery(extractInteriorSurface(scan.geometry,{filter:(vertices,ids)=>ids.every(id=>!separate.has(id))&&vertices.every(([x,y,z])=>Math.abs(x)<.80&&y>.26&&y<1.05&&z>-.32&&z<1.08),offset:0})),black);
  excludeStaticFaces(interior,steeringParts);
  if(hub){
    const axisBreak=.475;
    addWheel('Steering_hub_and_spokes',finishUpholstery(clipInteriorSurface(scan.geometry,hub,{max:[Infinity,Infinity,axisBreak],offset:0})),black);
    add('Fixed_steering_column',finishUpholstery(clipInteriorSurface(scan.geometry,hub,{min:[-Infinity,-Infinity,axisBreak],offset:0})),black);
  }
  if(rim){
    const grips=[],wrap=[],p=scan.geometry.attributes.position;
    const centerX=(rim.min[0]+rim.max[0])/2;
    for(let i=0;i<rim.indices.length;i+=3){
      const ids=rim.indices.slice(i,i+3);
      const x=ids.reduce((sum,id)=>sum+p.getX(id),0)/3;
      const y=ids.reduce((sum,id)=>sum+p.getY(id),0)/3;
      (Math.abs(x-centerX)>.11&&y>.68&&y<.843?grips:wrap).push(...ids);
    }
    const wheelSkin=extractInteriorSurface(scan.geometry,{indices:wrap,offset:0});
    const positions=wheelSkin.attributes.position,uv=wheelSkin.attributes.uv;
    function slimRim(g){
      const p=g.attributes.position,n=g.attributes.normal;
      // Pull the visible leather and laminate in by up to 3 mm. The top
      // stays inside the original outline and clears the windshield ray.
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),y=p.getY(i);
        const shrink=.0018+.0012*Math.min(1,Math.abs(x-centerX)/.14);
        p.setXYZ(i,x-n.getX(i)*shrink,y-n.getY(i)*shrink,p.getZ(i)-n.getZ(i)*shrink);
      }
    }
    slimRim(wheelSkin);
    // Run the laminate along the wheel hoop. Unwrap each triangle across the
    // angular seam so the weave never stretches over the diameter.
    for(let i=0;i<positions.count;i+=3){
      let first;
      for(let j=i;j<i+3;j++){
        const x=positions.getX(j)-centerX,y=positions.getY(j)-.768;
        let angle=Math.atan2(y,x);
        first??=angle;
        if(angle-first>Math.PI)angle-=2*Math.PI;
        if(angle-first< -Math.PI)angle+=2*Math.PI;
        uv.setXY(j,angle*8/(2*Math.PI),(positions.getZ(j)+.65*Math.hypot(x,y))/.13);
      }
    }
    wheelSkin.userData.laminatedUV=true;
    addWheel('Carbon_rim_laminate',wheelSkin,carbon);
    const gripsSkin=extractInteriorSurface(scan.geometry,{indices:grips,offset:0});
    slimRim(gripsSkin);
    addWheel('Perforated_thumb_grips',finishUpholstery(gripsSkin,{tile:.032}),grip);
    // Saddle stitches follow the actual driver-facing surface, including its tilt.
    const thread=[], threadIndices=[];
    const limits={minZ:rim.min[2]-.001,maxZ:rim.max[2]+.001};
    for(let i=0;i<66;i++){
      const vertices=[];
      for(const [along,radial] of [[-.35,0],[0,-.00065],[.35,0],[0,.00065]]){
        const angle=(i+along)*2*Math.PI/66;
        const x=centerX+Math.cos(angle)*(.157+radial);
        const y=.768+Math.sin(angle)*(.140+radial);
        const hit=sampleCabinFront(scan.geometry,rim,x,y,limits);
        if(hit){
          const shrink=.0018+.0012*Math.min(1,Math.abs(x-centerX)/.14);
          vertices.push(x-hit.normal[0]*shrink,y-hit.normal[1]*shrink,hit.point[2]-hit.normal[2]*shrink-.0005);
        }
      }
      if(vertices.length===12){
        const start=thread.length/3;
        thread.push(...vertices);threadIndices.push(start,start+1,start+2,start,start+2,start+3);
      }
    }
    const seam=new BufferGeometry();
    seam.setAttribute('position',new Attribute(thread,3));seam.setIndex(threadIndices);seam.computeVertexNormals();
    addWheel('Rim_saddle_stitches',seam,stitch);
  }
  const metallic=sourceMeshes.find(mesh=>mesh.material.name==='Carbon.001'&&mesh.name!=='FL'&&mesh.name!=='FR'&&mesh.name!=='RL'&&mesh.name!=='RR');
  const badgeFits=[];
  if(metallic){
    const badgeScan=inspectInteriorComponents(metallic);geometries.add(badgeScan.geometry);
    const badges=badgeScan.parts.filter(p=>p.min[2]>-.30&&p.max[2]<.45&&p.min[1]>.73&&p.max[1]<.98);
    excludeStaticFaces(metallic,badges.filter(part=>part.min[2]>.3));
    for(const part of badges){
      const steering=part.min[2]>.3,front=steering?-1:1;
      const mount=steering?addWheel:add;
      mount(steering?'Steering_fitted_badge_plinth':'Headrest_fitted_badge_plinth',finishUpholstery(extractInteriorSurface(badgeScan.geometry,{indices:part.indices,offset:.0001})),black);
      const graphic=fitComponentGraphic(badgeScan.geometry,part,{front,offset:.00028,padding:steering?.13:0});
      mount(steering?'Steering_surface_bound_official_shield':'Headrest_surface_bound_official_shield',graphic,crestMaterial);
      badgeFits.push({name:steering?'steering':'headrest',...graphic.userData,vertices:graphic.attributes.position.count});
    }
  }
  // Opaque inner lining prevents road/wheel leaks without hiding source wheels or glass.
  box('Carpeted_tub_floor',[1.40,.027,1.125],dark,[0,.271,.204],.008,enclosure);
  box('Front_footwell_firewall',[1.39,.47,.024],dark,[0,.49,.72],.008,enclosure);
  box('Rear_quiet_bulkhead',[1.16,.75,.025],alcantara,[0,.66,-.32],.006,enclosure);
  for(const side of [-1,1]){
    fitSeatHardware({side,add,box,cylinder,line,alcantara,dark,satin,stitch});
    box('Wrapped_lower_door',[.035,.42,.91],black,[side*.706,.50,.16],.014,enclosure);
    const cap=doorRail(side,[[-.23,.732,.769,.012,.048],[.14,.733,.778,.026,.058],[.34,.724,.790,.024,.053],[.51,.687,.779,.013,.039]]);
    add('Closed_door_upper_shoulder',finishUpholstery(cap,{smooth:false,tile:.065}),black,[0,0,0],[0,0,0],enclosure);
    add('Swept_door_carbon_panel',doorRail(side,[[-.24,.688,.547,.006,.022],[-.18,.680,.558,.014,.066],[.10,.682,.588,.014,.073],[.34,.683,.610,.012,.058],[.49,.692,.654,.005,.023]]),carbon);
    add('Padded_door_armrest',finishUpholstery(doorRail(side,[[-.16,.677,.555,.008,.008],[-.10,.656,.565,.028,.022],[.06,.652,.566,.034,.022],[.21,.655,.573,.031,.019],[.34,.666,.596,.022,.016],[.395,.685,.619,.007,.007]]),{smooth:false,tile:.065}),leather);
    line('Door_gunmetal_inlay',[[side*.664,.686,-.20],[side*.675,.686,.13],[side*.685,.710,.49]],.003,satin);
    line('Door_indirect_light',[[side*.661,.677,-.20],[side*.672,.677,.13],[side*.681,.701,.49]],.0014,ambient);
    line('Door_sewn_edge',[[side*.666,.647,-.19],[side*.666,.647,.10],[side*.679,.669,.40]],.0009,stitch);
    line('Door_satin_grab',[[side*.650,.61,-.08],[side*.625,.61,-.01],[side*.625,.61,.14],[side*.650,.61,.18]],.005,satin);
    for(let i=0;i<3;i++)box('Door_window_switch',[.020,.006,.023],dark,[side*.638,.593,.10+i*.029],.002);
    cylinder('Speaker_satin_grille',.052,.007,satin,[side*.680,.413,.47],'x');
    cylinder('Speaker_dark_insert',.047,.009,dark,[side*.674,.413,.47],'x');
    for(let row=-3;row<=3;row++)for(let col=-3;col<=3;col++)if(row*row+col*col<=5)cylinder('Speaker_perforation',.0013,.001,satin,[side*.667,.413+row*.012,.47+col*.012],'x',trim,6);
    box('Bound_footwell_mat',[.45,.009,.33],alcantara,[side*.39,.291,.47],.008);
    line('Floor_mat_piping',[[side*.39-.19,.298,.33],[side*.39+.19,.298,.33],[side*.39+.19,.298,.61],[side*.39-.19,.298,.61],[side*.39-.19,.298,.33]],.0012,stitch);
    line('Door_armrest_precision_seam',[[side*.626,.588,-.075],[side*.626,.588,.10],[side*.626,.588,.29]],.0005,stitch);
    line('Door_release_reveal',[[side*.659,.625,-.10],[side*.654,.632,.03],[side*.660,.646,.24]],.0022,dark);
    cylinder('Door_lock_machined_ring',.009,.004,satin,[side*.645,.64,-.19],'x',trim,16);
    line('Door_double_seam',[[side*.663,.642,-.19],[side*.663,.642,.10],[side*.676,.664,.40]],.00055,stitch);
  }
  alcantara.side=DoubleSide;
  fitJeskoEnclosure({add,line,alcantara,dark,enclosure});
  fitConsoleTray({add,box,cylinder,carbon,dark,satin,leather});
  for(const side of [-1,1])line('Console_double_sewn_edge',[[side*.083,.545,-.115],[side*.083,.547,.17]],.00065,stitch);
  cylinder('Drive_mode_knurled_dial',.022,.013,satin,[0,.555,.094],'y',trim,36);
  cylinder('Drive_mode_matte_center',.016,.014,dark,[0,.557,.094],'y',trim,28);
  for(let i=0;i<16;i++){const a=i/16*Math.PI*2;line('Drive_dial_knurl',[[Math.cos(a)*.022,.55,.094+Math.sin(a)*.022],[Math.cos(a)*.022,.561,.094+Math.sin(a)*.022]],.00045,dark);}
  line('Console_gunmetal_spine',[[-.10,.527,-.13],[-.10,.532,.13],[-.10,.555,.30]],.0024,satin);
  line('Console_indirect_light',[[.101,.529,-.13],[.101,.534,.13],[.101,.557,.30]],.0013,ambient);
  const dashboard=createCabinDashboard({scan,add,line,texture,materials,mats:{black,alcantara,carbon,satin,dark,stitch}});
  fitJeskoSwitchgear({add,addWheel,texture,materials,black,carbon,satin,dark});
  trim.add(dashboard.screen);

  // Keep the seat/dash coverings at distance; small controls and screens only
  // need drawing when a camera is close enough to resolve them.
  const upholstery=new Group();upholstery.name='Cabin_distance_upholstery';
  trim.children.filter(o=>/^(Original_|Perforated_)/.test(o.name)).forEach(o=>{trim.remove(o);upholstery.add(o);});
  batchStatic(upholstery,geometries);
  // Batch static detail but retain readable display textures and opaque lining.
  const screens=trim.children.filter(o=>o.isGroup);screens.forEach(o=>trim.remove(o));
  batchStatic(trim,geometries);batchStatic(enclosure,geometries);batchStatic(wheel,geometries);screens.forEach(o=>trim.add(o));
  const wheelCenter=new Vector3(.407,.768,.419),wheelAxis=new Vector3(.074,-.22,1).normalize();
  let wheelAngle=0;
  for(const mesh of wheel.children)mesh.geometry.translate(-wheelCenter.x,-wheelCenter.y,-wheelCenter.z);
  wheel.position.copy(wheelCenter);
  function setTrimFlags(mesh){
    if(!mesh.isMesh)return;
    mesh.castShadow=false;mesh.receiveShadow=false;
    // Submit the alpha-cut crest after its curved backing. Its depth test
    // still lets the rest of the cabin occlude it normally.
    if(mesh.material===crestMaterial)mesh.renderOrder=1;
  }
  trim.traverse(setTrimFlags);wheel.traverse(setTrimFlags);
  enclosure.traverse(mesh=>{if(mesh.isMesh){mesh.castShadow=false;mesh.receiveShadow=false;mesh.userData.enclosure=true;}});
  group.add(upholstery,trim,enclosure,wheel);
  group.updateMatrixWorld(true);
  for(const [mesh,,filtered] of indexChanges)mesh.geometry=filtered;
  let bakedOcclusion=false;
  if(typeof document!=='undefined')mapJobs.push(applyCabinOcclusion(group,texture)
    .then(applied=>{bakedOcclusion=applied;})
    .catch(error=>console.warn('Jesko cabin lighting:',error.message)));
  const lights=[new PointLight(0xf4f3ed,.19,1.5,2),new PointLight(0xf1f2ee,.09,1.3,2)];
  lights[0].position.set(.43,.905,.40);lights[1].position.set(-.49,.87,.16);group.add(...lights);
  let triangles=0,meshCount=0;group.traverse(mesh=>{if(mesh.isMesh){meshCount++;triangles+=(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3;}});
  return {group,enclosure,eye:CABIN_EYE,target:CABIN_TARGET,ready:Promise.all([ready,Promise.allSettled(mapJobs)]),
    stats:{custom:true,sourceFitted:true,authoredParts:parts,meshCount,triangles,palette:CABIN_PALETTE,seatCount:seats.length,sourceParts:fitted,cameraAvailable:true,verified:false,
      get bakedOcclusion(){return bakedOcclusion;},get materialMapsReady(){return !!(black.normalMap&&seatInsert.normalMap&&alcantara.normalMap&&carbon.normalMap);},
      surfaceDetail:'Smoothed additive upholstery, perforation, leather grain, carbon weave, brushed metal',logoSource:'/assets/brands/koenigsegg-shield.png',badgeFits,dashboard:dashboard.stats,get logoLoaded(){return logoLoaded;},get clusterUpdates(){return dashboard.clusterUpdates;}},
    update(speed,rpm,gear){if(cabinMode)dashboard.paintCluster(speed,rpm,gear,typeof performance!=='undefined'?performance.now():0);},
    // Keep both light slots alive: intensity zero changes shader light counts and
    // previously forced a multi-second compile on the first cabin exit.
    setMode(inside){cabinMode=inside;enclosure.visible=inside;lights[0].intensity=inside ? .19 : .00001;lights[1].intensity=inside ? .09 : .00001;},
    setDetail(near){trim.visible=near||cabinMode;},
    updateSteering(frontAngle){
      wheelAngle=frontAngle*5.2;
      wheel.quaternion.setFromAxisAngle(wheelAxis,wheelAngle);
    },
    get steeringRotation(){return wheelAngle;},
    dispose(){
      disposed=true;
      for(const [mesh,original,filtered] of indexChanges){mesh.geometry=original;filtered.dispose();}
      geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());group.clear();
    },
  };
}
