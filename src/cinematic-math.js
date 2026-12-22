/** Scroll-authored Koenigsegg hypercar action; deterministic and reversible. */
export const clamp01 = x => Math.max(0, Math.min(1, x));
export const smooth01 = x => { const t = clamp01(x); return t * t * (3 - 2 * t); };

export function sampleAction(progress) {
  const p = clamp01(progress);
  // 0.48 -> 0.68: sprint readiness. Legacy aliases also serve historical studies;
  // the supplied main-site GLB has no fabricated active-aero deformation.
  const transform = clamp01((p - 0.48) / 0.20);
  // 0.635 -> 0.96: VMAX Sprint & Orbit
  const run = clamp01((p - 0.635) / 0.325);
  const runGain = smooth01((p - 0.60) / 0.095);
  const phase = run * Math.PI * 14;
  // 0.89 -> 0.98: Rear high-speed departure along +Z
  const departure = clamp01((p - 0.89) / 0.09);
  const distance = 175 * Math.pow(departure, 2.65);
  return {
    progress: p,
    transform,
    aero: transform,
    run,
    runGain,
    phase,
    departure,
    distance,
    orbit: smooth01((p - 0.735) / 0.155),
    flight: 0,
    roadSpeed: 56 + smooth01(p / 0.32) * 24 + transform * 28 + runGain * 44 + departure * 80,
    speedKmh: Math.round(108 + p * 150 + transform * 120 + runGain * 125 + departure * 100),
    visible: p < 0.993,
  };
}
