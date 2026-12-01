/* Pictograms drawn in SVG (strings), ISO 7010 style. Colours are always palette variables.
 * Line icons use a 100×100 box: c = main stroke colour, a = accent (red marks, missing parts, arrows).
 * Signs: mandatory (blue disc), danger (red triangle, "!" or "fall"), prohibition (red ring + slash). */
(function () {
  const B = "var(--bleu)", F = "var(--fonce)", R = "var(--rouge)", W = "var(--blanc)";
  const wrap = (inner, size, vb = "0 0 100 100") => `<svg viewBox="${vb}" width="${size}" height="${size}" fill="none" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
  const line = (c, w = 6) => `stroke="${c}" stroke-width="${w}" fill="none"`;
  const ladder = (c) => `<g ${line(c)}><path d="M30 94 L40 6 M70 94 L60 6 M34 76 H67 M36 56 H64 M38 36 H62 M39 18 H61"/></g>`;
  const bulb = (c) => `<g ${line(c)}><path d="M50 14 C33 14 24 27 26 40 C28 51 37 55 39 64 H61 C63 55 72 51 74 40 C76 27 67 14 50 14 Z"/><path d="M41 74 H59 M43 84 H57"/></g>`;
  const frame = (c) => `<path d="M20 94 V8 M80 94 V8" ${line(c)}/>`;

  const icons = {
    /* ---- where people fall from a height ---- */
    tremie: (c, a) => `<g ${line(c)}><path d="M6 40 H34 M66 40 H94 M6 54 H34 M66 54 H94 M34 40 V54 M66 40 V54"/></g><g ${line(a)}><path d="M50 30 V84 M40 74 L50 84 L60 74"/></g>`,
    bord_dalle: (c, a) => `<g ${line(c)}><path d="M6 36 H58 V50 H6"/><path d="M58 58 V84" stroke-dasharray="4 9"/><path d="M50 92 H94"/></g><g ${line(a)}><path d="M76 24 V72 M66 62 L76 72 L86 62"/></g>`,
    echafaudage: (c) => `<g ${line(c)}><path d="M20 94 V8 M80 94 V8 M14 30 H86 M14 62 H86 M20 30 L80 62 M20 62 L80 94"/></g>`,
    echelle: (c) => ladder(c),
    escalier: (c, a) => `<g ${line(c)}><path d="M6 92 H26 V74 H44 V56 H62 V38 H80 V20 H94"/></g><g ${line(a, 5)}><path d="M16 60 L76 6" stroke-dasharray="6 10"/></g>`,
    /* ---- same-level falls ---- */
    sol_encombre: (c, a) => `<g ${line(c)}><path d="M4 90 H96"/><rect x="10" y="58" width="26" height="32" rx="3"/><path d="M44 86 L90 70"/><rect x="62" y="34" width="22" height="22" rx="3" transform="rotate(14 73 45)"/></g><g ${line(a, 5)}><path d="M44 30 L52 44 M56 24 V40"/></g>`,
    cable: (c, a) => `<g ${line(c)}><path d="M4 90 H96"/><path d="M6 80 C24 62 38 92 54 76 C66 64 76 82 84 72"/><rect x="80" y="56" width="14" height="16" rx="3"/></g><g ${line(a, 5)}><path d="M28 40 L36 54 M40 34 V50"/></g>`,
    glissant: (c, a) => `<g ${line(c)}><path d="M4 92 H96"/><path d="M70 14 V46 M56 22 L84 38 M56 38 L84 22"/></g><path d="M30 14 C30 14 20 30 20 37 A10 10 0 0 0 40 37 C40 30 30 14 30 14 Z" fill="${c}"/><ellipse cx="50" cy="80" rx="36" ry="7" fill="${a}"/>`,
    eclairage: (c, a) => `${bulb(c)}<path d="M18 86 L84 14" ${line(a, 7)}/>`,
    precipitation: (c, a) => `<g ${line(c)}><circle cx="64" cy="16" r="8"/><path d="M60 28 L50 54 M58 34 L74 44 M56 36 L40 32 M50 54 L64 70 L60 90 M50 54 L38 72 L22 74"/></g><g ${line(a, 5)}><path d="M4 42 H24 M8 56 H28 M4 70 H20"/></g>`,
    /* ---- good habits on the ground ---- */
    ranger: (c, a) => `<g ${line(c)}><path d="M16 52 H84 L78 92 H22 Z"/><path d="M16 52 L28 40 H72 L84 52"/></g><g ${line(a)}><path d="M50 4 V34 M40 24 L50 34 L60 24"/></g>`,
    passage: (c, a) => `<g ${line(c)}><path d="M18 94 L36 8 M82 94 L64 8"/></g><g ${line(a)}><path d="M40 78 L50 66 L60 78 M42 52 L50 42 L58 52 M44 28 L50 20 L56 28"/></g>`,
    cable_leve: (c, a) => `<g ${line(c)}><path d="M4 92 H96 M8 22 H92"/><path d="M26 22 V32 C26 38 34 38 34 32 M66 22 V32 C66 38 74 38 74 32"/></g><path d="M6 46 C26 38 46 50 66 42 C78 38 88 42 94 46" ${line(a)}/>`,
    lampe: (c, a) => `${bulb(c)}<g ${line(a, 5)}><path d="M10 34 H2 M90 34 H98 M18 10 L12 4 M82 10 L88 4 M50 4 V-4"/></g>`,
    nettoyer: (c, a) => `<g ${line(c)}><path d="M26 90 L38 32 H52 L64 90 Z M18 90 H72"/><path d="M90 8 L80 66 M70 66 H88 L92 86 H66 Z"/></g><g ${line(a, 7)}><path d="M32 64 H58"/></g>`,
    /* ---- to report ---- */
    balisage_tombe: (c, a) => `<g ${line(c)}><path d="M4 90 H96 M14 90 V36 M86 90 V36"/></g><path d="M14 44 Q40 94 86 84" stroke="${a}" stroke-width="8" stroke-dasharray="10 8" fill="none"/>`,
    zone_non_balisee: (c, a) => `<g ${line(c)}><path d="M4 90 H96"/></g><path d="M12 84 L28 62 H88 L72 84 Z" ${line(a, 5)} stroke-dasharray="7 7"/><text x="50" y="48" text-anchor="middle" font-family="Inter" font-weight="900" font-size="44" fill="${c}">?</text>`,
    garde_corps_manquant: (c, a) => `<g ${line(c)}><path d="M4 72 H96 M10 72 V26 M90 72 V26 M10 28 H34 M66 28 H90 M10 50 H34 M66 50 H90"/></g><g ${line(a, 5)}><path d="M40 28 H60 M40 50 H60" stroke-dasharray="5 6"/></g>`,
    tremie_ouverte: (c, a) => `<g ${line(c)}><path d="M6 40 H32 M68 40 H94"/></g><g ${line(a)}><path d="M32 40 V90 M68 40 V90 M50 52 V82 M42 74 L50 82 L58 74"/></g>`,
    echafaudage_incomplet: (c, a) => `<g ${line(c)}><path d="M20 94 V8 M80 94 V8 M14 62 H86 M20 62 L80 94"/></g><path d="M14 30 H86" ${line(a, 7)} stroke-dasharray="7 9"/>`,
    /* ---- the rule ---- */
    garde_corps: (c, a) => `<g ${line(c)}><path d="M4 84 H96 M14 84 V20 M86 84 V20 M8 22 H92 M8 50 H92"/></g><rect x="10" y="70" width="80" height="12" fill="${a || c}"/>`,
    plancher: (c) => `<g ${line(c)}><rect x="8" y="24" width="84" height="52" rx="3"/><path d="M8 41 H92 M8 58 H92"/></g>`,
    harnais: (c, a) => `<g ${line(c)}><circle cx="50" cy="20" r="9"/><path d="M34 36 H66 L70 70 H30 Z"/><path d="M36 38 L64 66 M64 38 L36 66"/><path d="M42 70 L38 96 M58 70 L62 96"/></g><path d="M50 36 V2" ${line(a, 5)}/>`,
    /* ---- scaffolds ---- */
    notice: (c, a) => `<g ${line(c)}><path d="M50 22 C38 14 22 14 10 18 V84 C22 80 38 80 50 88 C62 80 78 80 90 84 V18 C78 14 62 14 50 22 Z"/><path d="M50 22 V88"/></g><g ${line(a, 5)}><path d="M22 34 H40 M22 48 H40 M60 34 H78 M60 48 H78"/></g>`,
    sol_stable: (c, a) => `<g ${line(c)}><path d="M4 88 H96"/><rect x="12" y="54" width="76" height="22" rx="4"/></g><ellipse cx="50" cy="65" rx="10" ry="6" ${line(a, 5)}/><path d="M30 30 H70" ${line(c, 5)}/>`,
    pieces: (c, a) => `<g ${line(c)}><path d="M18 80 L54 44"/><path d="M54 44 C50 32 58 20 72 22 L62 32 L66 40 L74 36 L82 26 C84 40 72 48 62 46"/></g><path d="M56 78 L66 88 L88 64" ${line(a, 7)}/>`,
    controle: (c, a) => `<g ${line(c)}><rect x="20" y="14" width="60" height="80" rx="6"/><rect x="36" y="6" width="28" height="16" rx="4"/></g><path d="M34 56 L46 68 L68 42" ${line(a, 8)}/>`,
    acces: (c, a) => `${ladder(c)}<g ${line(a)}><path d="M88 74 V22 M78 32 L88 22 L98 32"/></g>`,
    charge: (c, a) => `<g ${line(c)}><path d="M30 36 H70 L82 90 H18 Z"/><circle cx="50" cy="22" r="10"/></g><path d="M36 64 H64" ${line(a, 6)}/>`,
    calendrier: (c, a) => `<g ${line(c)}><rect x="10" y="18" width="80" height="74" rx="6"/><path d="M10 38 H90 M30 8 V26 M70 8 V26"/></g><g fill="${a}"><rect x="22" y="50" width="14" height="12" rx="2"/><rect x="43" y="50" width="14" height="12" rx="2"/><rect x="64" y="50" width="14" height="12" rx="2"/><rect x="22" y="70" width="14" height="12" rx="2"/></g>`,
    jour: (c, a) => `<circle cx="50" cy="50" r="18" ${line(c)}/><g ${line(a, 6)}><path d="M50 6 V18 M50 82 V94 M6 50 H18 M82 50 H94 M19 19 L27 27 M73 73 L81 81 M19 81 L27 73 M73 27 L81 19"/></g>`,
    intemperies: (c, a) => `<path d="M26 62 C10 62 8 40 26 38 C28 20 52 16 60 32 C72 26 88 34 84 50 C94 52 94 62 80 62 Z" ${line(c)}/><path d="M52 66 L42 82 H56 L46 98" ${line(a, 6)}/><g ${line(c, 5)}><path d="M24 72 L20 82 M74 72 L70 82"/></g>`,
    mise_en_service: (c, a) => `<g ${line(c)}><path d="M22 94 V8"/><path d="M22 12 H80 L70 30 L80 48 H22"/></g><path d="M40 72 L52 84 L80 56" ${line(a, 7)}/>`,
    surcharger: (c, a) => `<g ${line(c)}><path d="M6 72 H94 M16 72 V94 M84 72 V94"/><rect x="18" y="44" width="24" height="26" rx="3"/><rect x="46" y="44" width="24" height="26" rx="3"/><rect x="32" y="16" width="24" height="26" rx="3"/><rect x="62" y="16" width="24" height="26" rx="3"/></g><g ${line(a, 5)}><path d="M14 4 V30 M8 24 L14 30 L20 24"/></g>`,
    modifier: (c, a) => `${frame(c)}<path d="M20 50 H80" ${line(c)}/><g ${line(a)}><path d="M30 86 L62 54"/><path d="M62 54 C58 42 66 30 80 32 L70 42 L74 50 L82 46 L90 36 C92 50 80 58 70 56"/></g>`,
    retirer_gc: (c, a) => `<g ${line(c)}><path d="M4 84 H96 M14 84 V30 M86 84 V30 M8 56 H92"/></g><g ${line(a)}><path d="M18 24 L70 8 M62 2 L74 8 L66 18"/></g><rect x="10" y="72" width="80" height="12" fill="${c}"/>`,
    retirer_plancher: (c, a) => `<g ${line(c)}><path d="M6 66 H36 M64 66 H94 M12 66 V94 M88 66 V94"/></g><g ${line(a)}><path d="M36 50 L70 30"/><path d="M58 14 L76 26"/></g>`,
    sans_controle: (c, a) => `${ladder(c)}<g ${line(a, 6)}><circle cx="84" cy="22" r="13"/><path d="M84 15 V22 M84 28 V29"/></g>`,
    /* ---- mobile scaffold ---- */
    plaque: (c, a) => `<g ${line(c)}><rect x="10" y="18" width="70" height="64" rx="6"/><path d="M22 36 H52 M22 50 H46 M22 64 H52"/></g><g ${line(a)}><path d="M88 84 V18 M80 26 L88 18 L96 26"/></g>`,
    roues: (c, a) => `<g ${line(c)}><circle cx="44" cy="68" r="20"/><path d="M44 48 V12 M30 12 H58"/></g><circle cx="44" cy="68" r="5" fill="${c}"/><path d="M60 54 L88 46" ${line(a, 8)}/>`,
    un_plancher: (c, a) => `<g ${line(c)}><path d="M20 94 V6 M80 94 V6 M14 70 H86 M14 32 H86"/></g><rect x="36" y="12" width="28" height="18" rx="3" fill="${a}"/>`,
    vent: (c, a) => `<g ${line(c)}><path d="M6 34 H62 C76 34 80 18 68 14 C60 12 56 20 60 24"/><path d="M6 70 H48"/></g><path d="M6 52 H82 C96 52 96 72 82 74 C74 74 72 66 76 62" ${line(a)}/>`,
    arrime: (c, a) => `<g ${line(c)}><rect x="18" y="34" width="64" height="52" rx="4"/><path d="M4 92 H96"/></g><g ${line(a, 6)}><path d="M18 58 H82 M50 34 V86"/></g>`,
    anomalie: (c, a) => `<g ${line(c)}><rect x="16" y="12" width="56" height="78" rx="6"/><path d="M28 32 H58 M28 46 H52"/></g><g ${line(a, 7)}><path d="M80 40 V70 M80 84 V86"/></g>`,
    meme_systeme: (c, a) => `<g ${line(c)}><rect x="8" y="30" width="34" height="40" rx="17"/><rect x="58" y="30" width="34" height="40" rx="3"/></g><g ${line(a, 7)}><path d="M42 20 L58 80 M58 20 L42 80"/></g>`,
    forme: (c, a) => `<g ${line(c)}><circle cx="40" cy="22" r="12"/><path d="M18 94 V54 C18 42 28 38 40 38 C52 38 62 42 62 54 V94"/></g><path d="M64 70 L74 80 L94 56" ${line(a, 8)}/>`,
    main: (c) => `<path d="M38 94 V56 L28 42 C25 36 33 31 38 37 L44 46 V16 C44 10 52 10 52 16 V40 V10 C52 4 60 4 60 10 V40 V14 C60 8 68 8 68 14 V42 V24 C68 18 76 18 76 24 V64 C76 82 66 94 54 94 Z" ${line(c)}/>`,
    /* ---- the report steps ---- */
    stop: (c, a) => `<path d="M36 94 V56 L26 42 C23 36 31 31 36 37 L42 46 V16 C42 10 50 10 50 16 V40 V10 C50 4 58 4 58 10 V40 V14 C58 8 66 8 66 14 V42 V24 C66 18 74 18 74 24 V64 C74 82 64 94 52 94 Z" ${line(c)}/>`,
    passe_pas: (c, a) => `<circle cx="50" cy="50" r="40" ${line(c)}/><rect x="24" y="42" width="52" height="16" rx="4" fill="${a}"/>`,
    telephone: (c, a) => `<g ${line(c)}><rect x="26" y="8" width="40" height="84" rx="8"/><path d="M40 80 H52"/></g><g ${line(a, 6)}><path d="M76 34 C82 40 82 50 76 56 M86 26 C96 38 96 52 86 64"/></g>`,
    protege: (c, a) => `<g ${line(c)}><path d="M4 90 H96 M14 90 V36 M86 90 V36"/></g><path d="M14 44 H86" stroke="${a}" stroke-width="9" stroke-dasharray="11 9" fill="none"/><path d="M34 66 L46 78 L68 54" ${line(c, 7)}/>`,
    bouclier: (c, a) => `<path d="M50 8 L86 20 V46 C86 70 70 86 50 94 C30 86 14 70 14 46 V20 Z" ${line(c)}/><path d="M34 50 L46 62 L68 38" ${line(a, 8)}/>`,
    check: (c) => `<path d="M24 53 L42 71 L78 31" ${line(c, 11)}/>`,
  };

  const icon = (name, size, c = W, a) => wrap(icons[name](c, a || c), size);
  /** icon scaled into a hexagon badge of width w (L.hexBadge) */
  const inHex = (name, w, c, a, k = 0.62) => {
    const h = w * 1.1547, s = (w * k) / 100;
    return `<g transform="translate(${((w - 100 * s) / 2).toFixed(1)} ${((h - 100 * s) / 2).toFixed(1)}) scale(${s.toFixed(3)})">${icons[name](c, a || c)}</g>`;
  };
  /** icon placed in a 200×200 sign box, centred, given size */
  const place = (name, k, c, a, dy = 0) => { const s = (200 * k) / 100; return `<g transform="translate(${(100 - 50 * s).toFixed(1)} ${(100 - 50 * s + dy).toFixed(1)}) scale(${s.toFixed(3)})" stroke-linecap="round" stroke-linejoin="round">${icons[name](c, a || c)}</g>`; };

  /** ISO 7010 style mandatory sign: blue disc, white border, white pictogram */
  function mandatory(size, name = "garde_corps") {
    return `<svg viewBox="0 0 200 200" width="${size}" height="${size}">
      <circle cx="100" cy="100" r="96" fill="${B}" stroke="${W}" stroke-width="7"/>${place(name, 0.62, W, W)}</svg>`;
  }
  /** triangular danger sign, palette red: "!" or a person falling from an edge (W008 style) */
  function danger(size, kind = "!") {
    const d = L.roundedPath([[100, 10], [192, 170], [8, 170]], 18);
    const inner = kind === "chute"
      ? `<g fill="${F}"><path d="M58 152 H100 V140 H62 Z"/><rect x="100" y="140" width="10" height="16"/><path d="M110 152 H142 V156 H110 Z"/></g>
         <g stroke="${F}" stroke-width="10" stroke-linecap="round" fill="none"><path d="M112 104 L98 128"/><path d="M98 128 L84 120 M98 128 L94 142"/><path d="M110 108 L126 100 M108 112 L94 104"/></g>
         <circle cx="120" cy="90" r="10" fill="${F}"/>`
      : `<rect x="90" y="56" width="20" height="66" rx="10" fill="${F}"/><circle cx="100" cy="145" r="12" fill="${F}"/>`;
    return `<svg viewBox="0 0 200 180" width="${size}" height="${size * 0.9}"><path d="${d}" fill="${W}" stroke="${R}" stroke-width="17" stroke-linejoin="round"/>${inner}</svg>`;
  }
  /** prohibition sign: white disc, red ring, dark pictogram, red slash on top */
  function interdit(size, name) {
    return `<svg viewBox="0 0 200 200" width="${size}" height="${size}">
      <circle cx="100" cy="100" r="88" fill="${W}" stroke="${R}" stroke-width="18"/>${place(name, 0.56, F, F)}
      <path d="M38 38 L162 162" stroke="${R}" stroke-width="18" stroke-linecap="butt"/></svg>`;
  }
  /** the prohibition ring + slash only, to lay over a hexagon badge of width w */
  const interditOver = (w) => { const h = w * 1.1547, r = w * 0.4; return `<g><circle cx="${w / 2}" cy="${h / 2}" r="${r}" fill="none" stroke="${R}" stroke-width="${w * 0.07}"/>
    <path d="M${w / 2 - r * 0.7} ${h / 2 - r * 0.7} L${w / 2 + r * 0.7} ${h / 2 + r * 0.7}" stroke="${R}" stroke-width="${w * 0.07}"/></g>`; };

  window.P = { mandatory, danger, interdit, interditOver, icon, icons, inHex };
})();
