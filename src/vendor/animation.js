/**
 * Recovered from the public giahoai.bond frontend, 2026-12-05.
 * Original private source, local names and original module boundaries are unknown.
 * Behavior/math/shaders retained; module boundaries and descriptive names reconstructed.
 * See docs/FINDINGS.md and evidence/source-provenance.json.
 */

var Sh = Object.defineProperty;
var Th = (r, e, t) =>
  e in r
    ? Sh(r, e, {
        enumerable: !0,
        configurable: !0,
        writable: !0,
        value: t,
      })
    : (r[e] = t);
var $0 = (r, e, t) => Th(r, typeof e != "symbol" ? e + "" : e, t);
(function () {
  const e = document.createElement("link").relList;
  if (e && e.supports && e.supports("modulepreload")) return;
  for (const i of document.querySelectorAll('link[rel="modulepreload"]')) n(i);
  new MutationObserver((i) => {
    for (const s of i)
      if (s.type === "childList")
        for (const o of s.addedNodes)
          o.tagName === "LINK" && o.rel === "modulepreload" && n(o);
  }).observe(document, {
    childList: !0,
    subtree: !0,
  });
  function t(i) {
    const s = {};
    return (
      i.integrity && (s.integrity = i.integrity),
      i.referrerPolicy && (s.referrerPolicy = i.referrerPolicy),
      i.crossOrigin === "use-credentials"
        ? (s.credentials = "include")
        : i.crossOrigin === "anonymous"
          ? (s.credentials = "omit")
          : (s.credentials = "same-origin"),
      s
    );
  }
  function n(i) {
    if (i.ep) return;
    i.ep = !0;
    const s = t(i);
    fetch(i.href, s);
  }
})();
function Ri(r) {
  if (r === void 0)
    throw new ReferenceError(
      "this hasn't been initialised - super() hasn't been called",
    );
  return r;
}
function W4(r, e) {
  ((r.prototype = Object.create(e.prototype)),
    (r.prototype.constructor = r),
    (r.__proto__ = e));
} /*!
 * GSAP 3.15.1
 * https://gsap.com
 *
 * @license Copyright 2008-2026, GreenSock. All rights reserved.
 * Subject to the terms at https://gsap.com/standard-license
 * @author: Jack Doyle, jack@greensock.com
 */
var Nn = {
    autoSleep: 120,
    force3D: "auto",
    nullTargetWarn: 1,
    units: {
      lineHeight: "",
    },
  },
  ga = {
    duration: 0.5,
    overwrite: !1,
    delay: 0,
  },
  sc,
  Wt,
  ct,
  Xn = 1e8,
  Ze = 1 / Xn,
  Vl = Math.PI * 2,
  wh = Vl / 4,
  Eh = 0,
  X4 = Math.sqrt,
  bh = Math.cos,
  Ah = Math.sin,
  Ht = function (e) {
    return typeof e == "string";
  },
  gt = function (e) {
    return typeof e == "function";
  },
  zi = function (e) {
    return typeof e == "number";
  },
  oc = function (e) {
    return typeof e > "u";
  },
  vi = function (e) {
    return typeof e == "object";
  },
  _n = function (e) {
    return e !== !1;
  },
  ac = function () {
    return typeof window < "u";
  },
  Ga = function (e) {
    return gt(e) || Ht(e);
  },
  Y4 =
    (typeof ArrayBuffer == "function" && ArrayBuffer.isView) || function () {},
  nn = Array.isArray,
  Ch = /random\([^)]+\)/g,
  Rh = /,\s*/g,
  u3 = /(?:-?\.?\d|\.)+/gi,
  q4 = /[-+=.]*\d+[.e\-+]*\d*[e\-+]*\d*/g,
  Fs = /[-+=.]*\d+[.e-]*\d*[a-z%]*/g,
  F9 = /[-+=.]*\d+\.?\d*(?:e-|e\+)?\d*/gi,
  $4 = /[+-]=-?[.\d]+/,
  Ph = /[^,'"\[\]\s]+/gi,
  Lh = /^[+\-=e\s\d]*\d+[.\d]*([a-z]*|%)\s*$/i,
  ft,
  li,
  Gl,
  lc,
  Un = {},
  e9 = {},
  K4,
  Z4 = function (e) {
    return (e9 = no(e, Un)) && Mn;
  },
  cc = function (e, t) {
    return console.warn(
      "Invalid property",
      e,
      "set to",
      t,
      "Missing plugin? gsap.registerPlugin()",
    );
  },
  _a = function (e, t) {
    return !t && console.warn(e);
  },
  j4 = function (e, t) {
    return (e && (Un[e] = t) && e9 && (e9[e] = t)) || Un;
  },
  va = function () {
    return 0;
  },
  Ih = {
    suppressEvents: !0,
    isStart: !0,
    kill: !1,
  },
  k1 = {
    suppressEvents: !0,
    kill: !1,
  },
  Dh = {
    suppressEvents: !0,
  },
  uc = {},
  hr = [],
  Wl = {},
  J4,
  bn = {},
  k9 = {},
  h3 = 30,
  B1 = [],
  hc = "",
  dc = function (e) {
    var t = e[0],
      n,
      i;
    if ((vi(t) || gt(t) || (e = [e]), !(n = (t._gsap || {}).harness))) {
      for (i = B1.length; i-- && !B1[i].targetTest(t););
      n = B1[i];
    }
    for (i = e.length; i--;)
      (e[i] && (e[i]._gsap || (e[i]._gsap = new y8(e[i], n)))) ||
        e.splice(i, 1);
    return e;
  },
  qr = function (e) {
    return e._gsap || dc(Yn(e))[0]._gsap;
  },
  Q4 = function (e, t, n) {
    return (n = e[t]) && gt(n)
      ? e[t]()
      : (oc(n) && e.getAttribute && e.getAttribute(t)) || n;
  },
  vn = function (e, t) {
    return (e = e.split(",")).forEach(t) || e;
  },
  yt = function (e) {
    return Math.round(e * 1e5) / 1e5 || 0;
  },
  dt = function (e) {
    return Math.round(e * 1e7) / 1e7 || 0;
  },
  Ws = function (e, t) {
    var n = t.charAt(0),
      i = parseFloat(t.substr(2));
    return (
      (e = parseFloat(e)),
      n === "+" ? e + i : n === "-" ? e - i : n === "*" ? e * i : e / i
    );
  },
  Nh = function (e, t) {
    for (var n = t.length, i = 0; e.indexOf(t[i]) < 0 && ++i < n;);
    return i < n;
  },
  t9 = function () {
    var e = hr.length,
      t = hr.slice(0),
      n,
      i;
    for (Wl = {}, hr.length = 0, n = 0; n < e; n++)
      ((i = t[n]),
        i && i._lazy && (i.render(i._lazy[0], i._lazy[1], !0)._lazy = 0));
  },
  fc = function (e) {
    return !!(e._initted || e._startAt || e.add);
  },
  e8 = function (e, t, n, i) {
    (hr.length && !Wt && t9(),
      e.render(t, n, !!(Wt && t < 0 && fc(e))),
      hr.length && !Wt && t9());
  },
  t8 = function (e) {
    var t = parseFloat(e);
    return (t || t === 0) && (e + "").match(Ph).length < 2
      ? t
      : Ht(e)
        ? e.trim()
        : e;
  },
  n8 = function (e) {
    return e;
  },
  On = function (e, t) {
    for (var n in t) n in e || (e[n] = t[n]);
    return e;
  },
  Uh = function (e) {
    return function (t, n) {
      for (var i in n)
        i in t || (i === "duration" && e) || i === "ease" || (t[i] = n[i]);
    };
  },
  no = function (e, t) {
    for (var n in t) e[n] = t[n];
    return e;
  },
  d3 = function r(e, t) {
    for (var n in t)
      n !== "__proto__" &&
        n !== "constructor" &&
        n !== "prototype" &&
        (e[n] = vi(t[n]) ? r(e[n] || (e[n] = {}), t[n]) : t[n]);
    return e;
  },
  n9 = function (e, t) {
    var n = {},
      i;
    for (i in e) i in t || (n[i] = e[i]);
    return n;
  },
  ea = function (e) {
    var t = e.parent || ft,
      n = e.keyframes ? Uh(nn(e.keyframes)) : On;
    if (_n(e.inherit))
      for (; t;) (n(e, t.vars.defaults), (t = t.parent || t._dp));
    return e;
  },
  Oh = function (e, t) {
    for (var n = e.length, i = n === t.length; i && n-- && e[n] === t[n];);
    return n < 0;
  },
  i8 = function (e, t, n, i, s) {
    var o = e[i],
      a;
    if (s) for (a = t[s]; o && o[s] > a;) o = o._prev;
    return (
      o ? ((t._next = o._next), (o._next = t)) : ((t._next = e[n]), (e[n] = t)),
      t._next ? (t._next._prev = t) : (e[i] = t),
      (t._prev = o),
      (t.parent = t._dp = e),
      t
    );
  },
  M9 = function (e, t, n, i) {
    (n === void 0 && (n = "_first"), i === void 0 && (i = "_last"));
    var s = t._prev,
      o = t._next;
    (s ? (s._next = o) : e[n] === t && (e[n] = o),
      o ? (o._prev = s) : e[i] === t && (e[i] = s),
      (t._next = t._prev = t.parent = null));
  },
  vr = function (e, t) {
    (e.parent &&
      (!t || e.parent.autoRemoveChildren) &&
      e.parent.remove &&
      e.parent.remove(e),
      (e._act = 0));
  },
  $r = function (e, t) {
    if (e && (!t || t._end > e._dur || t._start < 0))
      for (var n = e; n;) ((n._dirty = 1), (n = n.parent));
    return e;
  },
  Fh = function (e) {
    for (var t = e.parent; t && t.parent;)
      ((t._dirty = 1), t.totalDuration(), (t = t.parent));
    return e;
  },
  Xl = function (e, t, n, i) {
    return (
      e._startAt &&
      (Wt
        ? e._startAt.revert(k1)
        : (e.vars.immediateRender && !e.vars.autoRevert) ||
          e._startAt.render(t, !0, i))
    );
  },
  kh = function r(e) {
    return !e || (e._ts && r(e.parent));
  },
  f3 = function (e) {
    return e._repeat ? io(e._tTime, (e = e.duration() + e._rDelay)) * e : 0;
  },
  io = function (e, t) {
    var n = Math.floor((e = dt(e / t)));
    return e && n === e ? n - 1 : n;
  },
  i9 = function (e, t) {
    return (
      (e - t._start) * t._ts +
      (t._ts >= 0 ? 0 : t._dirty ? t.totalDuration() : t._tDur)
    );
  },
  S9 = function (e) {
    return (e._end = dt(
      e._start + (e._tDur / Math.abs(e._ts || e._rts || Ze) || 0),
    ));
  },
  T9 = function (e, t) {
    var n = e._dp;
    return (
      n &&
        n.smoothChildTiming &&
        e._ts &&
        ((e._start = dt(
          n._time -
            (e._ts > 0
              ? t / e._ts
              : ((e._dirty ? e.totalDuration() : e._tDur) - t) / -e._ts),
        )),
        S9(e),
        n._dirty || $r(n, e)),
      e
    );
  },
  r8 = function (e, t) {
    var n;
    if (
      ((t._time ||
        (!t._dur && t._initted) ||
        (t._start < e._time && (t._dur || !t.add))) &&
        ((n = i9(e.rawTime(), t)),
        (!t._dur || Ua(0, t.totalDuration(), n) - t._tTime > Ze) &&
          t.render(n, !0)),
      $r(e, t)._dp && e._initted && e._time >= e._dur && e._ts)
    ) {
      if (e._dur < e.duration())
        for (n = e; n._dp;)
          (n.rawTime() >= 0 && n.totalTime(n._tTime), (n = n._dp));
      e._zTime = -Ze;
    }
  },
  hi = function (e, t, n, i) {
    return (
      t.parent && vr(t),
      (t._start = dt(
        (zi(n)
          ? n
          : !n && r9(t) && (!e._last || e._last._start >= e._time)
            ? e._last
              ? e._last._start
              : e._time
            : n || e !== ft
              ? Bn(e, n, t)
              : e._time) + t._delay,
      )),
      (t._end = dt(
        t._start + (t.totalDuration() / Math.abs(t.timeScale()) || 0),
      )),
      i8(e, t, "_first", "_last", e._sort ? "_start" : 0),
      r9(t) || (e._recent = t),
      i || r8(e, t),
      e._ts < 0 && T9(e, e._tTime),
      e
    );
  },
  s8 = function (e, t) {
    return (
      (Un.ScrollTrigger || cc("scrollTrigger", t)) &&
      Un.ScrollTrigger.create(t, e)
    );
  },
  o8 = function (e, t, n, i, s) {
    if ((mc(e, t, s), !e._initted)) return 1;
    if (
      !n &&
      e._pt &&
      !Wt &&
      ((e._dur && e.vars.lazy !== !1) || (!e._dur && e.vars.lazy)) &&
      J4 !== Cn.frame
    )
      return (hr.push(e), (e._lazy = [s, i]), 1);
  },
  Bh = function r(e) {
    var t = e.parent;
    return t && t._ts && t._initted && !t._lock && (t.rawTime() < 0 || r(t));
  },
  r9 = function (e) {
    var t = e.data;
    return t === "isFromStart" || t === "isStart";
  },
  zh = function (e, t, n, i) {
    var s = e.ratio,
      o =
        t < 0 ||
        (!t &&
          ((!e._start && Bh(e) && !(!e._initted && r9(e))) ||
            ((e._ts < 0 || e._dp._ts < 0) && !r9(e))))
          ? 0
          : 1,
      a = e._rDelay,
      l = 0,
      c,
      u,
      h;
    if (
      (a &&
        e._repeat &&
        ((l = Ua(0, e._tDur, t)),
        (u = io(l, a)),
        e._yoyo && u & 1 && (o = 1 - o),
        u !== io(e._tTime, a) &&
          ((s = 1 - o), e.vars.repeatRefresh && e._initted && e.invalidate())),
      o !== s || Wt || i || e._zTime === Ze || (!t && e._zTime))
    ) {
      if (!e._initted && o8(e, t, i, n, l)) return;
      for (
        h = e._zTime,
          e._zTime = t || (n ? Ze : 0),
          n || (n = t && !h),
          e.ratio = o,
          e._from && (o = 1 - o),
          e._time = 0,
          e._tTime = l,
          c = e._pt;
        c;
      )
        (c.r(o, c.d), (c = c._next));
      (t < 0 && Xl(e, t, n, !0),
        e._onUpdate && !n && Pn(e, "onUpdate"),
        l && e._repeat && !n && e.parent && Pn(e, "onRepeat"),
        (t >= e._tDur || t < 0) &&
          e.ratio === o &&
          (o && vr(e, 1),
          !n &&
            !Wt &&
            (Pn(e, o ? "onComplete" : "onReverseComplete", !0),
            e._prom && e._prom())));
    } else e._zTime || (e._zTime = t);
  },
  Hh = function (e, t, n) {
    var i;
    if (n > t)
      for (i = e._first; i && i._start <= n;) {
        if (i.data === "isPause" && i._start > t) return i;
        i = i._next;
      }
    else
      for (i = e._last; i && i._start >= n;) {
        if (i.data === "isPause" && i._start < t) return i;
        i = i._prev;
      }
  },
  ro = function (e, t, n, i) {
    var s = e._repeat,
      o = dt(t) || 0,
      a = e._tTime / e._tDur;
    return (
      a && !i && (e._time *= o / e._dur),
      (e._dur = o),
      (e._tDur = s ? (s < 0 ? 1e10 : dt(o * (s + 1) + e._rDelay * s)) : o),
      a > 0 && !i && T9(e, (e._tTime = e._tDur * a)),
      e.parent && S9(e),
      n || $r(e.parent, e),
      e
    );
  },
  p3 = function (e) {
    return e instanceof mn ? $r(e) : ro(e, e._dur);
  },
  Vh = {
    _start: 0,
    endTime: va,
    totalDuration: va,
  },
  Bn = function r(e, t, n) {
    var i = e.labels,
      s = e._recent || Vh,
      o = e.duration() >= Xn ? s.endTime(!1) : e._dur,
      a,
      l,
      c;
    return Ht(t) && (isNaN(t) || t in i)
      ? ((l = t.charAt(0)),
        (c = t.substr(-1) === "%"),
        (a = t.indexOf("=")),
        l === "<" || l === ">"
          ? (a >= 0 && (t = t.replace(/=/, "")),
            (l === "<" ? s._start : s.endTime(s._repeat >= 0)) +
              (parseFloat(t.substr(1)) || 0) *
                (c ? (a < 0 ? s : n).totalDuration() / 100 : 1))
          : a < 0
            ? (t in i || (i[t] = o), i[t])
            : ((l = parseFloat(t.charAt(a - 1) + t.substr(a + 1))),
              c && n && (l = (l / 100) * (nn(n) ? n[0] : n).totalDuration()),
              a > 1 ? r(e, t.substr(0, a - 1), n) + l : o + l))
      : t == null
        ? o
        : +t;
  },
  ta = function (e, t, n) {
    var i = zi(t[1]),
      s = (i ? 2 : 1) + (e < 2 ? 0 : 1),
      o = t[s],
      a,
      l;
    if ((i && (o.duration = t[1]), (o.parent = n), e)) {
      for (a = o, l = n; l && !("immediateRender" in a);)
        ((a = l.vars.defaults || {}), (l = _n(l.vars.inherit) && l.parent));
      ((o.immediateRender = _n(a.immediateRender)),
        e < 2 ? (o.runBackwards = 1) : (o.startAt = t[s - 1]));
    }
    return new Et(t[0], o, t[s + 1]);
  },
  Sr = function (e, t) {
    return e || e === 0 ? t(e) : t;
  },
  Ua = function (e, t, n) {
    return n < e ? e : n > t ? t : n;
  },
  Jt = function (e, t) {
    return !Ht(e) || !(t = Lh.exec(e)) ? "" : t[1];
  },
  Gh = function (e, t, n) {
    return Sr(n, function (i) {
      return Ua(e, t, i);
    });
  },
  Yl = [].slice,
  a8 = function (e, t) {
    return (
      e &&
      vi(e) &&
      "length" in e &&
      ((!t && !e.length) || (e.length - 1 in e && vi(e[0]))) &&
      !e.nodeType &&
      e !== li
    );
  },
  Wh = function (e, t, n) {
    return (
      n === void 0 && (n = []),
      e.forEach(function (i) {
        var s;
        return (Ht(i) && !t) || a8(i, 1)
          ? (s = n).push.apply(s, Yn(i))
          : n.push(i);
      }) || n
    );
  },
  Yn = function (e, t, n) {
    return ct && !t && ct.selector
      ? ct.selector(e)
      : Ht(e) && !n && (Gl || !so())
        ? Yl.call((t || lc).querySelectorAll(e), 0)
        : nn(e)
          ? Wh(e, n)
          : a8(e)
            ? Yl.call(e, 0)
            : e
              ? [e]
              : [];
  },
  ql = function (e) {
    return (
      (e = Yn(e)[0] || _a("Invalid scope") || {}),
      function (t) {
        var n = e.current || e.nativeElement || e;
        return Yn(
          t,
          n.querySelectorAll
            ? n
            : n === e
              ? _a("Invalid scope") || lc.createElement("div")
              : e,
        );
      }
    );
  },
  l8 = function (e) {
    return e.sort(function () {
      return 0.5 - Math.random();
    });
  },
  c8 = function (e) {
    if (gt(e)) return e;
    var t = vi(e)
        ? e
        : {
            each: e,
          },
      n = Kr(t.ease),
      i = t.from || 0,
      s = parseFloat(t.base) || 0,
      o = {},
      a = i > 0 && i < 1,
      l = isNaN(i) || a,
      c = t.axis,
      u = i,
      h = i;
    return (
      Ht(i)
        ? (u = h =
            {
              center: 0.5,
              edges: 0.5,
              end: 1,
            }[i] || 0)
        : !a && l && ((u = i[0]), (h = i[1])),
      function (d, f, m) {
        var v = (m || t).length,
          g = o[v],
          _,
          S,
          E,
          y,
          P,
          A,
          T,
          C,
          w;
        if (!g) {
          if (((w = t.grid === "auto" ? 0 : (t.grid || [1, Xn])[1]), !w)) {
            for (
              T = -Xn;
              T < (T = m[w++].getBoundingClientRect().left) && w < v;
            );
            w < v && w--;
          }
          for (
            g = o[v] = [],
              _ = l ? Math.min(w, v) * u - 0.5 : i % w,
              S = w === Xn ? 0 : l ? (v * h) / w - 0.5 : (i / w) | 0,
              T = 0,
              C = Xn,
              A = 0;
            A < v;
            A++
          )
            ((E = (A % w) - _),
              (y = S - ((A / w) | 0)),
              (g[A] = P = c ? Math.abs(c === "y" ? y : E) : X4(E * E + y * y)),
              P > T && (T = P),
              P < C && (C = P));
          (i === "random" && l8(g),
            (g.max = T - C),
            (g.min = C),
            (g.v = v =
              (parseFloat(t.amount) ||
                parseFloat(t.each) *
                  (w > v
                    ? v - 1
                    : c
                      ? c === "y"
                        ? v / w
                        : w
                      : Math.max(w, v / w)) ||
                0) * (i === "edges" ? -1 : 1)),
            (g.b = v < 0 ? s - v : s),
            (g.u = Jt(t.amount || t.each) || 0),
            (n = n && v < 0 ? i6(n) : n));
        }
        return (
          (v = (g[d] - g.min) / g.max || 0),
          dt(g.b + (n ? n(v) : v) * g.v) + g.u
        );
      }
    );
  },
  $l = function (e) {
    var t = Math.pow(10, ((e + "").split(".")[1] || "").length);
    return function (n) {
      var i = dt(Math.round(parseFloat(n) / e) * e * t);
      return (i - (i % 1)) / t + (zi(n) ? 0 : Jt(n));
    };
  },
  u8 = function (e, t) {
    var n = nn(e),
      i,
      s;
    return (
      !n &&
        vi(e) &&
        ((i = n = e.radius || Xn),
        e.values
          ? ((e = Yn(e.values)), (s = !zi(e[0])) && (i *= i))
          : (e = $l(e.increment))),
      Sr(
        t,
        n
          ? gt(e)
            ? function (o) {
                return ((s = e(o)), Math.abs(s - o) <= i ? s : o);
              }
            : function (o) {
                for (
                  var a = parseFloat(s ? o.x : o),
                    l = parseFloat(s ? o.y : 0),
                    c = Xn,
                    u = 0,
                    h = e.length,
                    d,
                    f;
                  h--;
                )
                  (s
                    ? ((d = e[h].x - a), (f = e[h].y - l), (d = d * d + f * f))
                    : (d = Math.abs(e[h] - a)),
                    d < c && ((c = d), (u = h)));
                return (
                  (u = !i || c <= i ? e[u] : o),
                  s || u === o || zi(o) ? u : u + Jt(o)
                );
              }
          : $l(e),
      )
    );
  },
  h8 = function (e, t, n, i) {
    return Sr(nn(e) ? !t : n === !0 ? !!(n = 0) : !i, function () {
      return nn(e)
        ? e[~~(Math.random() * e.length)]
        : (n = n || 1e-5) &&
            (i = n < 1 ? Math.pow(10, (n + "").length - 2) : 1) &&
            Math.floor(
              Math.round((e - n / 2 + Math.random() * (t - e + n * 0.99)) / n) *
                n *
                i,
            ) / i;
    });
  },
  Xh = function () {
    for (var e = arguments.length, t = new Array(e), n = 0; n < e; n++)
      t[n] = arguments[n];
    return function (i) {
      return t.reduce(function (s, o) {
        return o(s);
      }, i);
    };
  },
  Yh = function (e, t) {
    return function (n) {
      return e(parseFloat(n)) + (t || Jt(n));
    };
  },
  qh = function (e, t, n) {
    return f8(e, t, 0, 1, n);
  },
  d8 = function (e, t, n) {
    return Sr(n, function (i) {
      return e[~~t(i)];
    });
  },
  $h = function r(e, t, n) {
    var i = t - e;
    return nn(e)
      ? d8(e, r(0, e.length), t)
      : Sr(n, function (s) {
          return ((i + ((s - e) % i)) % i) + e;
        });
  },
  Kh = function r(e, t, n) {
    var i = t - e,
      s = i * 2;
    return nn(e)
      ? d8(e, r(0, e.length - 1), t)
      : Sr(n, function (o) {
          return ((o = (s + ((o - e) % s)) % s || 0), e + (o > i ? s - o : o));
        });
  },
  xa = function (e) {
    return e.replace(Ch, function (t) {
      var n = t.indexOf("[") + 1,
        i = t.substring(n || 7, n ? t.indexOf("]") : t.length - 1).split(Rh);
      return h8(n ? i : +i[0], n ? 0 : +i[1], +i[2] || 1e-5);
    });
  },
  f8 = function (e, t, n, i, s) {
    var o = t - e,
      a = i - n;
    return Sr(s, function (l) {
      return n + (((l - e) / o) * a || 0);
    });
  },
  Zh = function r(e, t, n, i) {
    var s = isNaN(e + t)
      ? 0
      : function (f) {
          return (1 - f) * e + f * t;
        };
    if (!s) {
      var o = Ht(e),
        a = {},
        l,
        c,
        u,
        h,
        d;
      if ((n === !0 && (i = 1) && (n = null), o))
        ((e = {
          p: e,
        }),
          (t = {
            p: t,
          }));
      else if (nn(e) && !nn(t)) {
        for (u = [], h = e.length, d = h - 2, c = 1; c < h; c++)
          u.push(r(e[c - 1], e[c]));
        (h--,
          (s = function (m) {
            m *= h;
            var v = Math.min(d, ~~m);
            return u[v](m - v);
          }),
          (n = t));
      } else i || (e = no(nn(e) ? [] : {}, e));
      if (!u) {
        for (l in t) pc.call(a, e, l, "get", t[l]);
        s = function (m) {
          return vc(m, a) || (o ? e.p : e);
        };
      }
    }
    return Sr(n, s);
  },
  m3 = function (e, t, n) {
    var i = e.labels,
      s = Xn,
      o,
      a,
      l;
    for (o in i)
      ((a = i[o] - t),
        a < 0 == !!n && a && s > (a = Math.abs(a)) && ((l = o), (s = a)));
    return l;
  },
  Pn = function (e, t, n) {
    var i = e.vars,
      s = i[t],
      o = ct,
      a = e._ctx,
      l,
      c,
      u;
    if (s)
      return (
        (l = i[t + "Params"]),
        (c = i.callbackScope || e),
        n && hr.length && t9(),
        a && (ct = a),
        (u = l ? s.apply(c, l) : s.call(c)),
        (ct = o),
        u
      );
  },
  Wo = function (e) {
    return (
      vr(e),
      e.scrollTrigger && e.scrollTrigger.kill(!!Wt),
      e.progress() < 1 && Pn(e, "onInterrupt"),
      e
    );
  },
  ks,
  p8 = [],
  m8 = function (e) {
    if (e)
      if (((e = (!e.name && e.default) || e), ac() || e.headless)) {
        var t = e.name,
          n = gt(e),
          i =
            t && !n && e.init
              ? function () {
                  this._props = [];
                }
              : e,
          s = {
            init: va,
            render: vc,
            add: pc,
            kill: f6,
            modifier: d6,
            rawVars: 0,
          },
          o = {
            targetTest: 0,
            get: 0,
            getSetter: _c,
            aliases: {},
            register: 0,
          };
        if ((so(), e !== i)) {
          if (bn[t]) return;
          (On(i, On(n9(e, s), o)),
            no(i.prototype, no(s, n9(e, o))),
            (bn[(i.prop = t)] = i),
            e.targetTest && (B1.push(i), (uc[t] = 1)),
            (t =
              (t === "css" ? "CSS" : t.charAt(0).toUpperCase() + t.substr(1)) +
              "Plugin"));
        }
        (j4(t, i), e.register && e.register(Mn, i, xn));
      } else p8.push(e);
  },
  Qe = 255,
  Xo = {
    aqua: [0, Qe, Qe],
    lime: [0, Qe, 0],
    silver: [192, 192, 192],
    black: [0, 0, 0],
    maroon: [128, 0, 0],
    teal: [0, 128, 128],
    blue: [0, 0, Qe],
    navy: [0, 0, 128],
    white: [Qe, Qe, Qe],
    olive: [128, 128, 0],
    yellow: [Qe, Qe, 0],
    orange: [Qe, 165, 0],
    gray: [128, 128, 128],
    purple: [128, 0, 128],
    green: [0, 128, 0],
    red: [Qe, 0, 0],
    pink: [Qe, 192, 203],
    cyan: [0, Qe, Qe],
    transparent: [Qe, Qe, Qe, 0],
  },
  B9 = function (e, t, n) {
    return (
      (e += e < 0 ? 1 : e > 1 ? -1 : 0),
      ((e * 6 < 1
        ? t + (n - t) * e * 6
        : e < 0.5
          ? n
          : e * 3 < 2
            ? t + (n - t) * (2 / 3 - e) * 6
            : t) *
        Qe +
        0.5) |
        0
    );
  },
  g8 = function (e, t, n) {
    var i = e ? (zi(e) ? [e >> 16, (e >> 8) & Qe, e & Qe] : 0) : Xo.black,
      s,
      o,
      a,
      l,
      c,
      u,
      h,
      d,
      f,
      m;
    if (!i) {
      if ((e.substr(-1) === "," && (e = e.substr(0, e.length - 1)), Xo[e]))
        i = Xo[e];
      else if (e.charAt(0) === "#") {
        if (
          (e.length < 6 &&
            ((s = e.charAt(1)),
            (o = e.charAt(2)),
            (a = e.charAt(3)),
            (e =
              "#" +
              s +
              s +
              o +
              o +
              a +
              a +
              (e.length === 5 ? e.charAt(4) + e.charAt(4) : ""))),
          e.length === 9)
        )
          return (
            (i = parseInt(e.substr(1, 6), 16)),
            [i >> 16, (i >> 8) & Qe, i & Qe, parseInt(e.substr(7), 16) / 255]
          );
        ((e = parseInt(e.substr(1), 16)),
          (i = [e >> 16, (e >> 8) & Qe, e & Qe]));
      } else if (e.substr(0, 3) === "hsl") {
        if (((i = m = e.match(u3)), !t))
          ((l = (+i[0] % 360) / 360),
            (c = +i[1] / 100),
            (u = +i[2] / 100),
            (o = u <= 0.5 ? u * (c + 1) : u + c - u * c),
            (s = u * 2 - o),
            i.length > 3 && (i[3] *= 1),
            (i[0] = B9(l + 1 / 3, s, o)),
            (i[1] = B9(l, s, o)),
            (i[2] = B9(l - 1 / 3, s, o)));
        else if (~e.indexOf("="))
          return ((i = e.match(q4)), n && i.length < 4 && (i[3] = 1), i);
      } else i = e.match(u3) || Xo.transparent;
      i = i.map(Number);
    }
    return (
      t &&
        !m &&
        ((s = i[0] / Qe),
        (o = i[1] / Qe),
        (a = i[2] / Qe),
        (h = Math.max(s, o, a)),
        (d = Math.min(s, o, a)),
        (u = (h + d) / 2),
        h === d
          ? (l = c = 0)
          : ((f = h - d),
            (c = u > 0.5 ? f / (2 - h - d) : f / (h + d)),
            (l =
              h === s
                ? (o - a) / f + (o < a ? 6 : 0)
                : h === o
                  ? (a - s) / f + 2
                  : (s - o) / f + 4),
            (l *= 60)),
        (i[0] = ~~(l + 0.5)),
        (i[1] = ~~(c * 100 + 0.5)),
        (i[2] = ~~(u * 100 + 0.5))),
      n && i.length < 4 && (i[3] = 1),
      i
    );
  },
  _8 = function (e) {
    var t = [],
      n = [],
      i = -1;
    return (
      e.split(dr).forEach(function (s) {
        var o = s.match(Fs) || [];
        (t.push.apply(t, o), n.push((i += o.length + 1)));
      }),
      (t.c = n),
      t
    );
  },
  g3 = function (e, t, n) {
    var i = "",
      s = (e + i).match(dr),
      o = t ? "hsla(" : "rgba(",
      a = 0,
      l,
      c,
      u,
      h;
    if (!s) return e;
    if (
      ((s = s.map(function (d) {
        return (
          (d = g8(d, t, 1)) &&
          o +
            (t ? d[0] + "," + d[1] + "%," + d[2] + "%," + d[3] : d.join(",")) +
            ")"
        );
      })),
      n && ((u = _8(e)), (l = n.c), l.join(i) !== u.c.join(i)))
    )
      for (c = e.replace(dr, "1").split(Fs), h = c.length - 1; a < h; a++)
        i +=
          c[a] +
          (~l.indexOf(a)
            ? s.shift() || o + "0,0,0,0)"
            : (u.length ? u : s.length ? s : n).shift());
    if (!c)
      for (c = e.split(dr), h = c.length - 1; a < h; a++) i += c[a] + s[a];
    return i + c[h];
  },
  dr = (function () {
    var r =
        "(?:\\b(?:(?:rgb|rgba|hsl|hsla)\\(.+?\\))|\\B#(?:[0-9a-f]{3,4}){1,2}\\b",
      e;
    for (e in Xo) r += "|" + e + "\\b";
    return new RegExp(r + ")", "gi");
  })(),
  jh = /hsl[a]?\(/,
  v8 = function (e) {
    var t = e.join(" "),
      n;
    if (((dr.lastIndex = 0), dr.test(t)))
      return (
        (n = jh.test(t)),
        (e[1] = g3(e[1], n)),
        (e[0] = g3(e[0], n, _8(e[1]))),
        !0
      );
  },
  ya,
  Cn = (function () {
    var r = Date.now,
      e = 500,
      t = 33,
      n = r(),
      i = n,
      s = 1e3 / 240,
      o = s,
      a = [],
      l,
      c,
      u,
      h,
      d,
      f,
      m = function v(g) {
        var _ = r() - i,
          S = g === !0,
          E,
          y,
          P,
          A;
        if (
          ((_ > e || _ < 0) && (n += _ - t),
          (i += _),
          (P = i - n),
          (E = P - o),
          (E > 0 || S) &&
            ((A = ++h.frame),
            (d = P - h.time * 1e3),
            (h.time = P = P / 1e3),
            (o += E + (E >= s ? 0 : s - E)),
            (y = 1)),
          S || (l = c(v)),
          y)
        )
          for (f = 0; f < a.length; f++) a[f](P, d, A, g);
      };
    return (
      (h = {
        time: 0,
        frame: 0,
        tick: function () {
          m(!0);
        },
        deltaRatio: function (g) {
          return d / (1e3 / (g || 60));
        },
        wake: function () {
          K4 &&
            (!Gl &&
              ac() &&
              ((li = Gl = window),
              (lc = li.document || {}),
              (Un.gsap = Mn),
              (li.gsapVersions || (li.gsapVersions = [])).push(Mn.version),
              Z4(e9 || li.GreenSockGlobals || (!li.gsap && li) || {}),
              p8.forEach(m8)),
            (u = typeof requestAnimationFrame < "u" && requestAnimationFrame),
            l && h.sleep(),
            (c =
              u ||
              function (g) {
                return setTimeout(g, (o - h.time * 1e3 + 1) | 0);
              }),
            (ya = 1),
            m(2));
        },
        sleep: function () {
          ((u ? cancelAnimationFrame : clearTimeout)(l), (ya = 0), (c = va));
        },
        lagSmoothing: function (g, _) {
          ((e = g || 1 / 0), (t = Math.min(_ || 33, e)));
        },
        fps: function (g) {
          ((s = 1e3 / (g || 240)), (o = h.time * 1e3 + s));
        },
        add: function (g, _, S) {
          var E = _
            ? function (y, P, A, T) {
                (g(y, P, A, T), h.remove(E));
              }
            : g;
          return (h.remove(g), a[S ? "unshift" : "push"](E), so(), E);
        },
        remove: function (g, _) {
          ~(_ = a.indexOf(g)) && a.splice(_, 1) && f >= _ && f--;
        },
        _listeners: a,
      }),
      h
    );
  })(),
  so = function () {
    return !ya && Cn.wake();
  },
  De = {},
  Jh = /^[\d.\-M][\d.\-,\s]/,
  Qh = /["']/g,
  e6 = function (e) {
    for (
      var t = {},
        n = e.substr(1, e.length - 3).split(":"),
        i = n[0],
        s = 1,
        o = n.length,
        a,
        l,
        c;
      s < o;
      s++
    )
      ((l = n[s]),
        (a = s !== o - 1 ? l.lastIndexOf(",") : l.length),
        (c = l.substr(0, a)),
        (t[i] = isNaN(c) ? c.replace(Qh, "").trim() : +c),
        (i = l.substr(a + 1).trim()));
    return t;
  },
  t6 = function (e) {
    var t = e.indexOf("(") + 1,
      n = e.indexOf(")"),
      i = e.indexOf("(", t);
    return e.substring(t, ~i && i < n ? e.indexOf(")", n + 1) : n);
  },
  n6 = function (e) {
    var t = (e + "").split("("),
      n = De[t[0]];
    return n && t.length > 1 && n.config
      ? n.config.apply(
          null,
          ~e.indexOf("{") ? [e6(t[1])] : t6(e).split(",").map(t8),
        )
      : De._CE && Jh.test(e)
        ? De._CE("", e)
        : n;
  },
  i6 = function (e) {
    return function (t) {
      return 1 - e(1 - t);
    };
  },
  Kr = function (e, t) {
    return (e && (gt(e) ? e : De[e] || n6(e))) || t;
  },
  as = function (e, t, n, i) {
    (n === void 0 &&
      (n = function (l) {
        return 1 - t(1 - l);
      }),
      i === void 0 &&
        (i = function (l) {
          return l < 0.5 ? t(l * 2) / 2 : 1 - t((1 - l) * 2) / 2;
        }));
    var s = {
        easeIn: t,
        easeOut: n,
        easeInOut: i,
      },
      o;
    return (
      vn(e, function (a) {
        ((De[a] = Un[a] = s), (De[(o = a.toLowerCase())] = n));
        for (var l in s)
          De[
            o + (l === "easeIn" ? ".in" : l === "easeOut" ? ".out" : ".inOut")
          ] = De[a + "." + l] = s[l];
      }),
      s
    );
  },
  x8 = function (e) {
    return function (t) {
      return t < 0.5 ? (1 - e(1 - t * 2)) / 2 : 0.5 + e((t - 0.5) * 2) / 2;
    };
  },
  z9 = function r(e, t, n) {
    var i = t >= 1 ? t : 1,
      s = (n || (e ? 0.3 : 0.45)) / (t < 1 ? t : 1),
      o = (s / Vl) * (Math.asin(1 / i) || 0),
      a = function (u) {
        return u === 1 ? 1 : i * Math.pow(2, -10 * u) * Ah((u - o) * s) + 1;
      },
      l =
        e === "out"
          ? a
          : e === "in"
            ? function (c) {
                return 1 - a(1 - c);
              }
            : x8(a);
    return (
      (s = Vl / s),
      (l.config = function (c, u) {
        return r(e, c, u);
      }),
      l
    );
  },
  H9 = function r(e, t) {
    t === void 0 && (t = 1.70158);
    var n = function (o) {
        return o ? --o * o * ((t + 1) * o + t) + 1 : 0;
      },
      i =
        e === "out"
          ? n
          : e === "in"
            ? function (s) {
                return 1 - n(1 - s);
              }
            : x8(n);
    return (
      (i.config = function (s) {
        return r(e, s);
      }),
      i
    );
  };
vn("Linear,Quad,Cubic,Quart,Quint,Strong", function (r, e) {
  var t = e < 5 ? e + 1 : e;
  as(
    r + ",Power" + (t - 1),
    e
      ? function (n) {
          return Math.pow(n, t);
        }
      : function (n) {
          return n;
        },
    function (n) {
      return 1 - Math.pow(1 - n, t);
    },
    function (n) {
      return n < 0.5
        ? Math.pow(n * 2, t) / 2
        : 1 - Math.pow((1 - n) * 2, t) / 2;
    },
  );
});
De.Linear.easeNone = De.none = De.Linear.easeIn;
as("Elastic", z9("in"), z9("out"), z9());
(function (r, e) {
  var t = 1 / e,
    n = 2 * t,
    i = 2.5 * t,
    s = function (a) {
      return a < t
        ? r * a * a
        : a < n
          ? r * Math.pow(a - 1.5 / e, 2) + 0.75
          : a < i
            ? r * (a -= 2.25 / e) * a + 0.9375
            : r * Math.pow(a - 2.625 / e, 2) + 0.984375;
    };
  as(
    "Bounce",
    function (o) {
      return 1 - s(1 - o);
    },
    s,
  );
})(7.5625, 2.75);
as("Expo", function (r) {
  return Math.pow(2, 10 * (r - 1)) * r + r * r * r * r * r * r * (1 - r);
});
as("Circ", function (r) {
  return -(X4(1 - r * r) - 1);
});
as("Sine", function (r) {
  return r === 1 ? 1 : -bh(r * wh) + 1;
});
as("Back", H9("in"), H9("out"), H9());
De.SteppedEase =
  De.steps =
  Un.SteppedEase =
    {
      config: function (e, t) {
        e === void 0 && (e = 1);
        var n = 1 / e,
          i = e + (t ? 0 : 1),
          s = t ? 1 : 0,
          o = 1 - Ze;
        return function (a) {
          return (((i * Ua(0, o, a)) | 0) + s) * n;
        };
      },
    };
ga.ease = De["quad.out"];
vn(
  "onComplete,onUpdate,onStart,onRepeat,onReverseComplete,onInterrupt",
  function (r) {
    return (hc += r + "," + r + "Params,");
  },
);
var y8 = function (e, t) {
    ((this.id = Eh++),
      (e._gsap = this),
      (this.target = e),
      (this.harness = t),
      (this.get = t ? t.get : Q4),
      (this.set = t ? t.getSetter : _c));
  },
  Ma = (function () {
    function r(t) {
      ((this.vars = t),
        (this._delay = +t.delay || 0),
        (this._repeat = t.repeat === 1 / 0 ? -2 : t.repeat || 0) &&
          ((this._rDelay = t.repeatDelay || 0),
          (this._yoyo = !!t.yoyo || !!t.yoyoEase)),
        (this._ts = 1),
        ro(this, +t.duration, 1, 1),
        (this.data = t.data),
        ct && ((this._ctx = ct), ct.data.push(this)),
        ya || Cn.wake());
    }
    var e = r.prototype;
    return (
      (e.delay = function (n) {
        return n || n === 0
          ? (this.parent &&
              this.parent.smoothChildTiming &&
              this.startTime(this._start + n - this._delay),
            (this._delay = n),
            this)
          : this._delay;
      }),
      (e.duration = function (n) {
        return arguments.length
          ? this.totalDuration(
              this._repeat > 0 ? n + (n + this._rDelay) * this._repeat : n,
            )
          : this.totalDuration() && this._dur;
      }),
      (e.totalDuration = function (n) {
        return arguments.length
          ? ((this._dirty = 0),
            ro(
              this,
              this._repeat < 0
                ? n
                : (n - this._repeat * this._rDelay) / (this._repeat + 1),
            ))
          : this._tDur;
      }),
      (e.totalTime = function (n, i) {
        if ((so(), !arguments.length)) return this._tTime;
        var s = this._dp;
        if (s && s.smoothChildTiming && this._ts) {
          for (T9(this, n), !s._dp || s.parent || r8(s, this); s && s.parent;)
            (s.parent._time !==
              s._start +
                (s._ts >= 0
                  ? s._tTime / s._ts
                  : (s.totalDuration() - s._tTime) / -s._ts) &&
              s.totalTime(s._tTime, !0),
              (s = s.parent));
          !this.parent &&
            this._dp.autoRemoveChildren &&
            ((this._ts > 0 && n < this._tDur) ||
              (this._ts < 0 && n > 0) ||
              (!this._tDur && !n)) &&
            hi(this._dp, this, this._start - this._delay);
        }
        return (
          (this._tTime !== n ||
            (!this._dur && !i) ||
            (this._initted && Math.abs(this._zTime) === Ze) ||
            (!this._initted && this._dur && n) ||
            (!n && !this._initted && (this.add || this._ptLookup))) &&
            (this._ts || (this._pTime = n), e8(this, n, i)),
          this
        );
      }),
      (e.time = function (n, i) {
        return arguments.length
          ? this.totalTime(
              Math.min(this.totalDuration(), n + f3(this)) %
                (this._dur + this._rDelay) || (n ? this._dur : 0),
              i,
            )
          : this._time;
      }),
      (e.totalProgress = function (n, i) {
        return arguments.length
          ? this.totalTime(this.totalDuration() * n, i)
          : this.totalDuration()
            ? Math.min(1, this._tTime / this._tDur)
            : this.rawTime() >= 0 && this._initted
              ? 1
              : 0;
      }),
      (e.progress = function (n, i) {
        return arguments.length
          ? this.totalTime(
              this.duration() *
                (this._yoyo && !(this.iteration() & 1) ? 1 - n : n) +
                f3(this),
              i,
            )
          : this.duration()
            ? Math.min(1, this._time / this._dur)
            : this.rawTime() > 0
              ? 1
              : 0;
      }),
      (e.iteration = function (n, i) {
        var s = this.duration() + this._rDelay;
        return arguments.length
          ? this.totalTime(this._time + (n - 1) * s, i)
          : this._repeat
            ? io(this._tTime, s) + 1
            : 1;
      }),
      (e.timeScale = function (n, i) {
        if (!arguments.length) return this._rts === -Ze ? 0 : this._rts;
        if (this._rts === n) return this;
        var s =
            this.parent && this._ts ? i9(this.parent._time, this) : this._tTime,
          o = this._rts < 0;
        ((this._rts = +n || 0),
          (this._ts = this._ps || n === -Ze ? 0 : this._rts));
        var a = this.totalDuration();
        return (
          (o !== this._rts < 0 || (s > 0 && s < a)) &&
            this.totalTime(Ua(-Math.abs(this._delay), a, s), i !== !1),
          S9(this),
          Fh(this)
        );
      }),
      (e.paused = function (n) {
        if (!arguments.length) return this._ps;
        if (this._ps !== n)
          if (((this._ps = n), n))
            ((this._pTime =
              this._tTime || Math.max(-this._delay, this.rawTime())),
              (this._ts = this._act = 0));
          else {
            (so(), (this._ts = this._rts));
            var i =
                this.parent && !this.parent.smoothChildTiming
                  ? this.rawTime()
                  : this._tTime || this._pTime,
              s = this.progress() === 1 && Math.abs(this._zTime) !== Ze,
              o;
            if (s)
              for (this._tTime -= Ze, o = this._first; o;) {
                if (!o._dur && o._zTime < 0 && o._ts && o._start <= i + Ze) {
                  s = !1;
                  break;
                }
                o = o._next;
              }
            this.totalTime(i, s);
          }
        return this;
      }),
      (e.startTime = function (n) {
        if (arguments.length) {
          this._start = dt(n);
          var i = this.parent || this._dp;
          return (
            i &&
              (i._sort || !this.parent) &&
              hi(i, this, this._start - this._delay),
            this
          );
        }
        return this._start;
      }),
      (e.endTime = function (n) {
        return (
          this._start +
          (_n(n) ? this.totalDuration() : this.duration()) /
            Math.abs(this._ts || 1)
        );
      }),
      (e.rawTime = function (n) {
        var i = this.parent || this._dp;
        return i
          ? n &&
            (!this._ts ||
              (this._repeat && this._time && this.totalProgress() < 1))
            ? this._tTime % (this._dur + this._rDelay)
            : this._ts
              ? i9(i.rawTime(n), this)
              : this._tTime
          : this._tTime;
      }),
      (e.revert = function (n) {
        n === void 0 && (n = Dh);
        var i = Wt;
        return (
          (Wt = n),
          fc(this) &&
            (this.timeline && this.timeline.revert(n),
            this.totalTime(-0.01, n.suppressEvents)),
          this.data !== "nested" && n.kill !== !1 && this.kill(),
          (Wt = i),
          this
        );
      }),
      (e.globalTime = function (n) {
        for (var i = this, s = arguments.length ? n : i.rawTime(); i;)
          ((s = i._start + s / (Math.abs(i._ts) || 1)), (i = i._dp));
        return !this.parent && this._sat ? this._sat.globalTime(n) : s;
      }),
      (e.repeat = function (n) {
        return arguments.length
          ? ((this._repeat = n === 1 / 0 ? -2 : n), p3(this))
          : this._repeat === -2
            ? 1 / 0
            : this._repeat;
      }),
      (e.repeatDelay = function (n) {
        if (arguments.length) {
          var i = this._time;
          return ((this._rDelay = n), p3(this), i ? this.time(i) : this);
        }
        return this._rDelay;
      }),
      (e.yoyo = function (n) {
        return arguments.length ? ((this._yoyo = n), this) : this._yoyo;
      }),
      (e.seek = function (n, i) {
        return this.totalTime(Bn(this, n), _n(i));
      }),
      (e.restart = function (n, i) {
        return (
          this.play().totalTime(n ? -this._delay : 0, _n(i)),
          this._dur || (this._zTime = -Ze),
          this
        );
      }),
      (e.play = function (n, i) {
        return (n != null && this.seek(n, i), this.reversed(!1).paused(!1));
      }),
      (e.reverse = function (n, i) {
        return (
          n != null && this.seek(n || this.totalDuration(), i),
          this.reversed(!0).paused(!1)
        );
      }),
      (e.pause = function (n, i) {
        return (n != null && this.seek(n, i), this.paused(!0));
      }),
      (e.resume = function () {
        return this.paused(!1);
      }),
      (e.reversed = function (n) {
        return arguments.length
          ? (!!n !== this.reversed() &&
              this.timeScale(-this._rts || (n ? -Ze : 0)),
            this)
          : this._rts < 0;
      }),
      (e.invalidate = function () {
        return ((this._initted = this._act = 0), (this._zTime = -Ze), this);
      }),
      (e.isActive = function () {
        var n = this.parent || this._dp,
          i = this._start,
          s;
        return !!(
          !n ||
          (this._ts &&
            this._initted &&
            n.isActive() &&
            (s = n.rawTime(!0)) >= i &&
            s < this.endTime(!0) - Ze)
        );
      }),
      (e.eventCallback = function (n, i, s) {
        var o = this.vars;
        return arguments.length > 1
          ? (i
              ? ((o[n] = i),
                s && (o[n + "Params"] = s),
                n === "onUpdate" && (this._onUpdate = i))
              : delete o[n],
            this)
          : o[n];
      }),
      (e.then = function (n) {
        var i = this,
          s = i._prom;
        return new Promise(function (o) {
          var a = gt(n) ? n : n8,
            l = function () {
              var u = i.then;
              ((i.then = null),
                s && s(),
                gt(a) && (a = a(i)) && (a.then || a === i) && (i.then = u),
                o(a),
                (i.then = u));
            };
          (i._initted && i.totalProgress() === 1 && i._ts >= 0) ||
          (!i._tTime && i._ts < 0)
            ? l()
            : (i._prom = l);
        });
      }),
      (e.kill = function () {
        Wo(this);
      }),
      r
    );
  })();
On(Ma.prototype, {
  _time: 0,
  _start: 0,
  _end: 0,
  _tTime: 0,
  _tDur: 0,
  _dirty: 0,
  _repeat: 0,
  _yoyo: !1,
  parent: null,
  _initted: !1,
  _rDelay: 0,
  _ts: 1,
  _dp: 0,
  ratio: 0,
  _zTime: -Ze,
  _prom: 0,
  _ps: !1,
  _rts: 1,
});
var mn = (function (r) {
  W4(e, r);
  function e(n, i) {
    var s;
    return (
      n === void 0 && (n = {}),
      (s = r.call(this, n) || this),
      (s.labels = {}),
      (s.smoothChildTiming = !!n.smoothChildTiming),
      (s.autoRemoveChildren = !!n.autoRemoveChildren),
      (s._sort = _n(n.sortChildren)),
      ft && hi(n.parent || ft, Ri(s), i),
      n.reversed && s.reverse(),
      n.paused && s.paused(!0),
      n.scrollTrigger && s8(Ri(s), n.scrollTrigger),
      s
    );
  }
  var t = e.prototype;
  return (
    (t.to = function (i, s, o) {
      return (ta(0, arguments, this), this);
    }),
    (t.from = function (i, s, o) {
      return (ta(1, arguments, this), this);
    }),
    (t.fromTo = function (i, s, o, a) {
      return (ta(2, arguments, this), this);
    }),
    (t.set = function (i, s, o) {
      return (
        (s.duration = 0),
        (s.parent = this),
        ea(s).repeatDelay || (s.repeat = 0),
        (s.immediateRender = !!s.immediateRender),
        new Et(i, s, Bn(this, o), 1),
        this
      );
    }),
    (t.call = function (i, s, o) {
      return hi(this, Et.delayedCall(0, i, s), o);
    }),
    (t.staggerTo = function (i, s, o, a, l, c, u) {
      return (
        (o.duration = s),
        (o.stagger = o.stagger || a),
        (o.onComplete = c),
        (o.onCompleteParams = u),
        (o.parent = this),
        new Et(i, o, Bn(this, l)),
        this
      );
    }),
    (t.staggerFrom = function (i, s, o, a, l, c, u) {
      return (
        (o.runBackwards = 1),
        (ea(o).immediateRender = _n(o.immediateRender)),
        this.staggerTo(i, s, o, a, l, c, u)
      );
    }),
    (t.staggerFromTo = function (i, s, o, a, l, c, u, h) {
      return (
        (a.startAt = o),
        (ea(a).immediateRender = _n(a.immediateRender)),
        this.staggerTo(i, s, a, l, c, u, h)
      );
    }),
    (t.render = function (i, s, o) {
      var a = this._time,
        l = this._dirty ? this.totalDuration() : this._tDur,
        c = this._dur,
        u = i <= 0 ? 0 : dt(i),
        h = this._zTime < 0 != i < 0 && (this._initted || !c),
        d,
        f,
        m,
        v,
        g,
        _,
        S,
        E,
        y,
        P,
        A,
        T;
      if (
        (this !== ft && u > l && i >= 0 && (u = l), u !== this._tTime || o || h)
      ) {
        if (
          (a !== this._time &&
            c &&
            ((u += this._time - a), (i += this._time - a)),
          (d = u),
          (y = this._start),
          (E = this._ts),
          (_ = !E),
          h && (c || (a = this._zTime), (i || !s) && (this._zTime = i)),
          this._repeat)
        ) {
          if (
            ((A = this._yoyo),
            (g = c + this._rDelay),
            this._repeat < -1 && i < 0)
          )
            return this.totalTime(g * 100 + i, s, o);
          if (
            ((d = dt(u % g)),
            u === l
              ? ((v = this._repeat), (d = c))
              : ((P = dt(u / g)),
                (v = ~~P),
                v && v === P && ((d = c), v--),
                d > c && (d = c)),
            (P = io(this._tTime, g)),
            !a &&
              this._tTime &&
              P !== v &&
              this._tTime - P * g - this._dur <= 0 &&
              (P = v),
            A && v & 1 && ((d = c - d), (T = 1)),
            v !== P && !this._lock)
          ) {
            var C = A && P & 1,
              w = C === (A && v & 1);
            if (
              (v < P && (C = !C),
              (a = C ? 0 : u % c ? c : u),
              (this._lock = 1),
              (this.render(a || (T ? 0 : dt(v * g)), s, !c)._lock = 0),
              (this._tTime = u),
              !s && this.parent && Pn(this, "onRepeat"),
              this.vars.repeatRefresh &&
                !T &&
                ((this.invalidate()._lock = 1), (P = v)),
              (a && a !== this._time) ||
                _ !== !this._ts ||
                (this.vars.onRepeat && !this.parent && !this._act))
            )
              return this;
            if (
              ((c = this._dur),
              (l = this._tDur),
              w &&
                ((this._lock = 2),
                (a = C ? c : -1e-4),
                this.render(a, !0),
                this.vars.repeatRefresh && !T && this.invalidate()),
              (this._lock = 0),
              !this._ts && !_)
            )
              return this;
          }
        }
        if (
          (this._hasPause &&
            !this._forcing &&
            this._lock < 2 &&
            ((S = Hh(this, dt(a), dt(d))), S && (u -= d - (d = S._start))),
          (this._tTime = u),
          (this._time = d),
          (this._act = !!E),
          this._initted ||
            ((this._onUpdate = this.vars.onUpdate),
            (this._initted = 1),
            (this._zTime = i),
            (a = 0)),
          !a && u && c && !s && !P && (Pn(this, "onStart"), this._tTime !== u))
        )
          return this;
        if (d >= a && i >= 0)
          for (f = this._first; f;) {
            if (
              ((m = f._next), (f._act || d >= f._start) && f._ts && S !== f)
            ) {
              if (f.parent !== this) return this.render(i, s, o);
              if (
                (f.render(
                  f._ts > 0
                    ? (d - f._start) * f._ts
                    : (f._dirty ? f.totalDuration() : f._tDur) +
                        (d - f._start) * f._ts,
                  s,
                  o,
                ),
                d !== this._time || (!this._ts && !_))
              ) {
                ((S = 0), m && (u += this._zTime = -Ze));
                break;
              }
            }
            f = m;
          }
        else {
          f = this._last;
          for (var M = i < 0 ? i : d; f;) {
            if (((m = f._prev), (f._act || M <= f._end) && f._ts && S !== f)) {
              if (f.parent !== this) return this.render(i, s, o);
              if (
                (f.render(
                  f._ts > 0
                    ? (M - f._start) * f._ts
                    : (f._dirty ? f.totalDuration() : f._tDur) +
                        (M - f._start) * f._ts,
                  s,
                  o || (Wt && fc(f)),
                ),
                d !== this._time || (!this._ts && !_))
              ) {
                ((S = 0), m && (u += this._zTime = M ? -Ze : Ze));
                break;
              }
            }
            f = m;
          }
        }
        if (
          S &&
          !s &&
          (this.pause(),
          (S.render(d >= a ? 0 : -Ze)._zTime = d >= a ? 1 : -1),
          this._ts)
        )
          return ((this._start = y), S9(this), this.render(i, s, o));
        (this._onUpdate && !s && Pn(this, "onUpdate", !0),
          ((u === l && this._tTime >= this.totalDuration()) || (!u && a)) &&
            (y === this._start || Math.abs(E) !== Math.abs(this._ts)) &&
            (this._lock ||
              ((i || !c) &&
                ((u === l && this._ts > 0) || (!u && this._ts < 0)) &&
                vr(this, 1),
              !s &&
                !(i < 0 && !a) &&
                (u || a || !l) &&
                (Pn(
                  this,
                  u === l && i >= 0 ? "onComplete" : "onReverseComplete",
                  !0,
                ),
                this._prom &&
                  !(u < l && this.timeScale() > 0) &&
                  this._prom()))));
      }
      return this;
    }),
    (t.add = function (i, s) {
      var o = this;
      if ((zi(s) || (s = Bn(this, s, i)), !(i instanceof Ma))) {
        if (nn(i))
          return (
            i.forEach(function (a) {
              return o.add(a, s);
            }),
            this
          );
        if (Ht(i)) return this.addLabel(i, s);
        if (gt(i)) i = Et.delayedCall(0, i);
        else return this;
      }
      return this !== i ? hi(this, i, s) : this;
    }),
    (t.getChildren = function (i, s, o, a) {
      (i === void 0 && (i = !0),
        s === void 0 && (s = !0),
        o === void 0 && (o = !0),
        a === void 0 && (a = -Xn));
      for (var l = [], c = this._first; c;)
        (c._start >= a &&
          (c instanceof Et
            ? s && l.push(c)
            : (o && l.push(c), i && l.push.apply(l, c.getChildren(!0, s, o)))),
          (c = c._next));
      return l;
    }),
    (t.getById = function (i) {
      for (var s = this.getChildren(1, 1, 1), o = s.length; o--;)
        if (s[o].vars.id === i) return s[o];
    }),
    (t.remove = function (i) {
      return Ht(i)
        ? this.removeLabel(i)
        : gt(i)
          ? this.killTweensOf(i)
          : (i.parent === this && M9(this, i),
            i === this._recent && (this._recent = this._last),
            $r(this));
    }),
    (t.totalTime = function (i, s) {
      return arguments.length
        ? ((this._forcing = 1),
          !this._dp &&
            this._ts &&
            (this._start = dt(
              Cn.time -
                (this._ts > 0
                  ? i / this._ts
                  : (this.totalDuration() - i) / -this._ts),
            )),
          r.prototype.totalTime.call(this, i, s),
          (this._forcing = 0),
          this)
        : this._tTime;
    }),
    (t.addLabel = function (i, s) {
      return ((this.labels[i] = Bn(this, s)), this);
    }),
    (t.removeLabel = function (i) {
      return (delete this.labels[i], this);
    }),
    (t.addPause = function (i, s, o) {
      var a = Et.delayedCall(0, s || va, o);
      return (
        (a.data = "isPause"),
        (this._hasPause = 1),
        hi(this, a, Bn(this, i))
      );
    }),
    (t.removePause = function (i) {
      var s = this._first;
      for (i = Bn(this, i); s;)
        (s._start === i && s.data === "isPause" && vr(s), (s = s._next));
    }),
    (t.killTweensOf = function (i, s, o) {
      for (var a = this.getTweensOf(i, o), l = a.length; l--;)
        sr !== a[l] && a[l].kill(i, s);
      return this;
    }),
    (t.getTweensOf = function (i, s) {
      for (var o = [], a = Yn(i), l = this._first, c = zi(s), u; l;)
        (l instanceof Et
          ? Nh(l._targets, a) &&
            (c
              ? (!sr || (l._initted && l._ts)) &&
                l.globalTime(0) <= s &&
                l.globalTime(l.totalDuration()) > s
              : !s || l.isActive()) &&
            o.push(l)
          : (u = l.getTweensOf(a, s)).length && o.push.apply(o, u),
          (l = l._next));
      return o;
    }),
    (t.tweenTo = function (i, s) {
      s = s || {};
      var o = this,
        a = Bn(o, i),
        l = s,
        c = l.startAt,
        u = l.onStart,
        h = l.onStartParams,
        d = l.immediateRender,
        f,
        m = Et.to(
          o,
          On(
            {
              ease: s.ease || "none",
              lazy: !1,
              immediateRender: !1,
              time: a,
              overwrite: "auto",
              duration:
                s.duration ||
                Math.abs(
                  (a - (c && "time" in c ? c.time : o._time)) / o.timeScale(),
                ) ||
                Ze,
              onStart: function () {
                if ((o.pause(), !f)) {
                  var g =
                    s.duration ||
                    Math.abs(
                      (a - (c && "time" in c ? c.time : o._time)) /
                        o.timeScale(),
                    );
                  (m._dur !== g && ro(m, g, 0, 1).render(m._time, !0, !0),
                    (f = 1));
                }
                u && u.apply(m, h || []);
              },
            },
            s,
          ),
        );
      return d ? m.render(0) : m;
    }),
    (t.tweenFromTo = function (i, s, o) {
      return this.tweenTo(
        s,
        On(
          {
            startAt: {
              time: Bn(this, i),
            },
          },
          o,
        ),
      );
    }),
    (t.recent = function () {
      return this._recent;
    }),
    (t.nextLabel = function (i) {
      return (i === void 0 && (i = this._time), m3(this, Bn(this, i)));
    }),
    (t.previousLabel = function (i) {
      return (i === void 0 && (i = this._time), m3(this, Bn(this, i), 1));
    }),
    (t.currentLabel = function (i) {
      return arguments.length
        ? this.seek(i, !0)
        : this.previousLabel(this._time + Ze);
    }),
    (t.shiftChildren = function (i, s, o) {
      o === void 0 && (o = 0);
      var a = this._first,
        l = this.labels,
        c;
      for (i = dt(i); a;)
        (a._start >= o && ((a._start += i), (a._end += i)), (a = a._next));
      if (s) for (c in l) l[c] >= o && (l[c] += i);
      return $r(this);
    }),
    (t.invalidate = function (i) {
      var s = this._first;
      for (this._lock = 0; s;) (s.invalidate(i), (s = s._next));
      return r.prototype.invalidate.call(this, i);
    }),
    (t.clear = function (i) {
      i === void 0 && (i = !0);
      for (var s = this._first, o; s;) ((o = s._next), this.remove(s), (s = o));
      return (
        this._dp && (this._time = this._tTime = this._pTime = 0),
        i && (this.labels = {}),
        $r(this)
      );
    }),
    (t.totalDuration = function (i) {
      var s = 0,
        o = this,
        a = o._last,
        l = Xn,
        c,
        u,
        h;
      if (arguments.length)
        return o.timeScale(
          (o._repeat < 0 ? o.duration() : o.totalDuration()) /
            (o.reversed() ? -i : i),
        );
      if (o._dirty) {
        for (h = o.parent; a;)
          ((c = a._prev),
            a._dirty && a.totalDuration(),
            (u = a._start),
            u > l && o._sort && a._ts && !o._lock
              ? ((o._lock = 1), (hi(o, a, u - a._delay, 1)._lock = 0))
              : (l = u),
            u < 0 &&
              a._ts &&
              ((s -= u),
              ((!h && !o._dp) || (h && h.smoothChildTiming)) &&
                ((o._start += dt(u / o._ts)), (o._time -= u), (o._tTime -= u)),
              o.shiftChildren(-u, !1, -1 / 0),
              (l = 0)),
            a._end > s && a._ts && (s = a._end),
            (a = c));
        (ro(o, o === ft && o._time > s ? o._time : s, 1, 1), (o._dirty = 0));
      }
      return o._tDur;
    }),
    (e.updateRoot = function (i) {
      if ((ft._ts && (e8(ft, i9(i, ft)), (J4 = Cn.frame)), Cn.frame >= h3)) {
        h3 += Nn.autoSleep || 120;
        var s = ft._first;
        if ((!s || !s._ts) && Nn.autoSleep && Cn._listeners.length < 2) {
          for (; s && !s._ts;) s = s._next;
          s || Cn.sleep();
        }
      }
    }),
    e
  );
})(Ma);
On(mn.prototype, {
  _lock: 0,
  _hasPause: 0,
  _forcing: 0,
});
var r6 = function (e, t, n, i, s, o, a) {
    var l = new xn(this._pt, e, t, 0, 1, E8, null, s),
      c = 0,
      u = 0,
      h,
      d,
      f,
      m,
      v,
      g,
      _,
      S;
    for (
      l.b = n,
        l.e = i,
        n += "",
        i += "",
        (_ = ~i.indexOf("random(")) && (i = xa(i)),
        o && ((S = [n, i]), o(S, e, t), (n = S[0]), (i = S[1])),
        d = n.match(F9) || [];
      (h = F9.exec(i));
    )
      ((m = h[0]),
        (v = i.substring(c, h.index)),
        f ? (f = (f + 1) % 5) : v.substr(-5) === "rgba(" && (f = 1),
        m !== d[u++] &&
          ((g = parseFloat(d[u - 1]) || 0),
          (l._pt = {
            _next: l._pt,
            p: v || u === 1 ? v : ",",
            s: g,
            c: m.charAt(1) === "=" ? Ws(g, m) - g : parseFloat(m) - g,
            m: f && f < 4 ? Math.round : 0,
          }),
          (c = F9.lastIndex)));
    return (
      (l.c = c < i.length ? i.substring(c, i.length) : ""),
      (l.fp = a),
      ($4.test(i) || _) && (l.e = 0),
      (this._pt = l),
      l
    );
  },
  pc = function (e, t, n, i, s, o, a, l, c, u) {
    gt(i) && (i = i(s || 0, e, o));
    var h = e[t],
      d =
        n !== "get"
          ? n
          : gt(h)
            ? c
              ? e[
                  t.indexOf("set") || !gt(e["get" + t.substr(3)])
                    ? t
                    : "get" + t.substr(3)
                ](c)
              : e[t]()
            : h,
      f = gt(h) ? (c ? c6 : T8) : gc,
      m;
    if (
      (Ht(i) &&
        (~i.indexOf("random(") && (i = xa(i)),
        i.charAt(1) === "=" &&
          ((m = Ws(d, i) + (Jt(d) || 0)), (m || m === 0) && (i = m))),
      !u || d !== i || Kl)
    )
      return !isNaN(d * i) && i !== ""
        ? ((m = new xn(
            this._pt,
            e,
            t,
            +d || 0,
            i - (d || 0),
            typeof h == "boolean" ? h6 : w8,
            0,
            f,
          )),
          c && (m.fp = c),
          a && m.modifier(a, this, e),
          (this._pt = m))
        : (!h && !(t in e) && cc(t, i),
          r6.call(this, e, t, d, i, f, l || Nn.stringFilter, c));
  },
  s6 = function (e, t, n, i, s) {
    if (
      (gt(e) && (e = na(e, s, t, n, i)),
      !vi(e) || (e.style && e.nodeType) || nn(e) || Y4(e))
    )
      return Ht(e) ? na(e, s, t, n, i) : e;
    var o = {},
      a;
    for (a in e) o[a] = na(e[a], s, t, n, i);
    return o;
  },
  M8 = function (e, t, n, i, s, o) {
    var a, l, c, u;
    if (
      bn[e] &&
      (a = new bn[e]()).init(
        s,
        a.rawVars ? t[e] : s6(t[e], i, s, o, n),
        n,
        i,
        o,
      ) !== !1 &&
      ((n._pt = l = new xn(n._pt, s, e, 0, 1, a.render, a, 0, a.priority)),
      n !== ks)
    )
      for (c = n._ptLookup[n._targets.indexOf(s)], u = a._props.length; u--;)
        c[a._props[u]] = l;
    return a;
  },
  sr,
  Kl,
  mc = function r(e, t, n) {
    var i = e.vars,
      s = i.ease,
      o = i.startAt,
      a = i.immediateRender,
      l = i.lazy,
      c = i.onUpdate,
      u = i.runBackwards,
      h = i.yoyoEase,
      d = i.keyframes,
      f = i.autoRevert,
      m = e._dur,
      v = e._startAt,
      g = e._targets,
      _ = e.parent,
      S = _ && _.data === "nested" ? _.vars.targets : g,
      E = e._overwrite === "auto" && !sc,
      y = e.timeline,
      P = i.easeReverse || h,
      A,
      T,
      C,
      w,
      M,
      N,
      F,
      V,
      X,
      e0,
      G,
      j,
      W;
    if (
      (y && (!d || !s) && (s = "none"),
      (e._ease = Kr(s, ga.ease)),
      (e._rEase = P && (Kr(P) || e._ease)),
      (e._from = !y && !!i.runBackwards),
      e._from && (e.ratio = 1),
      !y || (d && !i.stagger))
    ) {
      if (
        ((V = g[0] ? qr(g[0]).harness : 0),
        (j = V && i[V.prop]),
        (A = n9(i, uc)),
        v &&
          (v._zTime < 0 && v.progress(1),
          t < 0 && u && a && !f ? v.render(-1, !0) : v.revert(u && m ? k1 : Ih),
          (v._lazy = 0)),
        o)
      ) {
        if (
          (vr(
            (e._startAt = Et.set(
              g,
              On(
                {
                  data: "isStart",
                  overwrite: !1,
                  parent: _,
                  immediateRender: !0,
                  lazy: !v && _n(l),
                  startAt: null,
                  delay: 0,
                  onUpdate:
                    c &&
                    function () {
                      return Pn(e, "onUpdate");
                    },
                  stagger: 0,
                },
                o,
              ),
            )),
          ),
          (e._startAt._dp = 0),
          (e._startAt._sat = e),
          t < 0 && (Wt || (!a && !f)) && e._startAt.revert(k1),
          a && m && t <= 0 && n <= 0)
        ) {
          t && (e._zTime = t);
          return;
        }
      } else if (u && m && !v) {
        if (
          (t && (a = !1),
          (C = On(
            {
              overwrite: !1,
              data: "isFromStart",
              lazy: a && !v && _n(l),
              immediateRender: a,
              stagger: 0,
              parent: _,
            },
            A,
          )),
          j && (C[V.prop] = j),
          vr((e._startAt = Et.set(g, C))),
          (e._startAt._dp = 0),
          (e._startAt._sat = e),
          t < 0 && (Wt ? e._startAt.revert(k1) : e._startAt.render(-1, !0)),
          (e._zTime = t),
          !a)
        )
          r(e._startAt, Ze, Ze);
        else if (!t) return;
      }
      for (
        e._pt = e._ptCache = 0, l = (m && _n(l)) || (l && !m), T = 0;
        T < g.length;
        T++
      ) {
        if (
          ((M = g[T]),
          (F = M._gsap || dc(g)[T]._gsap),
          (e._ptLookup[T] = e0 = {}),
          Wl[F.id] && hr.length && t9(),
          (G = S === g ? T : S.indexOf(M)),
          V &&
            (X = new V()).init(M, j || A, e, G, S) !== !1 &&
            ((e._pt = w =
              new xn(e._pt, M, X.name, 0, 1, X.render, X, 0, X.priority)),
            X._props.forEach(function (u0) {
              e0[u0] = w;
            }),
            X.priority && (N = 1)),
          !V || j)
        )
          for (C in A)
            bn[C] && (X = M8(C, A, e, G, M, S))
              ? X.priority && (N = 1)
              : (e0[C] = w =
                  pc.call(e, M, C, "get", A[C], G, S, 0, i.stringFilter));
        (e._op && e._op[T] && e.kill(M, e._op[T]),
          E &&
            e._pt &&
            ((sr = e),
            ft.killTweensOf(M, e0, e.globalTime(t)),
            (W = !e.parent),
            (sr = 0)),
          e._pt && l && (Wl[F.id] = 1));
      }
      (N && b8(e), e._onInit && e._onInit(e));
    }
    ((e._onUpdate = c),
      (e._initted = (!e._op || e._pt) && !W),
      d && t <= 0 && y.render(Xn, !0, !0));
  },
  o6 = function (e, t, n, i, s, o, a, l) {
    var c = ((e._pt && e._ptCache) || (e._ptCache = {}))[t],
      u,
      h,
      d,
      f;
    if (!c)
      for (
        c = e._ptCache[t] = [], d = e._ptLookup, f = e._targets.length;
        f--;
      ) {
        if (((u = d[f][t]), u && u.d && u.d._pt))
          for (u = u.d._pt; u && u.p !== t && u.fp !== t;) u = u._next;
        if (!u)
          return (
            (Kl = 1),
            (e.vars[t] = "+=0"),
            mc(e, a),
            (Kl = 0),
            l
              ? _a(
                  t +
                    " not eligible for reset. Try splitting into individual properties",
                )
              : 1
          );
        c.push(u);
      }
    for (f = c.length; f--;)
      ((h = c[f]),
        (u = h._pt || h),
        (u.s = (i || i === 0) && !s ? i : u.s + (i || 0) + o * u.c),
        (u.c = n - u.s),
        h.e && (h.e = yt(n) + Jt(h.e)),
        h.b && (h.b = u.s + Jt(h.b)));
  },
  a6 = function (e, t) {
    var n = e[0] ? qr(e[0]).harness : 0,
      i = n && n.aliases,
      s,
      o,
      a,
      l;
    if (!i) return t;
    s = no({}, t);
    for (o in i)
      if (o in s) for (l = i[o].split(","), a = l.length; a--;) s[l[a]] = s[o];
    return s;
  },
  l6 = function (e, t, n, i) {
    var s = t.ease || i || "power1.inOut",
      o,
      a;
    if (nn(t))
      ((a = n[e] || (n[e] = [])),
        t.forEach(function (l, c) {
          return a.push({
            t: (c / (t.length - 1)) * 100,
            v: l,
            e: s,
          });
        }));
    else
      for (o in t)
        ((a = n[o] || (n[o] = [])),
          o === "ease" ||
            a.push({
              t: parseFloat(e),
              v: t[o],
              e: s,
            }));
  },
  na = function (e, t, n, i, s) {
    return gt(e)
      ? e.call(t, n, i, s)
      : Ht(e) && ~e.indexOf("random(")
        ? xa(e)
        : e;
  },
  s9 =
    hc +
    "repeat,repeatDelay,yoyo,repeatRefresh,yoyoEase,easeReverse,autoRevert",
  S8 = {};
vn(s9 + ",id,stagger,delay,duration,paused,scrollTrigger", function (r) {
  return (S8[r] = 1);
});
s9 = s9.split(",");
var Et = (function (r) {
  W4(e, r);
  function e(n, i, s, o) {
    var a;
    (typeof i == "number" && ((s.duration = i), (i = s), (s = null)),
      (a = r.call(this, o ? i : ea(i)) || this));
    var l = a.vars,
      c = l.duration,
      u = l.delay,
      h = l.immediateRender,
      d = l.stagger,
      f = l.overwrite,
      m = l.keyframes,
      v = l.defaults,
      g = l.scrollTrigger,
      _ = i.parent || ft,
      S = (nn(n) || Y4(n) ? zi(n[0]) : "length" in i) ? [n] : Yn(n),
      E,
      y,
      P,
      A,
      T,
      C,
      w,
      M;
    if (
      ((a._targets = S.length
        ? dc(S)
        : _a(
            "GSAP target " + n + " not found. https://gsap.com",
            !Nn.nullTargetWarn,
          ) || []),
      (a._ptLookup = []),
      (a._overwrite = f),
      m || d || Ga(c) || Ga(u))
    ) {
      i = a.vars;
      var N = i.easeReverse || i.yoyoEase;
      if (
        ((E = a.timeline =
          new mn({
            data: "nested",
            defaults: v || {},
            targets: _ && _.data === "nested" ? _.vars.targets : S,
          })),
        E.kill(),
        (E.parent = E._dp = Ri(a)),
        (E._start = 0),
        d || Ga(c) || Ga(u))
      ) {
        if (((A = S.length), (w = d && c8(d)), vi(d)))
          for (T in d) ~s9.indexOf(T) && (M || (M = {}), (M[T] = d[T]));
        for (y = 0; y < A; y++)
          ((P = n9(i, S8)),
            (P.stagger = 0),
            N && (P.easeReverse = N),
            M && no(P, M),
            (C = S[y]),
            (P.duration = +na(c, Ri(a), y, C, S)),
            (P.delay = (+na(u, Ri(a), y, C, S) || 0) - a._delay),
            !d &&
              A === 1 &&
              P.delay &&
              ((a._delay = u = P.delay), (a._start += u), (P.delay = 0)),
            E.to(C, P, w ? w(y, C, S) : 0),
            (E._ease = De.none));
        E.duration() ? (c = u = 0) : (a.timeline = 0);
      } else if (m) {
        (ea(
          On(E.vars.defaults, {
            ease: "none",
          }),
        ),
          (E._ease = Kr(m.ease || i.ease || "none")));
        var F = 0,
          V,
          X,
          e0;
        if (nn(m))
          (m.forEach(function (G) {
            return E.to(S, G, ">");
          }),
            E.duration());
        else {
          P = {};
          for (T in m)
            T === "ease" || T === "easeEach" || l6(T, m[T], P, m.easeEach);
          for (T in P)
            for (
              V = P[T].sort(function (G, j) {
                return G.t - j.t;
              }),
                F = 0,
                y = 0;
              y < V.length;
              y++
            )
              ((X = V[y]),
                (e0 = {
                  ease: X.e,
                  duration: ((X.t - (y ? V[y - 1].t : 0)) / 100) * c,
                }),
                (e0[T] = X.v),
                E.to(S, e0, F),
                (F += e0.duration));
          E.duration() < c &&
            E.to(
              {},
              {
                duration: c - E.duration(),
              },
            );
        }
      }
      c || a.duration((c = E.duration()));
    } else a.timeline = 0;
    return (
      f === !0 && !sc && ((sr = Ri(a)), ft.killTweensOf(S), (sr = 0)),
      hi(_, Ri(a), s),
      i.reversed && a.reverse(),
      i.paused && a.paused(!0),
      (h ||
        (!c &&
          !m &&
          a._start === dt(_._time) &&
          _n(h) &&
          kh(Ri(a)) &&
          _.data !== "nested")) &&
        ((a._tTime = -Ze), a.render(Math.max(0, -u) || 0)),
      g && s8(Ri(a), g),
      a
    );
  }
  var t = e.prototype;
  return (
    (t.render = function (i, s, o) {
      var a = this._time,
        l = this._tDur,
        c = this._dur,
        u = i < 0,
        h = i > l - Ze && !u ? l : i < Ze ? 0 : i,
        d,
        f,
        m,
        v,
        g,
        _,
        S,
        E;
      if (!c) zh(this, i, s, o);
      else if (
        h !== this._tTime ||
        !i ||
        o ||
        (!this._initted && this._tTime) ||
        (this._startAt && this._zTime < 0 !== u) ||
        this._lazy
      ) {
        if (((d = h), (E = this.timeline), this._repeat)) {
          if (((v = c + this._rDelay), this._repeat < -1 && u))
            return this.totalTime(v * 100 + i, s, o);
          if (
            ((d = dt(h % v)),
            h === l
              ? ((m = this._repeat), (d = c))
              : ((g = dt(h / v)),
                (m = ~~g),
                m && m === g ? ((d = c), m--) : d > c && (d = c)),
            (_ = this._yoyo && m & 1),
            _ && (d = c - d),
            (g = io(this._tTime, v)),
            d === a && !o && this._initted && m === g)
          )
            return ((this._tTime = h), this);
          m !== g &&
            this.vars.repeatRefresh &&
            !_ &&
            !this._lock &&
            d !== v &&
            this._initted &&
            ((this._lock = o = 1),
            (this.render(dt(v * m), !0).invalidate()._lock = 0));
        }
        if (!this._initted) {
          if (o8(this, u ? i : d, o, s, h)) return ((this._tTime = 0), this);
          if (a !== this._time && !(o && this.vars.repeatRefresh && m !== g))
            return this;
          if (c !== this._dur) return this.render(i, s, o);
        }
        if (this._rEase) {
          var y = d < a;
          if (y !== this._inv) {
            var P = y ? a : c - a;
            ((this._inv = y),
              this._from && (this.ratio = 1 - this.ratio),
              (this._invRatio = this.ratio),
              (this._invTime = a),
              (this._invRecip = P ? (y ? -1 : 1) / P : 0),
              (this._invScale = y ? -this.ratio : 1 - this.ratio),
              (this._invEase = y ? this._rEase : this._ease));
          }
          this.ratio = S =
            this._invRatio +
            this._invScale *
              this._invEase((d - this._invTime) * this._invRecip);
        } else this.ratio = S = this._ease(d / c);
        if (
          (this._from && (this.ratio = S = 1 - S),
          (this._tTime = h),
          (this._time = d),
          !this._act && this._ts && ((this._act = 1), (this._lazy = 0)),
          !a && h && !s && !g && (Pn(this, "onStart"), this._tTime !== h))
        )
          return this;
        for (f = this._pt; f;) (f.r(S, f.d), (f = f._next));
        ((E && E.render(i < 0 ? i : E._dur * E._ease(d / this._dur), s, o)) ||
          (this._startAt && (this._zTime = i)),
          this._onUpdate &&
            !s &&
            (u && Xl(this, i, s, o), Pn(this, "onUpdate")),
          this._repeat &&
            m !== g &&
            this.vars.onRepeat &&
            !s &&
            this.parent &&
            Pn(this, "onRepeat"),
          (h === this._tDur || !h) &&
            this._tTime === h &&
            (u && !this._onUpdate && Xl(this, i, !0, !0),
            (i || !c) &&
              ((h === this._tDur && this._ts > 0) || (!h && this._ts < 0)) &&
              vr(this, 1),
            !s &&
              !(u && !a) &&
              (h || a || _) &&
              (Pn(this, h === l ? "onComplete" : "onReverseComplete", !0),
              this._prom && !(h < l && this.timeScale() > 0) && this._prom())));
      }
      return this;
    }),
    (t.targets = function () {
      return this._targets;
    }),
    (t.invalidate = function (i) {
      return (
        (!i || !this.vars.runBackwards) && (this._startAt = 0),
        (this._pt = this._op = this._onUpdate = this._lazy = this.ratio = 0),
        (this._ptLookup = []),
        this.timeline && this.timeline.invalidate(i),
        r.prototype.invalidate.call(this, i)
      );
    }),
    (t.resetTo = function (i, s, o, a, l) {
      (ya || Cn.wake(), this._ts || this.play());
      var c = Math.min(this._dur, (this._dp._time - this._start) * this._ts),
        u;
      return (
        this._initted || mc(this, c),
        (u = this._ease(c / this._dur)),
        o6(this, i, s, o, a, u, c, l)
          ? this.resetTo(i, s, o, a, 1)
          : (T9(this, 0),
            this.parent ||
              i8(
                this._dp,
                this,
                "_first",
                "_last",
                this._dp._sort ? "_start" : 0,
              ),
            this.render(0))
      );
    }),
    (t.kill = function (i, s) {
      if ((s === void 0 && (s = "all"), !i && (!s || s === "all")))
        return (
          (this._lazy = this._pt = 0),
          this.parent
            ? Wo(this)
            : this.scrollTrigger && this.scrollTrigger.kill(!!Wt),
          this
        );
      if (this.timeline) {
        var o = this.timeline.totalDuration();
        return (
          this.timeline.killTweensOf(i, s, sr && sr.vars.overwrite !== !0)
            ._first || Wo(this),
          this.parent &&
            o !== this.timeline.totalDuration() &&
            ro(this, (this._dur * this.timeline._tDur) / o, 0, 1),
          this
        );
      }
      var a = this._targets,
        l = i ? Yn(i) : a,
        c = this._ptLookup,
        u = this._pt,
        h,
        d,
        f,
        m,
        v,
        g,
        _;
      if ((!s || s === "all") && Oh(a, l))
        return (s === "all" && (this._pt = 0), Wo(this));
      for (
        h = this._op = this._op || [],
          s !== "all" &&
            (Ht(s) &&
              ((v = {}),
              vn(s, function (S) {
                return (v[S] = 1);
              }),
              (s = v)),
            (s = a6(a, s))),
          _ = a.length;
        _--;
      )
        if (~l.indexOf(a[_])) {
          ((d = c[_]),
            s === "all"
              ? ((h[_] = s), (m = d), (f = {}))
              : ((f = h[_] = h[_] || {}), (m = s)));
          for (v in m)
            ((g = d && d[v]),
              g &&
                ((!("kill" in g.d) || g.d.kill(v) === !0) && M9(this, g, "_pt"),
                delete d[v]),
              f !== "all" && (f[v] = 1));
        }
      return (this._initted && !this._pt && u && Wo(this), this);
    }),
    (e.to = function (i, s) {
      return new e(i, s, arguments[2]);
    }),
    (e.from = function (i, s) {
      return ta(1, arguments);
    }),
    (e.delayedCall = function (i, s, o, a) {
      return new e(s, 0, {
        immediateRender: !1,
        lazy: !1,
        overwrite: !1,
        delay: i,
        onComplete: s,
        onReverseComplete: s,
        onCompleteParams: o,
        onReverseCompleteParams: o,
        callbackScope: a,
      });
    }),
    (e.fromTo = function (i, s, o) {
      return ta(2, arguments);
    }),
    (e.set = function (i, s) {
      return ((s.duration = 0), s.repeatDelay || (s.repeat = 0), new e(i, s));
    }),
    (e.killTweensOf = function (i, s, o) {
      return ft.killTweensOf(i, s, o);
    }),
    e
  );
})(Ma);
On(Et.prototype, {
  _targets: [],
  _lazy: 0,
  _startAt: 0,
  _op: 0,
  _onInit: 0,
});
vn("staggerTo,staggerFrom,staggerFromTo", function (r) {
  Et[r] = function () {
    var e = new mn(),
      t = Yl.call(arguments, 0);
    return (t.splice(r === "staggerFromTo" ? 5 : 4, 0, 0), e[r].apply(e, t));
  };
});
var gc = function (e, t, n) {
    return (e[t] = n);
  },
  T8 = function (e, t, n) {
    return e[t](n);
  },
  c6 = function (e, t, n, i) {
    return e[t](i.fp, n);
  },
  u6 = function (e, t, n) {
    return e.setAttribute(t, n);
  },
  _c = function (e, t) {
    return gt(e[t]) ? T8 : oc(e[t]) && e.setAttribute ? u6 : gc;
  },
  w8 = function (e, t) {
    return t.set(t.t, t.p, Math.round((t.s + t.c * e) * 1e6) / 1e6, t);
  },
  h6 = function (e, t) {
    return t.set(t.t, t.p, !!(t.s + t.c * e), t);
  },
  E8 = function (e, t) {
    var n = t._pt,
      i = "";
    if (!e && t.b) i = t.b;
    else if (e === 1 && t.e) i = t.e;
    else {
      for (; n;)
        ((i =
          n.p +
          (n.m ? n.m(n.s + n.c * e) : Math.round((n.s + n.c * e) * 1e4) / 1e4) +
          i),
          (n = n._next));
      i += t.c;
    }
    t.set(t.t, t.p, i, t);
  },
  vc = function (e, t) {
    for (var n = t._pt; n;) (n.r(e, n.d), (n = n._next));
  },
  d6 = function (e, t, n, i) {
    for (var s = this._pt, o; s;)
      ((o = s._next), s.p === i && s.modifier(e, t, n), (s = o));
  },
  f6 = function (e) {
    for (var t = this._pt, n, i; t;)
      ((i = t._next),
        (t.p === e && !t.op) || t.op === e
          ? M9(this, t, "_pt")
          : t.dep || (n = 1),
        (t = i));
    return !n;
  },
  p6 = function (e, t, n, i) {
    i.mSet(e, t, i.m.call(i.tween, n, i.mt), i);
  },
  b8 = function (e) {
    for (var t = e._pt, n, i, s, o; t;) {
      for (n = t._next, i = s; i && i.pr > t.pr;) i = i._next;
      ((t._prev = i ? i._prev : o) ? (t._prev._next = t) : (s = t),
        (t._next = i) ? (i._prev = t) : (o = t),
        (t = n));
    }
    e._pt = s;
  },
  xn = (function () {
    function r(t, n, i, s, o, a, l, c, u) {
      ((this.t = n),
        (this.s = s),
        (this.c = o),
        (this.p = i),
        (this.r = a || w8),
        (this.d = l || this),
        (this.set = c || gc),
        (this.pr = u || 0),
        (this._next = t),
        t && (t._prev = this));
    }
    var e = r.prototype;
    return (
      (e.modifier = function (n, i, s) {
        ((this.mSet = this.mSet || this.set),
          (this.set = p6),
          (this.m = n),
          (this.mt = s),
          (this.tween = i));
      }),
      r
    );
  })();
vn(
  hc +
    "parent,duration,ease,delay,overwrite,runBackwards,startAt,yoyo,immediateRender,repeat,repeatDelay,data,paused,reversed,lazy,callbackScope,stringFilter,id,yoyoEase,stagger,inherit,repeatRefresh,keyframes,autoRevert,scrollTrigger,easeReverse",
  function (r) {
    return (uc[r] = 1);
  },
);
Un.TweenMax = Un.TweenLite = Et;
Un.TimelineLite = Un.TimelineMax = mn;
ft = new mn({
  sortChildren: !1,
  defaults: ga,
  autoRemoveChildren: !0,
  id: "root",
  smoothChildTiming: !0,
});
Nn.stringFilter = v8;
var Zr = [],
  z1 = {},
  m6 = [],
  _3 = 0,
  g6 = 0,
  V9 = function (e) {
    return (z1[e] || m6).map(function (t) {
      return t();
    });
  },
  Sa = function () {
    var e = Date.now(),
      t = [];
    e - _3 > 2 &&
      (V9("matchMediaInit"),
      Zr.forEach(function (n) {
        var i = n.queries,
          s = n.conditions,
          o,
          a,
          l,
          c;
        for (a in i)
          ((o = li.matchMedia(i[a]).matches),
            o && (l = 1),
            o !== s[a] && ((s[a] = o), (c = 1)));
        c && (n.revert(), l && t.push(n));
      }),
      V9("matchMediaRevert"),
      t.forEach(function (n) {
        return n.onMatch(n, function (i) {
          return n.add(null, i);
        });
      }),
      (_3 = e),
      V9("matchMedia"));
  },
  A8 = (function () {
    function r(t, n) {
      ((this.selector = n && ql(n)),
        (this.data = []),
        (this._r = []),
        (this.isReverted = !1),
        (this.id = g6++),
        t && this.add(t));
    }
    var e = r.prototype;
    return (
      (e.add = function (n, i, s) {
        gt(n) && ((s = i), (i = n), (n = gt));
        var o = this,
          a = function () {
            var c = ct,
              u = o.selector,
              h;
            return (
              c && c !== o && c.data.push(o),
              s && (o.selector = ql(s)),
              (ct = o),
              (h = i.apply(o, arguments)),
              gt(h) && o._r.push(h),
              (ct = c),
              (o.selector = u),
              (o.isReverted = !1),
              h
            );
          };
        return (
          (o.last = a),
          n === gt
            ? a(o, function (l) {
                return o.add(null, l);
              })
            : n
              ? (o[n] = a)
              : a
        );
      }),
      (e.ignore = function (n) {
        var i = ct;
        ((ct = null), n(this), (ct = i));
      }),
      (e.getTweens = function () {
        var n = [];
        return (
          this.data.forEach(function (i) {
            return i instanceof r
              ? n.push.apply(n, i.getTweens())
              : i instanceof Et &&
                  !(i.parent && i.parent.data === "nested") &&
                  n.push(i);
          }),
          n
        );
      }),
      (e.clear = function () {
        this._r.length = this.data.length = 0;
      }),
      (e.kill = function (n, i) {
        var s = this;
        if (
          (n
            ? (function () {
                for (var a = s.getTweens(), l = s.data.length, c; l--;)
                  ((c = s.data[l]),
                    c.data === "isFlip" &&
                      (c.revert(),
                      c.getChildren(!0, !0, !1).forEach(function (u) {
                        return a.splice(a.indexOf(u), 1);
                      })));
                for (
                  a
                    .map(function (u) {
                      return {
                        g:
                          u._dur ||
                          u._delay ||
                          (u._sat && !u._sat.vars.immediateRender)
                            ? u.globalTime(0)
                            : -1 / 0,
                        t: u,
                      };
                    })
                    .sort(function (u, h) {
                      return h.g - u.g || -1 / 0;
                    })
                    .forEach(function (u) {
                      return u.t.revert(n);
                    }),
                    l = s.data.length;
                  l--;
                )
                  ((c = s.data[l]),
                    c instanceof mn
                      ? c.data !== "nested" &&
                        (c.scrollTrigger && c.scrollTrigger.revert(), c.kill())
                      : !(c instanceof Et) && c.revert && c.revert(n));
                (s._r.forEach(function (u) {
                  return u(n, s);
                }),
                  (s.isReverted = !0));
              })()
            : this.data.forEach(function (a) {
                return a.kill && a.kill();
              }),
          this.clear(),
          i)
        ) {
          for (var o = Zr.length; o--;) Zr[o].id === this.id && Zr.splice(o, 1);
          (this._mqs &&
            this._mqs.forEach(function (a) {
              return a.removeListener
                ? a.removeListener(Sa)
                : a.removeEventListener("change", Sa);
            }),
            (this._mqs = null));
        }
      }),
      (e.revert = function (n) {
        this.kill(n || {});
      }),
      r
    );
  })(),
  _6 = (function () {
    function r(t) {
      ((this.contexts = []), (this.scope = t), ct && ct.data.push(this));
    }
    var e = r.prototype;
    return (
      (e.add = function (n, i, s) {
        vi(n) ||
          (n = {
            matches: n,
          });
        var o = new A8(0, s || this.scope),
          a = (o.conditions = {}),
          l,
          c,
          u;
        (ct && !o.selector && (o.selector = ct.selector),
          this.contexts.push(o),
          (i = o.add("onMatch", i)),
          (o.queries = n));
        for (c in n)
          c === "all"
            ? (u = 1)
            : ((l = li.matchMedia(n[c])),
              l &&
                (Zr.indexOf(o) < 0 && Zr.push(o),
                (a[c] = l.matches) && (u = 1),
                l.addListener
                  ? l.addListener(Sa)
                  : l.addEventListener("change", Sa),
                (o._mqs || (o._mqs = [])).push(l)));
        return (
          u &&
            i(o, function (h) {
              return o.add(null, h);
            }),
          this
        );
      }),
      (e.revert = function (n) {
        this.kill(n || {});
      }),
      (e.kill = function (n) {
        this.contexts.forEach(function (i) {
          return i.kill(n, !0);
        });
      }),
      r
    );
  })(),
  o9 = {
    registerPlugin: function () {
      for (var e = arguments.length, t = new Array(e), n = 0; n < e; n++)
        t[n] = arguments[n];
      t.forEach(function (i) {
        return m8(i);
      });
    },
    timeline: function (e) {
      return new mn(e);
    },
    getTweensOf: function (e, t) {
      return ft.getTweensOf(e, t);
    },
    getProperty: function (e, t, n, i) {
      Ht(e) && (e = Yn(e)[0]);
      var s = qr(e || {}).get,
        o = n ? n8 : t8;
      return (
        n === "native" && (n = ""),
        e &&
          (t
            ? o(((bn[t] && bn[t].get) || s)(e, t, n, i))
            : function (a, l, c) {
                return o(((bn[a] && bn[a].get) || s)(e, a, l, c));
              })
      );
    },
    quickSetter: function (e, t, n) {
      if (((e = Yn(e)), e.length > 1)) {
        var i = e.map(function (u) {
            return Mn.quickSetter(u, t, n);
          }),
          s = i.length;
        return function (u) {
          for (var h = s; h--;) i[h](u);
        };
      }
      e = e[0] || {};
      var o = bn[t],
        a = qr(e),
        l = (a.harness && (a.harness.aliases || {})[t]) || t,
        c = o
          ? function (u) {
              var h = new o();
              ((ks._pt = 0),
                h.init(e, n ? u + n : u, ks, 0, [e]),
                h.render(1, h),
                ks._pt && vc(1, ks));
            }
          : a.set(e, l);
      return o
        ? c
        : function (u) {
            return c(e, l, n ? u + n : u, a, 1);
          };
    },
    quickTo: function (e, t, n) {
      var i,
        s = Mn.to(
          e,
          On(
            ((i = {}), (i[t] = "+=0.1"), (i.paused = !0), (i.stagger = 0), i),
            n || {},
          ),
        ),
        o = function (l, c, u) {
          return s.resetTo(t, l, c, u);
        };
      return ((o.tween = s), o);
    },
    isTweening: function (e) {
      return ft.getTweensOf(e, !0).length > 0;
    },
    defaults: function (e) {
      return (e && e.ease && (e.ease = Kr(e.ease, ga.ease)), d3(ga, e || {}));
    },
    config: function (e) {
      return d3(Nn, e || {});
    },
    registerEffect: function (e) {
      var t = e.name,
        n = e.effect,
        i = e.plugins,
        s = e.defaults,
        o = e.extendTimeline;
      ((i || "").split(",").forEach(function (a) {
        return (
          a && !bn[a] && !Un[a] && _a(t + " effect requires " + a + " plugin.")
        );
      }),
        (k9[t] = function (a, l, c) {
          return n(Yn(a), On(l || {}, s), c);
        }),
        o &&
          (mn.prototype[t] = function (a, l, c) {
            return this.add(k9[t](a, vi(l) ? l : (c = l) && {}, this), c);
          }));
    },
    registerEase: function (e, t) {
      De[e] = Kr(t);
    },
    parseEase: function (e, t) {
      return arguments.length ? Kr(e, t) : De;
    },
    getById: function (e) {
      return ft.getById(e);
    },
    exportRoot: function (e, t) {
      e === void 0 && (e = {});
      var n = new mn(e),
        i,
        s;
      for (
        n.smoothChildTiming = _n(e.smoothChildTiming),
          ft.remove(n),
          n._dp = 0,
          n._time = n._tTime = ft._time,
          i = ft._first;
        i;
      )
        ((s = i._next),
          (t ||
            !(
              !i._dur &&
              i instanceof Et &&
              i.vars.onComplete === i._targets[0]
            )) &&
            hi(n, i, i._start - i._delay),
          (i = s));
      return (hi(ft, n, 0), n);
    },
    context: function (e, t) {
      return e ? new A8(e, t) : ct;
    },
    matchMedia: function (e) {
      return new _6(e);
    },
    matchMediaRefresh: function () {
      return (
        Zr.forEach(function (e) {
          var t = e.conditions,
            n,
            i;
          for (i in t) t[i] && ((t[i] = !1), (n = 1));
          n && e.revert();
        }) || Sa()
      );
    },
    addEventListener: function (e, t) {
      var n = z1[e] || (z1[e] = []);
      ~n.indexOf(t) || n.push(t);
    },
    removeEventListener: function (e, t) {
      var n = z1[e],
        i = n && n.indexOf(t);
      i >= 0 && n.splice(i, 1);
    },
    utils: {
      wrap: $h,
      wrapYoyo: Kh,
      distribute: c8,
      random: h8,
      snap: u8,
      normalize: qh,
      getUnit: Jt,
      clamp: Gh,
      splitColor: g8,
      toArray: Yn,
      selector: ql,
      mapRange: f8,
      pipe: Xh,
      unitize: Yh,
      interpolate: Zh,
      shuffle: l8,
    },
    install: Z4,
    effects: k9,
    ticker: Cn,
    updateRoot: mn.updateRoot,
    plugins: bn,
    globalTimeline: ft,
    core: {
      PropTween: xn,
      globals: j4,
      Tween: Et,
      Timeline: mn,
      Animation: Ma,
      getCache: qr,
      _removeLinkedListItem: M9,
      reverting: function () {
        return Wt;
      },
      context: function (e) {
        return (e && ct && (ct.data.push(e), (e._ctx = ct)), ct);
      },
      suppressOverwrites: function (e) {
        return (sc = e);
      },
    },
  };
vn("to,from,fromTo,delayedCall,set,killTweensOf", function (r) {
  return (o9[r] = Et[r]);
});
Cn.add(mn.updateRoot);
ks = o9.to(
  {},
  {
    duration: 0,
  },
);
var v6 = function (e, t) {
    for (var n = e._pt; n && n.p !== t && n.op !== t && n.fp !== t;)
      n = n._next;
    return n;
  },
  x6 = function (e, t) {
    var n = e._targets,
      i,
      s,
      o;
    for (i in t)
      for (s = n.length; s--;)
        ((o = e._ptLookup[s][i]),
          o &&
            (o = o.d) &&
            (o._pt && (o = v6(o, i)),
            o && o.modifier && o.modifier(t[i], e, n[s], i)));
  },
  G9 = function (e, t) {
    return {
      name: e,
      headless: 1,
      rawVars: 1,
      init: function (i, s, o) {
        o._onInit = function (a) {
          var l, c;
          if (
            (Ht(s) &&
              ((l = {}),
              vn(s, function (u) {
                return (l[u] = 1);
              }),
              (s = l)),
            t)
          ) {
            l = {};
            for (c in s) l[c] = t(s[c]);
            s = l;
          }
          x6(a, s);
        };
      },
    };
  },
  Mn =
    o9.registerPlugin(
      {
        name: "attr",
        init: function (e, t, n, i, s) {
          var o, a, l;
          this.tween = n;
          for (o in t)
            ((l = e.getAttribute(o) || ""),
              (a = this.add(
                e,
                "setAttribute",
                (l || 0) + "",
                t[o],
                i,
                s,
                0,
                0,
                o,
              )),
              (a.op = o),
              (a.b = l),
              this._props.push(o));
        },
        render: function (e, t) {
          for (var n = t._pt; n;)
            (Wt ? n.set(n.t, n.p, n.b, n) : n.r(e, n.d), (n = n._next));
        },
      },
      {
        name: "endArray",
        headless: 1,
        init: function (e, t) {
          for (var n = t.length; n--;)
            this.add(e, n, e[n] || 0, t[n], 0, 0, 0, 0, 0, 1);
        },
      },
      G9("roundProps", $l),
      G9("modifiers"),
      G9("snap", u8),
    ) || o9;
Et.version = mn.version = Mn.version = "3.15.1";
K4 = 1;
ac() && so();
De.Power0;
De.Power1;
De.Power2;
De.Power3;
De.Power4;
De.Linear;
De.Quad;
De.Cubic;
De.Quart;
De.Quint;
De.Strong;
De.Elastic;
De.Back;
De.SteppedEase;
De.Bounce;
De.Sine;
De.Expo;
De.Circ; /*!
 * CSSPlugin 3.15.1
 * https://gsap.com
 *
 * Copyright 2008-2026, GreenSock. All rights reserved.
 * Subject to the terms at https://gsap.com/standard-license
 * @author: Jack Doyle, jack@greensock.com
 */
var v3,
  or,
  Xs,
  xc,
  Gr,
  x3,
  yc,
  y6 = function () {
    return typeof window < "u";
  },
  Hi = {},
  Or = 180 / Math.PI,
  Ys = Math.PI / 180,
  us = Math.atan2,
  y3 = 1e8,
  Mc = /([A-Z])/g,
  M6 = /(left|right|width|margin|padding|x)/i,
  S6 = /[\s,\(]\S/,
  fi = {
    autoAlpha: "opacity,visibility",
    scale: "scaleX,scaleY",
    alpha: "opacity",
  },
  Zl = function (e, t) {
    return t.set(t.t, t.p, Math.round((t.s + t.c * e) * 1e4) / 1e4 + t.u, t);
  },
  T6 = function (e, t) {
    return t.set(
      t.t,
      t.p,
      e === 1 ? t.e : Math.round((t.s + t.c * e) * 1e4) / 1e4 + t.u,
      t,
    );
  },
  w6 = function (e, t) {
    return t.set(
      t.t,
      t.p,
      e ? Math.round((t.s + t.c * e) * 1e4) / 1e4 + t.u : t.b,
      t,
    );
  },
  E6 = function (e, t) {
    return t.set(
      t.t,
      t.p,
      e === 1 ? t.e : e ? Math.round((t.s + t.c * e) * 1e4) / 1e4 + t.u : t.b,
      t,
    );
  },
  b6 = function (e, t) {
    var n = t.s + t.c * e;
    t.set(t.t, t.p, ~~(n + (n < 0 ? -0.5 : 0.5)) + t.u, t);
  },
  C8 = function (e, t) {
    return t.set(t.t, t.p, e ? t.e : t.b, t);
  },
  R8 = function (e, t) {
    return t.set(t.t, t.p, e !== 1 ? t.b : t.e, t);
  },
  A6 = function (e, t, n) {
    return (e.style[t] = n);
  },
  C6 = function (e, t, n) {
    return e.style.setProperty(t, n);
  },
  R6 = function (e, t, n) {
    return (e._gsap[t] = n);
  },
  P6 = function (e, t, n) {
    return (e._gsap.scaleX = e._gsap.scaleY = n);
  },
  L6 = function (e, t, n, i, s) {
    var o = e._gsap;
    ((o.scaleX = o.scaleY = n), o.renderTransform(s, o));
  },
  I6 = function (e, t, n, i, s) {
    var o = e._gsap;
    ((o[t] = n), o.renderTransform(s, o));
  },
  pt = "transform",
  yn = pt + "Origin",
  D6 = function r(e, t) {
    var n = this,
      i = this.target,
      s = i.style,
      o = i._gsap;
    if (e in Hi && s) {
      if (((this.tfm = this.tfm || {}), e !== "transform"))
        ((e = fi[e] || e),
          ~e.indexOf(",")
            ? e.split(",").forEach(function (a) {
                return (n.tfm[a] = Li(i, a));
              })
            : (this.tfm[e] = o.x ? o[e] : Li(i, e)),
          e === yn && (this.tfm.zOrigin = o.zOrigin));
      else
        return fi.transform.split(",").forEach(function (a) {
          return r.call(n, a, t);
        });
      if (this.props.indexOf(pt) >= 0) return;
      (o.svg &&
        ((this.svgo = i.getAttribute("data-svg-origin")),
        this.props.push(yn, t, "")),
        (e = pt));
    }
    (s || t) && this.props.push(e, t, s[e]);
  },
  P8 = function (e) {
    e.translate &&
      (e.removeProperty("translate"),
      e.removeProperty("scale"),
      e.removeProperty("rotate"));
  },
  N6 = function () {
    var e = this.props,
      t = this.target,
      n = t.style,
      i = t._gsap,
      s,
      o;
    for (s = 0; s < e.length; s += 3)
      e[s + 1]
        ? e[s + 1] === 2
          ? t[e[s]](e[s + 2])
          : (t[e[s]] = e[s + 2])
        : e[s + 2]
          ? (n[e[s]] = e[s + 2])
          : n.removeProperty(
              e[s].substr(0, 2) === "--"
                ? e[s]
                : e[s].replace(Mc, "-$1").toLowerCase(),
            );
    if (this.tfm) {
      for (o in this.tfm) i[o] = this.tfm[o];
      (i.svg &&
        (i.renderTransform(),
        t.setAttribute("data-svg-origin", this.svgo || "")),
        (s = yc()),
        (!s || !s.isStart) &&
          !n[pt] &&
          (P8(n),
          i.zOrigin &&
            n[yn] &&
            ((n[yn] += " " + i.zOrigin + "px"),
            (i.zOrigin = 0),
            i.renderTransform()),
          (i.uncache = 1)));
    }
  },
  L8 = function (e, t) {
    var n = {
      target: e,
      props: [],
      revert: N6,
      save: D6,
    };
    return (
      e._gsap || Mn.core.getCache(e),
      t &&
        e.style &&
        e.nodeType &&
        t.split(",").forEach(function (i) {
          return n.save(i);
        }),
      n
    );
  },
  I8,
  jl = function (e, t) {
    var n = or.createElementNS
      ? or.createElementNS(
          (t || "http://www.w3.org/1999/xhtml").replace(/^https/, "http"),
          e,
        )
      : or.createElement(e);
    return n && n.style ? n : or.createElement(e);
  },
  Ln = function r(e, t, n) {
    var i = getComputedStyle(e);
    return (
      i[t] ||
      i.getPropertyValue(t.replace(Mc, "-$1").toLowerCase()) ||
      i.getPropertyValue(t) ||
      (!n && r(e, oo(t) || t, 1)) ||
      ""
    );
  },
  M3 = "O,Moz,ms,Ms,Webkit".split(","),
  oo = function (e, t, n) {
    var i = t || Gr,
      s = i.style,
      o = 5;
    if (e in s && !n) return e;
    for (
      e = e.charAt(0).toUpperCase() + e.substr(1);
      o-- && !(M3[o] + e in s);
    );
    return o < 0 ? null : (o === 3 ? "ms" : o >= 0 ? M3[o] : "") + e;
  },
  Jl = function () {
    y6() &&
      window.document &&
      ((v3 = window),
      (or = v3.document),
      (Xs = or.documentElement),
      (Gr = jl("div") || {
        style: {},
      }),
      jl("div"),
      (pt = oo(pt)),
      (yn = pt + "Origin"),
      (Gr.style.cssText =
        "border-width:0;line-height:0;position:absolute;padding:0"),
      (I8 = !!oo("perspective")),
      (yc = Mn.core.reverting),
      (xc = 1));
  },
  S3 = function (e) {
    var t = e.ownerSVGElement,
      n = jl(
        "svg",
        (t && t.getAttribute("xmlns")) || "http://www.w3.org/2000/svg",
      ),
      i = e.cloneNode(!0),
      s;
    ((i.style.display = "block"), n.appendChild(i), Xs.appendChild(n));
    try {
      s = i.getBBox();
    } catch {}
    return (n.removeChild(i), Xs.removeChild(n), s);
  },
  T3 = function (e, t) {
    for (var n = t.length; n--;)
      if (e.hasAttribute(t[n])) return e.getAttribute(t[n]);
  },
  D8 = function (e) {
    var t, n;
    try {
      t = e.getBBox();
    } catch {
      ((t = S3(e)), (n = 1));
    }
    return (
      (t && (t.width || t.height)) || n || (t = S3(e)),
      t && !t.width && !t.x && !t.y
        ? {
            x: +T3(e, ["x", "cx", "x1"]) || 0,
            y: +T3(e, ["y", "cy", "y1"]) || 0,
            width: 0,
            height: 0,
          }
        : t
    );
  },
  N8 = function (e) {
    return !!(e.getCTM && (!e.parentNode || e.ownerSVGElement) && D8(e));
  },
  xr = function (e, t) {
    if (t) {
      var n = e.style,
        i;
      (t in Hi && t !== yn && (t = pt),
        n.removeProperty
          ? ((i = t.substr(0, 2)),
            (i === "ms" || t.substr(0, 6) === "webkit") && (t = "-" + t),
            n.removeProperty(
              i === "--" ? t : t.replace(Mc, "-$1").toLowerCase(),
            ))
          : n.removeAttribute(t));
    }
  },
  ar = function (e, t, n, i, s, o) {
    var a = new xn(e._pt, t, n, 0, 1, o ? R8 : C8);
    return ((e._pt = a), (a.b = i), (a.e = s), e._props.push(n), a);
  },
  w3 = {
    deg: 1,
    rad: 1,
    turn: 1,
  },
  U6 = {
    grid: 1,
    flex: 1,
  },
  yr = function r(e, t, n, i) {
    var s = parseFloat(n) || 0,
      o = (n + "").trim().substr((s + "").length) || "px",
      a = Gr.style,
      l = M6.test(t),
      c = e.tagName.toLowerCase() === "svg",
      u = (c ? "client" : "offset") + (l ? "Width" : "Height"),
      h = 100,
      d = i === "px",
      f = i === "%",
      m,
      v,
      g,
      _;
    if (i === o || !s || w3[i] || w3[o]) return s;
    if (
      (o !== "px" && !d && (s = r(e, t, n, "px")),
      (_ = e.getCTM && N8(e)),
      (f || o === "%") && (Hi[t] || ~t.indexOf("adius")))
    )
      return (
        (m = _ ? e.getBBox()[l ? "width" : "height"] : e[u]),
        yt(f ? (s / m) * h : (s / 100) * m)
      );
    if (
      ((a[l ? "width" : "height"] = h + (d ? o : i)),
      (v =
        (i !== "rem" && ~t.indexOf("adius")) ||
        (i === "em" && e.appendChild && !c)
          ? e
          : e.parentNode),
      _ && (v = (e.ownerSVGElement || {}).parentNode),
      (!v || v === or || !v.appendChild) && (v = or.body),
      (g = v._gsap),
      g && f && g.width && l && g.time === Cn.time && !g.uncache)
    )
      return yt((s / g.width) * h);
    if (f && (t === "height" || t === "width")) {
      var S = e.style[t];
      ((e.style[t] = h + i), (m = e[u]), S ? (e.style[t] = S) : xr(e, t));
    } else
      ((f || o === "%") &&
        !U6[Ln(v, "display")] &&
        (a.position = Ln(e, "position")),
        v === e && (a.position = "static"),
        v.appendChild(Gr),
        (m = Gr[u]),
        v.removeChild(Gr),
        (a.position = "absolute"));
    return (
      l && f && ((g = qr(v)), (g.time = Cn.time), (g.width = v[u])),
      yt(d ? (m * s) / h : m && s ? (h / m) * s : 0)
    );
  },
  Li = function (e, t, n, i) {
    var s;
    return (
      xc || Jl(),
      t in fi &&
        t !== "transform" &&
        ((t = fi[t]), ~t.indexOf(",") && (t = t.split(",")[0])),
      Hi[t] && t !== "transform"
        ? ((s = wa(e, i)),
          (s =
            t !== "transformOrigin"
              ? s[t]
              : s.svg
                ? s.origin
                : l9(Ln(e, yn)) + " " + s.zOrigin + "px"))
        : ((s = e.style[t]),
          (!s || s === "auto" || i || ~(s + "").indexOf("calc(")) &&
            (s =
              (a9[t] && a9[t](e, t, n)) ||
              Ln(e, t) ||
              Q4(e, t) ||
              (t === "opacity" ? 1 : 0))),
      n && !~(s + "").trim().indexOf(" ") ? yr(e, t, s, n) + n : s
    );
  },
  O6 = function (e, t, n, i) {
    if (!n || n === "none") {
      var s = oo(t, e, 1),
        o = s && Ln(e, s, 1);
      o && o !== n
        ? ((t = s), (n = o))
        : t === "borderColor" && (n = Ln(e, "borderTopColor"));
    }
    var a = new xn(this._pt, e.style, t, 0, 1, E8),
      l = 0,
      c = 0,
      u,
      h,
      d,
      f,
      m,
      v,
      g,
      _,
      S,
      E,
      y,
      P;
    if (
      ((a.b = n),
      (a.e = i),
      (n += ""),
      (i += ""),
      i.substring(0, 6) === "var(--" &&
        (i = Ln(e, i.substring(4, i.indexOf(")")))),
      i === "auto" &&
        ((v = e.style[t]),
        (e.style[t] = i),
        (i = Ln(e, t) || i),
        v ? (e.style[t] = v) : xr(e, t)),
      (u = [n, i]),
      v8(u),
      (n = u[0]),
      (i = u[1]),
      (d = n.match(Fs) || []),
      (P = i.match(Fs) || []),
      P.length)
    ) {
      for (; (h = Fs.exec(i));)
        ((g = h[0]),
          (S = i.substring(l, h.index)),
          m
            ? (m = (m + 1) % 5)
            : (S.substr(-5) === "rgba(" || S.substr(-5) === "hsla(") && (m = 1),
          g !== (v = d[c++] || "") &&
            ((f = parseFloat(v) || 0),
            (y = v.substr((f + "").length)),
            g.charAt(1) === "=" && (g = Ws(f, g) + y),
            (_ = parseFloat(g)),
            (E = g.substr((_ + "").length)),
            (l = Fs.lastIndex - E.length),
            E ||
              ((E = E || Nn.units[t] || y),
              l === i.length && ((i += E), (a.e += E))),
            y !== E && (f = yr(e, t, v, E) || 0),
            (a._pt = {
              _next: a._pt,
              p: S || c === 1 ? S : ",",
              s: f,
              c: _ - f,
              m: (m && m < 4) || t === "zIndex" ? Math.round : 0,
            })));
      a.c = l < i.length ? i.substring(l, i.length) : "";
    } else a.r = t === "display" && i === "none" ? R8 : C8;
    return ($4.test(i) && (a.e = 0), (this._pt = a), a);
  },
  E3 = {
    top: "0%",
    bottom: "100%",
    left: "0%",
    right: "100%",
    center: "50%",
  },
  F6 = function (e) {
    var t = e.split(" "),
      n = t[0],
      i = t[1] || "50%";
    return (
      (n === "top" || n === "bottom" || i === "left" || i === "right") &&
        ((e = n), (n = i), (i = e)),
      (t[0] = E3[n] || n),
      (t[1] = E3[i] || i),
      t.join(" ")
    );
  },
  k6 = function (e, t) {
    if (t.tween && t.tween._time === t.tween._dur) {
      var n = t.t,
        i = n.style,
        s = t.u,
        o = n._gsap,
        a,
        l,
        c;
      if (s === "all" || s === !0) ((i.cssText = ""), (l = 1));
      else
        for (s = s.split(","), c = s.length; --c > -1;)
          ((a = s[c]),
            Hi[a] && ((l = 1), (a = a === "transformOrigin" ? yn : pt)),
            xr(n, a));
      l &&
        (xr(n, pt),
        o &&
          (o.svg && n.removeAttribute("transform"),
          (i.scale = i.rotate = i.translate = "none"),
          wa(n, 1),
          (o.uncache = 1),
          P8(i)));
    }
  },
  a9 = {
    clearProps: function (e, t, n, i, s) {
      if (s.data !== "isFromStart") {
        var o = (e._pt = new xn(e._pt, t, n, 0, 0, k6));
        return ((o.u = i), (o.pr = -10), (o.tween = s), e._props.push(n), 1);
      }
    },
  },
  Ta = [1, 0, 0, 1, 0, 0],
  U8 = {},
  O8 = function (e) {
    return e === "matrix(1, 0, 0, 1, 0, 0)" || e === "none" || !e;
  },
  b3 = function (e) {
    var t = Ln(e, pt);
    return O8(t) ? Ta : t.substr(7).match(q4).map(yt);
  },
  Sc = function (e, t) {
    var n = e._gsap || qr(e),
      i = e.style,
      s = b3(e),
      o,
      a,
      l,
      c;
    return n.svg && e.getAttribute("transform")
      ? ((l = e.transform.baseVal.consolidate().matrix),
        (s = [l.a, l.b, l.c, l.d, l.e, l.f]),
        s.join(",") === "1,0,0,1,0,0" ? Ta : s)
      : (s === Ta &&
          !e.offsetParent &&
          e !== Xs &&
          !n.svg &&
          ((l = i.display),
          (i.display = "block"),
          (o = e.parentNode),
          (!o || (!e.offsetParent && !e.getBoundingClientRect().width)) &&
            ((c = 1), (a = e.nextElementSibling), Xs.appendChild(e)),
          (s = b3(e)),
          l ? (i.display = l) : xr(e, "display"),
          c &&
            (a
              ? o.insertBefore(e, a)
              : o
                ? o.appendChild(e)
                : Xs.removeChild(e))),
        t && s.length > 6 ? [s[0], s[1], s[4], s[5], s[12], s[13]] : s);
  },
  Ql = function (e, t, n, i, s, o) {
    var a = e._gsap,
      l = s || Sc(e, !0),
      c = a.xOrigin || 0,
      u = a.yOrigin || 0,
      h = a.xOffset || 0,
      d = a.yOffset || 0,
      f = l[0],
      m = l[1],
      v = l[2],
      g = l[3],
      _ = l[4],
      S = l[5],
      E = t.split(" "),
      y = parseFloat(E[0]) || 0,
      P = parseFloat(E[1]) || 0,
      A,
      T,
      C,
      w;
    (n
      ? l !== Ta &&
        (T = f * g - m * v) &&
        ((C = y * (g / T) + P * (-v / T) + (v * S - g * _) / T),
        (w = y * (-m / T) + P * (f / T) - (f * S - m * _) / T),
        (y = C),
        (P = w))
      : ((A = D8(e)),
        (y = A.x + (~E[0].indexOf("%") ? (y / 100) * A.width : y)),
        (P = A.y + (~(E[1] || E[0]).indexOf("%") ? (P / 100) * A.height : P))),
      i || (i !== !1 && a.smooth)
        ? ((_ = y - c),
          (S = P - u),
          (a.xOffset = h + (_ * f + S * v) - _),
          (a.yOffset = d + (_ * m + S * g) - S))
        : (a.xOffset = a.yOffset = 0),
      (a.xOrigin = y),
      (a.yOrigin = P),
      (a.smooth = !!i),
      (a.origin = t),
      (a.originIsAbsolute = !!n),
      (e.style[yn] = "0px 0px"),
      o &&
        (ar(o, a, "xOrigin", c, y),
        ar(o, a, "yOrigin", u, P),
        ar(o, a, "xOffset", h, a.xOffset),
        ar(o, a, "yOffset", d, a.yOffset)),
      e.setAttribute("data-svg-origin", y + " " + P));
  },
  wa = function (e, t) {
    var n = e._gsap || new y8(e);
    if ("x" in n && !t && !n.uncache) return n;
    var i = e.style,
      s = n.scaleX < 0,
      o = "px",
      a = "deg",
      l = getComputedStyle(e),
      c = Ln(e, yn) || "0",
      u,
      h,
      d,
      f,
      m,
      v,
      g,
      _,
      S,
      E,
      y,
      P,
      A,
      T,
      C,
      w,
      M,
      N,
      F,
      V,
      X,
      e0,
      G,
      j,
      W,
      u0,
      U,
      v0,
      I0,
      B0,
      t0,
      a0;
    return (
      (u = h = d = v = g = _ = S = E = y = 0),
      (f = m = 1),
      (n.svg = !!(e.getCTM && N8(e))),
      l.translate &&
        ((l.translate !== "none" ||
          l.scale !== "none" ||
          l.rotate !== "none") &&
          (i[pt] =
            (l.translate !== "none"
              ? "translate3d(" +
                (l.translate + " 0 0").split(" ").slice(0, 3).join(", ") +
                ") "
              : "") +
            (l.rotate !== "none" ? "rotate(" + l.rotate + ") " : "") +
            (l.scale !== "none"
              ? "scale(" + l.scale.split(" ").join(",") + ") "
              : "") +
            (l[pt] !== "none" ? l[pt] : "")),
        (i.scale = i.rotate = i.translate = "none")),
      (T = Sc(e, n.svg)),
      n.svg &&
        (n.uncache
          ? ((W = e.getBBox()),
            (c = n.xOrigin - W.x + "px " + (n.yOrigin - W.y) + "px"),
            (j = ""))
          : (j = !t && e.getAttribute("data-svg-origin")),
        Ql(e, j || c, !!j || n.originIsAbsolute, n.smooth !== !1, T)),
      (P = n.xOrigin || 0),
      (A = n.yOrigin || 0),
      T !== Ta &&
        ((N = T[0]),
        (F = T[1]),
        (V = T[2]),
        (X = T[3]),
        (u = e0 = T[4]),
        (h = G = T[5]),
        T.length === 6
          ? ((f = Math.sqrt(N * N + F * F)),
            (m = Math.sqrt(X * X + V * V)),
            (v = N || F ? us(F, N) * Or : 0),
            (S = V || X ? us(V, X) * Or + v : 0),
            S && (m *= Math.abs(Math.cos(S * Ys))),
            n.svg && ((u -= P - (P * N + A * V)), (h -= A - (P * F + A * X))))
          : ((a0 = T[6]),
            (B0 = T[7]),
            (U = T[8]),
            (v0 = T[9]),
            (I0 = T[10]),
            (t0 = T[11]),
            (u = T[12]),
            (h = T[13]),
            (d = T[14]),
            (C = us(a0, I0)),
            (g = C * Or),
            C &&
              ((w = Math.cos(-C)),
              (M = Math.sin(-C)),
              (j = e0 * w + U * M),
              (W = G * w + v0 * M),
              (u0 = a0 * w + I0 * M),
              (U = e0 * -M + U * w),
              (v0 = G * -M + v0 * w),
              (I0 = a0 * -M + I0 * w),
              (t0 = B0 * -M + t0 * w),
              (e0 = j),
              (G = W),
              (a0 = u0)),
            (C = us(-V, I0)),
            (_ = C * Or),
            C &&
              ((w = Math.cos(-C)),
              (M = Math.sin(-C)),
              (j = N * w - U * M),
              (W = F * w - v0 * M),
              (u0 = V * w - I0 * M),
              (t0 = X * M + t0 * w),
              (N = j),
              (F = W),
              (V = u0)),
            (C = us(F, N)),
            (v = C * Or),
            C &&
              ((w = Math.cos(C)),
              (M = Math.sin(C)),
              (j = N * w + F * M),
              (W = e0 * w + G * M),
              (F = F * w - N * M),
              (G = G * w - e0 * M),
              (N = j),
              (e0 = W)),
            g &&
              Math.abs(g) + Math.abs(v) > 359.9 &&
              ((g = v = 0), (_ = 180 - _)),
            (f = yt(Math.sqrt(N * N + F * F + V * V))),
            (m = yt(Math.sqrt(G * G + a0 * a0))),
            (C = us(e0, G)),
            (S = Math.abs(C) > 2e-4 ? C * Or : 0),
            (y = t0 ? 1 / (t0 < 0 ? -t0 : t0) : 0)),
        n.svg &&
          ((j = e.getAttribute("transform")),
          (n.forceCSS = e.setAttribute("transform", "") || !O8(Ln(e, pt))),
          j && e.setAttribute("transform", j))),
      Math.abs(S) > 90 &&
        Math.abs(S) < 270 &&
        (s
          ? ((f *= -1), (S += v <= 0 ? 180 : -180), (v += v <= 0 ? 180 : -180))
          : ((m *= -1), (S += S <= 0 ? 180 : -180))),
      (t = t || n.uncache),
      (n.x =
        u -
        ((n.xPercent =
          u &&
          ((!t && n.xPercent) ||
            (Math.round(e.offsetWidth / 2) === Math.round(-u) ? -50 : 0)))
          ? (e.offsetWidth * n.xPercent) / 100
          : 0) +
        o),
      (n.y =
        h -
        ((n.yPercent =
          h &&
          ((!t && n.yPercent) ||
            (Math.round(e.offsetHeight / 2) === Math.round(-h) ? -50 : 0)))
          ? (e.offsetHeight * n.yPercent) / 100
          : 0) +
        o),
      (n.z = d + o),
      (n.scaleX = yt(f)),
      (n.scaleY = yt(m)),
      (n.rotation = yt(v) + a),
      (n.rotationX = yt(g) + a),
      (n.rotationY = yt(_) + a),
      (n.skewX = S + a),
      (n.skewY = E + a),
      (n.transformPerspective = y + o),
      (n.zOrigin = parseFloat(c.split(" ")[2]) || (!t && n.zOrigin) || 0) &&
        (i[yn] = l9(c)),
      (n.xOffset = n.yOffset = 0),
      (n.force3D = Nn.force3D),
      (n.renderTransform = n.svg ? z6 : I8 ? F8 : B6),
      (n.uncache = 0),
      n
    );
  },
  l9 = function (e) {
    return (e = e.split(" "))[0] + " " + e[1];
  },
  W9 = function (e, t, n) {
    var i = Jt(t);
    return yt(parseFloat(t) + parseFloat(yr(e, "x", n + "px", i))) + i;
  },
  B6 = function (e, t) {
    ((t.z = "0px"),
      (t.rotationY = t.rotationX = "0deg"),
      (t.force3D = 0),
      F8(e, t));
  },
  Ar = "0deg",
  Ro = "0px",
  Cr = ") ",
  F8 = function (e, t) {
    var n = t || this,
      i = n.xPercent,
      s = n.yPercent,
      o = n.x,
      a = n.y,
      l = n.z,
      c = n.rotation,
      u = n.rotationY,
      h = n.rotationX,
      d = n.skewX,
      f = n.skewY,
      m = n.scaleX,
      v = n.scaleY,
      g = n.transformPerspective,
      _ = n.force3D,
      S = n.target,
      E = n.zOrigin,
      y = "",
      P = (_ === "auto" && e && e !== 1) || _ === !0;
    if (E && (h !== Ar || u !== Ar)) {
      var A = parseFloat(u) * Ys,
        T = Math.sin(A),
        C = Math.cos(A),
        w;
      ((A = parseFloat(h) * Ys),
        (w = Math.cos(A)),
        (o = W9(S, o, T * w * -E)),
        (a = W9(S, a, -Math.sin(A) * -E)),
        (l = W9(S, l, C * w * -E + E)));
    }
    (g !== Ro && (y += "perspective(" + g + Cr),
      (i || s) && (y += "translate(" + i + "%, " + s + "%) "),
      (P || o !== Ro || a !== Ro || l !== Ro) &&
        (y +=
          l !== Ro || P
            ? "translate3d(" + o + ", " + a + ", " + l + ") "
            : "translate(" + o + ", " + a + Cr),
      c !== Ar && (y += "rotate(" + c + Cr),
      u !== Ar && (y += "rotateY(" + u + Cr),
      h !== Ar && (y += "rotateX(" + h + Cr),
      (d !== Ar || f !== Ar) && (y += "skew(" + d + ", " + f + Cr),
      (m !== 1 || v !== 1) && (y += "scale(" + m + ", " + v + Cr),
      (S.style[pt] = y || "translate(0, 0)"));
  },
  z6 = function (e, t) {
    var n = t || this,
      i = n.xPercent,
      s = n.yPercent,
      o = n.x,
      a = n.y,
      l = n.rotation,
      c = n.skewX,
      u = n.skewY,
      h = n.scaleX,
      d = n.scaleY,
      f = n.target,
      m = n.xOrigin,
      v = n.yOrigin,
      g = n.xOffset,
      _ = n.yOffset,
      S = n.forceCSS,
      E = parseFloat(o),
      y = parseFloat(a),
      P,
      A,
      T,
      C,
      w;
    ((l = parseFloat(l)),
      (c = parseFloat(c)),
      (u = parseFloat(u)),
      u && ((u = parseFloat(u)), (c += u), (l += u)),
      l || c
        ? ((l *= Ys),
          (c *= Ys),
          (P = Math.cos(l) * h),
          (A = Math.sin(l) * h),
          (T = Math.sin(l - c) * -d),
          (C = Math.cos(l - c) * d),
          c &&
            ((u *= Ys),
            (w = Math.tan(c - u)),
            (w = Math.sqrt(1 + w * w)),
            (T *= w),
            (C *= w),
            u &&
              ((w = Math.tan(u)),
              (w = Math.sqrt(1 + w * w)),
              (P *= w),
              (A *= w))),
          (P = yt(P)),
          (A = yt(A)),
          (T = yt(T)),
          (C = yt(C)))
        : ((P = h), (C = d), (A = T = 0)),
      ((E && !~(o + "").indexOf("px")) || (y && !~(a + "").indexOf("px"))) &&
        ((E = yr(f, "x", o, "px")), (y = yr(f, "y", a, "px"))),
      (m || v || g || _) &&
        ((E = yt(E + m - (m * P + v * T) + g)),
        (y = yt(y + v - (m * A + v * C) + _))),
      (i || s) &&
        ((w = f.getBBox()),
        (E = yt(E + (i / 100) * w.width)),
        (y = yt(y + (s / 100) * w.height))),
      (w =
        "matrix(" + P + "," + A + "," + T + "," + C + "," + E + "," + y + ")"),
      f.setAttribute("transform", w),
      S && (f.style[pt] = w));
  },
  H6 = function (e, t, n, i, s) {
    var o = 360,
      a = Ht(s),
      l = parseFloat(s) * (a && ~s.indexOf("rad") ? Or : 1),
      c = l - i,
      u = i + c + "deg",
      h,
      d;
    return (
      a &&
        ((h = s.split("_")[1]),
        h === "short" && ((c %= o), c !== c % (o / 2) && (c += c < 0 ? o : -o)),
        h === "cw" && c < 0
          ? (c = ((c + o * y3) % o) - ~~(c / o) * o)
          : h === "ccw" && c > 0 && (c = ((c - o * y3) % o) - ~~(c / o) * o)),
      (e._pt = d = new xn(e._pt, t, n, i, c, T6)),
      (d.e = u),
      (d.u = "deg"),
      e._props.push(n),
      d
    );
  },
  A3 = function (e, t) {
    for (var n in t) e[n] = t[n];
    return e;
  },
  V6 = function (e, t, n) {
    var i = A3({}, n._gsap),
      s = "perspective,force3D,transformOrigin,svgOrigin",
      o = n.style,
      a,
      l,
      c,
      u,
      h,
      d,
      f,
      m;
    i.svg
      ? ((c = n.getAttribute("transform")),
        n.setAttribute("transform", ""),
        (o[pt] = t),
        (a = wa(n, 1)),
        xr(n, pt),
        n.setAttribute("transform", c))
      : ((c = getComputedStyle(n)[pt]),
        (o[pt] = t),
        (a = wa(n, 1)),
        (o[pt] = c));
    for (l in Hi)
      ((c = i[l]),
        (u = a[l]),
        c !== u &&
          s.indexOf(l) < 0 &&
          ((f = Jt(c)),
          (m = Jt(u)),
          (h = f !== m ? yr(n, l, c, m) : parseFloat(c)),
          (d = parseFloat(u)),
          (e._pt = new xn(e._pt, a, l, h, d - h, Zl)),
          (e._pt.u = m || 0),
          e._props.push(l)));
    A3(a, i);
  };
vn("padding,margin,Width,Radius", function (r, e) {
  var t = "Top",
    n = "Right",
    i = "Bottom",
    s = "Left",
    o = (e < 3 ? [t, n, i, s] : [t + s, t + n, i + n, i + s]).map(function (a) {
      return e < 2 ? r + a : "border" + a + r;
    });
  a9[e > 1 ? "border" + r : r] = function (a, l, c, u, h) {
    var d, f;
    if (arguments.length < 4)
      return (
        (d = o.map(function (m) {
          return Li(a, m, c);
        })),
        (f = d.join(" ")),
        f.split(d[0]).length === 5 ? d[0] : f
      );
    ((d = (u + "").split(" ")),
      (f = {}),
      o.forEach(function (m, v) {
        return (f[m] = d[v] = d[v] || d[((v - 1) / 2) | 0]);
      }),
      a.init(l, f, h));
  };
});
var k8 = {
  name: "css",
  register: Jl,
  targetTest: function (e) {
    return e.style && e.nodeType;
  },
  init: function (e, t, n, i, s) {
    var o = this._props,
      a = e.style,
      l = n.vars.startAt,
      c,
      u,
      h,
      d,
      f,
      m,
      v,
      g,
      _,
      S,
      E,
      y,
      P,
      A,
      T,
      C,
      w;
    (xc || Jl(),
      (this.styles = this.styles || L8(e)),
      (C = this.styles.props),
      (this.tween = n));
    for (v in t)
      if (v !== "autoRound" && ((u = t[v]), !(bn[v] && M8(v, t, n, i, e, s)))) {
        if (
          ((f = typeof u),
          (m = a9[v]),
          f === "function" && ((u = u.call(n, i, e, s)), (f = typeof u)),
          f === "string" && ~u.indexOf("random(") && (u = xa(u)),
          m)
        )
          m(this, e, v, u, n) && (T = 1);
        else if (v.substr(0, 2) === "--")
          ((c = (getComputedStyle(e).getPropertyValue(v) + "").trim()),
            (u += ""),
            (dr.lastIndex = 0),
            dr.test(c) ||
              ((g = Jt(c)),
              (_ = Jt(u)),
              _ ? g !== _ && (c = yr(e, v, c, _) + _) : g && (u += g)),
            this.add(a, "setProperty", c, u, i, s, 0, 0, v),
            o.push(v),
            C.push(v, 0, a[v]));
        else if (f !== "undefined") {
          if (
            (l && v in l
              ? ((c = typeof l[v] == "function" ? l[v].call(n, i, e, s) : l[v]),
                Ht(c) && ~c.indexOf("random(") && (c = xa(c)),
                Jt(c + "") ||
                  c === "auto" ||
                  (c += Nn.units[v] || Jt(Li(e, v)) || ""),
                (c + "").charAt(1) === "=" && (c = Li(e, v)))
              : (c = Li(e, v)),
            (d = parseFloat(c)),
            (S = f === "string" && u.charAt(1) === "=" && u.substr(0, 2)),
            S && (u = u.substr(2)),
            (h = parseFloat(u)),
            v in fi &&
              (v === "autoAlpha" &&
                (d === 1 && Li(e, "visibility") === "hidden" && h && (d = 0),
                C.push("visibility", 0, a.visibility),
                ar(
                  this,
                  a,
                  "visibility",
                  d ? "inherit" : "hidden",
                  h ? "inherit" : "hidden",
                  !h,
                )),
              v !== "scale" &&
                v !== "transform" &&
                ((v = fi[v]), ~v.indexOf(",") && (v = v.split(",")[0]))),
            (E = v in Hi),
            E)
          ) {
            if (
              (this.styles.save(v),
              (w = u),
              f === "string" && u.substring(0, 6) === "var(--")
            ) {
              if (
                ((u = Ln(e, u.substring(4, u.indexOf(")")))),
                u.substring(0, 5) === "calc(")
              ) {
                var M = e.style.perspective;
                ((e.style.perspective = u),
                  (u = Ln(e, "perspective")),
                  M ? (e.style.perspective = M) : xr(e, "perspective"));
              }
              h = parseFloat(u);
            }
            if (
              (y ||
                ((P = e._gsap),
                (P.renderTransform && !t.parseTransform) ||
                  wa(e, t.parseTransform),
                (A = t.smoothOrigin !== !1 && P.smooth),
                (y = this._pt =
                  new xn(this._pt, a, pt, 0, 1, P.renderTransform, P, 0, -1)),
                (y.dep = 1)),
              v === "scale")
            )
              ((this._pt = new xn(
                this._pt,
                P,
                "scaleY",
                P.scaleY,
                (S ? Ws(P.scaleY, S + h) : h) - P.scaleY || 0,
                Zl,
              )),
                (this._pt.u = 0),
                o.push("scaleY", v),
                (v += "X"));
            else if (v === "transformOrigin") {
              (C.push(yn, 0, a[yn]),
                (u = F6(u)),
                P.svg
                  ? Ql(e, u, 0, A, 0, this)
                  : ((_ = parseFloat(u.split(" ")[2]) || 0),
                    _ !== P.zOrigin && ar(this, P, "zOrigin", P.zOrigin, _),
                    ar(this, a, v, l9(c), l9(u))));
              continue;
            } else if (v === "svgOrigin") {
              Ql(e, u, 1, A, 0, this);
              continue;
            } else if (v in U8) {
              H6(this, P, v, d, S ? Ws(d, S + u) : u);
              continue;
            } else if (v === "smoothOrigin") {
              ar(this, P, "smooth", P.smooth, u);
              continue;
            } else if (v === "force3D") {
              P[v] = u;
              continue;
            } else if (v === "transform") {
              V6(this, u, e);
              continue;
            }
          } else v in a || (v = oo(v) || v);
          if (E || ((h || h === 0) && (d || d === 0) && !S6.test(u) && v in a))
            ((g = (c + "").substr((d + "").length)),
              h || (h = 0),
              (_ = Jt(u) || (v in Nn.units ? Nn.units[v] : g)),
              g !== _ && (d = yr(e, v, c, _)),
              (this._pt = new xn(
                this._pt,
                E ? P : a,
                v,
                d,
                (S ? Ws(d, S + h) : h) - d,
                !E && (_ === "px" || v === "zIndex") && t.autoRound !== !1
                  ? b6
                  : Zl,
              )),
              (this._pt.u = _ || 0),
              E && w !== u
                ? ((this._pt.b = c), (this._pt.e = w), (this._pt.r = E6))
                : g !== _ &&
                  _ !== "%" &&
                  ((this._pt.b = c), (this._pt.r = w6)));
          else if (v in a) O6.call(this, e, v, c, S ? S + u : u);
          else if (v in e) this.add(e, v, c || e[v], S ? S + u : u, i, s);
          else if (v !== "parseTransform") {
            cc(v, u);
            continue;
          }
          (E ||
            (v in a
              ? C.push(v, 0, a[v])
              : typeof e[v] == "function"
                ? C.push(v, 2, e[v]())
                : C.push(v, 1, c || e[v])),
            o.push(v));
        }
      }
    T && b8(this);
  },
  render: function (e, t) {
    if (t.tween._time || !yc())
      for (var n = t._pt; n;) (n.r(e, n.d), (n = n._next));
    else t.styles.revert();
  },
  get: Li,
  aliases: fi,
  getSetter: function (e, t, n) {
    var i = fi[t];
    return (
      i && i.indexOf(",") < 0 && (t = i),
      t in Hi && t !== yn && (e._gsap.x || Li(e, "x"))
        ? n && x3 === n
          ? t === "scale"
            ? P6
            : R6
          : (x3 = n || {}) && (t === "scale" ? L6 : I6)
        : e.style && !oc(e.style[t])
          ? A6
          : ~t.indexOf("-")
            ? C6
            : _c(e, t)
    );
  },
  core: {
    _removeProperty: xr,
    _getMatrix: Sc,
  },
};
Mn.utils.checkPrefix = oo;
Mn.core.getStyleSaver = L8;
(function (r, e, t, n) {
  var i = vn(r + "," + e + "," + t, function (s) {
    Hi[s] = 1;
  });
  (vn(e, function (s) {
    ((Nn.units[s] = "deg"), (U8[s] = 1));
  }),
    (fi[i[13]] = r + "," + e),
    vn(n, function (s) {
      var o = s.split(":");
      fi[o[1]] = i[o[0]];
    }));
})(
  "x,y,z,scale,scaleX,scaleY,xPercent,yPercent",
  "rotation,rotationX,rotationY,skewX,skewY",
  "transform,transformOrigin,svgOrigin,force3D,smoothOrigin,transformPerspective",
  "0:translateX,1:translateY,2:translateZ,8:rotate,8:rotationZ,8:rotateZ,9:rotateX,10:rotateY",
);
vn(
  "x,y,z,top,right,bottom,left,width,height,fontSize,padding,margin,perspective",
  function (r) {
    Nn.units[r] = "px";
  },
);
Mn.registerPlugin(k8);
var gsap = Mn.registerPlugin(k8) || Mn;
gsap.core.Tween;
function G6(r, e) {
  for (var t = 0; t < e.length; t++) {
    var n = e[t];
    ((n.enumerable = n.enumerable || !1),
      (n.configurable = !0),
      "value" in n && (n.writable = !0),
      Object.defineProperty(r, n.key, n));
  }
}
function W6(r, e, t) {
  return (e && G6(r.prototype, e), r);
} /*!
 * Observer 3.15.1
 * https://gsap.com
 *
 * @license Copyright 2008-2026, GreenSock. All rights reserved.
 * Subject to the terms at https://gsap.com/standard-license
 * @author: Jack Doyle, jack@greensock.com
 */
var Vt,
  H1,
  gn,
  lr,
  cr,
  qs,
  B8,
  Fr,
  $s,
  z8,
  Ui,
  ti,
  H8,
  V8 = function () {
    return (
      Vt ||
      (typeof window < "u" && (Vt = window.gsap) && Vt.registerPlugin && Vt)
    );
  },
  G8 = 1,
  Bs = [],
  Ee = [],
  _i = [],
  ia = Date.now,
  e2 = function (e, t) {
    return t;
  },
  X6 = function () {
    var e = $s.core,
      t = e.bridge || {},
      n = e._scrollers,
      i = e._proxies;
    (n.push.apply(n, Ee),
      i.push.apply(i, _i),
      (Ee = n),
      (_i = i),
      (e2 = function (o, a) {
        return t[o](a);
      }));
  },
  fr = function (e, t) {
    return ~_i.indexOf(e) && _i[_i.indexOf(e) + 1][t];
  },
  ra = function (e) {
    return !!~z8.indexOf(e);
  },
  on = function (e, t, n, i, s) {
    return e.addEventListener(t, n, {
      passive: i !== !1,
      capture: !!s,
    });
  },
  rn = function (e, t, n, i) {
    return e.removeEventListener(t, n, !!i);
  },
  Wa = "scrollLeft",
  Xa = "scrollTop",
  t2 = function () {
    return (Ui && Ui.isPressed) || Ee.cache++;
  },
  c9 = function (e, t) {
    var n = function i(s) {
      if (s || s === 0) {
        G8 &&
          gn.history.scrollRestoration !== "manual" &&
          (gn.history.scrollRestoration = "manual");
        var o = Ui && Ui.isPressed;
        ((s = i.v = Math.round(s) || (Ui && Ui.iOS ? 1 : 0)),
          e(s),
          (i.cacheID = Ee.cache),
          o && e2("ss", s));
      } else
        (t || Ee.cache !== i.cacheID || e2("ref")) &&
          ((i.cacheID = Ee.cache), (i.v = e()));
      return i.v + i.offset;
    };
    return ((n.offset = 0), e && n);
  },
  hn = {
    s: Wa,
    p: "left",
    p2: "Left",
    os: "right",
    os2: "Right",
    d: "width",
    d2: "Width",
    a: "x",
    sc: c9(function (r) {
      return arguments.length
        ? gn.scrollTo(r, Ct.sc())
        : gn.pageXOffset || lr[Wa] || cr[Wa] || qs[Wa] || 0;
    }),
  },
  Ct = {
    s: Xa,
    p: "top",
    p2: "Top",
    os: "bottom",
    os2: "Bottom",
    d: "height",
    d2: "Height",
    a: "y",
    op: hn,
    sc: c9(function (r) {
      return arguments.length
        ? gn.scrollTo(hn.sc(), r)
        : gn.pageYOffset || lr[Xa] || cr[Xa] || qs[Xa] || 0;
    }),
  },
  pn = function (e, t) {
    return (
      ((t && t._ctx && t._ctx.selector) || Vt.utils.toArray)(e)[0] ||
      (typeof e == "string" && Vt.config().nullTargetWarn !== !1
        ? console.warn("Element not found:", e)
        : null)
    );
  },
  Y6 = function (e, t) {
    for (var n = t.length; n--;) if (t[n] === e || t[n].contains(e)) return !0;
    return !1;
  },
  Mr = function (e, t) {
    var n = t.s,
      i = t.sc;
    ra(e) && (e = lr.scrollingElement || cr);
    var s = Ee.indexOf(e),
      o = i === Ct.sc ? 1 : 2;
    (!~s && (s = Ee.push(e) - 1), Ee[s + o] || on(e, "scroll", t2));
    var a = Ee[s + o],
      l =
        a ||
        (Ee[s + o] =
          c9(fr(e, n), !0) ||
          (ra(e)
            ? i
            : c9(function (c) {
                return arguments.length ? (e[n] = c) : e[n];
              })));
    return (
      (l.target = e),
      a || (l.smooth = Vt.getProperty(e, "scrollBehavior") === "smooth"),
      l
    );
  },
  n2 = function (e, t, n) {
    var i = e,
      s = e,
      o = ia(),
      a = o,
      l = t || 50,
      c = Math.max(500, l * 3),
      u = function (m, v) {
        var g = ia();
        v || g - o > l
          ? ((s = i), (i = m), (a = o), (o = g))
          : n
            ? (i += m)
            : (i = s + ((m - s) / (g - a)) * (o - a));
      },
      h = function () {
        ((s = i = n ? 0 : i), (a = o = 0));
      },
      d = function (m) {
        var v = a,
          g = s,
          _ = ia();
        return (
          (m || m === 0) && m !== i && u(m),
          o === a || _ - a > c
            ? 0
            : ((i + (n ? g : -g)) / ((n ? _ : o) - v)) * 1e3
        );
      };
    return {
      update: u,
      reset: h,
      getVelocity: d,
    };
  },
  Po = function (e, t) {
    return (
      t && !e._gsapAllow && e.cancelable !== !1 && e.preventDefault(),
      e.changedTouches ? e.changedTouches[0] : e
    );
  },
  C3 = function (e) {
    var t = Math.max.apply(Math, e),
      n = Math.min.apply(Math, e);
    return Math.abs(t) >= Math.abs(n) ? t : n;
  },
  W8 = function () {
    (($s = Vt.core.globals().ScrollTrigger), $s && $s.core && X6());
  },
  X8 = function (e) {
    return (
      (Vt = e || V8()),
      !H1 &&
        Vt &&
        typeof document < "u" &&
        document.body &&
        ((gn = window),
        (lr = document),
        (cr = lr.documentElement),
        (qs = lr.body),
        (z8 = [gn, lr, cr, qs]),
        Vt.utils.clamp,
        (H8 = Vt.core.context || function () {}),
        (Fr = "onpointerenter" in qs ? "pointer" : "mouse"),
        (B8 = Mt.isTouch =
          gn.matchMedia &&
          gn.matchMedia("(hover: none), (pointer: coarse)").matches
            ? 1
            : "ontouchstart" in gn ||
                navigator.maxTouchPoints > 0 ||
                navigator.msMaxTouchPoints > 0
              ? 2
              : 0),
        (ti = Mt.eventTypes =
          (
            "ontouchstart" in cr
              ? "touchstart,touchmove,touchcancel,touchend"
              : "onpointerdown" in cr
                ? "pointerdown,pointermove,pointercancel,pointerup"
                : "mousedown,mousemove,mouseup,mouseup"
          ).split(",")),
        setTimeout(function () {
          return (G8 = 0);
        }, 500),
        (H1 = 1)),
      $s || W8(),
      H1
    );
  };
hn.op = Ct;
Ee.cache = 0;
var Mt = (function () {
  function r(t) {
    this.init(t);
  }
  var e = r.prototype;
  return (
    (e.init = function (n) {
      (H1 || X8(Vt) || console.warn("Please gsap.registerPlugin(Observer)"),
        $s || W8());
      var i = n.tolerance,
        s = n.dragMinimum,
        o = n.type,
        a = n.target,
        l = n.lineHeight,
        c = n.debounce,
        u = n.preventDefault,
        h = n.onStop,
        d = n.onStopDelay,
        f = n.ignore,
        m = n.wheelSpeed,
        v = n.event,
        g = n.onDragStart,
        _ = n.onDragEnd,
        S = n.onDrag,
        E = n.onPress,
        y = n.onRelease,
        P = n.onRight,
        A = n.onLeft,
        T = n.onUp,
        C = n.onDown,
        w = n.onChangeX,
        M = n.onChangeY,
        N = n.onChange,
        F = n.onToggleX,
        V = n.onToggleY,
        X = n.onHover,
        e0 = n.onHoverEnd,
        G = n.onMove,
        j = n.ignoreCheck,
        W = n.isNormalizer,
        u0 = n.onGestureStart,
        U = n.onGestureEnd,
        v0 = n.onWheel,
        I0 = n.onEnable,
        B0 = n.onDisable,
        t0 = n.onClick,
        a0 = n.scrollSpeed,
        f0 = n.capture,
        d0 = n.allowClicks,
        C0 = n.lockAxis,
        O0 = n.onLockAxis;
      ((this.target = a = pn(a) || cr),
        (this.vars = n),
        f && (f = Vt.utils.toArray(f)),
        (i = i || 1e-9),
        (s = s || 0),
        (m = m || 1),
        (a0 = a0 || 1),
        (o = o || "wheel,touch,pointer"),
        (c = c !== !1),
        l || (l = parseFloat(gn.getComputedStyle(qs).lineHeight) || 22));
      var K0,
        ne,
        Y0,
        W0,
        B,
        Ae,
        J0,
        q = this,
        D0 = 0,
        re = 0,
        k0 = n.passive || (!u && n.passive !== !1),
        D = Mr(a, hn),
        R = Mr(a, Ct),
        Y = D(),
        c0 = R(),
        $ =
          ~o.indexOf("touch") &&
          !~o.indexOf("pointer") &&
          ti[0] === "pointerdown",
        J = ra(a),
        m0 = a.ownerDocument || lr,
        g0 = [0, 0, 0],
        y0 = [0, 0, 0],
        q0 = 0,
        _0 = function () {
          return (q0 = ia());
        },
        T0 = function (H0, le) {
          return (
            ((q.event = H0) && f && Y6(H0.target, f)) ||
            (le && $ && H0.pointerType !== "touch") ||
            (j && j(H0, le))
          );
        },
        F0 = function () {
          (q._vx.reset(), q._vy.reset(), ne.pause(), h && h(q));
        },
        U0 = function () {
          var H0 = (q.deltaX = C3(g0)),
            le = (q.deltaY = C3(y0)),
            E0 = Math.abs(H0) >= i,
            ie = Math.abs(le) >= i;
          (N && (E0 || ie) && N(q, H0, le, g0, y0),
            E0 &&
              (P && q.deltaX > 0 && P(q),
              A && q.deltaX < 0 && A(q),
              w && w(q),
              F && q.deltaX < 0 != D0 < 0 && F(q),
              (D0 = q.deltaX),
              (g0[0] = g0[1] = g0[2] = 0)),
            ie &&
              (C && q.deltaY > 0 && C(q),
              T && q.deltaY < 0 && T(q),
              M && M(q),
              V && q.deltaY < 0 != re < 0 && V(q),
              (re = q.deltaY),
              (y0[0] = y0[1] = y0[2] = 0)),
            (W0 || Y0) &&
              (G && G(q),
              Y0 && (g && Y0 === 1 && g(q), S && S(q), (Y0 = 0)),
              (W0 = !1)),
            Ae && !(Ae = !1) && O0 && O0(q),
            B && (v0(q), (B = !1)),
            (K0 = 0));
        },
        P0 = function (H0, le, E0) {
          ((g0[E0] += H0),
            (y0[E0] += le),
            q._vx.update(H0),
            q._vy.update(le),
            c ? K0 || (K0 = requestAnimationFrame(U0)) : U0());
        },
        se = function (H0, le) {
          (C0 &&
            !J0 &&
            ((q.axis = J0 = Math.abs(H0) > Math.abs(le) ? "x" : "y"),
            (Ae = !0)),
            J0 !== "y" && ((g0[2] += H0), q._vx.update(H0, !0)),
            J0 !== "x" && ((y0[2] += le), q._vy.update(le, !0)),
            c ? K0 || (K0 = requestAnimationFrame(U0)) : U0());
        },
        z0 = function (H0) {
          if (!T0(H0, 1)) {
            H0 = Po(H0, u);
            var le = H0.clientX,
              E0 = H0.clientY,
              ie = le - q.x,
              V0 = E0 - q.y,
              Z0 = q.isDragging;
            ((q.x = le),
              (q.y = E0),
              (Z0 ||
                ((ie || V0) &&
                  (Math.abs(q.startX - le) >= s ||
                    Math.abs(q.startY - E0) >= s))) &&
                (Y0 || (Y0 = Z0 ? 2 : 1),
                Z0 || (q.isDragging = !0),
                se(ie, V0)));
          }
        },
        ee = (q.onPress = function (R0) {
          T0(R0, 1) ||
            (R0 && R0.button) ||
            ((q.axis = J0 = null),
            ne.pause(),
            (q.isPressed = !0),
            (R0 = Po(R0)),
            (D0 = re = 0),
            (q.startX = q.x = R0.clientX),
            (q.startY = q.y = R0.clientY),
            q._vx.reset(),
            q._vy.reset(),
            on(W ? a : m0, ti[1], z0, k0, !0),
            (q.deltaX = q.deltaY = 0),
            E && E(q));
        }),
        k = (q.onRelease = function (R0) {
          if (!T0(R0, 1)) {
            rn(W ? a : m0, ti[1], z0, !0);
            var H0 = !isNaN(q.y - q.startY),
              le = q.isDragging,
              E0 =
                le &&
                (Math.abs(q.x - q.startX) > 3 || Math.abs(q.y - q.startY) > 3),
              ie = Po(R0);
            (!E0 &&
              H0 &&
              (q._vx.reset(),
              q._vy.reset(),
              u &&
                d0 &&
                Vt.delayedCall(0.08, function () {
                  if (ia() - q0 > 300 && !R0.defaultPrevented) {
                    if (R0.target.click) R0.target.click();
                    else if (m0.createEvent) {
                      var V0 = m0.createEvent("MouseEvents");
                      (V0.initMouseEvent(
                        "click",
                        !0,
                        !0,
                        gn,
                        1,
                        ie.screenX,
                        ie.screenY,
                        ie.clientX,
                        ie.clientY,
                        !1,
                        !1,
                        !1,
                        !1,
                        0,
                        null,
                      ),
                        R0.target.dispatchEvent(V0));
                    }
                  }
                })),
              (q.isDragging = q.isGesturing = q.isPressed = !1),
              h && le && !W && ne.restart(!0),
              Y0 && U0(),
              _ && le && _(q),
              y && y(q, E0));
          }
        }),
        i0 = function (H0) {
          return (
            H0.touches &&
            H0.touches.length > 1 &&
            (q.isGesturing = !0) &&
            u0(H0, q.isDragging)
          );
        },
        r0 = function () {
          return (q.isGesturing = !1) || U(q);
        },
        o0 = function (H0) {
          if (!T0(H0)) {
            var le = D(),
              E0 = R();
            (P0((le - Y) * a0, (E0 - c0) * a0, 1),
              (Y = le),
              (c0 = E0),
              h && ne.restart(!0));
          }
        },
        w0 = function (H0) {
          if (!T0(H0)) {
            ((H0 = Po(H0, u)), v0 && (B = !0));
            var le =
              (H0.deltaMode === 1
                ? l
                : H0.deltaMode === 2
                  ? gn.innerHeight
                  : 1) * m;
            (P0(H0.deltaX * le, H0.deltaY * le, 0), h && !W && ne.restart(!0));
          }
        },
        A0 = function (H0) {
          if (!T0(H0)) {
            var le = H0.clientX,
              E0 = H0.clientY,
              ie = le - q.x,
              V0 = E0 - q.y;
            ((q.x = le),
              (q.y = E0),
              (W0 = !0),
              h && ne.restart(!0),
              (ie || V0) && se(ie, V0));
          }
        },
        Q0 = function (H0) {
          ((q.event = H0), X(q));
        },
        Ce = function (H0) {
          ((q.event = H0), e0(q));
        },
        Be = function (H0) {
          return T0(H0) || (Po(H0, u) && t0(q));
        };
      ((ne = q._dc = Vt.delayedCall(d || 0.25, F0).pause()),
        (q.deltaX = q.deltaY = 0),
        (q._vx = n2(0, 50, !0)),
        (q._vy = n2(0, 50, !0)),
        (q.scrollX = D),
        (q.scrollY = R),
        (q.isDragging = q.isGesturing = q.isPressed = !1),
        H8(this),
        (q.enable = function (R0) {
          return (
            q.isEnabled ||
              (on(J ? m0 : a, "scroll", t2),
              o.indexOf("scroll") >= 0 && on(J ? m0 : a, "scroll", o0, k0, f0),
              o.indexOf("wheel") >= 0 && on(a, "wheel", w0, k0, f0),
              ((o.indexOf("touch") >= 0 && B8) || o.indexOf("pointer") >= 0) &&
                (on(a, ti[0], ee, k0, f0),
                on(m0, ti[2], k),
                on(m0, ti[3], k),
                d0 && on(a, "click", _0, !0, !0),
                t0 && on(a, "click", Be),
                u0 && on(m0, "gesturestart", i0),
                U && on(m0, "gestureend", r0),
                X && on(a, Fr + "enter", Q0),
                e0 && on(a, Fr + "leave", Ce),
                G && on(a, Fr + "move", A0)),
              (q.isEnabled = !0),
              (q.isDragging = q.isGesturing = q.isPressed = W0 = Y0 = !1),
              q._vx.reset(),
              q._vy.reset(),
              (Y = D()),
              (c0 = R()),
              R0 && R0.type && ee(R0),
              I0 && I0(q)),
            q
          );
        }),
        (q.disable = function () {
          q.isEnabled &&
            (Bs.filter(function (R0) {
              return R0 !== q && ra(R0.target);
            }).length || rn(J ? m0 : a, "scroll", t2),
            q.isPressed &&
              (q._vx.reset(), q._vy.reset(), rn(W ? a : m0, ti[1], z0, !0)),
            rn(J ? m0 : a, "scroll", o0, f0),
            rn(a, "wheel", w0, f0),
            rn(a, ti[0], ee, f0),
            rn(m0, ti[2], k),
            rn(m0, ti[3], k),
            rn(a, "click", _0, !0),
            rn(a, "click", Be),
            rn(m0, "gesturestart", i0),
            rn(m0, "gestureend", r0),
            rn(a, Fr + "enter", Q0),
            rn(a, Fr + "leave", Ce),
            rn(a, Fr + "move", A0),
            (q.isEnabled = q.isPressed = q.isDragging = !1),
            B0 && B0(q));
        }),
        (q.kill = q.revert =
          function () {
            q.disable();
            var R0 = Bs.indexOf(q);
            (R0 >= 0 && Bs.splice(R0, 1), Ui === q && (Ui = 0));
          }),
        Bs.push(q),
        W && ra(a) && (Ui = q),
        q.enable(v));
    }),
    W6(r, [
      {
        key: "velocityX",
        get: function () {
          return this._vx.getVelocity();
        },
      },
      {
        key: "velocityY",
        get: function () {
          return this._vy.getVelocity();
        },
      },
    ]),
    r
  );
})();
Mt.version = "3.15.1";
Mt.create = function (r) {
  return new Mt(r);
};
Mt.register = X8;
Mt.getAll = function () {
  return Bs.slice();
};
Mt.getById = function (r) {
  return Bs.filter(function (e) {
    return e.vars.id === r;
  })[0];
};
V8() && Vt.registerPlugin(Mt); /*!
 * ScrollTrigger 3.15.1
 * https://gsap.com
 *
 * @license Copyright 2008-2026, GreenSock. All rights reserved.
 * Subject to the terms at https://gsap.com/standard-license
 * @author: Jack Doyle, jack@greensock.com
 */
var X0,
  Us,
  we,
  Xe,
  An,
  We,
  Tc,
  u9,
  Ea,
  sa,
  Yo,
  Ya,
  Kt,
  w9,
  i2,
  cn,
  R3,
  P3,
  Os,
  Y8,
  X9,
  q8,
  ln,
  r2,
  $8,
  K8,
  ir,
  s2,
  wc,
  Ks,
  Ec,
  pr,
  o2,
  Y9,
  qa = 1,
  Zt = Date.now,
  q9 = Zt(),
  qn = 0,
  qo = 0,
  L3 = function (e, t, n) {
    var i = En(e) && (e.substr(0, 6) === "clamp(" || e.indexOf("max") > -1);
    return ((n["_" + t + "Clamp"] = i), i ? e.substr(6, e.length - 7) : e);
  },
  I3 = function (e, t) {
    return t && (!En(e) || e.substr(0, 6) !== "clamp(")
      ? "clamp(" + e + ")"
      : e;
  },
  q6 = function r() {
    return qo && requestAnimationFrame(r);
  },
  D3 = function () {
    return (w9 = 1);
  },
  N3 = function () {
    return (w9 = 0);
  },
  ci = function (e) {
    return e;
  },
  $o = function (e) {
    return Math.round(e * 1e5) / 1e5 || 0;
  },
  Z8 = function () {
    return typeof window < "u";
  },
  j8 = function () {
    return X0 || (Z8() && (X0 = window.gsap) && X0.registerPlugin && X0);
  },
  ns = function (e) {
    return !!~Tc.indexOf(e);
  },
  J8 = function (e) {
    return (
      (e === "Height" ? Ec : we["inner" + e]) ||
      An["client" + e] ||
      We["client" + e]
    );
  },
  Q8 = function (e) {
    return (
      fr(e, "getBoundingClientRect") ||
      (ns(e)
        ? function () {
            return ((Y1.width = we.innerWidth), (Y1.height = Ec), Y1);
          }
        : function () {
            return Ii(e);
          })
    );
  },
  $6 = function (e, t, n) {
    var i = n.d,
      s = n.d2,
      o = n.a;
    return (o = fr(e, "getBoundingClientRect"))
      ? function () {
          return o()[i];
        }
      : function () {
          return (t ? J8(s) : e["client" + s]) || 0;
        };
  },
  K6 = function (e, t) {
    return !t || ~_i.indexOf(e)
      ? Q8(e)
      : function () {
          return Y1;
        };
  },
  pi = function (e, t) {
    var n = t.s,
      i = t.d2,
      s = t.d,
      o = t.a;
    return Math.max(
      0,
      (n = "scroll" + i) && (o = fr(e, n))
        ? o() - Q8(e)()[s]
        : ns(e)
          ? (An[n] || We[n]) - J8(i)
          : e[n] - e["offset" + i],
    );
  },
  $a = function (e, t) {
    for (var n = 0; n < Os.length; n += 3)
      (!t || ~t.indexOf(Os[n + 1])) && e(Os[n], Os[n + 1], Os[n + 2]);
  },
  En = function (e) {
    return typeof e == "string";
  },
  Qt = function (e) {
    return typeof e == "function";
  },
  Ko = function (e) {
    return typeof e == "number";
  },
  kr = function (e) {
    return typeof e == "object";
  },
  Lo = function (e, t, n) {
    return e && e.progress(t ? 0 : 1) && n && e.pause();
  },
  hs = function (e, t, n) {
    if (e.enabled) {
      var i = e._ctx
        ? e._ctx.add(function () {
            return t(e, n);
          })
        : t(e, n);
      i && i.totalTime && (e.callbackAnimation = i);
    }
  },
  ds = Math.abs,
  eu = "left",
  tu = "top",
  bc = "right",
  Ac = "bottom",
  jr = "width",
  Jr = "height",
  oa = "Right",
  aa = "Left",
  la = "Top",
  ca = "Bottom",
  wt = "padding",
  Hn = "margin",
  ao = "Width",
  Cc = "Height",
  bt = "px",
  Vn = function (e) {
    return we.getComputedStyle(
      e.nodeType === Node.DOCUMENT_NODE ? e.scrollingElement : e,
    );
  },
  Z6 = function (e) {
    var t = Vn(e).position;
    e.style.position = t === "absolute" || t === "fixed" ? t : "relative";
  },
  U3 = function (e, t) {
    for (var n in t) n in e || (e[n] = t[n]);
    return e;
  },
  Ii = function (e, t) {
    var n =
        t &&
        Vn(e)[i2] !== "matrix(1, 0, 0, 1, 0, 0)" &&
        X0.to(e, {
          x: 0,
          y: 0,
          xPercent: 0,
          yPercent: 0,
          rotation: 0,
          rotationX: 0,
          rotationY: 0,
          scale: 1,
          skewX: 0,
          skewY: 0,
        }).progress(1),
      i = e.getBoundingClientRect
        ? e.getBoundingClientRect()
        : e.scrollingElement.getBoundingClientRect();
    return (n && n.progress(0).kill(), i);
  },
  h9 = function (e, t) {
    var n = t.d2;
    return e["offset" + n] || e["client" + n] || 0;
  },
  nu = function (e) {
    var t = [],
      n = e.labels,
      i = e.duration(),
      s;
    for (s in n) t.push(n[s] / i);
    return t;
  },
  j6 = function (e) {
    return function (t) {
      return X0.utils.snap(nu(e), t);
    };
  },
  Rc = function (e) {
    var t = X0.utils.snap(e),
      n =
        Array.isArray(e) &&
        e.slice(0).sort(function (i, s) {
          return i - s;
        });
    return n
      ? function (i, s, o) {
          o === void 0 && (o = 0.001);
          var a;
          if (!s) return t(i);
          if (s > 0) {
            for (i -= o, a = 0; a < n.length; a++) if (n[a] >= i) return n[a];
            return n[a - 1];
          } else for (a = n.length, i += o; a--;) if (n[a] <= i) return n[a];
          return n[0];
        }
      : function (i, s, o) {
          o === void 0 && (o = 0.001);
          var a = t(i);
          return !s || Math.abs(a - i) < o || a - i < 0 == s < 0
            ? a
            : t(s < 0 ? i - e : i + e);
        };
  },
  J6 = function (e) {
    return function (t, n) {
      return Rc(nu(e))(t, n.direction);
    };
  },
  Ka = function (e, t, n, i) {
    return n.split(",").forEach(function (s) {
      return e(t, s, i);
    });
  },
  Bt = function (e, t, n, i, s) {
    return e.addEventListener(t, n, {
      passive: !i,
      capture: !!s,
    });
  },
  kt = function (e, t, n, i) {
    return e.removeEventListener(t, n, !!i);
  },
  Za = function (e, t, n) {
    ((n = n && n.wheelHandler), n && (e(t, "wheel", n), e(t, "touchmove", n)));
  },
  O3 = {
    startColor: "green",
    endColor: "red",
    indent: 0,
    fontSize: "16px",
    fontWeight: "normal",
  },
  ja = {
    toggleActions: "play",
    anticipatePin: 0,
  },
  d9 = {
    top: 0,
    left: 0,
    center: 0.5,
    bottom: 1,
    right: 1,
  },
  V1 = function (e, t) {
    if (En(e)) {
      var n = e.indexOf("="),
        i = ~n ? +(e.charAt(n - 1) + 1) * parseFloat(e.substr(n + 1)) : 0;
      (~n && (e.indexOf("%") > n && (i *= t / 100), (e = e.substr(0, n - 1))),
        (e =
          i +
          (e in d9
            ? d9[e] * t
            : ~e.indexOf("%")
              ? (parseFloat(e) * t) / 100
              : parseFloat(e) || 0)));
    }
    return e;
  },
  Ja = function (e, t, n, i, s, o, a, l) {
    var c = s.startColor,
      u = s.endColor,
      h = s.fontSize,
      d = s.indent,
      f = s.fontWeight,
      m = Xe.createElement("div"),
      v = ns(n) || fr(n, "pinType") === "fixed",
      g = e.indexOf("scroller") !== -1,
      _ = v ? We : n.tagName === "IFRAME" ? n.contentDocument.body : n,
      S = e.indexOf("start") !== -1,
      E = S ? c : u,
      y =
        "border-color:" +
        E +
        ";font-size:" +
        h +
        ";color:" +
        E +
        ";font-weight:" +
        f +
        ";pointer-events:none;white-space:nowrap;font-family:sans-serif,Arial;z-index:1000;padding:4px 8px;border-width:0;border-style:solid;";
    return (
      (y += "position:" + ((g || l) && v ? "fixed;" : "absolute;")),
      (g || l || !v) &&
        (y += (i === Ct ? bc : Ac) + ":" + (o + parseFloat(d)) + "px;"),
      a &&
        (y +=
          "box-sizing:border-box;text-align:left;width:" +
          a.offsetWidth +
          "px;"),
      (m._isStart = S),
      m.setAttribute("class", "gsap-marker-" + e + (t ? " marker-" + t : "")),
      (m.style.cssText = y),
      (m.innerText = t || t === 0 ? e + "-" + t : e),
      _.children[0] ? _.insertBefore(m, _.children[0]) : _.appendChild(m),
      (m._offset = m["offset" + i.op.d2]),
      G1(m, 0, i, S),
      m
    );
  },
  G1 = function (e, t, n, i) {
    var s = {
        display: "block",
      },
      o = n[i ? "os2" : "p2"],
      a = n[i ? "p2" : "os2"];
    ((e._isFlipped = i),
      (s[n.a + "Percent"] = i ? -100 : 0),
      (s[n.a] = i ? "1px" : 0),
      (s["border" + o + ao] = 1),
      (s["border" + a + ao] = 0),
      (s[n.p] = t + "px"),
      X0.set(e, s));
  },
  Te = [],
  a2 = {},
  ba,
  F3 = function () {
    return Zt() - qn > 34 && (ba || (ba = requestAnimationFrame(Fi)));
  },
  fs = function () {
    (!ln || !ln.isPressed || ln.startX > We.clientWidth) &&
      (Ee.cache++,
      ln ? ba || (ba = requestAnimationFrame(Fi)) : Fi(),
      qn || rs("scrollStart"),
      (qn = Zt()));
  },
  $9 = function () {
    ((K8 = we.innerWidth), ($8 = we.innerHeight));
  },
  Zo = function (e) {
    (Ee.cache++,
      (e === !0 ||
        (!Kt &&
          !q8 &&
          !Xe.fullscreenElement &&
          !Xe.webkitFullscreenElement &&
          (!r2 ||
            K8 !== we.innerWidth ||
            Math.abs(we.innerHeight - $8) > we.innerHeight * 0.25))) &&
        u9.restart(!0));
  },
  is = {},
  Q6 = [],
  iu = function r() {
    return kt(ScrollTrigger, "scrollEnd", r) || Wr(!0);
  },
  rs = function (e) {
    return (
      (is[e] &&
        is[e].map(function (t) {
          return t();
        })) ||
      Q6
    );
  },
  wn = [],
  ru = function (e) {
    for (var t = 0; t < wn.length; t += 5)
      (!e || (wn[t + 4] && wn[t + 4].query === e)) &&
        ((wn[t].style.cssText = wn[t + 1]),
        wn[t].getBBox && wn[t].setAttribute("transform", wn[t + 2] || ""),
        (wn[t + 3].uncache = 1));
  },
  su = function () {
    (Ee.cache++,
      Ee.forEach(function (e) {
        return Qt(e) && (e.rec = e());
      }));
  },
  Pc = function (e, t) {
    var n;
    for (cn = 0; cn < Te.length; cn++)
      ((n = Te[cn]),
        n && (!t || n._ctx === t) && (e ? n.kill(1) : n.revert(!0, !0)));
    ((pr = !0), t && ru(t), t || rs("revert"));
  },
  ou = function (e, t) {
    (Ee.cache++,
      (t || !un) &&
        Ee.forEach(function (n) {
          return Qt(n) && n.cacheID++ && (n.rec = 0);
        }),
      En(e) &&
        ((wc = e),
        we.history.scrollRestoration !== e &&
          (we.history.scrollRestoration = e)));
  },
  un,
  Qr = 0,
  k3,
  e7 = function () {
    if (k3 !== Qr) {
      var e = (k3 = Qr);
      requestAnimationFrame(function () {
        return e === Qr && Wr(!0);
      });
    }
  },
  au = function () {
    (We.appendChild(Ks),
      (Ec = (!ln && Ks.offsetHeight) || we.innerHeight),
      We.removeChild(Ks));
  },
  B3 = function (e) {
    return Ea(
      ".gsap-marker-start, .gsap-marker-end, .gsap-marker-scroller-start, .gsap-marker-scroller-end",
    ).forEach(function (t) {
      return (t.style.display = e ? "none" : "block");
    });
  },
  Wr = function (e, t) {
    if (
      ((An = Xe.documentElement),
      (We = Xe.body),
      (Tc = [we, Xe, An, We]),
      qn && !e && !pr)
    ) {
      Bt(ScrollTrigger, "scrollEnd", iu);
      return;
    }
    (au(), (un = ScrollTrigger.isRefreshing = !0), pr || su());
    var n = rs("refreshInit");
    (Y8 && ScrollTrigger.sort(),
      t || Pc(),
      Ee.forEach(function (i) {
        Qt(i) && (i.smooth && (i.target.style.scrollBehavior = "auto"), i(0));
      }),
      Te.slice(0).forEach(function (i) {
        return i.refresh();
      }),
      (pr = !1),
      Te.forEach(function (i) {
        if (i._subPinOffset && i.pin) {
          var s = i.vars.horizontal ? "offsetWidth" : "offsetHeight",
            o = i.pin[s];
          (i.revert(!0, 1), i.adjustPinSpacing(i.pin[s] - o), i.refresh());
        }
      }),
      (o2 = 1),
      B3(!0),
      Te.forEach(function (i) {
        var s = pi(i.scroller, i._dir),
          o = i.vars.end === "max" || (i._endClamp && i.end > s),
          a = i._startClamp && i.start >= s;
        (o || a) &&
          i.setPositions(
            a ? s - 1 : i.start,
            o ? Math.max(a ? s : i.start + 1, s) : i.end,
            !0,
          );
      }),
      B3(!1),
      (o2 = 0),
      n.forEach(function (i) {
        return i && i.render && i.render(-1);
      }),
      Ee.forEach(function (i) {
        Qt(i) &&
          (i.smooth &&
            requestAnimationFrame(function () {
              return (i.target.style.scrollBehavior = "smooth");
            }),
          i.rec && i(i.rec));
      }),
      ou(wc, 1),
      u9.pause(),
      Qr++,
      (un = 2),
      Fi(2),
      Te.forEach(function (i) {
        return Qt(i.vars.onRefresh) && i.vars.onRefresh(i);
      }),
      (un = ScrollTrigger.isRefreshing = !1),
      rs("refresh"));
  },
  l2 = 0,
  W1 = 1,
  ua,
  Fi = function (e) {
    if (e === 2 || (!un && !pr)) {
      ((ScrollTrigger.isUpdating = !0), ua && ua.update(0));
      var t = Te.length,
        n = Zt(),
        i = n - q9 >= 50,
        s = t && Te[0].scroll();
      if (
        ((W1 = l2 > s ? -1 : 1),
        un || (l2 = s),
        i &&
          (qn && !w9 && n - qn > 200 && ((qn = 0), rs("scrollEnd")),
          (Yo = q9),
          (q9 = n)),
        W1 < 0)
      ) {
        for (cn = t; cn-- > 0;) Te[cn] && Te[cn].update(0, i);
        W1 = 1;
      } else for (cn = 0; cn < t; cn++) Te[cn] && Te[cn].update(0, i);
      ScrollTrigger.isUpdating = !1;
    }
    ba = 0;
  },
  c2 = [
    eu,
    tu,
    Ac,
    bc,
    Hn + ca,
    Hn + oa,
    Hn + la,
    Hn + aa,
    "display",
    "flexShrink",
    "float",
    "zIndex",
    "gridColumnStart",
    "gridColumnEnd",
    "gridRowStart",
    "gridRowEnd",
    "gridArea",
    "justifySelf",
    "alignSelf",
    "placeSelf",
    "order",
  ],
  X1 = c2.concat([
    jr,
    Jr,
    "boxSizing",
    "max" + ao,
    "max" + Cc,
    "position",
    Hn,
    wt,
    wt + la,
    wt + oa,
    wt + ca,
    wt + aa,
  ]),
  t7 = function (e, t, n) {
    Zs(n);
    var i = e._gsap;
    if (i.spacerIsNative) Zs(i.spacerState);
    else if (e._gsap.swappedIn) {
      var s = t.parentNode;
      s && (s.insertBefore(e, t), s.removeChild(t));
    }
    e._gsap.swappedIn = !1;
  },
  K9 = function (e, t, n, i) {
    if (!e._gsap.swappedIn) {
      for (var s = c2.length, o = t.style, a = e.style, l; s--;)
        ((l = c2[s]), (o[l] = n[l]));
      ((o.position = n.position === "absolute" ? "absolute" : "relative"),
        n.display === "inline" && (o.display = "inline-block"),
        (a[Ac] = a[bc] = "auto"),
        (o.flexBasis = n.flexBasis || "auto"),
        (o.overflow = "visible"),
        (o.boxSizing = "border-box"),
        (o[jr] = h9(e, hn) + bt),
        (o[Jr] = h9(e, Ct) + bt),
        (o[wt] = a[Hn] = a[tu] = a[eu] = "0"),
        Zs(i),
        (a[jr] = a["max" + ao] = n[jr]),
        (a[Jr] = a["max" + Cc] = n[Jr]),
        (a[wt] = n[wt]),
        e.parentNode !== t &&
          (e.parentNode.insertBefore(t, e), t.appendChild(e)),
        (e._gsap.swappedIn = !0));
    }
  },
  n7 = /([A-Z])/g,
  Zs = function (e) {
    if (e) {
      var t = e.t.style,
        n = e.length,
        i = 0,
        s,
        o;
      for ((e.t._gsap || X0.core.getCache(e.t)).uncache = 1; i < n; i += 2)
        ((o = e[i + 1]),
          (s = e[i]),
          o
            ? (t[s] = o)
            : t[s] && t.removeProperty(s.replace(n7, "-$1").toLowerCase()));
    }
  },
  Qa = function (e) {
    for (var t = X1.length, n = e.style, i = [], s = 0; s < t; s++)
      i.push(X1[s], n[X1[s]]);
    return ((i.t = e), i);
  },
  i7 = function (e, t, n) {
    for (var i = [], s = e.length, o = n ? 8 : 0, a; o < s; o += 2)
      ((a = e[o]), i.push(a, a in t ? t[a] : e[o + 1]));
    return ((i.t = e.t), i);
  },
  Y1 = {
    left: 0,
    top: 0,
  },
  z3 = function (e, t, n, i, s, o, a, l, c, u, h, d, f, m) {
    (Qt(e) && (e = e(l)),
      En(e) &&
        e.substr(0, 3) === "max" &&
        (e = d + (e.charAt(4) === "=" ? V1("0" + e.substr(3), n) : 0)));
    var v = f ? f.time() : 0,
      g,
      _,
      S;
    if ((f && f.seek(0), isNaN(e) || (e = +e), Ko(e)))
      (f &&
        (e = X0.utils.mapRange(
          f.scrollTrigger.start,
          f.scrollTrigger.end,
          0,
          d,
          e,
        )),
        a && G1(a, n, i, !0));
    else {
      Qt(t) && (t = t(l));
      var E = (e || "0").split(" "),
        y,
        P,
        A,
        T;
      ((S = pn(t, l) || We),
        (y = Ii(S) || {}),
        (!y || (!y.left && !y.top)) &&
          Vn(S).display === "none" &&
          ((T = S.style.display),
          (S.style.display = "block"),
          (y = Ii(S)),
          T ? (S.style.display = T) : S.style.removeProperty("display")),
        (P = V1(E[0], y[i.d])),
        (A = V1(E[1] || "0", n)),
        (e = y[i.p] - c[i.p] - u + P + s - A),
        a && G1(a, A, i, n - A < 20 || (a._isStart && A > 20)),
        (n -= n - A));
    }
    if ((m && ((l[m] = e || -0.001), e < 0 && (e = 0)), o)) {
      var C = e + n,
        w = o._isStart;
      ((g = "scroll" + i.d2),
        G1(
          o,
          C,
          i,
          (w && C > 20) ||
            (!w && (h ? Math.max(We[g], An[g]) : o.parentNode[g]) <= C + 1),
        ),
        h &&
          ((c = Ii(a)),
          h && (o.style[i.op.p] = c[i.op.p] - i.op.m - o._offset + bt)));
    }
    return (
      f &&
        S &&
        ((g = Ii(S)),
        f.seek(d),
        (_ = Ii(S)),
        (f._caScrollDist = g[i.p] - _[i.p]),
        (e = (e / f._caScrollDist) * d)),
      f && f.seek(v),
      f ? e : Math.round(e)
    );
  },
  r7 = /(webkit|moz|length|cssText|inset)/i,
  H3 = function (e, t, n, i) {
    if (e.parentNode !== t) {
      var s = e.style,
        o,
        a;
      if (t === We) {
        ((e._stOrig = s.cssText), (a = Vn(e)));
        for (o in a)
          !+o &&
            !r7.test(o) &&
            a[o] &&
            typeof s[o] == "string" &&
            o !== "0" &&
            (s[o] = a[o]);
        ((s.top = n), (s.left = i));
      } else s.cssText = e._stOrig;
      ((X0.core.getCache(e).uncache = 1), t.appendChild(e));
    }
  },
  lu = function (e, t, n) {
    var i = t,
      s = i;
    return function (o) {
      var a = Math.round(e());
      return (
        a !== i &&
          a !== s &&
          Math.abs(a - i) > 3 &&
          Math.abs(a - s) > 3 &&
          ((o = a), n && n()),
        (s = i),
        (i = Math.round(o)),
        i
      );
    };
  },
  e1 = function (e, t, n) {
    var i = {};
    ((i[t.p] = "+=" + n), X0.set(e, i));
  },
  V3 = function (e, t) {
    var n = Mr(e, t),
      i = "_scroll" + t.p2,
      s = function o(a, l, c, u, h) {
        var d = o.tween,
          f = l.onComplete,
          m = {};
        c = c || n();
        var v = lu(n, c, function () {
          (d.kill(), (o.tween = 0));
        });
        return (
          (h = (u && h) || 0),
          (u = u || a - c),
          d && d.kill(),
          (l[i] = a),
          (l.inherit = !1),
          (l.modifiers = m),
          (m[i] = function () {
            return v(c + u * d.ratio + h * d.ratio * d.ratio);
          }),
          (l.onUpdate = function () {
            (Ee.cache++, o.tween && Fi());
          }),
          (l.onComplete = function () {
            ((o.tween = 0), f && f.call(d));
          }),
          (d = o.tween = X0.to(e, l)),
          d
        );
      };
    return (
      (e[i] = n),
      (n.wheelHandler = function () {
        return s.tween && s.tween.kill() && (s.tween = 0);
      }),
      Bt(e, "wheel", n.wheelHandler),
      ScrollTrigger.isTouch && Bt(e, "touchmove", n.wheelHandler),
      s
    );
  },
  ScrollTrigger = (function () {
    function r(t, n) {
      (Us ||
        r.register(X0) ||
        console.warn("Please gsap.registerPlugin(ScrollTrigger)"),
        s2(this),
        this.init(t, n));
    }
    var e = r.prototype;
    return (
      (e.init = function (n, i) {
        if (
          ((this.progress = this.start = 0),
          this.vars && this.kill(!0, !0),
          !qo)
        ) {
          this.update = this.refresh = this.kill = ci;
          return;
        }
        n = U3(
          En(n) || Ko(n) || n.nodeType
            ? {
                trigger: n,
              }
            : n,
          ja,
        );
        var s = n,
          o = s.onUpdate,
          a = s.toggleClass,
          l = s.id,
          c = s.onToggle,
          u = s.onRefresh,
          h = s.scrub,
          d = s.trigger,
          f = s.pin,
          m = s.pinSpacing,
          v = s.invalidateOnRefresh,
          g = s.anticipatePin,
          _ = s.onScrubComplete,
          S = s.onSnapComplete,
          E = s.once,
          y = s.snap,
          P = s.pinReparent,
          A = s.pinSpacer,
          T = s.containerAnimation,
          C = s.fastScrollEnd,
          w = s.preventOverlaps,
          M =
            n.horizontal || (n.containerAnimation && n.horizontal !== !1)
              ? hn
              : Ct,
          N = !h && h !== 0,
          F = pn(n.scroller || we),
          V = X0.core.getCache(F),
          X = ns(F),
          e0 =
            ("pinType" in n
              ? n.pinType
              : fr(F, "pinType") || (X && "fixed")) === "fixed",
          G = [n.onEnter, n.onLeave, n.onEnterBack, n.onLeaveBack],
          j = N && n.toggleActions.split(" "),
          W = "markers" in n ? n.markers : ja.markers,
          u0 = X ? 0 : parseFloat(Vn(F)["border" + M.p2 + ao]) || 0,
          U = this,
          v0 =
            n.onRefreshInit &&
            function () {
              return n.onRefreshInit(U);
            },
          I0 = $6(F, X, M),
          B0 = K6(F, X),
          t0 = 0,
          a0 = 0,
          f0 = 0,
          d0 = Mr(F, M),
          C0,
          O0,
          K0,
          ne,
          Y0,
          W0,
          B,
          Ae,
          J0,
          q,
          D0,
          re,
          k0,
          D,
          R,
          Y,
          c0,
          $,
          J,
          m0,
          g0,
          y0,
          q0,
          _0,
          T0,
          F0,
          U0,
          P0,
          se,
          z0,
          ee,
          k,
          i0,
          r0,
          o0,
          w0,
          A0,
          Q0,
          Ce;
        if (
          ((U._startClamp = U._endClamp = !1),
          (U._dir = M),
          (g *= 45),
          (U.scroller = F),
          (U.scroll = T ? T.time.bind(T) : d0),
          (ne = d0()),
          pr && d0.rec == null && (d0.rec = ne),
          (U.vars = n),
          (i = i || n.animation),
          "refreshPriority" in n &&
            ((Y8 = 1), n.refreshPriority === -9999 && (ua = U)),
          (V.tweenScroll = V.tweenScroll || {
            top: V3(F, Ct),
            left: V3(F, hn),
          }),
          (U.tweenTo = C0 = V.tweenScroll[M.p]),
          (U.scrubDuration = function (E0) {
            ((i0 = Ko(E0) && E0),
              i0
                ? k
                  ? k.duration(E0)
                  : (k = X0.to(i, {
                      ease: "expo",
                      totalProgress: "+=0",
                      inherit: !1,
                      duration: i0,
                      paused: !0,
                      onComplete: function () {
                        return _ && _(U);
                      },
                    }))
                : (k && k.progress(1).kill(), (k = 0)));
          }),
          i &&
            ((i.vars.lazy = !1),
            (i._initted && !U.isReverted) ||
              (i.vars.immediateRender !== !1 &&
                n.immediateRender !== !1 &&
                i.duration() &&
                i.render(0, !0, !0)),
            (U.animation = i.pause()),
            (i.scrollTrigger = U),
            U.scrubDuration(h),
            (z0 = 0),
            l || (l = i.vars.id)),
          y &&
            ((!kr(y) || y.push) &&
              (y = {
                snapTo: y,
              }),
            "scrollBehavior" in We.style &&
              X0.set(X ? [We, An] : F, {
                scrollBehavior: "auto",
              }),
            Ee.forEach(function (E0) {
              return (
                Qt(E0) &&
                E0.target === (X ? Xe.scrollingElement || An : F) &&
                (E0.smooth = !1)
              );
            }),
            (K0 = Qt(y.snapTo)
              ? y.snapTo
              : y.snapTo === "labels"
                ? j6(i)
                : y.snapTo === "labelsDirectional"
                  ? J6(i)
                  : y.directional !== !1
                    ? function (E0, ie) {
                        return Rc(y.snapTo)(
                          E0,
                          Zt() - a0 < 500 ? 0 : ie.direction,
                        );
                      }
                    : X0.utils.snap(y.snapTo)),
            (r0 = y.duration || {
              min: 0.1,
              max: 2,
            }),
            (r0 = kr(r0) ? sa(r0.min, r0.max) : sa(r0, r0)),
            (o0 = X0.delayedCall(y.delay || i0 / 2 || 0.1, function () {
              var E0 = d0(),
                ie = Zt() - a0 < 500,
                V0 = C0.tween;
              if (
                (ie || Math.abs(U.getVelocity()) < 10) &&
                !V0 &&
                !w9 &&
                t0 !== E0
              ) {
                var Z0 = (E0 - W0) / D,
                  ze = i && !N ? i.totalProgress() : Z0,
                  fe = ie ? 0 : ((ze - ee) / (Zt() - Yo)) * 1e3 || 0,
                  He = X0.utils.clamp(-Z0, 1 - Z0, (ds(fe / 2) * fe) / 0.185),
                  je = Z0 + (y.inertia === !1 ? 0 : He),
                  Ve,
                  Ne,
                  ce = y,
                  tt = ce.onStart,
                  ge = ce.onInterrupt,
                  ot = ce.onComplete;
                if (
                  ((Ve = K0(je, U)),
                  Ko(Ve) || (Ve = je),
                  (Ne = Math.max(0, Math.round(W0 + Ve * D))),
                  E0 <= B && E0 >= W0 && Ne !== E0)
                ) {
                  if (V0 && !V0._initted && V0.data <= ds(Ne - E0)) return;
                  (y.inertia === !1 && (He = Ve - Z0),
                    C0(
                      Ne,
                      {
                        duration: r0(
                          ds(
                            (Math.max(ds(je - ze), ds(Ve - ze)) * 0.185) /
                              fe /
                              0.05 || 0,
                          ),
                        ),
                        ease: y.ease || "power3",
                        data: ds(Ne - E0),
                        onInterrupt: function () {
                          return o0.restart(!0) && ge && hs(U, ge);
                        },
                        onComplete: function () {
                          (U.update(),
                            (t0 = d0()),
                            i &&
                              !N &&
                              (k
                                ? k.resetTo(
                                    "totalProgress",
                                    Ve,
                                    i._tTime / i._tDur,
                                  )
                                : i.progress(Ve)),
                            (z0 = ee =
                              i && !N ? i.totalProgress() : U.progress),
                            S && S(U),
                            ot && hs(U, ot));
                        },
                      },
                      E0,
                      He * D,
                      Ne - E0 - He * D,
                    ),
                    tt && hs(U, tt, C0.tween));
                }
              } else U.isActive && t0 !== E0 && o0.restart(!0);
            }).pause())),
          l && (a2[l] = U),
          (d = U.trigger = pn(d || (f !== !0 && f))),
          (Ce = d && d._gsap && d._gsap.stRevert),
          Ce && (Ce = Ce(U)),
          (f = f === !0 ? d : pn(f)),
          En(a) &&
            (a = {
              targets: d,
              className: a,
            }),
          f &&
            (m === !1 ||
              m === Hn ||
              (m =
                !m &&
                f.parentNode &&
                f.parentNode.style &&
                Vn(f.parentNode).display === "flex"
                  ? !1
                  : wt),
            (U.pin = f),
            (O0 = X0.core.getCache(f)),
            O0.spacer
              ? (R = O0.pinState)
              : (A &&
                  ((A = pn(A)),
                  A && !A.nodeType && (A = A.current || A.nativeElement),
                  (O0.spacerIsNative = !!A),
                  A && (O0.spacerState = Qa(A))),
                (O0.spacer = $ = A || Xe.createElement("div")),
                $.classList.add("pin-spacer"),
                l && $.classList.add("pin-spacer-" + l),
                (O0.pinState = R = Qa(f))),
            n.force3D !== !1 &&
              X0.set(f, {
                force3D: !0,
              }),
            (U.spacer = $ = O0.spacer),
            (se = Vn(f)),
            (_0 = se[m + M.os2]),
            (m0 = X0.getProperty(f)),
            (g0 = X0.quickSetter(f, M.a, bt)),
            K9(f, $, se),
            (c0 = Qa(f))),
          W)
        ) {
          ((re = kr(W) ? U3(W, O3) : O3),
            (q = Ja("scroller-start", l, F, M, re, 0)),
            (D0 = Ja("scroller-end", l, F, M, re, 0, q)),
            (J = q["offset" + M.op.d2]));
          var Be = pn(fr(F, "content") || F);
          ((Ae = this.markerStart = Ja("start", l, Be, M, re, J, 0, T)),
            (J0 = this.markerEnd = Ja("end", l, Be, M, re, J, 0, T)),
            T && (Q0 = X0.quickSetter([Ae, J0], M.a, bt)),
            !e0 &&
              !(_i.length && fr(F, "fixedMarkers") === !0) &&
              (Z6(X ? We : F),
              X0.set([q, D0], {
                force3D: !0,
              }),
              (F0 = X0.quickSetter(q, M.a, bt)),
              (P0 = X0.quickSetter(D0, M.a, bt))));
        }
        if (T) {
          var R0 = T.vars.onUpdate,
            H0 = T.vars.onUpdateParams;
          T.eventCallback("onUpdate", function () {
            (U.update(0, 0, 1), R0 && R0.apply(T, H0 || []));
          });
        }
        if (
          ((U.previous = function () {
            return Te[Te.indexOf(U) - 1];
          }),
          (U.next = function () {
            return Te[Te.indexOf(U) + 1];
          }),
          (U.revert = function (E0, ie) {
            if (!ie) return U.kill(!0);
            var V0 = E0 !== !1 || !U.enabled,
              Z0 = Kt;
            V0 !== U.isReverted &&
              (V0 &&
                ((w0 = Math.max(d0(), U.scroll.rec || 0)),
                (f0 = U.progress),
                (A0 = i && i.progress())),
              Ae &&
                [Ae, J0, q, D0].forEach(function (ze) {
                  return (ze.style.display = V0 ? "none" : "block");
                }),
              V0 && ((Kt = U), U.update(V0)),
              f &&
                (!P || !U.isActive) &&
                (V0 ? t7(f, $, R) : K9(f, $, Vn(f), T0)),
              V0 || U.update(V0),
              (Kt = Z0),
              (U.isReverted = V0));
          }),
          (U.refresh = function (E0, ie, V0, Z0) {
            if (!((Kt || !U.enabled) && !ie)) {
              if (f && E0 && qn) {
                Bt(r, "scrollEnd", iu);
                return;
              }
              (!un && v0 && v0(U),
                (Kt = U),
                C0.tween && !V0 && (C0.tween.kill(), (C0.tween = 0)),
                k && k.pause(),
                v &&
                  i &&
                  (i
                    .revert({
                      kill: !1,
                    })
                    .invalidate(),
                  i.getChildren
                    ? i.getChildren(!0, !0, !1).forEach(function (S0) {
                        return S0.vars.immediateRender && S0.render(0, !0, !0);
                      })
                    : i.vars.immediateRender && i.render(0, !0, !0)),
                U.isReverted || U.revert(!0, !0),
                (U._subPinOffset = !1));
              var ze = I0(),
                fe = B0(),
                He = T ? T.duration() : pi(F, M),
                je = D <= 0.01 || !D,
                Ve = 0,
                Ne = Z0 || 0,
                ce = kr(V0) ? V0.end : n.end,
                tt = n.endTrigger || d,
                ge = kr(V0)
                  ? V0.start
                  : n.start || (n.start === 0 || !d ? 0 : f ? "0 0" : "0 100%"),
                ot = (U.pinnedContainer =
                  n.pinnedContainer && pn(n.pinnedContainer, U)),
                p = (d && Math.max(0, Te.indexOf(U))) || 0,
                x = p,
                b,
                L,
                I,
                O,
                H,
                Q,
                K,
                n0,
                Z,
                s0,
                l0,
                p0,
                b0;
              for (
                W &&
                kr(V0) &&
                ((p0 = X0.getProperty(q, M.p)), (b0 = X0.getProperty(D0, M.p)));
                x-- > 0;
              )
                ((Q = Te[x]),
                  Q.end || Q.refresh(0, 1) || (Kt = U),
                  (K = Q.pin),
                  K &&
                    (K === d || K === f || K === ot) &&
                    !Q.isReverted &&
                    (s0 || (s0 = []), s0.unshift(Q), Q.revert(!0, !0)),
                  Q !== Te[x] && (p--, x--));
              for (
                Qt(ge) && (ge = ge(U)),
                  ge = L3(ge, "start", U),
                  W0 =
                    z3(
                      ge,
                      d,
                      ze,
                      M,
                      d0(),
                      Ae,
                      q,
                      U,
                      fe,
                      u0,
                      e0,
                      He,
                      T,
                      U._startClamp && "_startClamp",
                    ) || (f ? -0.001 : 0),
                  Qt(ce) && (ce = ce(U)),
                  En(ce) &&
                    !ce.indexOf("+=") &&
                    (~ce.indexOf(" ")
                      ? (ce = (En(ge) ? ge.split(" ")[0] : "") + ce)
                      : ((Ve = V1(ce.substr(2), ze)),
                        (ce = En(ge)
                          ? ge
                          : (T
                              ? X0.utils.mapRange(
                                  0,
                                  T.duration(),
                                  T.scrollTrigger.start,
                                  T.scrollTrigger.end,
                                  W0,
                                )
                              : W0) + Ve),
                        (tt = d))),
                  ce = L3(ce, "end", U),
                  B =
                    Math.max(
                      W0,
                      z3(
                        ce || (tt ? "100% 0" : He),
                        tt,
                        ze,
                        M,
                        d0() + Ve,
                        J0,
                        D0,
                        U,
                        fe,
                        u0,
                        e0,
                        He,
                        T,
                        U._endClamp && "_endClamp",
                      ),
                    ) || -0.001,
                  Ve = 0,
                  x = p;
                x--;
              )
                ((Q = Te[x] || {}),
                  (K = Q.pin),
                  K &&
                    Q.start - Q._pinPush <= W0 &&
                    !T &&
                    Q.end > 0 &&
                    ((b =
                      Q.end - (U._startClamp ? Math.max(0, Q.start) : Q.start)),
                    ((K === d && Q.start - Q._pinPush < W0) || K === ot) &&
                      isNaN(ge) &&
                      (Ve += b * (1 - Q.progress)),
                    K === f && (Ne += b)));
              if (
                ((W0 += Ve),
                (B += Ve),
                U._startClamp && (U._startClamp += Ve),
                U._endClamp &&
                  !un &&
                  ((U._endClamp = B || -0.001), (B = Math.min(B, pi(F, M)))),
                (D = B - W0 || ((W0 -= 0.01) && 0.001)),
                je &&
                  (f0 = X0.utils.clamp(0, 1, X0.utils.normalize(W0, B, w0))),
                (U._pinPush = Ne),
                Ae &&
                  Ve &&
                  ((b = {}),
                  (b[M.a] = "+=" + Ve),
                  ot && (b[M.p] = "-=" + d0()),
                  X0.set([Ae, J0], b)),
                f && !(o2 && U.end >= pi(F, M)))
              )
                ((b = Vn(f)),
                  (O = M === Ct),
                  (I = d0()),
                  (y0 = parseFloat(m0(M.a)) + Ne),
                  !He &&
                    B > 1 &&
                    ((l0 = (X ? Xe.scrollingElement || An : F).style),
                    (l0 = {
                      style: l0,
                      value: l0["overflow" + M.a.toUpperCase()],
                    }),
                    X &&
                      Vn(We)["overflow" + M.a.toUpperCase()] !== "scroll" &&
                      (l0.style["overflow" + M.a.toUpperCase()] = "scroll")),
                  K9(f, $, b),
                  (c0 = Qa(f)),
                  (L = Ii(f, !0)),
                  (n0 = e0 && Mr(F, O ? hn : Ct)()),
                  m
                    ? ((T0 = [m + M.os2, D + Ne + bt]),
                      (T0.t = $),
                      (x = m === wt ? h9(f, M) + D + Ne : 0),
                      x &&
                        (T0.push(M.d, x + bt),
                        $.style.flexBasis !== "auto" &&
                          ($.style.flexBasis = x + bt)),
                      Zs(T0),
                      ot &&
                        Te.forEach(function (S0) {
                          S0.pin === ot &&
                            S0.vars.pinSpacing !== !1 &&
                            (S0._subPinOffset = !0);
                        }),
                      e0 && d0(w0))
                    : ((x = h9(f, M)),
                      x &&
                        $.style.flexBasis !== "auto" &&
                        ($.style.flexBasis = x + bt)),
                  e0 &&
                    ((H = {
                      top: L.top + (O ? I - W0 : n0) + bt,
                      left: L.left + (O ? n0 : I - W0) + bt,
                      boxSizing: "border-box",
                      position: "fixed",
                    }),
                    (H[jr] = H["max" + ao] = Math.ceil(L.width) + bt),
                    (H[Jr] = H["max" + Cc] = Math.ceil(L.height) + bt),
                    (H[Hn] =
                      H[Hn + la] =
                      H[Hn + oa] =
                      H[Hn + ca] =
                      H[Hn + aa] =
                        "0"),
                    (H[wt] = b[wt]),
                    (H[wt + la] = b[wt + la]),
                    (H[wt + oa] = b[wt + oa]),
                    (H[wt + ca] = b[wt + ca]),
                    (H[wt + aa] = b[wt + aa]),
                    (Y = i7(R, H, P)),
                    un && d0(0)),
                  i
                    ? ((Z = i._initted),
                      X9(1),
                      i.render(i.duration(), !0, !0),
                      (q0 = m0(M.a) - y0 + D + Ne),
                      (U0 = Math.abs(D - q0) > 1),
                      e0 && U0 && Y.splice(Y.length - 2, 2),
                      i.render(0, !0, !0),
                      Z || i.invalidate(!0),
                      i.parent || i.totalTime(i.totalTime()),
                      X9(0))
                    : (q0 = D),
                  l0 &&
                    (l0.value
                      ? (l0.style["overflow" + M.a.toUpperCase()] = l0.value)
                      : l0.style.removeProperty("overflow-" + M.a)));
              else if (d && d0() && !T)
                for (L = d.parentNode; L && L !== We;)
                  (L._pinOffset && ((W0 -= L._pinOffset), (B -= L._pinOffset)),
                    (L = L.parentNode));
              (s0 &&
                s0.forEach(function (S0) {
                  return S0.revert(!1, !0);
                }),
                (U.start = W0),
                (U.end = B),
                (ne = Y0 = un ? w0 : d0()),
                !T && !un && !pr && (ne < w0 && d0(w0), (U.scroll.rec = 0)),
                U.revert(!1, !0),
                (a0 = Zt()),
                o0 && ((t0 = -1), o0.restart(!0)),
                (Kt = 0),
                i &&
                  N &&
                  (i._initted || A0) &&
                  i.progress() !== A0 &&
                  i.progress(A0 || 0, !0).render(i.time(), !0, !0),
                (je || f0 !== U.progress || T || v || (i && !i._initted)) &&
                  (i &&
                    !N &&
                    (i._initted || f0 || i.vars.immediateRender !== !1) &&
                    i.totalProgress(
                      T && W0 < -0.001 && !f0
                        ? X0.utils.normalize(W0, B, 0)
                        : f0,
                      !0,
                    ),
                  (U.progress = je || (ne - W0) / D === f0 ? 0 : f0)),
                f && m && ($._pinOffset = Math.round(U.progress * q0)),
                k && k.invalidate(),
                isNaN(p0) ||
                  ((p0 -= X0.getProperty(q, M.p)),
                  (b0 -= X0.getProperty(D0, M.p)),
                  e1(q, M, p0),
                  e1(Ae, M, p0 - (Z0 || 0)),
                  e1(D0, M, b0),
                  e1(J0, M, b0 - (Z0 || 0))),
                je && !un && U.update(),
                u && !un && !k0 && ((k0 = !0), u(U), (k0 = !1)));
            }
          }),
          (U.getVelocity = function () {
            return ((d0() - Y0) / (Zt() - Yo)) * 1e3 || 0;
          }),
          (U.endAnimation = function () {
            (Lo(U.callbackAnimation),
              i &&
                (k
                  ? k.progress(1)
                  : i.paused()
                    ? N || Lo(i, U.direction < 0, 1)
                    : Lo(i, i.reversed())));
          }),
          (U.labelToScroll = function (E0) {
            return (
              (i &&
                i.labels &&
                (W0 || U.refresh() || W0) +
                  (i.labels[E0] / i.duration()) * D) ||
              0
            );
          }),
          (U.getTrailing = function (E0) {
            var ie = Te.indexOf(U),
              V0 =
                U.direction > 0 ? Te.slice(0, ie).reverse() : Te.slice(ie + 1);
            return (
              En(E0)
                ? V0.filter(function (Z0) {
                    return Z0.vars.preventOverlaps === E0;
                  })
                : V0
            ).filter(function (Z0) {
              return U.direction > 0 ? Z0.end <= W0 : Z0.start >= B;
            });
          }),
          (U.update = function (E0, ie, V0) {
            if (!(T && !V0 && !E0)) {
              var Z0 = un === !0 ? w0 : U.scroll(),
                ze = E0 ? 0 : (Z0 - W0) / D,
                fe = ze < 0 ? 0 : ze > 1 ? 1 : ze || 0,
                He = U.progress,
                je,
                Ve,
                Ne,
                ce,
                tt,
                ge,
                ot,
                p;
              if (
                (ie &&
                  ((Y0 = ne),
                  (ne = T ? d0() : Z0),
                  y && ((ee = z0), (z0 = i && !N ? i.totalProgress() : fe))),
                g &&
                  f &&
                  !Kt &&
                  !qa &&
                  qn &&
                  (!fe && W0 < Z0 + ((Z0 - Y0) / (Zt() - Yo)) * g
                    ? (fe = 1e-4)
                    : fe === 1 &&
                      B > Z0 + ((Z0 - Y0) / (Zt() - Yo)) * g &&
                      (fe = 0.9999)),
                fe !== He && U.enabled)
              ) {
                if (
                  ((je = U.isActive = !!fe && fe < 1),
                  (Ve = !!He && He < 1),
                  (ge = je !== Ve),
                  (tt = ge || !!fe != !!He),
                  (U.direction = fe > He ? 1 : -1),
                  (U.progress = fe),
                  tt &&
                    !Kt &&
                    ((Ne = fe && !He ? 0 : fe === 1 ? 1 : He === 1 ? 2 : 3),
                    N &&
                      ((ce =
                        (!ge && j[Ne + 1] !== "none" && j[Ne + 1]) || j[Ne]),
                      (p =
                        i &&
                        (ce === "complete" || ce === "reset" || ce in i)))),
                  w &&
                    (ge || p) &&
                    (p || h || !i) &&
                    (Qt(w)
                      ? w(U)
                      : U.getTrailing(w).forEach(function (I) {
                          return I.endAnimation();
                        })),
                  N ||
                    (k && !Kt && !qa
                      ? (k._dp._time - k._start !== k._time &&
                          k.render(k._dp._time - k._start),
                        k.resetTo
                          ? k.resetTo("totalProgress", fe, i._tTime / i._tDur)
                          : ((k.vars.totalProgress = fe),
                            k.invalidate().restart()))
                      : i && i.totalProgress(fe, !!(Kt && (a0 || E0)))),
                  f)
                ) {
                  if ((E0 && m && ($.style[m + M.os2] = _0), !e0))
                    g0($o(y0 + q0 * fe));
                  else if (tt) {
                    if (
                      ((ot =
                        !E0 && fe > He && B + 1 > Z0 && Z0 + 1 >= pi(F, M)),
                      P)
                    )
                      if (!E0 && (je || ot)) {
                        var x = Ii(f, !0),
                          b = Z0 - W0;
                        H3(
                          f,
                          We,
                          x.top + (M === Ct ? b : 0) + bt,
                          x.left + (M === Ct ? 0 : b) + bt,
                        );
                      } else H3(f, $);
                    (Zs(je || ot ? Y : c0),
                      (U0 && fe < 1 && je) ||
                        g0(y0 + (fe === 1 && !ot ? q0 : 0)));
                  }
                }
                (y && !C0.tween && !Kt && !qa && o0.restart(!0),
                  a &&
                    (ge || (E && fe && (fe < 1 || !Y9))) &&
                    Ea(a.targets).forEach(function (I) {
                      return I.classList[je || E ? "add" : "remove"](
                        a.className,
                      );
                    }),
                  o && !N && !E0 && o(U),
                  tt && !Kt
                    ? (N &&
                        (p &&
                          (ce === "complete"
                            ? i.pause().totalProgress(1)
                            : ce === "reset"
                              ? i.restart(!0).pause()
                              : ce === "restart"
                                ? i.restart(!0)
                                : i[ce]()),
                        o && o(U)),
                      (ge || !Y9) &&
                        (c && ge && hs(U, c),
                        G[Ne] && hs(U, G[Ne]),
                        E && (fe === 1 ? U.kill(!1, 1) : (G[Ne] = 0)),
                        ge || ((Ne = fe === 1 ? 1 : 3), G[Ne] && hs(U, G[Ne]))),
                      C &&
                        !je &&
                        Math.abs(U.getVelocity()) > (Ko(C) ? C : 2500) &&
                        (Lo(U.callbackAnimation),
                        k
                          ? k.progress(1)
                          : Lo(i, ce === "reverse" ? 1 : !fe, 1)))
                    : N && o && !Kt && o(U));
              }
              if (P0) {
                var L = T ? (Z0 / T.duration()) * (T._caScrollDist || 0) : Z0;
                (F0(L + (q._isFlipped ? 1 : 0)), P0(L));
              }
              Q0 && Q0((-Z0 / T.duration()) * (T._caScrollDist || 0));
            }
          }),
          (U.enable = function (E0, ie) {
            U.enabled ||
              ((U.enabled = !0),
              Bt(F, "resize", Zo),
              X || Bt(F, "scroll", fs),
              v0 && Bt(r, "refreshInit", v0),
              E0 !== !1 && ((U.progress = f0 = 0), (ne = Y0 = t0 = d0())),
              ie !== !1 && U.refresh());
          }),
          (U.getTween = function (E0) {
            return E0 && C0 ? C0.tween : k;
          }),
          (U.setPositions = function (E0, ie, V0, Z0) {
            if (T) {
              var ze = T.scrollTrigger,
                fe = T.duration(),
                He = ze.end - ze.start;
              ((E0 = ze.start + (He * E0) / fe),
                (ie = ze.start + (He * ie) / fe));
            }
            (U.refresh(
              !1,
              !1,
              {
                start: I3(E0, V0 && !!U._startClamp),
                end: I3(ie, V0 && !!U._endClamp),
              },
              Z0,
            ),
              U.update());
          }),
          (U.adjustPinSpacing = function (E0) {
            if (T0 && E0) {
              var ie = T0.indexOf(M.d) + 1;
              ((T0[ie] = parseFloat(T0[ie]) + E0 + bt),
                (T0[1] = parseFloat(T0[1]) + E0 + bt),
                Zs(T0));
            }
          }),
          (U.disable = function (E0, ie) {
            if (
              (E0 !== !1 && U.revert(!0, !0),
              U.enabled &&
                ((U.enabled = U.isActive = !1),
                ie || (k && k.pause()),
                (w0 = 0),
                O0 && (O0.uncache = 1),
                v0 && kt(r, "refreshInit", v0),
                o0 &&
                  (o0.pause(), C0.tween && C0.tween.kill() && (C0.tween = 0)),
                !X))
            ) {
              for (var V0 = Te.length; V0--;)
                if (Te[V0].scroller === F && Te[V0] !== U) return;
              (kt(F, "resize", Zo), X || kt(F, "scroll", fs));
            }
          }),
          (U.kill = function (E0, ie) {
            (U.disable(E0, ie), k && !ie && k.kill(), l && delete a2[l]);
            var V0 = Te.indexOf(U);
            (V0 >= 0 && Te.splice(V0, 1),
              V0 === cn && W1 > 0 && cn--,
              (V0 = 0),
              Te.forEach(function (Z0) {
                return Z0.scroller === U.scroller && (V0 = 1);
              }),
              V0 || un || pr || (U.scroll.rec = 0),
              i &&
                ((i.scrollTrigger = null),
                E0 &&
                  i.revert({
                    kill: !1,
                  }),
                ie || i.kill()),
              Ae &&
                [Ae, J0, q, D0].forEach(function (Z0) {
                  return Z0.parentNode && Z0.parentNode.removeChild(Z0);
                }),
              ua === U && (ua = 0),
              f &&
                (O0 && (O0.uncache = 1),
                (V0 = 0),
                Te.forEach(function (Z0) {
                  return Z0.pin === f && V0++;
                }),
                V0 || (O0.spacer = 0)),
              n.onKill && n.onKill(U));
          }),
          Te.push(U),
          U.enable(!1, !1),
          Ce && Ce(U),
          i && i.add && !D)
        ) {
          var le = U.update;
          ((U.update = function () {
            ((U.update = le), Ee.cache++, W0 || B || U.refresh());
          }),
            X0.delayedCall(0.01, U.update),
            (D = 0.01),
            (W0 = B = 0));
        } else U.refresh();
        f && e7();
      }),
      (r.register = function (n) {
        return (
          Us ||
            ((X0 = n || j8()),
            Z8() && window.document && r.enable(),
            (Us = qo)),
          Us
        );
      }),
      (r.defaults = function (n) {
        if (n) for (var i in n) ja[i] = n[i];
        return ja;
      }),
      (r.disable = function (n, i) {
        ((qo = 0),
          Te.forEach(function (o) {
            return o[i ? "kill" : "disable"](n);
          }),
          kt(we, "wheel", fs),
          kt(Xe, "scroll", fs),
          clearInterval(Ya),
          kt(Xe, "touchcancel", ci),
          kt(We, "touchstart", ci),
          Ka(kt, Xe, "pointerdown,touchstart,mousedown", D3),
          Ka(kt, Xe, "pointerup,touchend,mouseup", N3),
          u9.kill(),
          $a(kt));
        for (var s = 0; s < Ee.length; s += 3)
          (Za(kt, Ee[s], Ee[s + 1]), Za(kt, Ee[s], Ee[s + 2]));
      }),
      (r.enable = function () {
        if (
          ((we = window),
          (Xe = document),
          (An = Xe.documentElement),
          (We = Xe.body),
          X0)
        ) {
          if (
            ((Ea = X0.utils.toArray),
            (sa = X0.utils.clamp),
            (s2 = X0.core.context || ci),
            (X9 = X0.core.suppressOverwrites || ci),
            (wc = we.history.scrollRestoration || "auto"),
            (l2 = we.pageYOffset || 0),
            X0.core.globals("ScrollTrigger", r),
            We)
          ) {
            ((qo = 1),
              (Ks = document.createElement("div")),
              (Ks.style.height = "100vh"),
              (Ks.style.position = "absolute"),
              au(),
              q6(),
              Mt.register(X0),
              (r.isTouch = Mt.isTouch),
              (ir =
                Mt.isTouch &&
                /(iPad|iPhone|iPod|Mac)/g.test(navigator.userAgent)),
              (r2 = Mt.isTouch === 1),
              Bt(we, "wheel", fs),
              (Tc = [we, Xe, An, We]),
              X0.matchMedia
                ? ((r.matchMedia = function (u) {
                    var h = X0.matchMedia(),
                      d;
                    for (d in u) h.add(d, u[d]);
                    return h;
                  }),
                  X0.addEventListener("matchMediaInit", function () {
                    (su(), Pc());
                  }),
                  X0.addEventListener("matchMediaRevert", function () {
                    return ru();
                  }),
                  X0.addEventListener("matchMedia", function () {
                    (Wr(0, 1), rs("matchMedia"));
                  }),
                  X0.matchMedia().add("(orientation: portrait)", function () {
                    return ($9(), $9);
                  }))
                : console.warn("Requires GSAP 3.11.0 or later"),
              $9(),
              Bt(Xe, "scroll", fs));
            var n = We.hasAttribute("style"),
              i = We.style,
              s = i.borderTopStyle,
              o = X0.core.Animation.prototype,
              a,
              l;
            for (
              o.revert ||
                Object.defineProperty(o, "revert", {
                  value: function () {
                    return this.time(-0.01, !0);
                  },
                }),
                i.borderTopStyle = "solid",
                a = Ii(We),
                Ct.m = Math.round(a.top + Ct.sc()) || 0,
                hn.m = Math.round(a.left + hn.sc()) || 0,
                s
                  ? (i.borderTopStyle = s)
                  : i.removeProperty("border-top-style"),
                n ||
                  (We.setAttribute("style", ""), We.removeAttribute("style")),
                Ya = setInterval(F3, 250),
                X0.delayedCall(0.5, function () {
                  return (qa = 0);
                }),
                Bt(Xe, "touchcancel", ci),
                Bt(We, "touchstart", ci),
                Ka(Bt, Xe, "pointerdown,touchstart,mousedown", D3),
                Ka(Bt, Xe, "pointerup,touchend,mouseup", N3),
                i2 = X0.utils.checkPrefix("transform"),
                X1.push(i2),
                Us = Zt(),
                u9 = X0.delayedCall(0.2, Wr).pause(),
                Os = [
                  Xe,
                  "visibilitychange",
                  function () {
                    var u = we.innerWidth,
                      h = we.innerHeight;
                    Xe.hidden
                      ? ((R3 = u), (P3 = h))
                      : (R3 !== u || P3 !== h) && Zo();
                  },
                  Xe,
                  "DOMContentLoaded",
                  Wr,
                  we,
                  "load",
                  Wr,
                  we,
                  "resize",
                  Zo,
                ],
                $a(Bt),
                Te.forEach(function (u) {
                  return u.enable(0, 1);
                }),
                l = 0;
              l < Ee.length;
              l += 3
            )
              (Za(kt, Ee[l], Ee[l + 1]), Za(kt, Ee[l], Ee[l + 2]));
          } else if (Xe) {
            var c = function u() {
              (r.enable(), Xe.removeEventListener("DOMContentLoaded", u));
            };
            Xe.addEventListener("DOMContentLoaded", c);
          }
        }
      }),
      (r.config = function (n) {
        "limitCallbacks" in n && (Y9 = !!n.limitCallbacks);
        var i = n.syncInterval;
        ((i && clearInterval(Ya)) || ((Ya = i) && setInterval(F3, i)),
          "ignoreMobileResize" in n &&
            (r2 = r.isTouch === 1 && n.ignoreMobileResize),
          "autoRefreshEvents" in n &&
            ($a(kt) || $a(Bt, n.autoRefreshEvents || "none"),
            (q8 = (n.autoRefreshEvents + "").indexOf("resize") === -1)));
      }),
      (r.scrollerProxy = function (n, i) {
        var s = pn(n),
          o = Ee.indexOf(s),
          a = ns(s);
        (~o && Ee.splice(o, a ? 6 : 2),
          i && (a ? _i.unshift(we, i, We, i, An, i) : _i.unshift(s, i)));
      }),
      (r.clearMatchMedia = function (n) {
        Te.forEach(function (i) {
          return i._ctx && i._ctx.query === n && i._ctx.kill(!0, !0);
        });
      }),
      (r.isInViewport = function (n, i, s) {
        var o = (En(n) ? pn(n) : n).getBoundingClientRect(),
          a = o[s ? jr : Jr] * i || 0;
        return s
          ? o.right - a > 0 && o.left + a < we.innerWidth
          : o.bottom - a > 0 && o.top + a < we.innerHeight;
      }),
      (r.positionInViewport = function (n, i, s) {
        En(n) && (n = pn(n));
        var o = n.getBoundingClientRect(),
          a = o[s ? jr : Jr],
          l =
            i == null
              ? a / 2
              : i in d9
                ? d9[i] * a
                : ~i.indexOf("%")
                  ? (parseFloat(i) * a) / 100
                  : parseFloat(i) || 0;
        return s ? (o.left + l) / we.innerWidth : (o.top + l) / we.innerHeight;
      }),
      (r.killAll = function (n) {
        if (
          (Te.slice(0).forEach(function (s) {
            return s.vars.id !== "ScrollSmoother" && s.kill();
          }),
          n !== !0)
        ) {
          var i = is.killAll || [];
          ((is = {}),
            i.forEach(function (s) {
              return s();
            }));
        }
      }),
      r
    );
  })();
ScrollTrigger.version = "3.15.1";
ScrollTrigger.saveStyles = function (r) {
  return r
    ? Ea(r).forEach(function (e) {
        if (e && e.style) {
          var t = wn.indexOf(e);
          (t >= 0 && wn.splice(t, 5),
            wn.push(
              e,
              e.style.cssText,
              e.getBBox && e.getAttribute("transform"),
              X0.core.getCache(e),
              s2(),
            ));
        }
      })
    : wn;
};
ScrollTrigger.revert = function (r, e) {
  return Pc(!r, e);
};
ScrollTrigger.create = function (r, e) {
  return new ScrollTrigger(r, e);
};
ScrollTrigger.refresh = function (r) {
  return r ? Zo(!0) : (Us || ScrollTrigger.register()) && Wr(!0);
};
ScrollTrigger.update = function (r) {
  return ++Ee.cache && Fi(r === !0 ? 2 : 0);
};
ScrollTrigger.clearScrollMemory = ou;
ScrollTrigger.maxScroll = function (r, e) {
  return pi(r, e ? hn : Ct);
};
ScrollTrigger.getScrollFunc = function (r, e) {
  return Mr(pn(r), e ? hn : Ct);
};
ScrollTrigger.getById = function (r) {
  return a2[r];
};
ScrollTrigger.getAll = function () {
  return Te.filter(function (r) {
    return r.vars.id !== "ScrollSmoother";
  });
};
ScrollTrigger.isScrolling = function () {
  return !!qn;
};
ScrollTrigger.snapDirectional = Rc;
ScrollTrigger.addEventListener = function (r, e) {
  var t = is[r] || (is[r] = []);
  ~t.indexOf(e) || t.push(e);
};
ScrollTrigger.removeEventListener = function (r, e) {
  var t = is[r],
    n = t && t.indexOf(e);
  n >= 0 && t.splice(n, 1);
};
ScrollTrigger.batch = function (r, e) {
  var t = [],
    n = {},
    i = e.interval || 0.016,
    s = e.batchMax || 1e9,
    o = function (c, u) {
      var h = [],
        d = [],
        f = X0.delayedCall(i, function () {
          (u(h, d), (h = []), (d = []));
        }).pause();
      return function (m) {
        (h.length || f.restart(!0),
          h.push(m.trigger),
          d.push(m),
          s <= h.length && f.progress(1));
      };
    },
    a;
  for (a in e)
    n[a] =
      a.substr(0, 2) === "on" && Qt(e[a]) && a !== "onRefreshInit"
        ? o(a, e[a])
        : e[a];
  return (
    Qt(s) &&
      ((s = s()),
      Bt(ScrollTrigger, "refresh", function () {
        return (s = e.batchMax());
      })),
    Ea(r).forEach(function (l) {
      var c = {};
      for (a in n) c[a] = n[a];
      ((c.trigger = l), t.push(ScrollTrigger.create(c)));
    }),
    t
  );
};
var G3 = function (e, t, n, i) {
    return (
      t > i ? e(i) : t < 0 && e(0),
      n > i ? (i - t) / (n - t) : n < 0 ? t / (t - n) : 1
    );
  },
  Z9 = function r(e, t) {
    (t === !0
      ? e.style.removeProperty("touch-action")
      : (e.style.touchAction =
          t === !0
            ? "auto"
            : t
              ? "pan-" + t + (Mt.isTouch ? " pinch-zoom" : "")
              : "none"),
      e === An && r(We, t));
  },
  t1 = {
    auto: 1,
    scroll: 1,
  },
  s7 = function (e) {
    var t = e.event,
      n = e.target,
      i = e.axis,
      s = (t.changedTouches ? t.changedTouches[0] : t).target,
      o = s._gsap || X0.core.getCache(s),
      a = Zt(),
      l;
    if (!o._isScrollT || a - o._isScrollT > 2e3) {
      for (
        ;
        s &&
        s !== We &&
        ((s.scrollHeight <= s.clientHeight && s.scrollWidth <= s.clientWidth) ||
          !(t1[(l = Vn(s)).overflowY] || t1[l.overflowX]));
      )
        s = s.parentNode;
      ((o._isScroll =
        s &&
        s !== n &&
        !ns(s) &&
        (t1[(l = Vn(s)).overflowY] || t1[l.overflowX])),
        (o._isScrollT = a));
    }
    (o._isScroll || i === "x") && (t.stopPropagation(), (t._gsapAllow = !0));
  },
  cu = function (e, t, n, i) {
    return Mt.create({
      target: e,
      capture: !0,
      debounce: !1,
      lockAxis: !0,
      type: t,
      onWheel: (i = i && s7),
      onPress: i,
      onDrag: i,
      onScroll: i,
      onEnable: function () {
        return n && Bt(Xe, Mt.eventTypes[0], X3, !1, !0);
      },
      onDisable: function () {
        return kt(Xe, Mt.eventTypes[0], X3, !0);
      },
    });
  },
  o7 = /(input|label|select|textarea)/i,
  W3,
  X3 = function (e) {
    var t = o7.test(e.target.tagName);
    (t || W3) && ((e._gsapAllow = !0), (W3 = t));
  },
  a7 = function (e) {
    (kr(e) || (e = {}),
      (e.preventDefault = e.isNormalizer = e.allowClicks = !0),
      e.type || (e.type = "wheel,touch"),
      (e.debounce = !!e.debounce),
      (e.id = e.id || "normalizer"));
    var t = e,
      n = t.normalizeScrollX,
      i = t.momentum,
      s = t.allowNestedScroll,
      o = t.onRelease,
      a,
      l,
      c = pn(e.target) || An,
      u = X0.core.globals().ScrollSmoother,
      h = u && u.get(),
      d =
        ir &&
        ((e.content && pn(e.content)) ||
          (h && e.content !== !1 && !h.smooth() && h.content())),
      f = Mr(c, Ct),
      m = Mr(c, hn),
      v = 1,
      g =
        (Mt.isTouch && we.visualViewport
          ? we.visualViewport.scale * we.visualViewport.width
          : we.outerWidth) / we.innerWidth,
      _ = 0,
      S = Qt(i)
        ? function () {
            return i(a);
          }
        : function () {
            return i || 2.8;
          },
      E,
      y,
      P = cu(c, e.type, !0, s),
      A = function () {
        return (y = !1);
      },
      T = ci,
      C = ci,
      w = function () {
        ((l = pi(c, Ct)),
          (C = sa(ir ? 1 : 0, l)),
          n && (T = sa(0, pi(c, hn))),
          (E = Qr));
      },
      M = function () {
        ((d._gsap.y = $o(parseFloat(d._gsap.y) + f.offset) + "px"),
          (d.style.transform =
            "matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, " +
            parseFloat(d._gsap.y) +
            ", 0, 1)"),
          (f.offset = f.cacheID = 0));
      },
      N = function () {
        if (y) {
          requestAnimationFrame(A);
          var W = $o(a.deltaY / 2),
            u0 = C(f.v - W);
          if (d && u0 !== f.v + f.offset) {
            f.offset = u0 - f.v;
            var U = $o((parseFloat(d && d._gsap.y) || 0) - f.offset);
            ((d.style.transform =
              "matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, " +
              U +
              ", 0, 1)"),
              (d._gsap.y = U + "px"),
              (f.cacheID = Ee.cache),
              Fi());
          }
          return !0;
        }
        (f.offset && M(), (y = !0));
      },
      F,
      V,
      X,
      e0,
      G = function () {
        (w(),
          F.isActive() &&
            F.vars.scrollY > l &&
            (f() > l ? F.progress(1) && f(l) : F.resetTo("scrollY", l)));
      };
    return (
      d &&
        X0.set(d, {
          y: "+=0",
        }),
      (e.ignoreCheck = function (j) {
        return (
          (ir && j.type === "touchmove" && N()) ||
          (v > 1.05 && j.type !== "touchstart") ||
          a.isGesturing ||
          (j.touches && j.touches.length > 1)
        );
      }),
      (e.onPress = function () {
        y = !1;
        var j = v;
        ((v = $o(((we.visualViewport && we.visualViewport.scale) || 1) / g)),
          F.pause(),
          j !== v && Z9(c, v > 1.01 ? !0 : n ? !1 : "x"),
          (V = m()),
          (X = f()),
          w(),
          (E = Qr));
      }),
      (e.onRelease = e.onGestureStart =
        function (j, W) {
          if ((f.offset && M(), !W)) e0.restart(!0);
          else {
            Ee.cache++;
            var u0 = S(),
              U,
              v0;
            (n &&
              ((U = m()),
              (v0 = U + (u0 * 0.05 * -j.velocityX) / 0.227),
              (u0 *= G3(m, U, v0, pi(c, hn))),
              (F.vars.scrollX = T(v0))),
              (U = f()),
              (v0 = U + (u0 * 0.05 * -j.velocityY) / 0.227),
              (u0 *= G3(f, U, v0, pi(c, Ct))),
              (F.vars.scrollY = C(v0)),
              F.invalidate().duration(u0).play(0.01),
              ((ir && F.vars.scrollY >= l) || U >= l - 1) &&
                X0.to(
                  {},
                  {
                    onUpdate: G,
                    duration: u0,
                  },
                ));
          }
          o && o(j);
        }),
      (e.onWheel = function () {
        (F._ts && F.pause(), Zt() - _ > 1e3 && ((E = 0), (_ = Zt())));
      }),
      (e.onChange = function (j, W, u0, U, v0) {
        if (
          (Qr !== E && w(),
          W && n && m(T(U[2] === W ? V + (j.startX - j.x) : m() + W - U[1])),
          u0)
        ) {
          f.offset && M();
          var I0 = v0[2] === u0,
            B0 = I0 ? X + j.startY - j.y : f() + u0 - v0[1],
            t0 = C(B0);
          (I0 && B0 !== t0 && (X += t0 - B0), f(t0));
        }
        (u0 || W) && Fi();
      }),
      (e.onEnable = function () {
        (Z9(c, n ? !1 : "x"),
          ScrollTrigger.addEventListener("refresh", G),
          Bt(we, "resize", G),
          f.smooth &&
            ((f.target.style.scrollBehavior = "auto"),
            (f.smooth = m.smooth = !1)),
          P.enable());
      }),
      (e.onDisable = function () {
        (Z9(c, !0),
          kt(we, "resize", G),
          ScrollTrigger.removeEventListener("refresh", G),
          P.kill());
      }),
      (e.lockAxis = e.lockAxis !== !1),
      (a = new Mt(e)),
      (a.iOS = ir),
      ir && !f() && f(1),
      ir && X0.ticker.add(ci),
      (e0 = a._dc),
      (F = X0.to(a, {
        ease: "power4",
        paused: !0,
        inherit: !1,
        scrollX: n ? "+=0.1" : "+=0",
        scrollY: "+=0.1",
        modifiers: {
          scrollY: lu(f, f(), function () {
            return F.pause();
          }),
        },
        onUpdate: Fi,
        onComplete: e0.vars.onComplete,
      })),
      a
    );
  };
ScrollTrigger.sort = function (r) {
  if (Qt(r)) return Te.sort(r);
  var e = we.pageYOffset || 0;
  return (
    ScrollTrigger.getAll().forEach(function (t) {
      return (t._sortY = t.trigger
        ? e + t.trigger.getBoundingClientRect().top
        : t.start + we.innerHeight);
    }),
    Te.sort(
      r ||
        function (t, n) {
          return (
            (t.vars.refreshPriority || 0) * -1e6 +
            (t.vars.containerAnimation ? 1e6 : t._sortY) -
            ((n.vars.containerAnimation ? 1e6 : n._sortY) +
              (n.vars.refreshPriority || 0) * -1e6)
          );
        },
    )
  );
};
ScrollTrigger.observe = function (r) {
  return new Mt(r);
};
ScrollTrigger.normalizeScroll = function (r) {
  if (typeof r > "u") return ln;
  if (r === !0 && ln) return ln.enable();
  if (r === !1) {
    (ln && ln.kill(), (ln = r));
    return;
  }
  var e = r instanceof Mt ? r : a7(r);
  return (
    ln && ln.target === e.target && ln.kill(),
    ns(e.target) && (ln = e),
    e
  );
};
ScrollTrigger.core = {
  _getVelocityProp: n2,
  _inputObserver: cu,
  _scrollers: Ee,
  _proxies: _i,
  bridge: {
    ss: function () {
      (qn || rs("scrollStart"), (qn = Zt()));
    },
    ref: function () {
      return Kt;
    },
  },
};
j8() && X0.registerPlugin(ScrollTrigger);
var Y3 = "1.3.27";
function uu(r, e, t) {
  return Math.max(r, Math.min(e, t));
}
function l7(r, e, t) {
  return (1 - t) * r + t * e;
}
function c7(r, e, t, n) {
  return l7(r, e, 1 - Math.exp(-t * n));
}
function u7(r, e) {
  return ((r % e) + e) % e;
}
var h7 = class {
  constructor() {
    $0(this, "isRunning", !1);
    $0(this, "value", 0);
    $0(this, "from", 0);
    $0(this, "to", 0);
    $0(this, "currentTime", 0);
    $0(this, "lerp");
    $0(this, "duration");
    $0(this, "easing");
    $0(this, "onUpdate");
  }
  advance(r) {
    var t;
    if (!this.isRunning) return;
    let e = !1;
    if (this.duration && this.easing) {
      this.currentTime += r;
      const n = uu(0, this.currentTime / this.duration, 1);
      e = n >= 1;
      const i = e ? 1 : this.easing(n);
      this.value = this.from + (this.to - this.from) * i;
    } else
      this.lerp
        ? ((this.value = c7(this.value, this.to, this.lerp * 60, r)),
          Math.round(this.value) === Math.round(this.to) &&
            ((this.value = this.to), (e = !0)))
        : ((this.value = this.to), (e = !0));
    (e && this.stop(),
      (t = this.onUpdate) == null || t.call(this, this.value, e));
  }
  stop() {
    this.isRunning = !1;
  }
  fromTo(r, e, { lerp: t, duration: n, easing: i, onStart: s, onUpdate: o }) {
    ((this.from = this.value = r),
      (this.to = e),
      (this.lerp = t),
      (this.duration = n),
      (this.easing = i),
      (this.currentTime = 0),
      (this.isRunning = !0),
      s == null || s(),
      (this.onUpdate = o));
  }
};
function d7(r, e) {
  let t;
  return function (...n) {
    (clearTimeout(t),
      (t = setTimeout(() => {
        ((t = void 0), r.apply(this, n));
      }, e)));
  };
}
var f7 = class {
    constructor(r, e, { autoResize: t = !0, debounce: n = 250 } = {}) {
      $0(this, "width", 0);
      $0(this, "height", 0);
      $0(this, "scrollHeight", 0);
      $0(this, "scrollWidth", 0);
      $0(this, "debouncedResize");
      $0(this, "wrapperResizeObserver");
      $0(this, "contentResizeObserver");
      $0(this, "resize", () => {
        (this.onWrapperResize(), this.onContentResize());
      });
      $0(this, "onWrapperResize", () => {
        this.wrapper instanceof Window
          ? ((this.width = window.innerWidth),
            (this.height = window.innerHeight))
          : ((this.width = this.wrapper.clientWidth),
            (this.height = this.wrapper.clientHeight));
      });
      $0(this, "onContentResize", () => {
        this.wrapper instanceof Window
          ? ((this.scrollHeight = this.content.scrollHeight),
            (this.scrollWidth = this.content.scrollWidth))
          : ((this.scrollHeight = this.wrapper.scrollHeight),
            (this.scrollWidth = this.wrapper.scrollWidth));
      });
      ((this.wrapper = r),
        (this.content = e),
        t &&
          ((this.debouncedResize = d7(this.resize, n)),
          this.wrapper instanceof Window
            ? window.addEventListener("resize", this.debouncedResize)
            : ((this.wrapperResizeObserver = new ResizeObserver(
                this.debouncedResize,
              )),
              this.wrapperResizeObserver.observe(this.wrapper)),
          (this.contentResizeObserver = new ResizeObserver(
            this.debouncedResize,
          )),
          this.contentResizeObserver.observe(this.content)),
        this.resize());
    }
    destroy() {
      var r, e;
      ((r = this.wrapperResizeObserver) == null || r.disconnect(),
        (e = this.contentResizeObserver) == null || e.disconnect(),
        this.wrapper === window &&
          this.debouncedResize &&
          window.removeEventListener("resize", this.debouncedResize));
    }
    get limit() {
      return {
        x: this.scrollWidth - this.width,
        y: this.scrollHeight - this.height,
      };
    }
  },
  hu = class {
    constructor() {
      $0(this, "events", {});
    }
    emit(r, ...e) {
      var n;
      const t = this.events[r] || [];
      for (let i = 0, s = t.length; i < s; i++)
        (n = t[i]) == null || n.call(t, ...e);
    }
    on(r, e) {
      return (
        this.events[r] ? this.events[r].push(e) : (this.events[r] = [e]),
        () => {
          var t;
          this.events[r] =
            (t = this.events[r]) == null ? void 0 : t.filter((n) => e !== n);
        }
      );
    }
    off(r, e) {
      var t;
      this.events[r] =
        (t = this.events[r]) == null ? void 0 : t.filter((n) => e !== n);
    }
    destroy() {
      this.events = {};
    }
  };
const p7 = 100 / 6,
  $i = {
    passive: !1,
  };
function q3(r, e) {
  return r === 1 ? p7 : r === 2 ? e : 1;
}
var m7 = class {
  constructor(
    r,
    e = {
      wheelMultiplier: 1,
      touchMultiplier: 1,
    },
  ) {
    $0(this, "touchStart", {
      x: 0,
      y: 0,
    });
    $0(this, "lastDelta", {
      x: 0,
      y: 0,
    });
    $0(this, "window", {
      width: 0,
      height: 0,
    });
    $0(this, "emitter", new hu());
    $0(this, "onTouchStart", (r) => {
      const { clientX: e, clientY: t } = r.targetTouches
        ? r.targetTouches[0]
        : r;
      ((this.touchStart.x = e),
        (this.touchStart.y = t),
        (this.lastDelta = {
          x: 0,
          y: 0,
        }),
        this.emitter.emit("scroll", {
          deltaX: 0,
          deltaY: 0,
          event: r,
        }));
    });
    $0(this, "onTouchMove", (r) => {
      const { clientX: e, clientY: t } = r.targetTouches
          ? r.targetTouches[0]
          : r,
        n = -(e - this.touchStart.x) * this.options.touchMultiplier,
        i = -(t - this.touchStart.y) * this.options.touchMultiplier;
      ((this.touchStart.x = e),
        (this.touchStart.y = t),
        (this.lastDelta = {
          x: n,
          y: i,
        }),
        this.emitter.emit("scroll", {
          deltaX: n,
          deltaY: i,
          event: r,
        }));
    });
    $0(this, "onTouchEnd", (r) => {
      this.emitter.emit("scroll", {
        deltaX: this.lastDelta.x,
        deltaY: this.lastDelta.y,
        event: r,
      });
    });
    $0(this, "onWheel", (r) => {
      let { deltaX: e, deltaY: t, deltaMode: n } = r;
      const i = q3(n, this.window.width),
        s = q3(n, this.window.height);
      ((e *= i),
        (t *= s),
        (e *= this.options.wheelMultiplier),
        (t *= this.options.wheelMultiplier),
        this.emitter.emit("scroll", {
          deltaX: e,
          deltaY: t,
          event: r,
        }));
    });
    $0(this, "onWindowResize", () => {
      this.window = {
        width: window.innerWidth,
        height: window.innerHeight,
      };
    });
    ((this.element = r),
      (this.options = e),
      window.addEventListener("resize", this.onWindowResize),
      this.onWindowResize(),
      this.element.addEventListener("wheel", this.onWheel, $i),
      this.element.addEventListener("touchstart", this.onTouchStart, $i),
      this.element.addEventListener("touchmove", this.onTouchMove, $i),
      this.element.addEventListener("touchend", this.onTouchEnd, $i));
  }
  on(r, e) {
    return this.emitter.on(r, e);
  }
  destroy() {
    (this.emitter.destroy(),
      window.removeEventListener("resize", this.onWindowResize),
      this.element.removeEventListener("wheel", this.onWheel, $i),
      this.element.removeEventListener("touchstart", this.onTouchStart, $i),
      this.element.removeEventListener("touchmove", this.onTouchMove, $i),
      this.element.removeEventListener("touchend", this.onTouchEnd, $i));
  }
};
const $3 = (r) => Math.min(1, 1.001 - 2 ** (-10 * r));
var Lenis = class {
  constructor({
    wrapper: r = window,
    content: e = document.documentElement,
    eventsTarget: t = r,
    smoothWheel: n = !0,
    syncTouch: i = !1,
    syncTouchLerp: s = 0.075,
    touchInertiaExponent: o = 1.7,
    duration: a,
    easing: l,
    lerp: c = 0.1,
    infinite: u = !1,
    orientation: h = "vertical",
    gestureOrientation: d = h === "horizontal" ? "both" : "vertical",
    touchMultiplier: f = 1,
    wheelMultiplier: m = 1,
    autoResize: v = !0,
    prevent: g,
    virtualScroll: _,
    overscroll: S = !0,
    autoRaf: E = !1,
    anchors: y = !1,
    autoToggle: P = !1,
    allowNestedScroll: A = !1,
    __experimental__naiveDimensions: T = !1,
    naiveDimensions: C = T,
    stopInertiaOnNavigate: w = !1,
    respectReducedMotion: M = !0,
  } = {}) {
    $0(this, "_isScrolling", !1);
    $0(this, "_isStopped", !1);
    $0(this, "_isLocked", !1);
    $0(this, "_preventNextNativeScrollEvent", !1);
    $0(this, "_resetVelocityTimeout", null);
    $0(this, "_rafId", null);
    $0(this, "_isDraggingSelection", !1);
    $0(
      this,
      "reducedMotionMediaQuery",
      window.matchMedia("(prefers-reduced-motion: reduce)"),
    );
    $0(this, "isTouching");
    $0(this, "isIos");
    $0(this, "time", 0);
    $0(this, "userData", {});
    $0(this, "lastVelocity", 0);
    $0(this, "velocity", 0);
    $0(this, "direction", 0);
    $0(this, "options");
    $0(this, "targetScroll");
    $0(this, "animatedScroll");
    $0(this, "animate", new h7());
    $0(this, "emitter", new hu());
    $0(this, "dimensions");
    $0(this, "virtualScroll");
    $0(this, "onScrollEnd", (r) => {
      r instanceof CustomEvent ||
        ((this.isScrolling === "smooth" || this.isScrolling === !1) &&
          r.stopPropagation());
    });
    $0(this, "dispatchScrollendEvent", () => {
      this.options.wrapper.dispatchEvent(
        new CustomEvent("scrollend", {
          bubbles: this.options.wrapper === window,
          detail: {
            lenisScrollEnd: !0,
          },
        }),
      );
    });
    $0(this, "onTransitionEnd", (r) => {
      var e;
      (e = r.propertyName) != null &&
        e.includes("overflow") &&
        r.target === this.rootElement &&
        this.checkOverflow();
    });
    $0(this, "onClick", (r) => {
      const e = r
          .composedPath()
          .filter((n) => n instanceof HTMLAnchorElement && n.href)
          .map((n) => new URL(n.href)),
        t = new URL(window.location.href);
      if (this.options.anchors) {
        const n = e.find(
          (i) => t.host === i.host && t.pathname === i.pathname && i.hash,
        );
        if (n) {
          const i =
              typeof this.options.anchors == "object" && this.options.anchors
                ? this.options.anchors
                : void 0,
            s = decodeURIComponent(n.hash);
          this.scrollTo(s, i);
          return;
        }
      }
      if (
        this.options.stopInertiaOnNavigate &&
        e.some((n) => t.host === n.host && t.pathname !== n.pathname)
      ) {
        this.reset();
        return;
      }
    });
    $0(this, "onPointerDown", (r) => {
      r.button === 1 && this.reset();
    });
    $0(this, "onVirtualScroll", (r) => {
      if (
        typeof this.options.virtualScroll == "function" &&
        this.options.virtualScroll(r) === !1
      )
        return;
      const { deltaX: e, deltaY: t, event: n } = r;
      if (
        (this.emitter.emit("virtual-scroll", {
          deltaX: e,
          deltaY: t,
          event: n,
        }),
        n.ctrlKey || n.lenisStopPropagation)
      )
        return;
      const i = n.type.includes("touch"),
        s = n.type.includes("wheel");
      if (
        i &&
        this.isIos &&
        (n.type === "touchstart" &&
          (this._isDraggingSelection = this.isTouchOnSelectionHandle(n)),
        this._isDraggingSelection)
      ) {
        n.type === "touchend" && (this._isDraggingSelection = !1);
        return;
      }
      this.isTouching = n.type === "touchstart" || n.type === "touchmove";
      const o = e === 0 && t === 0;
      if (
        this.options.syncTouch &&
        i &&
        n.type === "touchstart" &&
        o &&
        !this.isStopped &&
        !this.isLocked
      ) {
        this.reset();
        return;
      }
      const a =
        (this.options.gestureOrientation === "vertical" && t === 0) ||
        (this.options.gestureOrientation === "horizontal" && e === 0);
      if (o || a) return;
      let l = n.composedPath();
      l = l.slice(0, l.indexOf(this.rootElement));
      const c = this.options.prevent,
        u = Math.abs(e) >= Math.abs(t) ? "horizontal" : "vertical";
      if (
        l.find((m) => {
          var v, g, _, S, E;
          return (
            m instanceof HTMLElement &&
            ((typeof c == "function" && (c == null ? void 0 : c(m))) ||
              ((v = m.hasAttribute) == null
                ? void 0
                : v.call(m, "data-lenis-prevent")) ||
              (u === "vertical" &&
                ((g = m.hasAttribute) == null
                  ? void 0
                  : g.call(m, "data-lenis-prevent-vertical"))) ||
              (u === "horizontal" &&
                ((_ = m.hasAttribute) == null
                  ? void 0
                  : _.call(m, "data-lenis-prevent-horizontal"))) ||
              (i &&
                ((S = m.hasAttribute) == null
                  ? void 0
                  : S.call(m, "data-lenis-prevent-touch"))) ||
              (s &&
                ((E = m.hasAttribute) == null
                  ? void 0
                  : E.call(m, "data-lenis-prevent-wheel"))) ||
              (this.options.allowNestedScroll &&
                this.hasNestedScroll(m, {
                  deltaX: e,
                  deltaY: t,
                })))
          );
        })
      )
        return;
      if (this.isStopped || this.isLocked) {
        n.cancelable && n.preventDefault();
        return;
      }
      if (!((this.options.syncTouch && i) || (this.options.smoothWheel && s))) {
        ((this.isScrolling = "native"),
          this.animate.stop(),
          (n.lenisStopPropagation = !0));
        return;
      }
      let h = t;
      (this.options.gestureOrientation === "both"
        ? (h = Math.abs(t) > Math.abs(e) ? t : e)
        : this.options.gestureOrientation === "horizontal" && (h = e),
        (!this.options.overscroll ||
          this.options.infinite ||
          (this.options.wrapper !== window &&
            this.limit > 0 &&
            ((this.animatedScroll > 0 && this.animatedScroll < this.limit) ||
              (this.animatedScroll === 0 && t > 0) ||
              (this.animatedScroll === this.limit && t < 0)))) &&
          (n.lenisStopPropagation = !0),
        n.cancelable && n.preventDefault());
      const d = i && this.options.syncTouch,
        f = i && n.type === "touchend";
      (f &&
        (h =
          Math.sign(h) *
          Math.abs(this.velocity) ** this.options.touchInertiaExponent),
        this.scrollTo(this.targetScroll + h, {
          programmatic: !1,
          ...(d
            ? {
                lerp: f ? this.options.syncTouchLerp : 1,
              }
            : {
                lerp: this.options.lerp,
                duration: this.options.duration,
                easing: this.options.easing,
              }),
        }));
    });
    $0(this, "onNativeScroll", () => {
      if (
        (this._resetVelocityTimeout !== null &&
          (clearTimeout(this._resetVelocityTimeout),
          (this._resetVelocityTimeout = null)),
        this._preventNextNativeScrollEvent)
      ) {
        this._preventNextNativeScrollEvent = !1;
        return;
      }
      if (this.isScrolling === !1 || this.isScrolling === "native") {
        const r = this.animatedScroll;
        ((this.animatedScroll = this.targetScroll = this.actualScroll),
          (this.lastVelocity = this.velocity),
          (this.velocity = this.animatedScroll - r),
          (this.direction = Math.sign(this.animatedScroll - r)),
          this.isStopped || (this.isScrolling = "native"),
          this.emit(),
          this.velocity !== 0 &&
            (this._resetVelocityTimeout = setTimeout(() => {
              ((this.lastVelocity = this.velocity),
                (this.velocity = 0),
                (this.isScrolling = !1),
                this.emit());
            }, 400)));
      }
    });
    $0(this, "raf", (r) => {
      const e = r - (this.time || r);
      ((this.time = r),
        this.animate.advance(e * 0.001),
        this.options.autoRaf &&
          (this._rafId = requestAnimationFrame(this.raf)));
    });
    ((window.lenisVersion = Y3),
      window.lenis || (window.lenis = {}),
      (window.lenis.version = Y3),
      h === "horizontal" && (window.lenis.horizontal = !0),
      i === !0 && (window.lenis.touch = !0),
      (this.isIos = /(iPad|iPhone|iPod)/g.test(navigator.userAgent)),
      (!r || r === document.documentElement) && (r = window),
      typeof a == "number" && typeof l != "function"
        ? (l = $3)
        : typeof l == "function" && typeof a != "number" && (a = 1),
      (this.options = {
        wrapper: r,
        content: e,
        eventsTarget: t,
        smoothWheel: n,
        syncTouch: i,
        syncTouchLerp: s,
        touchInertiaExponent: o,
        duration: a,
        easing: l,
        lerp: c,
        infinite: u,
        gestureOrientation: d,
        orientation: h,
        touchMultiplier: f,
        wheelMultiplier: m,
        autoResize: v,
        prevent: g,
        virtualScroll: _,
        overscroll: S,
        autoRaf: E,
        anchors: y,
        autoToggle: P,
        allowNestedScroll: A,
        naiveDimensions: C,
        stopInertiaOnNavigate: w,
        respectReducedMotion: M,
      }),
      (this.dimensions = new f7(r, e, {
        autoResize: v,
      })),
      this.updateClassName(),
      (this.targetScroll = this.animatedScroll = this.actualScroll),
      this.options.wrapper.addEventListener("scroll", this.onNativeScroll),
      this.options.wrapper.addEventListener("scrollend", this.onScrollEnd, {
        capture: !0,
      }),
      (this.options.anchors || this.options.stopInertiaOnNavigate) &&
        this.options.wrapper.addEventListener("click", this.onClick),
      this.options.wrapper.addEventListener("pointerdown", this.onPointerDown),
      (this.virtualScroll = new m7(t, {
        touchMultiplier: f,
        wheelMultiplier: m,
      })),
      this.virtualScroll.on("scroll", this.onVirtualScroll),
      this.options.autoToggle &&
        (this.checkOverflow(),
        this.rootElement.addEventListener(
          "transitionend",
          this.onTransitionEnd,
        )),
      this.options.autoRaf && (this._rafId = requestAnimationFrame(this.raf)));
  }
  destroy() {
    (this.emitter.destroy(),
      this._resetVelocityTimeout !== null &&
        (clearTimeout(this._resetVelocityTimeout),
        (this._resetVelocityTimeout = null)),
      this.options.wrapper.removeEventListener("scroll", this.onNativeScroll),
      this.options.wrapper.removeEventListener("scrollend", this.onScrollEnd, {
        capture: !0,
      }),
      this.options.wrapper.removeEventListener(
        "pointerdown",
        this.onPointerDown,
      ),
      (this.options.anchors || this.options.stopInertiaOnNavigate) &&
        this.options.wrapper.removeEventListener("click", this.onClick),
      this.virtualScroll.destroy(),
      this.dimensions.destroy(),
      this.cleanUpClassName(),
      this._rafId && cancelAnimationFrame(this._rafId));
  }
  on(r, e) {
    return this.emitter.on(r, e);
  }
  off(r, e) {
    return this.emitter.off(r, e);
  }
  get overflow() {
    const r = this.isHorizontal ? "overflow-x" : "overflow-y";
    return getComputedStyle(this.rootElement)[r];
  }
  checkOverflow() {
    ["hidden", "clip"].includes(this.overflow)
      ? this.internalStop()
      : this.internalStart();
  }
  setScroll(r) {
    this.isHorizontal
      ? this.options.wrapper.scrollTo({
          left: r,
          behavior: "instant",
        })
      : this.options.wrapper.scrollTo({
          top: r,
          behavior: "instant",
        });
  }
  isTouchOnSelectionHandle(r) {
    const e = window.getSelection();
    if (!e || e.isCollapsed || e.rangeCount === 0) return !1;
    const t = r.targetTouches[0] ?? r.changedTouches[0];
    if (!t) return !1;
    const n = e.getRangeAt(0).getClientRects();
    if (n.length === 0) return !1;
    const i = n[0],
      s = n[n.length - 1],
      o = 40,
      a = Math.hypot(t.clientX - i.left, t.clientY - i.top) <= o,
      l = Math.hypot(t.clientX - s.right, t.clientY - s.bottom) <= o;
    return a || l;
  }
  resize() {
    (this.dimensions.resize(),
      (this.animatedScroll = this.targetScroll = this.actualScroll),
      this.emit());
  }
  emit() {
    this.emitter.emit("scroll", this);
  }
  reset() {
    ((this.isLocked = !1),
      (this.isScrolling = !1),
      (this.animatedScroll = this.targetScroll = this.actualScroll),
      (this.lastVelocity = this.velocity = 0),
      this.animate.stop());
  }
  start() {
    if (this.isStopped) {
      if (this.options.autoToggle) {
        this.rootElement.style.removeProperty("overflow");
        return;
      }
      this.internalStart();
    }
  }
  internalStart() {
    this.isStopped && (this.reset(), (this.isStopped = !1), this.emit());
  }
  stop() {
    if (!this.isStopped) {
      if (this.options.autoToggle) {
        this.rootElement.style.setProperty("overflow", "clip");
        return;
      }
      this.internalStop();
    }
  }
  internalStop() {
    this.isStopped || (this.reset(), (this.isStopped = !0), this.emit());
  }
  scrollTo(
    r,
    {
      offset: e = 0,
      immediate: t = !1,
      lock: n = !1,
      programmatic: i = !0,
      lerp: s = i ? this.options.lerp : void 0,
      duration: o = i ? this.options.duration : void 0,
      easing: a = i ? this.options.easing : void 0,
      onStart: l,
      onComplete: c,
      force: u = !1,
      userData: h,
    } = {},
  ) {
    if (
      (this.prefersReducedMotion &&
        (i ? (t = !0) : ((s = 1), (o = void 0), (a = void 0))),
      (this.isStopped || this.isLocked) && !u)
    )
      return;
    let d = r,
      f = e;
    if (typeof d == "string" && ["top", "left", "start", "#"].includes(d))
      d = 0;
    else if (typeof d == "string" && ["bottom", "right", "end"].includes(d))
      d = this.limit;
    else {
      let m = null;
      if (
        (typeof d == "string"
          ? ((m = d.startsWith("#")
              ? document.getElementById(d.slice(1))
              : document.querySelector(d)),
            m ||
              (d === "#top"
                ? (d = 0)
                : console.warn("Lenis: Target not found", d)))
          : d instanceof Element && (m = d),
        m)
      ) {
        if (this.options.wrapper !== window) {
          const y = this.rootElement.getBoundingClientRect();
          f -= this.isHorizontal ? y.left : y.top;
        }
        const v = m.getBoundingClientRect(),
          g = getComputedStyle(m),
          _ = this.isHorizontal
            ? Number.parseFloat(g.scrollMarginLeft)
            : Number.parseFloat(g.scrollMarginTop),
          S = getComputedStyle(this.rootElement),
          E = this.isHorizontal
            ? Number.parseFloat(S.scrollPaddingLeft)
            : Number.parseFloat(S.scrollPaddingTop);
        d =
          (this.isHorizontal ? v.left : v.top) +
          this.animatedScroll -
          (Number.isNaN(_) ? 0 : _) -
          (Number.isNaN(E) ? 0 : E);
      }
    }
    if (typeof d == "number") {
      if (((d += f), this.options.infinite)) {
        if (i) {
          this.targetScroll = this.animatedScroll = this.scroll;
          const m = d - this.animatedScroll;
          m > this.limit / 2
            ? (d -= this.limit)
            : m < -this.limit / 2 && (d += this.limit);
        }
      } else d = uu(0, d, this.limit);
      if (d === this.targetScroll) {
        (l == null || l(this), c == null || c(this));
        return;
      }
      if (((this.userData = h ?? {}), t)) {
        ((this.animatedScroll = this.targetScroll = d),
          this.setScroll(this.scroll),
          this.reset(),
          this.preventNextNativeScrollEvent(),
          this.emit(),
          c == null || c(this),
          (this.userData = {}),
          requestAnimationFrame(() => {
            this.dispatchScrollendEvent();
          }));
        return;
      }
      (i || (this.targetScroll = d),
        typeof o == "number" && typeof a != "function"
          ? (a = $3)
          : typeof a == "function" && typeof o != "number" && (o = 1),
        this.animate.fromTo(this.animatedScroll, d, {
          duration: o,
          easing: a,
          lerp: s,
          onStart: () => {
            (n && (this.isLocked = !0),
              (this.isScrolling = "smooth"),
              l == null || l(this));
          },
          onUpdate: (m, v) => {
            ((this.isScrolling = "smooth"),
              (this.lastVelocity = this.velocity),
              (this.velocity = m - this.animatedScroll),
              (this.direction = Math.sign(this.velocity)),
              (this.animatedScroll = m),
              this.setScroll(this.scroll),
              i && (this.targetScroll = m),
              v || this.emit(),
              v &&
                (this.reset(),
                this.emit(),
                c == null || c(this),
                (this.userData = {}),
                requestAnimationFrame(() => {
                  this.dispatchScrollendEvent();
                }),
                this.preventNextNativeScrollEvent()));
          },
        }));
    }
  }
  preventNextNativeScrollEvent() {
    ((this._preventNextNativeScrollEvent = !0),
      requestAnimationFrame(() => {
        this._preventNextNativeScrollEvent = !1;
      }));
  }
  hasNestedScroll(r, { deltaX: e, deltaY: t }) {
    const n = Date.now();
    r._lenis || (r._lenis = {});
    const i = r._lenis;
    let s, o, a, l, c, u, h, d, f, m;
    if (n - (i.time ?? 0) > 2e3) {
      i.time = Date.now();
      const A = window.getComputedStyle(r);
      if (
        ((i.computedStyle = A),
        (s = ["auto", "overlay", "scroll"].includes(A.overflowX)),
        (o = ["auto", "overlay", "scroll"].includes(A.overflowY)),
        (c = ["auto"].includes(A.overscrollBehaviorX)),
        (u = ["auto"].includes(A.overscrollBehaviorY)),
        (i.hasOverflowX = s),
        (i.hasOverflowY = o),
        !(s || o))
      )
        return !1;
      ((h = r.scrollWidth),
        (d = r.scrollHeight),
        (f = r.clientWidth),
        (m = r.clientHeight),
        (a = h > f),
        (l = d > m),
        (i.isScrollableX = a),
        (i.isScrollableY = l),
        (i.scrollWidth = h),
        (i.scrollHeight = d),
        (i.clientWidth = f),
        (i.clientHeight = m),
        (i.hasOverscrollBehaviorX = c),
        (i.hasOverscrollBehaviorY = u));
    } else
      ((a = i.isScrollableX),
        (l = i.isScrollableY),
        (s = i.hasOverflowX),
        (o = i.hasOverflowY),
        (h = i.scrollWidth),
        (d = i.scrollHeight),
        (f = i.clientWidth),
        (m = i.clientHeight),
        (c = i.hasOverscrollBehaviorX),
        (u = i.hasOverscrollBehaviorY));
    if (!((s && a) || (o && l))) return !1;
    const v = Math.abs(e) >= Math.abs(t) ? "horizontal" : "vertical";
    let g, _, S, E, y, P;
    if (v === "horizontal")
      ((g = Math.round(r.scrollLeft)),
        (_ = h - f),
        (S = e),
        (E = s),
        (y = a),
        (P = c));
    else if (v === "vertical")
      ((g = Math.round(r.scrollTop)),
        (_ = d - m),
        (S = t),
        (E = o),
        (y = l),
        (P = u));
    else return !1;
    return !P && (g >= _ || g <= 0) ? !0 : (S > 0 ? g < _ : g > 0) && E && y;
  }
  get rootElement() {
    return this.options.wrapper === window
      ? document.documentElement
      : this.options.wrapper;
  }
  get limit() {
    return this.options.naiveDimensions
      ? this.isHorizontal
        ? this.rootElement.scrollWidth - this.rootElement.clientWidth
        : this.rootElement.scrollHeight - this.rootElement.clientHeight
      : this.dimensions.limit[this.isHorizontal ? "x" : "y"];
  }
  get isHorizontal() {
    return this.options.orientation === "horizontal";
  }
  get actualScroll() {
    const r = this.options.wrapper;
    return this.isHorizontal
      ? (r.scrollX ?? r.scrollLeft)
      : (r.scrollY ?? r.scrollTop);
  }
  get scroll() {
    return this.options.infinite
      ? u7(this.animatedScroll, this.limit)
      : this.animatedScroll;
  }
  get progress() {
    return this.limit === 0 ? 1 : this.scroll / this.limit;
  }
  get isScrolling() {
    return this._isScrolling;
  }
  set isScrolling(r) {
    this._isScrolling !== r &&
      ((this._isScrolling = r), this.updateClassName());
  }
  get isStopped() {
    return this._isStopped;
  }
  set isStopped(r) {
    this._isStopped !== r && ((this._isStopped = r), this.updateClassName());
  }
  get isLocked() {
    return this._isLocked;
  }
  set isLocked(r) {
    this._isLocked !== r && ((this._isLocked = r), this.updateClassName());
  }
  get isSmooth() {
    return this.isScrolling === "smooth";
  }
  get prefersReducedMotion() {
    return (
      this.options.respectReducedMotion && this.reducedMotionMediaQuery.matches
    );
  }
  get className() {
    let r = "lenis";
    return (
      this.options.autoToggle && (r += " lenis-autoToggle"),
      this.isStopped && (r += " lenis-stopped"),
      this.isLocked && (r += " lenis-locked"),
      this.isScrolling && (r += " lenis-scrolling"),
      this.isScrolling === "smooth" && (r += " lenis-smooth"),
      r
    );
  }
  updateClassName() {
    (this.cleanUpClassName(),
      this.className.split(" ").forEach((r) => {
        this.rootElement.classList.add(r);
      }));
  }
  cleanUpClassName() {
    for (const r of Array.from(this.rootElement.classList))
      (r === "lenis" || r.startsWith("lenis-")) &&
        this.rootElement.classList.remove(r);
  }
};
export { Lenis, ScrollTrigger, gsap };
