/** Replace reviewed interior surfaces, not source GLB buffers. Exterior/canopy
 * triangles in mixed meshes remain in place under a derived index buffer. */
import {Ut as Geometry,xe as Mesh,z as Vector3} from './vendor/three.js';

const candidates={
  'ferrari-laferrari':/^LaFerrari_(Material009|Interior_2001|Inside_stickers|int_mirror|Seets_logo|seats_nuts|Rim|sreerean_wheel_buttons|black007|wireframe_color_0x1C59B14)_0$/,
  'apollo-project-evo':/^(Interior_Geo_|(Driver|Passenger)Seat|ChassisInteriorTilling|ChassisBase$|Door[LR]InteriorTilling)/,
  'bmw-m4-widebody':/^Object_(26|30|34|36|37|45|47|49|53|64|66)$/,
};

export function replaceGarageSourceInterior(source,id,{roof,width,front,rear,liner}){
  source.updateMatrixWorld(true);
  const entries=[],geometries=[],point=new Vector3();let removedTriangles=0;
  for(const original of source.getObjectsByProperty('isMesh',true)){
    if(!original.visible||!candidates[id]?.test(original.name))continue;
    const {geometry}=original,index=geometry.index,kept=[];
    let posed=geometry;
    if(original.isSkinnedMesh){
      posed=geometry.clone();const position=posed.attributes.position;
      for(let i=0;i<position.count;i++){original.getVertexPosition(i,point);position.setXYZ(i,point.x,point.y,point.z);}
      posed.computeVertexNormals();
    }
    const position=posed.attributes.position;
    const count=index?.count??position.count;
    // Preserve the canopy/pillars; replace seats, wheel, dashboard and door trim.
    for(let i=0;i<count;i+=3){
      let x=0,y=0,z=0;const ids=[];
      for(let n=0;n<3;n++){const vertex=index?index.getX(i+n):i+n;ids.push(vertex);point.fromBufferAttribute(position,vertex).applyMatrix4(original.matrixWorld);x+=point.x/3;y+=point.y/3;z+=point.z/3;}
      // Object_53 also contains exterior paint. Only its measured centre vent
      // surround, mirror and inner door trims are replaced. The outer door
      // skin lies beyond the .76 lateral bound and retains its source paint.
      // The Apollo base also carries four original belt guides across the new
      // seat shoulders. Their measured cockpit bounds exclude the outer chassis.
      const replace=id==='apollo-project-evo'&&original.name==='ChassisBase'
        ? Math.abs(x)>.13&&Math.abs(x)<.60&&y>.65&&y<.79&&z>-.38&&z<-.20
        : id==='bmw-m4-widebody'&&original.name==='Object_53'
        ? (Math.abs(x)<.76&&y>.30&&y<1.02&&z>-.48&&z<.80)
          || (Math.abs(x)<.23&&y>1.13&&y<1.23&&z>.18&&z<.45)
        : y<roof&&Math.abs(x)<width&&z>rear&&z<front;
      if(replace)removedTriangles++;else kept.push(...ids);
    }
    if(kept.length===count){if(posed!==geometry)posed.dispose();continue;}
    let remainder=null;
    if(kept.length){
      const derived=new Geometry();for(const [name,attribute]of Object.entries(posed.attributes))if(!/^skin/.test(name))derived.setAttribute(name,attribute);
      derived.setIndex(kept);derived.computeBoundingBox();derived.computeBoundingSphere();geometries.push(derived);
      const mixedExterior=id==='bmw-m4-widebody'&&original.name==='Object_53'||id==='apollo-project-evo'&&original.name==='ChassisBase';
      const material=mixedExterior?original.material:liner||original.material;
      remainder=new Mesh(derived,material);remainder.name=`${original.name}_preserved_canopy`;
      remainder.position.copy(original.position);remainder.quaternion.copy(original.quaternion);remainder.scale.copy(original.scale);
      remainder.castShadow=original.castShadow;remainder.receiveShadow=false;original.parent.add(remainder);
    }
    if(posed!==geometry)posed.dispose();
    entries.push({original,visible:original.visible,remainder});original.visible=false;
  }
  return {stats:{reviewedMeshes:entries.length,replacedTriangles:removedTriangles,originalBuffersPreserved:true},
    dispose(){for(const entry of entries){entry.original.visible=entry.visible;entry.remainder?.removeFromParent();}geometries.forEach(g=>g.dispose());},
  };
}
