/** Two bounded additive jet shells at the measured central outlet. */
import {zt as Group,xe as Mesh,Ut as Geometry,St as Attribute,tn as Shader,
  In as Additive,lt as DoubleSide} from './vendor/three.js';

export function createJeskoExhaust(){
  const group=new Group();group.name='Jesko_central_exhaust_heat';
  const p=[],uv=[],index=[],rows=24,sides=16;
  for(let i=0;i<=rows;i++)for(let j=0;j<=sides;j++){
    const t=i/rows,a=j/sides*Math.PI*2,r=Math.pow(1-t,.70)*(.86+.14*Math.sin(t*24));
    p.push(Math.cos(a)*.185*r,.44+Math.sin(a)*.064*r,-2.65-t*2.25);uv.push(j/sides,t);
  }
  for(let i=0;i<rows;i++)for(let j=0;j<sides;j++){const a=i*(sides+1)+j,b=a+sides+1;index.push(a,b,a+1,b,b+1,a+1);}
  const geometry=new Geometry();geometry.setAttribute('position',new Attribute(p,3));geometry.setAttribute('uv',new Attribute(uv,2));geometry.setIndex(index);
  const materials=[];
  for(const core of [0,1]){
    const material=new Shader({name:core?'Nitro_white_hot_core':'Nitro_cobalt_envelope',transparent:true,depthWrite:false,blending:Additive,side:DoubleSide,toneMapped:false,
      uniforms:{uTime:{value:0},uPower:{value:0},uVisibility:{value:0},uCore:{value:core}},
      vertexShader:`varying vec2 vUv;uniform float uTime,uPower,uCore;
        void main(){vUv=uv;vec3 p=position;float t=uv.y;
          float flicker=1.+sin(t*34.-uTime*44.)*.06*t;
          p.xy=vec2(p.x,p.y-.44)*(1.-uCore*.55)*flicker+vec2(0.,.44);
          p.z=-2.65+(p.z+2.65)*(.10+uPower*mix(1.55,1.15,uCore));
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader:`varying vec2 vUv;uniform float uTime,uPower,uVisibility,uCore;
        void main(){float t=vUv.y;
          float turbulence=.68+.32*sin(vUv.x*44.+t*90.-uTime*46.);
          float ribbons=pow(.5+.5*sin(vUv.x*31.+t*38.-uTime*18.),3.);
          float diamonds=pow(.5+.5*cos(t*49.-uTime*3.),9.)*.34;
          float alpha=pow(1.-t,1.35)*smoothstep(0.,.03,t)*turbulence*uPower*uVisibility*(.55+uCore*.36);
          vec3 blue=mix(vec3(.06,.28,1.),vec3(.42,.05,.95),smoothstep(.2,1.,t));
          vec3 color=mix(blue,vec3(.74,.92,1.),uCore*.88+diamonds);
          gl_FragColor=vec4(color*(1.5+diamonds+ribbons*.35),alpha);}`});
    materials.push(material);const mesh=new Mesh(geometry,material);mesh.frustumCulled=false;group.add(mesh);
  }
  let time=0,pulse=0,power=0;
  return {group,stats:{meshCount:2,triangles:index.length/3*2,get power(){return power;}},
    update(dt,state={}){
      time+=dt;pulse*=Math.exp(-dt*5.5);
      const boost=Math.max(0,Math.min(1,Math.max(state.outroT||0,state.boost||0)));
      const base=state.alwaysActive?.44:0;
      power=state.reduceMotion?0:Math.min(1,pulse+base+(state.throttle||0)*.23+boost*.78);
      for(const m of materials){m.uniforms.uTime.value=time;m.uniforms.uPower.value=power;m.uniforms.uVisibility.value=state.visibilityGain??1;}
    },triggerBackfire(strength=1){pulse=Math.min(1,strength);},
    dispose(){geometry.dispose();materials.forEach(m=>m.dispose());},
  };
}
