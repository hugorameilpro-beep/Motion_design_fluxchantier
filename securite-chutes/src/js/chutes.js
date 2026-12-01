/* Video 1: "Chutes de hauteur et de plain-pied : on les évite". Scenes specific to this video; the shared ones
 * (opening, cards, report scene, final message, closing) come from commun.js. */
(function () {
  const { el, svg, text, pop, hexBadge, EASE, show, hide, read, need, plain, PAUSE } = L;
  const { BLEU, FONCE, ROUGE, BLANC, mkScene, fit, abs, showAll, wordsOf, labelHold, person, pose, walk } = K;
  const V = (C) => C.T.chutes;

  /* 1. Hook: a worker walks backwards on a floor with no edge protection, tips over the edge, the image freezes */
  function S1(C, t) {
    const { W, H, tl, cfg } = C, T = V(C);
    const s = mkScene(C, "bg-white");
    const art = svg("svg", { width: W, height: H, viewBox: `0 0 ${W} ${H}` }, s); abs(art, 0, 0);
    const SL = 660, EDGE = 1250;
    art.innerHTML = `<path d="M0 1040 H${W}" stroke="${FONCE}" stroke-width="8"/>
      <g stroke="${BLEU}" stroke-width="22" stroke-linecap="round">${[200, 700, 1200].map((x) => `<path d="M${x} ${SL + 50} V1040"/>`).join("")}</g>
      <rect x="0" y="${SL}" width="${EDGE}" height="50" fill="${FONCE}"/><path d="M0 ${SL} H${EDGE}" stroke="${BLEU}" stroke-width="6"/>
      <g stroke="${BLEU}" stroke-width="22" stroke-linecap="round" opacity=".35"><path d="M1200 ${SL} V420"/></g>
      <rect x="1500" y="900" width="170" height="140" rx="6" fill="${BLEU}" opacity=".25"/>
      <g class="wk"><g class="wf"><g transform="scale(-1 1)">${person({ body: BLEU, ink: FONCE })}</g></g></g>
      <rect class="flash" x="0" y="0" width="${W}" height="${H}" fill="${BLANC}"/>`;
    const wk = art.querySelector(".wk"), wf = art.querySelector(".wf"), flash = art.querySelector(".flash");
    const dg = el("div", "abs", s, { left: "1320px", top: "520px" }); dg.innerHTML = P.danger(220, "chute");
    const tt = text(s, T.accroche, "t-h1 c-fonce", { maxW: 1000 }); abs(tt, C.PAD, 150);
    const ch = cfg.show_chiffres ? text(s, C.T.commun.chiffres, "t-body c-bleu", { maxW: 1000 }) : null;
    if (ch) abs(ch, C.PAD, 400);
    fit(C, s);
    gsap.set(flash, { opacity: 0 }); gsap.set(dg, { autoAlpha: 0 });
    tl.fromTo(art, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, t + 0.05);
    tl.set(wk, { x: 820, y: SL }, t);
    tl.to(wk, { x: EDGE - 30, duration: 1.8, ease: "power1.inOut" }, t + 0.2);       // walking backwards, looking away
    walk(tl, wf, t + 0.2, 1.8);
    const f = t + 2.0;
    pose(tl, wf, "up", f);
    tl.to(wf, { rotation: 36, svgOrigin: "0 0", duration: 0.45, ease: "power2.in" }, f);   // tips over the edge…
    tl.fromTo(flash, { opacity: 0 }, { opacity: 0.75, duration: 0.06 }, f + 0.45);         // …and the image freezes
    tl.to(flash, { opacity: 0, duration: 0.35 }, f + 0.51);
    pop(tl, dg, f + 0.55, { from: 0.3, d: 0.4 });
    let c = read(tl, tt, f + 0.6);                          // "Un instant d'inattention suffit."
    if (ch) c = read(tl, ch, c);
    return c + PAUSE;
  }

  /* 2. Two kinds of falls: split screen */
  function S2(C, t) {
    const { W, H, tl } = C, T = V(C).types;
    const s = mkScene(C, "bg-dark");
    const half = (x, bg, title, items, icons) => {
      const p = el("div", "abs", s, { left: x + "px", top: 0, width: W / 2 + "px", height: H + "px", background: bg, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: "110px", gap: "70px" });
      const h = text(p, title, "t-h1 c-blanc center", { maxW: W / 2 - 120, group: "ty-h" });   // both headings read together
      const list = el("div", "", p, { display: "flex", flexDirection: "column", gap: "34px", width: W / 2 - 220 + "px" });
      const g = "ty-l";                                     // the six labels of both columns come together
      const cells = items.map((it, i) => {
        const cell = el("div", "", list, { display: "flex", alignItems: "center", gap: "40px" });
        const ib = el("div", "", cell, { flex: "none" }); hexBadge(ib, 150, BLANC, P.inHex(icons[i], 150, BLEU, ROUGE, 0.62));
        const lab = text(cell, it, "t-body c-blanc", { maxW: W / 2 - 220 - 190, label: true, group: g });
        return { ib, lab };
      });
      return { h, cells };
    };
    const A = half(0, "var(--fonce)", T.hauteur, T.hauteur_items, ["echafaudage", "tremie", "bord_dalle"]);
    const B = half(W / 2, "var(--bleu)", T.plain_pied, T.plain_pied_items, ["sol_encombre", "cable", "glissant"]);
    fit(C, s);
    // both columns at once: headings, icons and their labels together (no empty half, no icon before its label);
    // everything stays until the end, held for the reading time of all its words (each label far more than 2 s)
    const at = t + 0.15, nodes = [A.h, B.h, ...A.cells.map((o) => o.lab), ...B.cells.map((o) => o.lab)];
    [...A.cells, ...B.cells].forEach((o) => tl.fromTo(o.ib, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: "power1.out" }, at));
    const full = showAll(tl, nodes, at);
    return full + Math.max(K.LABEL, need(wordsOf(nodes))) + PAUSE;
  }

  /* 4. The rule: collective protection first, the harness last; the guardrail; a closed floor opening */
  function S4(C, t) {
    const { W, H, tl } = C, T = V(C).regle;
    const s = mkScene(C, "bg-white");
    // A. two levels
    const A = el("div", "abs", s, { left: 0, top: 0, width: W + "px", height: H + "px" });
    const c1 = el("div", "card", A, { left: C.PAD + "px", top: "90px", width: W - 2 * C.PAD + "px", height: "450px", borderRadius: "44px", padding: "34px 50px", display: "flex", flexDirection: "column", justifyContent: "center", gap: "26px" });
    const ic1 = el("div", "", c1, { display: "flex", alignItems: "center", gap: "18px" });
    const n1 = el("div", "", ic1, { flex: "none", marginRight: "24px" }); K.numHex(n1, 110, 1);
    const icons1 = ["garde_corps", "plancher", "echafaudage"].map((id) => { const d = el("div", "", ic1); hexBadge(d, 140, BLANC, P.inHex(id, 140, BLEU, ROUGE, 0.62)); return d; });
    const t1 = text(c1, T.niveau_1, "t-big c-blanc", { maxW: W - 2 * C.PAD - 100 });
    const c2 = el("div", "card", A, { left: (W - 1240) / 2 + "px", top: "600px", width: "1240px", height: "300px", borderRadius: "40px", padding: "30px 44px", background: "var(--fonce)", display: "flex", alignItems: "center", gap: "40px" });
    const n2 = el("div", "", c2, { flex: "none" }); K.numHex(n2, 100, 2);
    const ic2 = el("div", "", c2, { flex: "none" }); hexBadge(ic2, 170, BLANC, P.inHex("harnais", 170, BLEU, ROUGE, 0.62));
    const t2 = text(c2, T.niveau_2, "t-big c-blanc", { maxW: 1240 - 88 - 100 - 170 - 80 });
    // B. the guardrail
    const B = el("div", "abs", s, { left: 0, top: 0, width: W + "px", height: H + "px" });
    const ttlB = text(B, C.T.commun.garde_corps.titre, "t-h1 c-bleu", { maxW: W - 2 * C.PAD, title: true }); abs(ttlB, C.PAD, 44);
    const gb = K.guardrailBlock(C, B, 330);
    // C. a floor opening: closed by a guardrail, or by a fixed floor
    const Cc = el("div", "abs", s, { left: 0, top: 0, width: W + "px", height: H + "px" });
    const art = svg("svg", { width: 1600, height: 520, viewBox: "0 0 1600 520" }, Cc); abs(art, (W - 1600) / 2, 110);
    const fl = (x0, x1) => `<rect x="${x0}" y="400" width="${x1 - x0}" height="40" fill="${FONCE}"/>`;
    art.innerHTML = `${fl(0, 180)}${fl(520, 1000)}${fl(1340, 1600)}
      <rect x="180" y="400" width="340" height="120" fill="${FONCE}" opacity=".18"/><rect x="1000" y="400" width="340" height="120" fill="${FONCE}" opacity=".18"/>
      <g class="gcT"><rect x="170" y="240" width="18" height="160" fill="${BLEU}"/><rect x="512" y="240" width="18" height="160" fill="${BLEU}"/>
        <rect x="150" y="246" width="400" height="18" rx="7" fill="${BLEU}"/><rect x="170" y="320" width="360" height="13" rx="6" fill="${BLEU}"/><rect x="170" y="378" width="360" height="22" fill="${ROUGE}"/></g>
      <g class="plT"><rect x="970" y="370" width="400" height="30" rx="4" fill="${BLEU}"/><g fill="${BLANC}">${[1000, 1100, 1240, 1340].map((x) => `<circle cx="${x}" cy="385" r="8"/>`).join("")}</g></g>
      <text class="ou" x="760" y="300" text-anchor="middle" font-family="Inter" font-weight="900" font-size="84" fill="${BLEU}">${L.esc(C.T.commun.ou)}</text>`;
    const tC = text(Cc, T.tremie, "t-h1 c-fonce center", { maxW: W - 2 * C.PAD }); abs(tC, 0, 720, { width: W + "px" });
    fit(C, s); gb.place();
    gsap.set([B, Cc], { autoAlpha: 0 }); gsap.set([c1, c2], { autoAlpha: 0 });

    K.cardIn(tl, c1, t + 0.1);
    pop(tl, n1, t + 0.2, { from: 0.4, d: 0.3 });
    icons1.forEach((d, i) => pop(tl, d, t + 0.25 + i * 0.1, { from: 0.4, d: 0.35 }));
    let c = read(tl, t1, t + 0.4);                          // "Protection collective d'abord : garde-corps, plancher, échafaudage"
    K.cardIn(tl, c2, c - 0.15);
    pop(tl, ic2, c - 0.05, { from: 0.4, d: 0.35 });
    c = read(tl, t2, c);                                    // "Harnais : en dernier recours"
    tl.to(A, { autoAlpha: 0, duration: 0.3 }, c);
    c += 0.3;
    tl.set(B, { autoAlpha: 1 }, c);
    show(tl, ttlB, c + 0.05);
    c = Math.max(gb.reveal(tl, c + 0.1), c + 0.35 + need(plain(ttlB)));
    tl.to(B, { autoAlpha: 0, duration: 0.3 }, c);
    c += 0.3;
    tl.fromTo(Cc, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, c);
    tl.fromTo(art.querySelector(".gcT"), { autoAlpha: 0, y: -30 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: EASE }, c + 0.2);
    tl.fromTo(art.querySelector(".plT"), { autoAlpha: 0, y: -30 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: EASE }, c + 0.35);
    tl.fromTo(art.querySelector(".ou"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, c + 0.3);
    c = read(tl, tC, c + 0.4);                              // "Fermée : garde-corps ou plancher fixé."
    return c + PAUSE;
  }

  window.VIDEOS = window.VIDEOS || {};
  window.VIDEOS.chutes = (C) => {
    const T = V(C);
    return [
      ["S0", "Ouverture (logo)", (C2, t) => K.opening(C2, t)],
      ["S1", "Accroche", S1],
      ["S2", "Deux types de chutes", S2],
      ["S3", "Endroits à risque", (C2, t) => K.cardsScene(C2, t, { titre: T.endroits_titre, items: T.endroits })],
      ["S4", "La règle : protection collective", S4],
      ["S5", "Plain-pied : les causes", (C2, t) => K.cardsScene(C2, t, { titre: T.causes_titre, items: T.causes, y0: 250 })],
      ["S6", "Bons réflexes au sol", (C2, t) => K.cardsScene(C2, t, { titre: T.reflexes_titre, items: T.reflexes, bg: "white", cols: 2 })],
      ["S7", "À vous de nous prévenir", (C2, t) => K.remonteeScene(C2, t, T.remontee)],
      ["S8", "Message final", (C2, t) => K.finalScene(C2, t, [T.final_1, T.final_2], P.danger(440, "chute"))],
      ["S9", "Fin (logo)", (C2, t) => K.closing(C2, t)],
    ];
  };
})();
