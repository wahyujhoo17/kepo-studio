#!/usr/bin/env node
/*
 * transkrip.mjs — ubah hasil transkrip per kata menjadi transcript.js untuk template.
 *
 *   node transkrip.mjs words.json transcript.js [--geser 0]
 *
 * Menerima beberapa bentuk masukan:
 *   - ElevenLabs Scribe: { words: [{ text, start, end, type }] }  (type 'spacing' diabaikan)
 *   - array langsung:    [{ text|word|teks, start|mulai, end|selesai }]
 *   - Whisper verbose:   { segments: [{ words: [{ word, start, end }] }] }
 * --geser N  menggeser semua waktu N detik (mis. bila ada jeda/intro sebelum VO).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const posisi = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
const [masuk, keluar = 'transcript.js'] = posisi;
const iGeser = args.indexOf('--geser');
const geser = iGeser >= 0 ? Number(args[iGeser + 1]) : 0;
if (!masuk) { console.error('Pakai: node transkrip.mjs words.json transcript.js'); process.exit(1); }

const data = JSON.parse(readFileSync(masuk, 'utf8'));
let mentah = Array.isArray(data) ? data
  : data.words ? data.words
  : data.segments ? data.segments.flatMap((s) => s.words || [])
  : data.transcripts ? data.transcripts.flatMap((t) => t.words || [])
  : [];

// Tag arah suara ElevenLabs ([excited], [laughs softly], …) tidak diucapkan: buang, juga yang terpecah jadi beberapa kata.
let dalamTag = false;
const bukanTag = (teks) => {
  if (dalamTag) { if (teks.includes(']')) dalamTag = false; return false; }
  if (teks.startsWith('[')) { dalamTag = !teks.includes(']'); return false; }
  return true;
};

const kata = mentah
  .filter((w) => !w.type || w.type === 'word')
  .map((w) => ({
    teks: String(w.text ?? w.word ?? w.teks ?? '').trim(),
    mulai: +(Number(w.start ?? w.mulai) + geser).toFixed(3),
    selesai: +(Number(w.end ?? w.selesai) + geser).toFixed(3),
  }))
  .filter((w) => w.teks && Number.isFinite(w.mulai) && bukanTag(w.teks));

if (!kata.length) { console.error('Tidak ada kata yang terbaca dari', masuk); process.exit(1); }
const durasi = +(kata[kata.length - 1].selesai + 0.8).toFixed(2); // napas di akhir

writeFileSync(keluar, `// dibuat oleh transkrip.mjs dari ${path.basename(masuk)}\nwindow.TRANSKRIP = ${JSON.stringify({ durasi, kata }, null, 0).replace(/\},\{/g, '},\n{')};\n`);
console.log(`${kata.length} kata, durasi ${durasi} dtk → ${keluar}`);
