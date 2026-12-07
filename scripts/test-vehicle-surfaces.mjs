import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {DESIGNS,profile,surfaceFunctions,pillarAngle,noseSweep} from '../src/vehicle-lab/designs.js';
import {T,patchGeometry} from '../src/vehicle-lab/primitives.js';
import {createStudyVehicle,inspectVehicleGeometry,inspectCabinWheelSightlines,inspectCabinClearance} from '../src/vehicle-lab/vehicle.js';

test('Both triangles of every parametric quad match the authored normal winding',()=>{
  for(const flip of [false,true]){
    const g=patchGeometry((u,v)=>[u,.05*Math.sin(u*3)*Math.cos(v),v],30,20,{flip});
    const p=g.attributes.position,n=g.attributes.normal;
    for(let i=0;i<g.index.count;i+=3){
      const ids=[0,1,2].map(j=>g.index.getX(i+j)),points=ids.map(j=>new T.Vector3().fromBufferAttribute(p,j));
      const face=new T.Vector3().subVectors(points[1],points[0]).cross(new T.Vector3().subVectors(points[2],points[0])).normalize();
      const authored=ids.reduce((normal,j)=>normal.add(new T.Vector3().fromBufferAttribute(n,j)),new T.Vector3()).normalize();
      assert.ok(face.dot(authored)>.99);
    }
    g.dispose();
  }
});

for(const [key,d]of Object.entries(DESIGNS)){
  test(`${key}: assembled meshes retain finite nonzero normals and a blocked tyre silhouette`,()=>{
    const vehicle=createStudyVehicle(key);
    try{
      const geometry=inspectVehicleGeometry(vehicle);assert.equal(geometry.invalid,0);assert.equal(geometry.zeroNormals,0,JSON.stringify(geometry.issues));
      const sightlines=inspectCabinWheelSightlines(vehicle);assert.equal(sightlines.sampled,36);assert.deepEqual(sightlines.leaks,[]);
      const clearance=inspectCabinClearance(vehicle);assert.ok(clearance.tested>1000);assert.equal(clearance.outside,0,JSON.stringify(clearance.issues));
      for(const wheel of vehicle.wheels)assert.equal(wheel.pivot.position.y-wheel.radius,0);
      // The rigid back shell must sit behind the leather, not cut through it.
      const ray=new T.Raycaster();ray.far=1.2;
      for(const x of [-.355,.355])for(const y of [.55,.73,.88]){
        ray.set(new T.Vector3(x,y,.05+d.cabinShift),new T.Vector3(0,0,-1));
        const first=ray.intersectObject(vehicle.interior.cabin,true).find(h=>!h.object.material.transparent);
        assert.equal(first?.object.material.name,'Tailored_leather',`${key} seat front at ${x}, ${y}`);
      }
    }finally{vehicle.dispose();}
  });
  test(`${key}: swept nose is symmetric, smooth and never folds over itself`,()=>{
    for(let i=0;i<=100;i++)for(let j=0;j<=20;j++){
      const z=d.front-.73+i*.74/100,x=d.width.at(-1)[1]*j/20,a=noseSweep(d,x,z),b=noseSweep(d,-x,z);
      assert.equal(a.offset,b.offset);assert.ok(1-a.dz>.35);assert.ok(Number.isFinite(a.dx));
    }
  });
  test(`${key}: cubic sections do not overshoot their control heights`,()=>{
    for(const name of ['width','center','shoulder','canopyWidth','lift']){
      const knots=d[name];
      for(let i=0;i<knots.length-1;i++)for(let n=0;n<=100;n++){
        const value=profile(knots,knots[i][0]+(knots[i+1][0]-knots[i][0])*n/100);
        assert.ok(value>=Math.min(knots[i][1],knots[i+1][1])-1e-10&&value<=Math.max(knots[i][1],knots[i+1][1])+1e-10,`${name} section ${i}`);
      }
    }
  });
  test(`${key}: every canopy/deck endpoint shares exact coordinates`,()=>{
    const s=surfaceFunctions(d);
    for(const z of [d.cabinRear,d.cabinFront])for(let n=0;n<=100;n++){
      const p=s.canopy(-Math.PI/2+Math.PI*n/100,z);
      assert.ok(Math.abs(p[1]-s.height(p[0],z))<1e-10);
    }
    for(let n=0;n<=100;n++){
      const z=d.cabinRear+(d.cabinFront-d.cabinRear)*n/100;
      for(const q of [-Math.PI/2,Math.PI/2]){const p=s.canopy(q,z);assert.ok(Math.abs(p[1]-s.height(p[0],z))<1e-10);}
    }
  });
  test(`${key}: body cross-sections are monotone, symmetric and have no artificial bonnet dents`,()=>{
    const s=surfaceFunctions(d);
    for(let i=0;i<=200;i++){
      const z=d.rear+(d.front-d.rear)*i/200;let previous=s.height(0,z),dir=Math.sign(s.shoulder(z)-s.center(z));
      for(let j=0;j<=100;j++){
        const x=(s.width(z)-.042)*j/100,y=s.height(x,z);
        assert.ok(Number.isFinite(y));assert.ok(Math.abs(y-s.height(-x,z))<1e-10);
        assert.ok((y-previous)*dir>=-1e-10);previous=y;
      }
    }
  });
  test(`${key}: tyre openings have measured radial clearance`,()=>{
    const s=surfaceFunctions(d);
    for(const [axle,radius]of [[d.frontAxle,d.frontRadius],[d.rearAxle,d.rearRadius]])for(let i=4;i<=96;i++){
      const a=i/100*Math.PI,z=axle+Math.cos(a)*(radius+.036),edge=s.arch(z);
      assert.ok(Math.hypot(z-axle,edge-radius)>=radius+.0359);
    }
  });
  test(`${key}: front and rear caps share the full sidewall boundaries`,()=>{
    const s=surfaceFunctions(d);
    for(const z of [d.rear,d.front])for(const side of [-1,1])for(let i=0;i<=100;i++){
      const v=i/100,p=s.endCap(side<0?0:1,v,z,z===d.front?.032:0);
      assert.ok(Math.abs(p[0]-side*(s.width(z)-.035*v*v*(3-2*v)))<1e-10);
      assert.ok(Math.abs(p[1]-(s.shoulder(z)-.042+(.15-s.shoulder(z)+.042)*v))<1e-8);
      assert.ok(Math.abs(p[2]-z)<1e-10);
    }
  });
}
test('A-pillar surface strips stop at the canopy edge instead of turning past it',()=>{
  for(const width of [.0275,.0425])for(let i=0;i<=100;i++){
    let previous=-Infinity;
    for(let j=0;j<=100;j++){const q=pillarAngle(i/100,j/100,width);assert.ok(q<=Math.PI/2);assert.ok(q>previous);previous=q;}
  }
});
test('Lab modules are isolated from the portfolio entry and existing vehicle integration',async()=>{
  for(const file of ['index.html','src/main.js','src/scene.js','src/koenigsegg.js'])assert.doesNotMatch(await readFile(file,'utf8'),/vehicle-lab|createStudyVehicle/);
});
