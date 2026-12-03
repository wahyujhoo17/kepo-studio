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
| **Bima** | Si penanya — menyuarakan pertanyaan dan salah paham penonton | Polos, impulsif, sering mencoba hal bodoh (sumber visual gag) | Hoodie kuning, rambut berantakan |
| **Kirana** | Si ahli — memberi jawaban dan fakta | Tenang, sedikit jahil, tidak menggurui | Cardigan ungu, rambut bob, jepit kuning, pena di saku |
| **Si Bebek** | Running gag, tidak pernah disebut | Diam saja, selalu nyelip di satu adegan per video | Bebek karet kuning |

Siapa bicara? Narator adalah **suara Kepo** (satu suara untuk seluruh video).
Bima dan Kirana tidak bersuara; mereka berakting: menunjuk, kaget, mencoba,
gagal. Ini menjaga biaya suara tetap satu voice ID dan konsisten.

## Memakai di template

```js
const kepo = Karakter.pasang('#kepo', 'kepo', { tinggi: 360, ekspresi: 'senang' });
const bima = Karakter.pasang('#bima', 'bima', { tinggi: 520, cermin: true }); // menghadap kiri
Karakter.napas(tl, kepo, DURASI);                       // selalu: karakter tak pernah beku
Karakter.kedip(tl, kepo, [1.4, 4.1, 7.2]);              // tiap 3–5 detik, waktu tak beraturan
Karakter.bicara(tl, kepo, waktu('jadi gini'), 2.0);     // mulut bergerak saat narasi
Karakter.ekspresiPada(tl, kepo, 'aha', waktu('ternyata'));
Karakter.lambai(tl, kepo, 1.0, 1.4);
tl.to(bima.querySelector('.k-kepala'), { rotation: 8, duration: .3, yoyo: true, repeat: 1 }, 3.2); // menoleh/miring
```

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
- Ukuran di layar: karakter utama setinggi 25–40% tinggi layar saat sedang
  "berakting"; mengecil (atau keluar frame) saat objek yang jadi fokus.

## Running gag

Si Bebek muncul **tepat satu kali** per video, kecil, di tempat yang masuk
akal-tapi-lucu (di atas rak server, di dalam sel, mengapung di pembuluh
darah). Tidak disorot kamera, tidak disebut narasi. Penonton yang
menemukannya merasa dapat hadiah — itu membangun kebiasaan menonton ulang.

## Membuat pemeran tamu

Tokoh sekali pakai (dokter, raja, virus, kucing) boleh dibuat per video,
tetapi mengikuti bahasa bentuk yang sama: tanpa outline, dua nada, sudut
membulat, mata titik (manusia) atau mata besar (makhluk/benda hidup), pipi
merona. Taruh di `karakter.js` proyek (bukan skill) kecuali akan dipakai lagi.
