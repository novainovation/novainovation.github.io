/** Low-cost practical lighting/reflection cards, not real-time ray tracing. */
import {zt as Group,xe as Mesh,di as PlaneGeometry,Rn as BoxGeometry,
  gi as InstancedMesh,$e as Object3D,Dn as BasicMaterial,Pt as StandardMaterial,
  Rt as ClampToEdgeWrapping} from './vendor/three.js';
import {canvasTexture} from './geometry-utils.js';

export function createCinematicWorld({mobile=false}={}){
  const group=new Group();group.name='Midnight_industrial_backlot';
  const ownedGeometry=[],ownedMaterials=[],ownedTextures=[];
  const texture=canvasTexture(128,256,c=>{
    c.fillStyle='#080f1c';c.fillRect(0,0,128,256);
    for(let row=0;row<19;row++)for(let col=0;col<7;col++){
      const n=(row*17+col*31)%13;c.fillStyle=n<4?'#2e5c79':n===7?'#9f7861':'#101e2c';
      c.fillRect(7+col*17,9+row*13,6,3);
    }
  });ownedTextures.push(texture);
  const buildingMat=new StandardMaterial({name:'Distant_city_windows',color:'#344454',map:texture,emissive:'#49758e',emissiveMap:texture,emissiveIntensity:.7,roughness:.86});
  ownedMaterials.push(buildingMat);
  const geometry=new BoxGeometry(1,1,1);ownedGeometry.push(geometry);
  const count=mobile?28:48,buildings=new InstancedMesh(geometry,buildingMat,count),dummy=new Object3D();
  for(let i=0;i<count;i++){
    const side=i%2?1:-1,index=Math.floor(i/2),height=5+(i*13%19);
    dummy.position.set(side*(29+i%4*5),height/2,-90+index*14);
    dummy.scale.set(5+i%3*3,height,6+i%5*2);dummy.updateMatrix();buildings.setMatrixAt(i,dummy.matrix);
  }
  buildings.instanceMatrix.needsUpdate=true;group.add(buildings);
  const shadowTexture=canvasTexture(128,128,c=>{
    const g=c.createRadialGradient(64,64,5,64,64,62);g.addColorStop(0,'rgba(0,0,0,.75)');g.addColorStop(.5,'rgba(0,0,0,.46)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,128,128);
  });ownedTextures.push(shadowTexture);
  const shadowMat=new BasicMaterial({name:'Soft_contact_shadow',map:shadowTexture,transparent:true,depthWrite:false,opacity:.75});ownedMaterials.push(shadowMat);
  const sg=new PlaneGeometry(1,1);ownedGeometry.push(sg);
  const shadow=new Mesh(sg,shadowMat);shadow.rotation.x=-Math.PI/2;shadow.position.y=.013;group.add(shadow);
  return {group,update(action){
    shadow.position.z=action.distance;
    shadow.scale.set(2.50,5.55,1);
    shadowMat.opacity=.72*(action.visible?1:0);
    buildings.position.z=-(action.progress*165)%14;
  },dispose(){for(const g of ownedGeometry)g.dispose();for(const m of ownedMaterials)m.dispose();for(const t of ownedTextures)t.dispose();}};
}
