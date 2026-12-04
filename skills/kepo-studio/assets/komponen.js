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
 *
 * Di atas layar (tidak ikut kamera) — `layar` = elemen #layar:
 *   Komponen.labelSumber(layar, { teks: 'SUMBER: WHO, 2024' })
 *   const tutup = Komponen.sapuanWarna(tl, layar, t, { warna })   → detik layar tertutup penuh (pindah kamera di sini)
 *   const tutup = Komponen.iris(tl, layar, t, { warna })
 *   const tutup = Komponen.panelGeser(tl, layar, t, { warna: [a, b, c] })
 *   const selesai = Komponen.logoPembuka(tl, layar, t, { src: 'logo.png', latar })
 *   Komponen.munculDari(tl, el, t, 'pop'|'bawah'|'kiri'|'kanan'|'tumbuh')  cara masuk standar
 */
(function () {
  const TINTA = '#1B2240';
  const FONT = "var(--font, 'Plus Jakarta Sans', sans-serif)";
  const fontAktif = () => getComputedStyle(document.documentElement).getPropertyValue('--font').trim() || "'Plus Jakarta Sans', sans-serif";
  const aksen = () => getComputedStyle(document.documentElement).getPropertyValue('--aksen').trim() || '#FF6B2C';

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
    hati: (c) => `<path d="M50 88 C10 60 8 30 28 20 C40 14 50 24 50 32 C50 24 60 14 72 20 C92 30 90 60 50 88Z" fill="${c}"/>`,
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
        `<div class="km-tombol" style="color:#fff">↪ ${o.share || 'SHARE'}</div>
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

    logoPembuka(tl, layar, t, o = {}) {
      const d = o.durasi || 1.8, { w, h } = ukuranLayar(layar), u = Math.min(w, h);
      const el = document.createElement('div'); el.className = 'km-layar';
      el.style.cssText += `;background:${o.latar || aksen()};display:flex;align-items:center;justify-content:center`;
      el.innerHTML = `<svg style="position:absolute;inset:0" width="100%" height="100%">${[0.22, 0.32, 0.42].map((k, i) =>
        `<circle class="km-gelang" cx="50%" cy="50%" r="${u * k}" fill="none" stroke="#fff" stroke-opacity="${0.35 - i * 0.1}" stroke-width="${6 - i}" stroke-dasharray="${u * 0.04} ${u * 0.03}"/>`).join('')}</svg>
        ${o.src ? `<img src="${o.src}" style="position:relative;width:${u * (o.ukuran || 0.42)}px;height:auto">` : `<div style="position:relative;font:800 ${u * 0.12}px ${FONT};color:#fff">${o.teks || ''}</div>`}`;
      layar.appendChild(el);
      const logo = el.lastElementChild;
      gsap.set(el, { autoAlpha: 0 });
      tl.set(el, { autoAlpha: 1 }, t)
        .from(el, { clipPath: 'circle(0% at 50% 50%)', duration: 0.4, ease: 'power3.in' }, t)
        .from(logo, { scale: 0.3, rotation: -8, duration: 0.6, ease: 'back.out(2.2)' }, t + 0.25)
        .from(el.querySelectorAll('.km-gelang'), { scale: 0.6, opacity: 0, transformOrigin: '50% 50%', stagger: 0.08, duration: 0.6, ease: 'power3.out' }, t + 0.3)
        .to(el.querySelectorAll('.km-gelang'), { rotation: 40, transformOrigin: '50% 50%', duration: d, ease: 'none' }, t + 0.3)
        .to(el, { clipPath: 'circle(0% at 50% 50%)', duration: 0.4, ease: 'power3.in' }, t + d - 0.4)
        .set(el, { autoAlpha: 0 }, t + d);
      gsap.set(el, { clipPath: 'circle(75% at 50% 50%)' });
      return t + d;
    },
  };

  window.Komponen = Komponen;
})();
