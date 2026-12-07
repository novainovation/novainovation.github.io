/**
 * Recovered from the public giahoai.bond frontend, 2026-12-05.
 * Original private source, local names and original module boundaries are unknown.
 * Behavior/math/shaders retained; module boundaries and descriptive names reconstructed.
 * See docs/FINDINGS.md and evidence/source-provenance.json.
 */
import {
  $e,
  G0,
  In,
  St,
  To,
  Ut,
  es,
  gi,
  lt,
  rr,
  st,
  tn,
  xe,
  z,
  zt,
} from "./vendor/three.js";
const exhaustPipes = [
    {
      x: -0.174,
      y: 0.46,
      z: -2.905,
      radius: 0.048,
      tiltX: -0.022,
      tiltY: -0.012,
    },
    {
      x: -0.06,
      y: 0.456,
      z: -2.905,
      radius: 0.048,
      tiltX: -0.022,
      tiltY: -0.004,
    },
    {
      x: 0.06,
      y: 0.456,
      z: -2.905,
      radius: 0.048,
      tiltX: -0.022,
      tiltY: 0.004,
    },
    {
      x: 0.174,
      y: 0.46,
      z: -2.905,
      radius: 0.048,
      tiltX: -0.022,
      tiltY: 0.012,
    },
  ],
  ah = `
vec3 mod289v3(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289v4(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute4(vec4 x) { return mod289v4(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt4(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise3D(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289v3(i);
  vec4 p = permute4(
    permute4(
      permute4(i.z + vec4(0.0, i1.z, i2.z, 1.0))
      + i.y + vec4(0.0, i1.y, i2.y, 1.0)
    )
    + i.x + vec4(0.0, i1.x, i2.x, 1.0)
  );

  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt4(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

float fbm3D(vec3 p) {
  float value = 0.0;
  float amp = 0.5;
  value += amp * snoise3D(p);
  p = p * 2.07 + vec3(13.1, 7.7, 19.3);
  amp *= 0.5;
  value += amp * snoise3D(p);
  p = p * 2.03 + vec3(5.3, 17.9, 11.1);
  amp *= 0.5;
  value += amp * snoise3D(p);
  p = p * 2.01 + vec3(9.7, 3.1, 23.7);
  amp *= 0.5;
  value += amp * snoise3D(p);
  return value;
}
`,
  T4 = `
uniform float uTime;
uniform float uSeed;
uniform float uIntensity;
uniform float uLength;
uniform float uWidthScale;
uniform float uTurbulence;
uniform float uSpeedDrag;

varying vec2 vUv;
varying float vAxial;
varying vec3 vViewNormal;
varying vec3 vViewPosition;
varying vec3 vFlowCoord;

${ah}

void main() {
  vUv = uv;
  float axial = clamp(uv.y, 0.0, 1.0);
  vAxial = axial;

  vec3 pos = position;

  // Dynamic length & radial breathing along exhaust axis (-Z)
  float radialBreath = uWidthScale * (0.92 + 0.14 * sin(uTime * 54.0 + uSeed * 9.0 + axial * 6.5));
  pos.x *= radialBreath;
  pos.y *= radialBreath;
  pos.z *= uLength;

  // High-velocity aerodynamic flow displacement (zero displacement at rigid pipe mouth)
  float flowSpeed = 24.0 + uSpeedDrag * 16.0;
  vec3 sampleP = vec3(
    pos.x * 9.5 + uSeed * 4.3,
    pos.y * 9.5 - uSeed * 3.1,
    axial * 3.2 - uTime * flowSpeed * 0.16 + uSeed * 11.7
  );

  float n1 = snoise3D(sampleP);
  float n2 = snoise3D(sampleP * 2.15 + vec3(7.4, -5.2, uTime * 3.2));
  float n3 = snoise3D(sampleP * 1.45 + vec3(-11.3, 8.9, -uTime * 2.4));

  float flexibility = pow(axial, 1.32);
  float turbAmp = (0.016 + uTurbulence * 0.044) * flexibility * (0.55 + uIntensity * 0.65);

  // Swirl + lateral whip + aerodynamic tip tearing
  float swirlAng = axial * 4.2 - uTime * 15.0 + uSeed * 6.2831;
  float swirlX = cos(swirlAng) * 0.008 * flexibility * uTurbulence;
  float swirlY = sin(swirlAng) * 0.008 * flexibility * uTurbulence;

  pos.x += (n1 * 0.85 + n2 * 0.42) * turbAmp + swirlX;
  pos.y += (n3 * 0.85 - n2 * 0.38) * turbAmp + swirlY + flexibility * flexibility * 0.018 * (1.0 - clamp(uSpeedDrag, 0.0, 0.85));
  pos.z -= n2 * 0.045 * flexibility * uLength * uTurbulence;

  // Approximate perturbed normal so Fresnel stays smooth over turbulent folds
  vec3 displacedNormal = normalize(normal + vec3(n1, n3, 0.0) * 0.35 * flexibility);

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  vViewPosition = -mvPosition.xyz;
  vViewNormal = normalize(normalMatrix * displacedNormal);
  vFlowCoord = vec3(pos.x * 13.0, pos.y * 13.0, axial * 4.4);

  gl_Position = projectionMatrix * mvPosition;
}
`,
  w4 = `
uniform float uTime;
uniform float uSeed;
uniform float uIntensity;
uniform float uShockStrength;
uniform float uBlueRatio;
uniform float uIsCrossPlane;
uniform float uHdrGain;

varying vec2 vUv;
varying float vAxial;
varying vec3 vViewNormal;
varying vec3 vViewPosition;
varying vec3 vFlowCoord;

${ah}

void main() {
  if (uIntensity <= 0.005) discard;

  float t = clamp(vAxial, 0.0, 1.0);
  vec3 N = normalize(vViewNormal);
  vec3 V = normalize(vViewPosition);

  // Strict Fresnel Softness — eliminates all geometric/polygon borders at every view angle
  float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
  float shellFresnel = pow(ndotv, 2.2);

  // For crossed internal planes, blend grazing angle fade + soft transverse core mask
  float radialFromCenter = clamp(abs(vUv.x * 2.0 - 1.0), 0.0, 1.0);
  float crossTransverse = pow(clamp(1.0 - radialFromCenter, 0.0, 1.0), 1.85);
  float crossGrazing = pow(ndotv, 1.35);
  float edgeMask = mix(shellFresnel, crossTransverse * (0.28 + 0.72 * crossGrazing), uIsCrossPlane);

  // Supersonic anisotropic 4-octave FBM turbulence (ragged tongues, zero uniform dots)
  float flowT = uTime * (14.5 + uIntensity * 7.5);
  vec3 q = vec3(
    vFlowCoord.x * 0.85 + uSeed * 5.7,
    vFlowCoord.y * 0.85 - uSeed * 4.1,
    vFlowCoord.z - flowT * 0.42 + uSeed * 9.3
  );
  float warp = fbm3D(q * 0.72 + vec3(0.0, 0.0, -flowT * 0.25));
  float fbmMain = fbm3D(q + vec3(warp * 0.85, -warp * 0.65, warp * 0.55));
  float turb = clamp(fbmMain * 0.5 + 0.5, 0.0, 1.0);

  // Axial density: solid right inside pipe nozzle, eroded organically into ragged tongues at tail
  float rootFade = smoothstep(0.0, 0.065, t);
  float tailErodeThreshold = mix(0.08, 0.86, pow(t, 0.92));
  float tongueShape = smoothstep(tailErodeThreshold - 0.22, tailErodeThreshold + 0.20, turb + (1.0 - t) * 0.46);
  float tailDissolve = pow(clamp(1.0 - t, 0.0, 1.0), 0.75);

  // 20-30Hz pressure flutter modulation (per-pipe phase)
  float flutter = 0.86 + 0.14 * sin(uTime * 155.0 + uSeed * 31.0 - t * 9.5)
                * (0.65 + 0.35 * cos(uTime * 112.0 + uSeed * 19.0));

  // Real-Life Lamborghini V12 Blackbody Palette (linear RGB calibrated for ACES + Bloom)
  vec3 colElectricViolet = vec3(0.08, 0.18, 0.95);   // #1d4ed8 electric deep blue-violet
  vec3 colPlasmaBlue     = vec3(0.28, 0.64, 1.00);   // #60a5fa bright hot blue
  vec3 colWhiteCore      = vec3(0.92, 0.97, 1.00);   // white-blue core (>1.5 HDR)
  vec3 colBrightOrange   = vec3(1.00, 0.36, 0.02);   // #ff6a00 blazing fuel orange
  vec3 colDeepCrimson    = vec3(0.55, 0.04, 0.02);   // #b91c1c deep cooling red tail

  // Blue stoichiometric combustion zone near nozzle mouth
  float blueExtent = mix(0.22, 0.44, clamp(uBlueRatio, 0.0, 1.0));
  float blueMask = smoothstep(blueExtent + 0.14, 0.04, t - (turb - 0.5) * 0.14);
  float whiteCoreMask = smoothstep(blueExtent * 0.72, 0.01, t) * pow(clamp(edgeMask, 0.0, 1.0), 1.2);

  // Mach / Shock Diamonds: 2-3 standing high-pressure nodes pulsing along the blue core
  float diamondZone = smoothstep(0.03, 0.09, t) * smoothstep(0.42, 0.24, t);
  float diamondWave = pow(clamp(cos(t * 46.0 - 2.35) * 0.5 + 0.5, 0.0, 1.0), 7.5);
  float diamondPulse = 0.72 + 0.28 * sin(uTime * 138.0 + uSeed * 23.0);
  float shockDiamonds = diamondZone * diamondWave * diamondPulse * uShockStrength * pow(clamp(edgeMask, 0.0, 1.0), 0.7);

  // Mid-body orange -> tattered crimson tail
  float orangeToRed = smoothstep(0.26, 0.88, t + (0.5 - turb) * 0.26);
  vec3 bodyColor = mix(colBrightOrange, colDeepCrimson, orangeToRed);

  // Hot white-orange boundary where blue plasma transitions to carbon-rich orange flame
  float transitionHeat = smoothstep(0.16, 0.30, t) * smoothstep(0.46, 0.28, t) * turb;
  bodyColor += vec3(0.85, 0.45, 0.12) * transitionHeat * 0.55;

  // Blend electric blue root with orange-red body
  vec3 blueZoneCol = mix(colElectricViolet, colPlasmaBlue, clamp(0.35 + turb * 0.65, 0.0, 1.0));
  vec3 flameColor = mix(bodyColor, blueZoneCol, blueMask);

  // Inject HDR white-blue core & Mach shock diamonds (values > 1.5 engage UnrealBloomPass cleanly)
  flameColor += colWhiteCore * whiteCoreMask * (1.25 * uHdrGain);
  flameColor += mix(colPlasmaBlue, colWhiteCore, 0.68) * shockDiamonds * (1.95 * uHdrGain);

  // Final alpha & additive energy
  float baseAlpha = rootFade * tongueShape * tailDissolve * edgeMask * uIntensity * flutter;
  float coreBoost = (whiteCoreMask * 0.42 + shockDiamonds * 0.55) * rootFade * uIntensity;
  float finalAlpha = clamp((baseAlpha * mix(1.05, 0.68, uIsCrossPlane)) + coreBoost, 0.0, 1.0);

  if (finalAlpha < 0.008) discard;

  vec3 hdrOutput = flameColor * (0.65 + uIntensity * 0.62) * finalAlpha;

  gl_FragColor = vec4(hdrOutput, finalAlpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,
  Mx = `
varying vec2 vUv;
varying vec3 vViewNormal;
varying vec3 vViewPosition;

void main() {
  vUv = uv;
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  vViewPosition = -mvPos.xyz;
  vViewNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mvPos;
}
`,
  Sx = `
uniform float uHeat;
uniform float uTime;
uniform float uSeed;

varying vec2 vUv;
varying vec3 vViewNormal;
varying vec3 vViewPosition;

void main() {
  if (uHeat <= 0.01) discard;

  // Inner barrel glows hottest deep inside & softly fades out at the outer metal rim
  float depthGrad = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.18, vUv.y);
  float ndotv = clamp(abs(dot(normalize(vViewNormal), normalize(vViewPosition))), 0.0, 1.0);
  float shimmer = 0.90 + 0.10 * sin(uTime * 42.0 + uSeed * 13.0 + vUv.x * 12.56);

  vec3 darkRed = vec3(0.45, 0.03, 0.01);
  vec3 hotOrange = vec3(1.15, 0.34, 0.03);
  vec3 whiteHot = vec3(1.55, 0.78, 0.38);

  vec3 col = mix(darkRed, hotOrange, clamp(uHeat * 1.15, 0.0, 1.0));
  col = mix(col, whiteHot, smoothstep(0.62, 1.0, uHeat) * depthGrad);

  float alpha = clamp(uHeat * depthGrad * (0.45 + 0.55 * pow(ndotv, 0.8)) * shimmer, 0.0, 0.92);
  if (alpha < 0.01) discard;

  gl_FragColor = vec4(col * alpha, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,
  Tx = `
attribute float aHeat;
varying vec2 vUv;
varying float vHeat;

void main() {
  vUv = uv;
  vHeat = aHeat;
  vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPosition;
}
`,
  wx = `
varying vec2 vUv;
varying float vHeat;

void main() {
  if (vHeat <= 0.01) discard;

  // Elongated velocity-streaked ember capsule with hot head & fading tail
  float dx = abs(vUv.x - 0.5) * 2.0;
  float dy = clamp(vUv.y, 0.0, 1.0);
  float widthMask = pow(clamp(1.0 - dx, 0.0, 1.0), 2.0);
  float lengthMask = smoothstep(0.0, 0.28, dy) * pow(clamp(1.0 - dy, 0.0, 1.0), 0.75);
  float core = widthMask * lengthMask;
  if (core < 0.015) discard;

  vec3 colHot = vec3(1.9, 1.45, 0.72);   // incandescent carbon white-yellow HDR
  vec3 colMid = vec3(1.35, 0.42, 0.04);  // bright ember orange
  vec3 colCool = vec3(0.65, 0.08, 0.02); // fading red spark

  vec3 col = mix(colCool, colMid, smoothstep(0.0, 0.55, vHeat));
  col = mix(col, colHot, smoothstep(0.55, 1.0, vHeat));

  float alpha = clamp(core * smoothstep(0.0, 0.25, vHeat), 0.0, 1.0);
  gl_FragColor = vec4(col * alpha, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;
function Ex(r = 0.048, e = 1, t = 36, n = 28) {
  const i = [],
    s = [],
    o = [],
    a = [];
  function l(h) {
    const d = 0.88 + 0.42 * Math.sin(Math.min(1, h * 2.6) * Math.PI * 0.5),
      f = Math.pow(Math.max(0, 1 - Math.pow(h, 1.38)), 0.72),
      m = 0.1 * (1 - h) + 0.03;
    return r * Math.max(m, d * f);
  }
  for (let h = 0; h <= n; h++) {
    const d = h / n,
      f = -d * e,
      m = l(d),
      v = 0.005,
      g = l(Math.max(0, d - v)),
      E =
        (l(Math.min(1, d + v)) - g) /
        (Math.min(1, d + v) - Math.max(0, d - v)) /
        -e;
    for (let y = 0; y <= t; y++) {
      const P = y / t,
        A = P * Math.PI * 2,
        T = Math.cos(A),
        C = Math.sin(A);
      i.push(T * m, C * m, f);
      const w = T,
        M = C,
        N = -E,
        F = 1 / Math.hypot(w, M, N);
      (s.push(w * F, M * F, N * F), o.push(P, d));
    }
  }
  const c = t + 1;
  for (let h = 0; h < n; h++)
    for (let d = 0; d < t; d++) {
      const f = h * c + d,
        m = f + c,
        v = m + 1,
        g = f + 1;
      (a.push(f, m, g), a.push(m, v, g));
    }
  const u = new Ut();
  return (
    u.setAttribute("position", new St(i, 3)),
    u.setAttribute("normal", new St(s, 3)),
    u.setAttribute("uv", new St(o, 2)),
    u.setIndex(a),
    u
  );
}
function bx(r = 0.048, e = 1, t = 6, n = 24) {
  const i = [0, Math.PI / 3, (2 * Math.PI) / 3],
    s = [],
    o = [],
    a = [],
    l = [];
  let c = 0;
  for (let h = 0; h < i.length; h++) {
    const d = i[h],
      f = Math.cos(d),
      m = Math.sin(d),
      v = -Math.sin(d),
      g = Math.cos(d);
    for (let S = 0; S <= n; S++) {
      const E = S / n,
        y = -E * e,
        P = 0.85 + 0.35 * Math.sin(Math.min(1, E * 2.5) * Math.PI * 0.5),
        A = Math.pow(Math.max(0, 1 - Math.pow(E, 1.35)), 0.72),
        T = r * 1.15 * Math.max(0.08, P * A);
      for (let C = 0; C <= t; C++) {
        const w = C / t,
          M = (w * 2 - 1) * T;
        (s.push(f * M, m * M, y), o.push(v, g, 0), a.push(w, E));
      }
    }
    const _ = t + 1;
    for (let S = 0; S < n; S++)
      for (let E = 0; E < t; E++) {
        const y = c + S * _ + E,
          P = y + _,
          A = P + 1,
          T = y + 1;
        (l.push(y, P, T), l.push(P, A, T));
      }
    c += (n + 1) * (t + 1);
  }
  const u = new Ut();
  return (
    u.setAttribute("position", new St(s, 3)),
    u.setAttribute("normal", new St(o, 3)),
    u.setAttribute("uv", new St(a, 2)),
    u.setIndex(l),
    u
  );
}
function Ax(r = 0.044, e = 0.11, t = 28, n = 8) {
  const i = new To(r, r * 0.86, e, t, n, !0);
  return (i.rotateX(Math.PI / 2), i.translate(0, 0, -e * 0.12), i);
}
function Cx() {
  const t = new Float32Array([
      -0.0065, 0, -0.052, 0.0065, 0, -0.052, 0.0065, 0, 0.052, -0.0065, 0,
      0.052, 0, -0.0065, -0.052, 0, 0.0065, -0.052, 0, 0.0065, 0.052, 0,
      -0.0065, 0.052,
    ]),
    n = new Float32Array([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1]),
    i = [0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7],
    s = new Ut();
  return (
    s.setAttribute("position", new st(t, 3)),
    s.setAttribute("uv", new st(n, 2)),
    s.setIndex(i),
    s
  );
}
class ExhaustVFX {
  constructor(e = {}) {
    ((this.config = {
      intensity: e.intensity ?? 1,
      length: e.length ?? 0.92,
      widthScale: e.widthScale ?? 1,
      turbulence: e.turbulence ?? 1,
      maxLightIntensity: e.maxLightIntensity ?? 4.6,
      hdrGain: e.hdrGain ?? 1.25,
      sparkCount: e.sparkCount ?? 120,
      sparkRate: e.sparkRate ?? 1,
      quality: e.quality ?? "desktop",
      pipeOffsets: e.pipeOffsets ?? exhaustPipes,
    }),
      (this.group = new zt()),
      (this.group.name = "Lamborghini_Exhaust_Volumetric_VFX"),
      (this.elapsed = 0),
      (this.prevThrottle = 0),
      (this.overrunCooldown = 0));
    const t = this.config.quality === "mobile";
    ((this.outerGeo = Ex(0.048, 1, t ? 20 : 28, t ? 16 : 20)),
      (this.crossGeo = bx(0.048, 1, t ? 4 : 5, t ? 14 : 18)),
      (this.heatGeo = Ax(0.044, 0.105, t ? 16 : 20, 6)),
      (this.pipes = []),
      this.buildPipes());
    const n = Math.max(1, this.config.pipeOffsets.length),
      i = this.config.pipeOffsets.reduce((a, l) => a + l.x, 0) / n,
      s = this.config.pipeOffsets.reduce((a, l) => a + l.y, 0) / n,
      o = Math.min(...this.config.pipeOffsets.map((a) => a.z));
    ((this.light = new rr(16738816, 0, 11.5, 1.45)),
      this.light.position.set(i, s - 0.02, o - 0.34),
      this.group.add(this.light),
      (this._colorOrange = new G0(16738816)),
      (this._colorBlue = new G0(6333946)),
      (this._colorMixed = new G0()),
      (this.sparkCount = this.config.sparkCount),
      (this.sparkGeo = Cx()),
      (this.sparkHeatArray = new Float32Array(this.sparkCount)),
      this.sparkGeo.setAttribute("aHeat", new es(this.sparkHeatArray, 1)),
      (this.sparkMat = new tn({
        vertexShader: Tx,
        fragmentShader: wx,
        transparent: !0,
        depthWrite: !1,
        blending: In,
        side: lt,
        forceSinglePass: !0,
      })),
      (this.sparkMesh = new gi(this.sparkGeo, this.sparkMat, this.sparkCount)),
      (this.sparkMesh.frustumCulled = !1),
      this.group.add(this.sparkMesh),
      (this.sparks = Array.from(
        {
          length: this.sparkCount,
        },
        () => ({
          active: !1,
          life: 0,
          maxLife: 0.35,
          pos: new z(0, -20, 0),
          vel: new z(),
          scaleW: 1,
          scaleL: 1,
        }),
      )),
      (this._dummy = new $e()),
      (this._lookTarget = new z()));
    for (let a = 0; a < this.sparkCount; a++)
      (this._dummy.position.set(0, -20, 0),
        this._dummy.scale.set(1e-4, 1e-4, 1e-4),
        this._dummy.updateMatrix(),
        this.sparkMesh.setMatrixAt(a, this._dummy.matrix));
    this.sparkMesh.instanceMatrix.needsUpdate = !0;
  }
  buildPipes() {
    const e = [1.37, 4.89, 8.63, 12.91];
    this.config.pipeOffsets.forEach((t, n) => {
      const i = e[n % e.length] + n * 0.71,
        s = new zt();
      (s.position.set(t.x, t.y, t.z),
        s.rotation.set(t.tiltX ?? -0.022, t.tiltY ?? 0, 0));
      const o = (t.radius ?? 0.048) / 0.048,
        a = (m) => ({
          uTime: {
            value: 0,
          },
          uSeed: {
            value: i,
          },
          uIntensity: {
            value: 0,
          },
          uLength: {
            value: this.config.length,
          },
          uWidthScale: {
            value: o * this.config.widthScale,
          },
          uTurbulence: {
            value: this.config.turbulence,
          },
          uSpeedDrag: {
            value: 0.3,
          },
          uShockStrength: {
            value: 0,
          },
          uBlueRatio: {
            value: 0.5,
          },
          uHdrGain: {
            value: this.config.hdrGain,
          },
          uIsCrossPlane: {
            value: m,
          },
        }),
        l = new tn({
          uniforms: a(0),
          vertexShader: T4,
          fragmentShader: w4,
          transparent: !0,
          depthWrite: !1,
          blending: In,
          side: lt,
          forceSinglePass: !0,
        }),
        c = new tn({
          uniforms: a(1),
          vertexShader: T4,
          fragmentShader: w4,
          transparent: !0,
          depthWrite: !1,
          blending: In,
          side: lt,
          forceSinglePass: !0,
        }),
        u = new tn({
          uniforms: {
            uHeat: {
              value: 0,
            },
            uTime: {
              value: 0,
            },
            uSeed: {
              value: i,
            },
          },
          vertexShader: Mx,
          fragmentShader: Sx,
          transparent: !0,
          depthWrite: !1,
          blending: In,
          side: lt,
          forceSinglePass: !0,
        }),
        h = new xe(this.outerGeo, l);
      ((h.visible = !1), (h.renderOrder = 6), (h.frustumCulled = !1));
      const d = new xe(this.crossGeo, c);
      ((d.visible = !1), (d.renderOrder = 7), (d.frustumCulled = !1));
      const f = new xe(this.heatGeo, u);
      ((f.visible = !1),
        (f.renderOrder = 5),
        f.scale.set(o, o, 1),
        s.add(f, h, d),
        this.group.add(s),
        this.pipes.push({
          index: n,
          seed: i,
          cfg: t,
          radiusScale: o,
          group: s,
          outerMesh: h,
          crossMesh: d,
          heatMesh: f,
          uniformList: [l.uniforms, c.uniforms],
          outerMat: l,
          crossMat: c,
          heatMat: u,
          popDelay: 0,
          popAge: 99,
          popDuration: 0.16,
          popPeak: 0,
          queuedPops: 0,
          envelope: 0,
          heat: 0,
          lenJitter: 0.85 + Math.random() * 0.3,
          flutterFreq: 21 + n * 2.7 + Math.random() * 3.5,
        }));
    });
  }
  triggerBackfire(e = 1, t = null) {
    const n = Math.max(0.25, Math.min(1.5, e)),
      i = t || this.pipes.map((s, o) => o).filter(() => Math.random() < 0.72);
    if (i.length < 2) {
      const s = Math.floor(Math.random() * this.pipes.length),
        o = (s + 1 + Math.floor(Math.random() * 2)) % this.pipes.length;
      (i.includes(s) || i.push(s), i.includes(o) || i.push(o));
    }
    (i.forEach((s, o) => {
      const a = this.pipes[s];
      a &&
        ((a.popDelay =
          o * (0.018 + Math.random() * 0.032) + Math.random() * 0.025),
        (a.popAge = 0),
        (a.popDuration = 0.08 + Math.random() * 0.27),
        (a.popPeak = n * (0.68 + Math.random() * 0.54)),
        (a.queuedPops = Math.random() < 0.45 ? 1 : 0),
        (a.lenJitter = 0.76 + Math.random() * 0.52));
    }),
      this.spawnSparks(Math.round(14 + n * 18), i));
  }
  setConfig(e = {}) {
    (Object.assign(this.config, e),
      e.pipeOffsets &&
        e.pipeOffsets.forEach((t, n) => {
          const i = this.pipes[n];
          i &&
            ((i.cfg = t),
            i.group.position.set(t.x, t.y, t.z),
            i.group.rotation.set(t.tiltX ?? -0.022, t.tiltY ?? 0, 0),
            t.radius && (i.radiusScale = t.radius / 0.048));
        }),
      this.pipes.forEach((t) => {
        t.uniformList.forEach((n) => {
          ((n.uTurbulence.value = this.config.turbulence),
            (n.uHdrGain.value = this.config.hdrGain),
            (n.uWidthScale.value = t.radiusScale * this.config.widthScale));
        });
      }));
  }
  spawnSparks(e = 8, t = null) {
    const n = Math.max(1, Math.round(e * this.config.sparkRate));
    let i = 0;
    for (let s = 0; s < this.sparkCount && i < n; s++) {
      const o = this.sparks[s];
      if (o.active) continue;
      const a =
          t && t.length
            ? t[i % t.length]
            : Math.floor(Math.random() * this.pipes.length),
        l = this.pipes[a] || this.pipes[0],
        c = (l.cfg.radius ?? 0.048) * 0.65,
        u = Math.random() * Math.PI * 2;
      ((o.active = !0),
        (o.maxLife = 0.2 + Math.random() * 0.3),
        (o.life = o.maxLife),
        o.pos.set(
          l.cfg.x + Math.cos(u) * c * Math.random(),
          l.cfg.y + Math.sin(u) * c * Math.random(),
          l.cfg.z - 0.04,
        ),
        o.vel.set(
          (Math.random() - 0.5) * 1.9,
          (Math.random() - 0.32) * 1.35,
          -(7.5 + Math.random() * 11),
        ),
        (o.scaleW = 0.65 + Math.random() * 0.85),
        (o.scaleL = 0.75 + Math.random() * 1.45),
        i++);
    }
  }
  update(e, t = {}) {
    const n = Math.min(Math.max(e, 0.001), 0.05),
      {
        throttle: i = 0,
        rpm: s = 1200,
        speedKmh: o = 0,
        outroT: a = 0,
        visibilityGain: l = 1,
        alwaysActive: c = !0,
        reduceMotion: u = !1,
      } = t,
      h = Math.max(0, Math.min(1, l));
    if (
      ((this.elapsed += n),
      (this.overrunCooldown = Math.max(0, this.overrunCooldown - n)),
      h <= 0.015)
    ) {
      (this.pipes.forEach((T) => {
        ((T.outerMesh.visible = !1),
          (T.crossMesh.visible = !1),
          (T.heatMesh.visible = !1));
      }),
        (this.light.intensity = 0),
        (this.prevThrottle = i));
      return;
    }
    const d = this.prevThrottle - i;
    (!u &&
      d > 0.14 &&
      s > 3600 &&
      this.overrunCooldown <= 0 &&
      (this.triggerBackfire(0.65 + Math.min(0.65, (s - 3600) / 4800)),
      (this.overrunCooldown = 0.24 + Math.random() * 0.18)),
      (this.prevThrottle = i));
    const f = Math.max(0, Math.min(1, (s - 2600) / 5600)),
      m = u
        ? 0.74
        : 0.8 +
          0.16 * Math.sin(this.elapsed * 3.1) +
          0.1 * Math.cos(this.elapsed * 7.1),
      v = c ? m * h : 0,
      g = Math.max(
        v,
        i > 0.35 ? ((i - 0.32) / 0.68) * (0.65 + f * 0.45) * h : 0,
        a > 0.02 ? (0.78 + a * 0.42) * h : 0,
      ),
      _ = Math.max(0.28, Math.min(1, o / 300));
    let S = 0,
      E = 0;
    const y = [];
    for (let T = 0; T < this.pipes.length; T++) {
      const C = this.pipes[T];
      let w = 0;
      if (C.popPeak > 0.01)
        if (C.popDelay > 0) C.popDelay -= n;
        else {
          C.popAge += n;
          const u0 = C.popAge / Math.max(0.06, C.popDuration);
          if (u0 < 1) {
            const U = Math.min(1, u0 / 0.14),
              v0 = Math.pow(1 - Math.max(0, (u0 - 0.14) / 0.86), 1.65),
              I0 = 0.8 + 0.2 * Math.sin(this.elapsed * 165 + C.seed * 19);
            w = C.popPeak * U * v0 * I0 * h;
          } else
            C.queuedPops > 0
              ? ((C.queuedPops -= 1),
                (C.popDelay = 0.04 + Math.random() * 0.08),
                (C.popAge = 0),
                (C.popDuration = 0.08 + Math.random() * 0.14),
                (C.popPeak *= 0.62 + Math.random() * 0.22),
                (C.lenJitter = 0.72 + Math.random() * 0.45))
              : (C.popPeak = 0);
        }
      const M = u
          ? 0.86
          : 0.74 +
            0.18 *
              Math.sin(
                this.elapsed * C.flutterFreq * Math.PI * 2 + C.seed * 11,
              ) +
            0.12 *
              Math.cos(
                this.elapsed * (C.flutterFreq * 1.43) * Math.PI * 2 +
                  C.seed * 5.3,
              ),
        N =
          0.8 +
          0.36 * (0.5 + 0.5 * Math.sin(this.elapsed * 4.6 + C.seed * 7.1)),
        F = g * M * N,
        V = a > 0.05 ? 2.6 : c ? 1.15 : 0;
      !u &&
        V > 0 &&
        h > 0.25 &&
        C.popPeak <= 0.01 &&
        Math.random() < n * V &&
        ((C.popDelay = Math.random() * 0.06),
        (C.popAge = 0),
        (C.popDuration = 0.1 + Math.random() * 0.2),
        (C.popPeak = 0.78 + Math.random() * 0.48),
        (C.lenJitter = 0.82 + Math.random() * 0.52));
      const X = Math.min(1.45, Math.max(w, F) * this.config.intensity),
        e0 = X > C.envelope ? 28 : 14;
      C.envelope += (X - C.envelope) * Math.min(1, n * e0);
      const G = Math.min(
          1,
          (C.envelope * 0.85 + f * 0.22 + (c ? 0.28 : 0)) * h,
        ),
        j = G > C.heat ? 4.5 : 1.35;
      C.heat += (G - C.heat) * Math.min(1, n * j);
      const W = C.envelope > 0.018;
      if (
        ((C.outerMesh.visible = W),
        (C.crossMesh.visible = W),
        (C.heatMesh.visible = C.heat > 0.025),
        W)
      ) {
        y.push(T);
        const u0 = Math.min(1.25, (g * 0.95 + w * 0.72) * (0.75 + 0.25 * M)),
          U = Math.min(1, 0.38 + g * 0.45 + (w > 0.5 ? 0.22 : 0)),
          v0 =
            this.config.length *
            C.lenJitter *
            (0.32 + Math.min(1.15, C.envelope) * 0.88) *
            (0.92 + 0.14 * M),
          I0 =
            C.radiusScale *
            this.config.widthScale *
            (0.88 + Math.min(0.45, C.envelope * 0.32)),
          B0 = Math.max(0.14, v0);
        for (let t0 = 0; t0 < C.uniformList.length; t0++) {
          const a0 = C.uniformList[t0];
          ((a0.uTime.value = this.elapsed),
            (a0.uIntensity.value = C.envelope),
            (a0.uLength.value = B0),
            (a0.uWidthScale.value = I0),
            (a0.uSpeedDrag.value = _),
            (a0.uShockStrength.value = u0),
            (a0.uBlueRatio.value = U));
        }
        ((S += C.envelope), (E += C.envelope * U));
      }
      C.heatMesh.visible &&
        ((C.heatMat.uniforms.uHeat.value = C.heat),
        (C.heatMat.uniforms.uTime.value = this.elapsed));
    }
    y.length > 0 &&
      S > 0.75 &&
      Math.random() < n * (18 + S * 16) &&
      this.spawnSparks(2 + Math.floor(S * 1.8), y);
    const P = S / Math.max(1, this.pipes.length);
    if (P > 0.018) {
      const T = Math.min(0.48, (E / Math.max(0.001, S)) * 0.42);
      (this._colorMixed.copy(this._colorOrange).lerp(this._colorBlue, T),
        this.light.color.copy(this._colorMixed));
      const C =
        0.88 +
        0.12 * Math.sin(this.elapsed * 145) * Math.cos(this.elapsed * 97);
      this.light.intensity = Math.min(
        this.config.maxLightIntensity,
        P * (this.config.maxLightIntensity * 0.78) * C,
      );
    } else this.light.intensity = 0;
    let A = !1;
    for (let T = 0; T < this.sparkCount; T++) {
      const C = this.sparks[T];
      if (!C.active) continue;
      if (((A = !0), (C.life -= n), C.life <= 0)) {
        ((C.active = !1),
          (this.sparkHeatArray[T] = 0),
          this._dummy.position.set(0, -20, 0),
          this._dummy.scale.set(1e-4, 1e-4, 1e-4),
          this._dummy.updateMatrix(),
          this.sparkMesh.setMatrixAt(T, this._dummy.matrix));
        continue;
      }
      const w = Math.exp(-n * 2.4);
      ((C.vel.x *= w),
        (C.vel.z *= w),
        (C.vel.y -= 5.8 * n),
        C.pos.addScaledVector(C.vel, n),
        C.pos.y < 0.022 &&
          ((C.pos.y = 0.022),
          (C.vel.y = Math.abs(C.vel.y) * 0.42),
          (C.vel.x += (Math.random() - 0.5) * 0.8)));
      const M = Math.max(0, Math.min(1, C.life / C.maxLife));
      this.sparkHeatArray[T] = M;
      const N = C.vel.length(),
        F = Math.min(2.8, Math.max(0.45, N * 0.11)) * C.scaleL;
      (this._dummy.position.copy(C.pos),
        this._lookTarget.copy(C.pos).add(C.vel),
        this._dummy.lookAt(this._lookTarget),
        this._dummy.scale.set(
          C.scaleW * (0.5 + 0.5 * M),
          C.scaleW * (0.5 + 0.5 * M),
          F,
        ),
        this._dummy.updateMatrix(),
        this.sparkMesh.setMatrixAt(T, this._dummy.matrix));
    }
    A &&
      ((this.sparkMesh.instanceMatrix.needsUpdate = !0),
      (this.sparkGeo.attributes.aHeat.needsUpdate = !0));
  }
  dispose() {
    (this.outerGeo.dispose(),
      this.crossGeo.dispose(),
      this.heatGeo.dispose(),
      this.sparkGeo.dispose(),
      this.sparkMat.dispose(),
      this.pipes.forEach((e) => {
        (e.outerMat.dispose(), e.crossMat.dispose(), e.heatMat.dispose());
      }));
  }
}
function createExhaustVFX(r = {}) {
  return new ExhaustVFX(r);
}
export { createExhaustVFX, exhaustPipes };
