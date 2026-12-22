/**
 * Recovered from the public giahoai.bond frontend, 2026-12-05.
 * Original private source, local names and original module boundaries are unknown.
 * Recovered world/scroll system, now using the user-supplied Koenigsegg GLB.
 * See docs/FINDINGS.md and evidence/source-provenance.json.
 */
import {
  $e,
  Da,
  Dn,
  G0,
  Gc,
  Gi,
  Gu,
  Ia,
  Ic,
  In,
  J2,
  K2,
  Oa,
  P9,
  Pt,
  Rn,
  Rt,
  To,
  Ut,
  Wc,
  Xu,
  Yc,
  ae,
  d4,
  di,
  es,
  et,
  fu,
  gi,
  ht,
  hv,
  j5,
  jc,
  jt,
  ju,
  lt,
  ov,
  qc,
  rr,
  st,
  tn,
  vx,
  xe,
  xx,
  yx,
  z,
  zt,
  RenderTarget,
} from "./vendor/three.js";
import { inspectRenderQuality,renderPixelBudget } from './render-quality.js';
import { createJeskoExhaust } from './jesko-exhaust.js';
import { createSuppliedKoenigsegg } from './supplied-koenigsegg.js';
import { DEFAULT_VEHICLE_ID,garageVehicleById,garageVehicles } from './vehicle-catalog.js';
import { CABIN_VIEWS } from './luxury-cabin.js';
import { samplePrimeCamera } from './prime-camera.js';
import { GARAGE_SHOTS,fitGarageShot } from './garage-camera.js';
import { sampleAction } from './cinematic-math.js';
import { createCinematicWorld, ROAD_CENTER } from './cinematic-world.js';
import {routeOffset,sampleRouteFlight} from './route-camera.js';
const cameraLabels = [
    'JESKO · LUXURY CABIN',
    'KOENIGSEGG JESKO · EXTERIOR',
    "SPRINT · BUILDING PACE",
    "VMAX · FULL SPRINT",
    "REAR CHASE · NO LOOKING BACK",
  ];
function valueNoise(r) {
  const e = Math.floor(r),
    t = r - e,
    n = t * t * (3 - 2 * t),
    i = (s) => {
      const o = Math.sin(s * 127.1 + 311.7) * 43758.5453123;
      return (o - Math.floor(o)) * 2 - 1;
    };
  return i(e) * (1 - n) + i(e + 1) * n;
}
function layeredNoise(r) {
  return (
    valueNoise(r * 2.1) * 0.55 +
    valueNoise(r * 5.3 + 17.3) * 0.3 +
    valueNoise(r * 11.7 + 43.9) * 0.15
  );
}
function createLaneTexture() {
  const r = document.createElement("canvas");
  ((r.width = 512), (r.height = 1024));
  const e = r.getContext("2d");
  (e.clearRect(0, 0, 512, 1024),
    (e.fillStyle = "rgba(226, 232, 240, 0.24)"),
    e.fillRect(32, 0, 10, 1024),
    e.fillRect(470, 0, 10, 1024),
    (e.fillStyle = "rgba(248, 250, 252, 0.42)"));
  for (let n = 0; n < 1024; n += 256) e.fillRect(251, n + 36, 10, 118);
  const t = new Oa(r);
  return (
    (t.colorSpace = et),
    (t.wrapS = Rt),
    (t.wrapT = Gi),
    t.repeat.set(1, 8),
    t
  );
}
function createDashboardTexture() {
  const r = document.createElement("canvas");
  ((r.width = 512), (r.height = 128));
  const e = r.getContext("2d"),
    t = new Oa(r);
  ((t.colorSpace = et), (t.flipY = !1));
  let n = -1;
  function i(s, o, a, l, c) {
    if (c - n < 0.068 && n >= 0) return;
    ((n = c),
      e.save(),
      e.setTransform(0.5, 0, 0, 0.5, 0, 0),
      e.clearRect(0, 0, 1024, 256));
    const u = e.createLinearGradient(0, 0, 0, 256);
    (u.addColorStop(0, "#090b12"),
      u.addColorStop(0.5, "#0f1320"),
      u.addColorStop(1, "#05070d"),
      (e.fillStyle = u),
      e.fillRect(0, 0, 1024, 256),
      (e.strokeStyle = "rgba(250, 204, 21, 0.72)"),
      (e.lineWidth = 4),
      e.beginPath(),
      e.moveTo(118, 24),
      e.lineTo(906, 24),
      e.lineTo(968, 128),
      e.lineTo(906, 232),
      e.lineTo(118, 232),
      e.lineTo(56, 128),
      e.closePath(),
      e.stroke());
    const h = Math.max(0.08, Math.min(1, (a - 600) / 2000)),
      d = 24,
      f = Math.round(h * d);
    for (let m = 0; m < d; m++) {
      const v = 250 + m * 22,
        g = m < f;
      ((e.fillStyle = g
        ? m < 14
          ? "#facc15"
          : m < 20
            ? "#f97316"
            : "#ef4444"
        : "rgba(148, 163, 184, 0.16)"),
        e.fillRect(v, 54, 15, 16));
    }
    ((e.textAlign = "left"),
      (e.fillStyle = "#facc15"),
      (e.font = "bold 18px monospace"),
      e.fillText("AUTOBOT", 228, 94),
      (e.fillStyle = "#38bdf8"),
      (e.font = "bold 13px monospace"),
      e.fillText("DIESEL · 6×4", 228, 120),
      (e.fillStyle = "#94a3b8"),
      (e.font = "bold 12px monospace"),
      e.fillText(`OIL 96°C · ${(1.6 + l * 0.5).toFixed(1)}G`, 228, 146),
      (e.fillStyle = "#22c55e"),
      e.fillText("● NOVA INOVATION", 228, 174),
      (e.textAlign = "center"),
      (e.fillStyle = "#ffffff"),
      (e.font = "bold 72px monospace"),
      e.fillText(String(s).padStart(3, "0"), 512, 150),
      (e.fillStyle = "#facc15"),
      (e.font = "bold 15px monospace"),
      e.fillText(`KM/H   ·   ${a} RPM`, 512, 184),
      (e.strokeStyle = "#facc15"),
      (e.fillStyle = "rgba(250, 204, 21, 0.12)"),
      (e.lineWidth = 3),
      e.fillRect(720, 82, 118, 92),
      e.strokeRect(720, 82, 118, 92),
      (e.fillStyle = "#94a3b8"),
      (e.font = "bold 13px monospace"),
      e.fillText("GEAR", 779, 102),
      (e.fillStyle = "#facc15"),
      (e.font = "bold 52px monospace"),
      e.fillText(`${o}`, 779, 158),
      e.restore(),
      (t.needsUpdate = !0));
  }
  return (
    i(0, 1, 1200, 0, 0),
    {
      texture: t,
      update: i,
    }
  );
}
function createTrailTexture() {
  const r = document.createElement("canvas");
  ((r.width = 64), (r.height = 256));
  const e = r.getContext("2d"),
    t = e.createLinearGradient(0, 0, 0, 256);
  (t.addColorStop(0, "rgba(255, 25, 38, 0.92)"),
    t.addColorStop(0.35, "rgba(255, 25, 38, 0.45)"),
    t.addColorStop(1, "rgba(255, 25, 38, 0.0)"),
    (e.fillStyle = t),
    e.fillRect(0, 0, 64, 256));
  const n = new Oa(r);
  return ((n.colorSpace = et), n);
}
function createLightTexture() {
  const r = document.createElement("canvas");
  ((r.width = 256), (r.height = 256));
  const e = r.getContext("2d");
  e.clearRect(0, 0, 256, 256);
  const t = e.createRadialGradient(128, 128, 2, 128, 128, 118);
  (t.addColorStop(0, "rgba(255, 255, 255, 1.0)"),
    t.addColorStop(0.14, "rgba(232, 245, 255, 0.85)"),
    t.addColorStop(0.38, "rgba(186, 230, 253, 0.28)"),
    t.addColorStop(0.72, "rgba(147, 197, 253, 0.06)"),
    t.addColorStop(1, "rgba(0, 0, 0, 0.0)"),
    (e.fillStyle = t),
    e.fillRect(0, 0, 256, 256));
  const n = e.createLinearGradient(8, 128, 248, 128);
  (n.addColorStop(0, "rgba(186, 230, 253, 0.0)"),
    n.addColorStop(0.35, "rgba(224, 242, 254, 0.22)"),
    n.addColorStop(0.5, "rgba(255, 255, 255, 0.65)"),
    n.addColorStop(0.65, "rgba(224, 242, 254, 0.22)"),
    n.addColorStop(1, "rgba(186, 230, 253, 0.0)"),
    (e.fillStyle = n),
    e.fillRect(8, 121, 240, 14));
  const i = new Oa(r);
  return ((i.colorSpace = et), i);
}
function createGlowTexture() {
  const r = document.createElement("canvas");
  ((r.width = 512), (r.height = 512));
  const e = r.getContext("2d");
  e.clearRect(0, 0, 512, 512);
  const t = (i, s, o, a) => {
    (e.save(),
      e.beginPath(),
      e.moveTo(i - o * 0.5, 512),
      e.lineTo(s - a * 0.5, 18),
      e.lineTo(s + a * 0.5, 18),
      e.lineTo(i + o * 0.5, 512),
      e.closePath(),
      e.clip());
    const l = e.createLinearGradient(0, 512, 0, 18);
    (l.addColorStop(0, "rgba(235, 246, 255, 0.0)"),
      l.addColorStop(0.06, "rgba(240, 249, 255, 0.72)"),
      l.addColorStop(0.24, "rgba(219, 234, 254, 0.42)"),
      l.addColorStop(0.58, "rgba(186, 230, 253, 0.14)"),
      l.addColorStop(1, "rgba(147, 197, 253, 0.0)"),
      (e.fillStyle = l),
      e.fillRect(0, 0, 512, 512),
      e.restore());
  };
  ((e.filter = "blur(18px)"),
    t(208, 152, 34, 250),
    t(304, 360, 34, 250),
    (e.filter = "blur(8px)"),
    t(208, 178, 18, 130),
    t(304, 334, 18, 130),
    (e.filter = "none"));
  const n = new Oa(r);
  return ((n.colorSpace = et), n);
}
function Ox(r, e = 420) {
  const t = new Float32Array(e * 3),
    n = new Float32Array(e),
    i = new Float32Array(e),
    s = new Float32Array(e);
  for (let c = 0; c < e; c++) {
    const u = Math.random() * Math.PI * 2,
      h = Math.random() * Math.PI * 0.45 + 0.04,
      d = 185 + Math.random() * 85;
    ((t[c * 3 + 0] = d * Math.sin(h) * Math.cos(u)),
      (t[c * 3 + 1] = Math.abs(d * Math.cos(h)) + 7.5),
      (t[c * 3 + 2] = d * Math.sin(h) * Math.sin(u) + 45),
      (n[c] = 1.2 + Math.random() * 2.4),
      (i[c] = Math.random() * Math.PI * 2),
      (s[c] = Math.random()));
  }
  const o = new Ut();
  (o.setAttribute("position", new st(t, 3)),
    o.setAttribute("aScale", new st(n, 1)),
    o.setAttribute("aPhase", new st(i, 1)),
    o.setAttribute("aTint", new st(s, 1)));
  const a = new tn({
      transparent: !0,
      depthWrite: !1,
      blending: In,
      uniforms: {
        uTime: {
          value: 0,
        },
      },
      vertexShader: `
      attribute float aScale;
      attribute float aPhase;
      attribute float aTint;
      uniform float uTime;
      varying float vTwinkle;
      varying float vTint;
      void main() {
        vTwinkle = 0.55 + 0.45 * sin(uTime * 1.9 + aPhase);
        vTint = aTint;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(aScale * (1.25 + vTwinkle * 0.55), 1.4, 5.2);
      }
    `,
      fragmentShader: `
      varying float vTwinkle;
      varying float vTint;
      void main() {
        float d = length(gl_PointCoord * 2.0 - 1.0);
        if (d > 1.0) discard;
        float core = smoothstep(1.0, 0.0, d);
        vec3 c = vTint < 0.35
          ? vec3(0.75, 0.90, 1.0)
          : (vTint < 0.72 ? vec3(0.96, 0.98, 1.0) : vec3(1.0, 0.88, 0.74));
        gl_FragColor = vec4(c, core * core * vTwinkle * 0.88);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    }),
    l = new qc(o, a);
  return (
    (l.frustumCulled = !1),
    r.add(l),
    {
      points: l,
      material: a,
      geometry: o,
    }
  );
}
function Fx(r, e = 20) {
  const t = e * 2,
    n = 15.5,
    i = new Pt({
      color: 1446416,
      roughness: 0.92,
      metalness: 0.05,
    }),
    s = new Pt({
      color: 661268,
      roughness: 0.88,
      metalness: 0.06,
    }),
    o = new gi(new To(0.18, 0.28, 3, 6), i, t),
    a = new gi(new Ia(1.85, 4.2, 7), s, t),
    l = new gi(new Ia(1.3, 3.4, 7), s, t);
  [o, a, l].forEach((m) => {
    ((m.frustumCulled = !1), r.add(m));
  });
  const c = [];
  for (let m = 0; m < e; m++) {
    const v = -80 + m * n;
    for (let g = -1; g <= 1; g += 2)
      c.push({
        x: g * (11.5 + Math.random() * 6.5),
        z: v + (Math.random() - 0.5) * 4.5,
        scale: 0.8 + Math.random() * 0.65,
        rotY: Math.random() * Math.PI * 2,
      });
  }
  const u = new $e();
  function h() {
    for (let m = 0; m < c.length; m++) {
      const v = c[m];
      (u.position.set(v.x, 1.5 * v.scale, v.z),
        u.rotation.set(0, v.rotY, 0),
        u.scale.setScalar(v.scale),
        u.updateMatrix(),
        o.setMatrixAt(m, u.matrix),
        u.position.set(v.x, 4.2 * v.scale, v.z),
        u.updateMatrix(),
        a.setMatrixAt(m, u.matrix),
        u.position.set(v.x, 6.4 * v.scale, v.z),
        u.updateMatrix(),
        l.setMatrixAt(m, u.matrix));
    }
    ((o.instanceMatrix.needsUpdate = !0),
      (a.instanceMatrix.needsUpdate = !0),
      (l.instanceMatrix.needsUpdate = !0));
  }
  h();
  const d = e * n;
  function f(m) {
    for (let v = 0; v < c.length; v++)
      ((c[v].z -= m), c[v].z < -85 && (c[v].z += d));
    h();
  }
  return {
    update: f,
  };
}
function kx(r, e = 72) {
  const t = new Float32Array(e * 3),
    n = new Float32Array(e),
    i = new Float32Array(e),
    s = new Float32Array(e);
  for (let c = 0; c < e; c++) {
    const u = c % 3;
    let h = 0,
      d = 0;
    u === 0
      ? ((h = -2.2 - Math.random() * 11.5), (d = 0.5 + Math.random() * 5.6))
      : u === 1
        ? ((h = 2.2 + Math.random() * 11.5), (d = 0.5 + Math.random() * 5.6))
        : ((h = (Math.random() - 0.5) * 18), (d = 2.6 + Math.random() * 4.5));
    const f = (Math.random() - 0.5) * 82;
    ((t[c * 3 + 0] = h),
      (t[c * 3 + 1] = d),
      (t[c * 3 + 2] = f),
      (n[c] = 0.35 + Math.random() * 1.15),
      (i[c] = Math.random() * Math.PI * 2),
      (s[c] = c % 5 === 0 ? 1 : c % 3 === 0 ? 0.5 : 0));
  }
  const o = new Ut();
  (o.setAttribute("position", new st(t, 3)),
    o.setAttribute("aScale", new st(n, 1)),
    o.setAttribute("aPhase", new st(i, 1)),
    o.setAttribute("aColorType", new st(s, 1)));
  const a = new tn({
      transparent: !0,
      depthWrite: !1,
      blending: In,
      uniforms: {
        uTime: {
          value: 0,
        },
        uScrollTravel: {
          value: 0,
        },
        uSpeedBoost: {
          value: 0,
        },
        uPointer: {
          value: new ae(0, 0),
        },
        uColorCyan: {
          value: new G0(54015),
        },
        uColorSilver: {
          value: new G0(16436245),
        },
        uColorRed: {
          value: new G0(16719399),
        },
      },
      vertexShader: `
      attribute float aScale;
      attribute float aPhase;
      attribute float aColorType;

      uniform float uTime;
      uniform float uScrollTravel;
      uniform float uSpeedBoost;
      uniform vec2 uPointer;

      varying float vColorType;
      varying float vHoverGlow;
      varying float vDepthAlpha;

      void main() {
        vColorType = aColorType;
        vec3 p = position;
        p.x += sin(uTime * 0.45 + aPhase) * 0.42;
        p.y += cos(uTime * 0.62 + aPhase * 1.3) * 0.25;
        p.z = mod(p.z - uScrollTravel * (0.72 + aScale * 0.36) - uTime * (1.25 + uSpeedBoost * 4.2) + 41.0, 82.0) - 41.0;

        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        vec4 clipPos = projectionMatrix * mvPosition;
        vec2 ndc = clipPos.xy / max(clipPos.w, 0.001);

        float pointerDist = distance(ndc, uPointer);
        float influence = smoothstep(0.46, 0.0, pointerDist);
        vHoverGlow = influence;

        vec2 repelDir = normalize(ndc - uPointer + vec2(0.0001));
        clipPos.xy += repelDir * influence * 0.08 * clipPos.w;
        gl_Position = clipPos;

        float dist = max(1.2, -mvPosition.z);
        vDepthAlpha = smoothstep(42.0, 10.0, dist) * smoothstep(2.4, 4.2, dist);
        gl_PointSize = clamp((aScale * (110.0 + influence * 45.0 + uSpeedBoost * 18.0)) / dist, 4.0, 64.0);
      }
    `,
      fragmentShader: `
      uniform vec3 uColorCyan;
      uniform vec3 uColorSilver;
      uniform vec3 uColorRed;

      varying float vColorType;
      varying float vHoverGlow;
      varying float vDepthAlpha;

      void main() {
        vec2 uv = gl_PointCoord * 2.0 - 1.0;
        float r = length(uv);
        if (r > 1.0) discard;

        float fresnelRim = pow(clamp(r, 0.0, 1.0), 3.0) * smoothstep(1.0, 0.78, r);
        float innerBokeh = smoothstep(1.0, 0.0, r) * 0.22;
        float specHighlight = smoothstep(0.32, 0.0, length(uv - vec2(-0.32, -0.32))) * 0.85;

        vec3 baseCol = vColorType < 0.25
          ? uColorCyan
          : (vColorType < 0.75 ? uColorSilver : uColorRed);

        vec3 finalCol = baseCol * (innerBokeh + fresnelRim * 1.9) + vec3(1.0) * specHighlight;
        finalCol += uColorCyan * vHoverGlow * 0.6;

        float alpha = clamp((innerBokeh + fresnelRim * 1.3 + specHighlight * 0.58) * (0.7 + vHoverGlow * 0.42) * vDepthAlpha, 0.0, 0.92);
        if (alpha < 0.01) discard;

        gl_FragColor = vec4(finalCol, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    }),
    l = new qc(o, a);
  return (
    (l.frustumCulled = !1),
    r.add(l),
    {
      points: l,
      material: a,
      geometry: o,
    }
  );
}
function Bx(r, e = 100) {
  const t = new di(0.075, 1, 1, 5);
  t.rotateX(Math.PI / 2);
  const n = new Float32Array(e),
    i = new Float32Array(e),
    s = new Float32Array(e),
    o = new $e(),
    a = new tn({
      transparent: !0,
      depthWrite: !1,
      blending: In,
      side: lt,
      forceSinglePass: !0,
      uniforms: {
        uTime: {
          value: 0,
        },
        uSpeedFactor: {
          value: 1,
        },
        uOpacity: {
          value: 0.35,
        },
        uStorm: {
          value: 0,
        },
        uColorA: {
          value: new G0(54015),
        },
        uColorB: {
          value: new G0(16317180),
        },
      },
      vertexShader: `
      attribute float aPhase;
      attribute float aSpeedScale;
      attribute float aColorMix;

      uniform float uTime;
      uniform float uSpeedFactor;
      uniform float uStorm;

      varying vec2 vUv;
      varying float vColorMix;
      varying float vEdgeFade;

      void main() {
        vUv = uv;
        vColorMix = aColorMix;

        vec3 transformed = position;
        float stretch = (1.7 + uSpeedFactor * 2.35 + uStorm * 7.2) * aSpeedScale;
        transformed.z *= stretch;
        float halfWidth = transformed.x * (1.0 + uStorm * 0.95);
        transformed.x = 0.0;

        vec4 worldBase = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float travel = mod(worldBase.z - uTime * (34.0 + uSpeedFactor * 42.0) * aSpeedScale + aPhase * 96.0, 96.0) - 48.0;

        float side = sign(worldBase.x);
        float bow = sin(vUv.y * 3.14159);
        float gust = sin(uTime * 7.0 + aPhase * 31.0 + travel * .23);
        vec3 finalPos = vec3(worldBase.x, worldBase.y, travel) + transformed;
        finalPos.x += side * bow * uStorm * (.34 + .28 * gust);
        finalPos.y += bow * uStorm * .16 * gust;
        vec2 face = cameraPosition.xy - finalPos.xy;
        finalPos.xy += vec2(-face.y, face.x) / max(length(face), .10) * halfWidth;
        vEdgeFade = smoothstep(-46.0, -28.0, travel) * (1.0 - smoothstep(28.0, 46.0, travel));
        gl_Position = projectionMatrix * viewMatrix * vec4(finalPos, 1.0);
      }
    `,
      fragmentShader: `
      uniform float uOpacity;
      uniform vec3 uColorA;
      uniform vec3 uColorB;

      varying vec2 vUv;
      varying float vColorMix;
      varying float vEdgeFade;

      void main() {
        float lengthFade = max(0.0, sin(vUv.y * 3.14159265));
        float coreFade = max(0.0, 1.0 - abs(vUv.x - 0.5) * 2.0);
        float alpha = pow(lengthFade, 1.6) * pow(coreFade, 1.5) * uOpacity * max(0.0, vEdgeFade);
        if (alpha < 0.01) discard;

        vec3 col = mix(uColorA, uColorB, vColorMix);
        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    }),
    l = new gi(t, a, e);
  l.frustumCulled = !1;
  for (let c = 0; c < e; c++) {
    const u = c % 3;
    let h = 0,
      d = 0;
    u === 0
      ? ((h = -1.85 - Math.random() * 4.5), (d = 0.25 + Math.random() * 2.4))
      : u === 1
        ? ((h = 1.85 + Math.random() * 4.5), (d = 0.25 + Math.random() * 2.4))
        : ((h = (Math.random() - 0.5) * 3.4), (d = 2.05 + Math.random() * 1.6));
    const f = (Math.random() - 0.5) * 90;
    (o.position.set(h, d, f),
      o.updateMatrix(),
      l.setMatrixAt(c, o.matrix),
      (n[c] = Math.random()),
      (i[c] = 0.75 + Math.random() * 0.7),
      (s[c] = Math.random()));
  }
  return (
    t.setAttribute("aPhase", new es(n, 1)),
    t.setAttribute("aSpeedScale", new es(i, 1)),
    t.setAttribute("aColorMix", new es(s, 1)),
    (l.instanceMatrix.needsUpdate = !0),
    r.add(l),
    {
      mesh: l,
      material: a,
      geometry: t,
    }
  );
}
function createVehicleStage({
  canvas: r,
  onTelemetry: e,
  onLoadProgress: t,
  onModelReady: n,
}) {
  if (!r) return null;
  let lastActivity=performance.now(),lastDraw=0,framesRendered=0,idlePaused=false,wasEntered=false,lastDrawCost=0,shadersPrepared=false;
  let garageView='quarter';
  let garageFrame=null,garageFrameBounds=null,garageFrameView='',garageFrameAspect=0,garageFrameInset=-1,garagePanelInset=.32;
  const garageShotPosition=new z(),garageShotTarget=new z();
  const measureGarageInset=width=>{
    const right=document.querySelector('.nova-garage-wrap')?.getBoundingClientRect().right;
    if(right>0)garagePanelInset=Math.min(.60,(right+18)/width);
  };
  const wake=()=>{lastActivity=performance.now();};
  const cabinControls=document.getElementById('cabin-view-controls');
  let cabinView='driver';
  const chooseCabinView=name=>{
    if(!CABIN_VIEWS[name])return;cabinView=name;wake();
    cabinControls?.querySelectorAll('[data-cabin-view]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.cabinView===name)));
  };
  const handleCabinView=event=>{const button=event.target.closest('[data-cabin-view]');if(button)chooseCabinView(button.dataset.cabinView);};
  cabinControls?.addEventListener('click',handleCabinView);
  const i =
      matchMedia("(pointer: coarse)").matches ||
      navigator.maxTouchPoints > 0 ||
      window.innerWidth <= 768,
    s = navigator.hardwareConcurrency || 4;
  let quality,o;
  let a;
  try {
    a = new Gu({
      canvas: r,
      antialias: !0,
      powerPreference: i ? "low-power" : "default",
      alpha: !1,
      stencil: !1,
    });
  } catch {
    return null;
  }
  quality=inspectRenderQuality(a,i);o=quality.name!=='high';
  i || yx.init();
  // No mesh uses screen-space transmission after swapping glass/tail lenses to
  // single-pass clones, so keep the transmission buffer minimal.
  a.transmissionResolutionScale=.25;
  const l = () => {
      const x0 = window.visualViewport,
        Me = Math.max(
          1,
          Math.round((x0 == null ? void 0 : x0.width) || window.innerWidth),
        ),
        nt = Math.max(
          1,
          Math.round((x0 == null ? void 0 : x0.height) || window.innerHeight),
        );
      return {
        w: Me,
        h: nt,
      };
    },
    pixelBudget = ({w,h})=>renderPixelBudget(quality,w,h,window.devicePixelRatio||1);
  const targetFps=quality.targetFps;
  let d=l(),budget=pixelBudget(d),h=budget.start;
  measureGarageInset(d.w);
  (a.setPixelRatio(h),
    a.setSize(d.w, d.h, !1),
    (a.toneMapping = fu),
    (a.toneMappingExposure = 1.04),
    (a.outputColorSpace = et),
    (a.shadowMap.enabled = !i),
    (a.shadowMap.type = Ic),
    (a.shadowMap.autoUpdate = !1));
  const f = new Wc();
  f.background = new G0(395278);
  const m = 0.0108;
  f.fog = new Gc(0x0a1322, m);
  const v = new K2(a);
  v.compileEquirectangularShader();
  const g = new xx();
  let _ = v.fromScene(g, 0.04).texture;
  let resolveEnvironment;
  const environmentReady=new Promise(resolve=>{resolveEnvironment=resolve;});
  ((f.environment = _),
    (f.environmentIntensity = i ? .76 : .82),
    g.dispose(),
    new vx().load(
      "/assets/3d/lamborghini/royal_esplanade_1k.exr",
      (x0) => {
        const Me = v.fromEquirectangular(x0).texture;
        (x0.dispose(),
          _ && _.dispose(),
          (_ = Me),
          (f.environment = _),
          (f.environmentIntensity = i ? .80 : .88),
           v.dispose());
         wake();resolveEnvironment();
      },
      void 0,
      () => {
        v.dispose();resolveEnvironment();
      },
    ));
  const S = new jt(56, d.w / d.h, 0.05, 360),
    E = new ov(0x9ebbd7, 0x04060c, .62);
  f.add(E);
  // Keep the real-time light count small: hemisphere + shadowed key + one cool
  // fill + two headlight spots. The former studio rect-area, point and extra
  // directional fills multiplied the PBR fragment loop on every material and
  // dominated both frame time and shader compile time on integrated GPUs.
  const P = new Da(0xc6d9ee, 2.35);
  (P.position.set(5.5, 9.5, 6.5),
    i ||
      ((P.castShadow = !0),
      P.shadow.mapSize.set(quality.shadowSize,quality.shadowSize),
      (P.shadow.camera.near = 1),
      (P.shadow.camera.far = 30),
      (P.shadow.camera.left = -4.5),
      (P.shadow.camera.right = 4.5),
      (P.shadow.camera.top = 5.5),
      (P.shadow.camera.bottom = -5.5),
      (P.shadow.bias = -.00015),
      (P.shadow.normalBias = 0.008)),
    f.add(P));
  const A = new Da(0x5c9add, 1.75);
  (A.position.set(-7.5, 4.2, -5), f.add(A));
  const lampWarmColor = new G0(0xe8ad75);
  const cabinKeyColor = new G0(0xf0e4d3);
  const roadKeyColor = P.color.clone();
  const cabinFillColor = new G0(0xa6b2ba);
  const roadFillColor = A.color.clone();
  const w = new jc(),
    M = Math.min(a.capabilities.getMaxAnisotropy(), i||quality.name==='economy' ? 4 : 8),
    N = (x0, Me = !1) => (
      Me && (x0.colorSpace = et),
      (x0.wrapS = Gi),
      (x0.wrapT = Gi),
      // Larger asphalt tiles keep UV scrolling below temporal aliasing at sprint speed.
      x0.repeat.set(4, 40),
      (x0.anisotropy = M),
      x0
    ),
    F = N(w.load("/assets/3d/lamborghini/asphalt-albedo.png"), !0),
    V = N(w.load("/assets/3d/lamborghini/asphalt-normal.png"), !1),
    X = N(w.load("/assets/3d/lamborghini/asphalt-roughness.png"), !1),
    e0 = new Pt({
      color: 1711138,
      map: F,
      normalMap: V,
      normalScale: new ae(0.10, 0.10),
      roughnessMap: X,
      roughness: 0.38,
      metalness: 0.035,
      envMapIntensity: 0.63,
    }),
    G = new xe(new di(20, 380), e0);
  ((G.rotation.x = -Math.PI / 2),
    (G.position.x = ROAD_CENTER),
    (G.position.y = -0.004),
    (G.position.z = 85),
    (G.receiveShadow = !0),
    // Draw the textured asphalt after opaque car surfaces so depth testing
    // can skip its normal, roughness and lighting work behind the cockpit.
    (G.renderOrder = 2),
    f.add(G));
  const j = createLaneTexture();
  (j.repeat.set(1, 8), (j.anisotropy = M));
  const W = new xe(
    new di(8.51, 380),
    new Dn({
      map: j,
      transparent: !0,
      opacity: 0.78,
      depthWrite: !1,
    }),
  );
  ((W.rotation.x = -Math.PI / 2),
    (W.position.x = ROAD_CENTER),
    (W.position.y = 0.002),
    (W.position.z = 85),
    (W.matrixAutoUpdate = !1),
    W.updateMatrix(),
    (G.matrixAutoUpdate = !1),
    G.updateMatrix(),
    f.add(W));
  const u0 = new Dn({
      color: 0x2b333c,
    }),
    U = new xe(new Rn(0.14, 0.26, 380), u0);
  (U.position.set(ROAD_CENTER-8.15, 0.48, 85), (U.matrixAutoUpdate = !1), U.updateMatrix());
  const v0 = new xe(new Rn(0.14, 0.26, 380), u0);
  (v0.position.set(ROAD_CENTER+8.15, 0.48, 85),
    (v0.matrixAutoUpdate = !1),
    v0.updateMatrix(),
    f.add(U, v0));
  const I0 = 27,
    B0 = i ? 10 : 14,
    t0 = B0 * 2,
    // Unlit street furniture: instanced posts, arms and emissive lamp heads
    // read as night silhouettes without four more PBR shader programs.
    a0 = new Dn({
      color: 0x1f2530,
    }),
    f0 = new Dn({
      color: 0x272c35,
    }),
    d0 = new Dn({
      color: 0xffe2b4,
    }),
    C0 = new gi(new To(0.075, 0.11, 6.4, 8), a0, t0),
    O0 = new gi(new Rn(2.1, 0.12, 0.12), f0, t0),
    K0 = new gi(new Rn(2.2, 0.09, 0.09), f0, t0),
    ne = new gi(new Rn(0.62, 0.14, 0.34), d0, t0);
  [C0, O0, K0, ne].forEach((x0) => {
    ((x0.frustumCulled = !1), f.add(x0));
  });
  const Y0 = new Float64Array(B0);
  let lampTranslation=0;
  for (let x0 = 0; x0 < B0; x0++) Y0[x0] = -70 + x0 * I0;
  const W0 = new Yc({
    color: 4674921,
    transparent: !0,
    opacity: 0.55,
  });
  [-1, 1].forEach((x0) => {
    const Me = ROAD_CENTER + x0 * 10.8;
    [-0.85, 0, 0.85].forEach((nt) => {
      const Ot = [];
      for (let Pe = 0; Pe <= 56; Pe++) {
        const Xi = -85 + (Pe / 56) * 350,
          xt = Math.sin((Xi / I0) * Math.PI) * 0.26;
        Ot.push(new z(Me + nt, 6.25 - Math.abs(xt), Xi));
      }
      f.add(new P9(new Ut().setFromPoints(Ot), W0));
    });
  });
  const B = new $e();
  function Ae() {
    let x0 = 0;
    for (let Me = 0; Me < B0; Me++) {
      const nt = Y0[Me];
      for (let Ot = -1; Ot <= 1; Ot += 2) {
        const Pe = ROAD_CENTER + Ot * 10.8;
        (B.position.set(Pe, 3.2, nt),
          B.rotation.set(0, 0, 0),
          B.scale.set(1, 1, 1),
          B.updateMatrix(),
          C0.setMatrixAt(x0, B.matrix),
          B.position.set(Pe, 6.35, nt),
          B.updateMatrix(),
          O0.setMatrixAt(x0, B.matrix),
          B.position.set(Pe - Ot * 1.15, 6.27, nt),
          B.rotation.set(0, 0, Ot * 0.12),
          B.updateMatrix(),
          K0.setMatrixAt(x0, B.matrix),
          B.position.set(Pe - Ot * 2.15, 6.12, nt),
          B.rotation.set(0, 0, 0),
          B.updateMatrix(),
          ne.setMatrixAt(x0, B.matrix),
          x0++);
      }
    }
    ((C0.instanceMatrix.needsUpdate = !0),
      (O0.instanceMatrix.needsUpdate = !0),
      (K0.instanceMatrix.needsUpdate = !0),
      (ne.instanceMatrix.needsUpdate = !0));
  }
  Ae();
  const J0 = Ox(f, i ? 70 : 120),
    D0 = kx(f, 12),
    re = Bx(f, i ? 56 : 104),
    k0 = new ae(0, 0),
    D = new ae(0, 0),
    R = (x0) => {
      lastActivity=performance.now();
      ((k0.x = (x0.clientX / window.innerWidth) * 2 - 1),
        (k0.y = -((x0.clientY / window.innerHeight) * 2 - 1)));
    };
  window.addEventListener("pointermove", R, {
    passive: !0,
  });
  D0.points.visible=false;
  const cinematicWorld=createCinematicWorld({mobile:i,quality});f.add(cinematicWorld.group);
  const Y = new zt();
  ((Y.name = 'Nova_Supplied_Koenigsegg_Cinematic'), f.add(Y));
  // One panoramic camera for all three mirrors, using the existing scene,
  // road transforms and WebGL context. Only refresh during cabin frames.
  const mirrorHeight=i?80:quality.name==='high'?192:112;
  const mirrorTarget=new RenderTarget(mirrorHeight*3,mirrorHeight,{generateMipmaps:false});
  const rearCamera=new jt(39,3,.1,115);
  // Mirror lenses are small in the cockpit; 10 fps on balanced tiers keeps the
  // rear view alive without paying a second scene render every 2–3 main frames.
  const mirrorInterval=1000/(i?8:quality.name==='economy'?8:quality.name==='high'?15:10);
  let lastMirror=-Infinity,mirrorFrames=0;
  function drawRearView(now){
    if(!Y.visible||now-lastMirror<mirrorInterval)return;
    const previous=a.getRenderTarget(),dirty=a.shadowMap.needsUpdate;
    try{
      // Excluding the vehicle also excludes the three sampling surfaces
      // and prevents a read/write feedback loop on the render target.
      Y.visible=false;
      a.shadowMap.needsUpdate=false;
      rearCamera.position.set(Y.position.x,1.32+Y.position.y,Y.position.z-2.22);
      rearCamera.rotation.x=-.076;
      a.setRenderTarget(mirrorTarget);
      a.render(f,rearCamera);
      lastMirror=now;mirrorFrames++;
    }finally{
      a.setRenderTarget(previous);
      a.shadowMap.needsUpdate=dirty;
      Y.visible=true;
    }
  }
  // Five routes share road buffers/maps. Inactive roads and cars have visible=false,
  // not merely offscreen positions, so neither color nor shadow passes draw them.
  const roadDecks=garageVehicles.slice(0,1).map((vehicle,index)=>{
    const deck=new zt();deck.name=`Route_${index+1}_${vehicle.id}`;deck.position.x=routeOffset(index);
    for(const object of [G,W,U,v0])deck.add(index===0?object:object.clone());
    deck.visible=index===0;f.add(deck);return deck;
  });
  const c0 = 38,
    $ = new J2(15661055, c0, 82, Math.PI * 0.24, 0.72, 1.35);
  ($.position.set(-.68, .50, 1.94), $.target.position.set(-1.3, 0, 25));
  const J = new J2(15661055, c0, 82, Math.PI * 0.24, 0.72, 1.35);
  (J.position.set(.68, .50, 1.94), J.target.position.set(1.3, 0, 25));
  const g0 = new Ia(2.05, 22, 28, 1, !0);
  (g0.translate(0, -11, 0), g0.rotateX(-Math.PI / 2));
  const y0 = new tn({
      transparent: !0,
      depthWrite: !1,
      blending: In,
      side: lt,
      forceSinglePass: !0,
      uniforms: {
        uColor: {
          value: new G0(14412542),
        },
        uIntensity: {
          value: 0.34,
        },
      },
      vertexShader: `
      varying vec2 vUv;
      varying vec3 vNorm;
      varying vec3 vView;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNorm = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
      fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec2 vUv;
      varying vec3 vNorm;
      varying vec3 vView;
      void main() {
        // vUv.y = 1.0 tại mũi chóa đèn -> 0.0 ở đầu xa 22m
        float distNorm = clamp(1.0 - vUv.y, 0.0, 1.0);
        float axial = smoothstep(0.0, 0.055, distNorm) * pow(clamp(1.0 - distNorm, 0.0, 1.0), 2.05);
        float edge = pow(clamp(abs(dot(normalize(vNorm), normalize(vView))), 0.0, 1.0), 1.85);
        float a = clamp(axial * edge * uIntensity, 0.0, 0.45);
        if (a < 0.004) discard;
        gl_FragColor = vec4(uColor * (1.15 * a), a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    }),
    q0 = new xe(g0, y0);
  (q0.position.set(-.68, .50, 1.94), (q0.rotation.x = 0.018));
  const _0 = new xe(g0, y0);
  (_0.position.set(.68, .50, 1.94), (_0.rotation.x = 0.018));
  // No camera-facing headlamp flare cards. Visible emission is fitted directly
  // to the projector surface by the supplied-vehicle adapter.
  const se = createGlowTexture(),
    z0 = new Dn({
      map: se,
      color: 15267071,
      transparent: !0,
      opacity: 0.78,
      blending: In,
      depthWrite: !1,
    }),
    ee = new di(11.5, 36);
  ee.rotateX(-Math.PI / 2);
  const k = new xe(ee, z0);
  k.position.set(0, 0.012, 20.4);
  // Red tail-lamp spill on the wet road as one additive decal instead of a
  // per-fragment point light. Positioned in vehicle space behind the rear axle.
  const tailSpillGeo = new di(2.8, 9);
  const tailSpillMat = new Dn({
    map: se,
    color: 0xff2438,
    transparent: !0,
    opacity: 0.34,
    blending: In,
    depthWrite: !1,
  });
  const tailSpill = new xe(tailSpillGeo, tailSpillMat);
  (tailSpill.rotation.x = -Math.PI / 2),
    tailSpill.position.set(0, 0.018, -3.1),
    (tailSpill.renderOrder = 3),
    (tailSpill.matrixAutoUpdate = !1),
    tailSpill.updateMatrix(),
    Y.add(tailSpill);
  const o0 = createJeskoExhaust(),
    w0 = new Dn({
      map: createTrailTexture(),
      color: 16719404,
      transparent: !0,
      opacity: 0,
      blending: In,
      depthWrite: !1,
      side: lt,
      forceSinglePass: !0,
    }),
    A0 = new di(0.34, 1);
  (A0.translate(0, -0.5, 0), A0.rotateX(Math.PI / 2));
  const Q0 = new di(0.22, 1);
  (Q0.translate(0, -0.5, 0), Q0.rotateX(Math.PI / 2), Q0.rotateZ(Math.PI / 2));
  const Ce = () => {
      const x0 = new zt();
      return (
        x0.add(new xe(A0, w0)),
        x0.add(new xe(Q0, w0)),
        (x0.visible = !1),
        x0
      );
    },
    Be = Ce(),
    R0 = Ce();
  f.add(Be, R0);
  // No static platform: the supercar stays on the moving highway.
  const transformPlatform={update(){},dispose(){}};
  let le = null,
    Z0 = null;
  let truck = null,jesko=null, modelError = null;
  let passengerLight=0;
  const ze = [];
  let je = !1;
  let garageCar=null,garageShowing=false,garagePreparing=0,routeX=0,routeIndex=0,routeFlight=null,outgoingCar=null;
  const garageListeners=new Set();
  const singleState=()=>({selected:DEFAULT_VEHICLE_ID,requested:DEFAULT_VEHICLE_ID,status:'ready',loadedIds:[],loadingIds:[],preload:{started:false,complete:true,ready:0,total:0,failed:[]}});
  const garageModels={getState:singleState,preloadAll:async()=>{},select:async id=>id===DEFAULT_VEHICLE_ID,dispose(){}};
  const restoreParked=()=>{};
  // Keep the original cabin, wheels and projector fit for the Jesko journey.
  queueMicrotask(async () => {
    if (j0) return;
    try {
      t && t(10);
      const loaded = await createSuppliedKoenigsegg({ onProgress: event => {
        if (!j0 && event.total) t && t(10 + Math.round(event.loaded / event.total * 75));
      } });
      if (j0) { loaded.dispose(); return; }
      truck = jesko = loaded;le = truck.group;Z0 = null;ze.push(...truck.wheels);
      truck.cabin.mirror.map=mirrorTarget.texture;
      [$.position, J.position, q0.position, _0.position].forEach((position, index) => position.set(...truck.attachments.headlights[index % 2]));
      $.target.position.set(...truck.attachments.headlightTargets[0]);J.target.position.set(...truck.attachments.headlightTargets[1]);
      q0.lookAt($.target.position);_0.lookAt(J.target.position);
      const exhaust = truck.attachments.exhaust;o0.group.position.set(exhaust[0], exhaust[1] - .44, exhaust[2] + 2.65);
      Y.add(q0, _0, k, o0.group, le);Y.updateMatrixWorld(true);je = true;
      if (!i) a.shadowMap.needsUpdate = true;
      await environmentReady;
      const firstCamera=samplePrimeCamera(0,{aspect:S.aspect});
      const firstPos=firstCamera.pos.clone(),firstTarget=firstCamera.tgt.clone(),firstFov=firstCamera.baseFov;
      truck.setCabinMode(false);S.position.set(4,1.5,5);S.lookAt(0,.6,0);await a.compileAsync(f,S);
      if(!document.body.classList.contains('needs-landscape')){a.render(f,S);framesRendered++;}
      if(!document.body.classList.contains('needs-landscape'))drawRearView(performance.now());
      truck.setCabinMode(true);Le.copy(firstPos);be.copy(firstTarget);
      S.position.copy(firstPos);S.lookAt(firstTarget);S.fov=firstFov;S.updateProjectionMatrix();
      await a.compileAsync(f,S);shadersPrepared=true;
      if(!document.body.classList.contains('needs-landscape')){a.render(f,S);framesRendered++;}
      t && t(100);n && n(le);
    } catch (error) {
      if (j0) return;
      modelError = error.message;console.error('Error loading supplied Koenigsegg:', error);je = true;t && t(100);n && n(null);
    }
  });
  const Ne = {
      pos: new z(6.8, 3.4, 8.4),
      tgt: new z(-1.85, 1.65, 0),
      fov: 43,
    },
    ce = {
      pos: new z(6.5, 3.1, 7.6),
      tgt: new z(-1.4, 1.65, .1),
      fov: 46,
    },
    tt = [
      {
        p: 0.14,
        pos: [6.3, 3.1, 7.1],
        tgt: [-1.2, 1.65, .1],
        fov: 48,
        roll: -0.075,
        idx: 1,
      },
      {
        p: 0.23,
        pos: [7.8, 2.8, 5.3],
        tgt: [-1.35, 1.45, 0],
        fov: 47,
        roll: 0.088,
        idx: 1,
      },
      {
        p: 0.35,
        pos: [.65, 3, 10],
        tgt: [-1.8, 1.65, .2],
        fov: 45,
        roll: -0.072,
        idx: 1,
      },
      {
        p: 0.47,
        pos: [-6.4, 1.7, 3.7],
        tgt: [.4, 1.2, .1],
        fov: 51,
        roll: 0.105,
        idx: 2,
      },
      {
        p: 0.6,
        pos: [-6.2, 5.2, -4.1],
        tgt: [-1.2, 1.2, 0],
        fov: 49,
        roll: -0.096,
        idx: 2,
      },
      {
        p: 0.74,
        pos: [-4.6, 2.2, -8.5],
        tgt: [-.6, 1.3, -.4],
        fov: 51,
        roll: 0.072,
        idx: 3,
      },
      {
        p: 0.84,
        pos: [1.2, 2.4, -9.8],
        tgt: [7.4, 1.4, 18],
        fov: 54,
        roll: -0.042,
        idx: 4,
      },
    ],
    ge = {
      pos: new z(1.15, 2.8, -12),
      tgt: new z(13.8, 1.7, 40),
      fov: 53,
    },
    ot = new d4(
      tt.map((x0) => new z(...x0.pos)),
      !1,
      "centripetal",
      0.5,
    ),
    p = new d4(
      tt.map((x0) => new z(...x0.tgt)),
      !1,
      "centripetal",
      0.5,
    ),
    x = new z(),
    b = new z(),
    L = new z(.36,.99,-.36),
    I = new z(),
    O = new z(),
    H = new z(),
    Q = new z(0, 1, 0),
    K = new z();
  let n0 = 0,
    Z = 0,
    s0 = 0,
    l0 = 0,
    p0 = 0,
    b0 = 1,
    S0 = !1,
    S2 = !1,
    M0 = 0,
    h0 = 0,
    _e = 0,
    j0 = !1;
  const Le = new z(.36,.99,-.36),
    be = new z(.36,1.00,3.2);
  function te(x0) {
    const Me = Math.max(0, Math.min(1, x0));
    return Me * Me * (3 - 2 * Me);
  }
  function recoveredCaboverCamera(x0) {
    const { w: Me, h: nt } = l(),
      Ot = Me / Math.max(1, nt),
      Pe = Ot < 1.15,
      Xi = i && Ot > 1.92,
      xt = Math.max(0, Math.min(1, x0));
    let ut = 56,
      N0 = 0,
      he = 0;
    if (xt <= 0.08) {
      const Ue = te(xt / 0.08);
      (x.lerpVectors(Ne.pos, ce.pos, Ue),
        b.lerpVectors(Ne.tgt, ce.tgt, Ue),
        (ut = ht.lerp(Ne.fov, ce.fov, Ue)),
        (N0 = 0),
        (he = 0));
    } else if (xt < 0.14) {
      const Ue = (xt - 0.08) / 0.06,
        Ge = te(Ue),
        it = tt[0];
      (x.set(
        ht.lerp(ce.pos.x, it.pos[0], Ge) + Math.sin(Ge * Math.PI) * 0.72,
        ht.lerp(ce.pos.y, it.pos[1], Ge) + Math.sin(Ge * Math.PI) * 0.18,
        ht.lerp(ce.pos.z, it.pos[2], Ge),
      ),
        b.set(
          ht.lerp(ce.tgt.x, it.tgt[0], Ge),
          ht.lerp(ce.tgt.y, it.tgt[1], Ge),
          ht.lerp(ce.tgt.z, it.tgt[2], Ge),
        ),
        (ut = ht.lerp(ce.fov, it.fov, Ge)),
        (N0 = ht.lerp(0, it.roll, Ge)),
        (he = Ue < 0.45 ? 0 : 1));
    } else if (xt <= 0.84) {
      const Ue = tt.length;
      let Ge = Ue - 2;
      for (let qi = 0; qi < Ue - 1; qi++)
        if (xt >= tt[qi].p && xt <= tt[qi + 1].p) {
          Ge = qi;
          break;
        }
      const it = tt[Ge],
        Yi = tt[Ge + 1],
        Er = Math.max(
          0,
          Math.min(1, (xt - it.p) / Math.max(1e-4, Yi.p - it.p)),
        ),
        $n = (Ge + Er) / (Ue - 1);
      (ot.getPoint($n, x), p.getPoint($n, b));
      const Kn = te(Er);
      ((ut = ht.lerp(it.fov, Yi.fov, Kn)),
        (N0 = ht.lerp(it.roll, Yi.roll, Kn)),
        (he = Er < 0.5 ? it.idx : Yi.idx));
    } else {
      const Ue = (xt - 0.84) / 0.16,
        Ge = te(Ue),
        it = tt[tt.length - 1];
      (x.set(
        ht.lerp(it.pos[0], ge.pos.x, Ge),
        ht.lerp(it.pos[1], ge.pos.y, Ge),
        ht.lerp(it.pos[2], ge.pos.z, Ge),
      ),
        b.set(
          ht.lerp(it.tgt[0], ge.tgt.x, Ge),
          ht.lerp(it.tgt[1], ge.tgt.y, Ge),
          ht.lerp(it.tgt[2], ge.tgt.z, Ge),
        ));
      const Yi = Math.sin(Ue * Math.PI) * 9.5;
      ((ut = ht.lerp(it.fov, ge.fov, Ge) + Yi),
        (N0 = ht.lerp(it.roll, 0, Ge)),
        (he = 4));
    }
    const Fe = Math.max(0, Math.min(1, (xt - 0.1) / 0.08));
    // H is also a clean showroom view: centre the truck instead of reserving
    // the left side for the profile card. Camera damping keeps the move smooth.
    if (document.body.classList.contains('hud-hidden') && xt < .14) {
      b.x = ht.lerp(b.x, 0, 1 - te((xt - .08) / .06));
    }
    if (Pe && Fe > 0) {
      const Ue = 1 + Fe * 0.24;
      ((x.x *= Ue), (x.y *= 1 + Fe * 0.1), (x.z *= Ue), (b.x *= 1 - Fe * 0.65));
    } else if (Xi && Fe > 0) {
      const Ue = 1 + Fe * 0.05;
      ((x.x *= Ue), (x.z *= Ue), (ut = Math.max(38, ut - 2 * Fe)));
    }
    return {
      pos: x,
      tgt: b,
      baseFov: ut,
      baseRoll: N0,
      camIdx: he,
    };
  }
  function ye(x0, Me = 0) {
    if(Math.abs(n0-x0)>1e-7||Math.abs(Me)>.01)lastActivity=performance.now();
    if (((n0 = Math.max(0, Math.min(1, x0))), Math.abs(Me) > 2e-4)) {
      const nt = Math.min(0.6, Math.abs(Me) * 0.02);
      ((s0 = Math.min(1, s0 + nt)),
        nt > 0.15 &&
          ((p0 = Math.max(p0, 0.75)), o0.triggerBackfire(0.65 + nt * 0.8)));
    }
  }
  const Oe = [];
  function ue() {
    if (j0) return;
    lastActivity=performance.now();
    const viewport=l(),next=pixelBudget(viewport);
    const {w:x0,h:Me}=viewport;
    measureGarageInset(x0);
    // Mobile browsers can emit several resize events for one rotation.
    // Don't discard a settled resolution or reallocate an identical buffer.
    if(d.w===x0&&d.h===Me&&next.start===budget.start)return;
    d=viewport;budget=next;
    ((h = budget.start),
      (S.aspect = x0 / Me),
      S.updateProjectionMatrix(),
      a.setPixelRatio(h),
      a.setSize(x0, Me, !1),
      (Ao = 0),
      (Ba = 0),
      (I9 = h0 + 2.5),
       je && !garagePreparing && document.body.classList.contains('entered') &&
        !document.body.classList.contains("needs-landscape") &&
        a.render(f, S));
  }
  function pe() {
    (ue(), Oe.push(setTimeout(ue, 140), setTimeout(ue, 340)));
  }
  (window.addEventListener("resize", ue, {
    passive: !0,
  }),
    window.addEventListener("orientationchange", pe, {
      passive: !0,
    }),
    window.visualViewport &&
      window.visualViewport.addEventListener("resize", ue, {
        passive: !0,
      }));
  const vt = new ju(),
    at = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let Yt = 0,
    wr = 0,
    lastShadowZ = -Infinity,
    lastShadowX = -Infinity,
    L9 = 0,
    Ao = 0,
    Ba = 0,
    I9 = 2;
  const meter=document.getElementById('transform-meter'),readout=document.getElementById('transform-readout'),percent=document.getElementById('hud-scene-percent');
  let lastSprint=-1,lastPercent=-1,lastNitro=null,nitroIdleDraws=0;
  function r3(now=performance.now()) {
    if (j0) return;
    if (
      (requestAnimationFrame(r3),
       document.hidden || document.body.classList.contains("needs-landscape") || !document.body.classList.contains('entered'))
    ) {
      vt.getDelta();
      return;
    }
    if(!wasEntered){wasEntered=true;lastActivity=now;}
    const moving=!!routeFlight||Math.abs(n0-Z)>.000003||Math.abs(D.x-k0.x)>.0001||Math.abs(D.y-k0.y)>.0001;
    // Let the highway keep rushing for a few seconds after the last input so
    // reading or watching the sprint never feels like the car stalled. Tests
    // wait up to 15–20 s for the suspension state, so 4.5 s stays well inside.
    idlePaused=now-lastActivity>4500&&!moving;
    if(idlePaused){
      vt.getDelta();
      // Keep the plume alive in a rear view while freezing the road, wheels
      // and camera. Reuse the existing renderer at a lower idle draw rate.
      const outletVisible=Y.visible&&o0.group.visible&&S.position.z<Y.position.z-1.1;
      const idleGap=now-lastDraw;
      if(lastNitro&&outletVisible&&idleGap>=1000/(i?12:18)){
        lastDraw=now;o0.update(Math.min(.12,idleGap/1000),lastNitro);
        const frameStart=performance.now();a.render(f,S);
        framesRendered++;nitroIdleDraws++;lastDrawCost=+(performance.now()-frameStart).toFixed(2);
      }
      return;
    }
    if(now-lastDraw<1000/targetFps-(targetFps>=60?2.5:1))return;
    const drawGap=(now-lastDraw)/1000;
    lastDraw=now;
    const frameStart=performance.now();
    const x0 = Math.min(vt.getDelta(), 0.08);
    if (
      ((h0 += x0),
      !je && Yt > 2 && Math.floor(h0 * 4) === Math.floor((h0 - x0) * 4))
    )
      return;
    (Yt++,
      je && document.body.classList.contains('entered') &&
        h0 > I9 &&
        ((Ba += Math.min(drawGap,.25)),
        Ao++,
        Ao >= 45 &&
          ((Ba / Ao) * 1e3 > (1000/targetFps)*1.25 &&
            h > budget.floor &&
            ((h = Math.max(budget.floor,h-budget.start*.15)),
            a.setPixelRatio(h),
            (I9 = h0 + 3)),
          (Ao = 0),
          (Ba = 0))));
    const Me = Z;
    Z += (n0 - Z) * Math.min(1, x0 * 10.5);
    const nt = Math.abs(Z - Me) / Math.max(x0, 0.001);
     const action=sampleAction(Z);
      const showGarage=!!garageCar;
     if(showGarage!==garageShowing){garageShowing=showGarage;if(!i)a.shadowMap.needsUpdate=true;}
       const activeCabinViews=truck?.cabin?.views||CABIN_VIEWS;
       const garageInterior=Z>=.23&&Z<.34&&!!activeCabinViews[garageView];
     const cabinAvailable=!!truck?.cabin;
     if(cabinControls&&cabinControls.hidden!==(Z>.065||!cabinAvailable))cabinControls.hidden=Z>.065||!cabinAvailable;
     if((Z>.065||!cabinAvailable)&&cabinView!=='driver')chooseCabinView('driver');
    const transformBlend=te(action.transform);
    const Pe = action.departure, xt = action.distance;
    Pe > 0.035 && !S0
      ? ((S0 = !0), (p0 = 1), o0.triggerBackfire(1.55))
      : Pe < 0.015 && (S0 = !1);
    // One big anti-lag backfire as VMAX engages (and re-arms on reverse scroll).
    const launching = action.runGain > 0.52 && Pe < 0.02;
    launching && !S2
      ? ((S2 = !0), (p0 = 1), o0.triggerBackfire(1.55))
      : !launching && action.runGain < 0.25 && (S2 = !1);
    const ut = 1 - te((Pe - 0.86) / 0.14);
    f.fog.density = m + Pe * 0.0036 + action.runGain * 0.0022;
    const N0 = Math.min(
      1,
      s0 * 0.9 + nt * 1.65 + (Pe > 0.01 ? 0.95 * Math.max(0.25, ut) : 0),
    );
    ((l0 += (N0 - l0) * Math.min(1, x0 * 9)),
      (s0 *= Math.exp(-x0 * 4)),
      (p0 *= Math.exp(-x0 * 5)));
    const he = Z * 126 + l0 * 10 * (1 - Z * 0.25) + Pe * 12,
      Fe = action.speedKmh,
      Ue = Math.min(9, Math.max(1, Math.floor((Fe-40) / 65) + 1));
    Ue !== b0 && ((b0 = Ue), ut > 0.2 && ((p0 = 1), o0.triggerBackfire(1.15)));
    const Ge = 65,
      it = Fe === 0 ? 0 : ((Fe-30) % Ge) / Ge,
      Yi = Math.round(2500 + it * 5500 + l0 * 400),
      Er = Math.min(8500, Math.max(900, Yi)),
      $n = Math.max(0, Math.min(1, 1 - (Z - 0.05) / 0.08)),
      Kn = 1 - $n;
    const qi = Math.sin(Pe * Math.PI) * 2.1,
      // Reduced motion suppresses camera/body shake, never the drive itself.
      // The old `at ? 2` path made the car crawl at 2 u/s while the HUD read
      // 300-480 km/h for anyone with Windows "Animation effects" disabled.
      za = action.roadSpeed + Math.min(46, nt * 32) * (at ? 0.4 : 1),
      Ha = za * x0;
    _e += Ha;
      // Keep the asphalt tile (40 repeats / 380 m) and lane dashes (8 repeats /
      // 380 m) locked to the same world speed while keeping UV rates calm.
      const D9 = Ha * 0.1105;
      if(garageShowing){garageCar.wheelRig?.update(Ha*(1+Pe*1.4),D.x);garageCar.cabin?.updateSteering(D.x);}
    if (
      ((F.offset.y -= D9),
      (V.offset.y -= D9),
      (X.offset.y -= D9),
      (j.offset.y -= Ha * 0.0216),
      (L9 += Ha),
      wr++,
      !i || wr % 2 === 0)
    ) {
      const Zn = L9;
      L9 = 0;
      // Keep all four lamp meshes aligned. Rewrite instance buffers only
      // when a row passes the rear recycling plane.
      lampTranslation-=Zn;
      if(Y0.some(z=>z+lampTranslation < -85)){
        for(let row=0;row<B0;row++){
          Y0[row]+=lampTranslation;
          if(Y0[row]<-85)Y0[row]+=B0*I0;
        }
        lampTranslation=0;
        Ae();
      }
      C0.position.z=O0.position.z=K0.position.z=ne.position.z=lampTranslation;
    }
    // Wind builds with actual road speed from the first exterior frame, not
    // only at the end of the sprint. At full VMAX the clamped value is exactly 1.
    const windBase=Math.min(1,Math.max(0,(action.roadSpeed-40)/100));
    // Wind is part of the core drive; keep it visible even when the OS asks
    // for reduced motion (camera shake below is still switched off there).
    const gustStrength=Math.min(1,windBase+l0*.22+Math.sin(Pe*Math.PI)*.25);
    re.mesh.visible=Z>.065&&action.visible;
    re.material.uniforms.uStorm.value=gustStrength;
    (D.lerp(k0, Math.min(1, x0 * 8)),
      (J0.material.uniforms.uTime.value = h0),
      (D0.material.uniforms.uTime.value = h0),
      (D0.material.uniforms.uScrollTravel.value = _e * 0.45),
      (D0.material.uniforms.uSpeedBoost.value = l0 + Pe * 1.25),
      D0.material.uniforms.uPointer.value.copy(D),
      (re.material.uniforms.uTime.value = h0),
      (re.material.uniforms.uSpeedFactor.value =
        0.7 + Z * 1.4 + l0 * 2.4 + nt * 1.6 + qi * .84 + gustStrength * 2.4),
      (re.material.uniforms.uOpacity.value = Math.min(
        0.92,
        te((Z-.065)/.09) * (.14 + gustStrength * .50 + l0 * .28 + Math.sin(Pe * Math.PI) * .28),
      )));
    for (let Zn = 0; Zn < (garageShowing?0:ze.length); Zn++)
      ze[Zn].obj.rotation[ze[Zn].axis] += ze[Zn].sign * (za+Pe*85) / ze[Zn].radius * x0;
    truck?.updateSteering(D.x*(1-action.runGain*.6));
    truck?.updateTransform(Z);
    const actualCabin=garageInterior||(Z<.105&&Math.abs(S.position.x-routeX)<.80);
    truck?.setCabinMode(actualCabin);
    // A softer neutral key for the close cockpit. Blend during the
    // windshield exit so the exterior stage keeps its established contrast.
    const cabinLightBlend=garageInterior?1:1-te((Z-.055)/.07);
    a.toneMappingExposure=ht.lerp(1.04,.92,cabinLightBlend);
    E.intensity=ht.lerp(.62,.92,cabinLightBlend);
    P.intensity=ht.lerp(2.35,1.28,cabinLightBlend);
    P.color.copy(roadKeyColor).lerp(cabinKeyColor,cabinLightBlend);
    A.intensity=ht.lerp(1.75,.74,cabinLightBlend);
    A.color.copy(roadFillColor).lerp(cabinFillColor,cabinLightBlend);
    let lampAhead=Infinity;
    for(const lampZ of Y0){
      const delta=lampZ+lampTranslation-L9-action.distance;
      if(Math.abs(delta-2.4)<Math.abs(lampAhead-2.4))lampAhead=delta;
    }
    const passengerGlow=actualCabin?Math.exp(-Math.pow((lampAhead-2.4)/3.2,2)):0;
    // Cabin fill is folded into the shared hemisphere/key/fill rig; expose the
    // equivalent warm footwell level for performance inspection and tests.
    passengerLight=actualCabin?.065+passengerGlow*.19:0;
    // Exterior windows retain the same clear clone while scrolling and at rest.
    // Only the cabin view uses its separate, nearly invisible optical material.
    truck?.cabin?.setDetail?.(S.position.distanceToSquared(Y.position)<144);
    if(Z<.12)truck?.updateCabin(Fe,Er,Ue);
    transformPlatform.update(Z);
    const sprint=Math.round((truck?.state.driveBlend||0)*100),scenePercent=Math.round(Z*100);
    if(sprint!==lastSprint){lastSprint=sprint;if(meter)meter.style.width=`${sprint}%`;if(readout)readout.textContent=`SPRINT READY · ${String(sprint).padStart(3,'0')}%`;}
    if(scenePercent!==lastPercent){lastPercent=scenePercent;if(percent)percent.textContent=String(scenePercent).padStart(3,'0');}
    // Keep headlight beam decals and road glow as geometry; the former pair of
    // real-time spotlights is tracked for fit reporting but left outside the
    // scene graph to keep the PBR light loop at hemisphere + key + fill.
    ((y0.uniforms.uIntensity.value = (0.34 - $n * 0.12) * ut),
      (z0.opacity = (0.58 + action.runGain * 0.22 - $n * 0.1) * ut),
       (k.visible = !garageShowing&&z0.opacity > 0.015),
       ($.intensity = Math.max(.00001,garageShowing?0:c0 * ut)),
       (J.intensity = Math.max(.00001,garageShowing?0:c0 * ut)),
       (tailSpillMat.opacity = Math.max(0,garageShowing||actualCabin?0:(0.30+action.runGain*.38)*ut)));
     q0.visible=_0.visible=!garageShowing;
    const o3=!garageShowing&&!actualCabin&&action.visible&&ut>.02;
    o0.group.visible=o3;
    if(o3){
      lastNitro={
        throttle:l0*ut,boost:action.runGain*(1-action.departure),outroT:Pe*ut,
        visibilityGain:ut,alwaysActive:true,
      };
      o0.update(x0,lastNitro);
    }else lastNitro=null;
    const runBody = at ? 0 : action.runGain * (1 - Pe),
      ph = at
        ? 0
        : (layeredNoise(h0 * 1.4) * (0.0012 + l0 * 0.003 + p0 * 0.0025) +
            Math.sin(h0 * 12.0) * 0.0030 * runBody) * Kn,
      mh = at
        ? 0
        : (-l0 * 0.016 - (Pe > 0 ? Math.sin(Pe * Math.PI) * 0.028 : 0) +
            Math.sin(h0 * 5.2) * 0.011 * runBody) * Kn,
      Co = at ? 0 : (Math.sin(h0 * 1.1) * 0.024 + Math.sin(h0 * 5.7) * 0.017 * runBody) * (1 - Pe * 0.85) * Kn;
    if (
      (truck &&
        ((Y.visible = action.visible),
         Y.position.set(routeX+Co, ph, xt),
         (Y.rotation.x = mh),
         (Y.rotation.z = -Co * 0.38)),
      Z0 &&
        (Z0.rotation.z =
          D.x * 0.36 * $n + Co * 1.8 + layeredNoise(h0 * 0.9) * 0.01),
      Pe > 0.015 && ut > 0.01)
    ) {
      const Zn = Math.max(2.2, Math.min(72, 2.5 + xt * 0.76)),
        O9 = te((Pe - 0.015) / 0.14),
        br = 1 - te((Pe - 0.66) / 0.31);
      ((Be.visible = !0),
        (R0.visible = !0),
        Be.position.set(routeX+Co - .72, .77, xt - 2.02),
        R0.position.set(routeX+Co + .72, .77, xt - 2.02),
        Be.scale.set(1, 1, Zn),
        R0.scale.set(1, 1, Zn),
        (w0.opacity = Math.min(0.95, (0.28 + Pe * 0.68) * O9 * br)));
    } else ((Be.visible = !1), (R0.visible = !1), (w0.opacity = 0));
    // Refresh the shadow map on the tier's shadowEvery cadence (every frame on
    // high, every 2 on balanced, every 3 on economy) and immediately on sharp
    // steering offsets, instead of re-rendering the shadow pass every frame.
    const shadowEvery=Math.max(1,quality.shadowEvery||1);
    if(!i&&!actualCabin&&Y.visible&&(wr%shadowEvery===0||Math.abs(Co-lastShadowX)>.12)){
      a.shadowMap.needsUpdate=true;
      lastShadowZ=xt;lastShadowX=Co;
    }
    cinematicWorld.update(action,{travel:_e,carX:Co});
      const hudHidden=document.body.classList.contains('hud-hidden');
      const cs = samplePrimeCamera(Z,{hudHidden,aspect:S.aspect});
      if(garageShowing&&Z<.12){
        const shot=activeCabinViews.driver,blend=1-te((Z-.065)/.055);
        // Keep the existing window-exit motion, offset to each fitted eye.
        cs.pos.x+=(shot.p[0]-CABIN_VIEWS.driver.p[0])*blend;
        cs.pos.y+=(shot.p[1]-CABIN_VIEWS.driver.p[1])*blend;
        cs.pos.z+=(shot.p[2]-CABIN_VIEWS.driver.p[2])*blend;
        cs.tgt.x+=(shot.t[0]-CABIN_VIEWS.driver.t[0])*blend;
        cs.tgt.y+=(shot.t[1]-CABIN_VIEWS.driver.t[1])*blend;
        cs.tgt.z+=(shot.t[2]-CABIN_VIEWS.driver.t[2])*blend;
        cs.baseFov=ht.lerp(cs.baseFov,shot.fov,blend);
      }
     const garageBlend=Z>.23&&Z<.35?te((Z-.23)/.015)*(1-te((Z-.33)/.02)):0;
     if(garageBlend>0){
       let fov;
       if(garageInterior){
          const shot=activeCabinViews[garageView];
          garageShotPosition.set(...shot.p);garageShotTarget.set(...shot.t);fov=shot.fov;
       }else{
         const bounds=garageCar?.stats.bounds||truck?.stats.bounds,inset=hudHidden?.04:garagePanelInset;
         if(bounds&&(garageFrameBounds!==bounds||garageFrameView!==garageView||garageFrameAspect!==S.aspect||garageFrameInset!==inset)){
           garageFrame=fitGarageShot(GARAGE_SHOTS[garageView]||GARAGE_SHOTS.quarter,bounds,{aspect:S.aspect,left:inset});
           garageFrameBounds=bounds;garageFrameView=garageView;garageFrameAspect=S.aspect;garageFrameInset=inset;
         }
         if(garageFrame){garageShotPosition.copy(garageFrame.position);garageShotTarget.copy(garageFrame.target);fov=garageFrame.fov;}
       }
       if(fov){cs.pos.lerp(garageShotPosition,garageBlend);cs.tgt.lerp(garageShotTarget,garageBlend);cs.baseFov=ht.lerp(cs.baseFov,fov,garageBlend);cs.baseRoll*=1-garageBlend;}
     }
     if(Z<=.065&&cabinAvailable&&cabinView!=='driver'){
       const shot=activeCabinViews[cabinView];cs.pos.set(...shot.p);cs.tgt.set(...shot.t);cs.baseFov=shot.fov;cs.baseRoll=0;
     }
     cs.pos.x+=routeX;cs.tgt.x+=routeX;
     // The road, skyline and practical lights follow the live route, while two
     // shared-buffer decks are exposed only during the camera transfer.
     const scenicX=routeFlight?ht.lerp(routeFlight.fromX,routeX,sampleRouteFlight((now-routeFlight.start)/routeFlight.duration,{reducedMotion:at}).blend):routeX;
     for(const object of [C0,O0,K0,ne,J0,D0.points,re.mesh])if(object?.position)object.position.x=scenicX;
     cinematicWorld.group.position.x=scenicX;
     P.position.set(5.5+Y.position.x,9.5,Y.position.z+6.5);P.target.position.set(Y.position.x,.35,Y.position.z);P.target.updateMatrixWorld();A.position.x=-7.5+scenicX;
     L.copy(Le);
     const a3 = Math.min(1, x0 * 9.5);
     if(routeFlight){
       const flight=sampleRouteFlight((now-routeFlight.start)/routeFlight.duration,{reducedMotion:at});
       Le.lerpVectors(routeFlight.from,cs.pos,flight.blend);be.lerpVectors(routeFlight.target,cs.tgt,flight.blend);
       Le.y+=flight.lift;Le.z-=flight.pullback;
        if(flight.done){restoreParked(outgoingCar);outgoingCar=null;routeFlight=null;for(const[index,deck]of roadDecks.entries())deck.visible=index===routeIndex;if(!i)a.shadowMap.needsUpdate=true;}
     }else{Le.lerp(cs.pos,a3);be.lerp(cs.tgt,a3);}
    (
      I.subVectors(be, Le).normalize(),
      O.crossVectors(I, Q).normalize(),
      H.crossVectors(O, I).normalize());
    const speedK = at ? 0 : Math.min(1, Math.max(0, (Fe - 95) / 260));
    const sprintK = at || garageInterior ? 0 : action.runGain * (1 - Pe * 0.72) * Kn * (1 - garageBlend * 0.85);
    const gh = ((Le.x - L.x) * O.x + (Le.z - L.z) * O.z) / Math.max(x0, 0.008),
      _h = at ? 0 : ht.clamp(-gh * 0.014, -0.075, 0.075) * Kn * (1 - Pe * 0.8),
      vh = at||garageInterior ? 0 : (
        cs.baseRoll + _h +
        Math.sin(h0 * 1.9 + 0.4) * (speedK * 0.012 + action.runGain * 0.011) * (1 - Pe * 0.5)
      ) * Kn * (1-garageBlend);
    M0 += (vh - M0) * Math.min(1, x0 * 6);
      const Va = at||garageInterior ? 0 : Kn * (1 - Pe * 0.68) * (1-garageBlend*.82),
      N9 = D.x * 0.56 * Va,
      U9 = D.y * 0.24 * Va,
      xh = Math.max(0, (Fe - 90) / 260),
      l3 = at||garageInterior
        ? 0
        : (xh * 0.0034 + l0 * 0.0045 + p0 * 0.008 + sprintK * 0.0026) * (1 - Pe * 0.5) * Kn,
      yh = layeredNoise(h0 * 2.4) * l3,
      Mh = layeredNoise(h0 * 2.7 + 19.7) * l3;
    // Raw-speed camera buzz is applied to the look/roll angles so it reads as
    // violent speed while cameraPosition keeps settling for the automated rig.
    const angular = at || garageInterior ? 0 : Kn * (1 - garageBlend) * (1 - Pe * 0.38);
    const jitterPitch = angular * (layeredNoise(h0 * 5.6 + 7.1) * 0.58 + Math.sin(h0 * 24.0) * 0.42) *
      (speedK * 0.016 + action.runGain * 0.011 + l0 * 0.016 + p0 * 0.022);
    const jitterYaw = angular * (layeredNoise(h0 * 6.2 + 3.3) * 0.60 + Math.sin(h0 * 21.0 + 1.1) * 0.40) *
      (speedK * 0.011 + action.runGain * 0.008 + l0 * 0.012 + p0 * 0.017);
    const jitterRoll = angular * (layeredNoise(h0 * 5.0 + 12.7) * 0.55 + Math.sin(h0 * 19.0 + 2.4) * 0.45) *
      (speedK * 0.018 + action.runGain * 0.012 + l0 * 0.014 + p0 * 0.022);
     const cabinLookGain=garageInterior||Z<=.065&&cabinView!=='driver'?0:1;
    (S.position.set(
      Le.x + O.x * N9 + H.x * U9 + yh,
      Math.max(0.32, Le.y + O.y * N9 + H.y * U9 + Mh),
      Le.z + O.z * N9 + H.z * U9,
    ),
      K.set(
        be.x - D.x * (0.18 * $n + 0.14 * Va) * cabinLookGain,
        be.y + D.y * (0.09 * $n + 0.06 * Va) * cabinLookGain,
        be.z,
      ),
      S.up.copy(Q),
      S.lookAt(K),
      S.rotateX(jitterPitch),
      S.rotateY(jitterYaw),
      Math.abs(M0 + jitterRoll) > 2e-4 && S.rotateZ(M0 + jitterRoll));
     // Speed widens the lens as the sprint builds; scrolling impulses add a
     // quick surge on top so the exterior reacts immediately to input.
     const exteriorFov = garageInterior ? 0 : (
       action.runGain * 9.0 + action.transform * 2.6 +
       (l0 * 4.2 + Math.min(4.0, nt * 2.0)) * (1 - transformBlend * 0.35)
     ) * (1 - Pe * 0.45) * Kn;
     const c3 = cs.baseFov + exteriorFov * (1 - garageBlend * 0.85);
    if(actualCabin&&truck===jesko&&cabinView!=='seats')drawRearView(now);
    (Math.abs(S.fov - c3) > 0.04 &&
      ((S.fov += (c3 - S.fov) * Math.min(1, x0 * 6.5)),
      S.updateProjectionMatrix()),
      a.render(f, S),
      e &&
        e({
          speed: Fe,
          gear: `${Ue}`,
          rpm: Er,
          throttle: l0,
          progress: Z,
           camLabel:garageShowing?`${garageVehicleById(truck.stats.id).shortName} · ${garageInterior||Z<.09?'CABIN':cs.camIdx===1?'EXTERIOR':cs.camIdx===2?'SPRINT':'NIGHT DRIVE'}`:cameraLabels[cs.camIdx] || cameraLabels[0],
           camIdx: cs.camIdx,
         }));
    framesRendered++;lastDrawCost=+(performance.now()-frameStart).toFixed(2);
  }
  r3();
  function getGarageFraming(){
    if(Z<=.245||Z>=.33||(truck?.cabin?.views||CABIN_VIEWS)[garageView])return null;
    const bounds=garageCar?.stats.bounds||truck?.stats.bounds;if(!bounds)return null;
    const result={left:1,right:0,top:1,bottom:0,controlsRight:document.body.classList.contains('hud-hidden')?.04:garagePanelInset};
    const p=new z();Y.updateMatrixWorld(true);S.updateMatrixWorld(true);
    for(const x of [bounds.min[0],bounds.max[0]])for(const y of [bounds.min[1],bounds.max[1]])for(const z0 of [bounds.min[2],bounds.max[2]]){
      p.set(x,y,z0).applyMatrix4(Y.matrixWorld).project(S);
      result.left=Math.min(result.left,(p.x+1)/2);result.right=Math.max(result.right,(p.x+1)/2);
      result.top=Math.min(result.top,(1-p.y)/2);result.bottom=Math.max(result.bottom,(1-p.y)/2);
    }
    return result;
  }
  const s3 = () => ({
    calls: a.info.render.calls,
    triangles: a.info.render.triangles,
    geometries: a.info.memory.geometries,
    textures: a.info.memory.textures,
    programCount:a.info.programs.length,
    dpr: h,
    mirrors:{frames:mirrorFrames,width:mirrorTarget.width,height:mirrorTarget.height},
    targetFps,framesRendered,idlePaused,reducedMotion:at,lastDrawCpuMs:lastDrawCost,shadersPrepared,garageView,
    tier: i ? "mobile" : o ? "low-desktop" : "desktop",quality,world:cinematicWorld.stats,exhaust:{...o0.stats,visible:o0.group.visible,idleDraws:nitroIdleDraws},shadow:{enabled:a.shadowMap.enabled,size:P.shadow.mapSize.x,light:P.position.toArray(),target:P.target.position.toArray(),normalBias:P.shadow.normalBias},
     modelError,
     garage:{...garageModels.getState(),visible:garageShowing,visibleVehicleId:truck?.stats.id||DEFAULT_VEHICLE_ID,
        vehicle:truck?.stats||null,wheels:truck?.getRigState()||[],cabinMode:truck?.getOpticsMode()==='cabin',
        jeskoVisible:truck===jesko,extraHeadlampEffects:false,framing:getGarageFraming(),
        routeIndex,routeX,transitioning:!!routeFlight,visibleRoads:roadDecks.filter(deck=>deck.visible).length,
         renderedCars:(truck&&Y.visible?1:0)+(outgoingCar?.group.visible?1:0),residentCars:garageModels.getState().loadedIds.length+(jesko?1:0)},
    headlightFit:jesko?{sourceFitted:jesko.headlights.stats.sourceFitted,anchors:jesko.attachments.headlights,
      spots:[$.position.toArray(),J.position.toArray()],beams:[q0.position.toArray(),_0.position.toArray()],
      targets:[$.target.position.toArray(),J.target.position.toArray()],flareVisible:false}:null,
    cabinView,
    roadEffects:{
      laneCenter:W.position.x-ROAD_CENTER,
      passengerLight,
      windStrength:re.material.uniforms.uStorm.value,
      windVisible:re.mesh.visible,
    },
    vehicle: truck?.stats || null,
    vehicleRig:truck?.getRigState()||[],
    vehicleMotion: truck ? {
      progress: Z,
      wheelRotation: truck.wheels[0].obj.rotation.x,
      steeringAngle: truck.wheels[0].pivot.rotation.y,
      position: { x: Y.position.x, y: Y.position.y, z: Y.position.z },
      roadTravel:_e,
      speedKmh:sampleAction(Z).speedKmh,
      roadSpeed:sampleAction(Z).roadSpeed,
      cameraPosition: { x: S.position.x, y: S.position.y, z: S.position.z },
      transform:truck.state.transform,
      run:truck.state.run,
      runPhase:truck.state.phase,
      departure:sampleAction(Z).departure,
      visible:Y.visible,
      leftHip:truck.state.leftHip,
      rightHip:truck.state.rightHip,
      steeringRotation:truck.cabin?.steeringRotation??null,
       cabinGlassOpacity:truck.getCabinGlassOpacity(),
       optics:truck.getOpticsMode(),
       glass:truck.getGlassState(),
      steeringTilt:null,
      aero:truck.state.aero,
      driveBlend:truck.state.driveBlend,
      supportHeight:truck.state.supportHeight,
      flight:truck.state.flight,
    } : null,
  });
  return (
    (window.__novaPerf = s3),
    (window.__hwightPerf = s3),
    (window.__novaDebug = { scene: f, camera: S, renderer: a, cinematicWorld, vehicle: Y }),
    {
      setScroll: ye,
      wake,
      resize: ue,
      getPerfStats: s3,
      setGarageView(name){if(!['quarter','side','rear'].includes(name)&&!truck?.cabin?.views?.[name]&&!(truck===jesko&&CABIN_VIEWS[name]))return;garageView=name;wake();},
      preloadGarage(){return garageModels.preloadAll();},
      async setGarageVehicle(id){
        if(id!==DEFAULT_VEHICLE_ID)return false;
        return garageModels.select(id);
      },
      getGarageState(){return garageModels.getState();},
      subscribeGarage(listener){garageListeners.add(listener);listener(garageModels.getState());return()=>garageListeners.delete(listener);},
      triggerBackfire: (x0 = 1, Me = null) => o0.triggerBackfire(x0, Me),
      exhaustVFX: o0,
      dispose() {
         ((j0 = !0),
           garageModels.dispose(),garageListeners.clear(),
          Oe.forEach((x0) => clearTimeout(x0)),
          window.removeEventListener("resize", ue),
          window.removeEventListener("orientationchange", pe),
          window.visualViewport &&
            window.visualViewport.removeEventListener("resize", ue),
          window.removeEventListener("pointermove", R),
          cabinControls?.removeEventListener('click',handleCabinView),
          _ && _.dispose(),
           jesko?.dispose(),
          mirrorTarget.dispose(),
          transformPlatform.dispose(),
          cinematicWorld.dispose(),
          o0.dispose(),
          se.dispose(),
          tailSpillGeo.dispose(),
          tailSpillMat.dispose(),
          ee.dispose(),
          z0.dispose(),
          g0.dispose(),
          y0.dispose(),
          A0.dispose(),
          Q0.dispose(),
          w0.dispose(),
          J0.geometry.dispose(),
          J0.material.dispose(),
          D0.geometry.dispose(),
          D0.material.dispose(),
          re.geometry.dispose(),
          re.material.dispose(),
          a.dispose());
      },
    }
  );
}
export { createVehicleStage };
