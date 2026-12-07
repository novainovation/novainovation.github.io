/**
 * Recovered from the public giahoai.bond frontend, 2026-12-05.
 * Original private source, local names and original module boundaries are unknown.
 * Behavior/math/shaders retained; module boundaries and descriptive names reconstructed.
 * See docs/FINDINGS.md and evidence/source-provenance.json.
 */
import { gsap } from "./vendor/animation.js";
const Vx =
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="22" y1="9" x2="16" y2="15"></line><line x1="16" y1="9" x2="22" y2="15"></line></svg>',
  Gx =
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>';
function createAudio(r) {
  const e = document.getElementById("audio"),
    t = document.getElementById("mute"),
    n = document.getElementById("audio-icon");
  e && ((e.src = r.src), (e.volume = 0.32));
  function i() {
    return !!(e && !e.paused && !e.muted && e.volume > 0.01);
  }
  function s() {
    const o = i();
    (t &&
      (t.classList.toggle("is-playing", o),
      t.setAttribute("aria-pressed", o ? "true" : "false")),
      n && (n.innerHTML = o ? Gx : Vx));
  }
  return (
    t &&
      e &&
      t.addEventListener("click", () => {
        e.paused
          ? ((e.muted = !1), e.play().then(s).catch(s))
          : ((e.muted = !e.muted), s());
      }),
    e &&
      (e.addEventListener("play", s),
      e.addEventListener("pause", s),
      e.addEventListener("error", s)),
    s(),
    {
      play() {
        e && e.play().then(s).catch(s);
      },
    }
  );
}
function initCountUps() {
  const r = new IntersectionObserver(
    (e) =>
      e.forEach((t) => {
        if (!t.isIntersecting) return;
        const n = t.target,
          i = Number(n.dataset.count),
          s = performance.now(),
          o = (a) => {
            const l = Math.min((a - s) / 1400, 1);
            ((n.textContent = Math.round(i * (1 - Math.pow(1 - l, 3)))),
              l < 1 && requestAnimationFrame(o));
          };
        (requestAnimationFrame(o), r.unobserve(n));
      }),
    {
      threshold: 0.5,
    },
  );
  document.querySelectorAll("[data-count]").forEach((e) => r.observe(e));
}
function createIntroFX(r, e) {
  if (!r)
    return {
      triggerWarp: () => {},
      stop: () => {},
    };
  const t = window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    n = r.getContext("2d", {
      alpha: !0,
    });
  if (!n || t)
    return {
      triggerWarp: () => {},
      stop: () => {},
    };
  let i = 0,
    s = 0,
    o = 1,
    a = 0,
    l = !1,
    c = !1;
  const u = [],
    h = [],
    d = [],
    f = [],
    m = [
      {
        rx: -0.06,
        ry: -0.04,
      },
      {
        rx: 0.06,
        ry: -0.04,
      },
      {
        rx: -0.03,
        ry: 0.03,
      },
      {
        rx: 0.03,
        ry: 0.03,
      },
      {
        rx: 0,
        ry: -0.07,
      },
      {
        rx: 0,
        ry: 0.06,
      },
    ];
  function v() {
    ((o = Math.min(window.devicePixelRatio || 1, 1.5)),
      (i = window.innerWidth),
      (s = window.innerHeight),
      (r.width = Math.round(i * o)),
      (r.height = Math.round(s * o)),
      n.setTransform(o, 0, 0, o, 0, 0));
  }
  v();
  function g(P = !1) {
    const A = m[Math.floor(Math.random() * m.length)];
    return {
      x: i * 0.5 + A.rx * Math.min(i, s) + (Math.random() - 0.5) * 32,
      y: s * 0.5 + A.ry * Math.min(i, s) + (Math.random() - 0.5) * 28,
      vx: (Math.random() - 0.5) * 0.42,
      vy: -(0.32 + Math.random() * 0.58),
      r: 16 + Math.random() * 26,
      alpha: 0.04 + Math.random() * 0.07,
      life: P ? Math.random() : 0,
    };
  }
  for (let P = 0; P < 36; P++) u.push(g(!0));
  for (let P = 0; P < 48; P++)
    d.push({
      x: Math.random() * i,
      y: Math.random() * s,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -(0.35 + Math.random() * 0.85),
      r: 0.5 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.55,
    });
  const _ = (P) => {
    if (!(l || c)) {
      if (e && matchMedia("(pointer: fine)").matches) {
        const A = (P.clientX / Math.max(1, i) - 0.5) * 2,
          T = (P.clientY / Math.max(1, s) - 0.5) * 2;
        e.style.transform = `perspective(1200px) rotateX(${(-T * 12).toFixed(2)}deg) rotateY(${(A * 12).toFixed(2)}deg)`;
      }
      h.length < 45 &&
        h.push({
          x: P.clientX,
          y: P.clientY,
          vx: (Math.random() - 0.5) * 0.7,
          vy: -(0.2 + Math.random() * 0.5),
          r: 7 + Math.random() * 11,
          alpha: 0.22,
          isSpark: Math.random() < 0.35,
        });
    }
  };
  (window.addEventListener("resize", v, {
    passive: !0,
  }),
    window.addEventListener("pointermove", _, {
      passive: !0,
    }));
  function S() {
    if (l || c) return;
    ((c = !0), e && (e.style.transform = ""));
    const P = i * 0.5,
      A = s * 0.5;
    f.length = 0;
    for (let T = 0; T < 140; T++) {
      const C = T < 45,
        w = C
          ? (T % 2 === 0 ? -0.24 : Math.PI - 0.24) +
            (Math.random() - 0.5) * 0.35
          : Math.random() * Math.PI * 2,
        M = (C ? 14 : 7) + Math.random() * 22;
      f.push({
        x: P + (Math.random() - 0.5) * 30,
        y: A + (Math.random() - 0.5) * 24,
        vx: Math.cos(w) * M,
        vy: Math.sin(w) * M,
        len: 20 + Math.random() * 55,
        width: 0.7 + Math.random() * 2.4,
        alpha: 0.65 + Math.random() * 0.35,
        cyan: T % 5 === 0,
      });
    }
  }
  function E() {
    if (!l && ((a = requestAnimationFrame(E)), !document.hidden))
      if ((n.clearRect(0, 0, i, s), c)) {
        let P = 0;
        n.lineCap = "round";
        for (let A = 0; A < f.length; A++) {
          const T = f[A];
          if (
            ((T.x += T.vx),
            (T.y += T.vy),
            (T.vx *= 1.06),
            (T.vy *= 1.06),
            (T.len *= 1.04),
            (T.alpha *= 0.94),
            T.alpha < 0.015)
          )
            continue;
          P++;
          const C = Math.hypot(T.vx, T.vy) || 1,
            w = T.x - (T.vx / C) * T.len,
            M = T.y - (T.vy / C) * T.len,
            N = n.createLinearGradient(w, M, T.x, T.y);
          (N.addColorStop(0, "rgba(255, 255, 255, 0)"),
            N.addColorStop(
              1,
              T.cyan
                ? `rgba(212, 212, 216, ${(T.alpha * 0.85).toFixed(3)})`
                : `rgba(237, 237, 239, ${T.alpha.toFixed(3)})`,
            ),
            (n.strokeStyle = N),
            (n.lineWidth = T.width),
            n.beginPath(),
            n.moveTo(w, M),
            n.lineTo(T.x, T.y),
            n.stroke());
        }
        P === 0 && y();
      } else {
        for (let P = 0; P < u.length; P++) {
          const A = u[P];
          if (
            ((A.x += A.vx),
            (A.y += A.vy),
            (A.r += 0.14),
            (A.life += 0.007),
            A.life >= 1)
          ) {
            u[P] = g(!1);
            continue;
          }
          const T = A.alpha * Math.sin(A.life * Math.PI);
          if (T <= 0.002) continue;
          const C = n.createRadialGradient(A.x, A.y, 0, A.x, A.y, A.r);
          (C.addColorStop(0, `rgba(226, 232, 240, ${T.toFixed(3)})`),
            C.addColorStop(
              0.55,
              `rgba(148, 163, 184, ${(T * 0.45).toFixed(3)})`,
            ),
            C.addColorStop(1, "rgba(0, 0, 0, 0)"),
            (n.fillStyle = C),
            n.beginPath(),
            n.arc(A.x, A.y, A.r, 0, Math.PI * 2),
            n.fill());
        }
        for (let P = 0; P < d.length; P++) {
          const A = d[P];
          ((A.x += A.vx),
            (A.y += A.vy),
            (A.phase += 0.04),
            A.y < -8 && ((A.y = s + 8), (A.x = Math.random() * i)));
          const T = A.alpha * (0.55 + 0.45 * Math.sin(A.phase));
          ((n.fillStyle = `rgba(255, 255, 255, ${T.toFixed(3)})`),
            n.beginPath(),
            n.arc(A.x, A.y, A.r, 0, Math.PI * 2),
            n.fill());
        }
        for (let P = h.length - 1; P >= 0; P--) {
          const A = h[P];
          if (
            ((A.x += A.vx), (A.y += A.vy), (A.alpha *= 0.93), A.alpha < 0.01)
          ) {
            h.splice(P, 1);
            continue;
          }
          if (A.isSpark)
            ((n.fillStyle = `rgba(255, 255, 255, ${(A.alpha * 2.2).toFixed(3)})`),
              n.fillRect(A.x - 1, A.y - 1, 2, 2));
          else {
            const T = n.createRadialGradient(A.x, A.y, 0, A.x, A.y, A.r);
            (T.addColorStop(
              0,
              `rgba(255, 255, 255, ${(A.alpha * 0.55).toFixed(3)})`,
            ),
              T.addColorStop(1, "rgba(255, 255, 255, 0)"),
              (n.fillStyle = T),
              n.beginPath(),
              n.arc(A.x, A.y, A.r, 0, Math.PI * 2),
              n.fill());
          }
        }
      }
  }
  function y() {
    l ||
      ((l = !0),
      a && cancelAnimationFrame(a),
      window.removeEventListener("resize", v),
      window.removeEventListener("pointermove", _),
      n.clearRect(0, 0, i, s));
  }
  return (
    (a = requestAnimationFrame(E)),
    {
      triggerWarp: S,
      stop: y,
    }
  );
}
function initSignature() {
  const r = document.getElementById("nova-signature-stage");
  if (!r) return;
  let e = 0;
  function t() {
    const n = performance.now();
    if (n - e < 1800) return;
    e = n;
    const i = r.querySelector("svg");
    if (!i || !i.parentNode) return;
    const s = i.cloneNode(!0);
    i.parentNode.replaceChild(s, i);
  }
  (r.addEventListener("mouseenter", t, {
    passive: !0,
  }),
    r.addEventListener("click", t));
}
function initPresence(r) {
  if (!r || typeof WebSocket > "u") return;
  const e = Array.from(document.querySelectorAll("[data-lanyard-dot]")),
    t = Array.from(document.querySelectorAll("[data-lanyard-text]"));
  if (!e.length && !t.length) return;
  const n = {
    unknown: { label: 'DISCORD', color: '#718096' },
    online: {
      label: "ONLINE",
      color: "#f4f4f5",
    },
    idle: {
      label: "IDLE",
      color: "#d4d4d8",
    },
    dnd: {
      label: "DO NOT DISTURB",
      color: "#a1a1aa",
    },
    offline: {
      label: "OFFLINE",
      color: "#71717a",
    },
  };
  function i(a) {
    const l = n[a] || n.unknown;
    (e.forEach((c) => {
      ((c.style.background = l.color), (c.style.boxShadow = "none"));
    }),
      t.forEach((c) => {
        c.textContent = l.label;
      }));
  }
  i('unknown');
  let s,
    o = null;
  try {
    ((s = new WebSocket("wss://api.lanyard.rest/socket")),
      (s.onmessage = (a) => {
        try {
          const l = JSON.parse(a.data);
          l.op === 1 && l.d && l.d.heartbeat_interval
            ? (s.send(
                JSON.stringify({
                  op: 2,
                  d: {
                    subscribe_to_id: String(r),
                  },
                }),
              ),
              o && clearInterval(o),
              (o = setInterval(() => {
                s.readyState === WebSocket.OPEN &&
                  s.send(
                    JSON.stringify({
                      op: 3,
                    }),
                  );
              }, l.d.heartbeat_interval)))
            : l.op === 0 && l.d && l.d.discord_status && i(l.d.discord_status);
        } catch {}
      }),
      (s.onerror = () => {
        o && clearInterval(o);
        i('unknown');
      }),
      (s.onclose = () => {
        o && clearInterval(o);
        i('unknown');
      }));
  } catch {}
}
function createLoader({ onEnter: r }) {
  const e = document.getElementById("page-loader-screen"),
    t = document.getElementById("loader-center-stage"),
    n = document.getElementById("spider-actor-wrap"),
    i = document.getElementById("spider-silk-line"),
    s = document.getElementById("spider-silk-canvas"),
    o = document.getElementById("curtain-path-top"),
    a = document.getElementById("curtain-path-bottom"),
    l = document.getElementById("curtain-stroke-top"),
    c = document.getElementById("curtain-stroke-bottom"),
    u = document.getElementById("loader-radial-backdrop"),
    h = document.getElementById("loader-auto-status"),
    d = document.getElementById("intro-fx-canvas");
  if (!e)
    return (
      r && r(),
      {
        setProgress: () => {},
        setModelReady: () => {},
      }
    );
  const f = createIntroFX(d, t);
  let m = !1,
    v = !1,
    g = !1;
  function _() {
    if (!n || !i || !s) return;
    const A = n.getBoundingClientRect(),
      T = Math.round(A.left + A.width / 2),
      C = Math.round(A.top + 30);
    (i.setAttribute("x1", T),
      i.setAttribute("y1", 0),
      i.setAttribute("x2", T),
      i.setAttribute("y2", C),
      (i.style.strokeDasharray = C),
      m || (i.style.strokeDashoffset = C));
  }
  (window.addEventListener("resize", _, {
    passive: !0,
  }),
    setTimeout(_, 40));
  function S(A) {
    if (!o || !a) {
      A && A();
      return;
    }
    const T = 760,
      C = performance.now();
    function w(M) {
      const N = Math.min((M - C) / T, 1),
        F = N < 0.5 ? 4 * N * N * N : 1 - Math.pow(-2 * N + 2, 3) / 2,
        V = 50 - 75 * F,
        X = 50 - 54 * F,
        e0 = 50 + 75 * F,
        G = 50 + 54 * F;
      (o.setAttribute(
        "d",
        `M 0 0 L 100 0 L 100 ${X.toFixed(2)} Q 50 ${V.toFixed(2)} 0 ${X.toFixed(2)} Z`,
      ),
        a.setAttribute(
          "d",
          `M 0 ${G.toFixed(2)} Q 50 ${e0.toFixed(2)} 100 ${G.toFixed(2)} L 100 100 L 0 100 Z`,
        ),
        l &&
          (l.setAttribute(
            "d",
            `M 0 ${X.toFixed(2)} Q 50 ${V.toFixed(2)} 100 ${X.toFixed(2)}`,
          ),
          (l.style.opacity = Math.max(0, 1 - N * 1.1).toFixed(2))),
        c &&
          (c.setAttribute(
            "d",
            `M 0 ${G.toFixed(2)} Q 50 ${e0.toFixed(2)} 100 ${G.toFixed(2)}`,
          ),
          (c.style.opacity = Math.max(0, 0.65 - N * 0.8).toFixed(2))),
        u && (u.style.opacity = Math.max(0, 1 - N * 1.25).toFixed(2)),
        N < 1 ? requestAnimationFrame(w) : A && A());
    }
    requestAnimationFrame(w);
  }
  function E() {
    m ||
      ((m = !0),
      (e.style.pointerEvents = "none"),
      h && (h.style.opacity = "0"),
      _(),
      e.classList.add("katana-slashing"),
      f.triggerWarp(),
      s && i && ((s.style.opacity = "1"), (i.style.strokeDashoffset = "0")),
      setTimeout(() => {
        n && n.classList.add("spider-recoil");
      }, 140),
      setTimeout(() => {
        (n &&
          (n.classList.remove("spider-recoil"),
          n.classList.add("spider-zipped-up")),
          s &&
            ((s.style.transition =
              "transform 0.6s cubic-bezier(0.4, 0, 0.1, 1), opacity 0.35s 0.2s"),
            (s.style.transform = "translateY(-120vh)")));
      }, 250),
      setTimeout(() => {
        ((e.style.background = "transparent"),
          l &&
            (l.setAttribute("d", "M 0 50 Q 50 50 100 50"),
            (l.style.opacity = "1")),
          c &&
            (c.setAttribute("d", "M 0 50 Q 50 50 100 50"),
            (c.style.opacity = "0.65")),
          r && r(),
          S(() => {
            ((e.style.transition = "opacity 0.32s ease"),
              (e.style.opacity = "0"),
              setTimeout(() => {
                (f.stop(), e.remove());
              }, 340));
          }));
      }, 380));
  }
  function y() {
    g && v && E();
  }
  (setTimeout(() => {
    ((g = !0), y());
  }, 650),
    setTimeout(() => {
      ((v = !0), (g = !0), E());
    }, 9e3));
  const P = () => {
    ((v = !0), (g = !0), E());
  };
  return (
    window.addEventListener("wheel", P, {
      once: !0,
      passive: !0,
    }),
    window.addEventListener("pointerdown", P, {
      once: !0,
      passive: !0,
    }),
    window.addEventListener("keydown", P, {
      once: !0,
      passive: !0,
    }),
    {
      setProgress(A) {
        h &&
          !m &&
          (h.textContent =
            A >= 99 ? "ENTERING COCKPIT..." : `LOADING 3D MODEL // ${A}%`);
      },
      setModelReady() {
        ((v = !0), y());
      },
    }
  );
}
function initViewCounter() {
  const e = "hwight_profile_views_count";
  let t = parseInt(localStorage.getItem(e), 10);
  (isNaN(t) || t < 1280) && (t = 1280);
  const n = t,
    i = t + 1;
  localStorage.setItem(e, i);
  const s = document.getElementById("hero-views-count"),
    o = document.getElementById("hud-views-count"),
    a = document.querySelector("[data-view-counter]"),
    l = document.getElementById("footer-views-count");
  function c(h, d, f = 800) {
    const m = performance.now(),
      v = document.querySelector(".hs-views");
    v &&
      (v.classList.add("view-bumped"),
      setTimeout(() => v.classList.remove("view-bumped"), 900));
    function g(_) {
      const S = Math.min((_ - m) / f, 1),
        E = 1 - Math.pow(1 - S, 3),
        y = Math.round(h + (d - h) * E),
        P = y.toLocaleString("vi-VN");
      (s && (s.textContent = P),
        o && (o.textContent = P),
        a && ((a.dataset.count = y), (a.textContent = P)),
        l && (l.textContent = P),
        S < 1 && requestAnimationFrame(g));
    }
    requestAnimationFrame(g);
  }
  const u = Math.max(1280, n - 5);
  (c(u, i, 1200),
    setInterval(() => {
      const h = parseInt(localStorage.getItem(e), 10) || i,
        d = h + 1;
      (localStorage.setItem(e, d), c(h, d, 600));
    }, 45e3));
}
const jx = "Asia/Ho_Chi_Minh",
  Jx = [
    "Chủ Nhật",
    "Thứ Hai",
    "Thứ Ba",
    "Thứ Tư",
    "Thứ Năm",
    "Thứ Sáu",
    "Thứ Bảy",
  ];
function Qx(r) {
  const e = new Intl.DateTimeFormat("en-GB", {
      timeZone: jx,
      hour12: !1,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      weekday: "short",
    }).formatToParts(r),
    t = (i) => {
      var s;
      return (
        ((s = e.find((o) => o.type === i)) == null ? void 0 : s.value) ?? ""
      );
    },
    n = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(t("weekday"));
  return {
    h: t("hour") === "24" ? "00" : t("hour"),
    m: t("minute"),
    s: t("second"),
    d: t("day"),
    mo: t("month"),
    y: t("year"),
    wd: n,
  };
}
function initClock() {
  const r = (o) => document.querySelectorAll(o),
    e = r("[data-live-time]"),
    t = r("[data-live-hm]"),
    n = r("[data-live-sec]"),
    i = r("[data-live-date]");
  function s() {
    const o = Qx(new Date()),
      a = `${o.h}:${o.m}:${o.s}`,
      l = `${Jx[o.wd] ?? ""}, ${o.d}/${o.mo}/${o.y}`;
    (e.forEach((c) => {
      c.textContent = a;
    }),
      t.forEach((c) => {
        c.textContent = `${o.h}:${o.m}`;
      }),
      n.forEach((c) => {
        c.textContent = o.s;
      }),
      i.forEach((c) => {
        c.textContent = l;
      }));
  }
  (s(),
    setTimeout(
      () => {
        (s(), setInterval(s, 1e3));
      },
      1e3 - (Date.now() % 1e3),
    ));
}
function initSpotlights() {
  matchMedia("(pointer: fine)").matches &&
    document.querySelectorAll("[data-spotlight]").forEach((r) => {
      let e = null,
        t = 0,
        n = 0,
        i = 0;
      (r.addEventListener(
        "pointerenter",
        () => {
          e = r.getBoundingClientRect();
        },
        {
          passive: !0,
        },
      ),
        r.addEventListener(
          "pointermove",
          (s) => {
            ((n = s.clientX),
              (i = s.clientY),
              !t &&
                (t = requestAnimationFrame(() => {
                  t = 0;
                  const o = e || r.getBoundingClientRect();
                  !o.width ||
                    !o.height ||
                    (r.style.setProperty(
                      "--mx",
                      `${(n - o.left).toFixed(1)}px`,
                    ),
                    r.style.setProperty("--my", `${(i - o.top).toFixed(1)}px`));
                })));
          },
          {
            passive: !0,
          },
        ),
        r.addEventListener(
          "pointerleave",
          () => {
            (t && (cancelAnimationFrame(t), (t = 0)), (e = null));
          },
          {
            passive: !0,
          },
        ));
    });
}
function updateActivePill(r, e = !1) {
  const t = document.getElementById("dock-active-glow");
  if (!t || !r) return;
  const n = e || matchMedia("(prefers-reduced-motion: reduce)").matches,
    i = r.offsetLeft,
    s = r.offsetWidth;
  if (s) {
    if (n) {
      gsap.set(t, {
        x: i,
        width: s,
        opacity: 1,
      });
      return;
    }
    gsap.to(t, {
      x: i,
      width: s,
      opacity: 1,
      duration: 0.24,
      ease: "power2.out",
      overwrite: !0,
    });
  }
}
let nc = null;
function refreshReveals() {
  nc && nc();
}
function initReveals() {
  const r = matchMedia("(prefers-reduced-motion: reduce)").matches,
    e = Array.from(document.querySelectorAll(".reveal-up")),
    t = Array.from(document.querySelectorAll(".skill-bar-fill[data-level]"));
  function n(a) {
    if (!a || a.dataset.revealed === "1") return;
    ((a.dataset.revealed = "1"),
      a.classList.add("is-revealed"),
      a.querySelectorAll(".skill-bar-fill[data-level]").forEach((c) => {
        c.style.width = `${c.dataset.level || 0}%`;
      }));
  }
  if (r) {
    (e.forEach((a) => n(a)),
      t.forEach((a) => {
        a.style.width = `${a.dataset.level || 0}%`;
      }));
    return;
  }
  document.querySelectorAll("#sector-01 .reveal-up").forEach((a) => n(a));
  const i = Array.from(
      document.querySelectorAll(
        "#sector-02 .reveal-up, #sector-03 .reveal-up, #sector-04 .reveal-up",
      ),
    ),
    s = () => {
      var l;
      if (document.body.classList.contains("needs-landscape")) return;
      const a =
        ((l = window.visualViewport) == null ? void 0 : l.height) ||
        window.innerHeight ||
        800;
      i.forEach((c) => {
        if (c.dataset.revealed === "1") return;
        const u = c.getBoundingClientRect();
        u.height > 0 && u.top < a * 0.98 && u.bottom > 0 && n(c);
      });
    };
  nc = s;
  const o = new IntersectionObserver(
    (a) => {
      document.body.classList.contains("needs-landscape") ||
        a.forEach((l) => {
          l.isIntersecting && (n(l.target), o.unobserve(l.target));
        });
    },
    {
      threshold: 0.02,
      rootMargin: "80px 0px 80px 0px",
    },
  );
  (i.forEach((a) => o.observe(a)), s());
}
function initCardEffects() {
  (initSpotlights(), initReveals());
}
export {
  createAudio,
  createLoader,
  initCardEffects,
  initClock,
  initCountUps,
  initPresence,
  initSignature,
  initViewCounter,
  refreshReveals,
  updateActivePill,
};
