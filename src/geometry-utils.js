/** Small local geometry/texture helpers shared by the current cinematic assets. */
import { Ut as BufferGeometry, St as Float32BufferAttribute, xe as Mesh,
  Oa as CanvasTexture, et as SRGBColorSpace } from './vendor/three.js';

export function geometry(positions, indices) {
  const result = new BufferGeometry();
  result.setAttribute('position', new Float32BufferAttribute(positions, 3));
  result.setIndex(indices);
  result.computeVertexNormals();
  return result;
}

/** Ear-clipped solid extrusion. Concave outlines are supported; depth is centred. */
export function extrudePolygon(outline, depth) {
  const points = outline.map(p => [...p]);
  const area = points.reduce((sum, p, i) => {
    const q = points[(i + 1) % points.length];
    return sum + p[0] * q[1] - q[0] * p[1];
  }, 0);
  if (area < 0) points.reverse();
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const remaining = points.map((_, i) => i), triangles = [];
  while (remaining.length > 3) {
    let clipped = false;
    for (let i = 0; i < remaining.length; i++) {
      const a = remaining[(i + remaining.length - 1) % remaining.length];
      const b = remaining[i], c = remaining[(i + 1) % remaining.length];
      if (cross(points[a], points[b], points[c]) <= 1e-8) continue;
      if (remaining.some(k => k !== a && k !== b && k !== c &&
        cross(points[a], points[b], points[k]) >= -1e-8 &&
        cross(points[b], points[c], points[k]) >= -1e-8 &&
        cross(points[c], points[a], points[k]) >= -1e-8)) continue;
      triangles.push(a, b, c); remaining.splice(i, 1); clipped = true; break;
    }
    if (!clipped) throw new Error('Invalid polygon outline');
  }
  triangles.push(...remaining);
  const positions = [], indices = [], count = points.length;
  for (const z of [-depth / 2, depth / 2]) for (const [x, y] of points) positions.push(x, y, z);
  for (let i = 0; i < triangles.length; i += 3) {
    const [a, b, c] = triangles.slice(i, i + 3);
    indices.push(c, b, a, a + count, b + count, c + count);
  }
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count, start = positions.length / 3;
    positions.push(...points[i], -depth / 2, ...points[j], -depth / 2,
      ...points[j], depth / 2, ...points[i], depth / 2);
    indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }
  return geometry(positions, indices);
}

export function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace; texture.anisotropy = 4;
  return texture;
}

/** Batch only a static subtree, retaining its parent as the animated pivot. */
export function batchStatic(group, ownedGeometries) {
  group.updateWorldMatrix(true, true);
  const inverse = group.matrixWorld.clone().invert(), batches = new Map();
  group.traverse(object => {
    if (!object.isMesh) return;
    const source = object.geometry.index ? object.geometry.toNonIndexed() : object.geometry.clone();
    source.applyMatrix4(object.matrixWorld.clone().premultiply(inverse));
    let batch = batches.get(object.material);
    if (!batch) batches.set(object.material, batch = { position: [], normal: [], uv: [], names: [], ranges:[] });
    const p = source.attributes.position, n = source.attributes.normal, uv = source.attributes.uv;
    batch.ranges.push({name:object.name,start:batch.position.length/3,count:p.count});
    for (let i = 0; i < p.count; i++) {
      batch.position.push(p.getX(i), p.getY(i), p.getZ(i));
      batch.normal.push(n.getX(i), n.getY(i), n.getZ(i));
      batch.uv.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0);
    }
    batch.names.push(object.name); source.dispose();
  });
  group.clear();
  for (const [material, batch] of batches) {
    const g = new BufferGeometry();
    for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2]])
      g.setAttribute(name, new Float32BufferAttribute(batch[name], size));
    ownedGeometries.add(g);
    const mesh = new Mesh(g, material);
    mesh.name = `${material.name}_batch`; mesh.userData.parts = batch.names;
    mesh.userData.partRanges=batch.ranges;
    mesh.castShadow = !material.transparent; mesh.receiveShadow = true;
    group.add(mesh);
  }
}
