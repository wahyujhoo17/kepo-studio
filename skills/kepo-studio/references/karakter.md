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

## Bahasa bentuk (v2)

- **Chibi:** kepala ±45% tinggi badan, berbentuk *squircle* (kotak sangat
  membulat), wajah minimal: mata oval gelap dengan satu kilau, alis tipis,
  mulut kecil, pipi merona. Tidak ada hidung, tidak ada outline.
- **Cahaya lembut:** kulit bergradien, bayangan di bawah dagu, rambut dua
  nada dengan kilau tipis. Bayangan kontak di kaki (otomatis).
- **Tampak belakang** (`belakang: true`) untuk shot over-the-shoulder: kepala
  belakang + bahu, ditaruh di `set.depanSubjek` agar otomatis buram & gelap.
- **Kostum per adegan** lewat `warna`: Kirana jadi dokter →
  `warna: { baju: '#F3F5F4', dalam: '#7FA8C9', aksen: '#4E9A84' }`.
  Kunci warna manusia: `kulit, rambut, baju, dalam, celana, sepatu, pipi, aksen`;
  Kepo/orang: `badan`.

Siapa bicara? Narator adalah **suara Kepo** (satu suara untuk seluruh video).
Bima dan Kirana tidak bersuara; mereka berakting: menunjuk, kaget, mencoba,
gagal. Ini menjaga biaya suara tetap satu voice ID dan konsisten.

## Memakai di template

```js
const set  = Dunia.pasang(dunia, 'belajar', { x: 0, y: 0, w: W, h: H });       // set dulu, lihat gaya-visual.md
const bima = Karakter.pasang(set.subjek, 'bima', { tinggi: H * 0.6, ekspresi: 'bingung' });
bima.style.cssText += `;position:absolute;left:${W * 0.47 - H * 0.18}px;top:${H * 0.22}px`;
const ots  = Karakter.pasang(set.depanSubjek, 'bima', { tinggi: 1400, belakang: true });  // over-the-shoulder
const kepo = Karakter.pasang(set.subjek, 'kepo', { tinggi: 360, ekspresi: 'senang', cermin: true }); // menghadap kiri
Dunia.bayangan(set.subjek, kakiX, kakiY, 300);         // bayangan kontak untuk tokoh yang berdiri di lantai
Karakter.napas(tl, kepo, DURASI);                       // selalu: karakter tak pernah beku
Karakter.kedip(tl, kepo, [1.4, 4.1, 7.2]);              // tiap 3–5 detik, waktu tak beraturan
Karakter.bicara(tl, kepo, waktu('jadi gini'), 2.0);     // mulut bergerak saat narasi
Karakter.ekspresiPada(tl, kepo, 'aha', waktu('ternyata'));
Karakter.lambai(tl, kepo, 1.0, 1.4);
gsap.set(bima.querySelector('.k-tangan-kanan'), { rotation: -38 });             // meraih benda di meja
tl.to(bima.querySelector('.k-kepala'), { rotation: 8, duration: .3, yoyo: true, repeat: 1 }, 3.2); // menoleh/miring
```

Proporsi kotak gambar: manusia lebar = `tinggi × 0.6`, Kepo lebar = `tinggi × 0.87`,
orang lebar = `tinggi × 0.58`. Pakai ini untuk menengahkan tokoh.

Ekspresi: `senang`, `datar`, `kaget`, `bingung`, `sedih`, `aha`, `kesal`.
Bagian yang bisa diputar/digeser dengan GSAP (titik sendinya sudah dipasang):
`.k-badan`, `.k-kepala`, `.k-tangan-kiri`, `.k-tangan-kanan`, `.k-antena`.

## Akting

- **Ekspresi mengikuti kalimat**, berganti pada kata kunci (pakai `waktu()`),
  bukan di tengah kata.
- **Reaksi lebih dulu dari penjelasan:** karakter kaget 0,2 dtk *sebelum*
  fakta mengejutkan diucapkan — penonton membaca wajah lebih cepat daripada
  mendengar.
- **Satu aksi besar per kalimat.** Karakter yang melambai, berjalan, dan
  berganti ekspresi sekaligus terlihat panik.
- Karakter tidak menutupi objek yang sedang dibahas atau label kata kunci.
- Ukuran di layar: pada medium close-up kepala tokoh 25–45% tinggi layar,
  badan bawah tertutup meja. Tokoh kecil seluruh badan hanya untuk wide set.
- Tokoh yang menapak lantai selalu diberi bayangan kontak.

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
