import {geometry} from './geometry-utils.js';
import {finishUpholstery} from './cabin-surfaces.js';

function liner(add,name,positions,indices,material,parent,repeat=.065){
  const mesh=geometry(positions,indices);
  add(name,finishUpholstery(mesh,{smooth:false,tile:repeat}),material,[0,0,0],[0,0,0],parent);
}

export function fitJeskoEnclosure({add,line,alcantara,dark,enclosure}){
  const points=[],indices=[],header=[],columns=24,rows=6;
  // Smooth the measured roof envelope into one molded surface. Its leading
  // edge follows the windshield arc independently of the sample grid.
  for(let row=0;row<=rows;row++)for(let col=0;col<=columns;col++){
    const x=(col/columns*2-1)*.564, t=row/rows, side=Math.abs(x)/.564;
    const front=.684-.205*side**1.7;
    const y=1.067-.04*side**2+t*.006+.011*Math.sin(Math.PI*t);
    const z=-.32+(front+.32)*t;
    points.push(x,y,z);
    if(row===rows)header.push([x,y-.003,z]);
    if(row<rows&&col<columns){
      const a=row*(columns+1)+col,b=a+columns+1;
      indices.push(a,a+1,b,b,a+1,b+1);
    }
  }
  liner(add,'Continuous_molded_headliner',points,indices,alcantara,enclosure,.052);
  line('Windshield_header_binding',header,.009,dark,enclosure);
  for(const side of [-1,1]){
    // Close the seam between the door card, floor and firewall, including
    // diagonal sightlines past the front corners of the seat.
    const kick=[
      side*.663,.277,-.315, side*.663,.277,.741, side*.635,.68,.741, side*.675,.692,.43, side*.695,.634,-.315,
      side*.694,.277,.741, side*.694,.277,-.315,
    ];
    const order=[0,1,3,0,3,4,1,2,3,0,6,1,1,6,5];
    liner(add,'Closed_sill_and_wheelhouse',kick,side<0?order:[...order].reverse(),alcantara,enclosure);
  }
}
