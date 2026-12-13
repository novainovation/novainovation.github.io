import {St as Attribute} from './vendor/three.js';
import {geometry} from './geometry-utils.js';

// Hand-drawn lettering for the fascia, laid out on the unused upper strip
// of the existing dial atlas. The downstroke of the J extends under the E.
export function drawFasciaScript(c){
  c.save();
  c.translate(82,14);c.transform(.88,0,-.65,.88,0,0);
  const silver=c.createLinearGradient(0,0,0,44);
  silver.addColorStop(0,'#b9bdc1');silver.addColorStop(.45,'#ffffff');silver.addColorStop(1,'#b4babf');
  c.fillStyle=silver;
  c.fill(new Path2D(
    'M47 0H58V25Q58 39 42 39H-17L-27 34H35Q47 34 47 24Z '+
    'M67 0H117L110 6H78V14H105L99 19H78V26H111L105 32H67Z '+
    'M134 0H178L172 6H136Q126 6 129 12L164 16Q175 19 169 27Q166 32 156 32H113L119 26H155Q162 26 160 21L126 17Q114 15 120 6Q123 0 134 0Z '+
    'M185 0H196V13L225 0H242L205 16L231 32H215L196 20V32H185Z '+
    'M251 0H279Q294 0 290 15Q287 32 272 32H244Q229 32 233 16Q236 0 251 0Z '+
    'M254 6Q246 6 244 16Q241 26 249 26H268Q277 26 279 16Q282 6 274 6Z'
  ),'evenodd');
  c.restore();
}

// Every station is sampled from the actual fascia. The lower rail, suede
// and piping share the same section cuts, even at the outboard turn.
export function fitPassengerFascia({add,point,alcantara,leather,carbon,dark,satin,stitch,marking}){
  const rows=[],count=32;
  for(let i=0;i<=count;i++){
    const t=i/count,x=-.598+.478*t;
    const roll=Math.min(1,Math.sin(Math.PI*t)*5.7);
    const base=.721+.012*(1-t)**2-.011*t**5;
    const top=.789+.016*Math.sin(Math.PI*t)+.006*(1-t)-.017*(1-roll);
    const shoulder=.754+.003*(1-t);
    const edge=(height,depth)=>{
      const p=point(x,height);
      if(!p)throw new Error('Passenger fascia no longer fits the supplied model');
      return [x,height,p[2]-.001-depth*roll];
    };
    rows.push([
      edge(top+.006,0),edge(top+.002,.003),edge(top,.002),edge(top-.004,.008),
      edge(top-.009,.012),edge(shoulder,.017),edge(shoulder-.014,.017),
      edge(base+.010,.015),edge(base+.004,.009),edge(base,.006),edge(base-.004,.016),
      edge(base-.009,.015),edge(base-.018,.009),edge(base-.030,.007),edge(base-.034,.003),edge(base-.038,0),
    ]);
  }
  function strip(name,start,end,material){
    const positions=[],uv=[],indices=[],n=end-start+1;
    for(const [i,row] of rows.entries()){
      for(let j=start;j<=end;j++){
        const [x,y,z]=row[j];
        positions.push(x,y,z);
        const pitch=material===carbon?.103:.067;
        uv.push(x/pitch,(y+z)*.78/pitch);
        if(i&&j>start){
          const a=i*n+j-start;
          indices.push(a-n-1,a-1,a-n,a-n,a-1,a);
        }
      }
    }
    const g=geometry(positions,indices);
    g.setAttribute('uv',new Attribute(uv,2));
    if(material===carbon)g.userData.laminatedUV=true;
    add(name,g,material);
  }
  strip('Passenger_pad_reveal',0,2,dark);
  strip('Passenger_rolled_suede',2,8,alcantara);
  strip('Fascia_shadow_gap',8,9,dark);
  strip('Passenger_swept_brow',9,10,carbon);
  strip('Fascia_machined_highlight',10,11,satin);
  strip('Carbon_knee_return',11,12,carbon);
  strip('Chalk_leather_fascia_inlay',12,14,leather);
  strip('Fascia_underlip',14,15,dark);

  // Short individual stitches lie in the folded surface plane. They do
  // not form a long independent tube which can escape through the glass.
  const threads=[],threadIndex=[];
  for(let i=2;i<count-2;i++)for(let j=0;j<3;j++){
    const k=threads.length/3;
    for(const s of [.04,.23]){
      const t=j/3+s;
      for(const v of [.20,.46]){
        for(let axis=0;axis<3;axis++){
          const sample=row=>rows[row][3][axis]*(1-v)+rows[row][4][axis]*v;
          threads.push(sample(i)*(1-t)+sample(i+1)*t-(axis===2?.00048:0));
        }
      }
    }
    threadIndex.push(k,k+2,k+1,k+1,k+2,k+3);
  }
  add('Passenger_pad_french_seam',geometry(threads,threadIndex),stitch);

  // Register the emblem to the padded face itself rather than the base
  // dashboard behind it. Its footprint follows the compound curvature.
  const positions=[],uv=[],indices=[];
  for(let col=0;col<=10;col++){
    const row=rows[16+col];
    for(let j=0;j<=2;j++){
      const y=row[5][1]+[.028,0,-.008][j];
      const [a,b]=j===0?[4,5]:[5,6];
      const t=(y-row[a][1])/(row[b][1]-row[a][1]);
      positions.push(row[5][0],y,row[a][2]+(row[b][2]-row[a][2])*t-.0012);
      uv.push(1-col/10,.75+(y-row[5][1]+.008)/.036*.25);
      const k=col*3+j;
      if(col&&j)indices.push(k-4,k-1,k-3,k-3,k-1,k);
    }
  }
  const emblem=geometry(positions,indices);
  emblem.setAttribute('uv',new Attribute(uv,2));
  add('Passenger_fascia_script',emblem,marking);
}
