/*
 * dunia.js — kit lingkungan (set) kepo-studio (MIT)
 *
 * Setiap set adalah panggung berlapis dengan kedalaman ruang:
 *   .lapis-belakang  dinding, rak, poster       → buram (depth of field), paling lambat saat kamera bergerak
 *   .lapis-subjek    tempat karakter             → tajam
 *   .lapis-meja      perabot di DEPAN karakter   → tajam (meja, konter)
 *   .lapis-depan     benda dekat kamera          → paling buram, paling cepat bergerak
 *   .lapis-cahaya    vinyet + sorot cahaya       → di atas semuanya
 *
 * Pemakaian:
 *   const set = Dunia.pasang('#dunia', 'belajar', { x: 0, y: 0, w: 1920, h: 1080 });
 *   Karakter.pasang(set.subjek, 'kirana', { tinggi: 860 }).style.cssText += ';position:absolute;left:640px;top:330px';
 *   set.titik.meja  → koordinat dunia titik penting (untuk label / kamera)
 *
 * Set: 'belajar' (kamar/perpustakaan hangat), 'klinik' (ruang periksa hijau-teal),
 *      'server' (ruang server gelap), 'infografis' (latar gelap + kerumunan figur),
 *      'malam' (kamar malam + cahaya laptop ke wajah), 'jalan' (jalan kampung kota; waktu: 'siang'|'senja'),
 *      'toko' (minimarket + konter kasir), 'konsep' (cincin konsentris; warna), 'diagram' (warna datar + grid titik; warna),
 *      'cina-kuno' (aula istana: tiang merah, gerbang bulan, lentera .lentera yang bisa digoyang)
 *      Tempat sehari-hari: 'kamar' (waktu: 'pagi'|'malam'), 'kamar-mandi', 'kelas' (papan tulis; meja), 'dapur' (wastafel; meja),
 *      'panggung' (tirai, lampu kaki, .lampu-sorot; opsi sorot, warna)
 *      Tema musik & otak: 'studio-dj' (busa akustik, neon, speaker .kon, sorot .sinar, bola .disko; warna),
 *      'bilik' (bilik rekaman, lampu .siaran), 'penampang' (kepala tampak samping, wadah Komponen.otak; opsi kepala {x,y}),
 *      'partitur' (kertas paranada)
 *   Set ini contoh RESEP: tiap video sebaiknya punya set sendiri sesuai tempat & metafora naskahnya
 *   (lihat references/gaya-visual.md § Set khusus per video). Set baru boleh didaftarkan langsung di video.js:
 *   Dunia.SET.namaku = ({ w, h, r, id }) => ({ belakang, meja, depan, titik }); Sutradara.PANGGUNG.namaku = { mode: 'lantai', lantai: 0.9 };
 * Set bertema topik (sejarah, budaya, profesi) dibuat dengan resep yang sama; pasangkan dengan kostum di karakter.js.
 * Opsi umum: { x, y, w, h, blur: { belakang: 5, depan: 12 }, seed, aksen }
 */
(function () {
  const C = (hex, f) => (window.Karakter ? Karakter.campur(hex, f) : hex);
  function acak(seed) { return function () { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  let seq = 0;

  const svg = (w, h, isi) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;left:0;top:0;overflow:visible">${isi}</svg>`;

  // ---------- potongan yang dipakai ulang ----------
  function buku(x, yDasar, lebar, tinggi, warna, r) {
    const g = C(warna, 0.78);
    const label = r() > 0.35 ? `<rect x="${x + lebar * 0.18}" y="${yDasar - tinggi * 0.62}" width="${lebar * 0.64}" height="${tinggi * 0.22}" rx="2" fill="#F4EAD8" opacity=".85"/>` : '';
    const pita = `<rect x="${x}" y="${yDasar - tinggi * 0.9}" width="${lebar}" height="${tinggi * 0.06}" fill="${g}"/><rect x="${x}" y="${yDasar - tinggi * 0.18}" width="${lebar}" height="${tinggi * 0.06}" fill="${g}"/>`;
    return `<rect x="${x}" y="${yDasar - tinggi}" width="${lebar}" height="${tinggi}" rx="3" fill="${warna}"/>
      <rect x="${x + lebar * 0.72}" y="${yDasar - tinggi}" width="${lebar * 0.28}" height="${tinggi}" rx="2" fill="${g}" opacity=".7"/>${pita}${label}`;
  }
  function deretBuku(x0, x1, yDasar, tMin, tMaks, palet, r, miringAkhir = true) {
    let x = x0, out = '';
    while (x < x1 - 30) {
      const l = 26 + r() * 22, t = tMin + r() * (tMaks - tMin);
      if (r() < 0.08 && x > x0 + 60) { x += 18 + r() * 30; continue; } // celah
      out += buku(x, yDasar, l, t, palet[Math.floor(r() * palet.length)], r);
      x += l + 2;
    }
    if (miringAkhir) {
      const l = 30, t = tMaks * 0.9, c = palet[Math.floor(r() * palet.length)];
      out += `<g transform="rotate(16 ${x} ${yDasar})">${buku(x, yDasar, l, t, c, r)}</g>`;
    }
    return out;
  }
  function tumpukan(x, yDasar, lebar, n, palet, r, kertas = '#F1ECE2') {
    let out = '', y = yDasar;
    for (let i = 0; i < n; i++) {
      const t = 34 + r() * 16, gs = (r() - 0.5) * 22, c = palet[Math.floor(r() * palet.length)];
      out += `<g transform="translate(${gs} 0)">
        <rect x="${x}" y="${y - t}" width="${lebar}" height="${t}" rx="8" fill="${c}"/>
        <rect x="${x + 14}" y="${y - t + 6}" width="${lebar - 14}" height="${t - 12}" rx="3" fill="${kertas}"/>
        <path d="M${x + 22} ${y - t / 2 - 3} h${lebar * 0.55} M${x + 22} ${y - t / 2 + 4} h${lebar * 0.4}" stroke="${C(kertas, 0.8)}" stroke-width="3" stroke-linecap="round"/>
        <rect x="${x}" y="${y - t}" width="18" height="${t}" rx="8" fill="${C(c, 0.82)}"/></g>`;
      y -= t;
    }
    return out;
  }
  const bayangKontak = (cx, cy, rx, ry, o = 0.22) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#000" opacity="${o}"/>`;
  const sorot = (id, cx, cy, r, warna, o) => `<defs><radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${warna}" stop-opacity="${o}"/><stop offset="1" stop-color="${warna}" stop-opacity="0"/></radialGradient></defs>`;

  // ---------- SET ----------
  const SET = {
    belajar({ w, h, r, id, aksen }) {
      const u = Math.min(w, h) / 1080;
      const palet = ['#C2574B', '#4F9C93', '#D9B04F', '#7E92B8', '#8BAA62', '#B9674A', '#E0D4B8'];
      const dinding = `<defs><linearGradient id="dd${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7C5D46"/><stop offset="1" stop-color="#644A38"/></linearGradient></defs>
        <rect width="${w}" height="${h}" fill="url(#dd${id})"/>
        ${sorot('sd' + id, w * 0.42, h * 0.42, w * 0.55, '#C9A27A', 0.55)}<rect width="${w}" height="${h}" fill="url(#sd${id})"/>
        <rect y="${h * 0.86}" width="${w}" height="${h * 0.14}" fill="#5A4233"/>`;
      // rak dinding kiri-atas
      const rx0 = w * 0.3, ry = h * 0.24;
      const rakDinding = `<rect x="${rx0}" y="${ry}" width="${w * 0.33}" height="${14 * u}" rx="4" fill="#5B4333"/>
        ${bayangKontak(rx0 + w * 0.165, ry + 22 * u, w * 0.17, 10 * u, 0.18)}
        ${deretBuku(rx0 + 30 * u, rx0 + w * 0.3, ry, 120 * u, 190 * u, palet, r)}`;
      // poster (maskot channel sebagai hiasan)
      const px = w * 0.07, py = h * 0.04, pw = 220 * u, ph = 280 * u;
      const poster = `<rect x="${px + 8}" y="${py + 10}" width="${pw}" height="${ph}" fill="#000" opacity=".18"/>
        <rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="#E9DCC3"/><rect x="${px + 14 * u}" y="${py + 14 * u}" width="${pw - 28 * u}" height="${ph - 70 * u}" fill="#9FC9BE"/>
        <rect x="${px + pw * 0.32}" y="${py + ph * 0.2}" width="${pw * 0.36}" height="${pw * 0.38}" rx="${pw * 0.15}" fill="#3CC8A8"/>
        <circle cx="${px + pw * 0.44}" cy="${py + ph * 0.32}" r="${7 * u}" fill="#1B2240"/><circle cx="${px + pw * 0.56}" cy="${py + ph * 0.32}" r="${7 * u}" fill="#1B2240"/>
        <rect x="${px + 30 * u}" y="${py + ph - 44 * u}" width="${pw - 60 * u}" height="${12 * u}" rx="6" fill="#C2574B"/>`;
      // lemari buku kanan
      const lx = w * 0.84, lw = w * 0.2;
      let lemari = `<rect x="${lx}" y="0" width="${lw}" height="${h * 0.9}" fill="#6E4F3A"/><rect x="${lx}" y="0" width="${18 * u}" height="${h * 0.9}" fill="#5B4130"/>`;
      [0.2, 0.47, 0.74].forEach((f) => {
        lemari += `<rect x="${lx}" y="${h * f}" width="${lw}" height="${16 * u}" fill="#5B4130"/>` + deretBuku(lx + 30 * u, lx + lw, h * f, 140 * u, 220 * u, palet, r, false);
      });
      // catatan tempel & kursi (latar)
      const catatan = `<rect x="${w * 0.77}" y="${h * 0.07}" width="${60 * u}" height="${60 * u}" fill="#E8CF62" transform="rotate(-4 ${w * 0.77} ${h * 0.07})"/>
        <rect x="${w * 0.69}" y="-${10 * u}" width="${44 * u}" height="${50 * u}" fill="#D9675A" transform="rotate(6 ${w * 0.69} 0)"/>`;
      const kx = w * 0.72, ky = h * 0.4, kc = '#C97A3F', kcg = '#A9622F';
      let kursi = `<path d="M${kx} ${ky + 140 * u} Q${kx} ${ky - 40 * u} ${kx + 130 * u} ${ky - 40 * u} Q${kx + 260 * u} ${ky - 40 * u} ${kx + 260 * u} ${ky + 140 * u}" stroke="${kc}" stroke-width="${30 * u}" fill="none" stroke-linecap="round"/>`;
      for (let i = 1; i < 5; i++) kursi += `<rect x="${kx + i * 52 * u - 8 * u}" y="${ky + 0 * u}" width="${16 * u}" height="${170 * u}" rx="${8 * u}" fill="${kcg}"/>`;
      kursi += `<rect x="${kx - 30 * u}" y="${ky + 160 * u}" width="${320 * u}" height="${36 * u}" rx="${16 * u}" fill="${kc}"/>
        <rect x="${kx - 10 * u}" y="${ky + 196 * u}" width="${22 * u}" height="${h}" fill="${kcg}"/><rect x="${kx + 250 * u}" y="${ky + 196 * u}" width="${22 * u}" height="${h}" fill="${kcg}"/>`;
      const belakang = svg(w, h, dinding + poster + rakDinding + lemari + catatan + kursi);

      // meja di depan subjek (tajam). Lanskap: meja di kanan, tokoh berdiri di sampingnya.
      // Potret (9:16): meja melintang penuh, tokoh "duduk" di baliknya (badan bawah tertutup meja).
      const potret = h > w * 1.2;
      const my = potret ? h * 0.7 : h * 0.84;
      const mx = potret ? -w * 0.05 : w * 0.53, mw = potret ? w * 1.1 : w * 0.6;
      const bx = potret ? w * 0.76 : w * 0.643;                       // botol (properti beraksen)
      const meja = svg(w, h, `
        <rect x="${mx}" y="${my}" width="${mw}" height="${46 * u}" rx="${20 * u}" fill="#E1AE78"/>
        <rect x="${mx + 20 * u}" y="${my + 46 * u}" width="${mw - 40 * u}" height="${h}" fill="#C8925C"/>
        <rect x="${mx + 20 * u}" y="${my + 46 * u}" width="${mw - 40 * u}" height="${20 * u}" fill="#000" opacity=".12"/>
        <rect x="${mx + mw * 0.05}" y="${my + 12 * u}" width="${mw * 0.24}" height="${10 * u}" rx="5" fill="#F3CFA3" opacity=".8"/>
        <rect x="${mx + mw * 0.32}" y="${my + 12 * u}" width="${mw * 0.12}" height="${10 * u}" rx="5" fill="#F3CFA3" opacity=".5"/>
        ${bayangKontak(bx + 23 * u, my + 8 * u, 46 * u, 9 * u, 0.25)}
        <rect x="${bx}" y="${my - 230 * u}" width="${46 * u}" height="${234 * u}" rx="${10 * u}" fill="${aksen}"/>
        <rect x="${bx + 32 * u}" y="${my - 230 * u}" width="${14 * u}" height="${234 * u}" rx="${6 * u}" fill="#000" opacity=".14"/>
        <rect x="${bx + 6 * u}" y="${my - 254 * u}" width="${34 * u}" height="${28 * u}" rx="${6 * u}" fill="#3A3F4F"/>
        <path d="M${bx + 10 * u} ${my - 200 * u} h${18 * u} M${bx + 10 * u} ${my - 186 * u} h${12 * u}" stroke="#fff" stroke-width="${4 * u}" stroke-linecap="round" opacity=".85"/>
        ${potret ? tumpukan(w * 0.04, my + 2 * u, 220 * u, 4, ['#E0675B', '#5FB3A6', '#E8C35A', '#7E92B8'], r) : ''}
        ${tumpukan(potret ? w * 0.88 : w * 0.955, my + 2 * u, 150 * u, 3, ['#E0675B', '#5FB3A6', '#E8C35A'], r)}`);
      // depan: tumpukan buku kiri bawah (sangat buram)
      const depan = svg(w, h, `<rect x="-40" y="${h * 0.9}" width="${w * 0.75}" height="${h * 0.2}" rx="30" fill="#8C6447"/>
        ${tumpukan(-30 * u, h * 0.96, 290 * u, 3, ['#D45E55', '#5AA597', '#E2BE55'], r)}`);
      return { belakang, meja, depan, titik: { meja: { x: w * 0.5, y: my }, botol: { x: bx + 23 * u, y: my - 240 * u }, subjek: { x: w * 0.45, y: h * 0.6 } }, kursiY: my };
    },

    klinik({ w, h, r, id, aksen }) {
      const u = Math.min(w, h) / 1080;
      const dinding = `<defs><linearGradient id="kd${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5F9384"/><stop offset="1" stop-color="#4D7C70"/></linearGradient></defs>
        <rect width="${w}" height="${h}" fill="url(#kd${id})"/>
        ${sorot('ks' + id, w * 0.55, h * 0.4, w * 0.5, '#B9E0D2', 0.55)}<rect width="${w}" height="${h}" fill="url(#ks${id})"/>
        <rect y="${h * 0.78}" width="${w}" height="${h * 0.22}" fill="#6E8F88"/>`;
      // tirai kiri & kanan berlipat
      const tirai = (x0, lebar) => {
        let o = `<rect x="${x0}" y="0" width="${lebar}" height="${h}" fill="#4E9A84"/>`;
        for (let x = x0; x < x0 + lebar; x += 46 * u) o += `<rect x="${x}" y="0" width="${18 * u}" height="${h}" fill="#3F8370" opacity=".8"/><rect x="${x + 26 * u}" y="0" width="${8 * u}" height="${h}" fill="#6DB59F" opacity=".5"/>`;
        return o + `<rect x="${x0}" y="0" width="${lebar}" height="${18 * u}" fill="#7C8C8A"/>`;
      };
      const frame = (x, y, fw, fh, isi = true) => `<rect x="${x + 8}" y="${y + 10}" width="${fw}" height="${fh}" fill="#000" opacity=".15"/>
        <rect x="${x}" y="${y}" width="${fw}" height="${fh}" rx="4" fill="#DCE2E0"/><rect x="${x + 12 * u}" y="${y + 12 * u}" width="${fw - 24 * u}" height="${fh - 24 * u}" fill="#F3F5F4"/>
        ${isi ? `<rect x="${x + fw * 0.3}" y="${y + fh * 0.2}" width="${fw * 0.4}" height="${8 * u}" rx="4" fill="#9AA7A4"/>
        ${[0.38, 0.48, 0.58, 0.68].map((f) => `<rect x="${x + fw * 0.18}" y="${y + fh * f}" width="${fw * (0.5 + r() * 0.14)}" height="${6 * u}" rx="3" fill="#C3CCCA"/>`).join('')}` : ''}`;
      const jam = `<circle cx="${w * 0.53}" cy="${-10 * u}" r="${76 * u}" fill="#D8DEDC"/><circle cx="${w * 0.53}" cy="${-10 * u}" r="${62 * u}" fill="#F4F6F5"/>
        <path d="M${w * 0.53} ${-10 * u} l0 ${40 * u} M${w * 0.53} ${-10 * u} l${26 * u} ${18 * u}" stroke="#55615F" stroke-width="${6 * u}" stroke-linecap="round"/>`;
      const lemari = `<rect x="0" y="${h * 0.5}" width="${w * 0.12}" height="${h * 0.5}" fill="#D6DCDA"/><rect x="0" y="${h * 0.5}" width="${w * 0.12}" height="${16 * u}" fill="#EEF1F0"/>
        <rect x="${w * 0.01}" y="${h * 0.42}" width="${w * 0.09}" height="${h * 0.08}" rx="6" fill="#E8ECEB"/><rect x="${w * 0.015}" y="${h * 0.44}" width="${w * 0.05}" height="${12 * u}" fill="#6DB59F"/>`;
      const monitor = `<rect x="${w * 0.93}" y="${h * 0.24}" width="${w * 0.12}" height="${h * 0.76}" fill="#C9D0CE"/>
        <rect x="${w * 0.94}" y="${h * 0.27}" width="${w * 0.08}" height="${h * 0.16}" rx="10" fill="#4B5556"/><rect x="${w * 0.95}" y="${h * 0.29}" width="${w * 0.06}" height="${h * 0.12}" rx="6" fill="#7FA8A0"/>
        <path d="M${w * 0.952} ${h * 0.36} l${14 * u} 0 l${8 * u} ${-24 * u} l${10 * u} ${40 * u} l${8 * u} ${-16 * u} l${20 * u} 0" stroke="#D7F5EC" stroke-width="${4 * u}" fill="none" stroke-linejoin="round"/>`;
      const belakang = svg(w, h, dinding + tirai(0, w * 0.23) + tirai(w * 0.79, w * 0.15) + frame(w * 0.33, h * 0.2, 250 * u, 200 * u) + frame(w * 0.48, h * 0.21, 280 * u, 300 * u) + jam + lemari + monitor);
      const my = h * 0.64;
      const meja = svg(w, h, `
        <rect x="${w * 0.5}" y="${my}" width="${w * 0.38}" height="${40 * u}" rx="${12 * u}" fill="#F1F3F2"/>
        <rect x="${w * 0.51}" y="${my + 40 * u}" width="${w * 0.36}" height="${h}" fill="#DCE1DF"/>
        <rect x="${w * 0.51}" y="${my + 40 * u}" width="${w * 0.36}" height="${22 * u}" fill="#C6CDCB"/>
        <path d="M${w * 0.6} ${my + 8 * u} L${w * 0.72} ${my + 8 * u} L${w * 0.73} ${my + 22 * u} L${w * 0.59} ${my + 22 * u}Z" fill="#7EA9C6"/>
        <path d="M${w * 0.6} ${my + 2 * u} Q${w * 0.635} ${my - 8 * u} ${w * 0.665} ${my + 4 * u} Q${w * 0.695} ${my - 8 * u} ${w * 0.72} ${my + 2 * u} L${w * 0.72} ${my + 10 * u} L${w * 0.6} ${my + 10 * u}Z" fill="#FAFAF8"/>
        ${bayangKontak(w * 0.84, my + 6 * u, 40 * u, 8 * u, 0.2)}
        <rect x="${w * 0.82}" y="${my - 130 * u}" width="${72 * u}" height="${136 * u}" rx="${16 * u}" fill="#CFE5F1" opacity=".95"/>
        <rect x="${w * 0.82}" y="${my - 70 * u}" width="${72 * u}" height="${76 * u}" rx="${14 * u}" fill="#8EC0DE"/>
        <rect x="${w * 0.825}" y="${my - 54 * u}" width="${62 * u}" height="${30 * u}" rx="4" fill="#fff" opacity=".85"/>
        <rect x="${w * 0.838}" y="${my - 160 * u}" width="${36 * u}" height="${32 * u}" rx="4" fill="#E9EEF0"/>
        <path d="M${w * 0.856} ${my - 160 * u} L${w * 0.856} ${my - 184 * u} L${w * 0.885} ${my - 184 * u} L${w * 0.885} ${my - 172 * u}" stroke="#E9EEF0" stroke-width="${12 * u}" fill="none" stroke-linecap="round"/>`);
      const depan = svg(w, h, '');
      return { belakang, meja, depan, titik: { meja: { x: w * 0.68, y: my }, subjek: { x: w * 0.64, y: h * 0.4 }, depan: { x: w * 0.33, y: h * 0.75 } } };
    },

    server({ w, h, r, id, aksen }) {
      const u = Math.min(w, h) / 1080;
      const dinding = `<defs><linearGradient id="sv${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E1A36"/><stop offset=".72" stop-color="#16264A"/><stop offset="1" stop-color="#0B1428"/></linearGradient></defs>
        <rect width="${w}" height="${h}" fill="url(#sv${id})"/>
        ${sorot('sg' + id, w * 0.5, h * 0.45, w * 0.55, '#3C7BFF', 0.35)}<rect width="${w}" height="${h}" fill="url(#sg${id})"/>
        ${[0.2, 0.5, 0.8].map((f) => `<rect x="${w * f - 160 * u}" y="${30 * u}" width="${320 * u}" height="${12 * u}" rx="6" fill="#CFE3FF" opacity=".7"/><rect x="${w * f - 200 * u}" y="${42 * u}" width="${400 * u}" height="${60 * u}" fill="#9CC2FF" opacity=".06"/>`).join('')}`;
      const rak = (x, y, rw, rh, redup) => {
        let o = `<rect x="${x}" y="${y}" width="${rw}" height="${rh}" rx="${10 * u}" fill="${redup ? '#16254A' : '#1D2F5C'}"/><rect x="${x + rw * 0.78}" y="${y}" width="${rw * 0.22}" height="${rh}" rx="${8 * u}" fill="#000" opacity=".2"/>`;
        const n = Math.floor(rh / (54 * u));
        for (let i = 0; i < n; i++) {
          const yy = y + 18 * u + i * 52 * u;
          o += `<rect x="${x + 14 * u}" y="${yy}" width="${rw - 28 * u}" height="${40 * u}" rx="${6 * u}" fill="#fff" opacity=".07"/>
            <circle class="led" cx="${x + 34 * u}" cy="${yy + 20 * u}" r="${6 * u}" fill="${r() > 0.2 ? '#3CE0B0' : '#FFC93C'}"/>
            <circle class="led" cx="${x + 54 * u}" cy="${yy + 20 * u}" r="${6 * u}" fill="${r() > 0.5 ? '#3CE0B0' : '#5CA8FF'}"/>
            <rect x="${x + 72 * u}" y="${yy + 16 * u}" width="${rw * 0.4}" height="${8 * u}" rx="4" fill="#fff" opacity=".18"/>`;
        }
        return o;
      };
      let jauh = '', dekat = '';
      for (let i = 0; i < 9; i++) jauh += rak(i * w * 0.115 - 20 * u, h * 0.2, 170 * u, h * 0.56, true);
      dekat += rak(w * 0.02, h * 0.06, 260 * u, h * 0.82, false) + rak(w * 0.8, h * 0.06, 260 * u, h * 0.82, false);
      const lantai = `<rect y="${h * 0.76}" width="${w}" height="${h * 0.24}" fill="#0A1226"/>
        ${[0.8, 0.86, 0.94].map((f) => `<rect y="${h * f}" width="${w}" height="${2 * u}" fill="#3C7BFF" opacity=".15"/>`).join('')}`;
      const belakang = svg(w, h, dinding + lantai + `<g opacity=".8">${jauh}</g>` + dekat);
      const depan = svg(w, h, `<rect x="-20" y="${h * 0.92}" width="${w + 40}" height="${h * 0.12}" fill="#0B1530"/>
        ${[0.1, 0.3, 0.6, 0.85].map((f) => `<path d="M${w * f} ${h} Q${w * f + 60 * u} ${h * 0.9} ${w * f + 160 * u} ${h}" stroke="${aksen}" stroke-width="${16 * u}" fill="none" opacity=".9"/>`).join('')}`);
      return { belakang, meja: svg(w, h, ''), depan, titik: { tengah: { x: w * 0.5, y: h * 0.55 }, lantai: { x: w * 0.5, y: h * 0.82 } } };
    },

    infografis({ w, h, r, id, aksen, sorotKolom = 4, sorotBaris = 1 }) {
      const u = Math.min(w, h) / 1080;
      const bg = `<defs><radialGradient id="ig${id}" cx="${w / 2}" cy="${h * 0.5}" r="${w * 0.62}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7E8C9C"/><stop offset=".55" stop-color="#46505E"/><stop offset="1" stop-color="#191D24"/></radialGradient></defs>
        <rect width="${w}" height="${h}" fill="url(#ig${id})"/>`;
      return { belakang: svg(w, h, bg), meja: svg(w, h, ''), depan: svg(w, h, ''), kerumunan: { kolom: 9, baris: 3, sorotKolom, sorotBaris }, titik: { tengah: { x: w / 2, y: h * 0.32 } } };
    },

    // Kamar malam: jendela bulan, laptop dari belakang yang memancarkan cahaya biru ke wajah tokoh.
    malam({ w, h, r, id, aksen }) {
      const u = Math.min(w, h) / 1080, potret = h > w * 1.2;
      const my = potret ? h * 0.72 : h * 0.8;
      const dinding = `<defs><linearGradient id="mw${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E2748"/><stop offset="1" stop-color="#121830"/></linearGradient></defs>
        <rect width="${w}" height="${h}" fill="url(#mw${id})"/>
        ${sorot('ms' + id, w * 0.5, h * 0.5, w * 0.5, '#5C7CFF', 0.28)}<rect width="${w}" height="${h}" fill="url(#ms${id})"/>`;
      const jx = potret ? w * 0.08 : w * 0.1, jy = h * 0.1, jw = potret ? w * 0.42 : w * 0.26, jh = potret ? h * 0.24 : h * 0.4;
      let bintang = '';
      for (let i = 0; i < 14; i++) bintang += `<circle cx="${jx + r() * jw}" cy="${jy + r() * jh * 0.8}" r="${(1.5 + r() * 2.5) * u}" fill="#fff" opacity="${0.4 + r() * 0.5}"/>`;
      const jendela = `<rect x="${jx - 14 * u}" y="${jy - 14 * u}" width="${jw + 28 * u}" height="${jh + 28 * u}" rx="${8 * u}" fill="#2B3560"/>
        <rect x="${jx}" y="${jy}" width="${jw}" height="${jh}" fill="#0B1030"/>${bintang}
        <circle cx="${jx + jw * 0.7}" cy="${jy + jh * 0.3}" r="${50 * u}" fill="#F6EFC8"/><circle cx="${jx + jw * 0.7 + 22 * u}" cy="${jy + jh * 0.3 - 12 * u}" r="${44 * u}" fill="#0B1030"/>
        <rect x="${jx + jw / 2 - 5 * u}" y="${jy}" width="${10 * u}" height="${jh}" fill="#2B3560"/><rect x="${jx}" y="${jy + jh / 2 - 5 * u}" width="${jw}" height="${10 * u}" fill="#2B3560"/>
        <path d="M${jx - 30 * u} ${jy - 30 * u} Q${jx + 30 * u} ${jy + jh * 0.5} ${jx - 10 * u} ${jy + jh + 60 * u} L${jx - 70 * u} ${jy + jh + 60 * u} L${jx - 70 * u} ${jy - 30 * u}Z" fill="#3A2F63"/>
        <path d="M${jx + jw + 30 * u} ${jy - 30 * u} Q${jx + jw - 30 * u} ${jy + jh * 0.5} ${jx + jw + 10 * u} ${jy + jh + 60 * u} L${jx + jw + 70 * u} ${jy + jh + 60 * u} L${jx + jw + 70 * u} ${jy - 30 * u}Z" fill="#3A2F63"/>`;
      const rx0 = potret ? w * 0.56 : w * 0.66, ry = h * 0.22;
      const rak = `<rect x="${rx0}" y="${ry}" width="${w * 0.3}" height="${12 * u}" rx="4" fill="#2A2F52"/>
        ${deretBuku(rx0 + 20 * u, rx0 + w * 0.27, ry, 110 * u, 170 * u, ['#3E4A7A', '#5A4A7A', '#2F5E6E', '#6A5B48'], r)}
        <rect x="${rx0}" y="${ry + h * 0.2}" width="${w * 0.3}" height="${12 * u}" rx="4" fill="#2A2F52"/>
        <circle cx="${rx0 + w * 0.08}" cy="${ry + h * 0.2 - 60 * u}" r="${56 * u}" fill="#2E3A66"/><rect x="${rx0 + w * 0.08 - 4 * u}" y="${ry + h * 0.2 - 120 * u}" width="${8 * u}" height="${120 * u}" fill="#252B4D"/>`;
      const jam = `<circle cx="${w * 0.5}" cy="${h * 0.13}" r="${48 * u}" fill="#2B3560"/><circle cx="${w * 0.5}" cy="${h * 0.13}" r="${40 * u}" fill="#D9DDEB" opacity=".85"/>
        <path class="jarum" data-o="${w * 0.5} ${h * 0.13}" d="M${w * 0.5} ${h * 0.13} L${w * 0.5} ${h * 0.13 - 28 * u} M${w * 0.5} ${h * 0.13} L${w * 0.5 + 18 * u} ${h * 0.13 + 8 * u}" stroke="#1B2240" stroke-width="${5 * u}" stroke-linecap="round"/>`;
      const belakang = svg(w, h, dinding + jendela + rak + jam + `<rect y="${h * 0.88}" width="${w}" height="${h * 0.12}" fill="#0F1326"/>`);
      const sx = potret ? w * 0.5 : w * 0.44;                                   // tokoh duduk di balik laptop
      const lw = potret ? w * 0.46 : 430 * u, lh = lw * 0.6, lx = sx - lw / 2 + (potret ? w * 0.06 : 60 * u);   // laptop (dari belakang)
      const gx = potret ? w * 0.1 : w * 0.18;                                     // gelas
      const meja = svg(w, h, `
        <rect x="${-w * 0.05}" y="${my}" width="${w * 1.1}" height="${40 * u}" rx="${16 * u}" fill="#3B3352"/>
        <rect x="0" y="${my + 40 * u}" width="${w}" height="${h}" fill="#2A2440"/><rect x="0" y="${my + 40 * u}" width="${w}" height="${16 * u}" fill="#000" opacity=".2"/>
        ${bayangKontak(lx + lw / 2, my + 6 * u, lw * 0.55, 10 * u, 0.4)}
        <path d="M${lx} ${my} L${lx + lw * 0.04} ${my - lh} L${lx + lw * 0.96} ${my - lh} L${lx + lw} ${my}Z" fill="#454B63"/>
        <path d="M${lx + lw * 0.04} ${my - lh} L${lx + lw * 0.96} ${my - lh} L${lx + lw * 0.95} ${my - lh + 8 * u} L${lx + lw * 0.05} ${my - lh + 8 * u}Z" fill="#B9D3FF"/>
        <circle cx="${lx + lw / 2}" cy="${my - lh * 0.5}" r="${14 * u}" fill="#6B7290"/>
        <rect x="${lx - lw * 0.04}" y="${my - 10 * u}" width="${lw * 1.08}" height="${14 * u}" rx="${6 * u}" fill="#5A6080"/>
        ${bayangKontak(gx + 35 * u, my + 4 * u, 50 * u, 7 * u, 0.35)}
        <rect x="${gx}" y="${my - 90 * u}" width="${70 * u}" height="${90 * u}" rx="${12 * u}" fill="${aksen}"/>
        <path d="M${gx + 70 * u} ${my - 70 * u} q${28 * u} 0 ${28 * u} ${24 * u} q0 ${24 * u} ${-28 * u} ${24 * u}" stroke="${aksen}" stroke-width="${10 * u}" fill="none"/>`);
      // cahaya layar memancar ke atas dari tepi laptop, menerangi wajah (lapis-sinar, mode screen)
      const gw = lw * 2, gh = h * 0.6, gy = my - lh;
      const sinar = `<div style="position:absolute;left:${lx + lw / 2 - gw / 2}px;top:${gy - gh}px;width:${gw}px;height:${gh}px;mix-blend-mode:screen;-webkit-mask-image:linear-gradient(to top, transparent, #000 18%);mask-image:linear-gradient(to top, transparent, #000 18%);
        background:radial-gradient(ellipse 50% 100% at 50% 100%, rgba(130,175,255,.55), rgba(130,175,255,.18) 55%, rgba(130,175,255,0) 100%)"></div>`;
      const depan = svg(w, h, `<path d="M${-40 * u} ${h} Q${w * 0.1} ${h * 0.86} ${w * 0.22} ${h}" fill="#1A1630"/><path d="M${w} ${h * 0.84} q${-90 * u} ${30 * u} ${-140 * u} ${h * 0.2}" stroke="#2C2650" stroke-width="${40 * u}" fill="none"/>`);
      return { belakang, meja, depan, sinar, titik: { meja: { x: w * 0.5, y: my }, layar: { x: lx + lw / 2, y: my - lh }, subjek: { x: sx, y: h * 0.5 }, jendela: { x: jx + jw / 2, y: jy + jh / 2 } } };
    },

    // Jalan/kampung kota: langit, siluet gedung jauh, deret rumah, tiang lampu, trotoar. opsi.waktu: 'siang' | 'senja'
    jalan({ w, h, r, id, aksen, waktu = 'siang' }) {
      const u = Math.min(w, h) / 1080, senja = waktu === 'senja';
      const lantaiY = h * 0.8;
      const langit = `<defs><linearGradient id="jl${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${senja ? '#5B4C8C' : '#8CC8E8'}"/><stop offset="1" stop-color="${senja ? '#F2A27A' : '#DDEFF2'}"/></linearGradient></defs>
        <rect width="${w}" height="${h}" fill="url(#jl${id})"/>
        <circle cx="${w * 0.78}" cy="${h * (senja ? 0.42 : 0.14)}" r="${70 * u}" fill="${senja ? '#FFD08A' : '#FFF6D8'}" opacity=".9"/>
        ${[0.15, 0.55].map((f, i) => `<ellipse cx="${w * f}" cy="${h * (0.12 + i * 0.06)}" rx="${120 * u}" ry="${30 * u}" fill="#fff" opacity="${senja ? 0.25 : 0.7}"/>`).join('')}`;
      let kota = '';
      for (let x = -20 * u; x < w; x += (70 + r() * 60) * u) { const gh = (120 + r() * 220) * u, gw = (60 + r() * 50) * u; kota += `<rect x="${x}" y="${lantaiY - h * 0.2 - gh}" width="${gw}" height="${gh + h * 0.2}" fill="${senja ? '#6E5A8C' : '#A9C3D3'}"/>`; }
      const warnaRumah = ['#E8B66A', '#D9806A', '#7FB0A6', '#E3D2B0', '#A58DC4', '#F0C9A0'];
      let rumah = '', x = -40 * u;
      while (x < w) {
        const rw = (240 + r() * 120) * u, rh = (220 + r() * 120) * u, c = warnaRumah[Math.floor(r() * warnaRumah.length)], y0 = lantaiY - rh;
        rumah += `<rect x="${x}" y="${y0}" width="${rw}" height="${rh}" fill="${c}"/>
          <path d="M${x - 20 * u} ${y0} L${x + rw / 2} ${y0 - 90 * u} L${x + rw + 20 * u} ${y0}Z" fill="${C(c, 0.62)}"/>
          <rect x="${x + rw * 0.14}" y="${y0 + rh * 0.22}" width="${rw * 0.28}" height="${rh * 0.26}" rx="${6 * u}" fill="${senja ? '#FFE2A0' : '#3D5568'}" opacity=".9"/>
          <rect x="${x + rw * 0.58}" y="${y0 + rh * 0.42}" width="${rw * 0.26}" height="${rh * 0.58}" rx="${6 * u}" fill="${C(c, 0.55)}"/>
          <rect x="${x}" y="${y0}" width="${rw}" height="${rh}" fill="#000" opacity="${r() * 0.06}"/>`;
        x += rw + (10 + r() * 30) * u;
      }
      const pohon = (px, s) => `<rect x="${px - 12 * u * s}" y="${lantaiY - 240 * u * s}" width="${24 * u * s}" height="${240 * u * s}" fill="#6B4A36"/><circle cx="${px}" cy="${lantaiY - 280 * u * s}" r="${110 * u * s}" fill="#4F8F58"/><circle cx="${px - 70 * u * s}" cy="${lantaiY - 230 * u * s}" r="${70 * u * s}" fill="#5DA266"/><circle cx="${px + 70 * u * s}" cy="${lantaiY - 240 * u * s}" r="${76 * u * s}" fill="#468250"/>`;
      const tiang = (px) => `<rect x="${px - 7 * u}" y="${lantaiY - 420 * u}" width="${14 * u}" height="${420 * u}" fill="#3B4252"/><path d="M${px} ${lantaiY - 410 * u} q${60 * u} ${-20 * u} ${80 * u} ${10 * u}" stroke="#3B4252" stroke-width="${12 * u}" fill="none"/><rect x="${px + 62 * u}" y="${lantaiY - 404 * u}" width="${40 * u}" height="${16 * u}" rx="6" fill="${senja ? '#FFE2A0' : '#DCE3EA'}"/>`;
      const jalanan = `<rect y="${lantaiY}" width="${w}" height="${h - lantaiY}" fill="${senja ? '#5E5468' : '#B7B2A8'}"/><rect y="${lantaiY}" width="${w}" height="${18 * u}" fill="${senja ? '#4A4256' : '#9C978D'}"/>
        <rect y="${h * 0.93}" width="${w}" height="${h * 0.07}" fill="${senja ? '#3A3446' : '#6F6C68'}"/>
        ${Array.from({ length: 8 }, (_, i) => `<rect x="${i * w / 7}" y="${lantaiY + 18 * u}" width="${3 * u}" height="${h * 0.13 - 18 * u}" fill="#000" opacity=".08"/>`).join('')}`;
      const belakang = svg(w, h, langit + `<g opacity=".55">${kota}</g>` + rumah + pohon(w * 0.86, 1) + tiang(w * 0.2) + jalanan);
      const depan = svg(w, h, `<circle cx="${-30 * u}" cy="${h * 0.98}" r="${170 * u}" fill="#3F7A48"/><circle cx="${120 * u}" cy="${h * 1.04}" r="${130 * u}" fill="#4F8F58"/>
        <circle cx="${w + 30 * u}" cy="${h * 0.99}" r="${150 * u}" fill="#3F7A48"/>`);
      return { belakang, meja: svg(w, h, ''), depan, titik: { lantai: { x: w * 0.5, y: h * 0.86 }, langit: { x: w * 0.5, y: h * 0.15 } } };
    },

    // Toko/minimarket: rak produk, kulkas kaca, konter dengan mesin kasir di depan tokoh.
    toko({ w, h, r, id, aksen }) {
      const u = Math.min(w, h) / 1080, potret = h > w * 1.2;
      const my = potret ? h * 0.72 : h * 0.8;
      const dinding = `<rect width="${w}" height="${h}" fill="#EDE3CF"/>${sorot('tk' + id, w * 0.5, h * 0.4, w * 0.6, '#FFF7E6', 0.8)}<rect width="${w}" height="${h}" fill="url(#tk${id})"/>
        <rect y="0" width="${w}" height="${50 * u}" fill="#D9CDB4"/>${[0.25, 0.75].map((f) => `<rect x="${w * f - 180 * u}" y="${50 * u}" width="${360 * u}" height="${14 * u}" rx="7" fill="#FFFDF4"/>`).join('')}`;
      const palet = ['#E0524A', '#3FA7D6', '#F2B33D', '#5DBB63', '#8E6CCB', '#F08A5D', '#2E7D74'];
      const rak = (x0, rw) => {
        let o = `<rect x="${x0}" y="${h * 0.16}" width="${rw}" height="${h * 0.7}" fill="#C9BBA0"/>`;
        [0.3, 0.48, 0.66, 0.84].forEach((f) => {
          const y = h * f; o += `<rect x="${x0}" y="${y}" width="${rw}" height="${12 * u}" fill="#A8977A"/>`;
          let x = x0 + 12 * u;
          while (x < x0 + rw - 50 * u) {
            const c = palet[Math.floor(r() * palet.length)], jenis = r();
            if (jenis < 0.45) { const bw = (40 + r() * 20) * u, bh = (70 + r() * 50) * u; o += `<rect x="${x}" y="${y - bh}" width="${bw}" height="${bh}" rx="${4 * u}" fill="${c}"/><rect x="${x + bw * 0.15}" y="${y - bh * 0.7}" width="${bw * 0.7}" height="${bh * 0.25}" fill="#fff" opacity=".6"/>`; x += bw + 4 * u; }
            else if (jenis < 0.8) { const bw = 30 * u, bh = (90 + r() * 30) * u; o += `<rect x="${x}" y="${y - bh}" width="${bw}" height="${bh}" rx="${10 * u}" fill="${c}"/><rect x="${x + 8 * u}" y="${y - bh - 14 * u}" width="${14 * u}" height="${16 * u}" fill="${C(c, 0.7)}"/>`; x += bw + 6 * u; }
            else { const bw = (60 + r() * 20) * u, bh = 60 * u; o += `<path d="M${x} ${y} L${x + 6 * u} ${y - bh} L${x + bw - 6 * u} ${y - bh} L${x + bw} ${y}Z" fill="${c}"/>`; x += bw + 4 * u; }
          }
          o += `<rect x="${x0 + rw * 0.4}" y="${y + 12 * u}" width="${50 * u}" height="${18 * u}" fill="#FFE45C"/>`;
        });
        return o;
      };
      const kx = potret ? w * 0.62 : w * 0.76, kw = potret ? w * 0.36 : w * 0.2;
      let kulkas = `<rect x="${kx}" y="${h * 0.12}" width="${kw}" height="${h * 0.78}" rx="${10 * u}" fill="#D8DEE4"/><rect x="${kx + 16 * u}" y="${h * 0.15}" width="${kw - 32 * u}" height="${h * 0.7}" fill="#BFE3F2"/>`;
      [0.3, 0.48, 0.66].forEach((f) => { kulkas += `<rect x="${kx + 16 * u}" y="${h * f}" width="${kw - 32 * u}" height="${6 * u}" fill="#fff" opacity=".8"/>`; for (let i = 0; i < 5; i++) kulkas += `<rect x="${kx + 26 * u + i * (kw - 52 * u) / 5}" y="${h * f - 80 * u}" width="${(kw - 80 * u) / 5}" height="${80 * u}" rx="${8 * u}" fill="${palet[Math.floor(r() * palet.length)]}" opacity=".85"/>`; });
      kulkas += `<rect x="${kx + kw * 0.2}" y="${h * 0.15}" width="${kw * 0.12}" height="${h * 0.7}" fill="#fff" opacity=".35"/>`;
      const belakang = svg(w, h, dinding + rak(potret ? -w * 0.02 : w * 0.03, potret ? w * 0.6 : w * 0.34) + (potret ? '' : rak(w * 0.4, w * 0.32)) + kulkas + `<rect y="${h * 0.88}" width="${w}" height="${h * 0.12}" fill="#CFC6B6"/>`);
      const cx = potret ? w * 0.08 : w * 0.56;
      const meja = svg(w, h, `
        <rect x="${-w * 0.05}" y="${my}" width="${w * 1.1}" height="${36 * u}" rx="${10 * u}" fill="#F7F2E8"/>
        <rect x="0" y="${my + 36 * u}" width="${w}" height="${h}" fill="${aksen}"/><rect x="0" y="${my + 36 * u}" width="${w}" height="${18 * u}" fill="#000" opacity=".15"/>
        <rect x="0" y="${my + 90 * u}" width="${w}" height="${10 * u}" fill="#fff" opacity=".35"/>
        ${bayangKontak(cx + 110 * u, my + 6 * u, 130 * u, 9 * u, 0.25)}
        <path d="M${cx} ${my} L${cx + 30 * u} ${my - 120 * u} L${cx + 190 * u} ${my - 120 * u} L${cx + 220 * u} ${my}Z" fill="#4A5068"/>
        <rect x="${cx + 50 * u}" y="${my - 200 * u}" width="${120 * u}" height="${80 * u}" rx="${10 * u}" fill="#2E3346"/><rect x="${cx + 62 * u}" y="${my - 190 * u}" width="${96 * u}" height="${50 * u}" rx="${6 * u}" fill="#7FE0C4"/>
        ${[0, 1, 2].map((i) => `<rect x="${cx + 50 * u + i * 44 * u}" y="${my - 100 * u}" width="${34 * u}" height="${20 * u}" rx="4" fill="#fff" opacity=".5"/>`).join('')}`);
      const depan = svg(w, h, `${[0, 1, 2].map((i) => `<path d="M${-60 * u + i * 110 * u} ${h} L${-40 * u + i * 110 * u} ${h * 0.83} L${60 * u + i * 110 * u} ${h * 0.84} L${70 * u + i * 110 * u} ${h}Z" fill="${palet[i * 2]}"/>`).join('')}
        <path d="M${w - 200 * u} ${h} L${w - 180 * u} ${h * 0.86} L${w - 40 * u} ${h * 0.85} L${w - 20 * u} ${h}Z" fill="${palet[1]}"/>`);
      return { belakang, meja, depan, titik: { konter: { x: cx + 110 * u, y: my }, subjek: { x: potret ? w * 0.5 : w * 0.35, y: h * 0.5 }, meja: { x: w * 0.5, y: my } } };
    },

    // Tema Cina kuno: aula istana — tiang merah, gerbang bulan berkisi, lentera, gulungan, meja pernis rendah.
    'cina-kuno'({ w, h, r, id, aksen }) {
      const u = Math.min(w, h) / 1080, potret = h > w * 1.2;
      const my = potret ? h * 0.72 : h * 0.82;
      const dinding = `<defs><linearGradient id="cw${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6CDA4"/><stop offset="1" stop-color="#CFAE80"/></linearGradient></defs>
        <rect width="${w}" height="${h}" fill="url(#cw${id})"/>${sorot('cs' + id, w * 0.45, h * 0.45, w * 0.55, '#FFF1D0', 0.6)}<rect width="${w}" height="${h}" fill="url(#cs${id})"/>`;
      // gerbang bulan dengan taman di baliknya
      const gx = potret ? w * 0.5 : w * 0.3, gy = h * 0.42, gr = potret ? w * 0.34 : h * 0.27;
      let kisi = '';
      for (let i = -4; i <= 4; i++) kisi += `<path d="M${gx + i * gr * 0.22} ${gy - gr} V${gy + gr} M${gx - gr} ${gy + i * gr * 0.22} H${gx + gr}" stroke="#8C2F28" stroke-width="${5 * u}" opacity=".55"/>`;
      const gerbang = `<defs><clipPath id="cg${id}"><circle cx="${gx}" cy="${gy}" r="${gr}"/></clipPath></defs>
        <circle cx="${gx}" cy="${gy}" r="${gr + 26 * u}" fill="#8C2F28"/><g clip-path="url(#cg${id})">
          <rect x="${gx - gr}" y="${gy - gr}" width="${gr * 2}" height="${gr * 2}" fill="#F4E7C8"/>
          <path d="M${gx - gr} ${gy + gr * 0.3} Q${gx - gr * 0.3} ${gy - gr * 0.2} ${gx + gr * 0.2} ${gy + gr * 0.25} T${gx + gr} ${gy + gr * 0.1} V${gy + gr} H${gx - gr}Z" fill="#9DBF9A"/>
          <path d="M${gx - gr} ${gy + gr * 0.55} Q${gx} ${gy + gr * 0.2} ${gx + gr} ${gy + gr * 0.5} V${gy + gr} H${gx - gr}Z" fill="#7FA77C"/>
          ${[0.2, 0.55, 0.8].map((f) => `<rect x="${gx - gr + gr * 2 * f}" y="${gy - gr}" width="${9 * u}" height="${gr * 2}" fill="#6E9A5E" opacity=".7"/>`).join('')}
          ${kisi}</g>`;
      // tiang merah bergaris emas
      const tiang = (x) => `<rect x="${x - 38 * u}" y="0" width="${76 * u}" height="${h}" fill="#B23A30"/><rect x="${x + 14 * u}" y="0" width="${24 * u}" height="${h}" fill="#000" opacity=".15"/>
        ${[0.18, 0.7].map((f) => `<rect x="${x - 42 * u}" y="${h * f}" width="${84 * u}" height="${16 * u}" fill="#E3B04B"/>`).join('')}`;
      // atap & balok di atas
      const atap = `<rect x="0" y="0" width="${w}" height="${54 * u}" fill="#5A2420"/><rect x="0" y="${54 * u}" width="${w}" height="${16 * u}" fill="#E3B04B"/>
        ${Array.from({ length: Math.ceil(w / (90 * u)) }, (_, i) => `<rect x="${i * 90 * u + 20 * u}" y="${70 * u}" width="${50 * u}" height="${22 * u}" fill="#2F6E64"/>`).join('')}`;
      // gulungan kaligrafi (goresan abstrak, bukan huruf sungguhan)
      const sx = potret ? w * 0.82 : w * 0.7, sy = h * 0.16, sw = 120 * u, sh = h * 0.46;
      let gores = '';
      for (let i = 0; i < 5; i++) gores += `<path d="M${sx + sw * 0.5 - 18 * u} ${sy + 40 * u + i * sh * 0.17} q${20 * u} ${-8 * u} ${34 * u} ${6 * u} M${sx + sw * 0.5} ${sy + 46 * u + i * sh * 0.17} v${sh * 0.09}" stroke="#2A2226" stroke-width="${8 * u}" stroke-linecap="round" fill="none"/>`;
      const gulungan = `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="#F3E6C8"/><rect x="${sx - 10 * u}" y="${sy - 12 * u}" width="${sw + 20 * u}" height="${14 * u}" rx="6" fill="#6B3E26"/>
        <rect x="${sx - 10 * u}" y="${sy + sh}" width="${sw + 20 * u}" height="${14 * u}" rx="6" fill="#6B3E26"/>${gores}<rect x="${sx + sw * 0.62}" y="${sy + sh * 0.82}" width="${22 * u}" height="${22 * u}" fill="#C8463C"/>`;
      const lantai = `<rect y="${h * 0.86}" width="${w}" height="${h * 0.14}" fill="#7A3A2A"/><rect y="${h * 0.86}" width="${w}" height="${10 * u}" fill="#5A2420"/>`;
      const belakang = svg(w, h, dinding + gerbang + gulungan + lantai + tiang(potret ? w * 0.04 : w * 0.06) + tiang(potret ? w * 0.96 : w * 0.94) + atap);
      // lentera gantung (lapis subjek-belakang supaya tajam & bisa bergoyang: kelas .lentera, data-o = titik gantung)
      const lentera = (x, y, s) => `<g class="lentera" data-o="${x} ${70 * u}"><path d="M${x} ${70 * u} V${y - 50 * u * s}" stroke="#3A2226" stroke-width="${3 * u}"/>
        <rect x="${x - 26 * u * s}" y="${y - 54 * u * s}" width="${52 * u * s}" height="${12 * u * s}" rx="3" fill="#E3B04B"/>
        <ellipse cx="${x}" cy="${y}" rx="${56 * u * s}" ry="${48 * u * s}" fill="#D2402F"/><ellipse cx="${x}" cy="${y}" rx="${26 * u * s}" ry="${48 * u * s}" fill="#E8604A" opacity=".6"/>
        <rect x="${x - 26 * u * s}" y="${y + 42 * u * s}" width="${52 * u * s}" height="${12 * u * s}" rx="3" fill="#E3B04B"/><path d="M${x} ${y + 54 * u * s} v${40 * u * s}" stroke="#E3B04B" stroke-width="${6 * u * s}"/></g>`;
      const lx = potret ? [w * 0.24, w * 0.76] : [w * 0.55, w * 0.85];
      // meja pernis rendah: teko, cawan, gulungan
      const mx = potret ? -w * 0.05 : w * 0.5, mw = potret ? w * 1.1 : w * 0.52, tx = potret ? w * 0.03 : w * 0.66;
      const meja = svg(w, h, `
        <rect x="${mx}" y="${my}" width="${mw}" height="${34 * u}" rx="${8 * u}" fill="#7A2620"/><rect x="${mx}" y="${my + 24 * u}" width="${mw}" height="${8 * u}" fill="#E3B04B"/>
        <rect x="${mx + 30 * u}" y="${my + 34 * u}" width="${mw - 60 * u}" height="${h}" fill="#5A1F1A"/>
        ${bayangKontak(tx + 50 * u, my + 4 * u, 80 * u, 8 * u, 0.3)}
        <path d="M${tx} ${my} Q${tx - 6 * u} ${my - 80 * u} ${tx + 50 * u} ${my - 86 * u} Q${tx + 106 * u} ${my - 80 * u} ${tx + 100 * u} ${my}Z" fill="#E9EEF0"/>
        <path d="M${tx + 18 * u} ${my - 50 * u} Q${tx + 50 * u} ${my - 64 * u} ${tx + 82 * u} ${my - 50 * u}" stroke="#2F5FA8" stroke-width="${6 * u}" fill="none"/>
        <path d="M${tx + 100 * u} ${my - 50 * u} q${36 * u} ${-6 * u} ${44 * u} ${-34 * u}" stroke="#E9EEF0" stroke-width="${12 * u}" fill="none" stroke-linecap="round"/>
        <rect x="${tx + 36 * u}" y="${my - 100 * u}" width="${28 * u}" height="${16 * u}" rx="6" fill="#2F5FA8"/>
        ${[0, 1].map((i) => `<path d="M${tx + 170 * u + i * 70 * u} ${my} l${-6 * u} ${-36 * u} h${52 * u} l${-6 * u} ${36 * u}Z" fill="#E9EEF0"/>`).join('')}
        <rect x="${potret ? w * 0.8 : w * 0.53}" y="${my - 30 * u}" width="${150 * u}" height="${30 * u}" rx="${15 * u}" fill="#F3E6C8"/><rect x="${potret ? w * 0.8 : w * 0.53}" y="${my - 30 * u}" width="${20 * u}" height="${30 * u}" rx="6" fill="#6B3E26"/>`);
      // latar depan: dahan bunga plum (buram)
      let bunga = '';
      for (let i = 0; i < 9; i++) bunga += `<circle cx="${w * 0.02 + r() * 380 * u}" cy="${h * 0.02 + r() * 260 * u}" r="${(16 + r() * 14) * u}" fill="${r() > 0.4 ? '#F2A7B8' : '#FBD3DC'}"/>`;
      const depan = svg(w, h, `<path d="M${-20 * u} ${30 * u} Q${200 * u} ${80 * u} ${380 * u} ${40 * u} M${120 * u} ${60 * u} Q${200 * u} ${180 * u} ${300 * u} ${230 * u}" stroke="#4A2A22" stroke-width="${18 * u}" fill="none" stroke-linecap="round"/>${bunga}
        <rect x="${w - 180 * u}" y="${h * 0.9}" width="${220 * u}" height="${h * 0.12}" rx="${20 * u}" fill="#7A2620"/>`);
      return { belakang, meja, depan, subjekBelakang: svg(w, h, lentera(lx[0], h * 0.2, 1) + lentera(lx[1], h * 0.27, 0.8)),
        titik: { meja: { x: w * 0.5, y: my }, subjek: { x: potret ? w * 0.5 : w * 0.3, y: h * 0.5 }, teko: { x: tx + 50 * u, y: my - 90 * u }, gerbang: { x: gx, y: gy } } };
    },

    // Latar konsep: cincin konsentris (metafora, ide besar, benda berwajah). opsi.warna = warna dasar.
    konsep({ w, h, id, warna = '#4B2C8C', pusat }) {
      const cx = pusat ? pusat.x * w : w / 2, cy = pusat ? pusat.y * h : h * 0.45, R = Math.hypot(w, h) * 0.75;
      let cincin = '';
      for (let i = 11; i >= 0; i--) cincin += `<circle cx="${cx}" cy="${cy}" r="${(R * (i + 1)) / 12}" fill="${C(warna, 0.82 + (11 - i) * 0.045)}"/>`;
      const bg = cincin + `${sorot('kp' + id, cx, cy, R * 0.35, '#fff', 0.25)}<rect width="${w}" height="${h}" fill="url(#kp${id})"/>`;
      return { belakang: svg(w, h, bg), meja: svg(w, h, ''), depan: svg(w, h, ''), blur: { belakang: 0, depan: 0 }, titik: { tengah: { x: cx, y: cy } } };
    },

    // Latar diagram: warna datar + grid titik halus, untuk mekanisme, alur, perbandingan. opsi.warna.
    diagram({ w, h, id, warna = '#2F6FB2', jarak = 54 }) {
      const u = Math.min(w, h) / 1080, j = jarak * u;
      const bg = `<defs><pattern id="dg${id}" width="${j}" height="${j}" patternUnits="userSpaceOnUse"><circle cx="${j / 2}" cy="${j / 2}" r="${2.4 * u}" fill="#fff" opacity=".16"/></pattern></defs>
        <rect width="${w}" height="${h}" fill="${warna}"/>${sorot('dl' + id, w / 2, h * 0.45, Math.max(w, h) * 0.6, C(warna, 1.3), 0.5)}<rect width="${w}" height="${h}" fill="url(#dl${id})"/>
        <rect width="${w}" height="${h}" fill="url(#dg${id})"/>`;
      return { belakang: svg(w, h, bg), meja: svg(w, h, ''), depan: svg(w, h, ''), blur: { belakang: 0, depan: 0 }, titik: { tengah: { x: w / 2, y: h * 0.45 } } };
    },
  };


  // ---------- set tempat sehari-hari & tema musik/otak (v1.10) ----------
  const S = SET;
  const lampuHias = (x0, x1, y, kendur, n, kelas = 'led') => {
    let o = `<path d="M${x0} ${y} Q${(x0 + x1) / 2} ${y + kendur * 2} ${x1} ${y}" stroke="#3A2F3F" stroke-width="3" fill="none"/>`;
    for (let i = 1; i < n; i++) {
      const t = i / n, x = x0 + (x1 - x0) * t, yy = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + kendur * 2) + t * t * y;
      o += `<circle class="${kelas}" cx="${x}" cy="${yy + 12}" r="9" fill="${['#FFD36B', '#FF8A6B', '#7FE0C4', '#9FB8FF'][i % 4]}"/>`;
    }
    return o;
  };

  // Kamar tidur. opsi.waktu: 'pagi' (matahari masuk jendela) | 'malam'
  S.kamar = ({ w, h, r, id, waktu = 'pagi' }) => {
    const m = waktu === 'malam';
    const dinding = `<defs><linearGradient id="kd${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${m ? '#343C70' : '#F6D2AC'}"/><stop offset="1" stop-color="${m ? '#232850' : '#EAAE86'}"/></linearGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#kd${id})"/>
      ${Array.from({ length: 24 }, (_, i) => `<rect x="${i * w / 24}" width="${w / 48}" height="${h}" fill="#fff" opacity="${m ? 0.03 : 0.08}"/>`).join('')}`;
    const jx = w * 0.06, jy = h * 0.1, jw = w * 0.24, jh = h * 0.44;
    let bintang = '';
    for (let i = 0; i < 16; i++) bintang += `<circle cx="${jx + r() * jw}" cy="${jy + r() * jh * 0.7}" r="${1.5 + r() * 2.5}" fill="#fff" opacity="${0.4 + r() * 0.5}"/>`;
    const langit = m
      ? `<rect x="${jx}" y="${jy}" width="${jw}" height="${jh}" fill="#0E1336"/>${bintang}<circle cx="${jx + jw * 0.68}" cy="${jy + jh * 0.3}" r="46" fill="#F6EFC8"/><circle cx="${jx + jw * 0.68 + 20}" cy="${jy + jh * 0.3 - 12}" r="40" fill="#0E1336"/>`
      : `<defs><linearGradient id="kl${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FD0F0"/><stop offset="1" stop-color="#FFE2A8"/></linearGradient></defs>
         <rect x="${jx}" y="${jy}" width="${jw}" height="${jh}" fill="url(#kl${id})"/><circle cx="${jx + jw * 0.7}" cy="${jy + jh * 0.62}" r="70" fill="#FFF1B8"/>
         <path d="M${jx} ${jy + jh * 0.8} Q${jx + jw * 0.3} ${jy + jh * 0.62} ${jx + jw * 0.6} ${jy + jh * 0.78} T${jx + jw} ${jy + jh * 0.72} V${jy + jh} H${jx}Z" fill="#8CC08A"/>`;
    const tirai = m ? '#5B4A8C' : '#E0675B';
    const jendela = `<rect x="${jx - 16}" y="${jy - 16}" width="${jw + 32}" height="${jh + 32}" rx="10" fill="${m ? '#252B55' : '#FFF4E6'}"/>${langit}
      <rect x="${jx + jw / 2 - 6}" y="${jy}" width="12" height="${jh}" fill="${m ? '#252B55' : '#FFF4E6'}"/><rect x="${jx}" y="${jy + jh / 2 - 6}" width="${jw}" height="12" fill="${m ? '#252B55' : '#FFF4E6'}"/>
      <rect x="${jx - 50}" y="${jy - 40}" width="${jw + 100}" height="14" rx="7" fill="#6B4A36"/>
      <path d="M${jx - 46} ${jy - 30} Q${jx + 10} ${jy + jh * 0.5} ${jx - 20} ${jy + jh + 70} L${jx - 90} ${jy + jh + 70} L${jx - 90} ${jy - 30}Z" fill="${tirai}"/>
      <path d="M${jx + jw + 46} ${jy - 30} Q${jx + jw - 10} ${jy + jh * 0.5} ${jx + jw + 20} ${jy + jh + 70} L${jx + jw + 90} ${jy + jh + 70} L${jx + jw + 90} ${jy - 30}Z" fill="${tirai}"/>
      ${m ? '' : `<path d="M${jx} ${jy} L${jx + jw} ${jy} L${jx + jw + w * 0.32} ${h * 0.9} L${jx + w * 0.08} ${h * 0.9}Z" fill="#FFF5D6" opacity=".22"/>`}`;
    // poster piringan hitam + rak: speaker kecil, headphone, tanaman
    const px = w * 0.6, py = h * 0.1;
    const poster = `<rect x="${px + 8}" y="${py + 10}" width="230" height="300" fill="#000" opacity=".15"/><rect x="${px}" y="${py}" width="230" height="300" fill="#3B2C6B"/>
      <circle cx="${px + 115}" cy="${py + 130}" r="80" fill="#1B2240"/><circle cx="${px + 115}" cy="${py + 130}" r="60" fill="none" stroke="#454B63" stroke-width="4"/><circle cx="${px + 115}" cy="${py + 130}" r="26" fill="#FFC93C"/>
      <rect x="${px + 30}" y="${py + 240}" width="170" height="16" rx="8" fill="#FF6B2C"/><rect x="${px + 60}" y="${py + 266}" width="110" height="10" rx="5" fill="#3CC8A8"/>`;
    const rx0 = w * 0.76, ry = h * 0.5;
    const rak = `<rect x="${rx0}" y="${ry}" width="${w * 0.2}" height="16" rx="5" fill="#6B4A36"/>
      <rect x="${rx0 + 20}" y="${ry - 120}" width="90" height="120" rx="12" fill="#2B2F3A"/><circle cx="${rx0 + 65}" cy="${ry - 80}" r="22" fill="#454B63"/><circle cx="${rx0 + 65}" cy="${ry - 30}" r="16" fill="#454B63"/>
      <path d="M${rx0 + 150} ${ry} V${ry - 70} M${rx0 + 130} ${ry - 80} Q${rx0 + 150} ${ry - 140} ${rx0 + 170} ${ry - 80}" stroke="#3A3F4F" stroke-width="8" fill="none"/><rect x="${rx0 + 122}" y="${ry - 92}" width="20" height="34" rx="8" fill="#FF6B2C"/><rect x="${rx0 + 160}" y="${ry - 92}" width="20" height="34" rx="8" fill="#FF6B2C"/>
      <path d="M${rx0 + 220} ${ry} l-12 -60 h56 l-12 60Z" fill="#C97A3F"/><circle cx="${rx0 + 236}" cy="${ry - 90}" r="34" fill="#5DA266"/><circle cx="${rx0 + 212}" cy="${ry - 70}" r="24" fill="#4F8F58"/>`;
    const lantai = `<rect y="${h * 0.86}" width="${w}" height="${h * 0.14}" fill="${m ? '#3A3352' : '#B97F57'}"/>
      ${Array.from({ length: 9 }, (_, i) => `<rect x="${i * w / 8}" y="${h * 0.86}" width="3" height="${h * 0.14}" fill="#000" opacity=".1"/>`).join('')}
      <rect y="${h * 0.86}" width="${w}" height="10" fill="#000" opacity=".12"/>`;
    const belakang = svg(w, h, dinding + jendela + poster + rak + lampuHias(w * 0.36, w * 0.98, h * 0.05, 40, 14) + lantai);
    const depan = svg(w, h, `<ellipse cx="${w * 0.5}" cy="${h * 1.02}" rx="${w * 0.36}" ry="${h * 0.08}" fill="${m ? '#4A5A8C' : '#7FB7A8'}"/>
      <path d="M-20 ${h} Q${w * 0.04} ${h * 0.78} ${w * 0.1} ${h * 0.82} Q${w * 0.06} ${h * 0.9} ${w * 0.12} ${h}Z" fill="#3F7A48"/>`);
    return { belakang, meja: svg(w, h, ''), depan, terang: !m, blur: { belakang: 4, depan: 10 }, titik: { lantai: { x: w / 2, y: h * 0.9 }, jendela: { x: jx + jw / 2, y: jy + jh / 2 } } };
  };

  // Kamar mandi: ubin, tirai mandi, cermin, handuk, rak sampo + bebek karet
  S['kamar-mandi'] = ({ w, h, id }) => {
    const ubin = `<defs><pattern id="ub${id}" width="110" height="110" patternUnits="userSpaceOnUse"><rect width="110" height="110" fill="#CDEEF0"/><rect x="2" y="2" width="106" height="106" rx="6" fill="none" stroke="#fff" stroke-width="5"/></pattern>
      <pattern id="ub2${id}" width="70" height="70" patternUnits="userSpaceOnUse"><rect width="70" height="70" fill="#7CC6CF"/><rect x="2" y="2" width="66" height="66" rx="4" fill="none" stroke="#A9DDE2" stroke-width="4"/></pattern></defs>
      <rect width="${w}" height="${h}" fill="url(#ub${id})"/><rect y="${h * 0.6}" width="${w}" height="${h * 0.3}" fill="url(#ub2${id})"/><rect y="${h * 0.6}" width="${w}" height="12" fill="#5FA9B3"/>
      <rect y="${h * 0.88}" width="${w}" height="${h * 0.12}" fill="#4E97A1"/>`;
    const cermin = `<ellipse cx="${w * 0.78}" cy="${h * 0.3}" rx="160" ry="200" fill="#F4D06F"/><ellipse cx="${w * 0.78}" cy="${h * 0.3}" rx="140" ry="180" fill="#E8FBFF"/>
      <path d="M${w * 0.78 - 70} ${h * 0.3 - 90} l60 -50 M${w * 0.78 - 60} ${h * 0.3 - 40} l90 -80" stroke="#fff" stroke-width="14" stroke-linecap="round"/>`;
    const handuk = `<rect x="${w * 0.6 - 100}" y="${h * 0.4}" width="200" height="12" rx="6" fill="#9AA6B3"/><rect x="${w * 0.6 - 80}" y="${h * 0.4 + 8}" width="160" height="230" rx="10" fill="#F28FA6"/>
      <rect x="${w * 0.6 - 80}" y="${h * 0.4 + 180}" width="160" height="16" fill="#fff" opacity=".6"/><rect x="${w * 0.6 - 80}" y="${h * 0.4 + 204}" width="160" height="8" fill="#fff" opacity=".6"/>`;
    const sx = w * 0.88, sy = h * 0.6;
    const rak = `<rect x="${sx - 20}" y="${sy}" width="250" height="16" rx="6" fill="#FFF4E6"/>
      <rect x="${sx}" y="${sy - 110}" width="46" height="110" rx="12" fill="#6FA8FF"/><rect x="${sx + 60}" y="${sy - 80}" width="40" height="80" rx="10" fill="#B58CF0"/>
      <ellipse cx="${sx + 150}" cy="${sy - 26}" rx="34" ry="26" fill="#FFD23F"/><circle cx="${sx + 168}" cy="${sy - 58}" r="20" fill="#FFD23F"/><path d="M${sx + 184} ${sy - 58} l18 6 l-18 4Z" fill="#FF8A3D"/>`;
    const tirai = `<rect x="0" y="${h * 0.05}" width="${w * 0.3}" height="12" rx="6" fill="#9AA6B3"/>
      <path d="M0 ${h * 0.06} H${w * 0.24} Q${w * 0.2} ${h * 0.5} ${w * 0.26} ${h * 0.88} H0Z" fill="#F7B6C8"/>
      ${Array.from({ length: 18 }, (_, i) => `<circle cx="${30 + (i % 5) * 80}" cy="${h * 0.12 + Math.floor(i / 5) * 200 + (i % 2) * 60}" r="16" fill="#fff" opacity=".7"/>`).join('')}
      ${[0.04, 0.1, 0.16].map((f) => `<path d="M${w * f} ${h * 0.06} Q${w * f + 20} ${h * 0.45} ${w * f} ${h * 0.86}" stroke="#E596AE" stroke-width="10" fill="none"/>`).join('')}`;
    const belakang = svg(w, h, ubin + cermin + handuk + rak + tirai);
    const busa = Array.from({ length: 10 }, (_, i) => `<circle cx="${(i % 2 ? w - 60 : 60) + (i % 3) * 50 * (i % 2 ? -1 : 1)}" cy="${h * 0.8 + (i % 4) * 50}" r="${30 + (i % 3) * 18}" fill="#fff" opacity=".75"/>`).join('');
    return { belakang, meja: svg(w, h, ''), depan: svg(w, h, busa), terang: true, blur: { belakang: 3, depan: 8 }, titik: { lantai: { x: w / 2, y: h * 0.9 } } };
  };

  // Ruang kelas: papan tulis hijau dengan tulisan kapur, jam, jendela; meja siswa di depan tokoh
  S.kelas = ({ w, h, r, id }) => {
    const dinding = `<rect width="${w}" height="${h}" fill="#EADFC8"/><rect y="${h * 0.62}" width="${w}" height="${h * 0.38}" fill="#C9B38F"/><rect y="${h * 0.62}" width="${w}" height="12" fill="#A88E68"/>
      ${sorot('kc' + id, w * 0.5, h * 0.3, w * 0.6, '#FFF6E0', 0.6)}<rect width="${w}" height="${h}" fill="url(#kc${id})"/>`;
    const bx = w * 0.2, by = h * 0.07, bw = w * 0.56, bh = h * 0.42;
    let coret = '';
    for (let i = 0; i < 5; i++) coret += `<path d="M${bx + 60 + r() * 120} ${by + 150 + i * 46} h${180 + r() * 380}" stroke="#E8EFE6" stroke-width="7" stroke-linecap="round" opacity=".55" stroke-dasharray="${30 + r() * 40} ${14 + r() * 10}"/>`;
    const papan = `<rect x="${bx - 18}" y="${by - 18}" width="${bw + 36}" height="${bh + 36}" rx="10" fill="#8A5A3C"/><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="#2F5A46"/>
      <text x="${bx + 60}" y="${by + 100}" font-family="'Plus Jakarta Sans',sans-serif" font-weight="800" font-size="74" fill="#F4F1E6" opacity=".92" letter-spacing="6">UJIAN</text>
      ${coret}<path d="M${bx + bw - 260} ${by + 80} q40 -30 80 0 t80 0" stroke="#FFE08A" stroke-width="7" fill="none" opacity=".8"/>
      <rect x="${bx}" y="${by + bh + 18}" width="${bw}" height="16" rx="6" fill="#6B4A36"/><rect x="${bx + 120}" y="${by + bh + 8}" width="40" height="12" rx="4" fill="#fff"/>`;
    const jam = `<circle cx="${w * 0.89}" cy="${h * 0.16}" r="62" fill="#3B4252"/><circle cx="${w * 0.89}" cy="${h * 0.16}" r="52" fill="#FFFDF4"/>
      <path class="jarum" data-o="${w * 0.89} ${h * 0.16}" d="M${w * 0.89} ${h * 0.16} V${h * 0.16 - 38} M${w * 0.89} ${h * 0.16} L${w * 0.89 + 24} ${h * 0.16 + 10}" stroke="#1B2240" stroke-width="7" stroke-linecap="round"/>`;
    const jendela = `<rect x="${w * 0.02}" y="${h * 0.12}" width="${w * 0.12}" height="${h * 0.38}" rx="8" fill="#FFF4E6"/><rect x="${w * 0.03}" y="${h * 0.14}" width="${w * 0.1}" height="${h * 0.34}" fill="#9FD3EC"/>
      <circle cx="${w * 0.06}" cy="${h * 0.42}" r="60" fill="#7DBB7A"/><rect x="${w * 0.08 - 5}" y="${h * 0.14}" width="10" height="${h * 0.34}" fill="#FFF4E6"/>`;
    const belakang = svg(w, h, dinding + papan + jam + jendela);
    const my = h * 0.82, mx = w * 0.2, mw = w * 0.78;
    const meja = svg(w, h, `<rect x="${mx}" y="${my}" width="${mw}" height="40" rx="14" fill="#D9A066"/><rect x="${mx + 24}" y="${my + 40}" width="${mw - 48}" height="${h}" fill="#B9824E"/>
      <rect x="${mx + 24}" y="${my + 40}" width="${mw - 48}" height="16" fill="#000" opacity=".15"/>
      <rect x="${w * 0.66}" y="${my - 26}" width="120" height="30" rx="12" fill="#6FA8FF"/><rect x="${w * 0.66 + 130}" y="${my - 8}" width="150" height="10" rx="5" fill="#F2B33D" transform="rotate(-6 ${w * 0.66 + 130} ${my})"/>`);
    const depan = svg(w, h, `<rect x="-40" y="${h * 0.9}" width="${w * 0.24}" height="${h * 0.2}" rx="20" fill="#A8743F"/>`);
    return { belakang, meja, depan, terang: true, titik: { meja: { x: w * 0.5, y: my }, subjek: { x: w * 0.45, y: h * 0.6 } } };
  };

  // Dapur: ubin dinding, lemari gantung, jendela; konter + wastafel + rak piring di depan tokoh
  S.dapur = ({ w, h, id }) => {
    const dinding = `<defs><pattern id="dp${id}" width="80" height="50" patternUnits="userSpaceOnUse"><rect width="80" height="50" fill="#F3E9D6"/><rect x="1" y="1" width="78" height="48" fill="none" stroke="#E2D2B4" stroke-width="3"/></pattern></defs>
      <rect width="${w}" height="${h}" fill="#F7D9A8"/><rect y="${h * 0.38}" width="${w}" height="${h * 0.5}" fill="url(#dp${id})"/>
      ${sorot('dps' + id, w * 0.45, h * 0.35, w * 0.5, '#FFF6E0', 0.7)}<rect width="${w}" height="${h}" fill="url(#dps${id})"/>`;
    const lemari = [0.02, 0.62].map((f) => `<rect x="${w * f}" y="0" width="${w * 0.36}" height="${h * 0.3}" fill="#7FB7A8"/>
      ${[0, 1, 2].map((i) => `<rect x="${w * f + 16 + i * w * 0.118}" y="16" width="${w * 0.108}" height="${h * 0.3 - 32}" rx="8" fill="#93C7B9"/><rect x="${w * f + 16 + i * w * 0.118 + w * 0.045}" y="${h * 0.24}" width="40" height="10" rx="5" fill="#E9D8B4"/>`).join('')}`).join('');
    const jendela = `<rect x="${w * 0.41}" y="${h * 0.05}" width="${w * 0.18}" height="${h * 0.28}" rx="10" fill="#FFF4E6"/><rect x="${w * 0.42}" y="${h * 0.07}" width="${w * 0.16}" height="${h * 0.24}" fill="#A6D8F0"/>
      <circle cx="${w * 0.54}" cy="${h * 0.13}" r="34" fill="#FFF1B8"/><rect x="${w * 0.5 - 5}" y="${h * 0.07}" width="10" height="${h * 0.24}" fill="#FFF4E6"/>
      <path d="M${w * 0.4} ${h * 0.05} h${w * 0.2} v40 q-${w * 0.1} 30 -${w * 0.2} 0Z" fill="#E0675B"/>`;
    const tanaman = `<path d="M${w * 0.06} ${h * 0.62} l-14 -70 h70 l-14 70Z" fill="#C97A3F"/><circle cx="${w * 0.06 + 20}" cy="${h * 0.62 - 110}" r="46" fill="#5DA266"/>`;
    const belakang = svg(w, h, dinding + lemari + jendela + tanaman + `<rect y="${h * 0.88}" width="${w}" height="${h * 0.12}" fill="#B98A5E"/>`);
    const my = h * 0.74, sx = w * 0.42;
    const meja = svg(w, h, `<rect x="${-20}" y="${my}" width="${w + 40}" height="34" rx="8" fill="#ECE6DA"/><rect x="0" y="${my + 34}" width="${w}" height="${h}" fill="#7FB7A8"/>
      ${[0.08, 0.3, 0.6, 0.82].map((f) => `<rect x="${w * f}" y="${my + 60}" width="${w * 0.18}" height="${h}" rx="8" fill="#93C7B9"/><rect x="${w * f + w * 0.07}" y="${my + 90}" width="${w * 0.04}" height="10" rx="5" fill="#E9D8B4"/>`).join('')}
      <ellipse cx="${sx}" cy="${my + 4}" rx="190" ry="22" fill="#9AA6B3"/><ellipse cx="${sx}" cy="${my + 6}" rx="170" ry="16" fill="#6B7290"/>
      <path d="M${sx + 120} ${my} V${my - 120} Q${sx + 120} ${my - 160} ${sx + 70} ${my - 160} H${sx + 40}" stroke="#C9CED8" stroke-width="18" fill="none" stroke-linecap="round"/>
      <rect class="air" x="${sx + 34}" y="${my - 150}" width="10" height="150" rx="5" fill="#9FE3F7" opacity=".8"/>
      ${Array.from({ length: 6 }, (_, i) => `<circle cx="${sx - 120 + i * 40}" cy="${my - 6 - (i % 2) * 14}" r="${16 + (i % 3) * 6}" fill="#fff" opacity=".9"/>`).join('')}
      <rect x="${w * 0.68}" y="${my - 130}" width="220" height="130" rx="10" fill="none" stroke="#9AA6B3" stroke-width="8"/>
      ${[0, 1, 2, 3].map((i) => `<ellipse cx="${w * 0.68 + 40 + i * 46}" cy="${my - 70}" rx="16" ry="62" fill="${['#FFF7EC', '#FFD36B', '#FFF7EC', '#9FD3EC'][i]}" stroke="#D9CDB4" stroke-width="3"/>`).join('')}`);
    return { belakang, meja, depan: svg(w, h, ''), terang: true, titik: { meja: { x: w * 0.5, y: my }, subjek: { x: sx, y: h * 0.5 }, wastafel: { x: sx, y: my } } };
  };

  // Panggung pertunjukan: tirai merah, lampu kaki (.led), sorot lampu (.lampu-sorot, opsi.sorot = opacity awal)
  S.panggung = ({ w, h, id, sorot: so = 0.0, warna = '#B23A30' }) => {
    const gelap = C(warna, 0.6);
    const lipit = (x0, x1, y1) => { let o = ''; for (let x = x0; x < x1; x += 46) o += `<rect x="${x}" y="0" width="24" height="${y1}" fill="#000" opacity=".16"/>`; return o; };
    const belakang = svg(w, h, `<rect width="${w}" height="${h}" fill="#1C1626"/>
      <rect x="${w * 0.12}" y="0" width="${w * 0.76}" height="${h * 0.82}" fill="${gelap}"/>${lipit(w * 0.12, w * 0.88, h * 0.82)}
      ${sorot('pg' + id, w / 2, h * 0.45, w * 0.45, '#FFD9A0', 0.25)}<rect width="${w}" height="${h}" fill="url(#pg${id})"/>
      <rect y="${h * 0.8}" width="${w}" height="${h * 0.2}" fill="#8A5A3C"/>${Array.from({ length: 10 }, (_, i) => `<rect x="0" y="${h * 0.8 + i * 22}" width="${w}" height="3" fill="#000" opacity=".12"/>`).join('')}
      <rect y="${h * 0.8}" width="${w}" height="10" fill="#000" opacity=".25"/>`);
    const sisi = (kiri) => { const x0 = kiri ? 0 : w * 0.86, x1 = kiri ? w * 0.14 : w; return `<path d="M${x0} 0 H${x1} ${kiri ? `Q${w * 0.1} ${h * 0.5} ${w * 0.16} ${h}` : `Q${w * 0.9} ${h * 0.5} ${w * 0.84} ${h}`} H${kiri ? 0 : w}Z" fill="${warna}"/>${lipit(x0, x1, h)}`; };
    const valance = `<path d="M0 0 H${w} V${h * 0.1} ${Array.from({ length: 12 }, (_, i) => `Q${w - (i + 0.5) * w / 12} ${h * 0.17} ${w - (i + 1) * w / 12} ${h * 0.1}`).join(' ')} Z" fill="${warna}"/>
      <path d="M0 ${h * 0.1} ${Array.from({ length: 12 }, (_, i) => `Q${(i + 0.5) * w / 12} ${h * 0.17} ${(i + 1) * w / 12} ${h * 0.1}`).join(' ')}" stroke="#E3B04B" stroke-width="10" fill="none"/>`;
    const subjekBelakang = svg(w, h, `<g class="lampu-sorot" opacity="${so}"><path d="M${w * 0.44} 0 H${w * 0.56} L${w * 0.68} ${h * 0.9} H${w * 0.32}Z" fill="#FFF3C4" opacity=".28"/>
      <ellipse cx="${w / 2}" cy="${h * 0.9}" rx="${w * 0.19}" ry="44" fill="#FFF3C4" opacity=".4"/></g>`);
    const meja = svg(w, h, sisi(true) + sisi(false) + valance);
    const depan = svg(w, h, `<rect x="0" y="${h * 0.96}" width="${w}" height="${h * 0.06}" fill="#3A2420"/>${Array.from({ length: 12 }, (_, i) => `<circle class="led" cx="${(i + 0.5) * w / 12}" cy="${h * 0.965}" r="14" fill="#FFD36B"/>`).join('')}`);
    return { belakang, meja, depan, subjekBelakang, blur: { belakang: 3, depan: 4, subjekBelakang: 0 }, titik: { lantai: { x: w / 2, y: h * 0.9 } } };
  };

  // Studio DJ di dalam kepala: dinding busa akustik, papan neon otak + not, tumpukan speaker, LED lantai,
  // sorot lampu (.sinar, berayun) dan bola disko (.disko, tersembunyi sampai dianimasikan)
  S['studio-dj'] = ({ w, h, id, warna = '#4B2C8C' }) => {
    const bg = `<defs><linearGradient id="sd${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#120E2A"/><stop offset="1" stop-color="${C(warna, 0.7)}"/></linearGradient>
      <pattern id="bs${id}" width="64" height="64" patternUnits="userSpaceOnUse"><rect width="64" height="64" fill="#241B4A"/><path d="M0 0 L32 32 L0 64Z" fill="#2E2460"/><path d="M64 0 L32 32 L64 64Z" fill="#1C1540"/></pattern>
      <filter id="ng${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter></defs>
      <rect width="${w}" height="${h}" fill="url(#sd${id})"/><rect x="${w * 0.2}" y="${h * 0.05}" width="${w * 0.6}" height="${h * 0.6}" rx="18" fill="url(#bs${id})"/>`;
    const otakNeon = `M-120 30 C-150 -10 -120 -70 -70 -70 C-50 -110 30 -110 50 -80 C100 -100 150 -60 130 -10 C160 20 130 80 80 70 C50 100 -40 100 -60 70 C-100 80 -130 60 -120 30Z`;
    const neon = (stroke) => `<g transform="translate(${w * 0.5} ${h * 0.3}) scale(1.25)"><path d="${otakNeon}" stroke="${stroke}" stroke-width="9" fill="none"/>
      <path d="M0 -95 Q-14 -10 10 80" stroke="${stroke}" stroke-width="7" fill="none"/></g>
      <g transform="translate(${w * 0.5 + 210} ${h * 0.22})"><path d="M0 60 V-20 L50 -36 V44" stroke="#5CF2FF" stroke-width="9" fill="none"/><circle cx="-12" cy="62" r="16" fill="none" stroke="#5CF2FF" stroke-width="9"/><circle cx="38" cy="46" r="16" fill="none" stroke="#5CF2FF" stroke-width="9"/></g>`;
    const tumpuk = (x) => `<rect x="${x}" y="${h * 0.28}" width="230" height="${h * 0.6}" rx="14" fill="#15131F"/>
      ${[0, 1].map((i) => `<circle class="kon" data-o="${x + 115} ${h * 0.4 + i * 280}" cx="${x + 115}" cy="${h * 0.4 + i * 280}" r="${82 - i * 6}" fill="#2B2F3A"/><circle cx="${x + 115}" cy="${h * 0.4 + i * 280}" r="40" fill="#454B63"/><circle cx="${x + 115}" cy="${h * 0.4 + i * 280}" r="14" fill="#FF6EC7"/>`).join('')}`;
    const lantai = `<rect y="${h * 0.86}" width="${w}" height="${h * 0.14}" fill="#100C20"/>
      ${Array.from({ length: 13 }, (_, i) => `<path d="M${w / 2} ${h * 0.86} L${(i - 6) * w * 0.22 + w / 2} ${h}" stroke="#5CF2FF" stroke-width="2" opacity=".18"/>`).join('')}
      ${Array.from({ length: 24 }, (_, i) => `<rect class="led" x="${i * w / 24 + 10}" y="${h * 0.855}" width="${w / 24 - 20}" height="10" rx="5" fill="${['#FF6EC7', '#5CF2FF', '#FFD36B'][i % 3]}"/>`).join('')}`;
    const belakang = svg(w, h, bg + `<g filter="url(#ng${id})" opacity=".9">${neon('#FF6EC7')}</g>${neon('#FFC2EA')}` + tumpuk(w * 0.02) + tumpuk(w * 0.98 - 230) + lantai);
    const sinar = (x, c, i) => `<path class="sinar" data-o="${x} -20" d="M${x - 24} -20 H${x + 24} L${x + 170} ${h * 0.88} H${x - 170}Z" fill="${c}" opacity=".13"/>`;
    const bola = `<g class="disko" data-o="${w / 2} ${h * 0.1}" opacity="0"><path d="M${w / 2} -10 V${h * 0.1 - 62}" stroke="#9AA6B3" stroke-width="4"/>
      <circle cx="${w / 2}" cy="${h * 0.1}" r="62" fill="#C9CED8"/>${Array.from({ length: 16 }, (_, i) => `<rect x="${w / 2 - 56 + (i % 4) * 28}" y="${h * 0.1 - 56 + Math.floor(i / 4) * 28}" width="24" height="24" fill="${i % 3 ? '#EEF2F7' : '#8FA0B8'}" opacity=".85"/>`).join('')}
      <circle cx="${w / 2 - 20}" cy="${h * 0.1 - 22}" r="12" fill="#fff"/></g>`;
    const subjekBelakang = svg(w, h, sinar(w * 0.22, '#FF6EC7', 0) + sinar(w * 0.5, '#5CF2FF', 1) + sinar(w * 0.78, '#FFD36B', 2) + bola);
    return { belakang, meja: svg(w, h, ''), depan: svg(w, h, ''), subjekBelakang, blur: { belakang: 2, depan: 0, subjekBelakang: 0 }, titik: { lantai: { x: w / 2, y: h * 0.9 }, disko: { x: w / 2, y: h * 0.1 } } };
  };

  // Penampang kepala tampak samping (wajah menghadap kiri) — wadah untuk gambar otak. opsi.kepala = { x, y } (0–1)
  S.penampang = ({ w, h, id, kepala = { x: 0.42, y: 0.5 } }) => {
    const cx = w * kepala.x, cy = h * kepala.y, R = Math.min(h * 0.47, w * 0.44);   // tegak 9:16: kepala tetap muat selebar layar
    const p = (a, b) => `${cx + a * R} ${cy + b * R}`;
    const profil = `M${p(0.38, 1.3)} L${p(0.5, 0.75)} Q${p(1.02, 0.45)} ${p(0.98, -0.05)} Q${p(0.9, -0.95)} ${p(0, -1)} Q${p(-0.78, -0.98)} ${p(-0.9, -0.25)}
      Q${p(-0.92, 0.0)} ${p(-0.98, 0.12)} L${p(-1.14, 0.36)} Q${p(-1.12, 0.44)} ${p(-0.98, 0.46)} L${p(-1.02, 0.56)} Q${p(-0.98, 0.62)} ${p(-1.0, 0.66)} Q${p(-0.96, 0.76)} ${p(-0.9, 0.84)}
      Q${p(-0.7, 0.98)} ${p(-0.42, 0.88)} L${p(-0.3, 1.3)}Z`;
    const rambut = `M${p(-0.86, -0.3)} Q${p(-0.78, -1.06)} ${p(0.02, -1.08)} Q${p(0.96, -1.0)} ${p(1.03, -0.04)} Q${p(0.86, -0.3)} ${p(0.84, 0.0)} Q${p(0.5, -0.82)} ${p(-0.1, -0.86)} Q${p(-0.6, -0.84)} ${p(-0.86, -0.3)}Z`;
    const bg = `<defs><pattern id="pn${id}" width="46" height="46" patternUnits="userSpaceOnUse"><circle cx="23" cy="23" r="2.4" fill="#7FE7FF" opacity=".16"/></pattern></defs>
      <rect width="${w}" height="${h}" fill="#141D33"/><rect width="${w}" height="${h}" fill="url(#pn${id})"/>
      ${[1.2, 1.45, 1.7].map((k, i) => `<circle cx="${cx}" cy="${cy}" r="${R * k}" fill="none" stroke="#7FE7FF" stroke-width="3" opacity="${0.12 - i * 0.03}" stroke-dasharray="14 18"/>`).join('')}
      <path d="${profil}" fill="#2A3F6A" stroke="#6FA8FF" stroke-width="8" stroke-linejoin="round"/><path d="${rambut}" fill="#1B2240"/>
      <ellipse cx="${cx - R * 0.72}" cy="${cy - R * 0.02}" rx="16" ry="11" fill="#6FA8FF" opacity=".6"/>`;
    return { belakang: svg(w, h, bg), meja: svg(w, h, ''), depan: svg(w, h, ''), blur: { belakang: 0, depan: 0 }, titik: { lantai: { x: w / 2, y: h * 0.9 }, kepala: { x: cx, y: cy } } };
  };

  // Bilik rekaman: busa akustik, lampu "siaran" (.siaran menyala), jendela ruang kontrol berisi DJ kecil, headphone di gantungan
  S.bilik = ({ w, h, id }) => {
    const busa = `<defs><pattern id="bk${id}" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="#34405A"/><path d="M0 0 L40 40 L0 80Z" fill="#3D4A66"/><path d="M80 0 L40 40 L80 80Z" fill="#2B354C"/><path d="M0 0 L40 40 L80 0Z" fill="#435273"/></pattern></defs>
      <rect width="${w}" height="${h}" fill="url(#bk${id})"/>${sorot('bks' + id, w * 0.5, h * 0.5, w * 0.5, '#FFB27A', 0.18)}<rect width="${w}" height="${h}" fill="url(#bks${id})"/>`;
    const lx = w * 0.26, ly = h * 0.1;
    const lampu = `<rect x="${lx - 110}" y="${ly}" width="220" height="90" rx="20" fill="#2B1F22"/><rect x="${lx - 96}" y="${ly + 14}" width="192" height="62" rx="14" fill="#5A2A2A"/>
      <g transform="translate(${lx} ${ly + 45})"><rect x="-12" y="-26" width="24" height="38" rx="12" fill="#7A4040"/><path d="M-20 0 Q-20 22 0 22 Q20 22 20 0 M0 22 V30" stroke="#7A4040" stroke-width="5" fill="none"/></g>`;
    const kx = w * 0.62, ky = h * 0.1, kw = w * 0.34, kh = h * 0.42;
    const kontrol = `<rect x="${kx - 18}" y="${ky - 18}" width="${kw + 36}" height="${kh + 36}" rx="12" fill="#1B2232"/><rect x="${kx}" y="${ky}" width="${kw}" height="${kh}" fill="#22305A"/>
      ${sorot('kk' + id, kx + kw * 0.5, ky + kh * 0.6, kw * 0.6, '#FF6EC7', 0.35)}<rect x="${kx}" y="${ky}" width="${kw}" height="${kh}" fill="url(#kk${id})"/>
      <g transform="translate(${kx + kw * 0.5} ${ky + kh * 0.62})"><rect x="-70" y="-90" width="140" height="130" rx="60" fill="#3CC8A8"/><circle cx="-24" cy="-40" r="16" fill="#fff"/><circle cx="24" cy="-40" r="16" fill="#fff"/>
        <circle cx="-22" cy="-38" r="8" fill="#1B2240"/><circle cx="26" cy="-38" r="8" fill="#1B2240"/><path d="M-76 -40 Q0 -140 76 -40" stroke="#1B2240" stroke-width="10" fill="none"/><rect x="-86" y="-56" width="22" height="40" rx="9" fill="#FF6B2C"/><rect x="64" y="-56" width="22" height="40" rx="9" fill="#FF6B2C"/>
        <rect x="-200" y="20" width="400" height="80" rx="10" fill="#15131F"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect class="led" x="${-170 + i * 60}" y="40" width="34" height="14" rx="5" fill="${['#FF6EC7', '#5CF2FF', '#FFD36B'][i % 3]}"/>`).join('')}</g>
      <path d="M${kx + 30} ${ky + 30} l100 -0 M${kx + 30} ${ky + 50} l60 0" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".18"/>`;
    const gantung = `<rect x="${w * 0.08}" y="${h * 0.42}" width="16" height="40" rx="6" fill="#9AA6B3"/><path d="M${w * 0.08 - 50} ${h * 0.56} Q${w * 0.08 + 8} ${h * 0.4} ${w * 0.08 + 66} ${h * 0.56}" stroke="#1B2240" stroke-width="12" fill="none"/>
      <rect x="${w * 0.08 - 66}" y="${h * 0.54}" width="30" height="56" rx="12" fill="#FF6B2C"/><rect x="${w * 0.08 + 52}" y="${h * 0.54}" width="30" height="56" rx="12" fill="#FF6B2C"/>`;
    const belakang = svg(w, h, busa + lampu + kontrol + gantung + `<rect y="${h * 0.88}" width="${w}" height="${h * 0.12}" fill="#2A3245"/>`);
    const siaran = svg(w, h, `<g class="siaran" opacity="0"><rect x="${lx - 130}" y="${ly - 20}" width="260" height="130" rx="40" fill="#FF3B3B" opacity=".35" filter="blur(16px)"/>
      <rect x="${lx - 96}" y="${ly + 14}" width="192" height="62" rx="14" fill="#FF4A4A"/><g transform="translate(${lx} ${ly + 45})"><rect x="-12" y="-26" width="24" height="38" rx="12" fill="#fff"/><path d="M-20 0 Q-20 22 0 22 Q20 22 20 0 M0 22 V30" stroke="#fff" stroke-width="5" fill="none"/></g></g>`);
    return { belakang, meja: svg(w, h, ''), depan: svg(w, h, ''), subjekBelakang: siaran, blur: { belakang: 3, subjekBelakang: 0 }, titik: { lantai: { x: w / 2, y: h * 0.9 } } };
  };

  // Kertas partitur: kertas krem, garis paranada, noda kopi, pensil
  S.partitur = ({ w, h, id }) => {
    const y0 = h * 0.46, j = h * 0.062;
    const bg = `<rect width="${w}" height="${h}" fill="#FBF1DC"/>${sorot('pt' + id, w * 0.5, h * 0.45, w * 0.6, '#FFFDF4', 0.8)}<rect width="${w}" height="${h}" fill="url(#pt${id})"/>
      ${[0, 1, 2, 3, 4].map((i) => `<rect x="${w * 0.05}" y="${y0 + i * j}" width="${w * 0.9}" height="4" fill="#C9B48E"/>`).join('')}
      ${[0.05, 0.35, 0.65, 0.95].map((f) => `<rect x="${w * f - 2}" y="${y0}" width="5" height="${4 * j + 4}" fill="#C9B48E"/>`).join('')}
      ${[0, 1, 2, 3, 4].map((i) => `<rect x="${w * 0.05}" y="${h * 0.12 + i * j}" width="${w * 0.9}" height="3" fill="#C9B48E" opacity=".45"/>`).join('')}
      <circle cx="${w * 0.86}" cy="${h * 0.2}" r="70" fill="none" stroke="#B98A5E" stroke-width="12" opacity=".25"/><circle cx="${w * 0.86}" cy="${h * 0.2}" r="60" fill="#B98A5E" opacity=".07"/>
      <rect y="${h * 0.9}" width="${w}" height="${h * 0.1}" fill="#E9DAB9"/>`;
    const depan = svg(w, h, `<g transform="rotate(-14 ${w * 0.12} ${h * 0.96})"><rect x="${w * 0.02}" y="${h * 0.93}" width="${w * 0.24}" height="36" rx="10" fill="#F2B33D"/><path d="M${w * 0.26} ${h * 0.93} l50 18 l-50 18Z" fill="#E9C9A0"/><rect x="${w * 0.02}" y="${h * 0.93}" width="40" height="36" rx="8" fill="#F28FA6"/></g>`);
    return { belakang: svg(w, h, bg), meja: svg(w, h, ''), depan, terang: true, blur: { belakang: 0, depan: 6 }, titik: { lantai: { x: w / 2, y: h * 0.9 } } };
  };

  const Dunia = {
    SET,
    /** Pasang set ke dalam elemen dunia. Mengembalikan { el, subjek, depanSubjek, dekat, titik, w, h } */
    pasang(tempat, nama, opsi = {}) {
      const el0 = typeof tempat === 'string' ? document.querySelector(tempat) : tempat;
      const w = opsi.w || 1920, h = opsi.h || 1080, x = opsi.x || 0, y = opsi.y || 0;
      const id = 'd' + (++seq);
      const aksen = opsi.aksen || getComputedStyle(document.documentElement).getPropertyValue('--aksen').trim() || '#FF6B2C';
      const hasil = SET[nama]({ w, h, r: acak(opsi.seed || 7), id, aksen, ...opsi });
      const blur = Object.assign({ belakang: 5, depan: 12, depanSubjek: 3 }, hasil.blur || {}, opsi.blur || {});
      const set = document.createElement('div');
      set.className = 'set set-' + nama;
      set.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;overflow:hidden`;
      const lapis = (kelas, isi, b, kedalaman, gaya = '') => {
        const d = document.createElement('div');
        d.className = 'lapis ' + kelas; d.dataset.kedalaman = kedalaman; d.dataset.blur = b || 0;   // blur dasar (rack focus kembali ke sini)
        d.style.cssText = `position:absolute;inset:0;${b ? `filter:blur(${b}px);` : ''}${gaya}`;
        d.innerHTML = isi || ''; set.appendChild(d); return d;
      };
      lapis('lapis-belakang', hasil.belakang, blur.belakang, 0.6, 'transform:scale(1.04)');
      if (hasil.subjekBelakang) lapis('lapis-subjek-belakang', hasil.subjekBelakang, blur.subjekBelakang ?? 1.5, 0.85);   // benda gantung/dekor antara dinding dan tokoh
      const subjek = lapis('lapis-subjek', '', 0, 1);
      lapis('lapis-meja', hasil.meja, 0, 1.05);
      const depanSubjek = lapis('lapis-depan-subjek', '', blur.depanSubjek, 1.25, 'filter:blur(' + blur.depanSubjek + 'px) brightness(.78) saturate(.85)');
      if (hasil.sinar) lapis('lapis-sinar', hasil.sinar, 0, 1, 'pointer-events:none');   // cahaya layar/lampu yang jatuh ke tokoh
      const dekat = lapis('lapis-dekat', '', 0, 1.1);   // benda tajam di depan meja: koran/HP yang dipegang (sudut pandang orang pertama)
      lapis('lapis-depan', hasil.depan, blur.depan, 1.4, 'transform:scale(1.06)');
      lapis('lapis-cahaya', `<div style="position:absolute;inset:0;background:radial-gradient(ellipse 75% 70% at 50% 45%, transparent 45%, rgba(10,8,20,.38) 100%)"></div>
        <svg style="position:absolute;inset:0;opacity:.06;mix-blend-mode:overlay" width="100%" height="100%"><filter id="bt${id}"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#bt${id})"/></svg>`, 0, 1);
      el0.appendChild(set);
      if (window.gsap) set.querySelectorAll('svg [data-o]').forEach((g) => gsap.set(g, { svgOrigin: g.dataset.o }));

      if (hasil.kerumunan && window.Karakter) {
        const { kolom, baris, sorotKolom, sorotBaris } = hasil.kerumunan;
        const tinggi = h * 0.4, jarakX = w / (kolom - 1.6), jarakY = h * 0.52;
        for (let b = 0; b < baris; b++) for (let k = 0; k < kolom; k++) {
          const dia = b === sorotBaris && k === sorotKolom;
          const pos = document.createElement('div');
          const cx = (k - 0.3) * jarakX + (b % 2 ? jarakX * 0.12 : 0), cy = -h * 0.09 + b * jarakY + (b ? h * 0.03 : 0);
          pos.style.cssText = `position:absolute;left:${cx - tinggi * 0.29}px;top:${cy}px;${dia ? 'z-index:2' : ''}`;
          pos.className = dia ? 'figur-sorot' : 'figur';
          subjek.appendChild(pos);
          Karakter.pasang(pos, 'orang', { tinggi, pose: dia ? 'angkat' : 'diam', warna: { badan: dia ? aksen : '#14171D' } });
          if (dia) pos.insertAdjacentHTML('afterbegin', `<div style="position:absolute;left:-40%;top:-10%;width:180%;height:120%;background:radial-gradient(closest-side, ${aksen}55, transparent);filter:blur(10px)"></div>`);
        }
      }
      const titik = {};
      Object.entries(hasil.titik || {}).forEach(([k, p]) => { titik[k] = { x: x + p.x, y: y + p.y }; });
      return { el: set, subjek, depanSubjek, dekat, titik, w, h, x, y, terang: hasil.terang };
    },

    /** Dunia hidup: lentera bergoyang, LED berkedip, jarum jam berputar pelan. Panggil sekali per set. */
    hidupkan(tl, set, durasi, mulai = 0) {
      const el = set.el || set;
      el.querySelectorAll('.lentera').forEach((l, i) => tl.fromTo(l, { rotation: -2.5 }, { rotation: 2.5, duration: 1.8 + i * 0.3, ease: 'sine.inOut', yoyo: true, repeat: Math.ceil(durasi / 1.8) }, mulai + i * 0.4));
      el.querySelectorAll('.led').forEach((led, i) => tl.to(led, { opacity: 0.25, duration: 0.18, repeat: Math.ceil(durasi / 0.5), yoyo: true, repeatDelay: 0.3 + (i % 5) * 0.11 }, mulai + (i % 7) * 0.13));
      el.querySelectorAll('.jarum').forEach((j) => tl.to(j, { rotation: 6 * durasi, duration: durasi, ease: 'none' }, mulai));
      // kerumunan (infografis): tiap figur bernapas & berkedip, tidak membeku
      if (window.Karakter) el.querySelectorAll('.figur > svg, .figur-sorot > svg').forEach((s, i) => Karakter.hidup(tl, s, durasi, { mulai, seed: i * 13 + 5 }));
    },

    /** Lampu pesta: sorot (.sinar) berayun dari t0 sampai t1; { cepat: true } untuk suasana heboh, { speaker: true } speaker (.kon) berdentum. */
    lampuSorot(tl, set, t0, t1, o = {}) {
      const el = set.el || set, d = o.cepat ? 0.45 : 1.6;
      el.querySelectorAll('.sinar').forEach((s, i) => tl.fromTo(s, { rotation: i % 2 ? 14 : -14 }, { rotation: i % 2 ? -14 : 14, duration: d, yoyo: true, repeat: Math.max(1, Math.floor((t1 - t0) / d)), ease: 'sine.inOut', immediateRender: false }, t0));
      if (o.speaker) el.querySelectorAll('.kon').forEach((k) => tl.to(k, { scale: 1.1, duration: 0.2, yoyo: true, repeat: Math.max(1, Math.floor((t1 - t0) / 0.2)), ease: 'sine.inOut' }, t0));
    },
    /** Bola disko (.disko) turun memantul pada t dan berputar sampai `sampai`. */
    bolaDisko(tl, set, t, sampai) {
      const b = (set.el || set).querySelector('.disko');
      if (!b) return;
      tl.fromTo(b, { opacity: 0, y: -260 }, { opacity: 1, y: 0, duration: 0.7, ease: 'bounce.out', immediateRender: false }, t);
      tl.to(b, { rotation: 10, duration: 0.3, yoyo: true, repeat: Math.max(1, Math.floor(((sampai ?? t + 4) - t) / 0.3)) }, t + 0.7);
    },
    /** Nyalakan elemen set (mis. '.siaran', '.lampu-sorot') dari t0, padam lagi pada t1 (opsional). */
    nyalakan(tl, set, pilih, t0, t1) {
      const el = (set.el || set).querySelectorAll(pilih);
      if (!el.length) return;
      tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.15, immediateRender: false }, t0);
      if (t1 != null) tl.to(el, { opacity: 0, duration: 0.15 }, t1);
    },
    /** Bayangan kontak di bawah kaki tokoh (div). (cx, cy) = titik kaki dalam koordinat set. */
    bayangan(tempat, cx, cy, lebar, gelap = 0.35) {
      const d = document.createElement('div');
      d.style.cssText = `position:absolute;left:${cx - lebar / 2}px;top:${cy - lebar * 0.06}px;width:${lebar}px;height:${lebar * 0.12}px;border-radius:50%;background:radial-gradient(closest-side, rgba(0,0,0,${gelap}), transparent);`;
      tempat.appendChild(d); return d;
    },

    /**
     * Gerak parallax: panggil di terapkanKamera dengan offset kamera (napas + orbit/geser).
     * Lapisan diperbesar secukupnya supaya geserannya tidak membuka tepi set; `l._skala` = skala tambahan
     * (vertigo: latar membesar sementara tokoh tetap).
     */
    parallax(nx, ny) {
      document.querySelectorAll('.lapis[data-kedalaman]').forEach((l) => {
        const k = Number(l.dataset.kedalaman) - 1;
        const s0 = l.classList.contains('lapis-belakang') ? 1.04 : l.classList.contains('lapis-depan') ? 1.06 : 1;
        const dx = -nx * k * 2, dy = -ny * k * 2;
        if (!k && !l._skala) return;
        const set = l.parentElement, w = (set && set.offsetWidth) || 1920, h = (set && set.offsetHeight) || 1080;
        const perlu = k ? 1 + (2 * Math.max(Math.abs(dx) / w, Math.abs(dy) / h)) + 0.004 : 1;
        const s = Math.max(s0, perlu) * (l._skala || 1);
        l.style.transform = `translate(${dx}px, ${dy}px) scale(${s})`;
      });
    },
    /**
     * Rack focus: pindahkan fokus set ke 'belakang' | 'subjek' | 'depan' mulai t selama dur.
     * Lapisan yang difokus menjadi tajam, yang lain buram sesuai jaraknya.
     */
    fokus(tl, set, ke, t, dur = 0.6) {
      const el = set.el || set;
      const urut = { 'lapis-belakang': 0, 'lapis-subjek-belakang': 0.7, 'lapis-subjek': 1.5, 'lapis-meja': 1.5, 'lapis-dekat': 1.6, 'lapis-depan-subjek': 2.2, 'lapis-depan': 3 };
      const titik = { belakang: 0, subjek: 1.5, depan: 3 }[ke];
      if (titik == null) return;
      el.querySelectorAll('.lapis[data-blur]').forEach((l) => {
        const kelas = Object.keys(urut).find((c) => l.classList.contains(c));
        if (!kelas) return;
        const dasar = Number(l.dataset.blur) || 0;
        const b = ke === 'subjek' ? dasar : Math.round(Math.abs(urut[kelas] - titik) * 4.5);
        const tambahan = kelas === 'lapis-depan-subjek' ? ' brightness(.78) saturate(.85)' : '';
        tl.to(l, { filter: `blur(${b}px)${tambahan}`, duration: dur, ease: 'power2.inOut' }, t);
      });
    },
  };
  window.Dunia = Dunia;
})();
