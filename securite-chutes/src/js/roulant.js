/* Video 3: "Échafaudage roulant : montage et utilisation". Specific scenes: hook (it rolls, it tips over),
 * moving the tower; the others are shared (commun.js). */
(function () {
  const { el, svg, text, pop, show, read, PAUSE } = L;
  const { BLEU, FONCE, ROUGE, mkScene, fit, abs, person } = K;
  const V = (C) => C.T.roulant;
  const hideIn = (art, sels) => sels.forEach((q) => art.querySelectorAll(q).forEach((g) => g.setAttribute("opacity", "0")));

  /* 1. Hook: the tower rolls in, then tips */
  function S1(C, t) {
    const { W, tl } = C, T = V(C);
    const s = mkScene(C, "bg-white");
    const art = svg("svg", { width: 860, height: 860, viewBox: "0 0 900 900" }, s); abs(art, W - C.PAD - 860, 150);
    art.innerHTML = `<g class="tw">${K.scaffoldRoulantSVG()}</g>`;
    hideIn(art, [".g-stabs", ".g-aplomb", ".g-verif", ".g-freins", ".g-dim2m"]);
    const tw = art.querySelector(".tw");
    const ground = art.querySelector("path");                 // the ground line stays still
    art.insertBefore(ground, tw);
    const dg = el("div", "abs", s, { left: W - C.PAD - 860 + 40 + "px", top: "170px" }); dg.innerHTML = P.danger(200);
    const l1 = text(s, T.accroche_1, "t-h1 c-fonce", { maxW: 800 }); abs(l1, C.PAD, 330);
    const l2 = text(s, T.accroche_2, "t-h1 c-rouge", { maxW: 800 }); abs(l2, C.PAD, 520);
    fit(C, s);
    gsap.set(dg, { autoAlpha: 0 });
    tl.fromTo(tw, { x: -900 }, { x: 0, duration: 1.6, ease: "power2.out" }, t + 0.05);
    let c = read(tl, l1, t + 0.3);                          // "Il roule."
    tl.to(tw, { rotation: 9, svgOrigin: "555 840", duration: 0.7, ease: "power2.in" }, c - 0.3);   // …and tips over
    pop(tl, dg, c + 0.3, { from: 0.3, d: 0.4 });
    c = read(tl, l2, c);                                    // "Il bascule aussi."
    return c + PAUSE;
  }

  /* 6. Moving the tower: nobody on it, nothing loose, wheels locked again */
  function S6(C, t) {
    const { W, tl } = C, T = V(C).deplacer;
    const s = mkScene(C, "bg-white");
    const art = svg("svg", { width: 780, height: 780, viewBox: "0 0 900 900" }, s); abs(art, C.PAD - 20, 180);
    art.innerHTML = K.scaffoldRoulantSVG() + `<g transform="translate(450 362)"><g transform="scale(0.62)">${person({ body: BLEU, ink: FONCE })}</g></g>
      <path d="M140 700 H40 M70 670 L40 700 L70 730" stroke="${FONCE}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <g class="ban"><circle cx="450" cy="470" r="400" fill="none" stroke="${ROUGE}" stroke-width="44"/><path d="M167 187 L733 753" stroke="${ROUGE}" stroke-width="44"/></g>`;
    hideIn(art, [".g-aplomb", ".g-verif", ".g-stabs", ".g-dim2m"]);
    const ban = art.querySelector(".ban");
    const x0 = 960;
    const tt = text(s, T.interdit, "t-h1 c-fonce", { maxW: W - x0 - C.PAD, em: "c-rouge" }); abs(tt, x0, 200);
    const g = K.cardsIn(C, s, t, { items: T.items, x0, x1: W - C.PAD, y0: 520, y1: 1000, cols: 1 });
    fit(C, s); g.check();
    tl.fromTo(art, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, t + 0.05);
    tl.fromTo(ban, { autoAlpha: 0, scale: 1.2, transformOrigin: "50% 50%" }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(1.6)" }, t + 0.4);
    let c = read(tl, tt, t + 0.4, { hold: 3 });             // "Personne dessus : INTERDIT"
    c = g.play(c);
    return c + PAUSE;
  }

  window.VIDEOS = window.VIDEOS || {};
  window.VIDEOS.roulant = (C) => {
    const T = V(C);
    const ws = window.VIDEOS.withSystem || ((C2, x) => x);
    return [
      ["S0", "Ouverture (logo)", (C2, t) => K.opening(C2, t)],
      ["S1", "Accroche", S1],
      ["S2", "Avant de commencer", (C2, t) => K.cardsScene(C2, t, { titre: T.avant_titre, items: ws(C2, T.avant) })],
      ["S3", "Tuto : le montage en 7 étapes", (C2, t) => K.tutoScene(C2, t, {
        svg: K.scaffoldRoulantSVG(), etapes: T.tuto.etapes, notes: { 4: T.tuto.plancher_2m },
        groups: [[".g-roues"], [".g-freins"], [".g-base", ".g-stabs"], [".g-aplomb"], [".g-et1", ".g-gc1", ".g-pl1", ".g-dim2m", ".g-et2", ".g-gc2"], [".g-pl2"], [".g-verif"]],
      })],
      ["S4", "Garde-corps", (C2, t) => K.guardrailScene(C2, t, C2.T.commun.garde_corps.titre)],
      ["S5", "En service", (C2, t) => K.cardsScene(C2, t, { titre: T.service_titre, items: T.service })],
      ["S6", "Déplacer l'échafaudage", S6],
      ["S7", "Vérifications", (C2, t) => K.cardsScene(C2, t, { titre: T.verifs_titre, items: T.verifs, bg: "white" })],
      ["S8", "Remonter l'information", (C2, t) => K.remonteeCourte(C2, t, { variant: "roulant" })],
      ["S9", "Message final", (C2, t) => K.finalScene(C2, t, [T.final_1], P.mandatory(440, "roues"), 5)],
      ["S10", "Fin (logo)", (C2, t) => K.closing(C2, t)],
    ];
  };
})();
