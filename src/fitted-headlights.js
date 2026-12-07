/** Source-measured projector fixtures. No guessed bonnet anchors or camera-facing
 * flare cards: visible light is a copy of the actual projector's front surface. */
import {zt as Group,xe as Mesh,Dn as Basic} from './vendor/three.js';
import {inspectInteriorComponents,extractInteriorSurface} from './cabin-fit.js';
import {batchStatic} from './geometry-utils.js';

export function createFittedHeadlights(source){
  const shell=source.getObjectsByProperty('isMesh',true).find(m=>m.material.name==='Carbon.003');
  if(!shell)throw new Error('Supplied headlight housing is missing');
  const scan=inspectInteriorComponents(shell),geometries=new Set([scan.geometry]);
  const projectors=scan.parts.filter(p=>p.min[2]>1.8&&p.max[2]<1.96&&p.min[1]>.54&&p.max[1]<.69
    &&p.max[0]-p.min[0]>.06&&p.max[0]-p.min[0]<.09&&p.indices.length/3>400&&p.indices.length/3<600);
  if(projectors.length!==2)throw new Error('Expected the two original projector lenses');
  projectors.sort((a,b)=>a.min[0]-b.min[0]);
  const group=new Group();group.name='Source_fitted_headlight_emitters';
  const material=new Basic({name:'Luxury_Fitted_projector_light',color:'#e8f2ff',toneMapped:false});
  const fixtures=projectors.map((part,index)=>{
    const position=[(part.min[0]+part.max[0])/2,(part.min[1]+part.max[1])/2,part.max[2]+.00035];
    const g=extractInteriorSurface(scan.geometry,{indices:part.indices,offset:.00035,
      filter:(vertices,ids)=>vertices.every(p=>p[2]>part.max[2]-.006)&&ids.reduce((sum,id)=>sum+scan.geometry.attributes.normal.getZ(id),0)/3>.35});
    geometries.add(g);const mesh=new Mesh(g,material);mesh.name=`Source_projector_${index}_emissive_face`;
    group.add(mesh);
    return {position,target:[position[0]*1.35,0,position[2]+24],direction:[0,-.025,1],
      sourceBounds:{min:part.min,max:part.max},surfaceOffset:.00035,sourceTriangles:part.indices.length/3,emitterTriangles:g.attributes.position.count/3};
  });
  batchStatic(group,geometries);group.traverse(m=>{if(m.isMesh){m.castShadow=false;m.receiveShadow=false;}});
  const stats={sourceFitted:true,projectors:fixtures,flareBillboards:false,meshCount:group.children.length,
    triangles:fixtures.reduce((sum,f)=>sum+f.emitterTriangles,0)};
  return {group,fixtures,stats,dispose(){geometries.forEach(g=>g.dispose());material.dispose();group.clear();}};
}
