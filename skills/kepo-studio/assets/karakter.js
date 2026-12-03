/*
 * karakter.js — pemeran tetap skill kepo-studio (MIT)  ·  v2 (proporsi chibi, shading lembut)
 *
 * Pemakaian (muat GSAP lebih dulu):
 *   const kepo = Karakter.pasang('#tempat', 'kepo', { tinggi: 420, ekspresi: 'senang' });
 *   const bima = Karakter.pasang('#tempat2', 'bima', { tinggi: 600, belakang: true }); // tampak belakang (over-the-shoulder)
 *   Karakter.ekspresi(kepo, 'kaget');                 // ganti wajah seketika
 *   Karakter.ekspresiPada(tl, kepo, 'aha', 5.0);       // ganti ekspresi di detik t (timeline GSAP)
 *   Karakter.bicara(tl, kepo, 2.1, 1.8);               // mulut bergerak 2.1–3.9 dtk
 *   Karakter.kedip(tl, kepo, [1.2, 4.6]);
 *   Karakter.lambai(tl, kepo, 1.0, 1.4);
 *   Karakter.napas(tl, kepo, DURASI);
 *
 * Pemeran: 'kepo' (maskot), 'bima' (si penanya), 'kirana' (si ahli), 'bebek' (running gag),
 *          'orang' (figur polos untuk kerumunan/infografis; opsi pose: 'diam' | 'angkat')
 * Ekspresi: senang, datar, kaget, bingung, sedih, aha, kesal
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

  // ---------- wajah ----------
  function wajah(ekspresi, o) {
    const { cx, cy, s, jarak, besar } = o;
    const t = TINTA;
    const kx = cx - jarak / 2, kn = cx + jarak / 2;
    const my = cy + (besar ? 36 : 32) * s;
    let mata = '', alis = '', tutup = '', buka = '';

    const rx = (besar ? 19 : 8.5) * s, ry = (besar ? 23 : 12.5) * s;
    const bulat = (x, k = 1, dy = 0) => besar
      ? `<ellipse cx="${x}" cy="${cy}" rx="${rx * k}" ry="${ry * k}" fill="#fff"/>
         <ellipse cx="${x + 2 * s}" cy="${cy + 3 * s + dy}" rx="${9.5 * s * (k > 1 ? 0.75 : 1)}" ry="${11 * s * (k > 1 ? 0.75 : 1)}" fill="${t}"/>
         <circle cx="${x - 2 * s}" cy="${cy - 4 * s + dy}" r="${3.6 * s}" fill="#fff"/>`
      : `<ellipse cx="${x}" cy="${cy + dy}" rx="${rx * k}" ry="${ry * k}" fill="${t}"/>
         <circle cx="${x - 2.6 * s}" cy="${cy - 4.6 * s + dy}" r="${3.3 * s}" fill="#fff"/>
         <circle cx="${x + 2.4 * s}" cy="${cy + 4.5 * s + dy}" r="${1.4 * s}" fill="#fff" opacity=".7"/>`;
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
    const lm = (besar ? 18 : 10) * s;
    const mulutBuka = (h) => `<path d="M${cx - lm} ${my - 2 * s} Q${cx} ${my - 5 * s} ${cx + lm} ${my - 2 * s} Q${cx + lm * 0.85} ${my + h * s} ${cx} ${my + h * s} Q${cx - lm * 0.85} ${my + h * s} ${cx - lm} ${my - 2 * s}Z" fill="${t}"/>
      <ellipse cx="${cx}" cy="${my + h * 0.64 * s}" rx="${lm * 0.48}" ry="${h * 0.2 * s}" fill="#E8707E"/>`;
    const senyum = (w = 1) => `<path d="M${cx - lm * w} ${my - 2 * s} Q${cx} ${my + 9 * s * w} ${cx + lm * w} ${my - 2 * s}" stroke="${t}" stroke-width="${4.2 * s}" fill="none" stroke-linecap="round"/>`;

    switch (ekspresi) {
      case 'kaget':
        mata = bulat(kx, 1.18) + bulat(kn, 1.18);
        alis = alisSatu(kx, true, 9 * s, -2 * s) + alisSatu(kn, false, 9 * s, -2 * s);
        tutup = `<ellipse cx="${cx}" cy="${my + 3 * s}" rx="${6 * s}" ry="${8 * s}" fill="${t}"/>`;
        buka = `<ellipse cx="${cx}" cy="${my + 4 * s}" rx="${8 * s}" ry="${11 * s}" fill="${t}"/>`;
        break;
      case 'bingung':
        mata = bulat(kx) + bulat(kn, 0.9);
        alis = alisSatu(kx, true, 7 * s, -4 * s) + alisSatu(kn, false, -1 * s, 3 * s);
        tutup = `<path d="M${cx - lm} ${my + 2 * s} Q${cx - lm / 2} ${my - 5 * s} ${cx} ${my + 2 * s} T${cx + lm} ${my + 2 * s}" stroke="${t}" stroke-width="${4.2 * s}" fill="none" stroke-linecap="round"/>`;
        buka = mulutBuka(9);
        break;
      case 'sedih':
        mata = sayu(kx, true) + sayu(kn, false);
        alis = alisSatu(kx, true, 2 * s, -6 * s) + alisSatu(kn, false, 2 * s, -6 * s);
        tutup = `<path d="M${cx - lm * 0.8} ${my + 6 * s} Q${cx} ${my - 4 * s} ${cx + lm * 0.8} ${my + 6 * s}" stroke="${t}" stroke-width="${4.2 * s}" fill="none" stroke-linecap="round"/>`;
        buka = mulutBuka(8);
        break;
      case 'kesal':
        mata = bulat(kx, 0.92, 1 * s) + bulat(kn, 0.92, 1 * s);
        alis = alisSatu(kx, true, -1 * s, 7 * s) + alisSatu(kn, false, -1 * s, 7 * s);
        tutup = `<path d="M${cx - lm * 0.7} ${my + 2 * s} L${cx + lm * 0.7} ${my + 2 * s}" stroke="${t}" stroke-width="${4.2 * s}" stroke-linecap="round"/>`;
        buka = mulutBuka(8);
        break;
      case 'aha':
        mata = lengkung(kx) + lengkung(kn);
        alis = alisSatu(kx, true, 10 * s, -1 * s) + alisSatu(kn, false, 10 * s, -1 * s);
        tutup = mulutBuka(16);
        buka = mulutBuka(20);
        break;
      case 'datar':
        mata = bulat(kx) + bulat(kn);
        tutup = besar ? `<path d="M${cx - lm * 0.5} ${my + 2 * s} L${cx + lm * 0.5} ${my + 2 * s}" stroke="${t}" stroke-width="${4.2 * s}" stroke-linecap="round"/>` : '';
        buka = mulutBuka(8);
        break;
      default: // senang
        mata = bulat(kx) + bulat(kn);
        tutup = senyum(besar ? 1 : 0.8);
        buka = mulutBuka(12);
    }
    const kel = (x) => `<rect x="${x - rx * 1.4}" y="${cy - ry * 1.4}" width="${rx * 2.8}" height="${ry * 2.8}" rx="${rx}" fill="var(--kulit)"/>
      <path d="M${x - rx * 1.1} ${cy + 1 * s} Q${x} ${cy + 6 * s} ${x + rx * 1.1} ${cy + 1 * s}" stroke="${t}" stroke-width="${3.8 * s}" fill="none" stroke-linecap="round"/>`;
    return `<g class="k-mata">${mata}</g><g class="k-alis">${alis}</g>
      <g class="k-mulut-tutup">${tutup}</g><g class="k-mulut-buka" style="display:none">${buka}</g>
      <g class="k-kelopak" style="display:none">${kel(kx)}${kel(kn)}</g>`;
  }

  // ---------- tubuh manusia chibi (viewBox 0 0 240 400; kepala squircle x24–216, y36–220) ----------
  const KEPALA = { x: 24, y: 36, w: 192, h: 184, rx: 80 };
  function manusia(w, id, v, belakang) {
    const kG = campur(w.kulit, 0.86), kT = campur(w.kulit, 1.08);
    const bG = campur(w.baju, 0.8), bT = campur(w.baju, 1.1);
    const rG = campur(w.rambut, 0.82), rT = campur(w.rambut, 1.14);
    const defs = `<defs>${gradV('kl' + id, kT, w.kulit)}${gradV('bj' + id, bT, bG)}${gradV('rb' + id, rT, w.rambut)}
      <linearGradient id="ks${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".6" stop-color="${kG}" stop-opacity="0"/><stop offset="1" stop-color="${kG}" stop-opacity=".55"/></linearGradient>
      <clipPath id="kp${id}"><rect x="${KEPALA.x}" y="${KEPALA.y}" width="${KEPALA.w}" height="${KEPALA.h}" rx="${KEPALA.rx}"/></clipPath></defs>`;
    const kaki = `
      <rect x="88" y="330" width="30" height="50" rx="13" fill="${w.celana}"/>
      <rect x="122" y="330" width="30" height="50" rx="13" fill="${campur(w.celana, 0.82)}"/>
      <rect x="80" y="370" width="42" height="20" rx="10" fill="${w.sepatu}"/>
      <rect x="118" y="370" width="42" height="20" rx="10" fill="${campur(w.sepatu, 0.85)}"/>`;
    const tangan = (sisi) => {
      const kiri = sisi === 'kiri', x = kiri ? 50 : 160, ox = kiri ? 70 : 170;
      return `<g class="k-tangan-${sisi}" data-o="${ox} 246"><rect x="${x}" y="236" width="30" height="88" rx="15" fill="${kiri ? w.baju : bG}"/>
        <circle cx="${x + 15}" cy="${322}" r="14" fill="${kiri ? w.kulit : kG}"/></g>`;
    };
    const torso = `<path d="M64 264 Q64 228 120 228 Q176 228 176 264 L182 338 Q120 352 58 338Z" fill="url(#bj${id})"/>
      <path d="M152 231 Q176 238 176 264 L182 338 Q166 343 150 345Z" fill="${bG}" opacity=".55"/>`;
    const leher = `<rect x="104" y="204" width="32" height="34" rx="10" fill="${kG}"/>
      <ellipse cx="120" cy="226" rx="30" ry="8" fill="${TINTA}" opacity=".12"/>`;
    const kepalaKulit = `<rect x="${KEPALA.x}" y="${KEPALA.y}" width="${KEPALA.w}" height="${KEPALA.h}" rx="${KEPALA.rx}" fill="url(#kl${id})"/>
      <rect x="${KEPALA.x}" y="${KEPALA.y}" width="${KEPALA.w}" height="${KEPALA.h}" rx="${KEPALA.rx}" fill="url(#ks${id})"/>`;
    const telinga = `<circle cx="27" cy="146" r="16" fill="${kG}"/><circle cx="213" cy="146" r="16" fill="${kG}"/>
      <circle cx="29" cy="146" r="7" fill="${campur(w.kulit, 0.75)}" opacity=".5"/><circle cx="211" cy="146" r="7" fill="${campur(w.kulit, 0.75)}" opacity=".5"/>`;
    const pipi = `<ellipse cx="66" cy="178" rx="13" ry="7" fill="${w.pipi}" opacity=".28"/><ellipse cx="174" cy="178" rx="13" ry="7" fill="${w.pipi}" opacity=".28"/>`;
    const bayang = `<ellipse cx="120" cy="390" rx="74" ry="9" fill="${TINTA}" opacity=".16"/>`;

    if (belakang) {
      return `${defs}${bayang}<g class="k-badan" data-o="120 388">${kaki}${tangan('kiri')}${tangan('kanan')}${torso}${v.bajuBelakang ? v.bajuBelakang(w, bG) : ''}${leher}
        <g class="k-kepala" data-o="120 220">${telinga}${kepalaKulit}${v.rambutBelakangPenuh(w, rG, rT, id)}</g></g>`;
    }
    return `${defs}${bayang}<g class="k-badan" data-o="120 388">${kaki}${tangan('kiri')}${torso}${v.baju(w, bG, bT)}${tangan('kanan')}${leher}
      <g class="k-kepala" data-o="120 220">${v.rambutBelakang(w, rG)}${telinga}${kepalaKulit}${pipi}<g class="k-wajah"></g>${v.rambutDepan(w, rG, rT, id)}</g></g>`;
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
      gambar(w, id) {
        const g = campur(w.badan, 0.78), t = campur(w.badan, 1.18);
        return `<defs>${gradV('kb' + id, t, campur(w.badan, 0.92))}
          <clipPath id="kc${id}"><rect x="24" y="44" width="152" height="156" rx="64"/></clipPath>
          <radialGradient id="kg${id}"><stop offset="0" stop-color="${w.lampu}" stop-opacity=".8"/><stop offset="1" stop-color="${w.lampu}" stop-opacity="0"/></radialGradient></defs>
        <ellipse cx="100" cy="221" rx="66" ry="8" fill="${TINTA}" opacity=".16"/>
        <g class="k-badan" data-o="100 218">
          <rect x="60" y="186" width="26" height="34" rx="13" fill="${g}"/>
          <rect x="114" y="186" width="26" height="34" rx="13" fill="${campur(g, 0.9)}"/>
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
          <g class="k-kepala"><g class="k-wajah"></g></g>
        </g>`;
      },
      kulit: (w) => w.badan,
    },
    bima: {
      viewBox: '0 0 240 400', rasio: 400 / 240,
      warna: { kulit: '#EDB48C', rambut: '#2C2433', baju: '#F2B33D', celana: '#34406B', sepatu: '#F1F1F1', pipi: '#E8826E' },
      wajah: { cx: 120, cy: 150, s: 1, jarak: 66, besar: false },
      gambar: (w, id, o) => manusia(w, id, VARIAN.bima, o.belakang),
      kulit: (w) => w.kulit,
    },
    kirana: {
      viewBox: '0 0 240 400', rasio: 400 / 240,
      warna: { kulit: '#C98B62', rambut: '#2E1F28', baju: '#6E58E0', dalam: '#F7F5F0', celana: '#2B2B3A', sepatu: '#3A2A30', pipi: '#D56F5E', aksen: '#FF6B2C' },
      wajah: { cx: 120, cy: 152, s: 1, jarak: 66, besar: false },
      gambar: (w, id, o) => manusia(w, id, VARIAN.kirana, o.belakang),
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
  };

  const Karakter = {
    PEMERAN,
    campur,

    /** Pasang pemeran ke elemen. tinggi dalam px (unit dunia). Mengembalikan <svg>.
     *  opsi: { tinggi, ekspresi, warna:{...}, cermin, belakang, pose } */
    pasang(tempat, nama, opsi = {}) {
      const def = PEMERAN[nama];
      if (!def) throw new Error('Pemeran tidak dikenal: ' + nama);
      const el = typeof tempat === 'string' ? document.querySelector(tempat) : tempat;
      const w = Object.assign({}, def.warna, opsi.warna || {});
      const id = 'k' + (++seq);
      const tinggi = opsi.tinggi || 300;
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', def.viewBox);
      svg.setAttribute('class', 'karakter karakter-' + nama);
      svg.style.height = tinggi + 'px';
      svg.style.width = tinggi / def.rasio + 'px';
      svg.style.overflow = 'visible';
      svg.style.setProperty('--kulit', def.kulit(w));
      svg.innerHTML = def.gambar(w, id, opsi);
      svg._def = def;
      el.appendChild(svg);
      if (window.gsap) svg.querySelectorAll('[data-o]').forEach((g) => gsap.set(g, { svgOrigin: g.dataset.o }));
      if (def.wajah && !opsi.belakang) Karakter.ekspresi(svg, opsi.ekspresi || 'senang');
      if (opsi.cermin) svg.style.transform = 'scaleX(-1)';
      return svg;
    },

    ekspresi(svg, nama) {
      const def = svg._def, tempat = svg.querySelector('.k-wajah');
      if (!def || !def.wajah || !tempat) return;
      tempat.innerHTML = wajah(nama, def.wajah);
      svg.dataset.ekspresi = nama;
      const glow = svg.querySelector('.k-antena-glow');
      if (glow) glow.setAttribute('opacity', nama === 'aha' ? '1' : '0');
    },

    // Callback GSAP dijalankan saat playhead melewati t; render.mjs selalu maju frame demi frame.
    ekspresiPada(tl, svg, nama, t) { tl.call(() => Karakter.ekspresi(svg, nama), null, t); },

    bicara(tl, svg, mulai, durasi, laju = 7) {
      const q = (c) => svg.querySelector(c);
      const n = Math.max(1, Math.floor(durasi * laju));
      for (let i = 0; i < n; i++) {
        const buka = i % 2 === 0;
        tl.call(() => { if (!q('.k-mulut-buka')) return; q('.k-mulut-buka').style.display = buka ? '' : 'none'; q('.k-mulut-tutup').style.display = buka ? 'none' : ''; }, null, mulai + i / laju);
      }
      tl.call(() => { if (!q('.k-mulut-buka')) return; q('.k-mulut-buka').style.display = 'none'; q('.k-mulut-tutup').style.display = ''; }, null, mulai + durasi);
    },

    kedip(tl, svg, waktu) {
      const k = () => svg.querySelector('.k-kelopak');
      waktu.forEach((t) => {
        tl.call(() => { if (k()) k().style.display = ''; }, null, t);
        tl.call(() => { if (k()) k().style.display = 'none'; }, null, t + 0.12);
      });
    },

    lambai(tl, svg, t, durasi = 1.2, sisi = 'kanan') {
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

    napas(tl, svg, durasiTotal) {
      const b = svg.querySelector('.k-badan');
      tl.to(b, { scaleY: 1.02, scaleX: 0.993, duration: 1.5, ease: 'sine.inOut', yoyo: true, repeat: Math.ceil(durasiTotal / 1.5) }, 0);
    },
  };

  window.Karakter = Karakter;
})();
