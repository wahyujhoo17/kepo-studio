# QA — sebelum user melihat

Ambil foto di detik-detik kunci dan **lihat** fotonya, jangan menilai dari
kode saja:

```
node <skill>/scripts/render.mjs index.html --foto 0,<tiap pergantian adegan>,<tiap angka besar>,<akhir-0.5>
```

Gabungkan jadi satu strip agar cepat diperiksa:
`ffmpeg -i out/foto/t000.00.png -i out/foto/t003.00.png ... -filter_complex hstack=inputs=N,scale=1800:-1 out/strip.png`

## Daftar cek

**Format adegan**
- [ ] Isi video ada di `video.js`; tidak ada animasi tangan di luar `ekstra(api)`.
- [ ] `window.__peringatan` dan `Karakter.laporAkting()` kosong (`render.mjs`
      otomatis mencetak `[peringatan]`/`[akting]` saat `--foto` dan render).
- [ ] Foto di detik kunci dilihat sebagai satu lembar:
      `node render.mjs index.html --foto 3,8.5,14 --lembar out/qa.jpg` (urut waktu, rasio tetap).
- [ ] Sketsa (tanpa audio) sudah dilihat user sebelum voice-over dibuat.

**Isi**
- [ ] Pertanyaan judul dijawab jelas.
- [ ] Satu metafora dari awal sampai akhir.
- [ ] Fakta dan angka sesuai sumber di `naskah.md`.

**Teks di layar**
- [ ] Setiap label adalah kata yang **diucapkan** (dipanggil lewat
      `label({ kata })` / `angka({ kata })`; template menolak kata yang tidak
      ada di transkrip).
- [ ] **Diet teks:** tidak ada peringatan kepadatan teks; tiap teks adalah istilah baru,
      angka, atau tulisan di dunia. Kalimat yang bisa diperagakan tidak diberi label.
- [ ] Tiap sudut/gerak/fokus kamera punya alasan dari kalimatnya; minimal 2 ukuran shot
      berbeda per adegan; tidak ada gerak yang hanya hiasan (`references/sinematografi.md`).
- [ ] Label muncul saat katanya diucapkan, bukan sebelum.
- [ ] Ukuran label ≥ 50 px di layar, maksimal 3 label sekaligus.
- [ ] Bentuk teks bervariasi: istilah baru = `judul` raksasa, penekanan =
      stiker, kalimat tokoh = balon besar. Tidak semuanya pil kecil.
- [ ] Tidak ada subtitle kotak gelap, tidak ada teks bergoyang terus.
- [ ] Tidak ada yang tertutup UI aplikasi: 9:16 → 10% atas dan 15% bawah kosong
      dari teks penting.
- [ ] Video tegak: frame 0 sudah berisi teks hook besar (`VIDEO.pembuka`),
      durasi 30–60 dtk (acuan ±45), tanpa logo pembuka, ajakan follow di tengah.
- [ ] Thumbnail: latar terang, judul terbaca di lebar 320 px, ada benda topik
      (`pegang`, makhluk, atau `ikon`), dan tidak ada peringatan thumbnail.

**Gambar & gerak**
- [ ] Tidak ada potongan/fade ke hitam; tiap pergantian adegan lewat kamera.
- [ ] Tidak ada detik yang benar-benar diam (kamera bernapas, tokoh hidup,
      dunia hidup lewat `Dunia.hidupkan`).
- [ ] Objek sesuai topik; tidak ada benda dari metafora lain.
- [ ] Pemeran dari `karakter.js`, bentuk tidak diubah. Si Bebek muncul tepat
      sekali.
- [ ] Hanya satu titik warna aksen per layar.
- [ ] Logo asli tidak digambar ulang (logo pembuka sesudah hook, end card), dan
      versinya terbaca di latarnya (tulisan tidak hilang di warna yang sama).
- [ ] Kostum dan set senada dengan topik (zaman/tempat/profesi), konsisten di
      semua adegan dengan tema yang sama.

**Storyboard kreatif** (lihat `gaya-visual.md` § Set khusus per video)
- [ ] Setiap tempat/kegiatan yang diucapkan punya set yang memperagakannya
      ("nyuci piring" → dapur, tokoh mencuci piring di wastafel), bukan set lain
      dengan label tempelan.
- [ ] Metafora video punya dunia sendiri (set khusus), bukan latar `konsep`/
      `diagram` polos. Latar polos ≤ 2 adegan (end card termasuk).
- [ ] Ilustrasi angka sesuai maknanya: "90%" = 90 dari 100 menyala
      (`gridPersen`), bukan satu figur disorot di kerumunan.
- [ ] Ada 3–4 momen berkesan (masuk kepala, bola disko, lampu sorot, ON AIR,
      not beterbangan…) tersebar di awal, tengah, klimaks.
- [ ] Tidak mengulang komposisi video sebelumnya: tanpa adegan "ngobrol dengan
      dokter/ilmuwan di klinik/lab" kecuali topiknya klinik; momen khas tidak
      sama dengan video terakhir.
- [ ] Frasa `mulai` tiap adegan panjang dan khas; tidak ada peringatan
      "ketukan … jatuh di … padahal adegan … sudah mulai".

**Akting** (bandingkan foto berurutan, atau tonton potongan 5 dtk)
- [ ] Tokoh memperagakan setiap tindakan/benda yang diucapkan (menaruh,
      menyapu, menguap, tidur, memindah, minum), dengan bendanya terlihat,
      bukan hanya menunjuk sambil label muncul.
- [ ] Ada end card (`VIDEO.penutup`): tombol subscribe ditekan tokoh + logo asli.
- [ ] Setiap tokoh yang tampil punya `Karakter.hidup()`: napas, kedip, goyang.
- [ ] Setiap kalimat punya minimal satu gestur yang cocok dengan isinya, tepat
      pada kata pemicunya (bukan di tengah kata lain).
- [ ] Mulut berganti bentuk mengikuti bunyi huruf (viseme) saat tokoh "berbicara",
      tertutup saat jeda.
- [ ] `Karakter.laporAkting()` di konsol browser kosong (tanpa tokoh yang
      membeku > 6 dtk atau tanpa `hidup`).
- [ ] Gestur tidak bertumpuk: satu aksi besar per kalimat.

**Bahasa**
- [ ] Semua teks di layar (label, balon, kartu, papan, CTA) dalam bahasa video.
- [ ] Font memuat aksaranya (tidak ada kotak kosong/tofu).

**Audio & berkas**
- [ ] Durasi video = durasi suara (+ ±0,8 dtk napas akhir).
- [ ] `ffprobe` menunjukkan 1 stream video (1080×1920 atau 1920×1080, 30 fps)
      + 1 stream audio.
- [ ] Musik latar (bila ada) memakai `duck: true` agar otomatis mengecil saat
      narator bicara, dan SFX umum memakai pustaka bawaan (`assets/sfx/`).
- [ ] Konsol halaman bersih dari error (`render.mjs` mencetak `[halaman]`,
      `[konsol]`, `[peringatan]`, `[akting]`).

**Subtitle & thumbnail**
- [ ] `out/video.srt` ada (render dengan `transcript.js` asli), teksnya sama
      dengan ucapan, tidak ada baris > 42 huruf (16 untuk aksara tanpa spasi).
- [ ] Thumbnail: judul 2–5 kata dan terbaca saat diperkecil ke lebar ±320 px,
      tidak ada `[peringatan]` saat render, wajah tokoh tidak tertutup judul.
- [ ] Janji thumbnail dijawab di video; tokoh/set/kostum dari video ini.
- [ ] 2–3 varian thumbnail ditunjukkan ke user untuk dipilih.

Gagal satu poin → perbaiki, foto ulang, cek ulang. Baru setelah semua lolos,
render dan kirim ke user.
