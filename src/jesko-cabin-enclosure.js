import {geometry} from './geometry-utils.js';
import {finishUpholstery} from './cabin-surfaces.js';
import {St as Attribute} from './vendor/three.js';
import {shell} from './jesko-coachwork.js';

function liner(add,name,positions,indices,material,parent,repeat=.065){
  const mesh=geometry(positions,indices);
  add(name,finishUpholstery(mesh,{smooth:false,tile:repeat}),material,[0,0,0],[0,0,0],parent);
}

// Cross sections along the lower edge of the supplied window. The outer
// bead stays inboard of the glass and the inner return turns down behind
// the door pad, then widens under the A-pillar to close the fender sightline.
// Each station is [z, outer x, bead height, inner x, shoulder height].
const sillSections=[
  [-.208,.700,.887,.668,.857],[-.105,.724,.880,.689,.850],
  [.005,.738,.870,.714,.839],[.145,.750,.860,.722,.835],
  [.250,.755,.856,.723,.838],[.340,.756,.854,.720,.839],
  [.392,.756,.853,.713,.838],[.437,.752,.852,.703,.835],
  [.472,.746,.853,.695,.835],[.510,.744,.853,.689,.827],
  [.555,.742,.850,.689,.822],[.592,.738,.844,.704,.818],
  [.640,.734,.838,.703,.813],[.710,.724,.830,.693,.806],
  [.776,.700,.818,.682,.801],
];

export function fitWindowSill({side,add,black,dark}){
  const points=[],rubber=[],pad=[],uv=[];
  for(const [i,[z,x,y,inner,shoulder]] of sillSections.entries()){
    const section=[
      [x+.003,y-.013],[x,y-.002],[x-.003,y],[x-.007,y-.001],
      [x-.011,y-.006],[inner+.007,shoulder],[inner,shoulder-.007],
      [inner-.002,.702],[x,.690],
    ];
    const n=section.length;
    let distance=0;
    for(const [j,[u,v]] of section.entries()){
      points.push(side*u,v,z);
      // Unwrap along the fold. Switching projection axes as the panel
      // turns downward would smear the grain at the corner of the window.
      if(j)distance+=Math.hypot(u-section[j-1][0],v-section[j-1][1]);
      uv.push(z/.045,distance/.045);
      if(!i||!j)continue;
      const a=i*n+j;
      const faces=j<5?rubber:pad;
      faces.push(a-n-1,a-n,a-1,a-1,a-n,a);
    }
  }
  // Share the boundary vertices but keep a hard normal at the material seam.
  add('Window_weatherstrip',geometry(points,side>0?rubber:rubber.reverse()),dark);
  const lining=geometry(points,side>0?pad:pad.reverse());
  lining.setAttribute('uv',new Attribute(uv,2));
  add('Door_sill_return',lining,black);
}

export function fitJeskoEnclosure({add,line,alcantara,dark,enclosure}){
  const points=[],indices=[],header=[],columns=24,rows=6;
  const leadingEdge=x=>.684-.205*(Math.abs(x)/.564)**1.7;
  const roofHeight=(x,t)=>1.067-.04*(x/.564)**2+t*.006+.011*Math.sin(Math.PI*t);
  // Smooth the measured roof envelope into one molded surface. Its leading
  // edge follows the windshield arc independently of the sample grid.
  for(let row=0;row<=rows;row++)for(let col=0;col<=columns;col++){
    const x=(col/columns*2-1)*.564, t=row/rows;
    const front=leadingEdge(x),y=roofHeight(x,t);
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
    // Stowed visors conform to the same mould as the roof. A shallow return
    // around the perimeter catches a shadow without a separate bright cord.
    const flap=[],trim=[],seam=[];
    for(let i=0;i<=14;i++){
      const t=i/14,x=side*(.138+.384*t),front=leadingEdge(x);
      const end=Math.min(1,t*14,(1-t)*14),width=.102+.048*end;
      for(const [v,drop] of [[0,.001],[.035,.009],[.085,.013],[.915,.013],[.965,.009],[1,.001]]){
        const z=front-.087+(v-.5)*width;
        flap.push(x,roofHeight(x,(z+.32)/(front+.32))-drop*(.22+.78*end),z);
      }
      if(i)for(let j=0;j<5;j++){
        const a=i*6+j,faces=(j===0||j===4)?seam:trim;
        faces.push(a-6,a,a-5,a-5,a,a+1);
      }
    }
    liner(add,'Headliner_folded_visor',flap,side>0?trim:trim.reverse(),alcantara,enclosure);
    liner(add,'Visor_shadow_return',flap,side>0?seam:seam.reverse(),dark,enclosure);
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

export function fitPedals({add,satin,dark,carbon}){
  // Driver footwell only. The backs of the casting and pivot meet the
  // firewall and the rubber tread sits proud of the brushed aluminium.
  for(const [x,y,z,w,h,tilt,n] of [
    [.580,.357,.624,.074,.163,.46,5], // dead pedal
    [.429,.385,.627,.101,.070,.37,3],
    [.278,.357,.637,.058,.142,.35,5],
  ]){
    const center=[x,y,z],angle=[tilt,0,0];
    add('Pedal_mount',shell([[w*.4,h*.7,.137,.074],[w*.5,h*.6,.065,.042],[w*.7,h*.8,.013]],
      {segments:12,cap:true}),dark,center,angle);
    if(x<.5){
      add('Pedal_lever',shell([[.024,.17,.085,.085],[.018,.156,.067,.085]],
        {segments:10,cap:true}),carbon,center,angle);
    }
    add('Pedal_isolator',shell([[w,h,.015],[w,h,.004],[w-.005,h-.005,0]],
      {segments:16,cap:true}),dark,center,angle);
    add('Brushed_pedal_frame',shell([[w-.006,h-.006,0],[w-.011,h-.011,-.003]],
      {segments:16}),satin,center,angle);
    add('Carbon_pedal_plate',shell([[w-.011,h-.011,-.003]],{segments:16,cap:true}),carbon,center,angle);
    for(let i=0;i<n;i++){
      const row=((i+.5)/n-.5)*(h-.018);
      add('Grip_bar_lip',shell([[w-.019,.009,-.003,row],[w-.022,.006,-.0045,row]],
        {segments:8}),satin,center,angle);
      add('Anti_slip_tread',shell([[w-.022,.006,-.0045,row],[w-.024,.005,-.006,row]],
        {segments:8,cap:true}),dark,center,angle);
    }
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
