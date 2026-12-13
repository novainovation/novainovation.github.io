import {St as Attribute, Dn as Basic} from './vendor/three.js';
import {geometry} from './geometry-utils.js';
import {finishUpholstery} from './cabin-surfaces.js';

// Loft a rounded rectangle through a series of cross sections. The first
// section is at the back of the part, the last faces the driver (-Z).
export function shell(sections, {segments=24, exponent=.56, cap=false}={}){
  const positions=[],indices=[],uv=[];
  const rounded=n=>Math.sign(n)*Math.abs(n)**exponent;
  for(const [row,[w,h,z,offsetY=0,offsetX=0]] of sections.entries()){
    for(let col=0;col<segments;col++){
      const angle=col*2*Math.PI/segments;
      const u=rounded(Math.cos(angle)),v=rounded(Math.sin(angle));
      positions.push(offsetX+u*w/2,offsetY+v*h/2,z);
      uv.push(.5-u/2,.5+v/2);
      if(row===0)continue;
      const a=row*segments+col,b=row*segments+(col+1)%segments;
      indices.push(a-segments,a,b,b,b-segments,a-segments);
    }
  }
  if(cap){
    const start=(sections.length-1)*segments;
    for(let j=1;j<segments-1;j++)indices.push(start,start+j+1,start+j);
  }
  const g=geometry(positions,indices);
  g.setAttribute('uv',new Attribute(uv,2));
  return g;
}

export function fitCabinMirror({add,materials,black,carbon,dark,satin}){
  // The attachment spans the gap from the centre of the header down to
  // the mirror housing. Its lower edge stays above the driver's horizon.
  const lens=new Basic({name:'Jesko_smoked_mirror',color:'#c6d1dd'});
  materials.add(lens);
  const overhead=[0,1.078,.472],down=[-Math.PI/2,0,0];
  add('Overhead_console',shell([[.213,.265,.012],[.209,.262,-.009],[.183,.232,-.016]],
    {cap:true}),carbon,overhead,down);
  add('Overhead_switch_plate',shell([[.168,.214,-.016],[.154,.201,-.018]],{cap:true}),dark,overhead,down);
  for(const side of [-1,1]){
    const x=side*.043;
    add('Reading_lamp_bezel',shell([[.051,.051,-.018],[.045,.045,-.021],[.038,.038,-.019]],
      {exponent:1}),satin,[x,1.078,.503],down);
    add('Reading_lamp_lens',shell([[.039,.039,-.019]],{exponent:1,cap:true}),dark,[x,1.078,.503],down);
    add('Overhead_rocker',shell([[.049,.058,-.018],[.044,.052,-.022]],
      {segments:16,cap:true}),black,[x,1.078,.426],down);
  }
  const mount=[0,1.057,.623];
  add('Mirror_header_foot',shell([[.096,.038,.015],[.084,.029,-.013]],{cap:true,segments:16}),black,mount);
  add('Mirror_tapered_neck',shell([[.028,.055,.016],[.022,.05,-.009]],{cap:true,segments:12}),dark,[0,1.036,.609],[.3,0,0]);
  const center=[0,1.014,.588],tilt=[.045,-.16,0];
  add('Mirror_rear_cover',shell([[.185,.042,-.028]],{segments:32,exponent:.67,cap:true}),carbon,
    center,[tilt[0],tilt[1]+Math.PI,0]);
  add('Rearview_carbon_housing',shell([[.185,.042,.028],[.236,.067,.011],[.242,.070,-.005],[.233,.064,-.011]],
    {segments:32,exponent:.67}),carbon,center,tilt);
  add('Rearview_satin_reveal',shell([[.233,.064,-.011],[.228,.060,-.012]],{segments:32,exponent:.67}),satin,center,tilt);
  const glass=shell([[.228,.060,-.012],[.218,.055,-.013]],{cap:true,segments:32,exponent:.67});
  const uv=glass.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+(.5-uv.getX(i))*.69,.50+(uv.getY(i)-.5)*.57);
  add('Rearview_tinted_glass',glass,lens,center,tilt);
  return lens;
}

export function fitRearPanel({add,carbon,dark,satin,grille}){
  // Shallow, tapered bulkhead between the two seats. The return of the
  // outer shell meets the lining at z=-.3075, behind the seat shoulders.
  const center=[0,.784,-.309],towardSeats=[0,Math.PI,0];
  function insert(name,sections,material,cap=false){
    const g=shell(sections,{segments:28,exponent:.54,cap});
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)*(1+p.getY(i)*1.25));
    g.computeVertexNormals();
    add(name,g,material,center,towardSeats);
  }
  insert('Bulkhead_carbon_spine',[[.315,.471,0],[.291,.462,-.014],[.254,.443,-.021]],carbon,true);
  insert('Bulkhead_gasket',[[.246,.43,-.021],[.226,.413,-.025]],dark,true);
  insert('Bulkhead_grille_lip',[[.187,.091,-.025,.079],[.174,.082,-.029,.079],[.166,.075,-.027,.079]],satin);
  insert('Bulkhead_microperf',[[.168,.077,-.027,.079]],grille,true);
  for(let i=0;i<4;i++){
    const y=-.032-i*.024,w=.166-i*.008;
    insert('Bulkhead_flute',[[w,.018,-.024,y],[w-.012,.006,-.034,y+.004]],carbon,true);
  }
}

export function fitConsoleSelector({add,black,satin,dark,carbon}){
  // A boot, shaft and crown share the original lever's centre, but are
  // separate surfaces so the leather compresses into the machined collar.
  const origin=[-.006,.517,.326],axis=[Math.PI/2-.04,0,0];
  const section=(name,profiles,material,exponent=.74)=>{
    const g=shell(profiles,{cap:true,segments:24,exponent});
    if(material===black||material===satin)finishUpholstery(g,{smooth:false,tile:.065});
    add(name,g,material,origin,axis);
  };
  section('Selector_recess',[[.142,.158,.008],[.139,.152,-.003],[.128,.138,-.005]],dark);
  section('Selector_brightwork',[[.126,.136,-.005],[.122,.132,-.007],[.115,.125,-.0075]],satin);
  section('Gathered_leather_boot',[[.113,.123,-.0075],[.087,.101,-.014],[.074,.080,-.018,.002],
    [.053,.065,-.024,.005],[.048,.048,-.037,.005],[.032,.037,-.042,.002]],black);
  section('Shift_collar',[[.04,.040,-.041],[.04,.040,-.046],[.035,.035,-.049]],satin,1);
  section('Selector_stem',[[.024,.024,-.048],[.021,.021,-.085]],satin,1);
  section('Selector_lower_cap',[[.023,.023,-.083],[.042,.046,-.09],[.048,.055,-.094]],carbon);
  section('Selector_grip',[[.048,.055,-.094],[.054,.061,-.098],[.052,.063,-.124,.003],[.046,.057,-.132,.004]],black);
  section('Selector_crown_rim',[[.046,.057,-.132,.004],[.042,.053,-.135,.004]],satin);
  section('Selector_crown',[[.041,.052,-.135,.004],[.038,.048,-.137,.004]],carbon);
}
