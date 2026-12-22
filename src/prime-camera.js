import { z as Vector3 } from './vendor/three.js';
import { sampleAction, smooth01 } from './cinematic-math.js';
import { CABIN_EYE, CABIN_TARGET, CABIN_VIEWS } from './luxury-cabin.js';

// Source-fitted cabin -> side window -> the preserved exterior tour and rear chase.
export const cameraKeyframes = [
  { p: 0,     pos: CABIN_EYE,             target: CABIN_TARGET,      fov: CABIN_VIEWS.driver.fov },
  { p: 0.06,  pos: [.405,.97,-.005],      target: [.385,.948,3.1],    fov: 72 },
  { p: 0.08,  pos: [.51,.985,.06],        target: [.405,.948,2.5],    fov: 68 },
  { p: 0.11,  pos: [1.25,1.24,.40],      target: [0,.66,1.0],       fov: 62 },
  { p: 0.135, pos: [2.6,1.45,3.4],       target: [0,.60,.5],        fov: 52 },
  { p: 0.17,  pos: [0.0, 1.18, 6.55],    target: [0.0, 0.48, 0.0],   fov: 46 },
  { p: 0.26,  pos: [6.1, 1.12, 0.15],    target: [0.0, 0.50, 0.0],   fov: 46 },
  { p: 0.34,  pos: [-4.7, 1.12, -3.5],   target: [0.0, 0.50, 0.0],   fov: 47 },
  { p: 0.42,  pos: [0.0, 1.18, -6.45],   target: [0.0, 0.50, 0.0],   fov: 46 },
  { p: 0.48,  pos: [4.65, 1.20, -4.45],  target: [-0.30, 0.58, -0.2],fov: 48 },
  { p: 0.575, pos: [5.25, 1.02, -3.20],  target: [-0.50, 0.58, -0.28],fov: 49 },
  { p: 0.68,  pos: [4.55, 0.92, 4.55],   target: [-0.58, 0.60, 0.18], fov: 50 },
  { p: 0.735, pos: [4.35, 1.20, 5.35],   target: [-0.60, 0.64, 0.2], fov: 48 },
];

const position = new Vector3();
const target = new Vector3();

export function samplePrimeCamera(progress, { hudHidden = false, aspect = 16 / 9 } = {}) {
  const action = sampleAction(progress);
  const p = action.progress;
  let fov = 44;
  let roll = 0;

  if (p < 0.735) {
    let idx = cameraKeyframes.findIndex((k, i) => i > 0 && p <= k.p);
    if (idx < 1) idx = cameraKeyframes.length - 1;
    const a = cameraKeyframes[idx - 1];
    const b = cameraKeyframes[idx];
    const t = smooth01((p - a.p) / (b.p - a.p));
    position.set(...a.pos).lerp({ x: b.pos[0], y: b.pos[1], z: b.pos[2] }, t);
    target.set(...a.target).lerp({ x: b.target[0], y: b.target[1], z: b.target[2] }, t);
    fov = a.fov + (b.fov - a.fov) * t;
    if (p > 0.12) roll = Math.sin(t * Math.PI) * 0.016 * (idx % 2 ? 1 : -1);
  } else {
    const orbit = action.orbit;
    const start = Math.atan2(4.35, 5.35);
    const angle = start + orbit * (Math.PI - 0.24 - start);
    // Aggressive low banked chase: dive in close to the asphalt mid-orbit
    // (while matching the .735 keyframe exactly at orbit = 0), then whip wide.
    const arc = Math.sin(orbit * Math.PI);
    const radius = Math.hypot(4.35,5.35) - orbit * 0.65 - arc * 0.95;
    position.set(
      Math.sin(angle) * radius,
      1.20 + arc * (0.42 - action.runGain * 0.34),
      Math.cos(angle) * radius,
    );
    target.set(-0.60 * (1 - orbit), 0.64, 0.2);
    position.z += action.distance * 0.025;
    target.z += Math.min(28, action.distance * 0.28);
    target.y = 0.64 - action.departure * 0.18 - arc * 0.07;
    fov = 48 + arc * 5.2 + action.departure * 11;
    roll = -arc * 0.075;
  }
  if (hudHidden && p > .14 && p < 0.735) target.x = 0;
  if (aspect < 1.4 && p > .16) fov += 6;
  return {
    pos: position,
    tgt: target,
    baseFov: fov,
    baseRoll: roll,
    camIdx: p < 0.09 ? 0 : p < 0.48 ? 1 : p < 0.68 ? 2 : p < 0.89 ? 3 : 4,
  };
}
