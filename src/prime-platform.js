/** A second visual setting appears as the highway slows into transformation. */
import { zt as Group, xe as Mesh, Dn as Material, Rn as BoxGeometry } from './vendor/three.js';
import { ringX, bakeByMaterial } from './optimus-truck.js';
export function createPrimePlatform(){
  const source=new Group(),material=new Material({color:'#4e9fff',transparent:true,opacity:0,depthWrite:false});
  const originals=[];
  for(const radius of [2.55,3.55,3.75]){
    const g=ringX(radius,.012,96);originals.push(g);const ring=new Mesh(g,material);
    ring.rotation.z=Math.PI/2;ring.position.y=.022;source.add(ring);
  }
  for(let i=0;i<48;i++){
    const a=i/48*Math.PI*2,g=new BoxGeometry(.026,.003,i%4===0?.32:.15);originals.push(g);
    const marker=new Mesh(g,material);marker.position.set(Math.sin(a)*3.65,.024,Math.cos(a)*3.65);marker.rotation.y=a;source.add(marker);
  }
  const group=bakeByMaterial(source);group.name='Autobot_reconfiguration_pad';for(const g of originals)g.dispose();
  return {group,update(progress){const value=Math.max(0,Math.min(1,(progress-.39)/.10));group.visible=value>.01;material.opacity=value*.43;group.rotation.y=Math.max(0,Math.min(1,(progress-.42)/.3))*.35;},dispose(){group.traverse(o=>{if(o.isMesh)o.geometry.dispose();});material.dispose();}};
}
