/**
 * Midnight highway environment: sky dome, rolling mountain ridge, grounded verges,
 * guardrail posts with delineators, varied illuminated skyline, and 5 distinct
 * instanced tree species using painted alpha-cutout foliage clusters (no blob spheres).
 */
import {
  zt as Group,
  xe as Mesh,
  di as PlaneGeometry,
  Rn as BoxGeometry,
  gi as InstancedMesh,
  $e as Object3D,
  Dn as BasicMaterial,
  tn as ShaderMaterial,
  To as CylinderGeometry,
  Ia as ConeGeometry,
  Ut as BufferGeometry,
  St as Float32BufferAttribute,
  G0 as Color,
  z as Vector3,
  lt as DoubleSide,
  Gi as RepeatWrapping,
} from './vendor/three.js';
import { canvasTexture } from './geometry-utils.js';

// The vehicle heading is +Z, so the driver's left is world +X.
export const ROAD_CENTER = -1.82;

const BACK_SIDE = 1;
const TAU = Math.PI * 2;
const GOLDEN = 2.399963229728653;

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function makeBuf() {
  return { pos: [], norm: [], uv: [], idx: [] };
}

function finalizeBuf(buf) {
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(buf.pos, 3));
  g.setAttribute('normal', new Float32BufferAttribute(buf.norm, 3));
  g.setAttribute('uv', new Float32BufferAttribute(buf.uv, 2));
  g.setIndex(buf.idx);
  return g;
}

function evalQuad(p0, p1, p2, t, out) {
  const u = 1 - t;
  out.set(
    u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
    u * u * p0.z + 2 * u * t * p1.z + t * t * p2.z,
  );
}

function addTaperedLimb(buf, p0, p1, p2, r0, r1, rings = 4, sides = 5, uvScale = 1) {
  const base = buf.pos.length / 3;
  const pt = new Vector3(), tan = new Vector3(), up = new Vector3(0, 1, 0);
  const sideA = new Vector3(), sideB = new Vector3(), nrm = new Vector3();
  for (let i = 0; i <= rings; i++) {
    const t = i / rings;
    evalQuad(p0, p1, p2, t, pt);
    // Tangent of quadratic bezier
    tan.set(
      2 * (1 - t) * (p1.x - p0.x) + 2 * t * (p2.x - p1.x),
      2 * (1 - t) * (p1.y - p0.y) + 2 * t * (p2.y - p1.y),
      2 * (1 - t) * (p1.z - p0.z) + 2 * t * (p2.z - p1.z),
    ).normalize();
    if (Math.abs(tan.y) > 0.92) up.set(1, 0, 0); else up.set(0, 1, 0);
    sideA.crossVectors(tan, up).normalize();
    sideB.crossVectors(tan, sideA).normalize();
    const flare = i === 0 ? 1.28 : 1;
    const r = (r0 + (r1 - r0) * t) * flare;
    for (let j = 0; j <= sides; j++) {
      const a = (j / sides) * TAU;
      const ca = Math.cos(a), sa = Math.sin(a);
      nrm.set(
        sideA.x * ca + sideB.x * sa,
        sideA.y * ca + sideB.y * sa,
        sideA.z * ca + sideB.z * sa,
      );
      buf.pos.push(pt.x + nrm.x * r, pt.y + nrm.y * r, pt.z + nrm.z * r);
      buf.norm.push(nrm.x, nrm.y, nrm.z);
      buf.uv.push(j / sides, t * uvScale);
    }
  }
  const stride = sides + 1;
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < sides; j++) {
      const a = base + i * stride + j;
      const b = a + stride;
      buf.idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
}

/**
 * Adds a 2x2 arched foliage card mapped to quadrant (qx, qy) of the 2x2 atlas.
 * Soft crown-relative dome normals prevent harsh flat-card shading flips at night.
 */
function addFoliageCard(buf, origin, right, forward, up, width, height, droop, qx, qy, crownCenter) {
  const base = buf.pos.length / 3;
  const u0 = qx * 0.5 + 0.015, u1 = (qx + 1) * 0.5 - 0.015;
  const v0 = qy * 0.5 + 0.015, v1 = (qy + 1) * 0.5 - 0.015;
  const p = new Vector3(), n = new Vector3();
  for (let iz = 0; iz <= 2; iz++) {
    const fz = iz / 2; // 0 stem base -> 1 outer tip
    const v = v0 + (v1 - v0) * fz;
    const archY = Math.sin(fz * Math.PI) * height * 0.10 - fz * fz * droop;
    for (let ix = 0; ix <= 2; ix++) {
      const fx = ix / 2; // 0..1 across width
      const u = u0 + (u1 - u0) * fx;
      const lx = (fx - 0.5) * width;
      const curl = -Math.pow((fx - 0.5) * 2, 2) * width * 0.09;
      p.copy(origin)
        .addScaledVector(right, lx)
        .addScaledVector(forward, fz * height)
        .addScaledVector(up, archY + curl);
      n.copy(p).sub(crownCenter);
      n.y = Math.max(0.18, n.y * 0.85 + 0.45);
      n.normalize();
      buf.pos.push(p.x, p.y, p.z);
      buf.norm.push(n.x, n.y, n.z);
      buf.uv.push(u, v);
    }
  }
  for (let iz = 0; iz < 2; iz++) {
    for (let ix = 0; ix < 2; ix++) {
      const a = base + iz * 3 + ix;
      const b = a + 3;
      buf.idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
}

function addOrientedCard(buf, origin, dir, width, height, droop, roll, qx, qy, crownCenter) {
  const fwd = dir.clone().normalize();
  const ref = Math.abs(fwd.y) > 0.9 ? new Vector3(1, 0, 0) : new Vector3(0, 1, 0);
  const right0 = new Vector3().crossVectors(fwd, ref).normalize();
  const up0 = new Vector3().crossVectors(right0, fwd).normalize();
  const cr = Math.cos(roll), sr = Math.sin(roll);
  const right = right0.clone().multiplyScalar(cr).addScaledVector(up0, sr);
  const up = up0.clone().multiplyScalar(cr).addScaledVector(right0, -sr);
  addFoliageCard(buf, origin, right, fwd, up, width, height, droop, qx, qy, crownCenter);
}

/** Draw one crisp alpha-cutout 512x512 foliage atlas (2x2 quadrants). */
function createFoliageAtlas() {
  return canvasTexture(512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);

    const drawQuadrant = (qx, qy, fn) => {
      ctx.save();
      ctx.translate(qx * 256, (1 - qy) * 256); // Canvas Y flips vs UV V!
      ctx.beginPath();
      ctx.rect(6, 6, 244, 244);
      ctx.clip();
      fn(ctx);
      ctx.restore();
    };

    const ovalLeaf = (c, x, y, ang, rx, ry, col, vein) => {
      c.save();
      c.translate(x, y);
      c.rotate(ang);
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(0, ry * 0.92);
      c.quadraticCurveTo(rx, ry * 0.18, 0, -ry);
      c.quadraticCurveTo(-rx, ry * 0.18, 0, ry * 0.92);
      c.fill();
      if (vein) {
        c.strokeStyle = vein;
        c.lineWidth = 1;
        c.beginPath(); c.moveTo(0, ry * 0.74); c.lineTo(0, -ry * 0.7); c.stroke();
      }
      c.restore();
    };

    // UV (qx=0, qy=0): Spruce / Pine feathery needle bough (dense forward-raked comb)
    drawQuadrant(0, 0, c => {
      c.lineCap = 'round';
      c.strokeStyle = '#5b4a3b';
      c.lineWidth = 4.2;
      c.beginPath(); c.moveTo(128, 248); c.quadraticCurveTo(126, 132, 128, 22); c.stroke();
      const shoot = (x0, y0, ang, len, tone) => {
        c.save();
        c.translate(x0, y0);
        c.rotate(ang);
        c.strokeStyle = '#4f4032';
        c.lineWidth = 1.8;
        c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -len); c.stroke();
        const steps = Math.max(4, Math.round(len / 8));
        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          const yy = -len * t * 0.94;
          const nl = (10 + Math.sin(t * Math.PI) * 9) * (1 - t * 0.2);
          const hn = hash(x0 * 3.1 + y0 * 1.7 + s * 5.3 + tone * 11);
          c.strokeStyle = t > 0.62 || hn > 0.8 ? '#cfe2d2' : hn > 0.42 ? '#a3bfa7' : '#708b75';
          c.lineWidth = 2.1;
          for (const side of [-1, 1]) {
            c.beginPath(); c.moveTo(0, yy); c.lineTo(side * nl * 0.78, yy - nl * 0.52); c.stroke();
            c.beginPath(); c.moveTo(0, yy + 3.2); c.lineTo(side * nl * 0.56, yy - nl * 0.06); c.stroke();
          }
        }
        c.strokeStyle = '#d6e7d8';
        c.lineWidth = 1.7;
        for (let k = -2; k <= 2; k++) {
          c.beginPath(); c.moveTo(0, -len * 0.9); c.lineTo(Math.sin(k * 0.3) * 13, -len - Math.cos(k * 0.3) * 9); c.stroke();
        }
        c.restore();
      };
      const rows = 15;
      for (let i = 0; i < rows; i++) {
        const t = i / (rows - 1);
        const y = 226 - t * 192;
        const profile = Math.sin(Math.pow(t + 0.10, 0.72) * Math.PI * 0.96) * 0.62 + 0.38;
        const len = profile * 94 * (0.86 + hash(i * 3.7) * 0.22);
        for (const side of [-1, 1]) {
          const sweep = (0.94 - t * 0.26) * (0.82 + hash(i * 5.1 + side) * 0.26);
          shoot(128 + side * 2, y, side * sweep, len, i % 2);
        }
      }
      shoot(128, 58, 0, 38, 3);
    });

    // UV (qx=1, qy=0): Broadleaf Oak / Zelkova clustered leaf canopy (many small leaves)
    drawQuadrant(1, 0, c => {
      c.lineCap = 'round';
      const twigs = [
        [[128, 246], [128, 128], [126, 34]],
        [[128, 206], [78, 160], [36, 118]],
        [[128, 206], [178, 160], [220, 118]],
        [[128, 156], [82, 112], [56, 62]],
        [[128, 156], [174, 112], [200, 62]],
        [[128, 108], [102, 68], [92, 32]],
        [[128, 108], [154, 68], [164, 32]],
      ];
      c.strokeStyle = '#5a4b3d';
      c.lineWidth = 2.6;
      for (const [a, m, b] of twigs) {
        c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...m, ...b); c.stroke();
      }
      const clusters = [
        [36, 118, 46], [220, 118, 46], [56, 64, 50], [200, 64, 50],
        [94, 36, 48], [164, 36, 48], [126, 42, 54], [128, 92, 56],
        [96, 128, 52], [160, 128, 52], [128, 168, 58], [80, 178, 46], [176, 178, 46],
      ];
      let seed = 0;
      for (const [cx, cy, rad] of clusters) {
        for (let i = 0; i < 22; i++) {
          seed++;
          const a = hash(seed * 3.17) * TAU;
          const r = Math.pow(hash(seed * 7.41 + 1.3), 0.62) * rad;
          const x = cx + Math.cos(a) * r;
          const y = cy + Math.sin(a) * r * 0.92;
          if (x < 16 || x > 240 || y < 20 || y > 238) continue;
          const outer = r / rad;
          const tone = hash(seed * 5.9 + 4);
          const col = tone > 0.78 ? '#dce8da' : outer > 0.62 ? '#c5d8c2' : outer > 0.3 ? '#9db89e' : '#748f79';
          const rx = 5.2 + hash(seed * 11.7) * 3.6;
          const ry = 8.5 + hash(seed * 4.9) * 4.6;
          ovalLeaf(c, x, y, a + Math.PI * 0.5 + (hash(seed * 2.3) - 0.5) * 1.3, rx, ry, col,
            outer > 0.55 && tone > 0.62 ? 'rgba(255,255,255,0.20)' : null);
        }
      }
    });

    // UV (qx=0, qy=1): Dense upright Cypress / Thuja scale-leaf column
    drawQuadrant(0, 1, c => {
      c.lineCap = 'round';
      c.strokeStyle = '#4c3f33';
      c.lineWidth = 3.4;
      c.beginPath(); c.moveTo(128, 248); c.lineTo(128, 22); c.stroke();
      const sprays = 25;
      for (let i = 0; i < sprays; i++) {
        const t = i / (sprays - 1);
        const y = 236 - t * 212;
        const envelope = Math.sin(Math.pow(t + 0.06, 0.74) * Math.PI) * 0.78 + 0.22;
        for (const side of [-1, 1]) {
          const ang = side * (0.16 + (1 - t) * 0.42 + hash(i * 6.1 + side) * 0.14);
          const len = envelope * 86 * (0.78 + hash(i * 4.3 + side) * 0.34);
          c.save();
          c.translate(128 + side * (2 + t * 4), y);
          c.rotate(ang);
          const n = 8;
          for (let k = 0; k < n; k++) {
            const f = (k + 0.6) / n;
            const yy = -len * f;
            const sz = (11.5 - f * 5.2) * (0.85 + envelope * 0.25);
            const tone = hash(i * 7.7 + k * 3.1 + side) * 0.7 + f * 0.3;
            c.fillStyle = tone > 0.72 ? '#bdd5c2' : tone > 0.4 ? '#8eae96' : '#61836f';
            for (const s2 of [-1, 1]) {
              c.beginPath();
              c.moveTo(s2 * 1.5, yy + sz * 0.5);
              c.quadraticCurveTo(s2 * sz * 0.62, yy, 0, yy - sz * 1.05);
              c.quadraticCurveTo(s2 * sz * 0.2, yy, s2 * 1.5, yy + sz * 0.5);
              c.fill();
            }
          }
          c.fillStyle = '#c7dccb';
          c.beginPath();
          c.ellipse(0, -len - 3, 4.2, 9, 0, 0, TAU);
          c.fill();
          c.restore();
        }
      }
    });

    // UV (qx=1, qy=1): Japanese Maple / Birch small palmate star-leaf spray
    drawQuadrant(1, 1, c => {
      c.lineCap = 'round';
      c.strokeStyle = '#6a5547';
      c.lineWidth = 2.2;
      for (const [x1, y1, x2, y2] of [
        [128, 246, 128, 40], [128, 204, 64, 136], [128, 204, 192, 136],
        [128, 152, 76, 78], [128, 152, 180, 78], [128, 102, 100, 32], [128, 102, 156, 32],
      ]) {
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      }
      const mapleLeaf = (x, y, ang, size, col) => {
        c.save();
        c.translate(x, y);
        c.rotate(ang);
        c.fillStyle = col;
        for (let k = -2; k <= 2; k++) {
          const lr = size * (1 - Math.abs(k) * 0.16);
          c.save();
          c.rotate(k * 0.62);
          c.beginPath();
          c.moveTo(0, 1.8);
          c.quadraticCurveTo(lr * 0.36, -lr * 0.42, 0, -lr);
          c.quadraticCurveTo(-lr * 0.36, -lr * 0.42, 0, 1.8);
          c.fill();
          c.restore();
        }
        c.strokeStyle = 'rgba(80,62,52,0.55)';
        c.lineWidth = 1.4;
        c.beginPath(); c.moveTo(0, 2); c.lineTo(0, 7); c.stroke();
        c.restore();
      };
      const clusters = [
        [128, 52, 46], [72, 84, 44], [184, 84, 44], [62, 142, 42], [194, 142, 42],
        [128, 124, 50], [96, 182, 40], [160, 182, 40],
      ];
      let seed = 0;
      for (const [cx, cy, rad] of clusters) {
        for (let i = 0; i < 20; i++) {
          seed++;
          const a = hash(seed * 4.31 + 2.1) * TAU;
          const r = Math.pow(hash(seed * 8.17 + 0.7), 0.6) * rad;
          const x = cx + Math.cos(a) * r;
          const y = cy + Math.sin(a) * r * 0.88;
          if (x < 18 || x > 238 || y < 22 || y > 234) continue;
          const outer = r / rad;
          const tone = hash(seed * 6.7 + 3.3);
          const col = tone > 0.8 ? '#f0e4da' : outer > 0.58 ? '#d9c9bc' : outer > 0.28 ? '#b5a396' : '#8a7a70';
          mapleLeaf(x, y, a + Math.PI * 0.5 + (hash(seed * 2.9) - 0.5) * 1.1, 8.5 + hash(seed * 5.3) * 4.6, col);
        }
      }
    });
  });
}

function createBarkTexture() {
  const tx = canvasTexture(128, 256, (c, w, h) => {
    c.fillStyle = '#9e958d';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 95; i++) {
      const x = hash(i * 3.7) * w;
      const y = hash(i * 9.1) * h;
      const bw = 2 + hash(i * 2.3) * 7;
      const bh = 18 + hash(i * 6.5) * 48;
      c.fillStyle = i % 3 === 0 ? 'rgba(40,34,28,0.42)' : i % 3 === 1 ? 'rgba(220,210,198,0.22)' : 'rgba(65,55,46,0.34)';
      c.fillRect(x, y, bw, bh);
    }
    // Subtle horizontal lenticels so birch & pine both read crisply up close
    for (let i = 0; i < 22; i++) {
      const y = hash(i * 17.3) * h;
      c.fillStyle = 'rgba(30,25,22,0.24)';
      c.fillRect(hash(i * 5.5) * w, y, 16 + hash(i * 1.7) * 28, 1.5);
    }
  });
  tx.wrapS = tx.wrapT = RepeatWrapping;
  tx.repeat.set(1, 2);
  return tx;
}

function createVergeTexture() {
  const tx = canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = '#111a14';
    c.fillRect(0, 0, w, h);
    // Curb / gravel edge near x = 0..22 (inner road edge)
    const gravel = c.createLinearGradient(0, 0, 48, 0);
    gravel.addColorStop(0, '#2a2e33');
    gravel.addColorStop(0.28, '#1e2224');
    gravel.addColorStop(1, '#111a14');
    c.fillStyle = gravel;
    c.fillRect(0, 0, 48, h);
    for (let i = 0; i < 900; i++) {
      const x = hash(i * 2.13) * w;
      const y = hash(i * 5.71) * h;
      const r = 1 + hash(i * 8.3) * 3;
      const isGravel = x < 44;
      c.fillStyle = isGravel
        ? `rgba(120,126,132,${(0.06 + hash(i) * 0.14).toFixed(2)})`
        : i % 2 === 0
          ? 'rgba(38,62,42,0.26)'
          : 'rgba(10,16,12,0.34)';
      c.fillRect(x, y, r, r * (isGravel ? 1 : 2.2));
    }
  });
  tx.wrapS = tx.wrapT = RepeatWrapping;
  tx.repeat.set(1, 26);
  return tx;
}

function createWindowTexture(style = 0) {
  return canvasTexture(256, 512, (c, w, h) => {
    // Architectural facade: mid-dark massing, slab bands, pier lines and small
    // grouped office windows (a few lit floors, mixed cool/warm white).
    const p = [
      { cols: 11, rows: 26, base: '#1b2635', pier: '#283546', band: '#131c29' },
      { cols: 9, rows: 20, base: '#1f242e', pier: '#2e3541', band: '#141821' },
      { cols: 14, rows: 28, base: '#172334', pier: '#24364c', band: '#0f1927' },
    ][style];
    c.fillStyle = p.base;
    c.fillRect(0, 0, w, h);
    const cw = w / p.cols, ch = h / p.rows;
    // Horizontal slab edge at each floor
    c.fillStyle = p.band;
    for (let r = 0; r < p.rows; r++) c.fillRect(0, r * ch, w, Math.max(1.6, ch * 0.24));
    // Vertical piers every column
    c.fillStyle = p.pier;
    for (let col = 0; col <= p.cols; col++) c.fillRect(Math.max(0, Math.min(w - 2.2, col * cw - 1.1)), 0, 2.2, h);
    const px = cw * 0.23, py = ch * 0.34;
    for (let r = 0; r < p.rows; r++) {
      if (r % 8 === 5) continue; // mechanical / refuge floor
      const floorLit = hash(r * 13.7 + style * 31) > 0.5;
      const warmFloor = hash(r * 7.1 + style * 19) > 0.7;
      for (let col = 0; col < p.cols; col++) {
        const n = hash(r * 17.3 + col * 31.9 + style * 53);
        let fill = null;
        if (floorLit) {
          if (n > 0.4) {
            const bright = n > 0.88;
            if (warmFloor) fill = bright ? '#e0bd8d' : '#9c7f5c';
            else fill = bright ? '#9fc2dc' : '#557d9c';
          } else fill = '#1c2c3d';
        } else if (n > 0.84) fill = '#2c435a';
        if (!fill) continue;
        c.fillRect(col * cw + px, r * ch + py, cw - px * 2, ch - py * 1.55);
      }
    }
    // Vertical light falloff: street glow at base, darker crown
    const fade = c.createLinearGradient(0, h, 0, 0);
    fade.addColorStop(0, 'rgba(0,0,0,0.42)');
    fade.addColorStop(0.34, 'rgba(0,0,0,0.0)');
    fade.addColorStop(1, 'rgba(10,20,34,0.24)');
    c.fillStyle = fade;
    c.fillRect(0, 0, w, h);
  });
}

// ---------- 5 Distinct Botanical Tree Builders ----------

/** Species A: Japanese Pine / Conifer (fits Roadside_bark + 3-tier Evergreen_crowns contract). */
function buildPineTrunk() {
  const b = makeBuf();
  addTaperedLimb(b, new Vector3(0, -0.05, 0), new Vector3(0.08, 2.7, 0.04), new Vector3(-0.04, 5.9, 0.0), 0.22, 0.045, 5, 6, 3);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + 0.3;
    addTaperedLimb(b,
      new Vector3(Math.cos(a) * 0.14, 0.35, Math.sin(a) * 0.14),
      new Vector3(Math.cos(a) * 0.28, 0.12, Math.sin(a) * 0.28),
      new Vector3(Math.cos(a) * 0.44, -0.05, Math.sin(a) * 0.44),
      0.09, 0.03, 2, 4, 0.5);
  }
  for (let i = 0; i < 9; i++) {
    const y = 2.0 + i * 0.40;
    const a = i * GOLDEN;
    const reach = 1.65 * (1 - i / 11);
    addTaperedLimb(b,
      new Vector3(0, y, 0),
      new Vector3(Math.cos(a) * reach * 0.55, y - 0.16, Math.sin(a) * reach * 0.55),
      new Vector3(Math.cos(a) * reach, y - 0.08, Math.sin(a) * reach),
      0.065 * (1 - i / 15), 0.018, 2, 4, 1);
  }
  return finalizeBuf(b);
}

/** One radial pine-bough whorl tier (used 3× per pine in Evergreen_crowns). */
function buildPineTier() {
  const b = makeBuf();
  const center = new Vector3(0, 0.15, 0);
  const fronds = 10;
  for (let i = 0; i < fronds; i++) {
    const a = (i / fronds) * TAU + (i % 2) * 0.18;
    const dir = new Vector3(Math.cos(a), 0.18 + (i % 3) * 0.16, Math.sin(a));
    addOrientedCard(b, new Vector3(Math.cos(a) * 0.08, (i % 3) * 0.11, Math.sin(a) * 0.08),
      dir, 0.96, 1.56, 0.26, (i % 2 - 0.5) * 0.3, 0, 0, center);
  }
  // Upper bridging spray tufts to keep top view solid & lush
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + 0.4;
    const dir = new Vector3(Math.cos(a) * 0.42, 0.9, Math.sin(a) * 0.42);
    addOrientedCard(b, new Vector3(0, 0.18, 0), dir, 0.9, 1.16, 0.14, 0.08, 0, 0, center);
  }
  return finalizeBuf(b);
}

/** Species B: Spreading Broadleaf Zelkova / Oak (forked limbs + airy layered canopy). */
function buildBroadleaf() {
  const trunk = makeBuf(), foliage = makeBuf();
  const crownCenter = new Vector3(0, 4.7, 0);
  addTaperedLimb(trunk, new Vector3(0, -0.05, 0), new Vector3(0.06, 1.4, -0.05), new Vector3(0.0, 2.75, 0.0), 0.28, 0.17, 4, 6, 2);
  const tips = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + 0.25;
    const spread = 1.65 + (i % 2) * 0.55;
    const hTop = 4.6 + (i % 3) * 0.65;
    const p1 = new Vector3(Math.cos(a) * spread * 0.48, 3.65, Math.sin(a) * spread * 0.48);
    const p2 = new Vector3(Math.cos(a) * spread, hTop, Math.sin(a) * spread);
    addTaperedLimb(trunk, new Vector3(0, 2.45, 0), p1, p2, 0.13, 0.04, 3, 5, 1.8);
    tips.push(p2);
    // Secondary fork off each main limb
    const a2 = a + (i % 2 ? 0.55 : -0.55);
    const s2 = new Vector3(p1.x + Math.cos(a2) * 1.1, p1.y + 1.2, p1.z + Math.sin(a2) * 1.1);
    addTaperedLimb(trunk, p1, p1.clone().lerp(s2, 0.5).add(new Vector3(0, 0.25, 0)), s2, 0.075, 0.024, 2, 4, 1);
    tips.push(s2);
  }
  tips.push(new Vector3(0, 5.85, 0));
  for (let tIdx = 0; tIdx < tips.length; tIdx++) {
    const tip = tips[tIdx];
    const perTip = tIdx === tips.length - 1 ? 5 : 2;
    for (let k = 0; k < perTip; k++) {
      const a = tIdx * GOLDEN + k * 2.1;
      const dir = new Vector3(Math.cos(a) * 0.72, 0.58 + (k % 2) * 0.35, Math.sin(a) * 0.72);
      const start = tip.clone().addScaledVector(dir, -0.45);
      addOrientedCard(foliage, start, dir, 1.62, 1.62, 0.28, (hash(tIdx * 7 + k) - 0.5) * 0.85, 1, 0, crownCenter);
      addOrientedCard(foliage, start.clone().add(new Vector3(0, 0.15, 0)), dir, 1.46, 1.46, 0.24, Math.PI * 0.42 + (k - 0.5) * 0.4, 1, 0, crownCenter);
    }
  }
  return { trunk: finalizeBuf(trunk), foliage: finalizeBuf(foliage) };
}

/** Species C: Tall Slender Italian Cypress / Flame Conifer. */
function buildCypress() {
  const trunk = makeBuf(), foliage = makeBuf();
  const crownCenter = new Vector3(0, 5.2, 0);
  addTaperedLimb(trunk, new Vector3(0, -0.05, 0), new Vector3(0.03, 4.2, 0.02), new Vector3(0, 8.9, 0), 0.18, 0.035, 4, 5, 4);
  const tiers = 8;
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1);
    const y = 1.45 + t * 7.15;
    const rad = 0.72 * Math.sin(Math.pow(t, 0.65) * Math.PI) + 0.18;
    const cards = i === tiers - 1 ? 3 : 4;
    for (let k = 0; k < cards; k++) {
      const a = i * 0.92 + (k / cards) * TAU;
      const dir = new Vector3(Math.cos(a) * 0.26, 0.96, Math.sin(a) * 0.26);
      const origin = new Vector3(Math.cos(a) * rad * 0.32, y, Math.sin(a) * rad * 0.32);
      addOrientedCard(foliage, origin, dir, 0.92 + rad * 0.78, 2.0 - t * 0.42, 0.05, (k % 2 - 0.5) * 0.3, 0, 1, crownCenter);
    }
  }
  return { trunk: finalizeBuf(trunk), foliage: finalizeBuf(foliage) };
}

/** Species D: Sculptural Japanese Autumn Maple (spreading layered tiers). */
function buildMaple() {
  const trunk = makeBuf(), foliage = makeBuf();
  const crownCenter = new Vector3(0, 3.6, 0);
  addTaperedLimb(trunk, new Vector3(0, -0.05, 0), new Vector3(0.28, 1.35, -0.14), new Vector3(0.10, 2.55, 0.08), 0.21, 0.11, 4, 5, 2);
  const limbs = [
    [[-1.85, 3.45, 0.65], [-0.9, 2.95, 0.35]],
    [[1.75, 3.75, -0.55], [0.85, 3.15, -0.25]],
    [[0.45, 4.15, 1.55], [0.22, 3.35, 0.78]],
    [[-0.65, 4.45, -1.45], [-0.28, 3.55, -0.72]],
    [[0.15, 4.95, 0.05], [0.1, 3.85, 0.05]],
  ];
  limbs.forEach(([end, mid], idx) => {
    const p2 = new Vector3(...end), p1 = new Vector3(...mid);
    addTaperedLimb(trunk, new Vector3(0.08, 2.15, 0.05), p1, p2, 0.085, 0.025, 3, 4, 1.5);
    // Horizontal layered fan pads characteristic of Japanese maples
    for (let k = 0; k < 5; k++) {
      const a = idx * 1.4 + (k / 5) * TAU;
      const dir = new Vector3(Math.cos(a) * 0.90, 0.30 + (k % 2) * 0.18, Math.sin(a) * 0.90);
      addOrientedCard(foliage, p2.clone().add(new Vector3(Math.cos(a) * -0.15, (k % 2) * 0.12, Math.sin(a) * -0.15)),
        dir, 1.42, 1.36, 0.22, (hash(idx * 11 + k) - 0.5) * 0.45, 1, 1, crownCenter);
    }
  });
  return { trunk: finalizeBuf(trunk), foliage: finalizeBuf(foliage) };
}

/** Species E: Airy Twin-Stem Silver Birch (light catching pale trunks + delicate leaves). */
function buildBirch() {
  const trunk = makeBuf(), foliage = makeBuf();
  const crownCenter = new Vector3(0, 5.1, 0);
  const stems = [
    [new Vector3(-0.08, -0.05, 0), new Vector3(-0.42, 3.0, 0.18), new Vector3(-0.68, 6.75, 0.35), 0.14],
    [new Vector3(0.10, -0.05, 0.06), new Vector3(0.45, 3.2, -0.18), new Vector3(0.72, 6.25, -0.32), 0.115],
  ];
  stems.forEach(([p0, p1, p2, r0], sIdx) => {
    addTaperedLimb(trunk, p0, p1, p2, r0, 0.025, 5, 5, 3.5);
    for (let i = 0; i < 6; i++) {
      const t = 0.42 + (i / 5) * 0.56;
      const bp = new Vector3();
      evalQuad(p0, p1, p2, t, bp);
      const a = (sIdx * 3.1 + i * GOLDEN);
      const reach = 1.05 - t * 0.45;
      const tip = bp.clone().add(new Vector3(Math.cos(a) * reach, 0.55, Math.sin(a) * reach));
      addTaperedLimb(trunk, bp, bp.clone().lerp(tip, 0.5).add(new Vector3(0, 0.25, 0)), tip, 0.04, 0.012, 2, 4, 0.8);
      for (let k = 0; k < 2; k++) {
        const dir = new Vector3(Math.cos(a + k * 0.7) * 0.72, 0.38 - k * 0.22, Math.sin(a + k * 0.7) * 0.72);
        addOrientedCard(foliage, bp.clone().lerp(tip, 0.35), dir, 1.32, 1.38, 0.42, (k - 0.5) * 0.75, 1, 1, crownCenter);
      }
    }
  });
  return { trunk: finalizeBuf(trunk), foliage: finalizeBuf(foliage) };
}

/** Grounded roadside shrub cluster using broadleaf sprays. */
function buildShrub() {
  const b = makeBuf();
  const center = new Vector3(0, 0.45, 0);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + hash(i * 3) * 0.4;
    const elev = 0.35 + (i % 3) * 0.28;
    const dir = new Vector3(Math.cos(a) * (1 - elev * 0.4), elev, Math.sin(a) * (1 - elev * 0.4));
    addOrientedCard(b, new Vector3(Math.cos(a) * 0.14, 0.04, Math.sin(a) * 0.14),
      dir, 1.05, 1.02, 0.28, (i % 2 - 0.5) * 0.55, i % 3 === 0 ? 0 : 1, 0, center);
  }
  return finalizeBuf(b);
}

/** Soft midnight gradient sky dome so silhouettes read crisply instead of pitch black. */
function buildSkyDome() {
  // Tall enough to stay seamless under the wide sprint/departure lenses.
  const g = new CylinderGeometry(225, 225, 260, 32, 1, true);
  g.translate(0, 110, 0);
  const m = new ShaderMaterial({
    name: 'Midnight_sky_horizon',
    side: BACK_SIDE,
    depthWrite: false,
    fog: false,
    uniforms: {},
    vertexShader: `
      varying vec3 vPos;
      void main() {
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vPos;
      void main() {
        float h = clamp(vPos.y / 110.0, 0.0, 1.0);
        vec3 horizon = vec3(0.085, 0.135, 0.225);
        vec3 mid = vec3(0.032, 0.062, 0.125);
        vec3 zenith = vec3(0.012, 0.022, 0.048);
        vec3 col = mix(horizon, mid, smoothstep(0.0, 0.36, h));
        col = mix(col, zenith, smoothstep(0.28, 0.92, h));
        // Subtle distant city sodium warmth along the horizon band
        float glow = exp(-h * 11.0) * (0.55 + 0.45 * sin(atan(vPos.x, vPos.z) * 2.0 + 0.9));
        col += vec3(0.065, 0.042, 0.028) * glow;
        // Soft high moonlight scatter behind the left-rear horizon
        vec3 dir = normalize(vPos);
        vec3 moonDir = normalize(vec3(-0.35, 0.24, 0.90));
        float moon = pow(max(0.0, dot(dir, moonDir)), 28.0);
        col += vec3(0.18, 0.28, 0.46) * moon;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new Mesh(g, m);
  mesh.frustumCulled = false;
  return { mesh, g, m };
}

/** Smooth layered mountain ridge silhouette along both distant flanks. */
function buildMountainRidge() {
  const b = makeBuf();
  const segs = 60;
  for (const side of [-1, 1]) {
    const base = b.pos.length / 3;
    for (let i = 0; i <= segs; i++) {
      const f = i / segs;
      const z = -140 + f * 310;
      const ridgeH = 18 + Math.sin(f * Math.PI * 5 + side) * 9 + Math.cos(f * Math.PI * 11 + side * 2) * 5 + Math.sin(f * Math.PI * 17) * 2.5;
      const xBase = ROAD_CENTER + side * (78 + Math.sin(f * Math.PI * 3) * 6);
      b.pos.push(xBase, -0.2, z, xBase + side * 12, ridgeH, z);
      b.norm.push(-side, 0.25, 0, -side, 0.45, 0);
      b.uv.push(f, 0, f, 1);
    }
    for (let i = 0; i < segs; i++) {
      const a = base + i * 2;
      if (side > 0) b.idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
      else b.idx.push(a, a + 2, a + 1, a + 2, a + 3, a + 1);
    }
  }
  return finalizeBuf(b);
}

/** Stepped skyscraper silhouette geometry for richer skyline variety. */
function buildSteppedTower() {
  const b = makeBuf();
  const pushBox = (w, h, d, yBase) => {
    const g = new BoxGeometry(w, h, d);
    g.translate(0, yBase + h / 2, 0);
    const nonIdx = g.toNonIndexed();
    const p = nonIdx.attributes.position, n = nonIdx.attributes.normal, uv = nonIdx.attributes.uv;
    const base = b.pos.length / 3;
    for (let i = 0; i < p.count; i++) {
      b.pos.push(p.getX(i), p.getY(i), p.getZ(i));
      b.norm.push(n.getX(i), n.getY(i), n.getZ(i));
      b.uv.push(uv.getX(i), uv.getY(i));
      b.idx.push(base + i);
    }
    nonIdx.dispose();
    g.dispose();
  };
  pushBox(1, 0.68, 1, 0);
  pushBox(0.76, 0.22, 0.76, 0.68);
  pushBox(0.46, 0.10, 0.46, 0.90);
  return finalizeBuf(b);
}

export function createCinematicWorld({ mobile = false, quality = { trees: 48, name: 'balanced' } } = {}) {
  const group = new Group();
  group.name = 'Midnight_scenic_avenue';
  const ownedGeometry = [], ownedMaterials = [], ownedTextures = [];
  const dummy = new Object3D();
  const tint = new Color();

  // 1. Sky Dome + Distant Mountain Range
  const sky = buildSkyDome();
  ownedGeometry.push(sky.g); ownedMaterials.push(sky.m);
  group.add(sky.mesh);

  const ridgeG = buildMountainRidge();
  const ridgeM = new BasicMaterial({ name: 'Distant_mountain_ridge', color: '#0a1220', side: DoubleSide, fog: true });
  ownedGeometry.push(ridgeG); ownedMaterials.push(ridgeM);
  const ridge = new Mesh(ridgeG, ridgeM);
  ridge.frustumCulled = false;
  group.add(ridge);

  // 2. Grounded Road Shoulders & Embankment Verges (trees & shrubs sit on real ground!)
  const vergeTex = createVergeTexture();
  ownedTextures.push(vergeTex);
  // Unlit scenery uses Basic materials: night foliage, bark, skyline and verge
  // are art-directed colors/textures, avoiding ten PBR programs (and their
  // per-fragment light loops) that previously dominated shader compile time.
  const vergeMat = new BasicMaterial({ name: 'Roadside_verge', color: '#b6c0ae', map: vergeTex });
  const vergeG = new PlaneGeometry(64, 380);
  ownedGeometry.push(vergeG); ownedMaterials.push(vergeMat);
  for (const side of [-1, 1]) {
    const verge = new Mesh(vergeG, vergeMat);
    verge.rotation.x = -Math.PI / 2;
    verge.position.set(ROAD_CENTER + side * 40.2, -0.02, 85);
    verge.receiveShadow = false;
    verge.matrixAutoUpdate = false;
    verge.updateMatrix();
    group.add(verge);
  }

  // 3. Guardrail Support Posts + Roadside Speed Delineators
  const postStep = 9;
  const postRows = mobile ? 20 : 28;
  const postSpan = postRows * postStep;
  const postG = new BoxGeometry(0.11, 0.72, 0.14);
  const postM = new BasicMaterial({ name: 'Guardrail_posts', color: '#3a4553' });
  const delinG = new BoxGeometry(0.08, 0.13, 0.04);
  const delinM = new BasicMaterial({ name: 'Roadside_delineators', color: '#ffcf87' });
  ownedGeometry.push(postG, delinG); ownedMaterials.push(postM, delinM);
  const posts = new InstancedMesh(postG, postM, postRows * 2);
  const delins = new InstancedMesh(delinG, delinM, postRows * 2);
  for (let i = 0; i < postRows * 2; i++) {
    tint.setHex(i % 2 ? 0xffb86c : 0xcfe8ff);
    delins.setColorAt(i, tint);
  }
  posts.frustumCulled = delins.frustumCulled = false;
  group.add(posts, delins);

  function placePosts(travel) {
    for (let i = 0; i < postRows * 2; i++) {
      const side = i % 2 ? 1 : -1;
      const z = ((Math.floor(i / 2) * postStep - travel) % postSpan + postSpan) % postSpan - 78;
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.position.set(ROAD_CENTER + side * 8.22, 0.34, z);
      dummy.updateMatrix();
      posts.setMatrixAt(i, dummy.matrix);
      dummy.position.set(ROAD_CENTER + side * 8.05, 0.52, z);
      dummy.updateMatrix();
      delins.setMatrixAt(i, dummy.matrix);
    }
    posts.instanceMatrix.needsUpdate = delins.instanceMatrix.needsUpdate = true;
  }

  // 4. Multi-Tier Illuminated City Skyline + Rooftop Aviation Beacons
  const winTexA = createWindowTexture(0);
  const winTexB = createWindowTexture(1);
  const winTexC = createWindowTexture(2);
  ownedTextures.push(winTexA, winTexB, winTexC);

  const cityMatA = new BasicMaterial({ name: 'Distant_city_windows', color: '#d3deea', map: winTexA });
  const cityMatB = new BasicMaterial({ name: 'Midrise_city_blocks', color: '#d9cfc2', map: winTexB });
  const cityMatC = new BasicMaterial({ name: 'Skyline_tower_glass', color: '#cbdbea', map: winTexC });
  ownedMaterials.push(cityMatA, cityMatB, cityMatC);

  const boxG = new BoxGeometry(1, 1, 1);
  const steppedG = buildSteppedTower();
  const beaconG = new ConeGeometry(0.28, 0.35, 5);
  const beaconM = new BasicMaterial({ name: 'Tower_beacons', color: '#ff3b4a' });
  ownedGeometry.push(boxG, steppedG, beaconG); ownedMaterials.push(beaconM);

  const bldCountA = mobile ? 14 : 24;
  const bldCountB = mobile ? 14 : 24;
  const bldCountC = mobile ? 10 : 18;
  const bldA = new InstancedMesh(boxG, cityMatA, bldCountA);
  const bldB = new InstancedMesh(boxG, cityMatB, bldCountB);
  const bldC = new InstancedMesh(steppedG, cityMatC, bldCountC);
  const beacons = new InstancedMesh(beaconG, beaconM, bldCountC);

  // Each skyline batch streams along the road with actual travel distance,
  // wrapping one row at a time at the far/fogged edge instead of sitting static
  // (or jumping with scroll progress). Buildings keep their own identity.
  const cityA = [], cityB = [], cityC = [];
  for (let i = 0; i < bldCountA; i++) {
    const side = i % 2 ? 1 : -1;
    cityA.push({
      row: Math.floor(i / 2),
      x: ROAD_CENTER + side * (36 + hash(i * 11.7) * 14),
      y: (10 + hash(i * 5.3) * 26) / 2,
      h: 10 + hash(i * 5.3) * 26,
      w: 6 + hash(i * 3.1) * 5,
      d: 7 + hash(i * 7.9) * 6,
      rotY: 0,
      jitter: (hash(i * 17.3 + 2.1) - 0.5) * 6,
    });
  }
  for (let i = 0; i < bldCountB; i++) {
    const side = i % 2 ? -1 : 1;
    const h = 6 + hash(i * 4.7 + 19) * 15;
    cityB.push({
      row: Math.floor(i / 2),
      x: ROAD_CENTER + side * (29 + hash(i * 13.1) * 9),
      y: h / 2,
      h,
      w: 8 + hash(i * 2.9 + 11) * 7,
      d: 7 + hash(i * 6.3 + 5) * 6,
      rotY: 0,
      jitter: (hash(i * 19.1 + 7.7) - 0.5) * 6,
    });
  }
  for (let i = 0; i < bldCountC; i++) {
    const side = i % 2 ? 1 : -1;
    const h = 24 + hash(i * 8.3 + 41) * 28;
    cityC.push({
      row: Math.floor(i / 2),
      x: ROAD_CENTER + side * (50 + hash(i * 9.7) * 18),
      y: 0,
      h,
      w: 8 + hash(i * 3.7 + 23) * 6,
      d: 8 + hash(i * 6.1 + 7) * 6,
      rotY: (i % 4) * Math.PI * 0.5,
      jitter: (hash(i * 23.7 + 13.1) - 0.5) * 8,
    });
  }
  const cityGroups = [
    { defs: cityA, mesh: bldA, beacon: null, step: 24, rows: Math.ceil(bldCountA / 2), origin: 0 },
    { defs: cityB, mesh: bldB, beacon: null, step: 24, rows: Math.ceil(bldCountB / 2), origin: 0 },
    { defs: cityC, mesh: bldC, beacon: beacons, step: 30, rows: Math.ceil(bldCountC / 2), origin: 0 },
  ];
  for (const g of cityGroups) {
    g.span = g.rows * g.step;
    g.offset = Math.round(g.span * 0.52);
  }
  function placeCityGroup(g, origin) {
    const { defs, mesh, beacon, step, span, offset } = g;
    for (let i = 0; i < defs.length; i++) {
      const b = defs[i];
      const z = (((b.row * step + b.jitter - origin) % span) + span) % span - offset;
      dummy.rotation.set(0, b.rotY, 0);
      dummy.position.set(b.x, b.y, z);
      dummy.scale.set(b.w, b.h, b.d);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      if (beacon) {
        dummy.position.set(b.x, b.h + 0.35, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        beacon.setMatrixAt(i, dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (beacon) beacon.instanceMatrix.needsUpdate = true;
  }
  for (const g of cityGroups) placeCityGroup(g, 0);
  bldA.frustumCulled = bldB.frustumCulled = bldC.frustumCulled = beacons.frustumCulled = false;
  group.add(bldA, bldB, bldC, beacons);

  // 5. Shared Painted Textures & Materials for 5 Distinct Tree Species + Shrubs
  const foliageAtlas = createFoliageAtlas();
  const barkTex = createBarkTexture();
  ownedTextures.push(foliageAtlas, barkTex);

  const bark = new BasicMaterial({
    name: 'Roadside_bark',
    color: '#7d6551',
    map: barkTex,
  });
  const birchBark = new BasicMaterial({
    name: 'Birch_bark',
    color: '#ded8cc',
    map: barkTex,
  });
  const foliage = new BasicMaterial({
    name: 'Evergreen_crowns',
    color: '#ffffff',
    map: foliageAtlas,
    alphaTest: 0.36,
    side: DoubleSide,
  });
  const mixedFoliage = new BasicMaterial({
    name: 'Mixed_forest_foliage',
    color: '#ffffff',
    map: foliageAtlas,
    alphaTest: 0.36,
    side: DoubleSide,
  });
  ownedMaterials.push(bark, birchBark, foliage, mixedFoliage);

  // Species A: Japanese Pine / Conifer (preserves Roadside_bark / Evergreen_crowns alignment contract!)
  const treeCount = quality.trees || 48;
  const trunkG = buildPineTrunk();
  const crownG = buildPineTier();
  ownedGeometry.push(trunkG, crownG);
  const trunks = new InstancedMesh(trunkG, bark, treeCount);
  const crowns = new InstancedMesh(crownG, foliage, treeCount * 3);
  const treeRows = Math.ceil(treeCount / 2);
  const treeSpan = treeRows * 12;
  const lobes = [
    [0, 2.35, 0.0, 1.32],
    [0, 3.65, 0.0, 1.06],
    [0, 4.90, 0.1, 0.78],
  ];
  const pinePalette = [0x3c6e54, 0x2f5a47, 0x4a7a5c, 0x2a5140];
  for (let n = 0; n < treeCount; n++) {
    const col = pinePalette[n % pinePalette.length];
    for (let layer = 0; layer < 3; layer++) {
      tint.setHex(col);
      tint.offsetHSL(0, 0, layer * 0.045);
      crowns.setColorAt(n * 3 + layer, tint);
    }
  }
  function placeTrees(travel) {
    for (let n = 0; n < treeCount; n++) {
      const side = n % 2 ? 1 : -1;
      const scale = 0.86 + (n * 17 % 11) * 0.038;
      const z = ((Math.floor(n / 2) * 12 - travel) % treeSpan + treeSpan) % treeSpan - 85;
      // Keep trunks clear of streetlamp poles at ROAD_CENTER ± 10.8m!
      const x = ROAD_CENTER + side * (13.9 + (n % 4) * 1.45 + (hash(n * 3.1) - 0.5) * 1.5);
      dummy.rotation.set(0, n * GOLDEN, (hash(n * 9.3) - 0.5) * 0.05);
      dummy.position.set(x, 0, z);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      trunks.setMatrixAt(n, dummy.matrix);
      for (let layer = 0; layer < 3; layer++) {
        const lobe = lobes[layer];
        dummy.rotation.set(0, n * GOLDEN + layer * 0.72, 0);
        dummy.position.set(x + lobe[0] * scale, lobe[1] * scale, z + lobe[2]);
        dummy.scale.set(scale * lobe[3], scale * (1.02 + layer * 0.06), scale * lobe[3]);
        dummy.updateMatrix();
        crowns.setMatrixAt(n * 3 + layer, dummy.matrix);
      }
    }
    trunks.instanceMatrix.needsUpdate = crowns.instanceMatrix.needsUpdate = true;
  }
  trunks.frustumCulled = crowns.frustumCulled = false;
  // Off-road trees sit outside the vehicle's ±4.5m shadow frustum, so skip castShadow.
  trunks.castShadow = crowns.castShadow = false;
  group.add(trunks, crowns);

  // Species B, C, D, E: Interleaved Broadleaf Oak, Italian Cypress, Autumn Maple & Silver Birch!
  const broadleafGeo = buildBroadleaf();
  const cypressGeo = buildCypress();
  const mapleGeo = buildMaple();
  const birchGeo = buildBirch();
  const shrubGeo = buildShrub();
  ownedGeometry.push(
    broadleafGeo.trunk, broadleafGeo.foliage,
    cypressGeo.trunk, cypressGeo.foliage,
    mapleGeo.trunk, mapleGeo.foliage,
    birchGeo.trunk, birchGeo.foliage,
    shrubGeo,
  );

  const speciesDefs = [
    {
      name: 'broadleaf', geo: broadleafGeo, trunkMat: bark, step: 22, rows: mobile ? 6 : 10, offset: 88,
      xBase: 14.8, xSpread: 5.5, scaleMin: 0.85, scaleVar: 0.42,
      palette: [0x49744b, 0x3d6543, 0x5b7d4b, 0x365a3f],
    },
    {
      name: 'cypress', geo: cypressGeo, trunkMat: bark, step: 19, rows: mobile ? 7 : 12, offset: 84,
      xBase: 16.5, xSpread: 7.0, scaleMin: 0.90, scaleVar: 0.45,
      palette: [0x315c4b, 0x294f41, 0x3b6854, 0x25483b],
    },
    {
      name: 'maple', geo: mapleGeo, trunkMat: bark, step: 26, rows: mobile ? 5 : 9, offset: 86,
      xBase: 13.8, xSpread: 4.5, scaleMin: 0.86, scaleVar: 0.34,
      palette: [0xb0443a, 0xc25a34, 0x97342f, 0xcc7038],
    },
    {
      name: 'birch', geo: birchGeo, trunkMat: birchBark, step: 24, rows: mobile ? 6 : 10, offset: 90,
      xBase: 15.2, xSpread: 6.2, scaleMin: 0.88, scaleVar: 0.36,
      palette: [0x76946c, 0x8e9860, 0x65865f, 0x9d945b],
    },
  ];

  const speciesGroups = speciesDefs.map((spec, sIdx) => {
    const count = spec.rows * 2;
    const tMesh = new InstancedMesh(spec.geo.trunk, spec.trunkMat, count);
    const fMesh = new InstancedMesh(spec.geo.foliage, mixedFoliage, count);
    for (let i = 0; i < count; i++) {
      tint.setHex(spec.palette[i % spec.palette.length]);
      fMesh.setColorAt(i, tint);
    }
    tMesh.frustumCulled = fMesh.frustumCulled = false;
    group.add(tMesh, fMesh);
    const span = spec.rows * spec.step;
    const place = travel => {
      for (let i = 0; i < count; i++) {
        const side = i % 2 ? 1 : -1;
        const seed = sIdx * 97 + i * 13;
        const jitterZ = (hash(seed + 1) - 0.5) * spec.step * 0.42;
        const z = ((Math.floor(i / 2) * spec.step - travel) % span + span) % span - spec.offset + jitterZ;
        const x = ROAD_CENTER + side * (spec.xBase + hash(seed + 2) * spec.xSpread);
        const sc = spec.scaleMin + hash(seed + 3) * spec.scaleVar;
        const yaw = hash(seed + 4) * TAU;
        dummy.position.set(x, 0, z);
        dummy.rotation.set(0, yaw, (hash(seed + 5) - 0.5) * 0.06);
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        tMesh.setMatrixAt(i, dummy.matrix);
        fMesh.setMatrixAt(i, dummy.matrix);
      }
      tMesh.instanceMatrix.needsUpdate = fMesh.instanceMatrix.needsUpdate = true;
    };
    return { ...spec, count, span, tMesh, fMesh, place, origin: 0 };
  });

  // Understory roadside shrubs & low ornamental hedging tucked behind guardrails
  const shrubStep = 9.5;
  const shrubRows = mobile ? 14 : 22;
  const shrubSpan = shrubRows * shrubStep;
  const shrubs = new InstancedMesh(shrubGeo, mixedFoliage, shrubRows * 2);
  const shrubPalette = [0x34573d, 0x416343, 0x2c4937, 0x526e44, 0x844538];
  for (let i = 0; i < shrubs.count; i++) {
    tint.setHex(i % 9 === 0 ? shrubPalette[4] : shrubPalette[i % 4]);
    shrubs.setColorAt(i, tint);
  }
  shrubs.frustumCulled = false;
  group.add(shrubs);
  function placeShrubs(travel) {
    for (let i = 0; i < shrubs.count; i++) {
      const side = i % 2 ? 1 : -1;
      const z = ((Math.floor(i / 2) * shrubStep - travel) % shrubSpan + shrubSpan) % shrubSpan - 82;
      // Sit neatly along the verge behind guardrail posts and around outer tree trunks
      const x = ROAD_CENTER + side * (i % 3 === 0 ? 12.1 + hash(i) * 1.1 : 9.45 + hash(i * 3) * 0.7);
      const sc = 0.72 + hash(i * 5.7) * 0.68;
      dummy.position.set(x, -0.04, z);
      dummy.rotation.set(0, hash(i * 7.3) * TAU, 0);
      dummy.scale.set(sc * 1.25, sc * 0.92, sc * 1.15);
      dummy.updateMatrix();
      shrubs.setMatrixAt(i, dummy.matrix);
    }
    shrubs.instanceMatrix.needsUpdate = true;
  }

  // 6. Streetlamp Road Light Pools
  const poolTexture = canvasTexture(128, 128, c => {
    const g = c.createRadialGradient(64, 64, 1, 64, 64, 62);
    g.addColorStop(0, 'rgba(255,227,181,.27)');
    g.addColorStop(0.35, 'rgba(230,192,133,.11)');
    g.addColorStop(1, 'rgba(255,220,160,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  ownedTextures.push(poolTexture);
  const poolMat = new BasicMaterial({ name: 'Streetlamp_road_light_pools', map: poolTexture, transparent: true, depthWrite: false, opacity: 0.60 });
  const poolG = new PlaneGeometry(1, 1);
  ownedGeometry.push(poolG); ownedMaterials.push(poolMat);
  const pools = new InstancedMesh(poolG, poolMat, mobile ? 20 : 28);
  pools.frustumCulled = false;
  group.add(pools);

  function placePools(travel) {
    const rows = pools.count / 2, span = rows * 27;
    for (let n = 0; n < pools.count; n++) {
      const z = ((Math.floor(n / 2) * 27 - travel) % span + span) % span - 70;
      dummy.position.set(ROAD_CENTER + (n % 2 ? 1 : -1) * 7.7, 0.008, z);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(6.3, 11, 1);
      dummy.updateMatrix();
      pools.setMatrixAt(n, dummy.matrix);
    }
    pools.instanceMatrix.needsUpdate = true;
  }

  // 7. Soft Contact Shadow Under Vehicle
  const shadowTexture = canvasTexture(128, 256, c => {
    function falloff(x, y, rx, ry, alpha) {
      c.save(); c.translate(x, y); c.scale(rx, ry);
      const g = c.createRadialGradient(0, 0, 0.35, 0, 0, 1);
      g.addColorStop(0, 'rgba(0,0,0,' + alpha + ')');
      g.addColorStop(0.68, 'rgba(0,0,0,' + alpha * 0.53 + ')');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
    }
    falloff(64, 128, 60, 118, 0.85);
    for (const x of [20, 108]) for (const y of [56, 198]) falloff(x, y, 18, 29, 0.78);
  });
  ownedTextures.push(shadowTexture);
  const shadowMat = new BasicMaterial({ name: 'Soft_contact_shadow', map: shadowTexture, transparent: true, depthWrite: false, opacity: 0.75 });
  const sg = new PlaneGeometry(1, 1);
  ownedGeometry.push(sg); ownedMaterials.push(shadowMat);
  const shadow = new Mesh(sg, shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.013;
  group.add(shadow);

  let treeOrigin = 0, poolOrigin = 0, postOrigin = 0, shrubOrigin = 0;
  placeTrees(treeOrigin);
  placePools(poolOrigin);
  placePosts(postOrigin);
  placeShrubs(shrubOrigin);
  for (const sp of speciesGroups) sp.place(sp.origin);

  const totalSpeciesTrees = treeCount + speciesGroups.reduce((sum, s) => sum + s.count, 0);

  return {
    group,
    stats: {
      treeCount,
      totalTreeInstances: totalSpeciesTrees,
      treeSpecies: 5,
      shrubCount: shrubs.count,
      treeDrawCalls: 2 + speciesGroups.length * 2 + 1,
      lightPoolCount: pools.count,
      realTimeReflection: false,
    },
    update(action, { travel = 0, carX = 0 } = {}) {
      shadow.position.x = carX;
      shadow.position.z = action.distance;
      shadow.scale.set(2.68, 4.98, 1);
      shadowMat.opacity = (mobile ? 0.84 : 0.59) * (action.visible ? 1 : 0);

      // Slide every batch smoothly as a unit; rewrite instance buffers only at row boundaries.
      const nextTrees = Math.ceil(travel / 12) * 12;
      const nextPools = Math.ceil(travel / 27) * 27;
      const nextPosts = Math.ceil(travel / postStep) * postStep;
      const nextShrubs = Math.ceil(travel / shrubStep) * shrubStep;
      if (nextTrees !== treeOrigin) { treeOrigin = nextTrees; placeTrees(treeOrigin); }
      if (nextPools !== poolOrigin) { poolOrigin = nextPools; placePools(poolOrigin); }
      if (nextPosts !== postOrigin) { postOrigin = nextPosts; placePosts(postOrigin); }
      if (nextShrubs !== shrubOrigin) { shrubOrigin = nextShrubs; placeShrubs(shrubOrigin); }

      trunks.position.z = crowns.position.z = treeOrigin - travel;
      pools.position.z = poolOrigin - travel;
      posts.position.z = delins.position.z = postOrigin - travel;
      shrubs.position.z = shrubOrigin - travel;
      vergeTex.offset.y = -travel * 0.068;

      for (const sp of speciesGroups) {
        const nextOrigin = Math.ceil(travel / sp.step) * sp.step;
        if (nextOrigin !== sp.origin) { sp.origin = nextOrigin; sp.place(sp.origin); }
        sp.tMesh.position.z = sp.fMesh.position.z = sp.origin - travel;
      }

      // Stream the skyline with the same road travel as the trees/lamps.
      for (const g of cityGroups) {
        const nextOrigin = Math.ceil(travel / g.step) * g.step;
        if (nextOrigin !== g.origin) {
          g.origin = nextOrigin;
          placeCityGroup(g, g.origin);
        }
        g.mesh.position.z = g.origin - travel;
        if (g.beacon) g.beacon.position.z = g.origin - travel;
      }
    },
    dispose() {
      for (const g of ownedGeometry) g.dispose();
      for (const m of ownedMaterials) m.dispose();
      for (const t of ownedTextures) t.dispose();
    },
  };
}
