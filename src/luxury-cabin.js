/** Additive, source-fitted upholstery. No GLB buffers or source materials are edited. */
import {zt as Group,xe as Mesh,Rn as Box,To as Cylinder,Ut as BufferGeometry,St as Attribute,
  Pt as Standard,dn as Physical,Dn as Basic,di as Plane,d4 as Curve,z as Vector3,
  rr as PointLight,lt as DoubleSide} from './vendor/three.js';
import {batchStatic,canvasTexture} from './geometry-utils.js';
import {inspectInteriorComponents,extractInteriorSurface,sampleSeatSurface,sampleInnerRoof,fitComponentGraphic} from './cabin-fit.js';
import {finishUpholstery,createCabinSurfaceTextures} from './cabin-surfaces.js';
import {createCabinDashboard} from './cabin-dashboard.js';

export const CABIN_EYE=[.405,.942,-.14];
export const CABIN_TARGET=[.385,.87,3.0];
export const CABIN_VIEWS={
  driver:{p:CABIN_EYE,t:CABIN_TARGET,fov:74},
  passenger:{p:[-.40,.99,.015],t:[.32,.80,.51],fov:74},
  seats:{p:[.02,1.0,.52],t:[0,.75,-.22],fov:76},
};
export const CABIN_PALETTE={nappa:'#721321',charcoal:'#111317',metal:'#92979e',stitch:'#b9283a',ambient:'#f0253d'};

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
  const group=new Group(),trim=new Group(),enclosure=new Group();
  group.name='Nova_Additive_Luxury_Cabin';trim.name='Source_fitted_luxury_trim';enclosure.name='Opaque_cabin_lining';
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
  const {grain,roughness,perforation,weave,brushed}=createCabinSurfaceTextures(texture);
  const decal={polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2};
  const leather=material('Crimson_nappa',CABIN_PALETTE.nappa,.80,0,{...decal,bumpMap:grain,bumpScale:.00016,roughnessMap:roughness,envMapIntensity:.24});
  const black=material('Obsidian_nappa',CABIN_PALETTE.charcoal,.92,0,{...decal,bumpMap:grain,bumpScale:.00013,roughnessMap:roughness,side:DoubleSide,envMapIntensity:.20});
  const insert=material('Perforated_seat_insert','#17191d',.78,0,{...decal,map:perforation,bumpMap:perforation,bumpScale:.00018,roughnessMap:roughness,envMapIntensity:.23});
  const alcantara=material('Soft_Alcantara','#111318',.96,0,{bumpMap:grain,bumpScale:.00012,envMapIntensity:.16});
  const satin=material('Brushed_gunmetal',CABIN_PALETTE.metal,.4,.84,{roughnessMap:brushed,envMapIntensity:.48});
  const carbon=material('Satin_carbon','#282c30',.48,.42,{map:weave,bumpMap:weave,bumpScale:.0001,roughnessMap:roughness,envMapIntensity:.42});
  const stitch=material('Crimson_tailoring',CABIN_PALETTE.stitch,.94,0,{envMapIntensity:.15});
  const dark=material('Recesses','#080d12',.94);
  const ambient=material('Red_ambient_channel',CABIN_PALETTE.ambient,.7,0,{emissive:CABIN_PALETTE.ambient,emissiveIntensity:.8});
  // Official monochrome shield, locally cached. Async pixels do not alter source materials.
  const crestMap=texture(256,256,()=>{});
  const crestMaterial=new Basic({name:'Luxury_Koenigsegg_official_shield',map:crestMap,alphaTest:.25,depthWrite:true,color:'#c9cdd1',side:DoubleSide,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});materials.add(crestMaterial);
  let logoLoaded=false,disposed=false;
  const ready=typeof Image==='undefined'?Promise.resolve():new Promise(resolve=>{
    const image=new Image();image.onload=()=>{if(!disposed&&crestMap){const c=crestMap.image.getContext('2d');c.clearRect(0,0,256,256);c.drawImage(image,20,20,216,216);c.globalCompositeOperation='source-in';c.fillStyle='#eeeeee';c.fillRect(0,0,256,256);c.globalCompositeOperation='source-over';crestMap.needsUpdate=true;logoLoaded=true;}resolve();};image.onerror=()=>resolve();image.src='/assets/brands/koenigsegg-shield.png';
  });
  const add=(name,g,m,position=[0,0,0],rotation=[0,0,0],parent=trim)=>{
    if(m===carbon)finishUpholstery(g,{smooth:false,tile:.032});
    const mesh=new Mesh(g,m);mesh.name=name;mesh.position.set(...position);mesh.rotation.set(...rotation);
    mesh.receiveShadow=false;mesh.castShadow=false;geometries.add(g);parent.add(mesh);parts++;return mesh;
  };
  const box=(name,size,m,position,r=.008,parent=trim,rotation=[0,0,0])=>add(name,roundedBox(...size,r),m,position,rotation,parent);
  const line=(name,points,r,m,parent=trim,closed=false)=>{
    if(points.length<2)return;
    const curve=new Curve(points.map(p=>new Vector3(...p)),closed,'centripetal');
    const segments=Math.max(4,Math.min(64,points.length)),frames=curve.computeFrenetFrames(segments,closed);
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
    add('Original_seat_crimson_upholstery',finishUpholstery(extractInteriorSurface(scan.geometry,{indices:seat.indices,offset:0})),leather);
    fitted.push({name:'original-seat',min:seat.min,max:seat.max,sourceTriangles:seat.indices.length/3});
    const sx=(seat.min[0]+seat.max[0])/2;
    // Sample a continuous inset, rather than selecting whole coarse source
    // triangles (which would leave a jagged, saw-toothed material boundary).
    const insetPositions=[],insetNormals=[],insetIndices=[],insetValid=[],columns=14,rows=24;
    for(let row=0;row<=rows;row++)for(let col=0;col<=columns;col++){
      const y=.49+row/rows*.325,half=.103-.016*Math.abs((row/rows-.5)*2)**6;
      const sample=sampleSeatSurface(scan.geometry,seat,sx+(col/columns*2-1)*half,y);
      insetValid.push(!!sample);
      if(sample){insetPositions.push(...sample.point.map((v,i)=>v+sample.normal[i]*.0017));insetNormals.push(...sample.normal);}
      else{insetPositions.push(sx,y,0);insetNormals.push(0,0,1);}
    }
    for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
      const a=row*(columns+1)+col,b=a+columns+1;if([a,a+1,b,b+1].every(i=>insetValid[i]))insetIndices.push(a,a+1,b,b,a+1,b+1);
    }
    const inset=new BufferGeometry();inset.setAttribute('position',new Attribute(insetPositions,3));inset.setAttribute('normal',new Attribute(insetNormals,3));inset.setIndex(insetIndices);
    add('Perforated_black_seat_center',finishUpholstery(inset),insert);
    const seatPoint=(x,y)=>{
      const s=sampleSeatSurface(scan.geometry,seat,x,y);return s?s.point.map((p,i)=>p+s.normal[i]*.003):null;
    };
    for(const edge of [-1,1]){
      const points=Array.from({length:18},(_,i)=>seatPoint(sx+edge*.123,.48+i/17*.32)).filter(Boolean);
      line('Seat_double_stitch',points,.00085,stitch);
      line('Seat_parallel_stitch',points.map(p=>[p[0]+edge*.004,p[1],p[2]]),.00055,stitch);
    }
    for(const slope of [-1,1])for(let row=0;row<6;row++){
      const points=[];
      for(let i=0;i<=12;i++){
        const x=-.105+i/12*.21,y=.50+row*.055+slope*x*.65;
        if(y<.49||y>.81)continue;const p=seatPoint(sx+x,y);if(p)points.push(p);
      }
      line('Seat_diamond_quilting',points,.00032,stitch);
    }
  }
  // Exact copies of original dash/steering surfaces; the original faces remain underneath.
  const rim=scan.parts.find(p=>p.min[0]>.22&&p.max[0]<.59&&p.min[1]>.60&&p.max[1]<.94&&p.min[2]>.34&&p.max[2]<.48&&p.indices.length>1800);
  const redesigned=scan.parts.filter(p=>
    (p.indices.length/3===712&&p.min[1]>.75&&p.max[1]<.93&&p.min[2]>.58&&p.max[2]<.77)||
    (p.min[0]>.22&&p.max[0]<.60&&p.min[1]>.73&&p.max[1]>.91&&p.min[2]>.55&&p.max[2]>.8)||
    (p.min[0]>-.09&&p.max[0]<.09&&p.min[1]>.47&&p.max[1]<.75&&p.min[2]>.43&&p.max[2]<.56));
  const separate=new Set([...seats,...(rim?[rim]:[]),...redesigned].flatMap(p=>p.indices));
  add('Original_interior_soft_touch',finishUpholstery(extractInteriorSurface(scan.geometry,{filter:(vertices,ids)=>ids.every(id=>!separate.has(id))&&vertices.every(([x,y,z])=>Math.abs(x)<.80&&y>.26&&y<1.05&&z>-.32&&z<1.08),offset:0})),black);
  if(rim)add('Original_steering_leather_wrap',finishUpholstery(extractInteriorSurface(scan.geometry,{indices:rim.indices,offset:0})),black);
  const metallic=sourceMeshes.find(mesh=>mesh.material.name==='Carbon.001'&&mesh.name!=='FL'&&mesh.name!=='FR'&&mesh.name!=='RL'&&mesh.name!=='RR');
  const badgeFits=[];
  if(metallic){
    const badgeScan=inspectInteriorComponents(metallic);geometries.add(badgeScan.geometry);
    const badges=badgeScan.parts.filter(p=>p.min[2]>-.30&&p.max[2]<.45&&p.min[1]>.73&&p.max[1]<.98);
    for(const part of badges){
      const steering=part.min[2]>.3,front=steering?-1:1;
      add(steering?'Steering_fitted_badge_plinth':'Headrest_fitted_badge_plinth',finishUpholstery(extractInteriorSurface(badgeScan.geometry,{indices:part.indices,offset:.0001})),black);
      const graphic=fitComponentGraphic(badgeScan.geometry,part,{front,offset:.00028});
      add(steering?'Steering_surface_bound_official_shield':'Headrest_surface_bound_official_shield',graphic,crestMaterial);
      badgeFits.push({name:steering?'steering':'headrest',...graphic.userData,vertices:graphic.attributes.position.count});
    }
  }
  // Opaque inner lining prevents road/wheel leaks without hiding source wheels or glass.
  box('Carpeted_tub_floor',[1.40,.027,.98],dark,[0,.271,.14],.008,enclosure);
  box('Front_footwell_firewall',[1.36,.43,.024],dark,[0,.47,.665],.008,enclosure);
  box('Rear_quiet_bulkhead',[1.16,.75,.025],alcantara,[0,.66,-.32],.006,enclosure);
  for(const side of [-1,1]){
    box('Wrapped_lower_door',[.035,.42,.91],black,[side*.706,.50,.16],.014,enclosure);
    box('Crimson_door_insert',[.022,.155,.69],leather,[side*.681,.578,.12],.009);
    box('Padded_door_armrest',[.063,.042,.43],black,[side*.656,.567,.11],.012);
    line('Door_gunmetal_inlay',[[side*.664,.686,-.20],[side*.675,.686,.13],[side*.685,.710,.49]],.003,satin);
    line('Door_red_ambient',[[side*.661,.677,-.20],[side*.672,.677,.13],[side*.681,.701,.49]],.0014,ambient);
    line('Door_sewn_edge',[[side*.666,.647,-.19],[side*.666,.647,.10],[side*.679,.669,.40]],.0009,stitch);
    line('Door_satin_grab',[[side*.650,.61,-.08],[side*.625,.61,-.01],[side*.625,.61,.14],[side*.650,.61,.18]],.005,satin);
    for(let i=0;i<3;i++)box('Door_window_switch',[.020,.006,.023],dark,[side*.638,.593,.10+i*.029],.002);
    cylinder('Speaker_satin_grille',.052,.007,satin,[side*.680,.413,.47],'x');
    cylinder('Speaker_dark_insert',.047,.009,dark,[side*.674,.413,.47],'x');
    for(let row=-3;row<=3;row++)for(let col=-3;col<=3;col++)if(row*row+col*col<11)cylinder('Speaker_perforation',.0013,.001,satin,[side*.667,.413+row*.012,.47+col*.012],'x',trim,6);
    box('Bound_footwell_mat',[.45,.009,.33],alcantara,[side*.39,.291,.47],.008);
    line('Floor_mat_piping',[[side*.39-.19,.298,.33],[side*.39+.19,.298,.33],[side*.39+.19,.298,.61],[side*.39-.19,.298,.61],[side*.39-.19,.298,.33]],.0012,stitch);
    box('Door_carbon_accent',[.005,.044,.49],carbon,[side*.654,.625,.12],.004);
    cylinder('Door_lock_machined_ring',.009,.004,satin,[side*.645,.64,-.19],'x',trim,16);
    line('Door_double_seam',[[side*.663,.642,-.19],[side*.663,.642,.10],[side*.676,.664,.40]],.00055,stitch);
  }
  const roof=sourceMeshes.find(mesh=>mesh.material.name==='Car Texture');
  if(roof){
    const g=roof.geometry.clone().applyMatrix4(roof.matrixWorld);geometries.add(g);
    // Fit a small sampled lining to the innermost roof, not the outer paint skin.
    const points=[],indices=[],valid=[];const columns=20,rows=18;
    for(let row=0;row<=rows;row++)for(let col=0;col<=columns;col++){
      const x=-.73+col/columns*1.46,z=-.29+row/rows*.93,y=sampleInnerRoof(g,x,z);
      points.push(x,(y??1.08)-.003,z);valid.push(y!==null);
    }
    for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
      const a=row*(columns+1)+col,b=a+columns+1;
      if([a,a+1,b,b+1].every(i=>valid[i]))indices.push(a,a+1,b,b,a+1,b+1);
    }
    const liner=new BufferGeometry();liner.setAttribute('position',new Attribute(points,3));liner.setIndex(indices);liner.computeVertexNormals();
    alcantara.side=DoubleSide;
    add('Source_fitted_Alcantara_headliner',finishUpholstery(liner,{smooth:false,tile:.045}),alcantara,[0,0,0],[0,0,0],enclosure);
  }
  box('Center_tunnel_leather_cap',[.19,.026,.37],black,[0,.528,.05],.012);
  box('Center_tunnel_carbon_insert',[.124,.004,.235],carbon,[0,.544,.026],.009);
  for(const side of [-1,1])line('Console_double_sewn_edge',[[side*.083,.545,-.115],[side*.083,.547,.17]],.00065,stitch);
  cylinder('Drive_mode_knurled_dial',.022,.013,satin,[0,.555,.094],'y',trim,36);
  cylinder('Drive_mode_matte_center',.016,.014,dark,[0,.557,.094],'y',trim,28);
  for(let i=0;i<20;i++){const a=i/20*Math.PI*2;line('Drive_dial_knurl',[[Math.cos(a)*.022,.55,.094+Math.sin(a)*.022],[Math.cos(a)*.022,.561,.094+Math.sin(a)*.022]],.00045,dark);}
  line('Console_gunmetal_spine',[[-.10,.527,-.13],[-.10,.532,.13],[-.10,.555,.30]],.0024,satin);
  line('Console_red_ambient',[[.101,.529,-.13],[.101,.534,.13],[.101,.557,.30]],.0013,ambient);
  box('Passenger_atelier_plaque',[.16,.023,.003],satin,[-.37,.794,.63],.003);
  const plaque=texture(512,64,c=>{c.fillStyle=CABIN_PALETTE.metal;c.fillRect(0,0,512,64);c.fillStyle='#17191e';c.textAlign='center';c.font='500 25px sans-serif';c.fillText('N O V A  /  A T E L I E R',256,42);});
  const plaqueMat=new Basic({name:'Luxury_atelier_engraving',map:plaque,color:plaque?'#fff':CABIN_PALETTE.metal});materials.add(plaqueMat);
  add('Atelier_engraving',new Plane(.15,.019),plaqueMat,[-.37,.794,.627],[0,Math.PI,0]);

  const dashboard=createCabinDashboard({scan,add,line,texture,materials,mats:{black,leather,carbon,satin,dark,stitch}});
  trim.add(dashboard.screen);

  // Keep the seat/dash coverings at distance; small controls and screens only
  // need drawing when a camera is close enough to resolve them.
  const upholstery=new Group();upholstery.name='Cabin_distance_upholstery';
  trim.children.filter(o=>/^(Original_|Perforated_)/.test(o.name)).forEach(o=>{trim.remove(o);upholstery.add(o);});
  batchStatic(upholstery,geometries);
  // Batch static detail but retain readable display textures and opaque lining.
  const screens=trim.children.filter(o=>o.isGroup);screens.forEach(o=>trim.remove(o));
  batchStatic(trim,geometries);batchStatic(enclosure,geometries);screens.forEach(o=>trim.add(o));
  trim.traverse(mesh=>{if(mesh.isMesh){mesh.castShadow=false;mesh.receiveShadow=false;}});
  enclosure.traverse(mesh=>{if(mesh.isMesh){mesh.castShadow=false;mesh.receiveShadow=false;mesh.userData.enclosure=true;}});
  group.add(upholstery,trim,enclosure);
  const lights=[new PointLight(0xf1edee,.16,1.5,2),new PointLight(0xffdfe4,.09,1.3,2)];
  lights[0].position.set(.32,.99,.49);lights[1].position.set(-.42,.92,.18);group.add(...lights);
  let triangles=0,meshCount=0;group.traverse(mesh=>{if(mesh.isMesh){meshCount++;triangles+=(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3;}});
  return {group,enclosure,eye:CABIN_EYE,target:CABIN_TARGET,ready,
    stats:{custom:true,sourceFitted:true,authoredParts:parts,meshCount,triangles,palette:CABIN_PALETTE,seatCount:seats.length,sourceParts:fitted,cameraAvailable:true,verified:false,
      surfaceDetail:'Smoothed additive upholstery, perforation, leather grain, carbon weave, brushed metal',logoSource:'/assets/brands/koenigsegg-shield.png',badgeFits,dashboard:dashboard.stats,get logoLoaded(){return logoLoaded;},get clusterUpdates(){return dashboard.clusterUpdates;}},
    update(speed,rpm,gear){if(cabinMode)dashboard.paintCluster(speed,rpm,gear,typeof performance!=='undefined'?performance.now():0);},
    // Keep both light slots alive: intensity zero changes shader light counts and
    // previously forced a multi-second compile on the first cabin exit.
    setMode(inside){cabinMode=inside;lights[0].intensity=inside ? .16 : .00001;lights[1].intensity=inside ? .09 : .00001;},
    setDetail(near){trim.visible=near||cabinMode;enclosure.visible=near||cabinMode;},
    dispose(){disposed=true;geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());group.clear();},
  };
}
