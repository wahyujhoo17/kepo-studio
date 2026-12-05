# Format adegan (`video.js` + `sutradara.js`)

Video ditulis sebagai **data**, bukan kode animasi. Kamu mengisi `window.VIDEO`
di `video.js`; `assets/sutradara.js` mengubahnya menjadi set, pemeran, kamera,
teks, dan akting. Aturan gaya dijamin oleh kode, jadi hasilnya sama rapinya
siapa pun agent yang menulis:

- tiap tokoh selalu hidup (napas, kedip, goyang) dan **tidak pernah diam lebih
  dari ±4,5 detik**: celah diisi gestur kecil otomatis;
- teks label/angka harus ada di transkrip (kata yang diucapkan), kalau tidak,
  render berhenti dengan pesan galat;
- kamera tidak pernah keluar dari set; tokoh tidak terpotong tepi layar;
- teks selalu di dalam pandangan kamera, **di tempat kosong** (tidak menutupi
  tokoh, tidak menumpuk), dengan ukuran tetap di layar walau kamera zoom;
- satu ide sekali tampil: teks lama keluar saat teks baru muncul;
- set dipasang berdampingan supaya whip-pan mulus; ukuran tokoh, posisi di balik
  meja, dan bayangan kaki diatur per set.

Contoh lengkap yang bisa dijalankan: `assets/video.js`.

## Kerangka

```js
window.VIDEO = {
  naskah: `…teks narasi lengkap…`,          // untuk timing sketsa sebelum audio ada
  logo: { src: 'logo.png', srcGelap: 'logo-putih.png', latar: '#1F4FBF', ukuran: 0.75, pada: 'frasa', jeda: 2.5, musik: 'logo' },
                                             // opsional: logo pembuka sesudah hook. Versi logo dipilih dari terang-gelap `latar`.
                                             // video tegak (Shorts): logo pembuka DILEWATI (logo di end card saja); diShorts: true = paksa kilasan 1 dtk
                                             // jeda (default 2.5): narasi BERHENTI sekian detik di celah sunyi
                                             //   pertama sesudah `pada`; logo tampil penuh selama itu, semua kata sesudahnya
                                             //   (adegan, label, .srt) otomatis mundur, render menyisipkan sunyi ke vo.mp3.
                                             // musik: jingle logo bawaan 'logo' (default), nama sfx lain, berkas sendiri
                                             //   ('audio/jingle.mp3'), atau false; volumeMusik default 0.8
                                             // (default warna aksen); `ukuran` = lebar (lencana ±0,45, wordmark ±0,75). { teks: 'KEPO' } juga bisa
  musik: { src: 'audio/musik.mp3', volume: 0.22, duck: true, loop: true, fadeOut: 1.5 },  // opsional: musik latar auto-ducking
  pembuka: 'Melek 19 jam = *mabuk*?!',      // WAJIB untuk video tegak (Shorts): teks hook 3–7 kata yang sudah terlihat
                                             //   di frame pertama, keluar sesudah 2,5 dtk. *kata* = kuning, **kata** = kotak aksen.
                                             //   Objek: { teks, sampai: 'frasa' | detik, ukuran: 120, y: 0.12 }
  volumeSfx: 0.6,                            // opsional: volume utama semua efek suara (pop, whoosh, transisi…), default 0.6;
                                             //   1 = keras seperti versi lama, 0.4 = lebih halus. Narasi, musik & jingle logo tidak ikut.
  penutup: 3.6,                              // opsional: detik end card sesudah narasi (tombol subscribe ditekan + logo)
  adegan: [ { …adegan 1… }, { …adegan 2… } ],
  thumbnail: { judul: 'Server *nggak capek*?', tokoh: { kepo: { ekspresi: 'kaget' } } },  // dibaca thumbnail.html (gaya-visual.md § Thumbnail)
  ekstra(api) { … },                         // opsional: kode GSAP khusus (lihat bagian Batas)
};
```

Waktu **selalu** berupa frasa yang diucapkan (`'joki skripsi'`), bukan detik.
Frasa dicari di transkrip **mulai dari awal adegannya** (juga `api.kapan` di
`ekstra`), jadi kata yang sudah pernah diucapkan di adegan sebelumnya
("kulkas" di hook, lalu lagi di callback) tetap jatuh di tempatnya. Frasa yang
muncul dua kali di adegan yang sama: `{ frasa: 'server', ke: 2 }` (`ke`
dihitung dari awal transkrip). Geser waktu dengan `geser: -0.2` (detik). Angka
detik (`t: 12.4`) hanya untuk hal yang tidak terikat ucapan.

## Adegan

| Kunci | Isi |
|---|---|
| `set` | nama set dari `dunia.js`: `belajar`, `klinik`, `server`, `infografis`, `malam`, `jalan`, `toko`, `cina-kuno`, `konsep`, `diagram`, `kamar`, `kamar-mandi`, `kelas`, `dapur`, `panggung`, `studio-dj`, `penampang`, `bilik`, `partitur` (atau set khusus video di `Dunia.SET`, lihat Set baru) |
| `opsi` | opsi set, mis. `{ waktu: 'senja' }` (jalan, kamar: `'pagi'`/`'malam'`), `{ warna: '#4B2C8C' }` (konsep, diagram, panggung, studio-dj), `{ kepala: { x: 0.5, y: 0.57 } }` (penampang), `{ seed: 4 }` |
| `mulai` | frasa saat adegan dimulai. Adegan pertama selalu 0. Pakai frasa **panjang & khas** (`'Jadi, lagu nyangkut'`, bukan `'Jadi'`): frasa pendek bisa cocok dengan kata yang lebih awal, sehingga adegan sebelumnya terpotong. Sutradara memperingatkan bila ada ketukan adegan sebelumnya yang jatuh sesudah adegan ini mulai |
| `masuk` | cara masuk: `'whip'` (default, pan cepat + motion blur), `'pan'` (pan pelan, dua ruang bersebelahan), `'lewat'` (zoom menembus benda adegan sebelumnya: `transisi: { titik: 'jendela' }` / `{ tokoh: 'bima' }` / `{ x, y }`), `'fokus'` (buram lalu tajam: lamunan, "sementara itu"), `'potong'` (juga untuk match cut), `'sapuan'`, `'iris'`, `'panel'` (ganti bab/tema), `'kepala'` (kamera masuk ke kepala tokoh adegan sebelumnya). Pilih dari alasan naskah: `references/sinematografi.md` § Transisi |
| `transisi` | opsi transisi warna, mis. `{ warna: '#B23A30' }`; untuk `'kepala'`: `{ tokoh: 'bima', ekspresi: 'heran', latar: '#…' }` |
| `sfx` | efek suara saat transisi masuk, mis. `'whoosh'` atau `'transisi'` (lihat kunci `sfx` di bawah) |
| `kamera` | framing awal adegan (default `'lebar'`) |
| `tokoh` | pemeran di adegan ini: `{ bima: {…}, kepo: {…} }` |
| `bicara` | tokoh yang mulutnya ikut narasi sepanjang adegan (mis. Kepo sebagai narator) |
| `ketukan` | daftar momen yang diikat ke frasa (lihat di bawah) |
| `ekstra(api)` | kode khusus untuk adegan ini |

### Tokoh

Kunci = nama pemeran (`bima`, `kirana`, `kepo`, `bebek`, `makhluk`, `orang`, `anjing`).
Pemeran yang sama dua kali: `bima2: { pemeran: 'bima', … }`.

| Kunci | Isi |
|---|---|
| `posisi` | `'kiri'`, `'tengah'`, `'kanan'`, `'kiri-jauh'`, `'kanan-jauh'`, angka 0–1 (× lebar), atau `'ots'` (tampak belakang besar di depan, over-the-shoulder). Tanpa `posisi`: 1 tokoh di tengah, 2 kiri–kanan, 3 kiri–tengah–kanan |
| `sudut` | `'depan'` (default), `'samping'` (profil samping — cocok untuk berjalan atau dua tokoh saling mengobrol; tokoh di sisi kanan otomatis menghadap kiri), atau `'belakang'` |
| `kostum`, `topi`, `warna` | kostum sesuai topik (`cina-kuno`, `dokter`, …), lihat `references/karakter.md` |
| `ekspresi` | ekspresi awal |
| `cermin` | hadap kiri. Default: tokoh di separuh kanan otomatis menghadap ke tengah |
| `skala`, `tinggi` | ubah ukuran (`skala: 1.2`), atau tinggi pasti (pecahan layar ≤ 2, atau px) |
| `bentuk`, `label`, `y` | untuk `makhluk` (benda berwajah melayang; `y` = pecahan tinggi) |
| `berbaring` | `true`/`'kasur'`: tidur di kasur (bantal, selimut, "Z" melayang, ekspresi `tidur`); `'lantai'`: berbaring tanpa kasur. `posisi` = tengah kasur, `zzz: false` mematikan "Z". Taruh tokoh berbaring paling depan di daftar supaya tokoh lain berdiri di depannya |

Di set bermeja (`belajar`, `klinik`, `malam`, `toko`, `cina-kuno`) manusia
otomatis berada di balik meja; Kepo dan bebek berdiri di atas meja. Di set lain
semua berdiri di lantai dengan bayangan kaki.

## Ketukan

Satu ketukan = satu baris storyboard: **frasa → kamera → aksi tiap tokoh →
teks**.

```js
{ frasa: 'panas', kamera: 'dekat:bima',
  bima: { aksi: 'kaget', ekspresi: 'kaget' },
  label: { kata: 'panas', aksen: true }, coretan: 'bima' }
```

### Kamera

| Nilai | Hasil |
|---|---|
| `'lebar'` | seluruh set |
| `'penuh:bima'` | seluruh tubuh (full shot) |
| `'medium:bima'` | setengah badan, kepala utuh |
| `'dekat:bima'` | wajah |
| `'ekstrem:bima'` | extreme close-up: mata–mulut memenuhi layar, kepala terpotong (jarang) |
| `'detail:layar'` / `'detail:bima'` | insert: titik set atau tangan/benda di badan tokoh, zoom 2,4 |
| `'medium:kirana,kepo'` | dua tokoh dalam satu bingkai |
| `'titik:meja'` | titik penting set (`set.titik`), mis. `titik:layar`, `titik:gerbang` |
| `{ x, y, z }` | pecahan set + zoom |
| `{ ke: 'dekat:bima', potong: true }` / `{ ke: …, durasi: 2.5 }` | pindah instan / dorong pelan |
| `{ ke, sudut }` | `sudut`: `'rendah'` (menengadah: besar, megah), `'tinggi'` (menunduk: kecil, kewalahan), `'miring'`/`'miring-kiri'` (dutch: bingung, aneh), `'datar'` |
| `{ ke, gerak, durasi }` | `gerak`: `'dorong'`, `'tarik'`, `'geser'`/`'geser-kiri'`, `'orbit'`/`'orbit-kiri'`, `'naik'`, `'turun'`, `'goyang'` (panik), `'vertigo'` (dolly zoom). Default 2,6 dtk, dipotong sebelum adegan berganti |
| `{ ke, fokus }` / kunci ketukan `fokus` | rack focus: `'belakang'`, `'subjek'`, `'depan'` |

Kamera adegan (`kamera` di tingkat adegan) menerima bentuk yang sama.
**Setiap sudut, gerak, dan fokus harus punya alasan dari kalimatnya**
(`references/sinematografi.md`); tanpa alasan, pakai shot dasar.

Kamera bergerak sedikit **sebelum** frasa (0,15 dtk) supaya tiba tepat saat
kata diucapkan.

### Aksi tokoh

Tulis `<nama tokoh>: nilai`. Nilai berupa teks (`'angguk'`, `'lihat:kanan'`),
objek (`{ aksi, ekspresi, geser, durasi }`), atau daftar beberapa aksi.

- **Gestur:** `angguk`, `geleng`, `lihat:arah`, `miring`, `condong:arah`,
  `garukKepala`, `tepukJidat`, `angkatBahu`, `tegas`, `kaget`, `lompat`,
  `gemetar`, `lambai`
- **Pose:** `tunjuk`, `tunjukAtas`, `sorak`, `panik`, `pegang`, `pinggang`, `diam`
- **Pindah:** `{ aksi: 'jalan', ke: 'kanan' }`, `{ aksi: 'masuk', dari: 'kiri' }`
  (tokoh tersembunyi sampai berjalan masuk), `{ aksi: 'keluar', ke: 'kanan' }`
- **Peraga:** `menguap`, `tertidur`, `bangun`, `sapu`, `kerja`, `minum`
  (dengan `durasi`), lihat `references/karakter.md` bagian Tokoh sebagai alat
  peraga
- **Benda di tangan:** `benda: 'kunci'` (juga `cangkir`, `kertas`, `buku`,
  `hp`, `sapu`, `selang`) di aksi mana pun, termasuk saat `jalan`/`masuk`;
  `benda: false` melepasnya
- **Ekspresi saja:** `{ ekspresi: 'aha' }` (termasuk `ngantuk`, `tidur`)

Pilih gestur dari isi kalimat (tabel di `references/karakter.md` bagian
Akting). Gestur pengisi otomatis hanya jaring pengaman, bukan pengganti.
Kalimat yang menyebut tindakan atau benda **diperagakan** dengan benda itu
(alat peraga di `ekstra` + `benda` di tangan), bukan cukup ditunjuk.


### Siapa bicara

`bicara: 'kepo'` di ketukan → mulut Kepo mengikuti bunyi huruf (*viseme*) mulai frasa itu sampai
ketukan lain mengganti pembicara (`bicara: false` = diam). Di tingkat adegan
berlaku sepanjang adegan.

### Teks dan komponen

Tanpa `di`, tempat dipilih otomatis: di atas kepala tokoh yang beraksi (bila
muat), lalu sudut kosong lain. `di` boleh nama tokoh, `'atas'`, `'bawah'`,
`'tengah'`, `'kiri'`, `'kanan'`, `'kiri-atas'`, `'kanan-atas'`, `'kiri-bawah'`,
`'kanan-bawah'`, atau `{ x, y }` (pecahan pandangan kamera). Tambah
`tetap: true` agar teks tidak dibersihkan oleh teks berikutnya.

| Kunci | Bentuk | Catatan |
|---|---|---|
| `label` | `'kata'` / `{ kata, bentuk, aksen, gaya, teks }` | **harus persis diucapkan**; muncul pada kata itu. `bentuk`: `judul` (istilah raksasa selebar layar), `stiker`, `stabilo`, `kertas`, `pil`; tanpa `bentuk` dipilih otomatis dan bervariasi (`references/gaya-visual.md` § Teks di layar). `teks` hanya untuk beda huruf besar/kecil |
| `angka` | `'24 jam'` / `{ kata, warna, ukuran }` | angka besar, juga harus diucapkan |
| `kartu` | `{ judul, isi, warna }` | kartu istilah |
| `poin` | `{ judul, poin: [...], kata: [...] }` | tiap poin muncul pada frasa di `kata` |
| `balon` | `'teks'` / `{ teks, dari: 'kirana', di, ekor }` | kalimat tokoh dalam balon kata besar, ekor menunjuk ke tokoh; isinya kata yang diucapkan. `ekor: 'kanan'` + `di` di kiri tokoh bila di atas kepalanya tidak ada ruang |
| `lencana` | `'hati'` / `['hati', { ikon: 'tengkorak', coret: true }]` | ikon dalam lingkaran, satu baris |
| `batang` | `{ nilai: 70, label }` | batang persen yang terisi |
| `papan` | `'TEKS'` / `{ teks, x }` | papan di dalam dunia, berdiri di lantai |
| `coretan` | `'bima'` | coretan stres di atas kepala |
| `sumber` | `'SUMBER: WHO, 2024'` | label sumber di pojok layar sampai adegan selesai |
| `cta` | `true` / `{ share, subscribe, sudah }` | tombol share/subscribe di akhir |
| `sfx` | `'pop'` / `{ nama: 'ding', volume: 0.6, geser: 0.1 }` / `{ src: 'audio/khusus.mp3' }` | efek suara dari pustaka bawaan (`assets/sfx/`: `pop`, `pop-aksen`, `whoosh`, `whoosh-cepat`, `ding`, `boing`, `klik`, `teng`, `salah`, `tik`, `transisi`, `kaget`) atau berkas proyek |

Teks juga boleh punya `frasa` sendiri bila muncul pada kata yang berbeda dari
ketukannya.

## Alur: sketsa dulu, suara kemudian

1. Tulis `naskah` dan `adegan` → buka `index.html` (atau render foto). Tanpa
   `transcript.js`, sutradara membuat **transkrip perkiraan** dari `naskah`,
   jadi semua waktu sudah masuk akal. Tunjukkan sketsa ke user **sebelum**
   memakai kredit suara.
2. Setelah voice-over dan `transcript.js` ada, berkas yang sama langsung
   memakai waktu asli. Tidak ada yang perlu ditulis ulang.
3. Perbaiki semua peringatan: `render.mjs` otomatis mencetak `[peringatan]`
   (`window.__peringatan`: kunci salah ketik, aksi/tempat/sfx tak dikenal) dan
   `[akting]` (`Karakter.laporAkting()`) saat `--foto` maupun render MP4. Bisa
   juga dicek di browser lewat `?debug=1`.

Galat yang menghentikan render: set atau pemeran tak dikenal, frasa tidak ada
di transkrip, adegan yang `mulai`-nya tidak berurutan.

## Batas dan `ekstra`

Format ini mencakup hampir semua adegan explainer. Untuk yang tidak bisa
(mozaik panel, koran, sisipan, pola latar, gerak benda khusus), tulis kode di
`ekstra(api)` milik adegan atau milik VIDEO:

```js
ekstra(api) {
  // api: { tl, W, H, kapan, dunia, layar, adegan, set, tokoh: { bima: svg }, sorot(spek, t, dur), sfx(nama, t, vol) }
  // posisi tubuh tokoh: Karakter.ukur(api.tokoh.bima) → { x, top, tinggi, mulut: {x,y}, kepala: {x,y,r} }
  const t = api.kapan('koran pagi');
  const k = Komponen.koran(api.set.dekat, { x: api.W / 2, y: api.H * 0.7, judul: 'JUDUL LUCU' });
  Komponen.munculDari(api.tl, k, t, 'bawah');
  api.sfx('whoosh-cepat', t);
}
```

Bila pola `ekstra` yang sama dipakai di dua video, jadikan kunci baru di
`sutradara.js` supaya agent berikutnya cukup menulis data.

## Set baru

**Tiap video sebaiknya punya set sendiri** yang memperagakan tempat dan metafora
di naskahnya (lihat `gaya-visual.md` § Set khusus per video). Set sekali pakai
didaftarkan di `video.js`, sebelum `const VIDEO`:

```js
Dunia.SET['kapal'] = ({ w, h, r, id, ...opsi }) => ({
  belakang: `<rect width="${w}" height="${h}" fill="#1E3A5C"/>…`, // dinding, jendela, properti (diburamkan)
  subjekBelakang: '',          // opsional: dekor di antara dinding & tokoh
  meja: '', depan: `…`,        // konter & benda latar depan (sangat buram)
  terang: false,               // true = latar terang → label otomatis gelap
  titik: { lantai: h * 0.9 },  // titik yang bisa dipakai `di` / ekstra
});
Sutradara.PANGGUNG['kapal'] = { mode: 'lantai', lantai: 0.9 };
```

Benda yang bergerak diberi kelas (`.led`, `.jarum`, `.lentera`, `.sinar`) dan
`data-o="x y"` (titik putar; `Dunia.pasang` otomatis memasang `svgOrigin`).
Set yang terbukti berguna untuk banyak topik dipindah ke `dunia.js`.

Set baru di `dunia.js` otomatis bisa dipakai. Tambahkan baris di
`Sutradara.PANGGUNG` bila tokohnya berdiri di balik meja:
`'mesir-kuno': { mode: 'meja', tinggi: [0.72, 0.46], f: [0.62, 0.72] }` (pasangan
`[lanskap, potret]`; `f` = bagian tubuh di atas garis meja; `dasar` = nama titik
garis lain, mis. `'layar'`; `pusat`/`jarak` = letak slot × lebar layar). Lalu
render foto potret dan lanskap untuk mengecek.
