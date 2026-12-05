/*
 * komponen.js — perangkat visual explainer kepo-studio (MIT)
 * Muat setelah GSAP. Semua komponen dipasang di koordinat dunia (px), titik jangkar = tengah.
 *
 * Di dalam dunia (ikut kamera):
 *   Komponen.balonKata(tempat, { x, y, teks, ekor: 'bawah-kiri'|'bawah-kanan'|'kiri'|'kanan' })
 *   Komponen.kartuIstilah(tempat, { x, y, judul: 'NEOKORTEKS', isi: 'Bagian otak untuk berpikir', warna })
 *   Komponen.kartuPoin(tempat, { x, y, poin: ['…', '…'], judul })          + Komponen.munculPoin(tl, kartu, t)
 *   Komponen.lencana(tempat, { x, y, ikon: 'hati', warna, coret: true })   ikon: lihat Komponen.IKON
 *   Komponen.lingkaranIkon(tempat, { x, y, radius, ikon: [...] })          ikon mengelilingi benda utama
 *   Komponen.batangPersen(tempat, { x, y, nilai: 70, label })              + Komponen.isiBatang(tl, el, t)
 *   Komponen.sisipan(tempat, { x, y, r, isi, dari: { x, y } })             lingkaran "kaca pembesar"
 *   Komponen.polaLatar(tempat, { x, y, w, h, ikon, warna, latar })         ikon berulang sebagai latar
 *   Komponen.mozaik(tempat, { x, y, w, h, susunan })                       panel-panel → isi dengan Dunia.pasang
 *   Komponen.koran(tempat, { x, y, judul })                                koran dipegang (sudut pandang orang pertama)
 *   Komponen.papan(tempat, { x, y, teks })                                 papan/tanda di dalam dunia
 *   Komponen.coretan(tempat, { x, y, w, h, warna })                        + Komponen.gambarCoretan(tl, el, t)
 *   Komponen.ctaSubscribe(tl, tempat, t, { x, y })                         tombol share/subscribe + kursor
 *   Komponen.benda(tempat, 'kulkas'|'kasur'|'mejaKecil'|'lemari'|'tombol', { x, y, tinggi })   alat peraga dunia
 *   Komponen.bukaPintu(tl, kulkas, t, tutup) · Komponen.tarikLaci(tl, lemari, t, tutup) · tombol.tekan(tl, t)
 *   Komponen.lembar(tempat, x, y, putar)                                    selembar kertas (tersembunyi sampai dianimasikan)
 *   const tumpuk = Komponen.tumpukan(tempat, x, lantai, { n, seed })        tumpukan kertas → tumpuk.jatuhkan(tl, a, b, t)
 *   const layar = Komponen.layarPresentasi(tempat, x, y, { slide: ['profil', 'tanya', 'loading', 'grafik'] })  → layar.ganti(tl, i, t)
 *   const o = Komponen.otak(set.subjek, { x, y, ukuran })     otak tampak samping; o.zona('auditori'|'basal'|'depan'|'belakang'|'hipokampus') menyala, o.px/o.py
 *   const g = Komponen.gridPersen(tempat, { x, y, total: 10, nilai: 9, ikon: 'orang' })  + Komponen.nyalakanGrid(tl, g, t, tNyala, { ikonAtas: 'not' })
 *   Komponen.melayang(tl, tempat, { x, y, ikon: 'not', n: 4, t, sampai })   ikon melayang di sekitar tokoh (lagu, ide, bau, suara)
 *
 * Di atas layar (tidak ikut kamera) — `layar` = elemen #layar:
 *   Komponen.labelSumber(layar, { teks: 'SUMBER: WHO, 2024' })
 *   const tutup = Komponen.sapuanWarna(tl, layar, t, { warna })   → detik layar tertutup penuh (pindah kamera di sini)
 *   const tutup = Komponen.iris(tl, layar, t, { warna })
 *   const tutup = Komponen.panelGeser(tl, layar, t, { warna: [a, b, c] })
 *   const selesai = Komponen.logoPembuka(tl, layar, t, { src: 'logo.png', srcGelap: 'logo-putih.png', latar })  versi logo dipilih dari terang-gelap latar
 *   Komponen.munculDari(tl, el, t, 'pop'|'bawah'|'kiri'|'kanan'|'tumbuh')  cara masuk standar
 *   Komponen.masukKepala(tl, layar, t, { pemeran: 'bima' })     terbang masuk ke dahi tokoh (dipakai `masuk: 'kepala'`)
 */
(function () {
  const TINTA = '#1B2240';
  const FONT = "var(--font, 'Plus Jakarta Sans', sans-serif)";
  const fontAktif = () => getComputedStyle(document.documentElement).getPropertyValue('--font').trim() || "'Plus Jakarta Sans', sans-serif";
  const aksen = () => getComputedStyle(document.documentElement).getPropertyValue('--aksen').trim() || '#FF6B2C';
  /** true bila warna latar cukup gelap/pekat sehingga logo versi terang (srcGelap) yang terbaca */
  const latarGelap = (c) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(c).trim());
    if (!m) return true;
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.4;
  };

  const CSS = `
  .km { position: absolute; font-family: ${FONT}; color: ${TINTA}; box-sizing: border-box; }
  .km * { box-sizing: border-box; }
  .km-balon { background: #fff; color: #2B2F3A; border-radius: .75em; padding: .45em .8em .5em; font-weight: 800; font-size: 44px; line-height: 1.12; text-align: center; box-shadow: 0 10px 0 rgba(0,0,0,.08); white-space: pre-line; text-wrap: balance; }
  .km-balon svg.ekor { position: absolute; width: 60px; height: 50px; }
  .km-istilah { border-radius: 16px; padding: 26px 38px 24px; color: #fff; box-shadow: 0 12px 0 rgba(0,0,0,.18); }
  .km-istilah b { display: block; font-weight: 800; font-size: 70px; letter-spacing: .02em; line-height: 1; }
  .km-istilah i { display: block; margin-top: 12px; font-style: italic; font-weight: 600; font-size: 34px; opacity: .92; }
  .km-poin { background: #fff; border-radius: 28px; padding: 34px 40px; box-shadow: 0 14px 0 rgba(0,0,0,.12); }
  .km-poin h4 { margin: 0 0 14px; font-size: 30px; font-weight: 800; }
  .km-poin li { list-style: none; position: relative; padding-left: 34px; margin: 10px 0; font-size: 30px; font-weight: 700; line-height: 1.25; }
  .km-poin li::before { content: ''; position: absolute; left: 4px; top: 12px; width: 13px; height: 13px; border-radius: 50%; background: var(--aksen, #FF6B2C); }
  .km-poin ul { margin: 0; padding: 0; }
  .km-batang { border-radius: 12px; overflow: hidden; background: #C9453B; box-shadow: 0 0 0 8px #fff, 0 14px 0 8px rgba(0,0,0,.12); }
  .km-batang .isi { position: absolute; left: 0; top: 0; bottom: 0; background: #5DBB63; }
  .km-batang .angka { position: absolute; left: 0; right: 0; top: 50%; transform: translateY(-50%); text-align: center; font-weight: 800; color: #fff; font-size: 40px; text-shadow: 0 2px 8px rgba(0,0,0,.25); }
  .km-batang-label { position: absolute; left: 0; right: 0; top: -70px; text-align: center; font-weight: 800; font-size: 34px; color: #fff; text-shadow: 0 3px 12px rgba(0,0,0,.35); }
  .km-sumber { position: absolute; font-family: ${FONT}; font-weight: 800; font-size: 24px; letter-spacing: .08em; color: #fff; text-shadow: 0 2px 8px rgba(0,0,0,.55); z-index: 60; pointer-events: none; }
  .km-layar { position: absolute; inset: 0; z-index: 70; pointer-events: none; }
  .km-papan { background: #F4EFE4; border: 8px solid #6E4F3A; border-radius: 10px; padding: 16px 24px; font-weight: 800; font-size: 34px; line-height: 1.1; text-align: center; text-transform: uppercase; }
  .km-tombol { display: inline-flex; align-items: center; gap: 12px; border-radius: 12px; padding: 22px 42px; font-weight: 800; font-size: 54px; letter-spacing: .04em; }
  `;
  if (!document.getElementById('km-gaya')) {
    const s = document.createElement('style'); s.id = 'km-gaya'; s.textContent = CSS; document.head.appendChild(s);
  }

  const elemen = (tempat, kelas, gaya, html) => {
    const d = document.createElement('div');
    d.className = 'km ' + kelas; d.style.cssText = gaya || ''; d.innerHTML = html || '';
    (typeof tempat === 'string' ? document.querySelector(tempat) : tempat).appendChild(d);
    return d;
  };
  const tengah = (el, x, y) => { el.style.left = x + 'px'; el.style.top = y + 'px'; gsap.set(el, { xPercent: -50, yPercent: -50 }); return el; };
  const ukuranLayar = (layar) => ({ w: parseFloat(layar.style.width) || layar.clientWidth, h: parseFloat(layar.style.height) || layar.clientHeight });

  // ---------- ikon (viewBox 0 0 100 100, satu warna) ----------
  const IKON = {
    orang: (c) => `<circle cx="50" cy="28" r="17" fill="${c}"/><path d="M22 92 Q22 52 50 52 Q78 52 78 92Z" fill="${c}"/>`,
    simpan: (c) => `<path d="M28 12 H72 Q78 12 78 18 V90 L50 70 L22 90 V18 Q22 12 28 12Z" fill="${c}"/>`,
    kirim: (c) => `<path d="M10 48 L90 12 L64 88 L48 58Z" fill="${c}"/><path d="M48 58 L90 12" stroke="#1B2240" stroke-opacity=".25" stroke-width="5"/>`,
    lonceng: (c) => `<path d="M50 12 Q76 12 76 44 V62 L86 76 H14 L24 62 V44 Q24 12 50 12Z" fill="${c}"/><circle cx="50" cy="84" r="9" fill="${c}"/>`,
    zzz: (c) => `<path d="M18 22 H46 L18 52 H46 M54 44 H76 L54 68 H76 M62 76 H78 L62 90 H78" stroke="${c}" stroke-width="7" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`,
    bulan: (c) => `<path d="M64 12 A40 40 0 1 0 88 66 A32 32 0 1 1 64 12Z" fill="${c}"/>`,
    hati: (c) =>`<path d="M50 88 C10 60 8 30 28 20 C40 14 50 24 50 32 C50 24 60 14 72 20 C92 30 90 60 50 88Z" fill="${c}"/>`,
    bintang: (c) => `<path d="M50 8 L62 38 L94 40 L69 60 L78 92 L50 74 L22 92 L31 60 L6 40 L38 38Z" fill="${c}"/>`,
    petir: (c) => `<path d="M58 6 L20 56 L46 56 L38 94 L80 40 L54 40Z" fill="${c}"/>`,
    jam: (c) => `<circle cx="50" cy="50" r="38" fill="none" stroke="${c}" stroke-width="10"/><path d="M50 26 L50 52 L66 62" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/>`,
    koin: (c) => `<circle cx="50" cy="50" r="40" fill="${c}"/><circle cx="50" cy="50" r="28" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="6"/><path d="M50 32 L50 68 M40 40 Q50 32 60 40 Q50 50 40 60 Q50 68 60 60" stroke="#000" stroke-opacity=".25" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    buku: (c) => `<path d="M10 24 Q30 16 50 26 L50 86 Q30 76 10 84Z M90 24 Q70 16 50 26 L50 86 Q70 76 90 84Z" fill="${c}"/><path d="M50 26 L50 86" stroke="#000" stroke-opacity=".2" stroke-width="4"/>`,
    not: (c) => `<path d="M38 70 L38 18 L82 10 L82 62" stroke="${c}" stroke-width="9" fill="none"/><ellipse cx="28" cy="72" rx="14" ry="11" fill="${c}"/><ellipse cx="72" cy="64" rx="14" ry="11" fill="${c}"/>`,
    dna: (c) => `<path d="M30 6 C30 30 70 34 70 50 C70 66 30 70 30 94 M70 6 C70 30 30 34 30 50 C30 66 70 70 70 94" stroke="${c}" stroke-width="8" fill="none"/><path d="M38 20 H62 M40 80 H60 M34 38 H66 M34 62 H66" stroke="${c}" stroke-width="6" opacity=".7"/>`,
    tengkorak: (c) => `<path d="M50 8 C24 8 12 26 12 46 C12 60 20 66 26 70 L26 86 L74 86 L74 70 C80 66 88 60 88 46 C88 26 76 8 50 8Z" fill="${c}"/><circle cx="34" cy="48" r="10" fill="#000" opacity=".45"/><circle cx="66" cy="48" r="10" fill="#000" opacity=".45"/><path d="M42 76 V86 M50 76 V86 M58 76 V86" stroke="#000" stroke-opacity=".4" stroke-width="4"/>`,
    awan: (c) => `<path d="M24 78 C8 78 6 56 22 52 C20 34 44 26 54 40 C60 26 86 30 82 52 C96 54 94 78 78 78Z" fill="${c}"/>`,
    lampu: (c) => `<path d="M50 8 C28 8 18 26 18 40 C18 56 32 62 34 74 L66 74 C68 62 82 56 82 40 C82 26 72 8 50 8Z" fill="${c}"/><rect x="36" y="78" width="28" height="8" rx="4" fill="${c}"/><rect x="40" y="88" width="20" height="7" rx="3.5" fill="${c}"/>`,
    kaca: (c) => `<circle cx="42" cy="42" r="26" fill="none" stroke="${c}" stroke-width="10"/><path d="M62 62 L88 88" stroke="${c}" stroke-width="14" stroke-linecap="round"/>`,
    centang: (c) => `<path d="M14 52 L40 78 L88 22" stroke="${c}" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    silang: (c) => `<path d="M20 20 L80 80 M80 20 L20 80" stroke="${c}" stroke-width="14" stroke-linecap="round"/>`,
    otak: (c) => `<path d="M30 80 C12 80 6 60 14 50 C6 36 18 20 32 22 C36 10 56 8 62 18 C76 12 92 26 86 40 C96 50 90 70 74 72 C70 86 50 88 44 78 C40 80 34 80 30 80Z" fill="${c}"/><path d="M50 18 Q44 40 54 54 Q60 66 50 80 M28 40 Q38 38 40 50 M72 40 Q62 42 64 54" stroke="#000" stroke-opacity=".2" stroke-width="4" fill="none"/>`,
    tunas: (c) => `<path d="M50 92 L50 46" stroke="${c}" stroke-width="8" stroke-linecap="round"/><path d="M50 52 C30 52 18 40 18 24 C36 24 50 34 50 52Z M50 46 C68 46 82 34 82 18 C62 18 50 28 50 46Z" fill="${c}"/><rect x="26" y="84" width="48" height="10" rx="5" fill="${c}" opacity=".6"/>`,
    kalkulator: (c) => `<rect x="20" y="8" width="60" height="84" rx="10" fill="${c}"/><rect x="28" y="16" width="44" height="18" rx="4" fill="#000" opacity=".25"/>${[0, 1, 2].map((r) => [0, 1, 2].map((k) => `<rect x="${28 + k * 16}" y="${42 + r * 16}" width="12" height="12" rx="3" fill="#000" opacity=".2"/>`).join('')).join('')}`,
    gigi: (c) => `<path d="M26 14 C10 14 10 40 18 56 C24 70 24 92 34 92 C44 92 42 66 50 66 C58 66 56 92 66 92 C76 92 76 70 82 56 C90 40 90 14 74 14 C64 14 58 20 50 20 C42 20 36 14 26 14Z" fill="${c}"/>`,
    jarum: (c) => `<path d="M14 86 L26 74 M22 70 L62 30 L70 38 L30 78Z M58 22 L78 42 M66 30 L84 12" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    rumah: (c) => `<path d="M10 50 L50 14 L90 50 L80 50 L80 88 L20 88 L20 50Z" fill="${c}"/><rect x="42" y="62" width="16" height="26" fill="#000" opacity=".25"/>`,
    hp: (c) => `<rect x="28" y="6" width="44" height="88" rx="9" fill="${c}"/><rect x="33" y="16" width="34" height="62" rx="3" fill="#000" opacity=".25"/><circle cx="50" cy="86" r="3.5" fill="#000" opacity=".3"/>`,
  };

  const Komponen = {
    IKON,

    /** Cara masuk standar. arah: 'pop' | 'bawah' | 'kiri' | 'kanan' | 'tumbuh' */
    munculDari(tl, el, t, arah = 'pop', dur = 0.5) {
      gsap.set(el, { autoAlpha: 0 });
      tl.set(el, { autoAlpha: 1 }, t);
      if (arah === 'pop') {
        const s = Number(gsap.getProperty(el, 'scaleX')) || 1;
        tl.fromTo(el, { scale: s * 0.6 }, { scale: s, duration: dur, ease: 'back.out(2)', immediateRender: false }, t);
        return el;
      }
      const dari = { bawah: { y: 80, ease: 'power3.out' }, kiri: { x: -160, ease: 'power3.out' },
        kanan: { x: 160, ease: 'power3.out' }, tumbuh: { scaleX: 0, transformOrigin: '0% 50%', ease: 'power3.out' } }[arah];
      if (dari) tl.from(el, { ...dari, duration: dur }, t);
      return el;
    },
    keluar(tl, el, t, dur = 0.3) { tl.to(el, { autoAlpha: 0, scale: 0.9, duration: dur, ease: 'power2.in' }, t); },

    balonKata(tempat, o) {
      const ekor = o.ekor || 'bawah-kiri';
      const pos = { 'bawah-kiri': 'left:18%;bottom:-42px', 'bawah-kanan': 'right:18%;bottom:-42px', kiri: 'left:-44px;top:40%', kanan: 'right:-44px;top:40%' }[ekor];
      const putar = { 'bawah-kiri': '', 'bawah-kanan': 'transform:scaleX(-1)', kiri: 'transform:rotate(90deg)', kanan: 'transform:rotate(-90deg) scaleX(-1)' }[ekor];
      const el = elemen(tempat, 'km-balon', `${o.lebar ? 'width:' + o.lebar + 'px;' : 'max-width:12em;width:max-content;'}font-size:${o.ukuran || 44}px`,
        `${o.teks}<svg class="ekor" viewBox="0 0 60 50" style="${pos};${putar}"><path d="M8 0 L44 0 L4 48Z" fill="#fff"/></svg>`);
      return tengah(el, o.x, o.y);
    },

    kartuIstilah(tempat, o) {
      const el = elemen(tempat, 'km-istilah', `background:${o.warna || '#E0524A'};${o.lebar ? 'width:' + o.lebar + 'px' : 'max-width:820px'}`,
        `<b>${o.judul}</b>${o.isi ? `<i>${o.isi}</i>` : ''}`);
      return tengah(el, o.x, o.y);
    },

    kartuPoin(tempat, o) {
      const el = elemen(tempat, 'km-poin', `width:${o.lebar || 660}px`,
        `${o.judul ? `<h4>${o.judul}</h4>` : ''}<ul>${o.poin.map((p) => `<li>${p}</li>`).join('')}</ul>`);
      return tengah(el, o.x, o.y);
    },
    /** Kartu masuk, lalu poin muncul satu per satu (jarak detik antarpoin, atau array waktu dari waktu()). */
    munculPoin(tl, kartu, t, jarak = 0.8) {
      Komponen.munculDari(tl, kartu, t, 'pop', 0.45);
      kartu.querySelectorAll('li').forEach((li, i) => {
        const ti = Array.isArray(jarak) ? jarak[i] : t + 0.4 + i * jarak;
        gsap.set(li, { autoAlpha: 0 }); tl.to(li, { autoAlpha: 1, duration: 0.01 }, ti).from(li, { x: -30, duration: 0.35, ease: 'power3.out' }, ti);
      });
    },

    // ---------- v1.10: otak, grid persen, benda melayang, masuk kepala ----------
    /** Otak tampak samping (depan = kiri), zona menyala: 'auditori' (pendengaran, bawah-samping), 'basal' (ganglia basal, dalam),
     *  'depan' (lobus frontal/korteks singulata), 'belakang' (oksipital/penglihatan), 'hipokampus' (memori, dalam-bawah).
     *  Kembali { el, zona(nama), px(x), py(y) } — px/py: koordinat gambar (lebar 760) → koordinat tempat. Pasang di set.subjek. */
    otak(tempat, o = {}) {
      const u = o.ukuran || 700, x = o.x ?? 960, y = o.y ?? 520, kiri = x - u / 2, atas = y - u * 0.42, sx = u / 760;
      const Z = { auditori: [430, 430, 150, 70, '#FFC93C'], basal: [390, 300, 80, 60, '#3CC8A8'], depan: [180, 250, 110, 80, '#FF6B2C'],
        belakang: [640, 300, 90, 90, '#8FB8FF'], hipokampus: [470, 380, 70, 40, '#B58CF0'] };
      const el = document.createElement('div');
      el.className = 'km km-otak';
      el.style.cssText = `left:${kiri}px;top:${atas}px;width:${u}px;height:${u * 0.84}px`;
      el.innerHTML = `<svg viewBox="0 0 760 640" width="100%" height="100%" style="overflow:visible">
        <path d="M120 470 C40 450 10 360 50 300 C10 220 70 130 160 130 C190 50 320 20 400 80 C480 30 620 60 650 160 C730 190 750 300 700 360 C740 430 690 520 600 520
                 C560 600 450 610 400 560 C360 600 270 600 240 540 C190 560 140 530 120 470Z" fill="${o.warna || '#F29BAA'}"/>
        <path d="M400 80 Q380 200 430 300 Q470 400 400 560 M160 250 Q240 230 260 300 M600 220 Q520 250 540 330 M200 400 Q280 380 320 440" stroke="${o.garis || '#C96F82'}" stroke-width="12" fill="none" stroke-linecap="round"/>
        ${Object.entries(Z).map(([n, [cx, cy, rx, ry, c]]) => `<ellipse class="zona-${n}" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}" opacity="0"/>`).join('')}</svg>`;
      tempat.insertBefore(el, tempat.firstChild);
      return { el, zona: (n) => el.querySelector('.zona-' + n), px: (v) => kiri + v * sx, py: (v) => atas + v * sx };
    },

    /** Grid "N dari M": ikon kecil abu-abu (mis. 10 orang); nyalakanGrid() menyalakan `nilai` di antaranya satu per satu.
     *  Dipakai untuk persen/rasio ("90 persen" = 9 dari 10 menyala) — jangan kerumunan dengan satu figur disorot. */
    gridPersen(tempat, o = {}) {
      const total = o.total || 10, kol = o.kolom || Math.min(total, 5), u = o.ukuran || 170, gx = o.jarakX || u * 1.18, gy = o.jarakY || u * 1.35;
      const x0 = (o.x ?? 960) - ((kol - 1) * gx) / 2, y0 = (o.y ?? 400) - ((Math.ceil(total / kol) - 1) * gy) / 2;
      const ikon = IKON[o.ikon || 'orang'];
      const sel = Array.from({ length: total }, (_, i) => {
        const x = x0 + (i % kol) * gx, y = y0 + Math.floor(i / kol) * gy;
        const d = document.createElement('div');
        d.className = 'km km-grid';
        d.style.cssText = `left:${x - u / 2}px;top:${y - u / 2}px;width:${u}px;height:${u}px`;
        d.innerHTML = `<svg viewBox="0 0 100 100" width="100%" height="100%"><g>${ikon(o.warnaMati || '#9FB3C2')}</g><g class="nyala" opacity="0">${ikon(o.warna || aksen())}</g></svg>`;
        tempat.appendChild(d);
        return { el: d, x, y };
      });
      sel.nilai = o.nilai ?? Math.round(total * 0.9);
      return sel;
    },
    /** Munculkan grid pada t, lalu nyalakan `nilai` sel mulai tNyala (urutan acak tetap); { ikonAtas: 'not' } menaruh ikon kecil di atas tiap sel yang menyala. */
    nyalakanGrid(tl, grid, t, tNyala, o = {}) {
      grid.forEach((g, i) => Komponen.munculDari(tl, g.el, t + i * 0.05, 'pop', 0.4));
      const urut = grid.map((_, i) => i).sort((a, b) => ((a * 7 + 3) % grid.length) - ((b * 7 + 3) % grid.length)).slice(0, grid.nilai);
      urut.forEach((i, k) => {
        const tt = tNyala + k * (o.jarak || 0.14), g = grid[i];
        tl.to(g.el.querySelector('.nyala'), { opacity: 1, duration: 0.15 }, tt);
        tl.fromTo(g.el, { scale: 1 }, { scale: 1.15, duration: 0.12, yoyo: true, repeat: 1, immediateRender: false }, tt);
        if (o.ikonAtas) {
          const u = parseFloat(g.el.style.width) * 0.42;
          const n = Komponen.melayang(tl, g.el.parentNode, { x: g.x + u * 0.6, y: g.y - u * 1.3, n: 1, ukuran: u, ikon: o.ikonAtas, t: tt, sebar: 1, warna: [['#FFC93C', '#FF6B2C', '#3CC8A8'][k % 3]] });
          void n;
        }
      });
      return urut;
    },

    /** Ikon tanpa lingkaran (not musik, zzz, bintang…) melayang-layang di sekitar (x, y) dari t sampai `sampai` (opsional).
     *  Bagus untuk "lagu muter di kepala", ide, bau, suara — benda tak kasatmata yang mengikuti tokoh. */
    melayang(tl, tempat, o = {}) {
      const n = o.n || 4, sebar = o.sebar ?? 260, ukuran = o.ukuran || 100, warna = o.warna || ['#FFC93C', '#FF6B2C', '#3CC8A8', '#FFF7EC'];
      const t = o.t ?? 0, lama = Math.max(0.6, (o.sampai ?? t + 3.5) - t - 0.6), ikon = IKON[o.ikon || 'not'];
      return Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + (o.fase || 0), u = ukuran * (i % 2 ? 0.8 : 1);
        const x = (o.x ?? 960) + Math.cos(a) * sebar * 0.6, y = (o.y ?? 300) + Math.sin(a) * sebar * 0.3 - (i % 2) * 40;
        const d = document.createElement('div');
        d.className = 'km km-melayang';
        d.style.cssText = `left:${x - u / 2}px;top:${y - u / 2}px;width:${u}px;height:${u}px;filter:drop-shadow(0 6px 0 rgba(0,0,0,.2));pointer-events:none`;
        d.innerHTML = `<svg viewBox="0 0 100 100" width="100%" height="100%" style="overflow:visible">${ikon(warna[i % warna.length])}</svg>`;
        tempat.appendChild(d);
        gsap.set(d, { autoAlpha: 0 });
        tl.fromTo(d, { autoAlpha: 0, scale: 0.4, y: 30 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.4, ease: 'back.out(2)', immediateRender: false }, t + i * 0.12);
        tl.to(d, { y: -28, rotation: i % 2 ? 12 : -12, duration: 0.55, yoyo: true, repeat: Math.max(1, Math.floor(lama / 0.55)), ease: 'sine.inOut' }, t + 0.5 + i * 0.12);
        if (o.sampai != null) tl.to(d, { autoAlpha: 0, scale: 0.5, duration: 0.25 }, o.sampai);
        return d;
      });
    },

    /** Transisi "masuk ke kepala": wajah tokoh memenuhi layar lalu kamera terbang masuk ke dahinya (±1,1 dtk).
     *  Dipakai otomatis oleh `masuk: 'kepala'` di video.js. `layar` = elemen #layar. */
    masukKepala(tl, layar, t, o = {}) {
      const { w: W, h: H } = ukuranLayar(layar);
      const ov = document.createElement('div');
      ov.style.cssText = `position:absolute;inset:0;overflow:hidden;background:${o.latar || '#F6D2AC'};z-index:40`;
      layar.appendChild(ov);
      const kepala = Karakter.pasang(ov, o.pemeran || 'bima', { tinggi: H * 2.6, ekspresi: o.ekspresi || 'senang' });
      kepala.style.position = 'absolute';
      kepala.style.left = W / 2 - parseFloat(kepala.style.width) / 2 + 'px';
      kepala.style.top = -H * 0.28 + 'px';
      kepala._rentang = [t, t + 1.2];
      Karakter.hidup(tl, kepala, 1.3, { mulai: t, seed: 3 });
      Karakter.akting(tl, kepala, [{ t: t + 0.05, aksi: 'angguk', ekspresi: o.ekspresi || 'senang' }]);
      gsap.set(ov, { autoAlpha: 0 });
      tl.set(ov, { autoAlpha: 1 }, t)
        .fromTo(ov, { scale: 1 }, { scale: 9, transformOrigin: '50% 22%', duration: 1, ease: 'power3.in', immediateRender: false }, t + 0.2)
        .to(ov, { autoAlpha: 0, duration: 0.25 }, t + 0.95);
      return t + 0.95;
    },

    lencana(tempat, o) {
      const u = o.ukuran || 180, c = o.warna || '#2E7D74', ci = o.warnaIkon || '#fff';
      const ikon = o.isi || (IKON[o.ikon] ? IKON[o.ikon](ci) : '');
      const coret = o.coret ? `<path d="M22 78 L78 22" stroke="${o.warnaCoret || '#E0524A'}" stroke-width="9" stroke-linecap="round"/>` : '';
      const el = elemen(tempat, 'km-lencana', `width:${u}px;height:${u}px`,
        `<svg viewBox="-8 -8 116 116" width="100%" height="100%" style="overflow:visible">
          <circle cx="50" cy="54" r="50" fill="#000" opacity=".18"/>
          <circle cx="50" cy="50" r="50" fill="${o.cincin || '#fff'}"/><circle cx="50" cy="50" r="43" fill="${c}"/>
          <g transform="translate(22 22) scale(.56)">${ikon}</g>${coret}</svg>`);
      return tengah(el, o.x, o.y);
    },

    lingkaranIkon(tempat, o) {
      const n = o.ikon.length, r = o.radius || 360;
      return o.ikon.map((ik, i) => {
        const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
        const opsi = typeof ik === 'string' ? { ikon: ik } : ik;
        return Komponen.lencana(tempat, { ukuran: o.ukuran || 150, warna: o.warna, ...opsi, x: o.x + Math.cos(a) * r, y: o.y + Math.sin(a) * r * (o.pipih || 0.8) });
      });
    },

    batangPersen(tempat, o) {
      const w = o.lebar || 900, h = o.tinggi || 72;
      const el = elemen(tempat, 'km-batang', `width:${w}px;height:${h}px;background:${o.sisa || '#C9453B'}`,
        `<div class="isi" style="width:${o.nilai}%;background:${o.warna || '#5DBB63'}"></div><div class="angka">${o.nilai}%</div>`);
      el.style.overflow = 'visible';
      el.querySelector('.isi').style.borderRadius = '12px 0 0 12px';
      if (o.label) el.insertAdjacentHTML('beforeend', `<div class="km-batang-label">${o.label}</div>`);
      el.dataset.nilai = o.nilai;
      return tengah(el, o.x, o.y);
    },
    isiBatang(tl, el, t, dur = 1.2) {
      const isi = el.querySelector('.isi'), angka = el.querySelector('.angka'), n = { v: 0 }, akhir = Number(el.dataset.nilai);
      gsap.set(isi, { width: '0%' }); angka.textContent = '0%';
      tl.to(isi, { width: akhir + '%', duration: dur, ease: 'power2.out' }, t)
        .to(n, { v: akhir, duration: dur, ease: 'power2.out', onUpdate: () => { angka.textContent = Math.round(n.v) + '%'; } }, t);
    },

    sisipan(tempat, o) {
      const r = o.r || 160;
      const el = elemen(tempat, 'km-sisipan', `width:${r * 2}px;height:${r * 2}px;border-radius:50%;overflow:hidden;background:${o.latar || '#F4D7B5'};box-shadow:0 0 0 10px #fff,0 18px 0 10px rgba(0,0,0,.12)`, o.isi || '');
      tengah(el, o.x, o.y);
      if (o.dari) {
        const dx = o.dari.x - o.x, dy = o.dari.y - o.y, pj = Math.hypot(dx, dy) - r, sudut = Math.atan2(dy, dx) * 180 / Math.PI;
        const garis = elemen(tempat, 'km-garis', `left:${o.x}px;top:${o.y}px;width:${pj + r}px;height:6px;margin-top:-3px;background:#fff;border-radius:3px;transform-origin:0 50%;transform:rotate(${sudut}deg);z-index:-1`);
        el._garis = garis;
      }
      return el;
    },

    polaLatar(tempat, o) {
      const j = o.jarak || 190, u = o.ukuran || 96, id = 'pl' + Math.random().toString(36).slice(2, 7);
      const ik = IKON[o.ikon] ? IKON[o.ikon](o.warna || '#fff') : (o.isi || '');
      const el = elemen(tempat, 'km-pola', `left:${o.x || 0}px;top:${o.y || 0}px;width:${o.w}px;height:${o.h}px;background:${o.latar || '#4B2C8C'};overflow:hidden`,
        `<svg width="100%" height="100%"><defs><pattern id="${id}" width="${j}" height="${j}" patternUnits="userSpaceOnUse" patternTransform="rotate(${o.miring ?? -8})">
          <g transform="translate(${(j - u) / 2} ${(j - u) / 2}) scale(${u / 100})" opacity="${o.redup ?? 0.9}">${ik}</g>
          <g transform="translate(${j / 2 + (j - u) / 2} ${j / 2 + (j - u) / 2}) scale(${u / 100})" opacity="${o.redup ?? 0.9}">${ik}</g></pattern></defs>
          <rect width="100%" height="100%" fill="url(#${id})"/></svg>`);
      return el;
    },

    /** Panel-panel bersekat. susunan: [[fx, fy, fw, fh], ...] dalam pecahan 0–1. Isi tiap panel dengan Dunia.pasang(panel, ...). */
    mozaik(tempat, o) {
      const c = o.celah ?? 14;
      const bingkai = elemen(tempat, 'km-mozaik', `left:${o.x}px;top:${o.y}px;width:${o.w}px;height:${o.h}px;background:${o.latar || '#fff'}`);
      return (o.susunan || [[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]]).map(([fx, fy, fw, fh]) => {
        const p = document.createElement('div');
        p.className = 'km-panel';
        p.style.cssText = `position:absolute;left:${fx * o.w + c / 2}px;top:${fy * o.h + c / 2}px;width:${fw * o.w - c}px;height:${fh * o.h - c}px;overflow:hidden`;
        p.lebar = fw * o.w - c; p.tinggi = fh * o.h - c;
        bingkai.appendChild(p);
        return p;
      });
    },
    /** Panel masuk dengan geser dari arah tertentu (mozaik yang bertambah satu per satu). */
    munculPanel(tl, panel, t, arah = 'kanan', dur = 0.55) {
      const d = { kanan: { xPercent: 100 }, kiri: { xPercent: -100 }, bawah: { yPercent: 100 }, atas: { yPercent: -100 } }[arah];
      gsap.set(panel, { autoAlpha: 0 }); tl.set(panel, { autoAlpha: 1 }, t).from(panel, { ...d, duration: dur, ease: 'power3.out' }, t);
    },

    koran(tempat, o) {
      const w = o.w || 1300, h = w * 0.62, kulit = o.kulit || '#EDB48C';
      const garis = (x0, y0, n, lb) => Array.from({ length: n }, (_, i) => `<rect x="${x0}" y="${y0 + i * 26}" width="${lb * (0.75 + ((i * 37) % 25) / 100)}" height="10" rx="4" fill="#9A9488"/>`).join('');
      const el = elemen(tempat, 'km-koran', `width:${w}px;height:${h + 120}px`,
        `<svg viewBox="0 0 1300 920" width="100%" height="100%" style="overflow:visible">
          <path d="M40 60 L640 30 L650 830 L60 880Z" fill="#E9E3D3"/><path d="M660 30 L1260 60 L1240 880 L650 830Z" fill="#F2EDE0"/>
          <path d="M640 30 L660 30 L650 830Z" fill="#CFC7B4"/>
          <rect x="110" y="110" width="460" height="90" fill="#8C8676"/>${garis(110, 240, 10, 470)}<rect x="110" y="520" width="200" height="220" fill="#A8A293"/>${garis(330, 520, 9, 230)}
          <text x="960" y="170" text-anchor="middle" font-family="${fontAktif()}" font-weight="800" font-size="62" fill="${TINTA}">${(o.judul || '').split('\n')[0] || ''}</text>
          <text x="960" y="240" text-anchor="middle" font-family="${fontAktif()}" font-weight="800" font-size="62" fill="${TINTA}">${(o.judul || '').split('\n')[1] || ''}</text>
          ${garis(720, 300, 18, 480)}
          <path d="M-60 980 Q-40 640 70 600 Q150 580 150 660 L120 980Z" fill="${kulit}"/><path d="M60 600 Q100 560 140 600 Q150 640 120 660 Q80 650 60 600Z" fill="${window.Karakter ? Karakter.campur(kulit, 0.9) : kulit}"/>
          <path d="M1360 980 Q1340 640 1230 600 Q1150 580 1150 660 L1180 980Z" fill="${kulit}"/><path d="M1240 600 Q1200 560 1160 600 Q1150 640 1180 660 Q1220 650 1240 600Z" fill="${window.Karakter ? Karakter.campur(kulit, 0.9) : kulit}"/>
        </svg>`);
      return tengah(el, o.x, o.y);
    },

    /**
     * Benda dunia untuk diperagakan tokoh (alat peraga). Jangkar = tengah bawah (x, y = lantai).
     *   kulkas  → el.pintu (buka: Komponen.bukaPintu)          kasur → el.selimut (taruh SESUDAH tokoh agar menutupi)
     *   mejaKecil → el.atas (y permukaan meja, px tempat)      lemari (arsip) → el.laci (buka: Komponen.tarikLaci)
     *   tombol  → tombol SUBSCRIBE besar; el.tekan(tl, t) = ditekan & berubah jadi SUBSCRIBED
     * opsi: { x, y, tinggi, lebar (opsional, meregang), warna, teks, sudah }
     */
    benda(tempat, nama, o = {}) {
      const NS = 'http://www.w3.org/2000/svg';
      const ukuran = { kulkas: [200, 360], kasur: [440, 200], mejaKecil: [260, 190], lemari: [200, 380], tombol: [560, 180] }[nama];
      if (!ukuran) throw new Error(`benda "${nama}" tidak dikenal (kulkas, kasur, mejaKecil, lemari, tombol)`);
      const [vw, vh] = ukuran, h = o.tinggi || vh * 2, w = o.lebar || (h * vw) / vh;   // lebar ≠ proporsi → digambar melebar
      const buat = (isi) => {
        const d = document.createElement('div');
        d.className = 'km-benda km-benda-' + nama;
        d.style.cssText = `position:absolute;left:${(o.x || 0) - w / 2}px;top:${(o.y || 0) - h}px;width:${w}px;height:${h}px`;
        d.innerHTML = `<svg viewBox="0 0 ${vw} ${vh}" width="100%" height="100%" preserveAspectRatio="${o.lebar ? 'none' : 'xMidYMid meet'}" style="overflow:visible">${isi}</svg>`;
        (typeof tempat === 'string' ? document.querySelector(tempat) : tempat).appendChild(d);
        return d;
      };
      const bayang = (cx, lebar) => `<ellipse cx="${cx}" cy="${vh - 2}" rx="${lebar}" ry="9" fill="#000" opacity=".22"/>`;
      let el;
      if (nama === 'kulkas') {
        const c = o.warna || '#E4ECF3';
        el = buat(`${bayang(100, 110)}
          <rect x="10" y="8" width="180" height="350" rx="22" fill="#B9C6D3"/>
          <rect x="18" y="104" width="164" height="244" rx="12" fill="#FFF8DC"/>
          <rect x="26" y="170" width="148" height="6" rx="3" fill="#D8E6EE"/><rect x="26" y="250" width="148" height="6" rx="3" fill="#D8E6EE"/>
          <rect x="40" y="128" width="22" height="42" rx="6" fill="#7EC8E3"/><circle cx="96" cy="156" r="14" fill="#E0524A"/><rect x="120" y="140" width="40" height="30" rx="5" fill="#F2C14E"/>
          <rect x="40" y="206" width="54" height="44" rx="8" fill="#8BC27A"/><rect x="110" y="214" width="46" height="36" rx="18" fill="#F4F1E8"/>
          <rect x="34" y="284" width="130" height="48" rx="10" fill="#CFE6D8"/>
          <rect x="10" y="8" width="180" height="88" rx="22" fill="${c}"/><rect x="22" y="20" width="10" height="60" rx="5" fill="#fff" opacity=".6"/>
          <rect x="150" y="36" width="12" height="40" rx="6" fill="#9AA6B3"/>
          <g class="pintu" data-o="12 0"><rect x="10" y="100" width="180" height="258" rx="18" fill="${c}"/>
            <rect x="22" y="114" width="10" height="210" rx="5" fill="#fff" opacity=".6"/><rect x="150" y="128" width="12" height="70" rx="6" fill="#9AA6B3"/>
            <rect x="10" y="300" width="180" height="58" rx="18" fill="#000" opacity=".06"/></g>`);
        el.pintu = el.querySelector('.pintu');
        gsap.set(el.pintu, { svgOrigin: '12 0' });
      } else if (nama === 'kasur') {
        el = buat(`${bayang(220, 220)}
          <rect x="6" y="20" width="34" height="176" rx="12" fill="#8A5A3C"/><rect x="400" y="110" width="30" height="86" rx="10" fill="#8A5A3C"/>
          <rect x="30" y="128" width="390" height="40" rx="14" fill="#A8704C"/>
          <rect x="34" y="104" width="384" height="40" rx="16" fill="#F3EFE6"/>
          <rect x="46" y="76" width="110" height="44" rx="22" fill="#fff"/><path d="M60 90 Q100 80 140 92" stroke="#D9D3C6" stroke-width="4" fill="none"/>`);
        const s = document.createElement('div');
        s.className = 'km-benda km-selimut';
        s.style.cssText = el.style.cssText;
        s.innerHTML = `<svg viewBox="0 0 ${vw} ${vh}" width="100%" height="100%" style="overflow:visible">
          <path d="M150 96 Q160 84 200 86 L410 88 Q424 90 424 104 L424 150 Q424 160 410 160 L160 160 Q146 160 146 146Z" fill="${o.warna || '#4F7FD9'}"/>
          <path d="M150 96 Q160 84 200 86 L210 86 L210 160 L160 160 Q146 160 146 146Z" fill="#fff" opacity=".35"/>
          <path d="M240 100 L400 100 M240 124 L400 124" stroke="#fff" stroke-opacity=".25" stroke-width="6"/></svg>`;
        el.parentNode.appendChild(s);
        el.selimut = s;
      } else if (nama === 'mejaKecil') {
        el = buat(`${bayang(130, 120)}
          <rect x="14" y="40" width="232" height="26" rx="10" fill="#E1AE78"/><rect x="14" y="58" width="232" height="8" fill="#000" opacity=".1"/>
          <rect x="30" y="66" width="18" height="122" rx="6" fill="#C8925C"/><rect x="212" y="66" width="18" height="122" rx="6" fill="#C8925C"/>
          <rect x="48" y="80" width="164" height="12" rx="5" fill="#C8925C"/>`);
        el.atas = (o.y || 0) - h * (1 - 40 / vh);
      } else if (nama === 'lemari') {
        const c = o.warna || '#7E92B8', laci = (y, k = '') => `<g class="${k}"><rect x="20" y="${y}" width="160" height="100" rx="10" fill="${c}"/>
          <rect x="70" y="${y + 40}" width="60" height="14" rx="7" fill="#1B2240" opacity=".55"/><rect x="74" y="${y + 16}" width="52" height="16" rx="3" fill="#fff" opacity=".85"/></g>`;
        el = buat(`${bayang(100, 100)}
          <rect x="10" y="10" width="180" height="368" rx="14" fill="#56688F"/>
          <rect x="28" y="140" width="144" height="94" fill="#2E3A55"/>
          ${laci(24)}${laci(256)}
          <g class="laci">${laci(140).replace(/^<g class="">|<\/g>$/g, '')}<path d="M36 140 L36 126 L164 126 L164 140" fill="#FFF7EC" stroke="#1B2240" stroke-opacity=".2" stroke-width="2"/></g>`);
        el.laci = el.querySelector('.laci');
      } else if (nama === 'tombol') {
        el = buat(`<rect x="10" y="40" width="540" height="130" rx="65" fill="#9E2B24"/>
          <g class="muka"><rect class="isi" x="10" y="14" width="540" height="130" rx="65" fill="#E0524A"/>
            <rect x="40" y="26" width="480" height="26" rx="13" fill="#fff" opacity=".22"/>
            <path class="ikon" d="M78 52 L78 106 L126 79Z" fill="#fff"/>
            <text class="teks" x="334" y="99" text-anchor="middle" font-family="var(--font, 'Plus Jakarta Sans', sans-serif)" font-weight="800" font-size="56" fill="#fff">${o.teks || 'SUBSCRIBE'}</text></g>`);
        const muka = el.querySelector('.muka'), isi = el.querySelector('.isi'), teks = el.querySelector('.teks');
        el.tekan = (tl, t) => {
          tl.to(muka, { y: 22, duration: 0.1, ease: 'power2.in' }, t).to(muka, { y: 0, duration: 0.25, ease: 'back.out(3)' }, t + 0.18)
            .call(() => { isi.setAttribute('fill', '#8E8E8E'); teks.textContent = o.sudah || 'SUBSCRIBED'; }, null, t + 0.1);
        };
      }
      return el;
    },
    /** Pintu kulkas terbuka (ke kiri) di t, menutup di tutup (opsional). */
    bukaPintu(tl, el, t, tutup) {
      tl.to(el.pintu, { scaleX: -0.32, duration: 0.35, ease: 'power2.out' }, t);
      if (tutup != null) tl.to(el.pintu, { scaleX: 1, duration: 0.3, ease: 'power2.in' }, tutup);
    },
    /** Laci lemari tertarik keluar (membesar ke depan) di t, masuk lagi di tutup. */
    tarikLaci(tl, el, t, tutup) {
      tl.to(el.laci, { scale: 1.2, y: 34, svgOrigin: '100 190', duration: 0.3, ease: 'power2.out' }, t);
      if (tutup != null) tl.to(el.laci, { scale: 1, y: 0, svgOrigin: '100 190', duration: 0.25, ease: 'power2.in' }, tutup);
    },

    /** Satu lembar kertas tampak samping (300×30) berpusat-bawah di (x, y), tersembunyi sampai dianimasikan. */
    lembar(tempat, x, y, putar = 0) {
      const el = document.createElement('div');
      el.className = 'km-lembar';
      el.style.cssText = `position:absolute;left:${x - 150}px;top:${y - 30}px;width:300px;height:30px;border-radius:5px;background:#FFF7EC;
        box-shadow:0 3px 0 rgba(27,34,64,.18), inset 0 0 0 3px rgba(27,34,64,.12);
        background-image:linear-gradient(90deg, transparent 22px, rgba(27,34,64,.18) 22px 200px, transparent 200px);
        background-size:100% 4px;background-repeat:no-repeat;background-position:0 12px`;
      tempat.appendChild(el);
      gsap.set(el, { rotation: putar, autoAlpha: 0 });
      return el;
    },

    /**
     * Tumpukan kertas yang bisa naik (sampah, tugas, arsip, utang…). Berdiri di (x, y = lantai).
     * o: { n = 12, seed = 1, skala = 1, tampil = false }. Kembalian: array lembar (bawah → atas) + .jatuhkan(tl, a, b, t, jeda)
     * Contoh: const tumpuk = Komponen.tumpukan(set.dekat, W * 0.7, lantai, { n: 20 }); tumpuk.jatuhkan(tl, 0, 5, api.kapan('sampah'));
     */
    tumpukan(tempat, x, y, o = {}) {
      const n = o.n || 12, seed = o.seed || 1, k = o.skala || 1, lembar = [];
      for (let i = 0; i < n; i++) {
        const r = Math.sin((i + 1) * 12.9898 * seed) * 43758.5453, acak = r - Math.floor(r);
        const el = Komponen.lembar(tempat, x + (acak - 0.5) * 34 * k, y - i * 25 * k, (acak - 0.5) * 7);
        if (k !== 1) gsap.set(el, { scale: k, transformOrigin: '50% 100%' });
        if (o.tampil) gsap.set(el, { autoAlpha: 1 });
        lembar.push(el);
      }
      const bayang = document.createElement('div');
      bayang.style.cssText = `position:absolute;left:${x - 190 * k}px;top:${y - 12}px;width:${380 * k}px;height:26px;border-radius:50%;background:rgba(0,0,0,.25);filter:blur(6px)`;
      tempat.insertBefore(bayang, tempat.firstChild);
      lembar.jatuhkan = (tl, a, b, t, jeda = 0.12) => lembar.slice(a, b).forEach((el, i) =>
        tl.fromTo(el, { autoAlpha: 0, y: -260 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'bounce.out', immediateRender: false }, t + i * jeda));
      return lembar;
    },

    /**
     * Layar presentasi/TV di dinding (x = tengah, y = atas). Slide berganti dengan el.ganti(tl, i, t).
     * o: { lebar = 470, tinggi = 300, slide: ['profil', 'tanya', 'loading'] }
     *   bawaan: 'profil' (foto + baris nama), 'tanya' (tanda tanya besar), 'loading' (otak + putaran), 'grafik' (batang turun),
     *   atau HTML sendiri. Slide pertama tampil sejak awal.
     */
    layarPresentasi(tempat, x, y, o = {}) {
      const w = o.lebar || 470, h = o.tinggi || 300;
      const BAWAAN = {
        profil: `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:28px">
          <svg viewBox="0 0 100 100" width="${h * 0.48}"><circle cx="50" cy="50" r="48" fill="#7E92B8"/><circle cx="50" cy="40" r="17" fill="#fff"/><path d="M22 84 Q22 60 50 60 Q78 60 78 84Z" fill="#fff"/></svg>
          <div style="display:flex;flex-direction:column;gap:18px"><div style="width:${w * 0.34}px;height:22px;border-radius:11px;background:#1B2240;opacity:.8"></div>
            <div style="width:${w * 0.24}px;height:16px;border-radius:8px;background:#1B2240;opacity:.3"></div><div style="width:${w * 0.28}px;height:16px;border-radius:8px;background:#1B2240;opacity:.3"></div></div></div>`,
        tanya: `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:800 ${h * 0.62}px ${FONT};color:#E0524A">?</div>`,
        loading: `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center">
          <svg viewBox="0 0 100 100" width="${h * 0.62}"><circle class="putar" cx="50" cy="50" r="44" fill="none" stroke="#1B2240" stroke-opacity=".15" stroke-width="7"/>
            <path class="putar" d="M50 6 A44 44 0 0 1 94 50" stroke="#E0524A" stroke-width="7" fill="none" stroke-linecap="round"/>
            <g transform="translate(22 22) scale(.56)">${IKON.otak ? IKON.otak('#F29BAA') : ''}</g></svg></div>`,
        grafik: `<div style="position:absolute;inset:14% 12%;display:flex;align-items:flex-end;gap:8%">${[0.9, 0.72, 0.5, 0.3].map((v, i) =>
          `<div style="flex:1;height:${v * 100}%;border-radius:8px 8px 0 0;background:${i === 3 ? '#E0524A' : '#7E92B8'}"></div>`).join('')}</div>`,
      };
      const slide = (o.slide || ['profil']).map((s) => BAWAAN[s] || s);
      const el = elemen(tempat, 'km-layar-presentasi', `position:absolute;left:${x - w / 2}px;top:${y}px;width:${w}px;height:${h}px;border-radius:14px;background:#2B2F3A;padding:16px;box-sizing:border-box;box-shadow:0 18px 30px rgba(0,0,0,.25)`,
        `<div style="position:relative;width:100%;height:100%;border-radius:8px;background:#F4F1E8;overflow:hidden">${slide.map((s, i) =>
          `<div class="slide" style="position:absolute;inset:0;background:#F4F1E8;opacity:${i ? 0 : 1}">${s}</div>`).join('')}</div>`);
      const lapis = [...el.querySelectorAll('.slide')];
      el.ganti = (tl, i, t) => {
        tl.fromTo(lapis[i], { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)', immediateRender: false }, t);
        const putar = lapis[i].querySelectorAll('.putar');
        if (putar.length) tl.to(putar, { rotation: 720, svgOrigin: '50 50', duration: 4, ease: 'none' }, t);
      };
      return el;
    },

    papan(tempat, o) {
      const el = elemen(tempat, 'km-papan-wadah', `width:${o.lebar || 300}px`,
        `<div class="km-papan" style="position:relative">${o.teks}</div><div style="margin:0 auto;width:20px;height:${o.tiang || 160}px;background:#6E4F3A"></div>`);
      el.style.left = o.x + 'px'; el.style.top = o.y + 'px'; gsap.set(el, { xPercent: -50, yPercent: -100 });   // jangkar = kaki tiang
      return el;
    },

    coretan(tempat, o) {
      const w = o.w || 400, h = o.h || 260;
      let x = 20, y = h * 0.6, d = `M${x} ${y}`, s = o.seed || 3;
      const acak = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
      for (let i = 0; i < 26; i++) { x = 20 + acak() * (w - 40); y = 20 + acak() * (h - 40); d += ` L${x.toFixed(0)} ${y.toFixed(0)}`; }
      const id = 'cr' + Math.random().toString(36).slice(2, 7);
      const el = elemen(tempat, 'km-coretan', `width:${w}px;height:${h}px`,
        `<svg width="${w}" height="${h}" style="overflow:visible"><filter id="${id}"><feTurbulence baseFrequency=".9" numOctaves="2" seed="${o.seed || 3}"/><feDisplacementMap in="SourceGraphic" scale="6"/></filter>
          <path d="${d}" stroke="${o.warna || '#D9423A'}" stroke-width="${o.tebal || 7}" fill="none" stroke-linejoin="round" stroke-linecap="round" filter="url(#${id})" opacity=".9"/></svg>`);
      return tengah(el, o.x, o.y);
    },
    gambarCoretan(tl, el, t, dur = 1.2) {
      const p = el.querySelector('path'), L = p.getTotalLength();
      gsap.set(p, { strokeDasharray: L, strokeDashoffset: L });
      tl.to(p, { strokeDashoffset: 0, duration: dur, ease: 'none' }, t);
    },

    ctaSubscribe(tl, tempat, t, o = {}) {
      const el = elemen(tempat, 'km-cta', 'display:flex;gap:40px;align-items:center',
        `<div class="km-tombol" style="color:#fff;background:rgba(27,34,64,.82)">↪ ${o.share || 'SHARE'}</div>
         <div class="km-tombol km-sub" style="background:#E0524A;color:#fff">${o.subscribe || 'SUBSCRIBE'}</div>
         <svg class="km-kursor" viewBox="0 0 40 60" style="position:absolute;width:70px;left:110%;top:90%"><path d="M4 4 L4 50 L16 38 L26 58 L34 54 L24 34 L40 34Z" fill="#fff" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"/></svg>`);
      tengah(el, o.x, o.y);
      if (o.skala) gsap.set(el, { scale: o.skala });
      const sub = el.querySelector('.km-sub'), kursor = el.querySelector('.km-kursor');
      Komponen.munculDari(tl, el, t, 'pop');
      tl.to(kursor, { left: '78%', top: '30%', duration: 0.7, ease: 'power2.inOut' }, t + 0.5)
        .to(kursor, { scale: 0.8, duration: 0.08, yoyo: true, repeat: 1 }, t + 1.25)
        .to(sub, { scale: 0.92, duration: 0.08, yoyo: true, repeat: 1 }, t + 1.25)
        .call(() => { sub.style.background = '#8E8E8E'; sub.textContent = o.sudah || 'SUBSCRIBED'; }, null, t + 1.33);
      return el;
    },

    // ---------- lapisan layar (tidak ikut kamera) ----------
    labelSumber(layar, o) {
      const { h } = ukuranLayar(layar);
      const el = document.createElement('div');
      el.className = 'km-sumber'; el.textContent = o.teks;
      el.style.left = (o.x ?? 48) + 'px'; el.style.top = (o.y ?? h - 90) + 'px';
      layar.appendChild(el);
      return el;
    },

    sapuanWarna(tl, layar, t, o = {}) {
      const d = o.durasi || 0.9, arah = o.arah || 'kanan';
      const el = document.createElement('div'); el.className = 'km-layar'; el.style.background = o.warna || aksen();
      layar.appendChild(el);
      const sumbu = arah === 'kanan' || arah === 'kiri' ? 'xPercent' : 'yPercent', s = arah === 'kanan' || arah === 'bawah' ? 1 : -1;
      gsap.set(el, { [sumbu]: -100 * s });
      tl.to(el, { [sumbu]: 0, duration: d / 2, ease: 'power3.in' }, t).to(el, { [sumbu]: 100 * s, duration: d / 2, ease: 'power3.out' }, t + d / 2);
      return t + d / 2;
    },

    iris(tl, layar, t, o = {}) {
      const d = o.durasi || 1.0, { w, h } = ukuranLayar(layar), R = Math.hypot(w, h) / 2 + 20;
      const warna = o.warna || aksen(), cincin = o.cincin || (window.Karakter ? Karakter.campur(warna, 1.35) : warna);
      const tutup = document.createElement('div'); tutup.className = 'km-layar';
      tutup.innerHTML = `<div style="position:absolute;inset:0;background:${cincin};clip-path:circle(var(--r1) at 50% 50%)"></div><div style="position:absolute;inset:0;background:${warna};clip-path:circle(var(--r2) at 50% 50%)"></div>`;
      const buka = document.createElement('div'); buka.className = 'km-layar';
      buka.style.cssText += `;background:${warna};-webkit-mask-image:radial-gradient(circle at 50% 50%, transparent var(--r3), #000 calc(var(--r3) + 1px));mask-image:radial-gradient(circle at 50% 50%, transparent var(--r3), #000 calc(var(--r3) + 1px));visibility:hidden`;
      layar.appendChild(tutup); layar.appendChild(buka);
      gsap.set(tutup, { '--r1': '0px', '--r2': '0px' }); gsap.set(buka, { '--r3': '0px' });
      tl.to(tutup, { '--r1': R + 'px', duration: d * 0.45, ease: 'power2.in' }, t)
        .to(tutup, { '--r2': R + 'px', duration: d * 0.4, ease: 'power2.in' }, t + d * 0.08)
        .set(tutup, { visibility: 'hidden' }, t + d * 0.5).set(buka, { visibility: 'visible' }, t + d * 0.5)
        .to(buka, { '--r3': R + 'px', duration: d * 0.5, ease: 'power2.out' }, t + d * 0.5)
        .set(buka, { visibility: 'hidden' }, t + d);
      return t + d * 0.5;
    },

    panelGeser(tl, layar, t, o = {}) {
      const d = o.durasi || 1.0, warna = o.warna || [aksen(), '#3CC8A8', '#1F4FBF'];
      const els = warna.map((c, i) => {
        const el = document.createElement('div'); el.className = 'km-layar';
        el.style.cssText += `;background:${c};left:${(i * 100) / warna.length}%;width:${100 / warna.length + 0.5}%`;
        layar.appendChild(el); gsap.set(el, { yPercent: -100 }); return el;
      });
      els.forEach((el, i) => tl.to(el, { yPercent: 0, duration: d * 0.35, ease: 'power3.in' }, t + i * d * 0.06)
        .to(el, { yPercent: 100, duration: d * 0.35, ease: 'power3.out' }, t + d * 0.55 + i * d * 0.06));
      return t + d * 0.5;
    },

    /**
     * Logo asli dari profil, sesudah hook. o: { src, srcGelap, latar, ukuran, durasi, teks }
     *   durasi   = lama tampil (default 2,5 dtk). Lewat video.js, sutradara memakai VIDEO.logo.jeda sebagai durasi
     *              dan narasi berhenti selama itu (template.html), plus musik logo (sfx 'logo').
     *   src      = logo untuk latar terang;  srcGelap = versi untuk latar gelap/berwarna (mis. logo-putih.png)
     *   latar    = warna layar (default aksen). Versi logo dipilih otomatis dari terang-gelapnya latar.
     *   ukuran   = lebar logo, pecahan sisi pendek layar (lencana bulat ±0,45; wordmark memanjang ±0,75).
     */
    logoPembuka(tl, layar, t, o = {}) {
      const d = o.durasi || 2.5, { w, h } = ukuranLayar(layar), u = Math.min(w, h);
      const latar = o.latar || aksen();
      if (o.srcGelap && latarGelap(latar)) o = { ...o, src: o.srcGelap };
      const el = document.createElement('div'); el.className = 'km-layar';
      el.style.cssText += `;background:${latar};display:flex;align-items:center;justify-content:center`;
      el.innerHTML = `<svg style="position:absolute;inset:0" width="100%" height="100%">${[0.22, 0.32, 0.42].map((k, i) =>
        `<circle class="km-gelang" cx="50%" cy="50%" r="${u * k}" fill="none" stroke="#fff" stroke-opacity="${0.35 - i * 0.1}" stroke-width="${6 - i}" stroke-dasharray="${u * 0.04} ${u * 0.03}"/>`).join('')}</svg>
        ${o.src ? `<img src="${o.src}" style="position:relative;width:${u * (o.ukuran || 0.42)}px;max-width:${w * 0.86}px;height:auto">` : `<div style="position:relative;font:800 ${u * 0.12}px ${FONT};color:#fff">${o.teks || ''}</div>`}`;
      layar.appendChild(el);
      const logo = el.lastElementChild;
      const TUTUP = 'circle(0% at 50% 50%)', BUKA = 'circle(75% at 50% 50%)';   // nilai eksplisit: dari "none" GSAP tidak bisa menginterpolasi
      gsap.set(el, { autoAlpha: 0, clipPath: TUTUP });
      tl.set(el, { autoAlpha: 1 }, t)
        .fromTo(el, { clipPath: TUTUP }, { clipPath: BUKA, duration: 0.4, ease: 'power3.out', immediateRender: false }, t)
        .from(logo, { scale: 0.3, rotation: -8, duration: Math.min(0.6, d * 0.45), ease: 'back.out(2.2)' }, t + Math.min(0.25, d * 0.15))
        .from(el.querySelectorAll('.km-gelang'), { scale: 0.6, opacity: 0, transformOrigin: '50% 50%', stagger: 0.08, duration: 0.6, ease: 'power3.out' }, t + 0.3)
        .to(el.querySelectorAll('.km-gelang'), { rotation: 40, transformOrigin: '50% 50%', duration: d, ease: 'none' }, t + 0.3)
        // logo "bernapas" pelan selama ditahan, supaya jeda 2–3 dtk tidak terasa beku
        .to(logo, { scale: d > 1.6 ? 1.05 : 1, duration: Math.max(0.3, (d - 1.35) / 2), yoyo: true, repeat: 1, ease: 'sine.inOut' }, t + 0.85)
        .fromTo(el, { clipPath: BUKA }, { clipPath: TUTUP, duration: 0.4, ease: 'power3.in', immediateRender: false }, t + d - 0.4)
        .set(el, { autoAlpha: 0 }, t + d);
      return t + d;
    },
  };

  window.Komponen = Komponen;
})();
