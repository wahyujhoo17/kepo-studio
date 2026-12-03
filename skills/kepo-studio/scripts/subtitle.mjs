#!/usr/bin/env node
/*
 * subtitle.mjs — subtitle .srt / .vtt dari transkrip per kata (semua bahasa).
 *
 *   node subtitle.mjs transcript.js out/video.srt            (atau .vtt)
 *   node subtitle.mjs words.json out/video.srt [--maks 42] [--baris 2] [--geser 0]
 *
 * render.mjs memanggil ini otomatis: setiap MP4 mendapat .srt di sebelahnya bila ada transkrip asli.
 * Masukan: transcript.js (window.TRANSKRIP), transcript.json, atau format yang diterima transkrip.mjs.
 *
 * Aturan potong (standar subtitle siaran): maks 2 baris × 42 huruf (16 untuk aksara tanpa spasi),
 * 1–6 dtk per tampilan, pecah di akhir kalimat dan jeda bicara, koma bila baris sudah cukup penuh,
 * dua baris dibuat seimbang. Teks persis dari transkrip (tidak diringkas).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TANPA_SPASI = /[฀-๿぀-ヿ㐀-鿿가-힯豈-﫿]/;
const TANDA_CJK = /[　-〿＀-￯]/; // tanda baca & angka lebar penuh (、。？！（）１２)
const LATIN = /[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}]/u;
const AKHIR_KALIMAT = /[.!?…。！？]["'”’)\]」』]*$/;
const KOMA = /[,;:、，；：]["'”’)\]」』]*$/;

/**
 * gabung token jadi teks. Aksara tanpa spasi (中文, 日本語, ไทย): token yang bersebelahan
 * ditempel, kecuali dua kata Latin (mis. "AI chip" di tengah kalimat Jepang).
 */
function gabung(kata) {
  const rapatTeks = kata.filter((k) => TANPA_SPASI.test(k.teks)).length > kata.length / 2;
  const cjk = (c) => TANPA_SPASI.test(c) || TANDA_CJK.test(c);
  return kata.reduce((s, k, i) => {
    if (!i) return k.teks;
    const a = kata[i - 1].teks.slice(-1), b = k.teks[0];
    const tempel = rapatTeks ? !(LATIN.test(a) && LATIN.test(b)) : cjk(a) && cjk(b);
    return s + (tempel ? '' : ' ') + k.teks;
  }, '');
}

/** pecah satu tampilan menjadi ≤ 2 baris seimbang di batas kata */
function duaBaris(kata, maks) {
  const teks = gabung(kata);
  if ([...teks].length <= maks || kata.length < 2) return teks;
  let terbaik = null;
  for (let i = 1; i < kata.length; i++) {
    const a = gabung(kata.slice(0, i)), b = gabung(kata.slice(i));
    const pa = [...a].length, pb = [...b].length;
    const skor = Math.max(pa, pb) + (pa > maks || pb > maks ? 1000 : 0) + (KOMA.test(kata[i - 1].teks) || AKHIR_KALIMAT.test(kata[i - 1].teks) ? -8 : 0);
    if (!terbaik || skor < terbaik.skor) terbaik = { skor, teks: a + '\n' + b };
  }
  return terbaik.teks;
}

/**
 * kata: [{ teks, mulai, selesai }] → [{ mulai, selesai, teks }]
 * opsi: { maks (huruf per baris), baris (maks baris), durasiMaks, durasiMin, jeda (dtk = pecah) }
 */
export function buatSubtitle(kata, opsi = {}) {
  kata = kata.filter((k) => k.teks && String(k.teks).trim()).map((k) => ({ ...k, teks: String(k.teks).trim() }));
  if (!kata.length) return [];
  const rapat = kata.filter((k) => TANPA_SPASI.test(k.teks)).length > kata.length / 2;
  const maks = opsi.maks || (rapat ? 16 : 42), nBaris = opsi.baris || 2;
  const batas = maks * nBaris, dMaks = opsi.durasiMaks || 6, dMin = opsi.durasiMin || 1, jeda = opsi.jeda ?? 0.5;

  const potongan = [];
  let kini = [];
  const panjang = (ks) => [...gabung(ks)].length;
  kata.forEach((k, i) => {
    if (kini.length) {
      const coba = [...kini, k];
      const lewat = panjang(coba) > batas || k.selesai - kini[0].mulai > dMaks;
      const diam = k.mulai - kini[kini.length - 1].selesai > jeda;
      if (lewat || diam) { potongan.push(kini); kini = []; }
    }
    kini.push(k);
    const akhir = AKHIR_KALIMAT.test(k.teks);
    const koma = KOMA.test(k.teks) && panjang(kini) >= batas * 0.55;
    if ((akhir || koma) && i < kata.length - 1) { potongan.push(kini); kini = []; }
  });
  if (kini.length) potongan.push(kini);

  // satu kata yatim di akhir kalimat → gabungkan ke potongan sebelumnya bila muat
  for (let i = potongan.length - 1; i > 0; i--) {
    const p = potongan[i], q = potongan[i - 1];
    if (p.length === 1 && !AKHIR_KALIMAT.test(q[q.length - 1].teks) && panjang([...q, ...p]) <= batas && p[0].selesai - q[0].mulai <= dMaks + 1) {
      potongan.splice(i - 1, 2, [...q, ...p]);
    }
  }

  const tampil = potongan.map((ks) => ({ mulai: ks[0].mulai, selesai: ks[ks.length - 1].selesai, teks: duaBaris(ks, maks) }));
  // tahan sebentar sesudah kata terakhir, jangan menabrak tampilan berikutnya
  tampil.forEach((c, i) => {
    const lanjut = tampil[i + 1] ? tampil[i + 1].mulai - 0.04 : Infinity;
    c.selesai = Math.min(lanjut, Math.max(c.selesai + 0.3, c.mulai + dMin));
  });
  return tampil;
}

const jam = (t, pemisah) => {
  const ms = Math.max(0, Math.round(t * 1000));
  const p = (n, l = 2) => String(n).padStart(l, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}${pemisah}${p(ms % 1000, 3)}`;
};
export const keSrt = (cues) => cues.map((c, i) => `${i + 1}\n${jam(c.mulai, ',')} --> ${jam(c.selesai, ',')}\n${c.teks}\n`).join('\n');
export const keVtt = (cues) => 'WEBVTT\n\n' + cues.map((c) => `${jam(c.mulai, '.')} --> ${jam(c.selesai, '.')}\n${c.teks}\n`).join('\n');

/** baca transcript.js / transcript.json / words.json → [{ teks, mulai, selesai }] */
export function bacaKata(berkas) {
  const isi = readFileSync(berkas, 'utf8');
  let data;
  if (/\.js$/i.test(berkas)) data = JSON.parse(isi.slice(isi.indexOf('{'), isi.lastIndexOf('}') + 1));
  else data = JSON.parse(isi);
  const mentah = Array.isArray(data) ? data : data.kata || data.words || (data.segments ? data.segments.flatMap((s) => s.words || []) : []);
  return mentah
    .filter((w) => !w.type || w.type === 'word')
    .map((w) => ({ teks: String(w.teks ?? w.text ?? w.word ?? '').trim(), mulai: Number(w.mulai ?? w.start), selesai: Number(w.selesai ?? w.end) }))
    .filter((w) => w.teks && Number.isFinite(w.mulai));
}

export function tulisSubtitle(kata, keluar, opsi = {}) {
  const cues = buatSubtitle(kata, opsi);
  writeFileSync(keluar, /\.vtt$/i.test(keluar) ? keVtt(cues) : keSrt(cues));
  return cues;
}

// ---------- CLI ----------
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opsi = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? Number(args[i + 1]) : d; };
  const posisi = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
  const [masuk, keluar = 'out/video.srt'] = posisi;
  if (!masuk) { console.error('Pakai: node subtitle.mjs transcript.js out/video.srt [--maks 42] [--baris 2] [--geser 0]'); process.exit(1); }
  const geser = opsi('geser', 0);
  const kata = bacaKata(masuk).map((k) => ({ ...k, mulai: k.mulai + geser, selesai: k.selesai + geser }));
  const cues = tulisSubtitle(kata, keluar, { maks: opsi('maks'), baris: opsi('baris') });
  console.log(`${cues.length} tampilan subtitle → ${keluar}`);
}
