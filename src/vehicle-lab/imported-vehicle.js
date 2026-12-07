import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

export const IMPORTED_MODEL_URL='/assets/3d/koenigsegg-supplied/koenigsegg.glb';

/** Separate adapter: the supplied asset never replaces either procedural study. */
export async function createImportedVehicle(onProgress){
  const gltf=await new GLTFLoader().loadAsync(IMPORTED_MODEL_URL,onProgress);
  const root=new T.Group();root.name='User_supplied_Koenigsegg';
  const assembly=gltf.scene;root.add(assembly);
  // In the source FL/FR are at +X; the atelier's front cameras look along +Z.
  assembly.rotation.y=-Math.PI/2;
  assembly.updateMatrixWorld(true);
  const sourceBounds=new T.Box3().setFromObject(assembly),size=sourceBounds.getSize(new T.Vector3());
  if(!Number.isFinite(size.length())||size.length()<=0)throw new Error('Imported model has no finite geometry bounds');
  const scale=4.7/Math.max(size.x,size.z);
  assembly.scale.multiplyScalar(scale);assembly.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(assembly),center=bounds.getCenter(new T.Vector3());
  assembly.position.sub(new T.Vector3(center.x,bounds.min.y,center.z));root.updateMatrixWorld(true);

  const materials=new Set(),geometries=new Set(),textures=new Set(),originals=new Map();
  const sourceObjects=['Body','FL','FR','RL','RR'].filter(name=>assembly.getObjectByName(name));
  const wheelCount=['FL','FR','RL','RR'].filter(name=>assembly.getObjectByName(name)).length;
  let triangles=0,meshes=0;
  root.traverse(object=>{
    if(!object.isMesh)return;
    meshes++;triangles+=(object.geometry.index?.count??object.geometry.attributes.position.count)/3;
    geometries.add(object.geometry);object.castShadow=true;object.receiveShadow=true;
    for(const material of Array.isArray(object.material)?object.material:[object.material]){
      materials.add(material);
      for(const property of Object.values(material))if(property?.isTexture)textures.add(property);
      if(!originals.has(material))originals.set(material,{color:material.color?.clone(),roughness:material.roughness,metalness:material.metalness,
        map:material.map,normalMap:material.normalMap,emissiveMap:material.emissiveMap,emissive:material.emissive?.clone(),wireframe:material.wireframe,
        transmission:material.transmission,opacity:material.opacity,transparent:material.transparent});
    }
  });
  return {root,imported:true,design:{id:'koenigsegg-supplied',name:'KOENIGSEGG',subtitle:'YOUR BLENDER MODEL / LOCAL IMPORT',
    description:'Model từ Koenigsegg_alterado.blend. Giữ riêng để kiểm tra ngoại thất và vật liệu trước khi gắn vào portfolio.',cabinShift:0},
    interior:null,stats:{parts:sourceObjects.length,meshes,triangles,wheelCount,materials:materials.size,textures:textures.size,imported:true},
    inspect(){
      let invalidPositions=0,invalidNormals=0;
      root.traverse(object=>{
        if(!object.isMesh)return;const p=object.geometry.attributes.position,n=object.geometry.attributes.normal;
        for(let i=0;i<p.count;i++)if(![p.getX(i),p.getY(i),p.getZ(i)].every(Number.isFinite))invalidPositions++;
        if(!n)invalidNormals+=p.count;
        else for(let i=0;i<n.count;i++)if(![n.getX(i),n.getY(i),n.getZ(i)].every(Number.isFinite)||Math.abs(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))-1)>.02)invalidNormals++;
      });
      const box=new T.Box3().setFromObject(root);
      return {invalidPositions,invalidNormals,size:box.getSize(new T.Vector3()).toArray(),min:box.min.toArray(),max:box.max.toArray(),
        materials:[...materials].map(m=>({name:m.name,color:m.color?.getHexString(),roughness:m.roughness,metalness:m.metalness,opacity:m.opacity,transparent:m.transparent})),
        geometryCount:geometries.size,meshNames:root.getObjectsByProperty('isMesh',true).map(mesh=>mesh.name),animationClips:gltf.animations.length};
    },
    setSurface(mode){
      materials.forEach(material=>{
        const original=originals.get(material),clay=mode==='clay';
        material.color?.copy(clay?new T.Color('#a6a9ab'):original.color);
        material.emissive?.copy(clay?new T.Color('#000000'):original.emissive);
        material.roughness=clay?.72:original.roughness;material.metalness=clay?0:original.metalness;
        material.map=clay?null:original.map;material.normalMap=clay?null:original.normalMap;material.emissiveMap=clay?null:original.emissiveMap;
        if(original.transmission!==undefined)material.transmission=clay?0:original.transmission;
        material.wireframe=mode==='wire';material.needsUpdate=true;
      });
    },
    async exportBinary(){const response=await fetch(IMPORTED_MODEL_URL);if(!response.ok)throw new Error(`GLB download: ${response.status}`);return response.arrayBuffer();},
    dispose(){geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());root.clear();},
  };
}
