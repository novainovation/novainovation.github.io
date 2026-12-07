import assert from 'node:assert/strict';

/** Validate the binary we actually saved, not just the exporter return type. */
export function validateVehicleGlb(bytes) {
  assert.equal(bytes.readUInt32LE(0),0x46546c67,'GLB magic');
  assert.equal(bytes.readUInt32LE(4),2,'GLB version');
  assert.equal(bytes.readUInt32LE(8),bytes.length,'GLB byte length');
  let json=null,bin=null,offset=12;
  while(offset<bytes.length){
    const length=bytes.readUInt32LE(offset),type=bytes.readUInt32LE(offset+4),start=offset+8;
    assert.equal(length%4,0,'Chunk alignment');assert.ok(start+length<=bytes.length,'Chunk bounds');
    if(type===0x4e4f534a)json=JSON.parse(bytes.subarray(start,start+length).toString('utf8').trim());
    if(type===0x004e4942)bin=bytes.subarray(start,start+length);
    offset=start+length;
  }
  assert.equal(offset,bytes.length);assert.equal(json?.asset?.version,'2.0');assert.ok(bin?.length);
  assert.equal(json.buffers.length,1);assert.equal(json.buffers[0].uri,undefined);
  assert.ok(bin.length>=json.buffers[0].byteLength&&bin.length-json.buffers[0].byteLength<4);
  const sizes={5121:1,5123:2,5125:4,5126:4},components={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};
  for(const view of json.bufferViews){assert.equal(view.buffer,0);assert.ok((view.byteOffset??0)+view.byteLength<=json.buffers[0].byteLength);}
  function accessor(index){
    const a=json.accessors[index];assert.ok(a,`Accessor ${index}`);
    const view=json.bufferViews[a.bufferView],size=sizes[a.componentType],count=components[a.type];
    assert.ok(view&&size&&count&&!a.sparse,'Supported full accessor');
    const stride=view.byteStride??size*count,start=(view.byteOffset??0)+(a.byteOffset??0);
    assert.ok(a.count>0&&stride>=size*count);
    assert.ok((a.byteOffset??0)+(a.count-1)*stride+size*count<=view.byteLength,'Accessor bounds');
    const value=(i,j=0)=>{
      const at=start+i*stride+j*size;
      return a.componentType===5126?bin.readFloatLE(at):a.componentType===5125?bin.readUInt32LE(at):a.componentType===5123?bin.readUInt16LE(at):bin.readUInt8(at);
    };
    return {...a,components:count,value};
  }
  let primitives=0,triangles=0;
  for(const mesh of json.meshes)for(const primitive of mesh.primitives){
    primitives++;assert.equal(primitive.mode??4,4);assert.ok(json.materials[primitive.material]);
    const p=accessor(primitive.attributes.POSITION),n=accessor(primitive.attributes.NORMAL);
    assert.equal(p.type,'VEC3');assert.equal(n.type,'VEC3');assert.equal(n.count,p.count);
    for(let i=0;i<p.count;i++){
      for(let j=0;j<3;j++)assert.ok(Number.isFinite(p.value(i,j)));
      const length=Math.hypot(n.value(i,0),n.value(i,1),n.value(i,2));assert.ok(length>.99&&length<1.01,'Exported unit normals');
    }
    if(primitive.indices!==undefined){
      const indices=accessor(primitive.indices);assert.equal(indices.type,'SCALAR');assert.equal(indices.count%3,0);
      for(let i=0;i<indices.count;i++)assert.ok(indices.value(i)<p.count,'Index references a valid vertex');
      triangles+=indices.count/3;
    }else{assert.equal(p.count%3,0);triangles+=p.count/3;}
  }
  for(const image of json.images??[]){assert.ok(json.bufferViews[image.bufferView]);assert.match(image.mimeType,/^image\//);}
  assert.ok(primitives>0&&json.materials.length>0&&json.scenes[json.scene??0].nodes.length>0);
  return {bytes:bytes.length,meshes:json.meshes.length,primitives,triangles,materials:json.materials.length,embeddedImages:json.images?.length??0};
}
