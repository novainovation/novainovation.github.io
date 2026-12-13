/** Additive, source-fitted upholstery. No GLB buffers or source materials are edited. */
import {zt as Group,xe as Mesh,Rn as Box,To as Cylinder,Ut as BufferGeometry,St as Attribute,
  Pt as Standard,dn as Physical,Dn as Basic,d4 as Curve,z as Vector3,
  rr as PointLight,lt as DoubleSide,jc as TextureLoader} from './vendor/three.js';
import {batchStatic,canvasTexture} from './geometry-utils.js';
import {inspectInteriorComponents,extractInteriorSurface,fitComponentGraphic,clipInteriorSurface} from './cabin-fit.js';
import {finishUpholstery} from './cabin-surfaces.js';
import {createCabinDashboard} from './cabin-dashboard.js';
import {fitSeatPanels,fitSeatHardware} from './jesko-seat-panels.js';
import {fitJeskoEnclosure,fitJeskoFootwell,fitWindowSill,fitPedals} from './jesko-cabin-enclosure.js';
import {applyCabinOcclusion} from './cabin-occlusion.js';
import {fitJeskoSwitchgear,fitConsoleTray,doorRail,fitDoorCard} from './jesko-switchgear.js';
import {wheelOrigin,wheelTilt} from './jesko-wheel.js';
import {fitHeadliner,innerCeilingFaces} from './jesko-headliner.js';
import {fitCabinMirror,fitConsoleSelector} from './jesko-coachwork.js';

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
  const group=new Group(),trim=new Group(),enclosure=new Group(),wheel=new Group(),canopy=new Group();
  canopy.name='Jesko_permanent_headliner';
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
  const grip=material('Perforated_wheel_grip','#36373b',.90,0,{...hide,sheen:.26,sheenRoughness:.86,sheenColor:'#958f84'},true);
  const seatInsert=material('Perforated_chalk_seat_insert',CABIN_PALETTE.nappa,.97,0,hide,true);
  const alcantara=material('Soft_Alcantara','#343437',.99,0,{sheen:.34,sheenColor:'#8e8e8b',sheenRoughness:1,specularIntensity:.13,envMapIntensity:.14},true);
  const brushed=texture(128,64,c=>{
    for(let y=0;y<64;y++){const shade=175+(y*29)%62;c.fillStyle=`rgb(${shade},${shade},${shade})`;c.fillRect(0,y,128,1);}
  });
  if(brushed){brushed.colorSpace='';brushed.wrapS=brushed.wrapT=1000;}
  const satin=material('Brushed_gunmetal',CABIN_PALETTE.metal,.62,.91,{roughnessMap:brushed,envMapIntensity:.48});
  const carbon=material('Satin_carbon','#47494c',.79,.23,{
    specularIntensity:.37,clearcoat:.14,clearcoatRoughness:.38,envMapIntensity:.33,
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
    const g=r===0?new Box(...size):roundedBox(...size,r);
    if(m===alcantara||m===black||m===leather)finishUpholstery(g,{smooth:false,tile:m===alcantara?.085:.065});
    return add(name,g,m,position,rotation,parent);
  };
  const line=(name,points,r,m,parent=trim,closed=false)=>{
    if(points.length<2)return;
    const curve=new Curve(points.map(p=>new Vector3(...p)),closed,'centripetal');
    const segments=points.length===2?1:Math.max(4,Math.min(24,points.length)),frames=curve.computeFrenetFrames(segments,closed);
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
  if(!rim||!hub)throw new Error('Missing Jesko steering components');
  const steeringParts=[rim,hub];
  const indexChanges=[];
  const excludeStaticFaces=(mesh,parts,covered)=>{
    if(!parts.length&&!covered)return;
    const hidden=new Set(parts.flatMap(part=>part.indices));
    const original=mesh.geometry,filtered=new BufferGeometry(),indices=[];
    for(const [name,attribute] of Object.entries(original.attributes))filtered.setAttribute(name,attribute);
    for(let i=0;i<original.index.count;i+=3){
      const a=original.index.getX(i),b=original.index.getX(i+1),c=original.index.getX(i+2);
      if(covered?.(a,b,c))continue;
      if(!hidden.has(a)||!hidden.has(b)||!hidden.has(c))indices.push(a,b,c);
    }
    filtered.setIndex(indices);
    indexChanges.push([mesh,original,filtered]);
  };
  // Four vent barrels and their louvres are distinct connected islands
  // inside the same mesh. Replace the complete islands, not a box cut.
  const outlets=scan.parts.filter(p=>p.min[1]>.75&&p.max[1]<.93&&p.min[2]>.58&&p.max[2]<.77&&
    [712,32].includes(p.indices.length/3));
  const selector=scan.parts.find(p=>p.min[2]>.28&&p.max[2]<.37&&p.min[1]>.40&&p.max[1]<.67&&p.indices.length/3===624);
  const clusterPart=scan.parts.find(p=>p.min[0]>.22&&p.max[0]<.60&&p.min[1]>.73&&p.max[1]>.91&&p.min[2]>.55&&p.max[2]>.8);
  if(!clusterPart)throw new Error('Missing instrument binnacle');
  const replaced=[...outlets,clusterPart,...(selector?[selector]:[])];
  const redesigned=scan.parts.filter(p=>
    (p.min[0]>-.09&&p.max[0]<.09&&p.min[1]>.47&&p.max[1]<.75&&p.min[2]>.43&&p.max[2]<.56));
  const separate=new Set([...seats,...steeringParts,...redesigned,...replaced].flatMap(p=>p.indices));
  // Only one surface should own each upholstered triangle. The imported
  // mesh and the batched copy use different transforms, so a depth bias
  // alone cannot keep their coplanar faces stable at every viewing angle.
  const positions=scan.geometry.attributes.position;
  const upholstered=new Uint8Array(positions.count);
  for(let i=0;i<positions.count;i++){
    const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
    upholstered[i]=!separate.has(i)&&Math.abs(x)<.80&&y>.26&&y<1.05&&z>-.32&&z<1.08;
  }
  const covered=(a,b,c)=>upholstered[a]&&upholstered[b]&&upholstered[c];
  const lining=extractInteriorSurface(scan.geometry,{filter:(_,ids)=>covered(...ids),offset:0});
  add('Original_interior_soft_touch',finishUpholstery(lining),black);
  excludeStaticFaces(interior,[...steeringParts,...replaced],covered);
  const body=sourceMeshes.find(mesh=>mesh.material.name==='Car Texture');
  if(body)excludeStaticFaces(body,[],innerCeilingFaces(body));
  // Retain the column and factory crest. The original rim and spoke
  // islands are restored with the source index on disposal.
  const column=clipInteriorSurface(scan.geometry,hub,{min:[-Infinity,-Infinity,.475],offset:0});
  add('Fixed_steering_column',finishUpholstery(column),black);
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
  box('Carpeted_tub_floor',[1.40,.027,1.125],dark,[0,.271,.204],0,enclosure);
  box('Front_footwell_firewall',[1.39,.47,.024],dark,[0,.49,.72],0,enclosure);
  box('Rear_quiet_bulkhead',[1.18,.75,.014],dark,[0,.655,-.345],0,enclosure);
  for(const side of [-1,1]){
    fitSeatHardware({side,add,box,cylinder,line,alcantara,dark,satin,stitch});
    box('Wrapped_lower_door',[.035,.42,.91],black,[side*.706,.50,.16],.014,enclosure);
    const cap=doorRail(side,[[-.23,.732,.769,.012,.048],[.14,.733,.778,.026,.058],[.34,.724,.790,.024,.053],[.51,.687,.779,.013,.039]]);
    // Continuous grain over the inboard shoulder, including its rolled top.
    const surface=cap.attributes.position,uv=[];
    for(let i=0;i<surface.count;i++){
      uv.push(surface.getZ(i)/.048,(surface.getY(i)+side*surface.getX(i)*.78)/.048);
    }
    cap.setAttribute('uv',new Attribute(uv,2));
    add('Closed_door_upper_shoulder',cap,black,[0,0,0],[0,0,0],enclosure);
    fitWindowSill({side,add,black,dark});
    fitDoorCard({side,add,carbon,satin,dark,leather,ambient});
    cylinder('Speaker_satin_grille',.052,.007,satin,[side*.680,.413,.47],'x');
    cylinder('Speaker_dark_insert',.047,.009,dark,[side*.674,.413,.47],'x');
    fitJeskoFootwell({side,add,alcantara,dark,carpet:black});
  }
  alcantara.side=DoubleSide;
  fitJeskoEnclosure({add,black,enclosure});
  fitHeadliner({add,canopy,alcantara,dark,black,stitch});
  fitPedals({add,satin,dark,carbon});
  fitConsoleTray({add,box,cylinder,carbon,dark,satin,black});
  if(selector)fitConsoleSelector({add,black,satin,dark,carbon});
  const mirror=fitCabinMirror({add,materials,black,carbon,dark,satin});
  // Replace the two connected glass islands only. One wide rear view
  // supplies all three mirrors and the UVs implement the lateral reversal.
  const housings=sourceMeshes.find(m=>m.material.name==='Carbon.003');
  if(housings){
    const scan=inspectInteriorComponents(housings);
    const lenses=scan.parts.filter(p=>p.indices.length===168&&p.min[1]>.87&&p.max[1]<1.01&&
      p.min[2]>.31&&p.max[2]<.41&&(p.min[0]>.99||p.max[0]<-.99));
    excludeStaticFaces(housings,lenses);
    for(const part of lenses){
      const g=extractInteriorSurface(scan.geometry,{indices:part.indices,offset:0});
      const p=g.attributes.position,uv=g.attributes.uv;
      const cx=(part.min[0]+part.max[0])/2;
      for(let i=0;i<p.count;i++){
        const x=(p.getX(i)-cx)/(part.max[0]-part.min[0]);
        const y=(p.getY(i)-part.min[1])/(part.max[1]-part.min[1]);
        uv.setXY(i,.5+Math.sign(cx)*.31+x*.375,.06+y*.88);
      }
      add('Side_mirror_glass',g,mirror);
    }
    scan.geometry.dispose();
  }
  cylinder('Drive_mode_knurled_dial',.022,.013,satin,[0,.555,.094],'y',trim,36);
  cylinder('Drive_mode_matte_center',.016,.014,dark,[0,.557,.094],'y',trim,28);
  for(let i=0;i<16;i++){const a=i/16*Math.PI*2;line('Drive_dial_knurl',[[Math.cos(a)*.022,.55,.094+Math.sin(a)*.022],[Math.cos(a)*.022,.561,.094+Math.sin(a)*.022]],.00045,dark);}
  const dashboard=createCabinDashboard({scan,clusterPart,add,texture,materials,mats:{black,alcantara,carbon,satin,dark,leather,stitch}});
  fitJeskoSwitchgear({add,addWheel,texture,materials,black,carbon,satin,dark,grip,stitch});
  trim.add(dashboard.screen);

  // The textured cabin stays intact through the glass at every exterior angle.
  // Only the small emissive display can be skipped when it is illegible.
  const upholstery=new Group();upholstery.name='Cabin_distance_upholstery';
  trim.children.filter(o=>/^(Original_|Perforated_)/.test(o.name)).forEach(o=>{trim.remove(o);upholstery.add(o);});
  batchStatic(upholstery,geometries);
  // Batch static detail but retain readable display textures and opaque lining.
  const screens=trim.children.filter(o=>o.isGroup);screens.forEach(o=>trim.remove(o));
  batchStatic(trim,geometries);batchStatic(enclosure,geometries);batchStatic(wheel,geometries);screens.forEach(o=>trim.add(o));
  const wheelCenter=new Vector3(...wheelOrigin),wheelAxis=new Vector3(0,-Math.sin(wheelTilt),Math.cos(wheelTilt));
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
  // Keep the roof visible through the glass on both sides of the camera
  // transition. Only the lower sightline blockers switch with cabin mode.
  batchStatic(canopy,geometries);
  for(const lining of [enclosure,canopy]){
    lining.traverse(mesh=>{if(mesh.isMesh){mesh.castShadow=false;mesh.receiveShadow=false;mesh.userData.enclosure=true;}});
  }
  group.add(upholstery,trim,enclosure,canopy,wheel);
  group.updateMatrixWorld(true);
  for(const [mesh,,filtered] of indexChanges)mesh.geometry=filtered;
  let bakedOcclusion=false;
  if(typeof document!=='undefined')mapJobs.push(applyCabinOcclusion(group,texture)
    .then(applied=>{bakedOcclusion=applied;})
    .catch(error=>console.warn('Jesko cabin lighting:',error.message)));
  const lights=[new PointLight(0xf4f3ed,.19,1.5,2),new PointLight(0xf1f2ee,.09,1.3,2)];
  lights[0].position.set(.525,.826,.126);lights[1].position.set(-.49,.87,.16);group.add(...lights);
  let triangles=0,meshCount=0;group.traverse(mesh=>{if(mesh.isMesh){meshCount++;triangles+=(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3;}});
  return {group,enclosure,mirror,eye:CABIN_EYE,target:CABIN_TARGET,ready:Promise.all([ready,Promise.allSettled(mapJobs)]),
    stats:{custom:true,sourceFitted:true,authoredParts:parts,meshCount,triangles,palette:CABIN_PALETTE,seatCount:seats.length,sourceParts:fitted,cameraAvailable:true,verified:false,
      get bakedOcclusion(){return bakedOcclusion;},get materialMapsReady(){return !!(black.normalMap&&seatInsert.normalMap&&alcantara.normalMap&&carbon.normalMap);},
      surfaceDetail:'Smoothed additive upholstery, perforation, leather grain, carbon weave, brushed metal',logoSource:'/assets/brands/koenigsegg-shield.png',badgeFits,dashboard:dashboard.stats,get logoLoaded(){return logoLoaded;},get clusterUpdates(){return dashboard.clusterUpdates;}},
    update(speed,rpm,gear){if(cabinMode)dashboard.paintCluster(speed,rpm,gear,typeof performance!=='undefined'?performance.now():0);},
    // Keep both light slots alive: intensity zero changes shader light counts and
    // previously forced a multi-second compile on the first cabin exit.
    setMode(inside){cabinMode=inside;enclosure.visible=inside;lights[0].intensity=inside ? .19 : .00001;lights[1].intensity=inside ? .09 : .00001;},
    setDetail(near){for(const screen of screens)screen.visible=near||cabinMode;},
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
