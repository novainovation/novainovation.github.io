import {xe as Mesh, Pt as Standard, St as Attribute} from './vendor/three.js';
import {canvasTexture,geometry} from './geometry-utils.js';

export const JESKO_PLATE_LINES=['30-T4','1975'];

export function createJeskoLicensePlate(){
  const width=.228,height=.145,centerY=.622;
  const points=[],uv=[];
  // The existing rear mounting surface retreats about 31 mm per 100 mm
  // of height. Fit the plate to that slope, just aft of the bumper.
  for(const [x,y] of [[-width/2,-height/2],[width/2,-height/2],[-width/2,height/2],[width/2,height/2]]){
    points.push(x,centerY+y,-2.137+.31*y);
    uv.push(.5-x/width,.5+y/height);
  }
  const face=geometry(points,[0,2,1,1,2,3]);
  face.setAttribute('uv',new Attribute(uv,2));
  const texture=typeof document==='undefined'?null:canvasTexture(320,204,c=>{
    c.fillStyle='#e7e4db';c.fillRect(0,0,320,204);
    c.strokeStyle='#27282b';c.lineWidth=5;
    c.beginPath();c.roundRect(7,7,306,190,13);c.stroke();
    c.fillStyle='#111216';c.textAlign='center';c.textBaseline='middle';
    c.font='900 76px sans-serif';
    c.fillText(JESKO_PLATE_LINES[0],160,61,275);
    c.font='900 91px sans-serif';
    c.fillText(JESKO_PLATE_LINES[1],160,151,277);
    for(const x of [20,300]){c.beginPath();c.arc(x,20,3.5,0,Math.PI*2);c.fill();}
  });
  const material=new Standard({
    name:'Jesko_rear_registration',color:'#e7e4db',map:texture,
    emissiveMap:texture,emissive:texture?'#b7b3aa':'#000000',emissiveIntensity:.30,roughness:.59,
  });
  const mesh=new Mesh(face,material);mesh.name='Jesko_rear_license_plate';
  return {mesh,texture};
}
