# Pemeran

Pemeran tetap membuat penonton merasa "kenal". Mereka tinggal di
`assets/karakter.js` dan **tidak digambar ulang** per video. Lihat semuanya di
`assets/karakter-preview.html` (buka di browser, atau
`node scripts/render.mjs assets/karakter-preview.html --foto 0`).

Nama, warna, dan running gag bisa diganti di `profil-channel.md`. Bentuk
baru → ubah `karakter.js` sekali, supaya semua video berikutnya ikut.

## Pemeran default

| Pemeran | Peran dalam cerita | Kepribadian | Bentuk |
|---|---|---|---|
| **Kepo** (maskot) | Pembawa acara, sering jadi "wakil" benda yang dibahas | Penasaran, cepat kaget, cepat paham. Antena menyala saat "aha!" | Badan permen jeli membulat, dua kaki pendek, mata besar, antena berlampu |
| **Bima** | Si penanya — menyuarakan pertanyaan dan salah paham penonton | Polos, impulsif, sering mencoba hal bodoh (sumber visual gag) | Chibi, hoodie kuning, rambut hitam berjambul |
| **Kirana** | Si ahli — memberi jawaban dan fakta | Tenang, sedikit jahil, tidak menggurui | Chibi, cardigan ungu + kartu nama, rambut bob, jepit kuning |
| **Si Bebek** | Running gag, tidak pernah disebut | Diam saja, selalu nyelip di satu adegan per video | Bebek karet kuning |
| **orang** | Figur tanpa wajah untuk kerumunan/infografis | — | Siluet membulat satu warna; pose `diam` / `angkat` |
| **makhluk** | Benda berwajah: sel, virus, otak, molekul, zat | Ikut suasana kalimat | `bentuk`: `bulat`, `virus`, `sel` (neuron), `otak`; `label` pita mis. `'NIKOTIN'`; warna lewat `warna.badan`; otomatis melayang |

## Bahasa bentuk (v2)

- **Chibi:** kepala ±45% tinggi badan, berbentuk *squircle* (kotak sangat
  membulat), wajah minimal: mata oval gelap dengan satu kilau, alis tipis,
  mulut kecil, pipi merona. Tidak ada hidung, tidak ada outline.
- **Cahaya lembut:** kulit bergradien, bayangan di bawah dagu, rambut dua
  nada dengan kilau tipis. Bayangan kontak di kaki (otomatis).
- **Tampak samping** (`sudut: 'samping'` atau `samping: true`, hadap kanan;
  `cermin: true` = hadap kiri): untuk adegan berjalan (`jalan`/`masuk`/`keluar`,
  kaki & tangan mengayun berlawanan arah dan otomatis menghadap arah jalan) atau
  dua tokoh saling berhadapan. Kompatibel dengan semua kostum & topi. Tersedia
  untuk Bima, Kirana, dan Kepo; pemeran lain tetap tampak depan (dengan
  peringatan). Pemeran baru diberi `samping: true` setelah gambar sampingnya ada.
- **Tampak belakang** (`sudut: 'belakang'` atau `belakang: true`) untuk shot
  over-the-shoulder: kepala belakang + bahu, ditaruh di `set.depanSubjek` agar
  otomatis buram & gelap.
- **Kostum per adegan** lewat `warna`: Kirana jadi dokter →
  `warna: { baju: '#F3F5F4', dalam: '#7FA8C9', aksen: '#4E9A84' }`.
  Kunci warna manusia: `kulit, rambut, baju, dalam, celana, sepatu, pipi, aksen`;
  Kepo/orang: `badan`.

## Kostum & topi sesuai topik

Pemeran **berganti kostum mengikuti topik**, seperti aktor yang sama di film
yang berbeda. Wajah, proporsi, dan warna kulit tetap; baju, bawahan, dan topi
berubah. Set di `dunia.js` dibuat senada (lihat gaya-visual.md, Tema topik).

```js
Karakter.pasang(set.subjek, 'bima',   { tinggi, kostum: 'cina-kuno' });                       // hanfu + topi pejabat
Karakter.pasang(set.subjek, 'kirana', { tinggi, kostum: 'cina-kuno', topi: 'sanggul',
                                        warna: { baju: '#2F6E64' } });                           // ganti topi & warna
Karakter.pasang(set.subjek, 'kepo',   { tinggi, topi: 'mahkota' });                           // maskot & makhluk: topi saja
```

| Kostum | Isi | Untuk topik |
|---|---|---|
| `cina-kuno` | hanfu kerah silang, lengan lebar, sabuk emas, topi `futou` | Tiongkok kuno, dinasti, Jalur Sutra |
| `mesir-kuno` | linen putih, kalung lebar, rok, `nemes` bergaris | Mesir kuno, firaun, piramida |
| `romawi` | toga dengan selempang, mahkota daun `laurel` | Romawi/Yunani kuno, filsafat |
| `raja` | jubah ungu, kerah bulu, kalung, `mahkota` | kerajaan, monarki, abad pertengahan |
| `nusantara` | beskap, kain batik, `blangkon` | sejarah & budaya Nusantara |
| `dokter` | jas putih, stetoskop | kesehatan, rumah sakit |
| `ilmuwan` | jas lab, pena, `kacamata` pelindung di dahi | sains, eksperimen |
| `koki` | baju koki, celemek, topi `koki` | makanan, dapur, kimia makanan |
| `pekerja` | rompi reflektif, `helm` proyek | teknik, konstruksi, pabrik |
| `astronot` | baju antariksa, `helmAstronot` | luar angkasa |
| `koboi` | rompi kulit, topi `koboi` | Wild West, sejarah Amerika |

Topi tersedia sendiri-sendiri: `futou`, `sanggul`, `mahkota`, `nemes`,
`laurel`, `koki`, `helm`, `blangkon`, `kacamata`, `helmAstronot`, `koboi`.
`topi: false` melepas topi bawaan kostum. Lihat semuanya di
`contoh-adegan.html?adegan=14`.

**Tema baru** (Jepang Edo, Viking, Maya, Ottoman, Majapahit, …): tambahkan
entri di `KOSTUM` (warna + `baju` + `bawah` + `topi`) dan topi di `TOPI` dalam
`karakter.js`, mengikuti bahasa bentuk yang sama: bentuk tebal sederhana, tanpa
outline, satu-dua detail khas yang langsung terbaca dari jauh. Hormati budaya
yang digambarkan: pakaian yang benar untuk zamannya, tanpa karikatur etnis.
Tema sekali pakai → `karakter.js` proyek; tema yang akan dipakai lagi → skill.

Siapa bicara? Narator adalah **suara Kepo** (satu suara untuk seluruh video).
Bima dan Kirana tidak bersuara; mereka berakting: menunjuk, kaget, mencoba,
gagal. Ini menjaga biaya suara tetap satu voice ID dan konsisten.

## Memakai di `video.js` (cara utama)

Di format adegan (`references/format-adegan.md`) pemeran cukup ditulis sebagai
data; ukuran, posisi di balik meja, bayangan, `hidup()`, mulut, dan gestur
pengisi diurus `sutradara.js`:

```js
tokoh: { bima: { kostum: 'cina-kuno', ekspresi: 'bingung' }, kepo: { posisi: 'kanan' } },
ketukan: [
  { frasa: 'joki skripsi', bima: { aksi: 'tunjuk', ekspresi: 'kaget' } },
  { frasa: 'ternyata', bima: { aksi: 'kaget', geser: -0.2 }, kepo: 'angguk' },
],
```

## API langsung (untuk `ekstra(api)` atau halaman buatan sendiri)

```js
const set  = Dunia.pasang(dunia, 'belajar', { x: 0, y: 0, w: W, h: H });       // set dulu, lihat gaya-visual.md
const bima = Karakter.pasang(set.subjek, 'bima', { tinggi: H * 0.6, ekspresi: 'bingung' });
bima.style.cssText += `;position:absolute;left:${W * 0.47 - H * 0.18}px;top:${H * 0.22}px`;
const ots  = Karakter.pasang(set.depanSubjek, 'bima', { tinggi: 1400, belakang: true });  // over-the-shoulder
const side = Karakter.pasang(set.subjek, 'bima', { tinggi: 360, sudut: 'samping' });       // tampak samping (hadap kanan)
const kepo = Karakter.pasang(set.subjek, 'kepo', { tinggi: 360, ekspresi: 'senang', cermin: true }); // menghadap kiri
Dunia.bayangan(set.subjek, kakiX, kakiY, 300);         // bayangan kontak untuk tokoh yang berdiri di lantai
Karakter.hidup(tl, kepo, DURASI);                      // WAJIB: napas, kedip acak, goyang kepala/badan
Karakter.bicaraTranskrip(tl, kepo, waktu('jadi gini'), waktu('ternyata'));   // mulut viseme per bunyi huruf
Karakter.akting(tl, bima, [                             // gestur diikat ke kata narasi
  { frasa: 'joki skripsi', aksi: 'tunjuk', ekspresi: 'kaget' },
  { frasa: 'kenapa',       aksi: 'garukKepala' },
  { frasa: 'ternyata',     aksi: 'kaget', geser: -0.2 },   // reaksi sedikit sebelum fakta
]);
Karakter.jalan(tl, kepo, waktu('masuk'), { dari: -600, ke: 0, durasi: 1.4 });  // masuk dari kiri
```

Proporsi kotak gambar: manusia lebar = `tinggi × 0.6`, Kepo lebar = `tinggi × 0.87`,
orang lebar = `tinggi × 0.58`, makhluk lebar = `tinggi`. Pakai ini untuk menengahkan tokoh.

Ekspresi: `senang`, `datar`, `kaget`, `bingung`, `sedih`, `aha`, `kesal`.
Bagian yang bisa diputar/digeser dengan GSAP (titik sendinya sudah dipasang):
`.k-badan`, `.k-kepala`, `.k-tangan-kiri`, `.k-tangan-kanan`, `.k-antena`.
Gerak hidup memakai lapisan terpisah (`.k-hidup`, `.k-kepala-hidup`) sehingga
gestur buatan sendiri di `.k-kepala`/`.k-badan` tidak bertabrakan dengannya.

## Akting: tokoh selalu bergerak, mengikuti narasi

Tokoh yang diam saat narasi berjalan terasa seperti gambar tempel. Aturannya:

1. **Gerak hidup selalu menyala.** `Karakter.hidup(tl, svg, DURASI)` untuk
   setiap tokoh yang tampil (termasuk Si Bebek dan makhluk): napas, kedip acak,
   kepala dan badan bergoyang pelan, antena Kepo bergoyang, makhluk melayang.
2. **Satu gestur per kalimat, pada kata pemicunya.** Tulis aksinya di ketukan
   `video.js` (atau `Karakter.akting(tl, svg, [{ frasa, aksi, ekspresi }])`).
   Gestur tidak diletakkan di tengah kata lain.
3. **Mulut ikut bunyi huruf (*viseme*)** dengan `bicaraTranskrip()` saat tokoh
   "berbicara" (Kepo sebagai narator, atau tokoh yang sedang memberi dialog di
   balon kata). Bentuk mulut otomatis berubah mengikuti bunyi huruf:
   `mbp` (M/B/P rapat), `a` (buka lebar), `ei` (E/I pipih + gigi), `ou` (O/U/W
   bulat), `fv` (F/V gigi-bibir), `sedang` (konsonan lain), dan `tutup` saat
   jeda. Bisa juga disetel manual dengan `Karakter.mulut(svg, 'ou')` /
   `mulutPada(tl, svg, 'a', t)`. Kata yang ditekan (`!`/`?`, kata panjang,
   `opsi.tekan`) diberi anggukan kecil.
4. **Reaksi sedikit lebih dulu:** kaget 0,2 dtk *sebelum* fakta mengejutkan
   (`geser: -0.2`). Penonton membaca wajah lebih cepat daripada mendengar.
5. **Satu aksi besar per kalimat.** Melambai + berjalan + ganti ekspresi
   sekaligus terlihat panik. Gestur kecil (`angguk`, `tegas`, `lihat`) boleh
   menemani.
6. **Arah pandang ke benda yang dibahas** (`lihat:kanan`) dan kembali ke depan
   (`lihat:depan`) saat bicara ke penonton.

7. **Tokoh memperagakan, bukan menjelaskan.** Lihat bagian berikut.

Kamus kata → gestur (sesuaikan dengan bahasa video):

| Isi kalimat | Gestur | Ekspresi |
|---|---|---|
| "ini", "di sana", menyebut benda | `tunjuk` / `tunjukAtas`, `lihat:<arah>` | senang/datar |
| pertanyaan, "kenapa?", "gimana bisa?" | `garukKepala`, `miring` | bingung |
| fakta mengejutkan, "ternyata", angka besar | `kaget` (geser −0,2) | kaget |
| setuju, "betul", "iya" | `angguk` | senang |
| membantah mitos, "bukan", "nggak" | `geleng` | datar/kesal |
| "entahlah", "ya begitulah", ketidakpastian | `angkatBahu` | datar |
| kesalahan konyol, "aduh" | `tepukJidat` | kesal |
| menekankan poin, daftar langkah | `tegas` pada tiap poin | aha |
| berhasil, kabar baik, "aha!" | `lompat` / `sorak` | aha/senang |
| takut, bahaya, dingin | `gemetar`, `panik` | sedih/kaget |
| memegang/menunjukkan benda | `pegang` | senang |
| datang/pergi, pindah tempat | `jalan({ dari, ke })` | — |
| menyimak, mendekat ke lawan bicara | `condong:<arah>` | datar |
| ngantuk, capek, begadang | `menguap` | ngantuk |
| tidur | `tertidur` (atau tokoh berbaring di `Komponen.benda('kasur')`) | tidur |
| bekerja, mengetik, sibuk | `kerja` | aha/kesal |
| membersihkan, menyapu | `sapu` + `benda: 'sapu'` | senang |
| minum (kopi, obat) | `minum` + `benda: 'cangkir'` | senang |

## Tokoh sebagai alat peraga

Tokoh di explainer adalah **alat peraga**: setiap kalimat yang menyebut
tindakan atau benda diperagakan di layar dengan benda itu. Menunjuk sambil
label muncul hanya untuk hal abstrak yang memang tidak bisa diperagakan.

| Narasi | Salah (menjelaskan) | Benar (memperagakan) |
|---|---|---|
| "kunci motor kamu taruh di kulkas" | tokoh menunjuk, label "kulkas" | tokoh memegang kunci, pintu kulkas terbuka, kunci tertinggal di rak |
| "petugas kebersihan mulai kerja" | label "petugas kebersihan" | tokoh memegang sapu dan menyapu, kertas tersapu keluar |
| "makin ngantuk kamu" | ekspresi datar + label | tokoh `menguap`, ekspresi `ngantuk` |
| "pas kamu tidur" | tokoh berdiri | tokoh berbaring di kasur dengan selimut, "Z" melayang (`bima: { berbaring: true }`) |
| "ditaruh di meja kecil… dipindah ke lemari" | ikon dan panah | meja kecil dengan kertas, tokoh membawa kertas, laci lemari terbuka, kertas masuk |
| "kopi cuma nutupin" | lencana kopi | tokoh `minum` dari `cangkir` |

Perangkatnya:
- **Benda di tangan:** kunci `benda` pada aksi tokoh, mis.
  `bima: { aksi: 'minum', benda: 'cangkir' }`; `benda: false` melepas.
  Pilihan: `kunci`, `cangkir`, `kertas`, `buku`, `hp`, `sapu`, `selang`.
  Opsi: `tangan: 'kiri'`, `putar`, `skala`. API: `Karakter.pegang(svg, nama)`,
  `Karakter.pegangPada(tl, svg, nama|false, t)`.
- **Aksi peraga:** `menguap`, `tertidur` (kepala terkulai + "Z", bangun sendiri
  kecuali `tahan`), `bangun`, `sapu`, `kerja` (mengetik), `minum`. Semua bisa
  diberi `durasi`.
- **Ekspresi:** `ngantuk` (kelopak turun, kantung mata), `tidur` (mata
  terpejam, mulut "o"), `nguap` (mata terpejam rapat + air mata, mulut
  menganga tinggi; dipakai otomatis oleh aksi `menguap`, juga untuk thumbnail).
- **Hewan:** `anjing` (duduk, tampak depan, ekor bergoyang sendiri). Tanpa
  sistem wajah, tetapi bisa `menguap` (mulut & mata khusus) dan gestur kepala
  (`angguk`, `miring`, `lihat`). Ukuran ±1/3 tinggi manusia; ubah dengan `skala`.
  Hewan baru: beri `.k-mulut-nguap` / `.k-mulut-diam` / `.k-mata-buka` /
  `.k-mata-pejam` / `.k-ekor` agar `menguap` dan gerak hidup ikut bekerja.
- **Alat peraga dunia:** `Komponen.benda(tempat, nama, { x, y, tinggi })`
  dengan `kulkas` (`bukaPintu`), `kasur` (+ `el.selimut`), `mejaKecil`
  (`el.atas` = permukaan), `lemari` (`tarikLaci`), `tombol` (subscribe,
  `el.tekan(tl, t)`). Taruh di `set.subjek` (di belakang tokoh, pakai
  `insertBefore(el, set.subjek.firstChild)`) atau `set.dekat` (di depan tokoh).
- **Peraga siap pakai lain:** tumpukan kertas yang naik
  (`Komponen.tumpukan(...).jatuhkan(tl, a, b, t)`: sampah, tugas, arsip, utang),
  layar presentasi/TV yang berganti slide (`Komponen.layarPresentasi`,
  `layar.ganti(tl, i, t)`), dan tokoh berbaring (`berbaring: true` di tokoh adegan).
- **Urutan peragaan:** benda muncul sebelum kata kerjanya, tindakan tepat pada
  kata kerjanya, hasilnya (pintu tertutup, laci masuk) sesudah kata bendanya.

Pose (ditahan sampai pose lain): `diam`, `tunjuk`, `tunjukAtas`, `panik`,
`pegang`, `sorak`, `pinggang`. Gestur (selesai sendiri lalu kembali ke `kembali`,
default `diam`): `angguk`, `geleng`, `garukKepala`, `tepukJidat`, `angkatBahu`,
`tegas`, `kaget`, `lompat`, `gemetar`, `lambai`. Ditahan: `lihat`, `miring`,
`condong`. Makhluk dan Kepo memakai versi gestur yang sesuai bentuknya.

Lainnya:
- Karakter tidak menutupi objek yang sedang dibahas atau label kata kunci.
- Ukuran di layar: pada medium close-up kepala tokoh 25–45% tinggi layar,
  badan bawah tertutup meja. Tokoh kecil seluruh badan hanya untuk wide set.
- Tokoh yang menapak lantai selalu diberi bayangan kontak.
- Cek: `Karakter.laporAkting()` di konsol menyebut tokoh tanpa `hidup` dan
  jeda > 6 dtk tanpa gestur. Contoh lengkap: `contoh-adegan.html?adegan=12`.

## Running gag

Si Bebek muncul **tepat satu kali** per video, kecil, di tempat yang masuk
akal-tapi-lucu (di atas rak server, di dalam sel, mengapung di pembuluh
darah). Tidak disorot kamera, tidak disebut narasi. Penonton yang
menemukannya merasa dapat hadiah — itu membangun kebiasaan menonton ulang.

## Membuat pemeran tamu

Tokoh sekali pakai (dokter, raja, virus, kucing) boleh dibuat per video,
tetapi mengikuti bahasa bentuk yang sama: chibi (kepala besar squircle),
tanpa outline, gradien lembut, mata oval kecil (manusia) atau mata besar
(makhluk/benda hidup), pipi merona. Cara termudah: pakai `manusia()` di
`karakter.js` dengan VARIAN baru (rambut + baju), bukan menggambar dari nol. Taruh di `karakter.js` proyek (bukan skill) kecuali akan dipakai lagi.
