/**
 * Locally authored, stylized Jesko Absolut with a road-car LHD cockpit.
 * Long-tail shell, wraparound canopy, twin stabilising fins, no GT rear wing.
 * This is procedural fan art, not a scanned or licensed factory mesh.
 * Metres, forward +Z, Left-Hand Drive at +X.
 */
import {
  zt as Group, xe as Mesh, Rn as BoxGeometry, To as CylinderGeometry,
  Ut as BufferGeometry, St as Float32BufferAttribute, Kc as RingGeometry,
  Pt as MeshStandardMaterial, dn as MeshPhysicalMaterial,
  Oa as CanvasTexture, et as SRGBColorSpace, z as Vector3,
  d4 as CatmullRomCurve3, lt as DoubleSide,
} from './vendor/three.js';
import { extrudePolygon, batchStatic } from './geometry-utils.js';

export const VEHICLE_ID = 'koenigsegg-jesko-absolut';
export const CABIN_LABEL = 'JESKO ABSOLUT · COCKPIT POV';

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = x => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };

function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const tx = new CanvasTexture(canvas);
  tx.colorSpace = SRGBColorSpace;
  tx.anisotropy = 4;
  return tx;
}

function roundedBox(width, height, depth, radius) {
  const half = [width / 2, height / 2, depth / 2];
  radius = Math.min(radius, ...half.map(x => x * 0.92));
  const g = new BoxGeometry(2, 2, 2, 4, 4, 4);
  const p = g.attributes.position;
  const n = g.attributes.normal;
  const v = new Vector3(), core = new Vector3(), normal = new Vector3();
  const map = (x, axis) => {
    const a = Math.abs(x);
    const d = a > 0.8 ? half[axis] : a > 0.4 ? half[axis] - radius * 0.3 : half[axis] - radius;
    return Math.sign(x) * d;
  };
  for (let i = 0; i < p.count; i++) {
    v.set(map(p.getX(i), 0), map(p.getY(i), 1), map(p.getZ(i), 2));
    core.set(...half.map((h, ax) => Math.max(-h + radius, Math.min(h - radius, v.getComponent(ax)))));
    normal.copy(v).sub(core).normalize();
    v.copy(core).addScaledVector(normal, radius);
    p.setXYZ(i, v.x, v.y, v.z);
    n.setXYZ(i, normal.x, normal.y, normal.z);
  }
  return g;
}

function latheX(profile, segments = 56) {
  const p = [], uv = [], idx = [];
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * TAU;
    profile.forEach(([x, r], j) => {
      p.push(x, Math.cos(a) * r, Math.sin(a) * r);
      uv.push(i / segments, j / (profile.length - 1));
    });
  }
  const stride = profile.length;
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < stride - 1; j++) {
      const a = i * stride + j, b = a + stride;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function ringX(radius, tube = 0.012, segments = 48) {
  const profile = [];
  for (let j = 0; j <= 10; j++) {
    const a = (j / 10) * TAU;
    profile.push([Math.sin(a) * tube, radius + Math.cos(a) * tube]);
  }
  return latheX(profile, segments);
}

function sweepTube(curve, tubularSegs = 64, radius = 0.014, radialSegs = 12, closed = true) {
  const frames = curve.computeFrenetFrames(tubularSegs, closed);
  const pos = [], uv = [], idx = [];
  const P = new Vector3(), N = new Vector3(), B = new Vector3(), vertex = new Vector3();
  for (let i = 0; i <= tubularSegs; i++) {
    curve.getPointAt(i / tubularSegs, P);
    N.copy(frames.normals[i]);
    B.copy(frames.binormals[i]);
    for (let j = 0; j <= radialSegs; j++) {
      const v = (j / radialSegs) * TAU;
      const sin = Math.sin(v), cos = -Math.cos(v);
      vertex.x = P.x + radius * (cos * N.x + sin * B.x);
      vertex.y = P.y + radius * (cos * N.y + sin * B.y);
      vertex.z = P.z + radius * (cos * N.z + sin * B.z);
      pos.push(vertex.x, vertex.y, vertex.z);
      uv.push(i / tubularSegs, j / radialSegs);
    }
  }
  const stride = radialSegs + 1;
  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j, b = a + stride;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function loftStations(stations, zSamples = 48, uSamples = 22) {
  const curves = [];
  for (let u = 0; u <= uSamples; u++) {
    const pts = stations.map(st => {
      const [z, pts2d] = st;
      const f = (u / uSamples) * (pts2d.length - 1);
      const i = Math.min(pts2d.length - 2, Math.floor(f));
      const t = f - i;
      const x = pts2d[i][0] + (pts2d[i + 1][0] - pts2d[i][0]) * t;
      const y = pts2d[i][1] + (pts2d[i + 1][1] - pts2d[i][1]) * t;
      return new Vector3(x, y, z);
    });
    curves.push(new CatmullRomCurve3(pts, false, 'centripetal', 0.5));
  }
  const positions = [], uvs = [], indices = [];
  for (let i = 0; i <= zSamples; i++) {
    const v = i / zSamples;
    for (let u = 0; u <= uSamples; u++) {
      const pt = curves[u].getPoint(v);
      positions.push(pt.x, pt.y, pt.z);
      uvs.push(u / uSamples, v);
    }
  }
  const stride = uSamples + 1;
  for (let i = 0; i < zSamples; i++) {
    for (let j = 0; j < uSamples; j++) {
      const a = i * stride + j, b = a + stride;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

// Extended boat-tail, pinched waist and broader front shoulders than the old CCGT.
function buildJeskoFuselage(zSegs = 100, uSegs = 40) {
  const zKeys = [
    { z: -2.54, w: 0.79, yBot: 0.25, yWaist: 0.58, yPeak: 0.72, yCenter: 0.72, cabin: 0 },
    { z: -2.12, w: 0.94, yBot: 0.19, yWaist: 0.64, yPeak: 0.80, yCenter: 0.77, cabin: 0 },
    { z: -1.33, w: 1.02, yBot: 0.16, yWaist: 0.66, yPeak: 0.88, yCenter: 0.80, cabin: 0.08 },
    { z: -0.78, w: 0.96, yBot: 0.14, yWaist: 0.60, yPeak: 0.84, yCenter: 0.78, cabin: 0.80 },
    { z: -0.25, w: 0.87, yBot: 0.14, yWaist: 0.54, yPeak: 0.76, yCenter: 0.70, cabin: 1.0 },
    { z:  0.42, w: 0.88, yBot: 0.14, yWaist: 0.54, yPeak: 0.73, yCenter: 0.68, cabin: 1.0 },
    { z:  0.96, w: 0.99, yBot: 0.15, yWaist: 0.58, yPeak: 0.76, yCenter: 0.60, cabin: 0.25 },
    { z:  1.33, w: 1.01, yBot: 0.15, yWaist: 0.58, yPeak: 0.75, yCenter: 0.53, cabin: 0 },
    { z:  1.76, w: 0.97, yBot: 0.14, yWaist: 0.46, yPeak: 0.60, yCenter: 0.42, cabin: 0 },
    { z:  2.10, w: 0.84, yBot: 0.13, yWaist: 0.31, yPeak: 0.39, yCenter: 0.28, cabin: 0 },
    { z:  2.32, w: 0.66, yBot: 0.13, yWaist: 0.19, yPeak: 0.23, yCenter: 0.20, cabin: 0 },
  ];

  function sampleZ(z) {
    let sampled;
    if (z <= zKeys[0].z) sampled = { ...zKeys[0] };
    else if (z >= zKeys[zKeys.length - 1].z) sampled = { ...zKeys[zKeys.length - 1] };
    else {
      for (let i = 0; i < zKeys.length - 1; i++) {
        const a = zKeys[i], b = zKeys[i + 1];
        if (z >= a.z && z <= b.z) {
          const span = b.z - a.z;
          const t = (z - a.z) / span;
          const t2 = t * t, t3 = t2 * t;
          const h00 = 2 * t3 - 3 * t2 + 1;
          const h10 = t3 - 2 * t2 + t;
          const h01 = -2 * t3 + 3 * t2;
          const h11 = t3 - t2;
          const value = key => {
            const previous = zKeys[Math.max(0, i - 1)];
            const next = zKeys[Math.min(zKeys.length - 1, i + 2)];
            const slopeA = i === 0
              ? (b[key] - a[key]) / span
              : (b[key] - previous[key]) / (b.z - previous.z);
            const slopeB = i + 1 === zKeys.length - 1
              ? (b[key] - a[key]) / span
              : (next[key] - a[key]) / (next.z - a.z);
            return h00 * a[key] + h10 * span * slopeA + h01 * b[key] + h11 * span * slopeB;
          };
          sampled = {
            z,
            w: value('w'),
            yBot: value('yBot'),
            yWaist: value('yWaist'),
            yPeak: value('yPeak'),
            yCenter: value('yCenter'),
            cabin: value('cabin'),
          };
          break;
        }
      }
    }
    sampled ||= { ...zKeys[0] };
    return sampled;
  }

  const positions = [], uvs = [], indices = [];
  for (let iz = 0; iz <= zSegs; iz++) {
    const vz = iz / zSegs;
    const z = lerp(-2.54, 2.32, vz);
    const k = sampleZ(z);
    // An analytic arch boundary, rather than deleting whole grid cells (stair steps).
    let archFloor=k.yBot;
    for(const [axle,radius] of [[1.33,.368],[-1.33,.388]]) {
      const dz=z-axle;
      if(Math.abs(dz)<radius)archFloor=Math.max(archFloor,.355+Math.sqrt(radius*radius-dz*dz)+.010);
    }
    const shoulder=Math.max(k.yWaist,archFloor+.016),crown=Math.max(k.yPeak,archFloor+.025);
    for (let iu = 0; iu <= uSegs; iu++) {
      // u goes from -1 (left sill) over the top (0 = spine) to +1 (right sill)
      const s = (iu / uSegs) * 2 - 1;
      const absS = Math.abs(s);
      const sign = s < 0 ? -1 : 1;

      let x, y;
      if (absS > 0.72) {
        // Sidewall curve (from sill yBot at absS=1 up to fender shoulder yWaist at absS=0.72)
        const t = (1 - absS) / 0.28; // 0 bottom sill -> 1 upper shoulder
        const bulge = Math.sin(t * Math.PI) * 0.045;
        x = sign * (k.w * lerp(0.92, 0.98, smooth(t)) + bulge);
        y = lerp(archFloor, shoulder, smooth(t));
      } else if (absS > 0.42) {
        // Fender arch crown (from shoulder 0.72 up to fender peak 0.42)
        const t = (0.72 - absS) / 0.30;
        const eased = smooth(t);
        x = sign * lerp(k.w * 0.98, k.w * 0.80, t);
        y = lerp(shoulder, crown, eased);
      } else {
        // Deck / Hood / Cockpit opening (from fender peak 0.42 across center 0)
        const t = absS / 0.42; // 0 center -> 1 inner fender ridge
        x = sign * (k.w * 0.80 * t);
        // Open cockpit tub drops inside the canopy zone so interior is clear!
        const tubDrop = k.cabin * (1 - t * t) * 0.36;
        // Sculpted central hood channel.
        const hoodDip = z > 1.05 && z < 1.95 ? (1 - t * t) * 0.045 * Math.sin(((z - 1.05) / 0.90) * Math.PI) : 0;
        y = lerp(k.yCenter - tubDrop - hoodDip, crown, smooth(t));
      }

      positions.push(x, y, z);
      uvs.push(iu / uSegs, vz);
    }
  }

  const stride = uSegs + 1;
  for (let i = 0; i < zSegs; i++) {
    for (let j = 0; j < uSegs; j++) {
      const a = i * stride + j, b = a + stride;
      const zMid = (positions[a * 3 + 2] + positions[b * 3 + 2]) * 0.5;
      const sMid = ((j + 0.5) / uSegs) * 2 - 1;
      // Genuine opening in the top shell for the cockpit glass and interior.
      const cockpitOpening = zMid > -0.76 && zMid < 0.62 && Math.abs(sMid) < 0.46;
      if (cockpitOpening) continue;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

// Slim swept spokes, not the CCGT's broad telephone-dial stars.
function buildJeskoSpokeGeo(rIn = 0.056, rOut = 0.232, thickness = 0.014) {
  const g = extrudePolygon([
    [-0.012, rIn], [0.014, rIn], [0.027, rOut * 0.72],
    [0.039, rOut], [0.013, rOut], [-0.006, rOut * 0.72],
  ], thickness);
  g.rotateY(Math.PI / 2);
  return g;
}

function buildAirfoil(span = 1.92, chord = 0.34, thickness = 0.036, sweepBack = 0.04) {
  const segsX = 28, segsC = 14;
  const positions = [], uvs = [], indices = [];
  for (let ix = 0; ix <= segsX; ix++) {
    const ux = ix / segsX;
    const x = (ux - 0.5) * span;
    const curveSweep = Math.pow(Math.abs(ux - 0.5) * 2, 1.8) * sweepBack;
    for (let ic = 0; ic <= segsC; ic++) {
      const a = (ic / segsC) * TAU;
      const zNorm = 0.5 - 0.5 * Math.cos(a);
      const camber = Math.sin(zNorm * Math.PI) * thickness * 0.4;
      const halfT = Math.sin(zNorm * Math.PI) * thickness * (1 - zNorm * 0.35);
      const y = ic < segsC / 2 ? camber + halfT : camber - halfT * 0.6;
      const z = (0.5 - zNorm) * chord - curveSweep;
      positions.push(x, y, z);
      uvs.push(ux, ic / segsC);
    }
  }
  const stride = segsC + 1;
  for (let ix = 0; ix < segsX; ix++) {
    for (let ic = 0; ic < segsC; ic++) {
      const a = ix * stride + ic, b = a + stride;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function createCarbonTexture() {
  return canvasTexture(128, 128, c => {
    c.fillStyle = '#0c0e13';
    c.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 8) {
      for (let x = 0; x < 128; x += 8) {
        c.fillStyle = ((x + y) / 8) % 2 === 0 ? '#181d25' : '#101319';
        c.fillRect(x, y, 6, 4);
        c.fillStyle = '#222833';
        c.fillRect(x + 2, y + 4, 4, 4);
      }
    }
  });
}

function createGhostEmblem() {
  return canvasTexture(256, 256, c => {
    c.fillStyle = '#12161e';
    c.beginPath();
    c.moveTo(128, 16); c.lineTo(222, 62); c.lineTo(202, 188); c.lineTo(128, 240); c.lineTo(54, 188); c.lineTo(34, 62); c.closePath();
    c.fill();
    c.strokeStyle = '#d4af37'; c.lineWidth = 8; c.stroke();
    c.fillStyle = '#e5edf7';
    c.beginPath(); c.arc(128, 118, 44, Math.PI, 0); c.lineTo(172, 186); c.lineTo(150, 166); c.lineTo(128, 188); c.lineTo(106, 166); c.lineTo(84, 186); c.closePath(); c.fill();
    c.fillStyle = '#12161e';
    c.beginPath(); c.arc(112, 118, 7, 0, TAU); c.arc(144, 118, 7, 0, TAU); c.fill();
  });
}

function createJeskoDecalTexture() {
  return canvasTexture(256, 96, c => {
    c.fillStyle = '#090d12'; c.fillRect(0, 0, 256, 96);
    c.textAlign = 'center'; c.fillStyle = '#dce8ee';
    c.font = 'italic 500 38px sans-serif'; c.fillText('Jesko', 128, 43);
    c.font = '500 15px sans-serif'; c.fillStyle = '#8ee4cd'; c.fillText('A B S O L U T', 128, 75);
  });
}

function createClusterTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const tx = new CanvasTexture(canvas);
  tx.colorSpace = SRGBColorSpace;
  let lastTime = -1;

  function update(speedKmh = 0, rpm = 900, gear = 1, now = 0) {
    if (now - lastTime < 0.06 && lastTime >= 0) return;
    lastTime = now;
    ctx.fillStyle = '#06090f';
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = 'rgba(118, 230, 204, 0.55)';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 492, 236);

    const cx = 256, cy = 148, r = 90;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 0.85, Math.PI * 2.15); ctx.stroke();

    const revFrac = clamp((rpm - 650) / 8500, 0.03, 1);
    const grad = ctx.createLinearGradient(cx - r, 0, cx + r, 0);
    grad.addColorStop(0, '#e2e8f0'); grad.addColorStop(0.65, '#f59e0b'); grad.addColorStop(1, '#ef4444');
    ctx.strokeStyle = grad;
    ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 0.85, Math.PI * (0.85 + revFrac * 1.3)); ctx.stroke();

    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f8fafc'; ctx.font = '700 66px monospace';
    ctx.fillText(String(Math.round(speedKmh)).padStart(3, '0'), cx, 134);
    ctx.fillStyle = '#cbd5e1'; ctx.font = '600 15px monospace';
    ctx.fillText('KM/H · JESKO', cx, 174);
    ctx.fillStyle = '#8ee4cd'; ctx.font = '700 22px monospace';
    ctx.fillText(`G${gear} · ABSOLUT`, cx, 212);

    ctx.textAlign = 'left'; ctx.fillStyle = '#94a3b8'; ctx.font = '600 13px monospace';
    ctx.fillText('V8 TWIN TURBO', 26, 44);
    ctx.fillText('5.0 L / LST', 26, 68);
    ctx.fillText('LOW DRAG', 26, 212);
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.round(rpm)} RPM`, 486, 44);
    ctx.fillText('OIL 96°C', 486, 68);
    ctx.fillText('NOVA / VMAX', 486, 212);
    tx.needsUpdate = true;
  }
  update(0, 900, 1, 0);
  return { texture: tx, update };
}

export function createKoenigsegg({ mobile = false } = {}) {
  const root = new Group();
  root.name = 'Nova_Koenigsegg_Jesko_Absolut';
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  const wheels = [];
  let partCount = 0;

  const carbonTex = createCarbonTexture(); carbonTex.repeat.set(10, 10); carbonTex.wrapS = carbonTex.wrapT = 1000;
  textures.add(carbonTex);
  const emblemTex = createGhostEmblem(); textures.add(emblemTex);
  const jeskoTex = createJeskoDecalTexture(); textures.add(jeskoTex);
  const cluster = createClusterTexture(); textures.add(cluster.texture);

  const mat = (name, color, roughness, metalness, extra = {}, physical = true) => {
    const Type = physical ? MeshPhysicalMaterial : MeshStandardMaterial;
    const m = new Type({ name, color, roughness, metalness, envMapIntensity: 1.55, ...extra });
    materials.add(m);
    return m;
  };

  // Pearl silver, exposed carbon and quiet mint pinstriping.
  const bodyPaint = mat('Jesko_Absolut_Pearl_Silver', '#bbc6ca', 0.22, 0.58, { clearcoat: 1, clearcoatRoughness: 0.12 });
  const rearPaint = bodyPaint;
  const carbon = mat('Exposed_Twill_Carbon', '#15181e', 0.28, 0.35, { map: carbonTex, clearcoat: 0.75, clearcoatRoughness: 0.16 });
  const matteBlack = mat('Intake_Grid_Black', '#0b0d11', 0.90, 0.05, {}, false);
  const accent = mat('Absolut_Mint_Accent', '#8ee4cd', 0.24, 0.35, { clearcoat: 0.8 });
  const forgedAlloy = mat('Aircore_Forged_Wheel', '#94a1ab', 0.27, 0.72, { envMapIntensity: 1.3 });
  const caliperPaint = mat('Mint_Ceramic_Caliper', '#8ee4cd', 0.25, 0.5, { clearcoat: 0.8 });
  const tyreRubber = mat('Pirelli_Trofeo_RS', '#121418', 0.94, 0.02, {}, false);
  const brakeCeramic = mat('Drilled_Steel_Rotor', '#3b424d', 0.40, 0.65, {}, false);
  const glass = mat('Wrap_Canopy_Glass', '#0f1c28', 0.05, 0.18, { transparent: true, opacity: 0.64, depthWrite: false, clearcoat: 1, clearcoatRoughness: 0.04, side: DoubleSide });
  const drlLamp = mat('Jesko_Blade_LED', '#f8fafc', 0.08, 0.1, { emissive: '#e0f2fe', emissiveIntensity: 2.2 }, false);
  const tailLed = mat('Jesko_Rear_Tail_LED', '#ff1a35', 0.12, 0.1, { emissive: '#ff122a', emissiveIntensity: 3.4 }, false);
  const alcantara = mat('Cockpit_Alcantara', '#161a20', 0.92, 0.02, {}, false);
  const leather = mat('Cockpit_Trim', '#21262f', 0.65, 0.05);
  const clusterMat = new MeshStandardMaterial({ name: 'SmartCluster_Display', map: cluster.texture, emissiveMap: cluster.texture, emissive: '#ffffff', emissiveIntensity: 0.9 });
  materials.add(clusterMat);
  const emblemMat = new MeshStandardMaterial({ name: 'Ghost_Badge', map: emblemTex, transparent: true, roughness: 0.25, metalness: 0.6 });
  materials.add(emblemMat);
  const decalMat = new MeshStandardMaterial({ name: 'Jesko_Absolut_Rear_Script', map: jeskoTex, roughness: 0.4 });
  materials.add(decalMat);
  const centerTexture=canvasTexture(256,512,c=>{
    c.fillStyle='#071016';c.fillRect(0,0,256,512);c.textAlign='center';
    c.fillStyle='#c9e3e1';c.font='500 21px sans-serif';c.fillText('JESKO ABSOLUT',128,46);
    c.strokeStyle='#73bfae';c.lineWidth=2;c.beginPath();c.arc(128,158,62,0,TAU);c.stroke();
    c.font='600 31px monospace';c.fillText('DRIVE',128,167);c.font='14px monospace';c.fillText('NOVA / MIDNIGHT',128,245);
    for(let i=0;i<4;i++){c.fillStyle='#162c34';c.fillRect(20,280+i*47,216,35);c.fillStyle='#bbd2d5';c.fillText(['NAVIGATION','CLIMATE / 21°C','LOW DRAG','SETTINGS'][i],128,303+i*47);}
  });textures.add(centerTexture);
  const centerDisplay=new MeshStandardMaterial({name:'Jesko_SmartCenter_UI',map:centerTexture,emissiveMap:centerTexture,emissive:'#fff',emissiveIntensity:.6,roughness:.4});materials.add(centerDisplay);

  const add = (name, geo, m, pos = [0, 0, 0], rot = [0, 0, 0], parent = root) => {
    geometries.add(geo);
    const mesh = new Mesh(geo, m);
    mesh.name = name;
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    mesh.castShadow = !m.transparent;
    mesh.receiveShadow = true;
    parent.add(mesh);
    partCount++;
    return mesh;
  };
  const box = (name, size, m, pos, r = 0, parent = root, rot) =>
    add(name, r ? roundedBox(...size, r) : new BoxGeometry(...size), m, pos, rot, parent);
  const cyl = (name, r, len, m, pos, axis = 'y', parent = root, segs = mobile ? 20 : 32, rTop = r) => {
    const mesh = add(name, new CylinderGeometry(rTop, r, len, segs), m, pos, [0, 0, 0], parent);
    if (axis === 'x') mesh.rotation.z = Math.PI / 2;
    if (axis === 'z') mesh.rotation.x = Math.PI / 2;
    return mesh;
  };

  const bodyGroup = new Group(); bodyGroup.name = 'Jesko_Longtail_Body'; root.add(bodyGroup);

  add('Jesko_longtail_fuselage', buildJeskoFuselage(mobile ? 64 : 100, mobile ? 28 : 40), bodyPaint, [0, 0, 0], [0, 0, 0], bodyGroup);
  // Close the rear shell with the actual tapered body cross-section, not an open black end.
  add('Absolut_tapered_tail_closure', extrudePolygon([
    [-0.72, 0.22], [-0.77, 0.30], [-0.77, 0.52], [-0.66, 0.62],
    [-0.43, 0.69], [0, 0.70], [0.43, 0.69], [0.66, 0.62],
    [0.77, 0.52], [0.77, 0.30], [0.72, 0.22],
  ], 0.024), rearPaint, [0, 0.02, -2.54], [0, 0, 0], bodyGroup);
  // Dark carbon inner fender tubs (tucked inside at x = ±0.61 so wheel well looks deep & hollow!)
  box('Inner_chassis_core', [1.10, 0.20, 3.34], matteBlack, [0, 0.27, 0.02], 0.02, bodyGroup);

  // Low contoured Carbon Front Splitter (built horizontally in XZ using extrudePolygon extruded upward in Y!)
  const splitterGeo = extrudePolygon([
    [-0.90, -1.78], [-0.99, -2.02], [-0.82, -2.26], [-0.42, -2.42],
    [0.42, -2.42], [0.82, -2.26], [0.99, -2.02], [0.90, -1.78],
  ], 0.024);
  // extrudePolygon extrudes along +Z from shapes in XY. Rotate X by -PI/2 maps shape (x, y) -> (x, -y) in XZ!
  add('Jesko_carbon_splitter', splitterGeo, carbon, [0, 0.115, 0], [-Math.PI / 2, 0, 0], bodyGroup);
  add('Low_drag_front_cooling_mouth',extrudePolygon([
    [-.62,.145],[-.54,.225],[0,.245],[.54,.225],[.62,.145],
  ],.014),matteBlack,[0,0,2.335],[0,0,0],bodyGroup);
  box('Carbon_undertray', [1.72, 0.035, 4.52], carbon, [0, 0.125, -0.19], 0.012, bodyGroup);

  for (const side of [-1, 1]) {
    // Slim splitter edge winglets & front bumper brake ducts
    box('Front_splitter_winglet', [0.018, 0.055, 0.25], carbon, [side * 0.96, 0.145, 2.08], 0.006, bodyGroup, [0.04, side * 0.06, 0]);
    box('Front_brake_duct', [0.18, 0.045, 0.055], matteBlack, [side * 0.58, 0.205, 2.13], 0.012, bodyGroup, [0, side * 0.12, 0]);
    // Narrow carbon arch blade, tucked below the front fender rather than spanning the wheel.
    box('Front_wheel_arch_fin', [0.025, 0.13, 0.25], carbon, [side * 0.99, 0.17, 0.91], 0.008, bodyGroup, [0.04, side * 0.08, 0]);
    box('Carbon_side_skirt', [0.10, 0.045, 1.88], carbon, [side * 0.93, 0.135, -0.02], 0.012, bodyGroup);
    box('Mint_skirt_pinstripe', [0.008, 0.009, 1.84], accent, [side * 0.985, 0.16, -0.02], 0.002, bodyGroup);
    // Large sculpted negative-space radiator mouth behind the door.
    const scoopOpening = extrudePolygon([
      [0.92, 0.29], [1.02, 0.62], [0.63, 0.68], [0.28, 0.38], [0.41, 0.28],
    ], 0.014);
    add('Jesko_sculpted_side_intake', scoopOpening, matteBlack,
      [side * 0.955, 0, 0], [0, Math.PI / 2, 0], bodyGroup);
    for (let l = 0; l < 4; l++) {
      box('Side_scoop_louvre', [0.012, 0.010, 0.27], forgedAlloy,
        [side * 0.972, 0.355 + l * 0.048, -0.60], 0.003, bodyGroup, [0, side * 0.10, 0]);
    }
    // Open half-round wheel arches expose the tyre and a subtle rolled silver edge.
    for (const [wz, radius] of [[1.33, 0.365], [-1.33, 0.385]]) {
      const archPoints = [];
      for (let step = 0; step <= 20; step++) {
        const angle = (step / 20) * Math.PI;
        archPoints.push(new Vector3(side * (0.985-.10*Math.sin(angle)), 0.355 + Math.sin(angle) * radius-.008,
          wz + Math.cos(angle) * radius));
      }
      const archCurve = new CatmullRomCurve3(archPoints, false, 'centripetal', 0.5);
      add('Recessed_carbon_arch_liner', sweepTube(archCurve, 48, 0.008, 8, false), carbon,
        [0, 0, 0], [0, 0, 0], bodyGroup);
    }
    // Low-drag Absolut has fewer, flush fender vents, no GT canards.
    for (let g = 0; g < 3; g++) {
      box('Fender_extractor_louvre', [0.15, 0.012, 0.036], matteBlack, [side * 0.76, 0.715 - g * 0.010, 1.12 + g * 0.078], 0.004, bodyGroup, [-0.22, 0, 0]);
    }
    // Sleek Silver Aero Mirrors
    box('Side_mirror_stalk', [0.13, 0.016, 0.034], bodyPaint, [side * 0.84, 0.74, 0.68], 0.005, bodyGroup, [0, 0, side * 0.22]);
    box('Side_mirror_pod', [0.12, 0.064, 0.095], bodyPaint, [side * 0.92, 0.77, 0.66], 0.025, bodyGroup, [0, side * 0.24, 0]);
  }

  // Subtle central hood recess & Koenigsegg nose crest
  box('Center_hood_vent', [0.20, 0.012, 0.12], matteBlack, [0, 0.46, 1.82], 0.005, bodyGroup, [0.14, 0, 0]);
  for (const side of [-1, 1]) {
    box('Nose_NACA_duct', [0.08, 0.016, 0.12], matteBlack, [side * 0.16, 0.43, 1.82], 0.005, bodyGroup, [0.25, 0, 0]);
  }
  add('Koenigsegg_nose_badge', new BoxGeometry(0.075, 0.095, 0.004), emblemMat, [0, 0.385, 2.02], [-1.18, 0, 0], bodyGroup);
  // A continuous scuttle closes the gap between bonnet and windscreen.
  add('Sculpted_windscreen_scuttle',loftStations([
    [.63,[[-.61,.69],[-.34,.73],[0,.74],[.34,.73],[.61,.69]]],
    [.89,[[-.62,.66],[-.35,.66],[0,.65],[.35,.66],[.62,.66]]],
    [1.09,[[-.64,.65],[-.36,.59],[0,.57],[.36,.59],[.64,.65]]],
  ],16,20),bodyPaint,[0,0,0],[0,0,0],bodyGroup);

  // Wraparound screen and a removable smooth roof. No CCGT roof snorkel.
  const canopyStations = [
    [-0.90, [[-0.62, 0.79], [-0.43, 1.10], [0, 1.16], [0.43, 1.10], [0.62, 0.79]]],
    [-0.28, [[-0.68, 0.74], [-0.48, 1.15], [0, 1.20], [0.48, 1.15], [0.68, 0.74]]],
    [0.36,  [[-0.69, 0.71], [-0.47, 1.10], [0, 1.17], [0.47, 1.10], [0.69, 0.71]]],
    [1.02,  [[-0.63, 0.65], [-0.35, 0.79], [0, 0.82], [0.35, 0.79], [0.63, 0.65]]],
  ];
  const canopyGlass = add('Fighter_canopy_glass', loftStations(canopyStations, mobile ? 22 : 30, mobile ? 12 : 16), glass, [0, 0, 0], [0, 0, 0], bodyGroup);
  canopyGlass.castShadow = false;
  add('Absolut_smooth_removable_roof', loftStations([
    [-.86, [[-.40,1.12],[0,1.17],[.40,1.12]]],
    [-.28, [[-.46,1.16],[0,1.215],[.46,1.16]]],
    [.16, [[-.44,1.14],[0,1.205],[.44,1.14]]],
  ], 20, 12), bodyPaint, [0,0,0], [0,0,0], bodyGroup);
  for (const side of [-1, 1]) {
    const pillar = new CatmullRomCurve3([
      new Vector3(side*.64,.66,1.0), new Vector3(side*.51,1.02,.56),
      new Vector3(side*.44,1.145,.16), new Vector3(side*.43,1.125,-.82),
    ]);
    add('Canopy_carbon_surround', sweepTube(pillar, 40, .018, 8, false), carbon, [0,0,0], [0,0,0], bodyGroup);
    const doorSeam = new CatmullRomCurve3([
      new Vector3(side*.71,.70,.65), new Vector3(side*.87,.58,.20),
      new Vector3(side*.87,.30,-.42), new Vector3(side*.94,.35,-.74),
    ]);
    add('Dihedral_door_shutline', sweepTube(doorSeam, 28, .004, 6, false), matteBlack, [0,0,0], [0,0,0], bodyGroup);
  }
  box('Single_central_wiper', [0.016, 0.36, 0.016], tyreRubber, [0.02, 0.86, 0.82], 0.005, bodyGroup, [0.56, 0, -0.06]);

  // Jesko's slim blade DRLs and three horizontal rear LED blades.
  for (const side of [-1, 1]) {
    box('Headlight_carbon_housing', [0.16, 0.022, 0.33], matteBlack, [side * 0.76, 0.51, 1.88], 0.010, bodyGroup, [0.38, side * 0.16, 0]);
    for (let k = 0; k < 2; k++) {
      cyl('Headlight_LED_pod', 0.014, 0.018, drlLamp, [side * (0.72 + k * 0.032), 0.505 + k * 0.016, 1.93 - k * 0.075], 'z', bodyGroup, 14);
    }
    const drl = new CatmullRomCurve3([
      new Vector3(side*.68,.49,2.02), new Vector3(side*.77,.53,1.90), new Vector3(side*.83,.58,1.72),
    ]);
    add('Jesko_curved_DRL', sweepTube(drl, 24, .009, 8, false), drlLamp, [0,0,0], [0,0,0], bodyGroup);
    box('Rear_light_recess', [.46,.14,.032], matteBlack, [side*.49,.62,-2.558], .025, bodyGroup);
    for (let k = 0; k < 3; k++) {
      box('Triple_tail_LED_blade', [.32-k*.035,.012,.012], tailLed, [side*.50,.58+k*.04,-2.58], .004, bodyGroup, [0,0,-side*.08]);
    }
  }

  // Rear engine deck window + rear grille + Carbon diffuser + Central Titanium Exhaust
  box('Rear_engine_bay_glass', [0.52, 0.022, 0.90], glass, [0, 0.82, -1.40], 0.01, bodyGroup, [-0.06, 0, 0]);
  for (const side of [-1, 1]) for (let k=0;k<6;k++)
    box('Engine_cover_louvre', [.17,.014,.032], carbon, [side*.47,.81-k*.007,-1.15-k*.14], .004, bodyGroup);
  box('Rear_mesh_grille', [1.32, 0.16, 0.035], matteBlack, [0, 0.43, -2.56], 0.012, bodyGroup);
  box('Carbon_rear_diffuser', [1.60, 0.16, 0.42], carbon, [0, 0.19, -2.39], 0.02, bodyGroup, [-0.16, 0, 0]);
  for (let i = -3; i <= 3; i++) {
    if (i === 0) continue;
    box('Diffuser_vertical_strake', [0.02, 0.16, 0.38], carbon, [i * 0.20, 0.19, -2.42], 0.005, bodyGroup);
  }
  add('Central_titanium_exhaust_lip', extrudePolygon([[-.19,.36],[-.23,.44],[-.16,.51],[.16,.51],[.23,.44],[.19,.36]], .06), forgedAlloy, [0,0,-2.60], [0,0,0], bodyGroup);
  add('Central_exhaust_dark_core', extrudePolygon([[-.16,.38],[-.19,.44],[-.14,.49],[.14,.49],[.19,.44],[.16,.38]], .065), matteBlack, [0,0,-2.61], [0,0,0], bodyGroup);
  box('Absolut_rear_script', [.24,.09,.004], decalMat, [0,.64,-2.563], 0, bodyGroup);

  // The defining Absolut treatment: two fixed longitudinal fins, NO transverse wing.
  for (const side of [-1, 1]) {
    add('Absolut_fixed_stabiliser_fin', extrudePolygon([
      [-.46,.80],[-.42,1.04],[-.24,1.11],[.02,1.03],[.37,.89],[.83,.75],[.83,.72],[-.46,.77],
    ], .022), carbon, [side*.31,0,-1.60], [0,Math.PI/2,0], bodyGroup);
    add('Fin_silver_inlay', extrudePolygon([[-.35,.85],[-.33,1.01],[-.23,1.06],[-.01,.99],[.34,.86],[.64,.79]], .024), bodyPaint,
      [side*.31,0,-1.60], [0,Math.PI/2,0], bodyGroup);
  }
  batchStatic(bodyGroup, geometries);
  const aeroFlaps = [];
  for (const side of [-1, 1]) aeroFlaps.push(add('Active_underbody_flap', buildAirfoil(.30,.24,.012,0), carbon,
    [side*.57,.145,1.72], [.14,0,0], bodyGroup));

  const spokeGeo = buildJeskoSpokeGeo(0.054, 0.232, 0.014);
  geometries.add(spokeGeo);

  function makeWheel(side, x, z, front) {
    const pivot = new Group(); pivot.position.set(x, 0.355, z); root.add(pivot);
    const spin = new Group(); spin.name = `${front ? 'Front' : 'Rear'}_Jesko_Wheel`; pivot.add(spin);
    const widthHalf = front ? 0.135 : 0.165;
    const radius = front ? 0.345 : 0.365;

    // Pirelli Trofeo RS tyre profile
    add('Pirelli_Trofeo_tyre', latheX([
      [-widthHalf * 0.85, 0.240], [-widthHalf, 0.298], [-widthHalf * 0.92, radius * 0.97],
      [-widthHalf * 0.55, radius], [widthHalf * 0.55, radius],
      [widthHalf * 0.92, radius * 0.97], [widthHalf, 0.298], [widthHalf * 0.85, 0.240],
    ], mobile ? 36 : 56), tyreRubber, [0, 0, 0], [0, 0, 0], spin);

    // Hollow silver outer barrel + bright machined rim lip
    add('Alloy_hollow_barrel', latheX([
      [-widthHalf * 0.82, 0.240], [widthHalf * 0.82, 0.240],
      [widthHalf * 0.82, 0.226], [-widthHalf * 0.82, 0.226], [-widthHalf * 0.82, 0.240],
    ], 36), forgedAlloy, [0, 0, 0], [0, 0, 0], spin);
    add('Outer_alloy_lip', ringX(0.238, 0.010, 36), forgedAlloy, [side * widthHalf * 0.82, 0, 0], [0, 0, 0], spin);

    // Five split pairs of narrow swept spokes.
    for (let i = 0; i < 10; i++) {
      const a = Math.floor(i/2) / 5 * TAU + (i%2 ? .13 : -.13);
      const sp = new Mesh(spokeGeo, forgedAlloy);
      sp.name = 'Jesko_Split_Spoke';
      sp.position.set(side * (widthHalf * 0.70), 0, 0);
      sp.rotation.x = a;
      spin.add(sp);
      partCount++;
    }

    cyl('Centerlock_hub_ring', 0.056, 0.036, forgedAlloy, [side * (widthHalf * 0.74), 0, 0], 'x', spin, 20);
    cyl('Centerlock_nut', 0.030, 0.044, matteBlack, [side * (widthHalf * 0.77), 0, 0], 'x', spin, 16);
    // Visible cross-drilled rotor & stationary Brembo caliper behind open spokes
    cyl('Drilled_brake_rotor', 0.195, 0.018, brakeCeramic, [side * (widthHalf * 0.22), 0, 0], 'x', spin, 28);
    box('Silver_brake_caliper', [0.056, 0.14, 0.076], caliperPaint,
      [side * (widthHalf * 0.26), 0.05, front ? -0.135 : 0.135], 0.018, pivot);

    batchStatic(spin, geometries);
    wheels.push({ obj: spin, pivot, front, radius, axis: 'x', sign: 1 });
  }
  for (const side of [-1, 1]) {
    makeWheel(side, side * 0.88, 1.33, true);
    makeWheel(side, side * 0.90, -1.33, false);
  }

  // Road-car cockpit: upright steering face, cluster and portrait centre display.
  const DRIVER_X = 0.36;
  const cabin = new Group(); cabin.name = 'Jesko_LHD_Cockpit'; root.add(cabin);
  box('Cockpit_carbon_tub_floor', [1.22, 0.045, 1.34], carbon, [0, 0.27, 0.14], 0.018, cabin);
  box('Swept_alcantara_dash', [1.10, 0.10, 0.26], alcantara, [0, 0.72, 0.48], 0.035, cabin);
  box('Dash_carbon_brow', [1.04, 0.032, 0.18], carbon, [0, 0.77, 0.43], 0.014, cabin);

  box('SmartCluster_carbon_hood', [0.32, 0.16, 0.08], carbon, [DRIVER_X, 0.83, 0.40], 0.022, cabin);
  add('SmartCluster_screen', new BoxGeometry(0.27, 0.13, 0.008), clusterMat, [DRIVER_X, 0.828, 0.354], [0.18, 0, 0], cabin);

  box('Center_tunnel_console', [0.21, 0.19, 0.94], carbon, [0, 0.43, 0.20], 0.032, cabin);
  box('SmartCenter_screen_bezel', [0.18, 0.22, 0.038], carbon, [0.0, 0.66, 0.46], 0.014, cabin, [0.34, 0.10, 0]);
  box('SmartCenter_screen_glow', [0.15, 0.18, 0.008], centerDisplay, [0.0, 0.66, 0.439], 0.008, cabin, [0.34, 0.10, 0]);
  box('Gear_selector_gate', [0.09, 0.032, 0.13], forgedAlloy, [0.0, 0.54, 0.26], 0.01, cabin);
  box('Machined_shift_knob', [0.038, 0.065, 0.038], forgedAlloy, [0.0, 0.58, 0.27], 0.014, cabin);

  for (const side of [-1, 1]) {
    const sx = side * DRIVER_X;
    box('Seat_carbon_shell_base', [0.42, 0.085, 0.42], carbon, [sx, 0.36, -0.18], 0.032, cabin);
    box('Seat_alcantara_cushion', [0.34, 0.048, 0.36], leather, [sx, 0.41, -0.16], 0.018, cabin);
    box('Seat_carbon_backrest', [0.40, 0.60, 0.085], carbon, [sx, 0.68, -0.40], 0.032, cabin, [-0.18, 0, 0]);
    box('Seat_alcantara_insert', [0.28, 0.46, 0.032], leather, [sx, 0.69, -0.35], 0.014, cabin, [-0.18, 0, 0]);
    box('Seat_headrest', [0.19, 0.15, 0.075], leather, [sx, 1.01, -0.45], 0.032, cabin, [-0.12, 0, 0]);
  }

  cyl('Steering_column', 0.026, 0.25, carbon, [DRIVER_X, 0.79, 0.38], 'z', cabin, 14);
  const steering = new Group();
  steering.name = 'Koenigsegg_Steering_Wheel';
  steering.position.set(DRIVER_X, 0.81, 0.25);
  steering.rotation.x = 0.16;

  const rimPts = [];
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * TAU;
    const rx = Math.cos(a) * 0.145;
    let ry = Math.sin(a) * 0.142;
    if (ry < -0.102) ry = -0.102 - (ry + 0.102) * 0.18;
    rimPts.push(new Vector3(rx, ry, 0));
  }
  const rimCurve = new CatmullRomCurve3(rimPts, true, 'centripetal', 0.5);
  add('Steering_smooth_carbon_rim', sweepTube(rimCurve, 72, 0.014, 12, true), carbon, [0, 0, 0], [0, 0, 0], steering);
  box('Steering_top_marker', [0.022, 0.026, 0.030], accent, [0, 0.142, 0], 0.006, steering);
  for (const side of [-1, 1]) {
    box('Steering_spoke', [0.102, 0.026, 0.015], forgedAlloy, [side * 0.082, -0.008, 0.004], 0.006, steering);
    box('Paddle_shifter', [0.025, 0.084, 0.007], carbon, [side * 0.100, 0.01, 0.028], 0.005, steering, [0, 0, -side * 0.12]);
  }
  box('Steering_lower_spoke', [0.034, 0.068, 0.015], carbon, [0, -0.060, 0.004], 0.006, steering);
  cyl('Steering_center_boss', 0.042, 0.028, leather, [0, -0.005, -0.006], 'z', steering, 24);
  add('Steering_Ghost_emblem', new RingGeometry(0.001, 0.024, 24), emblemMat, [0, -0.005, -0.021], [0, Math.PI, 0], steering);

  for (const side of [-1, 1]) {
    box('Door_carbon_interior', [.035,.30,.88], carbon, [side*.63,.53,-.02], .012, cabin);
    box('Door_mint_stitch', [.008,.008,.74], accent, [side*.607,.66,-.02], .002, cabin);
    cyl('Circular_dash_vent', .039,.032, forgedAlloy, [side*.48,.75,.32], 'z', cabin, 20);
    cyl('Vent_dark_core', .030,.035, matteBlack, [side*.48,.75,.31], 'z', cabin, 20);
    box('Steering_thumb_control', [.027,.021,.01], matteBlack, [side*.075,-.004,-.010], .004, steering);
    for(let k=0;k<3;k++)cyl('Console_rotary_control',.014,.018,forgedAlloy,[side*.045,.54,.06+k*.055],'y',cabin,12);
  }
  let cabinTriangles=0, cabinParts=0;
  const countCabin=o=>{if(o.isMesh){cabinParts++;cabinTriangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}};
  cabin.traverse(countCabin); steering.traverse(countCabin);
  batchStatic(cabin, geometries); batchStatic(steering, geometries); cabin.add(steering);

  let triangles = 0, meshCount = 0, minZ=Infinity, maxZ=-Infinity;
  root.updateMatrixWorld(true);
  root.traverse(o => {
    if (o.isMesh) {
      triangles += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
      meshCount++;
      o.geometry.computeBoundingBox();
      const bounds=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
      minZ=Math.min(minZ,bounds.min.z);maxZ=Math.max(maxZ,bounds.max.z);
    }
  });

  const state = {
    transform: 0,
    aero: 0,
    run: 0,
    phase: 0,
    leftHip: 0,
    rightHip: 0,
    supportHeight: 0,
    flight: 0,
  };

  const stats = {
    id: VEHICLE_ID,
    assemblyUUID: root.uuid,
    style: 'Locally authored Jesko Absolut: pearl silver long-tail, twin fixed fins, split-spoke wheels, no GT wing or roof snorkel',
    wheelCount: 4,
    axles: 2,
    partCount,
    triangles,
    meshCount,
    stabiliserFins: 2,
    rearWing: false,
    authoredLength: +(maxZ-minZ).toFixed(3),
    aeroModules: aeroFlaps.length,
    cabin: { gaugeCount: 1, authoredParts: cabinParts, triangles: cabinTriangles, meshCount: cabin.children.length-1+steering.children.length, steeringTilt: .16 },
  };

  function updateTransform(progress) {
    const p = clamp(progress, 0, 1);
    const aero = smooth((p - 0.48) / 0.20);
    state.aero = aero;
    state.transform = aero;
    state.run = clamp((p - 0.635) / 0.325, 0, 1);
    state.phase = state.run * Math.PI * 14;
    bodyGroup.position.y = -0.020 * aero;
    aeroFlaps.forEach(flap=>{flap.rotation.x = .14*(1-aero);});
  }

  updateTransform(0);

  return {
    group: root,
    wheels,
    steering,
    glass,
    stats,
    state,
    updateSteering(angle = 0) {
      wheels.forEach(w => {
        if (w.front && w.pivot) w.pivot.rotation.y = angle * 0.42;
      });
    },
    setCabinMode(isCabin) {
      glass.opacity = isCabin ? 0.12 : 0.64;
    },
    getRigState() {
      return [
        { name: 'Jesko_body', position: bodyGroup.position.toArray(), rotation: [0, 0, 0] },
        ...aeroFlaps.map((flap,i)=>({name:`Underbody_flap_${i}`,position:flap.position.toArray(),rotation:[flap.rotation.x,0,0]})),
      ];
    },
    updateTransform,
    updateCabin(speedKmh, rpm, gear = 1, elapsed = 0) {
      cluster.update(speedKmh, rpm, gear, elapsed);
    },
    dispose() {
      geometries.forEach(g => g.dispose());
      materials.forEach(m => m.dispose());
      textures.forEach(t => t.dispose());
    },
  };
}
