/*
 * video.js — isi video dalam FORMAT ADEGAN (references/format-adegan.md). CONTOH: ganti seluruhnya.
 * Tiap ketukan diikat ke frasa yang DIUCAPKAN; teks label harus persis sama dengan ucapan.
 * Tanpa transcript.js, waktu diperkirakan dari `naskah` (fase sketsa).
 */
window.VIDEO = {
  naskah: `Kok server bisa nyala 24 jam nggak capek? Laptop kita aja panas kalau dipakai seharian.
    Ternyata server memang dibuat beda. Kipasnya besar, ruangannya dingin, dan listriknya punya cadangan.
    Jadi server bukan nggak capek, tapi dirawat terus.`,

  adegan: [
    {
      set: 'belajar',
      tokoh: { bima: { ekspresi: 'bingung' } },
      ketukan: [
        { frasa: 'Kok server', kamera: 'medium:bima', bima: 'garukKepala', label: 'server' },
        { frasa: '24 jam', bima: 'miring', angka: '24 jam' },
        { frasa: 'Laptop kita', bima: { aksi: 'tunjuk', ekspresi: 'datar' } },
        { frasa: 'panas', kamera: 'dekat:bima', bima: { aksi: 'kaget', ekspresi: 'kaget' }, label: { kata: 'panas', aksen: true }, coretan: 'bima' },
      ],
    },
    {
      set: 'server', mulai: 'Ternyata', masuk: 'whip', bicara: 'kepo',
      tokoh: { kepo: { ekspresi: 'senang' }, bebek: { posisi: 'kanan' } },
      ketukan: [
        { frasa: 'Ternyata', kepo: 'lambai', label: 'dibuat beda' },
        { frasa: 'Kipasnya besar', kamera: 'medium:kepo', kepo: 'tunjuk',
          poin: { judul: 'Rahasia server', poin: ['Kipasnya besar', 'Ruangannya dingin', 'Listriknya punya cadangan'],
                  kata: ['Kipasnya besar', 'ruangannya dingin', 'listriknya punya cadangan'] } },
        { frasa: 'listriknya', kepo: 'angguk' },
      ],
    },
    {
      set: 'diagram', opsi: { warna: '#2F4A6B' }, mulai: 'Jadi server', masuk: 'iris',
      tokoh: { kirana: { kostum: 'ilmuwan', ekspresi: 'senang' }, kepo: {} },
      ketukan: [
        { frasa: 'bukan nggak capek', kirana: 'geleng', lencana: [{ ikon: 'petir', coret: true }] },
        { frasa: 'dirawat terus', kamera: 'medium:kirana,kepo', kirana: { aksi: 'tegas', ekspresi: 'aha' }, kepo: { aksi: 'lompat', ekspresi: 'aha' },
          kartu: { judul: 'DIRAWAT TERUS', isi: 'Bukan mesin ajaib', warna: '#E0524A' } },
        { frasa: 'dirawat terus', geser: 1.2, cta: true },
      ],
    },
  ],
};
