import {T,solidPanel,canvasTexture} from './primitives.js';

export function buildWheels(b,d,m) {
  const wheels=[];
  for(const side of [-1,1])for(const front of [true,false]){
    const axle=front?d.frontAxle:d.rearAxle,r=front?d.frontRadius:d.rearRadius,half=front?.135:.155;
    const pivot=new T.Group();pivot.name=`${side>0?'L':'R'}_${front?'front':'rear'}_wheel`;
    pivot.position.set(side*(front?d.frontTrack:d.rearTrack),r,axle);b.root.add(pivot);
    const spin=new T.Group();spin.name='Wheel_rotating_assembly';pivot.add(spin);
    const tyre=new T.LatheGeometry([
      [.255,-half*.86],[.305,-half],[r-.013,-half*.91],[r,-half*.60],
      [r,half*.60],[r-.013,half*.91],[.305,half],[.255,half*.86],[.255,-half*.86],
    ].map(p=>new T.Vector2(...p)),96);tyre.rotateZ(-Math.PI/2);
    b.add('Sport_tyre_closed_sidewall',tyre,m.tyre,[0,0,0],[0,0,0],spin);
    for(const x of [-.065,0,.065])b.add('Tread_circumferential_groove',new T.TorusGeometry(r-.001,.0018,4,96),m.groove,[x,0,0],[0,Math.PI/2,0],spin);
    const barrel=new T.LatheGeometry([[.252,-half*.78],[.252,half*.78],[.239,half*.78],[.239,-half*.78],[.252,-half*.78]].map(p=>new T.Vector2(...p)),80);barrel.rotateZ(-Math.PI/2);
    b.add('Forged_rim_barrel',barrel,m.wheel,[0,0,0],[0,0,0],spin);
    b.add('Machined_outer_rim',new T.TorusGeometry(.246,.006,8,80),m.titanium,[side*half*.85,0,0],[0,Math.PI/2,0],spin);
    const spokes=d.wheelStyle==='split'?10:12;
    for(let i=0;i<spokes;i++){
      const angle=d.wheelStyle==='split'?Math.floor(i/2)/5*Math.PI*2+(i%2?.105:-.105):i/spokes*Math.PI*2;
      const pts=d.wheelStyle==='split'?[[-.012,.052],[.011,.052],[.028,.229],[.011,.237],[-.010,.16]]:
        [[-.019,.048],[.017,.048],[.051,.173],[.038,.237],[.006,.235],[-.014,.13]];
      const g=solidPanel(pts,.018,.004);g.rotateY(Math.PI/2);
      b.add('Sculpted_alloy_spoke',g,m.wheel,[side*half*.75,0,0],[angle,0,0],spin);
    }
    b.cylinder('Centerlock_hub',.053,.046,m.titanium,[side*half*.80,0,0],'x',spin,32);
    b.cylinder('Centerlock_spline',.029,.051,m.carbon,[side*half*.85,0,0],'x',spin,12);
    b.cylinder('Carbon_ceramic_brake_rotor',.215,.019,m.brake,[side*half*.25,0,0],'x',spin,80);
    for(let i=0;i<36;i++){
      const a=i/36*Math.PI*2,rr=i%2?.185:.165;
      b.cylinder('Drilled_rotor_recess',.004,.001,m.intake,[side*(half*.25+.011),Math.cos(a)*rr,Math.sin(a)*rr],'x',spin,8);
    }
    for(let i=0;i<6;i++){
      const a=i/6*Math.PI*2;b.cylinder('Hub_titanium_fastener',.0045,.006,m.titanium,[side*(half*.25+.014),Math.cos(a)*.080,Math.sin(a)*.080],'x',spin,8);
    }
    b.box('Fixed_performance_caliper',[.064,.17,.065],m.caliper,[side*half*.40,.035,front?-.165:.165],.026,pivot);
    b.box('Caliper_outer_casting',[.018,.12,.08],m.caliper,[side*half*.62,.035,front?-.165:.165],.015,pivot);
    const tx=canvasTexture(512,512,c=>{
      c.clearRect(0,0,512,512);c.fillStyle='#899093';c.textAlign='center';c.font='600 14px sans-serif';
      const text='N O V A   S P O R T';for(let i=0;i<text.length;i++){
        const a=-Math.PI*.70+i/text.length*Math.PI*1.40;c.save();c.translate(256+Math.sin(a)*220,256-Math.cos(a)*220);c.rotate(a);c.fillText(text[i],0,0);c.restore();
      }
    });
    if(tx){b.textures.add(tx);const mat=new T.MeshBasicMaterial({name:'Tyre_moulded_lettering',map:tx,transparent:true,depthWrite:false,opacity:.65,side:T.DoubleSide});b.materials.add(mat);
      b.add('Tyre_sidewall_emboss',new T.PlaneGeometry(r*2,r*2),mat,[side*(half+.001),0,0],[0,side*Math.PI/2,0],spin);}
    b.batch(spin);wheels.push({pivot,spin,front,radius:r});
  }
  return wheels;
}
