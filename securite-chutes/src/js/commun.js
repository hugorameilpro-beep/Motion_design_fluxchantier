/* Shared drawings and scenes of the three videos (falls, fixed scaffold, mobile scaffold).
 * Every builder adds its DOM to the stage and its tweens to the single timeline, starting at `t`, and returns
 * the time at which the next transition should start (after the fixed 0.5 s pause).
 * Reading rules (README): one idea per screen, at most 3 text blocks at once (icon labels of a grid apart),
 * every text fully visible and still for max(2.5 s ; 0.5 s per word + 1 s) (short icon label: 2 s),
 * texts one after the other, labels kept until the end of the scene. Times are computed from the texts.
 * Contrast: white on blue, white on red only in very large bold type, red text only on white, never red on dark blue. */
(function () {
  const { el, svg, text, pop, fadeUp, hexBadge, hexD, EASE, show, hide, read, need, plain, words, PAUSE } = L;
  const BLEU = "var(--bleu)", FONCE = "var(--fonce)", ROUGE = "var(--rouge)", BLANC = "var(--blanc)";

  /* ---------- small helpers ---------- */
  function mkScene(C, cls) { const s = el("div", "scene " + cls, C.stage); gsap.set(s, { autoAlpha: 0 }); return s; }
  const fit = (C, root) => L.fitAll(root, 48);
  const abs = (n, x, y, extra) => Object.assign(n.style, { position: "absolute", left: x + "px", top: y + "px" }, extra || {});
  /** a text of config.json: a plain string, or { texte, a_valider } */
  const tx = (v) => (v && typeof v === "object" ? v.texte : v) || "";
  /** reading time of an icon label: 2 s for a short label (≤ 3 words), the full rule beyond */
  const labelHold = (str) => (words(str) <= 3 ? 2.1 : need(str));
  /**
   * Icon labels of a grid: the next card comes 2.1 s after a label (the icon-label rule). Labels stay on screen,
   * so the scene only ends once every label has been fully visible for its whole reading time (0.5 s/word + 1 s).
   */
  const LABEL = 2.1;
  const showAll = (tl, nodes, t) => Math.max(...nodes.map((n) => show(tl, n, t)));
  const wordsOf = (nodes) => nodes.map(plain).join(" ");
  function cardIn(tl, n, t, d = 0.3) {
    gsap.set(n, { autoAlpha: 0 });
    tl.fromTo(n, { autoAlpha: 0, scale: 0.96, transformOrigin: "50% 50%" }, { autoAlpha: 1, scale: 1, duration: d, ease: "power2.out" }, t);
  }
  /** a finite yoyo (seekable) that stops before `until` */
  function loop(tl, node, from, to, t, until, d) {
    const n = Math.floor((until - t) / d);
    if (n < 2) return;
    tl.fromTo(node, from, { ...to, duration: d, yoyo: true, repeat: n % 2 ? n - 2 : n - 1, ease: "sine.inOut" }, t);
  }
  const numHex = (parent, w, n, fill = BLANC, ink = BLEU) => hexBadge(parent, w, fill, `<text x="${w / 2}" y="${(w * 1.1547) / 2 + w * 0.19}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${w * 0.55}" fill="${ink}">${n}</text>`);

  /* ---------- the worker: side view, feet at 0,0, facing right (from securite-poussieres) ---------- */
  function person(o = {}) {
    const body = o.body || BLEU, ink = o.ink || FONCE, hi = o.hi || BLANC, pose = o.pose || "down";
    const armRect = `<rect x="-10" y="-232" width="20" height="104" rx="10" fill="${body}" stroke="${ink}" stroke-width="3"/>`;
    const vis = (p) => (pose === p ? "" : ' opacity="0"');
    return `<g class="legs"><rect class="leg1" x="-26" y="-125" width="19" height="125" rx="9" fill="${ink}"/><rect class="leg2" x="7" y="-125" width="19" height="125" rx="9" fill="${ink}"/></g>
      <rect x="-37" y="-242" width="74" height="132" rx="27" fill="${body}"/>
      <rect x="-37" y="-196" width="74" height="12" fill="${hi}"/><rect x="-37" y="-166" width="74" height="12" fill="${hi}"/>
      <g class="a-down"${vis("down")}><g transform="rotate(-12 0 -222)">${armRect}</g></g>
      <g class="a-stop"${vis("stop")}><g transform="rotate(-90 0 -222)">${armRect}</g><rect x="92" y="-262" width="22" height="48" rx="10" fill="${ink}"/></g>
      <g class="a-up"${vis("up")}><g transform="rotate(-160 0 -222)">${armRect}</g></g>
      <g class="a-phone"${vis("phone")}><path d="M4 -224 L38 -176 L22 -268" stroke="${body}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <rect x="8" y="-300" width="22" height="40" rx="5" fill="${ink}"/></g>
      <g class="head"><circle cx="0" cy="-276" r="31" fill="${ink}"/>
        <path d="M-37 -282 C-37 -326 37 -326 37 -282 Z" fill="${BLANC}" stroke="${ink}" stroke-width="5"/>
        <path d="M-38 -282 H50" stroke="${ink}" stroke-width="9" stroke-linecap="round"/></g>`;
  }
  /** switch the arm pose of a person group at time t */
  function pose(tl, g, name, t) {
    ["down", "stop", "up", "phone"].forEach((p) => { const a = g.querySelector(".a-" + p); if (a) tl.set(a, { opacity: p === name ? 1 : 0 }, t); });
  }
  /** walking: legs swing in turn (finite repeat, seekable) */
  function walk(tl, g, t, d) {
    const reps = Math.max(1, Math.round(d / 0.28) - 1);
    const l1 = g.querySelector(".leg1"), l2 = g.querySelector(".leg2");
    tl.fromTo(l1, { rotation: -14 }, { rotation: 14, duration: 0.28, yoyo: true, repeat: reps, ease: "sine.inOut", transformOrigin: "50% 0%" }, t);
    tl.fromTo(l2, { rotation: 14 }, { rotation: -14, duration: 0.28, yoyo: true, repeat: reps, ease: "sine.inOut", transformOrigin: "50% 0%" }, t);
    tl.set([l1, l2], { rotation: 0 }, t + d);
  }

  /* ---------- red and white marking ---------- */
  /** red and white tape along an SVG path (dark edge so it reads on white too) */
  const tape = (d, w = 12, cls = "") => `<g class="${cls}"><path d="${d}" stroke="${FONCE}" stroke-width="${w + 5}" fill="none" stroke-linecap="round"/>
    <path d="${d}" stroke="${BLANC}" stroke-width="${w}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${ROUGE}" stroke-width="${w}" fill="none" stroke-dasharray="${w * 1.6} ${w * 1.6}"/></g>`;
  /** a red and white post, foot at 0,0 */
  const post = (h = 170, cls = "") => {
    let b = ""; for (let y = 0; y < h - 10; y += 40) b += `<rect x="-9" y="${-h + y}" width="18" height="20" fill="${ROUGE}"/>`;
    return `<g class="${cls}"><rect x="-9" y="${-h}" width="18" height="${h}" rx="3" fill="${BLANC}" stroke="${FONCE}" stroke-width="4"/>${b}<rect x="-24" y="-8" width="48" height="10" rx="3" fill="${FONCE}"/></g>`;
  };

  /* ---------- guardrail, elevation with a worker behind it (1 m ≈ 176 px, like the worker) ---------- */
  function guardrailSVG() {
    // floor surface at y 600 (slab front band below), posts at x 300 and 1040; rails at 1.0–1.1 m, ~0.5 m, toe board
    return `<rect x="0" y="600" width="1100" height="80" fill="${FONCE}"/><path d="M0 600 H1100" stroke="${BLEU}" stroke-width="6"/>
      <g transform="translate(430 600)">${person({ body: BLEU, ink: FONCE })}</g>
      <g class="g-posts"><rect x="300" y="398" width="20" height="202" fill="${BLEU}"/><rect x="1040" y="398" width="20" height="202" fill="${BLEU}"/></g>
      <g class="g-mc"><rect x="282" y="406" width="800" height="20" rx="8" fill="${BLEU}"/></g>
      <g class="g-li"><rect x="300" y="506" width="760" height="14" rx="6" fill="${BLEU}"/></g>
      <g class="g-pl"><rect x="300" y="574" width="760" height="26" fill="${ROUGE}"/></g>
      <g class="g-dim" stroke="${FONCE}" stroke-width="5" fill="none"><path d="M250 600 V416"/><path d="M236 600 H264 M236 416 H264"/><path d="M240 434 L250 416 L260 434 M240 582 L250 600 L260 582"/></g>`;
  }
  /**
   * The guardrail block: drawing + labels written on it, just above each part: "Main courante", "Lisse
   * intermédiaire", "Plinthe" (+ "10 à 15 cm" if show_plinthe_hauteur), then "1 m à 1,10 m" by the height line.
   * Built in `parent` with its top at y. Returns { reveal(tl, t) → end }.
   */
  function guardrailBlock(C, parent, y) {
    const G = C.T.commun.garde_corps;
    const vb = [0, 330, 1100, 350], k = 1.55, x = (C.W - vb[2] * k) / 2;
    const art = svg("svg", { width: vb[2] * k, height: vb[3] * k, viewBox: vb.join(" ") }, parent); abs(art, x, y);
    art.innerHTML = guardrailSVG();
    const X = (vx) => x + (vx - vb[0]) * k, Y = (vy) => y + (vy - vb[1]) * k;
    const LW = X(1090) - X(640);
    const mk = (str, vx, vyBottom, cls, grp) => { const n = text(parent, str, cls, { maxW: LW, label: true, group: grp }); abs(n, X(vx), 0); n.dataset.bottom = Y(vyBottom); return n; };
    const mcT = mk(G.main_courante, 640, 398, "t-body c-bleu");
    const liT = mk(G.lisse, 640, 500, "t-body c-bleu");
    const plT = mk(G.plinthe, 640, 568, "t-body c-rouge", "gc-pl");
    const ph = C.cfg.show_plinthe_hauteur ? mk(G.plinthe_hauteur, 640, 0, "t-small c-blanc", "gc-pl") : null;
    const dimT = text(parent, G.hauteur, "t-body c-fonce", { maxW: X(236) - C.PAD - 10, label: true });
    const parts = { mc: art.querySelector(".g-mc"), li: art.querySelector(".g-li"), pl: art.querySelector(".g-pl"), dim: art.querySelector(".g-dim") };
    gsap.set([parts.mc, parts.li, parts.pl, parts.dim], { autoAlpha: 0 });
    return {
      art,
      place() {                                            // after the fit: each label sits just above its part
        [mcT, liT, plT].forEach((n) => { n.style.top = (+n.dataset.bottom - n.offsetHeight) + "px"; });
        if (ph) ph.style.top = (Y(600) + (80 * k - ph.offsetHeight) / 2) + "px";
        abs(dimT, 0, 0);                                   // absolute first, so its width is its text's width
        abs(dimT, X(236) - 14 - dimT.offsetWidth, Y(508) - dimT.offsetHeight / 2);
      },
      reveal(tl, t) {
        tl.fromTo(art, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, t);
        let c = t + 0.3, all = c;
        [[parts.mc, [mcT]], [parts.li, [liT]], [parts.pl, [plT, ph]], [parts.dim, [dimT]]].forEach(([part, labels]) => {
          const ls = labels.filter(Boolean);
          tl.fromTo(part, { autoAlpha: 0, scaleX: part === parts.dim ? 1 : 0.2, transformOrigin: "50% 50%" }, { autoAlpha: 1, scaleX: 1, duration: 0.35, ease: EASE }, c);
          const full = showAll(tl, ls, c + 0.15);
          c = full + LABEL;                                 // labels of a drawing: 2 s each, they stay on screen
          all = Math.max(all, full + labelHold(wordsOf(ls)));
        });
        return Math.max(c, all);
      },
    };
  }

  /* ---------- fixed scaffold, front view, built part by part (viewBox 0 0 900 900) ---------- */
  function scaffoldFixeSVG() {
    const X = [120, 380, 640], LV = [620, 400, 180], GR = 840;
    const std = X.map((x) => `<path d="M${x} 828 V60"/>`).join("");
    const ledg = LV.map((y) => `<path d="M${X[0]} ${y} H${X[2]}"/>`).join("") + `<path d="M${X[0]} 820 H${X[2]}"/>`;
    const diag = `<path d="M${X[0]} 820 L${X[1]} ${LV[0]} M${X[1]} ${LV[0]} L${X[2]} 820 M${X[0]} ${LV[0]} L${X[1]} ${LV[1]} M${X[1]} ${LV[1]} L${X[2]} ${LV[0]} M${X[0]} ${LV[1]} L${X[1]} ${LV[2]} M${X[1]} ${LV[2]} L${X[2]} ${LV[1]}"/>`;
    const planks = LV.map((y) => `<rect x="${X[0]}" y="${y - 14}" width="${X[2] - X[0]}" height="16" fill="${BLEU}"/><path d="M${X[0] + 87} ${y - 14} V${y + 2} M${X[0] + 173} ${y - 14} V${y + 2} M${X[1] + 87} ${y - 14} V${y + 2} M${X[1] + 173} ${y - 14} V${y + 2}" stroke="${BLANC}" stroke-width="3"/>`).join("");
    const gc = LV.map((y) => `<rect x="${X[0]}" y="${y - 118}" width="${X[2] - X[0]}" height="12" rx="5" fill="${BLEU}"/><rect x="${X[0]}" y="${y - 66}" width="${X[2] - X[0]}" height="9" rx="4" fill="${BLEU}"/><rect x="${X[0]}" y="${y - 36}" width="${X[2] - X[0]}" height="22" fill="${ROUGE}"/>`).join("");
    const win = [150, 330, 510, 690].map((y) => `<rect x="790" y="${y}" width="70" height="90" rx="4" fill="${BLANC}" opacity=".55"/>`).join("");
    return `<rect x="760" y="40" width="140" height="${GR - 40}" fill="${BLEU}" opacity=".16"/>${win}
      <path d="M0 ${GR} H900" stroke="${FONCE}" stroke-width="8"/>
      <g class="g-calage">${X.map((x) => `<rect x="${x - 40}" y="${GR - 12}" width="80" height="12" fill="${FONCE}"/><rect x="${x - 22}" y="${GR - 22}" width="44" height="10" fill="${BLEU}"/><path d="M${x - 40} ${GR - 12} l14 -12 v12 z M${x + 40} ${GR - 12} l-14 -12 v12 z" fill="${ROUGE}"/>`).join("")}</g>
      <g class="g-cadres" stroke="${BLEU}" stroke-width="12" stroke-linecap="round" fill="none">${std}${ledg}</g>
      <g class="g-contrevent" stroke="${FONCE}" stroke-width="6" stroke-linecap="round" fill="none">${diag}</g>
      <g class="g-planchers">${planks}<g class="trappe"><rect x="${X[0] + 20}" y="${LV[1] - 16}" width="90" height="20" fill="${BLANC}" stroke="${ROUGE}" stroke-width="5"/>
        <path d="M${X[0] + 40} ${LV[1] + 4} V${LV[0] - 14} M${X[0] + 90} ${LV[1] + 4} V${LV[0] - 14} M${X[0] + 40} ${LV[1] + 60} H${X[0] + 90} M${X[0] + 40} ${LV[1] + 120} H${X[0] + 90} M${X[0] + 40} ${LV[1] + 180} H${X[0] + 90}" stroke="${FONCE}" stroke-width="6"/></g></g>
      <g class="g-gc">${gc}</g>
      <g class="g-ancrages" stroke="${FONCE}" stroke-width="9" stroke-linecap="round">${[510, 290].map((y) => `<path d="M${X[2]} ${y} H${760}"/><circle cx="772" cy="${y}" r="13" fill="${ROUGE}" stroke="${FONCE}" stroke-width="4"/>`).join("")}</g>
      <g class="g-charge"><rect x="160" y="676" width="180" height="120" rx="12" fill="${BLANC}" stroke="${BLEU}" stroke-width="8"/>
        <g transform="translate(205 690) scale(0.9)">${P.icons.charge(BLEU, ROUGE)}</g></g>
      <g class="g-verif"><g transform="translate(660 40)">${hexBadgeStr(130, BLEU, P.inHex("check", 130, BLANC, BLANC, 0.7))}</g></g>`;
  }
  /** hexagon badge as an SVG string (for drawings) */
  function hexBadgeStr(w, fill, inner) { const r = w / Math.sqrt(3), h = 2 * r; return `<path d="${hexD(w / 2, h / 2, r)}" fill="${fill}"/>${inner || ""}`; }

  /* ---------- mobile scaffold tower, front view (viewBox 0 0 900 900) ---------- */
  function scaffoldRoulantSVG() {
    const L = 330, R = 570, GR = 840, B = 776, L1 = 576, L2 = 376;
    const frameSeg = (y0, y1) => {
      let r = `<path d="M${L} ${y0} V${y1} M${R} ${y0} V${y1}"/>`;
      for (let y = y0 - 50; y > y1; y -= 50) r += `<path d="M${L} ${y} H${L + 60} M${R - 60} ${y} H${R}" stroke-width="7"/>`;
      return r + `<path d="M${L} ${y0} L${R} ${y1}" stroke="${FONCE}" stroke-width="6"/>`;
    };
    const gcAt = (y) => `<rect x="${L}" y="${y - 112}" width="${R - L}" height="12" rx="5" fill="${BLEU}"/><rect x="${L}" y="${y - 62}" width="${R - L}" height="9" rx="4" fill="${BLEU}"/>`;
    const wheel = (x) => `<g class="wheel"><rect x="${x - 8}" y="${B}" width="16" height="22" fill="${FONCE}"/><circle cx="${x}" cy="${GR - 26}" r="24" fill="${FONCE}"/><circle cx="${x}" cy="${GR - 26}" r="7" fill="${BLANC}"/></g>`;
    return `<path d="M0 ${GR} H900" stroke="${FONCE}" stroke-width="8"/>
      <g class="g-roues">${wheel(L + 15)}${wheel(R - 15)}</g>
      <g class="g-freins" stroke="${ROUGE}" stroke-width="10" stroke-linecap="round">${[L + 15, R - 15].map((x) => `<path d="M${x + 12} ${GR - 50} l28 -6"/>`).join("")}</g>
      <g class="g-base" stroke="${BLEU}" stroke-width="12" stroke-linecap="round"><path d="M${L - 10} ${B} H${R + 10}"/></g>
      <g class="g-stabs" stroke="${BLEU}" stroke-width="10" stroke-linecap="round" fill="none"><path d="M${L} ${B - 120} L${L - 150} ${GR - 8} M${R} ${B - 120} L${R + 150} ${GR - 8}"/>
        <rect x="${L - 175}" y="${GR - 12}" width="50" height="12" fill="${FONCE}" stroke="none"/><rect x="${R + 125}" y="${GR - 12}" width="50" height="12" fill="${FONCE}" stroke="none"/></g>
      <g class="g-aplomb"><path d="M${R + 70} 250 V${GR - 70}" stroke="${FONCE}" stroke-width="4" stroke-dasharray="10 10"/><path d="M${R + 70} ${GR - 70} l-14 -26 h28 z" fill="${ROUGE}"/>
        <rect x="${L + 40}" y="${B - 34}" width="${R - L - 80}" height="26" rx="8" fill="${BLANC}" stroke="${FONCE}" stroke-width="5"/><ellipse cx="${(L + R) / 2}" cy="${B - 21}" rx="16" ry="8" fill="${ROUGE}"/></g>
      <g class="g-et1" stroke="${BLEU}" stroke-width="12" stroke-linecap="round" fill="none">${frameSeg(B, L1)}</g>
      <g class="g-gc1">${gcAt(L1)}</g>
      <g class="g-pl1"><rect x="${L}" y="${L1 - 14}" width="${R - L}" height="16" fill="${BLEU}"/></g>
      <g class="g-dim2m" stroke="${FONCE}" stroke-width="5" fill="none"><path d="M${L - 60} ${B} V${L1}"/><path d="M${L - 74} ${B} H${L - 46} M${L - 74} ${L1} H${L - 46}"/>
        <path d="M${L - 70} ${L1 + 18} L${L - 60} ${L1} L${L - 50} ${L1 + 18} M${L - 70} ${B - 18} L${L - 60} ${B} L${L - 50} ${B - 18}"/></g>
      <g class="g-et2" stroke="${BLEU}" stroke-width="12" stroke-linecap="round" fill="none">${frameSeg(L1, L2 - 112)}</g>
      <g class="g-gc2">${gcAt(L2)}</g>
      <g class="g-pl2"><rect x="${L}" y="${L2 - 14}" width="${R - L}" height="16" fill="${BLEU}"/><rect x="${L + 20}" y="${L2 - 16}" width="80" height="20" fill="${BLANC}" stroke="${ROUGE}" stroke-width="5"/>
        <rect x="${L}" y="${L2 - 36}" width="${R - L}" height="22" fill="${ROUGE}"/></g>
      <g class="g-verif"><g transform="translate(${R + 40} 120)">${hexBadgeStr(130, BLEU, P.inHex("check", 130, BLANC, BLANC, 0.7))}</g></g>`;
  }

  /* =====================================================================================================
   * Shared scenes
   * ===================================================================================================== */

  /** 0. Opening: the Dumez logo alone on white (3 s with the transition) */
  function opening(C, t) {
    const { W, H, tl } = C;
    const s = mkScene(C, "bg-white"); gsap.set(s, { autoAlpha: 1 });
    const { w: lw, h: lh } = C.logo;
    const lc = el("div", "abs", s, { left: (W - lw) / 2 + "px", top: (H - lh) / 2 + "px" });
    const img = el("img", "", lc); img.src = C.logo.src; img.width = lw; img.height = lh; img.alt = "";
    tl.fromTo(lc, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: EASE }, t + 0.05);
    return t + 2.7;
  }

  /**
   * Cards with a hexagon icon and a label, one after the other; every label stays until the end of the scene.
   * o = { titre, items: [{ id, texte, sous }], mode: "normal" | "interdit" | "check", fin: final message (red card),
   *       x0, y0, x1, y1 (area), cols }. Returns { end, nodes } (end = when the last text has been read).
   */
  function cardsIn(C, s, t, o) {
    const { tl } = C;
    const items = o.items, n = items.length + (o.fin ? 1 : 0);
    const cols = o.cols || (n <= 3 ? n : n === 4 ? 2 : 3), rows = Math.ceil(n / cols), GAP = 30;
    const X0 = o.x0 ?? C.PAD, X1 = o.x1 ?? C.W - C.PAD, Y0 = o.y0 ?? 190, Y1 = o.y1 ?? 1010;
    const cw = (X1 - X0 - (cols - 1) * GAP) / cols;
    const ch = Math.min(o.maxH || 440, (Y1 - Y0 - (rows - 1) * GAP) / rows);
    const top = Y0 + (Y1 - Y0 - (rows * ch + (rows - 1) * GAP)) / 2;
    const horiz = cw > 700;
    const IW = horiz ? Math.min(160, Math.floor((ch - 48) / 1.1547)) : rows === 1 ? 140 : ch < 420 ? 120 : 150;
    const LCLS = !horiz && rows > 1 ? "t-small" : "t-body";     // two rows of cards: labels at the secondary size (56 px)
    const pos = (k) => {
      const r = Math.floor(k / cols), inRow = Math.min(cols, n - r * cols);
      const left = X0 + (X1 - X0 - (inRow * cw + (inRow - 1) * GAP)) / 2;
      return [left + (k % cols) * (cw + GAP), top + r * (ch + GAP)];
    };
    const cards = items.map((it, k) => {
      const [x, y] = pos(k);
      const c = el("div", "card", s, { left: x + "px", top: y + "px", width: cw + "px", height: ch + "px", borderRadius: "36px", padding: "18px 22px",
        display: "flex", flexDirection: horiz ? "row" : "column", alignItems: "center", justifyContent: "center", gap: horiz ? "34px" : "14px", textAlign: horiz ? "left" : "center" });
      const ib = el("div", "", c, { flex: "none", position: "relative" });
      if (o.mode === "interdit") hexBadge(ib, IW, BLANC, P.inHex(it.id, IW, FONCE, FONCE, 0.5) + P.interditOver(IW));
      else hexBadge(ib, IW, BLANC, P.inHex(it.id, IW, BLEU, ROUGE, 0.62));
      if (o.mode === "check") { const ck = el("div", "abs", ib, { right: "-14px", bottom: "-6px" }); hexBadge(ck, 70, BLEU, P.inHex("check", 70, BLANC, BLANC, 0.7), BLANC); }
      const col = el("div", "", c, { minWidth: 0 });
      const TW = horiz ? cw - 44 - IW - 34 : cw - 44;
      const g = "c" + Math.random().toString(36).slice(2, 8);
      const lab = text(col, tx(it.texte || it), LCLS + " c-blanc" + (horiz ? "" : " center"), { maxW: TW, label: true, group: it.sous ? g : null, style: { fontWeight: 800 } });
      const sub = it.sous ? text(col, it.sous, "t-small c-blanc" + (horiz ? "" : " center"), { maxW: TW, label: true, group: g, style: { marginTop: "10px", fontWeight: 650 } }) : null;
      return { c, ib, parts: [lab, sub].filter(Boolean) };
    });
    let fin = null;
    if (o.fin) {
      const [x, y] = pos(items.length);
      // contrast rule: red text on white (white on red only in very large bold type)
      const c = el("div", "card", s, { left: x + "px", top: y + "px", width: cw + "px", height: ch + "px", borderRadius: "36px", padding: "22px 30px",
        background: "var(--blanc)", border: "10px solid var(--rouge)", display: "flex", alignItems: "center", justifyContent: "center" });
      fin = { c, t: text(c, o.fin, "t-big c-rouge center", { maxW: cw - 80 }) };
    }
    return {
      cards, fin,
      play(t0) {
        let c = t0, all = t0;
        cards.forEach((o2, k) => {
          const at = k ? c - 0.15 : c;                      // the next card comes as soon as the label has been read
          cardIn(tl, o2.c, at);
          pop(tl, o2.ib, at + 0.05, { from: 0.5, d: 0.3 });
          const full = showAll(tl, o2.parts, at + 0.15);
          c = full + LABEL;
          all = Math.max(all, full + labelHold(wordsOf(o2.parts)));   // every label read in full before the end
        });
        if (fin) { cardIn(tl, fin.c, c - 0.15); c = read(tl, fin.t, c); }
        return Math.max(c, all);
      },
      check() { cards.forEach((o2) => { if (o2.c.scrollHeight > o2.c.clientHeight + 1) L.report("débordement", o2.c, `carte : ${o2.c.scrollHeight} px > ${o2.c.clientHeight} px`); }); },
    };
  }

  /** a whole scene of cards under a heading kept for the whole scene */
  function cardsScene(C, t, o) {
    const { W, tl } = C;
    const s = mkScene(C, o.bg === "white" ? "bg-white" : "bg-dark");
    const ttl = text(s, o.titre, "t-h1 " + (o.titreClass || (o.bg === "white" ? "c-bleu" : "c-blanc")), { maxW: W - 2 * C.PAD, title: true });
    abs(ttl, C.PAD, 44);
    const g = cardsIn(C, s, t, o);
    fit(C, s); g.check();
    show(tl, ttl, t + 0.05);
    const end = g.play(t + 0.15) + PAUSE;
    // the blue cards leave while the blue hexagon of the transition covers the frame (0.15 s): otherwise the
    // hexagon, of the same blue, merges with them and reads as a big empty panel laid over the cards
    tl.to([...g.cards.map((o2) => o2.c), ...(g.fin ? [g.fin.c] : [])], { autoAlpha: 0, duration: 0.15, ease: "power1.in" }, end);
    return end;
  }

  /**
   * Tutorial: a warning screen, then the scaffold is built step by step, with a numbered pastille,
   * one short text per step (≤ 6 words) and the guideline "Notice du fabricant en priorité." kept on screen.
   * o = { svg (drawing string), groups: [[selectors] per step], notes: { stepIndex: text }, etapes }.
   */
  function tutoScene(C, t, o) {
    const { W, H, T, tl } = C;
    const s = mkScene(C, "bg-white");
    // A. warning: assembly is for trained staff, follow the manufacturer's instructions
    const warn = el("div", "abs", s, { left: 0, top: 0, width: W + "px", height: H + "px", display: "flex", alignItems: "center", justifyContent: "center", gap: "70px" });
    const wi = el("div", "", warn, { flex: "none" }); hexBadge(wi, 300, BLEU, P.inHex("notice", 300, BLANC, BLANC, 0.6));
    const wt = text(warn, T.commun.tuto_avertissement, "t-h1 c-fonce", { maxW: W - 2 * C.PAD - 370 });
    // B. the build
    const band = el("div", "abs", s, { left: C.PAD + "px", top: "36px", display: "flex", alignItems: "center", gap: "26px", background: "var(--bleu)", borderRadius: "26px", padding: "14px 34px 16px 22px" });
    const bi = el("div", "", band, { flex: "none" }); bi.innerHTML = P.icon("notice", 64, BLANC, BLANC);
    const fil = text(band, T.commun.notice_fil, "t-body c-blanc", { maxW: W - 2 * C.PAD - 160, title: true });
    const AW = 860, AH = 860, AX = 40, AY = 190;
    const art = svg("svg", { width: AW, height: AH, viewBox: "0 0 900 900" }, s); abs(art, AX, AY);
    art.innerHTML = o.svg;
    const PX = 960, PW = W - PX - C.PAD;
    const pan = el("div", "abs", s, { left: PX + "px", top: "250px", width: PW + "px" });
    const numBox = el("div", "", pan, { position: "relative", width: "150px", height: "174px" });
    const nums = o.etapes.map((_, i) => { const d = el("div", "abs", numBox, { left: 0, top: 0 }); numHex(d, 150, i + 1, BLEU, BLANC); gsap.set(d, { autoAlpha: 0 }); return d; });
    const stepT = o.etapes.map((e, i) => {
      const n = text(pan, e, "t-big c-fonce", { maxW: PW, group: "st" + i, style: { position: "absolute", left: 0, top: "220px" } });
      return n;
    });
    const notes = {};
    Object.entries(o.notes || {}).forEach(([i, str]) => {
      const n = text(pan, str, "t-body c-bleu", { maxW: PW, group: "st" + i, style: { position: "absolute", left: 0, top: "470px" } });
      notes[i] = n;
    });
    const prog = el("div", "abs", s, { left: PX + "px", top: "900px", display: "flex", gap: "18px" });
    const dots = o.etapes.map((_, i) => { const d = el("div", "", prog); hexBadge(d, 54, BLEU); gsap.set(d, { opacity: 0.2 }); return d; });
    fit(C, s);
    const groups = o.groups.map((sels) => sels.map((q) => art.querySelector(q)).filter(Boolean));
    const all = [].concat(...groups);
    gsap.set(all, { autoAlpha: 0 });
    gsap.set([band, art, prog], { autoAlpha: 0 });
    // a red outline around each new part, measured on the drawing itself
    const hl = groups.map((gs) => {
      const bb = gs.map((g) => g.getBBox()).reduce((a, b) => ({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), x2: Math.max(a.x2, b.x + b.width), y2: Math.max(a.y2, b.y + b.height) }), { x: 1e9, y: 1e9, x2: -1e9, y2: -1e9 });
      const r = svg("rect", { x: bb.x - 16, y: bb.y - 16, width: bb.x2 - bb.x + 32, height: bb.y2 - bb.y + 32, rx: 18, fill: "none", stroke: ROUGE, "stroke-width": 6, "stroke-dasharray": "14 10" }, art);
      gsap.set(r, { autoAlpha: 0 });
      return r;
    });

    let c = read(tl, wt, t + 0.2);                          // "Montage réservé au personnel formé. Suivez la notice du fabricant."
    pop(tl, wi, t + 0.1, { from: 0.5, d: 0.4 });
    tl.to(warn, { autoAlpha: 0, duration: 0.3 }, c);
    c += 0.3;
    tl.to([band, art, prog], { autoAlpha: 1, duration: 0.3 }, c);
    show(tl, fil, c + 0.05);
    c += 0.3;
    o.etapes.forEach((_, i) => {
      if (i) {
        tl.to(nums[i - 1], { autoAlpha: 0, duration: 0.2 }, c);
        hide(tl, stepT[i - 1], c, 0.2); if (notes[i - 1]) hide(tl, notes[i - 1], c, 0.2);
        tl.to(hl[i - 1], { autoAlpha: 0, duration: 0.2 }, c);
        tl.to(dots[i - 1], { opacity: 0.6, duration: 0.2 }, c);
        c += 0.25;
      }
      pop(tl, nums[i], c, { from: 0.5, d: 0.35 });
      tl.to(dots[i], { opacity: 1, duration: 0.25 }, c);
      groups[i].forEach((g, k) => tl.fromTo(g, { autoAlpha: 0, y: -24 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: EASE }, c + 0.05 + k * 0.25));
      tl.fromTo(hl[i], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, c + 0.5);
      const parts = [stepT[i], notes[i]].filter(Boolean);
      const full = showAll(tl, parts, c + 0.3);
      c = full + Math.max(5.2, need(wordsOf(parts)));       // about 6 s per step, more if the text asks for it
    });
    tl.to(hl[hl.length - 1], { autoAlpha: 0, duration: 0.2 }, c - 0.6);
    return c + PAUSE;
  }

  /** guardrail scene: heading kept on screen, then the parts one after the other */
  function guardrailScene(C, t, titre) {
    const { W, tl } = C;
    const s = mkScene(C, "bg-white");
    const ttl = text(s, titre, "t-h1 c-bleu", { maxW: W - 2 * C.PAD, title: true }); abs(ttl, C.PAD, 44);
    const gb = guardrailBlock(C, s, 330);
    fit(C, s); gb.place();
    show(tl, ttl, t + 0.05);
    const end = gb.reveal(tl, t + 0.1);
    return Math.max(end, t + 0.35 + need(plain(ttl))) + PAUSE;
  }

  /**
   * Report scene, long version (video 1): a worker reaches a zone whose marking has fallen; four numbered steps,
   * then five examples to report, a strong positive message, and "never remove a protection".
   */
  function remonteeScene(C, t, R) {
    const { W, H, T, tl } = C;
    const s = mkScene(C, "bg-white");
    const ttl = text(s, R.titre, "t-h1 c-bleu", { maxW: W - 2 * C.PAD, title: true }); abs(ttl, C.PAD, 40);
    // A. the scene and the four steps
    const scA = el("div", "abs", s, { left: 0, top: 0, width: W + "px", height: H + "px" });
    const AX = C.PAD, AY = 150, AW = W - 2 * C.PAD, AH = 490, GR = 440;
    const art = svg("svg", { width: AW, height: AH, viewBox: `0 0 ${AW} ${AH}` }, scA); abs(art, AX, AY);
    art.innerHTML = `<path d="M0 ${GR} H${AW}" stroke="${FONCE}" stroke-width="8"/>
      <rect x="1120" y="${GR - 4}" width="330" height="40" fill="${FONCE}"/>
      <g transform="translate(1040 ${GR})">${post(170, "p1")}</g>
      <g class="p2w" transform="translate(1540 ${GR})"><g class="p2">${post(170)}</g></g>
      ${tape(`M1040 ${GR - 150} Q1240 ${GR + 30} 1500 ${GR - 6}`, 12, "t-down")}
      ${tape(`M1040 ${GR - 150} H1540`, 12, "t-up")}
      <g class="wk"><g class="ws">${person({ body: BLEU, ink: FONCE })}</g></g>`;
    const p2 = art.querySelector(".p2"), tDown = art.querySelector(".t-down"), tUp = art.querySelector(".t-up");
    gsap.set(p2, { rotation: 78, svgOrigin: "0 0" });
    gsap.set(tUp, { autoAlpha: 0 });
    const dg = el("div", "abs", scA, { left: AX + 1200 + "px", top: AY + 60 + "px" }); dg.innerHTML = P.danger(170, "chute");
    const nogo = el("div", "abs", scA, { left: AX + 860 + "px", top: AY + 180 + "px" }); hexBadge(nogo, 120, BLANC, P.inHex("passe_pas", 120, ROUGE, ROUGE, 0.7), ROUGE);
    const okB = el("div", "abs", scA, { left: AX + 1240 + "px", top: AY + 70 + "px" }); hexBadge(okB, 150, BLEU, P.inHex("check", 150, BLANC, BLANC, 0.7));
    // the report channel, said on the phone: in a bubble above the worker, read with step 3
    // beside the worker (on his left, at head height), pointing at his phone: never on the silhouette or the tape
    const bub = el("div", "abs", scA, { left: 0, top: AY + 140 + "px", background: "var(--bleu)", borderRadius: "28px", padding: "18px 30px 22px" });
    el("div", "abs", bub, { right: "-26px", top: "34px", width: 0, height: 0, borderTop: "18px solid transparent", borderBottom: "18px solid transparent", borderLeft: "28px solid var(--bleu)" });
    const canal = text(bub, tx(T.commun.canal_remontee), "t-body c-blanc", { maxW: 640, group: "e3" });
    const ICS = ["stop", "passe_pas", "telephone", "protege"];
    const CW = (W - 2 * C.PAD - 3 * 20) / 4, CY = 650, CH = 400;
    const steps = R.etapes.map((e, i) => {
      const c = el("div", "card", scA, { left: C.PAD + i * (CW + 20) + "px", top: CY + "px", width: CW + "px", height: CH + "px", borderRadius: "34px", padding: "24px 14px", display: "flex", flexDirection: "column", alignItems: "center", gap: "14px", textAlign: "center" });
      const nb = el("div", "abs", c, { left: "18px", top: "16px" }); numHex(nb, 76, i + 1);
      const ib = el("div", "", c); hexBadge(ib, 110, BLANC, P.inHex(ICS[i], 110, BLEU, ROUGE, 0.62));
      const lab = text(c, e, "t-body c-blanc center", { maxW: CW - 28, label: true, group: i === 2 ? "e3" : null, style: { fontWeight: 800 } });
      return { c, ib, lab };
    });
    // B. examples to report
    const scB = el("div", "abs", s, { left: 0, top: 0, width: W + "px", height: H + "px" });
    const ttlB = text(scB, R.exemples_titre, "t-h1 c-bleu", { maxW: W - 2 * C.PAD, title: true }); abs(ttlB, C.PAD, 40);
    const ex = cardsIn(C, scB, 0, { items: R.exemples, y0: 180 });
    // C. the strong, positive message on the dark blue
    const scC = el("div", "abs bg-dark", s, { left: 0, top: 0, width: W + "px", height: H + "px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "60px" });
    const ci = el("div", "", scC); hexBadge(ci, 230, BLANC, P.inHex("telephone", 230, BLEU, ROUGE, 0.6));
    const cBox = el("div", "", scC, { position: "relative", width: W - 2 * C.PAD + "px", height: "230px" });
    const f1 = text(cBox, R.fort_1, "t-h1 c-blanc center", { maxW: W - 2 * C.PAD, style: { position: "absolute", left: 0, right: 0, top: 0 } });
    const f2 = text(cBox, R.fort_2, "t-h1 c-blanc center", { maxW: W - 2 * C.PAD, style: { position: "absolute", left: 0, right: 0, top: 0 } });
    // D. never remove a protection
    const scD = el("div", "abs bg-white", s, { left: 0, top: 0, width: W + "px", height: H + "px", display: "flex", alignItems: "center", justifyContent: "center", gap: "80px" });
    const di = el("div", "", scD, { flex: "none" }); di.innerHTML = P.interdit(380, "retirer_gc");
    const dT = text(scD, R.jamais, "t-h1 c-fonce", { maxW: W - 2 * C.PAD - 460 });
    fit(C, s); ex.check();
    bub.style.left = AX + 760 - 37 - 50 - bub.offsetWidth + "px";   // right edge 50 px left of the worker (at x 760 when he phones)
    gsap.set([scB, scC, scD, dg, nogo, okB, bub], { autoAlpha: 0 });
    gsap.set(steps.map((o) => o.c), { autoAlpha: 0 });

    // A
    show(tl, ttl, t + 0.05);
    tl.fromTo(art, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, t + 0.05);
    const wk = art.querySelector(".wk"), ws = art.querySelector(".ws");
    gsap.set(ws, { scale: 0.95, transformOrigin: "50% 100%" });
    tl.set(wk, { x: -80, y: GR }, t);
    tl.to(wk, { x: 820, duration: 1.5, ease: "power1.out" }, t + 0.15);
    walk(tl, ws, t + 0.15, 1.4);
    pop(tl, dg, t + 1.1, { from: 0.3, d: 0.45 });
    let c = t + 1.7;
    const stepIn = (i, at) => { cardIn(tl, steps[i].c, at); pop(tl, steps[i].ib, at + 0.05, { from: 0.5, d: 0.3 }); };
    // 1. I stop
    pose(tl, ws, "stop", c);
    stepIn(0, c);
    c = show(tl, steps[0].lab, c + 0.15) + LABEL;          // step cards are icon labels: they stay until the end of part A
    // 2. I do not go through
    stepIn(1, c - 0.15);
    tl.to(wk, { x: 760, duration: 0.5, ease: "power1.inOut" }, c - 0.15);
    pop(tl, nogo, c, { from: 0.4, d: 0.35 });
    c = show(tl, steps[1].lab, c) + LABEL;
    // 3. I tell (the channel comes from config.json)
    stepIn(2, c - 0.15);
    pose(tl, ws, "phone", c - 0.15);
    tl.to(nogo, { autoAlpha: 0, duration: 0.2 }, c - 0.15);
    tl.fromTo(bub, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, c - 0.15);
    c = showAll(tl, [steps[2].lab, canal], c) + need(wordsOf([steps[2].lab, canal]));
    // 4. the zone is protected again: the post is raised, the tape is put back
    stepIn(3, c - 0.15);
    pose(tl, ws, "down", c - 0.15);
    tl.to(bub, { autoAlpha: 0, duration: 0.2 }, c);           // the channel stays until it has been read
    tl.to(dg, { autoAlpha: 0, duration: 0.2 }, c - 0.15);
    tl.to(p2, { rotation: 0, svgOrigin: "0 0", duration: 0.45, ease: "power2.out" }, c - 0.15);
    tl.to(tDown, { autoAlpha: 0, duration: 0.25 }, c + 0.1);
    tl.to(tUp, { autoAlpha: 1, duration: 0.25 }, c + 0.15);
    pop(tl, okB, c + 0.35, { from: 0.3, d: 0.4 });
    c = show(tl, steps[3].lab, c) + need(plain(steps[3].lab));
    // B
    tl.to(scA, { autoAlpha: 0, duration: 0.3 }, c);
    hide(tl, ttl, c, 0.3);
    c += 0.3;
    tl.set(scB, { autoAlpha: 1 }, c);
    show(tl, ttlB, c + 0.05);
    c = ex.play(c + 0.15);
    // C
    // soft cross-fade from white to dark blue (0.4 s): the screen underneath leaves at the same time, no jump
    tl.fromTo(scC, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: "sine.inOut" }, c);
    tl.to(scB, { autoAlpha: 0, duration: 0.4, ease: "sine.inOut" }, c);
    c += 0.1;
    pop(tl, ci, c + 0.15, { from: 0.5, d: 0.4 });
    c = read(tl, f1, c + 0.3);                               // "Un doute ? Prévenez-nous, sans hésiter."
    hide(tl, f1, c, 0.25);
    c = read(tl, f2, c + 0.3);                               // "Signaler, c'est protéger les autres."
    // D
    tl.fromTo(scD, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: "sine.inOut" }, c);
    tl.to(scC, { autoAlpha: 0, duration: 0.4, ease: "sine.inOut" }, c);
    c += 0.1;
    pop(tl, di, c + 0.1, { from: 0.5, d: 0.4 });
    c = read(tl, dT, c + 0.3);                               // "Ne retirez jamais une protection, même 5 minutes."
    return c + PAUSE;
  }

  /** Report scene, short version (videos 2 and 3): stop, tell the channel, "reporting protects the others" */
  function remonteeCourte(C, t, o = {}) {
    const { W, H, T, tl } = C;
    const RC = T.commun.remontee_courte;
    const s = mkScene(C, "bg-white");
    const art = svg("svg", { width: 760, height: 900, viewBox: "0 0 900 900" }, s); abs(art, 40, 120);
    const fixe = o.variant !== "roulant";
    // a missing guardrail on the top level, drawn as a red dashed line; the worker stops at the foot
    art.innerHTML = (fixe ? scaffoldFixeSVG() : scaffoldRoulantSVG())
      + `<path d="${fixe ? "M120 62 H640 M120 114 H640" : "M330 264 H570 M330 314 H570"}" stroke="${ROUGE}" stroke-width="10" stroke-dasharray="16 14"/>
      <g class="wk" transform="translate(${fixe ? 50 : 70} 840)"><g transform="scale(0.95)">${person({ body: BLEU, ink: FONCE, pose: "stop" })}</g></g>`;
    const missing = fixe ? [...art.querySelectorAll(".g-gc rect")].slice(6) : [...art.querySelectorAll(".g-gc2 rect")];
    missing.forEach((r) => r.setAttribute("opacity", "0"));
    art.querySelectorAll(".g-verif, .g-dim2m, .g-aplomb").forEach((g) => g.setAttribute("opacity", "0"));
    const RX = 860, RW = W - RX - C.PAD;
    const col = el("div", "abs", s, { left: RX + "px", top: "120px", width: RW + "px", display: "flex", flexDirection: "column", gap: "48px" });
    const t1 = text(col, RC.titre, "t-h1 c-fonce", { maxW: RW });
    const cRow = el("div", "", col, { display: "flex", alignItems: "center", gap: "30px", background: "var(--bleu)", borderRadius: "30px", padding: "22px 30px" });
    const ci = el("div", "", cRow, { flex: "none" }); ci.innerHTML = P.icon("telephone", 110, BLANC, BLANC);
    const cT = text(cRow, tx(T.commun.canal_remontee), "t-big c-blanc", { maxW: RW - 200 });
    const m = text(col, RC.message, "t-h1 c-bleu", { maxW: RW });
    fit(C, s);
    gsap.set(cRow, { autoAlpha: 0 });
    tl.fromTo(art, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, t + 0.05);
    let c = read(tl, t1, t + 0.2);                           // "Anomalie ? Je m'arrête. Je préviens."
    tl.fromTo(cRow, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.3 }, c - 0.1);
    c = read(tl, cT, c);                                     // channel (config.json)
    c = read(tl, m, c);                                      // "Signaler, c'est protéger les autres."
    return c + PAUSE;
  }

  /** Final message: a sign, one or two lines, the logo; centred both ways */
  /** minDur: minimum length of the scene, transition to the closing included (0.15 s of cover) */
  function finalScene(C, t, lines, signHTML, minDur = 0) {
    const { W, H, tl } = C;
    const s = mkScene(C, "bg-white");
    const grp = el("div", "abs", s, { left: 0, top: 0, width: W + "px" });
    const row = el("div", "", grp, { display: "flex", alignItems: "center", justifyContent: "center", gap: "90px" });
    const sign = el("div", "", row, { flex: "none" }); sign.innerHTML = signHTML;
    const TW = 1000, col = el("div", "", row, { width: TW + "px" });
    const ts = lines.map((l, i) => text(col, l, "t-big " + (i ? "c-rouge" : "c-bleu"), { maxW: TW, style: { fontSize: "100px", marginTop: i ? "50px" : 0 } }));
    const { w: lw, h: lh } = C.logo;                       // already capped at 1.3x its file size
    const pad = Math.max(40, Math.round(lh * 0.42));
    const logos = el("div", "", grp, { display: "flex", justifyContent: "center", alignItems: "center", gap: "40px", marginTop: "40px" });
    const lc = el("div", "", logos, { padding: pad + "px", background: "var(--blanc)" });
    const img = el("img", "", lc); img.src = C.logo.src; img.width = lw; img.height = lh; img.alt = "";
    if (C.logoChantier) { const cc = el("div", "", logos, { padding: pad + "px" }); const i2 = el("img", "", cc); i2.src = C.logoChantier.src; i2.width = C.logoChantier.w; i2.height = C.logoChantier.h; }
    fit(C, s);
    grp.style.top = Math.round((H - grp.offsetHeight) / 2) + "px";
    pop(tl, sign, t + 0.1, { from: 0.4, d: 0.5 });
    fadeUp(tl, logos, t + 0.3, { y: 24 });
    let c = t + 0.35;
    ts.forEach((n) => { c = read(tl, n, c); });
    return Math.max(c + PAUSE, t + minDur - 0.15);
  }

  /** Closing: rings close in on the logo's own hexagon (size and place measured in the logo file), solid colours */
  function closing(C, t) {
    const { W, H, T, tl, cfg } = C;
    const s = mkScene(C, "bg-white");
    const blue = cfg.palette.bleu, red = cfg.palette.rouge;
    const { w: lw, h: lh } = C.logo;
    const lx = Math.round((W - lw) / 2), ly = Math.round(H * 0.38);
    const lc = el("div", "abs", s, { left: lx + "px", top: ly + "px", width: lw + "px", height: lh + "px" });
    const img = el("img", "", lc); img.src = C.logo.src; img.width = lw; img.height = lh; img.alt = "";
    const txt = text(s, T.commun.fin_texte, "t-big c-bleu center", { maxW: W - 2 * C.PAD });
    abs(txt, 0, ly + lh + Math.max(70, Math.round(lh * 0.7)), { width: W + "px" });
    let credit = null;
    if (cfg.show_synapsis_credit) {
      credit = el("div", "abs", s, { left: 0, width: W + "px", bottom: "50px", display: "flex", justifyContent: "center", alignItems: "center", gap: "22px" });
      const ci = el("img", "", credit, { height: "56px" }); ci.src = "../" + cfg.logos.synapsis;
      text(credit, T.commun.credit, "t-small c-fonce", { style: { fontWeight: 650 } });
    }
    fit(C, s);
    const k = C.logo.scale || 1, hx = C.logo.hex || { x0: 0, x1: 108, y0: 0, y1: 120, gap0: 74, gap1: 87 };
    const cx = lx + ((hx.x0 + hx.x1) / 2) * k, cy = ly + ((hx.y0 + hx.y1) / 2) * k;
    const R = Math.max(((hx.x1 - hx.x0) * k) / Math.sqrt(3), ((hx.y1 - hx.y0) * k) / 2);
    const g0 = ly + hx.gap0 * k, g1 = ly + hx.gap1 * k, yTop = cy - R, yBot = cy + R;
    const d = hexD(cx, cy, R, 0.1);
    const art = svg("svg", { width: W, height: H, viewBox: `0 0 ${W} ${H}` }, s); abs(art, 0, 0);
    // exact logo colours: every part is a solid fill revealed by a growing clip (no opacity, no colour tween)
    art.innerHTML = `<defs>
        <clipPath id="cfa" clipPathUnits="userSpaceOnUse"><rect class="ra" x="0" y="${yTop - 2}" width="${W}" height="0"/></clipPath>
        <clipPath id="cfb" clipPathUnits="userSpaceOnUse"><rect class="rb" x="0" y="${g1}" width="${W}" height="0"/></clipPath>
        <clipPath id="cfc" clipPathUnits="userSpaceOnUse"><rect class="rc" x="0" y="${g1}" width="${W}" height="0"/></clipPath></defs>
      <g class="rings"></g>
      <g class="hex"><path class="ol" d="${d}" fill="none" stroke="${blue}" stroke-width="6" stroke-linejoin="round"/>
        <path d="${d}" fill="${blue}" clip-path="url(#cfa)"/><path d="${d}" fill="${blue}" clip-path="url(#cfb)"/><path d="${d}" fill="${red}" clip-path="url(#cfc)"/></g>`;
    const hex = art.querySelector(".hex"), ol = art.querySelector(".ol"), rg = art.querySelector(".rings");
    gsap.set(lc, { autoAlpha: 0 });
    const Lo = ol.getTotalLength();
    for (let i = 0; i < 5; i++) {
      const c = svg("circle", { cx, cy, r: R * 1.25, fill: "none", stroke: i % 2 ? red : blue, "stroke-width": 7 }, rg);
      tl.fromTo(c, { scale: 9 - i, opacity: 0, transformOrigin: "50% 50%" }, { scale: 1, opacity: 1, duration: 0.8, ease: "power2.in" }, t + 0.1 + i * 0.1);
      tl.to(c, { opacity: 0, duration: 0.15 }, t + 0.9 + i * 0.1);
    }
    tl.fromTo(ol, { strokeDasharray: Lo, strokeDashoffset: Lo }, { strokeDashoffset: 0, duration: 0.45, ease: "power2.inOut" }, t + 1.05);
    tl.to(art.querySelector(".ra"), { attr: { height: g0 - yTop + 2 }, duration: 0.3, ease: "power1.inOut" }, t + 1.5);
    tl.to(art.querySelector(".rb"), { attr: { height: yBot - g1 + 2 }, duration: 0.2, ease: "power1.inOut" }, t + 1.75);
    tl.set(ol, { visibility: "hidden" }, t + 1.95);
    tl.to(art.querySelector(".rc"), { attr: { height: yBot - g1 + 2 }, duration: 0.3, ease: "power1.inOut" }, t + 2.0);
    tl.fromTo(lc, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: "power1.out" }, t + 2.4);
    tl.set(hex, { visibility: "hidden" }, t + 2.85);
    const rt = read(tl, txt, t + 2.9);
    if (credit) fadeUp(tl, credit, rt, { y: 16 });
    const end = (credit ? read(tl, credit.querySelector(".tx"), rt) : rt) + 1.0;   // then hold the last image 1 s
    tl.to({}, { duration: 0.01 }, end - 0.01);
    return end;
  }

  window.K = {
    BLEU, FONCE, ROUGE, BLANC, mkScene, fit, abs, tx, labelHold, showAll, wordsOf, cardIn, loop, numHex,
    person, pose, walk, tape, post, guardrailSVG, guardrailBlock, scaffoldFixeSVG, scaffoldRoulantSVG, hexBadgeStr,
    LABEL, opening, cardsIn, cardsScene, tutoScene, guardrailScene, remonteeScene, remonteeCourte, finalScene, closing,
  };
})();
