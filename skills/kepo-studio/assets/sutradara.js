/*
 * sutradara.js — format adegan kepo-studio (MIT)
 *
 * Video ditulis sebagai DATA (`VIDEO` di video.js), bukan kode animasi. Sutradara mengubahnya
 * menjadi set berlapis, pemeran, kamera, teks, dan akting yang selalu ikut narasi. Aturan gaya
 * (tokoh tak pernah membeku, teks = ucapan, kamera tak keluar set, satu ide di layar) dijamin
 * oleh kode ini, bukan oleh ingatan agent. Lengkapnya: references/format-adegan.md
 *
 *   window.VIDEO = {
 *     naskah: 'Teks narasi lengkap …',          // dipakai untuk timing sketsa sebelum audio ada
 *     logo: { teks: 'KEPO', pada: 'frasa' },    // opsional, sesudah hook
 *     adegan: [
 *       { set: 'belajar', tokoh: { bima: { ekspresi: 'bingung' } }, kamera: 'lebar',
 *         ketukan: [
 *           { frasa: 'kok server', kamera: 'medium:bima', bima: 'garukKepala', label: 'server' },
 *           { frasa: 'panas', bima: { aksi: 'kaget', ekspresi: 'kaget' }, label: { kata: 'panas', aksen: true } },
 *         ] },
 *       { set: 'server', mulai: 'ternyata', masuk: 'whip', bicara: 'kepo',
 *         tokoh: { kepo: {}, bebek: { posisi: 'kanan' } }, ketukan: [ … ] },
 *     ],
 *   };
 *
 * Sutradara.jalankan(VIDEO, ctx)  — dipanggil template.html; ctx berisi tl, dunia, layar, W, H, DURASI,
 *                                    sorot, label, angka, waktu (fungsi milik template)
 * Sutradara.transkripSintetis(naskah, opsi) — transkrip perkiraan untuk fase sketsa
 */
(function () {
  const MANUSIA = ['bima', 'kirana'];
  // tinggi pemeran lain relatif terhadap tinggi manusia di set yang sama
  const SKALA = { kepo: 0.55, bebek: 0.12, makhluk: 0.62, orang: 0.88, anjing: 0.34 };
  const SKALA_MEJA = { kepo: 0.42, bebek: 0.1, makhluk: 0.45, orang: 0.8, anjing: 0.3 };   // berdiri DI ATAS meja
  // letak wajah (pecahan tinggi kotak dari atas)
  const WAJAH = { bima: 0.32, kirana: 0.32, kepo: 0.42, bebek: 0.45, makhluk: 0.5, orang: 0.2, anjing: 0.38 };
  // panggung tiap set: 'meja' = manusia di balik meja/konter; 'lantai' = berdiri di lantai.
  // Opsi (pasangan [lanskap, potret]): tinggi (× tinggi layar), f (bagian tubuh di atas garis dasar),
  // dasar (nama titik garis dasar, default 'meja'), pusat & jarak slot (× lebar layar).
  const PANGGUNG = {
    belajar: { mode: 'meja' }, klinik: { mode: 'meja', tinggi: [0.8, 0.5] },
    malam: { mode: 'meja', dasar: 'layar', tinggi: [0.8, 0.56], f: [0.6, 0.6] },
    toko: { mode: 'meja', tinggi: [0.88, 0.55], f: [0.66, 0.66] },
    'cina-kuno': { mode: 'meja', pusat: [0.36, 0.5], jarak: [0.14, 0.24] },
    server: { mode: 'lantai' }, jalan: { mode: 'lantai' },
    infografis: { mode: 'lantai', lantai: 0.94 }, konsep: { mode: 'lantai', lantai: 0.9 }, diagram: { mode: 'lantai', lantai: 0.9 },
    kamar: { mode: 'lantai', lantai: 0.9 }, 'kamar-mandi': { mode: 'lantai', lantai: 0.9 }, kelas: { mode: 'meja' }, dapur: { mode: 'meja', f: [0.8, 0.72] },
    panggung: { mode: 'lantai', lantai: 0.9 }, 'studio-dj': { mode: 'lantai', lantai: 0.9 }, penampang: { mode: 'lantai', lantai: 0.9 },
    bilik: { mode: 'lantai', lantai: 0.9 }, partitur: { mode: 'lantai', lantai: 0.9 },
  };
  const ZOOM = { lebar: 1.03, penuh: 1.15, medium: 1.4, dekat: 1.7, ekstrem: 2.7, titik: 1.4, detail: 2.4 };
  // sudut kamera 2.5D (references/sinematografi.md): rx = dongak, r = putar (dutch)
  const SUDUT = { datar: {}, rendah: { rx: 9 }, tinggi: { rx: -9 }, miring: { r: 6 }, 'miring-kiri': { r: -6 } };
  const GERAK = ['dorong', 'tarik', 'geser', 'geser-kiri', 'orbit', 'orbit-kiri', 'naik', 'turun', 'goyang', 'vertigo'];
  const TERANG = ['klinik', 'jalan', 'toko'];                    // latar terang: judul raksasa memakai warna tinta
  const KUNCI = ['frasa', 't', 'ke', 'geser', 'kamera', 'bicara', 'label', 'angka', 'kartu', 'poin', 'balon', 'lencana',
    'batang', 'papan', 'coretan', 'sumber', 'cta', 'sfx', 'catatan', 'di', 'fokus'];
  const SFX = ['pop', 'pop-aksen', 'whoosh', 'whoosh-cepat', 'ding', 'boing', 'klik', 'teng', 'salah', 'tik', 'transisi', 'kaget', 'logo'];
  const GESTUR = ['angguk', 'geleng', 'lihat', 'miring', 'condong', 'garukKepala', 'tepukJidat', 'angkatBahu', 'tegas',
    'kaget', 'lompat', 'gemetar', 'lambai', 'tunjuk', 'tunjukAtas', 'sorak', 'panik', 'pegang', 'pinggang', 'diam',
    'jalan', 'masuk', 'keluar', 'menguap', 'tertidur', 'bangun', 'sapu', 'kerja', 'minum'];
  const TEMPAT = {                                     // titik preset, pecahan pandangan kamera saat itu
    atas: [0.5, 0.15], bawah: [0.5, 0.86], tengah: [0.5, 0.45], kiri: [0.27, 0.42], kanan: [0.73, 0.42],
    'kiri-atas': [0.27, 0.17], 'kanan-atas': [0.73, 0.17], 'kiri-bawah': [0.27, 0.84], 'kanan-bawah': [0.73, 0.84],
  };
  const batas = (v, a, b) => (a > b ? (a + b) / 2 : Math.min(b, Math.max(a, v)));

  /** Transkrip perkiraan dari teks naskah (fase sketsa, sebelum voice-over ada). */
  function transkripSintetis(naskah, opsi = {}) {
    const laju = opsi.laju || 1;                       // 1 = normal; 1.2 = lebih cepat
    const tanpaSpasi = /[฀-๿぀-ヿ㐀-鿿가-힯]/;
    const kata = [];
    let t = 0.3;
    naskah.replace(/\s+/g, ' ').trim().split(' ').forEach((tok) => {
      const potong = tanpaSpasi.test(tok) ? [...tok] : [tok];
      potong.forEach((p, i) => {
        const d = (tanpaSpasi.test(p) ? 0.22 : 0.1 + 0.055 * p.replace(/[^\p{L}\p{N}]/gu, '').length) / laju;
        kata.push({ teks: p, mulai: +t.toFixed(3), selesai: +(t + d * 0.92).toFixed(3) });
        t += d;
        if (i === potong.length - 1 || /[。！？、，]/.test(p)) {
          if (/[.!?…。！？]["')\]]?$/.test(p)) t += 0.45 / laju;
          else if (/[,;:、，]["')\]]?$/.test(p)) t += 0.2 / laju;
        }
      });
    });
    return { durasi: +(t + 0.8).toFixed(2), kata, sintetis: true };
  }

  function jalankan(VIDEO, ctx) {
    const { tl, dunia, layar, W, H, DURASI, sorot, label, angka, waktu } = ctx;
    const gerakKamera = ctx.gerakKamera || (() => awas('template.html lama: gerak kamera tidak tersedia — salin ulang assets/template.html'));
    const tambahAudio = ctx.tambahAudio || ((item) => { window.__audio = window.__audio || []; window.__audio.push(item); });
    const POTRET = H > W;
    const peringatan = [];
    const awas = (m) => { peringatan.push(m); console.warn('[sutradara] ' + m); };
    if (!VIDEO || !Array.isArray(VIDEO.adegan) || !VIDEO.adegan.length) throw new Error('VIDEO.adegan kosong. Lihat references/format-adegan.md');

    function tambahSfx(nilai, t) {
      daftar(nilai).forEach((v) => {
        const o = typeof v === 'string' ? { nama: v } : { ...v };
        const tSfx = Math.max(0, (o.frasa ? kapan(o, t) : t) + (o.frasa ? 0 : (o.geser || 0)));
        if (o.src) { tambahAudio({ src: o.src, mulai: tSfx, volume: o.volume ?? 0.55, peran: 'sfx' }); return; }
        const nama = o.nama || o.sfx;
        if (!nama) return;
        if (!SFX.includes(nama)) awas(`sfx "${nama}" tidak ada di pustaka bawaan (${SFX.join(', ')})`);
        tambahAudio({ sfx: nama, mulai: tSfx, volume: o.volume ?? 0.55, peran: 'sfx' });
      });
    }

    if (VIDEO.musik) {
      const m = typeof VIDEO.musik === 'string' ? { src: VIDEO.musik } : VIDEO.musik;
      if (m.src) tambahAudio({ mulai: 0, volume: 0.22, duck: true, loop: true, fadeOut: 1.5, peran: 'musik', ...m });
    }

    /**
     * detik dari frasa / angka / { frasa, ke, geser }.
     * Frasa tanpa `ke` dicari mulai dari awal adegan yang sedang disusun (`lingkup`), jadi kata yang
     * sudah diucapkan di adegan sebelumnya ("kulkas" di hook lalu di callback) tetap jatuh di tempatnya.
     * `ke: n` = kemunculan ke-n dihitung dari awal transkrip.
     */
    let lingkup = 0;
    const kapan = (x, cadangan = 0, sejak = lingkup) => {
      if (x == null) return cadangan;
      if (typeof x === 'number') return x;
      if (typeof x === 'string') return waktu(x, cadangan, 1, sejak);
      return (x.t ?? (x.ke ? waktu(x.frasa, cadangan, x.ke, 0) : waktu(x.frasa, cadangan, 1, sejak))) + (x.geser || 0);
    };

    // ---------- 1. waktu tiap adegan (berurutan: adegan berikutnya dicari sesudah yang sebelumnya) ----------
    const AD = [];
    VIDEO.adegan.forEach((a, i) => AD.push({ ...a, i, mulai: i === 0 ? 0 : kapan(a.mulai, (i * DURASI) / VIDEO.adegan.length, AD[i - 1].mulai + 0.05) }));
    AD.forEach((a, i) => {
      a.selesai = i < AD.length - 1 ? AD[i + 1].mulai : DURASI;
      if (a.selesai <= a.mulai) throw new Error(`Adegan ${i + 1} (${a.set}): mulai ${a.mulai.toFixed(2)} dtk tidak sesudah adegan sebelumnya.`);
    });

    // ---------- 2. pasang set (berdampingan, tanpa celah) dan pemeran ----------
    const kam = { x: W / 2, y: H / 2, z: 1 };                       // posisi kamera terakhir (dipakai untuk menaruh teks)
    AD.forEach((a) => {
      if (!Dunia.SET[a.set]) throw new Error(`Set tidak dikenal: "${a.set}". Pilihan: ${Object.keys(Dunia.SET).join(', ')}`);
      a.sx = a.i * W;
      a.S = Dunia.pasang(dunia, a.set, { seed: a.i * 7 + 3, ...(a.opsi || {}), x: a.sx, y: 0, w: W, h: H });
      a.cfg = PANGGUNG[a.set] || { mode: 'lantai' };
      a.mejaY = a.S.titik.meja ? a.S.titik.meja.y : null;
      const dasar = a.cfg.dasar && a.S.titik[a.cfg.dasar];
      a.dasarY = dasar ? dasar.y : a.mejaY;                                   // garis yang menutup badan bawah tokoh
      const pilih = (v, d) => (Array.isArray(v) ? v[POTRET ? 1 : 0] : v ?? d);
      a.ukur = { tinggi: pilih(a.cfg.tinggi, null), f: pilih(a.cfg.f, POTRET ? 0.72 : 0.62), pusat: pilih(a.cfg.pusat, null), jarak: pilih(a.cfg.jarak, null) };
      if (a.cfg.mode === 'meja' && a.mejaY == null) a.cfg = { mode: 'lantai' };
      a.lantaiY = a.S.titik.lantai ? a.S.titik.lantai.y : H * (a.cfg.lantai || 0.86);
      a.T = {};
      const nama = Object.keys(a.tokoh || {});
      const biasa = nama.filter((n) => (a.tokoh[n] || {}).posisi !== 'ots');           // OTS tidak memakai slot
      const otomatis = { 1: ['tengah'], 2: ['kiri', 'kanan'], 3: ['kiri', 'tengah', 'kanan'] }[biasa.length] || [];
      nama.forEach((n) => pasangTokoh(a, n, { posisi: otomatis[biasa.indexOf(n)], ...(a.tokoh[n] || {}) }));
      Dunia.hidupkan(tl, a.S, a.selesai - a.mulai + 0.5, a.mulai);
    });

    function slotX(a, posisi) {
      if (typeof posisi === 'number') return posisi * W;
      if (posisi && typeof posisi === 'object') return posisi.x * W;
      const meja = a.cfg.mode === 'meja';
      const pusat = a.ukur.pusat != null ? a.ukur.pusat * W : meja && a.S.titik.subjek ? a.S.titik.subjek.x - a.sx : W / 2;
      const jarak = W * (a.ukur.jarak ?? (POTRET ? 0.24 : meja ? 0.18 : 0.22));
      const m = { kiri: -1, tengah: 0, kanan: 1, 'kiri-jauh': -1.6, 'kanan-jauh': 1.6 }[posisi || 'tengah'];
      if (m === undefined) awas(`posisi "${posisi}" tidak dikenal (kiri, tengah, kanan, kiri-jauh, kanan-jauh, ots, atau angka 0–1)`);
      return batas(pusat + (m || 0) * jarak, W * 0.12, W * 0.88);
    }

    function pasangTokoh(a, kunci, o) {
      const pemeran = o.pemeran || kunci.replace(/\d+$/, '');
      const def = Karakter.PEMERAN[pemeran];
      if (!def) throw new Error(`Pemeran tidak dikenal: "${pemeran}" (adegan ${a.i + 1}). Pilihan: ${Object.keys(Karakter.PEMERAN).join(', ')}`);
      if (o.berbaring) return pasangBerbaring(a, kunci, o, pemeran, def);
      const manusia = MANUSIA.includes(pemeran);
      const meja = a.cfg.mode === 'meja';
      const ots = o.posisi === 'ots';
      const dasar = H * (a.ukur.tinggi ?? (meja ? (POTRET ? 0.46 : 0.72) : (POTRET ? 0.36 : 0.62)));
      let tinggi = dasar * (manusia ? 1 : (meja ? SKALA_MEJA : SKALA)[pemeran] ?? 0.6) * (o.skala || 1);
      if (o.tinggi) tinggi = o.tinggi <= 2 ? o.tinggi * H : o.tinggi;
      if (ots) tinggi = H * (POTRET ? 0.8 : 1.3) * (o.skala || 1);
      const w = tinggi / def.rasio;
      const x = ots ? (POTRET ? W * 0.12 : W * 0.11 + w / 2) : batas(slotX(a, o.posisi), w * 0.45 + W * 0.02, W - w * 0.45 - W * 0.02);   // tak terpotong tepi
      const cermin = o.cermin ?? (!ots && x > W / 2 + 1);
      const sudut = ots ? 'belakang' : (o.sudut || (o.samping ? 'samping' : o.belakang ? 'belakang' : 'depan'));
      if (!['depan', 'samping', 'belakang'].includes(sudut)) awas(`${kunci}: sudut "${sudut}" tidak dikenal (depan, samping, belakang)`);
      if (sudut === 'samping' && !def.samping) awas(`${kunci}: ${pemeran} belum punya tampak samping, dipakai tampak depan (yang punya: ${Object.keys(Karakter.PEMERAN).filter((n) => Karakter.PEMERAN[n].samping).join(', ')})`);
      const opsi = { ...o, tinggi, cermin, sudut, belakang: sudut === 'belakang', samping: sudut === 'samping' };
      ['posisi', 'pemeran', 'skala'].forEach((k) => delete opsi[k]);
      let tempat = a.S.subjek, top, bayang = null;
      if (ots) { tempat = a.S.depanSubjek; top = POTRET ? H * 0.47 : H * 0.157; }
      else if (pemeran === 'makhluk') { top = H * (o.y ?? 0.5) - tinggi * 0.52; }
      else if (meja && manusia) { top = a.dasarY - tinggi * a.ukur.f; }
      else {
        const lantai = meja ? a.mejaY : a.lantaiY + (o.y ? o.y * H - a.lantaiY : 0);
        if (meja) tempat = a.S.dekat;                         // maskot/bebek berdiri di atas meja
        bayang = Dunia.bayangan(tempat, x, lantai, w * 0.85, 0.32);
        top = lantai - tinggi * 0.97;
      }
      const svg = Karakter.pasang(tempat, pemeran, opsi);
      svg._ots = ots;
      svg.style.position = 'absolute';
      svg.style.left = x - w / 2 + 'px'; svg.style.top = top + 'px';
      a.T[kunci] = { svg, pemeran, x, top, tinggi, w, dx: 0, bayang, a };
      svg._rentang = [a.mulai, a.selesai];
      Karakter.hidup(tl, svg, a.selesai - a.mulai + 0.3, { mulai: a.mulai, seed: a.i * 31 + Object.keys(a.T).length * 7 });
    }

    /**
     * Tokoh berbaring (tidur, sakit, malas): { berbaring: true | 'kasur' | 'lantai', posisi, tinggi, skala, ekspresi, zzz }
     * Kasur berdiri di lantai set (pusatnya di `posisi`), kepala di bantal, selimut menutup badan, "Z" melayang
     * (zzz: false untuk mematikan). Ekspresi default 'tidur'. Gestur kepala tetap bisa dipakai (bangun, menguap…).
     */
    function pasangBerbaring(a, kunci, o, pemeran, def) {
      const lantai = a.cfg.mode === 'meja' ? a.mejaY : a.lantaiY;
      const tinggi = o.tinggi ? (o.tinggi <= 2 ? o.tinggi * H : o.tinggi) : H * (POTRET ? 0.2 : 0.31) * (o.skala || 1);
      const w = tinggi / def.rasio, tKasur = tinggi * 0.88, k = tKasur / 200;
      const x = slotX(a, o.posisi), tempat = a.S.subjek;
      const pakaiKasur = o.berbaring !== 'lantai';
      const kasur = pakaiKasur ? Komponen.benda(tempat, 'kasur', { x, y: lantai, tinggi: tKasur }) : null;
      // kepala (±0,27 tinggi di atas pusat SVG) diputar -90° → ke kiri, tepat di atas bantal
      const bantalX = pakaiKasur ? x - 220 * k + 101 * k : x - tinggi * 0.3, bantalY = pakaiKasur ? lantai - tKasur + 92 * k : lantai - w * 0.35;
      const cx = bantalX + tinggi * 0.25, cy = bantalY;
      const opsi = { ...o, tinggi, cermin: false, sudut: 'depan', ekspresi: o.ekspresi || 'tidur' };
      ['posisi', 'pemeran', 'skala', 'berbaring', 'zzz'].forEach((n) => delete opsi[n]);
      const svg = Karakter.pasang(tempat, pemeran, opsi);
      svg.style.position = 'absolute';
      svg.style.left = cx - w / 2 + 'px'; svg.style.top = cy - tinggi / 2 + 'px';
      gsap.set(svg, { rotation: -90, transformOrigin: '50% 50%' });
      if (kasur) tempat.appendChild(kasur.selimut);           // lapis: kasur → tokoh → selimut
      svg._berbaring = true;
      a.T[kunci] = { svg, pemeran, x: cx, top: cy - w / 2, tinggi: w, w: tinggi, dx: 0, bayang: null, a, kasur };
      svg._rentang = [a.mulai, a.selesai];
      Karakter.hidup(tl, svg, a.selesai - a.mulai + 0.3, { mulai: a.mulai, kuat: 0.4, seed: a.i * 31 + 5 });
      if (o.zzz !== false) {
        const z = Komponen.lencana(tempat, { ikon: 'zzz', ukuran: tinggi * 0.35, warna: '#1B2240', warnaIkon: '#fff', x: bantalX - tinggi * 0.15, y: cy - tinggi * 0.5 });
        gsap.set(z, { autoAlpha: 0 });
        tl.to(z, { autoAlpha: 1, duration: 0.3 }, a.mulai + 0.3)
          .to(z, { y: '-=24', duration: 1.1, yoyo: true, repeat: Math.ceil((a.selesai - a.mulai) / 1.1), ease: 'sine.inOut' }, a.mulai + 0.3);
      }
    }

    // ---------- 3. kamera ----------
    function bingkai(a, spek) {
      const s = typeof spek === 'object' ? spek : null;
      let x = W / 2, y = H / 2, z = ZOOM.lebar;
      if (s) { x = (s.x ?? 0.5) * W; y = (s.y ?? 0.5) * H; z = s.z || 1.3; }
      else if (spek && spek !== 'lebar') {
        const [jenis, sasaran, zz] = String(spek).split(':');
        if (jenis === 'titik') {
          const p = a.S.titik[sasaran];
          if (!p) awas(`kamera "${spek}": titik "${sasaran}" tidak ada di set ${a.set} (ada: ${Object.keys(a.S.titik).join(', ')})`);
          else { x = p.x - a.sx; y = p.y; z = Number(zz) || ZOOM.titik; }
        } else if (jenis === 'detail') {
          const p = a.S.titik[sasaran], q = a.T[sasaran];
          if (p) { x = p.x - a.sx; y = p.y; } else if (q) { x = q.x + q.dx; y = q.top + q.tinggi * 0.7; }
          else awas(`kamera "${spek}": "${sasaran}" bukan titik set atau tokoh di adegan ${a.i + 1}`);
          z = Number(zz) || ZOOM.detail;
        } else if (jenis === 'penuh') {
          const ts = (sasaran || '').split(',').map((n) => a.T[n.trim()]).filter(Boolean);
          if (!ts.length) awas(`kamera "${spek}": tokoh tidak ada di adegan ${a.i + 1}`);
          else {
            const xs = ts.map((t) => t.x + t.dx), atas = Math.min(...ts.map((t) => t.top)), bawah = Math.max(...ts.map((t) => t.top + t.tinggi));
            x = (Math.min(...xs) + Math.max(...xs)) / 2; y = (atas + bawah) / 2 + (bawah - atas) * 0.04;
            z = Number(zz) || Math.max(1.03, Math.min(2.2, (H * 0.8) / (bawah - atas)));
          }
        } else if (jenis === 'medium' || jenis === 'dekat' || jenis === 'ekstrem') {
          const ts = (sasaran || '').split(',').map((n) => a.T[n.trim()]).filter(Boolean);
          if (!ts.length) awas(`kamera "${spek}": tokoh tidak ada di adegan ${a.i + 1}`);
          else {
            const xs = ts.map((t) => t.x + t.dx);
            x = (Math.min(...xs) + Math.max(...xs)) / 2;
            z = Number(zz) || ZOOM[jenis];
            if (jenis === 'ekstrem' && !zz)                              // mata–mulut selebar layar, ubun-ubun & dagu terpotong
              z = Math.max(ZOOM.ekstrem, Math.min(5, POTRET ? W / (ts[0].w * 0.7) : H / (ts[0].tinggi * 0.42)));
            if (jenis === 'dekat') y = ts.reduce((p, t) => p + t.top + t.tinggi * (WAJAH[t.pemeran] ?? 0.4), 0) / ts.length;
            else if (jenis === 'ekstrem') y = ts.reduce((p, t) => p + t.top + t.tinggi * ((WAJAH[t.pemeran] ?? 0.4) + 0.02), 0) / ts.length;   // mata–mulut memenuhi layar, kepala terpotong
            else y = Math.min(...ts.map((t) => t.top + t.tinggi * 0.03)) - (0.12 * H) / z + H / (2 * z);   // kepala utuh, ada ruang di atasnya
            const lebar = Math.max(...xs) - Math.min(...xs) + Math.max(...ts.map((t) => t.w));
            if (ts.length > 1) z = Math.max(1.05, Math.min(z, (W * 0.85) / lebar));
          }
        } else awas(`kamera "${spek}" tidak dikenal (lebar, penuh:nama, medium:nama, dekat:nama, ekstrem:nama, detail:titik|nama, titik:nama, atau { x, y, z })`);
      }
      const hw = W / (2 * z), hh = H / (2 * z), m = 6;
      return { x: a.sx + batas(x, hw + m, W - hw - m), y: batas(y, hh + m, H - hh - m), z };
    }
    /**
     * spek kamera: teks/objek {x,y,z} (bingkai) atau { ke, durasi, potong, sudut, gerak, fokus }.
     * Tiap perpindahan mengembalikan sudut ke datar kecuali `sudut` diisi — sudut & gerak dipakai karena
     * konsep kalimat membutuhkannya, bukan hiasan (references/sinematografi.md).
     */
    const urai = (k) => (k && typeof k === 'object' && (k.ke != null || k.sudut || k.gerak || k.fokus) ? { ...k } : { ke: k });
    function arahkan(a, spek, t, dur = 1.0, ease = 'power2.inOut') {
      const k = urai(spek);
      const b = bingkai(a, k.ke ?? 'lebar');
      if (k.sudut && !SUDUT[k.sudut]) awas(`kamera: sudut "${k.sudut}" tidak dikenal (${Object.keys(SUDUT).join(', ')})`);
      const sd = { r: 0, rx: 0, ry: 0, px: 0, py: 0, ...(SUDUT[k.sudut] || {}) };
      if (k.sudut === 'rendah') b.y += (H * 0.05) / b.z;                   // lensa di bawah: subjek naik di bingkai
      if (k.sudut === 'tinggi') b.y -= (H * 0.05) / b.z;
      const g = k.gerak, masukDur = k.potong ? 0 : Math.min(dur, 0.8);
      // gerak tidak boleh melewati akhir adegan: tween yang masih jalan akan menarik kamera kembali ke set lama
      const sisa = (a.selesai ?? Infinity) - t - (g && !['goyang', 'vertigo'].includes(g) ? masukDur : 0) - 0.08;
      const D = Math.max(0.3, Math.min(k.durasi ?? (g ? 2.6 : dur), sisa));
      if (g && !GERAK.includes(g)) awas(`kamera: gerak "${g}" tidak dikenal (${GERAK.join(', ')})`);
      const arah = /-kiri$/.test(g || '') ? -1 : 1;
      // titik awal gerak (kamera tiba di sini dulu, lalu bergerak ke b selama D)
      const awal = { ...b, ...sd };
      if (g === 'dorong') awal.z = b.z * 0.84;
      if (g === 'tarik') awal.z = b.z * 1.22;
      if (g && g.startsWith('geser')) { awal.x = b.x - (arah * W * 0.07) / b.z; awal.px = -arah * 26; sd.px = arah * 26; }
      if (g && g.startsWith('orbit')) { awal.ry = -arah * 7; sd.ry = arah * 7; awal.px = -arah * 40; sd.px = arah * 40; }
      if (g === 'naik') { awal.y = b.y + (H * 0.1) / b.z; awal.rx = sd.rx + 7; awal.py = 22; sd.py = 0; }
      if (g === 'turun') { awal.y = b.y - (H * 0.1) / b.z; awal.rx = sd.rx - 7; awal.py = -22; sd.py = 0; }
      const [lainAwal, lainAkhir] = [awal, sd].map((o) => ({ r: o.r, rx: o.rx, ry: o.ry, px: o.px, py: o.py }));
      const bergerak = g && !['goyang', 'vertigo'].includes(g);
      if (bergerak) {
        sorot(t, awal.x, awal.y, awal.z, masukDur, ease, lainAwal);
        const t1 = t + masukDur;
        sorot(t1, b.x, b.y, b.z, D, 'sine.inOut', lainAkhir);
      } else sorot(t, b.x, b.y, b.z, k.potong ? 0 : dur, ease, lainAkhir);
      if (g === 'goyang') {                                               // kamera tangan: panik, kacau, genting
        const n = Math.max(3, Math.round(D / 0.16));
        const acak = (i, s) => { const v = Math.sin((i + 1) * 12.9898 + t * 78.233 + s) * 43758.5453; return v - Math.floor(v) - 0.5; };   // tetap sama tiap render
        for (let i = 0; i < n; i++) gerakKamera(t + i * (D / n), { gx: acak(i, 1) * 18, gy: acak(i, 2) * 14, gr: acak(i, 3) * 1.6 }, D / n, 'sine.inOut');
        gerakKamera(t + D, { gx: 0, gy: 0, gr: 0 }, 0.2);
      }
      if (g === 'vertigo') {                                              // dolly zoom: latar "menyerbu", tokoh tetap
        const l = a.S.el.querySelector('.lapis-belakang'), sb = a.S.el.querySelector('.lapis-subjek-belakang');
        [l, sb].filter(Boolean).forEach((el, j) => {
          const o = { v: 1 };
          tl.to(o, { v: j ? 1.18 : 1.32, duration: D, ease: 'power1.in', immediateRender: false, onUpdate: () => { el._skala = o.v; } }, t);
          tl.to(o, { v: 1, duration: 0.5, ease: 'power2.out', immediateRender: false, onUpdate: () => { el._skala = o.v; } }, t + D + 0.3);
        });
      }
      if (k.fokus) Dunia.fokus(tl, a.S, k.fokus, t, Math.min(0.8, Math.max(0.4, dur)));
      Object.assign(kam, b);
    }

    // ---------- 4. teks & komponen ----------
    // Semua teks ditaruh DI DALAM pandangan kamera saat itu, di tempat kosong: tidak menutupi tokoh
    // dan tidak menumpuk dengan teks lain. Ukuran di layar tetap (skala 1/zoom).
    const pandang = () => ({ x0: kam.x - W / (2 * kam.z), y0: kam.y - H / (2 * kam.z), w: W / kam.z, h: H / kam.z });
    const KANDIDAT = {
      label: ['atas', 'kanan-atas', 'kiri-atas', 'bawah'], judul: ['atas', 'bawah', 'tengah'], angka: ['atas', 'kanan-atas', 'kiri-atas', 'kanan', 'kiri', 'tengah', 'bawah', 'kanan-bawah', 'kiri-bawah'],
      kartu: ['kanan-atas', 'kiri-atas', 'atas', 'kanan', 'kiri', 'bawah', 'kanan-bawah', 'kiri-bawah'], poin: POTRET ? ['atas', 'bawah', 'tengah'] : ['kanan', 'kiri', 'tengah', 'atas', 'bawah'],
      lencana: ['kanan-atas', 'kiri-atas', 'atas', 'kanan', 'kiri', 'bawah'], batang: ['atas', 'bawah', 'tengah'], cta: ['bawah', 'atas', 'tengah'],
    };
    let terpakai = [];                                                // kotak teks yang sedang tampil
    const kotakTokoh = (a) => Object.values(a.T).map((q) => {
      const cx = a.sx + q.x + q.dx, meja = a.cfg.mode === 'meja' && MANUSIA.includes(q.pemeran);
      return { x0: cx - q.w * 0.42, x1: cx + q.w * 0.42, y0: q.top + q.tinggi * 0.02, y1: meja && !q.svg._ots ? Math.min(q.top + q.tinggi, a.dasarY) : q.top + q.tinggi };
    });
    const tumpang = (r, rs) => rs.reduce((s, q) => s + Math.max(0, Math.min(r.x1, q.x1) - Math.max(r.x0, q.x0)) * Math.max(0, Math.min(r.y1, q.y1) - Math.max(r.y0, q.y0)), 0);
    /** pusat (dunia) untuk elemen berukuran pw×ph (setengah, sudah diskalakan) pada satu kandidat */
    function pusatDi(a, c, pw, ph) {
      const v = pandang(), m = 22 / kam.z;
      let x, y;
      if (a.T[c] && typeof c === 'string') {                         // di atas kepala; bila tak muat → di samping kepala
        const q = a.T[c], hx = a.sx + q.x + q.dx, atas = q.top + q.tinggi * 0.04;
        if (atas - ph * 2 - m > v.y0 + m) { x = hx; y = atas - m - ph; }
        else { const ke = hx < v.x0 + v.w / 2 ? 1 : -1; x = hx + ke * (q.w * 0.48 + pw + m); y = atas + q.tinggi * 0.16; }
      } else {
        let f = TEMPAT[c];
        if (c && typeof c === 'object') f = [c.x ?? 0.5, c.y ?? 0.5];
        if (!f) { awas(`tempat "${c}" tidak dikenal (nama tokoh, ${Object.keys(TEMPAT).join(', ')}, atau { x, y })`); f = TEMPAT.atas; }
        x = v.x0 + f[0] * v.w; y = v.y0 + f[1] * v.h;
      }
      return { x: batas(x, v.x0 + pw + m, v.x0 + v.w - pw - m), y: batas(y, v.y0 + ph + m, v.y0 + v.h - ph - m) };
    }
    /** taruh elemen di tempat terbaik. dunia: koordinat dunia (label/angka) atau lokal set. jangkar: 'tengah' | 'bawah' */
    function taruh(a, el, jenis, di, o2 = {}) {
      const s = 1 / kam.z, pw = (el.offsetWidth * s) / 2, ph = (el.offsetHeight * s) / 2;
      const calon = di ? [di] : o2.fokus && a.T[o2.fokus] ? [o2.fokus, ...KANDIDAT[jenis]] : KANDIDAT[jenis];
      let terbaik = null;
      for (const c of calon) {
        const p = pusatDi(a, c, pw, ph), r = { x0: p.x - pw, x1: p.x + pw, y0: p.y - ph, y1: p.y + ph };
        const skor = tumpang(r, kotakTokoh(a)) + 3 * tumpang(r, terpakai);
        if (!terbaik || skor < terbaik.skor - 1) terbaik = { p, r, skor };
        if (skor === 0) break;
      }
      const { p, r } = terbaik;
      terpakai.push(r);
      const y = o2.jangkar === 'bawah' ? p.y + ph : p.y;
      el.style.left = (o2.dunia ? p.x : p.x - a.sx) + 'px'; el.style.top = y + 'px';
      if (!o2.dunia && !o2.skalaSudah) gsap.set(el, { scale: s });
      return p;
    }

    let aktif = [];                                                   // teks di layar: satu ide sekali tampil
    function bersihkan(t) { aktif.forEach((el) => tl.to(el, { autoAlpha: 0, duration: 0.25, ease: 'power2.in' }, Math.max(0, t - 0.25))); aktif = []; terpakai = []; }
    const daftar = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);

    function teks(a, b, t, fokus) {
      const ada = ['label', 'angka', 'kartu', 'poin', 'balon', 'lencana', 'batang', 'papan', 'coretan', 'cta'].some((k) => b[k] != null);
      if (ada) bersihkan(t);
      const simpan = (el, o) => { if (!(o && o.tetap)) aktif.push(el); return el; };
      const waktuDari = (o) => kapan(o.frasa ? o : null, t);

      daftar(b.label).forEach((o) => {
        o = typeof o === 'string' ? { kata: o } : o;
        const el = label({ terang: a.S.terang ?? TERANG.includes(a.set), ...o, x: 0, y: 0, t: kapan(o.frasa ? o : { frasa: o.kata, ke: o.ke, geser: o.geser }, t) });
        const judul = el.classList.contains('b-judul');               // istilah raksasa: di atas, bukan di kepala tokoh
        taruh(a, el, judul ? 'judul' : 'label', o.di ?? b.di, { dunia: true, jangkar: 'bawah', fokus: judul ? null : fokus });
        simpan(el, o);
      });
      daftar(b.angka).forEach((o) => {
        o = typeof o === 'string' ? { kata: o } : o;
        const el = angka({ ...o, ukuran: (o.ukuran || (POTRET ? 180 : 150)) / kam.z, x: 0, y: 0, t: kapan(o.frasa ? o : { frasa: o.kata, ke: o.ke, geser: o.geser }, t) });
        taruh(a, el, 'angka', o.di ?? b.di, { dunia: true });
        simpan(el, o);
      });
      daftar(b.kartu).forEach((o) => {
        const el = Komponen.kartuIstilah(a.S.dekat, { ...o, x: 0, y: 0 });
        taruh(a, el, 'kartu', o.di);
        Komponen.munculDari(tl, el, waktuDari(o), 'pop');
        simpan(el, o);
      });
      daftar(b.poin).forEach((o) => {
        const el = Komponen.kartuPoin(a.S.dekat, { judul: o.judul, poin: o.poin, lebar: o.lebar || (POTRET ? 760 : 660), x: 0, y: 0 });
        taruh(a, el, 'poin', o.di);
        Komponen.munculPoin(tl, el, t, o.kata ? o.kata.map((k, i) => kapan(k, t + 0.4 + i * 0.8)) : 0.8);
        simpan(el, o);
      });
      daftar(b.balon).forEach((o) => {
        o = typeof o === 'string' ? { teks: o } : o;
        const siapa = o.dari ?? fokus, q = a.T[siapa];
        const kiri = q ? q.x + q.dx < W / 2 : true;
        const el = Komponen.balonKata(a.S.dekat, { ...o, ekor: o.ekor || (kiri ? 'bawah-kiri' : 'bawah-kanan'), ukuran: o.ukuran || (POTRET ? 54 : 64), x: 0, y: 0 });
        taruh(a, el, 'label', o.di ?? (q ? siapa : null));
        if (q && !o.di) gsap.set(el, { x: ((kiri ? 1 : -1) * q.w * 0.3) / kam.z });     // ekor menunjuk ke mulut
        Komponen.munculDari(tl, el, waktuDari(o), 'pop');
        simpan(el, o);
      });
      daftar(b.lencana).forEach((grup) => {
        const isi = Array.isArray(grup) ? grup : [grup];
        const u = POTRET ? 170 : 150;
        const wadah = document.createElement('div');
        wadah.style.cssText = `position:absolute;display:flex;gap:${u * 0.25}px`;
        a.S.dekat.appendChild(wadah); gsap.set(wadah, { xPercent: -50, yPercent: -50 });
        isi.forEach((ik, i) => {
          const o = typeof ik === 'string' ? { ikon: ik } : ik;
          const el = Komponen.lencana(wadah, { ukuran: u, ...o, x: 0, y: 0 });
          el.style.position = 'relative'; el.style.left = el.style.top = '0'; gsap.set(el, { xPercent: 0, yPercent: 0 });
          Komponen.munculDari(tl, el, kapan(o.frasa ? o : null, t + i * 0.15), 'pop');
        });
        taruh(a, wadah, 'lencana', (isi[0] && isi[0].di) || b.di);
        simpan(wadah, isi[0]);
      });
      daftar(b.batang).forEach((o) => {
        const el = Komponen.batangPersen(a.S.dekat, { lebar: POTRET ? 780 : 900, ...o, x: 0, y: 0 });
        taruh(a, el, 'batang', o.di);
        const tb = waktuDari(o);
        Komponen.munculDari(tl, el, tb, 'tumbuh'); Komponen.isiBatang(tl, el, tb + 0.3);
        simpan(el, o);
      });
      daftar(b.papan).forEach((o) => {
        o = typeof o === 'string' ? { teks: o } : o;
        const x = (o.x ?? 0.85) * W, lantai = a.cfg.mode === 'meja' ? a.mejaY : a.lantaiY;
        const el = Komponen.papan(a.S.subjek, { lebar: POTRET ? 260 : 300, tiang: o.tiang ?? (POTRET ? 420 : 180), ...o, x, y: lantai });
        Komponen.munculDari(tl, el, waktuDari(o), 'bawah');
        simpan(el, o);
      });
      daftar(b.coretan).forEach((o) => {
        o = typeof o === 'string' ? { di: o } : o;
        const q = a.T[o.di ?? fokus];
        if (!q) return awas('coretan butuh tokoh: { coretan: "bima" }');
        const v = pandang(), cw = q.tinggi * 0.22, ch = q.tinggi * 0.16;
        const hx = a.sx + q.x + q.dx, ke = hx < v.x0 + v.w / 2 ? 1 : -1;
        const x = batas(hx + ke * q.w * 0.42, v.x0 + cw / 2, v.x0 + v.w - cw / 2), y = batas(q.top + q.tinggi * 0.02, v.y0 + ch / 2 + 10, v.y0 + v.h - ch / 2);
        const el = Komponen.coretan(a.S.dekat, { x: x - a.sx, y, w: cw, h: ch, warna: o.warna, seed: a.i + 5 });
        Komponen.gambarCoretan(tl, el, t);
        simpan(el, o);
      });
      if (b.sumber) {
        const el = Komponen.labelSumber(layar, typeof b.sumber === 'string' ? { teks: b.sumber } : b.sumber);
        gsap.set(el, { autoAlpha: 0 }); tl.set(el, { autoAlpha: 1 }, t).set(el, { autoAlpha: 0 }, a.selesai);
      }
      if (b.cta) {
        const o = b.cta === true ? {} : b.cta;
        const el = Komponen.ctaSubscribe(tl, a.S.dekat, t, { ...o, x: 0, y: 0, skala: 1 / kam.z });
        taruh(a, el, 'cta', o.di, { skalaSudah: true });
        simpan(el, o);
      }
    }

    // ---------- 5. akting ----------
    function akting(a, kunci, nilai, t) {
      const q = a.T[kunci];
      daftar(nilai).forEach((v) => {
        const o = typeof v === 'string' ? { aksi: v } : { ...v };
        const tt = t + (o.geser || 0);
        const nama = (o.aksi || '').split(':')[0];
        if (nama && !GESTUR.includes(nama)) awas(`${kunci}: aksi "${o.aksi}" tidak dikenal (${GESTUR.join(', ')})`);
        if (nama === 'jalan' || nama === 'masuk' || nama === 'keluar') {
          if (o.benda !== undefined) Karakter.pegangPada(tl, q.svg, o.benda, tt, o);
          const luar = (sisi) => (sisi === 'kiri' ? -(q.x + q.w) : W - q.x + q.w);
          let dari = q.dx, ke;
          if (nama === 'masuk') {
            dari = luar(o.dari || 'kiri'); ke = 0;
            gsap.set(q.svg, { autoAlpha: 0, x: dari }); tl.set(q.svg, { autoAlpha: 1 }, tt);
            if (q.bayang) { gsap.set(q.bayang, { autoAlpha: 0 }); tl.set(q.bayang, { autoAlpha: 1 }, tt); }
          } else if (nama === 'keluar') ke = luar(o.ke || 'kanan');
          else ke = typeof o.ke === 'number' && Math.abs(o.ke) > 1 ? o.ke : slotX(a, o.ke) - q.x;
          const durasi = o.durasi || Math.max(0.9, Math.min(2.4, Math.abs(ke - dari) / (W * 0.45)));
          Karakter.jalan(tl, q.svg, tt, { dari, ke, durasi });
          if (q.bayang) tl.fromTo(q.bayang, { x: dari }, { x: ke, duration: durasi, ease: 'power1.inOut', immediateRender: false }, tt);
          if (o.ekspresi) Karakter.ekspresiPada(tl, q.svg, o.ekspresi, tt);
          q.dx = ke;
          return;
        }
        Karakter.akting(tl, q.svg, [{ ...o, t: tt, geser: 0 }]);
      });
    }

    // ---------- 6. jalankan tiap adegan ----------
    AD.forEach((a, i) => {
      const t0 = a.mulai;
      const masuk = a.masuk || (i === 0 ? 'potong' : 'whip');
      if (i === 0) { const k0 = urai(a.kamera || 'lebar'); const b = bingkai(a, k0.ke ?? 'lebar'); sorot(0, b.x, b.y, b.z, 0, undefined, { ...(SUDUT[k0.sudut] || {}) }); Object.assign(kam, b); if (k0.gerak || k0.fokus) arahkan(a, k0, 0.05, 0.6); }
      else if (masuk === 'whip') {
        bersihkan(Math.max(0, t0 - 0.2));
        arahkan(a, a.kamera || 'lebar', Math.max(0, t0 - 0.3), 0.55, 'power3.inOut');
        tl.to(ctx.kamera, { filter: 'blur(14px)', duration: 0.2, yoyo: true, repeat: 1, ease: 'power2.in' }, Math.max(0, t0 - 0.22));
        if (a.sfx) tambahSfx(a.sfx, Math.max(0, t0 - 0.28));
      } else if (['sapuan', 'iris', 'panel'].includes(masuk)) {
        const f = { sapuan: 'sapuanWarna', iris: 'iris', panel: 'panelGeser' }[masuk];
        const tTrans = Math.max(0, t0 - 0.45);
        const tutup = Komponen[f](tl, layar, tTrans, a.transisi || {});
        bersihkan(tutup); arahkan(a, a.kamera || 'lebar', tutup, 0);
        if (a.sfx) tambahSfx(a.sfx, tTrans);
      } else if (masuk === 'kepala') {
        // terbang masuk ke dahi tokoh (adegan sebelumnya) → membuka dunia di dalam kepalanya
        const o = a.transisi || {}, sebelum = AD[i - 1];
        const kunci = o.tokoh || (sebelum && Object.keys(sebelum.T).find((n) => MANUSIA.includes(sebelum.T[n].pemeran))) || 'bima';
        const pemeran = (sebelum && sebelum.T[kunci] && sebelum.T[kunci].pemeran) || kunci.replace(/\d+$/, '');
        Komponen.masukKepala(tl, layar, Math.max(0, t0 - 0.05), { pemeran, ekspresi: o.ekspresi, latar: o.latar });
        bersihkan(t0); arahkan(a, a.kamera || 'lebar', t0, 0);
        tambahSfx(a.sfx || 'whoosh', t0 + 0.25);
      } else if (masuk === 'lewat') {
        // zoom menembus benda di adegan sebelumnya (layar, jendela, lensa, mata, lubang…) → adegan baru terbuka dari dalamnya
        const o = a.transisi || {}, sebelum = AD[i - 1];
        let px = sebelum.S.x + W / 2, py = H / 2;
        if (o.titik && sebelum.S.titik[o.titik]) ({ x: px, y: py } = sebelum.S.titik[o.titik]);
        else if (o.tokoh && sebelum.T[o.tokoh]) { const q = sebelum.T[o.tokoh]; px = sebelum.sx + q.x + q.dx; py = q.top + q.tinggi * ((WAJAH[q.pemeran] ?? 0.4) + (o.geserY || 0)); }
        else if (o.x != null) { px = sebelum.sx + o.x * W; py = (o.y ?? 0.5) * H; }
        else if (o.titik || o.tokoh) awas(`adegan ${i + 1}: masuk 'lewat' — "${o.titik || o.tokoh}" tidak ada di adegan sebelumnya`);
        const tIn = Math.max(0, t0 - 0.55);
        bersihkan(tIn);
        sorot(tIn, px, py, o.zoom || 7, 0.55, 'power3.in', { r: 0, rx: 0, ry: 0, px: 0, py: 0 });
        tl.to(ctx.kamera, { filter: 'blur(10px)', duration: 0.15, ease: 'power2.in' }, t0 - 0.15);
        const k = urai(a.kamera || 'lebar'), b = bingkai(a, k.ke ?? 'lebar');
        sorot(t0, b.x, b.y, b.z * 2.4, 0);
        tl.to(ctx.kamera, { filter: 'blur(0px)', duration: 0.3, ease: 'power2.out' }, t0);
        arahkan(a, k, t0 + 0.01, 0.75, 'power3.out');
        if (a.sfx) tambahSfx(a.sfx, tIn + 0.1);
      } else if (masuk === 'fokus') {
        // lensa kehilangan fokus, adegan berganti saat buram penuh, lalu fokus kembali (lamunan, waktu berlalu, "sementara itu")
        bersihkan(Math.max(0, t0 - 0.35));
        tl.to(ctx.kamera, { filter: 'blur(22px)', duration: 0.35, ease: 'power2.in' }, Math.max(0, t0 - 0.35));
        arahkan(a, a.kamera || 'lebar', t0, 0);
        tl.to(ctx.kamera, { filter: 'blur(0px)', duration: 0.45, ease: 'power2.out' }, t0);
        if (a.sfx) tambahSfx(a.sfx, Math.max(0, t0 - 0.3));
      } else if (masuk === 'pan') {
        // pan pelan tanpa blur: dua set bersebelahan terasa satu ruang (dinding pemisah ikut lewat)
        bersihkan(Math.max(0, t0 - 0.5));
        arahkan(a, a.kamera || 'lebar', Math.max(0, t0 - 0.6), 1.1, 'power2.inOut');
        if (a.sfx) tambahSfx(a.sfx, Math.max(0, t0 - 0.5));
      } else { if (masuk !== 'potong') awas(`masuk "${masuk}" tidak dikenal (whip, potong, pan, lewat, fokus, sapuan, iris, panel, kepala)`); bersihkan(t0); arahkan(a, a.kamera || 'lebar', t0, 0); if (a.sfx) tambahSfx(a.sfx, t0); }

      lingkup = t0;
      const kb = (a.ketukan || []).map((b, k) => ({ b, t: Math.max(t0, kapan(b.frasa ? b : b.t ?? null, t0 + 0.5 + k)) })).sort((p, q) => p.t - q.t);
      // siapa bicara: dari adegan (a.bicara) atau berganti di ketukan (b.bicara)
      let pembicara = a.bicara || null, sejak = t0;
      const tutupBicara = (sampai) => { if (pembicara && a.T[pembicara]) Karakter.bicaraTranskrip(tl, a.T[pembicara].svg, sejak, sampai); };
      kb.forEach(({ b, t }) => {
        if (i < AD.length - 1 && t >= a.selesai - 0.01) awas(`adegan ${i + 1} (${a.set}): ketukan "${b.frasa || b.t}" jatuh di ${t.toFixed(2)} dtk, padahal adegan ${i + 2} sudah mulai di ${a.selesai.toFixed(2)} dtk. Frasa "mulai" adegan ${i + 2} ("${VIDEO.adegan[i + 1].mulai}") mungkin cocok dengan kata yang lebih awal — pakai frasa yang lebih panjang/khas`);
        Object.keys(b).forEach((k) => { if (!KUNCI.includes(k) && !a.T[k]) awas(`adegan ${i + 1}: kunci "${k}" bukan tokoh adegan ini dan bukan kunci ketukan`); });
        if (b.bicara !== undefined) { tutupBicara(t); pembicara = b.bicara || null; sejak = t; }
        if (b.kamera) {
          const k = urai(b.kamera);
          arahkan(a, k, Math.max(t0, t - 0.15), k.potong ? 0 : (k.gerak ? 0.8 : k.durasi ?? 1.0));
        }
        if (b.fokus) Dunia.fokus(tl, a.S, b.fokus, Math.max(t0, t - 0.1), 0.6);
        Object.keys(a.T).forEach((n) => { if (b[n] != null) akting(a, n, b[n], t); });
        const pelaku = Object.keys(a.T).find((n) => b[n] != null);
        const kk = urai(b.kamera).ke;
        const fokus = b.di || pelaku || pembicara || (typeof kk === 'string' && kk.includes(':') ? kk.split(':')[1].split(',')[0] : null);
        teks(a, b, t, fokus);
        if (b.sfx) tambahSfx(b.sfx, t);
      });
      tutupBicara(a.selesai);
      if (i === AD.length - 1) aktif = [];
      if (typeof a.ekstra === 'function') a.ekstra(api(a));
    });
    lingkup = 0;

    // ---------- 6b. judul pembuka (hook di frame pertama) & aturan Shorts ----------
    // Di feed Shorts/TikTok penonton memutuskan swipe dalam ±1 dtk: frame pertama harus sudah berisi
    // pertanyaan/angka mengejutkan dengan huruf besar, bukan adegan tenang yang baru bergerak.
    if (VIDEO.pembuka) {
      const o = typeof VIDEO.pembuka === 'string' ? { teks: VIDEO.pembuka } : VIDEO.pembuka;
      const el = document.createElement('div');
      el.className = 'pembuka';
      const aman = String(o.teks || '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
      el.innerHTML = aman.replace(/\*\*(.+?)\*\*/g, '<span class="kotak">$1</span>').replace(/\*(.+?)\*/g, '<span class="aksen">$1</span>');
      Object.assign(el.style, { top: (o.y ?? (POTRET ? 0.12 : 0.08)) * H + 'px', fontSize: (o.ukuran || (POTRET ? 120 : 110)) + 'px' });
      layar.appendChild(el);
      const kata = String(o.teks || '').replace(/\*/g, '').trim().split(/\s+/).length;
      if (kata > 7) awas(`pembuka: ${kata} kata; idealnya 3–7 kata supaya terbaca dalam 1 detik`);
      const sampai = kapan(o.sampai, Math.min(2.5, DURASI));   // bawaan 2,5 dtk: sesudah itu label adegan mengambil alih
      // terlihat penuh sejak t=0 (tanpa animasi masuk), sedikit "denyut" lalu keluar
      tl.fromTo(el, { scale: 1 }, { scale: 1.04, duration: 0.25, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0.05);
      tl.to(el, { autoAlpha: 0, y: -40, duration: 0.3, ease: 'power2.in' }, Math.max(0.6, sampai - 0.3));
    } else if (POTRET) awas('video tegak (Shorts) tanpa VIDEO.pembuka: tulis teks hook 3–7 kata yang tampil sejak frame pertama');
    if (POTRET && DURASI > 65)
      awas(`video tegak ${Math.round(DURASI)} dtk: untuk Shorts/TikTok target 30–60 dtk (acuan ±45, satu fakta). Jangan memotong video panjang jadi Shorts utuh — buat naskah Shorts sendiri`);
    else if (POTRET && DURASI < 25)
      awas(`video tegak ${Math.round(DURASI)} dtk: terlalu pendek untuk menjelaskan sebab-akibat; target 30–60 dtk (acuan ±45)`);

    // Shorts (tegak): TANPA logo pembuka — keputusan channel 2026-12-05: logo memotong hook di detik-detik
    // paling rawan swipe. Logo cukup di end card. Paksa tampil dengan VIDEO.logo.diShorts = true.
    const logoTegak = VIDEO.logo && typeof VIDEO.logo === 'object' && VIDEO.logo.diShorts;
    if (VIDEO.logo && (!POTRET || logoTegak)) {
      const o0 = typeof VIDEO.logo === 'string' ? { teks: VIDEO.logo } : VIDEO.logo;
      // Shorts (tegak) yang memaksa logo: cuma kilasan 1 dtk & tanpa jingle (jingle akan menimpa narasi)
      const pendek = POTRET && !window.__jedaLogo;
      const o = pendek ? { durasi: 1, musik: false, ...o0 } : o0;
      // jeda logo (template): narasi berhenti `jeda` dtk dan logo tampil penuh selama itu
      const j = window.__jedaLogo;
      const tLogo = j ? j.pada : kapan(o.pada, 0.5);
      Komponen.logoPembuka(tl, layar, tLogo, { ...o, durasi: j ? j.detik : o.durasi });
      // musik logo: jingle bawaan 'logo', nama sfx lain, berkas sendiri ('audio/jingle.mp3'), atau false
      if (o.musik !== false) {
        // peran 'jingle': tidak ikut dikecilkan oleh VIDEO.volumeSfx (jingle tampil sendirian saat narasi diam)
        const m = o.musik || 'logo', vol = o.volumeMusik ?? 0.8;
        if (/\.(mp3|wav|m4a|ogg)$/i.test(m)) tambahAudio({ src: m, mulai: tLogo, volume: vol, peran: 'jingle' });
        else { if (!SFX.includes(m)) awas(`logo: musik "${m}" tidak ada di pustaka bawaan (${SFX.join(', ')})`); tambahAudio({ sfx: m, mulai: tLogo, volume: vol, peran: 'jingle' }); }
      }
      if (!j && (o.jeda ?? (POTRET ? 0 : 2.5)) > 0 && o.pada != null && window.TRANSKRIP && !window.TRANSKRIP.sintetis)
        awas('logo: jeda narasi tidak terpasang — template.html lama? Salin ulang assets/template.html');
    }
    if (typeof VIDEO.ekstra === 'function') VIDEO.ekstra(api(null));

    // ---------- 7. penjamin: tidak ada tokoh yang membeku ----------
    const ISI = ['angguk:1', 'miring', 'angguk:1', 'miring:-7'];
    AD.forEach((a) => Object.entries(a.T).forEach(([n, q], j) => {
      if (['orang', 'bebek'].includes(q.pemeran) || q.svg._abaikan) return;
      const t = [a.mulai, ...q.svg._aksi.filter((x) => x > a.mulai && x < a.selesai).sort((p, r) => p - r), a.selesai];
      let k = j;
      for (let i = 1; i < t.length; i++) {
        const celah = t[i] - t[i - 1];
        if (celah <= 4.5) continue;
        const n2 = Math.floor(celah / 3.5);
        for (let m = 1; m <= n2; m++) Karakter.akting(tl, q.svg, [{ t: t[i - 1] + (celah * m) / (n2 + 1), aksi: ISI[k++ % ISI.length] }]);
      }
    }));
    // ---------- 8. diet teks: visual dulu, teks hanya untuk istilah baru, angka, tulisan di dunia ----------
    const JENIS_TEKS = ['label', 'angka', 'kartu', 'poin', 'balon', 'lencana', 'batang'];
    const nTeks = AD.reduce((n, a) => n + (a.ketukan || []).reduce((m, b) => m + JENIS_TEKS.reduce((c, k) => c + daftar(b[k]).length, 0), 0), 0);
    const perDetik = POTRET ? 7 : 10, batasTeks = Math.max(2, Math.ceil(DURASI / perDetik));
    if (nTeks > batasTeks)
      awas(`teks di layar: ${nTeks} item dalam ${Math.round(DURASI)} dtk (≈ 1 per ${(DURASI / nTeks).toFixed(1)} dtk). Target ≤ ${batasTeks} (≈ 1 per ${perDetik} dtk): jelaskan lewat gambar/aksi/kamera, sisakan teks untuk istilah baru, angka, dan tulisan di dunia (references/sinematografi.md § Diet teks)`);
    const nSumber = AD.reduce((n, a) => n + (a.ketukan || []).filter((b) => b.sumber).length, 0);
    if (nSumber > 1) awas(`sumber tampil ${nSumber}× di layar: cukup di deskripsi/caption, atau sekali saja untuk klaim yang paling mengejutkan`);
    window.__peringatan = peringatan;
    return { adegan: AD, peringatan };

    function api(a) {
      const mulaiAdegan = a ? a.mulai : 0;
      return { tl, W, H, kapan: (x, c = 0) => kapan(x, c, mulaiAdegan), dunia, layar, adegan: AD, set: a && a.S, tokoh: a ? Object.fromEntries(Object.entries(a.T).map(([k, v]) => [k, v.svg])) : {},
        sorot: (spek, t, dur) => arahkan(a || AD[0], spek, t, dur), sfx: (nama, t, volume = 0.55) => tambahSfx({ nama, volume }, t) };
    }
  }

  window.Sutradara = { jalankan, transkripSintetis, PANGGUNG, SFX };
})();
