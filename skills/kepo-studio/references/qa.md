# QA — sebelum user melihat

Ambil foto di detik-detik kunci dan **lihat** fotonya, jangan menilai dari
kode saja:

```
node <skill>/scripts/render.mjs index.html --foto 0,<tiap pergantian adegan>,<tiap angka besar>,<akhir-0.5>
```

Gabungkan jadi satu strip agar cepat diperiksa:
`ffmpeg -i out/foto/t000.00.png -i out/foto/t003.00.png ... -filter_complex hstack=inputs=N,scale=1800:-1 out/strip.png`

## Daftar cek

**Isi**
- [ ] Pertanyaan judul dijawab jelas.
- [ ] Satu metafora dari awal sampai akhir.
- [ ] Fakta dan angka sesuai sumber di `naskah.md`.

**Teks di layar**
- [ ] Setiap label adalah kata yang **diucapkan** (dipanggil lewat
      `label({ kata })` / `angka({ kata })`; template menolak kata yang tidak
      ada di transkrip).
- [ ] Label muncul saat katanya diucapkan, bukan sebelum.
- [ ] Ukuran label ≥ 28 px di layar, maksimal 3 label sekaligus.
- [ ] Tidak ada subtitle kotak gelap, tidak ada teks bergoyang terus.
- [ ] Tidak ada yang tertutup UI aplikasi: 9:16 → 10% atas dan 15% bawah kosong
      dari teks penting.

**Gambar & gerak**
- [ ] Tidak ada potongan/fade ke hitam; tiap pergantian adegan lewat kamera.
- [ ] Tidak ada detik yang benar-benar diam (kamera bernapas, karakter napas,
      dunia hidup).
- [ ] Objek sesuai topik; tidak ada benda dari metafora lain.
- [ ] Pemeran dari `karakter.js`, bentuk tidak diubah. Si Bebek muncul tepat
      sekali.
- [ ] Hanya satu titik warna aksen per layar.
- [ ] Logo asli hanya di end card.

**Audio & berkas**
- [ ] Durasi video = durasi suara (+ ±0,8 dtk napas akhir).
- [ ] Mulut karakter bergerak saat narasi, diam saat jeda.
- [ ] `ffprobe` menunjukkan 1 stream video (1080×1920 atau 1920×1080, 30 fps)
      + 1 stream audio.
- [ ] Konsol halaman bersih dari error (render.mjs mencetak `[halaman]`/`[konsol]`).

Gagal satu poin → perbaiki, foto ulang, cek ulang. Baru setelah semua lolos,
render dan kirim ke user.
