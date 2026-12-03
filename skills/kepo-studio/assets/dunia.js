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
 *      'server' (ruang server gelap), 'infografis' (latar gelap + kerumunan figur)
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
  };

  const Dunia = {
    SET,
    /** Pasang set ke dalam elemen dunia. Mengembalikan { el, subjek, depanSubjek, titik, w, h } */
    pasang(tempat, nama, opsi = {}) {
      const el0 = typeof tempat === 'string' ? document.querySelector(tempat) : tempat;
      const w = opsi.w || 1920, h = opsi.h || 1080, x = opsi.x || 0, y = opsi.y || 0;
      const id = 'd' + (++seq);
      const aksen = opsi.aksen || getComputedStyle(document.documentElement).getPropertyValue('--aksen').trim() || '#FF6B2C';
      const hasil = SET[nama]({ w, h, r: acak(opsi.seed || 7), id, aksen, ...opsi });
      const blur = Object.assign({ belakang: 5, depan: 12, depanSubjek: 3 }, opsi.blur || {});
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
      const subjek = lapis('lapis-subjek', '', 0, 1);
      lapis('lapis-meja', hasil.meja, 0, 1.05);
      const depanSubjek = lapis('lapis-depan-subjek', '', blur.depanSubjek, 1.25, 'filter:blur(' + blur.depanSubjek + 'px) brightness(.78) saturate(.85)');
      lapis('lapis-depan', hasil.depan, blur.depan, 1.4, 'transform:scale(1.06)');
      lapis('lapis-cahaya', `<div style="position:absolute;inset:0;background:radial-gradient(ellipse 75% 70% at 50% 45%, transparent 45%, rgba(10,8,20,.38) 100%)"></div>
        <svg style="position:absolute;inset:0;opacity:.06;mix-blend-mode:overlay" width="100%" height="100%"><filter id="bt${id}"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#bt${id})"/></svg>`, 0, 1);
      el0.appendChild(set);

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
      return { el: set, subjek, depanSubjek, titik, w, h, x, y };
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
