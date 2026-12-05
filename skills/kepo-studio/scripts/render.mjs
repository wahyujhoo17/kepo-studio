#!/usr/bin/env node
/*
 * render.mjs — render animasi kepo-studio jadi MP4 (frame demi frame) atau foto PNG.
 *
 * Sekali saja:  npm install --prefix <folder skill>/scripts
 * Butuh:        Google Chrome/Chromium (atau CHROME_PATH), ffmpeg di PATH.
 *
 * Video:  node render.mjs index.html out/video.mp4 [--fps 30] [--mulai 0] [--detik 90]
 * Foto:   node render.mjs index.html --foto 0,2.5,6 [--keluar out/foto] [--lembar out/qa.jpg] [--kolom 3]
 *         --lembar menggabung semua foto jadi satu lembar QA (urut waktu, rasio tetap)
 * Satu gambar (thumbnail): node render.mjs "thumbnail.html?rasio=16x9" out/thumbnail.jpg [--pada 0]
 * Logo PNG transparan:      node render.mjs "logo.html?varian=wordmark" logo.png --transparan [--skala 2]
 * Subtitle: video dengan transkrip asli otomatis mendapat out/video.srt (matikan: --tanpa-srt)
 *
 * Kontrak halaman (sudah ada di assets/template.html):
 *   window.__ukuran = { w: 1080, h: 1920 }     ukuran kanvas
 *   window.__durasi = 75.4                      detik
 *   window.__siap   = Promise                   selesai saat font & aset siap
 *   window.__seek(t)                            pindahkan animasi ke detik t (terjeda)
 *   window.__audio  = [{ src|sfx, mulai, volume, peran, duck, loop, fadeIn, fadeOut }]
 *                     trek audio untuk digabung (sfx bawaan diambil dari assets/sfx/)
 * Halaman tanpa kontrak (mis. lembar model) tetap bisa difoto pada detik 0.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, unlinkSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';
import { tulisSubtitle } from './subtitle.mjs';

const SKILL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SFX_DIR = path.join(SKILL_DIR, 'assets', 'sfx');

const args = process.argv.slice(2);
const BENDERA = ['--tanpa-srt', '--transparan'];         // opsi tanpa nilai
const opsi = (nama, def) => { const i = args.indexOf('--' + nama); return i >= 0 ? args[i + 1] : def; };
const posisi = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--') && !BENDERA.includes(args[i - 1])));
const [htmlArg, outArg] = posisi;
if (!htmlArg) {
  console.error('Pakai: node render.mjs index.html out/video.mp4  |  node render.mjs index.html --foto 0,2.5');
  process.exit(1);
}
// boleh membawa parameter: contoh-adegan.html?adegan=2
const [htmlBerkas, kueri = ''] = htmlArg.split('?');
const htmlPath = path.resolve(htmlBerkas);
const fps = Number(opsi('fps', 30));
const foto = opsi('foto', null);

function cariChrome() {
  const calon = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  ].filter(Boolean);
  const ada = calon.find((p) => existsSync(p));
  if (!ada) throw new Error('Chrome tidak ditemukan. Set CHROME_PATH ke file Chrome/Chromium.');
  return ada;
}

const browser = await puppeteer.launch({
  executablePath: cariChrome(),
  headless: true,
  args: ['--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required', '--hide-scrollbars', '--force-color-profile=srgb'],
});

try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error('[halaman]', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.error('[konsol]', m.text()); });
  await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
  const url = pathToFileURL(htmlPath).href + '?' + (kueri ? kueri + '&' : '') + 'render=1';
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 120000 });

  const info = await page.evaluate(async () => {
    if (window.__siap) await window.__siap;
    await document.fonts.ready;
    return {
      ukuran: window.__ukuran || { w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight },
      durasi: window.__durasi || 0,
      bisaSeek: typeof window.__seek === 'function',
      audio: window.__audio || [],
      peringatan: window.__peringatan || [],
      akting: typeof window.__seek === 'function' && window.Karakter && typeof window.Karakter.laporAkting === 'function' ? window.Karakter.laporAkting() : [],
      transkrip: window.TRANSKRIP && !window.TRANSKRIP.sintetis ? window.TRANSKRIP.kata : null,
    };
  });
  if (info.peringatan.length) info.peringatan.forEach((m) => console.error('[peringatan]', m));
  if (info.akting.length) info.akting.forEach((m) => console.error('[akting]', m));
  const satuGambar = foto === null && outArg && /\.(png|jpe?g)$/i.test(outArg);
  await page.setViewport({ width: Math.round(info.ukuran.w), height: Math.round(info.ukuran.h), deviceScaleFactor: satuGambar ? Number(opsi('skala', 1)) : 1 });
  const seek = (t) => page.evaluate((t) => window.__seek && window.__seek(t), t);

  // ---------- mode satu gambar (.png / .jpg) ----------
  if (satuGambar) {
    const out = path.resolve(outArg);
    mkdirSync(path.dirname(out), { recursive: true });
    if (info.bisaSeek) await seek(Number(opsi('pada', 0)));
    const jpg = /\.jpe?g$/i.test(out);
    const transparan = args.includes('--transparan') && !jpg;   // PNG berlatar transparan (logo); halaman harus berlatar transparan
    await page.screenshot({ path: out, type: jpg ? 'jpeg' : 'png', omitBackground: transparan, ...(jpg ? { quality: 90 } : {}) });
    console.log('Selesai:', out);
  } else if (foto !== null) {
    // ---------- mode foto ----------
    const keluar = path.resolve(opsi('keluar', path.join(path.dirname(htmlPath), 'out', 'foto')));
    mkdirSync(keluar, { recursive: true });
    const berkas = [];
    for (const t of foto.split(',').map(Number)) {
      if (info.bisaSeek) await seek(t);
      const f = path.join(keluar, `t${t.toFixed(2).padStart(6, '0')}.png`);
      await page.screenshot({ path: f, fullPage: !info.bisaSeek });
      berkas.push(f);
      console.log(f);
    }
    if (opsi('lembar', null)) await lembarQa(berkas, path.resolve(opsi('lembar')), Number(opsi('kolom', 3)), info.ukuran);
    if (!info.peringatan.length && !info.akting.length && info.bisaSeek) console.log('[qa] peringatan & akting bersih');
    process.exitCode = 0;
  } else {
    // ---------- mode video ----------
    if (!info.bisaSeek) throw new Error('Halaman tidak punya window.__seek — mulai dari assets/template.html.');
    if (!outArg) throw new Error('Sebutkan berkas keluaran, mis. out/video.mp4');
    const out = path.resolve(outArg);
    mkdirSync(path.dirname(out), { recursive: true });
    const mulai = Number(opsi('mulai', 0));
    const detik = Number(opsi('detik', info.durasi - mulai));
    const total = Math.round(detik * fps);
    const tanpaSuara = out.replace(/\.mp4$/i, '') + '.tanpa-suara.mp4';

    const dasar = path.dirname(htmlPath);
    const cariAudio = (a) => {
      if (a.sfx) {
        const calon = [
          path.resolve(dasar, 'audio', 'sfx', a.sfx + '.wav'),
          path.resolve(dasar, 'audio', 'sfx', a.sfx + '.mp3'),
          path.join(SFX_DIR, a.sfx + '.wav'),
        ];
        return calon.find((p) => existsSync(p)) || null;
      }
      const p = path.resolve(dasar, a.src);
      return existsSync(p) ? p : null;
    };
    const trekAudio = [];
    for (const a of info.audio) {
      const berkas = cariAudio(a);
      if (!berkas) {
        if (a.wajib !== false) console.error(`[audio] berkas tidak ditemukan, dilewati: ${a.sfx ? 'sfx:' + a.sfx : a.src}`);
        continue;
      }
      const tMulai = a.mulai || 0;
      if (tMulai >= mulai + detik) continue;
      if (a.sfx && tMulai < mulai - 2) continue;
      trekAudio.push({ ...a, berkas });
    }
    // jeda logo: sisipkan sunyi ke trek (mis. vo.mp3) di titik `sisip` → berkas sementara
    const sementara = [];
    for (const [n, a] of trekAudio.entries()) {
      const titik = (a.sisip || []).filter((s) => s.detik > 0).sort((p, q) => p.pada - q.pada);
      if (!titik.length) continue;
      const tmp = out.replace(/\.mp4$/i, '') + `.sisip-${n}.wav`;
      const f = [`[0:a]aresample=48000,aformat=channel_layouts=stereo,asplit=${titik.length + 1}${titik.map((_, k) => `[s${k}]`).join('')}[s${titik.length}]`];
      titik.forEach((s, k) => {
        const dari = k ? `start=${titik[k - 1].pada.toFixed(3)}:` : '';
        f.push(`[s${k}]atrim=${dari}end=${s.pada.toFixed(3)},asetpts=N/SR/TB,apad=pad_dur=${s.detik.toFixed(3)}[c${k}]`);
      });
      f.push(`[s${titik.length}]atrim=start=${titik[titik.length - 1].pada.toFixed(3)},asetpts=N/SR/TB[c${titik.length}]`);
      f.push(`${titik.map((_, k) => `[c${k}]`).join('')}[c${titik.length}]concat=n=${titik.length + 1}:v=0:a=1[o]`);
      await new Promise((ok, gagal) => {
        const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-i', a.berkas, '-filter_complex', f.join(';'), '-map', '[o]', tmp], { stdio: 'inherit' });
        p.on('close', (c) => (c === 0 ? ok() : gagal(new Error('ffmpeg jeda logo gagal: ' + c))));
      });
      a.berkas = tmp; sementara.push(tmp);
    }

    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
      trekAudio.length ? tanpaSuara : out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const selesaiFf = new Promise((ok, gagal) => ff.on('close', (c) => (c === 0 ? ok() : gagal(new Error('ffmpeg gagal: ' + c)))));

    const t0 = Date.now();
    for (let i = 0; i < total; i++) {
      await seek(mulai + i / fps);
      const buf = await page.screenshot({ type: 'png', optimizeForSpeed: true });
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      if (i % fps === 0) process.stdout.write(`\rframe ${i}/${total}  (${((Date.now() - t0) / 1000).toFixed(0)} dtk)`);
    }
    ff.stdin.end();
    await selesaiFf;
    process.stdout.write('\n');

    if (trekAudio.length) {
      const masuk = [], filter = [];
      const isDuck = (a) => a.duck === true || (typeof a.duck === 'object' && a.duck !== null) || (a.peran === 'musik' && a.duck !== false);
      const voIdx = trekAudio.findIndex((a) => a.peran === 'vo') >= 0
        ? trekAudio.findIndex((a) => a.peran === 'vo')
        : trekAudio.findIndex((a) => !a.sfx && !isDuck(a));
      const duckIdxs = voIdx >= 0 ? trekAudio.map((a, i) => (i !== voIdx && isDuck(a) ? i : -1)).filter((i) => i >= 0) : [];

      trekAudio.forEach((a, i) => {
        if (a.loop) masuk.push('-stream_loop', '-1');
        masuk.push('-i', a.berkas);
        const rel = (a.mulai || 0) - mulai;
        const rantai = ['aresample=48000', 'aformat=channel_layouts=stereo'];
        if (rel < 0) rantai.push(`atrim=start=${(-rel).toFixed(3)}`, 'asetpts=PTS-STARTPTS');
        // asetpts sesudah adelay: amix (ffmpeg 9) menyelaraskan menurut cap waktu, dan cap
        // waktu adelay bisa rusak bila dicampur efek sangat pendek (tik 0,05 dtk) → jeda
        // terbuang, efek akhir video hilang. Cap waktu dihitung ulang dari jumlah sampel.
        else if (rel > 0) rantai.push(`adelay=${Math.round(rel * 1000)}:all=1`, 'asetpts=N/SR/TB');
        rantai.push(`volume=${a.volume ?? (a.sfx ? 0.55 : a.peran === 'musik' ? 0.22 : 1)}`);
        if (a.fadeIn) rantai.push(`afade=t=in:st=${Math.max(0, rel).toFixed(3)}:d=${a.fadeIn}`);
        if (a.fadeOut) rantai.push(`afade=t=out:st=${Math.max(0, detik - a.fadeOut).toFixed(3)}:d=${a.fadeOut}`);
        if (i === voIdx && duckIdxs.length) rantai.push(`apad=whole_dur=${detik.toFixed(3)}`);
        rantai.push(`atrim=0:${detik.toFixed(3)}`);
        filter.push(`[${i + 1}:a]${rantai.join(',')}[a${i}]`);
      });

      const campuran = [];
      if (duckIdxs.length) {
        const scNama = duckIdxs.map((_, k) => `[sc${k}]`);
        filter.push(`[a${voIdx}]asplit=${1 + duckIdxs.length}[vo_mix]${scNama.join('')}`);
        campuran.push('[vo_mix]');
        trekAudio.forEach((a, i) => {
          if (i === voIdx) return;
          const k = duckIdxs.indexOf(i);
          if (k >= 0) {
            const d = typeof a.duck === 'object' ? a.duck : {};
            const thr = d.threshold ?? 0.04, ratio = d.ratio ?? 4, atk = d.attack ?? 30, rel = d.release ?? 350;
            filter.push(`[a${i}][sc${k}]sidechaincompress=threshold=${thr}:ratio=${ratio}:attack=${atk}:release=${rel}:makeup=1[d${i}]`);
            campuran.push(`[d${i}]`);
          } else {
            campuran.push(`[a${i}]`);
          }
        });
      } else {
        trekAudio.forEach((_, i) => campuran.push(`[a${i}]`));
      }

      // apad: audio selalu sepanjang video (end card/penutup sesudah narasi tidak terpotong oleh -shortest)
      if (campuran.length === 1) {
        filter.push(`${campuran[0]}apad=whole_dur=${detik.toFixed(3)},alimiter=limit=0.95[aout]`);
      } else {
        filter.push(`${campuran.join('')}amix=inputs=${campuran.length}:duration=longest:normalize=0,apad=whole_dur=${detik.toFixed(3)},atrim=0:${detik.toFixed(3)},alimiter=limit=0.95[aout]`);
      }

      if (process.env.KEPO_DEBUG_AUDIO) console.log('[audio] masuk:', masuk.filter((x) => x !== '-i').join(' '), '\n[audio] filter:\n' + filter.join(';\n'));
      await new Promise((ok, gagal) => {
        const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-i', tanpaSuara, ...masuk,
          '-filter_complex', filter.join(';'), '-map', '0:v', '-map', '[aout]',
          '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', out], { stdio: 'inherit' });
        p.on('close', (c) => (c === 0 ? ok() : gagal(new Error('ffmpeg audio gagal: ' + c))));
      });
      unlinkSync(tanpaSuara);
    }
    sementara.forEach((f) => { try { unlinkSync(f); } catch {} });
    console.log('Selesai:', out);
    // ---------- subtitle .srt dari transkrip asli ----------
    if (info.transkrip && !args.includes('--tanpa-srt')) {
      const kata = info.transkrip
        .map((k) => ({ ...k, mulai: k.mulai - mulai, selesai: k.selesai - mulai }))
        .filter((k) => k.mulai >= 0 && k.mulai < detik);
      const srt = out.replace(/\.[^.\/]+$/, '') + '.srt';
      const n = tulisSubtitle(kata, srt).length;
      console.log(`Subtitle: ${srt} (${n} tampilan)`);
    } else if (!info.transkrip) console.log('[subtitle] dilewati: belum ada transkrip asli (transcript.js)');
  }
} finally {
  await browser.close();
}

/** Lembar QA: semua foto jadi satu gambar grid (urut waktu, rasio asli tetap, sel kosong putih). */
async function lembarQa(berkas, out, kolom, ukuran) {
  if (!berkas.length) return;
  kolom = Math.max(1, Math.min(kolom, berkas.length));
  const w = 640, h = Math.round((w * ukuran.h) / ukuran.w);
  const tata = berkas.map((_, i) => `${(i % kolom) * w}_${Math.floor(i / kolom) * h}`).join('|');
  const skala = berkas.map((_, i) => `[${i}:v]scale=${w}:${h}:force_original_aspect_ratio=decrease,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2:white,setsar=1[s${i}]`).join(';');
  const filter = berkas.length === 1 ? `${skala.replace('[s0]', '')}`
    : `${skala};${berkas.map((_, i) => `[s${i}]`).join('')}xstack=inputs=${berkas.length}:layout=${tata}:fill=white`;
  mkdirSync(path.dirname(out), { recursive: true });
  await new Promise((ok, gagal) => {
    const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', ...berkas.flatMap((f) => ['-i', f]), '-filter_complex', filter, '-frames:v', '1', '-q:v', '3', out], { stdio: 'inherit' });
    p.on('close', (k) => (k === 0 ? ok() : gagal(new Error('ffmpeg lembar QA gagal'))));
  });
  console.log('Lembar QA:', out);
}
