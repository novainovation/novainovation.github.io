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

export function fitJeskoFootwell({side,add,alcantara,dark,carpet}){
  // Follow the floor's measured transverse slope. The inner step clears
  // the factory tunnel and the outer edge closes into the rocker.
  const sections=[[.153,.345],[.185,.322],[.223,.304],[.29,.289],[.46,.286],[.685,.286]];
  function height(x,z){
    const right=sections.findIndex(([edge])=>edge>=x);
    const b=sections[Math.max(1,right)],a=sections[Math.max(0,right-1)];
    const s=(x-a[0])/(b[0]-a[0]);
    return a[1]+(b[1]-a[1])*s+(z-.45)*.022;
  }
  const pan=[],floor=[];
  for(const [row,z] of [.22,.43,.72].entries()){
    for(const [i,[x]] of sections.entries()){
      pan.push(side*x,height(x,z),z);
      if(row<2&&i<sections.length-1){
        const a=row*sections.length+i,b=a+sections.length;
        floor.push(a,b,a+1,b,b+1,a+1);
      }
    }
  }
  liner(add,'Fitted_footwell_carpet_pan',pan,side>0?floor:floor.reverse(),carpet);

  const outline=[[.244,.314],[.561,.313],[.608,.347],[.613,.579],[.588,.617],[.239,.613],[.211,.581],[.209,.356]];
  const center=[.406,.467],points=[],face=[],edge=[];
  // Three connected rings terminate in the carpet pan itself. Nothing
  // projects above the mat as a separate cord or crosses its edge.
  for(const [scale,lift] of [[1,0],[.995,.003],[.967,.004]]){
    for(const [x,z] of outline){
      const u=center[0]+(x-center[0])*scale,v=center[1]+(z-center[1])*scale;
      points.push(side*u,height(u,v)+lift,v);
    }
  }
  points.push(side*center[0],height(...center)+.004,center[1]);
  const rings=outline.length,pivot=rings*3;
  for(let i=0;i<rings;i++){
    const next=(i+1)%rings;
    for(let row=0;row<2;row++){
      const a=row*rings+i,b=row*rings+next;
      edge.push(a,a+rings,b,b,a+rings,b+rings);
    }
    face.push(pivot,rings*2+next,rings*2+i);
  }
  liner(add,'Mat_fitted_dark_edge',points,side>0?edge:edge.reverse(),dark);
  liner(add,'Fitted_footwell_mat_top',points,side>0?face:face.reverse(),alcantara);
}
