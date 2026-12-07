import {T,createBuilder,canvasTexture} from './primitives.js';
import {DESIGNS,surfaceFunctions} from './designs.js';
import {buildBody} from './body.js';
import {buildWheels} from './wheels.js';
import {buildInterior} from './interior.js';

function materials(b,d) {
  const make=b.material;
  const carbonMap=canvasTexture(128,128,c=>{
    c.fillStyle='#202328';c.fillRect(0,0,128,128);
    for(let y=0;y<128;y+=4)for(let x=0;x<128;x+=4){c.fillStyle=(x+y)%8?'#24272b':'#1b1e22';c.fillRect(x,y,3,2);}
  });
  const grain=canvasTexture(256,256,c=>{
    const image=c.createImageData(256,256);let seed=71;
    for(let i=0;i<image.data.length;i+=4){seed=(seed*1664525+1013904223)>>>0;const v=120+(seed%17);image.data.set([v,v,v,255],i);}c.putImageData(image,0,0);
  });
  for(const tx of [carbonMap,grain])if(tx){b.textures.add(tx);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(5,5);}
  if(grain)grain.colorSpace=T.NoColorSpace;
  return {
    paint:make('Body_finish',d.paint,d.paintRoughness,.58,{clearcoat:.88,clearcoatRoughness:.16,envMapIntensity:1.1}),
    carbon:make('Satin_twill_carbon','#25282d',.40,.24,{map:carbonMap,clearcoat:.25,clearcoatRoughness:.3}),
    accent:make('Inlaid_accent',d.accent,.35,.62),
    titanium:make('Brushed_titanium','#a7abad',.38,.82),
    wheel:make('Forged_titanium_wheel',d.fins?'#879092':'#67696d',.31,.83),
    mesh:make('Intake_and_vent_vanes','#41464a',.46,.45),
    well:make('Wheelhouse_absorber','#131518',.94,0,{side:T.DoubleSide}),
    gap:make('Panel_gap_rubber','#111418',.92,0),
    intake:make('Recess_black','#06080b',.88,.02),
    rubber:make('Moulded_soft_touch','#15191d',.82,0,{bumpMap:grain,bumpScale:.0007}),
    tyre:make('Tyre_rubber','#181b1e',.88,0,{bumpMap:grain,bumpScale:.0008}),
    groove:make('Tread_groove','#080b0d',.94,0),
    brake:make('Carbon_ceramic_rotor','#565a5d',.66,.48),
    caliper:make('Brake_caliper',d.fins?'#829c92':'#6b4930',.45,.35),
    glass:make('Automotive_glass','#83949e',.075,.05,{transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide,clearcoat:1,envMapIntensity:.7}),
    lens:make('Smoked_lamp_lens','#101820',.13,.2,{clearcoat:.9}),
    mirror:make('Mirror_glass','#b7c1c4',.13,.94),
    led:make('Daylight_signature',d.fins?'#e1e9ef':'#e9d0a1',.32,.1,{emissive:d.fins?'#cdddeb':'#b38744',emissiveIntensity:1.5,toneMapped:false}),
    tail:make('Rear_LED_ruby','#cb1a1c',.25,.1,{emissive:'#d31418',emissiveIntensity:1.25,toneMapped:false}),
    liner:make('Structural_inner_tub','#161b1f',.87,.05,{side:T.DoubleSide}),
    alcantara:make('Dashboard_alcantara','#252b30',.94,0,{bumpMap:grain,bumpScale:.0010}),
    headliner:make('Roof_and_pillar_lining','#272b30',.96,0,{bumpMap:grain,bumpScale:.0008,side:T.DoubleSide}),
    leather:make('Tailored_leather',d.leather,.71,.02,{bumpMap:grain,bumpScale:.0009}),
    suede:make('Steering_suede','#1b2025',.91,0,{bumpMap:grain,bumpScale:.0007}),
    carpet:make('Woven_floor_carpet','#171b1d',1,0,{bumpMap:grain,bumpScale:.0015}),
    stitch:make('Contrast_thread',d.stitch,.88,0),
    seam:make('Tailoring_seam','#11171c',.96,0),
    belt:make('Seatbelt_webbing','#23272a',.93,0),
    buckle:make('Buckle_release','#6c2125',.6,0),
    ambient:make('Low_brightness_ambient',d.accent,.45,.1,{emissive:d.accent,emissiveIntensity:.30}),
    mapLight:make('Frosted_map_light','#cbd6d8',.64,0,{emissive:'#aab9bd',emissiveIntensity:.3}),
  };
}

export function createStudyVehicle(key='nocturne') {
  const design=DESIGNS[key];if(!design)throw new Error(`Unknown vehicle study: ${key}`);
  const root=new T.Group();root.name=design.id;
  const builder=createBuilder(root),surface=surfaceFunctions(design),m=materials(builder,design);
  const body=buildBody(builder,design,surface,m),wheels=buildWheels(builder,design,m);
  const interior=buildInterior(builder,design,surface,m);
  root.updateMatrixWorld(true);
  let triangles=0,meshes=0,vertices=0;
  root.traverse(o=>{if(o.isMesh){meshes++;vertices+=o.geometry.attributes.position.count;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
  const bounds=new T.Box3().setFromObject(root),size=bounds.getSize(new T.Vector3());
  const stats={id:design.id,parts:builder.partCount,meshes,vertices,triangles,dimensions:size.toArray(),wheelCount:wheels.length,
    enclosureAuthored:true,stage:'standalone modelling study / not integrated'};
  const originalMaterials=new Map();root.traverse(o=>{if(o.isMesh)originalMaterials.set(o,o.material);});
  let inspectionMaterial=null;
  function setSurface(mode='paint'){
    inspectionMaterial?.dispose();inspectionMaterial=null;
    if(mode!=='paint')inspectionMaterial=new T.MeshStandardMaterial({name:'Inspection_surface',color:mode==='wire'?'#8ba5b5':'#62696e',roughness:.78,metalness:0,wireframe:mode==='wire',side:T.DoubleSide});
    root.traverse(o=>{if(!o.isMesh)return;const original=originalMaterials.get(o);
      // Retain glass, lights and dark apertures; clay is for judging the painted body.
      o.material=inspectionMaterial&&original===m.paint?inspectionMaterial:original;
    });
  }
  return {key,design,root,body,wheels,interior,surface,materials:m,stats,setSurface,
    dispose(){inspectionMaterial?.dispose();builder.dispose();},
  };
}

/** Real ray intersections, with every wheel still present and visible. */
export function cabinOcclusion(vehicle) {
  vehicle.root.updateMatrixWorld(true);
  const origin=new T.Vector3(...vehicle.interior.eye),raycaster=new T.Raycaster();
  const targets={
    frontLeftWheel:[vehicle.design.frontTrack,vehicle.design.frontRadius,vehicle.design.frontAxle],
    frontRightWheel:[-vehicle.design.frontTrack,vehicle.design.frontRadius,vehicle.design.frontAxle],
    rearLeftWheel:[vehicle.design.rearTrack,vehicle.design.rearRadius,vehicle.design.rearAxle],
    rearRightWheel:[-vehicle.design.rearTrack,vehicle.design.rearRadius,vehicle.design.rearAxle],
    belowFloor:[origin.x,-.3,origin.z],leftLowDoor:[1.3,.20,origin.z],rightLowDoor:[-1.3,.20,origin.z],
    aboveRoof:[origin.x,1.9,origin.z],frontLowFootwell:[origin.x,.32,vehicle.design.cabinFront+.25],
  };
  const results={};
  for(const [name,target]of Object.entries(targets)){
    const delta=new T.Vector3(...target).sub(origin),distance=delta.length();raycaster.set(origin,delta.normalize());raycaster.far=distance;
    const hits=raycaster.intersectObject(vehicle.root,true).filter(h=>!h.object.material.transparent&&h.distance>.012);
    const enclosure=hits.find(h=>h.object.userData.enclosure);
    results[name]={blocked:!!enclosure,first: hits[0]?.object.name||null,enclosureDistance:enclosure?.distance??null,targetDistance:distance};
  }
  return results;
}

export function inspectVehicleGeometry(vehicle) {
  let invalid=0,zeroNormals=0;const issues=[];
  vehicle.root.traverse(mesh=>{
    if(!mesh.isMesh)return;
    for(const name of ['position','normal']){
      const a=mesh.geometry.attributes[name];
      for(const value of a.array)if(!Number.isFinite(value))invalid++;
      if(name==='normal')for(let i=0;i<a.count;i++)if(Math.hypot(a.getX(i),a.getY(i),a.getZ(i))<.5){
        zeroNormals++;if(issues.length<8)issues.push({mesh:mesh.name,vertex:i});
      }
    }
  });
  return {invalid,zeroNormals,issues};
}

/** Sample tyre silhouettes too, not just four easy centre-of-wheel rays. */
export function inspectCabinWheelSightlines(vehicle) {
  vehicle.root.updateMatrixWorld(true);
  const origin=new T.Vector3(...vehicle.interior.eye),ray=new T.Raycaster(),leaks=[];let sampled=0;
  const pivots=new Set(vehicle.wheels.map(w=>w.pivot));
  const belongsToWheel=mesh=>{for(let o=mesh;o;o=o.parent)if(pivots.has(o))return true;return false;};
  for(const wheel of vehicle.wheels)for(const y of [-.65,0,.82])for(const z of [-.50,0,.50]){
    sampled++;
    const target=wheel.pivot.position.clone().add(new T.Vector3(0,wheel.radius*y,wheel.radius*z));
    const direction=target.sub(origin),distance=direction.length();ray.set(origin,direction.normalize());ray.far=distance+.02;
    const first=ray.intersectObject(vehicle.root,true).find(h=>h.distance>.012&&!h.object.material.transparent);
    if(!first||belongsToWheel(first.object))leaks.push({wheel:wheel.pivot.name,y,z,first:first?.object.name??null});
  }
  return {sampled,leaks};
}

/** Catch furnishings poking through glass even when occlusion tests pass. */
export function inspectCabinClearance(vehicle) {
  vehicle.root.updateMatrixWorld(true);
  const inverse=vehicle.root.matrixWorld.clone().invert(),point=new T.Vector3(),issues=[];
  let tested=0,outside=0,maxExcess=0;
  vehicle.interior.cabin.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const matrix=inverse.clone().multiply(mesh.matrixWorld),positions=mesh.geometry.attributes.position;
    for(let i=0;i<positions.count;i++){
      point.fromBufferAttribute(positions,i).applyMatrix4(matrix);
      const {x,y,z}=point;
      if(z<vehicle.design.cabinRear||z>vehicle.design.cabinFront||y<=vehicle.surface.height(x,z)+.035)continue;
      tested++;
      const q=Math.asin(Math.min(1,Math.abs(x)/vehicle.surface.canopyWidth(z))),roof=vehicle.surface.canopy(q,z)[1],excess=y-roof;
      maxExcess=Math.max(maxExcess,excess);
      if(excess>.002){outside++;if(issues.length<6)issues.push({mesh:mesh.name,position:[x,y,z],excess});}
    }
  });
  return {tested,outside,maxExcess,issues};
}
