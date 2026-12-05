#!/usr/bin/env node
/**
 * Jingle logo pembuka (±2,6 dtk) → assets/sfx/logo.wav
 *   node scripts/sfx-logo.mjs [keluaran.wav] [--nada 0]
 *
 * Disintesis dari nol (tanpa sampel pihak ketiga): desir naik, arpeggio marimba-lonceng
 * naik (sol–do–mi–sol), dentum bas + akor terbuka saat logo mendarat, lalu kilau kecil.
 * Ketukan jatuh pada animasi Komponen.logoPembuka: lingkaran membuka (0–0,4 dtk),
 * logo memantul (±0,55 dtk), logo menutup di akhir jeda.
 * --nada N menggeser semua nada N semitone (mis. -2) bila ingin warna lain per channel.
 */
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SR = 48000, DUR = 2.7, N = Math.round(SR * DUR);
const args = process.argv.slice(2);
const keluar = path.resolve(args.find((a) => a.endsWith('.wav')) ||
  path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'sfx', 'logo.wav'));
const geser = Number((args[args.indexOf('--nada') + 1] ?? 0)) || 0;
const hz = (midi) => 440 * 2 ** ((midi + geser - 69) / 12);

const L = new Float32Array(N), R = new Float32Array(N);
let acak = 12345;
const rnd = () => ((acak = (acak * 1103515245 + 12345) >>> 0) / 4294967296) * 2 - 1;   // deterministik
const tambah = (i, v, pan = 0) => { if (i >= 0 && i < N) { L[i] += v * (1 - pan) * 0.5 * 2 ** 0.5; R[i] += v * (1 + pan) * 0.5 * 2 ** 0.5; } };

// 1. desir naik (0–0,5 dtk): derau tersaring yang makin terang
{
  let lp = 0;
  for (let i = 0; i < SR * 0.55; i++) {
    const t = i / SR, k = t / 0.55;
    const a = 0.02 + 0.25 * k ** 2;                    // koefisien lowpass naik → makin terang
    lp += a * (rnd() - lp);
    const env = Math.sin(Math.PI * Math.min(1, k)) ** 1.5;
    tambah(i, lp * env * 0.22, Math.sin(t * 9) * 0.5);
  }
}

// 2. marimba-lonceng: parsial 1, 2, 3, 4.2 dengan peluruhan makin cepat untuk parsial tinggi
function lonceng(t0, midi, vol, pan, panjang = 0.9) {
  const f = hz(midi), i0 = Math.round(t0 * SR);
  const parsial = [[1, 1, 0.42], [2, 0.32, 0.22], [3.01, 0.12, 0.12], [4.2, 0.07, 0.07]];
  for (let i = 0; i < SR * panjang; i++) {
    const t = i / SR, serang = (1 - Math.exp(-t / 0.003)) * Math.min(1, (panjang - t) / (panjang * 0.4)); // lepas halus: tanpa klik
    let v = 0;
    for (const [m, a, tau] of parsial) v += a * Math.exp(-t / tau) * Math.sin(2 * Math.PI * f * m * t);
    tambah(i0 + i, v * serang * vol, pan);
  }
}
[[0.10, 67, -0.4], [0.20, 72, -0.15], [0.30, 76, 0.15], [0.40, 79, 0.4]].forEach(([t, m, p]) => lonceng(t, m, 0.32, p));

// 3. pendaratan (0,55 dtk): dentum bas + akor do mayor terbuka + lonceng tinggi
const T = 0.55;
{
  const i0 = Math.round(T * SR);
  for (let i = 0; i < SR * 0.7; i++) {               // dentum: sinus 70→45 Hz
    const t = i / SR, f = 45 + 25 * Math.exp(-t / 0.08);
    const fase = 2 * Math.PI * (45 * t + 25 * 0.08 * (1 - Math.exp(-t / 0.08)));
    tambah(i0 + i, Math.sin(fase) * Math.exp(-t / 0.22) * (1 - Math.exp(-t / 0.004)) * 0.5, 0);
    void f;
  }
}
lonceng(T, 84, 0.3, 0.1, 1.6);
lonceng(T + 0.012, 91, 0.12, 0.3, 1.2);
for (const [m, p] of [[60, -0.5], [64, -0.15], [67, 0.2], [72, 0.5]]) {        // akor menggantung
  const f = hz(m), i0 = Math.round(T * SR);
  for (let i = 0; i < SR * (DUR - T); i++) {
    const t = i / SR, env = (1 - Math.exp(-t / 0.08)) * Math.exp(-t / 0.9);
    const vib = 1 + 0.003 * Math.sin(2 * Math.PI * 5 * t);
    const v = Math.sin(2 * Math.PI * f * vib * t) + 0.18 * Math.sin(4 * Math.PI * f * t);
    tambah(i0 + i, v * env * 0.075, p);
  }
}

// 4. kilau: butir lonceng kecil acak 0,7–1,6 dtk
for (let k = 0; k < 9; k++) {
  const t0 = 0.7 + (k / 9) * 0.9 + rnd() * 0.04;
  lonceng(t0, [96, 100, 103, 108][k % 4], 0.05 * (1 - k / 12), rnd() * 0.8, 0.35);
}

// 5. gema (Schroeder sederhana: 4 comb + 1 allpass per kanal)
function gema(x, d0) {
  const y = new Float32Array(N);
  for (const [d, g] of [[1557, 0.78], [1617, 0.77], [1491, 0.76], [1422, 0.75]].map(([d, g]) => [d + d0, g])) {
    const buf = new Float32Array(d); let p = 0;
    for (let i = 0; i < N; i++) { const o = buf[p]; buf[p] = x[i] + o * g * 0.85; p = (p + 1) % d; y[i] += o * 0.25; }
  }
  const ap = new Float32Array(225); let p = 0;
  for (let i = 0; i < N; i++) { const b = ap[p]; const v = y[i] + b * 0.5; ap[p] = v; y[i] = b - v * 0.5; p = (p + 1) % 225; }
  return y;
}
const gL = gema(L, 0), gR = gema(R, 23);
let puncak = 0;
for (let i = 0; i < N; i++) {
  const ekor = i > N - SR * 0.25 ? (N - i) / (SR * 0.25) : 1;          // fade-out akhir
  L[i] = (L[i] + gL[i] * 0.28) * ekor; R[i] = (R[i] + gR[i] * 0.28) * ekor;
  puncak = Math.max(puncak, Math.abs(L[i]), Math.abs(R[i]));
}
const skala = 0.89 / puncak;                                            // ±-1 dBFS

// WAV 16-bit stereo
const data = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * skala)) * 32767), i * 4);
  data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * skala)) * 32767), i * 4 + 2);
}
const kepala = Buffer.alloc(44);
kepala.write('RIFF', 0); kepala.writeUInt32LE(36 + data.length, 4); kepala.write('WAVE', 8);
kepala.write('fmt ', 12); kepala.writeUInt32LE(16, 16); kepala.writeUInt16LE(1, 20); kepala.writeUInt16LE(2, 22);
kepala.writeUInt32LE(SR, 24); kepala.writeUInt32LE(SR * 4, 28); kepala.writeUInt16LE(4, 32); kepala.writeUInt16LE(16, 34);
kepala.write('data', 36); kepala.writeUInt32LE(data.length, 40);
writeFileSync(keluar, Buffer.concat([kepala, data]));
console.log('Selesai:', keluar, `(${DUR} dtk)`);
