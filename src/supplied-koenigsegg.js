/** User-supplied GLB, using the main site's existing Three.js engine/loader. */
import { Sv as GLTFLoader, ai as Box3, z as Vector3, zt as Group } from './vendor/three.js';
import { sampleAction } from './cinematic-math.js';
import { createLuxuryCabin } from './luxury-cabin.js';
import { createFittedHeadlights } from './fitted-headlights.js';
import { createJeskoLicensePlate, JESKO_PLATE_LINES } from './jesko-license-plate.js';

export const SUPPLIED_VEHICLE_URL = '/assets/3d/koenigsegg-supplied/koenigsegg.glb';
export const SUPPLIED_VEHICLE_ID = 'koenigsegg-supplied';

export async function createSuppliedKoenigsegg({ onProgress } = {}) {
  const gltf = await new GLTFLoader().loadAsync(SUPPLIED_VEHICLE_URL, onProgress);
  const vehicle=prepareSuppliedKoenigsegg(gltf);await vehicle.cabin?.ready;return vehicle;
}

/** Also accepts a parsed GLB for geometry/rig tests without a browser renderer. */
export function prepareSuppliedKoenigsegg(gltf,{decorate=true}={}) {
  const root = new Group();
  root.name = 'Nova_Supplied_Koenigsegg';
  const assembly = gltf.scene;
  const geometries = new Set(), materials = new Set(), textures = new Set();
  let cabin=null,headlights=null,glassMesh=null,sourceGlass=null,insideGlass=null,exteriorGlass=null,rearLightMesh=null,sourceRearLights=null,rearLightsClone=null,insideMode=false;
  assembly.traverse(object => {
    if (!object.isMesh) return;
    geometries.add(object.geometry);
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
      materials.add(material);
      for (const value of Object.values(material)) if (value?.isTexture) textures.add(value);
    }
    object.castShadow = true;
    object.receiveShadow = true;
  });
  const dispose = () => {
    if(glassMesh&&sourceGlass)glassMesh.material=sourceGlass;
    if(rearLightMesh&&sourceRearLights)rearLightMesh.material=sourceRearLights;
    cabin?.dispose();
    headlights?.dispose();
    geometries.forEach(geometry => geometry.dispose());
    materials.forEach(material => material.dispose());
    textures.forEach(texture => texture.dispose());
    root.clear();
  };

  try {
    root.add(assembly);
    // Source nose is +X. The portfolio highway and cameras use forward +Z.
    assembly.rotation.y = -Math.PI / 2;
    root.updateMatrixWorld(true);
    let bounds = new Box3().setFromObject(root);
    const size = bounds.getSize(new Vector3());
    if (!Number.isFinite(size.length()) || Math.max(size.x, size.z) <= 0) {
      throw new Error('Supplied Koenigsegg has invalid geometry bounds');
    }
    assembly.scale.multiplyScalar(4.7 / Math.max(size.x, size.z));
    root.updateMatrixWorld(true);
    bounds = new Box3().setFromObject(root);
    const center = bounds.getCenter(new Vector3());
    assembly.position.sub(new Vector3(center.x, bounds.min.y, center.z));
    root.updateMatrixWorld(true);

    const wheels = ['FL', 'FR', 'RL', 'RR'].map(name => {
      const mesh = assembly.getObjectByName(name);
      if (!mesh?.isMesh) throw new Error(`Missing supplied wheel: ${name}`);
      const wheelBounds = new Box3().setFromObject(mesh);
      const wheelCenter = wheelBounds.getCenter(new Vector3());
      const wheelSize = wheelBounds.getSize(new Vector3());
      // Source origins are not wheel centres. Bake the unchanged wheel surface
      // into the normalized frame, then spin about its measured axle, not the body.
      const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
      geometry.translate(-wheelCenter.x, -wheelCenter.y, -wheelCenter.z);
      geometries.add(geometry);
      mesh.geometry = geometry;
      mesh.removeFromParent();
      mesh.position.set(0, 0, 0);
      mesh.quaternion.identity();
      mesh.scale.set(1, 1, 1);
      const pivot = new Group(), spin = new Group();
      pivot.name = `${name}_steering_pivot`;
      spin.name = `${name}_axle_spin`;
      pivot.position.copy(wheelCenter);
      root.add(pivot);
      pivot.add(spin);
      spin.add(mesh);
      return { name, obj: spin, pivot, mesh, front: name[0] === 'F', axis: 'x', sign: 1,
        radius: (wheelSize.y + wheelSize.z) / 4 };
    });
    root.updateMatrixWorld(true);
    bounds = new Box3().setFromObject(root);
    let triangles = 0, meshCount = 0;
    root.traverse(object => {
      if (!object.isMesh) return;
      meshCount++;
      triangles += (object.geometry.index?.count ?? object.geometry.attributes.position.count) / 3;
    });
    const state = { transform: 0, aero: 0, driveBlend: 0, run: 0, phase: 0,
      leftHip: 0, rightHip: 0, supportHeight: 0, flight: 0 };
    const stats = {
      id: SUPPLIED_VEHICLE_ID, name:'Koenigsegg Jesko', imported: true, source: 'Koenigsegg_alterado.blend',
      asset: SUPPLIED_VEHICLE_URL, assemblyUUID: root.uuid,
      style: 'User-supplied dark Koenigsegg model; original body and four separate wheels',
      wheelCount: wheels.length, axles: 2, partCount: 5, meshCount, triangles,
      materialCount: materials.size, activeAero: false,
      authoredLength: bounds.max.z - bounds.min.z,
      bounds: { min: bounds.min.toArray(), max: bounds.max.toArray(), size: bounds.getSize(new Vector3()).toArray() },
      cabin: { verified: false, cameraAvailable: false },
    };
    headlights=createFittedHeadlights(root);
    if(decorate){cabin=createLuxuryCabin({source:root});root.add(cabin.group,headlights.group);stats.cabin=cabin.stats;stats.lighting=headlights.stats;stats.totalTriangles=triangles+cabin.stats.triangles+headlights.stats.triangles;}
    if(decorate){
      const {mesh,texture}=createJeskoLicensePlate();
      geometries.add(mesh.geometry);materials.add(mesh.material);
      if(texture)textures.add(texture);
      root.add(mesh);stats.licensePlate=JESKO_PLATE_LINES;stats.totalTriangles+=2;
    }
    glassMesh=root.getObjectsByProperty('isMesh',true).find(mesh=>mesh.material.name==='Window Glass');
    sourceGlass=glassMesh?.material;
    if(glassMesh&&cabin){
      insideGlass=sourceGlass.clone();materials.add(insideGlass);
      insideGlass.name='Luxury_cabin_optical_view';insideGlass.transmission=0;insideGlass.transparent=true;
      insideGlass.opacity=.035;insideGlass.depthWrite=false;insideGlass.envMapIntensity=.08;
      insideGlass.forceSinglePass=true;
      // Keep the former scrolling-glass appearance at rest too. Restoring the
      // source transmission material on scroll-end made the windows turn cloudy.
      // A stable clone also avoids an extra refraction pass and shader changes.
      exteriorGlass=sourceGlass.clone();materials.add(exteriorGlass);
      exteriorGlass.name='Luxury_clear_exterior_glass';exteriorGlass.transmission=0;exteriorGlass.transparent=true;
      exteriorGlass.opacity=.30;exteriorGlass.depthWrite=false;
      exteriorGlass.forceSinglePass=true;
    }
    const applyOptics=()=>{if(glassMesh)glassMesh.material=insideMode&&cabin?insideGlass:exteriorGlass||sourceGlass;};
    const getOpticsMode=()=>insideMode&&cabin?'cabin':exteriorGlass?'clear-exterior':'source';
    applyOptics();
    // Avoid a second full-scene transmission render pass on every exterior frame
    // for the small 968-triangle tail-light lens while keeping the source material intact.
    rearLightMesh=root.getObjectsByProperty('isMesh',true).find(mesh=>mesh.material?.name==='Rear Lights');
    sourceRearLights=rearLightMesh?.material;
    if(rearLightMesh&&sourceRearLights?.transmission>0){
      rearLightsClone=sourceRearLights.clone();materials.add(rearLightsClone);
      rearLightsClone.name='Koenigsegg_tail_lens_single_pass';
      rearLightsClone.transmission=0;
      rearLightsClone.transparent=true;
      rearLightsClone.opacity=.88;
      rearLightsClone.roughness=.24;
      rearLightsClone.emissive.set('#6e0707');
      rearLightsClone.emissiveIntensity=.65;
      rearLightsClone.forceSinglePass=true;
      rearLightMesh.material=rearLightsClone;
    }
    return {
      group: root, wheels, stats, state, cabin, headlights,
      setCabinMode(inside){insideMode=inside;cabin?.setMode(inside);applyOptics();},
      getOpticsMode,
      getGlassState(){return glassMesh?{mode:getOpticsMode(),materialUUID:glassMesh.material.uuid,opacity:glassMesh.material.opacity,
        transmission:glassMesh.material.transmission,roughness:glassMesh.material.roughness}:null;},
      getCabinGlassOpacity(){return glassMesh?.material.opacity??1;},
      updateCabin(speed,rpm,gear){cabin?.update(speed,rpm,gear);},
      attachments: {
        headlights: headlights.fixtures.map(f=>[...f.position]),
        headlightTargets:headlights.fixtures.map(f=>[...f.target]),
        taillights: [[-.72, .77, -2.02], [.72, .77, -2.02]],
        exhaust: [0, .39, -2.24],
      },
      updateSteering(angle = 0) {
        const steering = Math.max(-1, Math.min(1, angle)) * .10;
        for (const wheel of wheels) if (wheel.front) wheel.pivot.rotation.y = steering;
        cabin?.updateSteering(steering);
      },
      updateTransform(progress) {
        const action = sampleAction(progress);
        // Chapter readiness is not a claim that this static source has active aero.
        state.driveBlend = action.transform;
        state.run = action.run;
        state.phase = action.phase;
      },
      getRigState() {
        return wheels.map(wheel => ({ name: wheel.name, front: wheel.front, radius: wheel.radius,
          position: wheel.pivot.position.toArray(), rotation: wheel.obj.rotation.toArray().slice(0, 3),
          steering: wheel.pivot.rotation.y }));
      },
      dispose,
    };
  } catch (error) {
    dispose();
    throw error;
  }
}
