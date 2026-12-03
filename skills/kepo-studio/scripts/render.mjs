#!/usr/bin/env node
/*
 * render.mjs — render animasi kepo-studio jadi MP4 (frame demi frame) atau foto PNG.
 *
 * Sekali saja:  npm install --prefix <folder skill>/scripts
 * Butuh:        Google Chrome/Chromium (atau CHROME_PATH), ffmpeg di PATH.
 *
 * Video:  node render.mjs index.html out/video.mp4 [--fps 30] [--mulai 0] [--detik 90]
 * Foto:   node render.mjs index.html --foto 0,2.5,6 [--keluar out/foto]
 *
 * Kontrak halaman (sudah ada di assets/template.html):
 *   window.__ukuran = { w: 1080, h: 1920 }     ukuran kanvas
 *   window.__durasi = 75.4                      detik
 *   window.__siap   = Promise                   selesai saat font & aset siap
 *   window.__seek(t)                            pindahkan animasi ke detik t (terjeda)
 *   window.__audio  = [{ src, mulai, volume }]  trek audio untuk digabung (path relatif ke halaman)
 * Halaman tanpa kontrak (mis. lembar model) tetap bisa difoto pada detik 0.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const args = process.argv.slice(2);
const opsi = (nama, def) => { const i = args.indexOf('--' + nama); return i >= 0 ? args[i + 1] : def; };
const posisi = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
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
    };
  });
  await page.setViewport({ width: Math.round(info.ukuran.w), height: Math.round(info.ukuran.h), deviceScaleFactor: 1 });
  const seek = (t) => page.evaluate((t) => window.__seek && window.__seek(t), t);

  // ---------- mode foto ----------
  if (foto !== null) {
    const keluar = path.resolve(opsi('keluar', path.join(path.dirname(htmlPath), 'out', 'foto')));
    mkdirSync(keluar, { recursive: true });
    for (const t of foto.split(',').map(Number)) {
      if (info.bisaSeek) await seek(t);
      const f = path.join(keluar, `t${t.toFixed(2).padStart(6, '0')}.png`);
      await page.screenshot({ path: f, fullPage: !info.bisaSeek });
      console.log(f);
    }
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

    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
      info.audio.length ? tanpaSuara : out], { stdio: ['pipe', 'inherit', 'inherit'] });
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

    if (info.audio.length) {
      const dasar = path.dirname(htmlPath);
      const masuk = [], filter = [];
      info.audio.forEach((a, i) => {
        masuk.push('-i', path.resolve(dasar, a.src));
        const tunda = Math.max(0, Math.round(((a.mulai || 0) - mulai) * 1000));
        filter.push(`[${i + 1}:a]adelay=${tunda}|${tunda},volume=${a.volume ?? 1}[a${i}]`);
      });
      const mix = info.audio.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${info.audio.length}:normalize=0,atrim=0:${detik}[aout]`;
      await new Promise((ok, gagal) => {
        const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-i', tanpaSuara, ...masuk,
          '-filter_complex', filter.concat(mix).join(';'), '-map', '0:v', '-map', '[aout]',
          '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', out], { stdio: 'inherit' });
        p.on('close', (c) => (c === 0 ? ok() : gagal(new Error('ffmpeg audio gagal: ' + c))));
      });
      const { unlinkSync } = await import('node:fs');
      unlinkSync(tanpaSuara);
    }
    console.log('Selesai:', out);
  }
} finally {
  await browser.close();
}
