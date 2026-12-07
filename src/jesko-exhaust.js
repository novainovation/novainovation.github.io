/** One inexpensive rear-facing heat/flame ribbon at the central Jesko outlet. */
import {zt as Group,xe as Mesh,Ut as BufferGeometry,St as Attribute,tn as ShaderMaterial,
  In as Additive,lt as DoubleSide} from './vendor/three.js';

export function createJeskoExhaust() {
  const group=new Group();group.name='Jesko_central_exhaust_heat';
  const positions=[],uv=[],indices=[];
  for(let i=0;i<=20;i++)for(let j=0;j<=12;j++) {
    const t=i/20,a=j/12*Math.PI*2,r=Math.pow(1-t,1.3);
    positions.push(Math.cos(a)*.17*r,.44+Math.sin(a)*.05*r,-2.65-t);uv.push(j/12,t);
  }
  for(let i=0;i<20;i++)for(let j=0;j<12;j++){const a=i*13+j,b=a+13;indices.push(a,b,a+1,b,b+1,a+1);}
  const geometry=new BufferGeometry();geometry.setAttribute('position',new Attribute(positions,3));
  geometry.setAttribute('uv',new Attribute(uv,2));geometry.setIndex(indices);
  const material=new ShaderMaterial({transparent:true,depthWrite:false,blending:Additive,side:DoubleSide,
    uniforms:{uTime:{value:0},uPulse:{value:0},uVisibility:{value:0}},
    vertexShader:`varying vec2 vUv;uniform float uPulse;void main(){vUv=uv;vec3 p=position;
      p.z=-2.65+(p.z+2.65)*(.18+uPulse*.8);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`varying vec2 vUv;uniform float uTime,uPulse,uVisibility;
      void main(){float t=vUv.y,n=.6+.4*sin(vUv.x*38.+t*43.-uTime*41.);
        float a=pow(1.-t,2.)*n*uPulse*uVisibility*.7;
        vec3 color=mix(vec3(.16,.26,1.),vec3(1.,.3,.045),smoothstep(.12,.6,t));
        gl_FragColor=vec4(color*1.6,a);}`});
  const mesh=new Mesh(geometry,material);mesh.frustumCulled=false;group.add(mesh);
  let time=0,pulse=0;
  return {group,update(dt,state={}){
    time+=dt;pulse*=Math.exp(-dt*7);
    material.uniforms.uTime.value=time;
    material.uniforms.uPulse.value=state.reduceMotion?0:Math.min(1,pulse+(state.throttle||0)*.12);
    material.uniforms.uVisibility.value=state.visibilityGain??1;
  },triggerBackfire(strength=1){pulse=Math.min(1,strength*.7);},dispose(){geometry.dispose();material.dispose();}};
}
