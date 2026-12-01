// Soundtrack of the three videos, synthesised in code (no sample, no network): royalty-free by construction.
//   - a calm background score (D major, 66 BPM: soft pads, gentle bass, light arpeggio), kept low under the reading;
//     fade-in at the start, fade-out at the end, constant level everywhere else (no ducking under the jingles);
//   - an intro jingle on the opening (Dumez logo) and an outro jingle on the closing animation, timed from
//     output/timings.json (start of the first and of the last scene; the logo appears 2.4 s into the closing);
//   - peak-normalised to −1 dBFS (no clipping), exactly as long as the video.
// Output: 48 kHz, 16-bit stereo WAV, mixed into the MP4 by render.mjs (AAC 192 kb/s).
import fs from "node:fs";

const SR = 48000;
const TAU = 2 * Math.PI;
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

/** deterministic noise (same soundtrack at every render) */
function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }

export function genererAudio({ duree, debutFin, out }) {
  const N = Math.round(duree * SR);
  const L = new Float32Array(N), R = new Float32Array(N);
  const add = (i, v, pan = 0) => { if (i >= 0 && i < N) { L[i] += v * Math.cos((pan + 1) * Math.PI / 4) * Math.SQRT2; R[i] += v * Math.sin((pan + 1) * Math.PI / 4) * Math.SQRT2; } };

  /* ---------- background score ---------- */
  const music = { L: new Float32Array(N), R: new Float32Array(N) };
  const madd = (i, v, pan = 0) => { if (i >= 0 && i < N) { music.L[i] += v * Math.cos((pan + 1) * Math.PI / 4) * Math.SQRT2; music.R[i] += v * Math.sin((pan + 1) * Math.PI / 4) * Math.SQRT2; } };
  const BEAT = 60 / 66, BAR = 4 * BEAT, SEG = 2 * BAR;               // one chord every two bars
  const CHORDS = [                                                    // I – vi – IV – V, soft voicings with an added 9th
    { root: 38, tones: [50, 54, 57, 64] },                            // D
    { root: 35, tones: [47, 50, 54, 57] },                            // Bm
    { root: 31, tones: [43, 47, 50, 54] },                            // G
    { root: 33, tones: [45, 49, 52, 59] },                            // A
  ];
  const nSeg = Math.ceil(duree / SEG) + 1, XF = 1.2;                  // chords cross-fade over 1.2 s
  for (let k = 0; k < nSeg; k++) {
    const ch = CHORDS[k % 4], t0 = k * SEG - XF / 2, t1 = (k + 1) * SEG + XF / 2;
    const i0 = Math.max(0, Math.floor(t0 * SR)), i1 = Math.min(N, Math.ceil(t1 * SR));
    for (let i = i0; i < i1; i++) {
      const t = i / SR, u = t - t0, v = t1 - t;
      const env = Math.min(1, u / XF, v / XF);
      const lfo = 1 + 0.12 * Math.sin(TAU * 0.11 * t + k);
      let pad = 0;
      ch.tones.forEach((m, j) => {
        const f = hz(m);
        pad += Math.sin(TAU * f * 0.9985 * t + j) + Math.sin(TAU * f * 1.0015 * t + 2 * j) + 0.18 * Math.sin(TAU * 2 * f * t);
      });
      const bass = Math.sin(TAU * hz(ch.root + 12) * t) + 0.3 * Math.sin(TAU * hz(ch.root + 24) * t);
      madd(i, env * (0.020 * pad * lfo), -0.15);
      madd(i, env * (0.020 * pad * (2 - lfo)), 0.15);
      madd(i, env * 0.040 * bass, 0);
    }
  }
  // light arpeggio on the beat (chord tones an octave up), very soft
  for (let b = 0; b * BEAT < duree; b++) {
    const ch = CHORDS[Math.floor((b * BEAT) / SEG) % 4], m = ch.tones[b % 4] + 12, f = hz(m);
    const i0 = Math.floor(b * BEAT * SR), len = Math.floor(1.6 * SR);
    for (let j = 0; j < len; j++) {
      const t = j / SR, a = Math.min(1, t / 0.008) * Math.exp(-t / 0.45);
      madd(i0 + j, 0.030 * a * (Math.sin(TAU * f * t) + 0.15 * Math.sin(TAU * 3 * f * t)), b % 2 ? 0.35 : -0.35);
    }
  }
  // warm low-pass (one pole, 3 kHz), then fade in and out
  const a = Math.exp(-TAU * 3000 / SR);
  for (const ch of [music.L, music.R]) { let y = 0; for (let i = 0; i < N; i++) { y = (1 - a) * ch[i] + a * y; ch[i] = y; } }
  const FIN = 1.8, FOUT = 2.5, MUSIC = 0.22;                          // music bed about 13 dB under the jingles
  for (let i = 0; i < N; i++) {
    const t = i / SR, g = Math.min(1, t / FIN, (duree - t) / FOUT);
    const e = g <= 0 ? 0 : Math.sin((Math.PI / 2) * g) ** 2;           // smooth curve
    L[i] += music.L[i] * e * MUSIC; R[i] += music.R[i] * e * MUSIC;
  }

  /* ---------- jingles: mallet notes and a bell chord ---------- */
  const mallet = (t0, midi, g, pan = 0, decay = 0.9) => {
    const f = hz(midi), i0 = Math.round(t0 * SR), len = Math.floor(decay * 6 * SR);
    for (let j = 0; j < len; j++) {
      const t = j / SR, att = Math.min(1, t / 0.004);
      const v = att * (Math.sin(TAU * f * t) * Math.exp(-t / decay) + 0.35 * Math.sin(TAU * 4 * f * t) * Math.exp(-t / (decay / 7)) + 0.12 * Math.sin(TAU * 9.8 * f * t) * Math.exp(-t / 0.03));
      add(i0 + j, g * v, pan);
    }
  };
  const bell = (t0, midi, g, pan = 0) => {
    const f = hz(midi), P = [[1, 1, 2.2], [2.0, 0.45, 1.4], [3.0, 0.25, 0.9], [4.16, 0.18, 0.6], [5.43, 0.10, 0.4]];
    const i0 = Math.round(t0 * SR), len = Math.floor(6 * SR);
    for (let j = 0; j < len; j++) {
      const t = j / SR, att = Math.min(1, t / 0.006);
      let v = 0; for (const [m, amp, d] of P) v += amp * Math.sin(TAU * f * m * t) * Math.exp(-t / d);
      add(i0 + j, g * att * v, pan);
    }
  };
  // intro: rising D major arpeggio as the logo comes in, then a bell chord
  [[0.15, 74, -0.3], [0.33, 78, -0.1], [0.51, 81, 0.1], [0.69, 86, 0.3]].forEach(([t, m, p]) => mallet(t, m, 0.16, p));
  [74, 81, 86].forEach((m, k) => bell(0.95, m, 0.07, (k - 1) * 0.3));
  mallet(1.25, 93, 0.05, 0.4, 0.5);
  // outro: rising notes while the rings close in, the resolving chord when the logo appears (closing + 2.4 s)
  if (debutFin != null) {
    [[0.3, 69, -0.3], [0.6, 74, -0.1], [0.9, 78, 0.1], [1.2, 81, 0.3]].forEach(([t, m, p]) => mallet(debutFin + t, m, 0.13, p));
    [62, 66, 69, 74].forEach((m, k) => bell(debutFin + 2.4, m, 0.065, (k - 1.5) * 0.25));
    mallet(debutFin + 2.45, 86, 0.10, 0.2);
    mallet(debutFin + 2.7, 93, 0.04, -0.3, 0.5);
  }

  /* ---------- final level: peak at −1 dBFS, a few milliseconds of fade at both ends ---------- */
  let peak = 0; for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const gain = peak > 0 ? 10 ** (-1 / 20) / peak : 1;
  const edge = Math.floor(0.01 * SR);
  const buf = Buffer.alloc(44 + N * 4);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVE", 8); buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
  const r = rng(7);
  for (let i = 0; i < N; i++) {
    const e = Math.min(1, i / edge, (N - 1 - i) / edge);
    const d = (r() - r()) / 32768;                                        // TPDF dither
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round((L[i] * gain * e + d) * 32767))), 44 + i * 4);
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round((R[i] * gain * e + d) * 32767))), 46 + i * 4);
  }
  fs.writeFileSync(out, buf);
  return { duree: N / SR, crete: 20 * Math.log10(peak * gain) };
}
