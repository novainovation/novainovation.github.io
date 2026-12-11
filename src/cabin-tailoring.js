/** Closed, tapered upholstery loft. Used only by the four garage cabins. */
import {Ut as Geometry,St as Attribute} from './vendor/three.js';

export function upholsteryLoft(sample,rows=20,sides=12){
  const positions=[],uv=[],indices=[];
  for(let i=0;i<=rows;i++){
    const {center,radius}=sample(i/rows);
    for(let j=0;j<=sides;j++){
      const a=j/sides*Math.PI*2;
      positions.push(center[0]+Math.cos(a)*radius[0],center[1],center[2]+Math.sin(a)*radius[1]);
      uv.push(j/sides,i/rows);
    }
  }
  for(let i=0;i<rows;i++)for(let j=0;j<sides;j++){
    const a=i*(sides+1)+j,b=a+sides+1;
    indices.push(a,b,a+1,b,b+1,a+1);
  }
  for(const row of [0,rows]){
    const start=positions.length/3;positions.push(...sample(row/rows).center);uv.push(.5,row/rows);
    for(let j=0;j<sides;j++){
      const a=row*(sides+1)+j;
      indices.push(...(row?[start,a+1,a]:[start,a,a+1]));
    }
  }
  const g=new Geometry();g.setAttribute('position',new Attribute(positions,3));g.setAttribute('uv',new Attribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;
}
