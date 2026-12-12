/** Low-cost practical lighting/reflection cards, not real-time ray tracing. */
import {zt as Group,xe as Mesh,di as PlaneGeometry,Rn as BoxGeometry,
  gi as InstancedMesh,$e as Object3D,Dn as BasicMaterial,Pt as StandardMaterial,
  To as CylinderGeometry,Ut as BufferGeometry,St as Attribute,G0 as Color} from './vendor/three.js';
import {canvasTexture} from './geometry-utils.js';

// The vehicle heading is +Z, so the driver's left is world +X.
export const ROAD_CENTER=-1.82;

export function createCinematicWorld({mobile=false,quality={trees:48,name:'balanced'}}={}){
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
    dummy.position.set(ROAD_CENTER+side*(29+i%4*5),height/2,-90+index*14);
    dummy.scale.set(5+i%3*3,height,6+i%5*2);dummy.updateMatrix();buildings.setMatrixAt(i,dummy.matrix);
  }
  buildings.instanceMatrix.needsUpdate=true;group.add(buildings);
  // Two shared batches for the entire planted verge; no per-tree textures,
  // lights or frame callbacks. Irregular clustered crowns keep a natural outline.
  const treeCount=quality.trees||48;
  const trunkG=new CylinderGeometry(.10,.18,2.8,7),crownG=new BufferGeometry();
  const leaves=[],leafUV=[],leafIndex=[],rings=8,sides=12;
  for(let row=0;row<=rings;row++)for(let col=0;col<=sides;col++){
    const phi=row/rings*Math.PI,a=col/sides*Math.PI*2;
    const radius=1+.12*Math.sin(a*5+phi*3)+.07*Math.cos(a*7-phi*4);
    leaves.push(Math.sin(phi)*Math.cos(a)*radius,Math.cos(phi)*(1+.10*Math.sin(a*3)*Math.sin(phi)),Math.sin(phi)*Math.sin(a)*radius);
    leafUV.push(col/sides,row/rings);
  }
  for(let row=0;row<rings;row++)for(let col=0;col<sides;col++){
    const a=row*(sides+1)+col,b=a+sides+1;leafIndex.push(a,a+1,b,b,a+1,b+1);
  }
  crownG.setAttribute('position',new Attribute(leaves,3));crownG.setAttribute('uv',new Attribute(leafUV,2));crownG.setIndex(leafIndex);crownG.computeVertexNormals();ownedGeometry.push(trunkG,crownG);
  const bark=new StandardMaterial({name:'Roadside_bark',color:'#292522',roughness:1});
  const foliage=new StandardMaterial({name:'Evergreen_crowns',color:'#20392a',roughness:.94});ownedMaterials.push(bark,foliage);
  const trunks=new InstancedMesh(trunkG,bark,treeCount),crowns=new InstancedMesh(crownG,foliage,treeCount*3);
  const treeRows=Math.ceil(treeCount/2),treeSpan=treeRows*12;
  const lobes=[[-.62,3.45,.2,1.25],[.55,4.15,-.25,1.35],[.05,5.03,.1,1.05]];
  const tint=new Color();
  for(let n=0;n<treeCount;n++)for(let layer=0;layer<3;layer++){tint.setHex([0xc3d5bc,0x9db5a5,0xcad3b1][n%3]);crowns.setColorAt(n*3+layer,tint);}
  function placeTrees(travel){
  for(let n=0;n<treeCount;n++){
    const side=n%2?1:-1,scale=.85+(n*17%11)*.035,z=((Math.floor(n/2)*12-travel)%treeSpan+treeSpan)%treeSpan-85,x=ROAD_CENTER+side*(12.5+n%3*.85);
    dummy.rotation.set(0,n*2.39,0);dummy.position.set(x,1.35,z);dummy.scale.set(scale,1,scale);dummy.updateMatrix();trunks.setMatrixAt(n,dummy.matrix);
    for(let layer=0;layer<3;layer++){
      const lobe=lobes[layer];dummy.position.set(x+lobe[0]*scale,lobe[1]*scale,z+lobe[2]);dummy.scale.set(scale*lobe[3],scale*1.28,scale*1.22);dummy.updateMatrix();crowns.setMatrixAt(n*3+layer,dummy.matrix);
    }
  }
  trunks.instanceMatrix.needsUpdate=crowns.instanceMatrix.needsUpdate=true;
  }
  let treeOrigin=0;
  placeTrees(treeOrigin);
  trunks.frustumCulled=crowns.frustumCulled=false;
  trunks.castShadow=crowns.castShadow=quality.name==='high';group.add(trunks,crowns);
  const poolTexture=canvasTexture(128,128,c=>{
    const g=c.createRadialGradient(64,64,1,64,64,62);g.addColorStop(0,'rgba(255,227,181,.27)');g.addColorStop(.35,'rgba(230,192,133,.11)');g.addColorStop(1,'rgba(255,220,160,0)');c.fillStyle=g;c.fillRect(0,0,128,128);
  });ownedTextures.push(poolTexture);
  const poolMat=new BasicMaterial({name:'Streetlamp_road_light_pools',map:poolTexture,transparent:true,depthWrite:false,opacity:.60});ownedMaterials.push(poolMat);
  const poolG=new PlaneGeometry(1,1);ownedGeometry.push(poolG);
  const pools=new InstancedMesh(poolG,poolMat,mobile?20:28);pools.frustumCulled=false;group.add(pools);
  function placePools(travel){
    const rows=pools.count/2,span=rows*27;
    for(let n=0;n<pools.count;n++){
      const z=((Math.floor(n/2)*27-travel)%span+span)%span-70;
      dummy.position.set(ROAD_CENTER+(n%2?1:-1)*7.7,.008,z);dummy.rotation.set(-Math.PI/2,0,0);dummy.scale.set(6.3,11,1);dummy.updateMatrix();pools.setMatrixAt(n,dummy.matrix);
    }pools.instanceMatrix.needsUpdate=true;
  }
  let poolOrigin=0;
  placePools(poolOrigin);
  const shadowTexture=canvasTexture(128,256,c=>{
    function falloff(x,y,rx,ry,alpha){
      c.save();c.translate(x,y);c.scale(rx,ry);
      const g=c.createRadialGradient(0,0,.35,0,0,1);
      g.addColorStop(0,'rgba(0,0,0,'+alpha+')');g.addColorStop(.68,'rgba(0,0,0,'+alpha*.53+')');g.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    }
    falloff(64,128,60,118,.85);
    for(const x of [20,108])for(const y of [56,198])falloff(x,y,18,29,.78);
  });ownedTextures.push(shadowTexture);
  const shadowMat=new BasicMaterial({name:'Soft_contact_shadow',map:shadowTexture,transparent:true,depthWrite:false,opacity:.75});ownedMaterials.push(shadowMat);
  const sg=new PlaneGeometry(1,1);ownedGeometry.push(sg);
  const shadow=new Mesh(sg,shadowMat);shadow.rotation.x=-Math.PI/2;shadow.position.y=.013;group.add(shadow);
  return {group,stats:{treeCount,treeDrawCalls:2,lightPoolCount:pools.count,realTimeReflection:false},update(action,{travel=0,carX=0}={}){
    shadow.position.x=carX;
    shadow.position.z=action.distance;
    shadow.scale.set(2.68,4.98,1);
    shadowMat.opacity=(mobile?.84:.59)*(action.visible?1:0);
    // All instances travel the same distance. Slide each batch as a unit,
    // rebasing only at a row boundary (including reverse travel). The ceiling
    // keeps a row exactly on the rear boundary until it crosses that plane.
    const nextTrees=Math.ceil(travel/12)*12;
    const nextPools=Math.ceil(travel/27)*27;
    if(nextTrees!==treeOrigin){treeOrigin=nextTrees;placeTrees(treeOrigin);}
    if(nextPools!==poolOrigin){poolOrigin=nextPools;placePools(poolOrigin);}
    trunks.position.z=crowns.position.z=treeOrigin-travel;
    pools.position.z=poolOrigin-travel;
    buildings.position.z=-(action.progress*165)%14;
  },dispose(){for(const g of ownedGeometry)g.dispose();for(const m of ownedMaterials)m.dispose();for(const t of ownedTextures)t.dispose();}};
}
