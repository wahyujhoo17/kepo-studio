/*
 * video.js — isi video dalam FORMAT ADEGAN (references/format-adegan.md). CONTOH: ganti seluruhnya.
 * Tiap ketukan diikat ke frasa yang DIUCAPKAN; teks label harus persis sama dengan ucapan.
 * Tanpa transcript.js, waktu diperkirakan dari `naskah` (fase sketsa).
 */
window.VIDEO = {
  naskah: `Kok server bisa nyala 24 jam nggak capek? Laptop kita aja panas kalau dipakai seharian.
    Ternyata server memang dibuat beda. Kipasnya besar, ruangannya dingin, dan listriknya punya cadangan.
    Jadi server bukan nggak capek, tapi dirawat terus.`,
  thumbnail: [
    { judul: 'Server *nggak capek*?', tokoh: { kepo: { ekspresi: 'kaget', pose: 'panik' } }, set: 'server', ikon: 'petir' },
    { judul: 'Nyala **24 jam**?!', tokoh: { bima: { ekspresi: 'kaget', pose: 'panik' }, kepo: { ekspresi: 'aha' } }, set: 'server' },
  ],
  // musik: { src: 'audio/musik.mp3', volume: 0.22, duck: true, loop: true, fadeOut: 1.5 },

  adegan: [
    {
      set: 'belajar',
      tokoh: { bima: { ekspresi: 'bingung' } },
      ketukan: [
        { frasa: 'Kok server', kamera: 'medium:bima', bima: 'garukKepala', label: 'server', sfx: 'pop' },
        { frasa: '24 jam', bima: 'miring', angka: '24 jam', sfx: 'teng' },
        { frasa: 'Laptop kita', bima: { aksi: 'tunjuk', ekspresi: 'datar' } },
        { frasa: 'panas', kamera: 'dekat:bima', bima: { aksi: 'kaget', ekspresi: 'kaget' }, label: { kata: 'panas', aksen: true }, coretan: 'bima', sfx: 'kaget' },
      ],
    },
    {
      set: 'server', mulai: 'Ternyata', masuk: 'whip', sfx: 'whoosh', bicara: 'kepo',
      tokoh: { kepo: { ekspresi: 'senang' }, bebek: { posisi: 'kanan' } },
      ketukan: [
        { frasa: 'Ternyata', kepo: 'lambai', label: 'dibuat beda', sfx: 'pop-aksen' },
        { frasa: 'Kipasnya besar', kamera: 'medium:kepo', kepo: 'tunjuk', sfx: 'tik',
          poin: { judul: 'Rahasia server', poin: ['Kipasnya besar', 'Ruangannya dingin', 'Listriknya punya cadangan'],
                  kata: ['Kipasnya besar', 'ruangannya dingin', 'listriknya punya cadangan'] } },
        { frasa: 'listriknya', kepo: 'angguk' },
      ],
    },
    {
      set: 'diagram', opsi: { warna: '#2F4A6B' }, mulai: 'Jadi server', masuk: 'iris', sfx: 'transisi',
      tokoh: { kirana: { kostum: 'ilmuwan', ekspresi: 'senang' }, kepo: {} },
      ketukan: [
        { frasa: 'bukan nggak capek', kirana: 'geleng', lencana: [{ ikon: 'petir', coret: true }], sfx: 'salah' },
        { frasa: 'dirawat terus', kamera: 'medium:kirana,kepo', kirana: { aksi: 'tegas', ekspresi: 'aha' }, kepo: { aksi: 'lompat', ekspresi: 'aha' },
          kartu: { judul: 'DIRAWAT TERUS', isi: 'Bukan mesin ajaib', warna: '#E0524A' }, sfx: 'ding' },
        { frasa: 'dirawat terus', geser: 1.2, cta: true, sfx: { nama: 'klik', geser: 1.25 } },
      ],
    },
  ],
};
