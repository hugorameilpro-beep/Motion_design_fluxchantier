/* The scenes of "Se connecter avec son adresse Vinci". Each builder adds its DOM to the stage and its tweens to the
 * single timeline from `t`, and returns the time at which the next transition starts (after the fixed 0.5 s pause).
 * Reading rules: one idea per screen, at most 3 text blocks at once, every text fully visible and still for
 * max(2.5 s ; 0.5 s per word + 1 s) (label: 2 s, kept until the end of the scene), texts one after the other.
 * The texts inside the redrawn screens are decorative (small); the instruction is always beside them, in large type.
 * Layout: 16:9 = instruction on the left, screen on the right; vertical = instruction on top, screen below. */
(function () {
  const { el, text, show, hide, read, need, plain, words, PAUSE, esc } = L;
  const U = window.UI;
  const tx = (v) => (v && typeof v === "object" ? v.texte : v) || "";

  function mkScene(C) { const s = el("div", "scene", C.stage); gsap.set(s, { autoAlpha: 0 }); return s; }
  const abs = (n, x, y, extra) => Object.assign(n.style, { position: "absolute", left: x + "px", top: y + "px" }, extra || {});
  const fit = (s) => L.fitAll(s, 48);
  const LBL = 2.1;
  /** layout of the two formats */
  const LAY = (C) => C.V
    ? { px: 90, pw: 900, pillY: 110, txtY: 270, progY: 1800, mx: 90, my: 860, center: 540 }
    : { px: 90, pw: 780, pillY: 150, txtY: 320, progY: 960, mx: 960, my: 110, center: 960 };

  /** the 900 × 860 box of a redrawn screen, with its own cursor, click ripple and ring */
  function mockBox(C, s) {
    const Y = LAY(C);
    const m = el("div", "mock", s, { left: Y.mx + "px", top: Y.my + "px", width: "900px", height: "860px" });
    return m;
  }
  function pointer(m) { return U.makePointer(m); }

  /** step panel: numbered pastille, the instruction, a second text or a label, the progress bar */
  function stepPanel(C, s, k) {
    const Y = LAY(C), E = C.T.etapes[k], N = C.T.etapes.length;
    const pill = el("div", "pill abs", s); abs(pill, Y.px, Y.pillY); pill.textContent = String(k + 1);
    const col = el("div", "abs", s, { left: Y.px + "px", top: Y.txtY + "px", width: Y.pw + "px", display: "flex", flexDirection: "column", gap: "46px" });
    const t1 = text(col, E.texte, "t-big c-dk", { maxW: Y.pw });
    const t2 = E.texte_2 ? text(col, E.texte_2, "t-big c-em", { maxW: Y.pw }) : null;
    const lab = E.etiquette ? text(col, E.etiquette, "t-small c-em", { maxW: Y.pw, label: true }) : null;
    const prog = el("div", "prog abs", s); abs(prog, Y.px, Y.progY);
    const bars = Array.from({ length: N }, (_, i) => { const b = el("i", i < k ? "done" : "", prog); return b; });
    return { pill, t1, t2, lab, bars, k };
  }
  /** runs the panel: pastille, progress, texts one after the other; returns { r1 (end of text 1), end (all read) } */
  function playPanel(C, P, t) {
    const { tl } = C;
    tl.fromTo(P.pill, { scale: 0.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.4, ease: "back.out(1.6)" }, t + 0.05);
    tl.set(P.bars[P.k], { attr: { class: "now" } }, t + 0.25);
    tl.fromTo(P.bars[P.k], { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 0.4, ease: "power2.out" }, t + 0.25);
    const r1 = read(tl, P.t1, t + 0.15);
    let end = r1;
    if (P.t2) end = read(tl, P.t2, r1);
    if (P.lab) end = show(tl, P.lab, r1) + Math.max(LBL, need(plain(P.lab)));
    return { r1, end };
  }
  /** a step scene: panel + redrawn screen; `build(m, ctx)` creates the screen and returns actions(tl, t0, r1) → end */
  function stepScene(C, t, k, build) {
    const s = mkScene(C);
    const P = stepPanel(C, s, k);
    const m = mockBox(C, s);
    const ptr = pointer(m);
    const act = build(m, { C, ptr, M: C.T.maquettes, D: C.cfg.donnees_fictives });
    fit(s);
    const tl = C.tl;
    tl.fromTo(m, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: U.SOFT }, t + 0.05);
    const { r1, end } = playPanel(C, P, t);
    const aEnd = act(tl, t + 0.45, r1, m);
    return Math.max(end, aEnd + 0.2) + PAUSE;
  }
  const R = (node, m) => U.rectIn(node, m);
  /** move the cursor onto a node, ring it, click it; returns the click time */
  function ringClick(tl, ptr, m, node, t, d = 1.0, o = {}) {
    const r = R(node, m);
    U.ring(tl, ptr, t, r, t + d + 0.25, o);
    U.cursorTo(tl, ptr, t + 0.1, r.x + Math.min(r.w * 0.5, 120), r.cy, 0.5);
    U.click(tl, ptr, t + d, r.x + Math.min(r.w * 0.5, 120), r.cy);
    return t + d;
  }

  /* ========== 0. Opening ========== */
  function S0(C, t) {
    const { tl, W, H } = C, Y = LAY(C);
    const s = mkScene(C); gsap.set(s, { autoAlpha: 1 });
    const col = el("div", "abs", s, { left: 0, top: 0, width: W + "px", height: H + "px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "40px" });
    const lc = el("div", "logo-card", col, { width: "220px", height: "220px" });
    const img = el("img", "", lc); img.src = "../" + C.cfg.logo; img.alt = "";
    const wm = el("div", "wordmark", col, { fontSize: "64px" }); wm.textContent = C.cfg.appName;
    const tt = text(col, C.T.titre, "t-h1 c-dk center", { maxW: W - 180, title: false, style: { marginTop: "20px" } });
    fit(s);
    tl.fromTo([lc, wm], { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: U.SOFT, stagger: 0.1 }, t + 0.05);
    void Y;
    return read(tl, tt, t + 0.45) + PAUSE;            // "Se connecter avec son adresse Vinci"
  }

  /* ========== 1. Hook ========== */
  function S1(C, t) {
    const { tl, W } = C, Y = LAY(C), D = C.cfg.donnees_fictives;
    const s = mkScene(C);
    const card = el("div", "done-card abs", s, { width: "640px" });
    card.innerHTML = `<div class="big-av">${esc(D.prenom[0] + D.nom[0])}</div><h3>${esc(C.T.maquettes.marque)}</h3><span>${esc(D.email)}</span>`;
    if (C.V) abs(card, (W - 640) / 2, 1000); else abs(card, 1110, 260);
    const col = el("div", "abs", s, { left: Y.px + "px", top: (C.V ? 300 : 330) + "px", width: (C.V ? 900 : 940) + "px", display: "flex", flexDirection: "column", gap: "60px" });
    const a1 = text(col, C.T.accroche_1, "t-h1 c-dk", { maxW: C.V ? 900 : 940 });
    const a2 = text(col, C.T.accroche_2, "t-h1 c-em", { maxW: C.V ? 900 : 940 });
    fit(s);
    tl.fromTo(card, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: U.SOFT }, t + 0.1);
    let c = read(tl, a1, t + 0.15);                    // "Un compte Google avec votre adresse Vinci."
    c = read(tl, a2, c);                               // "Une seule fois."
    return c + PAUSE;
  }

  /* ========== 2. Before starting: the Vinci mailbox open ========== */
  function S2(C, t) {
    const { tl } = C, Y = LAY(C), M = C.T.maquettes;
    const s = mkScene(C);
    const col = el("div", "abs", s, { left: Y.px + "px", top: (C.V ? 200 : 300) + "px", width: Y.pw + "px", display: "flex", flexDirection: "column", gap: "50px" });
    const a1 = text(col, C.T.avant_1, "t-big c-dk", { maxW: Y.pw });
    const a2 = text(col, C.T.avant_2, "t-body c-em", { maxW: Y.pw });
    const m = mockBox(C, s), ptr = pointer(m);
    const w = U.windowCard(m, { title: M.mail_boite });
    const mail = el("div", "mail", w.body);
    mail.innerHTML = `<div class="mh">${esc(M.mail_boite)}</div><div class="empty">${esc(M.mail_vide)}</div>`;
    fit(s);
    tl.fromTo(m, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: U.SOFT }, t + 0.05);
    let c = read(tl, a1, t + 0.15);                    // "Votre boîte mail Vinci ouverte."
    U.ring(tl, ptr, t + 0.6, R(mail, m), c - 0.3, { radius: 32 });
    c = read(tl, a2, c);                               // "Le code arrive dessus."
    return c + PAUSE;
  }

  /* ========== 3–10. The eight steps ========== */
  const S3 = (C, t) => stepScene(C, t, 0, (m, { ptr, M }) => {     // open the account-creation page
    const w = U.windowCard(m, { url: "" });
    const T = U.typeable(w.url.parentNode, C.cfg.lien_creation);
    w.url.remove();
    const f = U.formCard(w.body, M, M.creer_titre, M.nom_sous_titre);
    U.field(f.fields, M.prenom); U.field(f.fields, M.nom);
    gsap.set(f.root, { autoAlpha: 0 });
    return (tl, t0) => {
      const r = R(w.bar, m);
      U.cursorIn(tl, ptr, t0, r.x + 200, r.cy);
      U.ring(tl, ptr, t0, r, t0 + 0.95, { radius: 30 });
      U.click(tl, ptr, t0 + 0.7, r.x + 200, r.cy);
      const e = U.typeIn(tl, T, t0 + 0.9, 16);
      tl.fromTo(f.root, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: U.SOFT }, e + 0.35);
      U.cursorOut(tl, ptr, e + 0.3);
      return e + 0.8;
    };
  });
  const S4 = (C, t) => stepScene(C, t, 1, (m, { ptr, M, D }) => {   // first name and last name, then Suivant
    const w = U.windowCard(m, { url: "" }); w.url.textContent = C.cfg.lien_creation;
    const f = U.formCard(w.body, M, M.creer_titre, M.nom_sous_titre);
    const a = U.field(f.fields, M.prenom), b = U.field(f.fields, M.nom);
    const Ta = U.typeable(a.inp, D.prenom), Tb = U.typeable(b.inp, D.nom);
    return (tl, t0) => {
      const ra = R(a.inp, m), rb = R(b.inp, m), rn = R(f.btn, m);
      U.cursorIn(tl, ptr, t0, ra.x + 120, ra.cy);
      U.ring(tl, ptr, t0, ra, t0 + 1.4);
      U.click(tl, ptr, t0 + 0.55, ra.x + 120, ra.cy);
      const e1 = U.typeIn(tl, Ta, t0 + 0.75, 10);
      U.ring(tl, ptr, e1 + 0.3, rb, e1 + 1.8);
      U.cursorTo(tl, ptr, e1 + 0.3, rb.x + 120, rb.cy, 0.45);
      U.click(tl, ptr, e1 + 0.8, rb.x + 120, rb.cy);
      const e2 = U.typeIn(tl, Tb, e1 + 1.0, 10);
      const c = ringClick(tl, ptr, m, f.btn, e2 + 0.4, 0.9, { radius: 40 });
      void rn;
      return c + 0.4;
    };
  });
  const S5 = (C, t) => stepScene(C, t, 2, (m, { ptr, M }) => {        // date of birth (template) and gender
    const w = U.windowCard(m, { url: "" }); w.url.textContent = C.cfg.lien_creation;
    const f = U.formCard(w.body, M, M.infos_titre, M.infos_sous_titre);
    const row = el("div", "frow", f.fields);
    const d1 = U.field(row, M.jour, { placeholder: M.jour, small: true });
    U.field(row, M.mois, { placeholder: M.mois, small: true, select: true });
    U.field(row, M.annee, { placeholder: M.annee, small: true });
    const g = U.field(f.fields, M.genre, { placeholder: M.genre, select: true });
    void d1;
    return (tl, t0) => {
      const rr = R(row, m), rg = R(g.inp, m);
      U.cursorIn(tl, ptr, t0, rr.x + 90, rr.y + rr.h - 30);
      U.ring(tl, ptr, t0, rr, t0 + 1.6);
      U.ring(tl, ptr, t0 + 1.9, rg, t0 + 3.1);
      U.cursorTo(tl, ptr, t0 + 1.9, rg.x + 120, rg.cy, 0.5);
      U.click(tl, ptr, t0 + 2.5, rg.x + 120, rg.cy);
      const c = ringClick(tl, ptr, m, f.btn, t0 + 3.3, 0.9, { radius: 40 });
      return c + 0.4;
    };
  });
  const S6 = (C, t) => stepScene(C, t, 3, (m, { ptr, M, D }) => {     // the Vinci address
    const w = U.windowCard(m, { url: "" }); w.url.textContent = C.cfg.lien_creation;
    const f = U.formCard(w.body, M, M.email_titre, "");
    const a = U.field(f.fields, M.email_champ);
    const T = U.typeable(a.inp, D.email);
    return (tl, t0) => {
      const ra = R(a.inp, m);
      U.cursorIn(tl, ptr, t0, ra.x + 120, ra.cy);
      U.ring(tl, ptr, t0, ra, t0 + 3.1);
      U.click(tl, ptr, t0 + 0.55, ra.x + 120, ra.cy);
      const e = U.typeIn(tl, T, t0 + 0.75, 16);
      const c = ringClick(tl, ptr, m, f.btn, e + 0.45, 0.9, { radius: 40 });
      return c + 0.4;
    };
  });
  const S7 = (C, t) => stepScene(C, t, 4, (m, { ptr, M, D }) => {     // the code received by mail (a_valider)
    const w = U.windowCard(m, { url: "" }); w.url.textContent = C.cfg.lien_creation;
    Object.assign(w.body.style, { flexDirection: "column", gap: "26px" });
    const mail = el("div", "mail", w.body);
    mail.innerHTML = `<div class="msg"><div class="av"></div><div><b>${esc(M.mail_de)}</b><span>${esc(M.mail_objet)}</span></div></div><div class="code">${esc(D.code)}</div>`;
    const f = U.formCard(w.body, M, M.code_titre, "");
    Object.assign(f.root.style, { padding: "28px 44px 26px" });
    f.root.querySelector("h3").style.marginTop = "10px";
    f.root.querySelector(".fields").style.marginTop = "18px";
    f.root.querySelector(".acts").style.marginTop = "20px";
    const a = U.field(f.fields, M.code_champ);
    const T = U.typeable(a.inp, D.code);
    gsap.set(mail, { autoAlpha: 0 });
    return (tl, t0, r1) => {
      tl.fromTo(mail, { autoAlpha: 0, y: -20 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: U.SOFT }, t0);
      const rc = R(mail.querySelector(".code"), m), ra = R(a.inp, m);
      U.ring(tl, ptr, t0 + 0.6, rc, r1 + 0.2, { radius: 20 });
      // "Recopiez-le." comes at r1: the code is typed in the field
      U.cursorIn(tl, ptr, r1 + 0.2, ra.x + 120, ra.cy);
      U.ring(tl, ptr, r1 + 0.45, ra, r1 + 2.2);
      U.click(tl, ptr, r1 + 0.75, ra.x + 120, ra.cy);
      const e = U.typeIn(tl, T, r1 + 0.95, 8);
      const c = ringClick(tl, ptr, m, f.btn, e + 0.4, 0.9, { radius: 40 });
      return c + 0.4;
    };
  });
  const S8 = (C, t) => stepScene(C, t, 5, (m, { ptr, M }) => {        // password, confirmation, "show password"
    const w = U.windowCard(m, { url: "" }); w.url.textContent = C.cfg.lien_creation;
    const f = U.formCard(w.body, M, M.mdp_titre, "");
    const a = U.field(f.fields, M.mdp_champ), b = U.field(f.fields, M.mdp_confirmer);
    const Ta = U.typeable(a.inp, "••••••••••", "dots"), Tb = U.typeable(b.inp, "••••••••••", "dots");
    const ck = el("div", "check", f.fields); ck.innerHTML = `<i><b></b></i>${esc(M.mdp_afficher)}`;
    const tick = ck.querySelector("b");
    gsap.set(tick, { autoAlpha: 0 });
    return (tl, t0) => {
      const ra = R(a.inp, m), rb = R(b.inp, m), rk = R(ck.querySelector("i"), m);
      U.cursorIn(tl, ptr, t0, ra.x + 120, ra.cy);
      U.ring(tl, ptr, t0, ra, t0 + 1.7);
      U.click(tl, ptr, t0 + 0.5, ra.x + 120, ra.cy);
      const e1 = U.typeIn(tl, Ta, t0 + 0.7, 12);
      U.ring(tl, ptr, e1 + 0.3, rb, e1 + 1.9);
      U.cursorTo(tl, ptr, e1 + 0.3, rb.x + 120, rb.cy, 0.45);
      U.click(tl, ptr, e1 + 0.8, rb.x + 120, rb.cy);
      const e2 = U.typeIn(tl, Tb, e1 + 1.0, 12);
      U.ring(tl, ptr, e2 + 0.3, rk, e2 + 1.3, { radius: 12, pad: 12 });
      U.cursorTo(tl, ptr, e2 + 0.3, rk.cx, rk.cy, 0.45);
      U.click(tl, ptr, e2 + 0.85, rk.cx, rk.cy);
      tl.to(tick, { autoAlpha: 1, duration: 0.15 }, e2 + 0.9);
      const c = ringClick(tl, ptr, m, f.btn, e2 + 1.5, 0.9, { radius: 40 });
      return c + 0.4;
    };
  });
  const S9 = (C, t) => stepScene(C, t, 6, (m, { ptr, M, D }) => {     // account created
    const w = U.windowCard(m, { url: "" }); w.url.textContent = C.cfg.lien_creation;
    const card = el("div", "done-card", w.body);
    card.innerHTML = `<div class="big-av">${esc(D.prenom[0] + D.nom[0])}<span class="tick"></span></div><h3>${esc(M.cree_titre)}</h3><b>${esc(D.prenom + " " + D.nom)}</b><span>${esc(D.email)}</span>`;
    const tick = card.querySelector(".tick");
    gsap.set(tick, { autoAlpha: 0, scale: 0.3 });
    return (tl, t0) => {
      tl.to(tick, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "back.out(2)" }, t0 + 0.3);
      U.ring(tl, ptr, t0 + 0.9, R(card.querySelector("span"), m), t0 + 2.9, { radius: 14, pad: 14 });
      return t0 + 2.9;
    };
  });
  const S10 = (C, t) => stepScene(C, t, 7, (m, { ptr, M, D }) => {    // back on FluxChantier: Continuer avec Google, then the Vinci account
    const w = U.windowCard(m, { title: C.cfg.appName });
    const fc = el("div", "fc", w.body);
    fc.innerHTML = `<div class="logo-card" style="width:150px;height:150px"><img src="../${esc(C.cfg.logo)}" alt=""></div>
      <div class="nm">${esc(C.cfg.appName)}</div><h3>${esc(M.fc_titre)}</h3><div class="gbtn"><span class="pastille"></span>${esc(M.fc_bouton)}</div>`;
    const ch = el("div", "fcard abs", w.body, { left: "110px", top: "70px" });
    ch.innerHTML = `<div class="brandline"><span class="dot"></span>${esc(M.marque)}</div><h3>${esc(M.choix_titre)}</h3><p>${esc(M.choix_sous_titre)}</p><div class="fields" style="gap:10px"></div>`;
    const rows = [...D.autres_comptes.map((a) => ({ ...a, off: true })), { nom: D.prenom + " " + D.nom, email: D.email }];
    const vinci = rows.map((a) => {
      const r = el("div", "acc" + (a.off ? " off" : " vinci"), ch.querySelector(".fields"));
      r.innerHTML = `<div class="av">${esc(a.off ? "" : D.prenom[0] + D.nom[0])}</div><div><b>${esc(a.nom)}</b><span>${esc(a.email)}</span></div>`;
      return r;
    })[rows.length - 1];
    gsap.set(ch, { autoAlpha: 0 });
    return (tl, t0, r1) => {
      const gb = fc.querySelector(".gbtn"), rg = R(gb, m);
      U.cursorIn(tl, ptr, t0, rg.x + 160, rg.cy);
      U.ring(tl, ptr, t0, rg, t0 + 1.5, { radius: 44 });
      U.click(tl, ptr, t0 + 1.25, rg.x + 160, rg.cy);
      // "Choisissez votre compte Vinci." (r1): the account list replaces the sign-in card
      const at = Math.max(t0 + 1.8, r1 - 0.3);
      tl.to(fc, { autoAlpha: 0, duration: 0.3 }, at);
      tl.fromTo(ch, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: U.SOFT }, at + 0.1);
      const rv = R(vinci, m);
      U.ring(tl, ptr, r1 + 0.4, rv, r1 + 2.6, { radius: 20 });
      U.cursorTo(tl, ptr, r1 + 0.6, rv.x + 160, rv.cy, 0.6);
      U.click(tl, ptr, r1 + 2.2, rv.x + 160, rv.cy);
      return r1 + 2.7;
    };
  });

  /* ========== 11. If it gets stuck ========== */
  function S11(C, t) {
    const { tl } = C, Y = LAY(C), B = C.T.bloque;
    const s = mkScene(C);
    const contact = tx(C.cfg.contact_aide).trim();
    const W2 = C.V ? 900 : 1600;
    const col = el("div", "abs", s, { left: Y.px + "px", top: (C.V ? 180 : 140) + "px", width: W2 + "px", display: "flex", flexDirection: "column", gap: C.V ? "80px" : "64px" });
    const ICON = {
      user: `<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-4 4-5.6 7.5-5.6s6.3 1.6 7.5 5.6"/></svg>`,
      mail: `<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"><rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/></svg>`,
      help: `<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.6M12 16.8h.01"/></svg>`,
    };
    const row = (icon, str, cls) => {
      // vertical: the icon above the text, so the text gets the whole width
      const r = el("div", "", col, { display: "flex", flexDirection: C.V ? "column" : "row", alignItems: C.V ? "flex-start" : "center", gap: C.V ? "24px" : "40px" });
      const ic = el("div", "", r, { flex: "none", width: "120px", height: "120px", borderRadius: "50%", background: "var(--grad-btn)", display: "grid", placeItems: "center" });
      ic.innerHTML = ICON[icon];
      const n = text(r, str, cls, { maxW: C.V ? W2 : W2 - 160 });
      gsap.set(ic, { autoAlpha: 0 });
      return { ic, n };
    };
    const rows = [row("user", B.existant, "t-big c-dk"), row("mail", tx(B.indesirables), "t-big c-dk")];
    if (contact) rows.push(row("help", tx(B.aide) + " " + contact, "t-big c-em"));
    fit(s);
    let c = t + 0.15;
    rows.forEach((o) => { tl.fromTo(o.ic, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(1.6)" }, c - 0.05); c = read(tl, o.n, c); });
    return c + PAUSE;
  }

  /* ========== 12. Final message ========== */
  function S12(C, t) {
    const { tl, W, H } = C;
    const s = mkScene(C);
    const col = el("div", "abs", s, { left: 0, top: 0, width: W + "px", height: H + "px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "56px" });
    const lc = el("div", "logo-card", col, { width: "170px", height: "170px" });
    const img = el("img", "", lc); img.src = "../" + C.cfg.logo; img.alt = "";
    const f = text(col, C.T.final, "t-h1 c-dk center", { maxW: W - 180 });
    fit(s);
    tl.fromTo(lc, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: U.SOFT }, t + 0.05);
    void H;
    return read(tl, f, t + 0.2) + PAUSE;               // "Un compte, une adresse : vous êtes connecté."
  }

  /* ========== 13. Closing: the Synapsis S draws itself (tuto-pwa), FluxChantier below, no size jump ========== */
  function S13(C, t) {
    const { tl, W, H } = C;
    const s = mkScene(C);
    const col = el("div", "abs", s, { left: 0, top: 0, width: W + "px", height: H + "px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "50px" });
    const lg = U.logoS(C.V ? 380 : 320, C.cfg.logo_synapsis); col.appendChild(lg);
    const chip = el("div", "", col, { display: "flex", alignItems: "center", gap: "26px" });
    const lc = el("div", "logo-card", chip, { width: "110px", height: "110px" });
    const img = el("img", "", lc); img.src = "../" + C.cfg.logo; img.alt = "";
    const nm = el("div", "wordmark", chip, { fontSize: "64px" }); nm.textContent = C.cfg.appName;
    const br = el("div", "wordmark", col, { fontSize: "56px", color: "var(--em)" }); br.textContent = C.T.fin_signature;
    // FluxChantier is on screen from the start while the S draws itself (no near-empty frame, no size change)
    tl.fromTo(chip, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, t + 0.05);
    U.drawS(tl, lg, t + 0.05, 1.3);
    tl.fromTo(br, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, t + 1.1);
    const end = t + 4.0;                              // the last image stays on screen
    tl.to({}, { duration: 0.01 }, end - 0.01);
    void H;
    return end;
  }

  window.SCENES = [
    ["S0", "Ouverture", S0], ["S1", "Accroche", S1], ["S2", "Avant de commencer", S2],
    ["S3", "Étape 1 : la page de création", S3], ["S4", "Étape 2 : prénom et nom", S4], ["S5", "Étape 3 : naissance et genre", S5],
    ["S6", "Étape 4 : adresse Vinci", S6], ["S7", "Étape 5 : le code par mail", S7], ["S8", "Étape 6 : mot de passe", S8],
    ["S9", "Étape 7 : compte créé", S9], ["S10", "Étape 8 : Continuer avec Google", S10], ["S11", "Si ça bloque", S11],
    ["S12", "Message final", S12], ["S13", "Fin (logo)", S13],
  ];
})();
