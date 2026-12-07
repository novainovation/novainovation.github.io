/** Fit the normalized vehicle into the space beside the Garage card. Evaluated
 * only when the model, view or viewport changes, never by reading layout per frame. */
import {z as Vector3} from './vendor/three.js';

export const GARAGE_SHOTS={
  quarter:{p:[4.8,1.35,4.4],t:[0,.58,0]},
  side:{p:[6.3,1.05,0],t:[0,.55,0]},
  rear:{p:[3.9,1.30,-5.3],t:[0,.58,0]},
};

export function fitGarageShot(shot,bounds,{aspect=16/9,left=.32,fov=42}={}){
  const target=new Vector3(...shot.t),back=new Vector3(...shot.p).sub(target),minimum=back.length();back.normalize();
  const right=new Vector3().crossVectors(new Vector3(0,1,0),back).normalize();
  const up=new Vector3().crossVectors(back,right).normalize();
  const vertical=Math.tan(fov*Math.PI/360),horizontal=vertical*aspect;
  const minX=2*Math.max(.04,Math.min(.60,left))-1,maxX=.92,centre=(minX+maxX)/2,half=(maxX-minX)/2;
  let distance=minimum;
  // Includes wheel motion and the small body sway/pointer movement. Source
  // bounding boxes are conservative; fitting them prevents nose/tail clipping.
  for(const x of [bounds.min[0]-.16,bounds.max[0]+.16])
    for(const y of [bounds.min[1]-.12,bounds.max[1]+.12])
      for(const z of [bounds.min[2]-.16,bounds.max[2]+.16]){
        const point=new Vector3(x,y,z).sub(target),r=point.dot(right),u=point.dot(up),d=point.dot(back);
        distance=Math.max(distance,(r/horizontal+maxX*d)/half,(-r/horizontal-minX*d)/half,d+Math.abs(u)/(vertical*.78));
      }
  target.addScaledVector(right,-centre*distance*horizontal);
  return {position:target.clone().addScaledVector(back,distance),target,fov};
}
