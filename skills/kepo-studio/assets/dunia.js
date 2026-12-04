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
        d.className = 'lapis ' + kelas; d.dataset.kedalaman = kedalaman;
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
      return { el: set, subjek, depanSubjek, dekat, titik, w, h, x, y };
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

    /** Bayangan kontak di bawah kaki tokoh (div). (cx, cy) = titik kaki dalam koordinat set. */
    bayangan(tempat, cx, cy, lebar, gelap = 0.35) {
      const d = document.createElement('div');
      d.style.cssText = `position:absolute;left:${cx - lebar / 2}px;top:${cy - lebar * 0.06}px;width:${lebar}px;height:${lebar * 0.12}px;border-radius:50%;background:radial-gradient(closest-side, rgba(0,0,0,${gelap}), transparent);`;
      tempat.appendChild(d); return d;
    },

    /** Gerak parallax: panggil di terapkanKamera dengan offset napas kamera (nx, ny). */
    parallax(nx, ny) {
      document.querySelectorAll('.lapis[data-kedalaman]').forEach((l) => {
        const k = Number(l.dataset.kedalaman) - 1;
        if (!k) return;
        const s = l.classList.contains('lapis-belakang') ? 1.04 : l.classList.contains('lapis-depan') ? 1.06 : 1;
        l.style.transform = `translate(${-nx * k * 2}px, ${-ny * k * 2}px) scale(${s})`;
      });
    },
  };
  window.Dunia = Dunia;
})();
