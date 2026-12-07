/**
 * Recovered from the public giahoai.bond frontend, 2026-12-05.
 * Original private source, local names and original module boundaries are unknown.
 * Behavior/math/shaders retained; module boundaries and descriptive names reconstructed.
 * See docs/FINDINGS.md and evidence/source-provenance.json.
 */
import { Lenis, ScrollTrigger, gsap } from "./vendor/animation.js";
import { profile } from "./profile.js";
import { renderSections } from "./ui.js";
import {
  createAudio,
  initCardEffects,
  initClock,
  initCountUps,
  initPresence,
  initSignature,
  refreshReveals,
  updateActivePill,
} from "./effects.js";
import { createVehicleStage } from "./scene.js";
import { createSetupViewer } from "./setup-viewer.js";
import { mapSceneProgress } from "./scene-timeline.js";
import { createRiftIntro } from './rift-intro.js';
import { initLiquidGlass } from './liquid-glass.js';
import { initMusicIsland } from './music-island.js';
import "./styles/fonts.css";
import "./styles/site.css";
import "./styles/nova.css";
import './styles/cinematic.css';
gsap.registerPlugin(ScrollTrigger);
document.title = `${profile.name} — Personal Portfolio`;
renderSections(document.getElementById("app"), profile);
const A4 = document.getElementById("hud-speed"),
  C4 = document.getElementById("hud-gear"),
  R4 = document.getElementById("hud-cam-label"),
  zl = document.getElementById("hero-cockpit-card"),
  _r = Array.from(document.querySelectorAll(".dock-link"));
let P4 = "",
  L4 = "",
  I4 = "";
function updateTelemetry({ speed: r, gear: e, camLabel: t }) {
  if (document.body.classList.contains("hud-hidden")) return;
  const n = String(r).padStart(3, "0"),
    i = String(e);
  (A4 && n !== P4 && ((P4 = n), (A4.textContent = n)),
    C4 && i !== L4 && ((L4 = i), (C4.textContent = i)),
    R4 && t !== I4 && ((I4 = t), (R4.textContent = t)));
}
const lh = createAudio(profile.music);
let ic = null;
const rc = createRiftIntro({
    onEnter: () => {
      (document.body.classList.add("entered"),
        ic && ic.start(),
        lh.play(),
        _r[0] && updateActivePill(_r[0]),
        setTimeout(() => {
          ScrollTrigger.refresh();
          const r = document.querySelector(".dock-link.active") || _r[0];
          r && updateActivePill(r);
        }, 220));
    },
  }),
  D4 = document.getElementById("audio"),
  ch = () => {
    D4 && D4.paused && lh.play();
  };
window.addEventListener("pointerdown", ch, {
  once: !0,
  passive: !0,
});
window.addEventListener("wheel", ch, {
  once: !0,
  passive: !0,
});
const Yr = createVehicleStage({
  canvas: document.getElementById("hypercar-canvas"),
  onTelemetry: updateTelemetry,
  onLoadProgress: (r) => rc.setProgress(r),
  onModelReady: model => {
    rc.setModelReady();
    if (!model) showToast('Không tải được model xe. Hãy tải lại trang.');
  },
});
var G4;
Yr ||
  ((G4 = document.getElementById("webgl-stage")) == null ||
    G4.classList.add("no-webgl"),
  rc.setModelReady());
let setupViewer=null;
const setupCanvas=document.getElementById('setup-canvas');
if(setupCanvas){
  const setupObserver=new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting&&!setupViewer){setupViewer=createSetupViewer({canvas:setupCanvas});setupObserver.disconnect();}
  },{rootMargin:'100px'});
  setupObserver.observe(setupCanvas);
}
const F1 = document.getElementById("toast");
let N4 = null;
function showToast(r) {
  F1 &&
    ((F1.textContent = r),
    F1.classList.add("show"),
    clearTimeout(N4),
    (N4 = setTimeout(() => F1.classList.remove("show"), 1800)));
}
document.querySelectorAll('[data-setup-view]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-setup-view]').forEach(other => other.classList.toggle('active', other === button));
    setupViewer?.setView(button.dataset.setupView);
  });
});
initCountUps();
initClock();
initCardEffects();
initMusicIsland({ audioController: lh });
initLiquidGlass();
initSignature();
initPresence(profile.discord.userId);
const oy =
    (matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0) &&
    Math.min(window.innerWidth, window.innerHeight) <= 920,
  U4 = document.getElementById("rotate-device-gate"),
  O4 = document.getElementById("rotate-lock-btn"),
  F4 = document.getElementById("rotate-gate-hint");
let k4 = null;
function updateOrientationGate() {
  var o, a;
  const r =
      ((o = window.visualViewport) == null ? void 0 : o.width) ||
      window.innerWidth,
    e =
      ((a = window.visualViewport) == null ? void 0 : a.height) ||
      window.innerHeight,
    t =
      matchMedia("(pointer: coarse)").matches ||
      matchMedia("(hover: none)").matches ||
      navigator.maxTouchPoints > 0,
    n = e > r,
    i = Math.min(r, e) <= 920,
    s = t && n && i;
  if (
    (document.body.classList.toggle("needs-landscape", s),
    U4 && U4.setAttribute("aria-hidden", s ? "false" : "true"),
    k4 === !0 && !s)
  ) {
    const l = () => {
      (Yr != null && Yr.resize && Yr.resize(),
        ScrollTrigger.refresh(),
        refreshReveals(),
        updateScrollProgress(window.scrollY, 0));
      const c = document.querySelector(".dock-link.active") || _r[0];
      c && updateActivePill(c, !0);
    };
    (l(), setTimeout(l, 160), setTimeout(l, 380));
  }
  k4 = s;
}
updateOrientationGate();
O4 &&
  O4.addEventListener("click", async () => {
    try {
      if (
        (document.documentElement.requestFullscreen &&
          !document.fullscreenElement &&
          (await document.documentElement.requestFullscreen()),
        screen.orientation && typeof screen.orientation.lock == "function")
      ) {
        (await screen.orientation.lock("landscape"), updateOrientationGate());
        return;
      }
    } catch {}
    (F4 &&
      (F4.textContent = "MỞ KHÓA XOAY MÀN HÌNH TRÊN MÁY & XOAY NGANG THIẾT BỊ"),
      showToast("Hãy mở khóa xoay màn hình và xoay ngang điện thoại"));
  });
const Bi = oy
  ? null
  : new Lenis({
      duration: 1.12,
      easing: (r) => Math.min(1, 1.001 - Math.pow(2, -10 * r)),
      smoothWheel: !0,
    });
ic = Bi;
Bi && Bi.stop();
let B4 = window.scrollY,
  hh = -1,
  z4 = -1;
const walkCaption=document.querySelector('#sector-walk .cinema-caption');
function updateScrollProgress(r, e = 0) {
  hh = r;
  const t = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight,
    ),
    n = mapSceneProgress(r, t);
  if(walkCaption)walkCaption.style.opacity=String(Math.max(0,Math.min(1,(.84-n)/.025)));
  document.body.classList.toggle('cinema-active',n>.455&&n<.98);
  if ((Yr && Yr.setScroll(n, e), zl)) {
    const i = Math.max(0, Math.min(1, 1 - Math.max(0, (n - 0.04) / 0.10)));
    Math.abs(i - z4) > 0.008 &&
      ((z4 = i),
      (zl.style.opacity = i.toFixed(3)),
      (zl.style.pointerEvents = i < 0.15 ? "none" : "auto"));
  }
}
Bi &&
  (Bi.on("scroll", ({ scroll: r, velocity: e }) => {
    (ScrollTrigger.update(), updateScrollProgress(r, e));
  }),
  gsap.ticker.add((r) => {
    Bi.raf(r * 1e3);
  }),
  gsap.ticker.lagSmoothing(0));
window.addEventListener(
  "scroll",
  () => {
    const r = window.scrollY,
      e = r - B4;
    ((B4 = r),
      refreshReveals(),
      !(Bi && Math.abs(r - hh) < 0.5) &&
        (ScrollTrigger.update(), updateScrollProgress(r, e)));
  },
  {
    passive: !0,
  },
);
gsap.utils.toArray(".sector").forEach((r, e) => {
  ScrollTrigger.create({
    trigger: r,
    start: "top 52%",
    end: "bottom 52%",
    onEnter: () => setActiveSection(Number(r.dataset.navIndex ?? e)),
    onEnterBack: () => setActiveSection(Number(r.dataset.navIndex ?? e)),
  });
});
function setActiveSection(r) {
  (_r.forEach((e, t) => e.classList.toggle("active", t === r)),
    _r[r] && updateActivePill(_r[r]));
}
function handleResize() {
  (updateOrientationGate(), refreshReveals());
  const r = document.querySelector(".dock-link.active") || _r[0];
  r && updateActivePill(r, !0);
}
window.addEventListener("resize", handleResize, {
  passive: !0,
});
window.addEventListener(
  "orientationchange",
  () => {
    (handleResize(),
      setTimeout(handleResize, 160),
      setTimeout(handleResize, 380));
  },
  {
    passive: !0,
  },
);
screen.orientation &&
  typeof screen.orientation.addEventListener == "function" &&
  screen.orientation.addEventListener("change", handleResize);
window.visualViewport &&
  window.visualViewport.addEventListener("resize", handleResize, {
    passive: !0,
  });
document.querySelectorAll("[data-scroll-target]").forEach((r) => {
  r.addEventListener("click", (e) => {
    const t = document.querySelector(r.dataset.scrollTarget);
    t &&
      (e.preventDefault(),
      Bi
        ? Bi.scrollTo(t, {
            offset: 0,
            duration: 1.12,
          })
        : t.scrollIntoView({
            behavior: "smooth",
            block: "start",
          }));
  });
});
const x9 = document.getElementById("toggle-hud-btn"),
  V4 = document.getElementById("hud-restore-btn");
function setHudHidden(r) {
  (document.body.classList.toggle("hud-hidden", r),
    x9 && x9.setAttribute("aria-pressed", r ? "true" : "false"));
  Yr?.wake();
}
x9 &&
  x9.addEventListener("click", () => {
    setHudHidden(!document.body.classList.contains("hud-hidden"));
  });
V4 && V4.addEventListener("click", () => setHudHidden(!1));
window.addEventListener("keydown", (r) => {
  var t;
  const e = (t = r.target) == null ? void 0 : t.tagName;
  e === "INPUT" ||
    e === "TEXTAREA" ||
    r.metaKey ||
    r.ctrlKey ||
    r.altKey ||
    (r.key === "h" || r.key === "H"
      ? setHudHidden(!document.body.classList.contains("hud-hidden"))
      : r.key === "Escape" &&
        document.body.classList.contains("hud-hidden") &&
        setHudHidden(!1));
});
document.querySelectorAll("[data-copy]").forEach((r) => {
  let e = null;
  r.addEventListener("click", () => {
    const t = r.dataset.copy,
      n = r.querySelector(".copy-label"),
      i = r.dataset.copyLabel || (n == null ? void 0 : n.textContent) || "Copy";
    (r.classList.add("is-copied"),
      n && (n.textContent = "Copied"),
      showToast(`Copied · ${t}`),
      clearTimeout(e),
      (e = setTimeout(() => {
        (r.classList.remove("is-copied"), n && (n.textContent = i));
      }, 1800)));
    const s = () => {
      const o = document.createElement("textarea");
      ((o.value = t),
        (o.style.position = "fixed"),
        (o.style.opacity = "0"),
        document.body.appendChild(o),
        o.select());
      try {
        document.execCommand("copy");
      } catch {}
      o.remove();
    };
    navigator.clipboard && navigator.clipboard.writeText
      ? navigator.clipboard.writeText(t).catch(s)
      : s();
  });
});
