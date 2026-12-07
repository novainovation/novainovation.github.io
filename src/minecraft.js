/**
 * Recovered from the public giahoai.bond frontend, 2026-12-05.
 * Original private source, local names and original module boundaries are unknown.
 * Behavior/math/shaders retained; module boundaries and descriptive names reconstructed.
 * See docs/FINDINGS.md and evidence/source-provenance.json.
 */
import {
  Da,
  Dn,
  Gu,
  Kc,
  Pt,
  Rn,
  Wc,
  et,
  jc,
  jt,
  ju,
  lt,
  mt,
  uv,
  xe,
  zt,
} from "./vendor/three.js";
const At = 1 / 16;
function Ns(r, e, t, n, i, s, o = 64, a = 64, l = !1, c = !1) {
  const u = t / o,
    h = (t + i) / o,
    d = 1 - n / a,
    f = 1 - (n + s) / a,
    m = e * 4,
    v = l ? h : u,
    g = l ? u : h,
    _ = c ? f : d,
    S = c ? d : f;
  (r.setXY(m + 0, v, _),
    r.setXY(m + 1, g, _),
    r.setXY(m + 2, v, S),
    r.setXY(m + 3, g, S));
}
function Gs(r, e, t, n, i, s, o = 0) {
  const a = new Rn(r * At + o, e * At + o, t * At + o),
    l = a.attributes.uv;
  return (
    Ns(l, 0, n + t + r, i + t, t, e),
    Ns(l, 1, n, i + t, t, e),
    Ns(l, 2, n + t, i, r, t),
    Ns(l, 3, n + t + r, i, r, t, 64, 64, !1, !0),
    Ns(l, 4, n + t, i + t, r, e),
    Ns(l, 5, n + t + r + t, i + t, r, e),
    (l.needsUpdate = !0),
    new xe(a, s)
  );
}
function O1(r, e, t, n, i, s, o, a, l) {
  const c = new zt(),
    u = Gs(r, e, t, n, i, a, 0),
    h = Gs(r, e, t, s, o, l, 0.035);
  return (
    (u.position.y = -0.75 / 2),
    (h.position.y = -0.75 / 2),
    c.add(u, h),
    c
  );
}
function createMinecraftViewer({
  canvas: r,
  skinUrl: e,
  initialCapeUrl: t = "/assets/images/capes/hero.png",
}) {
  if (!r) return null;
  const n =
    matchMedia("(pointer: coarse)").matches ||
    navigator.maxTouchPoints > 0 ||
    Math.min(window.innerWidth, window.innerHeight) <= 768;
  let i;
  try {
    i = new Gu({
      canvas: r,
      antialias: !0,
      alpha: !0,
      powerPreference: "high-performance",
    });
  } catch {
    return null;
  }
  (i.setPixelRatio(Math.min(window.devicePixelRatio || 1, n ? 1.75 : 1.5)),
    (i.outputColorSpace = et));
  const s = new Wc(),
    o = new jt(34, 1, 0.1, 40);
  (o.position.set(0, 1.04, 3.95), o.lookAt(0, 0.96, 0));
  const a = new uv(16777215, 1.6),
    l = new Da(16777215, 1.2);
  l.position.set(2.5, 4.2, 3.8);
  const c = new Da(9741240, 0.7);
  (c.position.set(-3.2, 2.2, -3.5), s.add(a, l, c));
  const u = new jc(),
    h = u.load(e, () => {
      h.needsUpdate = !0;
    });
  ((h.colorSpace = et),
    (h.magFilter = mt),
    (h.minFilter = mt),
    (h.generateMipmaps = !1));
  const d = new Pt({
      map: h,
      roughness: 0.78,
      metalness: 0.04,
    }),
    f = new Pt({
      map: h,
      transparent: !0,
      alphaTest: 0.08,
      roughness: 0.75,
      metalness: 0.04,
      side: lt,
    }),
    m = new zt();
  ((m.position.y = 0.04), s.add(m));
  const v = new zt();
  v.position.set(0, 24 * At, 0);
  const g = Gs(8, 8, 8, 0, 0, d, 0);
  g.position.y = 4 * At;
  const _ = Gs(8, 8, 8, 32, 0, f, 0.055);
  ((_.position.y = 4 * At), v.add(g, _), m.add(v));
  const S = new zt();
  S.position.set(0, 18 * At, 0);
  const E = Gs(8, 12, 4, 16, 16, d, 0),
    y = Gs(8, 12, 4, 16, 32, f, 0.04);
  (S.add(E, y), m.add(S));
  const P = O1(3, 12, 4, 40, 16, 40, 32, d, f);
  (P.position.set(-5.5 * At, 24 * At, 0), m.add(P));
  const A = O1(3, 12, 4, 32, 48, 48, 48, d, f);
  (A.position.set(5.5 * At, 24 * At, 0), m.add(A));
  const T = O1(4, 12, 4, 0, 16, 0, 32, d, f);
  (T.position.set(-2 * At, 12 * At, 0), m.add(T));
  const C = O1(4, 12, 4, 16, 48, 0, 48, d, f);
  (C.position.set(2 * At, 12 * At, 0), m.add(C));
  const w = new zt();
  (w.position.set(0, 23.6 * At, -2.25 * At), (w.rotation.x = 0.14), m.add(w));
  const M = 10,
    N = 10 * At,
    V = (16 * At) / M,
    X = 0.042,
    e0 = new Pt({
      color: 1447709,
      roughness: 0.7,
      metalness: 0.2,
    }),
    G = new Pt({
      color: 16777215,
      roughness: 0.6,
      metalness: 0.1,
    }),
    j = new Map(),
    W = [];
  let u0 = w;
  for (let $ = 0; $ < M; $++) {
    const J = new zt();
    $ > 0 && (J.position.y = -V);
    const m0 = new Rn(N, V + 0.001, X),
      g0 = 1 - $ / M,
      y0 = 1 - ($ + 1) / M,
      q0 = m0.attributes.uv;
    (q0.setXY(5 * 4 + 0, 1, g0),
      q0.setXY(5 * 4 + 1, 0, g0),
      q0.setXY(5 * 4 + 2, 1, y0),
      q0.setXY(5 * 4 + 3, 0, y0),
      q0.setXY(4 * 4 + 0, 0, g0),
      q0.setXY(4 * 4 + 1, 1, g0),
      q0.setXY(4 * 4 + 2, 0, y0),
      q0.setXY(4 * 4 + 3, 1, y0),
      (q0.needsUpdate = !0));
    const _0 = new xe(m0, [e0, e0, e0, e0, G, G]);
    ((_0.position.y = -V / 2),
      (_0.position.z = -X / 2),
      J.add(_0),
      u0.add(J),
      W.push(J),
      (u0 = J));
  }
  function U($, J) {
    if (j.has($)) {
      J(j.get($));
      return;
    }
    const m0 = u.load($, () => {
      ((m0.colorSpace = et),
        (m0.magFilter = mt),
        (m0.minFilter = mt),
        (m0.generateMipmaps = !1),
        (m0.needsUpdate = !0),
        j.set($, m0),
        J(m0));
    });
  }
  function v0($, J = !1) {
    if (!$) {
      w.visible = !1;
      return;
    }
    ((w.visible = !0),
      U($, (m0) => {
        ((G.map = m0), (G.needsUpdate = !0));
      }),
      J && ((d0 = !1), (B0 = Math.PI * 0.88)));
  }
  t && v0(t, !1);
  const I0 = new xe(
    new Kc(0.52, 0.56, 48),
    new Dn({
      color: 9741240,
      transparent: !0,
      opacity: 0.28,
      side: lt,
    }),
  );
  ((I0.rotation.x = -Math.PI / 2), (I0.position.y = 0.01), s.add(I0));
  let B0 = -0.36,
    t0 = B0,
    a0 = 0.04,
    f0 = 0.04,
    d0 = !1,
    C0 = "stand",
    O0 = !1,
    K0 = 0,
    ne = 0,
    Y0 = !1;
  (r.addEventListener("pointerdown", ($) => {
    ((O0 = !0),
      (d0 = !1),
      (K0 = $.clientX),
      (ne = $.clientY),
      r.setPointerCapture($.pointerId));
  }),
    r.addEventListener("pointermove", ($) => {
      if (!O0) return;
      const J = $.clientX - K0,
        m0 = $.clientY - ne;
      ((K0 = $.clientX),
        (ne = $.clientY),
        (B0 += J * 0.012),
        (a0 = Math.max(-0.35, Math.min(0.45, a0 + m0 * 0.008))));
    }));
  const W0 = () => {
    O0 = !1;
  };
  (r.addEventListener("pointerup", W0),
    r.addEventListener("pointercancel", W0));
  function B($) {
    ((C0 = $),
      $ === "back"
        ? ((d0 = !1), (B0 = Math.PI * 0.9), (a0 = 0.08))
        : $ === "front" || $ === "stand"
          ? ((d0 = !1), (B0 = -0.36), (a0 = 0.04))
          : $ === "showcase"
            ? (d0 = !0)
            : $ === "walk" && ((d0 = !1), (B0 = -0.45), (a0 = 0.05)));
  }
  function Ae() {
    const $ = r.parentElement;
    if (!$) return;
    const J = Math.max(240, $.clientWidth),
      m0 = Math.max(250, $.clientHeight);
    (i.setSize(J, m0, !1), (o.aspect = J / m0), o.updateProjectionMatrix());
  }
  Ae();
  const J0 = new ResizeObserver(Ae);
  r.parentElement && J0.observe(r.parentElement);
  const q = new ju();
  let D0 = !1,
    re = 0;
  function k0() {
    const $ = Math.min(q.getDelta(), 0.05),
      J = q.elapsedTime;
    (d0 && !O0 && (B0 += $ * 0.48),
      (t0 += (B0 - t0) * Math.min(1, $ * 8)),
      (f0 += (a0 - f0) * Math.min(1, $ * 8)),
      (m.rotation.y = t0),
      (m.rotation.x = f0 * 0.35),
      C0 === "walk"
        ? ((T.rotation.x = Math.sin(J * 3.2) * 0.38),
          (C.rotation.x = -Math.sin(J * 3.2) * 0.38),
          (P.rotation.x = -Math.sin(J * 3.2) * 0.38 * 0.75),
          (A.rotation.x = Math.sin(J * 3.2) * 0.38 * 0.75))
        : ((T.rotation.x = 0.03),
          (C.rotation.x = -0.03),
          (P.rotation.x = Math.sin(J * 1.6) * 0.04),
          (A.rotation.x = -Math.sin(J * 1.6) * 0.04)),
      (P.rotation.z = -0.055 - Math.sin(J * 1.6) * 0.018),
      (A.rotation.z = 0.055 + Math.sin(J * 1.6) * 0.018),
      (v.rotation.y = Math.sin(J * 1.1) * 0.1),
      (v.rotation.x = Math.sin(J * 1.7) * 0.035));
    const m0 = C0 === "walk" ? 0.28 : 0.15;
    w.rotation.x = m0 + Math.sin(J * 2.2) * 0.04;
    for (let g0 = 0; g0 < W.length; g0++) {
      const y0 = Math.sin(J * 4.2 - g0 * 0.45) * (0.032 + g0 * 0.006);
      W[g0].rotation.x = g0 === 0 ? y0 * 0.35 : y0;
    }
    i.render(s, o);
  }
  function D() {
    if (
      Y0 ||
      !D0 ||
      document.hidden ||
      document.body.classList.contains("hud-hidden") ||
      document.body.classList.contains("needs-landscape")
    ) {
      re = 0;
      return;
    }
    ((re = requestAnimationFrame(D)), k0());
  }
  function R() {
    if (Y0) return;
    const $ =
      D0 &&
      !document.hidden &&
      !document.body.classList.contains("hud-hidden") &&
      !document.body.classList.contains("needs-landscape");
    $ && !re
      ? (Ae(), q.getDelta(), (re = requestAnimationFrame(D)))
      : !$ && re && (cancelAnimationFrame(re), (re = 0));
  }
  const Y = new IntersectionObserver(
    ($) => {
      var J;
      ((D0 = !!((J = $[0]) != null && J.isIntersecting)), R());
    },
    {
      threshold: 0.01,
      rootMargin: "120px 0px",
    },
  );
  Y.observe(r);
  const c0 = new MutationObserver(R);
  return (
    c0.observe(document.body, {
      attributes: !0,
      attributeFilter: ["class"],
    }),
    document.addEventListener("visibilitychange", R),
    k0(),
    {
      setCape($, J = !1) {
        (v0($, J), D0 && k0());
      },
      setPose($) {
        (B($), D0 && k0());
      },
      dispose() {
        ((Y0 = !0),
          re && cancelAnimationFrame(re),
          Y.disconnect(),
          c0.disconnect(),
          document.removeEventListener("visibilitychange", R),
          J0.disconnect(),
          i.dispose());
      },
    }
  );
}
export { createMinecraftViewer };
