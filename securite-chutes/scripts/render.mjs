// `npm run render -- --video chutes|fixe|roulant|all [--lang fr] [--no-strict] [--sans-audio]`
// `npm run render -- --video chutes --stills 3,9.5 [--scenes] [--lisibilite] [--controle]`
// Deterministic render: seek the GSAP timeline frame by frame at 30 fps, screenshot each frame as PNG, then assemble
// with ffmpeg (H.264), and mix the soundtrack (scripts/audio.mjs: background score + intro and outro jingles timed
// from output/timings.json) as AAC 192 kb/s. --sans-audio also writes the silent version (<name>_muet.mp4). 16:9 only. Every render runs the reading-rules check (strict: the render stops
// on a problem), writes one image per text and contact sheets in output/controle/<video>/, then checks the MP4 for
// anomalies, updates output/timings.json and prints the time of each scene and the points to validate.
import { chromium } from "playwright";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { serve, ROOT } from "./serve.mjs";
import { lisibilite, imagesLecture, planches, controle } from "../../outils-video/controles.mjs";   // shared with securite-bruit and -poussieres
import { genererAudio } from "./audio.mjs";

const FPS = 30, W = 1920, H = 1080;
const FILES = { chutes: "securite_chutes_horizontal", fixe: "securite_echafaudage_fixe_horizontal", roulant: "securite_echafaudage_roulant_horizontal" };
const args = process.argv.slice(2);
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
const stills = opt("--stills") ? opt("--stills").split(",").map(Number) : null;
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "config.json"), "utf8"));
const lang = opt("--lang") || cfg.langue || "fr";
const suffix = lang === (cfg.langue || "fr") ? "" : "_" + lang;
const asked = (opt("--video") || "all").split(",").filter(Boolean);
const bad = asked.filter((v) => v !== "all" && !FILES[v]);
if (bad.length) { console.error(`Vidéo inconnue : ${bad.join(", ")} (possibles : chutes, fixe, roulant, all)`); process.exit(1); }
const todo = asked.includes("all") ? Object.keys(FILES) : [...new Set(asked)];
const workers = Number(process.env.WORKERS || 4);
const OUT = path.join(ROOT, "output");
// anomalies accepted on purpose (shown as "attendu", not counted)
const ATTENDU = (ids) => [{ kind: "écran presque vide", scene: ids[ids.length - 1], why: "l'hexagone se dessine à la taille réelle de celui du logo" }];

if (spawnSync("ffmpeg", ["-version"]).status !== 0) {
  console.error("ffmpeg est introuvable. Installez-le : sudo apt install ffmpeg (Linux) · brew install ffmpeg (macOS) · winget install ffmpeg (Windows)");
  process.exit(1);
}
const server = await serve(0);
const port = server.address().port;
let browser;
try {
  browser = await chromium.launch({ args: ["--force-color-profile=srgb", "--font-render-hinting=none"], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
} catch (e) {
  console.error("Chromium pour Playwright est introuvable. Installez-le : npx playwright install chromium (ou CHROMIUM_PATH=/chemin/vers/chromium)");
  throw e;
}

async function openPage(video) {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => console.error("  erreur page :", e.message));
  await page.goto(`http://127.0.0.1:${port}/src/index.html?video=${video}&lang=${lang}&render=1`);
  const info = await page.evaluate(() => window.__ready);
  return { page, info };
}
const shoot = async (page, t, file) => {
  await page.evaluate((tt) => { window.tl.seek(tt, false); }, t);   // braces: never ship the Timeline object back
  await page.screenshot({ path: file, type: "png" });
};
const ff = (a) => {
  const r = spawnSync("ffmpeg", ["-loglevel", "error", "-y", ...a], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("ffmpeg a échoué : " + a.join(" "));
};
/** time of each scene, from its start to the start of the next one (transition included) */
function sceneTimes(info) {
  const sc = info.scenes || [];
  return sc.map(([id, start], i) => ({ id, label: info.labels[id] || id, debut: +start.toFixed(2), duree: +((i + 1 < sc.length ? sc[i + 1][1] : info.duration) - start).toFixed(2) }));
}
function printScenes(info) {
  console.log(`  ${"Scène".padEnd(36)} début    durée`);
  for (const s of sceneTimes(info)) console.log(`  ${(s.id + "  " + s.label).padEnd(36)} ${s.debut.toFixed(2).padStart(6)} s ${s.duree.toFixed(2).padStart(6)} s`);
  console.log(`  ${"Total".padEnd(36)}          ${info.duration.toFixed(2).padStart(6)} s`);
}
const printReport = (info) => {
  if (!info.report.length) return console.log("  textes : OK (taille ≥ 48 px, 56 px secondaires, 72 px principaux ; 6 mots par ligne ; largeur)");
  for (const r of info.report) console.warn(`  ⚠ ${r.kind} — ${r.msg} — « ${r.text} »`);
};
/** every text flagged "a_valider" in config.json */
function aValider(o, p = "", out = []) {
  if (Array.isArray(o)) o.forEach((x, i) => aValider(x, `${p}[${i}]`, out));
  else if (o && typeof o === "object") {
    if (o.a_valider) out.push({ chemin: p, texte: (o.texte || o.nom || (o.etapes ? o.etapes.map((e, i) => `${i + 1}. ${e}`).join(" / ") : "") || o.note || "").replace(/\n/g, " ") });
    for (const [k, v] of Object.entries(o)) if (v && typeof v === "object") aValider(v, p ? `${p}.${k}` : k, out);
  }
  return out;
}
async function readability(page, info, dir) {
  const r = await lisibilite(page, { labels: info.labels });
  const lect = path.join(ROOT, "frames", "lecture", info.video);
  await imagesLecture(page, r.rows, lect, shoot);
  planches(lect, dir, "planche_lecture");
  return r.bad;
}
fs.mkdirSync(OUT, { recursive: true });
const timingsFile = path.join(OUT, "timings.json");
const timings = fs.existsSync(timingsFile) ? JSON.parse(fs.readFileSync(timingsFile, "utf8")) : {};
const summary = [];
let anomalies = 0;

for (const video of todo) {
  const name = FILES[video] + suffix;
  const dirCtl = path.join(OUT, "controle", video);
  console.log(`\n=== ${video} → output/${name}.mp4`);
  if (stills) {
    const dir = path.join(ROOT, "frames", "stills");
    fs.mkdirSync(dir, { recursive: true });
    const { page, info } = await openPage(video);
    printReport(info);
    for (const t of stills) await shoot(page, t, path.join(dir, `${video}_${t.toFixed(2)}.png`));
    console.log(`${video} : ${stills.length} image(s) dans frames/stills/ (durée ${info.duration.toFixed(2)} s)`);
    if (args.includes("--scenes") || args.includes("--lisibilite")) printScenes(info);
    if (args.includes("--lisibilite")) await readability(page, info, dirCtl);
    if (args.includes("--controle")) anomalies += await controle(page, { mp4: path.join(OUT, name + ".mp4"), info, labels: info.labels, attendu: ATTENDU(info.scenes.map((s) => s[0])), outDir: dirCtl, plus: true, seuils: { videMin: 0.5 } });
    await page.close();
    continue;
  }
  const frames = path.join(ROOT, "frames", video);
  fs.rmSync(frames, { recursive: true, force: true });
  fs.mkdirSync(frames, { recursive: true });
  const probe = await openPage(video);
  printReport(probe.info);
  printScenes(probe.info);
  const badRead = await readability(probe.page, probe.info, dirCtl);
  if ((badRead || probe.info.report.length) && !args.includes("--no-strict")) {
    console.error("\nRendu interrompu : corrigez les textes signalés (ou relancez avec --no-strict pour rendre quand même).");
    process.exit(2);
  }
  const info = probe.info, total = Math.ceil(info.duration * FPS);
  await probe.page.close();
  console.log(`${video} : ${info.duration.toFixed(2)} s → ${total} images`);
  let next = 0, done = 0;
  const t0 = Date.now();
  await Promise.all(Array.from({ length: workers }, async () => {
    const { page } = await openPage(video);
    while (next < total) {
      const i = next++;
      await shoot(page, i / FPS, path.join(frames, `f_${String(i).padStart(5, "0")}.png`));
      if (++done % 300 === 0) console.log(`  ${done}/${total} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
    }
    await page.close();
  }));
  const out = path.join(OUT, name + ".mp4"), muet = path.join(frames, "video.mp4");
  ff(["-framerate", String(FPS), "-i", path.join(frames, "f_%05d.png"), "-c:v", "libx264", "-preset", "slow", "-crf", "19",
    "-pix_fmt", "yuv420p", "-profile:v", "high", "-movflags", "+faststart", "-an", muet]);
  if (args.includes("--sans-audio")) {
    fs.copyFileSync(muet, path.join(OUT, name + "_muet.mp4"));
    console.log(`  → output/${name}_muet.mp4 (version muette)`);
  }
  // soundtrack, timed from output/timings.json (written first), exactly as long as the video
  timings[video] = { fichier: `output/${path.basename(out)}`, duree: +info.duration.toFixed(2), scenes: sceneTimes(info) };
  fs.writeFileSync(timingsFile, JSON.stringify(timings, null, 2) + "\n");
  const tj = JSON.parse(fs.readFileSync(timingsFile, "utf8"))[video];
  const wav = path.join(frames, "audio.wav");
  const au = genererAudio({ duree: total / FPS, debutFin: tj.scenes[tj.scenes.length - 1].debut, out: wav });
  ff(["-i", muet, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", out]);
  console.log(`  → output/${path.basename(out)} (${(fs.statSync(out).size / 1e6).toFixed(2)} Mo) ; audio ${au.duree.toFixed(2)} s, crête du mixage ${au.crete.toFixed(1)} dBFS`);
  {   // no clipping after AAC encoding, and the same length for picture and sound
    const vd = spawnSync("ffmpeg", ["-hide_banner", "-i", out, "-vn", "-af", "volumedetect", "-f", "null", "-"], { encoding: "utf8" }).stderr;
    const mx = +((vd.match(/max_volume: (-?[\d.]+) dB/) || [])[1]);
    const dur = (k) => +spawnSync("ffprobe", ["-v", "error", "-select_streams", k, "-show_entries", "stream=duration", "-of", "csv=p=0", out], { encoding: "utf8" }).stdout.trim();
    const dv = dur("v:0"), da = dur("a:0");
    const okAudio = mx < 0 && Math.abs(dv - da) < 0.1;
    if (!okAudio) anomalies++;
    console.log(`  ${okAudio ? "Audio : OK" : "⚠ Audio"} (crête après AAC ${mx.toFixed(1)} dBFS, image ${dv.toFixed(2)} s, son ${da.toFixed(2)} s)`);
  }
  {   // anomalies of the new video (page + timeline + pixels)
    const { page } = await openPage(video);
    anomalies += await controle(page, { mp4: out, info, labels: info.labels, attendu: ATTENDU(info.scenes.map((s) => s[0])), outDir: dirCtl, plus: true, seuils: { videMin: 0.5 } });
    await page.close();
  }
  // a contact sheet of the finished video: one frame every 2 s
  const sheet = path.join(ROOT, "frames", "video", video);
  fs.rmSync(sheet, { recursive: true, force: true }); fs.mkdirSync(sheet, { recursive: true });
  ff(["-i", out, "-vf", "fps=1/2", path.join(sheet, "v_%03d.png")]);
  planches(sheet, dirCtl, "planche_video");
  timings[video] = { fichier: `output/${path.basename(out)}`, duree: +info.duration.toFixed(2), scenes: sceneTimes(info) };
  summary.push(info);
}
if (!stills) {
  fs.writeFileSync(timingsFile, JSON.stringify(timings, null, 2) + "\n");
  console.log("\n=== Temps de chaque scène");
  for (const info of summary) { console.log(`\n  ${info.video} (${FILES[info.video]}.mp4) : ${info.duration.toFixed(1)} s`); printScenes(info); }
  console.log("\n  Durées : " + Object.entries(timings).map(([v, x]) => `${v} ${x.duree.toFixed(1)} s`).join(" · ") + "  (output/timings.json)");
  const av = aValider(cfg);
  console.log(`\n=== Points à valider (a_valider dans config.json) : ${av.length}`);
  for (const a of av) console.log(`  · ${a.chemin} : ${a.texte}`);
  if (anomalies) console.log(`\n⚠ ${anomalies} anomalie(s) à corriger (output/controle/<vidéo>/rapport.json).`);
}
await browser.close();
server.close();
if (anomalies) process.exitCode = 3;
