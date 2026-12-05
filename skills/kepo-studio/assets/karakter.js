/*
 * karakter.js — pemeran tetap skill kepo-studio (MIT)  ·  v2 (proporsi chibi, shading lembut)
 *
 * Pemakaian (muat GSAP lebih dulu):
 *   const kepo = Karakter.pasang('#tempat', 'kepo', { tinggi: 420, ekspresi: 'senang' });
 *   const bima = Karakter.pasang('#tempat2', 'bima', { tinggi: 600, belakang: true });       // tampak belakang (over-the-shoulder)
 *   const side = Karakter.pasang('#tempat3', 'bima', { tinggi: 600, sudut: 'samping' });     // tampak samping (hadap kanan; cermin: true = hadap kiri)
 *   Karakter.ekspresi(kepo, 'kaget');                 // ganti wajah seketika
 *   Karakter.ekspresiPada(tl, kepo, 'aha', 5.0);       // ganti ekspresi di detik t (timeline GSAP)
 *   Karakter.mulut(kepo, 'ou');                        // ganti bentuk mulut (viseme: tutup, mbp, a, ei, ou, fv, sedang)
 *   Karakter.bicara(tl, kepo, 2.1, 1.8);               // mulut bergerak 2.1–3.9 dtk
 *   Karakter.kedip(tl, kepo, [1.2, 4.6]);
 *   Karakter.lambai(tl, kepo, 1.0, 1.4);
 *   Karakter.napas(tl, kepo, DURASI);
 *
 * Pemeran: 'kepo' (maskot), 'bima' (si penanya), 'kirana' (si ahli), 'bebek' (running gag), 'anjing' (hewan peliharaan),
 *          'orang' (figur polos untuk kerumunan/infografis; opsi pose: 'diam' | 'angkat'),
 *          'makhluk' (benda berwajah: opsi bentuk 'bulat'|'virus'|'sel'|'otak', label pita mis. 'NIKOTIN')
 * Pose tangan: Karakter.pose(svg, 'panik') atau Karakter.pose(svg, 'tunjuk', tl, t)
 * Kostum sesuai topik: Karakter.pasang(el, 'bima', { kostum: 'cina-kuno' })  → baju + bawahan + topi
 *   kostum: cina-kuno, mesir-kuno, romawi, raja, nusantara, dokter, ilmuwan, koki, pekerja, astronot, koboi
 *   topi saja (juga untuk Kepo & makhluk): { topi: 'mahkota' }  · topi: futou, sanggul, mahkota, nemes, laurel, koki, helm, blangkon, kacamata, helmAstronot, koboi · tanpa topi: { kostum: 'raja', topi: false }
 *
 * AKTING (wajib — tokoh tidak boleh membeku):
 *   Karakter.hidup(tl, bima, DURASI);                       // napas, kedip acak, goyang kepala/badan
 *   Karakter.bicaraTranskrip(tl, bima, 3.2, 7.9);           // mulut ikut suku kata dari TRANSKRIP
 *   Karakter.akting(tl, bima, [{ frasa: 'joki skripsi', aksi: 'tunjuk', ekspresi: 'kaget' }, ...]);
 *   Gestur: angguk, geleng, lihat, miring, condong, garukKepala, tepukJidat, angkatBahu, tegas,
 *           kaget, lompat, gemetar, jalan, lambai.  Cek: Karakter.laporAkting()
 * Ekspresi: senang, datar, kaget, bingung, sedih, aha, kesal, ngantuk, tidur
 * Peragaan (tokoh = alat peraga, bukan presenter):
 *   gestur menguap, tertidur, bangun, sapu (menyapu), kerja (mengetik/sibuk), minum
 *   Karakter.pegang(svg, 'kunci')  /  Karakter.pegangPada(tl, svg, 'sapu', t)  → benda menempel di tangan & ikut gerak
 *   benda tangan: kunci, cangkir, kertas, sapu, selang, hp, buku  (atau string SVG sendiri, titik genggam di 0,0)
 * Bagian yang bisa dianimasikan: .k-badan .k-kepala .k-tangan-kiri .k-tangan-kanan .k-antena
 *   (titik sendi sudah dipasang dengan svgOrigin, cukup tl.to(el, { rotation: -40 }, t))
 *
 * Bahasa bentuk: tanpa outline, kepala besar (±45% tinggi) berbentuk squircle, wajah minimal
 * (mata kapsul + kilau; mulut hanya saat perlu), gradasi lembut atas-terang → bawah-gelap,
 * bayangan kontak di bawah kepala dan kaki. Ubah DI SINI, bukan di proyek, supaya semua video ikut.
 */
(function () {
  const TINTA = '#1B2240';
  let seq = 0;

  function campur(hex, f) {
    // f < 1 menggelapkan, f > 1 menerangkan
    const n = parseInt(hex.slice(1), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) =>
      Math.max(0, Math.min(255, Math.round(f <= 1 ? c * f : c + (255 - c) * (f - 1)))));
    return '#' + ch.map((c) => c.toString(16).padStart(2, '0')).join('');
  }
  const gradV = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

  // ---------- wajah (depan & samping) + mulut per bunyi huruf (viseme) ----------
  const VISEME = ['tutup', 'mbp', 'a', 'ei', 'ou', 'fv', 'sedang'];

  function wajah(ekspresi, o) {
    const { cx, cy, s, jarak, besar, samping } = o;
    const t = TINTA;
    const kx = cx - jarak / 2, kn = cx + jarak / 2;
    const ex = cx + jarak * 0.56;                                      // posisi mata tunggal (tampak samping, hadap kanan)
    const mx = samping ? ex + (besar ? 8 : 11) * s : cx;
    const my = cy + (besar ? 36 : 32) * s;
    let mata = '', alis = '', tutup = '';

    const rx = (besar ? (samping ? 16.5 : 19) : (samping ? 8 : 8.5)) * s;
    const ry = (besar ? 23 : 12.5) * s;
    const bulat = (x, k = 1, dy = 0) => besar
      ? `<ellipse cx="${x}" cy="${cy}" rx="${rx * k}" ry="${ry * k}" fill="#fff"/>
         <ellipse cx="${x + (samping ? 4.5 : 2) * s}" cy="${cy + 3 * s + dy}" rx="${(samping ? 8.2 : 9.5) * s * (k > 1 ? 0.75 : 1)}" ry="${11 * s * (k > 1 ? 0.75 : 1)}" fill="${t}"/>
         <circle cx="${x + (samping ? 1.5 : -2) * s}" cy="${cy - 4 * s + dy}" r="${3.6 * s}" fill="#fff"/>`
      : `<ellipse cx="${x}" cy="${cy + dy}" rx="${rx * k}" ry="${ry * k}" fill="${t}"/>
         <circle cx="${x + (samping ? 1.6 : -2.6) * s}" cy="${cy - 4.6 * s + dy}" r="${3.2 * s}" fill="#fff"/>
         <circle cx="${x + (samping ? -1.4 : 2.4) * s}" cy="${cy + 4.5 * s + dy}" r="${1.3 * s}" fill="#fff" opacity=".7"/>`;
    const lengkung = (x) => `<path d="M${x - rx * 1.1} ${cy + 3 * s} Q${x} ${cy - 11 * s} ${x + rx * 1.1} ${cy + 3 * s}" stroke="${t}" stroke-width="${4.4 * s}" fill="none" stroke-linecap="round"/>`;
    // mata sayu: bola mata biasa, kelopak atas warna kulit menutup ±40% dan miring ke luar
    const sayu = (x, kiri) => bulat(x, 1, 3 * s) +
      `<path d="M${x - rx * 1.3} ${cy - ry * 1.4} L${x + rx * 1.3} ${cy - ry * 1.4} L${x + rx * 1.3} ${cy + (kiri ? -ry * 0.55 : -ry * 0.05)} L${x - rx * 1.3} ${cy + (kiri ? -ry * 0.05 : -ry * 0.55)}Z" fill="var(--kulit)"/>
       <path d="M${x - rx * 1.05} ${cy + (kiri ? -ry * 0.12 : -ry * 0.5)} L${x + rx * 1.05} ${cy + (kiri ? -ry * 0.5 : -ry * 0.12)}" stroke="${t}" stroke-width="${3.6 * s}" stroke-linecap="round"/>`;

    const ay = cy - (besar ? 34 : 25) * s, aw = (besar ? 13 : 10) * s;
    // dalam = sisi alis yang dekat hidung. dDalam > 0 → ujung dalam turun (marah), < 0 → naik (sedih)
    const alisSatu = (x, kiri, angkat, dDalam) => {
      const luar = kiri ? x - aw : x + aw, dalam = kiri ? x + aw : x - aw;
      return `<path d="M${luar} ${ay - angkat} L${dalam} ${ay - angkat + dDalam}" stroke="${t}" stroke-width="${4.6 * s}" stroke-linecap="round"/>`;
    };
    const lm = (besar ? 18 : 11) * s * (samping ? 0.85 : 1);
    const mulutBuka = (h, kw = 1, gigi = false) => {
      const w = lm * kw;
      const g = gigi ? `<path d="M${mx - w * 0.72} ${my - 1.5 * s} Q${mx} ${my - 3.2 * s} ${mx + w * 0.72} ${my - 1.5 * s} L${mx + w * 0.62} ${my + 2.4 * s} Q${mx} ${my + 3.2 * s} ${mx - w * 0.62} ${my + 2.4 * s}Z" fill="#fff"/>` : '';
      return `<path d="M${mx - w} ${my - 2 * s} Q${mx} ${my - 5 * s} ${mx + w} ${my - 2 * s} Q${mx + w * 0.85} ${my + h * s} ${mx} ${my + h * s} Q${mx - w * 0.85} ${my + h * s} ${mx - w} ${my - 2 * s}Z" fill="${t}"/>${g}
        <ellipse cx="${mx}" cy="${my + h * 0.68 * s}" rx="${w * 0.46}" ry="${h * 0.19 * s}" fill="#E8707E"/>`;
    };
    const senyum = (w = 1) => samping
      ? `<path d="M${mx - lm * w * 0.9} ${my - 1 * s} Q${mx + lm * 0.2} ${my + 8 * s * w} ${mx + lm * w * 0.85} ${my - 3 * s}" stroke="${t}" stroke-width="${4.2 * s}" fill="none" stroke-linecap="round"/>`
      : `<path d="M${mx - lm * w} ${my - 2 * s} Q${mx} ${my + 9 * s * w} ${mx + lm * w} ${my - 2 * s}" stroke="${t}" stroke-width="${4.2 * s}" fill="none" stroke-linecap="round"/>`;

    switch (ekspresi) {
      case 'kaget':
        mata = samping ? bulat(ex, 1.18) : bulat(kx, 1.18) + bulat(kn, 1.18);
        alis = samping ? alisSatu(ex, true, 9 * s, -2 * s) : alisSatu(kx, true, 9 * s, -2 * s) + alisSatu(kn, false, 9 * s, -2 * s);
        tutup = `<ellipse cx="${mx}" cy="${my + 3 * s}" rx="${6 * s}" ry="${8 * s}" fill="${t}"/>`;
        break;
      case 'bingung':
        mata = samping ? bulat(ex, 0.96) : bulat(kx) + bulat(kn, 0.9);
        alis = samping ? alisSatu(ex, true, 6 * s, -4 * s) : alisSatu(kx, true, 7 * s, -4 * s) + alisSatu(kn, false, -1 * s, 3 * s);
        tutup = `<path d="M${mx - lm} ${my + 2 * s} Q${mx - lm / 2} ${my - 5 * s} ${mx} ${my + 2 * s} T${mx + lm} ${my + 2 * s}" stroke="${t}" stroke-width="${4.2 * s}" fill="none" stroke-linecap="round"/>`;
        break;
      case 'sedih':
        mata = samping ? sayu(ex, true) : sayu(kx, true) + sayu(kn, false);
        alis = samping ? alisSatu(ex, true, 2 * s, -6 * s) : alisSatu(kx, true, 2 * s, -6 * s) + alisSatu(kn, false, 2 * s, -6 * s);
        tutup = `<path d="M${mx - lm * 0.8} ${my + 6 * s} Q${mx} ${my - 4 * s} ${mx + lm * 0.8} ${my + 6 * s}" stroke="${t}" stroke-width="${4.2 * s}" fill="none" stroke-linecap="round"/>`;
        break;
      case 'kesal':
        mata = samping ? bulat(ex, 0.92, 1 * s) : bulat(kx, 0.92, 1 * s) + bulat(kn, 0.92, 1 * s);
        alis = samping ? alisSatu(ex, true, -1 * s, 7 * s) : alisSatu(kx, true, -1 * s, 7 * s) + alisSatu(kn, false, -1 * s, 7 * s);
        tutup = `<path d="M${mx - lm * 0.7} ${my + 2 * s} L${mx + lm * 0.7} ${my + 2 * s}" stroke="${t}" stroke-width="${4.2 * s}" stroke-linecap="round"/>`;
        break;
      case 'aha':
        mata = samping ? lengkung(ex) : lengkung(kx) + lengkung(kn);
        alis = samping ? alisSatu(ex, true, 10 * s, -1 * s) : alisSatu(kx, true, 10 * s, -1 * s) + alisSatu(kn, false, 10 * s, -1 * s);
        tutup = mulutBuka(besar ? 16 : 14);
        break;
      case 'ngantuk': {
        // kelopak atas menutup lebih dari separuh, rata; kantung mata tipis
        const ngantuk = (x) => bulat(x, 1, 4 * s) +
          `<path d="M${x - rx * 1.3} ${cy - ry * 1.4} L${x + rx * 1.3} ${cy - ry * 1.4} L${x + rx * 1.3} ${cy + ry * 0.12} L${x - rx * 1.3} ${cy + ry * 0.12}Z" fill="var(--kulit)"/>
           <path d="M${x - rx * 1.08} ${cy + ry * 0.12} L${x + rx * 1.08} ${cy + ry * 0.12}" stroke="${t}" stroke-width="${3.8 * s}" stroke-linecap="round"/>
           <path d="M${x - rx * 0.9} ${cy + ry * 1.25} Q${x} ${cy + ry * 1.6} ${x + rx * 0.9} ${cy + ry * 1.25}" stroke="${t}" stroke-width="${2.4 * s}" fill="none" stroke-linecap="round" opacity=".3"/>`;
        mata = samping ? ngantuk(ex) : ngantuk(kx) + ngantuk(kn);
        alis = samping ? alisSatu(ex, true, -3 * s, -1 * s) : alisSatu(kx, true, -3 * s, -1 * s) + alisSatu(kn, false, -3 * s, -1 * s);
        tutup = `<path d="M${mx - lm * 0.5} ${my + 3 * s} Q${mx} ${my + 5 * s} ${mx + lm * 0.5} ${my + 3 * s}" stroke="${t}" stroke-width="${4 * s}" fill="none" stroke-linecap="round"/>`;
        break;
      }
      case 'tidur': {
        // mata terpejam (lengkung ke bawah), mulut kecil terbuka (mendengkur)
        const pejam = (x) => `<path d="M${x - rx * 1.15} ${cy} Q${x} ${cy + 10 * s} ${x + rx * 1.15} ${cy}" stroke="${t}" stroke-width="${4.4 * s}" fill="none" stroke-linecap="round"/>`;
        mata = samping ? pejam(ex) : pejam(kx) + pejam(kn);
        alis = samping ? alisSatu(ex, true, -2 * s, 0) : alisSatu(kx, true, -2 * s, 0) + alisSatu(kn, false, -2 * s, 0);
        tutup = `<ellipse cx="${mx}" cy="${my + 4 * s}" rx="${4.5 * s}" ry="${5.5 * s}" fill="${t}"/>`;
        break;
      }
      case 'nguap': {
        // menguap lebar: mata terpejam rapat + kerut di sudut, setitik air mata, alis naik di tengah, mulut menganga tinggi
        const rapat = (x, luar) => `<path d="M${x - rx * 1.2} ${cy + 2 * s} Q${x} ${cy - 8 * s} ${x + rx * 1.2} ${cy + 2 * s}" stroke="${t}" stroke-width="${4.6 * s}" fill="none" stroke-linecap="round"/>
           <path d="M${x + luar * rx * 1.3} ${cy - 1 * s} l${luar * 5 * s} ${-3 * s} M${x + luar * rx * 1.3} ${cy + 4 * s} l${luar * 5.5 * s} ${1 * s}" stroke="${t}" stroke-width="${2.4 * s}" stroke-linecap="round" opacity=".55"/>
           <ellipse cx="${x + luar * rx * 1.05}" cy="${cy + 9 * s}" rx="${3 * s}" ry="${4.4 * s}" fill="#8FD3F4"/><circle cx="${x + luar * rx * 1.05 - 1 * s}" cy="${cy + 8 * s}" r="${1.1 * s}" fill="#fff"/>`;
        mata = samping ? rapat(ex, 1) : rapat(kx, -1) + rapat(kn, 1);
        alis = samping ? alisSatu(ex, true, 7 * s, -5 * s) : alisSatu(kx, true, 7 * s, -5 * s) + alisSatu(kn, false, 7 * s, -5 * s);
        const hm = (besar ? 40 : 34) * s, wm = lm * (samping ? 0.9 : 1.08);
        tutup = `<ellipse cx="${mx}" cy="${my + hm * 0.42}" rx="${wm}" ry="${hm * 0.62}" fill="${t}"/>
          <ellipse cx="${mx}" cy="${my + hm * 0.8}" rx="${wm * 0.6}" ry="${hm * 0.2}" fill="#E8707E"/>`;
        break;
      }
      case 'datar':
        mata = samping ? bulat(ex) : bulat(kx) + bulat(kn);
        tutup = (besar || samping) ? `<path d="M${mx - lm * 0.55} ${my + 2 * s} L${mx + lm * 0.55} ${my + 2 * s}" stroke="${t}" stroke-width="${4.2 * s}" stroke-linecap="round"/>` : '';
        break;
      default: // senang
        mata = samping ? bulat(ex) : bulat(kx) + bulat(kn);
        tutup = senyum(besar ? 1 : 0.8);
    }

    // 6 bentuk mulut bicara (viseme): mbp, a, ei, ou, fv, sedang
    const vMbp = `<path d="M${mx - lm * 0.78} ${my + 2 * s} Q${mx} ${my + 4.5 * s} ${mx + lm * 0.78} ${my + 2 * s}" stroke="${t}" stroke-width="${5.2 * s}" fill="none" stroke-linecap="round"/>`;
    const vA = ekspresi === 'kaget'
      ? `<ellipse cx="${mx}" cy="${my + 4 * s}" rx="${8 * s}" ry="${11 * s}" fill="${t}"/>`
      : mulutBuka(besar ? 18 : 15, 1.04);
    const vEi = `<path d="M${mx - lm * 1.15} ${my - 1.5 * s} Q${mx} ${my - 4 * s} ${mx + lm * 1.15} ${my - 1.5 * s} Q${mx + lm * 1.02} ${my + (besar ? 9.5 : 8) * s} ${mx} ${my + (besar ? 9.5 : 8) * s} Q${mx - lm * 1.02} ${my + (besar ? 9.5 : 8) * s} ${mx - lm * 1.15} ${my - 1.5 * s}Z" fill="${t}"/>
      <path d="M${mx - lm * 0.9} ${my - 1.2 * s} Q${mx} ${my - 2.6 * s} ${mx + lm * 0.9} ${my - 1.2 * s} L${mx + lm * 0.8} ${my + 3 * s} Q${mx} ${my + 3.6 * s} ${mx - lm * 0.8} ${my + 3 * s}Z" fill="#fff"/>`;
    const vOu = `<ellipse cx="${mx}" cy="${my + 3.5 * s}" rx="${lm * 0.54}" ry="${(besar ? 10.5 : 8) * s}" fill="${t}"/>
      <ellipse cx="${mx}" cy="${my + (besar ? 9 : 7.5) * s}" rx="${lm * 0.3}" ry="${2.4 * s}" fill="#E8707E"/>`;
    const vFv = `<path d="M${mx - lm * 0.85} ${my + 3 * s} Q${mx} ${my + 7 * s} ${mx + lm * 0.85} ${my + 3 * s}" stroke="${t}" stroke-width="${4.2 * s}" fill="none" stroke-linecap="round"/>
      <rect x="${mx - lm * 0.58}" y="${my - 2.2 * s}" width="${lm * 1.16}" height="${5 * s}" rx="${2 * s}" fill="#fff" stroke="${t}" stroke-width="${1.6 * s}"/>`;
    const vSedang = mulutBuka(besar ? 12 : 10, 0.84, true);

    const kel = (x) => `<rect x="${x - rx * 1.4}" y="${cy - ry * 1.4}" width="${rx * 2.8}" height="${ry * 2.8}" rx="${rx}" fill="var(--kulit)"/>
      <path d="M${x - rx * 1.1} ${cy + 1 * s} Q${x} ${cy + 6 * s} ${x + rx * 1.1} ${cy + 1 * s}" stroke="${t}" stroke-width="${3.8 * s}" fill="none" stroke-linecap="round"/>`;
    return `<g class="k-mata">${mata}</g><g class="k-alis">${alis}</g>
      <g class="k-mulut k-mulut-tutup" data-v="tutup">${tutup}</g>
      <g class="k-mulut k-mulut-buka" data-v="a" style="display:none">${vA}</g>
      <g class="k-mulut" data-v="mbp" style="display:none">${vMbp}</g>
      <g class="k-mulut" data-v="ei" style="display:none">${vEi}</g>
      <g class="k-mulut" data-v="ou" style="display:none">${vOu}</g>
      <g class="k-mulut" data-v="fv" style="display:none">${vFv}</g>
      <g class="k-mulut" data-v="sedang" style="display:none">${vSedang}</g>
      <g class="k-kelopak" style="display:none">${samping ? kel(ex) : kel(kx) + kel(kn)}</g>`;
  }

  // ---------- TOPI: digambar di koordinat lokal, titik (0,0) = puncak tengah kepala, lebar kepala ±192 ----------
  const TOPI = {
    futou: () => `<rect x="-150" y="-4" width="300" height="9" rx="4.5" fill="#1E1B24"/><ellipse cx="-150" cy=".5" rx="16" ry="9" fill="#1E1B24"/><ellipse cx="150" cy=".5" rx="16" ry="9" fill="#1E1B24"/>
      <rect x="-30" y="-62" width="60" height="46" rx="20" fill="#2A2631"/>
      <path d="M-62 36 Q-64 -26 0 -30 Q64 -26 62 36Z" fill="#1E1B24"/><path d="M-40 -14 Q-10 -26 20 -22" stroke="#fff" stroke-width="5" opacity=".12" fill="none" stroke-linecap="round"/>
      <rect x="-64" y="22" width="128" height="16" rx="7" fill="#3A3542"/>`,
    sanggul: () => `<ellipse cx="0" cy="8" rx="34" ry="30" fill="#2C2433"/><path d="M-20 0 Q0 -14 20 0" stroke="#fff" stroke-width="4" opacity=".15" fill="none"/><rect x="-60" y="0" width="120" height="9" rx="4.5" fill="#E3B04B" transform="rotate(-12)"/><circle cx="56" cy="-8" r="7" fill="#C8463C"/>`,
    mahkota: () => `<path d="M-60 24 L-64 -34 L-32 -6 L0 -48 L32 -6 L64 -34 L60 24Z" fill="#E3B04B"/><path d="M0 -48 L32 -6 L64 -34 L60 24 L20 24Z" fill="#C9952F" opacity=".5"/>
      <rect x="-62" y="10" width="124" height="18" rx="6" fill="#C9952F"/><circle cx="-64" cy="-34" r="7" fill="#E0524A"/><circle cx="64" cy="-34" r="7" fill="#E0524A"/><circle cx="0" cy="-48" r="8" fill="#3FA7D6"/>
      <rect x="-9" y="12" width="18" height="14" rx="3" fill="#3FA7D6"/><circle cx="-36" cy="19" r="5" fill="#E0524A"/><circle cx="36" cy="19" r="5" fill="#E0524A"/>`,
    nemes: (id) => `<defs><pattern id="nm${id}" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#E3B04B"/><rect y="10" width="20" height="10" fill="#2F5FA8"/></pattern></defs>
      <path d="M-102 64 Q-106 -16 0 -20 Q106 -16 102 64 L122 206 L80 206 L76 98 L-76 98 L-80 206 L-122 206Z" fill="url(#nm${id})"/>
      <rect x="-80" y="86" width="160" height="14" rx="5" fill="#E3B04B"/><path d="M-12 86 Q0 60 12 86Z" fill="#E3B04B"/>`,
    laurel: () => `<path d="M-98 62 Q-60 14 0 12 Q60 14 98 62" stroke="#5E8B3E" stroke-width="6" fill="none"/>
      ${[-90, -72, -52, -30, 30, 52, 72, 90].map((x) => { const y = 62 - (1 - (x / 98) ** 2) * 48, r = x < 0 ? -40 : 40; return `<ellipse cx="${x}" cy="${y - 8}" rx="14" ry="7" fill="#7FB04F" transform="rotate(${r} ${x} ${y - 8})"/><ellipse cx="${x + (x < 0 ? 6 : -6)}" cy="${y + 7}" rx="13" ry="6.5" fill="#5E8B3E" transform="rotate(${-r} ${x} ${y + 7})"/>`; }).join('')}`,
    koki: () => `<path d="M-56 32 L-60 -36 Q-94 -58 -72 -92 Q-60 -124 -20 -112 Q2 -144 32 -112 Q72 -124 76 -88 Q96 -56 60 -36 L56 32Z" fill="#FAFAF6"/>
      <path d="M-20 -112 Q-14 -70 -24 -36 M30 -110 Q24 -70 30 -36" stroke="#DADAD2" stroke-width="5" fill="none"/><rect x="-60" y="6" width="120" height="30" rx="8" fill="#EDEDE6"/>`,
    helm: () => `<path d="M-94 42 Q-92 -42 0 -46 Q92 -42 94 42Z" fill="#F2B33D"/><rect x="-12" y="-46" width="24" height="86" rx="10" fill="#FFD25E"/>
      <rect x="-116" y="32" width="232" height="18" rx="9" fill="#D99A26"/><path d="M-60 -20 Q-40 -34 -14 -36" stroke="#fff" stroke-width="7" opacity=".3" fill="none" stroke-linecap="round"/>`,
    blangkon: () => `<path d="M-102 72 Q-106 -20 0 -24 Q106 -20 102 72 Q60 50 0 50 Q-60 50 -102 72Z" fill="#5A3B26"/>
      <path d="M-80 20 Q-60 0 -40 20 Q-20 40 0 20 Q20 0 40 20 Q60 40 80 20 M-90 46 Q-70 26 -50 46 M50 46 Q70 26 90 46 M-30 -6 Q0 -18 30 -6" stroke="#C99A3E" stroke-width="4" fill="none" opacity=".8"/>
      <path d="M-102 72 Q-60 50 0 50 Q60 50 102 72" stroke="#3E281A" stroke-width="7" fill="none"/>`,
    kacamata: () => `<path d="M-100 50 Q0 30 100 50" stroke="#2F3350" stroke-width="10" fill="none"/>
      <circle cx="-36" cy="44" r="24" fill="#9FD8F0" stroke="#2F3350" stroke-width="7"/><circle cx="36" cy="44" r="24" fill="#9FD8F0" stroke="#2F3350" stroke-width="7"/>
      <path d="M-46 36 Q-40 30 -32 32 M26 36 Q32 30 40 32" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    helmAstronot: () => `<circle cx="0" cy="104" r="134" fill="#BFE3F2" opacity=".22"/><circle cx="0" cy="104" r="134" fill="none" stroke="#EEF1F4" stroke-width="14"/>
      <path d="M-96 20 Q-70 -14 -30 -24" stroke="#fff" stroke-width="10" fill="none" opacity=".6" stroke-linecap="round"/><rect x="-74" y="222" width="148" height="20" rx="10" fill="#B9C0C9"/>`,
    koboi: () => `<path d="M-150 30 Q-120 50 0 46 Q120 50 150 30 Q120 22 80 26 L70 -30 Q40 -50 0 -36 Q-40 -50 -70 -30 L-80 26 Q-120 22 -150 30Z" fill="#9A6A3E"/>
      <rect x="-76" y="10" width="152" height="16" rx="6" fill="#5E3E22"/>`,
  };
  const topiSVG = (nama, cx, y, s, id) => (TOPI[nama] ? `<g class="k-topi" transform="translate(${cx} ${y}) scale(${s})">${TOPI[nama](id)}</g>` : '');

  // ---------- KOSTUM: baju + bawahan + topi sesuai topik video (cina-kuno, mesir-kuno, ...) ----------
  // warna: pengganti warna dasar; baju(w,bG): hiasan dada; bawah(w,bG,id): jubah/rok yang menutup kaki; lengan:'lebar'
  const lapel = (w) => `<path d="M100 230 L120 276 L140 230Z" fill="${w.dalam}"/><path d="M92 230 L120 300 L110 304 L86 236Z M148 230 L120 300 L130 304 L154 236Z" fill="${campur(w.baju, 0.9)}"/>`;
  const KOSTUM = {
    'cina-kuno': { topi: 'futou', lengan: 'lebar', warna: { baju: '#B23A30', dalam: '#F3E6C8', celana: '#3A2A2A', sepatu: '#2A2226', aksen: '#E3B04B' },
      baju: (w) => `<path d="M86 232 L138 312 L158 312 L106 232Z" fill="${w.dalam}"/><path d="M154 232 L122 286 L112 276 L136 232Z" fill="${campur(w.dalam, 0.88)}"/>
        <rect x="60" y="302" width="120" height="20" rx="6" fill="${w.aksen}"/><rect x="112" y="300" width="16" height="24" rx="4" fill="${campur(w.aksen, 0.8)}"/>`,
      bawah: 'jubah' },
    'mesir-kuno': { topi: 'nemes', kakiKulit: true, warna: { baju: '#F2EBDD', dalam: '#2F5FA8', sepatu: '#B98A4A', aksen: '#E3B04B' },
      baju: (w) => `<path d="M66 238 Q120 306 174 238 L166 230 Q120 284 74 230Z" fill="${w.aksen}"/><path d="M76 236 Q120 290 164 236 L158 232 Q120 274 82 232Z" fill="${w.dalam}"/>`,
      bawah: 'rok' },
    romawi: { topi: 'laurel', kakiKulit: true, warna: { baju: '#F4EFE6', aksen: '#B23A30', sepatu: '#8A5A3A' },
      baju: (w) => `<path d="M150 230 L178 252 L94 346 L64 332Z" fill="${w.aksen}"/><circle cx="160" cy="240" r="8" fill="#E3B04B"/>`, bawah: 'jubah' },
    raja: { topi: 'mahkota', lengan: 'lebar', warna: { baju: '#6E2A8C', dalam: '#F6F3EC', celana: '#3A2340', sepatu: '#2A2226', aksen: '#E3B04B' },
      baju: (w) => `<path d="M64 240 Q120 284 176 240 L178 264 Q120 304 62 264Z" fill="${w.dalam}"/>${[78, 100, 124, 148, 166].map((x, i) => `<rect x="${x}" y="${250 + (i % 2) * 14}" width="5" height="9" rx="2" fill="#1B2240"/>`).join('')}
        <path d="M84 270 Q120 312 156 270" stroke="${w.aksen}" stroke-width="5" fill="none"/><circle cx="120" cy="306" r="10" fill="${w.aksen}"/>`, bawah: 'jubah' },
    nusantara: { topi: 'blangkon', warna: { baju: '#2F3A4A', dalam: '#8A5A3A', celana: '#6B4A36', sepatu: '#2A2226', aksen: '#C99A3E' },
      baju: (w) => `<path d="M96 230 Q120 244 144 230" stroke="${campur(w.baju, 1.4)}" stroke-width="6" fill="none"/><path d="M150 236 L100 330" stroke="${w.aksen}" stroke-width="4"/>
        ${[0, 1, 2, 3].map((i) => `<circle cx="${144 - i * 13}" cy="${248 + i * 24}" r="4" fill="${w.aksen}"/>`).join('')}`, bawah: 'kain' },
    dokter: { warna: { baju: '#F3F5F4', dalam: '#7FA8C9', aksen: '#4E9A84' },
      baju: (w) => `${lapel(w)}<path d="M98 236 Q90 292 120 300 Q150 292 142 236" stroke="#2F3350" stroke-width="4" fill="none"/><circle cx="120" cy="302" r="8" fill="#9AA3B5"/>
        <rect x="142" y="290" width="26" height="30" rx="4" fill="${campur(w.baju, 0.92)}"/>`, bawah: 'jas' },
    ilmuwan: { topi: 'kacamata', warna: { baju: '#F3F5F4', dalam: '#3E6FB0', aksen: '#3CC8A8' },
      baju: (w) => `${lapel(w)}<rect x="142" y="286" width="26" height="32" rx="4" fill="${campur(w.baju, 0.92)}"/><rect x="146" y="276" width="5" height="22" rx="2" fill="${w.aksen}"/><rect x="155" y="278" width="5" height="20" rx="2" fill="#E0524A"/>`, bawah: 'jas' },
    koki: { topi: 'koki', warna: { baju: '#F7F7F2', dalam: '#E0524A', celana: '#2F3350', aksen: '#E0524A' },
      baju: (w) => `<path d="M100 228 L120 252 L140 228Z" fill="${w.dalam}"/>${[0, 1, 2].map((i) => `<circle cx="104" cy="${268 + i * 22}" r="4.5" fill="#CFCFC6"/><circle cx="136" cy="${268 + i * 22}" r="4.5" fill="#CFCFC6"/>`).join('')}
        <path d="M84 300 L156 300 L162 348 L78 348Z" fill="#fff" opacity=".9"/>` },
    pekerja: { topi: 'helm', warna: { baju: '#3F6FB0', dalam: '#FF8A2A', celana: '#2F3A55', sepatu: '#5A3E2B' },
      baju: (w) => `<path d="M66 252 Q66 232 100 230 L104 340 L60 336Z M174 252 Q174 232 140 230 L136 340 L180 336Z" fill="${w.dalam}"/>
        <rect x="62" y="296" width="42" height="9" fill="#E8EDF2"/><rect x="136" y="296" width="42" height="9" fill="#E8EDF2"/>` },
    astronot: { topi: 'helmAstronot', warna: { baju: '#EEF1F4', dalam: '#3F6FB0', celana: '#DDE2E8', sepatu: '#B9C0C9', aksen: '#E0524A' },
      baju: (w) => `<rect x="92" y="262" width="56" height="40" rx="8" fill="#C9D0D8"/><circle cx="106" cy="276" r="5" fill="${w.aksen}"/><circle cx="120" cy="276" r="5" fill="#3CC8A8"/><circle cx="134" cy="276" r="5" fill="#F2B33D"/>
        <rect x="100" y="288" width="40" height="6" rx="3" fill="#8E98A6"/><rect x="146" y="244" width="22" height="16" rx="3" fill="${w.dalam}"/>` },
    koboi: { topi: 'koboi', warna: { baju: '#B5523B', dalam: '#F2E3C4', celana: '#3A4F7A', sepatu: '#6B4A36', aksen: '#E3B04B' },
      baju: (w) => `<path d="M100 228 L120 262 L140 228Z" fill="${w.aksen}"/><path d="M70 250 L96 236 L100 340 L64 336Z M170 250 L144 236 L140 340 L176 336Z" fill="#7A5236"/>` },
  };
  const BAWAH = {
    jubah: (w, bG, id) => `<path d="M62 324 L178 324 L190 378 Q120 390 50 378Z" fill="url(#bj${id})"/><path d="M120 324 L120 384" stroke="${bG}" stroke-width="3" opacity=".6"/>`,
    rok: (w) => `<path d="M62 324 L178 324 L172 364 Q120 372 68 364Z" fill="${w.baju}"/><path d="M104 330 L136 330 L130 368 L110 368Z" fill="${w.aksen}"/>`,
    kain: (w) => `<path d="M62 324 L178 324 L186 380 Q120 390 54 380Z" fill="${w.dalam}"/>
      <path d="M70 344 Q90 330 110 344 Q130 358 150 344 Q170 330 182 344 M66 366 Q86 352 106 366 Q126 380 146 366 Q166 352 184 366" stroke="${w.aksen}" stroke-width="4" fill="none" opacity=".8"/>`,
    jas: (w) => `<path d="M58 324 L98 324 L94 372 L54 366Z M142 324 L182 324 L186 366 L146 372Z" fill="${w.baju}"/>`,
  };

  // ---------- tubuh manusia chibi (viewBox 0 0 240 400; kepala squircle x24–216, y36–220) ----------
  const KEPALA = { x: 24, y: 36, w: 192, h: 184, rx: 80 };
  function manusia(w, id, v, sudut, k, topiNama) {
    k = k || {};
    const belakang = sudut === true || sudut === 'belakang';
    const samping = sudut === 'samping';
    const kG = campur(w.kulit, 0.86), kT = campur(w.kulit, 1.08);
    const bG = campur(w.baju, 0.8), bT = campur(w.baju, 1.1);
    const rG = campur(w.rambut, 0.82), rT = campur(w.rambut, 1.14);
    const kp = samping ? { x: 34, y: 36, w: 172, h: 184, rx: 76 } : KEPALA;
    const defs = `<defs>${gradV('kl' + id, kT, w.kulit)}${gradV('bj' + id, bT, bG)}${gradV('rb' + id, rT, w.rambut)}
      <linearGradient id="ks${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".6" stop-color="${kG}" stop-opacity="0"/><stop offset="1" stop-color="${kG}" stop-opacity=".55"/></linearGradient>
      <clipPath id="kp${id}"><rect x="${kp.x}" y="${kp.y}" width="${kp.w}" height="${kp.h}" rx="${kp.rx}"/></clipPath></defs>`;
    const kaki = samping
      ? `<g class="k-kaki-kiri" data-o="116 332"><rect x="102" y="330" width="28" height="50" rx="13" fill="${campur(w.celana, 0.82)}"/><rect x="100" y="370" width="44" height="20" rx="10" fill="${campur(w.sepatu, 0.85)}"/></g>
         <g class="k-kaki-kanan" data-o="122 332"><rect x="108" y="330" width="28" height="50" rx="13" fill="${w.celana}"/><rect x="106" y="370" width="46" height="20" rx="10" fill="${w.sepatu}"/></g>`
      : `<g class="k-kaki-kiri" data-o="103 332"><rect x="88" y="330" width="30" height="50" rx="13" fill="${w.celana}"/><rect x="80" y="370" width="42" height="20" rx="10" fill="${w.sepatu}"/></g>
         <g class="k-kaki-kanan" data-o="137 332"><rect x="122" y="330" width="30" height="50" rx="13" fill="${campur(w.celana, 0.82)}"/><rect x="118" y="370" width="42" height="20" rx="10" fill="${campur(w.sepatu, 0.85)}"/></g>`;
    const tangan = (sisi) => {
      const kiri = sisi === 'kiri';
      if (samping) {
        const x = kiri ? 114 : 104, ox = kiri ? 128 : 119;
        const lengan = k.lengan === 'lebar' ? `<path d="M${x - 4} 236 L${x + 34} 236 L${x + 44} 316 Q${x + 15} 328 ${x - 14} 316Z" fill="${kiri ? bG : bT}"/>
          <path d="M${x - 14} 316 Q${x + 15} 328 ${x + 44} 316" stroke="${w.aksen || bG}" stroke-width="5" fill="none"/>` : '';
        const bayangLengan = kiri ? '' : `<rect x="${x - 3}" y="240" width="30" height="86" rx="14" fill="${TINTA}" opacity=".1"/>`;
        return `<g class="k-tangan-${sisi}" data-o="${ox} 246">${bayangLengan}<rect x="${x}" y="236" width="28" height="86" rx="14" fill="${kiri ? bG : campur(w.baju, 1.07)}"/>
          <circle cx="${x + 14}" cy="321" r="13.5" fill="${kiri ? kG : w.kulit}"/>${lengan}</g>`;
      }
      const x = kiri ? 50 : 160, ox = kiri ? 70 : 170;
      const lengan = k.lengan === 'lebar' ? `<path d="M${x - 4} 236 L${x + 34} 236 L${x + 48} 316 Q${x + 15} 330 ${x - 18} 316Z" fill="${kiri ? w.baju : bG}"/>
        <path d="M${x - 18} 316 Q${x + 15} 330 ${x + 48} 316" stroke="${w.aksen || bT}" stroke-width="5" fill="none"/>` : '';
      return `<g class="k-tangan-${sisi}" data-o="${ox} 246"><rect x="${x}" y="236" width="30" height="88" rx="15" fill="${kiri ? w.baju : bG}"/>
        <circle cx="${x + 15}" cy="${322}" r="14" fill="${kiri ? w.kulit : kG}"/>${lengan}</g>`;
    };
    const torso = `<path d="M64 264 Q64 228 120 228 Q176 228 176 264 L182 338 Q120 352 58 338Z" fill="url(#bj${id})"/>
      <path d="M152 231 Q176 238 176 264 L182 338 Q166 343 150 345Z" fill="${bG}" opacity=".55"/>`;
    const leher = `<rect x="104" y="204" width="32" height="34" rx="10" fill="${kG}"/>
      <ellipse cx="120" cy="226" rx="${samping ? 22 : 30}" ry="8" fill="${TINTA}" opacity=".12"/>`;
    const kepalaKulit = `<rect x="${kp.x}" y="${kp.y}" width="${kp.w}" height="${kp.h}" rx="${kp.rx}" fill="url(#kl${id})"/>
      <rect x="${kp.x}" y="${kp.y}" width="${kp.w}" height="${kp.h}" rx="${kp.rx}" fill="url(#ks${id})"/>`;
    const telinga = samping
      ? `<circle cx="92" cy="152" r="15" fill="${kG}"/><circle cx="94" cy="152" r="7" fill="${campur(w.kulit, 0.75)}" opacity=".5"/>`
      : `<circle cx="27" cy="146" r="16" fill="${kG}"/><circle cx="213" cy="146" r="16" fill="${kG}"/>
         <circle cx="29" cy="146" r="7" fill="${campur(w.kulit, 0.75)}" opacity=".5"/><circle cx="211" cy="146" r="7" fill="${campur(w.kulit, 0.75)}" opacity=".5"/>`;
    const pipi = samping
      ? `<ellipse cx="144" cy="178" rx="13" ry="7" fill="${w.pipi}" opacity=".32"/>`
      : `<ellipse cx="66" cy="178" rx="13" ry="7" fill="${w.pipi}" opacity=".28"/><ellipse cx="174" cy="178" rx="13" ry="7" fill="${w.pipi}" opacity=".28"/>`;
    const bayang = `<ellipse cx="120" cy="390" rx="${samping ? 58 : 74}" ry="9" fill="${TINTA}" opacity=".16"/>`;

    const bawah = k.bawah && BAWAH[k.bawah] ? BAWAH[k.bawah](w, bG, id) : '';
    const topi = topiSVG(topiNama, 120, 18, samping ? 0.94 : 1, id);
    const baju = k.baju ? k.baju(w, bG, bT) : v.baju(w, bG, bT);
    if (belakang) {
      return `${defs}${bayang}<g class="k-badan" data-o="120 388">${kaki}${bawah}${tangan('kiri')}${tangan('kanan')}${torso}${!k.baju && v.bajuBelakang ? v.bajuBelakang(w, bG) : ''}${leher}
        <g class="k-kepala" data-o="120 220">${telinga}${kepalaKulit}${v.rambutBelakangPenuh(w, rG, rT, id)}${topi}</g></g>`;
    }
    if (samping) {
      const pipih = (isi) => `<g transform="translate(120 0) scale(0.76 1) translate(-120 0)">${isi}</g>`;
      return `${defs}${bayang}<g class="k-badan" data-o="120 388">${tangan('kiri')}${kaki}${pipih(bawah + torso + baju)}${leher}
        <g class="k-kepala" data-o="120 220">${kepalaKulit}${pipi}<g class="k-wajah"></g>${v.rambutSamping ? v.rambutSamping(w, rG, rT, id) : v.rambutDepan(w, rG, rT, id)}${telinga}${topi}</g>${tangan('kanan')}</g>`;
    }
    return `${defs}${bayang}<g class="k-badan" data-o="120 388">${kaki}${bawah}${tangan('kiri')}${torso}${baju}${tangan('kanan')}${leher}
      <g class="k-kepala" data-o="120 220">${v.rambutBelakang(w, rG)}${telinga}${kepalaKulit}${pipi}<g class="k-wajah"></g>${v.rambutDepan(w, rG, rT, id)}${topi}</g></g>`;
  }

  const VARIAN = {
    bima: {
      rambutBelakang: (w, rG) => `<path d="M24 120 Q20 28 120 22 Q220 28 216 120Z" fill="${rG}"/>`,
      rambutDepan: (w, rG, rT, id) => `
        <path d="M22 132 C16 46 70 16 120 16 C172 16 226 44 218 130 L208 108 L196 120 L184 98 L168 114 L152 94 L136 110 L118 90 L102 110 L88 94 L72 114 L58 98 L44 118 L32 104 Z"
          fill="url(#rb${id})" stroke="url(#rb${id})" stroke-width="7" stroke-linejoin="round"/>
        <path d="M108 20 Q114 -6 134 8 Q124 12 122 24Z" fill="${w.rambut}"/>
        <path d="M58 56 Q92 30 136 32 Q98 42 72 70Z" fill="${rT}" opacity=".45"/>`,
      rambutBelakangPenuh: (w, rG, rT, id) => `
        <path d="M18 140 C12 40 70 14 120 14 C172 14 228 40 222 140 C222 180 212 204 194 212 Q180 222 166 210 Q152 224 136 212 Q120 226 104 212 Q88 224 74 210 Q60 222 46 212 C28 204 18 180 18 140Z" fill="url(#rb${id})"/>
        <path d="M60 60 Q100 30 150 36 Q104 46 76 76Z" fill="${rT}" opacity=".35"/>`,
      rambutSamping: (w, rG, rT, id) => `
        <path d="M26 140 C22 44 72 18 122 18 C170 18 208 46 208 112 L194 98 L178 112 L162 94 L144 108 L126 92 L114 118 Q106 142 98 156 L92 192 Q66 202 44 186 C30 176 26 160 26 140Z"
          fill="url(#rb${id})" stroke="url(#rb${id})" stroke-width="6" stroke-linejoin="round"/>
        <path d="M110 20 Q120 -6 140 8 Q128 12 126 24Z" fill="${w.rambut}"/>
        <path d="M58 56 Q96 30 144 36 Q102 46 74 74Z" fill="${rT}" opacity=".45"/>`,
      baju: (w, bG) => `
        <path d="M76 232 Q120 252 164 232 Q156 246 120 250 Q84 246 76 232Z" fill="${bG}"/>
        <path d="M108 246 L105 282 M132 246 L135 282" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"/>
        <circle cx="105" cy="284" r="3.5" fill="#fff"/><circle cx="135" cy="284" r="3.5" fill="#fff"/>
        <rect x="90" y="292" width="60" height="28" rx="13" fill="${bG}" opacity=".55"/>`,
      bajuBelakang: (w, bG) => `<path d="M70 236 Q120 218 170 236 Q168 282 120 290 Q72 282 70 236Z" fill="${bG}" opacity=".7"/>`,
    },
    kirana: {
      rambutBelakang: (w, rG) => `<path d="M12 132 Q10 36 120 32 Q230 36 228 132 L232 214 Q214 230 196 214 L44 214 Q26 230 8 214Z" fill="${rG}"/>`,
      rambutDepan: (w, rG, rT, id) => `
        <path d="M20 136 Q16 34 120 28 Q222 32 220 126 Q204 86 164 74 Q150 102 104 108 Q66 112 46 98 Q30 112 20 136Z" fill="url(#rb${id})"/>
        <path d="M164 74 Q190 96 200 128 Q206 104 196 86Z" fill="${rG}" opacity=".6"/>
        <rect x="160" y="70" width="34" height="11" rx="5.5" fill="#FFC93C" transform="rotate(-24 177 75)"/>
        <path d="M54 58 Q96 34 146 38 Q100 50 70 80Z" fill="${rT}" opacity=".45"/>`,
      rambutBelakangPenuh: (w, rG, rT, id) => `
        <path d="M10 140 Q6 26 120 22 Q234 26 230 140 L234 218 Q120 236 6 218Z" fill="url(#rb${id})"/>
        <rect x="150" y="56" width="34" height="11" rx="5.5" fill="#FFC93C" transform="rotate(-24 167 61)"/>
        <path d="M56 56 Q100 32 152 40 Q104 50 72 80Z" fill="${rT}" opacity=".35"/>`,
      rambutSamping: (w, rG, rT, id) => `
        <path d="M22 138 Q18 30 120 26 Q204 30 208 112 Q186 86 154 84 Q138 106 112 114 Q102 152 106 214 Q62 228 20 212Z" fill="url(#rb${id})"/>
        <rect x="116" y="74" width="32" height="10" rx="5" fill="#FFC93C" transform="rotate(-18 132 79)"/>
        <path d="M54 58 Q96 34 146 38 Q100 50 70 80Z" fill="${rT}" opacity=".45"/>`,
      baju: (w, bG) => `
        <path d="M96 230 L120 284 L144 230Z" fill="${w.dalam}"/>
        <path d="M96 230 L110 246 L104 254Z M144 230 L130 246 L136 254Z" fill="${campur(w.dalam, 0.9)}"/>
        <path d="M120 284 L120 344" stroke="${bG}" stroke-width="4"/>
        <circle cx="126" cy="300" r="3" fill="${campur(w.baju, 1.35)}"/><circle cx="126" cy="320" r="3" fill="${campur(w.baju, 1.35)}"/>
        <path d="M104 236 Q112 290 120 296 Q128 290 136 236" stroke="#2F3350" stroke-width="3" fill="none"/>
        <rect x="109" y="292" width="22" height="28" rx="4" fill="#fff"/><rect x="109" y="292" width="22" height="7" rx="3" fill="${w.aksen}"/>`,
      bajuBelakang: () => '',
    },
  };

  // ---------- definisi pemeran ----------
  const PEMERAN = {
    kepo: {
      viewBox: '0 0 200 230', rasio: 230 / 200,
      warna: { badan: '#3CC8A8', lampu: '#FFC93C', pipi: '#FF8FA3' },
      wajah: { cx: 100, cy: 110, s: 1, jarak: 56, besar: true },
      samping: true,                                   // punya gambar tampak samping
      gambar(w, id, o) {
        const g = campur(w.badan, 0.78), t = campur(w.badan, 1.18);
        const samping = o.sudut === 'samping' || o.samping;
        if (samping) {
          return `<defs>${gradV('kb' + id, t, campur(w.badan, 0.92))}
            <clipPath id="kc${id}"><rect x="34" y="44" width="132" height="156" rx="58"/></clipPath>
            <radialGradient id="kg${id}"><stop offset="0" stop-color="${w.lampu}" stop-opacity=".8"/><stop offset="1" stop-color="${w.lampu}" stop-opacity="0"/></radialGradient></defs>
          <ellipse cx="100" cy="221" rx="54" ry="8" fill="${TINTA}" opacity=".16"/>
          <g class="k-badan" data-o="100 218">
            <g class="k-tangan-kiri" data-o="148 138"><rect x="142" y="128" width="32" height="20" rx="10" fill="${campur(g, 0.88)}"/></g>
            <g class="k-kaki-kiri" data-o="94 190"><rect x="82" y="186" width="24" height="34" rx="12" fill="${campur(g, 0.88)}"/></g>
            <g class="k-kaki-kanan" data-o="106 190"><rect x="94" y="186" width="24" height="34" rx="12" fill="${g}"/></g>
            <g class="k-antena" data-o="102 48">
              <path d="M102 48 Q106 28 118 16" stroke="${TINTA}" stroke-width="5" fill="none" stroke-linecap="round"/>
              <circle class="k-antena-glow" cx="118" cy="13" r="28" fill="url(#kg${id})" opacity="0"/>
              <circle class="k-antena-lampu" cx="118" cy="13" r="10" fill="${w.lampu}"/>
              <circle cx="115" cy="10" r="3" fill="#fff" opacity=".7"/>
            </g>
            <rect x="34" y="44" width="132" height="156" rx="58" fill="url(#kb${id})"/>
            <g clip-path="url(#kc${id})">
              <ellipse cx="44" cy="206" rx="92" ry="72" fill="${g}" opacity=".65"/>
              <ellipse cx="154" cy="116" rx="12" ry="64" fill="#fff" opacity=".18"/>
            </g>
            <ellipse cx="78" cy="70" rx="16" ry="8" fill="#fff" opacity=".5" transform="rotate(-28 78 70)"/>
            <ellipse cx="114" cy="144" rx="12" ry="7" fill="${w.pipi}" opacity=".55"/>
            <g class="k-kepala"><g class="k-wajah"></g></g>${topiSVG(o._topi, 100, 40, 0.74, id)}
            <g class="k-tangan-kanan" data-o="86 138"><rect x="73" y="132" width="24" height="36" rx="12" fill="${TINTA}" opacity=".1" transform="rotate(-10 85 138)"/><rect x="75" y="130" width="22" height="36" rx="11" fill="${g}" transform="rotate(-10 86 138)"/></g>
          </g>`;
        }
        return `<defs>${gradV('kb' + id, t, campur(w.badan, 0.92))}
          <clipPath id="kc${id}"><rect x="24" y="44" width="152" height="156" rx="64"/></clipPath>
          <radialGradient id="kg${id}"><stop offset="0" stop-color="${w.lampu}" stop-opacity=".8"/><stop offset="1" stop-color="${w.lampu}" stop-opacity="0"/></radialGradient></defs>
        <ellipse cx="100" cy="221" rx="66" ry="8" fill="${TINTA}" opacity=".16"/>
        <g class="k-badan" data-o="100 218">
          <g class="k-kaki-kiri" data-o="73 190"><rect x="60" y="186" width="26" height="34" rx="13" fill="${g}"/></g>
          <g class="k-kaki-kanan" data-o="127 190"><rect x="114" y="186" width="26" height="34" rx="13" fill="${campur(g, 0.9)}"/></g>
          <g class="k-tangan-kiri" data-o="40 140"><rect x="8" y="126" width="40" height="24" rx="12" fill="${g}"/></g>
          <g class="k-tangan-kanan" data-o="160 140"><rect x="152" y="126" width="40" height="24" rx="12" fill="${campur(g, 0.9)}"/></g>
          <g class="k-antena" data-o="100 48">
            <path d="M100 48 Q96 30 104 16" stroke="${TINTA}" stroke-width="5" fill="none" stroke-linecap="round"/>
            <circle class="k-antena-glow" cx="104" cy="13" r="28" fill="url(#kg${id})" opacity="0"/>
            <circle class="k-antena-lampu" cx="104" cy="13" r="10" fill="${w.lampu}"/>
            <circle cx="101" cy="10" r="3" fill="#fff" opacity=".7"/>
          </g>
          <rect x="24" y="44" width="152" height="156" rx="64" fill="url(#kb${id})"/>
          <g clip-path="url(#kc${id})">
            <ellipse cx="168" cy="206" rx="118" ry="72" fill="${g}" opacity=".7"/>
            <ellipse cx="18" cy="120" rx="14" ry="70" fill="#fff" opacity=".18"/>
          </g>
          <ellipse cx="60" cy="72" rx="18" ry="9" fill="#fff" opacity=".5" transform="rotate(-32 60 72)"/>
          <ellipse cx="52" cy="144" rx="13" ry="7.5" fill="${w.pipi}" opacity=".55"/>
          <ellipse cx="148" cy="144" rx="13" ry="7.5" fill="${w.pipi}" opacity=".55"/>
          <g class="k-kepala"><g class="k-wajah"></g></g>${topiSVG(o._topi, 100, 40, 0.78, id)}
        </g>`;
      },
      kulit: (w) => w.badan,
    },
    bima: {
      viewBox: '0 0 240 400', rasio: 400 / 240,
      warna: { kulit: '#EDB48C', rambut: '#2C2433', baju: '#F2B33D', celana: '#34406B', sepatu: '#F1F1F1', pipi: '#E8826E' },
      wajah: { cx: 120, cy: 150, s: 1, jarak: 66, besar: false },
      samping: true,
      gambar: (w, id, o) => manusia(w, id, VARIAN.bima, o.sudut || (o.samping ? 'samping' : o.belakang ? 'belakang' : 'depan'), o._k, o._topi),
      kulit: (w) => w.kulit,
    },
    kirana: {
      viewBox: '0 0 240 400', rasio: 400 / 240,
      warna: { kulit: '#C98B62', rambut: '#2E1F28', baju: '#6E58E0', dalam: '#F7F5F0', celana: '#2B2B3A', sepatu: '#3A2A30', pipi: '#D56F5E', aksen: '#FF6B2C' },
      wajah: { cx: 120, cy: 152, s: 1, jarak: 66, besar: false },
      samping: true,
      gambar: (w, id, o) => manusia(w, id, VARIAN.kirana, o.sudut || (o.samping ? 'samping' : o.belakang ? 'belakang' : 'depan'), o._k, o._topi),
      kulit: (w) => w.kulit,
    },
    orang: {
      viewBox: '0 0 140 240', rasio: 240 / 140,
      warna: { badan: '#16191F' },
      wajah: null,
      gambar(w, id, o) {
        const angkat = o.pose === 'angkat';
        return `<ellipse cx="70" cy="234" rx="44" ry="6" fill="#000" opacity=".25"/>
        <g class="k-badan" data-o="70 232" fill="${w.badan}">
          <rect x="22" y="0" width="96" height="90" rx="38"/>
          <rect x="58" y="84" width="24" height="16" rx="6"/>
          <path d="M30 116 Q30 96 70 96 Q110 96 110 116 L114 172 L26 172Z"/>
          <g class="k-tangan-kiri" data-o="32 108"><rect x="14" y="102" width="20" height="70" rx="10" transform="rotate(6 24 108)"/></g>
          <g class="k-tangan-kanan" data-o="108 108">${angkat
            ? '<path d="M104 114 Q134 78 134 22" stroke="' + w.badan + '" stroke-width="20" stroke-linecap="round" fill="none"/>'
            : '<rect x="106" y="102" width="20" height="70" rx="10" transform="rotate(-6 116 108)"/>'}</g>
          <rect x="36" y="164" width="28" height="68" rx="12"/><rect x="76" y="164" width="28" height="68" rx="12"/>
        </g>`;
      },
      kulit: (w) => w.badan,
    },
    // Benda berwajah: molekul, sel, virus, otak, dsb. opsi: { bentuk: 'bulat'|'virus'|'sel'|'otak', label: 'NIKOTIN' }
    makhluk: {
      viewBox: '0 0 200 200', rasio: 1,
      warna: { badan: '#F2B33D', pipi: '#FF8FA3', pita: '#FFFFFF' },
      wajah: { cx: 100, cy: 104, s: 0.95, jarak: 44, besar: false },
      gambar(w, id, o) {
        const g = campur(w.badan, 0.8), t = campur(w.badan, 1.2), bentuk = o.bentuk || 'bulat';
        const defs = `<defs>${gradV('mb' + id, t, campur(w.badan, 0.9))}</defs>`;
        let luar = '', badan = '';
        if (bentuk === 'virus') {
          for (let i = 0; i < 10; i++) {
            const a = (i / 10) * Math.PI * 2, x1 = 100 + Math.cos(a) * 58, y1 = 104 + Math.sin(a) * 58, x2 = 100 + Math.cos(a) * 86, y2 = 104 + Math.sin(a) * 86;
            luar += `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${g}" stroke-width="9" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="10" fill="${w.badan}"/>`;
          }
          badan = `<circle cx="100" cy="104" r="64" fill="url(#mb${id})"/>`;
        } else if (bentuk === 'sel') {
          [[-150, 1], [-100, 0.8], [-40, 1], [20, 0.9], [150, 0.8], [200, 0.7]].forEach(([d, k]) => {
            const a = (d * Math.PI) / 180, x1 = 100 + Math.cos(a) * 50, y1 = 104 + Math.sin(a) * 50, x2 = 100 + Math.cos(a) * 92 * k, y2 = 104 + Math.sin(a) * 92 * k;
            const x3 = x2 + Math.cos(a + 0.6) * 22, y3 = y2 + Math.sin(a + 0.6) * 22, x4 = x2 + Math.cos(a - 0.6) * 22, y4 = y2 + Math.sin(a - 0.6) * 22;
            luar += `<path d="M${x1} ${y1} L${x2} ${y2} M${x2} ${y2} L${x3} ${y3} M${x2} ${y2} L${x4} ${y4}" stroke="${w.badan}" stroke-width="10" stroke-linecap="round" fill="none"/>`;
          });
          luar += `<path d="M150 120 Q190 130 230 118 Q262 110 290 124" stroke="${g}" stroke-width="12" stroke-linecap="round" fill="none"/>`;
          badan = `<path d="M100 44 Q150 40 160 96 Q166 150 104 164 Q42 168 38 108 Q36 50 100 44Z" fill="url(#mb${id})"/>`;
        } else if (bentuk === 'otak') {
          const gump = [[64, 76, 34], [100, 60, 38], [140, 74, 34], [154, 112, 30], [124, 140, 34], [80, 140, 34], [48, 110, 30]];
          badan = gump.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#mb${id})"/>`).join('') +
            `<rect x="56" y="70" width="90" height="80" fill="url(#mb${id})"/>
            <path d="M100 30 Q92 70 104 100 Q112 130 98 166 M60 92 Q78 84 84 104 M138 92 Q122 88 120 108 M70 136 Q86 124 96 138 M118 136 Q132 126 146 138" stroke="${g}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/>
            <path d="M92 162 Q100 196 112 196 Q118 180 112 160Z" fill="${g}"/>`;
        } else {
          badan = `<circle cx="100" cy="104" r="70" fill="url(#mb${id})"/>
            <path d="M100 174 A70 70 0 0 0 168 120 Q150 160 100 164 Q60 164 36 130 A70 70 0 0 0 100 174Z" fill="${g}" opacity=".5"/>`;
        }
        const kilau = `<ellipse cx="66" cy="62" rx="16" ry="8" fill="#fff" opacity=".45" transform="rotate(-34 66 62)"/>`;
        const pipi = (o.sudut === 'samping' || o.samping)
          ? `<ellipse cx="114" cy="128" rx="11" ry="6" fill="${w.pipi}" opacity=".5"/>`
          : `<ellipse cx="66" cy="128" rx="11" ry="6" fill="${w.pipi}" opacity=".5"/><ellipse cx="134" cy="128" rx="11" ry="6" fill="${w.pipi}" opacity=".5"/>`;
        const lbl = o.label ? `<g class="k-pita"><rect x="40" y="52" width="120" height="26" rx="6" fill="${w.pita}"/>
          <text x="100" y="70.5" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-weight="800" font-size="${Math.min(15, 150 / o.label.length)}" letter-spacing=".06em" fill="${TINTA}">${o.label}</text></g>` : '';
        return `${defs}<ellipse cx="100" cy="194" rx="56" ry="6" fill="${TINTA}" opacity=".14"/>
          <g class="k-badan" data-o="100 190">${luar}${badan}${kilau}${pipi}
          <g class="k-tangan-kiri" data-o="44 120"><path d="M44 120 Q20 130 16 150" stroke="${TINTA}" stroke-width="5" fill="none" stroke-linecap="round"/></g>
          <g class="k-tangan-kanan" data-o="156 120"><path d="M156 120 Q180 130 184 150" stroke="${TINTA}" stroke-width="5" fill="none" stroke-linecap="round"/></g>
          ${lbl}<g class="k-kepala" data-o="100 104"><g class="k-wajah"></g></g>${topiSVG(o._topi, 100, 34, 0.62, id)}</g>`;
      },
      kulit: (w) => w.badan,
    },
    bebek: {
      viewBox: '0 0 120 100', rasio: 100 / 120,
      warna: { badan: '#FFC93C', paruh: '#FF6B2C' },
      wajah: null,
      gambar(w, id) {
        const bs = campur(w.badan, 0.84);
        return `<defs>${gradV('bb' + id, campur(w.badan, 1.15), w.badan)}</defs>
        <ellipse cx="60" cy="94" rx="42" ry="5" fill="${TINTA}" opacity=".16"/>
        <g class="k-badan" data-o="60 92">
          <path d="M14 62 Q12 40 34 44 Q50 48 66 52 Q100 40 108 60 Q114 92 64 92 Q20 92 14 62Z" fill="url(#bb${id})"/>
          <path d="M70 92 Q110 90 108 62 Q100 84 64 86Z" fill="${bs}"/>
          <path d="M60 66 Q78 58 88 70 Q74 78 60 66Z" fill="${bs}"/>
          <g class="k-kepala" data-o="42 50">
            <circle cx="42" cy="34" r="22" fill="url(#bb${id})"/>
            <path d="M18 36 Q4 34 6 42 Q14 46 24 42Z" fill="${w.paruh}"/>
            <circle cx="36" cy="28" r="4" fill="${TINTA}"/><circle cx="35" cy="27" r="1.4" fill="#fff"/>
            <ellipse cx="48" cy="22" rx="7" ry="4" fill="#fff" opacity=".45"/>
          </g>
        </g>`;
      },
      kulit: (w) => w.badan,
    },
    // Anjing duduk tampak depan (teman/hewan peliharaan). Tanpa sistem wajah: bisa menguap (mulut & mata khusus),
    // ekor bergoyang otomatis, gestur kepala (angguk, lihat, miring) tetap jalan.
    anjing: {
      viewBox: '0 0 160 160', rasio: 1,
      warna: { badan: '#D9A066', telinga: '#8A5A3A', dada: '#F6E3C8', hidung: '#2A2226', kalung: '#E0524A' },
      wajah: null,
      gambar(w, id) {
        const gelap = campur(w.badan, 0.84);
        return `<defs>${gradV('ag' + id, campur(w.badan, 1.12), w.badan)}</defs>
        <ellipse cx="80" cy="154" rx="52" ry="6" fill="${TINTA}" opacity=".16"/>
        <g class="k-badan" data-o="80 150">
          <g class="k-ekor" data-o="108 136"><path d="M108 138 Q140 134 140 104" stroke="${gelap}" stroke-width="12" fill="none" stroke-linecap="round"/></g>
          <path d="M46 152 Q38 112 58 94 Q80 84 102 94 Q122 112 114 152Z" fill="url(#ag${id})"/>
          <ellipse cx="80" cy="122" rx="17" ry="24" fill="${w.dada}"/>
          <rect x="58" y="116" width="16" height="36" rx="8" fill="${gelap}"/><rect x="86" y="116" width="16" height="36" rx="8" fill="${gelap}"/>
          <ellipse cx="66" cy="151" rx="11" ry="6" fill="${w.dada}"/><ellipse cx="94" cy="151" rx="11" ry="6" fill="${w.dada}"/>
          <path d="M60 96 Q80 106 100 96" stroke="${w.kalung}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="80" cy="105" r="5" fill="#F4C542"/>
          <g class="k-kepala" data-o="80 92">
            <ellipse cx="80" cy="58" rx="38" ry="33" fill="url(#ag${id})"/>
            <ellipse cx="94" cy="53" rx="12" ry="13" fill="${w.telinga}" opacity=".5"/>
            <path d="M48 34 Q26 36 28 74 Q34 92 50 80 Q50 56 54 38Z" fill="${w.telinga}"/>
            <path d="M112 34 Q134 36 132 74 Q126 92 110 80 Q110 56 106 38Z" fill="${w.telinga}"/>
            <g class="k-mata-buka"><circle cx="66" cy="54" r="5.5" fill="${TINTA}"/><circle cx="64.5" cy="52.3" r="1.9" fill="#fff"/><circle cx="94" cy="54" r="5.5" fill="${TINTA}"/><circle cx="92.5" cy="52.3" r="1.9" fill="#fff"/></g>
            <g class="k-mata-pejam" style="display:none"><path d="M59 55 Q66 49 73 55 M87 55 Q94 49 101 55" stroke="${TINTA}" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>
            <ellipse cx="80" cy="74" rx="19" ry="14" fill="${w.dada}"/>
            <g class="k-mulut-nguap" data-o="80 76" style="display:none"><ellipse cx="80" cy="87" rx="11" ry="14" fill="${TINTA}"/><ellipse cx="80" cy="96" rx="7" ry="4.5" fill="#E8707E"/></g>
            <ellipse cx="80" cy="68" rx="7.5" ry="5.2" fill="${w.hidung}"/><ellipse cx="77.5" cy="66.4" rx="2.5" ry="1.4" fill="#fff" opacity=".6"/>
            <g class="k-mulut-diam"><path d="M80 73 V78 M72 79 Q76 83 80 78 Q84 83 88 79" stroke="${TINTA}" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>
            <ellipse cx="57" cy="70" rx="6" ry="3.5" fill="#E8826E" opacity=".45"/><ellipse cx="103" cy="70" rx="6" ry="3.5" fill="#E8826E" opacity=".45"/>
          </g>
        </g>`;
      },
      kulit: (w) => w.badan,
    },
  };

  // ---------- pembantu akting ----------
  const catat = (svg, t) => { if (svg && svg._aksi) svg._aksi.push(t); };
  const acakDari = (seed) => { let s = (seed * 9301 + 49297) % 233280 || 1; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };
  const bagian = (svg, c) => svg.querySelector(c);
  const manusiaKah = (svg) => svg.viewBox.baseVal && svg.viewBox.baseVal.height === 400;
  const tinggiPx = (svg) => parseFloat(svg.style.height) || 300;
  // arah layar → arah lokal (pemeran yang dicerminkan dibalik)
  const lokal = (svg, arah) => (arah === 'kiri' ? -1 : arah === 'kanan' ? 1 : 0) * (svg._arah || 1);

  // ---------- benda di tangan (alat peraga) ----------
  // Digambar dalam satuan tokoh manusia, titik genggam di (0,0). "Ke bawah" (+y) = searah lengan,
  // jadi saat lengan diangkat ke depan (pose tunjuk) ujung benda ikut menunjuk ke depan.
  const BENDA_TANGAN = {
    kunci: () => `<rect x="-5" y="2" width="10" height="34" rx="3" fill="#C9CED8"/><path d="M5 14 h5 v4 h-5 M5 22 h6 v4 h-6" stroke="#9AA1B0" stroke-width="3"/>
      <rect x="-5" y="2" width="4" height="34" rx="2" fill="#fff" opacity=".45"/>
      <circle cx="-14" cy="-6" r="7" fill="none" stroke="#9AA1B0" stroke-width="3"/>
      <rect x="-34" y="-8" width="20" height="30" rx="7" fill="#E0524A" transform="rotate(18 -24 6)"/><circle cx="-25" cy="2" r="3.5" fill="#fff" opacity=".85"/>`,
    cangkir: () => `<path d="M-2 -18 q-16 0 -16 13 q0 13 16 13" stroke="#fff" stroke-width="7" fill="none"/>
      <rect x="-2" y="-30" width="38" height="44" rx="9" fill="#fff"/><rect x="-2" y="-12" width="38" height="10" fill="#E0524A"/>
      <ellipse cx="17" cy="-29" rx="16" ry="4" fill="#6B3E22"/>
      <path class="uap" d="M8 -40 q-6 -8 0 -16 M22 -42 q-6 -8 0 -16" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".75"/>`,
    kertas: () => `<g transform="rotate(-8)"><rect x="-10" y="-74" width="58" height="76" rx="4" fill="#FFF7EC" stroke="#1B2240" stroke-opacity=".18" stroke-width="2"/>
      <path d="M-2 -60 h40 M-2 -50 h34 M-2 -40 h40 M-2 -30 h26" stroke="#1B2240" stroke-opacity=".25" stroke-width="3" stroke-linecap="round"/></g>`,
    buku: () => `<rect x="-12" y="-64" width="56" height="70" rx="5" fill="#4F7FD9"/><rect x="-12" y="-64" width="10" height="70" rx="4" fill="#2F5FB9"/><rect x="6" y="-50" width="28" height="8" rx="3" fill="#fff" opacity=".8"/>`,
    hp: () => `<rect x="-14" y="-46" width="32" height="56" rx="7" fill="#2B2F3A"/><rect x="-11" y="-41" width="26" height="44" rx="4" fill="#8FD3FF"/>`,
    sapu: () => `<rect x="-5" y="-170" width="10" height="214" rx="5" fill="#B9783F"/><rect x="-5" y="-170" width="4" height="214" rx="2" fill="#fff" opacity=".25"/>
      <rect x="-14" y="36" width="28" height="12" rx="4" fill="#E0524A"/>
      <path d="M-14 46 L-34 84 L34 84 L14 46Z" fill="#E8C35A"/><path d="M-20 60 L-26 82 M-8 54 L-10 82 M4 54 L6 82 M16 60 L22 82" stroke="#B98F2A" stroke-width="3" stroke-linecap="round"/>`,
    selang: () => `<path d="M-6 -10 C -40 -40 -60 10 -90 60" stroke="#2E7D57" stroke-width="12" fill="none" stroke-linecap="round"/>
      <rect x="-12" y="-14" width="24" height="54" rx="10" fill="#3CC8A8"/><rect x="-7" y="36" width="14" height="22" rx="4" fill="#9AA1B0"/>
      <rect x="-12" y="-14" width="8" height="54" rx="4" fill="#fff" opacity=".3"/>`,
  };
  // titik genggam (koordinat viewBox) per jenis pemeran & sudut
  const titikGenggam = (svg, sisi) => {
    const kanan = sisi !== 'kiri';
    if (manusiaKah(svg)) return svg._samping ? (kanan ? [118, 322] : [128, 322]) : (kanan ? [175, 324] : [65, 324]);
    if (svg._nama === 'kepo') return svg._samping ? [86, 160] : (kanan ? [186, 140] : [14, 140]);
    const vb = svg.viewBox.baseVal; return [vb.width * (kanan ? 0.9 : 0.1), vb.height * 0.6];
  };
  // suku kata kira-kira, untuk bahasa apa pun: gugus vokal (Latin), atau 1 per huruf (CJK/Hangul/Thai)
  const sukuKata = (teks) => {
    const v = teks.toLowerCase().match(/[aiueoyàáâäãåāèéêëēìíîïīòóôöõøōùúûüūæœ]+/g);
    if (v) return v.length;
    const h = teks.match(/[\u0E00-\u0E7F\u3040-\u30FF\u3400-\u9FFF\uAC00-\uD7AF]/g);
    return h ? h.length : Math.max(1, Math.round(teks.length / 3));
  };

  // Urutan viseme (bentuk mulut per bunyi huruf) dari sebuah kata, untuk bahasa apa pun:
  //   'mbp' (m/b/p rapat), 'fv' (f/v gigi-bibir), 'a' (buka lebar), 'ei' (e/i pipih lebar),
  //   'ou' (o/u/w bulat), 'sedang' (konsonan lain). Setiap item: { v, bobot } (vokal ditahan lebih lama).
  // Tiap huruf dibaca menurut aksaranya sendiri, jadi kata campuran ("AI動く") juga jalan:
  //   Latin (pasangan huruf), Kiril, Yunani, Thai, Arab, Ibrani → tabel bunyi; Hangul → vokal dihitung
  //   dari kode suku kata; kana Jepang → vokal barisnya; aksara India (Devanagari, Bengali, Tamil, …) →
  //   tanda vokal + vokal bawaan 'a'; Han/kanji dan aksara lain → pola tetap per huruf (mulut tetap bergerak).
  const PETA_VISEME = {};
  [
    ['a', 'аяαะาัำใไاآىَאהעַָ'],
    ['ei', 'еэиыйεηιυิีึืเแيِיִֵֶıæœ'],
    ['ou', 'оуюёοωุูโอوُוֹֻø'],
    ['mbp', 'мбпμπมบปพภผمبپמםבפף'],
    ['fv', 'фвφβฟฝفڤ'],
  ].forEach(([v, s]) => [...s].forEach((c) => { PETA_VISEME[c] = v; }));
  const KANA_V = {};
  [
    ['a', 'あかがさざただなはばぱまやらわアカガサザタダナハバパマヤラワ'],
    ['ei', 'いきぎしじちぢにひびぴみりえけげせぜてでねへべぺめれイキギシジチヂニヒビピミリエケゲセゼテデネヘベペメレ'],
    ['ou', 'うくぐすずつづぬふぶぷむゆるおこごそぞとどのほぼぽもよろをウクグスズツヅヌフブプムユルオコゴソゾトドノホボポモヨロヲ'],
  ].forEach(([v, s]) => [...s].forEach((c) => { KANA_V[c] = v; }));
  const KANA_MBP = 'ばびぶべぼぱぴぷぺぽまみむめもバビブベボパピプペポマミムメモ';
  // Hangul: 21 vokal (ㅏ ㅐ ㅑ ㅒ ㅓ ㅔ ㅕ ㅖ ㅗ ㅘ ㅙ ㅚ ㅛ ㅜ ㅝ ㅞ ㅟ ㅠ ㅡ ㅢ ㅣ)
  const HANGUL_V = ['a', 'ei', 'a', 'ei', 'a', 'ei', 'a', 'ei', 'ou', 'a', 'ei', 'ei', 'ou', 'ou', 'a', 'ei', 'ei', 'ou', 'ei', 'ei', 'ei'];
  const POLA_UMUM = ['a', 'sedang', 'ou', 'ei', 'mbp'];
  const LATIN_DSB = /[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}]/u;

  function urutanViseme(teks) {
    const out = [];
    const dorong = (v, bobot = 1) => {
      if (out.length && out[out.length - 1].v === v) { out[out.length - 1].bobot = Math.max(out[out.length - 1].bobot, bobot); return; }
      out.push({ v, bobot });
    };
    // huruf asli (NFC) + huruf dasar tanpa diakritik untuk Latin/Yunani/Kiril (é→e, ά→α); Hangul & kana tetap utuh
    const huruf = [...String(teks || '').toLowerCase().normalize('NFC')].map((c) =>
      (!PETA_VISEME[c] && LATIN_DSB.test(c) ? c.normalize('NFD')[0] : c));
    for (let i = 0; i < huruf.length; i++) {
      const c = huruf[i], k = c.codePointAt(0);
      // Latin a–z (Indonesia, Melayu, Inggris, Spanyol, Prancis, Jerman, Vietnam, Turki, …)
      if (/[a-z0-9]/.test(c)) {
        const dua = c + (huruf[i + 1] || '');
        if (dua === 'oo' || dua === 'ou' || dua === 'au') { dorong('ou', 1.7); i++; continue; }
        if (dua === 'ee' || dua === 'ea' || dua === 'ie') { dorong('ei', 1.7); i++; continue; }
        if (['ng', 'ny', 'sy', 'ch', 'sh', 'th'].includes(dua)) { dorong('sedang', 0.9); i++; continue; }
        if (c === 'a') dorong('a', 1.7);
        else if (c === 'e' || c === 'i' || c === 'y') dorong('ei', 1.6);
        else if (c === 'o' || c === 'u') dorong('ou', 1.6);
        else if (c === 'w') dorong('ou', 1.0);
        else if (c === 'm' || c === 'b' || c === 'p') dorong('mbp', 0.95);
        else if (c === 'f' || c === 'v') dorong('fv', 0.95);
        else if (/[0-9]/.test(c)) { dorong('sedang', 0.7); dorong(['ou', 'a', 'ou', 'ei', 'a', 'ei', 'a', 'ou', 'a', 'ei'][Number(c)], 1.4); }
        else dorong('sedang', 0.85);
        continue;
      }
      // Kiril, Yunani, Thai, Arab, Ibrani (+ tanda vokal), Latin khusus (ı, æ, ø)
      if (PETA_VISEME[c]) { const v = PETA_VISEME[c]; dorong(v, v === 'mbp' || v === 'fv' ? 0.95 : 1.6); continue; }
      // kana Jepang
      if (KANA_V[c] || c === 'ん' || c === 'ン') {
        if (c === 'ん' || c === 'ン') { dorong('mbp', 1); continue; }
        if (KANA_MBP.includes(c)) dorong('mbp', 0.7);
        dorong(KANA_V[c], 1.5);
        continue;
      }
      // Hangul: konsonan awal ㅁ ㅂ ㅃ ㅍ → bibir rapat, lalu vokal suku kata, konsonan akhir ㅁ ㅂ ㅍ → rapat
      if (k >= 0xAC00 && k <= 0xD7A3) {
        const n = k - 0xAC00, awal = Math.floor(n / 588), vokal = Math.floor((n % 588) / 28), akhir = n % 28;
        if ([6, 7, 8, 17].includes(awal)) dorong('mbp', 0.7); else dorong('sedang', 0.6);
        dorong(HANGUL_V[vokal], 1.5);
        if ([16, 17, 26].includes(akhir)) dorong('mbp', 0.7);
        continue;
      }
      // aksara India (Devanagari, Bengali, Gurmukhi, Gujarati, Oriya, Tamil, Telugu, Kannada, Malayalam): tata letak blok sama
      if (k >= 0x0900 && k <= 0x0D7F) {
        const o = k & 0x7F;
        if (o >= 0x05 && o <= 0x06) dorong('a', 1.6);
        else if ((o >= 0x07 && o <= 0x08) || (o >= 0x0D && o <= 0x10)) dorong('ei', 1.6);
        else if ((o >= 0x09 && o <= 0x0A) || (o >= 0x11 && o <= 0x14)) dorong('ou', 1.6);
        else if (o === 0x3E) dorong('a', 1.6);
        else if ((o >= 0x3F && o <= 0x40) || (o >= 0x45 && o <= 0x48)) dorong('ei', 1.6);
        else if ((o >= 0x41 && o <= 0x42) || (o >= 0x49 && o <= 0x4C)) dorong('ou', 1.6);
        else if (o >= 0x15 && o <= 0x39) {
          dorong([0x2A, 0x2B, 0x2C, 0x2D, 0x2E].includes(o) ? 'mbp' : o === 0x35 ? 'fv' : 'sedang', 0.9);
          const s = huruf[i + 1] ? huruf[i + 1].codePointAt(0) : 0;
          const tanda = s >> 7 === k >> 7 && (s & 0x7F) >= 0x3E && (s & 0x7F) <= 0x4D;   // tanda vokal / virama menyusul
          if (!tanda) dorong('a', 1.2);                                                  // vokal bawaan 'a'
        }
        continue;
      }
      if (/\p{M}/u.test(c)) continue;                                   // nada Thai, syadah, dsb.: tanpa bentuk baru
      if (LATIN_DSB.test(c)) { dorong('sedang', 0.85); continue; }       // konsonan Kiril/Yunani/Latin lain (р, λ, ß, đ)
      // Han/kanji, Thai/Arab/Ibrani konsonan lain, Armenia, Georgia, Etiopia, …: pola tetap per huruf
      if (/[\p{L}\p{N}]/u.test(c)) dorong(PETA_VISEME[c] || (/[\u0E00-\u0E7F\u0590-\u06FF]/.test(c) ? 'sedang' : POLA_UMUM[k % POLA_UMUM.length]), 1.3);
    }
    return out.length ? out : [{ v: 'sedang', bobot: 1 }];
  }

  const Karakter = {
    PEMERAN,
    KOSTUM,
    TOPI,
    VISEME,
    urutanViseme,
    campur,
    semua: [],

    /** Pasang pemeran ke elemen. tinggi dalam px (unit dunia). Mengembalikan <svg>.
     *  opsi: { tinggi, ekspresi, warna:{...}, cermin, belakang, samping, sudut:'depan'|'samping'|'belakang', pose } */
    /** Posisi tokoh yang sudah dipasang, dalam koordinat tempatnya: { x (tengah), top, tinggi, w, mulut: {x, y}, kepala: {x, y, r} }.
     *  Untuk menaruh benda tepat di tubuh tokoh (mic di depan mulut, headphone di kepala, topi, gelembung permen karet). */
    ukur(svg) {
      const top = parseFloat(svg.style.top) || 0, w = parseFloat(svg.style.width) || svg.clientWidth, x = (parseFloat(svg.style.left) || 0) + w / 2;
      const vb = svg.viewBox && svg.viewBox.baseVal, tinggi = vb && vb.width ? (w * vb.height) / vb.width : w * 1.4;
      return { x, top, tinggi, w, mulut: { x, y: top + tinggi * 0.4 }, kepala: { x, y: top + tinggi * 0.26, r: w * 0.5 } };
    },

    pasang(tempat, nama, opsi = {}) {
      const def = PEMERAN[nama];
      if (!def) throw new Error('Pemeran tidak dikenal: ' + nama);
      const el = typeof tempat === 'string' ? document.querySelector(tempat) : tempat;
      const k = KOSTUM[opsi.kostum] || null;
      if (opsi.kostum && !k) console.warn('Kostum tidak dikenal: ' + opsi.kostum + ' (pilihan: ' + Object.keys(KOSTUM).join(', ') + ')');
      const w = Object.assign({}, def.warna, k ? k.warna : {}, opsi.warna || {});
      if (k && k.kakiKulit && !(opsi.warna && opsi.warna.celana)) w.celana = w.kulit || w.celana;
      const topi = opsi.topi === false ? null : (opsi.topi || (k && k.topi) || null);
      let sudut = opsi.sudut || (opsi.samping ? 'samping' : opsi.belakang ? 'belakang' : 'depan');
      if (sudut === 'samping' && !def.samping) {
        console.warn(`${nama} belum punya tampak samping; dipakai tampak depan (yang punya: ${Object.keys(PEMERAN).filter((n) => PEMERAN[n].samping).join(', ')})`);
        sudut = 'depan';
      }
      opsi = { ...opsi, sudut, belakang: sudut === 'belakang', samping: sudut === 'samping', _k: k, _topi: topi };
      const id = 'k' + (++seq);
      const tinggi = opsi.tinggi || 300;
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', def.viewBox);
      svg.setAttribute('class', 'karakter karakter-' + nama + (sudut !== 'depan' ? ' sudut-' + sudut : ''));
      svg.style.height = tinggi + 'px';
      svg.style.width = tinggi / def.rasio + 'px';
      svg.style.overflow = 'visible';
      svg.style.setProperty('--kulit', def.kulit(w));
      svg.innerHTML = def.gambar(w, id, opsi);
      svg._def = def;
      svg._nama = nama;
      svg._sudut = sudut;
      svg._samping = sudut === 'samping';
      svg._arah = opsi.cermin ? -1 : 1;
      svg._x = 0;
      svg._aksi = [];
      // Lapisan gerak terpisah supaya gerak hidup (idle) dan gestur tidak saling menimpa:
      //   .k-hidup (goyang badan idle) > .k-badan (napas, condong) ; .k-kepala (gestur) > .k-kepala-hidup (idle, angguk bicara)
      const NS = 'http://www.w3.org/2000/svg';
      const badan = svg.querySelector('.k-badan');
      if (badan) {
        const g = document.createElementNS(NS, 'g');
        g.setAttribute('class', 'k-hidup'); g.dataset.o = badan.dataset.o;
        badan.parentNode.insertBefore(g, badan); g.appendChild(badan);
      }
      const kepala = svg.querySelector('.k-kepala');
      if (kepala) {
        if (!kepala.dataset.o && def.wajah) kepala.dataset.o = `${def.wajah.cx} ${def.wajah.cy}`;
        const g = document.createElementNS(NS, 'g');
        g.setAttribute('class', 'k-kepala-hidup'); if (kepala.dataset.o) g.dataset.o = kepala.dataset.o;
        while (kepala.firstChild) g.appendChild(kepala.firstChild);
        kepala.appendChild(g);
      }
      el.appendChild(svg);
      Karakter.semua.push(svg);
      if (window.gsap) svg.querySelectorAll('[data-o]').forEach((g) => gsap.set(g, { svgOrigin: g.dataset.o }));
      if (def.wajah && !opsi.belakang) Karakter.ekspresi(svg, opsi.ekspresi || 'senang');
      if (opsi.cermin) { if (window.gsap) gsap.set(svg, { scaleX: -1 }); else svg.style.transform = 'scaleX(-1)'; }
      // tampak samping: posisi istirahat tangan = pose 'diam' samping, supaya tidak melompat sesudah gestur pertama
      if (svg._samping && window.gsap) Karakter.pose(svg, 'diam');
      return svg;
    },

    ekspresi(svg, nama) {
      const def = svg._def, tempat = svg.querySelector('.k-wajah');
      if (!def || !def.wajah || !tempat) return;
      tempat.innerHTML = wajah(nama, { ...def.wajah, samping: svg._samping });
      svg.dataset.ekspresi = nama;
      const glow = svg.querySelector('.k-antena-glow');
      if (glow) glow.setAttribute('opacity', nama === 'aha' ? '1' : '0');
    },

    // Callback GSAP dijalankan saat playhead melewati t; render.mjs selalu maju frame demi frame.
    ekspresiPada(tl, svg, nama, t) { catat(svg, t); tl.call(() => Karakter.ekspresi(svg, nama), null, t); },

    /** Ganti bentuk mulut seketika: 'tutup' | 'mbp' | 'a' | 'ei' | 'ou' | 'fv' | 'sedang'. */
    mulut(svg, bentuk = 'tutup') {
      const daftar = svg.querySelectorAll('.k-mulut');
      if (!daftar.length) return;
      const target = VISEME.includes(bentuk) ? bentuk : 'tutup';
      daftar.forEach((g) => { g.style.display = g.dataset.v === target ? '' : 'none'; });
      svg.dataset.mulut = target;
    },
    mulutPada(tl, svg, bentuk, t) { tl.call(() => Karakter.mulut(svg, bentuk), null, t); },

    bicara(tl, svg, mulai, durasi, laju = 8) {
      catat(svg, mulai);
      const pola = ['a', 'sedang', 'ou', 'mbp', 'ei', 'sedang'];
      const n = Math.max(1, Math.floor(durasi * laju));
      for (let i = 0; i < n; i++) Karakter.mulutPada(tl, svg, pola[i % pola.length], mulai + i / laju);
      Karakter.mulutPada(tl, svg, 'tutup', mulai + durasi);
    },

    kedip(tl, svg, waktu) {
      const k = () => svg.querySelector('.k-kelopak');
      waktu.forEach((t) => {
        tl.call(() => { if (k()) k().style.display = ''; }, null, t);
        tl.call(() => { if (k()) k().style.display = 'none'; }, null, t + 0.12);
      });
    },

    lambai(tl, svg, t, durasi = 1.2, sisi = 'kanan') {
      catat(svg, t);
      const tangan = svg.querySelector(sisi === 'kanan' ? '.k-tangan-kanan' : '.k-tangan-kiri');
      const arah = sisi === 'kanan' ? 1 : -1;
      const naik = svg.classList.contains('karakter-kepo')
        ? { x: 10 * arah, y: -46, rotation: -35 * arah }
        : { rotation: -150 * arah };
      tl.to(tangan, { ...naik, duration: 0.25, ease: 'back.out(2)' }, t);
      const goyang = Math.max(1, Math.floor((durasi - 0.5) / 0.3));
      tl.to(tangan, { rotation: `+=${16 * arah}`, duration: 0.15, yoyo: true, repeat: goyang * 2 - 1, ease: 'sine.inOut' }, t + 0.25);
      tl.to(tangan, { x: 0, y: 0, rotation: 0, duration: 0.25, ease: 'power2.inOut' }, t + durasi - 0.25);
    },

    /**
     * Pose tangan. Tanpa tl → langsung; dengan tl → beralih di detik t.
     * Manusia: 'diam' | 'tunjuk' (ke samping kanan) | 'tunjukAtas' | 'panik' (tangan ke kepala) |
     *          'pegang' (dua tangan di depan dada, untuk memegang benda) | 'sorak' | 'pinggang'
     * Kepo & makhluk: 'diam' | 'tunjuk' | 'sorak' | 'panik'
     */
    pose(svg, nama, tl, t = 0, durasi = 0.3) {
      const ki = svg.querySelector('.k-tangan-kiri'), ka = svg.querySelector('.k-tangan-kanan');
      if (!ki || !ka) return;
      const manusia = svg.viewBox.baseVal && svg.viewBox.baseVal.height === 400;
      const P = manusia
        ? (svg._samping ? {
            diam: [{ rotation: -6 }, { rotation: 4 }],
            tunjuk: [{ rotation: -6 }, { rotation: -84 }],
            tunjukAtas: [{ rotation: -6 }, { rotation: -136 }],
            panik: [{ rotation: -124 }, { rotation: -136 }],
            pegang: [{ rotation: -56 }, { rotation: -44 }],
            sorak: [{ rotation: -146 }, { rotation: -158 }],
            pinggang: [{ rotation: 18 }, { rotation: 24 }],
          } : {
            diam: [{ rotation: 0 }, { rotation: 0 }],
            tunjuk: [{ rotation: 0 }, { rotation: -100 }],
            tunjukAtas: [{ rotation: 0 }, { rotation: -152 }],
            panik: [{ rotation: 127 }, { rotation: -127 }],
            pegang: [{ rotation: -32 }, { rotation: 32 }],
            sorak: [{ rotation: 158 }, { rotation: -158 }],
            pinggang: [{ rotation: 28 }, { rotation: -28 }],
          })
        : (svg._samping ? {
            diam: [{ x: 0, y: 0, rotation: 0 }, { x: 0, y: 0, rotation: 0 }],
            tunjuk: [{ x: 0, y: 0, rotation: 0 }, { x: 18, y: -14, rotation: -24 }],
            sorak: [{ x: 10, y: -44, rotation: -32 }, { x: 8, y: -48, rotation: -42 }],
            panik: [{ x: 14, y: -38, rotation: -55 }, { x: 10, y: -42, rotation: -62 }],
          } : {
            diam: [{ x: 0, y: 0, rotation: 0 }, { x: 0, y: 0, rotation: 0 }],
            tunjuk: [{ x: 0, y: 0, rotation: 0 }, { x: 8, y: -20, rotation: -30 }],
            sorak: [{ x: -10, y: -46, rotation: 35 }, { x: 10, y: -46, rotation: -35 }],
            panik: [{ x: 14, y: -40, rotation: 60 }, { x: -14, y: -40, rotation: -60 }],
          });
      const p = P[nama] || P.diam;
      // 'pegang' (tampak depan): tangan kiri pindah ke depan badan
      if (manusia && !svg._samping && !svg._kiAsal) svg._kiAsal = ki.nextSibling;
      const depan = () => {
        if (!manusia || svg._samping) return;
        const b = svg.querySelector('.k-badan');
        if (nama === 'pegang') b.insertBefore(ki, svg.querySelector('.k-kepala'));
        else if (svg._kiAsal) b.insertBefore(ki, svg._kiAsal);
      };
      if (!tl) { depan(); gsap.set(ki, p[0]); gsap.set(ka, p[1]); return; }
      catat(svg, t);
      tl.call(depan, null, t);
      tl.to(ki, { ...p[0], duration: durasi, ease: 'back.out(1.6)' }, t).to(ka, { ...p[1], duration: durasi, ease: 'back.out(1.6)' }, t);
    },

    napas(tl, svg, durasiTotal, mulai = 0, periode = 1.5) {
      const b = svg.querySelector('.k-badan');
      tl.to(b, { scaleY: 1.02, scaleX: 0.993, duration: periode, ease: 'sine.inOut', yoyo: true, repeat: Math.ceil(durasiTotal / periode) }, mulai);
    },

    // =====================================================================
    //  AKTING — tokoh tidak pernah diam: gerak hidup + gestur yang ikut narasi
    // =====================================================================

    /**
     * Gerak hidup (idle) sepanjang tokoh tampil: napas, kedip acak, kepala & badan bergoyang
     * pelan, antena Kepo bergoyang, benda berwajah melayang. Wajib untuk SETIAP tokoh yang tampil.
     * opsi: { mulai = 0, seed, kuat = 1 }
     */
    hidup(tl, svg, durasi, opsi = {}) {
      const mulai = opsi.mulai || 0, k = opsi.kuat ?? 1;
      const acak = acakDari(opsi.seed ?? (Karakter.semua.indexOf(svg) + 1) * 17);
      const ulang = (p) => Math.max(1, Math.ceil(durasi / p));
      svg._hidup = true;
      Karakter.napas(tl, svg, durasi, mulai, 1.4 + acak() * 0.6);
      const hidup = bagian(svg, '.k-hidup'), kh = bagian(svg, '.k-kepala-hidup'), antena = bagian(svg, '.k-antena');
      if (hidup) { const p = 2.8 + acak() * 1.4, a = 1.1 * k; tl.fromTo(hidup, { rotation: -a }, { rotation: a, duration: p, ease: 'sine.inOut', yoyo: true, repeat: ulang(p) }, mulai); }
      if (kh) { const p = 2.2 + acak() * 1.2, a = 2.4 * k * (acak() > 0.5 ? 1 : -1); tl.fromTo(kh, { rotation: a }, { rotation: -a, duration: p, ease: 'sine.inOut', yoyo: true, repeat: ulang(p) }, mulai + acak() * 0.8); }
      const ekor = bagian(svg, '.k-ekor');
      if (ekor) { const p = 0.32 + acak() * 0.1; tl.fromTo(ekor, { rotation: -12 * k }, { rotation: 12 * k, duration: p, ease: 'sine.inOut', yoyo: true, repeat: ulang(p) }, mulai); }
      if (antena) { const p = 1.1 + acak() * 0.4; tl.fromTo(antena, { rotation: -6 * k }, { rotation: 6 * k, duration: p, ease: 'sine.inOut', yoyo: true, repeat: ulang(p) }, mulai); }
      if (svg._nama === 'makhluk' || opsi.melayang) {
        const p = 1.6 + acak() * 0.6;
        tl.fromTo(bagian(svg, '.k-badan'), { y: 0 }, { y: -8 * k, duration: p, ease: 'sine.inOut', yoyo: true, repeat: ulang(p) }, mulai);
      }
      if (svg._def.wajah) {   // kedip acak tiap 2,2–4,8 dtk, kadang kedip ganda
        const kedip = [];
        for (let t = mulai + 0.6 + acak() * 1.5; t < mulai + durasi; t += 2.2 + acak() * 2.6) { kedip.push(t); if (acak() < 0.2) kedip.push(t + 0.25); }
        Karakter.kedip(tl, svg, kedip);
      }
    },

    /**
     * Mulut mengikuti BUNYI HURUF (viseme: mbp, a, ei, ou, fv, sedang) setiap kata di transkrip,
     * plus anggukan kecil pada kata yang ditekan (kata panjang, akhir kalimat ?/!, atau opsi.tekan).
     * Tanpa TRANSKRIP → jatuh ke bicara().  opsi: { tekan: ['miliar', ...], angguk = true, viseme = true }
     */
    bicaraTranskrip(tl, svg, dari, sampai, opsi = {}) {
      const T = window.TRANSKRIP;
      if (!T || !T.kata) return Karakter.bicara(tl, svg, dari, sampai - dari);
      const kata = T.kata.filter((w) => w.mulai >= dari - 0.01 && w.mulai < sampai);
      if (!kata.length) return;
      catat(svg, kata[0].mulai);
      const tekan = (opsi.tekan || []).map((s) => s.toLowerCase());
      const kh = svg.querySelector('.k-kepala-hidup');
      let anggukTerakhir = -9;
      kata.forEach((w, i) => {
        const d = Math.max(0.06, w.selesai - w.mulai);
        if (opsi.viseme === false) {
          const n = sukuKata(w.teks), langkah = d / n;
          for (let s = 0; s < n; s++) {
            Karakter.mulutPada(tl, svg, 'a', w.mulai + s * langkah);
            if (langkah > 0.1) Karakter.mulutPada(tl, svg, 'tutup', w.mulai + s * langkah + langkah * 0.62);
          }
        } else {
          // petakan huruf ke viseme; pangkas 'sedang' dulu bila kata cepat agar tidak berkedip > ~15fps
          let seqV = urutanViseme(w.teks);
          const maks = Math.max(1, Math.floor(d / 0.065));
          if (seqV.length > maks) {
            const tanpaSedang = seqV.filter((x) => x.v !== 'sedang');
            if (tanpaSedang.length) seqV = tanpaSedang;
          }
          if (seqV.length > maks) {
            const saring = [];
            for (let k = 0; k < maks; k++) saring.push(seqV[Math.floor((k * seqV.length) / maks)]);
            seqV = saring;
          }
          const totalBobot = seqV.reduce((a, b) => a + b.bobot, 0) || 1;
          let pos = w.mulai;
          seqV.forEach((item) => {
            Karakter.mulutPada(tl, svg, item.v, pos);
            pos += (d * item.bobot) / totalBobot;
          });
        }
        const berikut = kata[i + 1];
        if (!berikut || berikut.mulai - w.selesai > 0.09) Karakter.mulutPada(tl, svg, 'tutup', w.selesai);
        const bersih = w.teks.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
        const ditekan = tekan.includes(bersih) || /[!?]$/.test(w.teks) || d > 0.55;
        if (kh && opsi.angguk !== false && ditekan && w.mulai - anggukTerakhir > 0.7) {
          anggukTerakhir = w.mulai;
          tl.to(kh, { y: 5, duration: 0.12, ease: 'power2.out' }, w.mulai).to(kh, { y: 0, duration: 0.28, ease: 'power2.inOut' }, w.mulai + 0.12);
        }
      });
      Karakter.mulutPada(tl, svg, 'tutup', kata[kata.length - 1].selesai);
    },

    // ---------- gestur kepala ----------
    angguk(tl, svg, t, kali = 2) {
      const kp = bagian(svg, '.k-kepala'), wj = bagian(svg, '.k-wajah'); if (!kp) return; catat(svg, t);
      for (let i = 0; i < kali; i++) {
        tl.to(kp, { y: 7, duration: 0.13, ease: 'power2.out' }, t + i * 0.3).to(kp, { y: 0, duration: 0.17, ease: 'power2.inOut' }, t + i * 0.3 + 0.13);
        if (wj) tl.to(wj, { y: 4, duration: 0.13 }, t + i * 0.3).to(wj, { y: 0, duration: 0.17 }, t + i * 0.3 + 0.13);
      }
    },
    geleng(tl, svg, t, kali = 2) {
      const kp = bagian(svg, '.k-kepala'), wj = bagian(svg, '.k-wajah'); if (!kp) return; catat(svg, t);
      const d = 0.15;
      for (let i = 0; i < kali * 2; i++) {
        const s = i % 2 ? 1 : -1;
        tl.to(kp, { rotation: 4 * s, duration: d, ease: 'sine.inOut' }, t + i * d);
        if (wj) tl.to(wj, { x: 9 * s, duration: d, ease: 'sine.inOut' }, t + i * d);
      }
      tl.to(kp, { rotation: 0, duration: d }, t + kali * 2 * d);
      if (wj) tl.to(wj, { x: 0, duration: d }, t + kali * 2 * d);
    },
    /** Arah pandang (layar): 'kiri' | 'kanan' | 'atas' | 'bawah' | 'depan'. Ditahan sampai dipanggil lagi. */
    lihat(tl, svg, t, arah = 'depan') {
      const kp = bagian(svg, '.k-kepala'), wj = bagian(svg, '.k-wajah'); if (!wj) return; catat(svg, t);
      const s = lokal(svg, arah), y = arah === 'atas' ? -9 : arah === 'bawah' ? 7 : 0;
      tl.to(wj, { x: 11 * s, y, duration: 0.3, ease: 'power2.inOut' }, t);
      if (kp) tl.to(kp, { rotation: 4 * s, duration: 0.35, ease: 'power2.inOut' }, t);
    },
    /** Kepala miring (penasaran/bingung). sudut 0 = kembali tegak. Ditahan. */
    miring(tl, svg, t, sudut = 9) {
      const kp = bagian(svg, '.k-kepala'); if (!kp) return; catat(svg, t);
      tl.to(kp, { rotation: sudut, duration: 0.4, ease: 'back.out(1.4)' }, t);
    },

    // ---------- gestur badan & tangan (opsi.kembali = pose setelah selesai, default 'diam') ----------
    /** Condong ke arah layar 'kiri'|'kanan' (mendekat/menyimak). 'tegak' = kembali. Ditahan. */
    condong(tl, svg, t, arah = 'kanan', sudut = 5) {
      const b = bagian(svg, '.k-badan'); if (!b) return; catat(svg, t);
      tl.to(b, { rotation: arah === 'tegak' ? 0 : sudut * lokal(svg, arah), duration: 0.45, ease: 'power2.inOut' }, t);
    },
    /** Garuk kepala (bingung). */
    garukKepala(tl, svg, t, durasi = 1.4, opsi = {}) {
      const ka = bagian(svg, '.k-tangan-kanan'); if (!ka) return; catat(svg, t);
      const naik = manusiaKah(svg) ? { rotation: -138 } : { x: -14, y: -52, rotation: -70 };
      tl.to(ka, { ...naik, duration: 0.3, ease: 'back.out(1.6)' }, t);
      const n = Math.max(2, Math.floor((durasi - 0.6) / 0.14));
      tl.to(ka, { rotation: `+=${manusiaKah(svg) ? 9 : 12}`, duration: 0.07, yoyo: true, repeat: n - 1, ease: 'sine.inOut' }, t + 0.3);
      Karakter.miring(tl, svg, t + 0.1, -7);
      if (opsi.ekspresi !== false && svg._def.wajah) Karakter.ekspresiPada(tl, svg, opsi.ekspresi || 'bingung', t);
      Karakter.pose(svg, opsi.kembali || 'diam', tl, t + durasi - 0.3);
      Karakter.miring(tl, svg, t + durasi - 0.3, 0);
    },
    /** Tepuk jidat (aduh / kesal pada diri sendiri). */
    tepukJidat(tl, svg, t, durasi = 1.2, opsi = {}) {
      const ka = bagian(svg, '.k-tangan-kanan'), kp = bagian(svg, '.k-kepala'); if (!ka) return; catat(svg, t);
      tl.to(ka, { ...(manusiaKah(svg) ? { rotation: -150 } : { x: -30, y: -60, rotation: -80 }), duration: 0.16, ease: 'power3.in' }, t);
      if (kp) tl.to(kp, { y: 6, rotation: -4, duration: 0.1, ease: 'power2.out' }, t + 0.16).to(kp, { y: 0, rotation: 0, duration: 0.4 }, t + durasi - 0.4);
      if (opsi.ekspresi !== false && svg._def.wajah) Karakter.ekspresiPada(tl, svg, opsi.ekspresi || 'kesal', t + 0.16);
      Karakter.pose(svg, opsi.kembali || 'diam', tl, t + durasi - 0.35);
    },
    /** Angkat bahu ("entahlah", "ya begitulah"). */
    angkatBahu(tl, svg, t, opsi = {}) {
      const ki = bagian(svg, '.k-tangan-kiri'), ka = bagian(svg, '.k-tangan-kanan'), kp = bagian(svg, '.k-kepala'); if (!ki) return; catat(svg, t);
      const m = manusiaKah(svg), sp = svg._samping;
      tl.to(ki, { ...(m ? { rotation: sp ? -36 : 48 } : { x: sp ? 6 : -6, y: -20, rotation: sp ? -32 : 40 }), duration: 0.25, ease: 'back.out(2)' }, t)
        .to(ka, { ...(m ? { rotation: -48 } : { x: 6, y: -20, rotation: -40 }), duration: 0.25, ease: 'back.out(2)' }, t);
      if (kp) tl.to(kp, { y: 7, rotation: 5, duration: 0.25 }, t).to(kp, { y: 0, rotation: 0, duration: 0.3 }, t + 0.85);
      Karakter.pose(svg, opsi.kembali || 'diam', tl, t + 0.85);
    },
    /** Ketukan tegas (menekankan kata penting saat menjelaskan): tangan kanan menghentak + kepala mengangguk kecil. */
    tegas(tl, svg, t) {
      const ka = bagian(svg, '.k-tangan-kanan'), kh = bagian(svg, '.k-kepala-hidup'); catat(svg, t);
      if (ka) tl.to(ka, { rotation: `-=${manusiaKah(svg) ? 26 : 20}`, duration: 0.12, ease: 'power2.out', yoyo: true, repeat: 1 }, t);
      if (kh) tl.to(kh, { y: 5, duration: 0.1, yoyo: true, repeat: 1, ease: 'power2.out' }, t);
    },
    /** Kaget: badan mengerut, meloncat kecil, tangan terbuka, wajah kaget. */
    kaget(tl, svg, t, opsi = {}) {
      catat(svg, t);
      const h = tinggiPx(svg), a = svg._arah || 1;
      gsap.set(svg, { transformOrigin: '50% 100%' });
      tl.to(svg, { scaleY: 0.9, scaleX: 1.06 * a, duration: 0.08, ease: 'power2.out' }, t)
        .to(svg, { y: -h * 0.07, scaleY: 1.06, scaleX: 0.96 * a, duration: 0.16, ease: 'power3.out' }, t + 0.08)
        .to(svg, { y: 0, scaleY: 1, scaleX: a, duration: 0.3, ease: 'bounce.out' }, t + 0.24);
      if (svg._def.wajah && opsi.ekspresi !== false) Karakter.ekspresiPada(tl, svg, opsi.ekspresi || 'kaget', t);
      Karakter.pose(svg, manusiaKah(svg) ? 'sorak' : 'panik', tl, t + 0.05, 0.18);
      Karakter.pose(svg, opsi.kembali || 'diam', tl, t + (opsi.tahan || 0.9));
    },
    /** Lompat gembira (berhasil, "aha!"). kali = jumlah lompatan. */
    lompat(tl, svg, t, kali = 2, opsi = {}) {
      catat(svg, t);
      const h = tinggiPx(svg), a = svg._arah || 1;
      gsap.set(svg, { transformOrigin: '50% 100%' });
      Karakter.pose(svg, 'sorak', tl, t, 0.2);
      for (let i = 0; i < kali; i++) {
        const s = t + i * 0.5;
        tl.to(svg, { scaleY: 0.9, scaleX: 1.05 * a, duration: 0.08 }, s)
          .to(svg, { y: -h * 0.12, scaleY: 1.05, scaleX: 0.97 * a, duration: 0.2, ease: 'power2.out' }, s + 0.08)
          .to(svg, { y: 0, scaleY: 1, scaleX: a, duration: 0.2, ease: 'power2.in' }, s + 0.28);
      }
      if (svg._def.wajah && opsi.ekspresi !== false) Karakter.ekspresiPada(tl, svg, opsi.ekspresi || 'senang', t);
      Karakter.pose(svg, opsi.kembali || 'diam', tl, t + kali * 0.5 + 0.1);
    },
    /** Gemetar (takut, dingin, panik). */
    gemetar(tl, svg, t, durasi = 1) {
      const hd = bagian(svg, '.k-hidup'); if (!hd) return; catat(svg, t);
      tl.to(hd, { x: 2.5, duration: 0.04, yoyo: true, repeat: Math.floor(durasi / 0.04), ease: 'none' }, t).set(hd, { x: 0 }, t + durasi);
    },
    /**
     * Jalan dari posisi x ke posisi x lain (px dunia, relatif terhadap tempat pasang), dengan
     * badan naik-turun tiap langkah dan tangan berayun. Untuk masuk/keluar layar: dari/ke di luar set.
     * opsi: { dari = posisi sekarang, ke, durasi = 1.2, langkah = 0.26 }
     */
    jalan(tl, svg, t, opsi = {}) {
      catat(svg, t);
      const dari = opsi.dari ?? svg._x, ke = opsi.ke ?? 0, durasi = opsi.durasi || 1.2, lk = opsi.langkah || 0.26;
      const hd = bagian(svg, '.k-hidup'), ki = bagian(svg, '.k-tangan-kiri'), ka = bagian(svg, '.k-tangan-kanan');
      const kki = bagian(svg, '.k-kaki-kiri'), kka = bagian(svg, '.k-kaki-kanan');
      const n = Math.max(2, Math.round(durasi / lk)), naik = manusiaKah(svg) ? 7 : 9, ayun = manusiaKah(svg) ? (svg._samping ? 26 : 18) : 14;
      // tampak samping: otomatis hadap ke arah tujuan jalan
      if (svg._samping && ke !== dari) {
        const arahBaru = ke < dari ? -1 : 1;
        if (arahBaru !== svg._arah) {
          tl.set(svg, { scaleX: arahBaru }, t);
          svg._arah = arahBaru;
        }
      }
      tl.fromTo(svg, { x: dari }, { x: ke, duration: durasi, ease: 'power1.inOut', immediateRender: false }, t);
      if (hd) tl.to(hd, { y: -naik, duration: lk / 2, yoyo: true, repeat: n * 2 - 1, ease: 'sine.inOut' }, t);
      if (ki && ka) for (let i = 0; i < n; i++) {
        const s = i % 2 ? 1 : -1;
        const arahKa = svg._samping ? -s : s;                          // samping: tangan depan & belakang berlawanan
        tl.to(ki, { rotation: ayun * s, duration: lk, ease: 'sine.inOut' }, t + i * lk)
          .to(ka, { rotation: ayun * arahKa, duration: lk, ease: 'sine.inOut' }, t + i * lk);
      }
      if (svg._samping && kki && kka) {
        const ayunKaki = manusiaKah(svg) ? 22 : 18;
        for (let i = 0; i < n; i++) {
          const s = i % 2 ? 1 : -1;
          tl.to(kki, { rotation: -ayunKaki * s, duration: lk, ease: 'sine.inOut' }, t + i * lk)
            .to(kka, { rotation: ayunKaki * s, duration: lk, ease: 'sine.inOut' }, t + i * lk);
        }
        tl.to(kki, { rotation: 0, duration: 0.2 }, t + durasi - 0.1).to(kka, { rotation: 0, duration: 0.2 }, t + durasi - 0.1);
      }
      Karakter.pose(svg, opsi.kembali || 'diam', tl, t + durasi - 0.1, 0.25);
      svg._x = ke;
    },

    // ---------- peragaan: tokoh MELAKUKAN isi narasi, bukan menjelaskannya ----------
    /**
     * Pasang benda di tangan (ikut bergerak bersama lengan). nama: kunci, cangkir, kertas, buku, hp,
     * sapu, selang — atau string SVG sendiri (titik genggam di 0,0, +y searah lengan).
     * opsi: { tangan: 'kanan'|'kiri', skala, putar, dx, dy }. Mengembalikan <g> benda.
     */
    pegang(svg, nama, opsi = {}) {
      const sisi = opsi.tangan || 'kanan';
      const tangan = svg.querySelector('.k-tangan-' + sisi); if (!tangan) return null;
      const NS = 'http://www.w3.org/2000/svg';
      const [x, y] = titikGenggam(svg, sisi);
      const s = (manusiaKah(svg) ? 1 : 0.8) * (opsi.skala || 1);
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'k-benda');
      g.setAttribute('transform', `translate(${x + (opsi.dx || 0)} ${y + (opsi.dy || 0)}) scale(${s})`);
      const putar = document.createElementNS(NS, 'g');
      putar.setAttribute('class', 'k-benda-putar');
      if (opsi.putar) putar.setAttribute('transform', `rotate(${opsi.putar})`);
      putar.innerHTML = BENDA_TANGAN[nama] ? BENDA_TANGAN[nama]() : nama;
      g.appendChild(putar);
      // benda di belakang kepalan, supaya terlihat digenggam
      const kepalan = tangan.querySelector('circle') || tangan.lastElementChild;
      tangan.insertBefore(g, kepalan);
      return g;
    },
    /** Benda muncul di tangan pada detik t (nama false = lepaskan semua benda di tangan itu). opsi.sampai = lepas. */
    pegangPada(tl, svg, nama, t, opsi = {}) {
      const sisi = opsi.tangan || 'kanan';
      const tangan = svg.querySelector('.k-tangan-' + sisi); if (!tangan) return null;
      catat(svg, t);
      tangan.querySelectorAll('.k-benda').forEach((b) => tl.set(b, { autoAlpha: 0 }, t));
      if (!nama) return null;
      const g = Karakter.pegang(svg, nama, opsi);
      gsap.set(g, { autoAlpha: 0 });
      tl.set(g, { autoAlpha: 1 }, t);
      if (opsi.sampai != null) tl.set(g, { autoAlpha: 0 }, opsi.sampai);
      return g;
    },
    /** Menguap: mata terpejam, mulut terbuka lebar, kepala mendongak, kedua tangan meregang. Sesudahnya ngantuk. */
    menguap(tl, svg, t, durasi = 1.4, opsi = {}) {
      catat(svg, t);
      const kp = bagian(svg, '.k-kepala');
      if (svg._def.wajah) {
        Karakter.ekspresiPada(tl, svg, 'nguap', t);
        Karakter.mulutPada(tl, svg, 'tutup', t);          // mulut "diam" ekspresi nguap = menganga lebar
        Karakter.ekspresiPada(tl, svg, opsi.kembali || 'ngantuk', t + durasi - 0.15);
      } else {
        // hewan/benda tanpa sistem wajah (anjing): .k-mulut-nguap muncul, .k-mulut-diam & .k-mata-buka sembunyi
        const buka = bagian(svg, '.k-mulut-nguap'), diam = bagian(svg, '.k-mulut-diam');
        const mb = bagian(svg, '.k-mata-buka'), mp = bagian(svg, '.k-mata-pejam'), akhir = t + durasi - 0.1;
        if (buka) {
          tl.set(buka, { display: 'inline' }, t);
          tl.fromTo(buka, { scaleY: 0.15 }, { scaleY: 1, duration: 0.35, ease: 'back.out(1.6)', immediateRender: false }, t + 0.03);
          tl.to(buka, { scaleY: 0.15, duration: 0.25, ease: 'power2.in' }, akhir - 0.25);
          tl.set(buka, { display: 'none' }, akhir);
        }
        if (diam) tl.set(diam, { display: 'none' }, t).set(diam, { display: 'inline' }, akhir);
        if (mb && mp) tl.set(mb, { display: 'none' }, t).set(mp, { display: 'inline' }, t).set(mb, { display: 'inline' }, akhir).set(mp, { display: 'none' }, akhir);
      }
      if (kp) tl.to(kp, { y: -2, rotation: -6 * (svg._arah || 1), duration: 0.4, ease: 'sine.out' }, t).to(kp, { y: 0, rotation: 0, duration: 0.4, ease: 'sine.inOut' }, t + durasi - 0.4);
      if (opsi.tangan !== false) {
        Karakter.pose(svg, manusiaKah(svg) ? 'sorak' : 'panik', tl, t + 0.1, 0.45);
        Karakter.pose(svg, 'diam', tl, t + durasi - 0.35, 0.35);
      }
    },
    /**
     * Tertidur: mata terpejam, kepala terkulai, badan melorot, "Z" melayang selama durasi.
     * opsi: { tahan: true } = tetap tidur sampai Karakter.bangun; { zzz: false } = tanpa huruf Z.
     */
    tertidur(tl, svg, t, durasi = 2.5, opsi = {}) {
      catat(svg, t); catat(svg, t + durasi);
      const kp = bagian(svg, '.k-kepala'), b = bagian(svg, '.k-badan');
      if (svg._def.wajah) Karakter.ekspresiPada(tl, svg, 'tidur', t);
      if (kp) tl.to(kp, { y: 8, rotation: 7 * (svg._arah || 1), duration: 0.6, ease: 'power2.inOut' }, t);
      if (b) tl.to(b, { scaleY: 0.97, duration: 0.6, ease: 'power2.inOut' }, t);
      if (opsi.zzz !== false) {
        const NS = 'http://www.w3.org/2000/svg', vb = svg.viewBox.baseVal;
        const g = document.createElementNS(NS, 'g');
        g.setAttribute('class', 'k-zzz');
        const zx = vb.width * 0.78, zy = vb.height * (manusiaKah(svg) ? 0.08 : 0.15), u = vb.height / 400;
        g.innerHTML = [0, 1, 2].map((i) => `<text x="${zx + i * 22 * u}" y="${zy - i * 26 * u}" font-family="var(--font, 'Plus Jakarta Sans', sans-serif)" font-weight="800" font-size="${(30 + i * 8) * u}" fill="#fff" stroke="#1B2240" stroke-width="${5 * u}" paint-order="stroke">Z</text>`).join('');
        svg.appendChild(g);
        const z = g.querySelectorAll('text');
        gsap.set(z, { autoAlpha: 0 });
        const putaran = Math.max(1, Math.floor(durasi / 1.2));
        z.forEach((el, i) => tl.fromTo(el, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: -14, duration: 0.6, yoyo: true, repeat: putaran * 2 - 1, ease: 'sine.inOut' }, t + 0.3 + i * 0.25));
        tl.set(z, { autoAlpha: 0 }, t + durasi);
      }
      if (!opsi.tahan) Karakter.bangun(tl, svg, t + durasi, { ekspresi: opsi.kembali || 'ngantuk' });
    },
    /** Bangun dari tidur: kepala tegak, badan normal, ekspresi (default kaget). */
    bangun(tl, svg, t, opsi = {}) {
      catat(svg, t);
      const kp = bagian(svg, '.k-kepala'), b = bagian(svg, '.k-badan');
      if (kp) tl.to(kp, { y: 0, rotation: 0, duration: 0.25, ease: 'back.out(2)' }, t);
      if (b) tl.to(b, { scaleY: 1, duration: 0.25 }, t);
      svg.querySelectorAll('.k-zzz text').forEach((z) => tl.set(z, { autoAlpha: 0 }, t));
      if (svg._def.wajah) Karakter.ekspresiPada(tl, svg, opsi.ekspresi || 'kaget', t);
    },
    /** Menyapu: lengan kanan (dengan sapu) berayun kiri-kanan, badan ikut condong. Pasang sapu dulu (pegangPada). */
    sapu(tl, svg, t, durasi = 2, opsi = {}) {
      catat(svg, t);
      const ka = bagian(svg, '.k-tangan-kanan'), hd = bagian(svg, '.k-hidup'); if (!ka) return;
      const m = manusiaKah(svg), a = m ? 24 : 20, p = 0.36, n = Math.max(2, Math.floor(durasi / p));
      for (let i = 0; i < n; i++) {
        const s = i % 2 ? 1 : -1;
        tl.to(ka, { rotation: a * s, x: 0, y: 0, duration: p, ease: 'sine.inOut' }, t + i * p);
        if (hd) tl.to(hd, { rotation: 2 * s, duration: p, ease: 'sine.inOut' }, t + i * p);
        catat(svg, t + i * p);
      }
      tl.to(ka, { rotation: 0, duration: 0.25 }, t + n * p);
      if (hd) tl.to(hd, { rotation: 0, duration: 0.25 }, t + n * p);
    },
    /** Kerja/mengetik: kedua tangan naik-turun cepat bergantian, kepala sedikit mengangguk. */
    kerja(tl, svg, t, durasi = 1.6) {
      catat(svg, t);
      const ki = bagian(svg, '.k-tangan-kiri'), ka = bagian(svg, '.k-tangan-kanan'), kh = bagian(svg, '.k-kepala-hidup'); if (!ki || !ka) return;
      const m = manusiaKah(svg), p = 0.11, n = Math.max(4, Math.floor(durasi / p));
      const dasarKi = m ? (svg._samping ? -56 : -32) : 0, dasarKa = m ? (svg._samping ? -44 : 32) : 0;
      for (let i = 0; i < n; i++) {
        const s = i % 2 ? 1 : -1;
        tl.to(ki, { rotation: dasarKi + 7 * s, y: m ? 0 : -6 * s, duration: p, ease: 'sine.inOut' }, t + i * p)
          .to(ka, { rotation: dasarKa - 7 * s, y: m ? 0 : 6 * s, duration: p, ease: 'sine.inOut' }, t + i * p);
      }
      if (kh) tl.to(kh, { y: 3, duration: 0.2, yoyo: true, repeat: Math.floor(durasi / 0.4), ease: 'sine.inOut' }, t);
      Karakter.pose(svg, 'diam', tl, t + n * p, 0.25);
    },
    /** Minum dari benda di tangan kanan (cangkir): tangan ke mulut, benda dimiringkan, kepala mendongak. */
    minum(tl, svg, t, durasi = 1.2) {
      catat(svg, t);
      const ka = bagian(svg, '.k-tangan-kanan'), kp = bagian(svg, '.k-kepala'); if (!ka) return;
      const m = manusiaKah(svg), sp = svg._samping;
      const naik = m ? { rotation: sp ? -150 : -142 } : { x: -40, y: -50, rotation: -95 };
      tl.to(ka, { ...naik, duration: 0.35, ease: 'power2.out' }, t);
      ka.querySelectorAll('.k-benda-putar').forEach((b) => tl.to(b, { rotation: m ? (sp ? 120 : 112) : 60, svgOrigin: '0 0', duration: 0.35, ease: 'power2.out' }, t).to(b, { rotation: 0, svgOrigin: '0 0', duration: 0.3 }, t + durasi - 0.3));
      if (kp) tl.to(kp, { rotation: -4 * (svg._arah || 1), y: -3, duration: 0.35 }, t).to(kp, { rotation: 0, y: 0, duration: 0.3 }, t + durasi - 0.3);
      Karakter.pose(svg, 'diam', tl, t + durasi - 0.3, 0.3);
    },

    /**
     * Akting dari daftar ketukan narasi — cara utama menyinkronkan tokoh dengan ucapan.
     *   Karakter.akting(tl, bima, [
     *     { frasa: 'joki skripsi',   aksi: 'tunjuk', ekspresi: 'kaget' },
     *     { frasa: 'seharga rumah',  aksi: 'kaget' },
     *     { frasa: 'kenapa',         aksi: 'garukKepala' },
     *     { frasa: 'ternyata',       aksi: 'lihat:kanan', geser: -0.2 },
     *     { t: 12.4,                 aksi: 'angguk' },
     *   ]);
     * aksi: nama gestur (angguk, geleng, lihat:arah, miring, condong:arah, garukKepala, tepukJidat,
     *       angkatBahu, tegas, kaget, lompat, gemetar, lambai) atau nama pose (tunjuk, sorak, panik,
     *       pegang, pinggang, tunjukAtas, diam). Waktu dari waktu(frasa) (+ geser), atau t langsung.
     */
    akting(tl, svg, daftar) {
      daftar.forEach((b) => {
        const t = (b.t ?? (typeof window.waktu === 'function' ? window.waktu(b.frasa, b.cadangan ?? 0, b.ke ?? 1) : (b.cadangan ?? 0))) + (b.geser || 0);
        if (b.ekspresi) Karakter.ekspresiPada(tl, svg, b.ekspresi, t);
        if (b.benda !== undefined) Karakter.pegangPada(tl, svg, b.benda, t, b);   // benda dulu, supaya gestur (minum) ikut menggerakkannya
        if (!b.aksi) return;
        const [nama, arg] = b.aksi.split(':');
        const G = {
          angguk: () => Karakter.angguk(tl, svg, t, Number(arg) || 2),
          geleng: () => Karakter.geleng(tl, svg, t, Number(arg) || 2),
          lihat: () => Karakter.lihat(tl, svg, t, arg || 'depan'),
          miring: () => Karakter.miring(tl, svg, t, arg !== undefined ? Number(arg) : 9),
          condong: () => Karakter.condong(tl, svg, t, arg || 'kanan'),
          garukKepala: () => Karakter.garukKepala(tl, svg, t, b.durasi || 1.4, b),
          tepukJidat: () => Karakter.tepukJidat(tl, svg, t, b.durasi || 1.2, b),
          angkatBahu: () => Karakter.angkatBahu(tl, svg, t, b),
          tegas: () => Karakter.tegas(tl, svg, t),
          kaget: () => Karakter.kaget(tl, svg, t, b.ekspresi ? { ...b, ekspresi: false } : b),
          lompat: () => Karakter.lompat(tl, svg, t, Number(arg) || 2, b.ekspresi ? { ...b, ekspresi: false } : b),
          gemetar: () => Karakter.gemetar(tl, svg, t, b.durasi || 1),
          lambai: () => Karakter.lambai(tl, svg, t, b.durasi || 1.2),
          menguap: () => Karakter.menguap(tl, svg, t, b.durasi || 1.4, b),
          tertidur: () => Karakter.tertidur(tl, svg, t, b.durasi || 2.5, b),
          bangun: () => Karakter.bangun(tl, svg, t, b),
          sapu: () => Karakter.sapu(tl, svg, t, b.durasi || 2, b),
          kerja: () => Karakter.kerja(tl, svg, t, b.durasi || 1.6),
          minum: () => Karakter.minum(tl, svg, t, b.durasi || 1.2),
        };
        if (G[nama]) G[nama](); else Karakter.pose(svg, nama, tl, t);
      });
    },

    /**
     * Cek akting (jalankan di konsol atau ?debug=1): tokoh tanpa hidup(), dan jeda > batas detik
     * tanpa gestur/ekspresi/bicara. Mengembalikan daftar masalah (kosong = lolos).
     */
    laporAkting(durasi, batas = 6) {
      const masalah = [];
      Karakter.semua.forEach((svg) => {
        if (!svg.isConnected) return;
        const nama = svg._nama + (svg.closest('[id]') ? ' @' + svg.closest('[id]').id : '');
        if (!svg._hidup) masalah.push(`${nama}: belum diberi Karakter.hidup()`);
        if (['orang', 'bebek'].includes(svg._nama)) return;
        // _rentang = [mulai, selesai] tokoh tampil (diisi sutradara.js); tanpa itu: seluruh video
        const [r0, r1] = svg._rentang || [0, durasi ?? (window.__durasi || Math.max(0, ...svg._aksi))];
        const t = svg._aksi.filter((x) => x >= r0 && x <= r1).sort((a, b) => a - b);
        if (!t.length) { masalah.push(`${nama}: tidak punya gestur sama sekali`); return; }
        [r0, ...t, r1].reduce((a, b) => { if (b - a > batas) masalah.push(`${nama}: ${a.toFixed(1)}–${b.toFixed(1)} dtk tanpa gestur`); return b; });
      });
      return masalah;
    },
  };

  window.Karakter = Karakter;
})();
