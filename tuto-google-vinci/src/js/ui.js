/* FluxChantier / Synapsis visual building blocks, taken from tuto-pwa-fluxchantier and adapted to a PC tutorial:
 *   - the logo-wave transition, shortened to 0.3 s (0.15 s to cover, 0.15 s to uncover), same everywhere;
 *   - the Synapsis S drawn by a stroke (as in the PWA tutorials), never rescaled;
 *   - a mouse cursor that clicks (ripple), a green ring around the field or button to use, keyboard typing;
 *   - simplified, redrawn screens (white rounded cards, fields, buttons): no Google logo, no real data.
 * Everything is a tween or a set on the single paused timeline (no callbacks), so any frame can be sought. */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const COL = { dk: "#0D564A", em: "#149776", mint: "#11D7A7", lime: "#A5D657" };
  const { el, esc } = L;

  /* ---------- wave transition (logo colours) ---------- */
  function wavePath(x0, x1, y, amp, len, phase) {
    let d = "";
    for (let x = x0; x <= x1; x += 20) d += (d ? " L " : "M ") + x + " " + (y + amp * Math.sin(phase + ((x - x0) / len) * Math.PI * 2)).toFixed(1);
    return d;
  }
  function buildWaveWipe(stage, W, H, IN = 0.15, OUT = 0.15) {
    const layer = el("div", "", stage); layer.id = "wipe";
    const s = L.svg("svg", { width: W, height: H, viewBox: `0 0 ${W} ${H}` }, layer);
    const BH = 2 * H, A = 46, LEN = 760;
    let n = 0;
    return function wipe(tl, t) {
      const k = n++;
      const top = wavePath(-40, W + 40, 0, A, LEN, k * 0.9), bot = wavePath(-40, W + 40, BH, A, LEN, k * 0.9 + 2);
      const back = bot.replace(/^M /, "").split(" L ").reverse().join(" L ");
      const g = L.svg("g", { class: "wv" + k }, s);
      g.innerHTML = `<path d="${top} L ${back} Z" fill="${COL.dk}"/>
        <path d="${wavePath(-40, W + 40, -22, A, LEN, k * 0.9)}" fill="none" stroke="${COL.mint}" stroke-width="26"/>
        <path d="${wavePath(-40, W + 40, -48, A, LEN, k * 0.9)}" fill="none" stroke="${COL.lime}" stroke-width="22"/>
        <path d="${wavePath(-40, W + 40, BH + 22, A, LEN, k * 0.9 + 2)}" fill="none" stroke="${COL.em}" stroke-width="26"/>`;
      gsap.set(g, { autoAlpha: 0, y: H + 120 });
      tl.set(g, { autoAlpha: 1, y: H + 120 }, t);
      tl.to(g, { y: -A - 10, duration: IN, ease: "power1.in" }, t);              // covers the frame…
      const mid = t + IN;
      tl.to(g, { y: -BH - A - 80, duration: OUT, ease: "power1.out" }, mid);     // …then uncovers it from below
      tl.set(g, { autoAlpha: 0 }, mid + OUT);
      return mid;
    };
  }

  /* ---------- the Synapsis S drawn by a stroke (tuto-pwa logo), no scale change ---------- */
  const S_PATH = "M 200 582 L 300 582 C 400 582, 420 760, 470 860 C 530 960, 700 990, 790 900 C 870 820, 830 700, 760 640 L 560 500 C 470 440, 470 330, 560 280 C 660 220, 800 260, 860 380 C 900 470, 920 605, 1060 605";
  let lc = 0;
  function logoS(size, src) {
    const id = "lm" + (++lc);
    const w = el("div", "logo-s");
    w.innerHTML = `<svg width="${size}" height="${(size * 840) / 880}" viewBox="190 200 880 840">
      <defs><mask id="${id}" maskUnits="userSpaceOnUse" x="150" y="150" width="980" height="940">
        <path class="draw" d="${S_PATH}" fill="none" stroke="#fff" stroke-width="300" stroke-linecap="butt" stroke-linejoin="round"/></mask></defs>
      <image href="../${src}" x="209" y="216" width="847" height="803" mask="url(#${id})"/></svg>`;
    return w;
  }
  function drawS(tl, wrap, t, d = 1.2) {
    const p = wrap.querySelector(".draw"), Lp = p.getTotalLength();
    tl.fromTo(p, { strokeDasharray: Lp, strokeDashoffset: Lp }, { strokeDashoffset: 0, duration: d, ease: "power2.inOut" }, t);
  }

  /* ---------- cursor, click ripple, green ring, keyboard typing ---------- */
  function makePointer(root) {
    const cur = el("div", "cursor", root);
    cur.innerHTML = `<svg width="56" height="56" viewBox="0 0 24 24"><path d="M4 2.5 L4 19.5 L8.6 15.2 L11.8 21.6 L14.9 20.2 L11.7 13.9 L18 13.9 Z" fill="${COL.dk}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
    const rip = el("div", "click-ripple", root), ring = el("div", "ring", root);
    gsap.set([cur, rip, ring], { autoAlpha: 0 });
    return { cur, rip, ring };
  }
  const SOFT = "power3.out", EASE = "power2.inOut";
  function cursorIn(tl, P, t, x, y) { tl.set(P.cur, { x: x + 140, y: y + 120 }, t); tl.to(P.cur, { autoAlpha: 1, x, y, duration: 0.5, ease: SOFT }, t); }
  function cursorTo(tl, P, t, x, y, d = 0.6) { tl.to(P.cur, { x, y, duration: d, ease: EASE }, t); }
  function cursorOut(tl, P, t) { tl.to(P.cur, { autoAlpha: 0, duration: 0.25 }, t); }
  function click(tl, P, t, x, y) {
    tl.to(P.cur, { scale: 0.82, duration: 0.1, ease: "power2.in", transformOrigin: "0 0" }, t);
    tl.to(P.cur, { scale: 1, duration: 0.2, ease: "power2.out" }, t + 0.1);
    tl.set(P.rip, { x, y, scale: 0.3, autoAlpha: 1 }, t);
    tl.to(P.rip, { scale: 1.8, autoAlpha: 0, duration: 0.5, ease: "power2.out" }, t);
  }
  /** green ring around the element to use: appears, pulses gently, leaves at `until` */
  function ring(tl, P, t, r, until, o = {}) {
    const pad = o.pad ?? 10;
    tl.set(P.ring, { x: r.x - pad, y: r.y - pad, width: r.w + 2 * pad, height: r.h + 2 * pad, borderRadius: o.radius ?? 22, scale: 0.94, autoAlpha: 0 }, t);
    tl.to(P.ring, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "power2.out" }, t);
    const n = Math.floor((until - t - 0.3) / 0.6);
    for (let k = 0; k < n; k++) {
      tl.to(P.ring, { scale: 1.04, duration: 0.3, ease: "sine.inOut" }, t + 0.3 + k * 0.6);
      tl.to(P.ring, { scale: 1, duration: 0.3, ease: "sine.inOut" }, t + 0.6 + k * 0.6);
    }
    tl.to(P.ring, { autoAlpha: 0, duration: 0.25 }, until);
  }
  /** an input whose value is typed character by character (the caret follows); returns the typing end */
  function typeable(input, value, cls = "") {
    const v = el("span", "val " + cls, input);
    [...value].forEach((ch) => { const s = el("span", "ch", v); s.textContent = ch; });
    const caret = el("span", "caret", input);
    return { v, caret, chars: [...v.children] };
  }
  function typeIn(tl, T, t, cps = 14) {
    gsap.set(T.chars, { display: "none" }); gsap.set(T.caret, { autoAlpha: 0 });
    tl.set(T.caret, { autoAlpha: 1 }, t - 0.2);
    T.chars.forEach((c, i) => tl.set(c, { display: "inline" }, t + i / cps));
    const end = t + T.chars.length / cps;
    tl.set(T.caret, { autoAlpha: 0 }, end + 0.35);
    return end;
  }

  /** a rectangle of `node` in the coordinates of `root` (independent of any scale applied to root) */
  function rectIn(node, root) {
    const a = node.getBoundingClientRect(), b = root.getBoundingClientRect(), k = b.width / root.offsetWidth || 1;
    return { x: (a.left - b.left) / k, y: (a.top - b.top) / k, w: a.width / k, h: a.height / k, cx: (a.left - b.left + a.width / 2) / k, cy: (a.top - b.top + a.height / 2) / k };
  }

  /* ---------- redrawn screens (decorative: small texts, no brand) ---------- */
  /** a browser-like window: address bar (optional URL) + a body */
  function windowCard(parent, o = {}) {
    const w = el("div", "win", parent);
    w.innerHTML = `<div class="win-bar"><i></i><i></i><i></i><div class="addr">${o.url != null ? `<span class="lock"></span><span class="url"></span>` : `<span class="tab">${esc(o.title || "")}</span>`}</div></div><div class="win-body"></div>`;
    return { root: w, bar: w.querySelector(".addr"), url: w.querySelector(".url"), body: w.querySelector(".win-body") };
  }
  /** the account-creation card: "Compte Google" written as text, a title, a subtitle, fields, a Suivant button */
  function formCard(parent, M, title, sub) {
    const c = el("div", "fcard", parent);
    c.innerHTML = `<div class="brandline"><span class="dot"></span>${esc(M.marque)}</div><h3>${esc(title)}</h3>${sub ? `<p>${esc(sub)}</p>` : ""}<div class="fields"></div>
      <div class="acts"><span class="btn">${esc(M.suivant)}</span></div>`;
    return { root: c, fields: c.querySelector(".fields"), btn: c.querySelector(".btn") };
  }
  function field(parent, label, o = {}) {
    const f = el("div", "field" + (o.small ? " small" : ""), parent);
    f.innerHTML = `<label>${esc(label)}</label><div class="inp">${o.placeholder ? `<span class="ph">${esc(o.placeholder)}</span>` : ""}${o.select ? `<span class="chev"></span>` : ""}</div>`;
    return { root: f, inp: f.querySelector(".inp"), ph: f.querySelector(".ph") };
  }

  window.UI = { COL, wavePath, buildWaveWipe, logoS, drawS, makePointer, cursorIn, cursorTo, cursorOut, click, ring, typeable, typeIn, rectIn,
    windowCard, formCard, field, SOFT, EASE };
})();
