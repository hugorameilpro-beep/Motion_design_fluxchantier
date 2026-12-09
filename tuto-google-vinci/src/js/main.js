/* Entry point: ?format=horizontal (1920×1080, default) | vertical (1080×1920), ?lang=fr (texts from config.json).
 * Builds the scenes and ONE paused GSAP timeline exposed as window.tl (the renderer seeks it frame by frame). */
(function () {
  const params = new URLSearchParams(location.search);
  const FORMAT = params.get("format") === "vertical" ? "vertical" : "horizontal";
  const RENDER = params.has("render");
  const SIZE = { horizontal: [1920, 1080], vertical: [1080, 1920] };
  const TRANS = [0.15, 0.15];                        // the wave transition: 0.15 s to cover, 0.15 s to uncover (0.3 s)
  gsap.ticker.lagSmoothing(0);

  async function boot() {
    const cfg = await (await fetch("../config.json", { cache: "no-store" })).json();
    const lang = params.get("lang") || cfg.langue || "fr";
    const T = Object.assign({}, cfg.textes.fr, cfg.textes[lang] || {});
    T.maquettes = Object.assign({}, cfg.textes.fr.maquettes, (cfg.textes[lang] || {}).maquettes || {});
    T.bloque = Object.assign({}, cfg.textes.fr.bloque, (cfg.textes[lang] || {}).bloque || {});
    document.documentElement.lang = lang;
    const [W, H] = SIZE[FORMAT], V = FORMAT === "vertical";
    document.body.classList.add(V ? "v" : "h", RENDER ? "render" : "dev");
    const stage = document.getElementById("stage");
    Object.assign(stage.style, { width: W + "px", height: H + "px" });
    await Promise.all([600, 700, 800, 850].map((w) => document.fonts.load(`${w} 64px Inter`, "AÉàçœ«»")));
    await document.fonts.ready;
    await Promise.all([cfg.logo, cfg.logo_synapsis].map((src) => new Promise((res) => { const i = new Image(); i.onload = i.onerror = res; i.src = "../" + src; })));

    // background: drifting logo ribbons (as in the PWA tutorials)
    const rib = document.getElementById("ribbons");
    rib.setAttribute("width", W); rib.setAttribute("height", H); rib.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const cols = [UI.COL.mint, UI.COL.lime, UI.COL.em], groups = [];
    [[H - 150, 0], [H - 60, 1.1], [120, 2.2]].forEach(([y, ph], i) => {
      const g = L.svg("g", {}, rib);
      for (let k = 0; k < 3; k++) L.svg("path", { d: UI.wavePath(-1200, W + 1200, y + k * 24, 40, 620, ph + k * 0.35), fill: "none", stroke: cols[(k + i) % 3], "stroke-width": 12, "stroke-linecap": "round", opacity: i === 2 ? 0.14 : 0.2 }, g);
      groups.push(g);
    });

    const tl = gsap.timeline({ paused: true });
    window.tl = tl;
    const C = { cfg, T, V, W, H, stage, tl };
    const wipe = UI.buildWaveWipe(stage, W, H, TRANS[0], TRANS[1]);
    window.__transOut = TRANS[1];                    // read by the shared checks (../outils-video/lisibilite.js)
    const labels = {};
    let t = 0, prev = null;
    window.SCENES.forEach(([id, label, build], i) => {
      const start = i === 0 ? 0 : wipe(tl, t);       // the same wave transition everywhere
      const before = stage.querySelectorAll(".scene").length;
      t = build(C, start);
      labels[id] = label;
      window.__marks = (window.__marks || []).concat([[id, +start.toFixed(2), +t.toFixed(2)]]);
      const sc = stage.querySelectorAll(".scene")[before];
      if (prev) { tl.set(prev, { autoAlpha: 0 }, start); tl.set(sc, { autoAlpha: 1 }, start); }
      prev = sc;
    });
    stage.appendChild(document.getElementById("wipe"));
    const D = tl.duration();
    groups.forEach((g, i) => tl.fromTo(g, { x: 0 }, { x: (i % 2 ? 1 : -1) * 260, duration: D, ease: "none" }, 0));
    tl.seek(0);
    checkTexts(48);
    if (!RENDER) devUI(tl, W, H);
    return { duration: tl.duration(), format: FORMAT, lang, W, H, report: window.__report, scenes: window.__marks || [], labels, transIn: TRANS[0], transOut: TRANS[1] };
  }

  /** content rules: ≤ 6 words per line, minimum size (48 px, 56 px secondary, 72 px main), nothing wider than its box */
  function checkTexts(min) {
    document.querySelectorAll(".tx").forEach((n) => {
      const fs = parseFloat(getComputedStyle(n).fontSize), floor = +(n.dataset.min || min);
      if (fs < floor - 0.5) L.report("taille", n, `${fs} px < ${floor} px`);
      [...n.querySelectorAll(".ln")].map((l) => l.textContent).forEach((l) => {
        const w = l.split(/\s+/).filter((x) => /[\p{L}\p{N}]/u.test(x)).length;
        if (w > 6) L.report("mots", n, `${w} mots : « ${l} »`);
      });
    });
  }

  function devUI(tl, W, H) {
    const bar = document.getElementById("devbar"); bar.hidden = false;
    const stage = document.getElementById("stage"), holder = document.createElement("div");
    stage.parentNode.insertBefore(holder, stage); holder.appendChild(stage);
    const fitStage = () => { const s = Math.min((innerHeight - 90) / H, (innerWidth - 40) / W); stage.style.transform = `scale(${s})`; holder.style.width = W * s + "px"; holder.style.height = H * s + "px"; };
    fitStage(); addEventListener("resize", fitStage);
    const scrub = document.getElementById("scrub"), clock = document.getElementById("clock"), play = document.getElementById("play");
    scrub.max = tl.duration();
    const show = () => { scrub.value = tl.time(); clock.textContent = tl.time().toFixed(2) + " s"; };
    tl.eventCallback("onUpdate", show);
    scrub.addEventListener("input", () => { tl.pause(); tl.seek(+scrub.value); play.textContent = "▶"; show(); });
    play.addEventListener("click", () => { if (tl.paused()) { if (tl.progress() >= 1) tl.seek(0); tl.play(); play.textContent = "❚❚"; } else { tl.pause(); play.textContent = "▶"; } });
    addEventListener("keydown", (e) => { if (e.code === "Space") { e.preventDefault(); play.click(); } });
    const t0 = params.get("t"); if (t0) tl.seek(+t0);
    show();
    if (window.__report.length) console.table(window.__report);
  }

  window.__ready = boot().catch((e) => { document.body.insertAdjacentHTML("beforeend", `<pre style="color:red;position:fixed;top:0;left:0;z-index:999;background:#fff">${e.stack || e}</pre>`); throw e; });
})();
