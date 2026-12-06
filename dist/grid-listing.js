const ee = (r, i, o, w, s, a) => {
  const d = Math.max(1, Math.ceil((r + s) / (o * a + s))), R = Math.max(d, Math.floor((r + s) / (o / a + s))), M = Math.max(1, Math.ceil((i + s) / (w * a + s))), T = Math.max(M, Math.floor((i + s) / (w / a + s))), v = s > 0 ? Math.floor(r / s) + 1 : Number.POSITIVE_INFINITY, z = s > 0 ? Math.floor(i / s) + 1 : Number.POSITIVE_INFINITY, k = Math.max(1, Math.floor(r)), y = Math.max(1, Math.floor(i)), L = Math.min(R, v, k), m = Math.min(T, z, y);
  return { cMin: d, cMax: L, rMin: M, rMax: m };
}, te = (r, i, o, w, s, a = {}) => {
  const d = a.weightSize ?? 1, R = a.weightAR ?? 1, M = a.alpha ?? 1.5, T = o / w, v = ee(r, i, o, w, s, M), z = 1, k = 1, y = Math.min(v.cMax, a.maxCols ?? Number.POSITIVE_INFINITY), L = Math.min(v.rMax, a.maxRows ?? Number.POSITIVE_INFINITY);
  let m = null;
  const b = (e, h) => {
    if (e < z || h < k || e > y || h > L) return;
    const S = r - (e - 1) * s, I = i - (h - 1) * s;
    if (S <= 0 || I <= 0) return;
    const E = S / e, f = I / h;
    if (a.integerBlockSize && (!Number.isInteger(E) || !Number.isInteger(f)) || E < o / M || E > o * M || f < w / M || f > w * M) return;
    const $ = Math.hypot((E - o) / o, (f - w) / w), C = Math.abs(E / f - T) / T, B = d * $ + R * C;
    (!m || B < m.score) && (m = { width: E, height: f, cols: e, rows: h, score: B, sizeError: $, arError: C });
  };
  for (let e = v.cMin; e <= y; e++) {
    const h = r - (e - 1) * s;
    if (h <= 0) break;
    const S = h / e;
    if (S < o / M || S > o * M) continue;
    const I = (i + s) / (s + S / T), E = /* @__PURE__ */ new Set();
    for (let f = -2; f <= 2; f++) {
      const $ = Math.round(I + f);
      $ >= k && $ <= L && E.add($);
    }
    E.add(v.rMin), E.add(L);
    for (const f of E) b(e, f);
  }
  if (!m)
    for (let e = v.cMin; e <= y; e++)
      for (let h = v.rMin; h <= L; h++) b(e, h);
  if (!m)
    throw new Error("No feasible grid found with given settings/tolerance.");
  return m;
}, ne = (r, i, o, w, s) => {
  const a = Math.max(1, Math.round(r / o)), d = Math.max(1, Math.round(i / w)), R = r - s * Math.max(0, a - 1), M = i - s * Math.max(0, d - 1), T = R / a, v = M / d;
  return { width: T, height: v, cols: a, rows: d };
};
function oe() {
  const r = /* @__PURE__ */ new Map();
  return { on: (s, a) => {
    let d = r.get(s);
    return d || r.set(s, d = /* @__PURE__ */ new Set()), d.add(a), () => d.delete(a);
  }, emit: (s, a) => {
    const d = r.get(s);
    d && [...d].forEach((R) => R(a));
  }, clear: () => r.clear() };
}
function se(r) {
  const i = oe(), o = r.gridEl, w = r.measureViewportEl ?? null, s = r.desiredBlockSize ?? { width: 400, height: 300 }, a = r.gap ?? 10, d = r.fadeOutDurationMs ?? 200, R = r.staggerStepMs ?? 75, M = r.fadeStaggerStepMs ?? 50, T = r.initialResizeDelayFrames ?? 2, v = r.initialScrollDelayMs ?? 1750, z = r.additionalSpacerRows ?? !1;
  let k = [], y = !1, L = !1, m = null, b = null, e, h = 0, S, I = null, E = 100, f = !1;
  function $() {
    U(() => Y());
  }
  function C() {
    const t = document.documentElement.style;
    t.setProperty("--block-gap", `${a}px`), t.setProperty("--fade-out-duration", `${d}ms`);
    const u = Math.max(0, v - 250);
    t.setProperty("--header-fade-delay", `${u}ms`);
  }
  function B(t, c) {
    if (t <= 0) {
      c();
      return;
    }
    requestAnimationFrame(() => B(t - 1, c));
  }
  function P(t, c) {
    const u = e?.cols || -1, l = e?.rows || -1;
    e = te(t, c, s.width, s.height, a), h = 1;
    const n = document.documentElement.style;
    n.setProperty("--block-width", `${e.width}px`), n.setProperty("--block-height", `${e.height}px`), n.setProperty("--cols", String(e.cols)), n.setProperty("--rows", String(e.rows)), n.setProperty("--block-gap", `${a}px`), n.setProperty("--header-row", `${h}`), (u !== e?.cols || l !== e?.rows) && i.emit("grid:layout:change", { cols: e.cols, rows: e.rows });
  }
  function D() {
    if (!e) return;
    o.innerHTML = "";
    const t = document.createElement("div");
    t.className = "row-spacer col-0", o.appendChild(t);
    const c = r.renderCard ?? q;
    k.forEach((l, n) => {
      const g = Math.floor(n / e.cols), p = n % e.cols, x = c(l);
      x.dataset.row = `${g}`, x.dataset.column = `${p}`, x.classList.add(`row-${g}`), x.classList.add(`col-${p}`);
      const Z = (g % 2 === 0 ? p : e.cols - 1 - p) * R, W = n * M;
      x.style.transitionDelay = `${Z}ms`, x.style.setProperty("--fade-delay", `${W}ms`), x.classList.add("fade-in"), o.appendChild(x);
    });
    let u = Math.ceil(k.length / e.cols) + 1;
    if (z) {
      const l = e.rows - (h + 1), n = Math.max(0, l - 1);
      for (let g = 0; g < n; g++) {
        const p = document.createElement("div");
        p.className = `row-spacer col-${g + u}`, o.appendChild(p);
      }
      u += n;
    }
    for (let l = 0; l < u; l++) {
      const n = document.createElement("div");
      n.className = "snap-block", n.dataset.row = `${l}`, n.style.top = `${l * (e.height + a)}px`, o.appendChild(n);
    }
    i.emit("grid:rebuild", e), f = !1;
  }
  function q(t) {
    const c = t.title ?? "", u = t.thumbnail, l = (t.tags || []).sort((p, x) => p.localeCompare(x)), n = document.createElement(t.href ? "a" : "div");
    t.href && (n.href = t.href), n.className = "block";
    const g = c ? `<div class="info"><h3>${c}</h3></div>` : "";
    return n.innerHTML = `
      ${u ? `<div class="media"><img class="thumb" src="${u}" alt="${c}"></div>` : ""}
      <div class="content block-border">
        ${g}
        <div class="tags">
          ${l.map((p) => `<div class="tag" data-tag="${p}">${p}</div>`).join("")}
        </div>
      </div>
      <svg class="checker-border" xmlns="http://www.w3.org/2000/svg">
        <rect class="dash black" />
        <rect class="dash white" />
      </svg>
    `, n;
  }
  function F() {
    const t = e.height + a, c = Math.round(o.scrollTop / t), u = c + e.rows - 2, l = c + h;
    return {
      aboveHeader: l - 1 >= c && l - 1 <= u ? l - 1 : void 0,
      belowHeader: l >= c && l <= u ? l : void 0
      // belowHeader: headerAbsoluteRow, // + 1 // +1 omitted here since header row is not an actual row
    };
  }
  function H() {
    N(), y = !0, setTimeout(() => {
      const t = F();
      i.emit("initial:scroll:end", t);
    }, 500);
  }
  function V() {
    f || i.emit("scroll:start", void 0), f = !0, N();
  }
  function O() {
    if (f) {
      const t = F();
      i.emit("scroll:end", t);
    }
    f = !1;
  }
  function G() {
    I && window.clearTimeout(I), I = window.setTimeout(() => {
      O();
    }, E);
  }
  function Y() {
    const t = w?.getBoundingClientRect();
    if (!t) {
      console.warn("[grid] measureViewport element not found");
      return;
    }
    P(t.width, t.height), D(), y && N(), o && o.scrollHeight > o.clientHeight && (P(o.clientWidth, t.height), D(), y && N()), L || (L = !0, document.body.classList.add("layout-ready")), y && setTimeout(() => {
      i.emit("initial:scroll:end", F());
    }, 500);
  }
  function _() {
    const t = w?.getBoundingClientRect();
    t && (o.hasChildNodes() && (o.innerHTML = "", i.emit("grid:clear", void 0)), P(t.width, t.height), m !== null && window.clearTimeout(m), m = window.setTimeout(() => {
      D(), y && N(), o && o.scrollHeight > o.clientHeight && (P(o.clientWidth, t.height), D(), y && N()), m = null, y && setTimeout(() => {
        i.emit("initial:scroll:end", F());
      }, 500);
    }, 400));
  }
  function N() {
    if (!e) return;
    const t = e.height + a, u = Math.round(o.scrollTop / t) + h;
    o.querySelectorAll(".block").forEach((n) => {
      parseInt(n.dataset.row || "0", 10) < u ? n.classList.add("above-header") : n.classList.remove("above-header");
    });
  }
  function U(t) {
    const c = Array.from(o.querySelectorAll(".block"));
    if (c.length === 0) {
      t();
      return;
    }
    b !== null && (window.clearTimeout(b), b = null);
    let u = 0;
    c.forEach((n) => {
      const g = parseInt(n.dataset.row || "0", 10), p = parseInt(n.dataset.column || "0", 10), A = (g % 2 === 0 ? p : e.cols - 1 - p) * M;
      n.style.setProperty("--fade-delay", `${A}ms`), n.classList.add("fade-out"), A > u && (u = A);
    });
    const l = u + d + 20;
    b = window.setTimeout(() => {
      b = null, t();
    }, l);
  }
  function j() {
    C(), o.addEventListener("scroll", V, { passive: !0 }), window.addEventListener("resize", _), window.addEventListener("popstate", $), S = "onscrollend" in window, S ? o.addEventListener("scrollend", O) : o.addEventListener("scroll", G, { passive: !0 });
  }
  function J() {
    i.clear(), o.removeEventListener("scroll", V), window.removeEventListener("resize", _), window.removeEventListener("popstate", $), S ? o.removeEventListener("scrollend", O) : (I && window.clearTimeout(I), o.removeEventListener("scroll", G)), m !== null && (window.clearTimeout(m), m = null), b !== null && (window.clearTimeout(b), b = null);
  }
  function K(t) {
    k = t, B(T, () => Y()), window.setTimeout(H, v);
  }
  function Q() {
    return e;
  }
  return { init: j, destroy: J, setItems: K, events: i, getLayout: Q };
}
export {
  se as createGridList,
  te as findBestBlockSize,
  ne as findNaiveBlockSize
};
