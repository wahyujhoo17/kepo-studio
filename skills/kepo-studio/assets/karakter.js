/*
 * karakter.js — pemeran tetap skill kepo-studio (MIT)
 *
 * Pemakaian:
 *   const kepo = Karakter.pasang('#tempat', 'kepo', { ekspresi: 'senang', tinggi: 420 });
 *   Karakter.ekspresi(kepo, 'kaget');                 // ganti wajah seketika
 *   Karakter.bicara(tl, kepo, 2.1, 1.8);               // mulut bergerak di detik 2.1–3.9 pada timeline GSAP
 *   Karakter.kedip(tl, kepo, [1.2, 4.6]);              // kedip pada detik tertentu
 *   Karakter.ekspresiPada(tl, kepo, 'aha', 5.0);       // ganti ekspresi di detik tertentu (bisa di-scrub)
 *
 * Pemeran: 'kepo' (maskot), 'bima' (si penanya), 'kirana' (si ahli), 'bebek' (running gag)
 * Ekspresi: senang, datar, kaget, bingung, sedih, aha, kesal
 * Bagian yang bisa dianimasikan (class): .k-badan .k-kepala .k-tangan-kiri .k-tangan-kanan .k-antena .k-antena-lampu
 *   Titik putarnya sudah dipasang (svgOrigin), jadi cukup: tl.to(kepo.querySelector('.k-tangan-kanan'), { rotation: -50 }, t)
 *   Muat GSAP sebelum karakter.js dipasang.
 *
 * Warna bisa diganti per pemanggilan: { warna: { badan: '#..', baju: '#..' } }
 * Jangan menggambar ulang pemeran di proyek — ubah di sini supaya semua video ikut.
 */
(function () {
  const TINTA = '#1B2240';
  let seq = 0;

  function gelap(hex, f = 0.85) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.round(((n >> 16) & 255) * f), g = Math.round(((n >> 8) & 255) * f), b = Math.round((n & 255) * f);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }

  // ---------- wajah ----------
  // cx, cy = titik tengah antara kedua mata; s = skala; jarak = jarak antar mata
  function wajah(ekspresi, o) {
    const { cx, cy, s, jarak, besar, tinta = TINTA } = o;
    const kx = cx - jarak / 2, kn = cx + jarak / 2;
    const my = cy + 34 * s; // posisi mulut
    let mata = '', alis = '', tutup = '', buka = '';

    // mata
    const rx = (besar ? 19 : 6) * s, ry = (besar ? 23 : 7.5) * s;
    const pupil = besar ? 9.5 * s : 0;
    const bulatMata = (x, kaget) => besar
      ? `<ellipse cx="${x}" cy="${cy}" rx="${rx * (kaget ? 1.12 : 1)}" ry="${ry * (kaget ? 1.12 : 1)}" fill="#fff"/>
         <circle cx="${x + 2 * s}" cy="${cy + 3 * s}" r="${pupil * (kaget ? 0.7 : 1)}" fill="${tinta}"/>
         <circle cx="${x - 2 * s}" cy="${cy - 4 * s}" r="${3.4 * s}" fill="#fff"/>`
      : `<ellipse cx="${x}" cy="${cy}" rx="${rx * (kaget ? 1.25 : 1)}" ry="${ry * (kaget ? 1.25 : 1)}" fill="${tinta}"/>
         <circle cx="${x - 1.6 * s}" cy="${cy - 2.4 * s}" r="${1.8 * s}" fill="#fff"/>`;
    const sipit = (x) => `<path d="M${x - rx} ${cy + 2 * s} Q${x} ${cy - 12 * s} ${x + rx} ${cy + 2 * s}" stroke="${tinta}" stroke-width="${4.2 * s}" fill="none" stroke-linecap="round"/>`;

    const ay = cy - (besar ? 34 : 18) * s, aw = (besar ? 14 : 10) * s;
    const garisAlis = (x, kiri, angkat, miring) =>
      `<path d="M${x - aw} ${ay - angkat + (kiri ? miring : -miring)} L${x + aw} ${ay - angkat + (kiri ? -miring : miring)}" stroke="${tinta}" stroke-width="${4 * s}" stroke-linecap="round"/>`;

    const lebarMulut = (besar ? 20 : 14) * s;
    const mulutBuka = (h) => `<path d="M${cx - lebarMulut} ${my - 2 * s} Q${cx} ${my - 6 * s} ${cx + lebarMulut} ${my - 2 * s} Q${cx + lebarMulut * 0.8} ${my + h * s} ${cx} ${my + h * s} Q${cx - lebarMulut * 0.8} ${my + h * s} ${cx - lebarMulut} ${my - 2 * s}Z" fill="${tinta}"/>
      <ellipse cx="${cx}" cy="${my + h * 0.62 * s}" rx="${lebarMulut * 0.45}" ry="${h * 0.22 * s}" fill="#FF7A8A"/>`;

    switch (ekspresi) {
      case 'kaget':
        mata = bulatMata(kx, true) + bulatMata(kn, true);
        alis = garisAlis(kx, true, 10 * s, 0) + garisAlis(kn, false, 10 * s, 0);
        tutup = `<ellipse cx="${cx}" cy="${my + 4 * s}" rx="${8 * s}" ry="${10 * s}" fill="${tinta}"/>`;
        buka = `<ellipse cx="${cx}" cy="${my + 5 * s}" rx="${10 * s}" ry="${13 * s}" fill="${tinta}"/>`;
        break;
      case 'bingung':
        mata = bulatMata(kx) + bulatMata(kn);
        alis = garisAlis(kx, true, 8 * s, -3 * s) + garisAlis(kn, false, -2 * s, -4 * s);
        tutup = `<path d="M${cx - lebarMulut} ${my + 2 * s} Q${cx - lebarMulut / 2} ${my - 6 * s} ${cx} ${my + 2 * s} T${cx + lebarMulut} ${my + 2 * s}" stroke="${tinta}" stroke-width="${4.5 * s}" fill="none" stroke-linecap="round"/>`;
        buka = mulutBuka(10);
        break;
      case 'sedih':
        mata = bulatMata(kx) + bulatMata(kn);
        alis = garisAlis(kx, true, 2 * s, 5 * s) + garisAlis(kn, false, 2 * s, 5 * s);
        tutup = `<path d="M${cx - lebarMulut * 0.8} ${my + 8 * s} Q${cx} ${my - 6 * s} ${cx + lebarMulut * 0.8} ${my + 8 * s}" stroke="${tinta}" stroke-width="${4.5 * s}" fill="none" stroke-linecap="round"/>`;
        buka = mulutBuka(9);
        break;
      case 'kesal':
        mata = bulatMata(kx) + bulatMata(kn);
        alis = garisAlis(kx, true, -2 * s, -5 * s) + garisAlis(kn, false, -2 * s, -5 * s);
        tutup = `<path d="M${cx - lebarMulut * 0.7} ${my + 3 * s} L${cx + lebarMulut * 0.7} ${my + 3 * s}" stroke="${tinta}" stroke-width="${4.5 * s}" stroke-linecap="round"/>`;
        buka = mulutBuka(9);
        break;
      case 'aha':
        mata = sipit(kx) + sipit(kn);
        alis = garisAlis(kx, true, 12 * s, 0) + garisAlis(kn, false, 12 * s, 0);
        tutup = mulutBuka(18);
        buka = mulutBuka(22);
        break;
      case 'datar':
        mata = bulatMata(kx) + bulatMata(kn);
        tutup = `<path d="M${cx - lebarMulut * 0.6} ${my + 2 * s} L${cx + lebarMulut * 0.6} ${my + 2 * s}" stroke="${tinta}" stroke-width="${4.5 * s}" stroke-linecap="round"/>`;
        buka = mulutBuka(9);
        break;
      default: // senang
        mata = bulatMata(kx) + bulatMata(kn);
        tutup = `<path d="M${cx - lebarMulut} ${my - 2 * s} Q${cx} ${my + 16 * s} ${cx + lebarMulut} ${my - 2 * s}" stroke="${tinta}" stroke-width="${4.5 * s}" fill="none" stroke-linecap="round"/>`;
        buka = mulutBuka(14);
    }
    return `<g class="k-mata">${mata}</g><g class="k-alis">${alis}</g>
      <g class="k-mulut-tutup">${tutup}</g><g class="k-mulut-buka" style="display:none">${buka}</g>
      <g class="k-kelopak" style="display:none"><rect x="${kx - rx * 1.3}" y="${cy - ry * 1.3}" width="${rx * 2.6}" height="${ry * 2.6}" rx="${rx}" fill="var(--kulit)"/><rect x="${kn - rx * 1.3}" y="${cy - ry * 1.3}" width="${rx * 2.6}" height="${ry * 2.6}" rx="${rx}" fill="var(--kulit)"/>
        <path d="M${kx - rx} ${cy} Q${kx} ${cy + 5 * s} ${kx + rx} ${cy}M${kn - rx} ${cy} Q${kn} ${cy + 5 * s} ${kn + rx} ${cy}" stroke="${tinta}" stroke-width="${3.6 * s}" fill="none" stroke-linecap="round"/></g>`;
  }

  // ---------- pemeran ----------
  const PEMERAN = {
    kepo: {
      viewBox: '0 0 200 230', rasio: 230 / 200,
      warna: { badan: '#3CC8A8', lampu: '#FFC93C', pipi: '#FF8FA3' },
      wajah: { cx: 100, cy: 108, s: 1, jarak: 56, besar: true },
      gambar(w, id) {
        const bayang = gelap(w.badan, 0.82);
        return `
        <ellipse cx="100" cy="222" rx="62" ry="7" fill="${TINTA}" opacity=".12"/>
        <g class="k-badan" data-o="100 215">
          <rect x="62" y="190" width="24" height="30" rx="12" fill="${bayang}"/>
          <rect x="114" y="190" width="24" height="30" rx="12" fill="${bayang}"/>
          <g class="k-tangan-kiri" data-o="30 140"><rect x="10" y="128" width="34" height="22" rx="11" fill="${bayang}"/></g>
          <g class="k-tangan-kanan" data-o="170 140"><rect x="156" y="128" width="34" height="22" rx="11" fill="${bayang}"/></g>
          <g class="k-antena" data-o="100 48">
            <path d="M100 48 Q96 30 104 16" stroke="${TINTA}" stroke-width="5" fill="none" stroke-linecap="round"/>
            <circle class="k-antena-glow" cx="104" cy="13" r="18" fill="${w.lampu}" opacity="0"/>
            <circle class="k-antena-lampu" cx="104" cy="13" r="10" fill="${w.lampu}"/>
          </g>
          <clipPath id="kb${id}"><rect x="24" y="44" width="152" height="156" rx="64"/></clipPath>
          <rect x="24" y="44" width="152" height="156" rx="64" fill="${w.badan}"/>
          <g clip-path="url(#kb${id})"><ellipse cx="160" cy="200" rx="110" ry="70" fill="${bayang}"/></g>
          <ellipse cx="58" cy="74" rx="16" ry="9" fill="#fff" opacity=".45" transform="rotate(-30 58 74)"/>
          <ellipse cx="54" cy="140" rx="13" ry="8" fill="${w.pipi}" opacity=".7"/>
          <ellipse cx="146" cy="140" rx="13" ry="8" fill="${w.pipi}" opacity=".7"/>
          <g class="k-kepala"><g class="k-wajah"></g></g>
        </g>`;
      },
      kulit: (w) => w.badan,
    },

    bima: {
      viewBox: '0 0 200 380', rasio: 380 / 200,
      warna: { kulit: '#E9A97F', rambut: '#24202E', baju: '#FFC93C', celana: '#2E3A66', sepatu: '#F4F4F4', pipi: '#E8826E' },
      wajah: { cx: 100, cy: 92, s: 1, jarak: 34, besar: false },
      gambar(w) {
        const bs = gelap(w.baju, 0.84), ks = gelap(w.kulit, 0.88);
        return `
        <ellipse cx="100" cy="372" rx="60" ry="7" fill="${TINTA}" opacity=".12"/>
        <g class="k-badan" data-o="100 370">
          <rect x="70" y="270" width="26" height="92" rx="13" fill="${w.celana}"/>
          <rect x="104" y="270" width="26" height="92" rx="13" fill="${gelap(w.celana, 0.85)}"/>
          <rect x="62" y="352" width="40" height="18" rx="9" fill="${w.sepatu}"/>
          <rect x="100" y="352" width="40" height="18" rx="9" fill="${w.sepatu}"/>
          <g class="k-tangan-kiri" data-o="58 180"><rect x="40" y="172" width="28" height="100" rx="14" fill="${bs}"/><circle cx="54" cy="274" r="13" fill="${w.kulit}"/></g>
          <path d="M60 182 Q60 160 100 160 Q140 160 140 182 L146 290 Q100 300 54 290Z" fill="${w.baju}"/>
          <path d="M120 162 Q140 164 140 182 L146 290 Q128 294 116 295Z" fill="${bs}"/>
          <path d="M84 190 L92 240 M116 190 L108 240" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>
          <rect x="78" y="250" width="44" height="26" rx="10" fill="${bs}"/>
          <g class="k-tangan-kanan" data-o="142 180"><rect x="132" y="172" width="28" height="100" rx="14" fill="${bs}"/><circle cx="146" cy="274" r="13" fill="${w.kulit}"/></g>
          <rect x="88" y="138" width="24" height="26" rx="8" fill="${ks}"/>
          <g class="k-kepala" data-o="100 140">
            <circle cx="100" cy="94" r="50" fill="${w.kulit}"/>
            <circle cx="52" cy="98" r="9" fill="${ks}"/><circle cx="148" cy="98" r="9" fill="${ks}"/>
            <path d="M50 92 Q46 40 94 40 Q102 30 112 40 Q156 40 152 90 Q140 70 124 66 Q128 58 118 54 Q112 66 96 64 Q90 56 80 60 Q66 66 50 92Z" fill="${w.rambut}"/>
            <ellipse cx="72" cy="116" rx="9" ry="5" fill="${w.pipi}" opacity=".5"/><ellipse cx="128" cy="116" rx="9" ry="5" fill="${w.pipi}" opacity=".5"/>
            <g class="k-wajah"></g>
          </g>
        </g>`;
      },
      kulit: (w) => w.kulit,
    },

    kirana: {
      viewBox: '0 0 200 380', rasio: 380 / 200,
      warna: { kulit: '#C98B62', rambut: '#33212A', baju: '#7B61FF', dalam: '#FFFFFF', celana: '#2B2B3A', sepatu: '#33212A', pipi: '#D56F5E' },
      wajah: { cx: 100, cy: 96, s: 1, jarak: 34, besar: false },
      gambar(w) {
        const bs = gelap(w.baju, 0.82), ks = gelap(w.kulit, 0.88);
        return `
        <ellipse cx="100" cy="372" rx="58" ry="7" fill="${TINTA}" opacity=".12"/>
        <g class="k-badan" data-o="100 370">
          <rect x="74" y="276" width="22" height="86" rx="11" fill="${w.celana}"/>
          <rect x="104" y="276" width="22" height="86" rx="11" fill="${gelap(w.celana, 0.85)}"/>
          <rect x="66" y="354" width="36" height="16" rx="8" fill="${w.sepatu}"/>
          <rect x="100" y="354" width="36" height="16" rx="8" fill="${w.sepatu}"/>
          <g class="k-tangan-kiri" data-o="60 182"><rect x="44" y="174" width="26" height="98" rx="13" fill="${bs}"/><circle cx="57" cy="274" r="12" fill="${w.kulit}"/></g>
          <path d="M62 184 Q62 162 100 162 Q138 162 138 184 L142 292 Q100 300 58 292Z" fill="${w.baju}"/>
          <path d="M86 164 L100 214 L114 164Z" fill="${w.dalam}"/>
          <path d="M100 214 L100 292" stroke="${bs}" stroke-width="4"/>
          <path d="M120 166 Q138 168 138 184 L142 292 Q128 296 118 297Z" fill="${bs}"/>
          <rect x="112" y="200" width="14" height="18" rx="3" fill="${w.dalam}" opacity=".9"/>
          <rect x="117" y="194" width="4" height="12" rx="2" fill="#FF6B2C"/>
          <g class="k-tangan-kanan" data-o="140 182"><rect x="130" y="174" width="26" height="98" rx="13" fill="${bs}"/><circle cx="143" cy="274" r="12" fill="${w.kulit}"/></g>
          <rect x="89" y="140" width="22" height="26" rx="8" fill="${ks}"/>
          <g class="k-kepala" data-o="100 142">
            <path d="M44 100 Q40 36 100 36 Q160 36 156 100 L158 138 Q140 146 132 128 L68 128 Q60 146 42 138Z" fill="${w.rambut}"/>
            <ellipse cx="100" cy="98" rx="46" ry="50" fill="${w.kulit}"/>
            <path d="M54 92 Q56 44 100 44 Q146 44 148 88 Q120 80 104 58 Q92 82 54 92Z" fill="${w.rambut}"/>
            <circle cx="136" cy="62" r="7" fill="#FFC93C"/>
            <ellipse cx="74" cy="120" rx="8" ry="5" fill="${w.pipi}" opacity=".5"/><ellipse cx="126" cy="120" rx="8" ry="5" fill="${w.pipi}" opacity=".5"/>
            <g class="k-wajah"></g>
          </g>
        </g>`;
      },
      kulit: (w) => w.kulit,
    },

    bebek: {
      viewBox: '0 0 120 100', rasio: 100 / 120,
      warna: { badan: '#FFC93C', paruh: '#FF6B2C' },
      wajah: null,
      gambar(w) {
        const bs = gelap(w.badan, 0.86);
        return `
        <ellipse cx="60" cy="94" rx="40" ry="5" fill="${TINTA}" opacity=".12"/>
        <g class="k-badan" data-o="60 92">
          <path d="M14 62 Q12 40 34 44 Q50 48 66 52 Q100 40 108 60 Q114 92 64 92 Q20 92 14 62Z" fill="${w.badan}"/>
          <path d="M70 92 Q110 90 108 62 Q100 84 64 86Z" fill="${bs}"/>
          <path d="M60 66 Q78 58 88 70 Q74 78 60 66Z" fill="${bs}"/>
          <g class="k-kepala" data-o="42 50">
            <circle cx="42" cy="34" r="22" fill="${w.badan}"/>
            <path d="M18 36 Q4 34 6 42 Q14 46 24 42Z" fill="${w.paruh}"/>
            <circle cx="36" cy="28" r="4" fill="${TINTA}"/><circle cx="35" cy="27" r="1.4" fill="#fff"/>
          </g>
        </g>`;
      },
      kulit: (w) => w.badan,
    },
  };

  const Karakter = {
    PEMERAN,

    /** Pasang pemeran ke elemen. tinggi dalam px (unit dunia). Mengembalikan <svg>. */
    pasang(tempat, nama, opsi = {}) {
      const def = PEMERAN[nama];
      if (!def) throw new Error('Pemeran tidak dikenal: ' + nama);
      const el = typeof tempat === 'string' ? document.querySelector(tempat) : tempat;
      const w = Object.assign({}, def.warna, opsi.warna || {});
      const id = ++seq;
      const tinggi = opsi.tinggi || 300;
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', def.viewBox);
      svg.setAttribute('class', 'karakter karakter-' + nama);
      svg.style.height = tinggi + 'px';
      svg.style.width = tinggi / def.rasio + 'px';
      svg.style.overflow = 'visible';
      svg.style.setProperty('--kulit', def.kulit(w));
      svg.innerHTML = def.gambar(w, id);
      svg._def = def;
      el.appendChild(svg);
      // titik putar tiap bagian dalam koordinat SVG, supaya tangan/kepala berputar di sendinya
      if (window.gsap) svg.querySelectorAll('[data-o]').forEach((g) => gsap.set(g, { svgOrigin: g.dataset.o }));
      if (def.wajah) Karakter.ekspresi(svg, opsi.ekspresi || 'senang');
      if (opsi.cermin) svg.style.transform = 'scaleX(-1)';
      return svg;
    },

    /** Ganti ekspresi seketika. */
    ekspresi(svg, nama) {
      const def = svg._def;
      if (!def || !def.wajah) return;
      svg.querySelector('.k-wajah').innerHTML = wajah(nama, def.wajah);
      svg.dataset.ekspresi = nama;
      const glow = svg.querySelector('.k-antena-glow');
      if (glow) glow.setAttribute('opacity', nama === 'aha' ? '.45' : '0');
    },

    /** Ganti ekspresi pada detik t di timeline GSAP (aman di-scrub maju/mundur). */
    // Callback GSAP dijalankan saat playhead melewati t. render.mjs selalu maju
    // frame demi frame, jadi urutannya selalu benar di hasil MP4.
    ekspresiPada(tl, svg, nama, t) {
      tl.call(() => Karakter.ekspresi(svg, nama), null, t);
    },

    /** Mulut buka-tutup selama durasi (detik), mengikuti suku kata kira-kira 7x/detik. */
    bicara(tl, svg, mulai, durasi, laju = 7) {
      const buka = () => svg.querySelector('.k-mulut-buka');
      const tutup = () => svg.querySelector('.k-mulut-tutup');
      const n = Math.max(1, Math.floor(durasi * laju));
      for (let i = 0; i < n; i++) {
        const t = mulai + i / laju;
        const terbuka = i % 2 === 0;
        tl.call(() => { buka().style.display = terbuka ? '' : 'none'; tutup().style.display = terbuka ? 'none' : ''; }, null, t);
      }
      tl.call(() => { buka().style.display = 'none'; tutup().style.display = ''; }, null, mulai + durasi);
    },

    /** Kedip singkat pada detik-detik tertentu. */
    kedip(tl, svg, waktu) {
      const k = () => svg.querySelector('.k-kelopak');
      waktu.forEach((t) => {
        tl.call(() => { if (k()) k().style.display = ''; }, null, t);
        tl.call(() => { if (k()) k().style.display = 'none'; }, null, t + 0.12);
      });
    },

    /** Angkat tangan & lambai, mulai detik t selama durasi. sisi: 'kanan' | 'kiri' (dari sudut pandang penonton). */
    lambai(tl, svg, t, durasi = 1.2, sisi = 'kanan') {
      const tangan = svg.querySelector(sisi === 'kanan' ? '.k-tangan-kanan' : '.k-tangan-kiri');
      const arah = sisi === 'kanan' ? 1 : -1;
      // tangan Kepo pendek: diangkat (y) bukan diputar jauh, supaya tidak tenggelam di balik badan
      const naik = svg.classList.contains('karakter-kepo')
        ? { x: 10 * arah, y: -46, rotation: -35 * arah }
        : { rotation: -140 * arah };
      tl.to(tangan, { ...naik, duration: 0.25, ease: 'back.out(2)' }, t);
      const goyang = Math.max(1, Math.floor((durasi - 0.5) / 0.3));
      tl.to(tangan, { rotation: `+=${18 * arah}`, duration: 0.15, yoyo: true, repeat: goyang * 2 - 1, ease: 'sine.inOut' }, t + 0.25);
      tl.to(tangan, { x: 0, y: 0, rotation: 0, duration: 0.25, ease: 'power2.inOut' }, t + durasi - 0.25);
    },

    /** Gerak "napas" kecil terus-menerus; panggil sekali, ikut timeline. */
    napas(tl, svg, durasiTotal) {
      const b = svg.querySelector('.k-badan');
      tl.to(b, { scaleY: 1.025, scaleX: 0.99, duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: Math.ceil(durasiTotal / 1.4) }, 0);
    },
  };

  window.Karakter = Karakter;
})();
