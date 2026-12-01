/* Video 2: "Échafaudage fixe : bien le monter, bien l'utiliser". Specific scenes: hook, who may assemble it;
 * the others are shared (commun.js). */
(function () {
  const { el, svg, text, pop, hexBadge, EASE, show, read, PAUSE } = L;
  const { BLEU, FONCE, ROUGE, BLANC, mkScene, fit, abs, person } = K;
  const V = (C) => C.T.fixe;
  /** the "manufacturer's instructions" card names the scaffold system when config.json gives it */
  const withSystem = (C, items) => items.map((it) => (it.id === "notice" && C.cfg.systeme_echafaudage && C.cfg.systeme_echafaudage.nom
    ? { ...it, texte: C.T.commun.notice_systeme.replace("{systeme}", C.cfg.systeme_echafaudage.nom) } : it));

  /* 1. Hook: a complete, reassuring scaffold */
  function S1(C, t) {
    const { W, tl } = C, T = V(C);
    const s = mkScene(C, "bg-white");
    const art = svg("svg", { width: 860, height: 860, viewBox: "0 0 900 900" }, s); abs(art, W - C.PAD - 860, 150);
    art.innerHTML = K.scaffoldFixeSVG() + `<g transform="translate(380 166)"><g transform="scale(0.62)">${person({ body: BLEU, ink: FONCE })}</g></g>`;
    const l1 = text(s, T.accroche_1, "t-h1 c-fonce", { maxW: 880 }); abs(l1, C.PAD, 300);
    const l2 = text(s, T.accroche_2, "t-h1 c-rouge", { maxW: 880 }); abs(l2, C.PAD, 560);
    fit(C, s);
    tl.fromTo(art, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: EASE }, t + 0.05);
    let c = read(tl, l1, t + 0.3);                          // "L'échafaudage vous protège…"
    c = read(tl, l2, c);                                    // "…s'il est bien monté."
    return c + PAUSE;
  }

  /* 2. Who may assemble it: trained staff, under a competent person; not trained: hands off; same system */
  function S2(C, t) {
    const { W, H, tl } = C, T = V(C).qui;
    const s = mkScene(C, "bg-white");
    const A = el("div", "abs", s, { left: 0, top: 0, width: W + "px", height: H + "px" });
    const art = svg("svg", { width: 760, height: 760, viewBox: "0 0 760 760" }, A); abs(art, C.PAD, 200);
    art.innerHTML = `<path d="M0 700 H760" stroke="${FONCE}" stroke-width="8"/>
      <g transform="translate(230 700) scale(1.45)">${person({ body: BLEU, ink: FONCE })}</g>
      <g transform="translate(560 700) scale(-1.45 1.45)">${person({ body: FONCE, ink: FONCE, hi: BLANC })}</g>`;
    const b1 = el("div", "abs", A, { left: C.PAD + 40 + "px", top: "150px" }); hexBadge(b1, 150, BLEU, P.inHex("forme", 150, BLANC, BLANC, 0.62));
    const b2 = el("div", "abs", A, { left: C.PAD + 560 + "px", top: "150px" }); hexBadge(b2, 150, BLEU, P.inHex("controle", 150, BLANC, BLANC, 0.62));
    const col = el("div", "abs", A, { left: "940px", top: "230px", width: W - 940 - C.PAD + "px", display: "flex", flexDirection: "column", gap: "70px" });
    const t1 = text(col, T.t1, "t-h1 c-bleu", { maxW: W - 940 - C.PAD });
    const t2 = text(col, T.t2, "t-big c-fonce", { maxW: W - 940 - C.PAD });
    const B = el("div", "abs", s, { left: 0, top: 0, width: W + "px", height: H + "px" });
    const sg = el("div", "abs", B, { left: C.PAD + 40 + "px", top: "130px" }); sg.innerHTML = P.interdit(360, "main");
    const t3 = text(B, T.t3, "t-h1 c-rouge", { maxW: W - 600 - C.PAD }); abs(t3, 600, 200);
    const card = el("div", "card", B, { left: C.PAD + "px", top: "620px", width: W - 2 * C.PAD + "px", height: "330px", borderRadius: "44px", padding: "30px 50px", display: "flex", alignItems: "center", gap: "50px" });
    const ci = el("div", "", card, { flex: "none" }); hexBadge(ci, 220, BLANC, P.inHex("meme_systeme", 220, BLEU, ROUGE, 0.62));
    const t4 = text(card, T.carte, "t-big c-blanc", { maxW: W - 2 * C.PAD - 100 - 270 });
    fit(C, s);
    gsap.set(B, { autoAlpha: 0 }); gsap.set(card, { autoAlpha: 0 });

    tl.fromTo(art, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, t + 0.05);
    pop(tl, b1, t + 0.3, { from: 0.4, d: 0.35 });
    let c = read(tl, t1, t + 0.2);                          // "Montage, démontage, modification : personnel formé."
    pop(tl, b2, c - 0.2, { from: 0.4, d: 0.35 });
    c = read(tl, t2, c);                                    // "Sous la direction d'une personne compétente."
    tl.to(A, { autoAlpha: 0, duration: 0.3 }, c);
    c += 0.3;
    tl.set(B, { autoAlpha: 1 }, c);
    pop(tl, sg, c + 0.05, { from: 0.5, d: 0.4 });
    c = read(tl, t3, c + 0.15);                             // "Pas formé ? Vous n'y touchez pas."
    K.cardIn(tl, card, c - 0.15);
    pop(tl, ci, c - 0.05, { from: 0.5, d: 0.35 });
    c = read(tl, t4, c);                                    // "Même système, même fabricant : pas de mélange."
    return c + PAUSE;
  }

  window.VIDEOS = window.VIDEOS || {};
  window.VIDEOS.fixe = (C) => {
    const T = V(C);
    return [
      ["S0", "Ouverture (logo)", (C2, t) => K.opening(C2, t)],
      ["S1", "Accroche", S1],
      ["S2", "Qui peut le monter ?", S2],
      ["S3", "Avant de commencer", (C2, t) => K.cardsScene(C2, t, { titre: T.avant_titre, items: withSystem(C2, T.avant) })],
      ["S4", "Tuto : le montage en 7 étapes", (C2, t) => K.tutoScene(C2, t, {
        svg: K.scaffoldFixeSVG(), etapes: T.tuto.etapes,
        groups: [[".g-calage"], [".g-cadres", ".g-contrevent"], [".g-planchers"], [".g-gc"], [".g-ancrages"], [".g-charge"], [".g-verif"]],
      })],
      ["S5", "Avant de monter dessus", (C2, t) => K.cardsScene(C2, t, { titre: T.dessus_titre, items: T.dessus, bg: "white", mode: "check", fin: T.dessus_message })],
      ["S6", "Les interdits", (C2, t) => K.cardsScene(C2, t, { titre: T.interdits_titre, items: T.interdits, bg: "white", mode: "interdit", titreClass: "c-rouge" })],
      ["S7", "Les contrôles", (C2, t) => K.cardsScene(C2, t, { titre: T.controles_titre, items: T.controles })],
      ["S8", "Remonter l'information", (C2, t) => K.remonteeCourte(C2, t, { variant: "fixe" })],
      ["S9", "Message final", (C2, t) => K.finalScene(C2, t, [T.final_1], P.mandatory(440, "garde_corps"), 5)],
      ["S10", "Fin (logo)", (C2, t) => K.closing(C2, t)],
    ];
  };
  window.VIDEOS.withSystem = withSystem;
})();
